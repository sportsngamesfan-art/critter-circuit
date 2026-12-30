// Bell terns. Share a body and two articulated wing meshes across every flock.
const wildlifeFrame=(()=>{
 const plumage=new NQ({vertexColors:true,roughness:.86,side:2})
 const ivory=[1,.88,.63],slate=[.05,.09,.14],blue=[.24,.53,.57],gold=[1,.27,.026]
 function ternPart(side){
  const xyz=[],tint=[]
  function tri(a,b,c,hue){
   xyz.push(...a,...b,...c)
   tint.push(...hue,...hue,...hue)
  }
  if(!side){
   // Tapered breast, cap, pointed beak and forked tail.
   const rings=[[-.37,.025,.029],[-.12,.123,.02],[.08,.126,.01],[.19,.091,.063],[.27,.072,.074],[.29,.029,.073],[.44,0,.058]]
   function rim(i,k){
    const [z,r,y]=rings[i],a=k*Math.PI/4
    return [Math.sin(a)*r,y+Math.cos(a)*r,z]
   }
   for(let i=0;i<rings.length-1;i++)for(let k=0;k<8;k++){
    const color=i===5?gold:k<2||k>5?(i>=3?slate:blue):ivory
    const a=rim(i,k),b=rim(i,k+1),c=rim(i+1,k),d=rim(i+1,k+1)
    tri(a,c,b,color);tri(b,c,d,color)
   }
   for(const s of [-1,1])tri([s*.076,.05,-.18],[s*.164,.098,-.56],[0,.041,-.32],ivory)
  }else{
   const p=(x,y,z)=>[side*x,y,z]
   const root=p(.06,0,.115),back=p(.06,.02,-.17),elbow=p(.36,.085,.177),wrist=p(.5,.076,-.101)
   tri(root,elbow,wrist,ivory);tri(root,wrist,back,blue)
   for(let k=0;k<6;k++){
    const u=k/6,tip=p(.84-.34*u,.037-.1*u,-.16-.068*Math.sin(u*3.14))
    const front=p(.33+.03*k,.085,.165-.045*k)
    tri(front,tip,p(.385+.025*k,.081,.119-.045*k),k<2?slate:blue)
   }
  }
  const mesh=new Ig()
  mesh.setAttribute('position',attribSun(xyz));mesh.setAttribute('color',attribSun(tint));mesh.computeVertexNormals()
  const batch=new TE(mesh,plumage,g?16:36)
  batch.frustumCulled=false;batch.count=0
  Q.add(batch)
  return batch
 }
 const body=ternPart(0),left=ternPart(-1),right=ternPart(1)
 const nests=[new sC(970,4,18),crossing[40],crossing[76]]
 for(const path of [pass,...island]){
  for(let i=13;i<path.length;i+=44){
   const p=path[i]
   if(nests.every(q=>q.distanceToSquared(p)>70*70))nests.push(p)
  }
 }
 const tracks=nests.map((p,i)=>({p,phase:2.399*i,alarm:0}))
 const pose=new lg(),hinge=new _A(),joint=new _A()
 let clock=0
 return dt=>{
  if(m==='pause')return
  const flying=v&&!cut&&!dueling()
  body.visible=left.visible=right.visible=flying
  if(!flying)return
  clock+=dt
  const player=activePoint(),storm=Math.max(darkness.value,rainfall.value*.7)
  let count=0
  for(const band of tracks){
   const {p,phase}=band,d2=p.distanceToSquared(player)
   if(d2>(g?4900:10000))continue
   const alert=d2<245?1:0
   band.alarm+=(alert-band.alarm)*(1-Math.exp(-dt*(alert?2.3:.65)))
   const lift=band.alarm,turn=clock*.45+phase,spread=1+.78*lift
   const baseY=p.y+(p.x>820?4.15:7.3)+3.1*lift+storm*9
   for(let k=0;k<(g?3:5)&&count<body.instanceMatrix.count;k++){
    const t=turn-.17*k,angle=t+.04*Math.sin(clock+k)
    const r=(k%2?1:-1)*Math.ceil(k/2)*spread
    const x=p.x+(10+r)*Math.sin(t),z=p.z+(7+r)*Math.cos(t)
    const flap=clock*(11+phase%2)+k*1.74
    const effort=Math.max(lift,qQ.smoothstep(Math.sin(clock*1.94+k),-.42,.58))
    const y=baseY+.88*Math.sin(t*2)+.26*k+.075*effort*Math.cos(flap)
    pose.position.set(x,y,z)
    pose.rotation.set(-.15*Math.cos(t*2),Math.atan2((10+r)*Math.cos(angle),-(7+r)*Math.sin(angle)),.29+.11*Math.sin(t),'YXZ')
    pose.scale.setScalar((1.12-.06*k)*(1-.65*storm))
    pose.updateMatrix();body.setMatrixAt(count,pose.matrix)
    const swing=.12+.76*effort*Math.sin(flap)
    left.setMatrixAt(count,joint.multiplyMatrices(pose.matrix,hinge.makeRotationZ(-swing)))
    right.setMatrixAt(count,joint.multiplyMatrices(pose.matrix,hinge.makeRotationZ(swing)))
    count++
   }
  }
  for(const bank of [body,left,right]){
   bank.count=count
   if(count)bank.instanceMatrix.needsUpdate=true
  }
 }
})()
