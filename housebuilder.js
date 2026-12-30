const houseX=1002,houseZ=73,houseSize=7,houseTile=1.35
const houseGeo=new AQ()
const houseTypes={
 floor:{label:'Floor',color:0xb47d4e,short:'F'},
 wall:{label:'Wall',color:0xe2bc8b,short:'W'},
 window:{label:'Window',color:0x71adac,short:'▦'},
 door:{label:'Doorway',color:0x97603f,short:'D'},
 roof:{label:'Roof',color:0x536e63,short:'R'},
 bench:{label:'Bench',color:0xd29654,short:'B'},
 planter:{label:'Planter',color:0x6d9561,short:'P'}
}
const houseLayers={floor:'ground',wall:'structure',window:'structure',door:'structure',roof:'roof',bench:'structure',planter:'structure'}
const housePlaced=Array.from({length:houseSize**2},(_,i)=>{
 const tile=profile.housePlot?.[i]
 return Object.fromEntries(Object.entries(tile??{}).filter(([layer,part])=>Object.hasOwn(houseLayers,part?.type)&&houseLayers[part.type]===layer)
  .map(([layer,part])=>[layer,{type:part.type,turn:part.turn===1?1:0}]))
})
const housePlot=new lg()
housePlot.position.set(houseX,4.09,houseZ)
bayGroup.add(housePlot)
const housePieces=new lg(),houseRoof=new lg()
housePlot.add(housePieces,houseRoof)
const houseMaterials=new Map()
function houseBlock(parent,color,x,y,z,w,h,d){
 if(!houseMaterials.has(color))houseMaterials.set(color,new NQ({color,roughness:.84}))
 const block=new WI(houseGeo,houseMaterials.get(color))
 block.position.set(x,y,z);block.scale.set(w,h,d)
 block.receiveShadow=true
 block.castShadow=y>.4
 parent.add(block)
}
houseBlock(housePlot,0x807c59,0,-.04,0,9.62,.10,9.62)
for(let i=0;i<=houseSize;i++){
 const offset=(i-houseSize/2)*houseTile
 houseBlock(housePlot,0x968d65,offset,.015,0,.024,.018,9.45)
 houseBlock(housePlot,0x968d65,0,.015,offset,9.45,.018,.024)
}
function housePosition(i){return [(i%houseSize-3)*houseTile,(Math.floor(i/houseSize)-3)*houseTile]}
function drawHousePlot(){
 housePieces.clear();houseRoof.clear()
 housePlaced.forEach((tile,i)=>{
  const [x,z]=housePosition(i)
  for(const {type,turn} of Object.values(tile)){
   const parent=new lg()
   parent.position.set(x,0,z);parent.rotation.y=turn*Math.PI/2
   ;(type==='roof'?houseRoof:housePieces).add(parent)
   const tint=houseTypes[type].color
   const block=(a,b,c,w,h,d,color=tint)=>houseBlock(parent,color,a,b,c,w,h,d)
   if(type==='floor')block(0,.045,0,1.32,.08,1.32)
   if(type==='wall')block(0,1.23,0,1.36,2.31,.15)
   if(type==='window'){
    block(0,1.23,0,1.36,2.31,.15,0xb99369)
    block(0,1.48,-.086,.83,.8,.04)
    block(0,1.48,-.117,.055,.81,.035,0xe7cfab)
   }
   if(type==='door'){
    for(const side of [-1,1])block(side*.58,1.20,0,.20,2.25,.17)
    block(0,2.23,0,1.36,.25,.17)
   }
   if(type==='roof')block(0,2.49,0,1.39,.19,1.39)
   if(type==='bench'){
    block(0,.41,0,1.06,.16,.46)
    block(0,.64,.19,1.06,.38,.12)
    for(const side of [-1,1])block(side*.39,.21,0,.12,.32,.35,0x734b37)
   }
   if(type==='planter'){
    block(0,.27,0,.56,.42,.51,0xa86344)
    block(0,.66,0,.56,.40,.53)
    block(.16,.89,.11,.15,.12,.14,0xeabd60)
   }
  }
 })
}
drawHousePlot()
function atBuildPlot(){return foot&&Math.abs(walker.position.x-houseX)<5.6&&Math.abs(walker.position.z-houseZ)<5.6}
function housePieceBlocks(pos,radius){
 if(Math.abs(pos.x-houseX)>5.7||Math.abs(pos.z-houseZ)>5.7||Math.abs(pos.y-4)>2.4)return false
 return housePlaced.some((tile,i)=>{
  const part=tile.structure
  if(!part)return false
  const [x,z]=housePosition(i),dx=pos.x-houseX-x,dz=pos.z-houseZ-z
  const u=Math.abs(part.turn?dz:dx),v=Math.abs(part.turn?dx:dz)
  if(part.type==='door')return Math.abs(u-.58)<.10+radius&&v<.085+radius
  return u<(part.type==='planter'?.29:.66)+radius&&v<(['wall','window'].includes(part.type)?.075:.25)+radius
 })
}
function visitHousePlot(){
 visitVillage()
 walker.position.set(houseX,J(houseX,houseZ-5.05,4),houseZ-5.05)
 safeSpot.copy(walker.position)
 openHouseBuilder()
}
function openHouseBuilder(){
 panel('Build your house')
 sheet.classList.add('house-editor')
 const guide=document.createElement('p')
 guide.textContent='Choose a piece, then select a square. Floors, walls or furniture, and roofs can share a square.'
 sheet.append(guide)
 const toolbar=document.createElement('div'),grid=document.createElement('div')
 toolbar.className='house-tools';grid.className='house-grid'
 sheet.append(toolbar,grid)
 let piece='floor',turn=0
 const choices=new Map()
 const status=document.createElement('p')
 status.className='house-status'
 status.setAttribute('aria-live','polite')
 sheet.append(status)
 for(const [type,{label}] of Object.entries(houseTypes)){
  choices.set(type,action(toolbar,label,()=>{piece=type;refresh()}))
 }
 choices.set('remove',action(toolbar,'Remove',()=>{piece='remove';refresh()}))
 const rotate=action(toolbar,'Rotate wall',()=>{turn=1-turn;refresh()})
 action(toolbar,'Walk the plot',()=>sheet.close())
 action(toolbar,houseRoof.visible?'Hide roofs':'Show roofs',()=>{
  houseRoof.visible=!houseRoof.visible
  toolbar.lastElementChild.textContent=houseRoof.visible?'Hide roofs':'Show roofs'
 })
 const cells=housePlaced.map((tile,i)=>action(grid,'',()=>{
  if(piece==='remove'){
   const layer=['roof','structure','ground'].find(name=>tile[name])
   if(layer)delete tile[layer]
  }else tile[houseLayers[piece]]={type:piece,turn}
  profile.housePlot=housePlaced
  save();drawHousePlot();refresh()
 }))
 function refresh(){
  for(const [key,button] of choices)button.setAttribute('aria-pressed',String(key===piece))
  rotate.textContent=turn?'Rotate · North–south':'Rotate · East–west'
  status.textContent=piece==='remove'?'Remove the top piece on a square.':'Placing '+houseTypes[piece].label.toLowerCase()+'. Changes save automatically.'
  cells.forEach((cell,i)=>{
   const tile=housePlaced[i],parts=Object.values(tile)
   cell.textContent=parts.map(part=>houseTypes[part.type].short).join('')||'·'
   cell.dataset.occupied=String(parts.length>0)
   cell.setAttribute('aria-label','Row '+(Math.floor(i/houseSize)+1)+', column '+(i%houseSize+1)+': '+(parts.map(part=>houseTypes[part.type].label).join(', ')||'empty'))
  })
 }
 refresh()
}
action(GI('menu'),'Build your house',visitHousePlot).id='house-build'
