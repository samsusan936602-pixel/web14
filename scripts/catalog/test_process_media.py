import json
import tempfile
import unittest
from pathlib import Path

from PIL import Image

from scripts.catalog.process_media import (
    CANVAS_SIZE,
    PACKSHOT_BACKGROUND,
    process_report,
)


class ProcessMediaTest(unittest.TestCase):
    def make_report(self, root: Path, size=(1800, 1200), role="packshot") -> Path:
        source = root / "source.png"
        Image.new("RGB", size, "#8b2f1d").save(source)
        report = root / "report.json"
        report.write_text(
            json.dumps(
                {
                    "items": [
                        {
                            "familyId": "real-fishing-product",
                            "familyName": "Real Fishing Product",
                            "mediaIndex": 0,
                            "role": role,
                            "sourceWidth": size[0],
                            "sourceHeight": size[1],
                            "rawPath": str(source),
                            "authenticity": "real-product-photography",
                            "rightsBasis": "Authorized feed",
                            "sourceUrl": "https://example.com/product.png",
                        }
                    ]
                }
            ),
            encoding="utf-8",
        )
        return report

    def test_packshot_uses_square_canvas_without_cropping(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            output = root / "output"
            result = process_report(self.make_report(root), output)
            target = Path(result["items"][0]["processedPath"])
            with Image.open(target) as image:
                self.assertEqual(image.size, (CANVAS_SIZE, CANVAS_SIZE))
                corner = image.convert("RGB").getpixel((0, 0))
                expected = Image.new("RGB", (1, 1), PACKSHOT_BACKGROUND).getpixel((0, 0))
                self.assertLess(sum(abs(a - b) for a, b in zip(corner, expected)), 18)
                center = image.convert("RGB").getpixel((800, 800))
                self.assertGreater(center[0], center[1])

    def test_rejects_source_below_resolution_gate(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            with self.assertRaisesRegex(ValueError, "below 1200px"):
                process_report(self.make_report(root, size=(900, 900)), root / "output")

    def test_rejects_incorrect_recorded_dimensions(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            report = self.make_report(root)
            data = json.loads(report.read_text(encoding="utf-8"))
            data["items"][0]["sourceWidth"] = 2000
            report.write_text(json.dumps(data), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "do not match"):
                process_report(report, root / "output")

    def test_rejects_generated_media(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            report = self.make_report(root)
            data = json.loads(report.read_text(encoding="utf-8"))
            data["items"][0]["authenticity"] = "ai-generated"
            report.write_text(json.dumps(data), encoding="utf-8")
            with self.assertRaisesRegex(
                ValueError, "only verified real-product photography"
            ):
                process_report(report, root / "output")


if __name__ == "__main__":
    unittest.main()
