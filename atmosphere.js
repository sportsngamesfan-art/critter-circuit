const jets=[]
const source=i.scene.getObjectByProperty('isMesh',true)
if(source){
 const geometry=new Ig(),verts=[]
 for(const [ax,az] of [[1,0],[0,1],[-1,0],[0,-1]]){
 verts.push(ax,az,0,-az,ax,0,0,0,1,ax,az,0,0,0,-1,-az,ax,0)
 }
 const attribute=source.geometry.attributes.position
 geometry.setAttribute('position',new (attribute.isInterleavedBufferAttribute?attribute.data.constructor:attribute.constructor)(new Float32Array(verts),3))
 geometry.computeVertexNormals()
 for(let k=0;k<32;k++){
 const material=source.material.clone();material.map=null;material.emissive?.set(k%3?0x42baff:0xff750d);material.emissiveIntensity=3
 const jet=new WI(geometry,material);y.add(jet);jets.push(jet)
 }
}
const plumeGeo=new Ig()
plumeGeo.setAttribute('position',attribSun(Array.from({length:360},Math.random)))
const plumeTime={value:0}
const plume=new bE(plumeGeo,new ug({transparent:true,depthWrite:false,uniforms:{age:plumeTime},
vertexShader:`uniform float age;varying float phase;
void main(){
phase=fract(age*1.7+position.x);
vec3 p=vec3(gl_VertexID%2==0?.4:-.4,.42+phase*.47,1.2+phase*3.);
p.xy+=(position.yz-.5)*phase*.84;
vec4 eye=modelViewMatrix*vec4(p,1.);
gl_Position=projectionMatrix*eye;
gl_PointSize=clamp((57.+phase*176.)/max(1.,-eye.z),4.,72.);
}`,fragmentShader:`varying float phase;
void main(){
float d=length(gl_PointCoord-.5);
gl_FragColor=vec4(mix(vec3(.4,1.,3.),vec3(.57,.62,.69),smoothstep(.1,.45,phase)),.26*(1.-phase)*(1.-smoothstep(.08,.49,d)));
}`}))
plume.frustumCulled=false
y.add(plume)
function atmosphere(time,dt){
 plume.visible=v&&boosting
 plumeTime.value=time*.001
 const sky=profile.sky||0
 I.toneMappingExposure=[1.15,1.06,.84,.52][sky]
 F.color.set([0xfff2dc,0xffad61,0xc3a3ff,0x739aff][sky])
 K.sunPosition.value.set(40,[48,16,1,-12][sky],-28).normalize()
 Q.fog.color.set([0xcbe6e2,0xffcc98,0x9587b5,0x334877][sky])
 Q.fog.density=region===5?.011:.009
 jets.forEach((jet,k)=>{
 jet.visible=v&&boosting
 if(!jet.visible)return
 const phase=(time*.003+k*.381)%1,radius=.1*(1-phase)+.01
 jet.position.set((k%2?1:-1)*.4+Math.sin(k+time*.04)*.065,.42+phase*.1+Math.cos(k*2)*.06,1.05+phase*(.64+j*.025))
 jet.scale.set(radius,radius,radius*2.6)
 })
}
