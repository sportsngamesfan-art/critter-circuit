import {readFileSync as read,writeFileSync as write} from 'node:fs'
const file=name=>read(name,'utf8')
const game=file('game.js').replace(/\/\*include (\w+)\*\//g,(_,name)=>file(name+'.js'))
write('public/engine.js',file('vendor/jolt.js')+';\n'+file('runtime.txt').replace('/*SYSTEMS*/',()=>file('audio.js')+'\n'+game))
