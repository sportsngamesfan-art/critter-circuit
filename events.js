const pass=t, island=routes.map(r=>r.points.map(p=>new sC(...p))), lanes=[-2,0,2], pace=[0,0,0]
let profile={version:1,xp:0,best:{},vehicle:0,driver:0,level:1,visited:[0],still:matchMedia('(prefers-reduced-motion: reduce)').matches}
for(const key of ['bramble1','brambleBackup']){
 try{
  const data=JSON.parse(localStorage[key]||'null')
  if(!data||typeof data!=='object'||Array.isArray(data))continue
  for(const [field,max] of Object.entries({driver:7,vehicle:7,level:2,trail:9,chapter:8,sky:4,weather:2,xp:Number.MAX_SAFE_INTEGER})){
   if(!Number.isInteger(data[field])||data[field]<0||data[field]>max)delete data[field]
  }
  if(!Array.isArray(data.visited))delete data.visited
  else data.visited=[...new Set([0,...data.visited.filter(n=>Number.isInteger(n)&&n>=0&&n<8)])]
  if(!data.best||typeof data.best!=='object'||Array.isArray(data.best))delete data.best
  Object.assign(profile,data);break
 }catch{}
}
function save(){
 try{
  const data=JSON.stringify(profile)
  if(localStorage.bramble1===data)return
  localStorage.bramble1=data
  localStorage.brambleBackup=data
 }catch{console.warn('Save unavailable. Progress is held in this tab.')}
}
let stage=0,finish=e,gate=0,fuel=1,boosting=false,region=0,surface='asphalt',origin=0
function restorePass(){
 stage=0;t=pass;e=t.length;finish=e;region=0;origin=0
}
function selectStage(id,racing=true){
 const idx=Math.floor((id-1)/3),variant=(id-1)%3
 stage=id;region=idx;origin=idx
 t=island[idx].slice()
 if(variant===1)t.reverse()
 if(variant===2)t.push(...(idx===7?pass.slice(-25).concat(pass.slice(0,11)):island[idx+1].slice(1)))
 e=t.length;finish=e-1
 fI(racing)
}
function resetRun(racing,start){
 gate=0;fuel=1;boosting=false;pace.fill(0);lanes.splice(0,3,-2.5,2.5,1.6);YA=1
 if(stage)region=origin;lastPose=null
 const spawn=h(start)
 nextStream=-1;streamWorld(spawn.x,spawn.z,performance.now()/1000)
 l.step()
}
function recover(){
 if(doctorRace)doctorRace.recoveries++
 if(gA)$A(_+gate)
 else if(!stage && region===0 && G.position.distanceTo(h(CA))<18)$A(CA)
 else {
 let best=Infinity,near=0
 island[region].forEach((p,k)=>{let d=p.distanceToSquared(G.position);if(d<best){best=d;near=k}})
 t=island[region];stage=region*3+1;origin=region;e=t.length;finish=e-1;$A(near)
 }
}
function award(){
 awardForgeRace()
 if(episode>=0){profile.chapter=Math.min(8,episode+1);GI("result").textContent+=episode===7?" · Herd reunited!":" · Chapter cleared"}
 const id=stage||'pass',prev=profile.best[id]
 profile.xp+=YA===1?120:60;profile.best[id]=Math.min(prev||Infinity,MA)
 GI('result').textContent+=' · '+(prev&&prev<=MA?'Best '+eI(prev):'Personal best')+' · '+profile.xp+' XP'
 save()
}
function regionName(){
 const {x,z}=activePoint()
 if(x>892&&z>25){
  const place=bayPlaces.find(([,cx,cz,width,depth])=>Math.hypot((x-cx)/width,(z-cz)/depth)<1)
  if(place)return place[0]
 }
 return routes[region].name
}
function drawMap(){
 const ctx=aI
 ctx.clearRect(0,0,330,330);ctx.save();ctx.translate(165,165);ctx.rotate(b-Math.PI)
 ctx.scale(2,2);ctx.translate(-activePoint().x,-activePoint().z)
 function plot(path,color){ctx.beginPath();for(const p of path)ctx.lineTo(p.x,p.z);ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke()}
 for(const path of [pass,...island])plot(path,'#829990')
 if(gA)plot(t,'#fff3ce')
 function dot(p,color,size){ctx.beginPath();ctx.arc(p.x,p.z,size,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
 if(gA){for(const car of f)dot(car.position,'#fa6845',4);dot(h(_+Math.min(finish,gate+12)),'#6effd7',5)}
 plot(crossing,"#f5b342");dot(activePoint(),'#ffcc44',6);ctx.restore()
 GI('fuel').style.width=fuel*100+'%'
}
