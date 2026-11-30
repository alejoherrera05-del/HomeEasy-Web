"""Create exact lossless WebP derivatives; never modify the approved PNG masters.

Run with Python + Pillow only when source artwork changes. The generated files are
committed, so production and CI do not need Python or an image conversion step.
"""

from hashlib import sha256
import json
from pathlib import Path
import re

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
ASSETS_MODULE = ROOT / "src/components/hommyAssets.js"
HERO_MASTERS = [
    "/assets/hero-scene-v6/furniture-original.png",
    "/assets/hero-scene-v6/side-table-original.png",
    "/assets/hero-scene-v6/plant-original.png",
    "/assets/hommy-hero-approved.png",
]


def main():
    sources = HERO_MASTERS + re.findall(
        r'"(/assets/[^"\n]+\.png)"', ASSETS_MODULE.read_text()
    )
    records = []
    for source in dict.fromkeys(sources):
        original = ROOT / "public" / source.lstrip("/")
        derived = original.with_suffix(".lossless.webp")
        source_bytes = original.read_bytes()
        with Image.open(original) as image:
            rgba = image.convert("RGBA")
            options = {
                "format": "WEBP",
                "lossless": True,
                "quality": 100,
                "method": 6,
                "exact": True,
            }
            if image.info.get("icc_profile"):
                options["icc_profile"] = image.info["icc_profile"]
            rgba.save(derived, **options)
            expected_pixels = rgba.tobytes()
            with Image.open(derived) as decoded:
                actual_pixels = decoded.convert("RGBA").tobytes()
                assert decoded.size == rgba.size, f"Geometry changed: {source}"
                assert actual_pixels == expected_pixels, f"Pixels changed: {source}"
                assert decoded.info.get("icc_profile") == image.info.get("icc_profile"), (
                    f"Colour profile changed: {source}"
                )
            assert original.read_bytes() == source_bytes, f"Master changed: {source}"
            record = {
                "original": source,
                "derived": "/" + str(derived.relative_to(ROOT / "public")),
                "width": rgba.width,
                "height": rgba.height,
                "original_bytes": len(source_bytes),
                "derived_bytes": derived.stat().st_size,
                "original_sha256": sha256(source_bytes).hexdigest(),
                "derived_sha256": sha256(derived.read_bytes()).hexdigest(),
                "rgba_sha256": sha256(expected_pixels).hexdigest(),
                "decoded_rgba_equal": True,
                "colour_profile_equal": True,
            }
            records.append(record)
            print(f"{len(source_bytes):>9} -> {derived.stat().st_size:>9}  {source}")

    output = ROOT / "docs/audit-2026-11-30/performance-assets.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps({
        "conversion": "Pillow WebP lossless=True, quality=100, method=6, exact=True",
        "verification": "Decoded dimensions, RGBA bytes and ICC profile equal; PNG masters unchanged",
        "assets": records,
    }, indent=2) + "\n")
    print(f"Verified {len(records)} exact derivatives. Manifest: {output.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
