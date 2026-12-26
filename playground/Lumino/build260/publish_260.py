"""Add validated Lumino 2.6.0 without replacing stable or archived WASM."""
import json,re,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[2]
manifest=json.loads((root/"Lumino/wasm/manifest-260.json").read_text())
assert manifest["engine"]=="2.6.0"
assert manifest["source"]=="4ce2ae2d85d2f0aad913c1f5a07ad9e060a15b78"
assert re.fullmatch(r"build-\d+",manifest["build"])
for name,key in [("lumino.js","jsSha256"),("lumino.wasm","wasmSha256")]:
    p=root/"Lumino/wasm"/manifest["build"]/name
    assert hashlib.sha256(p.read_bytes()).hexdigest()==manifest[key]
encoded=json.dumps(manifest,separators=(",",":"))
examples="{\"hello\":\"addm //Console//\\nConsole.init()\\nConsole.println(\\\"Hello World!\\\")\\n\",\"loop\":\"addm //Console//\\nConsole.init()\\nfor(var i:(int)=1,i<=10,i++):{Console.println(\\\"Number: \\\",i)}\\n\",\"function\":\"addm //Console//\\nConsole.init()\\nfunction square(x:(int); return:(int)):{return x*x}\\nConsole.println(square(12))\\n\",\"math\":\"addm //Console, math//\\n#[Console, math]#.init()\\nConsole.println(math.sqrt(144))\\n\",\"input\":\"addm //Console//\\nConsole.init()\\nvar name:(string)=Console.question(\\\"Your name: \\\")\\nConsole.println(\\\"Hello, \\\",name,\\\"!\\\")\\n\",\"files\":\"addm //Console, filemgr//\\n#[Console, filemgr]#.init()\\nfilemgr.write(\\\"hello.txt\\\",\\\"Hello from a virtual file!\\\")\\nConsole.println(filemgr.read(\\\"hello.txt\\\"))\\n\",\"class\":\"addm //Console//\\nConsole.init()\\nclass Counter:{\\n    var value:(int)=0\\n    function inc(; return:(VOID)):{self.value++}\\n}\\ndynamique c=Counter()\\nc.inc()\\nConsole.println(c.value)\\n\",\"bigint\":\"addm //Console//\\nConsole.init()\\nConsole.println(2**256)\\n\",\"conversions\":\"addm //Console//\\nConsole.init()\\nvar data:(dct)='{\\\"name\\\":\\\"Lumino\\\"}'.dict()\\nConsole.println(data[\\\"name\\\"])\\n\",\"os\":\"addm //Console, OS//\\nConsole.init()\\nConsole.println(OS.platform())\\nConsole.println(OS.getcwd())\\n\",\"syntax\":\"addm //Console, pkgExtension//\\n#[Console, pkgExtension]#.init()\\nfunction power(x:(int); return:(int)):{return x*x}\\npkgExtension.defin(\\\"double\\\",(x:(int)),return:(int)):{return x*2}\\nConsole.println(power(5))\\nConsole.println(pkgExtension.method(\\\"double\\\",(21,)))\\n\",\"encoding\":\"addm //Console, smanip//\\n#[Console, smanip]#.init()\\nConsole.println(\\\"Hello Lumino!\\\".smanip.encode(\\\"base64\\\"))\\n\",\"rescon\":\"addm //Console, rescon//\\n#[Console, rescon]#.init()\\nConsole.println(rescon.elapsed())\\n\",\"website\":\"addm //lumWebsite// as //lw//\\nlw.init()\\nlw.title(\\\"My Lumino website\\\")\\nlw.text(\\\"Hello World!\\\")\\nlw.export(\\\"index.html\\\")\\n\"}"
def replace_once(s,old,new):
    assert s.count(old)==1, "Unexpected source: "+old[:100]
    return s.replace(old,new,1)
p=root/"Lumino/static/playground.js"
s=p.read_text()
if 'const examples260=' not in s:
    s=replace_once(s,'let examples=modernExamples;', 'const examples260='+examples+';\nlet examples=modernExamples;')
    s=replace_once(s,'const builds={native:', 'const builds={v260:'+encoded+',native:')
    s=replace_once(s,'["native","v2456","v2453","v2451","dev3","legacy","v100"]','["v260","native","v2456","v2453","v2451","dev3","legacy","v100"]')
    s=replace_once(s,'currentEngine==="v100"?DRAFT+"-100":DRAFT','currentEngine==="v260"?DRAFT+"-260":currentEngine==="v100"?DRAFT+"-100":DRAFT')
    s=replace_once(s,'if((previous==="v100")!==(value==="v100")){','if((previous==="v100")!==(value==="v100")||(previous==="v260")!==(value==="v260")){')
    s=replace_once(s,'get(value==="v100"?DRAFT+"-100":DRAFT)??(value==="v100"?examples100.hello:modernExamples.hello)','get(value==="v260"?DRAFT+"-260":value==="v100"?DRAFT+"-100":DRAFT)??(value==="v260"?examples260.hello:value==="v100"?examples100.hello:modernExamples.hello)')
    s=replace_once(s,'examples=value==="v100"?','examples=value==="v260"?examples260:value==="v100"?')
    s=replace_once(s,'...Object.values(modernExamples)].includes','...Object.values(modernExamples),...Object.values(examples260)].includes')
    s=s.replace('value!=="native"&&value!=="v2456"','value!=="v260"&&value!=="native"&&value!=="v2456"')
    s=s.replace('For lumlan.cscan(). Each run uses a fresh virtual filesystem.','For Console.scan/question in 2.6.0; lumlan.cscan in older versions. Each run uses a fresh virtual filesystem.')
    s=s.replace('Real C++ browser engine. Virtual files only; desktop modules and host resource metrics may be unavailable.','Real C++ browser engine. Virtual files only; multitasks, desktop modules and host resource metrics are unavailable.')
    s=s.replace('\\b(?:addm|as|from|use|var|','\\b(?:addm|as|from|use|load|dynamique|extends|super|self|var|')
else:
    s,n=re.subn(r'const builds=\{v260:\{[^\n]*?\},native:', 'const builds={v260:'+encoded+',native:',s,count=1)
    assert n==1
p.write_text(s)
p=root/"index.html";s=p.read_text()
if 'value="v260"' not in s:
    s=replace_once(s,'<option value="native" selected>','<option value="v260">2.6.0 · C++ / WASM</option><option value="native" selected>')
    s=s.replace('Discover Lumino 2.5.0.</em>','Discover Lumino 2.6.0.</em>')
    s=s.replace('Discover Lumino 2.5.0: HPE call kernels, dense integer dictionaries, QMA and grouped module imports.','Try Lumino 2.6.0 with Console, ordinary functions and compact storage. Lumino 2.6.0 is the default for new visitors; older engines remain available.')
    s=s.replace('Use <code>addm //lumlan//</code> and <code>lumlan.init()</code> for console output.','Use <code>addm //Console//</code> and <code>Console.init()</code> in 2.6.0, or <code>lumlan</code> in older versions.')
    s=s.replace('Lumino 2.5.0, 2.4.56','Lumino 2.6.0, 2.5.0, 2.4.56')
    s=s.replace('shell commands and HTTP servers require a local installation.','shell commands, multitasks, debugging and HTTP servers require a local installation.')
    s=s.replace('New syntax · 2.4.53','Language syntax')
s=re.sub(r'playground\.js\?v=[^"]+', 'playground.js?v=260-'+manifest["build"],s,count=1)
p.write_text(s)
p=root/"Lumino/README.md";s=p.read_text()
note="Lumino 2.6.0 is a separately selectable validated WASM build (strict Console syntax); 2.6.0 is the default for new visitors; older engines remain selectable. Multitasks, native debugger, host metrics, native packages, shell commands and servers require desktop. Browser file system is virtual."
if note not in s:p.write_text(s+"\n"+note+"\n")
