profile.weather??=0
if(!profile.clockV1){if(profile.sky===1)profile.sky=4;profile.clockV1=true}
let weatherHour=16.5,weatherGold=1,cycleHour=16.5,rainGain
const weatherSun=new sC(),rainfall={value:0},wetness={value:0},darkness={value:0},lampOrigin={value:new sC()},lampGlow={value:0},lampDir={value:new sC()},skyFill=Q.children.find(obj=>obj.isHemisphereLight)
function weatherSetup(){
 picker(sheet,'Motion blur',['Off','Light','Fast'],'streak',()=>{})
 picker(sheet,'Time',['Midday','Golden hour','Twilight','Night','Day & night'],'sky',()=>{})
 picker(sheet,'Weather',['Clear','Rain','Showers'],'weather',()=>{})
}
const climate={cloudMap:{value:flows},cloudGold:golden,rainfall,wetness,darkness,lampOrigin,lampDir,lampGlow,rainClock:clockSun}
Object.assign(a.material.uniforms,climate)
a.material.fragmentShader='uniform float darkness,rainfall,rainClock,cloudGold;uniform sampler2D cloudMap;\n'+a.material.fragmentShader.replace('#include <tonemapping_fragment>',`
 vec2 starCoord=direction.xy*330.+direction.z*50.;
 float stars=step(.995,fract(sin(dot(floor(starCoord),vec2(23.31,78.23)))*2391.41))*(1.-smoothstep(.04,.38,length(fract(starCoord)-.5)));
 vec3 dusk=mix(vec3(.091,.135,.27),vec3(.003,.009,.043),smoothstep(-.07,.46,direction.y));
 gl_FragColor.rgb=mix(gl_FragColor.rgb,dusk+stars*smoothstep(.03,.16,direction.y),darkness);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(.29,.39,.51),vec3(.028,.042,.08),darkness),rainfall*.85);
 if(direction.y>.02){
  float transmission=1.;
  vec3 scatter=vec3(0.);
  for(int layer=0;layer<9;layer++){
   float h=(float(layer)+.5)/9.;
   vec3 pos=direction*((1.+h*.33)/direction.y);
   vec2 uv=pos.xz*.056+vec2(rainClock*.001,h*.011);
   uv+=(texture2D(cloudMap,uv*.57).rg-.5)*.088;
   float field=texture2D(cloudMap,uv).r+.33*texture2D(cloudMap,uv*3.4).r;
   float density=.39*smoothstep(.66,.86,field-.46*abs(h-.5)+rainfall*.14);
   vec3 color=mix(vec3(.45,.53,.65),vec3(1.7,1.61,1.46),h)*mix(vec3(1.),vec3(1.,.79,.57),cloudGold);
   scatter+=color*transmission*density*(1.-darkness*.94)*(1.-rainfall*.68);
   transmission*=1.-density;
  }
  gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*transmission+scatter,smoothstep(.03,.19,direction.y));
 }
 #include <tonemapping_fragment>`)
a.material.needsUpdate=true
function roadWeather(obj){
 if(!obj.isMesh||!(/Road/i.test(obj.name)||/55535a|986344/.test(obj.material.name)))return
 const mat=obj.material,patch=mat.onBeforeCompile
 if(mat.userData.weather||!mat.userData.dressed)return
 mat.userData.weather=true
 const previousKey=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>previousKey+(obj.name==='Road'?'|passRain':'|asphaltRain')
 mat.onBeforeCompile=sh=>{
 patch(sh);Object.assign(sh.uniforms,climate)
 sh.fragmentShader='uniform float rainfall,wetness,darkness,rainClock,lampGlow;uniform vec3 lampOrigin,lampDir;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 vec2 lane=meadowP.xz;
 float pool=wetness*smoothstep(.75,.89,texture2D(aoMap,lane*.018).b+.09*sin(lane.x*1.4+sin(lane.y))+.045*cos(lane.y*2.1));
 roughnessFactor=mix(roughnessFactor,.09,wetness*.32+pool*.68);
 diffuseColor.rgb*=1.-wetness*.32-pool*.32;
 `).replace('#include <opaque_fragment>',`
 vec2 cell=lane*1.9;
 float phase=fract(rainClock*1.8+fract(sin(dot(floor(cell),vec2(21.1,7.31)))*3487.));
 float ripple=sin((length(fract(cell)-.5)-phase*.55)*49.)*(1.-phase)*(1.-smoothstep(.25,.5,length(fract(cell)-.5)));
 outgoingLight+=pool*mix(vec3(.23,.36,.48),vec3(.035,.06,.12),darkness)*(.72+rainfall*ripple*.68);
 vec3 off=meadowP-lampOrigin;
 float along=dot(off,lampDir);
 float lateral=abs(dot(off.xz,vec2(lampDir.z,-lampDir.x)));
 float cone=1.-smoothstep(.1,.65+max(along,0.)*.29,abs(lateral-.63));
 outgoingLight+=vec3(1.,.86,.57)*cone*smoothstep(.6,2.2,along)*(1.-smoothstep(3.,17.,along))*lampGlow*(.21+.28*pool);
 #include <opaque_fragment>`)
 }
 mat.needsUpdate=true
}
E.scene.traverse(roadWeather)
const streaks=new Ig()
streaks.setAttribute('position',attribSun(Array.from({length:8400},noiseSun)))
const drops=new bE(streaks,new ug({transparent:true,depthWrite:false,uniforms:climate,vertexShader:`
 uniform float rainClock;varying float fade;
 void main(){
 vec3 p=mod(position*vec3(32.,17.,32.)+rainClock*vec3(2.,-17.,.8),vec3(32.,17.,32.))-vec3(16.,7.,16.);
 vec4 eye=viewMatrix*vec4(cameraPosition+p,1.);
 gl_Position=projectionMatrix*eye;gl_PointSize=clamp(132./max(1.,-eye.z),3.,29.);
 fade=smoothstep(.8,3.,-eye.z)*(1.-smoothstep(10.,16.,-eye.z));
 }`,fragmentShader:`
 uniform float rainfall;varying float fade;
 void main(){vec2 d=gl_PointCoord-.5;float alpha=(1.-smoothstep(.01,.082,abs(d.x-d.y*.14)))*(1.-abs(d.y)*2.);
 gl_FragColor=vec4(.72,.86,1.,alpha*fade*rainfall*.62);}`}))
drops.frustumCulled=false;Q.add(drops)
function weatherFrame(seconds,dt){
 for(const chunk of chunks)if(chunk.dressed&&!chunk.wetReady){chunk.model.traverse(roadWeather);chunk.wetReady=true}
 if(profile.sky===4&&m!=='pause')cycleHour=(cycleHour+dt*.1)%24
 weatherHour=[12,16.5,18.12,0,cycleHour][profile.sky]
 const elevation=Math.cos((weatherHour-12)*Math.PI/12),night=1-qQ.smoothstep(elevation,-.22,.085)
 const target=profile.weather===1?1:profile.weather===2?qQ.smoothstep(Math.cos(seconds*.083),-.3,.5):0
 rainfall.value+=(target-rainfall.value)*Math.min(1,dt*2.6)
 wetness.value+=(target-wetness.value)*Math.min(1,dt*(target>.5?.64:.093))
 const rain=rainfall.value
 darkness.value=night;weatherGold=(1-night)*(1-rain)*(1-qQ.smoothstep(elevation,.38,.68))
 drops.visible=rain>.01
 weatherSun.set(40,Math.max(8,48*Math.abs(elevation)),-28)
 K.sunPosition.value.set(40,elevation*48,-28).normalize()
 F.intensity=(2.2-night*1.52)*(1-rain*.64)
 F.color.set(0xfff7e9).lerp(new uA(0xffac69),weatherGold).lerp(new uA(0x87aaff),night)
 if(skyFill){
  skyFill.intensity=1.1-night*.62+weatherGold*.19
  skyFill.groundColor.set(0x928362).lerp(new uA(0xffb475),weatherGold)
  skyFill.color.set(0xc5defc)
 }
 Q.environmentIntensity=.36-night*.19
 Q.fog.color.set(0xcbe6e2).lerp(new uA(0xffcc98),weatherGold).lerp(new uA(0x8499ae),rain).lerp(new uA(0x24345a),night)
 Q.fog.density+=rain*.005
 I.toneMappingExposure=1.05-night*.21
 if(Gg&&!rainGain){
 const noise=Gg.createBufferSource(),filter=Gg.createBiquadFilter()
 noise.buffer=Gg.createBuffer(1,Gg.sampleRate*2,Gg.sampleRate)
 noise.buffer.getChannelData(0).forEach((_,k,buf)=>buf[k]=Math.random()*2-1)
 noise.loop=true;filter.type='bandpass';filter.frequency.value=3300;filter.Q.value=.72
 rainGain=Gg.createGain();rainGain.gain.value=0
 noise.connect(filter).connect(rainGain).connect(Gg.destination);noise.start()
 }
 if(rainGain)rainGain.gain.setTargetAtTime(rain*.084,Gg.currentTime,.15)
}
