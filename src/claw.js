import * as T from 'three'
import {B,PI,TAU,sin,cos,abs,polar,v,mix,lit,metal,glaze,mirror,brass,gold,cream,white,wine,ruby,plum,sky,bulb,random,clamp,sm} from './model'
import {rabbit} from './plush'
import {blade} from './atrium'
const bronze=metal(0x864449),gilt=metal(gold),titan=metal(0xdee3da),candy=glaze(0xf04b66),rose=0xf29896,teal=0x207474,iron=0x322438
const neon=lit(0xff6b69,1.72,3),pale=lit(0xffd89d,1.76,6),mint=lit(0x73f7da,1.864,6)
export const games={pos:[5.963,0,3.241],yaw:-.562,s:1.46}
export const targetX=t=>.544*sin(1.529*t)
export const won=x=>Math.abs(x)<.129
export function machine(w,A){
 const {pos,yaw,s}=games
 const g=w.geo.at(pos,[0,yaw,0],s),glass=w.glass.at(pos,[0,yaw,0],s)
 const body=w.group()
 body.position.set(...pos);body.rotation.y=yaw;body.scale.setScalar(s)
 const lightteal=0x41bbaa
 g.box([0,.449,0],[1.564,.793,1.126],candy,[],.082)
 g.box([0,.096,0],[1.543,.146,1.083],teal,[],.057)
 g.box([0,.447,.557],[1.423,.558,.053],cream,[],.026)
 g.box([.146,.446,.598],[.702,.373,.061],teal,[],.03)
 g.box([.141,.421,.631],[.597,.218,.045],iron,[],.02)
 g.panel([.141,.56,.64],[.368,.1],lit(0xffe1bd,1.069),A.take)
 g.box([-.445,.448,.591],[.219,.416,.034],bronze,[],.012)
 g.box([-.445,.485,.626],[.041,.147,.035],plum)
 g.ball([-.441,.332,.65],.04,neon)
 g.box([0,.755,.666],[1.556,.17,.353],teal,[],.057)
 g.box([0,.83,.705],[1.462,.044,.3],cream,[],.018)
 g.box([0,.756,.855],[1.395,.028,.013],mint)
 g.cyl([-.321,.91,.66],.037,.151,bronze,10)
 g.ball([-.321,1.016,.66],.091,candy,12)
 g.cyl([.326,.863,.711],.128,.053,bronze,16)
 const button=new B()
 button.cyl([0,0,0],.109,.046,lit(0xee3535,1.321,2),24,[],.092)
 const sw=w.chunk(button,body);sw.position.set(.326,.899,.711)
 g.panel([0,.864,.691],[.317,.109],lit(cream,1.102),A.push,[-PI/2,0,0])
 for(let d of [-1,1]){
  for(let k of [-1,1]){
   const wall=g.at([d*.729,1.456,k*.489])
   wall.box([0,0,0],[.119,1.366,.108],lightteal,[],.023)
   wall.cyl([0,0,.051],.026,1.359,k===1?mint:pale,8)
   for(let y of [-.574,.571])wall.box([0,y,.003],[.132,.033,.123],gilt)
  }
  glass.panel([d*.73,1.455,0],[.871,1.27],0x78cccb,undefined,[0,d*PI/2,0])
  g.box([.694*d,.809,0],[.082,.132,.991],teal)
  g.box([.691*d,.873,0],[.041,.045,.928],mint)
 }
 glass.panel([0,1.443,.503],[1.372,1.255],0x78d7d3)
 g.box([0,1.405,-.51],[1.411,1.272,.059],cream)
 g.panel([0,1.468,-.47],[1.417,1.327],lit(0xb6b5ed,.911),A.moon)
 g.box([0,2.105,0],[1.596,.266,1.134],candy,[],.058)
 g.box([0,1.973,0],[1.635,.089,1.096],lightteal,[],.035)
 g.box([0,1.926,.0],[1.388,.049,.889],lit(0xffecd9,1.383))
 blade(g,0,2.15,.578,1.489,.353,A.catch,lit(0xffecd3,1.31),cream,.065)
 for(let j=0;j<=10;j++)g.ball([(j-5)*.141,2.361,.595],.03,bulb,6)
 g.star([0,2.439,.09],.312,gilt,.131,.074)
 g.star([0,2.439,.137],.265,lit(0xffc356,1.51),.131,.012)
 for(let d of [-1,1])g.star([d*.482,2.39,.087],.136,mint,d*.21,.057)
 // A lower bed of small pastel prizes, plus a white rabbit on top.
 const colors=[0xfab684,0x64cfca,0xce8fba,0xf78596,0x7b9de1]
 for(let i=0;i<6;i++){
  const b=g.at([-.573+.234*i,.826,-.226],[0,.27*sin(3*i),sin(i*2.361)*.297],.319)
  rabbit(b,colors[i%5],i%2?teal:wine,2,7)
 }
 for(let i=0;i<5;i++){
  if(i===2)continue
  const b=g.at([-.524+.262*i,.814,.174],[-.197,.051*sin(i),.186*cos(i*3.29)],.284)
  rabbit(b,colors[(i+2)%5],gold,0,7)
 }
 for(let d of [-1,1]){
  g.panel([.582*d,1.723,.532],[.144,.151],lit(0xffddae,.978),A.badge)
  g.star([d*.591,1.568,.534],.039,lit(0xffd157,1.42))
  g.star([d*.553,1.647,.534],.033,lit(0xff96be,1.386),.0,0,4)
 }
 const prize=new B()
 rabbit(prize,white,ruby,0,14)
 const toy=w.chunk(prize,body);toy.scale.setScalar(.303)
 const track=new B(),hang=w.group(body),claw=w.group(hang),fingers=[]
 track.box([0,1.853,.093],[1.384,.038,.06],titan)
 track.cyl([0,1.874,.3],.019,1.41,titan,8,[0,0,PI*.5])
 w.chunk(track,body)
 const trolley=new B()
 trolley.box([0,1.841,0],[.243,.108,.344],candy,[],.026)
 trolley.box([0,1.823,.163],[.186,.032,.021],neon)
 w.chunk(trolley,hang)
 const hoist=new B()
 hoist.cyl([0,-.5,0],.014,1,iron,7)
 const cable=w.chunk(hoist,hang);cable.position.y=1.82
 const jaw=new B()
 jaw.cyl([0,0,0],.071,.132,titan,12,[],.048)
 jaw.cyl([0,-.054,0],.075,.037,teal,12)
 jaw.ball([0,-.075,0],.048,gilt,9)
 w.chunk(jaw,claw)
 for(let i=0;i<3;i++){
  const q=new B()
  q.rod([0,0,0],[.134,-.079,0],.013,titan,7)
  q.rod([.134,-.079,0],[.118,-.218,0],.015,titan,7)
  q.ball([.134,-.079,0],.022,gilt)
  q.rod([.118,-.218,0],[.058,-.249,0],.014,teal,7)
  const arm=w.chunk(q,claw)
  arm.rotation.order='YXZ';arm.rotation.y=i*TAU/3;arm.position.y=-.056
  fingers.push(arm)
 }
 w.on((t,state)=>{
  let time=state.motor,grab=state.grab,u=grab?.t??-1,h=grab?.x??0,lucky=won(h)
  let down=sm(u/.93)-sm((u-1.31)/.89),shut=sm((u-.891)/.346)-sm((u-2.971)/.344)
  let go=sm((u-2.19)/.78),back=sm((u-3.261)/.715),fall=sm((u-3.05)/.671)
  let x=u<0?targetX(time):mix(mix(h,lucky?.141:h,go),targetX(time),back),z=.21+(go-back)*(lucky?.188:0)
  hang.position.set(x,0,z)
  claw.position.y=1.669-down*.36;cable.scale.y=.158+down*.36
  claw.rotation.y=.327*t;claw.rotation.z=.052*sin(t*3.06)*(1-down)
  fingers.forEach(f=>f.rotation.z=.434-.47*shut)
  let caught=u>=1.195&&lucky
  toy.visible=!state.hasBunny||caught&&u<3.71
  toy.position.set(caught?.141*go:.0,caught?.884+.36*(1-down)-fall*.941:.884,caught?.212+go*.188:.212)
  toy.rotation.z=caught?.051*sin(4*t)*(1.-down):.021*sin(t*1.562)
  sw.position.y=.899-.028*(u>=0&&u<.32?1:0)
 })
 w.use('claw',[5.36,1.979,3.938],1.479,'抓一只白兔')
}
function cabinet(b,A,i){
 let c=i%2?0x9b3659:0x15617a
 b.box([0,.512,0],[.767,1.023,.752],c,[],.038)
 b.box([0,1.389,-.111],[.788,.847,.572],iron,[.123,0,0])
 b.box([0,1.804,-.015],[.802,.241,.797],c,[],.043)
 b.panel([0,1.804,.391],[.726,.191],lit(cream,1.259,3),i%2?A.toy:A.arcade)
 b.panel([0,1.426,.227],[.638,.448],lit(0xffc7ca,1.41,7),i%3===1?A.tv:A.palace,[-.129,0,0])
 b.box([0,1.036,.19],[.766,.12,.61],0xe8baa2,[-.033,0,0])
 for(let j of [-1,1]){
  b.box([.391*j,1.364,.0],[.037,.762,.692],c,[-.146,0,0])
  b.box([.388*j,.423,.38],[.018,.739,.014],i%2?mint:neon)
  b.cyl([j*.221,1.126,.327],.019,.107,bronze,7)
  b.ball([j*.221,1.166,.327],.041,candy,10)
  b.cyl([j*.081,1.11,.359],.03,.036,pale,8)
 }
 b.box([0,.615,.386],[.221,.193,.053],plum)
 b.box([0,.644,.421],[.038,.088,.018],gilt)
}
export function arcade(w,A){
 const g=w.geo.at([-9.715,.0,-1.522],[0,1.253,0])
 for(let i=0;i<4;i++){
  cabinet(g.at([(i-1.5)*1.192,0,0],[],1.285),A,i)
  if(i!==2){
   let b=g.at([(i-1.5)*1.192,0,1.],[0,i*.45,0])
   b.cyl([0,.563,0],.308,.134,candy,16)
   for(let j=0;j<4;j++)b.rod(polar(j*PI/2,.209,.01),polar(j*PI/2,.163,.571),.025,bronze,7)
  }
 }
 g.box([0,1.674,-.807],[5.259,3.361,.271],teal)
 blade(g,0,2.939,-.456,3.868,.801,A.arcade,lit(0xffb8cc,1.51,3))
 for(let d of [-1,1])g.box([d*2.46,1.728,-.535],[.052,3.341,.079],mint)
 w.use('tv',[-9.135,1.785,-.739],1.933,'看寻人启事')
}
