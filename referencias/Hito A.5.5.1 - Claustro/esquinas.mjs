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
for(let n of ['norte','este','oeste','sur'])for(let h of ['Sexta','Maitines'])for(let z of [2,3,4]){
if(mode==='vista'&&(z!==4||h!=='Sexta')) continue
let [x,y]={galeria:[44,30],fuente:[46,25],paso:[43,21],esquina:[39,20],norte:[39,18],este:[47,20],oeste:[39,26],sur:[49,26]}[n]
await p.evaluate(([x,y,h,z])=>{let s=abbey;s.setShowLabels(false);s.setLiturgicalSlot(h==='Sexta'?2:5,false,true,true);s.autoAdvance=false;s.setShowVision?.(false);s.changeZoom(z-2-s.cameraLevel);s.switchFloor(0,x+.5,y+.5,false);if(s.lanternOn!==(h==='Maitines'))s.toggleLantern()},[x,y,h,z])
await p.waitForTimeout(z===2?1250:500);if(await p.evaluate(()=>abbey.cameras.main.zoom)!==z)throw Error('zoom '+z);let [cx,cy,on,slot]=await p.evaluate(()=>[abbey.playerGx,abbey.playerGy,abbey.lanternOn,abbey.slotIndex]);if(cx!==x+.5||cy!==y+.5||on!==(h==='Maitines')||slot!==(on?5:2))throw Error(JSON.stringify({n,h,z,cx,cy,on,slot})); await p.screenshot({path:dir+mode+n+h+z+'.png'})
}
if(false)console.log(await p.evaluate(async()=>{let s=abbey,out=[]
for(let h of [2,5])for(let z of [0,1,2]){
s.changeZoom(z-s.cameraLevel);s.setLiturgicalSlot(h,false,true,true);if(s.lanternOn!==(h===5))s.toggleLantern()
s.switchFloor(0,43.5,20.5,false);let a=performance.now(),b=a,t=[]
while(b-a<4500){await new Promise(requestAnimationFrame);let c=performance.now();t.push(c-b);b=c;s.playerGy=20.5+4*(b-a)/4500}
out.push([h,z+2,Math.round(1000*t.length/(b-a)),Math.round(t.sort((x,y)=>x-y)[Math.floor(t.length*.95)])])}
return out
}))
}finally{await browser.close();await server.close()}


