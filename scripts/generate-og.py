#!/usr/bin/env python3
"""Generate per-locale Open Graph cards (public/og/{ru,be,en}.png, 1200x630)."""
import os
from PIL import Image, ImageDraw, ImageFont

FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]

def load_font(size: int, serif: bool = True) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    paths = [
        "/home/kuzminklk/computer-science/artificial-intelligence/web/digital-belarus/.cache/pixel-type-fonts/cormorant.ttf"
        if serif
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        *FONT_CANDIDATES,
    ]
    for path in paths:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()

CARDS = {
    "ru": {
        "eyebrow": "САЛОН-МАГАЗИН «АЛЬФА» · ВОЛКОВЫСК · УЛ. СОВЕТСКАЯ, 6",
        "title1": "Мебель, с которой",
        "title2": "спокойно дома",
        "sub": "Официальная секция BRW · 14 фабрик · Рассрочка 0% · Цены в BYN",
    },
    "be": {
        "eyebrow": "САЛОН-КРАМА «АЛЬФА» · ВАЎКАВЫСК · ВУЛ. САВЕЦКАЯ, 6",
        "title1": "Мэбля, з якой",
        "title2": "утульна дома",
        "sub": "Афіцыйная секцыя BRW · 14 фабрык · Растэрміноўка 0% · Цэны ў BYN",
    },
    "en": {
        "eyebrow": "ALFA FURNITURE SHOWROOM · VOLKOVYSK · 6 SOVETSKAYA ST.",
        "title1": "Quiet forms for",
        "title2": "a calm home",
        "sub": "Official BRW Section · 14 Partner Factories · 0% Instalments · BYN",
    },
}

def main() -> None:
    os.makedirs("public/og", exist_ok=True)
    hero = Image.open("public/images/editorial/hero-showroom.webp").convert("RGB")
    hero = hero.resize((1200, 630), Image.Resampling.LANCZOS)

    font_eyebrow = load_font(17, serif=False)
    font_title = load_font(76, serif=True)
    font_sub = load_font(22, serif=False)

    for locale, copy in CARDS.items():
        canvas = hero.copy().convert("RGBA")
        overlay = Image.new("RGBA", (1200, 630), (0, 0, 0, 0))
        odraw = ImageDraw.Draw(overlay)
        for x in range(1200):
            alpha = int(max(45, 225 - (x / 1200) * 165))
            odraw.line([(x, 0), (x, 630)], fill=(23, 24, 20, alpha))
        canvas = Image.alpha_composite(canvas, overlay).convert("RGB")
        draw = ImageDraw.Draw(canvas)

        # Architectural outer border
        draw.rectangle([28, 28, 1172, 602], outline=(148, 130, 100), width=1)
        draw.text((76, 84), copy["eyebrow"], font=font_eyebrow, fill=(214, 195, 165))
        draw.text((76, 175), copy["title1"], font=font_title, fill=(245, 242, 236))
        draw.text((76, 265), copy["title2"], font=font_title, fill=(214, 195, 165))
        draw.line([(76, 420), (360, 420)], fill=(148, 130, 100), width=2)
        draw.text((76, 455), copy["sub"], font=font_sub, fill=(233, 229, 220))
        draw.text((76, 535), "mebel-alfa.by  ·  +375 (1512) 5-10-47", font=font_eyebrow, fill=(201, 200, 189))

        out = f"public/og/{locale}.png"
        canvas.save(out, "PNG", optimize=True)
        print(f"Saved {out}")

if __name__ == "__main__":
    main()
