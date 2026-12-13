import {createRequire} from 'node:module'
const req=createRequire(process.cwd()+'/package.json'),b=await req('playwright-core').chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1366,height:768},offline:true})
let urls=[]
p.on('request',r=>urls.push(r.url().split('/').pop()))
await p.goto(new URL('Portatil/Probar.html',import.meta.url).href)
await p.waitForFunction(()=>window.lab?.ready,null,{timeout:6000})
await p.keyboard.press('F1')
await p.selectOption('#dest','Galería residencial')
await p.click('#go')
await p.waitForFunction(()=>lab.tests.length>0,null,{timeout:9000})
console.log(urls,await p.evaluate(()=>lab.tests[0]))
await b.close()
