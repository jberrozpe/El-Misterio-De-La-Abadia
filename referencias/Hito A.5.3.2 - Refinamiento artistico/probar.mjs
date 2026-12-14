import{createRequire}from'node:module'
const req=createRequire(process.cwd()+'/package.json'),{chromium}=req('playwright-core')
const browser=await chromium.launch({channel:'chrome'})
const dir=import.meta.dirname
try{
const p=await browser.newPage({viewport:{width:1366,height:768}})
p.setDefaultTimeout(18000)
p.on('pageerror',e=>console.log(e.message))
await p.goto(new URL('Probar.html',import.meta.url).href)
await p.waitForFunction(()=>window.lab?.scene?.player)
const photo=async n=>{await p.waitForTimeout(540);await p.screenshot({path:dir+'/Fotos/'+n+'.png'})}
for(let i=0;i<1;i++){
 await p.selectOption('#size',{index:i});await p.waitForTimeout(380)
 await photo(i+'-pasillo')
 await p.keyboard.down('w')
 await p.waitForFunction(()=>lab.y<3.15)
 await p.keyboard.up('w')
 await p.keyboard.press('e')
 await p.waitForFunction(()=>lab.read)
 await p.keyboard.down('s')
 await p.waitForFunction(()=>lab.y>lab.h+2)
 await p.keyboard.up('s')
 await p.waitForTimeout(430)
 if(!await p.evaluate(()=>lab.active===-1&&lab.cut.every(v=>v===0)))throw Error('salida')
 await p.keyboard.press('F1');await p.waitForTimeout(300)
 await p.keyboard.press('F1');await p.waitForTimeout(300)
 for(const [id,a] of [['first',0],['next',1],['hall',-1]]){
 await p.click('#'+id)
 await p.waitForFunction(a=>lab.active===a&&!lab.scene.route.length,a)
 await photo(i+'-'+id)
 if(!await p.evaluate(a=>lab.cut.every((v,j)=>v===+(a===j))&&lab.scene.groups.every((g,j)=>g.every(s=>s.visible&&s.texture.key.startsWith('shadow_')===(a!==j))),a))throw Error('recorte')
 if(a===0){
   await p.keyboard.press('m');await photo(i+'-alto')
   await p.keyboard.press('m')
   await p.click('#time');await p.click('#lamp')
   for(const z of [1,2,0]){await p.selectOption('#zoom',{index:z});await photo(i+'-noche'+z)}
   await p.click('#time');await p.click('#lamp')
 }
 console.log(i,id,await p.evaluate(()=>[lab.x,lab.y,lab.cut,lab.scene.groups.map(g=>g.filter(s=>s.visible).length)]))
 }
}
}finally{await browser.close()}




