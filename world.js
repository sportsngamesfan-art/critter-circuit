const routes = await fetch(window.bundled?.["assets/regions.json"] || "assets/regions.json").then(res=>res.json());
const chunks = routes.map(({points},index)=>{
  const vertices=[], indices=[];
  points.forEach(([x,y,z],j)=>{
    const before=points[j-1]||routes[index-1]?.points[0]||points[0];
    const after=points[j+1]||routes[index+1]?.points.at(-1)||points.at(-1);
    const from=j===0?(routes[index-1]?.points[0]||points[0]):j===points.length-1?points[0]:before
    const to=j===0?points.at(-1):j===points.length-1?(routes[index+1]?.points.at(-1)||points.at(-1)):after
    const dx=to[0]-from[0], dz=to[2]-from[2], scale=(5.04+12.96*Math.min(1,index===0?j/16:index===7?(points.length-1-j)/16:1)**3)/Math.hypot(dx,dz);
    for(const side of [-scale,scale]) vertices.push(x-side*dz,y-Math.sign(side)*(index===0?.95*Math.max(0,1-j/14):index===7?-.3*Math.max(0,1-(points.length-1-j)/12):0),z+side*dx);
    const k=j*2;
    if(j)indices.push(k-2,k-1,k,k-1,k+1,k);
  });
  l.createCollider(iQ.ColliderDesc.trimesh(new Float32Array(vertices),new Uint32Array(indices)));
  return {samples:points.filter((_,i)=>i%6===0||i===points.length-1),model:null,pending:false};
});
l.step();
let nextStream=-1;
function streamWorld(x,z,time){
 if(time<nextStream && nextStream-time<.25)return;
 nextStream=time+.2;
 chunks.forEach((chunk,index)=>{
   // Keep a preload ring outside the visible region, including behind the camera.
   const prefetch=275+Math.min(70,Math.abs(j||0)*2)
   if(chunk.model||chunk.pending||!nearRouteChunk(chunk,x,z,prefetch))return;
   chunk.pending=true;
   B.loadAsync('assets/regions'+index+'.glb').then(({scene})=>{
     scene.traverse(node=>{if(node.isMesh){node.receiveShadow=true;node.castShadow=!g}});
     scene.visible=false;Q.add(scene);
     chunk.model=scene;
   }).catch(error=>{chunk.pending=false;console.error(error)});
 });
}
function nearRouteChunk(chunk,x,z,radius){
 const limit=radius*radius
 return chunk.samples.some(([cx,,cz])=>(cx-x)**2+(cz-z)**2<limit)
}
function updateRouteVisibility(point){
 const active=v||m==="pause"
 for(const chunk of chunks){
  if(!chunk.model)continue
  // Loaded meshes use Three's per-camera frustum culling, including for mirrors.
  const radius=chunk.model.visible?220:195
  chunk.model.visible=active&&(nearRouteChunk(chunk,point.x,point.z,radius)||
   nearRouteChunk(chunk,A.position.x,A.position.z,radius))
 }
}
// Warm the first zone while the menu is shown.
streamWorld(s[11][0],s[11][2],0);
// Shared sea under the coastline and distant gaps between land masses.
const oceanShape=new Ig(),seaAttr=E.scene.getObjectByName('Terrain').geometry.attributes.position
oceanShape.setAttribute('position',new seaAttr.constructor(new Float32Array([-1300,0,-1300,-1300,0,1300,1800,0,1300,1800,0,1300,1800,0,-1300,-1300,0,-1300]),3))
oceanShape.computeVertexNormals()
const waterMat=E.scene.getObjectByName('Terrain').material.clone()
waterMat.map=null;waterMat.normalMap=null;waterMat.color.set(0x349aa6);waterMat.roughness=.38
const ocean=new WI(oceanShape,waterMat);ocean.position.y=-1.8;Q.add(ocean)
