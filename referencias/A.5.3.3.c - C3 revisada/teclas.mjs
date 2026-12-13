import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
const req=createRequire(process.cwd()+'/package.json'),{chromium}=req('playwright-core'),dir=import.meta.dirname
const browser=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']})
const page=await browser.newPage({viewport:{width:1366,height:768}})
const ev=(f,x)=>page.evaluate(f,x),sleep=t=>page.waitForTimeout(t)
page.on('pageerror',e=>console.log(e.message,e.stack.slice(0,240)))
page.on('console',m=>{if(m.type()!=='log')console.log(m.text().slice(0,100))})
const shot=async n=>{await sleep(210);await page.screenshot({path:dir+'/Capturas/'+n+'.png'})}
try{
await page.goto(new URL('Probar.html',import.meta.url).href)
await page.waitForFunction(()=>window.lab?.ready,null,{timeout:4500})
let k=s=>page.keyboard.press(s),check=async(f,n)=>{let o=await ev(f);console.log(n,o);if(!o)throw Error(n)},set=async p=>ev(([i,x,y])=>void Object.assign(lab,{i,x,y}),p)
await k('F1');await check(()=>!document.querySelector('aside').hidden,'Panel')
await page.click('#pause');await page.click('#routes');await page.click('#vision');await page.click('#solid');await shot('11')
await k('F1');await k('m');await shot('12');await k('m')
await set([1,2,5]);await k('e');await check(()=>lab.door.get('1,2,6')>lab.t,'Abrir');await k('e');await check(()=>!lab.door.has('1,2,6'),'Cerrar')
await page.keyboard.down('s');await sleep(760);await page.keyboard.up('s');await check(()=>lab.y>7&&lab.y<9.5,'Cruzar')
await set([1,3,5]);await page.keyboard.down('s');await sleep(380);await page.keyboard.up('s');await check(()=>lab.y<=5.24,'Pared')
for(let [a,b]of labLinks())for(let [u,v]of [[a,b],[b,a]]){await set(u);await k('e');if(await ev(()=>lab.i)!==v[0])throw Error('Escalera')}
function labLinks(){return [[[0,14,13],[1,14,13]],[[1,16,13],[2,16,13]],[[0,39,13],[1,39,13]]]}
console.log('6 transiciones OK')
await set([0,63,52]);await ev(()=>lab.door.clear());await k('e');await check(()=>!lab.door.has('0,63,53'),'Cerrojo')
await set([0,63,54]);await k('e');await check(()=>lab.door.has('0,64,53'),'Pestillo interior')
await set([1,3,8]);await ev(()=>{Object.assign(lab.bots[0],{x:2,y:8,dx:1,dy:0});lab.susp=0});await sleep(1680);await check(()=>lab.susp===100,'Detección')
await set([1,2,5]);await check(()=>!lab.sees({...lab.bots[0],dx:0,dy:-1},2,5),'Oclusión por puerta')
await ev(()=>{lab.door.clear();lab.pause=false;Object.assign(lab.bots[3],{x:63,y:50,k:0})})
await page.waitForFunction(()=>lab.door.get('0,63,53')>lab.t,null,{timeout:4200});console.log('Paso bibliotecario OK')
}finally{await browser.close()}

