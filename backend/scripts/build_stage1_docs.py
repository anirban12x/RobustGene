"""Generate docs/stage1/REPORT.docx and docs/stage1/PRESENTATION.pptx from Markdown sources."""

from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.shared import Pt, RGBColor
from pptx import Presentation
from pptx.dml.color import RGBColor as PptxRGB
from pptx.enum.shapes import MSO_SHAPE
from pptx.util import Inches, Pt as PptxPt

REPO_ROOT = Path(__file__).resolve().parents[2]
STAGE1_DIR = REPO_ROOT / "docs" / "stage1"


def build_docx() -> None:
    report_md = (STAGE1_DIR / "REPORT.md").read_text(encoding="utf-8")
    doc = Document()

    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Calibri"
    normal_style.font.size = Pt(11)

    for raw_line in report_md.splitlines():
        line = raw_line.strip()
        if not line or line == "---":
            continue
        if line.startswith("# "):
            h = doc.add_heading(line[2:].strip(), level=0)
            for run in h.runs:
                run.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)
        elif line.startswith("## "):
            h = doc.add_heading(line[3:].strip(), level=1)
            for run in h.runs:
                run.font.color.rgb = RGBColor(0x0F, 0x17, 0x2A)
        elif line.startswith("### "):
            doc.add_heading(line[4:].strip(), level=2)
        elif line.startswith("- ") or line.startswith("* "):
            doc.add_paragraph(line[2:].strip(), style="List Bullet")
        elif line[0].isdigit() and ". " in line[:5]:
            idx = line.index(". ")
            doc.add_paragraph(line[idx + 2 :].strip(), style="List Number")
        else:
            doc.add_paragraph(line.replace("**", "").replace("`", ""))

    out_path = STAGE1_DIR / "REPORT.docx"
    doc.save(out_path)
    print(f"Wrote {out_path}")


def build_pptx() -> None:
    slides_md = (REPO_ROOT / "docs" / "SLIDES.md").read_text(encoding="utf-8")
    sections = [s.strip() for s in slides_md.split("\n---\n") if "## Slide " in s]

    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    bg_white = PptxRGB(0xFF, 0xFF, 0xFF)
    header_slate = PptxRGB(0xF1, 0xF5, 0xF9)
    ink_dark = PptxRGB(0x0F, 0x17, 0x2A)
    ink_muted = PptxRGB(0x47, 0x55, 0x69)
    border_col = PptxRGB(0xCB, 0xD5, 0xE1)
    accent_blue = PptxRGB(0x1D, 0x4E, 0xD8)

    for idx, block in enumerate(sections, start=1):
        lines = [ln.strip() for ln in block.splitlines() if ln.strip()]
        title_line = next((ln for ln in lines if ln.startswith("## Slide ")), f"## Slide {idx}")
        title = title_line.split(":", 1)[-1].strip()
        body_lines = [ln for ln in lines if not ln.startswith("## Slide ") and not ln.startswith("# ")]

        slide = prs.slides.add_slide(blank_layout)
        bg = slide.background
        fill = bg.fill
        fill.solid()
        fill.fore_color.rgb = bg_white

        # Header strip
        strip = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.5), Inches(0.4), Inches(12.333), Inches(0.9))
        strip.fill.solid()
        strip.fill.fore_color.rgb = header_slate
        strip.line.color.rgb = ink_dark
        strip.line.width = PptxPt(1)

        # Left 4px accent bar
        bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.5), Inches(0.4), Inches(0.08), Inches(0.9))
        bar.fill.solid()
        bar.fill.fore_color.rgb = accent_blue
        bar.line.fill.background()

        tf_title = strip.text_frame
        tf_title.margin_left = Inches(0.25)
        p_t = tf_title.paragraphs[0]
        p_t.text = f"{idx:02d} · {title}"
        p_t.font.name = "Calibri"
        p_t.font.size = PptxPt(24)
        p_t.font.bold = True
        p_t.font.color.rgb = ink_dark

        # Body panel
        panel = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.5), Inches(1.5), Inches(12.333), Inches(5.3))
        panel.fill.solid()
        panel.fill.fore_color.rgb = bg_white
        panel.line.color.rgb = border_col
        panel.line.width = PptxPt(1)

        tf_body = panel.text_frame
        tf_body.word_wrap = True
        tf_body.margin_left = Inches(0.35)
        tf_body.margin_right = Inches(0.35)
        tf_body.margin_top = Inches(0.3)

        first = True
        for raw in body_lines:
            clean = raw.lstrip("-*0123456789. ").replace("**", "").replace("`", "").replace("$", "")
            p = tf_body.paragraphs[0] if first else tf_body.add_paragraph()
            first = False
            p.text = f"• {clean}" if raw.startswith("-") or raw[0].isdigit() else clean
            p.font.name = "Calibri"
            p.font.size = PptxPt(18)
            p.font.color.rgb = ink_dark if not raw.startswith("-") else ink_muted
            p.space_after = PptxPt(10)

        # Footer
        foot = slide.shapes.add_textbox(Inches(0.5), Inches(6.95), Inches(12.333), Inches(0.35))
        pf = foot.text_frame.paragraphs[0]
        pf.text = f"RobustGene · Group 14 · 7th Semester Final | Slide {idx} of {len(sections)}"
        pf.font.size = PptxPt(11)
        pf.font.color.rgb = ink_muted

    out_path = STAGE1_DIR / "PRESENTATION.pptx"
    prs.save(out_path)
    print(f"Wrote {out_path} ({len(sections)} slides)")


if __name__ == "__main__":
    build_docx()
    build_pptx()
