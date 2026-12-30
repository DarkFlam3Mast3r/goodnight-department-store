import * as T from 'three'
import {random,PI,TAU,sin,cos} from './model'
const cream='#ffedbc',berry='#ab1637',pink='#ffa3a4',mint='#b8fff3',purple='#441d44',gold='#ffbf63',dark='#211939'
const type='"Microsoft YaHei","PingFang SC",sans-serif',ser='"STSong","SimSun","Songti SC",serif'
function label(c,str,x,y,max,sz,col,b='bold',font=type,stroke,th=5){
 c.textAlign='center';c.textBaseline='middle';c.font=b+' '+sz+'px '+font
 if(stroke){c.strokeStyle=stroke;c.lineWidth=th;c.lineJoin='round';c.strokeText(str,x,y,max)}
 c.fillStyle=col;c.fillText(str,x,y,max)
}
function ellipse(c,x,y,w,h,col,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,TAU);c.fillStyle=col;c.fill()}
function round(c,x,y,w,h,col,r=0,stroke){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=4;c.stroke()}
}
function sparkle(c,x,y,r,col,n=4){c.beginPath();for(let i=0;i<n*2;i++){let s=i%2?.38:1;c.lineTo(x+r*sin(i*PI/n)*s,y-r*cos(i*PI/n)*s)}c.fillStyle=col;c.fill()}
function bunny(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 for(let d of [-1,1]){
  ellipse(c,d*30,-52,16,50,cream,d*.36)
  ellipse(c,d*31,-54,8,38,pink,d*.36)
 }
 ellipse(c,0,0,58,45,cream)
 for(let d of [-1,1]){
  ellipse(c,d*23,0,5.6,7,purple)
  ellipse(c,d*23-2,-2,1.7,1.7,cream)
  ellipse(c,d*36,12,9,5,pink)
 }
 ellipse(c,0,7,5,3,berry)
 c.lineWidth=2.6;c.strokeStyle=purple;c.beginPath();c.moveTo(-10,12);c.quadraticCurveTo(-7,20,0,11);c.quadraticCurveTo(7,20,10,12);c.stroke()
 for(let d of [-1,1])ellipse(c,d*15,46,14,11,berry,d*.34)
 ellipse(c,0,45,9,8,'#f34f54')
 c.restore()
}
export async function makeAtlas(){
 const N=4096,canvas=document.createElement('canvas');canvas.width=canvas.height=N
 const c=canvas.getContext('2d',{alpha:true}),a={},rng=random(349)
 const region=(x,y,w,h)=>[(x+1)/N,1-(y+h-1)/N,(w-2)/N,(h-2)/N]
 let ox=0,oy=0,row=0
 function stamp(key,w,h,f){
  if(ox+w+6>N){oy+=row;ox=0;row=0}
  if(oy+h+6>N)throw Error('atlas '+key)
  c.save();c.translate(ox+3,oy+3);c.beginPath();c.rect(0,0,w,h);c.clip();f(c,w,h);c.restore()
  a[key]=region(ox+3,oy+3,w,h)
  ox+=w+6;row=Math.max(row,h+6)
 }
 const mural=document.getElementById('mural');await mural.decode()
 stamp('mural',2060,764,(c,w,h)=>c.drawImage(mural,0,0,w,h))
 a.moon=region(666,0,728,720);a.palace=region(0,102,600,600);a.pony=region(1094,280,508,410);a.wheel=region(1565,175,480,480)
 stamp('guide',540,760,(c,w,h)=>{
  round(c,0,0,w,h,'#fff3c8');round(c,10,10,w-20,h-20,'#fff3c8',6,berry)
  label(c,'晚 安 百 货',w/2,75,358,58,berry,'900',ser)
  label(c,'G O O D N I G H T    ／    F L O O R    G U I D E',w/2,133,460,16,berry)
  let rows=[['6','空 中 餐 厅','RESTAURANTS'],['5','家 具  ·  电 器','HOMEWARE'],['4','童 装  ·  玩 具','CHILDREN'],['3','男 士  ·  运 动','MENSWEAR'],['2','女 士  ·  鞋 包','WOMENSWEAR'],['1','珠 宝  ·  香 水','PERFUMERY'],['B1','超 级 市 场','SUPERMARKET']]
  rows.forEach(([n,k,en],i)=>{
   let y=202+i*76
   round(c,31,y-38,w-62,1,'#bd6e62')
   label(c,n,88,y+4,85,55,berry,'bold','Georgia,serif')
   label(c,k,317,y-6,305,31,purple,'bold',ser)
   label(c,en,317,y+22,300,13,purple)
  })
  label(c,'每  日  营  业  时  间        9 : 0 0   —   2 1 : 3 0',w/2,708,450,20,berry)
 })
 stamp('ad',466,760,(c,w,h)=>{
  let l=c.createLinearGradient(0,0,0,h);l.addColorStop(0,'#502369');l.addColorStop(.6,'#e66788');l.addColorStop(1,'#ffbd88');round(c,0,0,w,h,l)
  for(let i=0;i<75;i++)sparkle(c,rng()*w,rng()*h,2+10*rng(),cream)
  c.save();c.translate(w*.5,318);c.rotate(-.08)
  ellipse(c,0,95,183,160,gold);bunny(c,0,110,2.15);c.restore()
  label(c,'梦 游 乐 园',w/2,102,423,74,cream,'900',type,berry,12)
  label(c,'S T A R L I G H T    P A R K',w/2,167,405,21,cream)
  c.drawImage(mural,0,560,2060,202,-325,512,1120,250)
  label(c,'凭 此 券 免 费 乘 坐 木 马 一 次',w/2,636,429,25,cream,'bold',type,berry,8)
  label(c,'★    ADMIT ONE    ★',w/2,689,430,23,berry)
 })
 stamp('cinema',890,650,(c,w,h)=>{
   round(c,0,0,w,h,dark);c.drawImage(mural,438,0,1150,764,0,0,w,575)
   round(c,0,h-98,w,98,purple)
   label(c,'今晚放映   ·   《 月亮睡着了 》',w/2,h-48,w*.94,50,cream,'bold',ser)
   label(c,'★     G O O D N I G H T      C I N E M A      ★',w/2,44,w-70,22,cream)
 })
 stamp('crown',1300,280,(c,w,h)=>{
  round(c,0,0,w,h,'#5a1440',120,gold)
  round(c,12,12,w-24,h-24,berry,115,cream)
  for(let i=0;i<60;i++)sparkle(c,rng()*w,rng()*h,2+rng()*11,'#ef6a67')
  for(let d of [-1,1]){sparkle(c,w/2+d*515,140,72,gold,5);sparkle(c,w/2+d*515,140,56,cream,5)}
  label(c,'旋 转 木 马',w/2,117,865,158,gold,'bold',ser,purple,16)
  label(c,'旋 转 木 马',w/2,110,865,158,cream,'bold',ser)
  label(c,'★     M O O N L I G H T    C A R O U S E L     ★',w/2,222,804,31,cream)
 })
 stamp('shop',1310,260,(c,w,h)=>{
  for(let d of [-1,1]){sparkle(c,w/2+d*568,121,90,gold,5);sparkle(c,w/2+d*568,121,68,cream,5)}
  label(c,'晚 安 百 货',w/2,117,953,189,berry,'900',ser,'#ff6095',21)
  label(c,'晚 安 百 货',w/2,117,953,189,cream,'900',ser)
  label(c,'G O O D N I G H T    D E P A R T M E N T    S T O R E',w/2,229,1095,30,cream)
 })
 const ads=[['ticket','售 票 处','T I C K E T S',berry,cream],['catch','兔 兔 星 球','CATCH  A  STAR','#198881',cream],['candy','棉 花 糖','COTTON CANDY',pink,berry],['kids','小 熊 童 装',' LITTLE  BEAR ',gold,berry],['film','月 亮 剧 场','MOON CINEMA',purple,cream],['toy','星 星 玩 具','TOY  BOX',berry,cream],['cafe','香 草 冰 室','VANILLA',mint,purple],['arcade','电 子 游 戏','GAME  CENTER','#45375a',mint],['lost','失 物 招 领','LOST  &  FOUND','#f6988c',purple],['night','晚 安 百 货','GOODNIGHT',berry,cream],['lift','客  梯','E L E V A T O R S',dark,gold],['magic','魔 术 乐 园','FUN  PARK',purple,pink]]
 ads.forEach(([key,str,en,bg,fg])=>stamp(key,650,166,(c,w,h)=>{
  round(c,0,0,w,h,bg)
  round(c,6,6,w-12,h-12,bg,12,fg)
  label(c,str,w/2,66,w-166,80,fg,'900',ser)
  label(c,en,w/2,130,w-135,25,fg,'bold','Georgia,serif')
  for(let i of [-1,1])sparkle(c,w/2+i*270,h/2,26,fg,5)
 }))
 for(let dir of ['right','left','on']){
  stamp(dir,510,154,(c,w,h)=>{
   round(c,0,0,w,h,'#05815d');round(c,5,5,w-10,h-10,'#05815d',6,'#e3ffda')
   label(c,'安 全 出 口',w/2,60,286,51,'#e3ffda')
   label(c,'E  X  I  T',w/2,119,225,31,'#e3ffda')
   for(let d of [-1,1])label(c,dir==='right'?'→':dir==='left'?'←':'↑',w/2+d*201,78,84,85,'#e3ffda')
  })
 }
 stamp('tv',512,382,(c,w,h)=>{
   const colors=['#f4e3c2','#efc556','#72c9b9','#80be62','#cc589b','#d43a49','#5c49ba']
   colors.forEach((k,i)=>round(c,i*w/7,0,w/7+1,h*.81,k))
   round(c,0,h*.8,w,h*.2,'#180b2a')
   round(c,0,119,w,158,purple)
   label(c,'寻 人 启 事',w/2,176,440,65,cream,'bold',ser)
   label(c,'请   走   散   的   大   人',w/2,243,424,32,cream)
   label(c,'到   四   层   半   来   接   你   的   小   朋   友',w/2,342,462,27,cream)
   for(let i=0;i<h;i+=4)round(c,0,i,w,1,'#13052980')
 })
 for(let v of ['4½','1','2','3','4','5','6','B1','▲','▼','½','◀▶','▶◀','✽','叮','4F','5F','6F','7F','8F','9F','10F','11F','12F']){
  stamp('b'+v,142,108,(c,w,h)=>label(c,v,w/2,h*.54,w*.88,86,'#fff','bold','Arial,sans-serif'))
 }
 for(let [key,title,sub] of [['push','按 下 抓 取','PUSH'],['take','礼 物 出 口','PRIZE'],['ride','每次 一 元','ONE RIDE'],['shut','今 日 营 业 结 束','CLOSED'],['line','请 在 黄 线 外 等 候','PLEASE WAIT'],['next','下 一 层','NEXT FLOOR'],['safety','请 扶 好 扶 手 带','HOLD THE HANDRAIL'],['come','欢 迎 再 次 光 临','SEE YOU AGAIN'],['back','本 层 暂 停 营 业','STAFF ONLY'],['pause','休 息 中','ON BREAK']]){
  stamp(key,438,132,(c,w,h)=>{
   round(c,0,0,w,h,cream);round(c,6,6,w-12,h-12,cream,8,berry)
   label(c,title,w/2,52,w-46,48,berry,'bold',ser);label(c,sub,w/2,100,w-60,22,berry)
  })
 }
 stamp('badge',292,310,(c,w,h)=>{ellipse(c,146,155,143,148,berry);ellipse(c,146,155,132,136,pink);bunny(c,146,187,1.55)})
 stamp('stamp',336,246,(c,w,h)=>{
  round(c,0,0,w,h,'#ffedc8');round(c,7,7,w-14,h-14,cream,6,berry)
  label(c,'晚 安 百 货  ·  游 园 券',w/2,39,w-38,26,berry)
  label(c,'4½',w/2,119,w-100,103,berry,'bold','Georgia,serif')
  label(c,'№   0 0 0 0 0 1',w/2,208,w-54,25,berry)
 })
 const t=new T.CanvasTexture(canvas);t.anisotropy=4;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter
 a.map=t;return a
}
