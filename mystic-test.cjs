const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1120,height:700}})
 const err=[]
 p.on('pageerror',e=>{console.log(e.stack.slice(0,350));err.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,350));err.push(m.text())}})
 p.setDefaultTimeout(30000)
 await p.addInitScript(()=>{
 localStorage.bramble1='{'
 localStorage.brambleBackup=JSON.stringify({trail:-1,vehicle:42,visited:null,circle:{bag:[4,2,0]}})
 })
 const started=Date.now();await p.goto(process.env.MYSTIC_URL||'file://'+__dirname+'/Bramble-Island.html?bench')
 await p.waitForSelector('#loading',{state:'hidden',timeout:45000})
 console.log('loadMs',Date.now()-started)
 const shot=async name=>p.screenshot({path:__dirname+'/../'+name+'.jpg'})
 const key=k=>p.keyboard.press(k)
 if(await p.locator('#species-picker[open]').count())await p.locator('[data-species=red-panda]').click()
  await p.getByText('Story mode').click();await p.locator('#sheet .primary').first().click()
 await p.waitForTimeout(1500);await shot('mystic');console.log(await p.locator('#task').textContent())
 await key('p');await p.waitForTimeout(400);await shot('phone')
 const apps=p.locator('#sheet nav button')
 assert.equal(await apps.count(),12)
 for(let i=0;i<12;i++){
 const app=await apps.nth(i).innerText();await apps.nth(i).click()
 console.log(app)
 if(/friends/i.test(app))await p.locator('#sheet button').filter({hasText:'Send'}).first().click()
 if(/food/i.test(app))await p.locator('#sheet button').filter({hasText:'Brew'}).first().click()
 if(/camera/i.test(app))await p.getByText('Save photo').waitFor()
 await p.locator('#sheet [aria-label=Home]').click()
 }
 await key('p');await p.waitForTimeout(450)
 const save=await p.evaluate(()=>JSON.parse(localStorage.bramble1));assert.equal(save.circle.bond[0],1);assert.equal(save.circle.energy[0],8)
 await key('v');await p.waitForTimeout(1200);await shot('eye')
 await key('x');await p.waitForTimeout(250)
 assert.equal(await p.locator('#hud').isVisible(),false)
 await key('x');await key('e');await key('Enter');await key('e');await p.waitForTimeout(1800);await shot('cockpit')
 await p.keyboard.down('w');await p.waitForTimeout(5000);console.log(await p.evaluate(()=>[stats.stepQuest,stats.viewMode,stats.fps,stats.calls,stats.tris,stats.cpuMs,stats.gpuMs,performance.memory?.usedJSHeapSize,stats.renderScale]))
 assert.equal(await p.evaluate(()=>stats.stepQuest),2)
 assert.deepEqual(err,[])
 }finally{await browser.close()}
})()
