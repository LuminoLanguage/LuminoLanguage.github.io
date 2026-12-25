const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const dir=path.resolve(process.argv[2]),createLumino=require(path.join(dir,"lumino.js")),wasmBinary=fs.readFileSync(path.join(dir,"lumino.wasm"));
async function run(source,input="",check=false){
 const out=[],err=[],bytes=Buffer.from(input);let at=0;
 const m=await createLumino({wasmBinary,noInitialRun:true,stdin:()=>at<bytes.length?bytes[at++]:null,stdout:c=>{if(c!==null)out.push(c);},stderr:c=>{if(c!==null)err.push(c);}});
 m.FS.mkdirTree("/workspace");m.FS.chdir("/workspace");m.FS.writeFile("/workspace/main.lmno",source);
 const code=m._lumino_web_run(+check);let html=null;
 if(m.FS.analyzePath("/workspace/index.html").exists)html=m.FS.readFile("/workspace/index.html",{encoding:"utf8"});
 return {code,out:Buffer.from(out).toString("utf8"),err:Buffer.from(err).toString("utf8"),html};
}
(async()=>{
 const a=await run(`addm //Console, math, filemgr, OS//
#[Console, math, filemgr]#.init()
assert(OS.platform()=="Browser")
function square(x:(int); return:(int)):{return x*x}
assert(square(12)==144 AND math.sqrt(144)==12.0)
var name:(string)
Console.scan(name)
assert(name=="你好")
assert(2**100==1267650600228229401496703205376)
list items:(int)=[1,2,3]
items.append(4)
assert(items[3]==4)
var text:(string)=""
for(var i:(int)=0,i<1000,i++):{text=text+"é" assert(text.len()==i+1)}
filemgr.write("data.txt","virtual")
assert(filemgr.read("data.txt")=="virtual")
Console.println("OK")`,"你好\n");
 assert.equal(a.code,0,JSON.stringify(a));assert.equal(a.out,"OK\n");
 const b=await run('addm //Console//\nConsole.init()\nConsole.println("Hello World!")');assert.equal(b.code,0,JSON.stringify(b));assert.equal(b.out,"Hello World!\n");
 const direct=await run('from //math// load {sqrt}\nfrom #Console# use {println(sqrt(49))}\nassert(from #math# use {sqrt(81)}==9)');assert.equal(direct.code,0,JSON.stringify(direct));assert.equal(direct.out,"7.0\n");
 for(const [src,err] of [
 ["from #OS# use {system(\"echo blocked\")}",/requires desktop/],
 ["from #multitasks# use {thread}",/requires desktop/],
 ["from #time# use {sleep(1)}",/requires desktop/],
 ["addm //OS//\nOS.system(\"echo blocked\")",/requires desktop/],
 ["addm //multitasks//\nmultitasks.init()",/requires desktop/],
 ["addm //time//\ntime.init()\ntime.sleep(1)",/requires desktop/],
 ["addm //rescon//\nrescon.init()\nrescon.memory()",/host memory unavailable/],
 ["addm //lumlan//\nlumlan.init()",/lumlan/],
 ["addm //lumWebsite//\nlumWebsite.init()\nlumWebsite.httpserver(\"localhost\",\"8080\")",/requires desktop/]]) {
 const r=await run(src);assert.notEqual(r.code,0,JSON.stringify(r));assert.match(r.err,err);
 }
 const w=await run('addm //lumWebsite// as //lw//\nlw.init()\nlw.title("Lumino Web")\nlw.text("Hello World!")\nlw.export("index.html")');
 assert.equal(w.code,0,JSON.stringify(w));assert.match(w.html,/Hello World!/);
 assert.notEqual((await run("var broken:(", "",true)).code,0);
 const c=await run('addm //Console//\nConsole.init()', "",true);assert.equal(c.code,0);assert.match(c.out,/Syntax OK/);
 const engine=path.resolve(process.argv[3]||"engine-source");
 const regression=await run(fs.readFileSync(path.join(engine,"tests/native/lvm_local.lmno"),"utf8"));
 assert.equal(regression.code,0,JSON.stringify(regression));assert.match(regression.out,/LOCAL_REGRESSION_OK/);
 assert.match(regression.out,/LOCAL_CALLS\s*[1-9]\d*/);
 const duel=await run(fs.readFileSync(path.join(engine,"tests/benchmarks/duel260.lmno"),"utf8"));
 assert.equal(duel.code,0,JSON.stringify(duel));
 assert.match(duel.out,/Appels rapides\s*:\s*570000/);
 assert.match(duel.out,/Boucles génériques\s*:\s*0/);
 assert.match(duel.out,/Boucles optimisées\s*:\s*370006/);
 console.log("WASM_LVM_LOCAL_OK",regression.out,duel.out);
 console.log("WASM_260_OK: strict syntax, console Unicode/input, strings, bigint, collections, virtual files, static website, errors and browser restrictions");
})().catch(e=>{console.error(e);process.exitCode=1;});
