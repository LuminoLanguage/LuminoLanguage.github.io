importScripts("lumino.js");
self.onmessage=async({data})=>{
  const out=[],err=[],bytes=new TextEncoder().encode(data.input||"");let at=0;
  try {
    const m=await createLumino({noInitialRun:true,
      stdin:()=>at<bytes.length?bytes[at++]:null,
      stdout:c=>{if(c!==null)out.push(c);},
      stderr:c=>{if(c!==null)err.push(c);}
    });
    m.FS.mkdirTree("/workspace");
    m.FS.chdir("/workspace");
    m.FS.writeFile("/workspace/main.lmno",data.source);
    const code=m._lumino_web_run_mode(data.check?1:0,data.mode);
    const decode=x=>new TextDecoder().decode(Uint8Array.from(x));
    const files=[];for(const name of m.FS.readdir("/workspace")){
      if([".","..","main.lmno"].includes(name))continue;
      try{files.push({name,data:Array.from(m.FS.readFile("/workspace/"+name))});}catch{}
    }
    self.postMessage({code,out:decode(out),err:decode(err),files});
  }catch(error){self.postMessage({code:1,out:"",err:String(error),files:[]});}
};
