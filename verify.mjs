import {readFileSync as read,readdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const noise=runInNewContext(read('terrain.js','utf8')+';erodedNoise')
for(let k=0;k<100;k++){
 const t=k/100
 assert(Math.abs(noise(0,t)-noise(1,t))<1e-7&&Math.abs(noise(t,0)-noise(t,1))<1e-7)
}
const assets={}
for(const name of readdirSync('dist/assets')){
 const file='assets/'+name,data=read('dist/'+file)
 if(name.endsWith('.glb'))assert(data.toString('ascii',0,4)==='glTF'&&data.readUInt32LE(8)===data.length)
 if(name.endsWith('.json'))JSON.parse(data)
 assets[file]=createHash('sha256').update(data).digest('hex')
}
for(const file of read('public/engine.js','utf8').matchAll(/assets\/[a-z0-9]+\.(?:glb|bin|json|mp3)/gi))assert(assets[file[0]],file[0])
writeFileSync('dist/assets.json',JSON.stringify(assets,null,2))
