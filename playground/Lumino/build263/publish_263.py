"""Publish only the pinned, validated 2.6.3 browser build. Preserve archives and READMEs."""
import hashlib,json,re
from pathlib import Path
root=Path(__file__).resolve().parents[2]
manifest=json.loads((root/"Lumino/wasm/manifest-263.json").read_text())
assert manifest["engine"]=="2.6.3"
assert manifest["source"]=="22d6a5132c2663b4809a392aed6ebb5e8d7a5c97"
assert re.fullmatch(r"build-\d+",manifest["build"])
for name,key in [("lumino.js","jsSha256"),("lumino.wasm","wasmSha256")]:
    p=root/"Lumino/wasm"/manifest["build"]/name
    assert hashlib.sha256(p.read_bytes()).hexdigest()==manifest[key]
encoded=json.dumps(manifest,separators=(",",":"))
def once(s,old,new):
    assert s.count(old)==1, "Unexpected source: "+old[:100]
    return s.replace(old,new,1)
p=root/"Lumino/static/playground.js"
s=p.read_text(encoding="utf-8")
if 'const builds={v263:' not in s:
    s=once(s,'const builds={v262:', 'const builds={v263:'+encoded+',v262:')
    s=once(s,'function is26(value){return value==="v260"||value==="v262";}', 'function is26(value){return value==="v260"||value==="v262"||value==="v263";}')
    s=once(s,'["v262","v260","native"','["v263","v262","v260","native"')
    s=once(s,'includes(value))value="v262"','includes(value))value="v263"')
    s=once(s,'selectEngine(get(ENGINE)||"v262")','selectEngine(get(ENGINE)||"v263")')
else:
    s,n=re.subn(r'const builds=\{v263:\{[^\n]*?\},v262:', 'const builds={v263:'+encoded+',v262:',s,count=1)
    assert n==1
p.write_text(s,encoding="utf-8")
p=root/"index.html";s=p.read_text(encoding="utf-8")
if 'value="v263"' not in s:
    s=once(s,'<option value="v262" selected>','<option value="v263" selected>2.6.3 · C++ / WASM</option><option value="v262">')
    s=s.replace('including Lumino 2.6.2 and historical versions.','including Lumino 2.6.3 and historical versions.')
    s=s.replace('Try Lumino 2.6.2 with Console, ordinary functions, compact bytes and improved LVM. Lumino 2.6.2 is the default for new visitors; older engines remain available.','Try Lumino 2.6.3 with Console, ordinary functions and improved compact collections. Lumino 2.6.3 is the default for new visitors; older engines remain available.')
    s=s.replace('Separate historical test playground; 2.6.2 is now the default browser engine.','Separate historical test playground; 2.6.3 is now the default browser engine.')
    s=s.replace('Loading Lumino 2.6.2 WebAssembly','Loading Lumino 2.6.3 WebAssembly')
    s=s.replace('Lumino 2.6.2, 2.6.0,','Lumino 2.6.3, 2.6.2, 2.6.0,')
    s=s.replace('Install the Lumino 2.6.2 extension for VS Code, or get the stable 2.6.2 desktop runtime','Install the Lumino 2.6.3 extension for VS Code, or get the stable 2.6.3 desktop runtime')
    s=s.replace('releases/download/v2.6.2/lumino-2.6.2.vsix','releases/download/v2.6.3/lumino-2.6.3.vsix')
    s=s.replace('Download VS Code extension 2.6.2','Download VS Code extension 2.6.3')
s,n=re.subn(r'playground\.js\?v=[^"]+', 'playground.js?v=263-'+manifest["build"],s,count=1)
assert n==1
p.write_text(s,encoding="utf-8")
for file,replacements in [
    (root.parent/"index.html",[
        ("Browser engine: 2.6.2","Browser engine: 2.6.3"),
        ("The default browser runtime remains Lumino 2.6.2;","The default browser runtime is Lumino 2.6.3;"),
        ("the default browser runtime is 2.6.2.","the default browser runtime is 2.6.3.")]),
    (root.parent/"tutorials/index.html",[
        ("select the 2.6.2 engine","select the 2.6.3 engine")])
]:
    s=file.read_text(encoding="utf-8")
    for old,new in replacements:s=s.replace(old,new)
    file.write_text(s,encoding="utf-8")
