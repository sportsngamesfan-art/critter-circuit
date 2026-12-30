const chapters=[
 [1,'The missing bell','Find the lost herd at the farmhouses before the evening train leaves.',0],
 [4,'A coastal clue','A shell tied to the bell rope points to the fishing boats. Follow the shore.',0],
 [7,'Fresh tracks','The ferryman saw tiny hoofprints crossing the snow. Climb the pass.',1],
 [11,'Red dust','Catch the caravan on its way back through the desert.',1],
 [15,'Last light','The caravan carries a torn ribbon. Trace it from the bay to the rainforest.',1],
 [16,'Behind the falls','Listen for the bell through the spray and cross the jungle.',2],
 [19,'Lantern village','Bring the lost herd to the village gates before the lanterns go out.',2],
 [24,'Homeward','Lead the herd over Ember Ridge and bring the bell back to Bramble.',2]]
let episode=-1
const story=action(GI('menu'),'Story mode',()=>{
 panel('Story mode')
 action(sheet,['The smithy · Find Reva','The smithy · Steel run','The smithy · Forge your armor','The smithy · Visit Reva'][forgeSave.stage],goToForge).className='primary'
 action(sheet,profile.trail===9?'Visit Ranger Jun':profile.trail?'Resume · The bridge bell':'Start · The bridge bell',()=>{sheet.close();beginTrail()}).className='primary'
 const n=Math.min(profile.chapter||0,7),[id,title,line,level]=chapters[n]
 const note=document.createElement('p')
 note.textContent=(profile.chapter===8?'Herd reunited! Replay the finale. ':('Chapter '+(n+1)+' / 8 · '))+title+' — '+line
 sheet.append(note)
 action(sheet,['Easy','Club','Expert'][level]+' · '+routes[Math.floor((id-1)/3)].name+' →',()=>{episode=n;sheet.close();selectStage(id)}).className='primary'
})
GI('menu').insertBefore(story,GI('race'))
const compass=document.createElement('div');compass.id='compass';GI('hud').append(compass)
function bearing(){
 const deg=(180-b*180/Math.PI+360)%360
 compass.textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(deg/45)%8]+'   '+String(Math.round(deg)%360).padStart(3,'0')+'°'
}
// Soft tyre contact under the chassis, aligned with the body on banked roads.
const footprint=new Ig()
footprint.setAttribute('position',attribSun([-1,0,-1,-1,0,1,1,0,1,-1,0,-1,1,0,1,1,0,-1]))
const shadeKart=new ug({transparent:true,depthWrite:false,side:2,vertexShader:`varying vec2 spot;void main(){spot=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 spot;void main(){gl_FragColor=vec4(.09,.055,.03,.59*(1.-smoothstep(.23,1.,length(spot))));}`})
for(const kart of [G,...f]){const disc=new WI(footprint,shadeKart);disc.position.y=.074;disc.scale.set(1.25,1,1.63);kart.add(disc)}
