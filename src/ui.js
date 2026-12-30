import {clamp,PI,sm} from './model'
import {traveler} from './traveler'
import {liveSound} from './sound'
import {names,textAt,LEN} from './route'
const $=id=>document.getElementById(id)
const body=document.body
const icon=(id,key)=>$(id).querySelector('use').setAttribute('href','#i-'+key)
function title(id,label,k){
 const e=$(id)
 e.title=label+(k?'  '+k:'');e.setAttribute('aria-label',label)
}
const isTouch=matchMedia('(pointer:coarse)').matches
const buttons=['home','ticket','merry','claw','tv','slide','mural','moon','lift','index','exit','bench']
export function controls(w,optics,save){
 const {cam}=optics,canvas=$('gl'),dir=$('directory'),info=$('receipt'),fx=liveSound()
 let statusTimer,hideTimer,captionTime=0,liveCaption='',shy=false,lastDown=null,dragged=false,pinch=0,shutter=false
 const g=traveler({w,cam,fx,note,change,bill,browse:openGuide,cap})
 function wake(delay){
  clearTimeout(hideTimer);body.classList.remove('quiet')
  if(g.place==='walk'||g.paused||dir.open||info.open||g.grip||g.place==='claw'&&!g.hasBunny&&!g.inTour)return
  hideTimer=setTimeout(()=>{
    if(!g.paused&&!dir.open&&!info.open&&!lastDown&&g.place!=='walk'&&!g.grip&&!document.activeElement?.matches('button:focus-visible'))body.classList.add('quiet')
  },delay??(g.inTour?2140:5920))
 }
 function clearView(force){
  if(force===undefined)shy=!shy;else shy=force
  body.classList.toggle('clear',shy);wake()
 }
 function note(line,duration=2330){
   clearTimeout(statusTimer);wake(Math.max(duration+434,3640));$('notice').textContent=line;$('notice').classList.add('show')
   statusTimer=setTimeout(()=>$('notice').classList.remove('show'),duration)
 }
 function cap(line,duration=3.8){liveCaption=line;captionTime=g.t+duration}
 function change(){
  wake()
  let film=g.inTour,k=g.place,walk=k==='walk'&&!film
  body.classList.toggle('walking',walk)
  $('controls').hidden=!film
  document.querySelector('footer').hidden=film
  $('guide').hidden=k!=='home';$('back').hidden=k==='home'
  $('location').textContent=film?'闭店广播':names[k]
  $('tour').hidden=k!=='home'
  const label=g.label()
  $('action').hidden=!label||film
  $('action').disabled=!!g.grip
  $('action').querySelector('b').textContent=label||''
  $('walk').hidden=walk||!!g.seq
  $('dot').hidden=!walk;$('touch').hidden=!walk||!isTouch
  $('power').hidden=film
  if(film){
   icon('media',g.paused?'play':'pause')
   title('media',g.paused?'继续放映':'暂停放映','Space')
  }
  hoverOff()
 }
 function bill(){
   document.querySelector('.inkart').style.backgroundImage='url("'+$('mural').src+'")'
   if(!info.open)info.showModal()
 }
 function openGuide(){
  if(dir.open){dir.close();return}
  if(info.open)info.close()
  g.keys={};g.joy=[0,0];if(g.inTour&&!g.paused)g.pause()
  $('bag').textContent=[g.ticket?'双人游园券':'',g.hasBunny?'白兔':'',g.loop?'第 '+(g.loop+1)+' 圈':''].filter(Boolean).join('　·　')||'儿 童 乐 园'
  const keys=buttons.slice()
  if(g.above)keys.splice(10,0,'loft')
  $('restart').hidden=!(g.loop||g.hasBunny||g.above||g.ticket)
  const floors=$('floors')
  floors.replaceChildren()
  keys.forEach((key,i)=>{
   const b=document.createElement('button'),num=document.createElement('small')
   b.setAttribute('aria-current',g.place===key?'true':'false');b.dataset.id=key
   num.textContent=key==='loft'?'½':String(buttons.indexOf(key)+1).padStart(2,'0')
   b.append(num,names[key])
   b.onclick=()=>{
    dir.close();cancelCaption();fx.cue('click',-.17,.422)
    g.go(key,!['home','ticket','merry','claw'].includes(key));wake()
    if(key==='claw'&&!g.hasBunny)note('看准中间的白兔，按下抓取。',3200)
    if(key==='bench'&&!g.hasBunny&&!g.loop)cap('长椅上，好像少了什么。',3.17)
   }
   floors.appendChild(b)
  })
  dir.showModal()
 }
 function cancelCaption(){captionTime=0;liveCaption='';$('notice').classList.remove('show')}
 function closeDialog(){
  if(info.open)info.close()
  if(dir.open)dir.close()
  wake()
 }
 for(const d of [info,dir]){
  d.querySelector('[data-close]').onclick=()=>d.close()
  d.addEventListener('close',()=>{wake();canvas.focus({preventScroll:true})})
  d.addEventListener('click',ev=>{if(ev.target!==d)return;const r=d.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)d.close()})
 }
 function home(){
  clearView(false);cancelCaption()
  if(g.inTour)g.endTour(false);else g.go('home',g.place==='walk')
  fx.cue('click',.19,.389);wake()
 }
 async function sound(v=!fx.on,explicit=true){
  try{
   let b=await fx.set(v,explicit)
   icon('audio',b?'audio':'muted')
   $('audio').setAttribute('aria-pressed',b?'true':'false')
   title('audio',b?'关闭环境声':'开启环境声','V')
   if(b)fx.cue('click',-.18,.413)
   if(explicit)note(b?'环境声已开启':'已静音',1300)
  }catch{note('当前浏览器无法开启声音')}
 }
 const play=()=>{
  cancelCaption();clearView(false)
  if(!fx.chosen&&!fx.on)sound(true,false)
  g.startTour();wake(2350)
 }
 function main(){
  if(g.place==='home'&&!g.inTour)play()
  else{cancelCaption();g.activate()}
  wake()
 }
 function photograph(){
  if(shutter)return
  shutter=true
  const name='晚安百货-'+(g.inTour?'广播':names[g.place])+'-'+['营业','闭店','应急'][g.mode]
  fx.cue('shutter')
  $('shutter').animate([{opacity:.59},{opacity:0}],{duration:324})
  try{save(name);note('已拍下这一刻',1270)}catch{note('当前浏览器不支持保存画面')}
  setTimeout(()=>shutter=false,636)
 }
 const fullscreen=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen({navigationUI:'hide'})
  }catch{note('当前窗口不支持全屏，按 H 可以隐藏界面。')}
 }
 if(!document.fullscreenEnabled)$('full').hidden=true
 document.addEventListener('fullscreenchange',()=>{
   icon('full',document.fullscreenElement?'shrink':'expand');title('full',document.fullscreenElement?'退出全屏':'全屏','F')
 })
 $('nav').onclick=openGuide
 $('audio').onclick=()=>sound()
 $('power').onclick=()=>g.power()
 $('photo').onclick=photograph
 $('full').onclick=fullscreen
 $('tour').onclick=play
 $('action').onclick=main
 $('back').onclick=home
 $('walk').onclick=()=>{cancelCaption();g.go('walk')}
 $('restart').onclick=()=>{
  closeDialog();g.endTour(false);Object.assign(g,{ticket:false,hasBunny:false,loop:0,above:false,mode:1,motor:1.35})
  g.go('home',true);note('一切又回到了打烊前。')
 }
 $('redeem').onclick=()=>{closeDialog();g.go('ride',true)}
 $('media').onclick=()=>g.pause()
 $('stop').onclick=home
 $('seek').oninput=e=>{g.seek(Number(e.target.value));wake()}
 document.querySelectorAll('#hud button').forEach(b=>b.addEventListener('click',e=>{b.blur();wake()}))
 // Some touch browsers suppress the next synthesized click after a fast camera drag.
 // Commit short button taps on pointerup and coalesce the matching compatibility click.
 let buttonTouch=null,lastTap=null
 document.addEventListener('pointerdown',e=>{
  const el=e.target.closest('button')
  if(e.pointerType==='touch'&&e.isPrimary&&el&&!el.disabled)buttonTouch={id:e.pointerId,x:e.clientX,y:e.clientY,el}
 },true)
 document.addEventListener('pointercancel',e=>{if(e.pointerId===buttonTouch?.id)buttonTouch=null},true)
 document.addEventListener('pointerup',e=>{
  if(buttonTouch?.id!==e.pointerId)return
  const {el,x,y}=buttonTouch;buttonTouch=null
  if(!el.isConnected||el.disabled||Math.hypot(e.clientX-x,e.clientY-y)>11||!el.contains(document.elementFromPoint(e.clientX,e.clientY)))return
  lastTap={el,t:performance.now(),x,y}
  el.click()
 },true)
 document.addEventListener('click',e=>{
  if(!lastTap||!e.isTrusted||e.detail===0||performance.now()-lastTap.t>489)return
  if(e.pointerType==='mouse'||Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)>13)return
  e.preventDefault();e.stopImmediatePropagation();lastTap=null
 },true)
 const pointMap=new Map(),floating=$('floating')
 function hoverOff(){
  floating.classList.remove('on');canvas.classList.remove('hot')
 }
 function hover(e){
  if(e.pointerType==='touch'||g.inTour||g.seq||g.grip||g.place==='walk'||g.transition||shy){hoverOff();return}
  const s=g.pointer(e.clientX,e.clientY)
  if(!s){hoverOff();return}
  canvas.classList.add('hot')
  floating.querySelector('span').textContent=s.id==='ride'&&g.place!=='merry'?'旋转木马':s.id===g.place?g.label()||s.info:s.info
  floating.style.transform='translate('+Math.min(innerWidth-floating.offsetWidth-10,e.clientX+15)+'px,'+Math.min(innerHeight-54,e.clientY+19)+'px)'
  floating.classList.add('on')
 }
 function zoom(x){if(!g.seq&&!g.inTour)g.zGoal=clamp(x,.462,1.42)}
 canvas.addEventListener('wheel',e=>{e.preventDefault();wake();zoom(g.zGoal*Math.exp(clamp(e.deltaY,-250,250)*.00084))},{passive:false})
 const dist=()=>{let [a,b]=pointMap.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  const quiet=body.classList.contains('quiet');wake();hoverOff()
  canvas.setPointerCapture(e.pointerId)
  pointMap.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointMap.size>=2){pinch=dist();dragged=true;return}
  dragged=false;lastDown={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:g.drag[0],pitch:g.drag[1],first:quiet&&e.pointerType==='touch',at:performance.now()}
 })
 canvas.addEventListener('pointermove',e=>{
  if(!lastDown){hover(e);return}
  pointMap.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointMap.size>1){
   const d=dist()
   if(pinch>0)zoom(g.zGoal*pinch/Math.max(1,d))
   pinch=d;return
  }
  if(g.inTour||g.seq||lastDown.id!==e.pointerId)return
  let dx=e.clientX-lastDown.x,dy=e.clientY-lastDown.y
  if(Math.hypot(dx,dy)>5)dragged=true
  if(dragged){
    const f=cam.fov*PI/180*.95/Math.min(innerHeight,innerWidth*1.23)
    g.drag[0]=lastDown.yaw-dx*f
    g.drag[1]=clamp(lastDown.pitch+dy*f,-1.496,1.49)
  }
 })
 function end(e){
   pointMap.delete(e.pointerId)
   if(!lastDown||lastDown.id!==e.pointerId)return
   const d=lastDown;lastDown=null;wake()
   if(e.type!=='pointerup'||d.first||dragged||performance.now()-d.at>710)return
   if(shy){clearView(false);return}
   if(g.inTour||g.seq)return
   const h=g.pointer(e.clientX,e.clientY)
   if(h){cancelCaption();g.tap(h.id)
    if(h.id==='claw'&&!g.grip&&!g.hasBunny)note('夹子对准白兔时，按下抓取。',2600)
   }else if(g.place==='ride')g.go('merry',true)
 }
 canvas.addEventListener('pointerup',end)
 canvas.addEventListener('pointercancel',end)
 canvas.addEventListener('pointerleave',hoverOff)
 document.addEventListener('pointermove',()=>wake(),{passive:true})
 document.addEventListener('focusin',()=>wake())

 const stick=$('touch'),knob=stick.firstElementChild
 let thumb
 function steer(e){
   if(e.pointerId!==thumb)return
   const r=stick.getBoundingClientRect()
   let x=(e.clientX-r.left-r.width*.5)/(.334*r.width),y=(e.clientY-r.top-r.height*.5)/(.334*r.height)
   let len=Math.max(1,Math.hypot(x,y))
   g.joy=[x/len,y/len]
   knob.style.transform='translate('+x*33/len+'px,'+y*33/len+'px)'
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);thumb=e.pointerId;steer(e)}
 stick.onpointermove=steer
 stick.onlostpointercapture=()=>{thumb=null;g.joy=[0,0];knob.style.transform=''}
 document.addEventListener('keydown',e=>{
  let c=e.code
  if(e.metaKey||e.altKey||e.ctrlKey)return
  if(c==='Escape'&&(info.open||dir.open))return
  if(info.open||dir.open){
   if(c==='KeyM'&&dir.open)dir.close()
   return
  }
  if(e.target.matches('input')&&['ArrowLeft','ArrowRight','Home','End','ArrowUp','ArrowDown'].includes(c))return
  if(e.target.closest('button')&&['Enter','Space'].includes(c))return
  wake()
  if(c==='Space'||c.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  if(c==='KeyV'){sound();return}
  if(c==='KeyF'){fullscreen();return}
  if(c==='KeyP'){photograph();return}
  if(c==='KeyH'){clearView();return}
  if(c==='KeyM'){clearView(false);openGuide();return}
  if(c==='Escape'){if(shy)clearView(false);else home();return}
  if(g.inTour){
   if(c==='Space'||c==='Enter')g.pause()
   else if(c==='ArrowLeft'||c==='ArrowRight')g.seek(g.tour+(c==='ArrowLeft'?-5:5))
   return
  }
  if(c==='KeyL'){g.power();return}
  if(c==='Space'||c==='Enter'||c==='KeyE'){main();return}
  if(c==='KeyR'){g.center(g.place);return}
  if(c==='KeyT'){play();return}
  if(c==='KeyW'||c==='KeyS'||c==='KeyA'||c==='KeyD'||c==='ArrowUp'||c==='ArrowDown'){
   if(g.place!=='walk'&&!g.seq&&!g.grip){cancelCaption();g.go('walk')}
  }
  if(c==='KeyQ')home()
  g.keys[c]=true
 })
 document.addEventListener('keyup',e=>{delete g.keys[e.code]})
 window.addEventListener('blur',()=>{g.keys={};g.joy=[0,0];lastDown=null;pointMap.clear()})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){fx.silence();g.keys={};g.joy=[0,0];lastDown=null;pointMap.clear()}
  else if(!g.paused)fx.resume()
 })
 let prevText=''
 function ui(){
  let line=null
  if(g.inTour){
   const t=g.tour
   line=textAt(t)
   const stamp=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
   if($('time').textContent!==stamp)$('time').textContent=stamp
   $('seek').value=t
   $('seek').style.setProperty('--progress',t/LEN*100+'%')
  }else if(g.t<captionTime)line={line:liveCaption,opacity:sm((captionTime-g.t)*2.09),style:liveCaption[0]==='「'}
  let c=$('caption')
  if(prevText!==(line?.line||'')){
    prevText=line?.line||'';c.textContent=prevText;c.classList.toggle('thought',!!line?.style)
  }
  if(line)c.style.opacity=String(line.opacity)
 }
 change();wake(7600)
 return {g,fx,note,home,refresh:change,ui,play}
}
