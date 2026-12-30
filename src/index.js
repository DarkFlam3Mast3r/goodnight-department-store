import * as T from 'three'
import {makeWorld,PI,v,clamp,mix,sm} from './model'
import {makeAtlas} from './atlas'
import {lens} from './lens'
import {galleries,escalator} from './atrium'
import {pendants} from './dream'
import {furniture,tickets} from './props'
import {machine,arcade} from './claw'
import {chute} from './slide'
import {elevator,passage} from './lifts'
import {motes} from './motes'
import {littleFriend,story,still,textAt,LEN,cues} from './route'
import {merry} from './merry'
import {controls} from './ui'
import {exportFoley} from './sound'
const $=id=>document.getElementById(id)
const canvas=$('gl'),studio=location.hash.includes('studio')
let lost=false
const fallback=['$file(foyer.jpg)','$file(sale.jpg)','$file(fair.jpg)','$file(loop.jpg)','$file(half.jpg)','$file(wait.jpg)','$file(dark.jpg)','$file(bunny.jpg)'].filter(Boolean)
function reveal(){
 document.body.classList.remove('loading')
 setTimeout(()=>$('splash').remove(),1200)
}
function gallery(reason){
 if(lost)return
 lost=true
 console.warn(reason)
 let n=0,flat=$('flat')
 $('still').src=fallback[0]||$('mural').src
 $('flip').hidden=fallback.length<2
 $('flip').onclick=()=>{$('still').src=fallback[++n%fallback.length]}
 $('fallbackReason').textContent='3D 渲染不可用，正在浏览静态画廊'
 $('hud').hidden=true;canvas.hidden=true;flat.hidden=false
 window.failure=String(reason)
 reveal()
}
async function go(){
 if(location.hash==='#gallery'){gallery('gallery');return}
 let A=await makeAtlas()
 let optics=lens(canvas,A)
 const {mat,scene,cam,u,R}=optics
 const w=makeWorld(mat,scene)
 canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();gallery('context lost')})
 merry(w,A);galleries(w,A);escalator(w,A);pendants(w);tickets(w,A);furniture(w,A);machine(w,A);arcade(w,A);chute(w,A);elevator(w,A);passage(w,A)
 littleFriend(w);w.finish();motes(w,u)
 let state={},ctrl,lastT=0,quality=1,active=0,elapsed=0,nFrames=0,picW=0,picH=0
 function render(t=0,o={}){
   if(o.story)o=story(t,cam.aspect)
   if(o.place)o={...still(o.place,cam.aspect),...o}
   let {pos=[0,3.158,13.47],to=[0,3.044,0],fov=56,mode=[0,1,0],angle=t*.26,fade=0}=o
   Object.assign(state,{grab:null,lift:-1,hasBunny:false,loop:0,ticket:0,above:false,flash:0},o,{mode,angle,fade,force:studio,motor:o.motor??t})
   const ratio=cam.aspect
   const adjusted=ratio>=1.53?fov:2*Math.atan(Math.tan(fov*PI/360)*(1+(1.53/Math.max(.455,ratio)-1)*.562))*180/PI
   cam.position.set(...pos);cam.lookAt(...to);cam.rotateZ(o.roll||0)
   cam.fov=clamp(adjusted,16,Math.max(101,fov))
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   w.draw(t,state);optics.draw(t,state)
   lastT=t;active++
 }
 function capture(t,o={},q=.96){
   render(t,o)
   return canvas.toDataURL('image/jpeg',q)
 }
 function resize(){
  const w=innerWidth,h=innerHeight
  if(!w||!h)return
  const d=studio?1:Math.min(2,Math.max(devicePixelRatio,1.16),Math.sqrt((optics.small?1160000:3280000)/(w*h)))*quality
  picW=Math.max(2,Math.round(w*d));picH=Math.max(2,Math.round(h*d))
  optics.set(picW,picH,optics.small||quality<.85)
 }
 function save(name){
  const factor=clamp(Math.sqrt(4800000/(picW*picH)),1,3.34)
  optics.set(picW*factor,picH*factor,false)
  let url
  try{
   const old={...state};render(lastT,old)
   url=canvas.toDataURL('image/png')
  }finally{resize();render(lastT,{...state})}
  const anchor=document.createElement('a')
  anchor.href=url;anchor.download=name+'.png'
  document.body.appendChild(anchor);anchor.click();anchor.remove()
 }
 resize()
 const api={w,cam,optics,state,render,capture,story,cues,textAt,LEN,exportFoley,info(){return {res:[picW,picH],quality,active,frame:R.info.render.frame,tri:R.info.render.triangles,draw:R.info.render.calls,points:R.info.render.points,hdr:optics.hdr}}}
 if(studio){
  render(1.35)
  $('hud').hidden=true;reveal();window.mall=api;return
 }
 ctrl=controls(w,optics,save)
 const {g}=ctrl;Object.assign(api,{ctrl,g})
 let start=0,prev=0,operation=0
 let dialogWasOpen=false
 function frame(time){
  if(lost)return
  if(document.hidden){prev=0;requestAnimationFrame(frame);return}
  let dt=prev?clamp(.001*(time-prev),0,.112):.016
  prev=time;start+=dt
  const dialog=$('directory').open||$('receipt').open
  if(!dialog||!dialogWasOpen||time-operation>=97){
   operation=time
   const [t,s]=g.tick(dialog?.095:dt)
   if(start<1.26&&!g.inTour)s.fade=Math.max(s.fade||0,1.-sm(start/1.26))
   render(t,s)
   ctrl.ui()
   if(!dialog&&start>1.83){
    elapsed+=dt;nFrames++
    if(elapsed>2.6){
     const fps=nFrames/elapsed
     if(fps<37&&quality>.615){quality=Math.max(.61,quality*.813);resize()}
     else if(fps>55&&quality<.91&&start>12){quality=Math.min(1,quality+.056);resize()}
     elapsed=0;nFrames=0
    }
   }
  }
  dialogWasOpen=dialog
  requestAnimationFrame(frame)
 }
 let timer
 window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(resize,55)})
 document.addEventListener('visibilitychange',()=>{prev=0;elapsed=0;nFrames=0})
 render(1.35,{...still('home',cam.aspect),fade:1})
 reveal();window.mall=api
 requestAnimationFrame(frame)
}
go().catch(e=>{console.error(e.stack||e);gallery(e.message)})
