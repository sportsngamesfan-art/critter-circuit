const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),assert=require('assert/strict')
;(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
 const p=await browser.newPage({viewport:{width:1200,height:780}})
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,300));errors.push(m.text().slice(0,300))}})
 const file=pathToFileURL(path.resolve('Bramble-Island.html')).href+'?safe'
 await p.addInitScript(()=>{
  const layout=Array.from({length:49},()=>({}))
  for(const i of [16,17,18,23,24,25,30,31,32])layout[i].ground={type:'floor',turn:0}
  layout[16].structure={type:'window',turn:0}
  layout[18].structure={type:'wall',turn:1}
  layout[24].structure={type:'door',turn:1}
  layout[17].structure={type:'bench',turn:1}
  localStorage.bramble1=JSON.stringify({species:'red-panda',housePlot:layout,still:true})
 })
 await p.goto(file)
 await p.locator('#house-build').waitFor({timeout:18000})
 const sheet=p.locator('#sheet'),cell=i=>p.locator('.house-grid button').nth(i)
 await p.locator('#house-build').click()
 assert.match(await cell(16).getAttribute('aria-label'),/Floor, Window/)
 await sheet.getByRole('button',{name:'Walk the plot'}).click()
 await p.screenshot({path:'../../outputs/Player-House-Plot.png'})
 await p.keyboard.press('Escape')
 await p.locator('#home').click()
 await p.getByRole('button',{name:'Story mode'}).click()
 await p.getByRole('button',{name:'The smithy · Find Reva'}).click()
 await p.keyboard.down('w')
 try{await p.getByText('Bramble Smithy · E talk to Reva',{exact:true}).waitFor({timeout:9000})}finally{await p.keyboard.up('w')}
 assert.equal(await p.locator('#task ul').isVisible(),false)
 await p.screenshot({path:'../../outputs/Smithy-Cutaway.png'})
 await p.keyboard.press('e')
 await p.getByRole('heading',{name:'Bramble Smithy'}).waitFor()
 assert.deepEqual(errors,[])
 console.log('Saved house loaded, plot rendered, angled smithy and interaction passed.')
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
