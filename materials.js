// Shared detail tiles. Color is encoded as sRGB, normals and ORM are linear.
const surfaceProfiles={
 bamboo:[0x8c9a54,.69,.26],bark:[0x86684b,.9,.7],moss:[0x63864b,.96,.43],
 stone:[0x68777b,.46,.65],sand:[0xd5b183,.88,.23],snow:[0xdcebef,.77,.18],
 mud:[0x665040,.55,.34],wood:[0xa87c50,.79,.52],foliage:[0x77a352,.83,.25],
 fabric:[0xbb9d83,.94,.24],metal:[0xa9acaa,.41,.24]
}
const surfaceTiles=new Map()
function surfaceTilePBR(name){
 if(surfaceTiles.has(name))return surfaceTiles.get(name)
 const [tint,rough,strength]=surfaceProfiles[name]
 const size=128,height=new Float32Array(size*size)
 const color=new Uint8Array(height.length*4),normal=color.slice(),orm=color.slice()
 const grain=/wood|bamboo|bark|fabric/.test(name)
 for(let z=0;z<size;z++)for(let x=0;x<size;x++){
  const u=x/size,v=z/size
  const weft=name==='fabric'?Math.sin(v*64*Math.PI)*.09:0
  height[z*size+x]=erodedNoise(u,v)+weft+(grain?.13*Math.sin(Math.PI*32*u+4*erodedNoise(u,v)):0)
 }
 const byte=value=>Math.round(qQ.clamp(value,0,255))
 const sample=(x,z)=>height[(z&127)*size+(x&127)]
 for(let z=0;z<size;z++)for(let x=0;x<size;x++){
  const h=sample(x,z),shade=.91+h*.47,i=(z*size+x)*4
  color.set([byte((tint>>>16)*shade),byte(((tint>>>8)&255)*shade),byte((tint&255)*shade),255],i)
  const dx=(sample(x-1,z)-sample(x+1,z))*strength*3
  const dy=(sample(x,z-1)-sample(x,z+1))*strength*3
  const len=Math.hypot(dx,dy,1)
  normal.set([byte(128+127*dx/len),byte(128+127*dy/len),byte(128+127/len),255],i)
  orm.set([byte(239+h*100),byte(255*(rough+h*.17)),name==='metal'?215:0,255],i)
 }
 const tile=[textureSun(color,size),textureSun(normal,size),textureSun(orm,size)]
 tile[0].colorSpace='srgb'
 surfaceTiles.set(name,tile)
 return tile
}
function applySurfacePBR(mesh,name){
 if(!mesh.geometry.attributes.uv||!surfaceProfiles[name])return false
 const mat=mesh.material
 const [albedo,normal,orm]=surfaceTilePBR(name)
 mat.map=albedo;mat.normalMap=normal
 mat.aoMap=mat.roughnessMap=mat.metalnessMap=orm
 mat.color.setHex(0xffffff);mat.roughness=1;mat.metalness=name==='metal'?1:0
 mat.aoMapIntensity=.65
 mat.needsUpdate=true
 return true
}

// World-space relief keeps pebble scale consistent across separate meshes and steep slopes.
let landscapeDetailTiles
function getLandscapeDetail(){
 if(landscapeDetailTiles)return landscapeDetailTiles
 const size=256,mask=size-1
 const height=new Float32Array(size*size),grain=height.slice()
 const normal=new Uint8Array(size*size*4),tone=normal.slice()
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,i=y*size+x
  const warpedU=u+.04*terrainNoise(u*4,v*4,4),warpedV=v+.04*terrainNoise(v*4-1.1,u*4+1.3,4)
  const feldspar=terrainNoise(warpedU*32,warpedV*32,32)
  const fine=terrainNoise(u*64,v*64,64)
  const chips=Math.max(0,fine+.04)
  grain[i]=erodedNoise(u,v)
  height[i]=grain[i]*.28+feldspar*.32+chips*chips*.85
 }
 const at=(x,y)=>height[(y&mask)*size+(x&mask)]
 const byte=x=>Math.round(qQ.clamp(x,0,255))
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,h=height[i]
  const sx=(at(x-1,y)-at(x+1,y))*7.4,sy=(at(x,y-1)-at(x,y+1))*7.4
  const inv=1/Math.hypot(sx,sy,1)
  normal.set([byte(127.5+127.5*sx*inv),byte(127.5+127.5*sy*inv),byte(127.5+127.5*inv),255],i*4)
  tone.set([byte(128+grain[i]*440),byte(118+h*620),byte(128+(h-grain[i]*.28)*700),255],i*4)
 }
 landscapeDetailTiles={heightDetail:{value:textureSun(normal,size)},toneDetail:{value:textureSun(tone,size)}}
 return landscapeDetailTiles
}
const landscapeProfiles={
 meadow:[.48,.87,.26],gravel:[.80,.96,.26],paving:[.58,.73,.19],
 sand:[.63,.63,.17],snow:[.45,.59,.12],rock:[.39,1.2,.29]
}
function landscapeProfile(mesh){
 const name=mesh.name,material=mesh.material?.name?.split('.')[0]
 if(/Foreshore/.test(name)||['eec680','e7ac68'].includes(material))return 'sand'
 if(material==='ffffff'||name==='Frost')return 'snow'
 if(material==='986344'||/Dusty sandstone road/.test(material))return 'gravel'
 if(/^55535a/.test(material))return 'paving'
 if(/Terrain/.test(name)||['699248','456942','b79a7b','86a745'].includes(material))return 'meadow'
 if(['d58a4d','483f45'].includes(material)||/Hills (637254|a9a176|8398b3|396442|718352|9b7562)/.test(material))return 'rock'
 return null
}
function applyLandscapeDetail(mesh,style=landscapeProfile(mesh)){
 const mat=mesh.material
 if(!mesh.isMesh||mesh.isInstancedMesh||!mat?.isMeshStandardMaterial||!style||mat.userData.landscapeDetail)return
 mat.userData.landscapeDetail=style
 const before=mat.onBeforeCompile
 const programKey=mat.customProgramCacheKey
 const key=programKey.call(mat)
 const [frequency,normalStrength,colorStrength]=landscapeProfiles[style]
 const shaderNumber=x=>x.toFixed(3)
 mat.customProgramCacheKey=()=>key+'|landscape:'+style
 mat.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer)
  Object.assign(shader.uniforms,getLandscapeDetail())
  shader.vertexShader='varying vec3 detailWorldPosition;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   detailWorldPosition=(modelMatrix*vec4(transformed,1.0)).xyz;`)
  shader.fragmentShader=`varying vec3 detailWorldPosition;
 uniform sampler2D heightDetail,toneDetail;
 `+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 detailN=normalize(cross(dFdx(detailWorldPosition),dFdy(detailWorldPosition)));
   vec3 detailWeight=pow(abs(detailN),vec3(5.0));
   detailWeight/=max(dot(detailWeight,vec3(1.0)),.0001);
   vec3 detailP=detailWorldPosition* ${shaderNumber(frequency)};
   vec2 detailGust=texture2D(toneDetail,detailWorldPosition.xz*.027).rb-.5;
   float detailMacro=texture2D(toneDetail,detailWorldPosition.xz*.013+detailGust*.19).r;
   detailP.xz+=detailGust*.29;
   vec3 detailX=texture2D(toneDetail,detailP.zy).rgb;
   vec3 detailY=texture2D(toneDetail,detailP.xz).rgb;
   vec3 detailZ=texture2D(toneDetail,detailP.xy).rgb;
   vec3 detailMix=detailX*detailWeight.x+detailY*detailWeight.y+detailZ*detailWeight.z;
   float detailTone=(detailMacro-.5)*.64+(detailMix.g-.45)*.90+(detailMix.b-.5)*.24;
   diffuseColor.rgb*=1.0+${shaderNumber(colorStrength)}*detailTone;
   ${style==='meadow'?`diffuseColor.rgb*=mix(vec3(.94,1.00,1.05),vec3(1.11,1.04,.91),smoothstep(.22,.74,detailMacro));`:''}
   `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+(detailMix.r-.48)*.18,0.05,1.0);
   `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec2 slopeX=texture2D(heightDetail,detailP.zy).rg*2.0-1.0;
   vec2 slopeY=texture2D(heightDetail,detailP.xz).rg*2.0-1.0;
   vec2 slopeZ=texture2D(heightDetail,detailP.xy).rg*2.0-1.0;
   vec3 detailSlope=vec3(0.0,slopeX.y,slopeX.x)*detailWeight.x+
     vec3(slopeY.x,0.0,slopeY.y)*detailWeight.y+
     vec3(slopeZ.x,slopeZ.y,0.0)*detailWeight.z;
   vec3 detailPerturbation=mat3(viewMatrix)*detailSlope;
   normal=normalize(normal+${shaderNumber(normalStrength)}*(detailPerturbation-normal*dot(normal,detailPerturbation)));
   `)
 }
 mat.needsUpdate=true
}

// Both the original map and dynamically loaded route chunks use the same dressing path.
const baseLandscapeDress=dress
dress=function(mesh){
 baseLandscapeDress(mesh)
 applyLandscapeDetail(mesh)
}
E.scene.traverse(node=>applyLandscapeDetail(node))
landmarks.traverse(node=>applyLandscapeDetail(node))
