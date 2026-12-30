// The first three lamps stay lit in the village after the walk.
// Progress -1 means undiscovered. Only the last transition pays out.
const lampTrail=[
 ['Violet caps',980,23,'Look beside the purple mushrooms near Pip.'],
 ['Crystal bank',984,11,'Cross the path to the blue crystals.'],
 ['Bell shrine',998,10,'Follow the bamboo to the shrine.']
].map(([name,x,z,hint])=>{
 const base=new sC(x,J(x,z,4),z)
 const lamp=new lg()
 lamp.position.copy(base);lamp.visible=false;Q.add(lamp)
 const paper=shape(lamp,0xffe6a2,0,0,0,.27,.35,.27)
 paper.material.emissive.set(0xff7434)
 for(const sign of [-1,1])shape(lamp,0x5a3031,0,sign*.294,0,.208,.062,.208)
 shape(lamp,0xd33726,0,-.46,0,.055,.15,.055)
 shape(lamp,0xe1a43a,0,-.38,0,.075,.064,.075)
 lamp.children.forEach(node=>node.castShadow=false)
 return {name,base,hint,lamp,paper}
})
if(!Number.isInteger(profile.lamps)||profile.lamps<0||profile.lamps>lampTrail.length)profile.lamps=-1
let lampFeedback=0
function lampJournal(row){
 const count=profile.lamps
 row('h3','The lantern walk · '+Math.max(0,count)+' / '+lampTrail.length)
 if(count===lampTrail.length){
  row('p','Bell Key glows again. You earned 90 XP and two Moon shoots for your kitchen.')
  return
 }
 row('p','Pip lost three lanterns in the wind. Walk up to each blue light on Bell Key to rekindle it. Earn 90 XP and two Moon shoots.')
 if(count<0)row('button','Start the lantern walk',()=>{profile.lamps=0})
 else{
  const next=lampTrail[count]
  row('p',next.hint+' '+Math.round(activePoint().distanceTo(next.base))+' m away.')
 }
}
function trailFrame(dt){
 if(profile.lamps<0)return
 const exploring=v&&foot&&!gA&&!cut&&!dueling()&&!sheet.open
 const point=activePoint()
 const next=lampTrail[profile.lamps]
 if(exploring){
  lampFeedback=Math.max(0,lampFeedback-dt)
  if(next&&point.distanceToSquared(next.base)<3.61){
   profile.lamps++
   if(profile.lamps===lampTrail.length){
    profile.xp+=90
    circleData.bag[2]+=2
   }
   save();chirp(480+profile.lamps*145);lampFeedback=2.5
  }
  if(lampFeedback)GI('event').textContent=profile.lamps===lampTrail.length?'Lamps lit · +90 XP':'Lit · '+profile.lamps+'/'+lampTrail.length
  else if(next&&point.distanceToSquared(next.base)<60*60)GI('event').textContent=next.name+' · '+Math.round(point.distanceTo(next.base))+' m'
 }
 for(let i=0;i<lampTrail.length;i++){
  const {lamp,base,paper}=lampTrail[i]
  const lit=i<profile.lamps
  lamp.visible=(lit||exploring&&i===profile.lamps)&&point.distanceToSquared(base)<70*70
  if(!lamp.visible)continue
  const wave=profile.still?0:Math.sin(circleTime*2+i)
  lamp.position.y=base.y+(lit?2.7:1.46)+wave*.12
  lamp.rotation.z=wave*.084
  paper.material.emissive.set(lit?0xff7622:0x12dfff)
  paper.material.emissiveIntensity=lit?1.7:2.1+wave*.6
 }
}
