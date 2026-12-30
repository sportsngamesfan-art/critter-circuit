const millScene=(await B.loadAsync('assets/mill.glb')).scene
const millWheel=millScene.getObjectByName('Wheel')
const millTerrain=millScene.getObjectByName('Terrain')
const millWater=millScene.getObjectByName('Water')
millWheel.position.set(732,6.55,28.15)
millWheel.material.side=2
millScene.visible=false
Q.add(millScene)
l.createCollider(iQ.ColliderDesc.trimesh(
 millTerrain.geometry.attributes.position.array,
 new Uint32Array(millTerrain.geometry.index.array)
))
l.step()
for(const [x,z,x2,z2,low,high] of [
 [722,10,722,34,2,18],[724,35,758,35,2,18],[723,8,773,8,2,18],
 [735.5,23.5,741.6,23.5,3,9],[735.5,23.5,735.5,29.9,3,9],
 [741.6,23.5,741.6,29.9,3,9],[735.5,29.9,741.6,29.9,3,9],
])indexBarrier(x,z,x2,z2,low,high,.21)

const millSurfaces={Terrain:'moss',Wood:'wood',Roof:'wood',Stone:'stone',Bamboo:'bamboo',Copper:'metal',Wheel:'wood'}
for(const obj of millScene.children){
 if(!obj.isMesh)continue
 obj.receiveShadow=true
 obj.castShadow=!g&&obj!==millTerrain&&obj!==millWater
 if(millSurfaces[obj.name]&&typeof applySurfacePBR==='function')applySurfacePBR(obj,millSurfaces[obj.name])
 if(obj.name==='Lanterns'){
  obj.material.emissive.setHex(0xe36b24)
  obj.material.emissiveIntensity=.95
 }
}
applyLandscapeDetail(millTerrain,'meadow')
const millFlow={value:0}
millWater.material.side=2
millWater.material.roughness=.29
millWater.material.customProgramCacheKey=()=> 'rainbell-cascade'
millWater.material.onBeforeCompile=shader=>{
 shader.uniforms.millFlow=millFlow
 shader.vertexShader='varying vec3 cascadeP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cascadeP=position;')
 shader.fragmentShader='varying vec3 cascadeP;uniform float millFlow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float ripple=sin(cascadeP.y*19.+cascadeP.z*12.+millFlow*19.+sin(cascadeP.z*11.));
 float cascadeFoam=smoothstep(.29,.96,ripple*.64+.34*sin(cascadeP.z*30.+cascadeP.y*3.));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.84,.89),cascadeFoam*.82);
 `)
}
function millEnvFrame(dt){
 const point=activePoint()
 const far=(point.x-750)**2+(point.z-18)**2
 millScene.visible=(m==='hud'||m==='pause')&&far<150**2
 if(!millScene.visible)return
 if(v&&!profile.still){
  millFlow.value=(millFlow.value+Math.min(dt||0,.1))%500
  if(profile.millStage>=3)millWheel.rotation.z-=dt*.93
 }
 const near=far<62**2
 for(const obj of millScene.children)if(obj.isMesh){
  obj.castShadow=near&&!g&&obj!==millTerrain&&obj!==millWater
 }
}
