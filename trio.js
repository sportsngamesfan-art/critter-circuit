// A saved species travels with the same rig when the player leaves the kart.
{
 const roster=[
  {id:'red-panda',name:'Red panda',fur:'#c76a3e',ink:'#543b37',paper:'#f4c891'},
  {id:'mouse',name:'Mouse',fur:'#a6a3a7',ink:'#504957',paper:'#c9d5dd'},
  {id:'panda',name:'Panda',fur:'#f2ebd5',ink:'#2d4240',paper:'#c1d6a9'}
 ]
 const selector=document.createElement('dialog')
 selector.id='species-picker'
 selector.setAttribute('aria-labelledby','species-title')
 const css=document.createElement('style')
 css.textContent=`
 #species-picker{box-sizing:border-box;color:#303f36;background:#f3edda;border:1px solid #574b37;border-radius:24px;width:min(820px,94vw);max-height:94dvh;padding:clamp(14px,3vw,32px);box-shadow:0 15px 65px #182b26aa;font-family:system-ui,sans-serif}
 #species-picker::backdrop{background:#122b2ce0;backdrop-filter:blur(7px)}
 #species-title{font:clamp(22px,4.3vw,42px)/1.1 Georgia,serif;text-align:center;color:#293a32;margin:0 0 .6em}
 #species-roster{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(4px,1.5vw,14px)}
 #species-roster button{color:#293a32;background:var(--paper);border:2px solid transparent;border-radius:60% 60% 14px 14px/28% 28% 14px 14px;padding:5% 2% 8%;display:grid;place-items:center;font:bold clamp(14px,2.4vw,23px)/1.15 Georgia,serif;box-shadow:none;letter-spacing:0;text-transform:none;cursor:pointer}
 #species-roster button:hover,#species-roster button:focus-visible{border-color:#3b5b42;background-color:color-mix(in srgb,var(--paper) 80%,white)}
 #species-roster svg{width:100%;height:min(34vh,215px);display:block}
 `
 document.head.append(css)
 const title=document.createElement('h2');title.id='species-title';title.textContent='Choose your character'
 const cards=document.createElement('div');cards.id='species-roster'
 selector.append(title,cards);document.body.append(selector)
 function portrait({id,fur,ink}){
  const mouse=id==='mouse',panda=id==='panda'
  const ears=id==='red-panda'?'<path d="M39 71 Q32 52 34 34 Q52 33 61 51 M99 51 Q110 32 125 32 Q130 51 121 71" fill="#ba6135"/><path d="m40 43 13 10-12 6m80-16-13 10 12 6" fill="#f9e6c3" stroke="none"/>':
   [-1,1].map(s=>'<g transform="translate('+ (80+36*s)+' 50)"><circle r="'+(mouse?22:18)+'" fill="'+(mouse?fur:ink)+'"/><circle r="'+(mouse?15:8)+'" fill="'+(mouse?'#e6b6ac':'#55615a')+'" stroke="none"/></g>').join('')
  return '<svg aria-hidden="true" viewBox="0 0 160 193"><ellipse cx="80" cy="178" rx="45" ry="5" fill="'+ink+'" opacity=".14"/><g stroke="'+ink+'" stroke-width="2.8" stroke-linejoin="round">'+
   (mouse?'<path d="M98 153 Q149 166 132 134 Q125 122 133 119" fill="none" stroke="#ad7c78" stroke-width="5"/>':'')+
   '<path d="M62 151q-12 9-14 22 9 8 25-8m17-11q17 4 19 18-10 7-23-6" fill="'+ink+'"/><path d="M78 100c-32 1-49 69-2 69 46 0 41-65 2-69z" fill="'+fur+'"/>'+
   '<path d="M60 119q-10 1-14 17m55-17q9 5 12 17" fill="none" stroke-width="9" stroke-linecap="round"/>'+ears+
   '<path d="M80 43c-24 0-43 18-44 41-1 26 20 35 44 35s46-11 45-34c-1-26-21-42-45-42z" fill="'+fur+'"/>'+
   (panda?'<g fill="'+ink+'"><ellipse cx="60" cy="82" rx="13" ry="18" transform="rotate(18 60 82)"/><ellipse cx="101" cy="82" rx="13" ry="18" transform="rotate(-18 101 82)"/></g>':mouse?'':'<path d="m42 82 22 11-12 7m66-18-22 11 12 7" fill="#fff0d3" stroke="none"/>')+
   '<g fill="#252d28"><ellipse cx="62" cy="80" rx="4" ry="6"/><ellipse cx="98" cy="80" rx="4" ry="6"/></g><g fill="white" stroke="none"><circle cx="61" cy="78" r="2.2"/><circle cx="97" cy="78" r="2.2"/></g><path d="M75 94q5-4 10 0l-5 5z" fill="'+ink+'"/>'+
   (mouse?'<path d="M68 101q11 21 24 0z" fill="#744348"/><path d="M76 103h8v5h-8z" fill="white" stroke="none"/>':'<path d="M67 101q12 12 26 0" fill="none" stroke-linecap="round"/>')+
   '</g></svg>'
 }
 const special=[new lg(),new lg()]
 for(const [i,group] of special.entries()){
  head.add(group)
  for(const sign of [-1,1]){
   shape(group,i?0x242a27:0x939099,sign*(i?.218:.247),.357,.036,i?.126:.16,i?.132:.173,.081)
   if(!i)shape(group,0xdca8a3,sign*.247,.361,-.022,.112,.121,.034)
   else shape(group,0x292b29,sign*.129,.207,-.196,.096,.108,.049).rotation.z=sign*.23
  }
 }
 const originals=[]
 o.scene.traverse(node=>{
  const mat=node.material
  if(!mat||!mat.color||!/Rust|Copper|Cinnamon|Dark chocolate|Ivory cheek|Cream soft|Pale tail/i.test(mat.name))return
  const clone=mat.clone()
  node.material=clone
  originals.push([clone,clone.color.clone(),clone.map])
 })
 const tail=o.scene.getObjectByName('Tail'),originalTail=tail.scale.clone()
 const playerCoats=coats.filter(c=>c.motion.car===G).map(({fiber})=>({
  geometry:fiber.geometry,original:fiber.geometry.attributes.color,
  recolored:fiber.geometry.attributes.color.clone()
 }))
 function applyTrio(){
  const mouse=profile.species==='mouse',panda=profile.species==='panda'
  special[0].visible=mouse;special[1].visible=panda
  equip()
  for(const [mat,base,map] of originals){
   if(!mouse&&!panda)continue
   const dark=/Dark chocolate/.test(mat.name)
   const light=/Ivory|Cream|Pale tail/.test(mat.name)
   mat.map=null
   mat.color.setHex(mouse?(dark?0x58565d:light?0xe4d9cd:0xa5a1a4):(dark?0x242826:light?0xf4efe1:0xe4dfcc))
  }
  for(const {geometry,original,recolored} of playerCoats){
   if(mouse||panda){
    for(let i=0;i<original.count;i++){
     const l=.23*original.getX(i)+.68*original.getY(i)+.09*original.getZ(i)
     const value=mouse?.23+.3*l:.52+.42*l
     recolored.setXYZ(i,value,mouse?value*.96:value,mouse?value*1.01:value*.9)
    }
    recolored.needsUpdate=true
   }
   geometry.setAttribute('color',mouse||panda?recolored:original)
  }
  for(const ear of ears)ear.visible=!mouse&&!panda&&!profile.driver
  if(mouse||panda)for(const obj of parts)if(obj.name.startsWith('Face'))obj.visible=false
  tail.scale.copy(originalTail)
  if(mouse)tail.scale.set(.22,.42,1.16)
  if(panda)tail.scale.set(.48,.5,.30)
 }
 function choose(id){
  for(const [mat,color,map] of originals){mat.color.copy(color);mat.map=map}
  profile.species=id;save();applyTrio();selector.close()
 }
 for(const data of roster){
  const button=document.createElement('button')
  button.dataset.species=data.id;button.style.setProperty('--paper',data.paper)
  button.innerHTML=portrait(data)
  button.append(document.createTextNode(data.name))
  button.onclick=()=>choose(data.id);cards.append(button)
 }
 selector.addEventListener('cancel',ev=>{if(!profile.species)ev.preventDefault()})
 action(GI('garage'),'Choose character',()=>selector.showModal())
 document.addEventListener('change',()=>{if(profile.species==='mouse'||profile.species==='panda')applyTrio()})
 if(roster.some(d=>d.id===profile.species))applyTrio()
 else selector.showModal()
}
