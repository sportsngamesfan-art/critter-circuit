const { chromium } = require('playwright')
const {readFileSync,writeFileSync}=require('node:fs')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const file=__dirname+'/trace-probe.html'
const hook='KA(performance.now());'
const body=readFileSync('Bramble-Island.html','utf8')
assert(body.includes(hook))
writeFileSync(file,body.replace(hook,`window.traceProbe={
 setup:()=>{
  profile.sunShadow=0
  profile.sky=0
  profile.still=true
  I.shadowMap.enabled=false
  const pos=activePoint()
  const box=new WI(new AQ(2.4,3,2.4),new NQ({color:0xc17c3f}))
  E.scene.worldToLocal(box.position.copy(pos).add(new sC(2,1.38,1)))
  box.receiveShadow=true
  E.scene.add(box)
  traceSceneKey=''
 },
 toggle:enabled=>{profile.sunShadow=enabled?0:1}
};`+hook))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:360,height:250}})
 const err=[]
 page.on('pageerror',error=>{err.push(error.message);console.error(error.message)})
 page.on('console',msg=>{if(msg.type()==='error'){err.push(msg.text());console.error(msg.text().slice(0,4000))}})
 await page.goto(pathToFileURL(file).href,{timeout:25000})
 await page.locator('[data-species=red-panda]').click({timeout:20000})
 await page.locator('#roam').click({timeout:15000})
 await page.evaluate(()=>traceProbe.setup())
 await page.waitForFunction(()=>window.stats?.mode==='hud'&&window.stats?.sunTrace?.enabled&&window.stats.pos,{},{timeout:20000})
 await page.waitForTimeout(3500)
 await page.screenshot({path:'../trace-on.png',timeout:12000})
 console.log(await page.evaluate(()=>window.stats.sunTrace))
 await page.evaluate(()=>traceProbe.toggle(false))
 await page.waitForFunction(()=>window.stats?.sunTrace?.enabled===false,{},{timeout:12000})
 await page.screenshot({path:'../trace-off.png',timeout:12000})
 assert.deepEqual(err,[])
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
