"""Real browser QA script for Gate G3 using Playwright Chromium."""

from __future__ import annotations

import json
from pathlib import Path
from playwright.sync_api import sync_playwright

SCREENSHOT_DIR = Path(__file__).resolve().parents[2] / "docs" / "screenshots"
SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)


def main() -> None:
    console_errors: list[str] = []
    page_errors: list[str] = []
    analyze_payload: dict | None = None

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()

        page.on(
            "console",
            lambda msg: console_errors.append(msg.text) if msg.type == "error" else None,
        )
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        def handle_response(resp):
            nonlocal analyze_payload
            if "/api/analyze" in resp.url and resp.status == 200:
                analyze_payload = resp.json()

        page.on("response", handle_response)

        # 1. Open upload page
        page.goto("http://localhost:3000", wait_until="networkidle")
        assert page.get_by_text("Network Upload & Perturbation Configuration").is_visible()

        # 2. Test error case: upload invalid CSV
        bad_csv_path = SCREENSHOT_DIR / "_tmp_bad.csv"
        bad_csv_path.write_text("col1,col2\nA,B\n", encoding="utf-8")
        page.locator('input[type="file"]').set_input_files(str(bad_csv_path))
        page.get_by_text("missing required column", exact=False).first.wait_for(
            state="visible", timeout=10000
        )

        # Reset console errors from expected 400 response if Chromium logged network 400
        console_errors.clear()

        # 3. Load Demo Network (Synthetic Data)
        page.get_by_role("button", name="Load Demo Network (Synthetic Data)").click()
        page.get_by_text("demo_network.csv").wait_for(state="visible", timeout=10000)
        assert page.get_by_text("Synthetic Data", exact=True).is_visible()
        assert page.get_by_text("500 nodes").is_visible()
        page.screenshot(path=str(SCREENSHOT_DIR / "g3_upload_desktop.png"), full_page=True)

        # 4. Run Analysis -> verify loading overlay -> arrive at /dashboard
        page.get_by_role("button", name="Run Analysis").click()
        page.get_by_text("Running Perturbation Analysis").wait_for(state="visible", timeout=5000)
        page.wait_for_url("**/dashboard", timeout=30000)
        page.get_by_text("Reliability Dashboard").wait_for(state="visible", timeout=10000)
        page.wait_for_timeout(1200)  # let ForceGraph2D & Recharts settle

        page.screenshot(path=str(SCREENSHOT_DIR / "g3_dashboard_desktop.png"), full_page=True)

        # 5. Verify 5 genes: table vs API response vs Trace Dialog
        assert analyze_payload is not None, "Did not capture /api/analyze response"
        api_genes = analyze_payload["genes"][:5]
        rows = page.locator("tbody tr")
        assert rows.count() == 25, f"Expected 25 rows per page, got {rows.count()}"

        checked_genes = []
        for idx, api_g in enumerate(api_genes):
            row = rows.nth(idx)
            cells = [row.locator("td").nth(c).inner_text().strip() for c in range(8)]
            assert cells[0] == api_g["id"], f"Row {idx} ID mismatch: {cells[0]} vs {api_g['id']}"
            assert cells[1] == f"{api_g['baseline_score']:.4f}"
            assert cells[2] == f"#{api_g['baseline_rank']}"
            assert cells[3] == f"{api_g['stability_score']:.4f}"
            assert cells[4] == f"{api_g['vulnerability_score']:.4f}"
            assert cells[5] == f"{api_g['robust_score']:.4f}"
            assert cells[6] == f"#{api_g['robust_rank']}"
            assert cells[7] == f"{api_g['top10_frequency'] * 100:.1f}%"

            # Open Trace dialog and verify unrounded values + formula display
            row.get_by_role("button", name="Trace").click()
            dialog = page.get_by_role("dialog")
            dialog.wait_for(state="visible", timeout=5000)
            dialog_text = dialog.inner_text()
            assert api_g["id"] in dialog_text
            assert f"{api_g['baseline_score']:.4f}" in dialog_text
            assert f"{api_g['robust_score']:.4f}" in dialog_text
            if idx == 0:
                page.screenshot(path=str(SCREENSHOT_DIR / "g3_trace_dialog.png"))
            dialog.get_by_role("button", name="Close dialog").click()
            dialog.wait_for(state="hidden", timeout=5000)

            checked_genes.append(api_g["id"])

        # 6. Mobile viewport check (390x844)
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(500)
        page.screenshot(path=str(SCREENSHOT_DIR / "g3_dashboard_mobile.png"), full_page=True)

        browser.close()
        bad_csv_path.unlink(missing_ok=True)

    assert len(console_errors) == 0, f"Console errors found: {console_errors}"
    assert len(page_errors) == 0, f"Page errors found: {page_errors}"

    summary = {
        "status": "PASS",
        "execution_time_ms": analyze_payload["execution_time_ms"],
        "metrics": analyze_payload["metrics"],
        "checked_genes": checked_genes,
        "console_errors": len(console_errors),
        "page_errors": len(page_errors),
        "screenshots": [
            "docs/screenshots/g3_upload_desktop.png",
            "docs/screenshots/g3_dashboard_desktop.png",
            "docs/screenshots/g3_trace_dialog.png",
            "docs/screenshots/g3_dashboard_mobile.png",
        ],
    }
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
