"""Publish only the pinned, validated 2.6.4 browser build. Preserve archives and READMEs."""
import hashlib,json,re
from pathlib import Path
root=Path(__file__).resolve().parents[2]
manifest=json.loads((root/"Lumino/wasm/manifest-264.json").read_text())
assert manifest["engine"]=="2.6.4"
assert manifest["source"]=="d4466bd0cd01ba20743389d10e080b7212b43914"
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
if 'const builds={v264:' not in s:
    s=once(s,'const builds={v263:', 'const builds={v264:'+encoded+',v263:')
    s=once(s,'function is26(value){return value==="v260"||value==="v262"||value==="v263";}', 'function is26(value){return value==="v260"||value==="v262"||value==="v263"||value==="v264";}')
    s=once(s,'["v263","v262","v260","native"','["v264","v263","v262","v260","native"')
    s=once(s,'includes(value))value="v263"','includes(value))value="v264"')
    s=once(s,'selectEngine(get(ENGINE)||"v263")','selectEngine(get(ENGINE)||"v264")')
else:
    s,n=re.subn(r'const builds=\{v264:\{[^\n]*?\},v263:', 'const builds={v264:'+encoded+',v263:',s,count=1)
    assert n==1
p.write_text(s,encoding="utf-8")
p=root/"index.html";s=p.read_text(encoding="utf-8")
if 'value="v264"' not in s:
    s=once(s,'<option value="v263" selected>','<option value="v264" selected>2.6.4 · C++ / WASM</option><option value="v263">')
    s=s.replace('including Lumino 2.6.3 and historical versions.','including Lumino 2.6.4 and historical versions.')
    s=s.replace('Try Lumino 2.6.3 with Console, ordinary functions and improved compact collections. Lumino 2.6.3 is the default for new visitors; older engines remain available.','Try Lumino 2.6.4 with Console, ordinary functions and improved compact collections. Lumino 2.6.4 is the default for new visitors; older engines remain available.')
    s=s.replace('Separate historical test playground; 2.6.3 is now the default browser engine.','Separate historical test playground; 2.6.4 is now the default browser engine.')
    s=s.replace('Loading Lumino 2.6.3 WebAssembly','Loading Lumino 2.6.4 WebAssembly')
    s=s.replace('Lumino 2.6.3, 2.6.2, 2.6.0,','Lumino 2.6.4, 2.6.3, 2.6.2, 2.6.0,')
    s=s.replace('Install the Lumino 2.6.3 extension for VS Code, or get the stable 2.6.3 desktop runtime','Install the Lumino 2.6.4 extension for VS Code, or get the stable 2.6.4 desktop runtime')
    s=s.replace('releases/download/v2.6.3/lumino-2.6.3.vsix','releases/download/v2.6.4/lumino-2.6.4.vsix')
    s=s.replace('Download VS Code extension 2.6.3','Download VS Code extension 2.6.4')
s,n=re.subn(r'playground\.js\?v=[^"]+', 'playground.js?v=264-'+manifest["build"],s,count=1)
assert n==1
p.write_text(s,encoding="utf-8")
for file,replacements in [
    (root.parent/"index.html",[
        ("Browser engine: 2.6.3","Browser engine: 2.6.4"),
        ("The default browser runtime is Lumino 2.6.3;","The default browser runtime is Lumino 2.6.4;"),
        ("the default browser runtime is 2.6.3.","the default browser runtime is 2.6.4.")]),
    (root.parent/"tutorials/index.html",[
        ("select the 2.6.3 engine","select the 2.6.4 engine")])
]:
    s=file.read_text(encoding="utf-8")
    for old,new in replacements:s=s.replace(old,new)
    file.write_text(s,encoding="utf-8")
