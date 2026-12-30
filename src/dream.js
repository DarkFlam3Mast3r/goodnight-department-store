import * as T from 'three'
import {B,PI,TAU,sin,cos,abs,polar,v,mix,lit,metal,glaze,mirror,brass,gold,cream,white,wine,ruby,plum,sky,bulb,random} from './model'
import {rabbit} from './plush'
const gilt=metal(gold),peach=0xff8177,mint=0x6cdbca,melon=0xed3556,turmeric=0xffb042,purple=0xae82db
const colors=[peach,white,mint,melon,turmeric,purple]
const light=lit(0xffd483,2.6,6)
export function fairylights(g,p1,p2,sag,n=19,f=0){
 const pts=[]
 const p=u=>p1.map((x,i)=>mix(x,p2[i],u)-(i===1?4*sag*(1-u)*u:0))
 for(let i=0;i<=13;i++)pts.push(p(i/13))
 g.tube(pts,.014,0x29142f,5,21)
 let a=Math.atan2(p1[2]-p2[2],p2[0]-p1[0])
 for(let j=0;j<n;j++){
  let u=(j+.5)/n,o=p(u),b=g.at(o,[0,a,.05*cos(j*.888)])
  if(f===1){
   let l=p(u-.37/n),r=p(u+.37/n),dz=(j%3-.6)*.06
   g.surf(1,1,(u,v)=>[mix(o[0]-.078,u?r[0]:l[0],v),mix(o[1]-.514+dz,u?r[1]:l[1],v),mix(o[2]+.12,u?r[2]:l[2],v)],lit(colors[(j*5+Math.round(sag*4))%6],.955,6))
  }else{
   b.cyl([0,-.048,0],.038,.096,0x612238,6)
   b.ball([0,-.137,0],.073,f===2?light:lit([0xffb26d,0x57ffde,0xff526f,0xffcb70,0xe87deb][j%5],2.35,5),7)
  }
 }
}
function moon(w){
 const g=new B(),m=1.44,xa=.584,ya=.812
 // crescent moon pendant
 let sh=new T.Shape()
 sh.absarc(0,0,1,Math.atan2(ya,xa),TAU-Math.atan2(ya,xa),false)
 sh.absarc(.569,0,Math.hypot(.015,ya),-Math.atan2(ya,.015),-TAU+Math.atan2(ya,.015),true)
 const d=g.at([0,0,0],[],m)
 d.shape(sh,.139,lit(0xffbb4f,1.067,6),.049)
 d.at([0,0,.105]).shape(sh,.018,lit(0xffcd62,1.298,10))
 const line=sh.getSpacedPoints(98)
 d.tube(line.map(t=>[t.x,t.y,.126]),.014,lit(0xffd077,2.13,6),6,108)
 for(let i=0;i<=40;i++){
  let a=.987+i*(TAU-1.98)/40
  d.ball([.988*cos(a),.988*sin(a),.133],.021,lit(0xffe6a0,2.287,6),6)
 }
 for(let i=0;i<3;i++)d.star([-.63+.103*i,.537-.148*i,.139],.064-.008*i,0xfff392,0,0,4)
 const ears=d.at([.188,-.742,.018],[0,.046,-.088],.737)
 rabbit(ears,0xfff3d1,ruby,0,16)
 d.rod([.4,-.463,.09],[.799,.06,.084],.014,gilt)
 d.tube([[.797,.062,.084],[.861,.059,.064],[.946,-.069,.067],[.96,-.361,.041]],.005,cream,5,7)
 d.star([.963,-.417,.041],.145,lit(0xffb935,1.422,6),.08,.046)
 d.star([.965,-.415,.079],.101,light,.08,.014)
 let obj=w.chunk(g,w.scene,1)
 obj.position.set(-4.36,6.459,2.715)
 obj.rotation.set(.028,.296,.034)
 let hang=w.geo
 for(let dx of [-.84,.22])hang.rod([-4.36+dx,7.292,2.715],[-4.36+dx,23.73,2.715],.011,bronze,6)
 w.on((t,s)=>{obj.rotation.z=.073+.041*sin(t*.39);obj.rotation.y=.25+.096*sin(t*.27)})
}
const bronze=0x543142
export function pendants(w){
 moon(w)
 const b=new B(),rng=random(456)
 function planet(x,y,z,k,r){
  const g=b.at([x,y,z],[.324,-.151,.312],k)
  g.ball([0,0,0],.87,glaze(r?0xba618e:0x64baae),24)
  for(let i of [-1,1])g.tor([0,.151*i,0],.857,.047,lit(i<0?0xffce84:0xff86a5,1.293,6),undefined,42,6)
  g.tor([0,0,0],1.507,.045,lit(0xffb667,2.129,6),undefined,56,6)
  g.tor([0,0,0],1.278,.094,gilt,undefined,56,6)
  g.star([-.26,.388,.782],.167,cream,.35,.026)
  g.star([.126,.505,.715],.081,cream,.0,.021)
  b.rod([x,y,z],[x,25,z],.016,bronze)
 }
 planet(3.24,7.113,2.96,.598,0);planet(-5.316,13.112,-2.878,1.373,1);planet(3.445,11.159,6.497,.603,1)
 planet(-8.416,5.38,-.9,.42,1)
 const stars=[[-3.981,5.364,4.576,.265],[-2.208,6.107,3.089,.253],[-3.24,7.228,3.649,.149],[1.871,6.263,3.417,.18],[3.819,5.793,3.331,.347],[4.332,5.645,5.269,.179],[7.312,6.678,.857,.403],[-6.348,5.487,3.24,.283],[2.581,8.117,.913,.279],[-2.957,7.038,1.034,.132]]
 for(let j=0;j<85;j++){
   let a=rng()*TAU,r=2+rng()*9
   let y=7.9+rng()*15
   if(y<12.15)y+=5.7
   stars.push([r*sin(a),y,r*cos(a),.1+.36*rng()])
 }
 for(let [i,[x,y,z,d]] of stars.entries()){
  const s=b.at([x,y,z],[0,rng()*.7-.35,rng()*.76-.38])
  b.rod([x,y,z],[x,26,z],.0067,bronze,5)
  b.ball([x,y+.352+d,z],.037,light,6)
  for(let j=0;j<(i<10?3:0);j++)b.ball([x,y+d+.644+j*.469,z],.025,lit(gold,1.37,6),6)
  let n=i%5===3?4:5
  s.star([0,0,0],d,gilt,0,.09,n)
  let c=i%5===2?0xff8984:i%4===1?0x8ee7e7:0xffc958
  for(let k of [-1,1])s.star([0,0,.055*k],d*.839,lit(c,i%3===2?1.75:1.341,6),0,.021,n)
  if(i<13)s.star([0,0,.084],d*.429,light,0,.004,n)
 }
 // Canvas buntings and sagging tungsten strings
 const chains=[
 [[-10.11,5.69,6.96],[-.81,10.621,7.89],2.056,16,1],
 [[-10.43,5.78,6.639],[-.96,11.17,7.706],2.584,20,0],
 [[.748,10.742,7.292],[10.16,5.57,6.861],1.943,16,1],
 [[1.073,10.822,7.152],[10.36,5.697,6.457],2.286,20,2],
 [[-9.373,5.514,-5.574],[0,14.148,-5.562],.773,19,2],
 [[.0,14.148,-5.562],[9.897,5.514,-5.768],.743,19,0],
 [[-9.44,5.614,-4.034],[-7.443,5.618,7.773],1.808,25,2],
 [[8.736,5.63,-5.43],[7.731,5.618,7.343],1.281,25,0],
 [[-7.4,5.63,-8.013],[7.4,5.63,-8.013],1.088,29,1],
 [[-7.06,10.211,8.73],[7.106,10.279,8.68],1.62,28,0]
 ]
 chains.forEach(a=>fairylights(b,...a))
 w.chunk(b,w.scene,1)
}
