// Run after node assemble.mjs and node offline.mjs. Only this temporary copy can position the test player.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const copy=path.join(__dirname,'.walk-'+process.pid+'.html')
const injection=`
 window.lampProbe=(i)=>{
   const p=lampTrail[i].base, floor=J(p.x,p.z,4)
   const q=p.clone();q.z+=2.6;q.y=J(q.x,q.z,4)
   walker.position.copy(q);safeSpot.copy(q);b=Math.PI
   return [p.x,p.z,p.y,floor,q.y]
 }
 window.walkState=()=>[profile.lamps,profile.xp,circleData.bag[2],walker.position.toArray()]
`
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:960,height:600}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,260))}})
  page.setDefaultTimeout(10000)
  const html=fs.readFileSync(path.join(__dirname,'Bramble-Island.html'),'utf8')
  assert.ok(html.includes('function KA(IA) {'))
  fs.writeFileSync(copy,html.replace('function KA(IA) {',injection+'function KA(IA) {'),{flag:'wx'})
  const state=()=>page.evaluate(()=>window.walkState())
  async function start(){
   await page.waitForSelector('#loading',{state:'hidden',timeout:48000})
   if(await page.locator('#species-picker[open]').count())await page.locator('[data-species=red-panda]').click()
  await page.getByText('Story mode').click()
   await page.locator('#sheet .primary').first().click()
   await page.waitForFunction(()=>window.walkState()[3][0]>980)
  }
  await page.goto('file://'+copy)
  await start()
  await page.keyboard.press('p')
  await page.locator('#sheet nav button').filter({hasText:'Journal'}).click()
  await page.getByText('Start the lantern walk').click()
  await page.keyboard.press('p')
  await page.waitForSelector('#sheet',{state:'hidden'})
  const [count,xp,moon]=await state()
  assert.equal(count,0)
  for(let i=0;i<3;i++){
   const [x,z,y,floor,spawn]=await page.evaluate(i=>window.lampProbe(i),i)
   console.log('marker',i,x,z,y,floor,spawn)
   assert.ok(Math.abs(y-floor)<.02&&Math.abs(floor-4)<.55&&Math.abs(spawn-4)<.55)
   await page.keyboard.down('w')
   try{await page.waitForFunction(n=>window.walkState()[0]===n,i+1,{timeout:4000})}
   finally{await page.keyboard.up('w')}
   const pos=(await state())[3]
   assert.ok(Math.abs(pos[1]-4)<.55&&Math.hypot(pos[0]-x,pos[2]-z)<2)
  }
  const expected=[3,xp+90,moon+2]
  assert.deepEqual((await state()).slice(0,3),expected)
  await page.reload()
  await start()
  assert.deepEqual((await state()).slice(0,3),expected)
  assert.deepEqual(errors,[])
  console.log('Lantern Walk complete, rewards persisted after reload',expected)
 }finally{await browser.close();fs.rmSync(copy,{force:true})}
})()
