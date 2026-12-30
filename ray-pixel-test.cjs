const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const hook='KA(performance.now());',src=fs.readFileSync('Bramble-Island.html','utf8')
fs.writeFileSync('ray-fixture.html',src.replace(hook,`window.rayFixture=()=>{
 const visible=Q.children.map(node=>node)
 for(const object of visible)object.visible=false
 Q.fog=null
 const floor=new WI(new AQ(12,.1,12),new NQ({color:0xdddddd}))
 floor.receiveShadow=true;floor.position.y=-.06;Q.add(floor)
 const block=new WI(new AQ(1.8,2,2),new NQ({color:0xcf8049}))
 block.position.set(0,.99,0);Q.add(block)
 F.visible=true;F.intensity=3;F.color.set(0xffffff)
 F.position.set(4,7,2);F.target.position.set(0,0,0)
 I.shadowMap.enabled=false
 buildSunTrace([block],new sC(),traceTiers.ultra)
 installSunTrace(floor.material)
 sunTraceUniforms.traceCenter.value.set(0,0,0)
 sunTraceUniforms.traceSun.value.copy(F.position)
 sunTraceUniforms.traceReach.value.set(175,108,9)
 I.setPixelRatio(1);I.setSize(400,300)
 A.aspect=4/3;A.updateProjectionMatrix();A.position.set(-2.5,6,7);A.lookAt(0,0,0)
 const grab=on=>{
  sunTraceUniforms.traceOn.value=on
  I.render(Q,A)
  const ctx=document.createElement('canvas').getContext('2d')
  ctx.canvas.width=400;ctx.canvas.height=300;ctx.drawImage(I.domElement,0,0)
  return {img:ctx.canvas.toDataURL(),pixels:ctx.getImageData(0,0,400,300).data}
 }
 const off=grab(0),on=grab(1)
 let changed=0
 for(let i=0;i<off.pixels.length;i+=4)if(off.pixels[i]-on.pixels[i]>20)changed++
 return {changed,on:on.img,off:off.img}
};`))
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage()
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1200))})
  await p.goto(pathToFileURL(__dirname+'/ray-fixture.html').href)
  await p.waitForFunction(()=>window.rayFixture,{},{timeout:20000})
  const result=await p.evaluate(()=>rayFixture())
  assert.deepEqual(errors,[])
  assert(result.changed>100,JSON.stringify({changed:result.changed}))
  for(const mode of ['on','off'])fs.writeFileSync('../../outputs/Ray-Tracing-'+mode+'.png',Buffer.from(result[mode].split(',')[1],'base64'))
  console.log('Pixels darker when triangle rays enabled:',result.changed)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
