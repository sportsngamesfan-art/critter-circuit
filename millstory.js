// One saved stage controls the route markers and the one-time reward.
const millStations=[
 {x:762,name:'Intake gate',action:'Clear the intake',task:'Leaves are blocking the intake. Clear them so the mill has water.',result:'Water is reaching the old flume again.'},
 {x:752,name:'Bamboo flume',action:'Set the flume',task:'The loose channel points at the path. Set it back on its stone supports.',result:'The current is flowing toward the wheel.'},
 {x:742,name:'Wheel brake',action:'Release the brake',task:'The brake kept the wheel from turning while the flume was dry.',result:'The mill is ready. Find Tansy by the workshop.'},
 {x:738,name:'Tansy',action:'Talk to Tansy',task:'Tell Tansy that the water is reaching the wheel again.',result:'We used to grind bamboo seed here for the whole island. Take some Moon shoots for your kitchen. You kept the mill open.'}
]
const millLast=millStations.length-1
if(!Number.isInteger(profile.millStage)||profile.millStage< -1||profile.millStage>millStations.length)profile.millStage=-1
const millAvailable=()=>profile.trail>=5
const millResident=friend(738,2.7,19.65,0xcc734e)
const millLantern=shape(Q,0x65f9e2,0,0,0,.12,.26,.12)
millLantern.material.emissive.set(0x35c5ae)
millLantern.material.emissiveIntensity=1.25
millLantern.castShadow=false
millResident.visible=millLantern.visible=false
let millGesture=0
function millJournal(row){
 row('h3','Rainbell Mill')
 if(profile.millStage===millStations.length){
  row('p','Rainbell Mill is open again. Tansy gave you 120 XP and three Moon shoots.')
  return
 }
 if(!millAvailable()){
  row('p','Cross the causeway from Bell Key and reach Ranger Jun to discover Rainbell Mill.')
  return
 }
 if(profile.millStage<0){
  row('p','Jun’s neighbor needs a hand reopening the mill. Follow the path past the ranger clearing.')
  row('button','Start Rainbell Mill',()=>{profile.millStage=0})
  return
 }
 const station=millStations[profile.millStage]
 row('p',station.name+' · '+station.task)
}
function millStoryFrame(dt){
 const station=millStations[profile.millStage]
 const nearby=millAvailable()&&activePoint().distanceToSquared(millResident.position)<100**2
 millResident.visible=nearby
 millLantern.visible=Boolean(nearby&&station&&foot&&!cut&&!dueling())
 if(!millLantern.visible)return
 if(v&&!sheet.open)millGesture+=dt
 millLantern.position.set(station.x,4.6+.11*Math.sin(millGesture*4),18)
 millLantern.rotation.y=millGesture
 if(sheet.open)return
 const distance=walker.position.distanceTo(millLantern.position)
 heroBar.textContent=distance<2.9?station.action+' · E':station.name+' · '+Math.round(distance)+' m'
}
function millInteract(){
 const stage=profile.millStage,station=millStations[stage]
 if(!foot||!millAvailable()||!station||sheet.open||cut||dueling())return false
 const target=stage===millLast?millResident.position:millLantern.position
 if(walker.position.distanceToSquared(target)>3.15**2)return false
 ++profile.millStage
 if(stage===millLast){
  profile.xp+=120
  circleData.bag[2]=Math.min(9999,circleData.bag[2]+3)
 }
 save()
 chirp(480+stage*88)
 panel(stage===millLast?'Tansy · Mill keeper':station.name)
 const detail=document.createElement('p')
 detail.textContent=station.result
 sheet.append(detail)
 action(sheet,'Continue',()=>sheet.close()).className='primary'
 return true
}
