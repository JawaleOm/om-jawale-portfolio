"""
Build-time asset pipeline for Om Jawale's portfolio.
Copies original resume, portrait photo, and certificates unchanged into /assets,
renders upright WebP previews (~1600px long edge) and thumbnails (~600px long edge)
for all certificates and resume page 1, and generates /assets/og/og.png and
/assets/icons/apple-touch-icon.png.

Usage:
    python scripts/make_previews.py --source ../om-portfolio/source-assets
"""

from __future__ import annotations

import argparse
import json
import shutil
from pathlib import Path

import pymupdf
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SOURCE = ROOT.parent / "om-portfolio" / "source-assets"

PREVIEW_LONG_EDGE = 1600
THUMB_LONG_EDGE = 600
WEBP_QUALITY = 85


def resize_to_long_edge(img: Image.Image, long_edge: int) -> Image.Image:
    w, h = img.size
    if max(w, h) == long_edge:
        return img.copy()
    scale = long_edge / max(w, h)
    new_size = (max(1, round(w * scale)), max(1, round(h * scale)))
    return img.resize(new_size, Image.Resampling.LANCZOS)


def render_pdf_page(pdf_path: Path, page_index: int = 0, dpi: int = 220) -> Image.Image:
    doc = pymupdf.open(pdf_path)
    page = doc[page_index]
    pix = page.get_pixmap(dpi=dpi, alpha=False)
    return Image.frombytes("RGB", (pix.width, pix.height), pix.samples)


def save_webp_variants(img: Image.Image, slug: str, preview_dir: Path, thumb_dir: Path) -> dict:
    rgb = img.convert("RGB")
    preview = resize_to_long_edge(rgb, PREVIEW_LONG_EDGE)
    thumb = resize_to_long_edge(rgb, THUMB_LONG_EDGE)

    preview_path = preview_dir / f"{slug}.webp"
    thumb_path = thumb_dir / f"{slug}.webp"

    preview.save(preview_path, "WEBP", quality=WEBP_QUALITY, method=6)
    thumb.save(thumb_path, "WEBP", quality=82, method=6)

    return {
        "slug": slug,
        "preview": f"assets/certificates/preview/{slug}.webp",
        "thumb": f"assets/certificates/thumb/{slug}.webp",
        "previewWidth": preview.width,
        "previewHeight": preview.height,
        "thumbWidth": thumb.width,
        "thumbHeight": thumb.height,
    }


def draw_oj_monogram(size: int) -> Image.Image:
    """Draw the original OJ orbit+circuit monogram at 4x scale and downsample for crisp edges."""
    base = 180
    scale = 4 * (size / base)
    s = round(base * scale)
    img = Image.new("RGBA", (s, s), (10, 10, 10, 255))
    draw = ImageDraw.Draw(img)

    def px(v: float) -> int:
        return round(v * scale)

    pad = px(6)
    draw.rounded_rectangle(
        [pad, pad, s - pad, s - pad],
        radius=px(36),
        fill=(18, 18, 18, 255),
        outline=(42, 42, 42, 255),
        width=max(2, px(3)),
    )

    lime = (200, 255, 0, 255)
    sw = max(4, px(13))

    # "O" as an orbital ring on the left
    draw.ellipse([px(30), px(48), px(96), px(114)], outline=lime, width=sw)
    # Orbital node dot at top-right of O
    nr = max(3, px(9))
    nx, ny = px(88), px(52)
    draw.ellipse([nx - nr, ny - nr, nx + nr, ny + nr], fill=lime)

    # "J" vertical stem + smooth bottom hook ending in circuit-trace node
    jx = px(132)
    draw.rounded_rectangle(
        [jx - sw // 2, px(48), jx + sw // 2, px(112)],
        radius=sw // 2,
        fill=lime,
    )
    draw.arc([px(88), px(86), jx + sw // 2, px(134)], start=0, end=155, fill=lime, width=sw)
    jr = max(3, px(9))
    tx, ty = px(86), px(122)
    draw.ellipse([tx - jr, ty - jr, tx + jr, ty + jr], fill=lime)

    return img.resize((size, size), Image.Resampling.LANCZOS)


def generate_apple_touch_icon(icons_dir: Path) -> None:
    img = draw_oj_monogram(180)
    img.save(icons_dir / "apple-touch-icon.png", "PNG")


def generate_og_image(photo_path: Path, og_dir: Path) -> None:
    width, height = 1200, 630
    canvas = Image.new("RGB", (width, height), (10, 10, 10))
    draw = ImageDraw.Draw(canvas)

    # Subtle grid and lime corner glow
    for x in range(0, width, 60):
        draw.line([(x, 0), (x, height)], fill=(18, 18, 18), width=1)
    for y in range(0, height, 60):
        draw.line([(0, y), (width, y)], fill=(18, 18, 18), width=1)

    # Left lime vertical accent bar
    draw.rectangle([0, 0, 10, height], fill=(200, 255, 0))

    # Card container on right for portrait photo
    photo = Image.open(photo_path).convert("RGB")
    target_w, target_h = 340, 430
    scale = max(target_w / photo.width, target_h / photo.height)
    resized = photo.resize((round(photo.width * scale), round(photo.height * scale)), Image.Resampling.LANCZOS)
    left = max(0, (resized.width - target_w) // 2)
    top = max(0, int((resized.height - target_h) * 0.15))
    cropped = resized.crop((left, top, left + target_w, top + target_h))

    card_x, card_y = 780, 100
    draw.rounded_rectangle([card_x - 6, card_y - 6, card_x + target_w + 6, card_y + target_h + 6], radius=18, outline=(200, 255, 0), width=3)
    canvas.paste(cropped, (card_x, card_y))

    # OJ monogram badge top-left (supersampled)
    badge = draw_oj_monogram(60).convert("RGB")
    canvas.paste(badge, (72, 70))

    # Typography using Windows / system fallback fonts if available
    def load_font(candidates: list[str], size: int):
        for c in candidates:
            p = Path(c)
            if p.exists():
                return ImageFont.truetype(str(p), size)
        return ImageFont.load_default()

    bold_font = load_font([
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\seguibld.ttf",
        r"C:\Windows\Fonts\DejaVuSans-Bold.ttf",
    ], 72)
    sub_font = load_font([
        r"C:\Windows\Fonts\seguisb.ttf",
        r"C:\Windows\Fonts\arial.ttf",
    ], 30)
    mono_font = load_font([
        r"C:\Windows\Fonts\consolab.ttf",
        r"C:\Windows\Fonts\consola.ttf",
        r"C:\Windows\Fonts\arial.ttf",
    ], 22)

    draw.text((150, 86), "PORTFOLIO", fill=(200, 255, 0), font=mono_font)
    draw.text((72, 195), "OM JAWALE", fill=(245, 245, 245), font=bold_font)

    # Pill badge: MCA - IMED
    draw.rounded_rectangle([72, 290, 260, 338], radius=24, fill=(22, 22, 22), outline=(200, 255, 0), width=2)
    draw.text((98, 302), "MCA - IMED", fill=(200, 255, 0), font=mono_font)

    draw.text((72, 375), "Building Intelligent Systems.", fill=(245, 245, 245), font=sub_font)
    draw.text((72, 418), "Turning Ideas Into Impact.", fill=(160, 160, 160), font=sub_font)
    draw.text((72, 515), "github.com/JawaleOm  |  Nagpur, India", fill=(160, 160, 160), font=mono_font)

    canvas.save(og_dir / "og.png", "PNG", optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    args = parser.parse_args()
    src = args.source.resolve()
    if not src.exists():
        raise FileNotFoundError(f"Source assets directory not found: {src}")

    assets = ROOT / "assets"
    photo_dir = assets / "photo"
    resume_dir = assets / "resume"
    orig_dir = assets / "certificates" / "original"
    preview_dir = assets / "certificates" / "preview"
    thumb_dir = assets / "certificates" / "thumb"
    icons_dir = assets / "icons"
    og_dir = assets / "og"

    for d in (photo_dir, resume_dir, orig_dir, preview_dir, thumb_dir, icons_dir, og_dir):
        d.mkdir(parents=True, exist_ok=True)

    # 1. Portrait photo (unchanged copy)
    photo_src = src / "Professional_Photo.jpeg"
    photo_dst = photo_dir / "om-jawale.jpeg"
    shutil.copy2(photo_src, photo_dst)

    # 2. Resume (unchanged copy of Om_Jawale_Resume.pdf + page 1 WebP fallback)
    resume_src = src / "Om_Jawale_Resume.pdf"
    resume_dst = resume_dir / "Om_Jawale_Resume.pdf"
    shutil.copy2(resume_src, resume_dst)
    resume_img = render_pdf_page(resume_src, page_index=0, dpi=200)
    resume_preview = resize_to_long_edge(resume_img, 1400)
    resume_preview.save(resume_dir / "resume-preview.webp", "WEBP", quality=86, method=6)

    # 3. Certificates: copy originals with clean lowercase-kebab names and render upright previews
    copies = {
        "Codec_Technologies_-_Internship_Certificate.pdf": "codec-technologies-internship.pdf",
        "Course_Om_Jawale.pdf": "codec-technologies-training-program.pdf",
        "Data_Analytics_Certificate_.pdf": "itrnity-infotech-data-analytics.pdf",
        "Power_BI_Desktop_Certificate.pdf": "microsoft-learn-power-bi.pdf",
        "Om_s_Hackathon_Certiificate_.png": "sandbox-hackathon-2026.png",
        "Om_s_Hackathon_Certiificate_.pdf": "sandbox-hackathon-2026.pdf",
        "certificate.png": "vbyld-2026-participation.png",
    }
    for src_name, dst_name in copies.items():
        shutil.copy2(src / src_name, orig_dir / dst_name)

    manifest = []

    # 1) Sandbox Hackathon 2026 (PNG original is already crisp & upright)
    hackathon_img = Image.open(orig_dir / "sandbox-hackathon-2026.png")
    manifest.append(save_webp_variants(hackathon_img, "sandbox-hackathon-2026", preview_dir, thumb_dir))

    # 2) Codec Internship PDF (upright)
    manifest.append(save_webp_variants(
        render_pdf_page(orig_dir / "codec-technologies-internship.pdf", 0),
        "codec-internship",
        preview_dir,
        thumb_dir,
    ))

    # 3) Codec Training Program PDF (upright)
    manifest.append(save_webp_variants(
        render_pdf_page(orig_dir / "codec-technologies-training-program.pdf", 0),
        "codec-training",
        preview_dir,
        thumb_dir,
    ))

    # 4) Itrnity Internship PDF page 1 (upright)
    manifest.append(save_webp_variants(
        render_pdf_page(orig_dir / "itrnity-infotech-data-analytics.pdf", 0),
        "itrnity-internship",
        preview_dir,
        thumb_dir,
    ))

    # 5) Itrnity Course Completion PDF page 2 (sideways in PDF -> rotate 90 deg CCW)
    itrnity_p2 = render_pdf_page(orig_dir / "itrnity-infotech-data-analytics.pdf", 1)
    itrnity_p2_upright = itrnity_p2.rotate(90, expand=True)
    manifest.append(save_webp_variants(itrnity_p2_upright, "itrnity-course", preview_dir, thumb_dir))

    # 6) Microsoft Learn Power BI PDF (sideways in PDF -> rotate 90 deg CW so Microsoft logo is top-left)
    pbi = render_pdf_page(orig_dir / "microsoft-learn-power-bi.pdf", 0)
    pbi_upright = pbi.rotate(-90, expand=True)
    manifest.append(save_webp_variants(pbi_upright, "power-bi-secure-data-access", preview_dir, thumb_dir))

    # 7) MY Bharat VBYLD 2026 PNG (upright)
    vbyld_img = Image.open(orig_dir / "vbyld-2026-participation.png")
    manifest.append(save_webp_variants(vbyld_img, "vbyld-2026-participation", preview_dir, thumb_dir))

    # Save manifest for verification
    (assets / "certificates" / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    # 4. Icons & OG image
    generate_apple_touch_icon(icons_dir)
    generate_og_image(photo_dst, og_dir)

    print(f"Asset pipeline complete. Generated {len(manifest)} certificate entries.")
    for item in manifest:
        print(f" - {item['slug']}: preview={item['previewWidth']}x{item['previewHeight']}, thumb={item['thumbWidth']}x{item['thumbHeight']}")


if __name__ == "__main__":
    main()
