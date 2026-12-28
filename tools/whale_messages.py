"""Shared visitor boards. WSGI entry point: whale_messages.application."""
from contextlib import closing
from datetime import datetime, timezone
from hashlib import sha256
import hmac
from http import HTTPStatus
import json
import os
from pathlib import Path
import re
import sqlite3
import time
import unicodedata
from urllib.parse import parse_qs

HERE = Path(__file__).resolve().parent
API = "/api/messages"
MAX_BODY = 16384
CAPACITY = 200
COLORS = ("#fff3c4", "#d8f0e6", "#fce0e6", "#dce9f9")


class Invalid(Exception):
    def __init__(self, status=400):
        self.status = status


def clean(value, limit):
    if not isinstance(value, str):
        raise Invalid()
    value = value.strip()
    if len(value) > limit or any(
        c not in "\n\t" and (unicodedata.category(c) in ("Cc", "Cs") or
        unicodedata.bidirectional(c) in {"LRE", "RLE", "LRO", "RLO", "PDF", "RLI", "LRI", "FSI", "PDI"})
        for c in value
    ):
        raise Invalid()
    return value


class Boards:
    def __init__(self, path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.threads = {"guestbook", "driftWishes", "article/design",
                        "article/offline-house", "article/weather-window"}
        self.threads.update(json.loads((HERE / "book-topics.json").read_text(encoding="utf-8")))
        with closing(sqlite3.connect(self.path)) as db, db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS messages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT, thread TEXT NOT NULL,
                    author TEXT NOT NULL, text TEXT NOT NULL, color TEXT NOT NULL,
                    created TEXT NOT NULL, reply INTEGER, proof TEXT UNIQUE NOT NULL);
                CREATE INDEX IF NOT EXISTS by_thread ON messages(thread,id);
                CREATE TABLE IF NOT EXISTS board_versions (thread TEXT PRIMARY KEY, rev INTEGER NOT NULL);
                CREATE TABLE IF NOT EXISTS board_limits (
                    visitor TEXT PRIMARY KEY, start INTEGER NOT NULL, posts INTEGER NOT NULL);
                CREATE TABLE IF NOT EXISTS board_meta (id INTEGER PRIMARY KEY, salt BLOB NOT NULL);
                INSERT OR IGNORE INTO board_meta VALUES(1, randomblob(32));
            """)
            self.salt = db.execute("SELECT salt FROM board_meta WHERE id=1").fetchone()[0]

    def _write(self, db, thread, data, peer):
        if not isinstance(data, dict) or not isinstance(data.get("token"), str) or not re.fullmatch("[0-9a-f]{48}", data["token"]):
            raise Invalid()
        proof = sha256(data["token"].encode()).hexdigest()
        previous = db.execute("SELECT id,thread FROM messages WHERE proof=?", (proof,)).fetchone()
        if data.get("action") == "remove":
            if not previous or previous != (data.get("id"), thread):
                raise Invalid(403)
            db.execute("DELETE FROM messages WHERE id=?", (previous[0],))
            return None
        if data.get("action") != "post":
            raise Invalid()
        if previous:
            if previous[1] != thread:
                raise Invalid(409)
            return previous[0]  # retry after a lost response
        text = clean(data.get("text"), 600)
        author = clean(data.get("author", ""), 20)
        color = data.get("color", COLORS[0])
        if not any(not c.isspace() and unicodedata.category(c) != "Cf" for c in text):
            raise Invalid()
        if color not in COLORS or "\n" in author or "\t" in author:
            raise Invalid()
        reply = data.get("reply")
        if reply is not None and (type(reply) is not int or not 0 < reply < 2**53 or not db.execute(
            "SELECT 1 FROM messages WHERE id=? AND thread=?", (reply, thread)).fetchone()):
            raise Invalid(409)
        # Keep a short-lived pseudonymous counter, never add addresses to posts.
        now = int(time.time())
        visitor = hmac.digest(self.salt, peer.encode(), "sha256").hex()
        db.execute("DELETE FROM board_limits WHERE start<=?", (now-60,))
        db.execute("INSERT INTO board_limits VALUES(?,?,1) ON CONFLICT(visitor) DO UPDATE SET posts=posts+1",
                   (visitor, now))
        if db.execute("SELECT posts FROM board_limits WHERE visitor=?", (visitor,)).fetchone()[0] > 15:
            raise Invalid(429)
        created = datetime.now(timezone.utc).isoformat(timespec="seconds")
        result = db.execute("""INSERT INTO messages(thread,author,text,color,created,reply,proof)
            VALUES(?,?,?,?,?,?,?)""", (thread, author, text, color, created, reply, proof))
        db.execute("""DELETE FROM messages WHERE thread=? AND id IN (
            SELECT id FROM messages WHERE thread=? ORDER BY id DESC LIMIT -1 OFFSET ?)""",
                   (thread, thread, CAPACITY))
        return result.lastrowid

    def request(self, method, query, raw=b"", peer=""):
        try:
            params = parse_qs(query, max_num_fields=4)
            thread = params.get("thread", [""])[0]
            if thread not in self.threads:
                raise Invalid()
            with closing(sqlite3.connect(self.path)) as db, db:
                db.execute("BEGIN IMMEDIATE" if method == "POST" else "BEGIN")
                saved = None
                if method == "POST":
                    if not 0 < len(raw) <= MAX_BODY:
                        raise Invalid(413)
                    saved = self._write(db, thread, json.loads(raw.decode("utf-8")), peer)
                    db.execute("""INSERT INTO board_versions VALUES(?,1)
                        ON CONFLICT(thread) DO UPDATE SET rev=rev+1""", (thread,))
                elif method != "GET":
                    raise Invalid(405)
                row = db.execute("SELECT rev FROM board_versions WHERE thread=?", (thread,)).fetchone()
                rev = row[0] if row else 0
                if method == "GET" and params.get("since") == [str(rev)]:
                    return 200, {"unchanged": True}
                db.row_factory = sqlite3.Row
                entries = [dict(r) for r in db.execute("""SELECT id,author,text,color,created,reply
                    FROM messages WHERE thread=? ORDER BY id ASC""", (thread,))]
                return 200, {"entries": entries, "rev": rev, "saved": saved}
        except Invalid as err:
            return err.status, {}
        except (ValueError, RecursionError, UnicodeError):
            return 400, {}
        except sqlite3.Error:
            return 503, {}


# Optional HTTPS deployment for a static GitHub Pages frontend.
def create_app(database, origin):
    boards = Boards(database)

    def serve(env, start_response):
        headers = [("Cache-Control", "no-store"), ("Vary", "Origin"),
                   ("Content-Type", "application/json; charset=utf-8")]
        method = env.get("REQUEST_METHOD")
        status, data = 403, {}
        if env.get("PATH_INFO") != API:
            status = 404
        elif origin and env.get("HTTP_ORIGIN") == origin:
            headers.extend([("Access-Control-Allow-Origin", origin),
                            ("Access-Control-Allow-Headers", "Content-Type"),
                            ("Access-Control-Allow-Methods", "GET, POST, OPTIONS"),
                            ("Access-Control-Max-Age", "600")])
            if method == "OPTIONS":
                status = 204
            elif method == "POST" and env.get("CONTENT_TYPE", "").split(";")[0] != "application/json":
                status = 415
            else:
                size = env.get("CONTENT_LENGTH") or "0"
                if not re.fullmatch(r"[0-9]{1,6}", size) or int(size) > MAX_BODY:
                    status = 413
                else:
                    raw = env["wsgi.input"].read(int(size)) if method == "POST" else b""
                    status, data = boards.request(method, env.get("QUERY_STRING", ""), raw, env.get("REMOTE_ADDR", ""))
        body = b"" if status == 204 else json.dumps(data, ensure_ascii=False).encode()
        headers.append(("Content-Length", str(len(body))))
        start_response(f"{status} {HTTPStatus(status).phrase}", headers)
        return [body]
    return serve


def application(env, start_response):
    global _app
    if _app is None:
        _app = create_app(os.environ["WHALE_DB"], os.environ["WHALE_ORIGIN"])
    return _app(env, start_response)


_app = None
