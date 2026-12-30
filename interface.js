let partsVillageReady=false
const sheet=GI('sheet'),fleet=await B.loadAsync('assets/fleet.glb'),head=o.scene.getObjectByName('Head')||o.scene,parts=[...fleet.scene.children]
const drivers=['Miso','Biscuit','Pepper','Mochi','Bruno','Kiwi','Maple','Waffles'],vehicles=['Tea-Tin Tornado','Crumb Crusher','Scrap Rocket','Cotton Comet','Honey Hauler','Pond Hopper','Amber Arrow','Splash Wagon']
for(const part of parts)(part.name.startsWith('Kit')?i.scene:head).add(part)
o.scene.traverse(p=>{if(p.material)p.material=p.material.clone()})
function equip(){
 for(const color of q)color.setHex(0xbf3525)
 if(partsVillageReady)applyVillagePaint()
 const {vehicle,driver}=profile
 for(const part of parts)part.visible=part.name==='Kit'+vehicle||part.name==='Face'+driver
 head.traverse(p=>{if(/^Ear_-?1$/.test(p.name))p.visible=!driver})
 o.scene.traverse(p=>{
 const mat=p.material
 if(mat&&/Rust|Copper|Cinnamon|Sage/.test(mat.name)){
 mat.originalMap??=mat.map;mat.map=(/Sage/.test(mat.name)?profile.scarf:driver)?null:mat.originalMap;mat.base??=mat.color.clone();mat.color.copy(mat.base)
 if(/Sage/.test(mat.name)){if(profile.scarf)mat.color.set(profile.scarf)}
 else if(driver)mat.color.set([0,0xffca80,0x777781,0xffefed,0x744734,0x83bc49,0xff6921,0xffce37][driver])
 }})
 GI('garage').querySelector('p').textContent=Math.round(vmax[vehicle]*3.6)+' km/h   ·   '+masses[vehicle]+' kg   ·   '+Math.round(dirt[vehicle]*100)+'% off-road'
}
function picker(parent,label,values,key,change){
 let field=document.createElement('label'),sel=document.createElement('select')
 field.textContent=label;field.append(sel);parent.append(field)
 values.forEach((name,id)=>sel.add(new Option(name,id)))
 sel.value=profile[key]??0;sel.onchange=()=>{profile[key]=+sel.value;save();change()};return sel
}
const options=document.createElement('section')
GI('garage').querySelector('small').replaceWith(options)
GI('garage').querySelector('h2').remove()
picker(options,'Driver',drivers,'driver',equip)
picker(options,'Kart',vehicles,'vehicle',equip)
picker(options,'Scarf',['Sage','Rose','Ocean','Honey'],'fabric',()=>{profile.scarf=[0,0xe74050,0x12abe0,0xffb031][profile.fabric];equip();save()})
equip()
let orbit=.76,zoom=4.6,drag=null
addEventListener('pointerdown',ev=>{if(m==='garage'&&!ev.target.closest('main,button'))drag=ev.clientX})
addEventListener('pointermove',ev=>{if(drag!==null){orbit+=(drag-ev.clientX)*.012;drag=ev.clientX}})
addEventListener('pointerup',()=>drag=null)
addEventListener('wheel',ev=>{if(m==='garage')zoom=qQ.clamp(zoom+ev.deltaY*.006,3.5,8)})
function action(host,label,fn){const el=document.createElement('button');el.textContent=label;el.onclick=fn;host.append(el);return el}
function panel(title){
 sheet.classList.remove('village-store','house-editor')
 sheet.replaceChildren()
 const heading=document.createElement('h2')
 heading.id='panel-title'
 heading.textContent=title
 sheet.setAttribute('aria-labelledby',heading.id)
 sheet.append(heading)
 const close=action(sheet,'×',()=>sheet.close())
 close.className='close'
 close.setAttribute('aria-label','Close')
 if(!sheet.open)sheet.showModal()
}
GI('settings').onclick=()=>{
 panel('Settings')
 profile.quality=qualityPreset()
 picker(sheet,'Graphics',['Low','Medium','High','Ultra'],'quality',()=>{localStorage.quality=profile.quality;I.shadowMap.enabled=profile.quality>0;scaleFactor=1;C()})
 picker(sheet,'Sun shadows',['Ray-traced sun','Shadow maps'],'sunShadow',()=>{})
 picker(sheet,'Resolution',['Adaptive','Fixed'],'fixedResolution',()=>{scaleFactor=1;C()})
 picker(sheet,'Rivals',['Easy','Club','Expert'],'level',()=>{})
 picker(sheet,'Motion',['Full','Reduced'],'motion',()=>{profile.still=!!profile.motion;save()})
 weatherSetup()
}
let chosen=0
GI('tour').onclick=()=>{
 panel('Island tour')
 const chart=document.createElement('canvas')
 chart.width=920;chart.height=356;sheet.append(chart)
 const info=document.createElement('p'),list=document.createElement('div'),row=document.createElement('div')
 sheet.append(info,list,row);list.className='regions'
 const ctx=chart.getContext('2d')
 function show(idx){
 chosen=idx;ctx.clearRect(0,0,920,356)
 for(const [k,path] of [pass,...island].entries()){
 ctx.beginPath();for(const p of path)ctx.lineTo(98+p.x*.94,219+p.z*.94)
 ctx.lineWidth=k===idx+1?10:4;ctx.strokeStyle=k===idx+1?'#ffbd44':'#9bc6a7';ctx.stroke()
 }
 island.forEach((path,k)=>{const p=path[Math.floor(path.length/2)];ctx.fillStyle=k===idx?'#ffbc4a':'#fff4d6';ctx.font='25px Race';ctx.fillText(k+1,92+p.x*.94,208+p.z*.94)})
 info.textContent=routes[idx].name+'   /   '+profile.xp+' XP   /   '+profile.visited.length+' of 8 visited'
 ;[...list.children].forEach((el,k)=>el.classList.toggle('primary',k===idx))
 row.replaceChildren()
 ;['Sprint','Reverse','Endurance'].forEach((mode,k)=>{const id=idx*3+k+1;action(row,mode+(profile.best[id]?' · '+eI(profile.best[id]):''),()=>{sheet.close();selectStage(id)})})
 if(profile.visited.includes(idx))action(row,'Travel',()=>{sheet.close();selectStage(idx*3+1,false)})
 }
 routes.forEach((r,k)=>action(list,(k+1)+'  '+r.name,()=>show(k)));show(chosen)
}
const pad=document.createElement('aside');GI('hud').append(pad)
for(const [code,label] of Object.entries({KeyA:'◀',KeyD:'▶',KeyS:'Brake',KeyW:'Go',Space:'Drift',ShiftLeft:'N₂O',KeyR:'R',Escape:'Ⅱ'})){
 let el=action(pad,label,()=>{})
 el.onpointerdown=ev=>{el.setPointerCapture(ev.pointerId);if(code==='Escape')ig();else if(code==='KeyR')recover();else aE.add(code)}
 el.onlostpointercapture=()=>aE.delete(code)
}
const padKeys=new Set()
let padButtons=0
function pollPad(){
 padKeys.clear()
 const gp=v&&navigator.getGamepads?.()[0]
 if(!gp){padButtons=0;return}
 const states=[gp.axes[0]<-.24,gp.axes[0]>.24,gp.buttons[7]?.pressed,gp.buttons[6]?.pressed,!foot&&gp.buttons[0]?.pressed,gp.buttons[1]?.pressed]
 ;['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','ShiftRight'].forEach((code,k)=>{if(states[k])padKeys.add(code)})
 const buttons=(gp.buttons[0]?.pressed?1:0)|(gp.buttons[2]?.pressed?2:0)
 const pressed=buttons&~padButtons
 padButtons=buttons
 if(cut&&pressed&1)trailInput('Enter')
 else if(foot&&pressed&1)trailInput('Space')
 else if(pressed&2)trailInput('KeyE')
}
