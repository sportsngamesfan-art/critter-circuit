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
  const context=await browser.newContext({viewport:{width:1280,height:800},recordVideo:{dir:'../recordings',size:{width:1280,height:800}}})
 const page=await context.newPage()
 let video=page.video()
 const hold=ms=>new Promise(resolve=>setTimeout(resolve,ms))
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350))})
  const url=pathToFileURL(__dirname+'/diagnostic.html').href
  await page.goto(url)
  await page.locator('[data-species=red-panda]').click({timeout:22000})
  await page.getByRole('button',{name:'Visit Spawn Village'}).click({timeout:15000})
  const buildings=await page.evaluate(()=>diagnostic.buildings())
  for(const [index,{kind}] of buildings.entries()){
   await page.evaluate(i=>diagnostic.outside(i),index)
   await page.keyboard.down('w')
   try{
    await page.waitForFunction(i=>diagnostic.inside()===i,index,{timeout:5000})
   }finally{await page.keyboard.up('w')}
   if(kind==='home'||kind==='shop'){
    await page.keyboard.press('e')
    const title=kind==='home'?'Your cottage':'Bramble Auto Shop'
    await page.locator('#sheet').getByRole('heading',{name:title}).waitFor()
    const item=kind==='home'?'Moon-blue weave':'Glacier blue'
    await hold(700)
    await page.getByRole('button',{name:new RegExp(item+' · .* coins')}).click()
    await page.getByRole('button',{name:item+' · Equipped'}).waitFor()
    await page.screenshot({path:'../../outputs/'+(kind==='home'?'Cottage-Customization.png':'Auto-Shop-Menu.png')})
    await hold(1000)
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>!document.querySelector('#sheet').open)
    await page.screenshot({path:'../../outputs/'+(kind==='home'?'Village-Cottage.png':'Village-Auto-Shop.png')})
   }
  }
  console.log('Keyboard walkthrough passed for '+buildings.length+' village and atlas interiors')
  await page.reload()
  await page.waitForFunction(()=>typeof diagnostic==='object')
  const save=await page.evaluate(()=>JSON.parse(localStorage.bramble1).village)
  assert.equal(save.items.rug.active,2)
  assert.equal(save.items.paint.active,2)
  assert.equal(save.coins,70)
  await page.locator('#roam').click()
  await page.evaluate(()=>diagnostic.night())
  await page.keyboard.press('y')
  await page.waitForFunction(()=>diagnostic.state().power>.8)
  const old=await page.evaluate(()=>diagnostic.state())
  await page.keyboard.down('w');await page.keyboard.down('a')
  try{
   await page.waitForFunction(initial=>Math.abs(Math.sin(diagnostic.state().heading-initial))>.2,old.heading,{timeout:7000})
  }finally{await page.keyboard.up('w');await page.keyboard.up('a')}
  const turn=await page.evaluate(()=>diagnostic.state())
  const beam=Math.atan2(turn.target[0]-turn.light[0],turn.target[2]-turn.light[2])
  assert(Math.abs(Math.sin(beam-turn.heading))<.34)
  await page.screenshot({path:'../../outputs/Kart-Headlights.png'})
  await hold(800)
  const effects=await page.evaluate(()=>['mud','snow'].map(type=>diagnostic.surface(type)))
  await page.screenshot({path:'../../outputs/Ground-Splashes.png'})
  await hold(650)
  assert(effects.every(({live,ground})=>live&&ground>0),JSON.stringify(effects))
  assert.deepEqual(errors,[])
  console.log({headlightTurnRadians:turn.heading-old.heading,mud:effects[0],snow:effects[1],purchasePersistence:true})
  await context.close()
  await video.saveAs('../recordings/verified-gameplay.webm')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
