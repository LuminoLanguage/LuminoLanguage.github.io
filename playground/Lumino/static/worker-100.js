/* Original Lumino 1.0 interpreter, with browser-only console adapter. */
const CDN = "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/";
let py,started=false,remaining=100000,notice=false;
const send=(kind,data={})=>postMessage({kind,...data});
function stream(channel){
  const decoder=new TextDecoder();
  return {write(bytes){
    if(remaining>0){
      const size=Math.min(remaining,bytes.length);
      remaining-=size;
      const text=decoder.decode(bytes.subarray(0,size),{stream:true});
      if(text)send("output",{text,channel});
    }
    if(!remaining&&!notice){notice=true;send("output",{text:"\n[Output limit reached]\n",channel:"stderr"});}
    return bytes.length;
  }};
}
async function boot(){
  importScripts(CDN+"pyodide.js");
  py=await loadPyodide({indexURL:CDN});
  const response=await fetch(new URL("../runtime-100/lumino.py",self.location.href));
  if(!response.ok)throw Error("Unable to load Lumino 1.0 (HTTP "+response.status+")");
  py.globals.set("_runtime_source",await response.text());
  py.runPython("import sys, builtins\n_marker = '\\nlumino = Programmes()'\nif _runtime_source.count(_marker) != 1:\n    raise RuntimeError('Unexpected Lumino 1.0 runtime layout')\n_namespace = {'__name__': 'lumino_v100'}\nexec(compile(_runtime_source.split(_marker, 1)[0], 'lumino-1.0.py', 'exec'), _namespace)\nProgrammes = _namespace['Programmes']\n");
  py.setStdout(stream("stdout"));
  py.setStderr(stream("stderr"));
  send("ready");
}
self.onmessage=async({data})=>{
  if(started||data.kind!=="run")return;
  started=true;
  try{
    if(typeof data.source!=="string"||data.source.length>100000||typeof data.stdin!=="string"||data.stdin.length>100000)throw Error("Program or input too large");
    if(data.check)throw Error("Syntax Check is unavailable in Lumino 1.0");
    py.globals.set("_web_source",data.source);
    py.globals.set("_web_stdin",data.stdin);
    const code=py.runPython("_lines = iter(_web_stdin.splitlines())\ndef _input(prompt=''):\n    if prompt: print(prompt, end='', flush=True)\n    try: return next(_lines)\n    except StopIteration: raise EOFError('No more console input; enter values before running') from None\n_original_input = builtins.input\nbuiltins.input = _input\nstatus = 0\ntry:\n    Programmes().executer(_web_source.splitlines())\nexcept Exception as e:\n    print('Lumino Runtime Error: ' + str(e), file=sys.stderr)\n    status = 1\nfinally:\n    builtins.input = _original_input\n    sys.stdout.flush()\n    sys.stderr.flush()\nstatus\n");
    send("done",{code:Number(code)});
  }catch(e){send("error",{message:String(e.message||e)});}
};
boot().catch(e=>send("error",{message:String(e.message||e)}));
