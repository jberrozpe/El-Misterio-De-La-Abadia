import{createRequire}from'node:module'
const req=createRequire(process.cwd()+'/package.json'),{chromium}=req('playwright-core')
const browser=await chromium.launch({channel:'chrome'})
const dir=import.meta.dirname
try{
const p=await browser.newPage({viewport:{width:1800,height:1000}})
p.on('pageerror',e=>console.log(e.message))
await p.goto(new URL('Comparativas.html',import.meta.url).href)
const photos=new Set()
for(const b of await p.locator('button').all()){
 await b.click()
 const room=await b.innerText()
 for(const h of ['Sexta','Maitines'])for(const z of ['2','3','4']){
 await p.selectOption('#hour',h);await p.selectOption('#zoom',z)
 for(const src of await p.evaluate(async()=>{
  await Promise.all([...document.images].map(i=>i.decode()))
  return [...document.images].slice(0,2).map(i=>i.src)
 }))photos.add(src)
 if(z==='3'||room==='Corredor'&&z==='2')await p.locator('#board').screenshot({path:dir+'/'+room+'-'+h+z+'.png'})
 }
}
console.log(photos.size)
}finally{await browser.close()}
