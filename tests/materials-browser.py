"""Optional browser regression. Build with npm run build; install Playwright + Chromium."""
import csv
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


def verify(url):
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        page = browser.new_page(accept_downloads=True)
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
        page.on("dialog", lambda d: d.accept())
        page.goto(url, wait_until="networkidle")
        page.locator('input[type=file][accept*=".csv"]').first.set_input_files({
            "name": "example.csv", "mimeType": "text/csv",
            "buffer": b"#FAF4C8,#FAF4C8\n#FFFFD5,TRANSPARENT",
        })
        panel = page.locator("details").filter(has=page.get_by_text("下载备料清单 CSV", exact=True))
        panel.locator("summary").click()
        panel.locator("select").select_option("10")
        # Wait for the asynchronous preview image to finish loading and rendering.
        page.wait_for_function("""() => Array.from(document.querySelectorAll('canvas')).some(
            c => c.width === 500 && c.height === 500)""")
        with page.expect_download() as download:
            panel.get_by_role("button", name="下载备料清单 CSV").click()
        file = download.value
        assert file.suggested_filename == "拼豆备料清单-MARD.csv"
        with Path(file.path()).open(encoding="utf-8-sig", newline="") as f:
            result = list(csv.reader(f))
        expected = [["A01", "#FAF4C8", "2", "1", "3"], ["A02", "#FFFFD5", "1", "1", "2"]]
        assert result[1:] == [["MARD", *r] for r in expected], result
        assert panel.locator("tbody tr").evaluate_all(
            "(rs)=>rs.map(r=>Array.from(r.cells,c=>c.textContent))") == expected
        browser.close()


if __name__ == "__main__":
    out = Path(__file__).resolve().parents[1] / "out"
    if not (out / "index.html").is_file():
        raise SystemExit("Run npm run build first")
    handler = partial(SimpleHTTPRequestHandler, directory=str(out))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            verify(f"http://127.0.0.1:{server.server_port}/")
        finally:
            server.shutdown()
    print("OK: imported HEXs, omitted transparent cell, per-color reserves, and CSV download")
