const startScene=(await B.loadAsync('assets/start.glb')).scene
Q.add(startScene)
startScene.traverse(obj=>{
 if(!obj.isMesh)return
 obj.receiveShadow=obj.castShadow=true
 const name=obj.material.name
 if(/52545c|ffdfa0|fff4c3/.test(name)){
  // Leave the bridge pitched, but keep its deck and paint above the island lawn.
  const pos=obj.geometry.attributes.position
  for(let k=0;k<pos.count;k++){
   const x=pos.getX(k)
   if(x>941)pos.setY(k,pos.getY(k)+Math.max(0,989-x)/190*qQ.smoothstep(x,941,951))
  }
  pos.needsUpdate=true
  if(name==='52545c'){
   obj.name='Bell Road';obj.material.color.setHex(0x887866)
   dress(obj);roadWeather(obj)
  }
 }else if(name==='86a745'){obj.name='Island Terrain';dress(obj)}
})
const crossing=Array.from({length:96},(_,k)=>new sC(989-k*2,4-k/95,18))
function platform(x,y,z,w,d,angle=0){
 l.createCollider(iQ.ColliderDesc.cuboid(w,.2,d).setTranslation(x,y-.2,z).setRotation({x:0,y:0,z:Math.sin(angle/2),w:Math.cos(angle/2)}))
}
platform(894,3.5,18,96,5.95,Math.atan(1/190))
platform(785,3,18,16,6)
l.createCollider(iQ.ColliderDesc.cylinder(.2,37).setTranslation(989,3.8,18))
l.step()
const walker=new lg(),safeSpot=new sC()
Q.add(walker)
let foot=false,mission=false,stepQuest=0,jumpSpeed=0,air=0,stride=0,cut=0,attack=0,dodge=0,hits=0,sceneTime=0,beat=0,flinch=0
const activePoint=()=>foot?walker.position:G.position
const tasks=['Talk to Pip · E','Enter the kart · E','Race the causeway','Park and exit · E','Jump both fallen logs · Space','Talk to Ranger Jun · E','Jun’s lesson','Practice sword','Return the bell · E','Trail jacket earned · L locker']
const dialogue=['Pip   “The herd ran when the bridge bell fell. Take my spare to Jun!”','Jun   “The calves spook easily. Practice on my pads before we ring the bell.”','Jun   “Hear those hoofbeats? They know the way home.”']
const heroBar=document.createElement('div')
const questHud=document.createElement('section'),questRows=document.createElement('ul')
questHud.id='task'
questRows.setAttribute('aria-label','Quest objectives')
heroBar.id='current-action'
questHud.append(questRows,heroBar)
GI('hud').append(questHud)
let lastQuestState=''
function updateQuestHud(){
 if(!v)return
 questHud.hidden=gA&&!mission
 if(questHud.hidden)return
 const {trail,lamps,millStage,chapter=0}=profile
 const state=[trail,lamps,millStage,chapter,forgeSave.stage].join('/')
 if(state===lastQuestState)return
 lastQuestState=state
 const nextLamp=lampTrail[lamps]
 const station=millStations[millStage]
 const objectives=[
  ['The bridge bell',trail===9?'Complete':tasks[trail]],
  ['Island story',chapter===8?'Complete':chapters[chapter].slice(1,3).join(' · ')],
  ['The lantern walk',lamps<0?'Start in the phone journal':nextLamp?(lampTrail.length-lamps)+' left · '+nextLamp.name:'Complete'],
  ['The smithy',['Meet Reva in Spawn Village','Finish the first-person Mosswood sprint','Forge your first armor','Complete'][forgeSave.stage]],
  ['Rainbell Mill',!millAvailable()?'Reach Ranger Jun':millStage<0?'Start in the phone journal':station?(millStations.length-millStage)+' left · '+station.action:'Complete']
 ]
 questRows.replaceChildren(...objectives.map(([name,objective])=>{
  const row=document.createElement('li'),label=document.createElement('strong')
  label.textContent=name
  row.append(label,' · '+objective)
  return row
 }))
}
function chirp(tone){
 if(!zs||!Gg)return
 const osc=Gg.createOscillator(),gain=Gg.createGain(),now=Gg.currentTime
 osc.type='triangle';osc.frequency.setValueAtTime(tone,now);osc.frequency.exponentialRampToValueAtTime(tone*1.7,now+.07);osc.frequency.exponentialRampToValueAtTime(tone*.84,now+.19)
 gain.gain.setValueAtTime(.08,now);gain.gain.exponentialRampToValueAtTime(.001,now+.21);osc.connect(gain).connect(Gg.destination);osc.start();osc.stop(now+.22)
}
function shape(parent,color,x,y,z,w,h,d){
 const geo=new Ig(),verts=[],ids=[]
 for(let k=0;k<12;k++){
 const angle=k*Math.PI/6
 for(const [height,radius] of [[-1,.05],[-.7,.85],[0,1],[.7,.85],[1,.05]])verts.push(w*Math.cos(angle)*radius,h*height,d*Math.sin(angle)*radius)
 for(let row=0;row<4;row++){const a=k*5+row,b=(k+1)%12*5+row;ids.push(a,a+1,b,b,a+1,b+1)}
 }
 geo.setAttribute('position',attribSun(verts));geo.setIndex(ids);geo.computeVertexNormals()
 const mesh=new WI(geo,new NQ({color,side:2}));mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh
}
function friend(x,y,z,color){
 const buddy=gs(o.scene);buddy.position.set(x,y+.3,z);buddy.rotation.y=-Math.PI/2
 shape(buddy,color,0,.25,0,.45,.22,.34)
 shape(buddy,color,0,1.12,0,.42,.13,.4)
 Q.add(buddy);return buddy
}
const pip=friend(986,4,21.55,0xffab20),jun=friend(779,3,18,0x188477)
const marker=shape(Q,0xffcd38,0,0,0,.16,.38,.16);marker.material.emissive.set(0xff9700)
const feet=[-.19,.19].map(x=>shape(walker,0x412524,x,.16,0,.16,.16,.26))
const paw=shape(walker,0x492a24,.37,.74,-.22,.16,.17,.26)
const blade=shape(paw,0xd4934a,0,.43,-.25,.075,.68,.08)
const coat=shape(o.scene,0x187477,0,.38,0,.49,.32,.375)
shape(coat,0xffcd51,0,.01,0,.495,.05,.39)
for(const x of [794,788])shape(Q,0x7b4225,x,3.32,18,.4,.39,6)
profile.trail??=0
function wear(){coat.visible=!!profile.jacket;save()}
wear()
function locker(){
 panel('Locker')
 action(sheet,'Original scarf',()=>{profile.jacket=false;wear();sheet.close()})
 if(profile.trail===9)action(sheet,'Ranger jacket',()=>{profile.jacket=true;wear();sheet.close()})
 else sheet.append('Finish the ranger quest to earn the jacket.')
}
action(GI('garage'),'Locker',locker)
function dismount(on){
 moveTime=walker.rotation.x=gaitSpeed=landing=dodge=flinch=0;blade.visible=false;foot=on;walker.visible=on;air=jumpSpeed=0;attack=0
 if(on){
 walker.add(o.scene);o.scene.position.set(0,.29,0)
 walker.position.copy(G.position);walker.position.z+=1.85
 if(!mission){
  // Prefer the door side, then the opposite side and the rear.
  for(const a of [b+Math.PI/2,b-Math.PI/2,b+Math.PI,b]){
   const test=G.position.clone().add(new sC(Math.sin(a)*1.85,0,Math.cos(a)*1.85))
   if(constrain(test,true)||test.distanceTo(G.position)<1.45)continue
   test.y=J(test.x,test.z,G.position.y)
   if(Math.abs(test.y-G.position.y)<.95){walker.position.copy(test);break}
  }
 }
 if(mission){walker.position.z=18;walker.position.x-=1.6}
 safeSpot.copy(walker.position);j=0;boosting=nA=false
 }else{y.add(o.scene);o.scene.position.set(0,.83,.24);o.scene.rotation.z=0}
}
function advance(n,scene=0){
 stepQuest=n;profile.trail=n;save();hits=0;beat=0;sceneTime=0
 moveTime=attack=dodge=flinch=0;walker.rotation.x=0;cut=scene;chirp(470)
}
function beginTrail(){
 moveTime=0;walker.rotation.x=0;mission=true;stepQuest=profile.trail;cut=0;hits=beat=0;sceneTime=0
 t=crossing;e=t.length;finish=e-1;stage=25;origin=region=5
 if(foot)dismount(false)
 fI(stepQuest===2)
 if(stepQuest>=3){$A(finish);if(stepQuest===3)MA=0}
 if(stepQuest!==2&&stepQuest!==3){
 dismount(true);walker.position.x=stepQuest>=5?781:stepQuest===4?797.4:987
 safeSpot.copy(walker.position)
 }
}
function finishBridge(){
 doctorEnd('finish')
 gA=false;f.forEach(car=>car.visible=false);advance(3);$A(finish);MA=0
}
function interact(){
 if(mission&&stepQuest===9){locker();return}
 if(mission&&stepQuest===0&&walker.position.distanceTo(pip.position)<4){advance(1,1);return}
 if(mission&&stepQuest===1&&walker.position.distanceTo(G.position)<4){dismount(false);advance(2);fI(true);return}
 if(mission&&stepQuest===3){dismount(true);advance(4);return}
 if(mission&&stepQuest>=5&&walker.position.distanceTo(jun.position)<3.5){
 if(stepQuest===5)advance(6,2)
 else if(stepQuest===8)advance(9,3)
 return
 }
 if(!mission&&!gA&&Math.abs(j)<2&&(!foot||walker.position.distanceTo(G.position)<4))dismount(!foot)
}
function trailInput(code){
 if(cut){if(code==='Enter'||code==='KeyE')cut=0;return}
 if(dueling()){
  if(!moveTime&&(code===cue()[0]||code==='Space')){moveTime=1;chirp(350)}
  return
 }
 if(code==='KeyE'&&!villageInteract()&&!millInteract())interact()
 if(code==='KeyL'&&!gA)locker()
 if(code==='KeyB'&&foot&&!mission)dismount(true)
 if(code==='KeyH'&&!gA){panel('Quest journal');sheet.append(tasks[profile.trail]);action(sheet,'Close',()=>sheet.close())}
 if(!foot)return
 if(code==='Space'&&air===0){jumpSpeed=7.4;chirp(630)}
 if(code==='KeyQ'&&!dodge)dodge=.45
 if(['KeyJ','KeyK'].includes(code)&&attack<=0){
 attack=.42;blade.visible=code==='KeyK';chirp(225)

 }
}
function walkTick(){
 if(sheet.open)return
 if(cut){sceneTime+=1/60;return}
 if(dueling()){sparTick();return}
 MA+=1/60
 const p=walker.position,old=p.clone(),turn=KI('KeyA','ArrowLeft')-KI('KeyD','ArrowRight')
 b+=turn*.048
 const speed=(KI('KeyW','ArrowUp')-KI('KeyS','ArrowDown'))*(KI('ShiftLeft','ShiftRight')?7:4)
 gaitSpeed=speed;stride+=speed*.056
 p.x+=SE(b)*speed/60;p.z+=zi(b)*speed/60
 jumpSpeed-=19/60;air=Math.max(0,air+jumpSpeed/60)
 if(!air){if(jumpSpeed< -4){landing=.26;chirp(320)};jumpSpeed=0}
 if(mission&&stepQuest===4){
 p.z=qQ.clamp(p.z,14,22)
 if(air<.75&&[794,788].some(x=>Math.abs(p.x-x)<.58))p.copy(old)
 if(p.x<786)advance(5)
 }
 const unsafe=constrain(p,true)
 if(p.distanceTo(G.position)<1.3)p.copy(old)
 const floor=J(p.x,p.z,old.y)
 if(unsafe||floor< -1||floor<old.y-4)p.copy(safeSpot)
 else if(floor>old.y+.85+air)p.copy(old)
 else{p.y=floor;if(!air)safeSpot.copy(p)}
 attack=Math.max(0,attack-1/60);dodge=Math.max(0,dodge-1/60);flinch=Math.max(0,flinch-1/60)
 walker.rotation.y=b+Math.PI
 blade.visible=blade.visible&&attack>0
}
function adventureHUD(){
 const p=activePoint()
 const goal=mission&&foot?(stepQuest===0?pip.position:stepQuest===1?G.position:stepQuest===4?new sC(785,3,18):jun.position):gA?h(_+Math.min(finish,gate+12)):G.position
 marker.visible=v&&mission&&foot&&!cut&&!dueling()
 marker.position.copy(goal);marker.position.y+=2.7+.14*Math.sin(MA*4)
 const degree=(540-b*180/Math.PI)%360
 const labels=['N','NE','E','SE','S','SW','W','NW']
 let strip=''
 for(let i=-2;i<=2;i++){
 const idx=Math.round(degree/45)+i
 strip+='<span style="left:'+(50+(idx*45-degree)*.62)+'%">'+labels[(idx+8)%8]+'</span>'
 }
 const offset=pt=>qQ.clamp(50+Math.atan2(Math.sin(b-Math.atan2(pt.x-p.x,pt.z-p.z)),Math.cos(b-Math.atan2(pt.x-p.x,pt.z-p.z)))*35,4,96)
 compass.innerHTML=strip+'<b>▾</b>'+(foot||gA?'<i style="left:'+offset(goal)+'%">◆</i>':'')+(foot?'<i style="left:'+offset(G.position)+'%;color:cyan">P</i>':'')
 GI('speed').hidden=foot
 heroBar.textContent=cut?dialogue[cut-1]+'   ·   Enter to skip':mission?tasks[stepQuest]+(dueling()?('   '+(hits+1)+'/3   '+(moveTime?cue()[1]:cue()[0].slice(-1)+' · '+cue()[1]+'   /   Space')):stepQuest===2?'   '+Math.ceil(35-Math.max(0,MA))+' s':'')+(dueling()?'':'   ·   H journal'):foot?'WASD move   Shift run   Space jump   B return   E enter':'E exit kart   ·   L locker'
 if(foot)GI("event").textContent=mission&&stepQuest<2?"Bell Key":regionName();if(foot)GI('readout').textContent='On foot'
}
GI('race').onclick=()=>{
 panel('Quick race')
 for(const [name,id,level] of [['Bramble Pass',0,0],['Mountain descent',2,1],['Frostbite Peaks',7,2],['Coconut Coast',4,0],['Mosswood Forest',16,1]]){
 const best=profile.best[id||'pass']
 action(sheet,name+' · '+['Easy','Club','Expert'][level]+(best?' · '+eI(best):''),()=>{sheet.close();raceLevel=level;if(id)selectStage(id);else fI(true)})
 }
}
let raceLevel=null
const islandGrass=new TE(turf,herbs,4600)
let islandCount=0
for(let k=0;k<4600;k++){
 const angle=noiseSun()*Math.PI*2,r=Math.sqrt(noiseSun())*36
 const x=989+r*Math.cos(angle),z=18+r*Math.sin(angle)
 if(Math.abs(z-18)<6.5||Math.abs(x-999)<7&&Math.abs(z-28)<6)continue
 const matrix=new _A().makeRotationY(noiseSun()*6.28)
 matrix.setPosition(x,3.91,z);islandGrass.setMatrixAt(islandCount++,matrix)
}
islandGrass.count=islandCount;Q.add(islandGrass)

let moveTime=0
const moves=[['KeyJ','Jab'],['KeyQ','Backflip'],['KeyJ','Flying punch'],['KeyK','Parry'],['KeyQ','Vault'],['KeyK','Finishing sweep']]
function dueling(){return mission&&foot&&(stepQuest===6||stepQuest===7)}
function cue(){return moves[(stepQuest-6)*3+hits]}
function sparTick(){
 gaitSpeed=0;b=-Math.PI/2;walker.rotation.y=Math.PI/2
 beat+=1/60
 const u=moveTime?1-moveTime:0,arc=Math.sin(Math.PI*u),contact=Math.sin(Math.PI*qQ.clamp((u-.28)/.44,0,1))
 const flip=hits===1
 walker.position.set(781+(flip?.52:-.91)*arc*arc,3,18)
 walker.rotation.x=flip&&!profile.still?(stepQuest===6?-1:1)*Math.PI*2*u*u*(3-2*u):0
 air=hits===2?.48*arc:0
 if(flip){
  const angle=walker.rotation.x
  walker.position.y+=1.42*arc+.76*(1-Math.cos(angle))
  walker.position.x-=.76*Math.sin(angle)
 }
 attack=flip?0:.42*qQ.clamp((.71-u)/.42,0,1)
 blade.visible=stepQuest===7&&!flip
 flinch=flip?0:.38*contact
 if(!moveTime)return
 if(moveTime>.5&&moveTime-1/60<=.5)chirp(flip?680:155)
 moveTime=Math.max(0,moveTime-1/60)
 if(!moveTime){
  walker.rotation.x=air=attack=flinch=0;blade.visible=false
  walker.position.set(781,3,18);safeSpot.copy(walker.position)
  if(++hits===3)advance(stepQuest+1)
 }
}
function directScene(){
 const still=profile.still
 if(cut){
  const actor=cut===1?pip:jun,p=actor.position
  const yaw=actor.rotation.y+(still?.35:.53-.46*Math.min(1,sceneTime/4))
  const radius=still?3:2.7+1.4*Math.exp(-sceneTime)
  A.position.set(p.x-Math.sin(yaw)*radius,p.y+.95,p.z-Math.cos(yaw)*radius)
  A.lookAt(p.x,p.y+.51,p.z)
 }else{
  const arc=still?0:Math.sin(Math.PI*moveTime)
  A.position.set(780.6+arc*.6,4.2+.35*arc,13.6+arc*(hits===1?-1:.95))
  A.lookAt(780,3.84+.55*air+(hits===1?.62*arc:0),18)
 }
}
