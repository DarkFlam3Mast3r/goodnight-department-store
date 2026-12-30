import {PI,TAU,polar,v,mix,lit,metal,glaze,mirror,brass,gold,cream,white,wine,ruby,plum,sky,bulb,random,clamp,sm,B,sin,cos} from './model'
import {forward,ang} from './lifts'
import {rabbit} from './plush'
import {stepHeight} from './atrium'
export const names={home:'扶梯口',ticket:'售票处',merry:'旋转木马',ride:'木马座席',claw:'兔兔星球',tv:'电子游艺厅',slide:'螺旋滑梯',moon:'月亮吊饰',mural:'壁画长椅',lift:'客梯',index:'楼层索引',exit:'安全出口',loft:'四层半',bench:'等候椅',walk:'自由行走'}
export const preset={
 home:[[0,3.158,13.47],[0,3.044,0],56.4],
 ticket:[[-3.91,1.643,6.401],[-5.949,1.721,3.092],54],
 merry:[[-.79,1.357,7.07],[.078,2.621,.964],60],
 claw:[[3.985,2.217,6.475],[5.969,1.904,3.241],58],
 tv:[[-7.818,2.006,-.233],[-9.645,1.844,-.869],32.5],
 slide:[[1.12,1.362,-5.407],[7.364,3.111,-4.791],68],
 moon:[[-2.188,4.337,7.375],[-4.29,6.438,2.684],46],
 mural:[[-.378,1.362,-5.507],[-.023,2.19,-11.439],54],
 lift:[[7.115,1.63,1.731],[11.539,1.944,1.342],55],
 index:[[9.452,1.644,-.746],[11.542,1.64,-.719],54],
 exit:[forward(8.092,1.468,-.071),forward(23.361,2.175),61],
 loft:[[1.57,16.853,10.268],[0,16.412,.06],72],
 bench:[forward(20.174,1.119,.261),forward(21.559,.916,-1.492),47.395],
 walk:[[0,1.547,7.049],[0,1.78,0],68]
}
export const pose=(pos,to,fov=57,roll=0)=>({pos,to,fov,roll})
export function still(k,asp=1.7778){
 const [pos,to,fov]=preset[k]||preset.home
 if(k==='home'&&asp<.93)return pose([0,3.857,14.985],[0,3.181,0],57.4)
 return pose([...pos],[...to],fov)
}
export const animModes=[[1,0,0],[0,1,0],[0,0,1]]
export const mix3=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f))
export const blend=(a,b,f)=>pose(mix3(a.pos,b.pos,f),mix3(a.to,b.to,f),mix(a.fov,b.fov,f),mix(a.roll||0,b.roll||0,f))
const ease=(a,b,x)=>sm((x-a)/(b-a))
export function move(a,b,f){return blend(a,b,.34*clamp(f)+.66*sm(f))}
export function mounted(a,t=0,film=false){
 const y=1.682+.183*sin(5*a)
 const transform=(x,Y,z)=>[x*cos(a)+z*sin(a),Y,z*cos(a)-x*sin(a)]
 let turn=.21+.11*sin(.71*t)
 return pose(transform(.135,y+1.187,3.499),transform(3.276,y+.537,3.688+turn*3.4),film?77:72,.014*cos(t*.854))
}
export const LEN=88
export const cues=[
 [1.29,6.27,'各位顾客，晚安百货就要打烊了。'],
 [9.221,13.721,'下面插播一则寻人启事。'],
 [14.61,20.382,'请走散的大人，到四层半来接你的小朋友。'],
 [21.618,26.921,'他怀里抱着一只系红领结的白兔。'],
 [28.314,33.316,'他说，你答应过陪他坐一次木马。'],
 [36.868,41.519,'可是，木马已经转了好多圈。'],
 [43.429,47.319,'四楼和五楼之间，原来还有一层。',1],
 [60.473,65.128,'各位顾客，晚安百货已停止营业。'],
 [66.121,70.682,'请沿绿色箭头，前往最近的出口。'],
 [71.871,73.798,'「你来啦。」',1],
 [74.33,77.064,'「你怎么长这么高了？」',1],
 [82.6,87.069,'「再坐一圈，好不好？」',1]
]
export function textAt(t){
 for(const [a,b,line,style] of cues)if(t>=a&&t<=b)return {line,style,opacity:ease(a,a+.338,t)*(1-ease(b-.431,b,t))}
 return null
}
const easeWalk=(r,t,h=1.517,x=0)=>forward(r,h+.027*sin(10.1*t),x+.033*sin(5.05*t))
export function passLift(t,asp){
 const wide=still('lift',asp),inside=pose([12.147,1.521,1.342],[14.022,1.563,1.342],62)
 const start=pose([10.136,1.534,2.738],[11.41,1.452,3.012],45)
 let p
 if(t<0)p=move(wide,start,clamp(t+1))
 else if(t<.991)p=blend(start,wide,sm(t))
 else if(t<4.221)p=blend(wide,inside,ease(1.124,4.131,t))
 else p=move(pose([3.011,13.989,10.714],[.1,17.494,.3],74),still('loft'),clamp((t-4.221)/5.684))
 return {...p,lift:t,above:t>=4.221,fade:ease(3.591,4.218,t)-ease(4.227,5.014,t)}
}
export function hallway(t,hasToy){
 if(t<5.6){
  let r=mix(8.07,17.369,t/5.6)
  return pose(easeWalk(r,t),forward(r+10.311,1.604,-.124),63-.92*t,.005*sin(5.05*t))
 }
 if(t<11.1&&hasToy){
   const u=(t-5.6)/5.5
   return move(pose(forward(19.362,1.407,.515),forward(21.559,.926,-1.447),49),pose(forward(20.885,.945,.196),forward(21.573,.917,-1.492),39),u)
 }
 let q=clamp((t-11.1)/4.1),r=hasToy?mix(33.772,40.592,q):mix(17.369,40.592,clamp((t-5.6)/9.6))
 return {...pose(easeWalk(r,t),forward(42.68,1.416,0),59+6*q),fade:ease(14.166,15.086,t)}
}
export function story(t,asp=1.7778){
 t=clamp(t,0,LEN)
 let s={ticket:0,motor:t,mode:[0,1,0],angle:.26*t+.383,fade:0,above:false,loop:0,grab:null,hasBunny:false,lift:-1,flash:0}
 let p
 if(t<8.6){
  let f=t/8.6,z=mix(14.173,10.226,.19*sm(f)+.81*f)
  p=pose([.016*sin(t),1.321+stepHeight(z),z],[0,mix(2.716,3.424,f),0],55.366+f*4.361,.002*sin(t*.891))
  s.fade=1.-ease(0,.966,t)
 }else if(t<14.4){
  p=move(pose([-3.161,1.479,6.378],[-5.762,1.679,3.104],54),pose([-4.645,1.421,5.852],[-5.707,1.514,3.515],42),(t-8.6)/5.8)
  s.ticket=1.-ease(11.801,12.938,t)
 }else if(t<20.4){
  p=move(pose([-6.47,2.088,-.577],[-9.67,1.918,-.96],47),pose([-8.123,1.972,-.36],[-9.642,1.841,-.869],25.74),(t-14.4)/6)
 }else if(t<27.4){
  p=move(pose([3.832,2.347,6.137],[5.951,2.05,3.25],53.543),pose([4.619,2.202,5.46],[5.97,1.924,3.23],34.7),(t-20.4)/7)
  s.motor=t-22.661
  if(t>=22.661)s.grab={x:0,t:t-22.661}
  s.hasBunny=t>=26.349
 }else if(t<33.7){
  let f=(t-27.4)/6.3,a=-.464+.793*f
  p=pose(polar(a,6.237,1.309+.41*f),polar(a+.238,2.58,1.805+f*.515),53+.9*f,-.013+.018*f)
 }else if(t<42.2){
  s.angle=.935+(t-33.7)*.318
  p=mounted(s.angle,t,true)
 }else if(t<47.2){
  p=move(pose([6.988,1.592,1.314],[11.47,1.921,1.41],54),pose([10.136,1.534,2.738],[11.41,1.452,3.012],45),(t-42.2)/5)
 }else if(t<51.8){
  p=passLift(t-47.2,asp)
 }else if(t<59.4){
  s.above=true;s.angle=4.854+(t-51.8)*.252
  let z=clamp((t-51.8)/7.6)
  p=pose(polar(.302-.642*z,10.564,14.439+3.413*z),[0,17.51-.378*z,0],73.4-4*z,.019*sin(t*.788))
  s.fade=1.-ease(51.8,52.491,t)
  s.flash=.782*ease(59.121,59.376,t)
 }else if(t<65.8){
  s.mode=animModes[2];s.angle=2.233+.095*(t-59.4)
  p=move(pose([-.32,1.143,6.753],[.014,2.184,1.621],61),pose([-1.034,1.362,8.078],[0,2.544,1.121],57),(t-59.4)/6.4)
  s.fade=.729*(1.-ease(59.4,59.913,t))
 }else if(t<81.){
  p=hallway(t-65.8,true)
 }else{
  const f=(t-81)/7.
  p=move(pose([0,2.927,12.91],[.624,1.962,8.151],50),still('home',asp),f)
  s.mode=mix3([0,0,1],[0,1,0],ease(81.059,83.339,t))
  s.fade=1.-ease(81.,81.91,t)+ease(86.533,87.933,t)
  s.loop=1
 }
 if(t>=27.4)s.hasBunny=true
 return {...s,...p}
}
export function littleFriend(w){
 const b=new B()
 rabbit(b,white,ruby,0,18)
 const m=w.chunk(b)
 m.position.set(.843,1.637,10.451)
 m.scale.setScalar(.755);m.rotation.y=-.281
 w.on((t,s)=>{
   m.visible=s.loop>0
   m.rotation.z=.023*sin(t*1.38)
   m.rotation.x=-.063+.023*cos(t*1.514)
 })
 w.use('friend',[.879,2.023,10.504],.42,'和白兔再坐一圈')
 w.use('moon',[-4.389,6.344,2.726],1.412,'看看月亮')
 w.use('mural',[0,2.431,-11.342],2.485,'看看壁画')
}
