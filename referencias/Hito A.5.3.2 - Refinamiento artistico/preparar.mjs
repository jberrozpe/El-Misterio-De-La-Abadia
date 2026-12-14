import {createRequire} from 'node:module'
import {readFileSync as read} from 'node:fs'
const req=createRequire(process.cwd()+'/package.json'),dir=import.meta.dirname
const es=req('esbuild')
const get=f=>read(process.cwd()+'/src/game/'+f+'.ts','utf8')
const art=read(dir+'/Materiales.ts','utf8').replace('portal = false','portal = false, height = 84').replace('z < 84;','z < height;').replace('let y = Math.floor(back / 2); y <= base - 84','let y = Math.floor(back / 2)+(84-height); y <= base - height').replace('y === base - 84','y === base - height').replace('if (portal) {','if (height < 50 && portal) {block(0,7,5,25);block(27,7,32,25);return} if (portal) {').replace('if (gx === 3 && gy === 0)','if (!window.lab.alt && gx === 3 && gy === 0)').replace('const r = mod(t - 16, 160);','const span = 32*((dark?window.lab.h:window.lab.w)+1);const r=mod(t-16,span);').replace('160 - r','span - r')+'\nexport { joinery,shutter };'
await es.build({entryPoints:[dir+'/estudio.js'],outfile:dir+'/muestra.js',bundle:true,plugins:[{name:'ensayo',setup(b){
 b.onResolve({filter:/^(factory|\.\/PilotArt|art|phaser)$/},a=>({path:a.path==='./PilotArt'?'art':a.path,namespace:'m'}))
 b.onLoad({filter:/.*/,namespace:'m'},({path})=>({loader:'ts',contents:path==='art'?art:path==='phaser'?'export default window.Phaser':get('PixelArtFactory')}))
}}],define:{ATLAS:JSON.stringify('data:image/png;base64,'+read(dir+'/Muebles.png').toString('base64')),PARAM:JSON.stringify(req('./data/gameplay.json').player),LIGHT:JSON.stringify(req('./data/lighting.json').slots),NOTE:JSON.stringify(req('./data/pistas.json').inspectables[0].summary)}})




