"""Publish the tested stable 2.5.0 WASM without replacing archived versions."""
import json
from pathlib import Path
import re

root = Path(__file__).resolve().parents[2]
manifest = json.loads((root / "Lumino/wasm/manifest.json").read_text())
assert manifest["engine"] == "2.5.0"
assert manifest["source"] == "880e42a433f69b92684608250d1cbb148c1b4d8a"
assert re.fullmatch(r"build-\d+", manifest["build"])
for name in ("jsSha256", "wasmSha256"):
    assert re.fullmatch(r"[a-f0-9]{64}", manifest[name])
encoded = json.dumps(manifest, separators=(",", ":"))

def replace_once(s, old, new):
    assert s.count(old) == 1, "Unexpected source: " + old[:80]
    return s.replace(old, new, 1)

p = root / "Lumino/static/playground.js"
s = p.read_text(encoding="utf-8")
match = re.search(r'const builds=\{native:(\{[^\n]*?\}),(v2456:|v2453:)', s)
assert match
previous = json.loads(match.group(1))
if match.group(2) == "v2453:":
    assert previous["engine"] == "2.4.56"
    s = replace_once(s, match.group(0), "const builds={native:" + encoded + ",v2456:" + match.group(1) + ",v2453:")
    s = replace_once(s, '["native","v2453","v2451","dev3","legacy"]', '["native","v2456","v2453","v2451","dev3","legacy"]')
    s = replace_once(s, '(value==="native"||value==="v2453")', '(value==="native"||value==="v2456"||value==="v2453")')
    s = s.replace('value!=="native"&&value!=="v2453"', 'value!=="native"&&value!=="v2456"&&value!=="v2453"')
else:
    assert previous["engine"] == "2.5.0"
    s = replace_once(s, match.group(0), "const builds={native:" + encoded + ",v2456:")
p.write_text(s, encoding="utf-8")

p = root / "index.html"
s = p.read_text(encoding="utf-8")
if 'value="v2456"' not in s:
    s = replace_once(s, '<option value="native" selected>2.4.56 · C++ / WASM</option>', '<option value="native" selected>2.5.0 · C++ / WASM</option><option value="v2456">2.4.56 · C++ / WASM</option>')
    s = s.replace("2456-versions", "250-versions")
    s = s.replace("native-2.4.56-lvm", "native-2.5.0")
    s = s.replace("Guide-Lumino-2.4.51.md", "Guide-Lumino.md")
    s = s.replace("Discover Lumino 2.4.56.", "Discover Lumino 2.5.0.")
    s = s.replace("Discover Lumino 2.4.56: optimized native LVM bytecode, compact LVS collections, LCE and string encoding.", "Discover Lumino 2.5.0: HPE call kernels, dense integer dictionaries, QMA and grouped module imports.")
    s = s.replace("Loading Lumino 2.4.56 WebAssembly", "Loading Lumino 2.5.0 WebAssembly")
    s = s.replace("Lumino 2.4.56, 2.4.53, 2.4.51 and 2.3-dev3 use", "Lumino 2.5.0, 2.4.56, 2.4.53, 2.4.51 and 2.3-dev3 use")
p.write_text(s, encoding="utf-8")

p = root / "Lumino/README.md"
s = p.read_text(encoding="utf-8")
if not s.startswith("# Lumino Playground — 2.5.0"):
    s = s.replace("# Lumino Playground — 2.4.56", "# Lumino Playground — 2.5.0", 1)
    s = s.replace("The root index.html supports 2.4.56", "The Playground supports 2.5.0, 2.4.56")
    s = s.replace("82672f4e4688ee041e604c45c2f466185a5ed8bf", manifest["source"])
    s = s.replace("Lumino/build/prepare_web.py", "Lumino/build/prepare_250.py")
    s = s.replace("2.4.56 is the default validated browser engine.", "2.4.56 remains an archived validated browser engine.")
    s += "\n2.5.0 is the default after a verified C++23 browser build. Regression tests cover HPE call parity, dense dictionaries, codecs, QMA and grouped module imports. Browser restrictions remain unchanged.\n"
p.write_text(s, encoding="utf-8")
