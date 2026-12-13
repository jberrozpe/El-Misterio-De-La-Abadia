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
let results=[]
for(let [a,b,m]of [['Celda del novicio','Iglesia',1],['Celda del novicio','Sala del coro',0],['Celda del novicio','Scriptorium',1],['Celda del novicio','Scriptorium',2],['Celda · Iluminador','Scriptorium',1],['Celda · Iluminador','Scriptorium',2],['Scriptorium','Plano de M2',0],['Plano de M2','Tratado de M2',0],['Sala del coro','Despacho del Prior',0],['Galería oriental','Galería residencial',0]]){
 await ev(([a,b,m])=>{lab.jump(a);document.querySelector('#pass').checked=b==='Tratado de M2';lab.go(lab.M.pts[b],m)},[a,b,m])
 await page.waitForFunction(()=>!lab.route)
 let r=await ev(b=>{if(lab.tests.at(-1)?.end.join()!==lab.M.pts[b].join())throw Error('No llegó a '+b+' '+[lab.i,lab.x,lab.y]);return lab.tests.at(-1)},b)
 results.push({a,b,m,...r});console.log(b,r.losas,r.real,r.cross,r.max);writeFileSync(dir+'/medidas.json',JSON.stringify(results,null,2))
}
}finally{await browser.close()}
