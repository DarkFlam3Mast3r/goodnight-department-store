import * as T from 'three'
import {PI,TAU,sin,cos,clamp,mix,sm,v} from './model'
import {stepHeight} from './atrium'
import {animModes,still,pose,blend,story,LEN,mix3,mounted,hallway,passLift} from './route'
import {ang} from './lifts'
import {targetX,won} from './claw'
const clips=[
 [-5.94,3.1,1.61],[5.963,3.241,1.607],[7.23,-4.55,3.115],[-9.41,-1.52,1.613],
 [-9.035,-.027,1.047],[-9.198,-3.3,1.262],[2.264,8.943,.779],[-5.29,9.14,.723],
 [5.917,6.213,.684],[8.923,-1.503,.634],[-9.189,-4.341,.701],[-4.548,-8.311,.7],[3.972,-8.657,.721],
 [-8.146,4.917,.689],[4.232,9.175,1.129],[5.742,8.043,1.046],[-7.58,6.755,1.122],
 [-.681,-8.981,1.124],[-6.961,-5.879,1.126],[8.52,10.32,.771]
]
const posesToWalk=['home','merry','ticket','claw','tv','mural','lift','exit','index','bench','slide']
const corridor=(x,z)=>[x*sin(ang)+z*cos(ang),-x*cos(ang)+z*sin(ang)]
function legal(x,z){
 let [a,b]=corridor(x,z)
 if(a>9.72&&Math.abs(b)<1.594){
  if(b<-.874&&a>20.342&&a<22.77)return false
  return a<41.15
 }
 if(z>7.212&&z<17.595&&(Math.abs(x)<.565||Math.abs(x+2.146)<.567))return true
 const r=Math.hypot(x,z)
 if(r<5.088||r>10.824)return false
 if(z>=7.37&&x<1.259&&x>-3.476)return false
 for(const [X,Z,d] of clips)if((x-X)**2+(z-Z)**2<d*d)return false
 return true
}
const turn=(p,a=0,b=0,zoom=1)=>{
 const [x,y,z]=p.pos,d=v(p.to).sub(v(p.pos)),r=d.length(),Y=Math.atan2(d.x,-d.z)+a,P=clamp(Math.asin(d.y/r)+b,-1.489,1.489)
 return {...p,to:[x+r*sin(Y)*cos(P),y+r*sin(P),z-r*cos(Y)*cos(P)],fov:clamp(p.fov*zoom,21,89)}
}
export function traveler({w,cam,fx,note,change,bill,browse,cap}){
 const g={
  place:'home',inTour:false,paused:false,tour:0,t:0,motor:1.35,mode:1,
  ticket:false,hasBunny:false,loop:0,above:false,grip:null,transition:null,seq:null,
  actual:[0,1,0],aim:null,orientation:[0,0],drag:[0,0],keys:{},joy:[0,0],step:0,bob:0,zoom:1,zGoal:1
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let atStep=0
 const ray=new T.Raycaster(),hitP=new T.Vector3()
 const areas=w.spots.map(s=>({...s,sphere:new T.Sphere(v(s.p),s.r)}))
 areas.push({id:'ride',info:'旋转木马',sphere:new T.Sphere(new T.Vector3(0,3.95,.61),3.32)})
 const add=(id,info,x,y,z,r)=>areas.push({id,info,sphere:new T.Sphere(new T.Vector3(x,y,z),r)})
 for(let i=0;i<10;i++){
   const a=TAU*i/10
   add('ride','旋转木马',3.22*sin(a),2.631,3.22*cos(a),1.671)
 }
 add('ticket','去售票处',-5.929,2.519,3.162,1.313)
 add('claw','兔兔星球',5.732,3.142,3.539,1.113)
 add('slide','螺旋滑梯',7.255,4.584,-4.553,2.092)
 add('slide','螺旋滑梯',7.19,7.111,-4.55,2.047)
 add('tv','看看寻人启事',-9.51,2.161,-.809,2.534)
 add('lift','去客梯',11.483,1.632,1.386,1.041)
 add('loft','四层半',0,17.364,0,5.601)
 add('exit','沿出口走',8.103,3.163,8.336,1.053)
 add('nav','打开楼层导览',0,12.038,-10.922,2.391)
 const matrix=()=>cam.updateMatrixWorld()
 const pointer=(x,y)=>{
  if(g.inTour||g.seq||g.transition||g.grip)return null
  matrix();ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},cam)
  let best=1e3,result=null
  for(const s of areas){
   if(s.id==='friend'&&g.loop===0||s.id==='return'&&g.place!=='exit'||s.id==='mural'&&cam.position.z>-3.433||s.id==='loft'&&!g.above&&g.loop===0)continue
   const q=s.sphere,dist=cam.position.distanceTo(q.center)
   if(dist>23.6&&s.id!=='nav'||dist<q.radius*.628)continue
   if(dist>18.9&&['lift','index','tv'].includes(s.id))continue
   if(s.id==='exit'&&cam.position.x<-.4&&cam.position.z>6)continue
   if(g.place==='ride'&&s.id!=='ride')continue
   if(ray.ray.intersectSphere(q,hitP)){
    let d=hitP.distanceTo(cam.position)
    if(d<best){best=d;result=s}
   }
  }
  return result
 }
 function center(k='home'){
  g.drag=[0,0];g.orientation=[0,0];g.zoom=1;g.zGoal=1
  if(k!=='walk')g.keys={}
  g.joy=[0,0];g.aim=null
 }
 function power(k=(g.mode+1)%3){
  g.mode=k
  fx.cue('electric',.3,.71)
  change();note(['营业中　·　灯火通明','打烊后　·　末场木马','停电了　·　应急照明'][k])
 }
 function go(k,cut=false){
  if(g.inTour)endTour(false)
  g.seq=null;g.grip=null
  const prev=g.place
  const pan=g.orientation.slice()
  if(k==='loft')g.above=true
  center(k)
  let easePath=(!cut&&!reduced&&(['home','merry','claw','ticket','walk'].includes(k)&&['home','ticket','claw','merry','walk'].includes(prev)||k==='lift'&&prev==='index'||k==='index'&&prev==='lift'))&&cam.position.z>4.433&&Math.abs(cam.position.x)<5
  if(k==='walk'){
   let where=posesToWalk.includes(prev)?prev:'walk',p=still(where,cam.aspect)
   let x=p.pos[0],z=p.pos[2]
   if(where==='home'){x=0;z=12.1;p.to=[0,2.32,0]}
   if(!legal(x,z)){p=still('walk');x=0;z=7.049}
   g.walk={x,z,yaw:Math.atan2(p.to[0]-x,z-p.to[2])+(where!=='walk'?pan[0]:0),pitch:where==='home'?-.082:.044}
   if(where!=='walk')g.drag[1]=g.orientation[1]=pan[1]
   note(matchMedia('(pointer:coarse)').matches?'左下角行走　向右侧拖动环视':'WASD 行走　拖动环视　空格互动',2700)
  }
  if((k==='ride'||k==='claw')&&g.mode===2){g.mode=1;fx.cue('electric')}
  if(k==='ride')fx.cue('ding',.12,.68)
  const dir=cam.getWorldDirection(new T.Vector3()),distance=Math.min(8,Math.max(1.24,cam.position.length()*.6))
  const origin=pose(cam.position.toArray(),cam.position.clone().addScaledVector(dir,distance).toArray(),g.last?.fov||55)
  g.transition=reduced?null:{from:origin,t:0,len:easePath?(k==='walk'?.437:1.45):.701,blink:!easePath}
  g.place=k;g.mark=g.t
  if(k==='ride'&&g.hasBunny)note('看，白兔坐在前面那匹木马上。')
  if(k==='tv')cap('请走散的大人，到四层半来接你的小朋友。',5.8)
  if(k==='index')note('四楼和五楼之间，什么也没写。')
  if(k==='loft')cap('木马还在转。',3.6)
  if(k==='bench')cap('「你怎么长这么高了？」',4.4)
  change()
 }
 function startTour(){
  g.inTour=true;g.paused=false;g.tour=0;g.seq=null;g.grip=null;g.transition=null
  center();fx.reset();change()
 }
 function endTour(reveal=false){
  if(!g.inTour)return
  g.inTour=false;g.paused=false;fx.resume()
  if(reveal){g.loop++;g.hasBunny=true;g.above=true;g.ticket=true;g.mode=1}
  center();g.place='home';g.mark=g.t
  g.transition=null;change()
 }
 function seek(time){
  if(!g.inTour)return
  g.tour=clamp(time,0,LEN-.014);fx.reset(g.tour)
 }
 function pause(){
  if(!g.inTour)return
  g.paused=!g.paused;if(g.paused)fx.silence();else fx.resume()
  change()
 }
 function motion(kind){
  g.transition=null;center();g.seq={kind,t:kind==='lift'?-1:0}
  if(kind==='lift'){g.above=true;g.mode=1}
  else if(kind==='exit'){g.mode=1;cap('请沿绿色箭头，前往最近的出口。',4.9)}
  else if(kind==='climb')cap('滑梯上面，已经没有楼层了。',3.9)
  change()
 }
 const activate=()=>{
  if(g.inTour){pause();return}
  if(g.grip)return
  if(g.seq){if(g.seq.kind==='lift')go('loft',true);else if(g.seq.kind==='climb')go('slide',true);else finishExit();return}
  switch(g.place){
   case 'home':startTour();break
   case 'ticket':g.ticket=true;fx.cue('ticket');bill();change();break
   case 'ride':go('merry',true);break
   case 'merry':go('ride',true);break
   case 'claw':{
    if(g.mode===2){power(1);return}
    if(g.hasBunny){go('lift',true);return}
    g.grip={x:targetX(g.motor),t:0};fx.cue('grab');change();break
   }
   case 'tv':go('claw',true);break
   case 'slide':motion('climb');break
   case 'moon':go('mural',true);break
   case 'mural':go('moon',true);break
   case 'index':go('lift',true);break
   case 'lift':motion('lift');break
   case 'loft':go('exit',true);break
   case 'bench':finishExit();break
   case 'exit':motion('exit');break
   case 'walk':{
    const s=pointer(innerWidth*.5,innerHeight*.5)
    if(s)tap(s.id)
   }
  }
 }
 function finishExit(){
  g.seq=null;g.loop++;g.above=true
  fx.cue('ding');go('home',true)
  cap(g.loop===1?'「你怎么长这么高了？」':'「再坐一圈，好不好？」',4.478)
 }
 function tap(id){
  if(!id||g.inTour||g.seq||g.grip)return
  if(g.place==='ride'){go('merry',true);return}
  if(id==='nav'){browse();return}
  if(id==='friend'){go('ride',true);return}
  if(id==='ride')id='merry'
  if(id==='return')id='exit'
  if(g.place===id){activate();return}
  fx.cue('click',-.1,.36)
  go(id)
 }
 function label(){
  if(g.seq)return g.seq.kind==='climb'?'回到滑梯旁':'跳过这段'
  switch(g.place){
   case 'home':return ''
   case 'walk':return g.aim?.id==='ride'?'走近木马':g.aim?.info||''
   case 'ticket':return g.ticket?'查看游园券':'取游园券'
   case 'merry':return '坐上木马'
   case 'ride':return '从木马上下来'
   case 'claw':return g.mode===2?'打开电源':g.hasBunny?'带白兔去客梯':g.grip?'抓取中…':'按下抓取'
   case 'tv':return '去找白兔'
   case 'slide':return '抬头看'
   case 'moon':return '去看壁画'
   case 'mural':return '找月亮上的兔子'
   case 'index':return '回到客梯'
   case 'lift':return '按下 4½'
   case 'loft':return '去安全出口'
   case 'exit':return '沿出口走'
   case 'bench':return '带它回去'
  }
 }
 function walk(dt){
  const o=g.walk,keys=g.keys
  let f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown))-g.joy[1]
  let l=Number(!!keys.KeyD)-Number(!!keys.KeyA)+g.joy[0]
  const r=Math.max(1,Math.hypot(f,l)),speed=dt*(keys.ShiftLeft?4.47:2.41)/r
  const a=o.yaw+g.orientation[0]
  let X=(sin(a)*f+cos(a)*l)*speed,Z=(-cos(a)*f+sin(a)*l)*speed
  let mx=o.x,mz=o.z
  if(legal(o.x+X,o.z+Z)){o.x+=X;o.z+=Z}
  else{if(legal(o.x+X,o.z))o.x+=X;if(legal(o.x,o.z+Z))o.z+=Z}
  if(corridor(o.x,o.z)[0]>40.678)finishExit()
  const walk=Math.hypot(o.x-mx,o.z-mz)
  if(walk>.0001){
   g.bob+=walk*4.178
   if(g.bob>atStep){fx.cue('step',cos(g.bob)*.13,.536);atStep=g.bob+PI}
  }
  g.velocity=mix(g.velocity||0,walk>.0001?1:0,1-Math.exp(-dt*9))
  let y=1.48+(Math.abs(o.x)<2.83?stepHeight(o.z):0)+(reduced?0:.026*g.velocity*sin(g.bob))
  return pose([o.x,y,o.z],[o.x+sin(o.yaw)*5,y+5*o.pitch,o.z-cos(o.yaw)*5],66)
 }

 function tick(dt){
  if(g.inTour){
   if(!g.paused)g.tour+=dt
   if(g.tour<LEN){const s=story(g.tour,cam.aspect);fx.run(s,g.tour,g.paused);return [g.tour,s]}
   endTour(true)
  }
  g.t+=dt
  if(!g.actual)g.actual=animModes[g.mode].slice()
  g.actual=mix3(g.actual,animModes[g.mode],1.-Math.exp(-dt*4.54))
  const speed=1-g.actual[2]*.966
  g.motor+=dt*speed
  let t=g.t,a=g.motor*.26,u=t-(g.mark||0)
  if(g.grip){
   const h=g.grip;h.t+=dt
   if(h.t>=3.617&&won(h.x)&&!g.hasBunny){
    g.hasBunny=true;fx.cue('prize');note('抓到了。白兔的标签上写着「4½」。',3200)
   }
   if(h.t>4.01){
    if(!g.hasBunny)note('差一点。对准正中的白兔再按一次。')
    else fx.cue('ding',.12,.581)
    g.grip=null;change()
   }
  }
  let k=g.place,m=still(k,cam.aspect)
  const K=g.keys
  let rate=1-Math.exp(-13*dt)
  g.drag[0]+=((K.ArrowRight?1:0)-(K.ArrowLeft?1:0))*dt*1.43
  g.orientation[0]=mix(g.orientation[0],g.drag[0],rate);g.orientation[1]=mix(g.orientation[1],g.drag[1],rate)
  g.zoom=mix(g.zoom,g.zGoal,rate)
  if(k==='walk')m=walk(dt)
  else if(k==='ride')m=mounted(a,t)
  else if(!reduced){
   let q=k==='home'?.04:.021
   m.pos[0]+=.686*q*sin(.346*t)
   m.pos[1]+=.31*q*sin(.69*t)
   m.pos[2]+=.74*q*sin(.332*t)
   m.to[0]+=q*sin(.24*t);m.to[1]-=q*.449*sin(.316*t)
  }
  m=turn(m,...g.orientation,g.zoom)
  if(g.seq){
   const seq=g.seq,p=seq.t,h=seq.t+=dt
   const at=(t,c,degree=0,level=1)=>{if(p<t&&h>=t)fx.cue(c,degree,level)}
   if(seq.kind==='lift'){
    m=passLift(h,cam.aspect)
    at(.14,'click');at(.32,'ding');at(.574,'lift');at(2.427,'step',-.22,.553);at(2.992,'step',.22,.521);at(3.19,'lift');at(4.23,'electric',0,.625)
    if(h>9.974){g.seq=null;g.place='loft';g.above=true;cap('原来，楼上也有一座乐园。',3.168);change()}
   }else if(seq.kind==='climb'){
    m=blend(still('slide'),pose([3.419,1.418,-4.322],[8.427,13.544,-4.122],78),sm(h/4.721))
    if(h>7.641){g.seq=null;go('slide',true)}
   }else{
    m=hallway(h,g.hasBunny||g.loop)
    for(let i=0;i<27;i++)if(i<10||i>=20||!(g.hasBunny||g.loop))at(.22+i*.549,'step',i%2?.16:-.16,.613)
    if(h>=6&&p<6&&(g.hasBunny||g.loop))cap('「你来啦。」',3.13)
    if(h>=15.185)finishExit()
   }
  }
  if(g.transition){
   const tr=g.transition,f=clamp((tr.t+=dt)/tr.len)
   if(tr.blink){
    if(f<.5)m={...tr.from}
    m.fade=sm(Math.min(f,1-f)*2.)
   }else m=blend(tr.from,m,sm(f))
   if(f===1)g.transition=null
  }
  const s={angle:a,motor:g.motor,ticket:g.ticket?1:0,above:g.above,loop:g.loop,grab:g.grip,mode:g.actual,hasBunny:g.hasBunny,...m}
  if(g.place==='walk'){
   const hit=pointer(innerWidth*.5,innerHeight*.5)
   if(hit!==g.aim){g.aim=hit;change()}
  }
  fx.run(s,null,false)
  g.last=s
  return [t,s]
 }
 return Object.assign(g,{pointer,go,activate,tap,seek,startTour,endTour,tick,pause,label,power,center})
}
