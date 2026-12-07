"""Check the Marketplace ZIP layout (files relative to the integration directory)."""
import json
import sys
from zipfile import ZipFile
from pathlib import PurePosixPath
with ZipFile(sys.argv[1]) as z:
    names = set(z.namelist())
    required = {"manifest.json", "__init__.py", "config_flow.py", "www/palacharts-card.js", "www/studio-panel.js", "www/migration.js", "www/inventory.js", "brand/icon.png", "brand/icon@2x.png", "brand/dark_icon.png", "brand/dark_icon@2x.png", "translations/nl.json", "LICENSE", "THIRD_PARTY_NOTICES.txt"}
    assert required <= names, required - names
    assert all(not n.startswith("/") and ".." not in PurePosixPath(n).parts and not n.startswith("custom_components/") for n in names)
    m = json.loads(z.read("manifest.json"))
    assert m["domain"] == "palacharts" and m["version"] == "0.1.0-rc.16"
    assert z.testzip() is None
print("PASS: Marketplace integration ZIP root, assets, version and CRC")
