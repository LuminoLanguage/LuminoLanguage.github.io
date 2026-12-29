"use strict";
const $=id=>document.getElementById(id);
const code=$("code"), highlight=$("highlight"), numbers=$("numbers"), output=$("output"), stdin=$("stdin");
const examples100={"hello":"addm //maincode// as //mc//\n\nmc.init(name:(string,#mc#)=\"main\")(pm=void):{\n    mc.cprint(\"{in ol}:Hello World!\")\n    mc.cprint(\"{in nl}:{void}\")\n}\n","loop":"addm //maincode// as //mc//\n\nmc.init(name:(string,#mc#)=\"main\")(pm=void):{\n    for(i:(int)=0|i<5|mc.self_cal(i,+1)):{\n        mc.cprint(\"{in ol}:Number: \", i)\n        mc.cprint(\"{in nl}:{void}\")\n    }\n}\n","input":"addm //maincode// as //mc//\n\nmc.init(name:(string,#mc#)=\"main\")(pm=void):{\n    mc.cprint(\"Your name: \")\n    mc.cscann(name)\n    mc.cprint(\"Hello, \", name, \"!\")\n}\n","pyramid":"addm //maincode// as //mc//\n\nmc.init(name:(string,#mc#)=\"main\")(pm=void):{\n    n:(int)=0\n    mc.cprint(\"La taille de la pyramide\")\n    mc.cscann(n)\n    for(i:(int)=0|i<n|mc.self_cal(i,+1)):{\n        for(j:(int)=0|j<i|mc.self_cal(j,+1)):{\n            mc.cprint(\"{in ol}:*\")\n        }\n        mc.cprint(\"{in nl}:{void}\")\n    }\n}\n"};
const legacyExamples={
 hello:'addm //lumlan//\nlumlan.init()\n\nlumlan.cprint("Hello World!\\n")\n',
 loop:'addm //lumlan//\nlumlan.init()\n\nfor (i:(int)=1,i<=10,i++):{\n    lumlan.cprint("Number: \\f{i}\\n")\n}\n',
 function:'addm //lumlan//\nlumlan.init()\n\nlumlan.defin(name:(string)="square",[x:(int)],return:(int)):{\n    return x*x\n}\nvar result:(int)=function("square",[12])\nlumlan.cprint("Result: \\f{result}\\n")\n',
 math:'addm //lumlan//\naddm //math//\n\n^ No math.init() required for selective loading. ^\nvar value:(float)=from #math# use {function("sqrt",[144])}\nvar pi:(float)=from #math# use {pi}\nlumlan.init()\nlumlan.cprint("sqrt: \\f{value}\\npi: \\f{pi}\\n")\n',
 input:'addm //lumlan//\nlumlan.init()\n\nvar name:(string)\nlumlan.cprint("Your name: ")\nlumlan.cscan(name)\nlumlan.cprint("Hello, \\f{name}!\\n")\n',
 files:'addm //lumlan//\naddm //filemgr//\nlumlan.init()\nfilemgr.init()\n\nfilemgr.write("hello.txt","Hello from a virtual file!\\n")\nvar text:(string)=filemgr.read("hello.txt")\nlumlan.cprint(text)\n',
 class:'addm //lumlan//\nlumlan.init()\n\nlumlan.class(name:(string)="Counter"):{\n    var value:(int)=0\n    lumlan.defin("increment",[],VOID):{\n        self.value++\n    }\n}\nvar c:(Counter)=Counter()\nc.increment()\nc.increment()\nlumlan.cprint("Count: \\f{c.value}\\n")\n'
};
const nativeExamples={
 ...legacyExamples,
 conversions:"addm //lumlan//\nlumlan.init()\n\nvar raw:(string)='{\"name\":\"Lumino\",\"active\":true,\"numbers\":[10,20,30]}'\nvar data:(dct)=raw.dict()\nvar values:(lst)=\"[1,2,3]\".list()\n\nlumlan.cprint(data[\"name\"],\"\\n\")\nlumlan.cprint(data[\"active\"],\"\\n\")\nlumlan.cprint(values[1],\"\\n\")\nlumlan.cprint(\"42\".int()+8)\n",
 function:legacyExamples.function.replace('[x:(int)]','(x:(int))').replace('[12]','(12,)'),
 math:legacyExamples.math.replace('[144]','(144,)'),
 class:legacyExamples.class.replace('[],VOID','(),VOID'),
 bigint:'addm //lumlan//\nlumlan.init()\n\nvar large:(int)=2**256\nlumlan.cprint("\\f{large}\\n")\n',
 os:'addm //OS//\naddm //lumlan//\nlumlan.init()\n\nlumlan.cprint("Platform: \\f{OS.platform()}\\n")\nlumlan.cprint("Workspace: \\f{OS.getcwd()}\\n")\n',
 website:'addm //lumWebsite// as //lw//\nlw.init()\n\nlw.title("My Lumino website")\nlw.navbar():{\n    lw.text("Lumino",24)\n}\nlw.text("Hello World!",32,style:(dct)={"color":"#2563eb","bold":TRUE})\nlw.markdown("## Powered by Lumino\\n- Static HTML\\n- No JavaScript required")\nlw.export("index.html")\n'
};
const currentExamples={...nativeExamples,rescon:'addm //lumlan//\naddm //rescon//\nlumlan.init()\nrescon.init()\nlumlan.cprint(rescon.elapsed(),"\\n")\n'};
const modernExamples={...currentExamples,
 syntax:'addm //lumlan//\nlumlan.init()\n\nconst MAX:(int)=5\nlist results:(int)\ntuple point:(int)=(2,3)\nset ids:(int)={1,2,2,3}\ndict data={"active":TRUE}\nlumlan.defin("power",(x:(int),n:(int).default(2)),return:(int)):{\n    <"power">:return x**n\n}\nfor(i:(int)=0,i<MAX,i++):{\n    if(i==2):{<"for">:continue}\n    results.append(function("power",(i)))\n}\nlumlan.cprint(results,"\\n",point,"\\n",ids,"\\n",data,"\\n")\n',
 encoding:'addm //lumlan//\naddm //smanip//\nlumlan.init()\nsmanip.init()\nvar message:(string)="Hello Lumino!"\nlumlan.cprint(message.smanip.encode("base64"),"\\n")\nlumlan.cprint(message.smanip.encode("utf-8"),"\\n")\n'};
const examples260={"hello":"addm //Console//\nConsole.init()\nConsole.println(\"Hello World!\")\n","loop":"addm //Console//\nConsole.init()\nfor(var i:(int)=1,i<=10,i++):{Console.println(\"Number: \",i)}\n","function":"addm //Console//\nConsole.init()\nfunction square(x:(int); return:(int)):{return x*x}\nConsole.println(square(12))\n","math":"addm //Console, math//\n#[Console, math]#.init()\nConsole.println(math.sqrt(144))\n","input":"addm //Console//\nConsole.init()\nvar name:(string)=Console.question(\"Your name: \")\nConsole.println(\"Hello, \",name,\"!\")\n","files":"addm //Console, filemgr//\n#[Console, filemgr]#.init()\nfilemgr.write(\"hello.txt\",\"Hello from a virtual file!\")\nConsole.println(filemgr.read(\"hello.txt\"))\n","class":"addm //Console//\nConsole.init()\nclass Counter:{\n    var value:(int)=0\n    function inc(; return:(VOID)):{self.value++}\n}\ndynamique c=Counter()\nc.inc()\nConsole.println(c.value)\n","bigint":"addm //Console//\nConsole.init()\nConsole.println(2**256)\n","conversions":"addm //Console//\nConsole.init()\nvar data:(dct)='{\"name\":\"Lumino\"}'.dict()\nConsole.println(data[\"name\"])\n","os":"addm //Console, OS//\nConsole.init()\nConsole.println(OS.platform())\nConsole.println(OS.getcwd())\n","syntax":"addm //Console, pkgExtension//\n#[Console, pkgExtension]#.init()\nfunction power(x:(int); return:(int)):{return x*x}\npkgExtension.defin(\"double\",(x:(int)),return:(int)):{return x*2}\nConsole.println(power(5))\nConsole.println(pkgExtension.method(\"double\",(21,)))\n","encoding":"addm //Console, smanip//\n#[Console, smanip]#.init()\nConsole.println(\"Hello Lumino!\".smanip.encode(\"base64\"))\n","rescon":"addm //Console, rescon//\n#[Console, rescon]#.init()\nConsole.println(rescon.elapsed())\n","website":"addm //lumWebsite// as //lw//\nlw.init()\nlw.title(\"My Lumino website\")\nlw.text(\"Hello World!\")\nlw.export(\"index.html\")\n"};
let examples=modernExamples;
const DRAFT="jjc_lumino_draft_v1",THEME="jjc_lumino_theme_v1",ENGINE="jjc_lumino_engine_v2",MAX=100000;
function get(key){try{return localStorage.getItem(key);}catch{return null;}}
function set(key,value){try{localStorage.setItem(key,value);return true;}catch{return false;}}
function status(text,kind=""){$("status").textContent=text;$("status").className=kind;}
function escapeHTML(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
const tokens=/\^[\s\S]*?(?:\^|$)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[A-Za-z_]\w*\/\/|#[A-Za-z_]\w*#|\b(?:addm|as|from|use|load|dynamique|extends|super|self|var|const|tmp|global|int|float|string|str|char|byte|bytes|bool|lst|dct|list|dict|tuple|set|complex|any|void|VOID|TRUE|FALSE|NULL|if|else|switch|case|default|while|for|in|break|continue|pass|return|try|except|finally|raise|assert|enum|lambda|function|class|defin|AND|OR|NOT|BAND|BOR|XOR|BNOT|LSHIFT|RSHIFT)\b|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b|==|!=|<=|>=|\/%|\+\+|--|\*\*|[+\-*\/%<>=!]/g;
function color(s){
 let html="",last=0;
 for(const m of s.matchAll(tokens)){
   html+=escapeHTML(s.slice(last,m.index));
   const t=m[0], k=t[0]==="^"?"comment":t[0]==='"'||t[0]==="'"?"str":t.startsWith("//")||t[0]==="#"?"mod":/^\d/.test(t)?"num":/^[A-Za-z_]/.test(t)?"kw":"op";
   html+='<span class="'+k+'">'+escapeHTML(t)+'</span>';last=m.index+t.length;
 }
 return html+escapeHTML(s.slice(last))+"\n";
}
function syncScroll(){highlight.scrollTop=code.scrollTop;highlight.scrollLeft=code.scrollLeft;numbers.scrollTop=code.scrollTop;}
function cursor(){
 const start=code.value.slice(0,code.selectionStart),lines=start.split("\n");
 $("position").textContent="Ln "+lines.length+", Col "+(lines.at(-1).length+1);
}
function refresh(save=true){
 const s=code.value;
 highlight.innerHTML=color(s);
 const n=s.split("\n").length;
 numbers.textContent=Array.from({length:n},(_,i)=>i+1).join("\n");
 $("count").textContent=n+(n===1?" line":" lines");
 if(save)$("dirty").textContent=set(is26(currentEngine)?DRAFT+"-260":currentEngine==="v100"?DRAFT+"-100":DRAFT,s)?"Saved locally":"Not saved";
 cursor();syncScroll();
}
function replaceSource(s){code.value=s.slice(0,MAX);refresh();code.focus();}
code.value=get(DRAFT)??examples.hello;
code.maxLength=MAX;stdin.maxLength=MAX;
refresh(false);
code.addEventListener("input",()=>refresh());
code.addEventListener("scroll",syncScroll);
for(const event of ["click","keyup","select"])code.addEventListener(event,cursor);
code.addEventListener("keydown",e=>{
 if(e.key==="Tab"&&!e.shiftKey){e.preventDefault();code.setRangeText("    ",code.selectionStart,code.selectionEnd,"end");refresh();}
});
$("examples").onchange=()=>{
 const key=$("examples").value;
 if(examples[key]&&(!code.value.trim()||[...Object.values(examples100),...Object.values(legacyExamples),...Object.values(nativeExamples),...Object.values(currentExamples),...Object.values(modernExamples),...Object.values(examples260)].includes(code.value)||confirm("Replace the current draft with this example?"))) {
   replaceSource(examples[key]);if(key==="input")stdin.value="Lumino";if(key==="pyramid")stdin.value="5";
 }
 $("examples").value="";
};
$("open").onclick=()=>$("upload").click();
$("upload").onchange=async()=>{
 const file=$("upload").files[0];$("upload").value="";
 if(!file)return;
 if(file.size>MAX){status("File exceeds 100 KB","bad");return;}
 if(code.value.trim()&&!confirm("Replace the current draft with this file?"))return;
 try{replaceSource(await file.text());}catch(e){status(String(e),"bad");}
};
$("download").onclick=()=>{
 const url=URL.createObjectURL(new Blob([code.value],{type:"text/plain;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download=currentEngine==="v100"?"main.lum":"main.lmno";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
if(get(THEME)==="light")document.documentElement.dataset.theme="light";
$("theme").onclick=()=>{const t=document.documentElement.dataset.theme==="light"?"dark":"light";document.documentElement.dataset.theme=t;set(THEME,t);};
$("clear").onclick=()=>{output.textContent="";};
let worker=null,timer=null,runId=0,browserBuild=null,currentEngine="native",generatedHTML="";
const engine=$("engine"),rawRoot="https://raw.githubusercontent.com/LuminoLanguage/LuminoLanguage.github.io/main/playground/Lumino/wasm/";
const builds={v264:{"engine":"2.6.4","build":"build-52581318619","source":"d4466bd0cd01ba20743389d10e080b7212b43914","jsSha256":"5722dac61c3af454816894f809954684498b54b2878fd354e73d722fb69e95d9","wasmSha256":"9d546cc2c41ec67c4e91915d26c86aa626776e064481b7b8cd23e0f6244cfe68","features":["strict-console","ordinary-functions","string-conversions","virtual-files","static-website","compact-lvs","direct-from-use","local-register-lvm","runtime-contracts","runtime-diagnostics","exact-fsum","compact-bytes","systcm-buffers","typed-vm","optimized-packed-collections","code-extension","typed-list-scalar-calls","unicode-snapshot-loops"]},v263:{"engine":"2.6.3","build":"build-52571735067","source":"22d6a5132c2663b4809a392aed6ebb5e8d7a5c97","jsSha256":"5722dac61c3af454816894f809954684498b54b2878fd354e73d722fb69e95d9","wasmSha256":"6fb009eafce412b4530e7a469821dfed21479d317b9881a460cfc753b94a26c8","features":["strict-console","ordinary-functions","string-conversions","virtual-files","static-website","compact-lvs","direct-from-use","local-register-lvm","runtime-contracts","runtime-diagnostics","exact-fsum","compact-bytes","systcm-buffers","typed-vm","optimized-packed-collections","code-extension"]},v262:{"engine":"2.6.2","build":"build-52016486602","source":"47118314186a1e834231ef9570a711b81d159a26","jsSha256":"bb58a39b9d9bd4ddc38c9510623044b657dac1bdd0acb3e65af98631391419d9","wasmSha256":"79cbcc18609a5c64f3b674f77d8647b022bada77918c8f1b324e851161c417f0","features":["strict-console","ordinary-functions","string-conversions","virtual-files","static-website","compact-lvs","direct-from-use","local-register-lvm","runtime-contracts","runtime-diagnostics","exact-fsum","compact-bytes","systcm-buffers","typed-vm"]},v260:{"engine":"2.6.0","build":"build-51898386960","source":"4ce2ae2d85d2f0aad913c1f5a07ad9e060a15b78","jsSha256":"48246c636041b2af714c597630676c248ac0a768145dd4d24fe142176031c628","wasmSha256":"16eb6dd3e316576a496b8c505f60d059b25161cd823cf0b6244266960ed148f3","features":["strict-console","ordinary-functions","string-conversions","virtual-files","static-website","compact-lvs","direct-from-use","local-register-lvm","runtime-contracts","runtime-diagnostics","exact-fsum"]},native:{"engine":"2.5.0","build":"build-49890638217","source":"880e42a433f69b92684608250d1cbb148c1b4d8a","jsSha256":"f2381fdbd7e55a5195128d5ebca5e766914193ffb1b2ff85f4f5716eb234f315","wasmSha256":"f40aaea1a61acdf21847c54116cc3226169db978e768a8d64eba873c7027c199","features":["string-conversions","encode","explicit-control","typed-collections","default-parameters","optimized-lvm","compact-lvs","lce","hpe","clvs-adt","qma","grouped-modules"]},v2456:{"engine":"2.4.56","build":"build-49889914466","source":"82672f4e4688ee041e604c45c2f466185a5ed8bf","jsSha256":"0d7242dbcfe73c01881b15eee8bfa56fc1e93c811cb9611ed26fa90729f9f2b9","wasmSha256":"0c0bc73353e85576c2ce4d6fbff930f9bea5ca98573680e892d01d397421fc11","features":["string-conversions","encode","explicit-control","typed-collections","default-parameters","optimized-lvm","compact-lvs","lce"]},v2453:{"engine":"2.4.53","build":"build-48416398813","source":"0b442e5924757b10bdd1e7078562b19ac751bb6d","jsSha256":"0155e3565ad876f809a723af36747124c67bd03c129b1ed91323bedb63fd1179","wasmSha256":"0efdc7e6edd70aa85b8179f12f061d286be13de21639a140ab2f8a34b8a00d1c","features":["string-conversions","encode","explicit-control","typed-collections","default-parameters"]},v2451:{"engine":"2.4.51","build":"build-48297475474","source":"a3cc984ebd644e4bb050ae452da9b327f9f65b9b","jsSha256":"0155e3565ad876f809a723af36747124c67bd03c129b1ed91323bedb63fd1179","wasmSha256":"ba3ef3d5bdfe2d7e36fa0e7e28cd8a25ba520ef7a987c10cd7a7fea5f36a6ad6","features":["string-conversions"]},dev3:{"engine":"2.3-dev3","build":"build-47693716105","source":"aa3543f862c146c80c54c52c6463d151fcc5ef43","jsSha256":"6323628ad89ffb0a9e086e5f63eec125fcd91d69245a810c19b0dcb36bf5b86b","wasmSha256":"202ed2a42ade910499c9951c01b9f1b41955ff8615de5132db859f4ac5818c19","features":["string-conversions"]}};
function is26(value){return value==="v260"||value==="v262"||value==="v263"||value==="v264";}
function selectEngine(value,remember=false){
 if(!["v264","v263","v262","v260","native","v2456","v2453","v2451","dev3","legacy","v100"].includes(value))value="v264";
 const previous=currentEngine;
 currentEngine=value;engine.value=value;
 if((previous==="v100")!==(value==="v100")||(is26(previous))!==(is26(value))){
   code.value=get(is26(value)?DRAFT+"-260":value==="v100"?DRAFT+"-100":DRAFT)??(is26(value)?examples260.hello:value==="v100"?examples100.hello:modernExamples.hello);refresh(false);$("dirty").textContent="Local draft";
 }
 $("filename").textContent=value==="v100"?"main.lum":"main.lmno";
 $("download").textContent=value==="v100"?"Save .lum":"Save .lmno";
 $("check").title=value==="v100"?"Lumino 1.0 has no standalone syntax checker":"";
 $("stdin-note").textContent=value==="v100"?"For mc.cscann(). Enter space-separated values per line.":"For Console.scan/question in 2.6.x; lumlan.cscan in older versions. Each run uses a fresh virtual filesystem.";
 browserBuild=builds[value]||null;
 examples=is26(value)?examples260:value==="v100"?examples100:(value==="native"||value==="v2456"||value==="v2453")?modernExamples:value==="v2451"?currentExamples:value==="dev3"?nativeExamples:legacyExamples;
 for(const option of $("examples").querySelectorAll("[data-native]")){option.hidden=value==="legacy"||value==="v100";option.disabled=option.hidden;}
 for(const option of $("examples").querySelectorAll("[data-current]")){option.hidden=!is26(value)&&value!=="native"&&value!=="v2456"&&value!=="v2453"&&value!=="v2451";option.disabled=option.hidden;}
 for(const option of $("examples").querySelectorAll("[data-2453]")){option.hidden=!is26(value)&&value!=="native"&&value!=="v2456"&&value!=="v2453";option.disabled=option.hidden;}
 for(const option of $("examples").querySelectorAll("[data-after100]")){option.hidden=value==="v100";option.disabled=option.hidden;}
 for(const option of $("examples").querySelectorAll("[data-only100]")){option.hidden=value!=="v100";option.disabled=option.hidden;}
 $("run").disabled=false;$("check").disabled=value==="v100";
 $("engine-title").textContent=browserBuild?"LUMINO "+browserBuild.engine+" · C++ WEBASSEMBLY":value==="v100"?"LUMINO 1.0.0 · ORIGINAL PYTHON RUNTIME":"LUMINO 2.1 · LEGACY PLAYGROUND";
 $("engine-note").textContent=browserBuild?"Real C++ browser engine. Virtual files only; multitasks, desktop modules and host resource metrics are unavailable.":value==="v100"?"Original maincode interpreter (.lum). Syntax Check is unavailable; choose an example and press Run.":"Legacy Python engine.";
 if(remember)set(ENGINE,value);
}
engine.onchange=()=>{if(!worker){selectEngine(engine.value,true);clearPreview();}};
function clearPreview(){
 generatedHTML="";$("preview-panel").hidden=true;$("preview-frame").removeAttribute("srcdoc");
}
function showPreview(html){
 if(typeof html!=="string"||html.length>1024*1024)return;
 generatedHTML=html;
 // The frame has an opaque origin, no scripts/forms and no interaction; CSP blocks external resources.
 const csp='default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; media-src data:; font-src data:; base-uri \'none\'; form-action \'none\'';
 $("preview-frame").srcdoc='<!doctype html><meta http-equiv="Content-Security-Policy" content="'+csp+'">'+html;
 $("preview-panel").hidden=false;
}
$("save-html").onclick=()=>{
 if(!generatedHTML)return;
 const url=URL.createObjectURL(new Blob([generatedHTML],{type:"text/html;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="index.html";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
selectEngine(get(ENGINE)||"v264");
function append(s){output.append(document.createTextNode(s));output.scrollTop=output.scrollHeight;}
function finish(text,kind=""){
 clearTimeout(timer);timer=null;if(worker)worker.terminate();worker=null;runId++;
 $("run").disabled=false;$("check").disabled=currentEngine==="v100";$("stop").disabled=true;engine.disabled=false;
 status(text,kind);
}
function start(check=false){
 if(worker)return;
 if(check&&currentEngine==="v100"){status("Syntax Check is unavailable in Lumino 1.0","bad");return;}
 if(code.value.length>MAX||stdin.value.length>MAX){status("Program or input too large","bad");return;}
 const source=code.value,input=stdin.value;
 output.textContent="";clearPreview();const isNative=Boolean(browserBuild);status(isNative?"Loading C++ WebAssembly engine…":"Loading Python 3.13 engine…");append(isNative?"[Loading Lumino "+browserBuild.engine+"…]\n":currentEngine==="v100"?"[Loading Lumino 1.0.0…]\n":"[Loading Lumino 2.1…]\n");
 $("run").disabled=true;$("check").disabled=true;$("stop").disabled=false;engine.disabled=true;
 const id=++runId;
 try{
   const params=isNative?new URLSearchParams({build:browserBuild.build,js:browserBuild.jsSha256,wasm:browserBuild.wasmSha256,raw:browserBuild.raw?"1":"0"}):null;
   worker=new Worker(isNative?"Lumino/static/wasm-worker.js?"+params.toString():currentEngine==="v100"?"Lumino/static/worker-100.js":"Lumino/static/worker.js");
 }catch(e){append(String(e));finish("Worker unavailable","bad");return;}
 timer=setTimeout(()=>{if(id===runId){append("\n[Engine download timed out. Try again.]\n");finish("Load timed out","bad");}},90000);
 worker.onerror=e=>{if(id===runId){append("\n"+(e.message||"Worker failed")+"\n");finish("Worker error","bad");}};
 worker.onmessage=({data})=>{
   if(id!==runId)return;
   if(data.kind==="ready"){
     clearTimeout(timer);output.textContent="";status(check?"Checking syntax…":"Running…");
     timer=setTimeout(()=>{if(id===runId){append("\n[Stopped: 10 second execution limit]\n");finish("Time limit reached","bad");}},10000);
     worker.postMessage({kind:"run",source,stdin:input,check});
   }else if(data.kind==="output"){append(data.text);}
   else if(data.kind==="preview"){showPreview(data.html);}
   else if(data.kind==="done"){append("\n[Exit code "+data.code+"]\n");finish(data.code===0?(check?"Syntax OK":"Finished"):"Execution error",data.code===0?"good":"bad");}
   else if(data.kind==="error"){append("\n"+data.message+"\n");finish("Engine error","bad");}
 };
}
$("run").onclick=()=>start();
$("check").onclick=()=>start(true);
$("stop").onclick=()=>{if(worker){append("\n[Stopped]\n");finish("Stopped");}};
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();start();}});
