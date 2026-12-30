// Persistent pool. First 320 slots are wind-driven seeds; the rest are ballistic droplets.
const sprayGeo=new Ig(), sprayPos=attribSun(Array.from({length:1080*3},noiseSun)), sprayVel=new Float32Array(1080*3), sprayLife=new Qg(new Float32Array(1080),1)
sprayGeo.setAttribute('position',sprayPos)
sprayGeo.setAttribute('life',sprayLife)
const sprayMaterialType=new Qg(new Float32Array(1080),1)
sprayGeo.setAttribute('materialType',sprayMaterialType)
const sprayTime={value:0}
const sprayCloud=new bE(sprayGeo,new ug({transparent:true,depthWrite:false,uniforms:{sprayTime,darkness,rainfall},vertexShader:`
attribute float life,materialType;uniform float sprayTime,darkness,rainfall;varying float kind,phase,weight;
void main(){
 float t=sprayTime;
 vec3 p=position;
 kind=2.+materialType*2.;phase=float(gl_VertexID)*1.71+t*2.3;weight=life;
 if(gl_VertexID<320){
  kind=gl_VertexID<52?1.:0.;
  if(gl_VertexID<24)kind=3.;
  vec3 span=vec3(32.,14.,32.);
  vec3 gust=vec3(t*1.1+sin(phase*.37),.42*cos(phase*.63)-t*(.08+.72*kind),.7*sin(phase*.51)+.52*t);
  if(kind>2.5)gust=vec3(sin(phase*.6)*1.8+t*.4,.63*sin(phase*1.2),cos(phase*.47)*1.4);
  p=cameraPosition+mod(position*span+gust-cameraPosition,span)-span*.5;
  weight=(kind>2.5?1.-rainfall:.82)*(1.-smoothstep(4.,7.,abs(p.y-cameraPosition.y)));
 }
 vec4 eye=viewMatrix*vec4(p,1.);
 float d=-eye.z;
 weight*=smoothstep(.85,2.,d)*(1.-smoothstep(10.,kind<2.?16.:55.,d));
 gl_Position=projectionMatrix*eye;
 gl_PointSize=clamp((kind>3.5?(kind>5.?70.:51.):kind>2.5?112.:kind<.5?14.:kind<1.5?83.:39.)/max(d,1.),1.6,22.);
}`,fragmentShader:`
varying float kind,phase,weight;uniform float darkness;
void main(){
 vec2 p=gl_PointCoord-.5;
 float alpha=1.-smoothstep(.09,.49,length(p));
 vec3 col=mix(vec3(1.,.78,.37),vec3(1.,1.,.31),darkness);
 if(kind>3.5){
  col=kind>5.?vec3(.79,.91,1.):vec3(.31,.145,.067);
  alpha=pow(alpha,kind>5.?1.2:.62);
 }else if(kind>2.5){
  float flap=.17+.8*abs(sin(phase*4.));
  vec2 q=vec2(abs(p.x)/flap,p.y+.08*cos(phase));
  float wings=min(length((q-vec2(.24,-.14))*vec2(1.1,.91)),length((q-vec2(.16,.14))*vec2(1.45,1.25)));
  alpha=mix(1.-smoothstep(.18,.22,wings),1.-smoothstep(.01,.49,length(p)),darkness);
  col=mix(mix(vec3(.06,1.,.92),vec3(.02,.11,.23),smoothstep(.13,.18,wings)),vec3(2.,3.,.21)*(1.+sin(phase)*.55),darkness);
 }
 else if(kind>1.5)col=vec3(.71,.91,1.)*(1.-darkness*.65);
 else if(kind>.5){
  vec2 q=mat2(cos(phase),sin(phase),-sin(phase),cos(phase))*p;
  float w=(.06+.16*abs(sin(phase*.64)))*(1.-4.*q.x*q.x);
  alpha=1.-smoothstep(w-.025,w+.025,abs(q.y));
  col=mix(vec3(.76,.28,.03),vec3(.48,.64,.1),.5+.5*sin(phase*.3))*(1.-darkness*.8);
 }
 gl_FragColor=vec4(col,weight*alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}))
sprayCloud.frustumCulled=false;Q.add(sprayCloud)
let sprayCursor=320,wheelBudget=0,surfBudget=0
const splatCount=48,splatTtl=new Float32Array(splatCount)
const splatPositions=new Float32Array(splatCount*3)
const splatFloor=new Float32Array(1080)
const splatGeometry=new Ig()
const splatRing=[0,0,0],splatTriangles=[]
for(let i=0;i<12;i++){
 const angle=i*Math.PI/6,r=.64+.27*Math.sin(i*2.47)**2
 splatRing.push(Math.cos(angle)*r,0,Math.sin(angle)*r)
 splatTriangles.push(0,(i+1)%12+1,i+1)
}
splatGeometry.setAttribute('position',attribSun(splatRing))
splatGeometry.setIndex(splatTriangles)
splatGeometry.computeVertexNormals()
const groundSplats=new TE(splatGeometry,new NQ({color:0xffffff,roughness:.96,polygonOffset:true,polygonOffsetFactor:-2}),splatCount)
const splatTransform=new _A(),splatScale=new sC(),splatTint=new uA()
let splatCursor=0
groundSplats.count=0;groundSplats.frustumCulled=false;Q.add(groundSplats)
function markSplash(x,y,z,type){
 const k=splatCursor
 splatPositions.set([x,y+.018,z],k*3)
 splatTtl[k]=1.45
 groundSplats.setColorAt(k,splatTint.setHex(type===1?0x62412d:0xe0f1fa))
 groundSplats.instanceColor.needsUpdate=true
 splatCursor=(k+1)%splatCount
 groundSplats.count=Math.min(splatCount,groundSplats.count+1)
}
function droplet(x,y,z,vx,vy,vz,type=0){
 sprayPos.setXYZ(sprayCursor,x,y,z)
 const index=sprayCursor*3
 sprayVel[index]=vx
 sprayVel[index+1]=vy
 sprayVel[index+2]=vz
 sprayMaterialType.array[sprayCursor]=type
 if(type)splatFloor[sprayCursor]=y-.16
 sprayLife.array[sprayCursor++]=1
 if(sprayCursor===1080)sprayCursor=320
}
function sprayFrame(dt){
 if(m==='pause'||profile.still)return
 sprayTime.value+=dt
 const p=G.position,coastal=region===1||region===4
 let edge=false
 if(coastal){
 const path=island[region]
 surfBudget+=dt*280
 for(;surfBudget>=1;surfBudget--){
 const k=1+Math.floor(noiseSun()*(path.length-2)),o=path[k],dir=path[k+1].clone().sub(path[k-1]).normalize()
 const x=o.x-dir.z*18.55,z=o.z+dir.x*18.55
 if(Math.hypot(x-p.x,z-p.z)<50)droplet(x,o.y-.39,z,dir.z*2,2+noiseSun()*4,-dir.x*2)
 }
 edge=path.some((o,k)=>{const d=path[k+1]||o;return o.distanceToSquared(p)<361&&((p.z-o.z)*(d.x-o.x)-(p.x-o.x)*(d.z-o.z))>13*Math.hypot(d.x-o.x,d.z-o.z)})
 }
 const dx=Math.sin(b),dz=Math.cos(b)
 const snow=surface==='snow'||Math.hypot(p.x-995,p.z-177)<18||Math.hypot(p.x-1035,p.z-181)<17
 const mud=surface==='mud'||(surface==='grass'||surface==='gravel')&&wetness.value>.2
 const type=snow?2:mud?1:0
 const grounded=stroke.some(depth=>depth>-.18)
 const rate=edge?25:snow?12:mud?10:wetness.value*10
 if(v&&!foot&&grounded&&Math.abs(j)>2)wheelBudget+=dt*Math.min(145,Math.abs(j)*rate)
 const wheelGround=wheelBudget>=1&&type?J(p.x-.68*dx,p.z-.68*dz,p.y):p.y+.10
 for(;wheelBudget>=1;wheelBudget--){
  const side=noiseSun()<.5?-1:1
  const contact=side>0?2:3
  if(stroke[contact]<=-.18)continue
  const back=Math.sign(j),speed=Math.abs(j),scatter=noiseSun()
  droplet(p.x-.68*dx+.58*side*dz,wheelGround+.16,p.z-.68*dz-.58*side*dx,
   side*dz*(1+scatter*2)-dx*speed*.24*back,1.1+scatter*(snow?2.6:3.5),
   -side*dx*(1+scatter*2)-dz*speed*.24*back,type)
 }
 for(let k=320;k<1080;k++)if(sprayLife.array[k]>0){
  sprayLife.array[k]=Math.max(0,sprayLife.array[k]-dt*1.65)
  const index=k*3
  sprayVel[index+1]-=dt*17
  for(let n=index;n<index+3;n++)sprayPos.array[n]+=sprayVel[n]*dt
  const type=sprayMaterialType.array[k]
  if(type&&sprayVel[index+1]<0&&sprayPos.array[index+1]<splatFloor[k]){
   if(k%6===0){
    const x=sprayPos.array[index],z=sprayPos.array[index+2],floor=J(x,z,splatFloor[k])
    if(Math.abs(floor-splatFloor[k])<1.25)markSplash(x,floor,z,type)
   }
   sprayLife.array[k]=0
  }
 }
 for(let k=0;k<groundSplats.count;k++){
  splatTtl[k]=Math.max(0,splatTtl[k]-dt)
  const size=.23*Math.min(1,splatTtl[k]*2)
  splatTransform.makeRotationY(k*2.4).scale(splatScale.set(size,1,size*.72))
  splatTransform.setPosition(splatPositions[k*3],splatPositions[k*3+1],splatPositions[k*3+2])
  groundSplats.setMatrixAt(k,splatTransform)
 }
 if(groundSplats.count)groundSplats.instanceMatrix.needsUpdate=true
 sprayLife.needsUpdate=sprayPos.needsUpdate=sprayMaterialType.needsUpdate=true
}
