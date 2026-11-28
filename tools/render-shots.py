#!/usr/bin/env python3
"""Paints the recorded canvas commands from record-shots.mjs into JPEG
screenshots with Pillow. Usage: python3 tools/render-shots.py"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "tools", "shots-data.json")
OUT_DIR = os.path.join(ROOT, "screenshots")
WIDTH, HEIGHT = 1280, 720
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REGULAR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def parse_colour(value, alpha):
    text = str(value).lstrip("#")
    if len(text) == 3:
        text = "".join(ch * 2 for ch in text)
    red = int(text[0:2], 16)
    green = int(text[2:4], 16)
    blue = int(text[4:6], 16)
    return (red, green, blue, int(max(0.0, min(1.0, alpha)) * 255))


def font_for(size, bold):
    path = FONT_BOLD if bold else FONT_REGULAR
    return ImageFont.truetype(path, max(8, int(round(size))))


def paint(commands):
    image = Image.new("RGBA", (WIDTH, HEIGHT), (255, 255, 255, 255))
    for command in commands:
        kind = command["type"]
        alpha = command.get("alpha", 1)
        overlay = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay)
        if kind == "poly":
            points = [(float(x), float(y)) for x, y in command["points"]]
            if len(points) >= 3:
                draw.polygon(points, fill=parse_colour(command["fill"], alpha))
        elif kind == "lines":
            points = [(float(x), float(y)) for x, y in command["points"]]
            if command.get("closed") and len(points) > 2:
                points = points + [points[0]]
            if len(points) >= 2:
                draw.line(
                    points,
                    fill=parse_colour(command["stroke"], alpha),
                    width=max(1, int(round(command.get("width", 1)))),
                    joint="curve",
                )
        elif kind == "text":
            font = font_for(command["size"], command.get("bold"))
            align = command.get("align", "left")
            anchor = {"left": "ls", "center": "ms", "right": "rs"}.get(align, "ls")
            draw.text(
                (float(command["x"]), float(command["y"])),
                command["text"],
                font=font,
                fill=parse_colour(command["colour"], alpha),
                anchor=anchor,
            )
        image.alpha_composite(overlay)
    return image.convert("RGB")


def main():
    with open(DATA, "r", encoding="utf-8") as handle:
        shots = json.load(handle)
    os.makedirs(OUT_DIR, exist_ok=True)
    for name in sorted(shots):
        image = paint(shots[name])
        path = os.path.join(OUT_DIR, name)
        image.save(path, "JPEG", quality=86)
        size = os.path.getsize(path)
        print(f"{name}: {size} bytes")
        if size > 262144:
            print(f"WARNING: {name} exceeds the 256 KiB screenshot cap", file=sys.stderr)


if __name__ == "__main__":
    main()
