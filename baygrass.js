// Each meadow has a separate frustum bound. Keep walking lanes clear.
for(const [id,place] of bayPlaces.entries()){
 if(!id)continue
 const [,cx,cz,rx,rz]=place,snow=id===8||id===9
 const count=Math.round(rx*rz*(snow?.42:id===6?2.1:1.65))
 const batch=new TE(turf,herbs,count),tr=new _A(),tint=new uA(),scale=new sC()
 let planted=0
 for(let k=0;k<count;k++){
  const a=k*2.399963+id,r=Math.sqrt((k+.5)/count)*.88*bayRim(id,a)
  const x=cx+Math.cos(a)*rx*r,z=cz+Math.sin(a)*rz*r
  if(bayLinks.some(([i,j])=>bayDistance(x,z,bayPlaces[i],bayPlaces[j])<2.9))continue
  if(bayBuildings.some(building=>Math.abs(x-building.x)<building.width+.38&&Math.abs(z-building.z)<building.depth+.42))continue
  const patch=.5+.5*Math.sin(x*.41+1.85*Math.sin(z*.31))
  const h=(snow?.36:.56)+patch*.52
  tr.makeRotationY(a).scale(scale.set(1.16,h,1.16)).setPosition(x,J(x,z,4)-.045,z)
  batch.setMatrixAt(planted,tr)
  batch.setColorAt(planted++,tint.setRGB(.66+patch*.34,snow?.82:.92,snow?.73:.52+patch*.24))
 }
 batch.count=planted;batch.computeBoundingSphere();batch.receiveShadow=true;bayGroup.add(batch)
}
