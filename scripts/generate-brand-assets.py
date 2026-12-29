#!/usr/bin/env python3
"""Generate PNG app icons (public/icon.png, public/apple-icon.png) matching AlfaMark."""
from PIL import Image, ImageDraw

def render_icon(size: int, out_path: str) -> None:
    im = Image.new("RGB", (size, size), (41, 43, 37))  # Ink #292B25
    draw = ImageDraw.Draw(im)
    s = size / 64.0
    lw_outer = max(2, int(round(3.2 * s)))
    lw_inner = max(2, int(round(2.8 * s)))
    linen = (245, 242, 236)
    bronze = (148, 130, 100)

    # Outer arch
    draw.arc([13 * s, 9 * s, 51 * s, 47 * s], 180, 360, fill=linen, width=lw_outer)
    draw.line([(13 * s + lw_outer / 2, 28 * s), (13 * s + lw_outer / 2, 52 * s)], fill=linen, width=lw_outer)
    draw.line([(51 * s - lw_outer / 2, 28 * s), (51 * s - lw_outer / 2, 52 * s)], fill=linen, width=lw_outer)

    # Inner arch
    draw.arc([22.5 * s, 21 * s, 41.5 * s, 42 * s], 180, 360, fill=linen, width=lw_inner)
    draw.line([(22.5 * s + lw_inner / 2, 31.5 * s), (22.5 * s + lw_inner / 2, 52 * s)], fill=linen, width=lw_inner)
    draw.line([(41.5 * s - lw_inner / 2, 31.5 * s), (41.5 * s - lw_inner / 2, 52 * s)], fill=linen, width=lw_inner)

    # Bronze crossbar
    draw.line([(22.5 * s, 39.5 * s), (41.5 * s, 39.5 * s)], fill=bronze, width=max(2, int(round(3.0 * s))))

    im.save(out_path, "PNG", optimize=True)
    print(f"Saved {out_path} ({size}x{size})")

if __name__ == "__main__":
    render_icon(512, "public/icon.png")
    render_icon(180, "public/apple-icon.png")
