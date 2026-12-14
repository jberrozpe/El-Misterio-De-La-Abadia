const stone = ['#49353a','#594143','#71504b','#845e50','#986e56','#b38462','#ca9b75','#e5b68b']
const oak = ['#211722','#33202a','#43272a','#57312d','#693b31','#814836','#985738','#b9784a']
const lime = ['#674644','#876050','#a87960','#b08a72','#bc9885','#c6a392','#cdab98','#d6b49f']
const shade = ['#53393e','#754f46','#926550','#997463','#a27e70','#ae8a7b','#b79283','#c19b88']

export function pavement(ctx:Canvas,gx:number,gy:number,clay:boolean){
 const put=brush(ctx)
 const palette=clay?['#48343c','#594149','#644f50','#725957','#795f5b','#846961','#907469','#9d8172','#b49881']:
 ['#352c36','#493e48','#56484c','#625557','#705e5c','#786961','#897469','#968275','#ad9582']
 for(let x=0;x<64;x++){
  const h=Math.ceil(Math.min(x+1,64-x)/2)
  for(let y=16-h;y<16+h;y++){
   const u=32*gx+y-16+(x+.5)/2,v=32*gy+y+16-(x+.5)/2
   const size=clay?16:24,row=Math.floor(v/size),w=clay?16:32,a=u+(clay?0:row%2*14)
   const col=Math.floor(a/w),i=mod(a,w),j=mod(v,size)
   const grain=field(u,v,2),cloud=field(u,v,7),piece=field(col+67,row,1)
   const chip=grain*.6+field(u,v,3)*.4
   const edge=Math.min(i,j),split=!clay&&piece<.16&&Math.abs(i-16)<.6
   let tone=Math.floor(2.5+piece*1.6+cloud*1.9+grain*.95)
   if(edge<1||split||edge<2&&chip<.22)tone=chip<.33?0:chip>.65?3:1
   else if(edge<2&&chip>.3)tone+=chip>.68?2:1
   else if(Math.min(w-i,size-j)<1.6&&chip<.52)tone--
   if(clay&&Math.min(u,v,224-u,224-v)<39)tone--
   put(x,y,palette[Math.min(8,Math.max(0,tone))])
  }
  for(let i=0;i<4;i++)put(x,16+h+i,palette[i===0?2:1])
 }
}
function timber(t:number,z:number){
 const n=field(t/5,z+Math.sin(t/8)*.5,1.4)
 return oak[z===0||z===8?0:z===7?5:z===1?1:Math.floor(1.35+n*4+.55*Math.sin(z*3+t/9))]
}
function plaster(t:number,z:number,dark:boolean,plane:number){
 const s=t+plane*67+(dark?351:0)
 const speck=field(s,z,1.45),bloom=field(s,z,5),age=field(s,z,13)
 const wear=age*.48+bloom*.30+speck*.22-Math.max(0,23-z,z-62)*.008
 if(z>=75)return timber(t,z-75)
 const joint=mod(t+Math.floor(z/10)*11,23)
 if(z<10||wear<.208){
   let value=Math.floor(2.7+field(Math.floor((t+Math.floor(z/10)*11)/23),Math.floor(z/10),1)*1.8+speck)
   if(joint===0||z%10===0)value=1
   else if(joint===1||z%10===9)value++
   return stone[Math.max(0,value-(dark?1:0))]
 }
 const raw=wear<.295?1:wear<.351?2:wear<.37?6:Math.floor(3.55+age*1.4+bloom*1.4+speck)
 const shadow=z>68?Math.floor((z-67)/2):z<15?1:0
 return (dark?shade:lime)[Math.max(0,Math.min(7,raw-shadow))]
}

