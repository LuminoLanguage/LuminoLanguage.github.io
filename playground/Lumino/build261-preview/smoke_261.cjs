const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const outdir = path.resolve(process.argv[2]);
const engine = path.resolve(process.argv[3]);
const casesdir = path.resolve(process.argv[4]);
const createLumino = require(path.join(outdir,"lumino.js"));
const wasmBinary = fs.readFileSync(path.join(outdir,"lumino.wasm"));
async function run(source,mode,input="",check=false) {
  const out=[],err=[],bytes=Buffer.from(input); let at=0;
  let m=await createLumino({wasmBinary,noInitialRun:true,
    stdin:()=>at<bytes.length?bytes[at++]:null,stdout:c=>{if(c!==null)out.push(c);},
    stderr:c=>{if(c!==null)err.push(c);}});
  m.FS.mkdirTree("/workspace");
  m.FS.writeFile("/workspace/main.lmno",source);
  m.FS.chdir("/workspace");
  let code=m._lumino_web_run_mode(+check,mode);
  return {code,out:Buffer.from(out).toString("utf8"),err:Buffer.from(err).toString("utf8")};
}
(async()=>{
  let tests=0;
  const phase7=[
    ["generic_phase7_class.lmno","PHASE7A_CLASS_OK"],
    ["generic_phase7_class_args.lmno","PHASE7B_CLASS_ARGS_OK"],
    ["generic_phase7_rank.lmno","PHASE7F_RANK_OK"],
    ["lvm_local.lmno","LOCAL_REGRESSION_OK"]
  ];
  for (const [mode,label] of [[0,"Generic"],[1,"Typed"],[2,"Optimized"]]) {
    for(const [file,expected] of phase7) {
      const r=await run(fs.readFileSync(path.join(engine,"tests/native",file),"utf8"),mode);
      assert.equal(r.code,0,JSON.stringify({label,file,...r}));
      assert.ok(r.out.includes(expected),JSON.stringify(r));tests++;
      console.log("PASS",label,file,expected);
    }
    const checks=JSON.parse(fs.readFileSync(path.join(casesdir,"expected.json"),"utf8"));
    for (const [file,expected] of Object.entries(checks)) {
      const r=await run(fs.readFileSync(path.join(casesdir,file+".lmno"),"utf8"),mode);
      assert.equal(r.code,0,JSON.stringify({label,file,...r}));
      const line=r.out.match(/^RESULT (-?\d+) ([\d.eE+-]+) (TRUE|FALSE) (\d+) (\d+) (\d+)$/m);
      assert.ok(line,JSON.stringify(r));
      assert.equal(line[1],expected,JSON.stringify({label,file,...r}));
      assert.equal(line[3],mode>0?"TRUE":"FALSE");
      if(mode===0) assert.ok(line[4]==="0"&&line[6]==="0",JSON.stringify(r));
      if(mode===2&&file==="optimized_and_fallback")assert.ok(+line[4]+ +line[6]>0,JSON.stringify(r));
      tests++;
      console.log("PASS",label,file,"checksum",expected,"ms",line[2],"optimized",line[4],"generic",line[5],"local",line[6]);
    }
    const duel=await run(fs.readFileSync(path.join(engine,"tests/benchmarks/duel260.lmno"),"utf8"),mode);
    assert.equal(duel.code,0,JSON.stringify(duel));
    for (const [name,val] of [["is_prime(104729)","TRUE"],["remove_duplicates","[10, 5, 20, 8, 15, 2, 99, 42, 1, 100, 7]"],["second_smallest","2"],["countdown_even(1000)","250500"],["count_vowels","110"],["second_largest","99"]]){
      const row=duel.out.split("\n").find(x=>x.startsWith(name));
      assert.ok(row&&row.split("|")[2].trim()==="résultat = "+val,JSON.stringify({label,name,...duel}));
    }
    assert.match(duel.out,/Temps total\s*\|\s*[\d.]+ ms/);tests++;
    console.log("PASS",label,"classic duel");console.log(duel.out);
  }
  console.log("WASM_261_ALL_OK",tests,"runs, three VM modes");
})().catch(e=>{console.error(e);process.exitCode=1;});
