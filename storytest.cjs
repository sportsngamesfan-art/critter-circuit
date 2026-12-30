const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({viewport:{width:1120,height:700}})
p.on('pageerror',e=>console.log(e.message))
await p.route('**/engine.js',async route=>{
const res=await route.fetch()
const body=(await res.text()).replace('function KA(IA) {',`window.validate=(id)=>{
 episode=chapters.findIndex(c=>c[0]===id);selectStage(id);MA=0
 let maxError=0
 for(let frame=0;frame<4400&&v;frame++){
 const dest=h(Math.min(finish,CA+5)),pos=G.position
 const offset=Math.atan2(dest.x-pos.x,dest.z-pos.z)-b,turn=Math.atan2(Math.sin(offset),Math.cos(offset))
 aE.clear();if(j<11)aE.add('KeyW')
 if(Math.abs(turn)>.035)aE.add(turn>0?'KeyA':'KeyD')
 ZI()
 maxError=Math.max(maxError,G.position.distanceTo(h(CA)))
 }
 const result=[id,gate,finish,Math.round(maxError),m,profile.chapter]
 NI();return result
};function KA(IA) {`)
await route.fulfill({response:res,body})
})
await p.goto('http://localhost:5173')
await p.waitForFunction(()=>window.validate!==undefined)
for(let i=1;i<=24;i++)console.log(await p.evaluate(i=>validate(i),i))
}finally{await browser.close()}})()
