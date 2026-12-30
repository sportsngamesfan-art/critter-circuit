const homeBuilding=bayBuildings.find(building=>building.kind==='home')
const autoShop=bayBuildings.find(building=>building.kind==='shop')
const homeStyle=[
 {key:'rug',name:'Rug',price:35,options:['Sage weave','Persimmon weave','Moon-blue weave'],colors:[0x6f9080,0xbb5946,0x527dea]},
 {key:'seat',name:'Bench',price:50,options:['Cedar bench','Berry settee','Lagoon settee'],colors:[0xb77b50,0xb54565,0x3a9d9b]},
 {key:'plant',name:'Planter',price:40,options:['Fern planter','Golden flowers','Lavender flowers'],colors:[0x38895c,0xe4ac3e,0xa17bc0]}
]
const paintStyles=['Factory paint','Ember red','Glacier blue','Moss green']
const paintColors=[null,0xc13f36,0x529ec8,0x619457]
const store=profile.village&&typeof profile.village==='object'&&!Array.isArray(profile.village)?profile.village:{}
profile.village=store
store.coins=Number.isSafeInteger(store.coins)&&store.coins>=0?store.coins:150
store.credited=Number.isSafeInteger(store.credited)&&store.credited>=0?store.credited:0
store.items=store.items&&typeof store.items==='object'&&!Array.isArray(store.items)?store.items:{}
const furnitureGroup=new lg()
bayGroup.add(furnitureGroup)
const furnitureBox=new AQ()
function homePart(x,y,z,width,height,depth,color){
 const part=new WI(furnitureBox,new NQ({color,roughness:.84}))
 part.position.set(homeBuilding.x+x,y,homeBuilding.z+z)
 part.scale.set(width,height,depth)
 part.castShadow=part.receiveShadow=true
 furnitureGroup.add(part)
 return part
}
const furniture=[
 [homePart(0,4.113,0,1.37,.034,1.14,0xffffff)],
 [homePart(1.56,4.52,.46,.83,.27,1.26,0xffffff),
  homePart(1.88,4.74,.46,.19,.48,1.25,0xffffff)],
 [shape(furnitureGroup,0xffffff,homeBuilding.x-1.7,4.73,homeBuilding.z+.42,.29,.32,.29)]
]
homePart(1.58,4.30,.46,.72,.35,1.13,0x724832)
shape(furnitureGroup,0x955e46,homeBuilding.x-1.7,4.30,homeBuilding.z+.42,.18,.23,.18)
for(const side of [-1,1]){
 const fringe=homePart(0,4.116,side*.59,1.32,.013,.075,0xdec296)
 fringe.castShadow=false
}
function ownedStyle(key,max){
 const old=store.items[key]
 const owned=Array.isArray(old?.owned)?[0,...new Set(old.owned.filter(n=>Number.isInteger(n)&&n>0&&n<max))]:[0]
 return store.items[key]={owned,active:owned.includes(old?.active)?old.active:0}
}
function applyHomeStyle(){
 homeStyle.forEach(({key,colors},index)=>{
  const tint=colors[ownedStyle(key,colors.length).active]
  for(const mesh of furniture[index])mesh.material.color.setHex(tint)
 })
}
function applyVillagePaint(){
 const paint=paintColors[ownedStyle('paint',paintStyles.length).active]
 if(paint!==null)for(const color of q)color.setHex(paint)
}
function villageTrade(building){
 const garage=building===autoShop
 const credit=Math.floor(profile.xp/2)
 if(credit>store.credited){store.coins+=credit-store.credited;store.credited=credit;save()}
 const title=garage?'Bramble Auto Shop':'Your cottage'
 panel(title)
 sheet.classList.add('village-store')
 const balance=document.createElement('p')
 balance.className='village-balance'
 balance.setAttribute('aria-live','polite')
 const updateBalance=()=>{balance.textContent=store.coins+' coins'}
 updateBalance()
 sheet.append(balance)
 if(garage)picker(sheet,'Choose kart',vehicles,'vehicle',equip)
 const items=garage?[{key:'paint',name:'Kart paint',price:45,options:paintStyles,colors:paintColors}]:homeStyle
 const refresh=[]
 for(const {key,name,price,options,colors} of items){
  const group=document.createElement('fieldset')
  const legend=document.createElement('legend')
  legend.textContent=name
  group.append(legend)
  const grid=document.createElement('div')
  grid.className='village-options'
  group.append(grid)
  sheet.append(group)
  const selection=ownedStyle(key,options.length)
  options.forEach((option,index)=>{
   const button=action(grid,'',()=>{
    if(!selection.owned.includes(index)){
     if(store.coins<price)return
     store.coins-=price
     selection.owned.push(index)
    }
    selection.active=index
    if(garage)equip()
    else applyHomeStyle()
    save()
    updateBalance()
    refresh.forEach(update=>update())
   })
   const sample=document.createElement('span'),label=document.createElement('span')
   const status=document.createElement('small')
   sample.className='village-swatch'
   sample.setAttribute('aria-hidden','true')
   sample.style.background='#'+(colors[index]??0xbf3525).toString(16).padStart(6,'0')
   label.textContent=option
   button.append(sample,label,status)
   refresh.push(()=>{
    const equipped=selection.active===index,owned=selection.owned.includes(index)
    status.textContent=equipped?'Equipped':owned?'Owned':price+' coins'
    button.setAttribute('aria-label',option+' · '+status.textContent)
    button.classList.toggle('equipped',equipped)
    button.disabled=!owned&&store.coins<price
    button.setAttribute('aria-pressed',String(equipped))
   })
  })
 }
 refresh.forEach(update=>update())

}
let insideBuilding=null
function setBuildingCutaway(building,enabled){
 building.roof.visible=!enabled
 for(const wall of building.cutaway)wall.visible=!enabled
}
function villageFrame(){
 const point=walker.position
 const next=foot?bayBuildings.find(({x,z,width,depth})=>Math.abs(point.x-x)<width-.1&&Math.abs(point.z-z)<depth-.08):null
 if(next!==insideBuilding){
  if(insideBuilding)setBuildingCutaway(insideBuilding,false)
  insideBuilding=next
  if(insideBuilding)setBuildingCutaway(insideBuilding,viewMode!==1)
 }
 if(insideBuilding)setBuildingCutaway(insideBuilding,viewMode!==1)
 GI('hud').classList.toggle('indoors',Boolean(insideBuilding))
 if(!v||gA||cut||dueling()||sheet.open)return
 const touch=document.documentElement.classList.contains('touch')
 if(atBuildPlot()){heroBar.hidden=false;heroBar.textContent=touch?'House plot':'House plot · E build';return}
 const atVillage=Math.hypot(point.x-989,point.z-80)<24&&foot
 if(insideBuilding===homeBuilding||insideBuilding===autoShop){
  heroBar.hidden=false
  const home=insideBuilding===homeBuilding
  heroBar.textContent=home?'Your cottage':'Bramble Auto Shop'
  if(!touch)heroBar.textContent+=home?' · E customize':' · E browse'
 }
 else if(insideBuilding===smithy){heroBar.hidden=false;heroBar.textContent=touch?'Bramble Smithy · Reva and Fenn':'Bramble Smithy · E talk to Reva'}
 else if(insideBuilding)heroBar.textContent='Village cottage · Walk through the doorway to leave'
 else if(atVillage){
  const near=[homeBuilding,autoShop].find(building=>Math.hypot(point.x-building.x,point.z-building.front)<5)
  if(near)heroBar.textContent=near===homeBuilding?'Your cottage · Enter through the door':'Bramble Auto Shop · Enter through the door'
 }
 else if(performance.now()<lampNoticeUntil)heroBar.textContent=['Headlights · Auto','Headlights · On','Headlights · Off'][lampMode]
}
function villageInteract(){
 if(!foot||gA||sheet.open)return false
 if(atBuildPlot()){openHouseBuilder();return true}
 if(insideBuilding===smithy){forgePanel();return true}
 if(insideBuilding!==homeBuilding&&insideBuilding!==autoShop)return false
 villageTrade(insideBuilding)
 return true
}
function visitVillage(){
 sheet.close()
 mission=false;episode=-1;raceLevel=null;viewMode=0
 if(foot)dismount(false)
 restorePass();fI(false)
 const x=989,z=74,ground=J(x,z,4)
 b=0
 P.setTranslation({x,y:ground+.35,z},true)
 G.position.set(x,ground+.04,z)
 G.rotation.y=b+_s
 lastPose=null
 dismount(true)
 walker.position.set(988,J(988,77,4),77)
 safeSpot.copy(walker.position)
}
partsVillageReady=true
applyHomeStyle();equip()
action(GI('menu'),'Visit Spawn Village',visitVillage)
