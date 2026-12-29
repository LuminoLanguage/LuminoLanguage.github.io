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
 const contract=await run(`addm //Console, math//
#[Console, math]#.init()
list nums=[3,1,2]
var d:(dct)={"a":1}
var rejected:(int)=0
try:{nums.insert(1)}except(ArgumentError):{rejected++}
try:{nums.sort(1)}except(ArgumentError):{rejected++}
try:{d.clear(1)}except(ArgumentError):{rejected++}
try:{math.sqrt(4,999)}except(ArgumentError):{rejected++}
try:{math.ldexp(1.0,4294967296)}except(OverflowError):{rejected++}
assert(rejected==5 AND nums==[3,1,2] AND d=={"a":1})
assert(math.fsum([1e100,1,-1e100])==1.0)
assert(math.fsum([5e-324,5e-324])==1e-323)
assert(math.isinf(math.ulp(math.inf)))
assert(math.ulp(1.7976931348623157e308)==1.99584030953472e292)
assert(math.ldexp(1.0,3)==8.0)
Console.println("WASM_RUNTIME_CONTRACT_OK")`);
 assert.equal(contract.code,0,JSON.stringify(contract));assert.match(contract.out,/WASM_RUNTIME_CONTRACT_OK/);
 const diagnostic=await run("var n:(int)=7\n n=1/%0\n");
 assert.notEqual(diagnostic.code,0,JSON.stringify(diagnostic));assert.match(diagnostic.err,/ZeroDivisionError:/);assert.match(diagnostic.err,/at line 2/);
 console.log("WASM_RUNTIME_CONTRACT_OK: math, arity, unchanged invalid-operation state, diagnostics");
 const engine=path.resolve(process.argv[3]||"engine-source");
 const regression=await run(fs.readFileSync(path.join(engine,"tests/native/lvm_local.lmno"),"utf8"));
 assert.equal(regression.code,0,JSON.stringify(regression));assert.match(regression.out,/LOCAL_REGRESSION_OK/);
 assert.match(regression.out,/LOCAL_CALLS\s*\d+/);
 const duel=await run(fs.readFileSync(path.join(engine,"tests/benchmarks/duel260.lmno"),"utf8"));
 assert.equal(duel.code,0,JSON.stringify(duel));
 assert.match(duel.out,/Appels rapides\s*:\s*\d+/);
 assert.match(duel.out,/Boucles génériques\s*:\s*\d+/);
 assert.match(duel.out,/Boucles optimisées\s*:\s*[1-9]\d*/);
 console.log("WASM_LVM_LOCAL_OK",regression.out,duel.out);
 const buffers=await run(`addm //Console, systcm//
#[Console, systcm]#.init()
assert(systcm.available()==FALSE)
var p:(any)=systcm.malloc(8)
systcm.store32(p,123456)
assert(systcm.load32(p)==123456)
systcm.memset(p,42,8)
assert(systcm.load8(p)==42)
assert(systcm.memSize(p)==8)
systcm.free(p)
Console.println("WASM_SYSTCM_BUFFER_OK")`)
 assert.equal(buffers.code,0,JSON.stringify(buffers));assert.match(buffers.out,/WASM_SYSTCM_BUFFER_OK/);
 for(const call of ['run("echo blocked")','exec("echo",["blocked"])','spawn("echo",["blocked"])']){
   const r=await run('from #systcm# use {'+call+'}');assert.notEqual(r.code,0,JSON.stringify(r));assert.match(r.err,/browser/);
 }
 const packed=await run(`addm //Console, codeExtension//
#[Console, codeExtension]#.init()
assert(codeExtension.version()=="2.6.4")
assert(codeExtension.argc()==0 AND NOT codeExtension.hasArg("--missing"))
list seq:(int)=[]
for(var i:(int)=0,i<50000,i++):{seq.append(i*2)}
assert(seq.find(98764)==49382 AND seq.find(98765)==-1)
assert(seq.count(98764)==1 AND seq.count(98764.0)==1)
var saved:(lst)=seq.copy()
seq.reverse()
assert(seq[0]==99998 AND saved[0]==0)
assert(seq.pop()==0 AND seq.del(0)==99998 AND seq.len()==49998)
seq.clear()
assert(seq.len()==0 AND saved.len()==50000)
tuple t:(int)=(2,4,6,8,10)
assert(t.find(6)==2 AND t.count(6)==1 AND t.count(6.0)==1)
list boundary:(int)=[0,-9223372036854775808]
boundary.reverse()
assert(boundary[0]==-9223372036854775808 AND boundary[1]==0)
list big:(int)=[9223372036854775808,1,9223372036854775808]
assert(big.find(9223372036854775808)==0 AND big.count(9223372036854775808)==2)
var f:(lst)=[3,1,7,3,-9,3]
var a:(lst)=f
var c:(lst)=f.copy()
f.reverse()
assert(f==[3,-9,3,7,1,3] AND a==f AND c==[3,1,7,3,-9,3])
assert(f.count(3)==3 AND f.find(-9)==1)
assert(f.pop()==3 AND f.del(-1)==1)
Console.println("WASM_264_PACKED_OK")`);
 assert.equal(packed.code,0,JSON.stringify(packed));assert.equal(packed.out,"WASM_264_PACKED_OK\n");
 const typed=await run(`addm //Console//
Console.init()
function twice(x:(int);return:(int)):{return x*2}
list data:(int)=[3,4,5]
var total:(int)=0
for (n:(int) in data):{total+=twice(n)}
assert(total==24)
var text:(string)="é你好"
var count:(int)=0
for (c:(char) in text):{if(c in "é你好"):{count++}}
assert(count==3)
Console.println("WASM_264_TYPED_OK")`)
 assert.equal(typed.code,0,JSON.stringify(typed));assert.match(typed.out,/WASM_264_TYPED_OK/);
 console.log("WASM_264_TYPED_OK: typed lists, scalar calls, Unicode loops and membership");
 console.log("WASM_264_PACKED_OK: version, args, packed run, reverse, clear, find, count, pop, alias/copy, BigInt boundaries");
 console.log("WASM_264_OK: strict syntax, console Unicode/input, strings, bigint, collections, virtual files, static website, errors and browser restrictions");
})().catch(e=>{console.error(e);process.exitCode=1;});
