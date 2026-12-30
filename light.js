const clockSun={value:0},golden={value:1},river={value:0}
profile.sky??=1
F.shadow.radius=4
F.shadow.mapSize.set(1536,1536)
let seedSun=431
function noiseSun(){seedSun=(1664525*seedSun+1013904223)>>>0;return seedSun/4294967296}
function textureSun(data,size,tile=true){
 const tex=new zC(data,size,size)
 tex.magFilter=1006;tex.minFilter=tile?1008:1006;tex.generateMipmaps=tile
 if(tile)tex.wrapS=tex.wrapT=1000
 tex.needsUpdate=true;return tex
}
const lightData=new Uint8Array(await (await fetch(window.bundled?.['assets/sun.bin']||'assets/sun.bin')).arrayBuffer())
const shadowSun=textureSun(Uint8Array.from({length:512*512*4},(_,k)=>lightData[k>>2]),512,false)
const relief=new Float32Array(65536),packedSun=new Uint8Array(262144),normSun=packedSun.slice(),flowSun=packedSun.slice()
for(let idx=0;idx<65536;idx++){
 const x=idx%256,z=idx>>8
 relief[idx]=Math.sin(x*.245+Math.cos(z*.098)*3)*.15+.15*Math.cos(z*.147+x*.098)+noiseSun()*.7
 flowSun.set([128+90*Math.cos(z*.049),128+89*Math.sin(x*.0736),noiseSun()*255,255],idx*4)
}
for(let idx=0;idx<65536;idx++){
 const h=relief[idx]
 packedSun.set([185+58*h,153+80*h,170+79*h,255],4*idx)
 normSun.set([128+75*(h-relief[(idx&~255)|((idx+1)&255)]),128+75*(h-relief[(idx+256)%65536]),245,255],4*idx)
}
// Tileable octave noise for rock, grass and water.
for(let z=0;z<256;z++)for(let x=0;x<256;x++){
 const h=erodedNoise(x/256,z/256),k=(z*256+x)*4
 packedSun[k+2]=qQ.clamp(175+h*175,0,255)
 flowSun[k]=qQ.clamp(139+h*196,0,255)
}
for(let j=0;j<65536;j++){
 const x=j%256,y=j>>8,k=j*4
 const at=(x,y)=>packedSun[4*((x&255)+(y&255)*256)+2]
 normSun[k]=qQ.clamp(normSun[k]+(at(x-1,y)-at(x+1,y))*2,0,255)
 normSun[k+1]=qQ.clamp(normSun[k+1]+(at(x,y-1)-at(x,y+1))*2,0,255)
}
const details=textureSun(packedSun,256),bumps=textureSun(normSun,256),flows=textureSun(flowSun,256)
const mirrorRT=new Ug(512,288,{type:1016}),mirrorCam=A.clone(),liquids=[]
const landmarks=(await B.loadAsync('assets/landmarks.glb')).scene
Q.add(landmarks)

function dress(node){
 if(!node.isMesh)return; if(/^(936240|5a9938|287549|235747|3e7748|eefafa|64422e)$/.test(node.material.name)){node.visible=false;return}
 const mat=node.material
 if(mat.isMeshStandardMaterial&&clad(node))return
 if(!mat.isMeshStandardMaterial||mat.userData.dressed)return
 mat.userData.dressed=true
 const wet=/27aab9|Cascade|creek|water/i.test(mat.name+' '+node.name)||node===ocean
 if(wet){
 liquids.push(node)
 node.material=oceanMaterial(node);return
 }
 const ground=/Terrain|Road/.test(node.name)
 mat.roughnessMap=details;mat.aoMap=details;mat.aoMapIntensity=.78;mat.normalMap=bumps;mat.normalScale.setScalar(/Hills/.test(mat.name)?1.06:ground?.42:.65)
 const splat=/Terrain/.test(node.name)||/Hills (637254|a9a176|8398b3|396442|718352|9b7562)|699248|456942/.test(mat.name)
 mat.customProgramCacheKey=()=>splat?'splat':ground?'soil':'stone'
 mat.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{sunMask:{value:shadowSun},gold:golden})
 shader.vertexShader='varying vec3 meadowP;\n'+shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 meadowP=(modelMatrix*vec4(position,1.)).xyz;
 vec2 gravel=(meadowP.xz+meadowP.y*vec2(.51,.32))*.21;
 vNormalMapUv=gravel;vRoughnessMapUv=gravel;vAoMapUv=gravel;`)
 shader.fragmentShader='varying vec3 meadowP;uniform sampler2D sunMask;uniform float gold;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 diffuseColor.rgb*=.73+.32*texture2D(aoMap,vAoMapUv).b+.07*sin(meadowP.x*.49+sin(meadowP.z));
 ${splat?`
 vec3 terrainN=normalize(cross(dFdx(meadowP),dFdy(meadowP)));
 vec2 broad=meadowP.xz*.009;
 vec2 curl=vec2(texture2D(aoMap,broad).b,texture2D(aoMap,broad.yx+.31).b)-.68;
 vec2 warped=meadowP.xz+curl*14.;
 warped+=2.5*(texture2D(aoMap,warped*.043).gb-.68);
 float band=texture2D(aoMap,warped*.012).b;
 float rock=smoothstep(.32,.75,1.-abs(terrainN.y)+.5*(band-.68));
 float dirt=smoothstep(.71,.87,band);
 vec3 soil=vec3(.34,.19,.085)*texture2D(aoMap,warped*.17).g;
 vec3 blendN=pow(abs(terrainN),vec3(4.));
 blendN/=max(dot(blendN,vec3(1.)),.001);
 vec3 geoUV=vec3(warped.x,meadowP.y,warped.y)*.06;
 vec3 rockSamples=vec3(texture2D(aoMap,geoUV.zy).b,texture2D(aoMap,geoUV.xz).b,texture2D(aoMap,geoUV.xy).b);
 vec3 stone=vec3(.37,.33,.29)*dot(rockSamples,blendN);
 diffuseColor.rgb=mix(mix(diffuseColor.rgb,soil,dirt*.72),stone,rock*.8);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.88,.93),smoothstep(42.,53.,meadowP.y+band*5.)*abs(terrainN.y));`:''}
 ${ground?'diffuseColor.rgb*=mix(1.,.61+.39*texture2D(sunMask,meadowP.xz/300.+.5).r,gold);':''}`).replace('#include <opaque_fragment>',`
 float sunPath=0.;for(int stepSun=1;stepSun<=5;stepSun++){vec3 sampleP=mix(cameraPosition,meadowP,float(stepSun)*.166);sunPath+=texture2D(sunMask,sampleP.xz/300.+.5).r*exp(-abs(sampleP.y)*.045);} outgoingLight+=gold*vec3(1.,.68,.33)*sunPath*.025*min(length(vViewPosition)*.04,1.)*(1.-step(145.,abs(meadowP.x)));
 float mist=1.-exp(-length(vViewPosition)*.005*exp(-max(meadowP.y,0.)*.055));
 outgoingLight=mix(outgoingLight,vec3(.93,.64,.39),mist*.58*gold);
 #include <opaque_fragment>`)
 }
 mat.needsUpdate=true
}
E.scene.traverse(dress);dress(ocean);landmarks.traverse(n=>{if(n.isMesh){n.receiveShadow=n.castShadow=true;dress(n)}})
const blades=[],tint=[]
for(let k=0;k<11;k++){
 const x=noiseSun()*.42,z=noiseSun()*.42,h=.23+.5*noiseSun()
 blades.push(x-.028,0,z,x+.028,0,z,x+.11,h,z+.09)
 tint.push(.08,.16,.023,.12,.22,.04,.6,.72,.13)
}
const turf=new Ig()
function attribSun(arr){return new Qg(new Float32Array(arr),3)}
turf.setAttribute('position',attribSun(blades));turf.setAttribute('color',attribSun(tint));turf.computeVertexNormals()
const herbs=new NQ({side:2,vertexColors:true,roughness:.93})
herbs.onBeforeCompile=sh=>{
 sh.uniforms.windTime=clockSun
 sh.vertexShader='uniform float windTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 transformed.x+=position.y*position.y*.45*sin(windTime*2.7+instanceMatrix[3].x*.6+instanceMatrix[3].z*.3);`)
 sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*.43*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
 #include <opaque_fragment>`)
}
const fields=[]
for(const [id,path] of [pass,...island].entries()){
 const sparse=[2,3,4,5,8].includes(id)
 let grass;const transform=new _A()
 let count=0
 path.forEach((pt,k)=>{
 if(k%20===0){grass=new TE(turf,herbs,800);count=0}
 const dir=path[Math.min(path.length-1,k+1)].clone().sub(path[Math.max(0,k-1)]).normalize()
 for(let n=0;n<(sparse?6:40);n++){
 if(id===0&&(k<25||k>239)||id===1&&k<15)continue;const w=(n%2?-1:1)*(5.65+noiseSun()**2*9),x=pt.x+dir.z*w+noiseSun(),z=pt.z-dir.x*w+noiseSun(),alt=J(x,z,pt.y)
 if(Math.abs(alt-pt.y)>4||path.some(other=>(other.x-x)**2+(other.z-z)**2<30))continue
 transform.makeRotationY(noiseSun()*6.28);transform.setPosition(x,alt-.12,z)
 const patch=.5+.5*Math.sin(x*.32+2*Math.sin(z*.18))
 const scale=(sparse?.43:.65)+patch*(sparse?.38:.66)
 transform.scale(new sC(scale,scale*(.75+.3*patch),scale))
 grass.setColorAt(count,new uA().setRGB(sparse?.97:.74+patch*.21,sparse?.81:.87+patch*.1,sparse?.57:.68+patch*.14))
 grass.setMatrixAt(count++,transform)
 }
 if(count&&(k%20===19||k===path.length-1)){
 grass.count=count;grass.computeBoundingSphere();grass.receiveShadow=true;Q.add(grass);fields.push([grass,id])
 }
 })
}
const sparks=new Ig()
sparks.setAttribute('position',attribSun(Array.from({length:1800},noiseSun)))
const mistCloud=new bE(sparks,new ug({transparent:true,depthWrite:false,uniforms:{time:clockSun,kind:{value:0}},vertexShader:`uniform float time,kind;varying float alpha;
void main(){float f=fract(position.y+time*.74);vec3 p;
if(kind<.5)p=vec3(724.,7.,56.)+vec3(.92,0.,.39)*(position.x-.5)*7.+vec3(f*3.,sin(f*3.14)*2.,(position.z-.5)*5.);
else p=cameraPosition+vec3(mod(position.x*44.+time*1.6+sin(time*2.+position.z*84.),44.)-22.,mod(position.y*23.-time*1.8,23.)-11.,position.z*44.-22.);
vec4 eye=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*eye;gl_PointSize=clamp((kind<.5?110.:39.)/max(1.,-eye.z),1.,24.);alpha=1.-f;}`,fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.93,.98,1.,alpha*(1.-smoothstep(.08,.5,length(gl_PointCoord-.5))));}`}))
mistCloud.frustumCulled=false;Q.add(mistCloud)
trim.traverse(n=>{if(n.material?.name==="Headlamp")n.material.emissiveIntensity=3.6;if(n.material?.name==="BrakeLamp")n.material.emissiveIntensity=2.3})
const hdr=new Ug(4,4,{type:1016}),screenSun=new HE(),quadSun=new Ig(),flatCam=new OC(-1,1,1,-1,0,1)
quadSun.setAttribute('position',attribSun([-1,-1,0,3,-1,0,-1,3,0]))
hdr.depthTexture=new HC(4,4)
hdr.texture.generateMipmaps=true;hdr.texture.minFilter=1008
const inverseVP=new _A()
const sunUV={value:new sC()}
const blurStrength={value:0},portraitFocus={value:0}
const grade=new ug({depthTest:false,depthWrite:false,uniforms:{speedBlur:blurStrength,picture:{value:hdr.texture},depthPic:{value:hdr.depthTexture},ivp:{value:inverseVP},originFog:{value:A.position},fogT:clockSun,fogNoise:{value:flows},fogTint:{value:Q.fog.color},sunUV,gold:golden},vertexShader:`varying vec2 st;void main(){st=position.xy*.5+.5;gl_Position=vec4(position,1.);}`,
fragmentShader:`varying vec2 st;uniform float speedBlur,portraitFocus;uniform sampler2D picture,depthPic,fogNoise;uniform mat4 ivp;uniform vec3 originFog,fogTint;uniform float fogT;uniform vec3 sunUV;uniform float gold;
void main(){
vec3 c=texture2D(picture,st).rgb;
if(speedBlur>0.){
 vec2 radial=(st-.5)*speedBlur*smoothstep(.13,.65,length(st-.5));
 for(int i=1;i<5;i++)c+=texture2D(picture,st-radial*float(i)).rgb;
 c*=.2;
}
vec4 farP=ivp*vec4(st*2.-1.,texture2D(depthPic,st).x*2.-1.,1.);
vec3 ray=farP.xyz/farP.w-originFog;
vec3 geomNormal=cross(dFdx(ray),dFdy(ray));
geomNormal/=max(length(geomNormal),.0000001);
if(dot(geomNormal,ray)>0.)geomNormal=-geomNormal;
float rangeP=length(ray);
if(rangeP<50.){
 vec2 pixel=1./vec2(textureSize(depthPic,0));
 float radius=clamp(240./max(rangeP,.2),3.,24.);
 float occlusion=0.;
 for(int tap=0;tap<8;tap++){
  float theta=float(tap)*2.39996;
  vec2 sampleUV=st+vec2(cos(theta),sin(theta))*pixel*radius*(.15+.12*float(tap));
  vec4 neighbor=ivp*vec4(sampleUV*2.-1.,textureLod(depthPic,sampleUV,0.).x*2.-1.,1.);
  vec3 offset=neighbor.xyz/neighbor.w-farP.xyz/farP.w;
  float separation=length(offset);
  occlusion+=max(0.,dot(geomNormal,offset)-.006)/max(separation,.001)*(1.-smoothstep(.05,.72,separation));
 }
 c*=1.-clamp(occlusion*.16,0.,.44)*(1.-smoothstep(30.,50.,rangeP));
}
if(portraitFocus>0.){
 float defocus=smoothstep(1.6,10.,rangeP-portraitFocus);
 c=mix(c,textureLod(picture,st,2.4).rgb,defocus*.83);
}
float distFog=min(255.,length(ray));vec3 strideFog=normalize(ray)*distFog/10.;
float optical=0.;
float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
for(int k=0;k<10;k++){
 vec3 sampleFog=originFog+strideFog*(float(k)+jitter);
 float density=.48+texture2D(fogNoise,sampleFog.xz*.004+sampleFog.y*.002+vec2(fogT*.001,0.)).r;
 optical+=density*exp(-max(0.,sampleFog.y)*.046)*smoothstep(10.,72.,length(originFog-sampleFog));
}
c=mix(c,fogTint,(1.-exp(-optical*distFog*.00064))*.72);
vec3 rayleigh=1.-exp(-vec3(.0006,.0013,.0031)*max(0.,distFog-40.));
c=mix(c,fogTint*vec3(.68,.81,1.),rayleigh*.66);
vec3 bloom=vec3(0.);float shafts=0.;
for(int i=1;i<=10;i++){
float k=float(i);vec2 d=vec2(cos(k*2.4),sin(k*2.4))*.0024*k;
vec3 hot=textureLod(picture,st+d*.38,1.5).rgb+textureLod(picture,st+d,3.5).rgb*.48;
bloom+=clamp(hot-1.2,0.,4.);
shafts+=smoothstep(.86,2.,texture2D(picture,mix(st,sunUV.xy,k*.042)).r);
}
c+=bloom*.018+gold*vec3(1.,.61,.23)*shafts*.017*sunUV.z*max(0.,1.-length(st-sunUV.xy));
float luminance=dot(c,vec3(.2126,.7152,.0722));
float shoulder=smoothstep(.18,1.45,luminance);
vec3 balance=mix(vec3(.955,1.,1.05),vec3(1.06,1.,.94),smoothstep(.02,.67,luminance));
c=mix(vec3(luminance),c,1.04-.13*shoulder)*balance*mix(vec3(1.),vec3(1.045,1.,.934),gold);
gl_FragColor=vec4(c*(1.-.2*dot(st-.5,st-.5)),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})
grade.uniforms.portraitFocus=portraitFocus
const fullSun=new WI(quadSun,grade);fullSun.frustumCulled=false;screenSun.add(fullSun)
function renderSun(time){
 portraitFocus.value=cut?A.position.distanceTo(cut===1?pip.position:jun.position):m==='menu'||m==='garage'?A.position.distanceTo(G.position):0
 I.info.autoReset=false;I.info.reset();const quality=qualityPreset()
 blurStrength.value=v&&!profile.still?Math.min(1,Math.abs(j)/25)*(profile.streak||0)*.009:0;clockSun.value=time;golden.value=weatherGold
 updateRouteVisibility(activePoint());
 updateTrees(time);updateFuzz(profile.still?0:time)
 for(const bank of banks)bank.visible=bank.boundingSphere.center.distanceToSquared(activePoint())<(quality>1?8100:2500)
 for(const [grass,id] of fields)grass.visible=quality>0&&grass.boundingSphere.center.distanceToSquared(activePoint())<(grass.boundingSphere.radius+65)**2&&(id===0||chunks[id-1].model?.visible===true)
 for(const zone of landmarks.children)zone.visible=chunks[Number(zone.name.slice(-1))]?.model?.visible===true
 mistCloud.visible=v&&(region===5||region===2);mistCloud.material.uniforms.kind.value=region===2?1:0
 for(const chunk of chunks)if(chunk.model&&!chunk.dressed){chunk.model.traverse(dress);chunk.dressed=true}
 updateSunTrace(quality)
 drawMirror(time,quality)
 if(quality<2){I.render(Q,A);return}
 A.updateMatrixWorld();inverseVP.multiplyMatrices(A.matrixWorld,A.projectionMatrixInverse)
 hdr.setSize(I.domElement.width,I.domElement.height)
 I.setRenderTarget(hdr);I.render(Q,A);I.setRenderTarget(null)
 const uv=sunUV.value.copy(K.sunPosition.value).multiplyScalar(500).add(A.position).project(A)
 uv.set(.5+uv.x*.5,.5+uv.y*.5,uv.z<1?1:0)
 I.render(screenSun,flatCam)
}
