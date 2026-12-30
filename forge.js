const smithy=bayBuildings.find(building=>building.kind==='forge')
const forgeSave=profile.forge&&typeof profile.forge==='object'?profile.forge:{}
profile.forge=forgeSave
if(![0,1,2,3].includes(forgeSave.stage))forgeSave.stage=0
if(!['Copper','Steel'].includes(forgeSave.armor))forgeSave.armor=''
let forgeRace=false,forgeWork=0
const reva=friend(smithy.x-.87,4.1,smithy.z+.94,0xa95532)
const fenn=friend(smithy.x+1.02,4.1,smithy.z+.94,0x648ebb)
bayGroup.attach(reva);bayGroup.attach(fenn)
const apron=shape(reva,0x53312b,0,.57,-.3,.27,.38,.09)
shape(apron,0xa47145,0,.04,-.035,.22,.19,.04)
shape(fenn,0xe0bb51,0,.83,-.26,.26,.075,.11)
const breastplate=shape(o.scene,0xb56739,0,.48,-.19,.39,.29,.26)
for(const side of [-1,1])shape(breastplate,0xb97342,side*.34,.17,.05,.15,.12,.16)
function applyArmor(){
 breastplate.visible=Boolean(forgeSave.armor)
 breastplate.traverse(part=>part.material?.color.setHex(forgeSave.armor==='Steel'?0x9eb8c9:0xb67346))
}
applyArmor()
function goToForge(){
 visitVillage()
 walker.position.set(smithy.x,J(smithy.x,smithy.front-1.6,4),smithy.front-1.6)
 safeSpot.copy(walker.position)
}
function startForgeRace(){
 sheet.close()
 mission=false;episode=-1;raceLevel=0
 if(foot)dismount(false)
 selectStage(16)
 forgeRace=true
 viewMode=1
 eyeMix=1
}
function awardForgeRace(){
 if(!forgeRace)return
 if(forgeSave.stage===1)forgeSave.stage=2
 GI('result').textContent+=' · Steel delivered. Return to Reva.'
 actionResultForge.hidden=false
}
const actionResultForge=action(GI('again').parentElement,'Return to the smithy',goToForge)
actionResultForge.hidden=true
function forgePanel(){
 panel('Bramble Smithy')
 const note=document.createElement('p')
 sheet.append(note)
 if(forgeSave.stage===0){
  note.textContent='Reva, blacksmith: The flood took our bridge crew’s protective gear. Fenn traced a shipment of steel to Mosswood. Apprentice here, run the route, and I’ll show you how to turn the steel into armor.'
  action(sheet,'Take the apprenticeship',()=>{forgeSave.stage=1;save();forgePanel()}).className='primary'
 }else if(forgeSave.stage===1){
  note.textContent='Fenn, courier: Fog sits low over Mosswood. Keep your eyes on the trail. Finish the sprint from the driver’s seat to bring back the steel.'
  action(sheet,'Race Mosswood · First person',startForgeRace).className='primary'
 }else{
  note.textContent=forgeSave.stage===2?'Reva: You brought back the steel. Use the hearth, anvil, and quench barrel to finish your first plate.':'Reva: The forge is yours. Go ahead and make another finish for your armor.'
  for(const metal of ['Copper','Steel']){
   action(sheet,forgeSave.armor===metal?metal+' armor · Equipped':'Forge '+metal.toLowerCase()+' armor',()=>{forgeWork=0;workMetal(metal)})
  }
 }
}
function workMetal(metal){
 panel(metal+' armor')
 const instructions=['Bring the plate up to temperature in the hearth.','Hammer the hot plate to shape it.','Quench the shaped plate in the barrel.']
 const note=document.createElement('p')
 note.textContent=instructions[forgeWork]
 sheet.append(note)
 action(sheet,['Heat plate','Shape on anvil','Quench and equip'][forgeWork],()=>{
  if(++forgeWork<3){workMetal(metal);return}
  forgeSave.armor=metal;forgeSave.stage=3
  applyArmor();save();forgePanel()
 }).className='primary'
}
