import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

CANVAS_SIZE = 1600
PACKSHOT_MAX_SIZE = 1376
MIN_SOURCE_LONGEST_SIDE = 1200
PACKSHOT_BACKGROUND = "#f5f1e8"


def process_item(item: dict, output_root: Path) -> dict:
    if item.get("authenticity") != "real-product-photography":
        raise ValueError(
            f"{item['familyId']}: only verified real-product photography "
            "may be processed"
        )

    source = Path(item["rawPath"])
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened).convert("RGB")
        actual_width, actual_height = image.size
        if (actual_width, actual_height) != (
            int(item["sourceWidth"]),
            int(item["sourceHeight"]),
        ):
            raise ValueError(
                f"{item['familyId']}: recorded dimensions "
                f"{item['sourceWidth']}x{item['sourceHeight']} do not match "
                f"{actual_width}x{actual_height}"
            )
        if max(actual_width, actual_height) < MIN_SOURCE_LONGEST_SIDE:
            raise ValueError(
                f"{item['familyId']}: source longest side is below "
                f"{MIN_SOURCE_LONGEST_SIDE}px"
            )

        family_dir = output_root / item["familyId"]
        family_dir.mkdir(parents=True, exist_ok=True)
        target = family_dir / f"{int(item['mediaIndex']) + 1:02d}-{item['role']}.webp"

        if item["role"] == "lifestyle":
            result = ImageOps.fit(
                image,
                (CANVAS_SIZE, CANVAS_SIZE),
                method=Image.Resampling.LANCZOS,
            )
        else:
            image.thumbnail(
                (PACKSHOT_MAX_SIZE, PACKSHOT_MAX_SIZE),
                Image.Resampling.LANCZOS,
            )
            result = Image.new("RGB", (CANVAS_SIZE, CANVAS_SIZE), PACKSHOT_BACKGROUND)
            result.paste(
                image,
                (
                    (CANVAS_SIZE - image.width) // 2,
                    (CANVAS_SIZE - image.height) // 2,
                ),
            )
        result.save(target, "WEBP", quality=90, method=6)

    return {
        **item,
        "localPath": f"/images/driftline/products/verified/{item['familyId']}/{target.name}",
        "processedPath": str(target),
        "processedWidth": CANVAS_SIZE,
        "processedHeight": CANVAS_SIZE,
    }


def process_report(report_path: Path, output_root: Path) -> dict:
    report = json.loads(report_path.read_text(encoding="utf-8"))
    with ThreadPoolExecutor(max_workers=8) as executor:
        processed = list(
            executor.map(
                lambda item: process_item(item, output_root),
                report["items"],
            )
        )
    return {"items": processed}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--report",
        type=Path,
        default=Path("output/catalog-download-report.json"),
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("public/images/driftline/products/verified"),
    )
    parser.add_argument(
        "--processed-report",
        type=Path,
        default=Path("output/catalog-processed-media.json"),
    )
    args = parser.parse_args()
    result = process_report(args.report, args.output)
    args.processed_report.parent.mkdir(parents=True, exist_ok=True)
    args.processed_report.write_text(
        json.dumps(result, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Processed {len(result['items'])} verified real-product images.")


if __name__ == "__main__":
    main()
