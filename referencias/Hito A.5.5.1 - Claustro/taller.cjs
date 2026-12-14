// Taller de sprites a resolución nativa. Coordenadas de suelo en 32avos de losa.
const fs=require('fs'),{deflateSync,crc32}=require('node:zlib')
const {floor:F,round:R,abs:A,min,max,sqrt,hypot:H,sin:S,cos:C,PI,atan2}=Math
let seed=18
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),r=n=>F(rand()*n),cl=x=>max(0,min(1,x)),frac=x=>x-F(x)
function hash(x,y){
 let a=Math.imul(x,737147)^Math.imul(y,2133187)
 a=Math.imul(a^(a>>>13),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b)
 return ((a^(a>>>16))>>>0)/4294967296
}
function noise(x,y,k=1,l=k){
 x/=k;y/=l;let u=F(x),v=F(y),s=x-u,t=y-v
 return (hash(u,v)*(1-s)+hash(u+1,v)*s)*(1-t)+(hash(u,v+1)*(1-s)+hash(u+1,v+1)*s)*t
}
const rgb=(a,b,c)=>(min(255,max(0,R(a)))<<16)+(min(255,max(0,R(b)))<<8)+min(255,max(0,R(c)))
const tint=(c,j)=>rgb((c>>16)+j,((c>>8)&255)+j*.94,(c&255)+j*.91)
const mix=(c,d,t)=>{t=cl(t);return rgb((c>>16)*(1-t)+(d>>16)*t,((c>>8)&255)*(1-t)+((d>>8)&255)*t,(c&255)*(1-t)+(d&255)*t)}
let w,h,b,ox,oy
function page(x,y){w=x;h=y;b=Buffer.alloc((4*w+1)*h);origin(0,0)}
function origin(x,y){ox=x;oy=y}
function dot(x,y,c){x=R(x)+ox;y=R(y)+oy;if(x>=0&&x<w&&y>=0&&y<h)b.writeUInt32BE(c*256+255,y*(w*4+1)+1+x*4)}
function get(x,y){x=R(x)+ox;y=R(y)+oy;if(x>=0&&x<w&&y>=0&&y<h)return b.readUInt32BE(y*(w*4+1)+1+x*4)>>>8}
function save(n){
 const u=i=>{let b=Buffer.alloc(4);b.writeUInt32BE(i);return b}
 const chunk=(s,d)=>{let a=Buffer.concat([Buffer.from(s),d]);return Buffer.concat([u(d.length),a,u(crc32(a))])}
 fs.writeFileSync('assets/'+n+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u(w),u(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',deflateSync(b,{level:9})),chunk('IEND',Buffer.alloc(0))]))
}
function line(x,y,a,b,c){let n=max(1,Math.ceil(max(A(x-a),A(y-b))));for(let i=0;i<=n;i++)dot(x+(a-x)*i/n,y+(b-y)*i/n,c)}
function oval(x,y,rx,ry,c){for(let j=-ry;j<=ry;j++){let i=R(rx*sqrt(1-j*j/(ry*ry)));line(x-i,y+j,x+i,y+j,c)}}
const warm=[0x30222b,0x513639,0x70483b,0x90604a,0xac7755,0xc6936b,0xd7b088,0xf2cda0,0xffe6bd]
function stone(v,x,y){v=cl(((v-4.3)*1.17+4.05+(noise(x+200,y,3)-.5)*.8+(rand()-.5)*.7+(rand()<.035?-1:0))/8)*7.99;return mix(warm[F(v)],warm[F(v)+1],frac(v))}
function block(x,y,rx,ry,z,t,v){
 for(let u=-rx-ry;u<=rx+ry;u++){
 let l=min(ry+u/2,rx-u/2),back=max(-ry+u/2,-rx-u/2)
 for(let j=R(back);j<=R(l);j++)dot(x+u,y+j-z-t,stone(v+1.5,u,j))
 for(let i=0;i<t;i++)dot(x+u,y+R(l)-z-i,stone(v+(u<rx-ry?.7:-1)+(i===0?-1:i===t-1?.8:0),u,i))
 }}
function shaft(x,y,rad,lo,hi,v=0){
 for(let i=lo;i<hi;i++)for(let u=-rad;u<=rad;u++){
 let a=u/rad,d=sqrt(1-a*a)
 dot(x+u,y-i+d*rad*.45,stone(2.85+3.1*d-2.1*a+v+(i===lo||i===hi-1?-1:0),x+u,y-i))
 }}
function column(axis,k){
 const corner=axis===2
 block(0,0,12,12,0,2,3.8);block(0,0,11,11,2,7,4.1);block(0,0,11,11,9,2,5.5)
 block(0,0,10,10,11,2,5)
 for(let i=0;i<20;i++){let x=r(38)-19,y=R(10-A(x)*.5)-r(4);if(rand()<.7)dot(x,y,rand()<.5?0x595135:0x867548)}
 for(let i of corner?[0]:[-1,1]){
 let x=(axis?1:-1)*i*5,y=R(i*2.5),rr=corner?8:4
 shaft(x,y,rr+2,13,16,.1);shaft(x,y,rr+1,16,18,.9)
 shaft(x,y,rr,18,47,axis===1?-.7:.3)
 shaft(x,y,rr+1,46,48,1);shaft(x,y,rr,48,50,-.4)
 for(let j=0;j<7;j++)shaft(x,y,rr+F(j*.48),49+j,51+j,-1.3)
 for(let a=-rr;a<=rr;a+=corner?4:4){
 let u=x+a,v=y-52+R((rr-A(a))*.4)
 line(u,v+3,u-2,v-2,0x775142);line(u+1,v+2,u+2,v-1,0x533036)
 line(u,v+2,u-1,v-1,0xe3aa73);dot(u,v+1,0xf5dba3)
 oval(u,v-2,2,1,0xebbf8d);dot(u,v-2,0x663b2d);dot(u-1,v-3,0xffedbb)
 }}
 block(0,0,9,9,52,5,3.7)
 for(let d of [-1,1])for(let a of [0,6,12,17]){
 let u=a*d,v=-46-R(a*.5)
 line(u,v+1,u-2,v-5,0x522d25);line(u,v+1,u+2,v-5,0x673b2c)
 line(u,v,u-2,v-4,0xb47c55);line(u,v,u+2,v-4,0xffd999)
 oval(u,v-5,2,2,0xd7a26b);dot(u,v-5,0x673c2e);dot(u-1,v-6,0xffe6bc)
 }
 block(0,0,10,10,57,2,5.6)
 block(0,0,10,10,59,2,4.6)
 block(0,0,7,7,61,6,4.2)
 // Relieves en los dos frentes del capitel
 for(let d of [-1,1])for(let a=1;a<17;a+=6){
 let u=a*d,v=-44-R(a*.5),high=d<0?0xffdda1:0xefba81
 for(let j=0;j<5;j++)line(u-2,v-j,u+2,v-j,0x56352c)
 line(u,v+1,u-2,v-3,0xbc8357);line(u,v+1,u+2,v-3,high)
 dot(u,v-1,0x784736);dot(u,v,0xffd5a1)
 oval(u,v-4,2,1,high);dot(u,v-4,0x623c2b);dot(u-1,v-5,0xffe6bc)
 }
 for(let a=-19;a<=19;a++){
 let v=-51-R(A(a)*.5)
 dot(a,v+1,0x633f31);dot(a,v,a<0?0xffdc9e:0xd9a974)
 }
 for(let j=0;j<44;j++){
 let a=r(43)-21,v=R(10-A(a)*.5)-r(4)
 if(noise(a+k*9,v,7,3)>.56)dot(a,v,[0x53432a,0x605431,0x8c7843,0x3e3826][r(4)])
 }
}
function arc(axis,k,roof,end=0){
 const start=end===1?-24:-32, last=end===2?24:32
 const dir=axis?-1:1,shade=axis?-1.35:0
 for(let t=-6;t<=6;t++)for(let u=start;u<=last;u++){
 let x=dir*(u-t),y=R((u+t)/2),lower=F(60+sqrt(max(0,24*24-u*u))*1.24)
 for(let z=lower;z<=104;z++){
 let h=(z-60)/1.24,rad=H(u,h),theta=(atan2(h,u)/PI*13)
 let light=4.9+shade+(hash(k+F(theta),57)-.5)*1.6
 if(rad>34){
 let row=F((z-60)/8),tile=frac((u+row*9+3)/18)
 light=4.4+shade+(hash(k+F((u+row*9+3)/18),row)-.5)*1.55
 if((z-60)%8===0||tile<.06)light-=1.5
 if((z-60)%8===7)light+=.7
 }else{
 if(frac(theta)<.05)light-=2.6
 if(frac(theta)>.91)light+=.65
 if(rad>31)light+=rad<32?-1.8:rad<33?1.2:-.7
 if(rad<25)light+=.75
 if(F(theta)===6) light+=.8
 }
 if(z>99)light=[-1.6,-.6,.7,-.5,1.3][z-100]+4.3+shade
 if(t<6)light=light*.29+.43+(u>0?.6:0)+(t===-5?.8:0)
 dot(x,y-z,stone(light,x,y-z))
 }}
 // coronación
 for(let t=-8;t<=8;t++)for(let u=start;u<=last;u++){
 let x=dir*(u-t),y=R((u+t)/2)-105
 if(!roof){
 if(t===8)for(let i=1;i<=3;i++)dot(x,y+i,stone(4.5+shade-(i===3?2:0),x,y))
 dot(x,y,stone(6.15-(u%16===0?2.8:0)+(hash(F(u/16),k)-.5)*.8,x,y))
 }else{
 let j=frac((u+32)/6.4),l=R(3*S(j*PI)),a=y-R((8-A(t))*.65)-l
 for(let i=3;i>=0;i--){
 let v=(t<0?.08:.18)+.58*S(j*PI)-.18*j+(hash(F((u+32)/6.4),k)-.5)*.23+(t%5===3?.18:0)-i*.18
 dot(x,a+i,tint(mix(0x371e23,0xea8852,v),r(21)-10))
 }
 }}
}
page(768,512)
for(let i=0;i<6;i++){
 origin(64+i*128,138);column(i%3,i)
 for(let roof=0;roof<2;roof++){origin(64+i*128,300+roof*168);arc(i%2,i,roof)}
}
const savedSeed=seed
function corner(){
 // Encuentro de dos roscas en un machón cuadrado de 16 por 16
 for(let x=-16;x<=16;x++){
  const front=R(8-A(x)/2)
  for(let z=61;z<=104;z++){
   const j=(z-60)%8,row=F((z-60)/8)
   let light=(x<0?4.8:3.55)+(hash(row,x<0?71:67)-.5)*.8
   if(j===0)light-=1.5
   if(j===7)light+=.5
   if(x===0)light+=.85
   if(z>=99)light+=[-1.6,-.6,.7,-.5,1.3,-1.7][z-99]
   dot(x,front-z,stone(light,x,front-z))
  }
 }
 block(0,0,9,9,101,2,4.7)
 block(0,0,10,10,103,2,3.8)
 // Tejados a cuatro aguas, limatesas con cobijas solapadas
 for(let v=-10;v<=10;v++)for(let u=-10;u<=10;u++){
  let x=u-v,d=max(A(u),A(v)),s=A(u)>A(v)?v:u
  let j=frac((s+10)/6.7),high=R(2*S(j*PI)),top=R((u+v)/2)-105-R((10-d)*1.13)-high
  for(let k=3;k>=0;k--){
   let a=.26+.55*S(j*PI)-.16*j+(d%4===2?.18:0)-k*.18-(A(u)>A(v)?.16:0)
   dot(x,top+k,tint(mix(0x371e23,0xee8b52,a),r(19)-9))
  }
 }
 for(let side of [-1,0,1])for(let i=0;i<=10;i++){
  let y=R(-117+i*(side?1.12:2.1)),x=side*i*2
  for(let q=-2;q<=2;q++)for(let j=0;j<=1;j++){
    let tone=.87-.25*A(q)-.12*q-(i%4===0?.37:0)
    dot(x+q,y+j,tint(mix(0x421f20,0xf09258,tone),r(18)-9))
  }
 }
 oval(0,-117,2,2,0xa34324);line(-1,-118,1,-118,0xf79358)
}
page(768,384)
for(let i=0;i<6;i++){
 origin(64+i*128,144);column(i%3,i)
 if(i%3===2)corner()
 origin(64+i*128,300);arc(i%2,i,true)
 if(i<4){origin(64+i*128,412);arc(i%2,i,true,1+F(i/2))}
}
save('arqueria-c3')
seed=savedSeed

// Jardín
const autumn=[0x36212a,0x522728,0x75301c,0x99401b,0xb85719,0xda7017,0xf3931c,0xffbb33,0xffd26d]
const hedge=[0x1e1e24,0x282826,0x34362b,0x434832,0x525b34,0x6a763f,0x83874a,0xabb466,0xc2bb7b]
function leaves(x,y,rx,ry,p,v){
 for(let i=0;i<rx*ry*2.6;i++){
 let u=rand()*2-1,g=rand()*2-1
 if(u*u+g*g>rand()*.45+.69)continue
 let a=R(x+rx*u),b=R(y+ry*g)
 let l=F(v-g*1.7-u*.75+rand()*2.9+noise(a,b,3)*2-2)
 let c=p[min(8,max(0,l))]
 dot(a,b+1,tint(c,-16));dot(a,b,c)
 if(rand()<.56)dot(a+1,b-r(2),tint(c,r(20)))
 if(rand()<.15)dot(a,b-1,tint(c,32))
 }
}
function bush(k){
 for(let i=-16;i<=15;i+=3)leaves(i,-6+r(5),7,8,hedge,3)
 for(let i=0;i<70;i++){
 let x=r(37)-18,y=r(7),h=r(21)+4
 line(x,y,x+F(x/5),y-h,hedge[2+r(4)])
 if(rand()<.48){
 let c=(k?[0x942f3b,0xe57965,0xffba98]:[0xad7e3d,0xf8c864,0xffdfa0])
 for(let j=0;j<4;j++){let a=x+F(x/5)+r(4)-2,b=y-h+r(5);dot(a,b+1,c[0]);dot(a,b,c[r(3)])}
 }}
 for(let i=-17;i<=16;i+=4)leaves(i,2+r(4),5,4,hedge,3)
}
function tree(k){
 let twigs=[]
 function limb(x,y,ang,len,w,n){
 let u=x,v=y
 for(let i=0;i<=len;i++){
 let t=i/len
 ang+=(rand()-.5)*.24
 u+=S(ang);v-=C(ang)
 let rad=w*(1-.38*t)
 for(let j=-R(rad);j<=R(rad);j++){
 let c=[0x281a20,0x422624,0x543128,0x75452d,0x995c34,0xb47342][min(5,max(0,F(2.4-j/rad*1.8+noise(j+40,i,1.3,7)*2-1)))]
 dot(u+j,v,c);dot(u+j,v+1,c)
 }
 if(i>len*.4&&n<3&&rand()<.16)twigs.push([u,v])
 }
 if(n>0){
 limb(u,v,ang*.82-.45-rand()*.55,len*(.63+rand()*.13),w*.59,n-1)
 limb(u,v,ang*.76+.45+rand()*.55,len*(.61+rand()*.16),w*.62,n-1)
 if(n>1)limb(u,v,ang*.52+rand()*.4-.2,len*.8,w*.64,n-1)
 }else twigs.push([u,v])
 }
 for(let i=0;i<20;i++){let a=rand()*PI*2,t=sqrt(rand());leaves(C(a)*43*t,-69+S(a)*28*t,10,9,autumn,1.5)}
 for(let i=0;i<40;i++){let a=rand()*PI*2;line(C(a)*r(16),S(a)*6,0,-r(16),[0x332021,0x59322b,0x835336][r(3)])}
 limb(0,0,k?-.13:.08,k?33:39,6,4)
 for(let [x,y] of twigs.sort((a,b)=>b[1]-a[1])){
 if(y>-35||A(x)>58||y< -119||rand()<.41)continue
 let v=1.5+(-y-32)/26+rand()*2.2-x/68
 leaves(x,y,4+r(8),4+r(7),autumn,v)
 }
 for(let i=0;i<41;i++){
 let a=rand()*PI*2,t=sqrt(rand()),x=C(a)*46*t,y=-73+S(a)*27*t
 if(y>-65&&A(x)<21||rand()<.48)continue
 leaves(x,y,4+r(6),3+r(5),autumn,3.8+rand()*2.3)
 }
}
function fountain(){
 function ring(rad,z,ht,v,water=false){
 for(let x=-rad;x<=rad;x++){
 let h=R(min(rad,rad*1.42-A(x))*.49)
 for(let j=-h;j<=h;j++)dot(x,j-z,water?tint(mix(0x24414b,0x6a9da7,noise(x,j,5,1.6)),r(30)-15):stone(v+1.6,x,j))
 for(let i=1;i<=ht;i++){
 let l=v+(x<-rad*.42?1.1:x>rad*.42?-1:.05)+(i===ht?-1.35:0)
 if(x%11===0&&i!==1)l-=1
 dot(x,h-z+i,stone(l,x,i))
 }}}
 ring(30,3,3,3);ring(27,11,8,3.1);ring(29,13,3,5.3);ring(24,13,0,0,true)
 for(let i=0;i<50;i++){let x=r(32)-16,y=r(17)-21;line(x,y,x+r(5),y,0x9abdc1)}
 block(0,-12,8,8,0,4,3.8);shaft(0,0,6,16,30)
 ring(14,32,4,4.4);ring(11,32,0,0,true)
 for(let dir of [-1,1]){
 for(let j=0;j<=18;j++){let a=dir*(13+R(sqrt(j)*1.3));dot(a,-31+j,0x7daeba);if(r(4))dot(a-1,-31+j,0xcde1da)}
 for(let i=0;i<24;i++)dot(18*dir+r(7)-3,-13+r(4),r(2)?0xabc8cb:0xe8edda)
 }
 block(0,0,4,4,32,3,4);block(0,0,3,3,35,3,5)
 function cross(x,y,w,h){
 for(let i=0;i<h;i++)for(let j=0;j<w;j++)dot(x+j,y+i,stone(j===0||i===0?8:j>=w-2?2.3:i===h-1?3.5:5.6,x+j,y+i))
 }
 cross(-3,-68,7,31);cross(-12,-61,25,6);cross(-3,-61,7,7)
 dot(-1,-59,0xffe6be);dot(0,-58,0xb78256)
}
page(512,160)
origin(72,136);tree(0)
origin(216,136)
for(let i=0;i<6;i++)leaves(-16+i*7,-10+r(8),10,10,hedge,3)
for(let i=0;i<26;i++){
 let a=r(39)-19,h=r(14)+7
 line(0,2,a,-h,0x59322b)
 leaves(a,-h,5,5,autumn,1.9+r(3))
}
for(let i=0;i<7;i++)leaves(-20+i*6,2+r(4),5,5,hedge,2.7)
origin(328,136);fountain()
origin(402,136);bush(0)
origin(474,136);bush(1)
save('jardin-c3')

page(1024,512);origin(512,256)
let posts=[]
for(let u=-5;u<=5;u+=2)for(let v of [-4,4])posts.push([u,v])
for(let u of [-5,5])for(let v=-2;v<=2;v+=2)posts.push([u,v])
let all=[...posts,[0,0],[3,2],[-3,-2],[3,-2],[-3,2]]
const iso=(u,v)=>[R((u-v)*32),R((u+v)*16)]
function floor(x,y){
 let u=(y+x/2)/32,v=(y-x/2)/32,U=A(u),V=A(v)
 if(U>=8.5||V>=7.5)return
 let e=max(U-5,V-4),g=noise(x,y,7,4)-.5,f=noise(x,y,26,19)-.5,j=rand()-.5
 let pad=min(U,V),yard=e<-.15
 let path=pad<.58||H(u,v)<1.36||e>-.66
 let grass=yard&&!path
 let col
 if(grass){
 let border=min(pad-.58,-e-.66,H(u,v)-1.36)
 let tone=noise(x,y,12,8)*.46+noise(x,y,2,2)*.4+j*.34+f*.23
 col=mix(0x45412a,0x95944c,tone)
 if(border<.08)col=tint(0x493828,r(20))
 if(border<.23&&border>=.08)col=tint(0x76743d,g*64+j*49+12)
 if(rand()<.078)col=tint(col,r(57))
 }else{
 let local=yard?1.52:1
 let a=u*local+8.5,b=v*local+7.5
 if(e<-.15&&e>-.66){a=u*2+10.3;b=v*2+8.3}
 let tile=hash(F(a),F(b)),l=min(frac(a),frac(b)),h=1-max(frac(a),frac(b))
 let damp=cl((noise(x+461,y,26,13)*.63+noise(x,y,9,4)*.37+g*.21+j*.14-.42)*6)
 let edge=cl((3.7-e)*.37)
 let sky=mix(0x605365,0xb4bad8,noise(x,y,23,11))
 let dry=mix(0x746056,0xb28c69,tile)
 if(yard){
 dry=mix(0x92745b,0xcba87a,tile)
 }else{
 dry=mix(0x53444a,dry,edge*.85)
 for(let [i,k] of posts){
 let [cx,cy]=iso(i,k),dx=A(x-cx+g*5+j*3),dy=y-cy
 if(dy<0||dy>112||dx>40)continue
 if(dx<(dy<14?19:dy<49?10:dy<62?15:0)||dy>61+sqrt(max(0,27**2-(32-dx)**2))*1.12){
 let lum=(dy>62?.12:dy<14?.3:dx<2?.03:.43)+g*.21
 sky=mix(0x482e30,0xfab777,lum)
 }else if(dy<92)sky=mix(sky,0xc3cae8,.64)
 }
 }
 col=mix(dry,sky,damp*(yard?.32:.83))
 col=tint(col,g*25+j*13+f*22+(tile-.5)*8)
 if(damp>.7&&rand()<.049)col=tint(col,45)
 let nick=g*.022+j*.024+(rand()<.013?.045:0)
 if(l<.026+nick)col=mix(col,0x35252a,.76)
 else if(h<.018+nick)col=tint(col,19+17*damp)
 else if(l<.045+nick)col=tint(col,-14)
 if(e<=-.15&&e>-.66)col=tint(col,-23)
 }
 // Sombra de la galería y luz filtrada
 let sh=cl((e-1.18)*.5)+(u<-5||v<-4?.29:0)
 if(e>=-.15){
 let corr=U-5>V-4?v:u-1
 let pattern=cl((A((corr+10.2+e*.29)%2-1)-.37)*4)
 sh+=.23*pattern*cl(1-e*.33)
 }
 if(yard)sh+=cl(1+e*.68)*.38
 for(let [i,k] of all){
 let [a,b]=iso(i,k),dx=x-a,dy=y-b
 let d=H(dx,dy*2)
 sh+=cl(1-d/39)*.74
 if(i===-3&&k===-2){
 sh+=cl(1-H(dx-30,dy-9)/71+g*.44)*.59
 }else if(d<80&&dx>0)sh+=cl(1-A(dy-dx*.29)/11)*cl(1-dx/67)*.35
 }
 col=mix(col,0x1e192b,sh*.82)
 dot(x,y,col)
}
for(let y=-256;y<256;y++)for(let x=-512;x<512;x++)floor(x+.01,y+.007)
function leaf(x,y){
 let d=r(2)*2-1,c=[0x9e471d,0xc75819,0xdb6923,0xf39822,0xae4a1f][r(5)]
 line(x-1,y+1,x+1,y+1,0x532c20);dot(x+d*2,y,0x693516)
 dot(x,y,c);dot(x-d,y,tint(c,24));dot(x+d,y,tint(c,-29));dot(x,y-1,c)
 if(r(2))dot(x+d,y+1,tint(c,-10))
}
for(let [u,v] of posts){
 let [x,y]=iso(u,v)
 for(let n=r(7);n>0;n--)leaf(x+r(54)-27,y+r(19)-7)
}
for(let i=0;i<130;i++){
 let u=rand()*15-7.5,v=rand()*13-6.5
 if(r(4)&&max(A(u)-5,A(v)-4)>2)continue
 leaf(...iso(u,v))
}
for(let [u,v] of [[-3,-2],[3,2]]){
 let [x,y]=iso(u,v)
 for(let i=0;i<(u<0?174:67);i++){
 let k=rand()**1.5,a=rand()*PI*2
 leaf(x+S(a)*75*k,y+C(a)*39*k)
 }}
// borduras bajas y matas
for(let d of [-1,1])for(let k of [-1,1]){
 for(let l=0;l<2;l++)for(let i=0;i<165;i++){
 let [x,y]=iso(d*(l?4.16:.76+rand()*3.4),k*(l?.76+rand()*2.4:3.16))
 let t=rand()
 leaves(x,y-3,4,4,hedge,3+rand()*1.8)
 if(t<.11){
 for(let f=0;f<4;f++){
 let a=x+r(8)-4,b=y-r(5)-3
 line(a,y,a,b,0x494933);dot(a,b+1,0x903947);dot(a,b,r(2)?0xf5917b:0xe9bf7f)
 }}
 }
 for(let n=0;n<16;n++){
 let [x,y]=iso(d*(.98+rand()*3),k*(1+rand()*1.95))
 if(H(x,y)<42)continue
 for(let a=-4;a<=4;a+=2){let b=y+r(4);line(x+a,b,x+a+r(4)-2,b-2-r(4),hedge[r(5)+2])}
 }
}
save('pavimento-c3')
