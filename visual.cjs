const {chromium}=require('playwright');
(async()=>{let browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await browser.newPage({viewport:{width:940,height:620}})
p.on('response',r=>{if(r.status()>=400)console.log('failed',r.url())});p.on('pageerror',e=>console.log(e.stack));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,1600))})
let base=process.argv[2]=='base'
await p.goto(base?'http://localhost:5173':'http://localhost:5173')
await p.waitForSelector('#loading',{state:'hidden',timeout:90000})
async function snap(name){await p.waitForTimeout(2200);console.log(name,await p.evaluate(()=>window.stats));await p.screenshot({path:'alpine-'+name+'.jpg'})}
await snap(base?'before':'menu')
await p.getByText('Story mode').click();await p.click('#sheet .primary');await snap('farm')
for(const [id,name] of [[3,'snow'],[4,'desert'],[6,'forest'],[2,'coast']]){
await p.keyboard.press('Escape');await p.click('#home');await p.click('#tour');await p.click('.regions button:nth-child('+id+')');await p.getByText('Sprint',{exact:true}).click();await snap(name)
}
}finally{await browser.close()}})()
