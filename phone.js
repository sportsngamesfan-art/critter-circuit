{
 const style=document.createElement('style')
 style.textContent=`
 #bramble{pointer-events:auto;position:absolute;top:90px;left:0;background:#183f37;border:2px solid #c58b56;color:#ffdf9a;font:16px Race;min-width:0;padding:8px 12px}
 #sheet.wood{padding:9px;box-sizing:border-box;width:min(368px,96vw);max-height:96dvh;overflow:hidden;border:2px solid #4a2717;border-radius:36px;background:repeating-radial-gradient(ellipse 25px 240px at 10% 20%,#98532d,#c98749 4px,#814322 6px,#db9951 9px);box-shadow:inset 0 2px 3px #ffda93,0 6px #5d3522,0 15px 42px #041413a0}
 .wood section{height:min(565px,96dvh - 24px);box-sizing:border-box;padding:13px;overflow:auto;scrollbar-width:thin;background:radial-gradient(ellipse at 20% 0%,#3e8368,#123e37 54%,#0c2928);border:2px solid #482713;border-radius:27px;line-height:1.4}
 .wood header{position:sticky;top:-13px;z-index:1;background:#17493fec;padding:4px 6px;margin:-5px;border-radius:15px;display:flex;align-items:center;justify-content:space-between;font:23px Race;color:#ffe29b}
 .wood button,.wood a{font:15px Body;background:#256056;color:#fff7df;border:1px solid #b6f9ce36;min-width:0;margin:3px;padding:10px;border-radius:13px;display:inline-block}
 .wood button:hover,.wood button:focus-visible{background:#427860;color:white}
 .wood header button{min-width:44px;min-height:44px;text-align:center;font:20px Race;padding:6px 11px}
 .wood nav{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-top:15px}
 .wood nav button{background:transparent;box-shadow:none;margin:0;padding:6px 0;border:0;font:14px Body;text-align:center}
 .wood svg{display:block;width:30px;height:30px;margin:0 auto 6px;padding:11px;background:linear-gradient(140deg,#fff4,transparent),var(--tint);color:#133531;border-radius:18px 18px 18px 6px;box-shadow:0 0 15px #80fbb728,inset 0 -3px #0b321e25}
 .wood h3,.wood b{color:#ffdb92}
 .wood p{margin:12px 3px}
 .wood select{max-width:65%;font:16px Body}
 .wood img{width:100%;border-radius:14px;margin:20px 0}
 .wood nav button:hover{background:#bbffd015}
 .wood canvas{margin-bottom:10px}
 .wood section{overscroll-behavior:contain;touch-action:pan-y}
 .wood button{transform:none;max-width:100%;touch-action:manipulation}
 @media(max-height:510px) and (min-width:560px){
  #sheet.wood{width:min(670px,96vw)}
  .wood nav{grid-template-columns:repeat(6,1fr);margin-top:6px}
  .wood section{padding:9px 13px}
  .wood nav svg{width:26px;height:26px;padding:8px}
  .wood p{margin:6px 3px}
 }
 body:has(.wood[open]) :is(#pause,#shade,#help){visibility:hidden}
 `
 document.head.append(style)
 const apps={
  'World map':'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15m6-12v15',
  Messages:'M3 5h18v14H3z M3 6l9 7 9-7',
  Friends:'M12 20Q-2 10 5 5Q9 2 12 7Q15 2 19 5Q26 10 12 20Z',
  Missions:'M5 22V3l14 4-14 5',
  Camera:'M3 7h5l2-3h4l2 3h5v13H3z M16 13a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
  Garage:'M3 17v-6l3-6h12l3 6v6z M3 11h18M6 17v3m12-3v3M7 14h1m8 0h1',
  Races:'M4 21V4h16v11H4 M4 9h16M9 4v11m6-11v11',
  Journal:'M12 6Q7 3 3 5v14q4-2 9 1q5-3 9-1V5q-4-2-9 1v14',
  Weather:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0',
  'Fast travel':'M2 11L22 3l-8 19-3-9zM11 13L22 3',
  Food:'M3 11h18Q18 24 3 11zM8 8V4m4 4V2m4 6V4M8 20h8',
  Locker:'M3 8l5-4q4 5 8 0l5 4-2 4-3-1v9H8v-9l-3 1z'
 }
 let closing=false
 function closePhone(){
  if(!sheet.open||closing)return
  closing=true
  if(profile.still)return sheet.close()
  sheet.animate([{transform:'none'},{transform:'translateY(25%)',opacity:0}],{duration:145}).onfinish=()=>{if(closing&&sheet.open)sheet.close()}
 }
 function atlas(host){
  const chart=document.createElement('canvas'),ctx=chart.getContext('2d')
  chart.width=700;chart.height=330;host.append(chart)
  const player=activePoint(),paths=[pass,...island,crossing],pts=[player,...paths.flat()]
  const xs=pts.map(p=>p.x),zs=pts.map(p=>p.z),left=Math.min(...xs),top=Math.min(...zs)
  const w=656/(Math.max(...xs)-left),d=286/(Math.max(...zs)-top)
  const sx=p=>22+(p.x-left)*w,sz=p=>22+(p.z-top)*d
  paths.forEach((path,k)=>{
   ctx.beginPath()
   for(const p of path)ctx.lineTo(sx(p),sz(p))
   ctx.lineWidth=6;ctx.strokeStyle=k===region+1?'#ffca61':'#76bc9e';ctx.stroke()
  })
  ctx.fillStyle='#fff8df';ctx.font='26px Race'
  island.forEach((path,k)=>{const p=path[path.length>>1];ctx.fillText(k+1,sx(p)-7,sz(p)+6)})
  ctx.fillStyle='#ff6658';ctx.beginPath();ctx.arc(sx(player),sz(player),10,0,7);ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke()
 }
 function phonePage(page){
  const screen=document.createElement('section'),header=document.createElement('header'),host=document.createElement('div')
  sheet.replaceChildren(screen);screen.append(header,host)
  if(page)action(header,'‹',()=>phonePage()).setAttribute('aria-label','Home')
  header.append(page||'BramblePhone')
  action(header,'×',closePhone).setAttribute('aria-label','Close')
  const note=text=>{const p=document.createElement('p');p.textContent=text;host.append(p);return p}
  const time=new Date(Math.floor(weatherHour*60)*60000).toISOString().slice(11,16)
  const place=mission?(stepQuest<2?'Bell Key':stepQuest===2?'Causeway':'Ranger clearing'):regionName()
  if(!page){
   note(time+'   ·   '+place+'   ·   '+profile.xp+' XP')
   const grid=document.createElement('nav');host.append(grid)
   Object.entries(apps).forEach(([key,path],k)=>{
    const button=action(grid,key,()=>phonePage(key))
    button.style.setProperty('--tint',['#b8da77','#ffad78','#ffe08c','#8de4d8','#afc9ff'][k%5])
    button.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>')
   })
  }else if(page==='World map'){
   bayAtlas(host)
   action(host,'Regional race map',()=>{host.replaceChildren();atlas(host);routes.forEach((r,k)=>note((k+1)+'   '+r.name));action(host,'Bell Key map',()=>phonePage(page))})
  }else if(page==='Races'||page==='Fast travel'){
   const racing=page==='Races'
   if(gA)return note('Finish this race first.')
   note(racing?'Choose a sprint invitation.':'Travel to a region you have visited.')
   if(!racing)action(host,'Spawn Village · Cottage and auto shop',visitVillage)
   if(mission)note('Your story checkpoint is saved. Resume from Story mode.')
   routes.forEach((r,k)=>{
    if(racing||profile.visited.includes(k))action(host,r.name,()=>{
     sheet.close();mission=false;episode=-1;raceLevel=null;dismount(false);selectStage(k*3+1,racing)
    })
   })
  }else if(page==='Missions'){
   note('The bridge bell · '+tasks[profile.trail])
   note(profile.chapter===8?'The herd is home.':chapters[profile.chapter||0].slice(1,3).join(' · '))
   if(gA)note('Race checkpoints · '+gate+' / '+finish)
   else if(!mission)action(host,'Follow the bridge bell',()=>{sheet.close();episode=-1;beginTrail()})
  }else if(page==='Garage'){
   if(gA)return note('Finish the race to change your kart.')
   picker(host,'Kart',vehicles,'vehicle',equip)
   picker(host,'Driver',drivers,'driver',equip)
  }else if(page==='Locker'){
   action(host,'Original scarf',()=>{profile.jacket=false;wear();phonePage()})
   if(profile.trail===9)action(host,'Ranger jacket',()=>{profile.jacket=true;wear();phonePage()})
   else note('Return the bell to earn the ranger jacket.')
  }else if(page==='Weather'){
   note(time+' · '+place+' · '+(rainfall.value>.2?'Raining':'Dry'))
   picker(host,'Sky',['Midday','Golden hour','Twilight','Night','Day & night'],'sky',()=>{})
   picker(host,'Weather',['Clear','Rain','Showers'],'weather',()=>{})
  }else if(page==='Camera'){
   const image=document.createElement('img'),link=document.createElement('a')
   host.append(image,link);link.download='Bramble.jpg';link.textContent='Capturing…'
   window.capture=true
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!host.isConnected||!window.frame)return
    image.src=link.href=window.frame;link.textContent='Save photo'
   }))
   action(host,'Retake',()=>phonePage('Camera'))
  }else circleApp(page,host)
 }
 function openPhone(){
  if(sheet.open||closing||!v||cut||dueling())return
  SI('pause');sheet.removeAttribute('aria-labelledby');sheet.classList.remove('village-store','house-editor');sheet.classList.add('wood');phonePage();sheet.showModal()
  if(!profile.still)sheet.animate([{transform:'translateY(35%)',opacity:0},{transform:'none',opacity:1}],{duration:230,easing:'ease-out'})
  sheet.addEventListener('close',()=>{
   closing=false
   sheet.classList.remove('wood')
   if(!sheet.open)sheet.replaceChildren()
   if(m==='pause')SI('hud')
  },{once:true})
 }
 action(GI('hud'),'Phone · P',openPhone).id='bramble'
 sheet.addEventListener('cancel',ev=>{
  if(sheet.classList.contains('wood')){ev.preventDefault();closePhone()}
 })
 addEventListener('keydown',ev=>{
  if(ev.code!=='KeyP'||ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey)return
  if(sheet.classList.contains('wood'))closePhone()
  else if(v&&!sheet.open)openPhone()
  else return
  ev.preventDefault();ev.stopImmediatePropagation()
 },true)
}
