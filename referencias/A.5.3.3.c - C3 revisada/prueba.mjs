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
const jump=n=>ev(n=>lab.jump(n),n)
console.log(await ev(()=>[...new Set(lab.M.props.map(p=>p[3]))].filter(k=>!lab.keys.includes(k))))
await shot('01')
for(let [n,d,z,h,v] of [['02','Galería residencial',0,2,true],['03','Claustro',0,2,false],['04','Paso secundario',1,3,false],['05','Sala del coro',1,2,false],['06','Despacho del Prior',1,5,false],['07','Umbral secreto',0,4,true],['08','Iglesia',0,0,false],['09','Hospedería',2,2,false],['10','Rellano principal',0,2,false]]){
 await jump(d);await ev(([z,h,v])=>{Object.assign(lab,{z,hour:h,night:h>3,lit:h>3,vision:v})},[z,h,v]);await shot(n)
}
}finally{await browser.close()}

