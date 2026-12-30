// Geometry ray tests against a local BVH. Standard shadow maps still cover animated and distant casters.
profile.sunShadow??=1
const traceWidth=1024
const traceTiers={standard:{range:104,radius:63,triangles:56000,samples:5},ultra:{range:175,radius:108,triangles:145000,samples:9}}
const sunTraceUniforms={
 traceOn:{value:0},traceNodes:{value:null},traceFaces:{value:null},
 traceSun:{value:new sC()},traceCenter:{value:new sC(Infinity,0,Infinity)},
 traceReach:{value:new sC()}
}
const sunTraceGeometry={triangles:0,nodes:0}
const traceMaterials=new WeakSet()
const traceReceiver=new sC()
const traceScratch=new sC()
let traceSceneKey='',traceSceneMode=''
function traceTexture(values){
 const height=Math.max(1,Math.ceil(values.length/(4*traceWidth)))
 const data=new Float32Array(4*traceWidth*height)
 data.set(values)
 const texture=new zC(data,traceWidth,height,1023,1015)
 texture.needsUpdate=true
 return texture
}
function collectTraceFaces(roots,center,tier){
 const faces=[], matrices=[]
 const visit=(node,visible)=>{
  if(!visible||!node.visible)return
  if(node.isMesh&&!node.isSkinnedMesh&&!node.isInstancedMesh&&node.geometry.attributes.position&&
     !node.material.transparent&&!/water|sea|sky|cascade|foliage/i.test(node.name)){
   const geo=node.geometry
   if(!geo.boundingSphere)geo.computeBoundingSphere()
   const transform=node.matrixWorld
   const sphere=geo.boundingSphere
   traceScratch.copy(sphere.center).applyMatrix4(transform)
   const radius=sphere.radius*transform.getMaxScaleOnAxis()+tier.range
   if((traceScratch.x-center.x)**2+(traceScratch.z-center.z)**2<radius**2)matrices.push({geo,transform})
  }
  for(const child of node.children)visit(child,true)
 }
 for(const root of roots)if(root){root.updateMatrixWorld(true);visit(root,true)}
 const corners=[new sC(),new sC(),new sC()]
 const padding=tier.range+12
 for(const {geo,transform} of matrices){
  const p=geo.attributes.position,index=geo.index
  const count=index?.count??p.count
  for(let offset=0;offset+2<count&&faces.length<tier.triangles;offset+=3){
   for(let i=0;i<3;i++)corners[i].fromBufferAttribute(p,index?index.getX(offset+i):offset+i).applyMatrix4(transform)
   const [a,b,c]=corners
   const lo=[Math.min(a.x,b.x,c.x),Math.min(a.y,b.y,c.y),Math.min(a.z,b.z,c.z)]
   const hi=[Math.max(a.x,b.x,c.x),Math.max(a.y,b.y,c.y),Math.max(a.z,b.z,c.z)]
   if(lo[0]>center.x+padding||hi[0]<center.x-padding||lo[2]>center.z+padding||hi[2]<center.z-padding)continue
   faces.push({lo,hi,mid:lo.map((x,i)=>(x+hi[i])*.5),values:[a.x,a.y,a.z,0,b.x,b.y,b.z,0,c.x,c.y,c.z,0]})
  }
  if(faces.length===tier.triangles)break
 }
 return faces
}
function buildSunTrace(roots,center,tier){
 const faces=collectTraceFaces(roots,center,tier),nodes=[],triangles=[]
 function split(group){
  const slot=nodes.length
  nodes.push(0,0,0,0,0,0,0,0)
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  for(const face of group)for(let i=0;i<3;i++){
   lo[i]=Math.min(lo[i],face.lo[i]);hi[i]=Math.max(hi[i],face.hi[i])
  }
  let left,right
  if(group.length<=6){
   left=-(triangles.length/12)-1
   right=group.length
   for(const face of group)triangles.push(...face.values)
  }else{
   const span=hi.map((v,i)=>v-lo[i])
   const axis=span.indexOf(Math.max(...span))
   group.sort((a,b)=>a.mid[axis]-b.mid[axis])
   const mid=group.length>>1
   left=split(group.slice(0,mid));right=split(group.slice(mid))
  }
  for(let i=0;i<3;i++){nodes[slot+i]=lo[i];nodes[slot+4+i]=hi[i]}
  nodes[slot+3]=left;nodes[slot+7]=right
  return slot/8
 }
 if(faces.length)split(faces)
 for(const [name,data] of [['traceNodes',nodes],['traceFaces',triangles]]){
  sunTraceUniforms[name].value?.dispose()
  sunTraceUniforms[name].value=traceTexture(data)
 }
 sunTraceGeometry.triangles=faces.length
 sunTraceGeometry.nodes=nodes.length/8
}
const sunTraceShader=`
varying vec3 tracePoint;
uniform float traceOn;
uniform vec3 traceCenter, traceSun, traceReach;
uniform highp sampler2D traceNodes, traceFaces;
vec4 traceFetch(highp sampler2D packedTexture,int offset){
 return texelFetch(packedTexture,ivec2(offset%1024,offset/1024),0);
}
bool traceTriangle(vec3 origin,vec3 ray,int face){
 vec3 a=traceFetch(traceFaces,face*3).xyz;
 vec3 u=traceFetch(traceFaces,face*3+1).xyz-a;
 vec3 v=traceFetch(traceFaces,face*3+2).xyz-a;
 vec3 p=cross(ray,v);
 float det=dot(u,p);
 if(abs(det)<.000001)return false;
 vec3 t=origin-a;
 float alpha=dot(t,p)/det;
 if(alpha<0.||alpha>1.)return false;
 vec3 q=cross(t,u);
 float beta=dot(ray,q)/det;
 if(beta<0.||alpha+beta>1.)return false;
 float distance=dot(v,q)/det;
 return distance>.035&&distance<traceReach.x;
}
float traceRay(vec3 origin,vec3 ray){
 vec3 inv=1./mix(ray,vec3(.000001),lessThan(abs(ray),vec3(.000001)));
 int stack[28];
 int top=1;
 stack[0]=0;
 for(int iteration=0;iteration<384;iteration++){
  if(top==0)break;
  int node=stack[--top];
  vec4 low=traceFetch(traceNodes,node*2), high=traceFetch(traceNodes,node*2+1);
  vec3 a=(low.xyz-origin)*inv,b=(high.xyz-origin)*inv;
  vec3 first=min(a,b),last=max(a,b);
  if(max(max(max(first.x,first.y),first.z),.01)>min(min(min(last.x,last.y),last.z),traceReach.x))continue;
  int left=int(low.w),right=int(high.w);
  if(left<0){
   for(int i=0;i<6;i++){
    if(i>=right)break;
    if(traceTriangle(origin,ray,-left-1+i))return 0.;
   }
  } else if(top<26){
   stack[top++]=right;
   stack[top++]=left;
  }
 }
 return 1.;
}
float traceSunLight(){
 float radius=distance(tracePoint.xz,traceCenter.xz);
 if(traceOn<.5||radius>traceReach.y)return 1.;
 vec3 ray=normalize(traceSun);
 vec3 across=normalize(cross(ray,abs(ray.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.)));
 vec3 along=cross(ray,across);
 vec3 origin=tracePoint+ray*.042;
 float light=0.;
 for(int k=0;k<9;k++){
  if(float(k)>=traceReach.z)break;
  float theta=float(k)*2.399963;
  float spread=k==0?0.:.011;
  light+=traceRay(origin,normalize(ray+spread*(cos(theta)*across+sin(theta)*along)));
 }
 return mix(light/traceReach.z,1.,smoothstep(traceReach.y-12.,traceReach.y,radius));
}
`
const traceLighting=SU.replace('getDirectionalLightInfo( directionalLight, directLight );',
 'getDirectionalLightInfo( directionalLight, directLight );\n if ( UNROLLED_LOOP_INDEX == 0 && directLight.visible && receiveShadow ) directLight.color *= traceSunLight();')
function installSunTrace(material){
 if(!material?.isMeshStandardMaterial||traceMaterials.has(material))return
 traceMaterials.add(material)
 const compile=material.onBeforeCompile, cacheKey=material.customProgramCacheKey
 // The default cache key reads this.onBeforeCompile, so retain its original shader signature.
 const originalSource=compile.toString()
 material.customProgramCacheKey=function(){
  return 'suntrace-v1:'+ (cacheKey===Object.getPrototypeOf(material).customProgramCacheKey?originalSource:cacheKey.call(this))
 }
 material.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer)
  Object.assign(shader.uniforms,sunTraceUniforms)
  shader.vertexShader='varying vec3 tracePoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 tracePosition=vec4(transformed,1.);
   #ifdef USE_BATCHING
    tracePosition=batchingMatrix*tracePosition;
   #endif
   #ifdef USE_INSTANCING
    tracePosition=instanceMatrix*tracePosition;
   #endif
   tracePoint=(modelMatrix*tracePosition).xyz;`)
  shader.fragmentShader=sunTraceShader+shader.fragmentShader.replace('#include <lights_fragment_begin>',traceLighting)
 }
 material.needsUpdate=true
}
function updateSunTrace(quality){
 const enabled=!compatibility&&quality>0&&profile.sunShadow!==1
 sunTraceUniforms.traceOn.value=0
 if(!enabled)return
 const center=activePoint(),tier=quality===3?traceTiers.ultra:traceTiers.standard
 const key=quality+':'+chunks.map(chunk=>chunk.model?.visible?1:0).join('')+':'+Number(millScene.visible)+':'+Number(bayGroup.visible)+':'+(insideBuilding?.x??0)+':'+(insideBuilding?.z??0)+':'+viewMode
 if(traceSceneKey!==key||traceSceneMode!==m||traceReceiver.distanceToSquared(center)>144){
  traceSceneKey=key;traceSceneMode=m;traceReceiver.copy(center)
  sunTraceUniforms.traceCenter.value.copy(center)
  const roots=[bayGroup,millScene,landmarks,...chunks.filter(chunk=>chunk.model?.visible).map(chunk=>chunk.model),E.scene]
  buildSunTrace(roots,center,tier)
 }
 if(!sunTraceGeometry.triangles)return
 Q.traverseVisible(node=>{
  if(!node.isMesh||!node.receiveShadow)return
  if(Array.isArray(node.material))node.material.forEach(installSunTrace)
  else installSunTrace(node.material)
 })
 sunTraceUniforms.traceReach.value.set(tier.range,tier.radius,tier.samples)
 sunTraceUniforms.traceSun.value.copy(weatherSun)
 sunTraceUniforms.traceOn.value=1
}
