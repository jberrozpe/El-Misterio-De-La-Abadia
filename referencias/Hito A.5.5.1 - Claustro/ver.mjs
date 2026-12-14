import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const dir=import.meta.dirname+'/',req=createRequire(process.cwd()+'/package.json'),{chromium}=req('playwright-core')
const browser=await chromium.launch({channel:'chrome'}),p=await browser.newPage({viewport:{width:1366,height:768}})
p.on('pageerror',e=>console.log(e.message.slice(0,200)))
p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,200))})
try{
await p.goto(pathToFileURL(dir+'Comparativas.html').href)
let i=0
for(let n of ['galeria','fuente','paso','esquina','jardin','norte','este','oeste','sur'])for(let h of ['Sexta','Maitines'])for(let z of [2,3,4]){
 await p.selectOption('#place',n)
 await p.locator('[data-h='+h+']').click()
 await p.locator('[data-z="'+z+'"]').click()
 await p.evaluate(async()=>Promise.all([...document.images].map(im=>im.decode())))
 i++
}
console.log('comparativas',i)
await p.locator('.play').click({timeout:15000})
await p.getByRole('button',{name:'Ver Maitines',exact:true}).waitFor({timeout:16000})
await p.waitForTimeout(1000)
await p.screenshot({path:dir+'Prueba.png'})
await p.getByRole('button',{name:'Fuente',exact:true}).click()
await p.getByRole('button',{name:'Ver Maitines',exact:true}).click()
await p.keyboard.press('F1')
await p.waitForTimeout(900)
console.log(await p.locator('#debug-panel').getAttribute('class'))
await p.keyboard.press('F1')
await p.keyboard.press('+')
await p.waitForTimeout(700)
await p.screenshot({path:dir+'PruebaN.png'})
console.log(await p.locator('#zoom-level').innerText())
}finally{await browser.close()}
