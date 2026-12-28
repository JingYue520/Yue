"""Exercise the same-origin server and the standalone GitHub Pages backend."""
import io
import json
from concurrent.futures import ThreadPoolExecutor
from http.client import HTTPConnection
from pathlib import Path
from tempfile import NamedTemporaryFile
import threading
import unittest
from urllib.parse import urlencode

from whale_messages import API, Boards, create_app
from whale_server import make_server


def post(n, **kwargs):
    return {"action": "post", "token": f"{n:048x}", "text": f"海浪 {n}", **kwargs}


class VisitorBoards(unittest.TestCase):
    def setUp(self):
        with NamedTemporaryFile(suffix=".sqlite3", delete=False) as tmp:
            self.db = Path(tmp.name)
        self.addCleanup(self.db.unlink)
        self.boards = Boards(self.db)

    def send(self, data=None, thread="guestbook", code=200, peer="a"):
        status, result = self.boards.request("POST" if data else "GET",
            urlencode({"thread":thread}), json.dumps(data).encode(), peer)
        self.assertEqual(status, code)
        return result

    def test_isolation_validation_and_recall(self):
        item = post(1, author="鲸", text="今天\n很好 🐋", pinned=True)
        a = self.send(item)
        self.assertEqual(self.send(item)["saved"], a["saved"])
        self.assertEqual(len(a["entries"]), 1)
        self.assertFalse({"token", "proof", "pinned"} & a["entries"][0].keys())
        self.send(post(2,reply=a["saved"]), "driftWishes", 409)
        b = self.send(post(2,reply=a["saved"]), peer="b")
        self.assertEqual(b["entries"][1]["reply"],a["saved"])
        self.send(post(3,action="remove",id=a["saved"]),code=403)
        self.send(post(1,action="remove",id=a["saved"]))
        self.assertEqual(len(self.send()["entries"]),1)
        for text in ["  ","\u200b","x"*601]:
            self.send(post(4,text=text),code=400)
        self.send(post(5), "book/unknown", 400)
        for n,thread in enumerate(["driftWishes","book/fiction/gu","article/design"],10):
            self.assertEqual(self.send(thread=thread)["entries"],[])
            self.send(post(n),thread)
        self.boards=Boards(self.db)
        self.assertEqual(self.send(thread="book/fiction/gu")["entries"][0]["text"],"海浪 11")

    def test_capacity_concurrency_and_rate(self):
        with ThreadPoolExecutor(max_workers=5) as pool:
            list(pool.map(lambda n:self.send(post(n),peer=str(n)),range(1,204)))
        rows=self.send()["entries"]
        self.assertEqual([x["id"] for x in rows],list(range(4,204)))
        for i in range(15):
            self.send(post(500+i))
        self.send(post(600),code=429)
        self.send(post(601),peer="other")

    def test_github_pages_origin(self):
        origin="https://example.github.io"
        app=create_app(self.db,origin)
        def run(method,site=origin):
            raw=json.dumps(post(889)).encode()
            env={"HTTP_ORIGIN":site,"REQUEST_METHOD":method,"PATH_INFO":API,
                 "QUERY_STRING":"thread=guestbook","CONTENT_TYPE":"application/json",
                 "CONTENT_LENGTH":str(len(raw)),"wsgi.input":io.BytesIO(raw)}
            response=[]
            data=b"".join(app(env,lambda status,h:response.extend([status,dict(h)])))
            return int(response[0][:3]),response[1],data
        self.assertEqual(run("GET","https://other.example")[0],403)
        self.assertEqual(run("OPTIONS")[0],204)
        self.assertEqual(run("POST")[1]["Access-Control-Allow-Origin"],origin)
        self.assertEqual(json.loads(run("GET")[2])["entries"][0]["text"],"海浪 889")

    def test_http_visitors(self):
        with make_server("127.0.0.1",0,self.db) as server:
            thread=threading.Thread(target=server.serve_forever,args=(.02,),daemon=True)
            thread.start()
            try:
                def visit(method,path,raw=None):
                    c=HTTPConnection(*server.server_address,timeout=3)
                    try:
                        c.request(method,path,raw,{"Content-Type":"application/json"})
                        response=c.getresponse()
                        self.assertEqual(response.status,200)
                        return response.read()
                    finally:
                        c.close()
                self.assertIn(API.encode(),visit("GET","/src/message-config.js"))
                url=API+"?thread=guestbook"
                visit("POST",url,json.dumps(post(923)))
                rows=json.loads(visit("GET",url))
                self.assertEqual(rows["entries"][0]["text"],"海浪 923")
                self.assertTrue(json.loads(visit("GET",url+"&since=1"))["unchanged"])
            finally:
                server.shutdown()
                thread.join()


if __name__=="__main__":
    unittest.main()
