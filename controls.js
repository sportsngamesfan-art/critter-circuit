// Reuse the original pad and the same bindings as physical keys.
let controlsFrame=()=>{},wheelSteering=0
if(navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches){
 document.documentElement.classList.add('touch')
 const hud=GI('hud'),phone=GI('bramble'),style=document.createElement('style')
 style.textContent=`
 .touch #hud{inset:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));--pad:clamp(46px,8vh,61px);--row:calc(2 * var(--pad) + 20px)}
 .touch #hud aside{display:grid;grid-template-columns:repeat(2,min(21%,82px)) 1fr repeat(2,min(21%,82px));grid-template-rows:repeat(2,var(--pad));gap:6px;pointer-events:none}
 .touch #hud button{touch-action:none;pointer-events:auto;user-select:none;transform:none;text-align:center;min-width:0;margin:0;line-height:1.1}
 .touch #hud aside button,.touch #padTools button{border:1px solid #fffbda55;border-radius:16px;background:#103d39eb;color:#fff4d7;padding:4px;font:16px Race}
 .touch #hud button[hidden]{display:none}
 .touch #padTools{position:absolute;inset:45px 0 auto;display:flex;gap:6px}
 .touch #hud #padTools button{position:static;height:44px;min-width:45px;padding:7px;font-size:14px}
 .touch #hud #padTools #bramble{color:#ffe7ab;border-color:#c78048}
 .touch #hud #padTools button:nth-last-child(2){margin-left:auto}
 .touch #hud aside button[data-code="KeyW"],.touch #hud aside button[data-code="KeyE"],.touch #hud aside button[data-code="Enter"],.touch #hud aside button.move{background:#ffcd61;color:#352810;border-color:#fff2c4}
 .touch #hud aside button[data-code="ShiftLeft"]{color:#7affe1}
 .touch #hud aside button.held{background:#d4ffb0;color:#183d32;box-shadow:0 0 13px #baff9b70}
 .touch #hud #task{box-sizing:border-box;width:max-content;max-width:95%;bottom:var(--row);padding:6px 12px;font-size:14px}
 .touch #hud #compass{left:50%;width:36vw;max-width:260px}
 .touch #hud #readout{padding:7px;font-size:14px;max-width:28vw}
 .touch body:has(#hud:not([hidden])) #sound{top:max(8px,env(safe-area-inset-top));margin:0;padding:9px}
 .touch #hud #event{top:94px;left:50%;transform:translateX(-50%);font-size:13px}
 .touch #hud #map{width:min(22vw,94px);bottom:calc(var(--row) + 54px)}
 .touch #hud #speed{font-size:19px;padding:7px;min-width:75px;bottom:calc(var(--row) + 54px)}
 .touch #hud #throwBtn{bottom:calc(var(--row) + 126px);padding:5px;font-size:14px}
 .touch #hud #throwBtn svg{height:33px}
 .touch #hud #toast{bottom:46%;font-size:18px;text-align:center}
 .touch #hud[data-scene] :is(#map,#compass,#event,#readout,#bramble,#touch-lights){display:none}
 .touch #hud[data-scene] #task{bottom:calc(var(--pad) + 12px)}
 @media(max-height:510px){
  .touch #hud #event,.touch #hud #map{display:none}
  .touch #hud #task{bottom:5px;max-width:calc(100% - 365px)}
  .touch #hud #speed{bottom:var(--row)}
  .touch #hud #throwBtn{left:0;right:auto;bottom:var(--row)}
  .touch #hud[data-scene] #task{bottom:calc(var(--pad) + 13px);max-width:94%}
 }
 @media(max-height:510px) and (max-width:530px){
  .touch #hud #task{bottom:var(--row);max-width:78%}
  .touch #hud #speed{display:none}
 }
 `
 document.head.append(style)
 const icons={
  left:'M14 5l-7 7 7 7',right:'M10 5l7 7-7 7',
  gas:'M5 15l7-7 7 7M5 21l7-7 7 7',
  brake:'M5 8h14M5 12h14M5 16h14',
  walk:'M13 5a2 2 0 1 0 0 .1M12 8l-3 5-4 1m7-6 3 4 4 1m-8-2 3 5-1 5m-3-7-3 6',
  back:'M5 12h14m-14 0 5-5m-5 5 5 5',
  jump:'M9 16l3-8 3 8m-8-3 5-6 5 6M5 20h14',
  drift:'M3 17c2-4 6 4 9 0s6-1 9-3M5 9l5-4 9 4-2 5H7z',
  boost:'M13 2 5 14h6l-1 8 9-12h-6z',
  door:'M3 21h18M6 21V4h11v17m-4-8h1',
  build:'m3 21 9-9m-2-6 3-3 7 7-3 3z',
  forge:'M3 8h18l-5 5h-3v4h4v3H7v-3h3v-4H7z',
  shop:'M4 9h16l-1-5H5zM5 9v11h14V9M10 20v-6h4v6',
  car:'M4 16v-5l2-5h12l2 5v5H4m0 0v3m16-3v3M4 11h16M7 14h1m8 0h1',
  phone:'M7 3h10v18H7zM11 18h2',
  quest:'M7 4h10v16H7zM10 8h4m-4 4h4m-4 4h4',
  light:'M4 7h6a5 5 0 0 1 0 10H4zM17 6l4-2m-4 8h5m-5 6 4 2',
  view:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  reset:'M4 10a8 8 0 1 1 1 7m-1-7V4m0 6h6',
  pause:'M9 5v14m6-14v14',
  next:'m8 5 8 7-8 7',
  sound:'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10',
  mute:'M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6'
 }
 function hudIcon(button,name,label){
  button.setAttribute('aria-label',label)
  button.title=label
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'
 }
 const wheel=document.createElement('button')
 wheel.type='button';wheel.id='touch-wheel';wheel.setAttribute('aria-label','Drag steering wheel')
 const rim=document.createElement('span');rim.className='wheel-rim';wheel.append(rim)
 pad.append(wheel)
 let wheelPointer=null,wheelStart=0
 function steerWheel(value){
  wheelSteering=value
  rim.style.transform='rotate('+(-value*95)+'deg)'
 }
 function releaseWheel(){
  wheelPointer=null;steerWheel(0)
 }
 wheel.onpointerdown=event=>{
  if(wheelPointer!==null||!v||foot||sheet.open)return
  event.preventDefault()
  wheelPointer=event.pointerId;wheelStart=event.clientX
  wheel.setPointerCapture(event.pointerId)
 }
 wheel.onpointermove=event=>{
  if(event.pointerId!==wheelPointer)return
  steerWheel(qQ.clamp((wheelStart-event.clientX)/46,-1,1))
 }
 wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=releaseWheel
 addEventListener('blur',releaseWheel)
 sheet.addEventListener('beforetoggle',releaseWheel)
 const toolsBar=document.createElement('div')
 toolsBar.id='padTools';hud.append(toolsBar)
 toolsBar.append(phone);phone.textContent='Phone'
 const [left,right,back,go,jump,boost,reset,pause]=pad.children
 const questToggle=action(toolsBar,'Quests',()=>{
  const open=hud.classList.toggle('quests-open')
  questToggle.setAttribute('aria-expanded',String(open))
 })
 questToggle.id='touch-quests';questToggle.setAttribute('aria-expanded','false')
 questToggle.setAttribute('aria-controls','touch-quest-list')
 questRows.id='touch-quest-list'
 back.id='touch-brake';go.id='touch-gas';jump.id='touch-drift';boost.id='touch-nitro'
 const lamp=action(toolsBar,'Lights',()=>{}),view=action(toolsBar,'View',()=>{}),use=action(pad,'Use',()=>{}),ret=action(pad,'Kart',()=>{})
 lamp.id='touch-lights'
 toolsBar.append(reset,pause)
 const held=new Map()
 function release(id){
  const input=held.get(id)
  if(!input)return
  held.delete(id)
  input.el.classList.remove('held')
  for(const code of input.codes){
   if(!Array.from(held.values()).some(item=>item.codes.includes(code)))aE.delete(code)
  }
 }
 function clearPad(){for(const id of held.keys())release(id)}
 addEventListener('blur',clearPad)
 sheet.addEventListener('beforetoggle',clearPad)
 function bind(el,code,col,row){
  el.dataset.code=code
  if(col)el.style.gridArea=row+' / '+col
  el.onpointerdown=ev=>{
   if(!v||sheet.open||el.hidden||ev.button!==0)return
   ev.preventDefault()
   const key=el.dataset.code
   const codes=key==='ShiftLeft'?['KeyW',key]:[key]
   el.setPointerCapture(ev.pointerId)
   held.set(ev.pointerId,{el,codes})
   el.classList.add('held')
   for(const code of codes)window.onkeydown(new KeyboardEvent('keydown',{code}))
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=ev=>release(ev.pointerId)
  el.oncontextmenu=ev=>ev.preventDefault()
 }
 bind(left,'KeyA',1,2);bind(right,'KeyD',2,2)
 bind(back,'KeyS',4,2);bind(go,'KeyW',5,2)
 bind(boost,'ShiftLeft',5,1);bind(jump,'Space',4,1)
 use.dataset.code='KeyE'
 use.style.gridArea='1 / 1'
 use.onclick=()=>{
  if(!v||sheet.open||use.hidden)return
  const code=use.dataset.code
  window.onkeydown(new KeyboardEvent('keydown',{code}))
  aE.delete(code)
 }
 bind(ret,'KeyB',2,1)
 bind(reset,'KeyR');bind(pause,'Escape');bind(view,'KeyV');bind(lamp,'KeyY')
 hudIcon(phone,'phone','Phone');hudIcon(questToggle,'quest','Quests')
 hudIcon(lamp,'light','Lights');hudIcon(reset,'reset','Reset');hudIcon(pause,'pause','Pause')
 hudIcon(left,'left','Turn left');hudIcon(right,'right','Turn right')
 const sound=GI('sound')
 const soundIcon=()=>hudIcon(sound,zs?'sound':'mute',zs?'Sound on':'Muted')
 soundIcon();sound.addEventListener('click',soundIcon)
 let state=''
 controlsFrame=()=>{
  const spar=dueling()&&!cut,scene=!!cut||spar
  lamp.hidden=foot||scene
  const next=[foot,gA,mission,stepQuest,cut,spar,hits,viewMode,insideBuilding?.kind,atBuildPlot()].join('/')
  if(state!==next){
   if(state&&(hud.hasAttribute('data-scene')!==scene||state.split('/')[0]!==String(foot)))clearPad()
   state=next;hud.toggleAttribute('data-scene',scene)
   hud.classList.toggle('driving',!foot&&!scene)
   wheel.hidden=foot||scene
   questToggle.hidden=gA||scene
   if(foot||scene)releaseWheel()
   for(const el of [back,go,boost,reset,view])el.hidden=scene
   left.hidden=right.hidden=scene||!foot
   ret.hidden=scene||!foot||mission
   hudIcon(ret,'car','Return to kart')
   jump.hidden=!!cut
   jump.classList.toggle('move',spar)
   jump.style.gridArea=spar?'2 / 1 / 3 / -1':'1 / 4'
   hudIcon(jump,spar?'next':foot?'jump':'drift',spar?cue()[1]:foot?'Jump':'Drift')
   hudIcon(boost,'boost',foot?'Run':'Nitro')
   hudIcon(go,foot?'walk':'gas',foot?'Walk':'Gas')
   hudIcon(back,foot?'back':'brake',foot?'Back':'Brake')
   use.hidden=spar||gA||mission&&stepQuest===4&&!cut
   use.style.gridArea=cut?'2 / 1 / 3 / -1':'1 / 1'
   use.dataset.code=cut?'Enter':'KeyE'
   const useLabel=cut?'Continue':!foot?'Exit':mission?(['Talk','Enter','','','','Talk','','','Ring','Locker'][stepQuest]||'Use'):insideBuilding===homeBuilding?'Decor':insideBuilding===autoShop?'Shop':insideBuilding===smithy?'Forge':atBuildPlot()?'Build':'Enter'
   hudIcon(use,cut?'next':useLabel==='Build'?'build':useLabel==='Forge'?'forge':useLabel==='Shop'?'shop':'door',useLabel)
   view.disabled=forgeRace
   hudIcon(view,'view',['Change view','First person','Orbit'][viewMode])
  }
  if(cut)heroBar.textContent=dialogue[cut-1]
  else if(spar)heroBar.textContent=tasks[stepQuest]+'   '+(hits+1)+' / 3'
  else if(!mission)heroBar.hidden=true
  else heroBar.textContent=heroBar.textContent.replace(/\s*·\s*(H journal|Space|E|L locker)\s*/g,'')
 }
}
