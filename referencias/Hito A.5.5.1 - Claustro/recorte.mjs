import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const dir=import.meta.dirname+'/', mode=process.argv[2]||'propuesta'
const req=createRequire(process.cwd()+'/package.json'),{chromium}=req('playwright-core'),{createServer}=await import(pathToFileURL(req.resolve('vite').replace('index.cjs','dist/node/index.js')))
const server=await createServer({plugins:[{name:'muestra',enforce:'pre',transform(s,id){
if(mode==='antes'&&/\/(AbbeyScene|C3Art|C3Materials)\.ts$/.test(id))return execFileSync('git',['show','HEAD:src/game/'+id.split('/').pop()],{encoding:'utf8'})
if(id.endsWith('/main.ts'))return s+'\nwindow.abbey=abbeyScene;'
}}],server:{host:'127.0.0.1',port:0,hmr:false}})
await server.listen()
const browser=await chromium.launch({channel:'chrome'}),p=await browser.newPage({viewport:{width:1366,height:768}})
p.on('pageerror',e=>console.log(e.message))
try{
await p.goto('http://127.0.0.1:'+server.httpServer.address().port)
await p.locator('#btn-title-new').click({timeout:8000});let start=Date.now();await p.waitForFunction(()=>window.abbey?.playerSprite)
console.log('inicio',Date.now()-start)
await p.addStyleTag({content:'body *:not(canvas):not(:has(canvas)),#left-hud-stack,#zone-banner{visibility:hidden!important}'})
console.log(await p.evaluate(()=>{
 const s=abbey,f=s.getFloorState(0),player=s.playerSprite
 let frames=0,worst=0,hits=0,crossed=0
 const spans=f.occludables.filter(i=>i.sprite.texture.key.startsWith('c3_c3-arcade_')&&i.sprite.displayOriginY>i.sprite.height)
 const seen=new Set()
 function sample(){
  s.syncPlayerSprite();s.updateOcclusion(.025);frames++
  for(let [sprite,cut] of s.cutaway.active){
    if(sprite.depth<player.depth||!cut.original.key.startsWith('c3_c3-'))continue
    let x=Math.round(player.x-sprite.x+sprite.displayOriginX),y=Math.round(player.y-sprite.y+sprite.displayOriginY)
    for(let dx of [-5,0,5])for(let dy of [-28,-15,0]){
      if(!cut.original.context.getImageData(x+dx,y+dy,1,1).data[3])continue
      hits++
      seen.add(sprite);worst=Math.max(worst,cut.canvas.context.getImageData(x+dx,y+dy,1,1).data[3])
    }
  }
 }
 for(let slot of [2,5]){
  s.setLiturgicalSlot(slot,false,true,true)
  for(let {gx,gy} of spans){
   const point=d=>[21.5,29.5].includes(gy)?{gx,gy:gy+d}:{gx:gx+d,gy}
   let start=point(-1);s.switchFloor(0,start.gx,start.gy,false)
   for(let d of [1,-1]){
    s.activePath=[point(0),point(d)]
    for(let i=0;i<80&&s.activePath.length;i++){s.updateMovement(.025,25);sample()}
    if(s.activePath.length)throw Error('bloqueo')
    crossed++
   }
  }
 }
 s.switchFloor(1,27.5,4.5,false);sample()
 return {frames,worst,hits,crossed,affected:seen.size,restored:[...seen].every(a=>a.texture.key.startsWith('c3_c3-'))}
}))
}finally{await browser.close();await server.close()}
