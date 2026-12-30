const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync,writeFileSync,unlinkSync}=require('node:fs')
const {pathToFileURL}=require('node:url')
const file=__dirname+'/.mill-test-'+process.pid+'.html'
const hook='function KA(IA) {'
const build=readFileSync(__dirname+'/Bramble-Island.html','utf8')
assert.ok(build.includes(hook))
writeFileSync(file,build.replace(hook,()=>`
 window.millProbe={heading:()=>{b=-Math.PI/2},x:()=>walker.position.x,
  ground:()=>Array.from({length:253},(_,i)=>[987-i,J(987-i,18,4)])}
 `+hook))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:1120,height:700}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  await p.addInitScript(()=>{
   if(!localStorage.bramble1)localStorage.bramble1=JSON.stringify({trail:5})
   Object.defineProperty(navigator,'getGamepads',{value:()=>[{buttons:Array.from({length:8},()=>({pressed:false})),axes:[0,0,0,0]}]})
  })
  const start=Date.now()
  await p.goto(pathToFileURL(file).href+'?bench')
  await p.waitForFunction(()=>window.millProbe,null,{timeout:45000})
  console.log('loadMs',Date.now()-start)
  assert.deepEqual((await p.evaluate(()=>millProbe.ground())).filter(([,y])=>y<2.5||y>4.5),[])
  if(await p.locator('#species-picker[open]').count())await p.locator('[data-species=red-panda]').click()
  await p.getByText('Story mode').click()
  await p.locator('#sheet .primary').first().click()
  await p.keyboard.press('p')
  await p.getByRole('button',{name:'Journal',exact:true}).click()
  await p.getByRole('button',{name:/Start Rainbell Mill/i}).click()
  await p.keyboard.press('p')
  await p.locator('#sheet').waitFor({state:'hidden'})
  await p.evaluate(()=>millProbe.heading())
  for(const x of [762,752,742,738]){
   await p.keyboard.down('ArrowUp')
   await p.waitForFunction(x=>millProbe.x()<=x+.8,x,{timeout:16000}).catch(async e=>{console.log(await p.evaluate(()=>[window.stats,millProbe.x()]));throw e})
   await p.keyboard.up('ArrowUp')
   await p.keyboard.press('e')
   await p.locator('#sheet').waitFor({state:'visible'})
   console.log(x,(await p.locator('#sheet').innerText()).slice(0,100))
   await p.getByRole('button',{name:'Continue',exact:true}).click()
  }
  await p.screenshot({path:__dirname+'/../mill-play.jpg'})
  const frame=await p.evaluate(()=>window.stats)
  console.log(JSON.stringify(Object.fromEntries(['fps','cpuMs','gpuMs','calls','tris','renderScale'].map(k=>[k,frame[k]]))))
  const snapshot=await p.evaluate(()=>JSON.parse(localStorage.bramble1))
  assert.deepEqual([snapshot.millStage,snapshot.xp,snapshot.circle.bag[2]],[4,120,3])
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.bramble1)),snapshot)
  assert.deepEqual(errors,[])
  console.log('Reward save and continuous keyboard approach passed',snapshot)
 }finally{
  await browser.close()
  unlinkSync(file)
 }
})().catch(error=>{console.error(error);process.exitCode=1})
