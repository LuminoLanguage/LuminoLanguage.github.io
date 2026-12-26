const assert=require("node:assert/strict");
const { chromium }=require("playwright");
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:["--no-sandbox"]});
 try {
   const page=await browser.newPage();
   await page.goto(process.argv[2],{waitUntil:"load"});
   const errors=[];page.on("pageerror",error=>errors.push(String(error)));
   for(const mode of ["2","1","0"]){
     await page.locator("#mode").selectOption(mode);
     await page.locator("#source").fill('from #Console# use {println("Hello World!")}');
     await page.locator("#run").click();
     await page.waitForFunction(()=>document.querySelector("#status").textContent==="Code de sortie : 0",{},{timeout:20000});
     assert.equal(await page.locator("#output").textContent(),"Hello World!\n");
     await page.locator("#source").fill('addm //Console//\nConsole.init()\nvar name:(string)\nConsole.scan(name)\nConsole.println("Hello, "+name+"!")');
     await page.locator("#input").fill("Cookie\n");await page.locator("#run").click();
     await page.waitForFunction(()=>document.querySelector("#status").textContent==="Code de sortie : 0",{},{timeout:20000});
     assert.equal(await page.locator("#output").textContent(),"Hello, Cookie!\n");
     console.log("BROWSER_PASS mode",mode,"Hello World + user input");
   }
   await page.locator("#source").fill('from #Console# use {println("test")}');
   await page.locator("#check").click();
   await page.waitForFunction(()=>document.querySelector("#status").textContent==="Code de sortie : 0");
   assert.match(await page.locator("#output").textContent(),/Syntax OK/);
   assert.deepEqual(errors,[]);
   console.log("WASM_261_BROWSER_OK");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
