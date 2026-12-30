const coatAsset=await B.loadAsync('assets/fuzz.glb')
const coats=[],coatSun={value:new sC()},coatPower={value:1}
const coatMotion=[G,...f].map(car=>({car,last:car.position.clone(),velocity:new sC(),force:new sC()}))
for(const mesh of coatAsset.scene.children){
 const mat=mesh.material
 mat.color.multiplyScalar(1.22);mat.roughness=.97
 mat.customProgramCacheKey=()=>'velvetTransmission'
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{coatSun,coatPower})
  shader.vertexShader='varying float fiberTip;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   fiberTip=uv.x;
  `)
  shader.fragmentShader='varying float fiberTip;uniform vec3 coatSun;uniform float coatPower;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eyeFur=normalize(vViewPosition);
   vec3 litFur=normalize(mat3(viewMatrix)*coatSun);
   float rimFur=1.-abs(dot(normal,eyeFur));
   float transFur=pow(max(0.,dot(-eyeFur,litFur)),3.)*(1.-fiberTip*.25);
   outgoingLight*=.81+.19*fiberTip;
   outgoingLight+=diffuseColor.rgb*vec3(1.,.69,.37)*coatPower*
      (.24*rimFur*rimFur+transFur*(.38+.62*rimFur));
   #include <opaque_fragment>
  `)
 }
 const src=mesh.geometry.attributes.position,uv=mesh.geometry.attributes.uv
 const rest=new Float32Array(src.count*3),ends=[]
 for(let k=0;k<src.count;k++){
  rest.set([src.getX(k),src.getY(k),src.getZ(k)],k*3)
  if(uv.getX(k)>.5)ends.push(k*3)
 }
 const tips=new Uint32Array(ends)
 const stiffness=Float32Array.from(ends,k=>255+175*((Math.imul(k,2654435761)>>>0)/4294967296))
 for(const motion of coatMotion){
  const bone=motion.car.getObjectByName(mesh.name.slice(5))
  if(!bone)continue
  const fiber=mesh.clone(),geo=new Ig()
  geo.attributes={...mesh.geometry.attributes}
  geo.setIndex(mesh.geometry.index)
  geo.setAttribute('position',new Qg(rest.slice(),3).setUsage(35048))
  fiber.geometry=geo
  bone.add(fiber)
  coats.push({fiber,motion,tips,rest,stiffness,vel:new Float32Array(tips.length*3)})
 }
}
let coatLast=0
function updateFuzz(seconds){
 const dt=Math.min(.05,Math.max(0,seconds-coatLast))
 coatLast=seconds
 coatSun.value.copy(K.sunPosition.value)
 coatPower.value=F.intensity*.55
 const gust=Math.sin(seconds*4.2)*.0026+.0018*Math.sin(seconds*8.3)
 const steps=Math.ceil(dt*60),step=dt/(steps||1)
 for(const {car,last,velocity,force} of coatMotion){
  const speed=car.position.clone().sub(last).multiplyScalar(dt>.001?1/dt:0)
  last.copy(car.position)
  if(speed.lengthSq()>1600)speed.set(0,0,0)
  force.copy(velocity).sub(speed).multiplyScalar(.001).clampLength(0,.005)
  force.addScaledVector(speed,-.00029)
  force.x+=gust
  velocity.lerp(speed,.32)
 }
 for(const {fiber,motion,tips,rest,stiffness,vel} of coats){
  const car=motion.car
  fiber.visible=car===G||(car.visible&&car.position.distanceToSquared(G.position)<360)
  if(!fiber.visible)continue
  const attr=fiber.geometry.attributes.position,xyz=attr.array
  if(!seconds){xyz.set(rest);vel.fill(0);attr.needsUpdate=true;continue}
  const local=motion.force.clone().applyQuaternion(fiber.getWorldQuaternion(G.quaternion.clone()).invert())
  for(let k=0;k<tips.length;k++){
   const p=tips[k],spring=stiffness[k],flex=.68+(spring-255)*.0032
   for(let axis=0;axis<3;axis++){
    const idx=p+axis,slot=k*3+axis
    const target=rest[idx]+flex*(axis===0?local.x:axis===1?local.y:local.z)
    let x=xyz[idx],speed=vel[slot]
    for(let sub=0;sub<steps;sub++){
     speed+=((target-x)*spring-speed*24)*step
     x+=speed*step
    }
    xyz[idx]=x;vel[slot]=speed
   }
  }
  attr.needsUpdate=true
 }
}
