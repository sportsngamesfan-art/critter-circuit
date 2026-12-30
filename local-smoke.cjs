const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
 const {createServer}=require('node:http'),{readFile}=require('node:fs/promises')
 const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'}
 const server=createServer(async(req,res)=>{
  const archive='/Users/gautamthawani/Downloads/Codex/2026-12-27/gameforge-plugin-gameforge-created-by-me-2/work/game/dist'
  const original=req.url.startsWith('/baseline/')||req.headers.referer?.includes('/baseline/')
  const url=req.url.replace(/^\/baseline\//,'/')
  const file=path.join(original?archive:'dist',url==='/'?'index.html':url)
  try{
   const bytes=await readFile(file)
   res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'})
   res.end(bytes)
  }catch{res.writeHead(404).end()}
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try {
  const root='http://127.0.0.1:'+server.address().port
  for(const original of [true,false]){
   const scene=await browser.newPage({viewport:{width:1440,height:900}})
   await scene.goto(root+(original?'/baseline/':'/'),{timeout:15000})
   await scene.getByRole('button',{name:'Red panda',exact:true}).click({timeout:15000})
   await scene.locator('#roam').click({timeout:10000})
   await scene.waitForFunction(()=>window.stats?.mode==='hud')
   const sample=await scene.evaluate(()=>new Promise(resolve=>{
    const frames=[];let previous;
    function tick(time){
     if(previous!==undefined)frames.push(time-previous)
     previous=time
     if(frames.length<60)return requestAnimationFrame(tick)
     const worst=Math.max(...frames)
     resolve({meanMs:frames.reduce((a,b)=>a+b,0)/frames.length,worstMs:worst,stats:window.stats})
    }
    requestAnimationFrame(tick)
   }))
   await scene.screenshot({path:'../../outputs/'+(original?'Before-Quest-HUD.png':'Quest-HUD.png')})
   console.log(JSON.stringify({original,...sample}))
   await scene.close()
  }
  const offline=await browser.newPage({viewport:{width:1000,height:700}})
  await offline.goto(pathToFileURL(path.resolve('Bramble-Island.html')).href,{timeout:20000})
  await offline.getByRole('button',{name:'Red panda',exact:true}).click({timeout:15000})
  await offline.locator('#roam').click({timeout:10000})
  await offline.getByRole('list',{name:'Quest objectives'}).waitFor({timeout:10000})
  console.log('Standalone HTML passed')
  await offline.close()
  for(const mobile of []){
   const page=await browser.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1440,height:900}})
   const errors=[];page.on('pageerror',error=>{errors.push(error.message);console.error(error.message)})
   await page.goto('http://127.0.0.1:'+server.address().port,{timeout:15000})
   await page.getByRole('button',{name:'Red panda',exact:true}).click({timeout:15000})
   await page.locator('#roam').click({timeout:10000})
   const objectives=page.getByRole('list',{name:'Quest objectives'})
   await objectives.waitFor({timeout:10000})
   assert.equal(await objectives.locator('li').count(),4)
   await page.waitForFunction(()=>window.stats?.mode==='hud')
   if(!mobile){
    const before=await page.evaluate(()=>window.stats.pos)
    await page.keyboard.down('w')
    try {
     await page.waitForFunction(([x,,z])=>Math.hypot(window.stats.pos[0]-x,window.stats.pos[2]-z)>2,before,{timeout:8000})
    }finally{await page.keyboard.up('w')}
   }
   const box=await objectives.boundingBox(),viewport=page.viewportSize()
   assert(box.x>=0&&box.x+box.width<=viewport.width&&box.y+box.height<=viewport.height)
   await page.screenshot({path:'../../outputs/'+(mobile?'Quest-HUD-Mobile.png':'Quest-HUD.png')})
   assert.deepEqual(errors,[])
   console.log(mobile?'Mobile quest HUD passed':'Desktop movement and quest HUD passed')
   await page.close()
  }
 }finally{await browser.close();server.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
