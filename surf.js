// Spectral bands evaluated in world coordinates. The mesh follows the camera in whole grid cells.
const reflectedVP=new _A(),seaTime={value:0},seaNight={value:0},seaLight={value:new sC()},surfaceLevel={value:1.58}
function waveGrid(){
 const points=[],idx=[],size=168
 for(let i=0;i<=size;i++)for(let k=0;k<=size;k++){
 const id=i*(size+1)+k
 const stretch=x=>x*.55+Math.sign(x)*Math.pow(Math.abs(x)/84,7)*590
 points.push(stretch(k-84),0,stretch(i-84))
 if(i*k)idx.push(id-size-2,id-1,id,id-size-2,id,id-size-1)
 }
 const geo=new Ig();geo.setAttribute('position',new Qg(new Float32Array(points),3));geo.setIndex(idx);return geo
}
function oceanMaterial(node){
 const fall=/Cascade/i.test(node.material.name)
 const sea=node===ocean
 if(sea)node.geometry=waveGrid()
 const coast=/27aab9/.test(node.material.name)
 if(coast){
 // Tessellate the original shoreline strip across its width.
 const attr=node.geometry.attributes.position,idx=node.geometry.index?.array,pts=[],faces=[]
 const p=new sC(),q=new sC(),r=new sC()
 for(let k=0;k<(idx?.length||attr.count);k+=3){
 const tri=[0,1,2].map(j=>new sC().fromBufferAttribute(attr,idx?idx[k+j]:k+j))
 const distances=tri.map((x,j)=>x.distanceTo(tri[(j+1)%3]))
 const j=distances.indexOf(Math.min(...distances))
 p.copy(tri[j]);q.copy(tri[(j+1)%3]);r.copy(tri[(j+2)%3])
 for(let n=0;n<=48;n++){
 const u=n/48,id=pts.length/3
 pts.push(...p.clone().lerp(r,u).toArray(),...q.clone().lerp(r,u).toArray())
 if(n)faces.push(id-2,id-1,id,id-1,id+1,id)
 }
 }
 const edgeDistances=new Float32Array(pts.length/3)
 const coastline=island[1].concat(island[4])
 for(let k=0;k<edgeDistances.length;k++){
  let near=900
  for(const pt of coastline)near=Math.min(near,(pt.x-pts[k*3])**2+(pt.z-pts[k*3+2])**2)
  edgeDistances[k]=Math.sqrt(near)-18
 }
 const geo=new Ig();geo.setAttribute('shoreline',new Qg(edgeDistances,1));geo.setAttribute('position',new Qg(new Float32Array(pts),3));geo.setIndex(faces);node.geometry=geo
 }
 if(!coast)node.geometry.setAttribute('shoreline',new Qg(new Float32Array(node.geometry.attributes.position.count).fill(20),1))
 return new ug({side:2,uniforms:{t:seaTime,night:seaNight,sun:seaLight,mirrorVP:{value:reflectedVP},mirror:{value:mirrorRT.texture},reflectOn:river,flowMap:{value:flows},micro:{value:bumps},fall:{value:fall?1:0},amp:{value:sea?1:coast?.75:.07},plane:surfaceLevel},
 vertexShader:`attribute float shoreline;varying float beach;uniform float t,amp;varying vec3 worldP;varying float crest;
 vec3 wave(vec2 p,vec2 d,float lengthW,float steep){
 float k=6.283185/lengthW;float phase=k*dot(p,d)-sqrt(9.81*k)*t;
 return steep/k*vec3(d.x*cos(phase),sin(phase),d.y*cos(phase));}
 void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;
 vec3 offset=wave(p.xz,vec2(.8,.6),9.,.095)+wave(p.xz,vec2(-.6,.8),4.3,.103)+wave(p.xz,vec2(.96,-.28),2.2,.06);
 beach=shoreline;crest=offset.y;worldP=p+offset*amp;gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);}`,
 fragmentShader:`varying float beach;uniform float t,night,reflectOn,fall,plane;uniform vec3 sun;uniform mat4 mirrorVP;
 uniform sampler2D mirror,flowMap,micro;varying vec3 worldP;varying float crest;
 void main(){
 vec2 p=mix(worldP.xz,vec2(worldP.x+.4*worldP.z,worldP.y),fall);
 vec2 current=texture2D(flowMap,p*.009).rg-.5;
 vec2 uv=p*.12+current*.07+t*mix(vec2(.031,-.023),vec2(.015,.85),fall);
 vec2 ripple=(texture2D(micro,uv).rg+texture2D(micro,uv.yx*.63-t*.06).gr-1.)*.28;
 vec3 n=normalize(cross(dFdx(worldP),dFdy(worldP)));if(n.y<0.)n=-n;
 n=normalize(n+vec3(ripple.x,.01,ripple.y));
 vec3 eye=normalize(cameraPosition-worldP);
 float fr=pow(1.-clamp(dot(eye,n),0.,1.),4.);
 vec4 clip=mirrorVP*vec4(worldP.x,plane,worldP.z,1.);
 vec2 screen=clip.xy/max(clip.w,.01)*.5+.5+n.xz*.047;
 vec3 sky=mix(vec3(.59,.8,.94),vec3(.022,.036,.094),night);
 float edge=min(min(screen.x,screen.y),min(1.-screen.x,1.-screen.y));
 vec3 ref=mix(sky,texture2D(mirror,clamp(screen,.002,.998)).rgb,reflectOn*smoothstep(0.,.045,edge));
 // A shallow seabed projection with two moving light-wave bands.
 float villageBank=(length((worldP.xz-vec2(989.,80.))/vec2(26.,22.))-1.)*23.;
 float coveBank=(length((worldP.xz-vec2(955.,62.))/vec2(19.,15.))-1.)*16.;
 float harborBank=(length((worldP.xz-vec2(944.,141.))/vec2(23.,19.))-1.)*20.;
 float bank=min(abs(villageBank),min(abs(coveBank),abs(harborBank)));
 float shallow=max((1.-smoothstep(1.,12.,abs(beach))),1.-smoothstep(1.4,8.,bank))*(1.-fall);
 vec2 floorP=p*.94+ripple*.62-sun.xz*.35;
 vec2 warp=vec2(sin(floorP.y*.68+t*.78),cos(floorP.x*.63-t*.71))*.63;
 vec2 q=floorP+warp;
 float bands=abs(sin(q.x*2.6+q.y*1.9+t*.8)+sin(q.y*2.9-q.x*1.14-t*.72));
 float caustic=(1.-smoothstep(.07,.32,bands))*shallow*(1.-fr)*(1.-night*.94);
 vec3 base=mix(vec3(.006,.16,.212),vec3(.057,.30,.26),shallow*.63+crest*.7);
 base+=vec3(.39,.63,.36)*caustic;
 vec3 c=mix(base*(1.-night*.91),min(ref,vec3(2.1)),.13+.58*fr);
 c+=vec3(2.6,2.15,1.4)*pow(max(dot(reflect(-eye,n),sun),0.),170.)*(1.-night);
 float foam=smoothstep(.155,.22,crest+.024*sin(uv.x*170.));
 float runup=beach+crest*2.2+.31*sin(t*1.8+p.x*.77)+ripple.x*3.;
 foam=max(foam,(1.-smoothstep(.16,1.34,abs(runup-.76)))*(.58+.42*sin(uv.y*155.+uv.x*112.)));
 c=mix(c,vec3(.83,.93,.95)*(1.-.81*night),foam*.65+fall*(.53+.34*sin(uv.x*119.+uv.y*4.)));
 gl_FragColor=vec4(mix(c,sky,smoothstep(65.,280.,distance(cameraPosition,worldP))),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})
}
let reflectedRegion=-1,lastReflection=-Infinity
function drawMirror(time,quality){
 seaTime.value=time;seaNight.value=darkness.value;seaLight.value.copy(weatherSun).normalize()
 ocean.position.x=Math.round(A.position.x/.55)*.55;ocean.position.z=Math.round(A.position.z/.55)*.55
 river.value=quality>=2&&(v||m==="pause")&&[1,4].includes(region)?1:0
 if(!river.value){reflectedRegion=-1;return}
 const interval=quality===3?0:1/28
 if(reflectedRegion===region&&time-lastReflection<interval)return
 reflectedRegion=region;lastReflection=time
 const plane=surfaceLevel.value=island[region].reduce((prev,p)=>p.distanceToSquared(activePoint())<prev.distanceToSquared(activePoint())?p:prev).y-.46
 const target=A.getWorldDirection(new sC()).add(A.position)
 mirrorCam.copy(A);mirrorCam.position.y=2*plane-A.position.y;target.y=2*plane-target.y;mirrorCam.lookAt(target);mirrorCam.updateMatrixWorld()
 reflectedVP.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse)
 for(const node of liquids)node.visible=false
 I.clippingPlanes=[new AC(new sC(0,1,0),-plane+.04)]
 I.setRenderTarget(mirrorRT);I.render(Q,mirrorCam);I.setRenderTarget(null);I.clippingPlanes=[]
 for(const node of liquids)node.visible=true
}
