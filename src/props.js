import * as T from 'three'
import {B,PI,TAU,sin,cos,abs,polar,v,mix,lit,metal,glaze,mirror,brass,gold,cream,white,wine,ruby,plum,sky,bulb,random,clamp} from './model'
import {rabbit} from './plush'
import {blade,exitSign} from './atrium'
const bronze=metal(0x854844),gilt=metal(gold),copper=metal(0xd77847),steel=mirror(0xb7c5c8),candy=glaze(0xe43852),velvet=0x8d1835,wood=0xaf5533,teal=0x207574,iron=0x493241
const neon=lit(0xff664e,1.822,3),pale=lit(0xffcc83,1.764,6),mint=lit(0x88ffe1,1.87,6)
export const ticket={x:-5.94,z:3.1,angle:.503}
export function tickets(w,A){
 const s=ticket,g=w.geo.at([s.x,0,s.z],[0,s.angle,0])
 const R=1.27
 g.cyl([0,.073,0],1.264,.146,velvet,48)
 g.cyl([0,.541,0],1.201,.803,cream,48)
 g.cyl([0,.954,0],1.293,.131,wood,48)
 for(let i=0;i<18;i++){
  const a=i*TAU/18,b=g.ring(a,1.199)
  b.box([0,.51,.0],[.237,.784,.052],i%3?candy:velvet)
  b.star([0,.533,.032],.087,gilt,.0,.012)
  if(i%3===0){
   let c=b.at([.469,0,-.349])
   c.cyl([0,1.814,0],.062,1.779,0xffac63,12)
   for(let y of [1.17,1.334,2.276,2.494])c.cyl([0,y,0],.083,.043,gilt,10)
   c.cyl([0,1.796,0],.068,.858,velvet,10)
  }
 }
 for(let [y,r] of [[.142,1.237],[.888,1.235],[.977,1.293],[2.554,1.42],[2.756,1.472]])g.tor([0,y,0],r,.024,gilt,undefined,48,6)
 g.cyl([0,2.68,0],1.437,.256,velvet,48)
 g.cyl([0,2.526,0],1.18,.074,lit(0xffdc9d,1.07),36)
 for(let i=0;i<18;i++){
  const c=i%2?0xe41d43:cream,a=i*TAU/18
  g.surf(5,4,(u,v)=>polar(a+(u-.5)*TAU/18,.099+1.413*v,3.612-.842*v**.69+.037*sin(PI*u)*v),c)
  g.surf(1,8,(u,v)=>polar(a+(u-.5)*TAU/18,1.466,2.791-v*(.283+.178*sin(PI*u))),c)
  let b=g.ring(a,1.469)
  b.ball([0,2.502,.013],.061,bulb)
  b.ball([0,2.759,.037],.037,gilt)
 }
 g.ball([0,3.629,0],.159,gilt,16)
 g.cyl([0,3.856,0],.028,.42,gilt,8)
 g.surf(1,7,(u,v)=>[u*.67,3.757+v*.362+.054*sin(u*TAU),.055*sin(u*TAU)],ruby)
 const sign=g.at([0,2.44,1.394])
 sign.box([0,0,0],[1.781,.528,.144],gilt,[],.072)
 sign.panel([0,0,.075],[1.713,.449],lit(0xffe4b0,1.316,6),A.ticket)
 for(let d of [-1,1])for(let j=0;j<8;j++)sign.ball([-.742+j*.212,.247*d,.062],.032,pale,6)
 for(let i of [-1,1]){
  const a=g.ring(i*.911,1.041)
  a.box([0,1.834,.012],[.624,1.505,.048],velvet)
  a.panel([0,1.845,.044],[.573,.979],lit(0xffe7bb,.992),A.ad)
  a.panel([0,1.182,.04],[.49,.151],lit(cream,1.013),A.ride)
 }
 // Ticket dispenser, staff bunny, rotary stool and a receipt
 g.box([0,1.003,.753],[1.641,.077,.602],wood)
 g.cyl([0,.666,.271],.408,.151,velvet,20)
 g.cyl([0,.414,.271],.056,.83,gilt,10)
 rabbit(g.at([0,.789,.464],[0,.012,0],.963),white,0xaf152e,1,16)
 g.box([.473,1.179,1.058],[.508,.34,.335],teal,[],.057)
 g.box([.473,1.177,1.23],[.411,.189,.033],iron,[],.016)
 g.box([.478,1.177,1.253],[.327,.061,.026],plum)
 g.cyl([.521,1.37,1.02],.082,.048,lit(0xff5541,1.869,3),12)
 g.panel([-.471,1.191,1.073],[.569,.171],cream,A.ride,[-.165,0,0])
 g.cyl([-.471,1.114,1.027],.023,.266,brass,8)
 g.cyl([-.471,1.055,1.027],.123,.024,gilt,12)
 const card=new B()
 card.box([0,0,.155],[.278,.008,.31],cream)
 card.panel([0,.005,.155],[.27,.298],lit(white,.977),A.stamp,[-PI/2,0,0])
 const holder=w.group(),mesh=w.chunk(card,holder)
 holder.position.set(s.x,0,s.z);holder.rotation.y=s.angle
 mesh.position.set(.478,1.17,1.23);mesh.rotation.x=.125
 w.on((t,s)=>{mesh.position.z=1.23-.246*(s.ticket||0);mesh.rotation.x=.122+.019*sin(t*1.75)})
 w.use('ticket',[-5.312,1.431,4.247],1.13,'取一张游园券')
}
function palm(b,seed,ht=1){
 const rng=random(seed)
 b.cyl([0,.12,0],.372,.241,bronze,16)
 b.cyl([0,.437,0],.409,.513,0xb34a57,16,[],.546)
 b.cyl([0,.702,0],.556,.11,cream,16)
 b.cyl([0,.758,0],.505,.016,0x382130,16)
 b.cyl([0,.639,0],.544,.041,gilt,16)
 const a=b.at([0,.719,0],[],ht)
 const c=[0x27766c,0x185348,0x568753,0x71a35b]
 for(let j=0;j<29;j++){
  const ang=j*2.399,r=.449+.556*rng(),high=.91+rng()*.866
  let branch=a.ring(ang,0)
  if(j<8){
   branch.rod([0,0,0],[0,high*.551,.193],.013,0x538949,5)
  }
  const z=(j%5)*.092,k=.314*high+j%3*.238
  const p=t=>[0,high*t-k*t*t+.285*sin(t*PI),r*t**1.52]
  branch.surf(6,2,(u,t)=>{
    let [x,y,q]=p(t),f=sin(t*PI)**.817*(.083+z*.131)
    return [(2*u-1)*f,y+Math.sin(u*PI)*.051*sin(t*PI),q]
  },c[j%4])
  if(j%4===0)branch.tube([p(0),p(.35),p(.72),p(.91)],.009,0x9eb963,4,7)
 }
}
function bench(b){
 for(let i=-2;i<=2;i++){
  b.box([0,.492,i*.101],[2.32,.053,.092],wood)
  b.box([0,.804+i*.115,-.287-.02*i],[2.32,.087,.054],wood,[-.16,0,0])
 }
 for(let j of [-1,1]){
  let g=b.at([.873*j,0,0])
  for(let i of [-1,1]){
   g.cyl([0,.238,.178*i],.038,.464,bronze,8)
   g.cyl([0,.041,.178*i],.084,.085,bronze,8)
  }
  g.box([0,.434,0],[.112,.084,.54],bronze)
  g.rod([0,.277,-.162],[0,1.083,-.302],.039,bronze,8)
  g.tube([[0,.474,.185],[0,.672,.151],[0,.731,-.067],[0,.716,-.227]],.034,bronze,6,8)
 }
}
function ropes(g,start,n,steps=18,r=4.88){
 let step=TAU/steps
 for(let j=0;j<=n;j++){
  let a=start+j*step,b=g.ring(a,r)
  b.cyl([0,.049,0],.193,.098,bronze,12,[],.08)
  b.cyl([0,.473,0],.029,.892,gilt,8)
  b.cyl([0,.219,0],.059,.311,gilt,9,[],.038)
  b.cyl([0,.842,0],.058,.074,gilt,9)
  b.ball([0,.943,0],.082,gilt,10)
  if(j!==n)g.tube([polar(a,r,.845),polar(a+.23*step,r-.098,.69),polar(a+.5*step,r-.129,.628),polar(a+.77*step,r-.098,.69),polar(a+step,r,.845)],.038,velvet,6,10)
 }
}
export function furniture(w,A){
 const g=w.geo
 for(let [i,[x,z,s]] of [[-8.181,4.894,.921],[5.952,6.231,.954],[8.932,-1.501,1.268],[-9.251,-4.381,1],[-4.546,-8.331,1.371],[3.927,-8.634,1.069],[13.723,4.25,1.271],[-5.281,9.067,1.324],[2.279,8.959,.836],[-13.991,.846,1.025],[8.55,10.343,.823]].entries())palm(g.at([x,0,z]),748+i,s)
 for(let [x,z,a] of [[-.68,-8.967,0],[-6.95,-5.874,.824],[5.841,7.98,-2.65],[-7.539,6.613,2.321],[4.314,9.155,PI]])bench(g.at([x,0,z],[0,a,0]))
 ropes(g,.355,4,18,4.838);ropes(g,2.265,6);ropes(g,4.65,3)
}
