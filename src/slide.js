import * as T from 'three'
import {B,PI,TAU,sin,cos,abs,polar,v,mix,lit,metal,glaze,brass,gold,cream,white,wine,ruby,plum,sky,bulb,random} from './model'
import {rabbit} from './plush'
import {blade} from './atrium'
const candy=glaze(0xfe5c5c),sugar=glaze(0x6ed2bf),peach=glaze(0xffbea9),yellow=glaze(0xffb123)
const colors=[0xf65972,0xffb848,0xa993ef,0x52ccb9,0xffeec9,0x437bba]
export function chute(w,A){
 const rng=random(9871),s=new B(),base=s.at([7.23,0,-4.55],[0,-.823,0])
 const support=metal(0xad6267)
 base.cyl([0,.218,0],2.694,.431,0xe8665a,64)
 base.cyl([0,.427,0],2.657,.097,0xc78981,64)
 base.tor([0,.571,0],2.607,.154,peach,undefined,64,9)
 base.tor([0,.172,0],2.661,.049,lit(0x69ffe0,1.539,6),undefined,64,6)
 for(let i=0;i<30;i++){
  let b=base.ring(i*TAU/30,2.669)
  b.box([0,.347,.01],[.533,.295,.061],colors[i%6])
  b.star([0,.369,.043],.111,white)
 }
 const orb=new T.SphereGeometry(.142,7,5)
 for(let i=0;i<=10;i++){
  const r=i*.244,n=Math.max(Math.floor(TAU*r/.254),1)
  for(let j=0;j<n;j++){
    let p=polar(j*TAU/n+rng()*.028,r+rng()*.032,.484+rng()*.128)
    base.add(orb,glaze(colors[Math.floor(rng()*6)]),p)
  }
 }
 // Closed tube slide beginning far above the railings, disappearing into the roof
 const path=[]
 const pfun=u=>{
  const a=5.164-u*16.711
  let r=1.401+.285*cos(u*3*PI)
  return [sin(a)*r,1.177+u*7.38,cos(a)*r]
 }
 const center=pfun(0)
 path.push([-.178,1.024,1.989],[-.814,1.083,1.442])
 for(let i=0;i<=120;i++)path.push(pfun(i/120))
 const end=path.at(-1)
 path.push([end[0]+.274,8.92,end[2]],[end[0]+.35,9.64,end[2]],[end[0]+.35,32.58,end[2]])
 const curve=new T.CatmullRomCurve3(path.map(v))
 base.add(new T.TubeGeometry(curve,419,.597,15,false),yellow)
 // bolted collars with coloured rings
 const up=new T.Vector3(0,0,1)
 for(let i=0;i<=47;i++){
  let u=i/47,p=curve.getPointAt(u),q=new T.Quaternion().setFromUnitVectors(up,curve.getTangentAt(u))
  base.tor(p.toArray(),.594,i%3?.044:.071,i%3?candy:sugar,q,20,6)
 }
 let b=base.at(path[0],new T.Quaternion().setFromUnitVectors(up,curve.getTangent(0)))
 b.tor([0,0,0],.592,.111,candy,[],28,8)
 b.add(new T.CircleGeometry(.564,24),0x541537,[0,0,-.009])
 b.tor([0,0,-.021],.451,.017,0x952741,[],22,6)
 base.cyl([0,4.3,0],.201,8.372,sugar,20)
 for(let j=0;j<4;j++){
  const rad=j*PI*.5+.39
  let g=base.ring(rad,2.011)
  g.cyl([0,3.471,0],.089,6.716,glaze(0xe74761),10)
  for(let k=0;k<7;k++)g.cyl([0,1.136+k*.89,0],.095,.133,k%2?cream:gold,8)
  g.ball([0,6.956,0],.156,lit(0xffdf94,1.73,6),9)
 }
 let post=base.ring(.492,2.678)
 blade(post,0,1.262,0,1.379,.372,A.magic,lit(0xffeccc,1.131),0xf96472)
 for(let d of [-1,1])post.cyl([d*.547,.823,.015],.031,.593,support,8)
 rabbit(base.at([1.638,.538,1.3],[0,-.227,.04],.557),0xf7c3a4,ruby,2,9)
 for(let j=0;j<17;j++){
   let p=polar(-.8+rng()*1.64,2.91+1.79*rng(),.105+rng()*.012)
   base.ball(p,.119,glaze(colors[j%6]),9)
 }
 w.chunk(s,w.scene,1)
 w.use('slide',[6.217,1.79,-3.31],1.868,'看看滑梯从哪里来')
}
