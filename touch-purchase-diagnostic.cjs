const {chromium}=require('playwright')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const html=fs.readFileSync('Bramble-Island.html','utf8')
const hook='KA(performance.now());'
assert(html.includes(hook))
fs.writeFileSync('diagnostic.html',html.replace(hook,`window.diagnostic={
 buildings:()=>bayBuildings.map(({kind,x,front})=>({kind,x,front})),
 outside:index=>{
  const {x,front}=bayBuildings[index]
  walker.position.set(x,J(x,front-1.3,4),front-1.3)
  b=0;safeSpot.copy(walker.position)
 },
 inside:()=>bayBuildings.indexOf(insideBuilding),
 night:()=>{profile.sky=3},
 state:()=>({power:lampPower,heading:b,target:headlamp.target.position.toArray(),light:headlamp.position.toArray(),surface,pose:G.position.toArray(),splats:groundSplats.count}),
 surface:type=>{
  surface=type;j=12;stroke.fill(.05)
  for(let tick=0;tick<54;tick++)sprayFrame(1/60)
  return {live:sprayMaterialType.array.some((value,k)=>value===(type==='snow'?2:1)&&sprayLife.array[k]>0),ground:groundSplats.count}
 }
};`+hook))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
   const errors=[]
  const url=pathToFileURL(__dirname+'/diagnostic.html').href
  const hold=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  const touch=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844},recordVideo:{dir:'../touch-final',size:{width:390,height:844}}})
  const phonePage=await touch.newPage()
  phonePage.on('pageerror',error=>errors.push(error.message))
  await phonePage.goto(url)
  await phonePage.locator('[data-species=red-panda]').tap()
  await phonePage.getByRole('button',{name:'Visit Spawn Village'}).tap()
  await phonePage.evaluate(()=>diagnostic.outside(0))
  const walk=phonePage.locator('#hud [data-code=KeyW]')
  const rect=await walk.boundingBox()
  const cdp=await touch.newCDPSession(phonePage)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height/2}]})
  await phonePage.waitForFunction(()=>diagnostic.inside()===0)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await hold(500)
  await phonePage.getByRole('button',{name:'Decor',exact:false}).tap()
  await phonePage.getByRole('heading',{name:'Your cottage'}).waitFor()
  await hold(500)
  assert.equal(await phonePage.locator('.village-balance').innerText(),'150 coins')
  assert.equal(await phonePage.locator('#event').innerText(),'Spawn Village')
  await phonePage.getByRole('button',{name:'Berry settee · 50 coins'}).tap()
  await phonePage.getByRole('button',{name:'Berry settee · Equipped'}).waitFor()
  await hold(700)
  assert.equal(await phonePage.locator('.village-balance').innerText(),'100 coins')
  assert.equal(await phonePage.getByRole('button',{name:'Fern planter · Equipped'}).count(),1)
  for(const [width,height] of [[390,844],[844,390],[768,900]]){
   await phonePage.setViewportSize({width,height})
   const panel=await phonePage.locator('dialog#sheet').boundingBox()
   assert(panel.x>=0&&panel.y>=0&&panel.x+panel.width<=width+.5&&panel.y+panel.height<=height+.5)
   assert(await phonePage.locator('dialog#sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   if(width===390||height===390)await phonePage.screenshot({path:'../../outputs/'+(width===390?'Cottage-Mobile.png':'Cottage-Landscape.png')})
  }
  await phonePage.getByRole('button',{name:'Close',exact:true}).tap()
  await phonePage.waitForFunction(()=>!document.querySelector('#sheet').open)
  assert.deepEqual(errors,[])
  console.log('Touch walking, Decor action, purchase and close passed. Portrait, landscape, and tablet dialog fits verified.')
  await phonePage.close()
  await touch.close()


 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
