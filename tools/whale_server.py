"""Serve the Whale House site and its shared Starlight Cruise leaderboard."""
import argparse
from datetime import datetime, timezone
from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import re
import socket
import webbrowser
import sqlite3
import whale_messages as messages
import unicodedata
from urllib.parse import urlsplit
from contextlib import closing

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "whale-house"
DATABASE = ROOT / "data" / "cruise.sqlite3"
API = "/api/cruise/leaderboard"
ORDER = "ORDER BY points DESC, rowid ASC"


class Scores:
    def __init__(self, path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("""CREATE TABLE IF NOT EXISTS scores (
                player TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
                points INTEGER NOT NULL, achieved TEXT NOT NULL
            )""")

    def top(self, entry=None):
        # Store quarter-points exactly. Serialize updates so simultaneous finishes
        # cannot displace a higher result or create duplicate player rows.
        with closing(sqlite3.connect(self.path)) as db, db:
            if entry is not None:
                player, name, points = entry
                db.execute("BEGIN IMMEDIATE")
                old = db.execute("SELECT points FROM scores WHERE player=?", (player,)).fetchone()
                if old is None or old[0] < points:
                    db.execute("DELETE FROM scores WHERE player=?", (player,))
                    db.execute("INSERT INTO scores VALUES (?, ?, ?, ?)",
                               (player, name, points, datetime.now(timezone.utc).isoformat()))
                    db.execute("DELETE FROM scores WHERE rowid NOT IN "
                               f"(SELECT rowid FROM scores {ORDER} LIMIT 10)")
            rows = db.execute(f"SELECT name, points, achieved FROM scores {ORDER} LIMIT 10")
            return [{"name": name, "score": points / 4, "at": at} for name, points, at in rows]


def validate(data):
    if not isinstance(data, dict):
        raise ValueError
    player, name, score = (data.get(k) for k in ("player", "name", "score"))
    if not isinstance(player, str) or not re.fullmatch("[0-9a-f]{32}", player):
        raise ValueError
    if not isinstance(name, str):
        raise ValueError
    name = name.strip()
    if not 1 <= len(name) <= 16 or any(unicodedata.category(c) in ("Cc", "Cf", "Cs") for c in name):
        raise ValueError
    if type(score) not in (int, float) or not 1 <= score <= 10000000 or score * 4 % 1:
        raise ValueError
    return player, name, int(score * 4)


class Handler(SimpleHTTPRequestHandler):
    def send_board(self, entry=None):
        try:
            payload = json.dumps({"entries": self.server.scores.top(entry)}, ensure_ascii=False).encode()
        except sqlite3.Error:
            self.send_error(HTTPStatus.SERVICE_UNAVAILABLE)
            return
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(payload)

    def message_response(self, status, body, mime="application/json"):
        self.send_response(status)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def messages(self, raw=b""):
        status, data = self.server.boards.request(self.command, urlsplit(self.path).query,
                                                  raw, self.client_address[0])
        self.message_response(status, json.dumps(data, ensure_ascii=False).encode())

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/src/message-config.js":
            self.message_response(200, b'window.HouseMessageAPI = "/api/messages";', "text/javascript")
        elif path == messages.API:
            self.messages()
        elif path == API:
            self.send_board()
        else:
            super().do_GET()

    def do_POST(self):
        path = urlsplit(self.path).path
        if path not in (API, messages.API):
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        if self.headers.get_content_type() != "application/json":
            self.send_error(HTTPStatus.UNSUPPORTED_MEDIA_TYPE)
            return
        origin = self.headers.get("Origin")
        if origin and urlsplit(origin).netloc.lower() != self.headers.get("Host", "").lower():
            self.send_error(HTTPStatus.FORBIDDEN)
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if path == messages.API:
                if not 0 < size <= messages.MAX_BODY:
                    self.send_error(HTTPStatus.REQUEST_ENTITY_TOO_LARGE)
                    return
                self.messages(self.rfile.read(size))
                return
            if not 0 < size <= 1024:
                raise ValueError
            entry = validate(json.loads(self.rfile.read(size).decode("utf-8")))
        except (ValueError, UnicodeError):
            self.send_error(HTTPStatus.BAD_REQUEST)
            return
        self.send_board(entry)


def make_server(host, port, database=DATABASE):
    scores = Scores(database)
    handler = partial(Handler, directory=str(SITE))
    server = ThreadingHTTPServer((host, port), handler)
    server.scores = scores
    server.boards = messages.Boards(database)
    return server


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--host", default="127.0.0.1")
    args.add_argument("--port", type=int, default=8080)
    args.add_argument("--open", action="store_true", help="Open the site in the default browser")
    options = args.parse_args()
    with make_server(options.host, options.port) as httpd:
        port = httpd.server_port
        if options.host == "0.0.0.0":
            print(f"本机打开 http://localhost:{port}/", flush=True)
            try:
                addresses = socket.gethostbyname_ex(socket.gethostname())[2]
            except OSError:
                addresses = []
            for ip in sorted(set(addresses)):
                if not ip.startswith("127."):
                    print(f"同一网络的游客可打开 http://{ip}:{port}/", flush=True)
        else:
            print(f"鲸居 http://{options.host}:{port}/", flush=True)
        if options.open:
            webbrowser.open(f"http://localhost:{port}/")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
