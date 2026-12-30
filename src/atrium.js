import * as T from 'three'
import {B,PI,TAU,sin,cos,abs,polar,v,mix,lit,metal,glaze,mirror,brass,gold,cream,white,wine,ruby,plum,sky,bulb,random,clamp} from './model'
const gilt=metal(0xfca563),bronze=metal(0x7d4450),teal=0x256565,biscuit=0xe8c1a1,ceramic=0xf4c9ac,iron=0x50364c,oyster=0xba9899
const neon=lit(0xff5074,1.87,3),pale=lit(0xffd096,1.58,6),mint=lit(0x71edeb,1.6,6)
const S=PI/8,H=4.65
function cornice(b,pts,c,start=.0,arc=TAU){b.lathe(pts,c,96,start,arc)}
function rail(b,r,y,t,c,start=0,len=TAU,n=96){
 const points=[]
 for(let j=0;j<=n;j++)points.push(polar(start+len*j/n,r,y))
 b.tube(points,t,c,6,n)
}
export function blade(b,x,y,z,w,h,key,c=lit(0xffe8cf,1.24),housing=bronze,d=.142){
 b.box([x,y,z],[w+.104,h+.104,d],housing)
 b.panel([x,y,z+.006+d/2],[w,h],c,key)
}
export function exitSign(b,A,key,x,y,z,W=1.64,chain=.4){
 const a=b.at([x,y,z])
 blade(a,0,0,0,W,W*.301,A[key],lit(0xbafff2,1.94,2),teal,.115)
 for(let d of [-1,1])a.cyl([d*W*.358,W*.165+chain*.5,0],.016,chain,iron,6)
}
function shop(g,idx,A,k,rng){
 const key=['toy','cafe','kids','film','arcade','night','lost','magic','candy'][(idx+2*k)%9]
 let c=[wine,0x385154,0x986b56,0x512950,0x264760][(idx+k)%5]
 let active=((idx+2*k)%4===2||idx===8&&k===0),high=k>2
 const r=16.7,w=6.6,height=3.03
 g.box([0,1.95,-.568],[6.817,4.2,.59],0x64445c)
 g.box([0,3.57,-.04],[w,1.07,.48],c)
 g.box([0,3.02,.23],[w,.089,.26],gilt)
 g.box([0,3.965,.205],[w,.075,.24],bronze)
 blade(g,0,3.503,.275,3.22,.784,A[key],lit(0xffebdf,active?1.12:.605,active?3:9),c)
 for(let d of [-1,1]){
  g.box([d*3.19,1.886,.185],[.29,3.8,.39],c)
  g.box([d*3.067,1.554,.394],[.034,3.127,.038],gilt)
  g.box([d*2.427,3.542,.24],[1.24,.047,.041],active?neon:bronze)
 }
 if(active){
  let a=idx%2
  g.box([0,1.52,-.135],[6.07,2.97,.126],lit(a?0xc95f61:0x98829c,.6))
  g.box([0,2.821,.0],[6.07,.142,.067],a?pale:mint)
  for(let j=-3;j<4;j++){
   g.box([j*.87,1.56,.218],[.058,2.97,.093],iron)
   g.box([j*.87,.66,.22],[.865,.052,.103],iron)
   if(high)continue
   for(let t=0;t<3;t++){
    let h=.22+rng()*.63
    g.box([j*.87+.27*(t-1),.68+h*.5,.051],[.27,h,.17],[c,cream,wine,teal][Math.floor(4*rng())])
   }
  }
  g.box([0,.35,.13],[6.14,.7,.27],c)
  if(!high)g.panel([.48,1.844,.138],[.793,1.3],lit(0xffcfc1,.85),A.ad)
 }else{
  g.box([0,1.54,.074],[6.139,2.981,.128],[idx%2?0x877887:0xbba8a4,-4])
  g.box([0,.095,.143],[6.144,.16,.114],bronze)
  g.box([0,1.54,.162],[.076,2.95,.076],bronze)
  if(k<2){
   g.box([0,1.61,.203],[.115,.204,.087],gilt)
   g.panel([1.,1.73,.166],[.88,.272],cream,A.shut)
   for(let d of [-1,1])g.box([d*.53,.272,.183],[.264,.054,.065],iron)
  }
 }
}
export function galleries(w,A){
 const rng=random(988),F=new B(),L=new B()
 const base=w.geo
 for(let k=0;k<7;k++){
  const y=k*H,rad=11.28+(k>1?.14*k:0),special=k===0
  const angle=special?.363:0,len=TAU-2*angle
  const b=F.at([0,y,0]),near=k===0?base:b
  // Cantilevered balcony and the brightly coloured stepped ceiling recesses
  cornice(b,[[rad,3.974],[rad-.07,4.10],[rad-.07,4.49],[rad,4.65],[18.2,4.65],[18.2,4.0],[rad,3.974]],k%2?0xe7bfac:0xd9b0a1,angle,len)
  function lip(r,h0,h,col){cornice(b,[[r,h0],[r,h0+h]],col,angle,len)}
  lip(rad-.082,4.105,.078,bronze);lip(rad-.087,4.406,.062,gilt)
  lip(rad-.091,4.234,.085,k%2?mint:neon)
  lip(rad-.082,4.030,.048,k%2?lit(0x6691ca,1.39):lit(0xff895f,1.48))
  lip(rad-.014,4.61,.038,metal(cream))
  lip(rad+.09,4.655,.146,bronze)
  lip(rad+.115,5.39,.113,0x714857);lip(rad+.102,5.50,.047,gilt)
  rail(b,rad+.102,5.631,.066,0x66253d,angle,len)
  if(k<3){
   cornice(w.glass.at([0,y,0]),[[rad+.124,4.716],[rad+.124,5.512]],0x68a8be,angle,len)
   lip(rad+.116,4.928,.025,bronze)
  }
  for(let j=0;j<128;j++){
   let a=TAU*j/128;if(a<angle||a>TAU-angle)continue
   b.ring(a,rad+.103,5.124).box([0,0,0],[.04,.94,.056],j%4?bronze:gilt)
  }
  for(let j=0;j<16;j++){
   const a=j*S
   if(j!==0||k>1){
    const c=near.ring(a,12.62)
    c.cyl([0,2.013,0],.429,4.1,[k===0?0xffd6b4:0xdcbfb1,-5],20)
    for(let [cy,r,h,col] of [[.184,.521,.365,mirror(0x6b4b58)],[.391,.464,.057,gilt],[3.62,.466,.085,gilt],[3.79,.511,.25,bronze],[3.944,.599,.139,k%2?mint:pale]]){
      c.cyl([0,cy,0],r,h,col,16)
    }
    const sc=c.at([0,0,-.434],[0,PI,0])
    if(j%2===0){
     sc.box([0,2.662,0],[.606,.716,.105],coffee)
     sc.panel([0,2.694,.062],[.552,.423],lit(0xffcb84,1.268,6),A['b'+(4+k)+'F'])
     sc.box([0,2.408,.062],[.43,.021,.012],gilt)
     sc.box([0,3.244,.034],[.256,.195,.156],lit(0xffb772,1.72))
    }else if(k<3){
     sc.cyl([0,2.715,.047],.081,.997,lit(0xffc895,1.26,6),8)
     for(let d of [-1,1])sc.cyl([0,2.715+d*.524,.047],.094,.097,bronze,8)
    }
   }
   if(k===0&&[0,1,2,3].includes(j))continue
   const ca=(j+.5)*S
   const u=b.ring(ca,16.589).at([0,0,0],[0,PI,0])
   if(k<4)shop(u,j,A,k,rng)
   else{
    u.box([0,1.85,0],[6.74,4.25,.41],0x4e3547)
    u.box([0,3.165,.291],[5.76,.18,.06],j%3===0?mint:pale)
    u.box([0,1.89,.27],[.138,3.16,.096],0x866484)
   }
   for(let d of [-1,1]){
    let lamp=b.ring(ca+d*.082,14.44)
    lamp.cyl([0,3.936,0],.215,.088,bronze,10)
    lamp.cyl([0,3.884,0],.162,.039,(k+j)%5===1?iron:lit(0xffdaa3,1.86,7),10)
   }
   if((j+2*k)%6===3&&!(j===9&&k===2)&&k<3&&j!==15&&j!==0){
    let decor=b.ring(ca,11.85).at([0,0,0],[0,PI,0])
    decor.panel([0,2.55,.07],[1.33,2.18],0xffdfdc,A.ad)
    for(let i of [-1,1])decor.rod([-.77,2.55+i*1.09,.07],[.77,2.55+i*1.09,.07],.031,gilt)
    for(let i of [-1,1])decor.rod([i*.55,3.53,.07],[i*.55,4.05,.07],.012,iron)
   }
  }
 }
 F.cyl([0,32.61,0],17,.231,0x261b31,96)
 for(let j=0;j<7;j++)F.tor([0,32.43,0],1+j*1.47,.045,j%2?mint:neon,undefined,64,5)
 // The old illuminated letters mounted on a metal lattice
 const sign=L.at([0,12.092,-11.03])
 sign.box([0,0,0],[10.022,2.07,.28],0x431c41)
 for(let d of [-1,1]){
  sign.box([0,d*1.106,0],[10.277,.094,.27],lit(0xff8a79,1.67,3))
  for(let j=-2;j<3;j++)sign.box([j*2.3,d*1.31,0],[.08,.915,.102],bronze)
 }
 sign.panel([0,0,.17],[9.891,1.955],lit(0xffe8bc,1.63,6),A.shop)
 const mural=base.at([0,2.292,-11.613])
 mural.box([0,0,0],[10.698,4.5,.325],bronze)
 mural.panel([0,.031,.172],[10.41,3.856],lit(0xffdabe,1.087,6),A.mural)
 for(let s of [-1,1]){
  mural.box([0,2.015*s,.168],[10.647,.067,.081],pale)
  mural.box([5.263*s,.0,.169],[.061,4.09,.09],gilt)
 }
 // A paired stack of light boxes on the inner corners
 for(let d of [-1,1]){
  const b=L.at([d*8.21,0,-7.872],[0,-d*.525,0])
  for(let j=0;j<2;j++){
   let y=2.105+j*3*H
   b.box([0,y,0],[2.531,3.912,.279],coffee)
   b.panel([0,y,.154],[2.256,3.629],lit(0xffd6ae,j%2?.791:.993),A.ad)
   for(let k of [-1,1])b.box([1.179*k,y,.141],[.04,3.679,.036],k===1?mint:neon)
  }
 }
 w.chunk(F,w.scene,1);w.chunk(L,w.scene,1)
}
const coffee=0x59303d

// 双向扶梯
export const stepHeight=z=>clamp((z-9.36)/10.03)*4.65
export function escalator(w,A){
 let g=w.geo
 const steel=metal(0xc4a4a5),hand=glaze(0x3c182b),strip=lit(0xff8b69,1.61,6),aqua=lit(0x5bffdc,1.34,2)
 const escal=new B()
 for(let k=0;k<2;k++){
  const x=k===0?0:-2.146,b=escal.at([x,0,0])
  b.beam([0,-.48,9.08],[0,4.399,19.63],2.109,.666,bronze)
  b.box([0,.033,8.422],[2.118,.075,1.988],steel)
  b.box([0,.083,8.268],[1.474,.028,1.637],0x58465b)
  for(let j=-12;j<=12;j++)b.box([j*.054,.107,8.236],[.016,.02,1.634],oyster)
  b.box([0,.115,8.734],[1.505,.02,.072],lit(gold,.86))
  b.box([0,.099,7.521],[1.437,.02,.063],k===0?aqua:neon)
  for(let d of [-1,1]){
   let side=b.at([d*.849,0,0]), glass=w.glass.at([x+d*.849,0,0])
   let path=[[0,.299,8.492],[0,.364,8.164],[0,.609,8.001],[0,.928,8.124],[0,1.058,8.457],[0,1.095,9.03],[0,1.152,9.48],[0,1.531,10.414],[0,5.365,18.727],[0,5.631,19.39],[0,5.706,20.03],[0,5.67,20.455],[0,5.51,20.739],[0,5.22,20.812],[0,4.97,20.579],[0,4.918,20.16]]
   const rail=side.at([0,0,0],[],[1.47,1,1])
   rail.tube(path,.065,hand,9,69)
   rail.tube(path.map(([xx,y,z])=>[xx,y-.049,z]),.048,strip,6,68)
   for(let [z0,z1] of [[8.28,9.36],[9.36,19.39],[19.39,20.62]]){
    let a=stepHeight(z0),f=stepHeight(z1)
    side.beam([0,a+.168,z0],[0,f+.168,z1],.327,.369,mirror(0xbdb3ad))
    side.beam([0,a+.336,z0],[0,f+.336,z1],.202,.049,steel)
    side.beam([-.132*d,a+.232,z0],[d*-.132,f+.232,z1],.067,.052,aqua)
    side.beam([.154*d,a+.223,z0],[d*.154,f+.223,z1],.026,.059,k===1?mint:neon)
    glass.surf(1,1,(u,v)=>[0,mix(a,f,u)+.32+v*.712,mix(z0,z1,u)],0x6dc8cf)
    for(let q of [-1,1])side.rod([q*.032,a+.977,z0],[q*.032,f+.977,z1],.02,steel,6)
   }
   for(let j=0;j<7;j++)side.rod([0,stepHeight(9.34+j*1.681)+.339,9.34+j*1.681],[0,stepHeight(9.34+j*1.681)+.97,9.34+j*1.681],.014,bronze,6)
   const end=side.at([0,.208,8.103])
   end.box([0,.006,.083],[.35,.355,.428],steel,[],.076)
   end.box([0,0,-.134],[.241,.224,.02],iron)
   end.panel([0,.0,-.161],[.18,.163],k===0?neon:aqua,A[k===0?'b▼':'b▲'],[0,PI,0])
   end.ball([d*.112,.185,.072],.052,glaze(ruby))
   side.panel([-.075*d,1.05,10.16],[.909,.262],cream,A.safety,[0,-d*PI/2,0])
  }
 }
 const step=new B()
 step.box([0,-.116,0],[1.414,.23,.397],0x4e4554)
 step.box([0,.008,0],[1.392,.024,.388],0x776470)
 step.box([0,.023,-.178],[1.39,.026,.036],0xffc141)
 for(let d of [-1,1])step.box([d*.658,.025,0],[.037,.016,.38],0xf5a934)
 for(let x=-15;x<=15;x++) step.box([x*.04,.014,0],[.014,.029,.342],0x2d2a3a)
 const count=30,steps=new T.InstancedMesh(step.compile(),w.mat.solid,count*2)
 steps.frustumCulled=false;steps.instanceMatrix.setUsage(T.DynamicDrawUsage)
 w.scene.add(steps)
 const mat=new T.Matrix4()
 w.on((t,s)=>{
  for(let k=0;k<2;k++)for(let i=0;i<count;i++){
   let z=8.832+.399*((i+count*1000+(k?1:-1)*s.motor*1.37)%count)
   steps.setMatrixAt(k*count+i,mat.makeTranslation(-k*2.146,stepHeight(z)+.08*(1.-clamp(z-9.38)),z))
  }
  steps.instanceMatrix.needsUpdate=true
 })
 escal.box([.0,4.411,21.128],[9.395,.412,1.323],biscuit)
 escal.box([0,7.516,21.45],[9.36,6.014,.755],coffee)
 blade(escal.at([0,6.176,20.886],[0,PI,0]),0,0,0,5.277,1.347,A.night,pale,bronze)
 for(let d of [-1,1]){
   let b=escal.at([d*3.433,0,0])
   b.cyl([0,2.01,13.244],.41,4.01,biscuit,24)
   b.box([0,2.01,13.574],[.887,4.053,.67],wine)
   b.box([0,2.011,12.819],[.56,3.766,.08],lit(0xffb177,1.2))
 }
 const a=escal.at([-1.057,7.254,19.94],[0,PI,0])
 for(let d of [-1,1]){
   a.cyl([d*2.319,-1.389,.0],.067,2.798,steel,10)
   a.cyl([d*2.319,-2.58,.0],.17,.28,bronze,10)
 }
 a.box([0,0,0],[4.81,.541,.161],teal)
 a.panel([-.979,0,.087],[1.722,.499],lit(0xcfffee,1.44,2),A.on)
 a.panel([1.013,0,.087],[1.992,.453],lit(0xffcea6,.914),A.next)
 w.chunk(escal)
}
