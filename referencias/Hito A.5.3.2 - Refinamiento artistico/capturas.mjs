import{createRequire}from'node:module'
const req=createRequire(process.cwd()+'/package.json'),{chromium}=req('playwright-core')
const browser=await chromium.launch({channel:'chrome'})
const dir=import.meta.dirname,quick=!!process.argv[2]
try{
const p=await browser.newPage({viewport:{width:1600,height:1000}})
p.setDefaultTimeout(15000)
p.on('pageerror',e=>console.log(e.message))
for(const v of quick?['Nueva']:['Anterior','Nueva']){
 await p.goto(new URL((v==='Anterior'?'../Hito A.5.3.1 - Recorte dinamico/':'')+'Probar.html',import.meta.url).href)
 await p.waitForFunction(()=>window.lab?.scene?.player)
 await p.addStyleTag({content:'aside,footer{display:none}'})
 for(const [name,x,y] of quick?[['Celda',3,3]]:[['Celda',3,3],['Corredor',5,8],['Contigua',9,3],['Carta',2,3]]){
 for(const z of quick?[3]:[2,3,4])for(const h of ['Sexta','Maitines']){
  await p.evaluate(([x,y,z,h])=>{if(!lab.scene.can(x,y))throw Error('solid')
   document.querySelector('#zoom').selectedIndex=z-2;Object.assign(lab,{x,y,face:3,lit:h==='Maitines',night:h==='Maitines'});lab.scene.sync();lab.scene.cameraPosition(1)},[x,y,z,h])
  await p.waitForTimeout(500)
  await p.screenshot({path:dir+'/Fotos/'+[v,name,h,z].join('-')+'.png',clip:{x:200,y:90,width:1200,height:820}})
 }
 console.log(v,name)
 }
}
}finally{await browser.close()}
