"""Run with python tools/test_whale_server.py. Uses only a temporary database."""
import json
from concurrent.futures import ThreadPoolExecutor
from http.client import HTTPConnection
from pathlib import Path
from tempfile import NamedTemporaryFile
import threading
import unittest

from whale_server import API, make_server


class SharedBoard(unittest.TestCase):
    def start(self):
        self.server = make_server("127.0.0.1", 0, self.db)
        self.thread = threading.Thread(target=self.server.serve_forever, args=(.02,), daemon=True)
        self.thread.start()

    def stop(self):
        self.server.shutdown()
        self.thread.join()
        self.server.server_close()

    def setUp(self):
        with NamedTemporaryFile(suffix=".sqlite3", delete=False) as tmp:
            self.db = Path(tmp.name)
        self.start()

    def tearDown(self):
        self.stop()
        self.db.unlink()

    def request(self, data=None, expected=200, url=API):
        client = HTTPConnection(*self.server.server_address, timeout=5)
        try:
            if data is None:
                client.request("GET", url)
            else:
                client.request("POST", url, json.dumps(data), {"Content-Type": "application/json"})
            res = client.getresponse()
            self.assertEqual(res.status, expected)
            body = res.read()
            if url == API and expected == 200:
                return json.loads(body)["entries"]
            return body
        finally:
            client.close()

    def submit(self, i, score):
        return self.request({"name": f"游客{i}", "player": f"{i:032x}", "score": score})

    def test_shared(self):
        self.assertEqual(self.request(), [])
        self.submit(1, 2.5)
        self.submit(2, 2.5)
        self.submit(1, 1)
        self.assertEqual([r["name"] for r in self.request()], ["游客1", "游客2"])
        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(lambda i: self.submit(i, i + .75), range(1, 16)))
        self.submit(3, 24.25)
        self.submit(3, 11)
        results = self.request()
        self.assertEqual(len(results), 10)
        self.assertEqual([r["score"] for r in results], [24.25]+[i+.75 for i in range(15,6,-1)])
        self.assertEqual(set(results[0]), {"name","score","at"})
        self.stop()
        self.start()
        self.assertEqual(self.request(), results)

    def test_invalid(self):
        for score in [-1,0,1.1,True,"10",None]:
            self.request({"player":"a"*32,"name":"guest","score":score},400)
        self.request({"player":"a"*32,"name":"","score":5},400)
        self.assertEqual(self.request(), [])


if __name__ == "__main__":
    unittest.main()

