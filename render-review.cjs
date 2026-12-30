const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
;(async()=>{
 const tag=process.argv[2]||'after'
 const base=tag==='before'
 const file=path.resolve(base?'../../outputs/Critter-Circuit-Smithy.html':'Bramble-Island.html')
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1200,height:750}})
  page.setDefaultTimeout(30000)
  const failures=[]
  page.on('pageerror',e=>failures.push(e.message))
  page.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(0,1200))})
  await page.addInitScript(()=>{
   localStorage.quality='3'
   localStorage.bramble1=JSON.stringify({species:'red-panda',still:true,sky:0,clockV1:true})
  })
  await page.goto(pathToFileURL(file).href)
  await page.waitForFunction(()=>window.stats?.mode==='menu')
  if(!base&&process.env.SHADOW_SELECT){
   await page.locator('#settings').click()
   const select=page.getByLabel(process.env.SHADOW_SELECT)
   await select.selectOption({label:process.env.SHADOW_OPTION})
   await page.getByRole('button',{name:'Close',exact:true}).click()
  }
  await page.locator('#roam').click()
  await page.waitForFunction(()=>window.stats?.mode==='hud')
  const grab=async name=>{
   const data=await page.evaluate(()=>{
    const {mode,pos,calls,tris,renderScale,gpuMs,sunTrace,terrainDetail}=window.stats
    return {mode,pos,calls,tris,renderScale,gpuMs,sunTrace,terrainDetail}
   })
   await page.screenshot({path:'../../outputs/'+name+'-'+tag+'.png',timeout:30000})
   console.log(name,data)
  }
  await grab('Bramble-Pass')
  await page.keyboard.press('Escape')
  await page.locator('#home').click()
  await page.getByRole('button',{name:'Visit Spawn Village'}).click()
  await page.waitForFunction(()=>window.stats?.mode==='hud'&&window.stats?.foot&&window.stats.walker[0]>970)
  await grab('Spawn-Village')
  assert.deepEqual(failures,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
