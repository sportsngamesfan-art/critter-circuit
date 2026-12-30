const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const copy=__dirname+'/.bay-preview.html',out=__dirname+'/../../outputs/'
const hook='function KA(IA) {'
fs.writeFileSync(copy,fs.readFileSync(__dirname+'/Bramble-Island.html','utf8').replace(hook,()=>'window.bayCheck={south:()=>{b=0},z:()=>walker.position.z,ground:()=>bayPlaces.map(p=>J(p[1],p[2],4))};'+hook))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const ctx=await browser.newContext({viewport:{width:1000,height:650},recordVideo:{dir:__dirname+'/../refs',size:{width:900,height:584}}})
  const p=await ctx.newPage(),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.goto(pathToFileURL(copy).href)
  await p.waitForSelector('#species-picker[open]')
  await p.screenshot({path:out+'Starting-Trio.jpg'})
  await p.locator('[data-species=mouse]').click()
  await p.getByText('Story mode').click();await p.locator('#sheet .primary').first().click()
  await p.keyboard.press('p');await p.getByRole('button',{name:'World map',exact:true}).click()
  await p.screenshot({path:out+'Bay-Atlas.jpg'});await p.keyboard.press('p')
  await p.locator('#sheet').waitFor({state:'hidden'})
  await p.evaluate(()=>bayCheck.south())
  await p.keyboard.down('Shift');await p.keyboard.down('w')
  await p.waitForFunction(()=>bayCheck.z()>65,null,{timeout:24000})
  await p.keyboard.up('w');await p.keyboard.up('Shift')
  await p.waitForTimeout(500);await p.screenshot({path:out+'Village-Meadow.jpg'})
  const result=await p.evaluate(()=>({species:JSON.parse(localStorage.bramble1).species,ground:bayCheck.ground(),fps:stats.fps}))
  console.log(result);assert.equal(result.species,'mouse');assert.ok(result.ground.every(y=>y>2));assert.deepEqual(errors,[])
  const video=p.video();await ctx.close();await video.saveAs(out+'Bay-Gameplay.webm')
 }finally{await browser.close();fs.unlinkSync(copy)}
})().catch(e=>{console.error(e);process.exitCode=1})
