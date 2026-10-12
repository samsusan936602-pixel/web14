import io
import json
from pathlib import Path
from PIL import Image, ImageOps

manifest = json.loads(Path("output/real-catalog-image-manifest.json").read_text(encoding="utf-8"))

for item in manifest:
    source = Path(item["raw"])
    target = source.with_suffix(".webp")
    with Image.open(io.BytesIO(source.read_bytes())) as image:
        image = ImageOps.exif_transpose(image).convert("RGB")
        image.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
        image.save(target, "WEBP", quality=86, method=6)
    source.unlink()

print(f"Converted {len(manifest)} authorized catalog images to WebP")
