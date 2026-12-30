import * as T from 'three'
import {B,PI,TAU,sin,cos,abs,polar,v,mix,lit,metal,glaze,mirror,brass,gold,cream,white,wine,ruby,plum,sky,bulb} from './model'
import {rabbit} from './plush'
import {horse} from './horse'
const gilt=metal(0xffbe53),rim=metal(0xffdd83),amber=lit(0xffbe5d,1.8,1),ivory=lit(0xffdeb0,2.5,1),cherry=glaze(0xc0133a),red=0xda1e3b,pink=0xff6c75
const trim=(b,y,r,t,c=gilt,n=96)=>b.tor([0,y,0],r,t,c,undefined,n,6)
function row(b,r,y,n,sz,light=bulb,st=0){
 for(let i=0;i<n;i++){let a=st+TAU*i/n;b.ball(polar(a,r,y),sz,light,6)}
}
export function merry(w,A){
 const g=new B(),body=new B(),carousel=w.group(),lower=w.group(carousel),top=new B()
 // Footlights, curved stairs and the turned timber skirt
 g.cyl([0,.052,0],4.272,.104,0x701f3c,96)
 g.cyl([0,.121,0],4.19,.109,0x8c263f,96)
 for(let [y,r,c] of [[.104,4.239,gilt],[.169,4.15,gilt],[.212,4.071,cherry]])trim(g,y,r,.033,c)
 for(let i=0;i<96;i++){
  let r=g.ring(TAU*(i+.5)/96,4.18,.145)
  r.box([0,.03,0],[.018,.009,.098],brass)
 }
 body.cyl([0,.302,0],4.07,.26,0xb91b3d,96)
 body.cyl([0,.442,0],4.075,.097,cream,96)
 body.cyl([0,.495,0],4.04,.052,0xc46c4d,96)
 for(let i=0;i<72;i++)body.surf(1,2,(u,v)=>polar((i+u)*TAU/72,1.08+v*2.921,.523),[0xd28a53,0xe19860,0xbc6c45][i%3])
 for(let [y,r,t,c] of [[.226,4.079,.024,gilt],[.391,4.075,.02,gilt],[.472,4.087,.021,gilt],[.517,4.002,.026,rim],[.528,3.78,.022,brass],[.528,2.6,.024,brass],[.528,1.6,.02,gilt]])trim(body,y,r,t,c)
 row(body,4.078,.308,112,.045,ivory)
 for(let i=0;i<56;i++){
  body.ring(TAU*(i+.5)/56,4.087,.31).star([0,0,.0],.084,gilt,0,0,4)
 }
 // Center drum with lighted rococo mirrors
 body.cyl([0,1.985,0],1.195,2.92,wine,48)
 for(let i=0;i<10;i++){
  const b=body.ring(i*TAU/10,1.163),W=.77
  b.box([0,1.91,0],[W,2.71,.103],i%2?0xd63d42:red)
  b.box([0,1.92,.055],[.684,2.36,.045],cream,[],.02)
  b.box([0,1.976,.083],[.646,2.03,.062],gilt,[],.022)
  b.box([0,1.978,.113],[.592,1.91,.044],mirror(0x9acdce),[],.021)
  for(let d of [-1,1]){
   b.cyl([.358*d,1.94,.095],.045,2.52,gilt,8)
   for(let j=0;j<12;j++)b.ball([.355*d,.825+j*.201,.143],.026,amber,6)
   b.ball([0,1.939+.997*d,.13],.136,gilt)
   b.ell([0,1.939+.997*d,.21],[.088,.108,.073],glaze(i%2?ruby:0x3ca8b1))
  }
  b.star([0,1.982,.148],.165,gilt,0,.008,4)
 }
 for(let [y,r,h,c] of [[.629,1.416,.206,wine],[.752,1.35,.096,gilt],[3.009,1.311,.11,cream],[3.122,1.435,.201,cherry],[3.236,1.48,.053,gilt]])body.cyl([0,y,0],r,h,c,60)
 row(body,1.435,3.117,40,.048,bulb)
 const poles=new B(),copies=Array.from({length:5},(_,i)=>horse(i).mesh(w.mat.solid))
 const mods=[0,1,3,2,0,4,1,0,2,3]
 const rides=[]
 for(let i=0;i<10;i++){
  let a=i*TAU/10,sub=poles.ring(a,3.287)
  sub.cyl([0,1.997,0],.035,2.94,gilt,10)
  for(let [y,r,h,c] of [[.57,.13,.084,gilt],[.68,.071,.172,brass],[3.31,.088,.19,gilt],[3.225,.068,.046,cream]])sub.cyl([0,y,0],r,h,c,10)
  const helix=[]
  for(let j=0;j<=60;j++)helix.push([.037*cos(j*1.233),.732+j*.041,.037*sin(j*1.233)])
  sub.tube(helix,.011,0xffd985,4,76)
  let anim=copies[mods[i]].clone()
  anim.position.set(...polar(a,3.287,1.549));anim.rotation.order='YXZ';anim.rotation.y=a
  anim.scale.setScalar(.887)
  lower.add(anim);rides.push(anim)
  // Lace-like inner rail and lights
  const sub2=poles.ring(a+PI/10,1.89)
  sub2.cyl([0,1.993,0],.038,2.93,gilt,10)
  sub2.cyl([0,2.88,0],.102,.34,cream,12,[],.063)
  sub2.ball([0,2.721,0],.127,lit(0xffdb90,1.87),10)
  for(let t of [.635,1.02,1.553,2.256,3.124])sub2.ball([0,t,0],.084,gilt,8)
 }
 trim(poles,1.03,1.894,.033,gilt,60)
 trim(poles,.744,1.894,.021,gilt,60)
 w.chunk(poles,lower);w.chunk(body,lower)
 // Striped tent and ribbing
 let N=16,step=TAU/N
 for(let i=0;i<N*2;i++){
  const a=i*PI/N
  top.surf(1,2,(u,v)=>polar(a+u*PI/N,.742+v*3.263,3.411),i%2?0x9f3040:0xffcca1)
  top.surf(9,5,(u,v)=>{
    const ang=a+u*PI/N,r=.04+4.24*v
    return polar(ang,r,5.95-1.81*Math.pow(v,.698)+.082*sin(u*PI)*sin(v*PI))
  },i%2?cherry:0xffdfb6)
  const cord=[]
  for(let j=0;j<11;j++){
   let t=(j+.5)/10.5
   cord.push(polar(a,.04+4.24*t,5.962-1.81*Math.pow(t,.698)))
  }
  top.tube(cord,.019,gilt,5,14)
  let b=top.ring(a,0)
  b.rod([0,3.394,1.023],[0,3.394,4.12],.032,gilt,6)
  for(let j=0;j<8;j++){
   b.ball([0,3.375,1.48+j*.332],.047,ivory,6)
   if(i%2===0){let t=.19+j*.113;b.ball([0,5.994-1.81*Math.pow(t,.698),.04+4.24*t],.046,bulb,6)}
  }
 }
 top.cyl([0,3.758,0],4.167,.675,wine,96)
 top.cyl([0,4.092,0],4.266,.19,cherry,96)
 for(let [y,r,t,c] of [[3.385,3.84,.049,gilt],[3.462,4.139,.045,rim],[4.022,4.256,.041,gilt],[4.184,4.267,.045,rim],[4.229,4.182,.024,gilt],[3.389,2.705,.044,gilt]])trim(top,y,r,t,c)
 row(top,4.276,4.1,156,.052,bulb)
 row(top,3.832,3.36,126,.041,amber)
 for(let i=0;i<N;i++){
  let a=step*i,b=top.ring(a,4.14),f=top.ring(a+step/2,4.15)
  const sash=(u,y,v=0)=>polar(a+(u-.5)*step,4.181+.044*sin(u*PI),y+v)
  for(let j=0;j<3;j++){
   const hs=[.317,.4,.438][j]
   top.surf(2,18,(u,v)=>sash(u,3.676-.418*sin(u*PI)+v*hs,j*.003).map((x,k)=>k===1?x:x*(1.004-.001*j)),[cherry,rim,0x801935][j])
  }
  let scallop=[],drape=[]
  for(let j=0;j<=16;j++){
   let t=j/16
   let k=3.632-.415*sin(t*PI)
   scallop.push(sash(t,k));drape.push(sash(t,k+.09))
   if(j%2===1)top.ball(sash(t,k+.021),.043,ivory,6)
  }
  top.tube(scallop,.039,gilt,7,18);top.tube(drape,.025,cream,6,14)
  f.ell([0,3.781,.025],[.111,.289,.135],gilt,[],10)
  f.ell([0,3.788,.122],[.074,.128,.079],glaze(i%2?0x57bdba:ruby),[],10)
  f.ell([0,3.524,.094],[.081,.124,.081],gold)
  f.cyl([0,3.35,.091],.081,.194,cream,9,[],.036)
  f.ball([0,3.471,.092],.049,brass,7)
  let frame=b.at([0,3.74,.099],[],[1.64,1,1])
  frame.ell([0,0,0],[.324,.317,.079],gilt,[],18)
  frame.tor([0,0,.068],.279,.033,rim,[],24,6)
  frame.add(new T.CircleGeometry(.272,24),lit(0xffe5bc,1.046),[0,0,.088],[],1,[A.moon,A.pony,A.palace,A.wheel][i%4])
  for(let side of [-1,1]){
   b.star([side*.625,3.79,.123],.11,rim,.13,0,4)
   b.ball([side*.621,3.787,.14],.046,bulb,6)
   b.ball([side*.506,3.989,.13],.049,rim,7)
  }
  b.star([0,3.413,.178],.116,gilt,0,.015,5)
 }
 top.cyl([0,5.73,0],.356,.32,wine,40,[],.258);trim(top,5.884,.272,.049,gilt,32);trim(top,5.609,.328,.043,gilt,32)
 row(top,.331,5.753,12,.048)
 top.ball([0,5.981,0],.172,gilt,16)
 top.cyl([0,6.17,0],.038,.37,gilt)
 // The guiding star and plaque always face the stairs
 g.star([0,6.38,0],.42,gilt,.143,.114)
 g.star([0,6.38,.073],.357,lit(0xffcf57,1.42),.143,.04)
 g.star([0,6.38,.111],.237,lit(0xffe696,2.5),.143,.016,4)
 g.ball([0,6.391,.107],.083,ivory,10)
 const plaque=g.at([0,4.646,3.386],[.0,.0,.0])
 plaque.box([0,0,0],[2.91,.658,.13],gilt,[],.065)
 plaque.panel([0,0,.073],[2.848,.608],lit(0xffefda,1.14,6),A.crown)
 for(let d of [-1,1]){
  plaque.rod([d,.01,0],[d,-.544,0],.034,gilt)
  for(let j=0;j<14;j++)plaque.ball([-.1365e1+.21*j,d*.328,.038],.034,bulb,6)
 }
 w.chunk(top,carousel)
 w.chunk(g,carousel)
 // An inverted twin is only revealed when the lift reaches the half floor.
 const ceiling=carousel.clone(true)
 ceiling.traverse(n=>n.layers.set(4))
 ceiling.scale.setScalar(1.36)
 ceiling.rotation.order='YXZ';ceiling.rotation.x=PI
 ceiling.position.y=21.1;w.scene.add(ceiling)
 const buddy=new B()
 rabbit(buddy.at([-.099,.349,.0],[.037,-.282,.058],.436),white,ruby,0,14)
 const rider=w.chunk(buddy,rides[1])
 const horses=ceiling.children[0].children
 w.ceiling=ceiling
 w.on((t,s)=>{
  const a=s.angle
  rider.visible=!!s.hasBunny&&!s.grab
  lower.rotation.y=a
  ceiling.visible=!!s.above||s.loop>0
  ceiling.rotation.y=-a*.173
  ceiling.children[0].rotation.y=-a*.692
  rides.forEach((horse,i)=>{
    const phase=(i%2===1?PI:0)+a*5+.31*i
    horse.position.y=1.682+.183*sin(phase)
    horse.rotation.z=.041*sin(phase-.641)+.032
    horses[i].position.y=horse.position.y;horses[i].rotation.z=horse.rotation.z
  })
 })
 w.use('ride',[0,2.09,3.41],1.93,'骑上木马')
}
