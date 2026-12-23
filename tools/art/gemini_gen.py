"""Generate hero art with the Gemini image API from design/art/hero-prompts.json.

The API key is read from the GEMINI_API_KEY environment variable (set it yourself;
never commit it). Every call may be billed to your Google account.

Usage (from the repo root):
    python tools/art/gemini_gen.py --dry-run                 # print prompts, no API call
    python tools/art/gemini_gen.py --hero thanh-giong        # both variants of one hero
    python tools/art/gemini_gen.py --variant battle          # one variant, all heroes
    python tools/art/gemini_gen.py --all                     # everything (8 heroes x 2)

Output: assets/heroes/generated/<id>-<variant>.png
Battle variants are also chroma-keyed (green background removed) to
assets/heroes/generated/<id>-battle-cut.png.
"""
from __future__ import annotations

import argparse
import io
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROMPTS = ROOT / "design" / "art" / "hero-prompts.json"
OUT_DIR = ROOT / "assets" / "heroes" / "generated"
DEFAULT_MODEL = os.environ.get("GEMINI_IMAGE_MODEL", "gemini-2.5-flash-image")
ASPECT = {"card": "3:4", "battle": "2:3"}


def build_prompt(cfg: dict, hero: dict, variant: str) -> str:
    """Return the full text prompt for one hero and variant."""
    return f"{hero['subject']} {cfg['style_core']} {cfg['variants'][variant]}"


def chroma_key(png_bytes: bytes) -> bytes:
    """Make the flat green background transparent and crop to the figure."""
    import numpy as np
    from PIL import Image

    im = Image.open(io.BytesIO(png_bytes)).convert("RGBA")
    a = np.array(im).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    green = (g > 100) & (g > r + 40) & (g > b + 40)
    a[..., 3] = np.where(green, 0, 255)
    # soften the green fringe on edge pixels
    fringe = (g > r + 10) & (g > b + 10) & ~green
    a[..., 1] = np.where(fringe, (r + b) // 2, g)
    out = Image.fromarray(a.astype("uint8"), "RGBA")
    bbox = out.getbbox()
    if bbox:
        out = out.crop(bbox)
    buf = io.BytesIO()
    out.save(buf, "PNG")
    return buf.getvalue()


def generate(client, model: str, prompt: str, ref_path: Path | None, aspect: str) -> bytes:
    """Call Gemini once and return the first image as bytes."""
    from google.genai import types
    from PIL import Image

    contents: list = [prompt]
    if ref_path and ref_path.exists():
        contents.append("Match the art style of this reference image exactly, but draw a different character as described.")
        contents.append(Image.open(ref_path))
    try:
        config = types.GenerateContentConfig(
            response_modalities=["IMAGE"],
            image_config=types.ImageConfig(aspect_ratio=aspect),
        )
    except (AttributeError, TypeError):  # older SDK without image_config
        config = types.GenerateContentConfig(response_modalities=["IMAGE", "TEXT"])
    resp = client.models.generate_content(model=model, contents=contents, config=config)
    for part in resp.candidates[0].content.parts:
        if getattr(part, "inline_data", None) and part.inline_data.data:
            return part.inline_data.data
    raise RuntimeError("No image in response: " + str(getattr(resp, "text", ""))[:300])


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--hero", action="append", help="hero id (repeatable)")
    ap.add_argument("--variant", choices=["card", "battle"], action="append")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--model", default=DEFAULT_MODEL)
    ap.add_argument("--force", action="store_true", help="overwrite existing files")
    ap.add_argument("--no-ref", action="store_true", help="do not send the style reference image")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    cfg = json.loads(PROMPTS.read_text(encoding="utf-8"))
    heroes = [h for h in cfg["heroes"] if args.all or not args.hero or h["id"] in args.hero]
    if not args.all and not args.hero and not args.variant and not args.dry_run:
        ap.error("choose --hero, --variant, --all or --dry-run")
    variants = args.variant or ["card", "battle"]
    ref = None if args.no_ref else ROOT / cfg.get("style_reference", "")

    jobs = [(h, v) for h in heroes for v in variants]
    if args.dry_run:
        for h, v in jobs:
            print(f"--- {h['id']} / {v} ({ASPECT[v]})\n{build_prompt(cfg, h, v)}\n")
        print(f"{len(jobs)} image(s) would be generated with {args.model}.")
        return 0

    if not os.environ.get("GEMINI_API_KEY") and not os.environ.get("GOOGLE_API_KEY"):
        print("GEMINI_API_KEY is not set. Set it in your own terminal first.", file=sys.stderr)
        return 2
    from google import genai

    client = genai.Client()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for h, v in jobs:
        dest = OUT_DIR / f"{h['id']}-{v}.png"
        if dest.exists() and not args.force:
            print(f"skip {dest.name} (exists; use --force)")
            continue
        print(f"generating {dest.name} ...", flush=True)
        try:
            data = generate(client, args.model, build_prompt(cfg, h, v), ref, ASPECT[v])
        except Exception as e:  # keep going with the other heroes
            print(f"  failed: {e}", file=sys.stderr)
            continue
        dest.write_bytes(data)
        if v == "battle":
            (OUT_DIR / f"{h['id']}-battle-cut.png").write_bytes(chroma_key(data))
        print(f"  saved {dest.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
