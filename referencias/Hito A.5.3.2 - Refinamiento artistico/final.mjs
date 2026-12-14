// Lámina de trabajo de dos sprites. Las coordenadas están a escala de píxel.
import{writeFileSync}from'node:fs'
import{deflateSync,crc32}from'node:zlib'
const width=208,height=92,stride=width*4+1,buf=Buffer.alloc(height*stride)
let off=4,rise=0
const pal={'i':'241821','d':'37202a','u':'49262a','b':'633328','w':'79412d','o':'995335','t':'bd7647','h':'df9e60','l':'f3bc75','s':'22152964','a':'221529a0'}
function dot(c,x,y){x=Math.round(x)+off;y=Math.round(y)-rise;const hex=pal[c]||c;buf.writeUInt32BE(parseInt(hex.length===6?hex+'ff':hex,16),stride*y+1+4*x)}
function line(c,x,y,...p){
 for(let i=0;i<p.length;i+=2){
 let u=p[i],v=p[i+1],n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
 for(let j=0;j<=n;j++)dot(c,x+(u-x)*j/n,y+(v-y)*j/n)
 x=u;y=v
 }}
function paint(c,...p){
 let pts=[];for(let i=0;i<p.length;i+=2)pts.push([p[i],p[i+1]])
 for(let y=0;y<height;y++){
 let cuts=[]
 pts.forEach(([x1,y1],i)=>{const [x2,y2]=pts[(i+1)%pts.length];if((y1>y)!=(y2>y))cuts.push(x1+(y-y1)*(x2-x1)/(y2-y1))})
 cuts.sort((x,y)=>x-y)
 for(let i=0;i<cuts.length;i+=2)for(let x=Math.ceil(cuts[i]);x<cuts[i+1];x++)dot(c,x,y)
 }
 line(c,...p,p[0],p[1])
}
function post(x,y,n){
 paint('i',x-3,y+1,x,y-1,x+3,y+1,x+3,y+n,x,y+n+2,x-3,y+n)
 line('w',x-2,y+2,x-2,y+n-1);line('o',x-1,y+3,x-1,y+n)
 line('u',x+1,y+3,x+1,y+n);line('b',x+2,y+2,x+2,y+n-1)
 line('t',x-2,y+1,x,y,x+2,y+1,x,y+2,x-2,y+1)
 dot('h',x-1,y+1);dot('w',x,y+1);line('t',x-2,y+3,x-2,y+7)
 line('b',x-1,y+10,x-1,y+15);dot('d',x-2,y+n-3)
}
// Cama. Testero, largueros, lienzo de lino y almohada.
paint('s',-2,53,30,34,94,66,61,86,52,84)
paint('a',1,52,31,37,91,67,60,82)
paint('i',2,21,30,7,30,35,2,49)
paint('b',4,24,28,12,28,28,4,40)
line('t',3,22,28,10);line('o',3,24,28,12);line('d',4,26,28,14)
for(let x=6;x<28;x+=5)line('u',x,27-Math.floor(x/2),x,35-Math.floor(x/2))
post(30,2,33)
paint('i',1,35,31,20,89,49,89,63,59,78,1,49)
paint('b',3,39,58,66,58,75,3,48)
line('o',3,45,57,72);line('w',4,48,57,74);line('u',6,47,19,53,23,56,30,59)
paint('876055',3,33,30,18,87,46,87,53,59,67,3,40)
paint('d9b795',3,33,30,18,86,46,59,60)
line('ffdfb2',4,33,58,60);line('b98b72',4,35,23,44)
paint('947063',5,33,6,29,25,20,35,25,34,30,16,39)
paint('caa487',5,30,11,26,24,20,29,21,35,25,28,28,16,35,10,34)
paint('efd4ab',6,30,11,27,22,22,26,22,32,25,25,26,18,31,14,33,10,31)
line('ffebbf',9,29,20,24,23,24);line('dbc09e',19,28,23,26,27,26)
line('b58870',14,34,17,34,22,31)
// Manta granate, pliegues grandes y doble orillo.
paint('481d2b',19,41,20,39,46,25,51,25,85,43,87,47,87,59,59,74,55,73,53,71,45,68,33,62,29,61,19,55)
paint('762435',20,42,58,60,58,72,22,55)
paint('993541',20,40,47,26,51,26,85,43,84,46,58,59,23,43)
paint('ad4245',25,41,34,35,48,29,54,30,46,32,33,40,30,42)
paint('7b2735',29,44,36,39,49,35,56,31,61,32,51,37,41,40,33,46)
paint('b74a47',35,46,47,40,60,36,67,35,60,38,47,43,39,48)
paint('7f2531',41,50,53,43,70,37,73,38,60,43,49,48,44,52)
paint('b34442',47,52,56,47,68,43,73,40,78,41,64,47,53,53)
paint('802c39',52,55,65,49,77,46,82,43,85,45,59,58)
for(const [x,y,n] of [[27,44,10],[34,47,12],[44,52,12],[51,55,12],[56,58,11]]){
 line('53202d',x,y,x-1,y+5,x-1,y+n);line('942e35',x+1,y,x+2,y+5,x+2,y+n)
}
line('d28a46',21,51,28,54,29,55,38,59,43,62,48,64,51,65,57,68)
line('b66939',21,53,28,56,29,57,38,61,43,64,48,66,51,67,57,70)
for(let x=24;x<58;x+=4)dot('f0b462',x,42+Math.floor(x/2))
paint('b38a72',16,40,17,38,44,24,49,25,23,42,22,57,16,54)
paint('f1d7b1',16,39,21,35,42,25,46,24,49,25,39,30,25,38,22,42)
line('f7e1bc',17,39,21,41,20,55);line('c8a287',18,41,18,54)
// Sombra bajo la almohada, pespunte y caídas del cobertor.
line('93684e',6,34,14,38,19,36,26,33)
line('f6dfb6',7,31,11,32,14,34,18,32)
line('d2a880',20,39,27,34,31,33,37,29)
line('fce8bb',24,39,31,35,34,34,42,29)
line('a57966',17,42,17,51,19,54)
line('e1c096',19,43,18,48)
line('621c2c',25,44,24,49,24,52)
line('b54844',27,46,26,51)
line('531c29',40,51,39,58,40,59)
line('a63838',42,51,41,57)
line('ac3e3b',32,44,42,39,49,37,54,34)
line('c15148',37,46,45,43,49,42)
line('681f31',47,50,53,46,62,43)
line('be4d41',51,53,60,48)
line('71232f',55,56,60,53,68,51,73,48)
for(let i=0;i<8;i++){
 const x=24+i*4,y=43+Math.floor(x/2)
 dot('efad55',x,y-1);dot('ae5d33',x+1,y-1);dot('c68744',x+2,y)
}
post(2,16,34)
// Pie de cama y herrajes.
paint('i',59,59,88,44,88,64,59,79)
paint('b',61,61,87,48,87,63,61,76)
line('t',60,59,87,46);line('w',60,61,87,48)
line('i',61,64,87,51);line('o',61,65,86,53);line('u',62,72,76,65,85,61)
line('d',63,69,69,66,73,65,78,62)
post(88,39,25);post(59,53,26)
for(const x of [59,88]){let y=x===59?63:49;line('28202a',x-2,y,x+2,y);dot('aea087',x-1,y)}
line('w',66,68,72,65,76,64,80,62)
line('o',64,63,70,60,76,57)
line('u',65,72,76,67,81,64)
for(const [x,y] of [[2,16],[59,53],[88,39],[30,2]]){
 line('h',x-2,y+1,x,y);line('d',x+1,y+5,x+1,y+12)
 dot('h',x-2,y+5);dot('u',x-1,y+9)
}
off=108
// Escritorio. La luz cálida cae sobre los cantos orientados a la ventana.
paint('s',0,62,53,34,91,53,69,66,76,74,56,85,27,75)
paint('a',7,61,51,38,85,52,34,78)
for(const [x,y] of [[54,15],[8,38],[80,29],[34,51]]){
 paint('i',x-2,y,x+2,y,x+2,y+21,x,y+23,x-2,y+22)
 line('o',x-1,y,x-1,y+20);line('u',x+1,y,x+1,y+20)
 line('t',x-1,y+11,x-1,y+14)
}
line('d',8,54,34,67,79,45);line('o',8,53,34,66,79,44)
paint('i',4,38,54,12,84,28,83,37,34,62,4,47)
paint('w',6,41,33,54,33,60,6,46)
paint('u',35,54,82,30,82,36,35,60)
line('o',7,45,32,57);line('b',36,58,81,35)
for(let j=0;j<5;j++){
 const x=4+j*6,y=37+j*3
 paint(['bd7848','d28c54','c9824e','d89157','ae673d'][j],x,y,x+50,y-25,x+56,y-22,x+6,y+3)
 line('f5b96e',x+1,y,x+48,y-24)
 line('82402d',x+6,y+3,x+55,y-22)
 line('a95932',x+8,y-1,x+16,y-5,x+19,y-6,x+29,y-11)
 line('e9a365',x+29,y-12,x+38,y-17,x+41,y-18)
}
line('h',5,38,34,52);line('t',34,53,83,29)
line('d',5,40,34,54,83,30)
for(const x of [11,28,39,75]){let y=x<34?40+Math.floor((x-4)/2):54-Math.floor((x-34)/2);dot('i',x,y);dot('l',x+1,y)}
// Desgaste del tablero y veta en torno al nudo.
line('824632',12,37,18,34,21,34,24,33)
line('f9c578',13,37,18,35,21,35)
line('a35d32',27,45,33,42,36,42,39,41)
line('edb26c',47,43,55,39,58,38)
line('6b3528',69,32,73,30,75,30,78,28)
line('e1a35c',69,33,74,31)
line('d88a4a',12,46,16,48,20,49,24,52)
line('45232a',12,47,19,50,25,53)
for(let x=5;x<84;x++)for(let y=14;y<53;y++){
 const j=(4+x)*4+y*stride+1
 if(!buf[j+3]||buf[j+3]<255)continue
 const sun=Math.max(0,1-Math.abs(x-19-(y-22)*.8)/25)
 buf[j]=Math.min(255,buf[j]*(.78+.49*sun))
 buf[j+1]=Math.min(255,buf[j+1]*(.77+.53*sun))
 buf[j+2]=Math.min(255,buf[j+2]*(.84+.37*sun))
}
// Libro cerrado, pluma de ganso, tintero y sello.
paint('d',48,20,61,14,71,19,71,23,58,29,48,24)
paint('b79268',49,21,58,25,70,20,70,22,58,27,49,23)
paint('70272b',47,19,60,13,70,18,57,24)
line('be8348',50,19,60,14,67,18,57,23,50,19)
paint('u',20,33,32,28,40,32,28,38)
paint('i',26,28,30,26,35,28,35,33,30,35,26,33)
line('574052',28,30,28,33,31,34);line('aa7b51',27,28,31,29,34,28)
paint('ae8060',30,28,31,19,36,8,45,3,44,9,40,16,35,19)
paint('f2d5a5',31,24,32,17,36,10,44,4,42,10,38,12,41,12,36,17,34,17)
line('fff1c8',30,27,34,16,40,8,44,5)
paint('834735',31,39,48,31,65,38,47,48)
paint('ecd0a2',31,38,49,29,64,37,46,46)
paint('fff0c8',31,38,49,29,64,37,47,39)
line('af7b54',31,38,47,40,64,37);line('c89868',34,40,42,39)
paint('8a1725',44,39,47,37,50,39,49,42,46,43,44,41);dot('fc7445',46,39);dot('c03529',48,41)
line('ceab78',38,36,43,34,46,33);line('e4c79b',41,36,46,34)
line('7a4332',30,26,34,17,39,11);dot('ffb24c',46,39)
dot('9eadae',29,30);dot('728596',29,31)
line('53252a',48,20,57,25,69,19)
line('cb9954',53,19,59,16,63,18)
// Banqueta, travesaños y asiento ensamblado.
off-=2;rise=-1
paint('a',42,75,58,68,76,75,60,84)
for(const [x,y] of [[45,62],[73,62],[59,69]]){
 line('i',x-1,y,x-1,y+12,x+1,y+12,x+1,y)
 line('w',x,y,x,y+11)
}
line('b',45,69,59,76,73,69);line('d',45,70,59,77,73,70)
paint('i',41,60,59,51,77,60,77,64,59,73,41,64)
paint('w',42,61,58,69,58,71,42,63)
paint('i',41,58,59,49,77,58,59,69)
paint('t',41,59,59,50,77,59,59,68)
line('h',42,59,59,67);line('b',47,62,65,53);line('b',53,65,71,56)
line('h',48,63,66,54);line('o',55,58,62,55)
function int(n){let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(k,d){const t=Buffer.concat([Buffer.from(k),d]);return Buffer.concat([int(d.length),t,int(crc32(t))])}
writeFileSync(new URL('Muebles.png',import.meta.url),Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([int(width),int(height),Buffer.from([8,6,0,0,0])])),chunk('IDAT',deflateSync(buf)),chunk('IEND',Buffer.alloc(0))]))


