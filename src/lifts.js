import * as T from 'three'
import {B,PI,TAU,sin,cos,abs,polar,v,mix,lit,metal,glaze,mirror,brass,gold,cream,white,wine,ruby,plum,sky,bulb,random,clamp,sm} from './model'
import {blade,exitSign} from './atrium'
import {rabbit} from './plush'
const bronze=metal(0x824351),gilt=metal(0xe5a351),teal=0x24675a,steel=mirror(0xa39192),cadet=0xdaae99,brushed=[0xc6a596,-6],marble=[0xfce1b5,-5],stone=0xe4bea1,iron=0x342137
const pale=lit(0xffdaa4,1.58,6),mint=lit(0x82fff0,1.5,6),amber=lit(0xff9734,1.974,2),go=lit(0xb2fde5,1.376,2)
export const EL=[11.54,0,1.342],ang=PI*5/16,forward=(r,y=1.57,x=0)=>[sin(ang)*r-cos(ang)*x,y,cos(ang)*r+sin(ang)*x]
export function elevator(w,A){
 const yaw=-PI*.5,g=w.geo.at(EL,[0,yaw,0]),car=w.group(),o=1.011
 car.position.set(...EL);car.rotation.y=yaw
 // Marble surrounds with a real recessed cabin behind the doors
 for(let d of [-1,1]){
  g.box([d*2.164,1.926,-.38],[2.296,3.891,.734],marble)
  for(let i=0;i<3;i++)g.box([d*(1.46+i*.707),1.934,.006],[.013,3.818,.009],0x91694f)
  for(let i=0;i<5;i++)g.box([d*2.164,i*.71+.296,.009],[2.227,.014,.007],0xbe8c79)
  g.box([d*2.164,.133,.01],[2.32,.266,.094],bronze)
  g.box([d*1.064,1.445,.047],[.172,2.89,.211],steel)
  g.box([d*1.19,1.444,.045],[.052,2.883,.072],gilt)
  g.box([d*.959,1.388,-1.303],[.091,2.78,2.276],brushed)
  g.box([d*.911,1.16,-1.331],[.026,1.84,2.138],0x722b40)
  for(let h of [.274,.313,1.824,1.893])g.box([d*.895,h,-1.33],[.035,.022,2.18],gilt)
  g.rod([d*.821,.881,-.394],[d*.821,.881,-2.28],.043,gilt,10)
 }
 g.box([0,2.79,-.984],[2.191,.159,2.856],bronze)
 g.box([0,3.493,-.588],[6.596,1.202,1.161],bronze)
 g.box([0,2.868,.047],[2.388,.137,.211],steel)
 g.box([0,3.401,.046],[6.241,.798,.091],0x502340)
 g.box([0,2.974,.111],[6.32,.043,.096],pale)
 g.box([0,3.834,.111],[6.32,.048,.084],pale)
 g.panel([-1.91,3.411,.111],[1.924,.497],lit(0xffdab3,1.083),A.lift)
 g.panel([1.669,3.411,.111],[1.521,.493],lit(0xffdeb4,1.061),A.night)
 g.box([0,1.359,-2.453],[2.184,2.728,.084],brushed)
 g.box([0,1.399,-2.401],[1.638,2.114,.037],mirror(0xe1b2a4))
 for(let d of [-1,1]){
   g.box([d*.767,1.368,-2.377],[.038,1.931,.035],pale)
   g.box([0,1.391+.979*d,-2.377],[1.572,.028,.035],gilt)
 }
 g.panel([0,1.632,-2.358],[.451,.342],lit(0xffa346,1.46,2),A['b4½'])
 g.panel([0,1.27,-2.372],[.978,.26],lit(0xffddb0,1.05,2),A.come)
 g.rod([-.859,.862,-2.357],[.877,.862,-2.357],.04,gilt,12)
 g.box([0,.025,-1.071],[2.318,.056,2.754],iron)
 g.box([0,.059,-1.095],[1.807,.024,2.473],0x884454)
 for(let i=-12;i<=12;i++)g.box([.074*i,.072,.007],[.037,.025,.23],steel)
 for(let i=0;i<6;i++)g.box([0,2.687,-.28-i*.348],[1.711,.081,.249],pale)
 const doors=[-1,1].map(d=>{
  const panel=new B()
  panel.box([.488*d,1.416,-.124],[.973,2.81,.099],brushed)
  panel.box([.488*d,1.451,-.071],[.842,2.516,.017],steel)
  panel.box([.488*d,1.46,-.059],[.764,2.42,.019],brushed)
  panel.box([.073*d,1.389,-.067],[.021,2.779,.031],gilt)
  for(let h of [.331,.41,2.36,2.422])panel.box([d*.49,h,-.046],[.917,.017,.015],gilt)
  let star=panel.at([.509*d,1.474,-.031],[],[.73,1,.845])
  star.star([0,0,0],.295,bronze,0,.019,4)
  star.star([0,0,.01],.21,gilt,0,.018,4)
  for(let i of [-1,1])star.star([.217*i,.242*i,.0],.063,gilt,0,.023,4)
  return w.chunk(panel,car)
 })
 // Art-deco indicator, address plate and oversized brass buttons
 g.box([0,3.408,.112],[1.491,.612,.169],gilt,[],.067)
 g.box([0,3.412,.196],[1.343,.534,.053],0x170f1d,[],.025)
 let boards=[]
 for(let i=0;i<7;i++){
  let text=new B()
  text.panel([.109,3.441,.232],[.565,.45],amber,A['b'+(i===0?'4½':i)])
  text.panel([-.423,3.426,.232],[.216,.177],amber,A['b'+(i>=5?'▼':'▲')])
  boards.push(w.chunk(text,car,1))
 }
 blade(g,-2.053,1.624,.089,1.242,1.747,A.guide,lit(0xffebcf,.992,8),gilt,.107)
 for(let d of [-1,1]){
  const c=g.at([2.679*d,0,.092])
  c.cyl([0,1.963,.0],.074,.987,pale,10)
  for(let k of [-1,1])c.cyl([0,1.972+k*.497,0],.094,.181,bronze,10)
 }
 const b=g.at([1.672,1.586,.069])
 b.box([0,0,0],[.642,1.826,.133],bronze,[],.062)
 b.box([0,0,.066],[.577,1.765,.033],brushed,[],.014)
 for(let k=0;k<7;k++)b.box([0,.642+k*.022,.089],[.373,.011,.008],iron)
 b.box([0,.438,.104],[.399,.217,.053],iron,[],.024)
 b.panel([0,.451,.138],[.225,.159],amber,A['b4'])
 for(let [i,label] of ['▲','4½','▼'].entries()){
  let cy=.148-i*.324,c=i===1?amber:gilt
  b.cyl([0,cy,.114],.137,.052,iron,26,[PI/2,0,0])
  b.cyl([0,cy,.139],.121,.035,c,26,[PI/2,0,0])
  b.cyl([0,cy,.159],.101,.019,i===1?0x631830:bronze,24,[PI/2,0,0])
  b.panel([0,cy,.181],i===1?[.18,.139]:[.116,.104],i===1?lit(0xffd969,1.91,2):lit(cream,1.26,6),A['b'+label])
 }
 b.panel([0,-.739,.087],[.263,.081],cream,A.line)
 for(let side of [-1,1])for(let d of [-1,1])b.ball([.238*d,.798*side,.087],.019,gilt,6)
 g.box([0,.018,.74],[2.171,.025,.056],gold)
 g.panel([0,.031,1.144],[1.44,.345],lit(gold,.883),A.line,[-PI/2,0,0])
 w.on((t,s)=>{
  const l=s.lift??-1
  let i=l>=0?[4,4,5,6,1,2,3,4,5,4,0,0][Math.min(11,Math.floor(l*1.99))]:[4,4,4,4,5,5,6,5,4,4,4,4,3,2,2,1,2,3][Math.floor(t*.865)%18]
  boards.forEach((b,j)=>b.visible=i===j)
  let slide=sm((l-.397)/1.144)-sm((l-3.048)/1.043)
  doors[0].position.x=-.96*slide;doors[1].position.x=.96*slide
 })
 w.use('lift',[11.255,1.409,3.017],.789,'按下 4½')
 w.use('index',[11.31,1.73,-.727],.861,'查楼层索引')
}

export function passage(w,A){
 const part=new B(),g=part.at([0,0,0],[0,PI+ang,0])
 g.box([0,3.828,-26.766],[6.647,.692,30.812],marble)
 g.box([0,1.861,-42.176],[6.618,3.89,.456],stone)
 g.box([0,1.773,-41.897],[4.377,3.477,.213],iron)
 for(let d of [-1,1]){
  g.box([d*1.09,1.462,-41.732],[2.116,2.839,.189],mirror(0x9ec68a))
  g.box([d*1.088,1.05,-41.591],[2.073,.069,.075],mint)
  g.box([d*1.091,2.881,-41.589],[2.117,.158,.118],brushed)
  g.box([2.885*d,1.743,-26.768],[.371,3.806,30.227],stone)
  g.box([2.642*d,.201,-26.726],[.128,.4,30.262],teal)
  g.box([2.596*d,2.962,-26.735],[.25,.158,30.353],teal)
  g.box([2.595*d,2.84,-26.735],[.219,.067,30.353],cream)
  g.box([1.991*d,.005,-26.737],[.079,.01,30.387],teal)
  g.box([1.874*d,.006,-26.737],[.025,.01,30.387],teal)
  g.box([1.975*d,3.448,-26.737],[.028,.062,30.364],0x938b77)
 }
 for(let j=0;j<31;j++)g.box([0,3.459,-11.54-j],[5.608,.03,.015],0x8e7763)
 for(let i=0;i<8;i++){
  let r=12.192+i*3.862,b=g.at([0,0,-r])
  for(let d of [-1,1]){
   const x=b.at([d*2.607,0,-1.847],[0,-d*PI/2,0])
   x.box([0,1.515,0],[3.247,2.47,.163],[0xd8cfaa,-4])
   x.box([0,.243,.063],[3.244,.106,.163],bronze)
   x.box([0,1.583,.103],[.043,2.545,.069],bronze)
   x.box([0,2.777,.063],[3.23,.181,.197],0x6b7164)
   x.panel([.497,1.592,.103],[.896,.256],lit(0xffeaaa,.773),i%2?A.shut:A.back)
   b.box([d*2.409,1.728,0],[.919,3.491,.528],marble)
   b.box([d*2.403,.238,0],[.954,.47,.572],teal)
   b.box([d*2.403,.481,0],[.969,.039,.586],bronze)
   for(let k=0;k<6;k++)b.box([d*2.395,.81+k*.398,0],[.939,.009,.54],0xbbae8b)
   if(i%3===0||i%3===1&&d<0)b.panel([d*2.41,1.832,.299],[.606,.985],0xffd5aa,i===3?A.tv:A.ad)
   else{
    b.box([d*2.41,1.633,.291],[.603,.231,.083],teal)
    b.panel([d*2.41,1.642,.343],[.547,.165],go,A[d<0?'right':'left'])
   }
  }
  const a=b.at([0,3.367,-1.7])
  for(let d of [-1,1]){
   a.box([.583*d,.0,.0],[.643,.146,1.951],0xdad2ae)
   a.box([.583*d,-.078,0],[.566,.019,1.824],0x806955)
   for(let k of [-1,1])a.box([d*.583+k*.14,-.097,.0],[.118,.043,1.767],lit(i%3===2?0xb5ffed:0xfff7bb,i===3?.58:1.929,i===2?3:7))
  }
  if(i%2===0)exitSign(b,A,'on',0,2.839,.043,1.438,.398)
  if(i%2===1){
   let arrow=b.at([0,.014,-.29],[-PI/2,0,0])
   arrow.shape([[-.083,-.535],[.083,-.535],[.083,.247],[.279,.247],[0,.688],[-.279,.247],[-.083,.247]],0,lit(0x69e996,.849,2))
  }
 }
 exitSign(g,A,'on',0,3.114,-41.366,1.476,.218)
 const lounge=g.at([-1.493,0,-21.568],[0,PI/2,0])
 for(let i=-1;i<=1;i++){
  let a=lounge.at([i*.532,0,0])
  a.box([0,.468,0],[.5,.098,.493],i===0?0xffbd46:0xe55741,[],.048)
  a.box([0,.766,-.238],[.5,.597,.086],i===0?0xffbd46:0xe55741,[-.166,0,0],.04)
  a.box([0,.386,0],[.5,.067,.063],teal)
 }
 for(let d of [-1,1])lounge.cyl([d*.612,.201,0],.049,.414,bronze,8)
 let toy=new B()
 rabbit(toy.at([0,.532,.033],[],.624),white,ruby,0,14)
 const pal=w.chunk(toy)
 pal.position.copy(v(forward(21.568,.0,-1.493)));pal.rotation.y=PI+ang+PI/2
 w.on((t,s)=>pal.visible=!!s.hasBunny||s.loop>0)
 const back=w.geo
 back.box([5.734,1.923,15.259],[10.785,4.,.511],cadet,[0,.357,0])
 back.box([-1.725,1.949,18.771],[5.664,4.013,.391],marble)
 back.box([14.634,1.94,1.593],[.456,4.018,8.108],cadet)
 const gallery=back.at([6.736,2.144,13.72],[0,PI+.373,0])
 gallery.box([0,0,0],[5.661,3.371,.368],wine)
 gallery.panel([0,.0,.218],[5.361,3.121],lit(0xffd1a7,1.042,3),A.cinema)
 const wall=back.at([8.103,0,8.336],[0,-2.384,0])
 exitSign(wall,A,'on',0,3.163,.0,1.97,.842)
 w.chunk(part,w.scene,1)
 w.use('exit',forward(11.731,2.513),1.929,'沿出口走')
 w.use('return',forward(23.61,2.09),1.489,'继续往前')
}
