const groveSource=(await B.loadAsync('assets/trees.glb')).scene
const locations={Oak:[],Fir:[],Palm:[]},groves=[]
for(const [id,path] of [pass,...island].entries()){
 if([4,7,8].includes(id))continue
 for(let k=3;k<path.length-1;k+=4){
 const dir=path[k+1].clone().sub(path[k-1]).normalize()
 for(const sign of [-1,1]){
 if(([2,5].includes(id)&&sign>0)||noiseSun()<.11)continue
 const point=path[k].clone().addScaledVector(new sC(-dir.z,0,dir.x),sign*(8.8+noiseSun()*6))
 if([pass,...island].some(line=>line.some(p=>(p.x-point.x)**2+(p.z-point.z)**2<55)))continue
 point.y=J(point.x,point.z,point.y)-.27
 if(Math.abs(point.y-path[k].y)>4)continue
 const family=[2,5].includes(id)?'Palm':id===3||noiseSun()<.5?'Fir':'Oak'
 const tr=new _A().makeRotationY(noiseSun()*6.28)
 const size=.63+noiseSun()*.53
 tr.scale(new sC(size,size*(.85+noiseSun()*.36),size));tr.setPosition(point)
 locations[family].push({point,tr,id,shade:.68+noiseSun()*.48})
 }
 }
}
function plant(family,x,y,z,k){
 const scale=.87+.15*Math.sin(k*5)
 const tr=new _A().makeRotationY(k*2.4)
 tr.scale(new sC(scale,1+.17*Math.cos(k),scale)).setPosition(new sC(x,y,z))
 locations[family].push({point:new sC(x,y,z),tr,id:0,shade:.94+.13*Math.cos(k)})
}
for(let k=0;k<12;k++){
 plant(k%3===1?'Fir':'Oak',772+5*(k>>1),2.75,k%2?25:11,k)
 if(k!==6)plant('Palm',989+29*Math.cos(k*Math.PI/6),3.8,18+29*Math.sin(k*Math.PI/6),k)
}
function obscuresPlayer(point){
 const eye=A.position,p=walker.position,dx=eye.x-p.x,dz=eye.z-p.z
 const t=qQ.clamp(((point.x-p.x)*dx+(point.z-p.z)*dz)/(dx*dx+dz*dz+.001),0,1)
 return (point.x-p.x-t*dx)**2+(point.z-p.z-t*dz)**2 < (.72+2.7*t)**2
}
for(const part of groveSource.children){
 const family=part.name.split('_')[0],bark=/597425|633c27|49301f|533421/.test(part.name)
 const mat=part.material;mat.side=2;mat.roughness=.91
 dress(part)
 const patch=mat.onBeforeCompile
 mat.customProgramCacheKey=()=>bark?'barkWind':'crownWind'
 mat.onBeforeCompile=sh=>{
 patch(sh);sh.uniforms.sway=clockSun
 sh.vertexShader='uniform float sway;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 transformed.x+=max(0.,position.y-1.)*.018*sin(sway*1.6+instanceMatrix[3].z*.28+position.x*.45);`).replace('vNormalMapUv=gravel;',bark?'vNormalMapUv=gravel*vec2(5.,.6);':'vNormalMapUv=gravel;')
 if(bark){
 sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float stem=meadowP.x+meadowP.z*.68;
 float crease=sin(stem*134.+3.*sin(stem*18.+meadowP.y*2.7));
 diffuseColor.rgb*=.89+.19*crease+.12*sin(stem*35.+meadowP.y*.61);`)
 }else{
 sh.vertexShader='varying vec2 leafCoord;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 leafCoord=uv;
 transformed.y+=uv.y*.026*sin(5.2*sway+position.z*7.+instanceMatrix[3].x);
 `)
 sh.fragmentShader='varying vec2 leafCoord;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float rib=abs(leafCoord.x-.5);
 float vein=abs(fract(leafCoord.y*6.-rib*2.6)-.5);
 float line=1.-smoothstep(.012,.04,rib);
 diffuseColor.rgb*=mix(vec3(.53,.69,.52),vec3(1.15,1.05,.86),smoothstep(1.,8.,meadowP.y));
 diffuseColor.rgb*=.72+.45*leafCoord.y+.32*line+.14*(1.-smoothstep(.01,.09,vein));
 `)
 }
 if(!bark)sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*.46*(.3+pow(1.-abs(dot(normal,normalize(vViewPosition))),2.));
 #include <opaque_fragment>`)
 }
 const inst=new TE(part.geometry,mat,locations[family].length)
 inst.frustumCulled=false;inst.castShadow=inst.receiveShadow=true
 Q.add(inst);groves.push([inst,locations[family],bark?'wood':'near'])
 if(!bark){
 // Keep complete leaf fans so the farther mesh retains vein coordinates.
 const geometry=part.geometry
 const count=family==='Oak'?24:12
 const sparse=new Ig(),indices=[]
 sparse.attributes={...geometry.attributes}
 const total=geometry.index?.count??geometry.attributes.position.count
 for(let base=0;base+count<=total;base+=count*4){
  for(let i=0;i<count;i++)indices.push(geometry.index?geometry.index.getX(base+i):base+i)
 }
 sparse.setIndex(indices)
 const far=new TE(sparse,mat,locations[family].length)
 far.frustumCulled=false
 Q.add(far);groves.push([far,locations[family],'far'])
 }
}
let nextTrees=-1
function updateTrees(seconds){
 if(seconds<nextTrees)return
 nextTrees=seconds+(foot?.045:.15)
 for(const [inst,trees,level] of groves){
 let n=0
 for(const tree of trees){
 const distance=tree.point.distanceToSquared(A.position)
 const detailed=distance<(g?324:900)
 if((level==='far'&&detailed)||(level==='near'&&!detailed))continue
 if(foot&&distance<144&&obscuresPlayer(tree.point))continue
 if(distance>4900||tree.id&& m!=="hud"&&m!=="pause")continue
 inst.setMatrixAt(n,tree.tr);inst.setColorAt(n++,new uA().setRGB(tree.shade,tree.shade*.96+.04,tree.shade*.86+.08))
 }
 inst.count=n;inst.instanceMatrix.needsUpdate=true
 if(inst.instanceColor)inst.instanceColor.needsUpdate=true
 }
}
