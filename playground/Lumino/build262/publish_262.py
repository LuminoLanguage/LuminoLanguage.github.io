"""Publish the pinned, tested 2.6.2 browser build; preserve all archives."""
import hashlib,json,re
from pathlib import Path
root=Path(__file__).resolve().parents[2]
manifest=json.loads((root/"Lumino/wasm/manifest-262.json").read_text())
assert manifest["engine"]=="2.6.2"
assert manifest["source"]=="47118314186a1e834231ef9570a711b81d159a26"
assert re.fullmatch(r"build-\d+",manifest["build"])
for name,key in [("lumino.js","jsSha256"),("lumino.wasm","wasmSha256")]:
    p=root/"Lumino/wasm"/manifest["build"]/name
    assert hashlib.sha256(p.read_bytes()).hexdigest()==manifest[key]
encoded=json.dumps(manifest,separators=(",",":"))
def once(s,old,new):
    assert s.count(old)==1, "Unexpected source: "+old[:100]
    return s.replace(old,new,1)
p=root/"Lumino/static/playground.js"
s=p.read_text()
if 'const builds={v262:' not in s:
    s=once(s,'const builds={v260:', 'const builds={v262:'+encoded+',v260:')
    s=once(s,'function selectEngine(value,remember=false){','function is26(value){return value==="v260"||value==="v262";}\nfunction selectEngine(value,remember=false){')
    # Replace comparisons outside helper declaration; share the 2.6 draft.
    s=s.replace('currentEngine==="v260"','is26(currentEngine)').replace('previous==="v260"','is26(previous)')
    s=s.replace('value==="v260"','is26(value)').replace('value!=="v260"','!is26(value)')
    s=s.replace('function is26(value){return is26(value)||value==="v262";}','function is26(value){return value==="v260"||value==="v262";}')
    s=once(s,'["v260","native"','["v262","v260","native"')
    s=once(s,'includes(value))value="v260"','includes(value))value="v262"')
    s=once(s,'selectEngine(get(ENGINE)||"v260")','selectEngine(get(ENGINE)||"v262")')
    s=s.replace('For Console.scan/question in 2.6.0;','For Console.scan/question in 2.6.x;')
else:
    s,n=re.subn(r'const builds=\{v262:\{[^\n]*?\},v260:', 'const builds={v262:'+encoded+',v260:',s,count=1)
    assert n==1
p.write_text(s)
p=root/"index.html";s=p.read_text()
if 'value="v262"' not in s:
    s=once(s,'<option value="v260" selected>','<option value="v262" selected>2.6.2 · C++ / WASM</option><option value="v260">')
    s=s.replace('Discover Lumino 2.6.0.','Discover Lumino 2.6.2.')
    s=s.replace('Try Lumino 2.6.0 with Console, ordinary functions and compact storage. Lumino 2.6.0 is the default for new visitors; older engines remain available.','Try Lumino 2.6.2 with Console, ordinary functions, compact bytes and improved LVM. Lumino 2.6.2 is the default for new visitors; older engines remain available.')
    s=s.replace('Separate test playground; 2.6.0 remains the default browser engine; desktop 2.6.2 Stable is available from the downloads page.','Separate historical test playground; 2.6.2 is now the default browser engine.')
    s=s.replace('Loading Lumino 2.6.0 WebAssembly','Loading Lumino 2.6.2 WebAssembly')
    s=s.replace('in 2.6.0, or','in 2.6.x, or')
    s=s.replace('Lumino 2.6.0, 2.5.0,','Lumino 2.6.2, 2.6.0, 2.5.0,')
s=re.sub(r'playground\.js\?v=[^"]+', 'playground.js?v=262-'+manifest["build"],s,count=1)
p.write_text(s)
for file,replacements in [
    (root.parent/"index.html",[
        ("Browser engine: 2.6.0","Browser engine: 2.6.2"),
        ("The desktop release and browser engines are separate: the default browser runtime is still 2.6.0, with a historical experimental 2.6.1 preview.","Lumino 2.6.2 is also available as the default browser runtime; native host processes and threads still require the desktop build."),
        ("The desktop stable release is now 2.6.2; the default browser runtime remains 2.6.0.","The desktop and default browser release is now 2.6.2."),
        ("Try 2.6.0 Playground","Open Playground")]),
    (root.parent/"README.md",[("its default runtime remains 2.6.0","its default runtime is 2.6.2; 2.6.0 remains selectable")]),
    (root/"Lumino/README.md",[("2.6.0 is the default for new visitors","2.6.2 is the default for new visitors")])
]:
    s=file.read_text()
    for old,new in replacements:s=s.replace(old,new)
    file.write_text(s)
