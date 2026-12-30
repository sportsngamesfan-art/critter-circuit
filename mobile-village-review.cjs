const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const file=__dirname+'/mobile-village-probe.html'
const html=fs.readFileSync('Bramble-Island.html','utf8')
fs.writeFileSync(file,html.replace('KA(performance.now());',`window.mobileProbe={
 steering:()=>[wheelSteering,steering,b,j],
 shore:()=>{walker.position.set(960,J(960,60,4),60);safeSpot.copy(walker.position);b=-Math.PI/2},
 smithy:()=>{walker.position.set(smithy.x,4,smithy.z-.7);safeSpot.copy(walker.position);b=0}
};KA(performance.now());`))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const ctx=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
  const p=await ctx.newPage(),errors=[]
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,900));errors.push(m.text())}})
  await p.goto(pathToFileURL(file).href+'?safe')
  await p.locator('[data-species=red-panda]').tap({timeout:20000})
  await p.locator('#roam').tap()
  const wheel=p.locator('#touch-wheel'),gas=p.locator('#touch-gas')
  await wheel.waitFor()
  const a=await wheel.boundingBox(),g=await gas.boundingBox(),cdp=await ctx.newCDPSession(p)
  const point=(box,id)=>({id,x:box.x+box.width/2,y:box.y+box.height/2})
  const w=point(a,1),t=point(g,2)
  await p.waitForFunction(()=>window.stats?.mode==='hud')
  const initial=await p.evaluate(()=>mobileProbe.steering()[2])
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[w,t]})
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...w,x:w.x+33},t]})
  try{
   await p.waitForFunction(b=>{const [wheel,steer,yaw,speed]=mobileProbe.steering();return wheel<-.4&&steer<-.3&&Math.abs(Math.sin(yaw-b))>.09&&speed>2},initial,{timeout:8000})
   await p.screenshot({path:'../../outputs/Mobile-Steering-HUD.png'})
  }finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
  assert.equal(await p.evaluate(()=>mobileProbe.steering()[0]),0)
  const quests=p.locator('#touch-quests')
  await quests.tap();assert.equal(await quests.getAttribute('aria-expanded'),'true')
  await quests.tap();assert.equal(await quests.getAttribute('aria-expanded'),'false')
  await p.setViewportSize({width:390,height:844})
  await p.screenshot({path:'../../outputs/Mobile-Steering-Portrait.png'})
  const bounds=await Promise.all([wheel.boundingBox(),gas.boundingBox(),p.locator('#speed').boundingBox()])
  assert(bounds.every(b=>b.x>=0&&b.x+b.width<=390&&b.y>=0&&b.y+b.height<=844))
  await p.locator('#hud [data-code=Escape]').tap()
  await p.locator('#home').tap()
  await p.getByRole('button',{name:'Visit Spawn Village'}).tap()
  await p.waitForFunction(()=>window.stats?.foot&&window.stats.walker[0]>970)
  await p.screenshot({path:'../../outputs/Village-Mobile.png'})
  await p.evaluate(()=>mobileProbe.smithy())
  await p.getByText('Bramble Smithy · Reva and Fenn',{exact:true}).waitFor()
  await p.screenshot({path:'../../outputs/Village-Mobile-Materials.png'})
  await p.setViewportSize({width:844,height:390})
  await p.evaluate(()=>mobileProbe.shore())
  await p.waitForFunction(()=>window.stats?.walker[0]===960)
  await p.screenshot({path:'../../outputs/Village-Mobile-Shore.png'})
  assert.deepEqual(errors,[])
  console.log('Mobile steering touch, gas, release, quest toggle, portrait layout, village materials and shore rendered.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
