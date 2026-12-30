import{readFileSync as read,writeFileSync as write,readdirSync}from'node:fs'
const assets={}
for(const file of readdirSync('public/assets')){
const type=file.endsWith('json')?'application/json':file.endsWith('mp3')?'audio/mpeg':'model/gltf-binary'
assets['assets/'+file]='data:'+type+';base64,'+read('public/assets/'+file).toString('base64')
}
const html=read('index.html','utf8').replace(/<link[^>]+style.css[^>]*>/,'<style>'+read('style.css','utf8')+'</style>').replace(/<script defer[^>]+><\/script>/,()=>'<script>window.bundled='+JSON.stringify(assets)+'</script><script>'+read('public/engine.js','utf8')+'</script>')
write('Bramble-Island.html',html)
