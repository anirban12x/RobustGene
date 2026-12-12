"""Comprehensive Stage 1 Browser QA for 04_Stage_Master_Prompt and 05_Design_Content_Prompt."""

from __future__ import annotations

import json
from pathlib import Path
from playwright.sync_api import sync_playwright

BACKUP_DIR = Path(__file__).resolve().parents[2] / "docs" / "stage1" / "BACKUP"
BACKUP_DIR.mkdir(parents=True, exist_ok=True)

PAGES = [
    ("01_overview", "/"),
    ("02_background", "/background"),
    ("03_literature", "/literature"),
    ("04_research_gap", "/research-gap"),
    ("05_requirements", "/requirements"),
    ("06_thought_process", "/thought-process"),
    ("07_models", "/models"),
    ("08_methodology", "/methodology"),
    ("09_architecture", "/architecture"),
    ("10_algorithms", "/algorithms"),
    ("11_prototype", "/prototype"),
    ("12_evaluation_plan", "/evaluation-plan"),
    ("13_project_plan", "/project-plan"),
    ("14_limitations", "/limitations"),
    ("15_notation", "/notation"),
    ("16_references", "/references"),
]


def main() -> None:
    console_errors: list[str] = []
    page_errors: list[str] = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": 1366, "height": 768},
            color_scheme="dark",  # verify strict light mode even with OS dark mode
        )
        page = context.new_page()
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))

        # 1. Visit all 16 pages at projector width (1366x768)
        for slug, route in PAGES:
            page.goto(f"http://127.0.0.1:3000{route}", wait_until="load", timeout=15000)
            page.wait_for_timeout(250)
            bg = page.evaluate("getComputedStyle(document.body).backgroundColor")
            assert bg == "rgb(255, 255, 255)", f"{route} body bg was {bg}, expected white"
            overflow = page.evaluate(
                "document.documentElement.scrollWidth > window.innerWidth"
            )
            assert not overflow, f"Horizontal overflow on {route} at 1366px"
            page.screenshot(path=str(BACKUP_DIR / f"{slug}_1366.png"), full_page=True)

        # 2. Test Stage Switcher locking & direct /dashboard redirect
        page.goto("http://127.0.0.1:3000/", wait_until="load")
        page.get_by_role("button", name="8th Mid").click()
        page.get_by_text("Scheduled for this evaluation").first.wait_for(state="visible", timeout=5000)
        page.get_by_role("button", name="Close dialog").click()

        page.goto("http://127.0.0.1:3000/dashboard", wait_until="load")
        page.wait_for_url("**/prototype", timeout=10000)

        # 3. Test 03 Literature filter
        page.goto("http://127.0.0.1:3000/literature", wait_until="load")
        page.get_by_placeholder("Filter by author, year, method...").fill("Jeong")
        assert page.get_by_text("Lethality and centrality in protein networks").is_visible()

        # 4. Test 10 Algorithms step button
        page.goto("http://127.0.0.1:3000/algorithms", wait_until="load")
        page.get_by_role("button", name="Step (1/5)").click()
        assert page.get_by_text("STEP 1 · BASELINE PAGERANK PR(v)").is_visible()

        # 5. Test 11 Prototype: verify Stage 1 lock (no custom upload/sliders), run 7-gene & 500-gene demo
        page.goto("http://127.0.0.1:3000/prototype", wait_until="load")
        assert page.get_by_text("Early prototype: illustrative data").is_visible()
        assert page.get_by_text("READ-ONLY DEFAULTS").is_visible()
        assert page.locator('input[type="file"]').count() == 0

        page.get_by_role("button", name="Run Sample Network (7 genes)").click()
        page.get_by_text("sample_7_genes.csv").wait_for(state="visible", timeout=15000)
        page.get_by_text("Gene Traceability Table").wait_for(state="visible", timeout=10000)

        page.get_by_role("button", name="Run Synthetic Demo (500 genes)").click()
        page.get_by_text("demo_network.csv").wait_for(state="visible", timeout=15000)
        page.wait_for_timeout(1200)
        page.screenshot(path=str(BACKUP_DIR / "11_prototype_demo_1366.png"), full_page=True)

        # Open Trace on GENE007
        page.locator("tbody tr").first.get_by_role("button", name="Trace").click()
        dialog = page.get_by_role("dialog")
        dialog.wait_for(state="visible", timeout=5000)
        assert "GENE007" in dialog.inner_text()
        page.screenshot(path=str(BACKUP_DIR / "11_trace_dialog_1366.png"))
        dialog.get_by_role("button", name="Close dialog").click()

        # 6. Desktop (1440x900) and Mobile (390x844) checks
        page.set_viewport_size({"width": 1440, "height": 900})
        page.wait_for_timeout(400)
        page.screenshot(path=str(BACKUP_DIR / "11_prototype_demo_1440.png"), full_page=True)

        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(400)
        page.screenshot(path=str(BACKUP_DIR / "11_prototype_demo_390.png"), full_page=True)
        page.goto("http://127.0.0.1:3000/", wait_until="load")
        page.wait_for_timeout(300)
        page.screenshot(path=str(BACKUP_DIR / "01_overview_390.png"), full_page=True)

        # 7. Presentation Mode keyboard navigation
        page.set_viewport_size({"width": 1366, "height": 768})
        page.get_by_role("button", name="Present").click()
        page.get_by_text("PRESENTATION MODE ACTIVE").wait_for(state="visible", timeout=5000)
        page.keyboard.press("ArrowRight")
        page.wait_for_url("**/background", timeout=5000)
        page.keyboard.press("Escape")
        page.get_by_text("INDEX · SECTIONS 01–16").wait_for(state="visible", timeout=5000)

        browser.close()

    assert len(console_errors) == 0, f"Console errors: {console_errors}"
    assert len(page_errors) == 0, f"Page errors: {page_errors}"
    print(json.dumps({"status": "PASS", "pages_checked": 16, "console_errors": 0, "page_errors": 0}))


if __name__ == "__main__":
    main()
