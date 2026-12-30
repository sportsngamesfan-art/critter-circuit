const {chromium}=require('playwright'),{readFileSync,writeFileSync}=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const file=__dirname+'/forge-probe.html',hook='KA(performance.now());'
writeFileSync(file,readFileSync('Bramble-Island.html','utf8').replace(hook,`window.forgeProbe={
 run:()=>{MA=0;for(let i=0;i<3500&&v;i++){
 const pos=G.position,dest=h(Math.min(finish,CA+5))
 const angle=Math.atan2(dest.x-pos.x,dest.z-pos.z)-b
 const turn=Math.atan2(Math.sin(angle),Math.cos(angle))
 aE.clear()
 if(j<11)aE.add('KeyW')
 if(Math.abs(turn)>.035)aE.add(turn>0?'KeyA':'KeyD')
 ZI();if(EA>=finish&&MA>0)ig(true)
 }aE.clear();return {gate,finish,stage:forgeSave.stage}},
 state:()=>[forgeSave.stage,forgeSave.armor,breastplate.visible,viewMode]
};`+hook))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1200,height:800}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(file).href)
 await p.locator('[data-species=red-panda]').click({timeout:20000})
 await p.getByRole('button',{name:'Story mode'}).click()
 await p.getByRole('button',{name:'The smithy · Find Reva'}).click()
 await p.keyboard.down('w')
 try{await p.locator('#current-action').getByText('Bramble Smithy',{exact:false}).waitFor({timeout:7000})}finally{await p.keyboard.up('w')}
 await p.keyboard.press('e')
 await p.getByRole('button',{name:'Take the apprenticeship'}).click()
 await p.getByRole('button',{name:'Race Mosswood · First person'}).click()
 await p.keyboard.press('v')
 assert.equal((await p.evaluate(()=>forgeProbe.state()))[3],1)
 await p.screenshot({path:'../../outputs/Smithy-First-Person.png'})
 const result=await p.evaluate(()=>forgeProbe.run())
 assert.equal(result.gate,result.finish);assert.equal(result.stage,2)
 await p.getByRole('button',{name:'Return to the smithy'}).click()
 await p.keyboard.down('w')
 try{await p.locator('#current-action').getByText('Bramble Smithy',{exact:false}).waitFor({timeout:7000})}finally{await p.keyboard.up('w')}
 await p.keyboard.press('e')
 for(const name of ['Forge steel armor','Heat plate','Shape on anvil','Quench and equip'])await p.getByRole('button',{name}).click()
 await p.getByRole('button',{name:'Steel armor · Equipped'}).waitFor()
 await p.screenshot({path:'../../outputs/Smithy-Armor.png'})
 await p.reload()
 await p.waitForFunction(()=>window.forgeProbe)
 assert.deepEqual((await p.evaluate(()=>forgeProbe.state())).slice(0,3),[3,'Steel',true])
 assert.deepEqual(errors,[])
 console.log('Forge chapter, first-person lock, race gates, crafting and reload passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
