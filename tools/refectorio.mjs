import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';

// Exportar sin alterar la muestra. Los accesos y la luz nocturna son los de C3.
const browser = await chromium.launch({channel:'chrome'});
try {
  const page = await browser.newPage();
  await page.route('http://sample/*',route=>route.fulfill({path:fileURLToPath(new URL('../referencias/Refectorio C3 - acabado B/'+new URL(route.request().url()).pathname.slice(1),import.meta.url))}));
  await page.goto('http://sample/Probar.html');
  const png = await page.evaluate(() => {
    const sheet = document.createElement('canvas');
    sheet.width=1248; sheet.height=2144;
    g=sheet.getContext('2d'); done=true;
    function put(x,y,paint){g.save();g.translate(x,y);paint();g.restore()}
    for(slot=0;slot<3;slot++){
      seed=817;
      put(0,512*slot,()=>{
for(let a=33;a<=56;a++)for(let b=2;b<=9;b++)at(a,b,()=>{
g.save()
if(a<37||a>53||b>6)g.globalAlpha=0
let L=37+rand()*6-(b>6||a<37||a>53?10:0)
for(let i=-32;i<32;i++){let h=16-Math.floor(Math.abs(i+.5)/2)
for(let j=-h;j<h;j++){let v=L+rand()*3+(j===-h?-6:j===h-1?4:0)+Math.sin(i*.27+j*.51)*.8
r(i,j,1,1,'hsl(17 10% '+v+'%)')}}
for(let i=0;i<18;i++)r(rand()*30-15,rand()*12-6,2,1,i%2?'#38263938':'#ffdfaa20')
g.restore()
})
at(36.5,1.5,()=>{wall(544,false);})
for(let a of [40.7,44.5,48.5,52])at(a,1.5,()=>{
windowArch()
if(slot!==2)for(let i=0;i<4;i++){let k=i*7-12
poly([[k,-22+k/2], [k+6,-19+k/2],[k-85,101+k/2],[k-91,98+k/2]],slot?'#ffe19725':'#ffdaa316')
poly([[k-25,10+k/2],[k-19,13+k/2],[k-83,94+k/2],[k-89,91+k/2]],slot?'#ffde8d38':'#f3d6a228')}
})

for(let a of [42,48])at(a,4,()=>poly([[-17,-6],[18,4],[-34,33],[-51,27]],'#2313214d'))
at(38,2,()=>{box(-12,-12,24,24,0,22);for(let i=0;i<4;i++){box(-12,12+i*5,22,5,0,18-5*i);box(-13,12+i*5,23,6,18-5*i,1)}})
for(const [a,ids] of tables)ids.forEach((_,i)=>at(a+i,4+advance(a),()=>oval(-5,5,34,16,'#170f204f')))
if(slot!==2){
for(let a of [40.7,44.5,48.5,52])at(a,1.5,()=>{let light=g.createRadialGradient(0,-36,3,0,-36,80);light.addColorStop(0,slot?'#ffd47854':'#f9d79c2b');light.addColorStop(1,'#ffb35500');r(-80,-116,160,160,light)
poly([[-10,-25],[11,-15],[-76,95],[-109,82]],slot?'#ffdc8118':'#ffeeb509')})
}
      });
      tables.forEach(([a,ids],i)=>{
        for(let j=0;j<2;j++)put((i*2+j)*192+36,1536+128*slot+56,()=>furniture(a,ids.length,j===1));
      });
      if(slot<2)put(48+slot*96,1996,pulpit);
    }
    put(240,2036,column);
    for(let i=0;i<4;i++)for(const [,ids] of tables)for(const id of ids){
      t=(Math.asin(Math.cbrt(i/3))-id*3.8)/1.65;
      put(id*48+24,2095+i%2*44-4,()=>{g.translate(i>=2?624:0,0);diner(id)});
    }
    return sheet.toDataURL().split(',')[1];
  });
  writeFileSync(new URL('../assets/refectorio-c3.png',import.meta.url),Buffer.from(png,'base64'));
} finally {await browser.close()}
