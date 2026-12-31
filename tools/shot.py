"""Take pictures of a 3D visit in a headless browser, to check it before publishing.
python tools/shot.py PLACE OUT_DIR [stops | x,z,h,lookx,lookz,lookh ...] [--ink] [--wire] [--clean] [--size 1280x720]
With no views it photographs every stop. Needs `pip install playwright` and `playwright install chromium`."""
import functools, http.server, json, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Quiet, directory=str(ROOT / "docs"))
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s.server_address[1]


def main():
    size = sys.argv[sys.argv.index("--size") + 1] if "--size" in sys.argv else "1280x720"
    a = [x for x in sys.argv[1:] if not x.startswith("--") and x != size]
    place, out, views = a[0], Path(a[1]), a[2:]
    w, h = map(int, size.split("x"))
    out.mkdir(parents=True, exist_ok=True)
    port = serve()
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"])
        pg = b.new_page(viewport=dict(width=w, height=h))
        errs = []
        pg.on("console", lambda m: m.type in ("error", "warning") and errs.append(m.text))
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"http://127.0.0.1:{port}/visit/?place={place}&test&q=high")
        pg.wait_for_function("window.T", timeout=180000)
        n = pg.evaluate("document.querySelectorAll('#stops button').length")
        if not views:
            views = [str(i) for i in range(n)]
        if "--clean" in sys.argv:
            pg.add_style_tag(content="#hud{display:none!important}")
        if "--wire" in sys.argv:
            pg.evaluate("T.wire(1)")
        if "--ink" in sys.argv:
            pg.evaluate("T.ink(1)")
        for k, v in enumerate(views):
            if "," in v:
                pg.evaluate(f"T.cam({v})")
            else:
                pg.evaluate(f"T.go({int(v)});T.frame(4)")
            pg.evaluate("T.frame(2)")
            name = out / f"{place}-{k:02d}.png"
            pg.screenshot(path=str(name), timeout=240000)
            print(name, json.dumps(pg.evaluate("T.info()")))
        for e in errs[:12]:
            print("console:", e[:300])
        b.close()


if __name__ == "__main__":
    main()
