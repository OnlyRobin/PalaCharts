"""Reuse the existing PalaCharts icon for Home Assistant local integration branding."""
import argparse
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
from PIL import Image

root = Path(__file__).resolve().parents[1]
folder = root / "custom_components/palacharts/brand"
files = {
    "icon.png": 256, "icon@2x.png": 512,
    "dark_icon.png": 256, "dark_icon@2x.png": 512,
}
parser = argparse.ArgumentParser()
parser.add_argument("--check-archive")
args = parser.parse_args()
if args.check_archive:
    with ZipFile(args.check_archive) as z:
        for name, size in files.items():
            path = f"custom_components/palacharts/brand/{name}"
            with Image.open(BytesIO(z.read(path))) as im:
                assert im.format == "PNG" and im.size == (size, size), path
                im.verify()
    print("PASS: four local integration brand PNGs in Studio release ZIP")
else:
    folder.mkdir(parents=True, exist_ok=True)
    with Image.open(root / "brand/icon.png") as original:
        source = original.convert("RGBA")
        assert source.width == source.height
        for name, size in files.items():
            source.resize((size, size), Image.Resampling.LANCZOS).save(folder / name, optimize=True)
    print("Created 256px/512px light and dark PalaCharts icons")
