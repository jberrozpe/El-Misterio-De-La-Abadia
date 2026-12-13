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
let out=[]
for(let [lane,hour,lit]of [[8,2,false],[7,2,false],[9,5,false],[9,5,true]]){
let row=await ev(async([y,hour,lit])=>{
 let b=lab.bots[0];Object.assign(b,{x:10,y:8,dx:1,dy:0,k:8});Object.assign(lab,{i:1,x:19,y,hour,night:hour===5,lit,susp:0,vision:true})
 lab.go([1,7,y]);let min=Infinity,seen=0,t=lab.t
 while(lab.route){await new Promise(requestAnimationFrame);min=Math.min(min,Math.hypot(lab.x-b.x,lab.y-b.y));if(lab.seen)seen+=lab.t-t;t=lab.t}
 return {y,hour,lit,min:+min.toFixed(2),seen:+seen.toFixed(2),peak:lab.tests.at(-1).max}
},[lane,hour,lit]);console.log(row);out.push(row)
}
writeFileSync(dir+'/cruces.json',JSON.stringify(out))
await ev(()=>{lab.jump('Sala del coro');lab.vision=false});await page.keyboard.press('e');await shot('13')
await ev(()=>{Object.assign(lab,{i:1,x:16,y:7,vision:true,z:0,lit:false,hour:2,night:false});Object.assign(lab.bots[0],{x:12,y:8,dx:1,dy:0,k:10});lab.until=0});await shot('14')
}finally{await browser.close()}
