// Seamless 2.56 m tiles. Differentiate the same height field used for crevice shading.
function surfaceTile(timber){
 const n=512, pixels=n*n, height=new Float32Array(pixels), color=new Uint8ClampedArray(pixels*4), normal=color.slice(), orm=color.slice()
 const fract=x=>x-Math.floor(x), hash=(x,y)=>fract(Math.sin(x*85.31+y*19.71)*14387.23)
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 function noise(x,y,f){
  const a=Math.floor(x*f),b=Math.floor(y*f),u=ease(fract(x*f)),v=ease(fract(y*f))
  const row=k=>hash(a%f,k%f)*(1-u)+hash((a+1)%f,k%f)*u
  return row(b)*(1-v)+row(b+1)*v-.5
 }
 for(let i=0;i<pixels;i++){
  const x=(i%n)/n,y=(i>>9)/n,k=i*4,grain=hash(i,11)-.5
  const pits=noise(x,y,128),mottle=noise(x,y,24),wear=noise(x,y,8)
  let r,g,b,cavity
  if(!timber){
   const v=y*8+.036*mottle+.016*pits,u=x*4+.5*(Math.floor(v)&1)+.02*wear+.006*pits
   const edgeX=Math.abs(fract(u)-.5)*128,edgeY=Math.abs(fract(v)-.5)*64
   const joint=4-Math.hypot(Math.max(0,edgeX-60),Math.max(0,edgeY-28))
   const face=ease((joint-1.25+grain*.65)/3.1)
   const fire=hash(Math.floor(u)%4,(Math.floor(v)+8)%8)-.5
   const clay=1+fire*.46+wear*.22+mottle*.28+pits*.28+grain*.26
   const lime=(.49+grain*.15+pits*.08)*(1-face)
   r=lime+.5*face*clay;g=lime*.89+.145*face*clay;b=lime*.73+.065*face*clay
   height[i]=face*(3.3+fire*.7+mottle*.32)+pits*.32+grain*.19
   cavity=face
  }else{
   const board=Math.floor(x*8),cut=Math.min(fract(x*8),1-fract(x*8))*64
   const knot=Math.hypot((fract(x*8)-.5)*1.6,(y-.2-.6*hash(board,1))*12)
   const rings=Math.sin(6.283*(x*85+wear*1.5+mottle*.32+1.9*Math.exp(-knot*knot)))
   const line=Math.pow(.5+.5*rings,5),face=ease((cut-.6)/2.1)
   const stain=(.69+.4*hash(board,4)+grain*.11-line*.29+.18*mottle-.44*Math.exp(-knot*knot*38))*(.38+.62*face)
   r=stain*.48;g=stain*.219;b=stain*.081
   height[i]=face*1.8-line*.29+grain*.07;cavity=face
  }
  color.set([255*r,255*g,255*b,255],k)
  orm.set([140+115*cavity,235-cavity*(timber?63:33)+grain*19,0,255],k)
 }
 for(let i=0;i<pixels;i++){
  const dx=height[(i&~511)|((i-1)&511)]-height[(i&~511)|((i+1)&511)]
  const dy=height[(i-n+pixels)%pixels]-height[(i+n)%pixels],s=127/Math.hypot(dx,dy,2)
  normal.set([128+s*dx,128+s*dy,128+s*2,255],i*4)
 }
 return [color,normal,orm].map(data=>{const tex=textureSun(new Uint8Array(data.buffer),n);tex.anisotropy=4;return tex})
}
const bricks=surfaceTile(false),boards=surfaceTile(true)
function clad(mesh){
 const mat=mesh.material,label=mat.name
 const brick=/plaster|ae4a33|f6d297|fff2d7|ac653c|773f29|bb7044/i.test(label)
 const wood=/aged wood|painted wood|cedar shingles|412620|482d23|633724|efdab5/i.test(label)
 if(!brick&&!wood)return false
 const geo=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry
 mesh.geometry=geo
 const pos=geo.attributes.position,uv=new Float32Array(pos.count*2)
 const a=new sC(),b=new sC(),c=new sC()
 for(let i=0;i<pos.count;i+=3){
  a.fromBufferAttribute(pos,i);b.fromBufferAttribute(pos,i+1).sub(a);c.fromBufferAttribute(pos,i+2).sub(a)
  const face=b.cross(c).normalize(),top=Math.abs(face.y)>.74
  const scale=1/Math.max(.001,Math.hypot(face.x,face.z))
  for(let j=i;j<i+3;j++){
   const x=pos.getX(j),z=pos.getZ(j)
   uv[j*2]=(top?x:(x*face.z-z*face.x)*scale)/2.56
   uv[j*2+1]=(top?z:pos.getY(j))/2.56
  }
 }
 geo.setAttribute('uv',new Qg(uv,2));geo.deleteAttribute('tangent')
 const [map,norm,packed]=brick?bricks:boards
 mat.map=map;mat.normalMap=norm;mat.roughnessMap=mat.aoMap=packed;mat.roughness=1;mat.metalness=0
 mat.color.set(/cream|fff2d7|f6d297/i.test(label)?0xffebcf:wood?0xd8ab82:0xfff5ed)
 mat.needsUpdate=true
 return true
}

function villageTile(){
 const size=128,albedo=new Uint8Array(size*size*4),normal=albedo.slice(),height=new Float32Array(size*size)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,u=x%32,v=y%32,edge=Math.min(u,v,31-u,31-v)
  const tile=(x>>5)+(y>>5),stone=(((x>>5)*11+(y>>5)*7)%9)*2
  const grain=((x*37+y*53+x*y*13)%23)/23
  const hue=tile%2?[137,151,144]:[176,159,126]
  const face=Math.min(1,edge/2)
  albedo.set([...hue.map(c=>87+(c+stone+grain*9-87)*face),255],i*4)
  height[i]=face*(.82+grain*.11)
 }
 const sample=(x,y)=>height[(y&127)*size+(x&127)]
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const a=sample(x-1,y)-sample(x+1,y),b=sample(x,y-1)-sample(x,y+1),n=127/Math.hypot(a,b,1)
  normal.set([128+n*a,128+n*b,128+n,255],(y*size+x)*4)
 }
 const map=textureSun(albedo,size),bump=textureSun(normal,size)
 map.colorSpace='srgb'
 return [map,bump]
}
let villageTiles
function dressVillage(mesh,finish){
 const [map,normal,packed]=finish==='tile'?(villageTiles??=villageTile()):finish==='brick'?bricks:boards
 const geo=mesh.geometry.toNonIndexed(),position=geo.attributes.position,normals=geo.attributes.normal
 const uv=new Float32Array(position.count*2)
 const repeat=finish==='tile'?2.05:2.56
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
  const up=Math.abs(normals.getY(i))>.65
  uv[i*2]=(up||Math.abs(normals.getZ(i))>.65?x:z)/repeat
  uv[i*2+1]=(up?z:y)/repeat
 }
 geo.setAttribute('uv',new Qg(uv,2))
 mesh.geometry.dispose();mesh.geometry=geo
 Object.assign(mesh.material,{map,normalMap:normal,roughnessMap:packed??null,roughness:.95,vertexColors:false})
 mesh.material.color.setHex(0xffffff)
 mesh.material.needsUpdate=true
}
