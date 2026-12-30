// Run after npm run build and node offline.mjs. The shipping game is never edited.
const {chromium}=require('playwright')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const controller=`
window.routeRegression=(id)=>{
 selectStage(id);MA=0
 let maxError=0,minGroundGap=Infinity,last=0,frames=0,checks=0,routeError=''
 // Exercise recovery against a simulated fall before driving.
 P.setTranslation(new sC(G.position.x,-22,G.position.z),true)
 ZI()
 if(CA!==0||G.position.distanceTo(h(0))>1)routeError='spawn recovery failed'
 for(;frames<5000&&v&&!routeError;frames++){
  const dest=h(Math.min(finish,CA+5)),pos=G.position
  const offset=Math.atan2(dest.x-pos.x,dest.z-pos.z)-b,turn=Math.atan2(Math.sin(offset),Math.cos(offset))
  aE.clear()
  if(j<11)aE.add('KeyW')
  if(Math.abs(turn)>.035)aE.add(turn>0?'KeyA':'KeyD')
  ZI()
  if(last!==gate){
   if(gate!==Math.min(finish,last+12))routeError='gate order'
   last=gate;checks++
  }
  maxError=Math.max(maxError,G.position.distanceTo(h(CA)))
  const ground=J(pos.x,pos.z,h(CA).y)
  minGroundGap=Math.min(minGroundGap,pos.y-ground)
  if(!Number.isFinite(maxError+ground)||ground < -1.7 || pos.y<ground-1)routeError='unsafe terrain'
 }
 const result={id,gate,finish,frames,checks,maxError:+maxError.toFixed(2),minGroundGap:+minGroundGap.toFixed(2),mode:m,position:G.position.toArray(),nearest:CA,route:routes[region].name,routeError}
 NI();return result
}
`
;(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bramble-route-'))
 const file=path.join(dir,'play.html')
 const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'Bramble-Island.html'),'utf8')
 const anchor='function KA(IA) {'
 assert.ok(source.includes(anchor))
 fs.writeFileSync(file,source.replace(anchor,()=>controller+anchor))
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1120,height:700}})
  const errors=[],results=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
  await page.goto(pathToFileURL(file).href)
  await page.waitForFunction(()=>window.routeRegression||document.querySelector('#loading').textContent.includes('failed'),null,{timeout:60000})
  assert.deepEqual(errors,[])
  for(const i of [15,16,18]){
   const row=await page.evaluate(i=>window.routeRegression(i),i)
   console.log(JSON.stringify(row))
   results.push(row)
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(results.filter(r=>r.routeError||r.mode!=='pause'||r.gate!==r.finish||r.checks!==Math.ceil(r.finish/12)),[])
 }finally{
  await browser.close()
  fs.unlinkSync(file);fs.rmdirSync(dir)
 }
})()
