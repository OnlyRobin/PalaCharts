"""Check the Marketplace ZIP layout (files relative to the integration directory)."""
import json
import sys
from zipfile import ZipFile
from pathlib import PurePosixPath
with ZipFile(sys.argv[1]) as z:
    names = set(z.namelist())
    required = {"manifest.json", "__init__.py", "config_flow.py", "www/palacharts-card.js", "www/studio-panel.js", "www/migration.js", "www/inventory.js", "www/management.js", "brand/icon.png", "brand/icon@2x.png", "brand/dark_icon.png", "brand/dark_icon@2x.png", "translations/nl.json", "LICENSE", "THIRD_PARTY_NOTICES.txt"}
    assert required <= names, required - names
    assert all(not n.startswith("/") and ".." not in PurePosixPath(n).parts and not n.startswith("custom_components/") for n in names)
    m = json.loads(z.read("manifest.json"))
    assert m["domain"] == "palacharts" and m["version"] == "0.1.0-rc.23"
    version = m["version"]
    panel = z.read("www/studio-panel.js").decode()
    migration = z.read("www/migration.js").decode()
    inventory = z.read("www/inventory.js").decode()
    setup = z.read("__init__.py").decode()
    for module in ("inventory", "migration", "management", "palacharts-card"):
        assert f"./{module}.js?v={version}" in panel, module
    assert f"./inventory.js?v={version}" in migration
    assert f"STUDIO_VERSION='{version}'" in panel
    assert f"MIGRATION_VERSION='{version}'" in migration
    management = z.read("www/management.js").decode()
    assert f"MANAGEMENT_VERSION='{version}'" in management
    for module in ("inventory", "migration"):
        assert f"./{module}.js?v={version}" in management
    assert f"INVENTORY_VERSION='{version}'" in inventory
    assert f"studio-panel.js?v={version}" in setup
    assert f"palacharts-card.js?v={version}" in setup
    assert z.testzip() is None
print("PASS: Marketplace integration ZIP root, assets, version and CRC")
