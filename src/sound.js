import {random,clamp,mix,sm} from './model'
import {story,LEN} from './route'
// Motors, fans, contacts and an impulse response. All cues are physical effects.
export function mechanism(ctx,volume=1){
 const rng=random(805),T=ctx.currentTime,sr=ctx.sampleRate
 const out=ctx.createGain(),dry=ctx.createGain(),compress=ctx.createDynamicsCompressor()
 out.gain.value=volume;out.connect(ctx.destination)
 compress.threshold.value=-14;compress.knee.value=10;compress.ratio.value=4;compress.attack.value=.008;compress.release.value=.26
 compress.connect(out);dry.gain.value=.85;dry.connect(compress)
 const impulse=ctx.createBuffer(2,Math.round(sr*2.85),sr)
 for(let k=0;k<2;k++){
  const a=impulse.getChannelData(k)
  for(let i=0;i<a.length;i++){
   let t=i/sr,l=sm((t-.012)*38)
   a[i]=(rng()*2-1)*l*Math.exp(-t*2.77)*(1+.28*Math.sin(t*112))
  }
  for(let i=0;i<13;i++)a[Math.floor((.033+rng()*.198)*sr)]+=(rng()-.5)*6
 }
 const room=ctx.createConvolver(),send=ctx.createGain()
 room.buffer=impulse;dry.connect(room);room.connect(send);send.gain.value=1.71;send.connect(compress)
 const N=ctx.createBuffer(1,Math.floor(sr*3.83),sr),a=N.getChannelData(0)
 for(let j=0;j<a.length;j++)a[j]=rng()*2-1
 const amp=(x=1)=>{let g=ctx.createGain();g.gain.value=x;return g}
 const pan=(degree=0)=>{let p=ctx.createStereoPanner();p.pan.value=clamp(degree,-.96,.96);p.connect(dry);return p}
 const filter=(t,hz,q=1)=>{let f=ctx.createBiquadFilter();f.type=t;f.frequency.value=hz;f.Q.value=q;return f}
 function source(hz=0){
  if(hz){let src=ctx.createOscillator();src.type='sine';src.frequency.value=hz;return src}
  let src=ctx.createBufferSource();src.buffer=N;src.loop=true;return src
 }
 function pump(type,hz,q,amount,where,mo=0){
  const src=source(type==='motor'?hz:0),g=amp(.0001),p=pan(where)
  if(type==='motor')src.connect(g)
  else src.connect(filter(type,hz,q)).connect(g)
  g.connect(p)
  if(mo){
   const wobble=source(mo),depth=amp(hz*.006)
   wobble.connect(depth).connect(src.frequency);wobble.start(T)
  }
  if(src.buffer)src.start(T,rng()*2.199);else src.start(T)
  return (t,level,lr)=>{
   g.gain.setTargetAtTime(Math.max(.00001,amount*level),t,.239)
   if(lr!==undefined)p.pan.setTargetAtTime(clamp(lr,-1,1),t,.31)
  }
 }
 const air=pump('lowpass',396,.67,.124,-.16),air2=pump('bandpass',947,.47,.022,.43),motor=pump('motor',62.8,0,.022,0,.876),rattle=pump('bandpass',168,3.01,.106,.51),engine=pump('motor',94.74,0,.0097,0,.45),tube=pump('motor',100.191,0,.0161,.42,.932),arcade=pump('bandpass',1666,2.9,.044,-.72),phone=pump('bandpass',4022,2.78,.014,.35)
 function roomAt(t,s){
  let [x,y,z]=s.pos,r=Math.hypot(x,z),m=1-(s.mode?.[2]||0)
  let hall=sm((r-11)*.16),machine=1/(1+.11*((x-5.97)**2+(z-3.14)**2)),rail=1/(1+.05*(x*x+(z-11.615)**2))
  let ride=1/(1+.136*(r-3.6)**2)
  air(t,.661+.36*hall+.262*rail);air2(t,.439+.29*hall+.217*machine+.046*Math.cos(t*.69))
  motor(t,m*(.14+.66*ride+.83*rail),-.058*x);engine(t,m*(.19+.33*ride+.23*rail+.249*machine))
  tube(t,hall*.93+machine*.37+.19);rattle(t,m*(ride*.23+rail*.738+.144),-.079*x)
  arcade(t,m*(machine+.416/(1+.31*((x+9.467)**2+(z+1.3)**2))))
  phone(t,.759*hall+.127*m)
 }
 function bang(dest,t,len,gain,hz,finish=0,duration=.007,q=1,white=false){
  let src=source(white?0:hz),g=amp(.00001)
  const sound=white?filter('bandpass',hz,q):src
  if(white)src.connect(sound)
  sound.connect(g);g.connect(dest)
  if(finish>0){sound.frequency.setValueAtTime(hz,t);sound.frequency.exponentialRampToValueAtTime(finish,t+len)}
  g.gain.setValueAtTime(.00001,t)
  g.gain.exponentialRampToValueAtTime(Math.max(.00002,gain),t+duration)
  g.gain.exponentialRampToValueAtTime(.00001,t+len)
  if(white)src.start(t,rng()*2.87);else src.start(t)
  src.stop(t+len+.002)
 }
 function at(kind,t=ctx.currentTime,lr=0,level=1){
   let b=pan(lr)
   let n=(off,d,g,h,f=0,att=.006,q=1)=>bang(b,t+off,d,g*level,h,f,att,q,true)
   let r=(off,d,g,h,f=0,att=.005)=>bang(b,t+off,d,g*level,h,f,att)
   if(kind==='ding'){
    for(let [h,l,d] of [[826,.051,2.314],[833,.022,1.91],[1517,.019,.959],[2261,.012,.631],[3213,.005,.41],[452,.009,.931]])r(0,d,l,h,h*.996)
    n(0,.158,.044,2873)
   }else if(kind==='step'){
    const p=.83+rng()*.27;n(0,.302,.286,167*p,83,.017,.95);n(.012,.193,.105,901,459,.016,.72)
    n(.048,.289,.059,3128,780,.077,.713);r(.01,.151,.045,123,72,.011)
   }else if(kind==='roll'){
    n(0,.171,.145,344,201,.009,2.2);n(.006,.109,.04,1681);r(0,.177,.015,322,317)
   }else if(kind==='electric'){
    n(0,.184,.25,3164,187);r(0,.462,.047,91,67);n(.02,.57,.22,127,77,.019,.52);n(.071,.09,.045,3145);r(.051,1.522,.027,144,29,.093)
   }else if(kind==='relay'){
    n(0,.079,.167,1693,988);n(.084,.178,.117,2019,1891);n(.09,1.84,.069,2321,2049,.149,.91);r(.122,.241,.019,254,414)
   }else if(kind==='ticket'){
    n(0,.86,.107,4426,966,.243);n(.143,.804,.053,1848,2831,.098,6)
    for(let k=0;k<7;k++)n(.107+.046*k,.043,.059,812,619)
    n(.571,.175,.17,713)
   }else if(kind==='lift'){
    n(0,.266,.137,575,278);n(.096,1.561,.409,443,274,.55,1.57)
    r(.103,1.321,.033,104,63,.42);n(1.042,.439,.234,289,94,.021,1.717)
   }else if(kind==='grab'){
    n(0,.094,.191,1648);r(0,.097,.061,496,177);n(.114,1.183,.179,775,621,.289,6)
    r(.116,1.164,.028,416,371,.231);n(.916,.278,.14,934);n(1.118,.226,.084,2478,1241)
    r(1.344,1.015,.018,346,556,.174);n(1.41,1.081,.169,717,1127,.153,5)
    n(2.193,.129,.157,654);r(2.23,.848,.018,183,239,.212);n(2.995,.127,.111,824)
   }else if(kind==='prize'){
    n(0,.496,.229,359,188,.033,.77);n(.081,.316,.092,618)
   }else if(kind==='shutter'){n(0,.086,.111,4623);n(.051,.154,.178,1423,516)}
   else{n(0,.074,.127,1331);n(.035,.097,.071,927)}
 }
 return {roomAt,at,out}
}
export const track=[[.51,'relay'],[.686,'ding',.233,.696],[8.724,'step',.148,.42],[11.783,'ticket',.235,.77],[13.954,'relay',-.311,.67],[22.661,'grab'],[26.31,'prize'],[26.43,'ding',.186,.55],[42.879,'step',-.291,.52],[43.758,'step',.134,.41],[47.312,'click'],[47.51,'ding',.3],[47.666,'lift'],[49.6,'step',.031,.58],[50.137,'step',-.1,.52],[50.23,'lift'],[51.43,'electric'],[52.278,'ding',-.31,.43],[59.36,'electric'],[60.185,'relay',-.19,.71],[71.33,'click',.12,.751],[80.52,'lift'],[81.622,'electric'],[82.245,'ding',.23,.72]]
for(let i=0;i<10;i++)track.push([65.983+i*.552,'step',i%2?.187:-.187,.665])
for(let i=0;i<6;i++)track.push([77.182+i*.564,'step',i%2?.189:-.157,.579])
for(let i=0;i<11;i++)track.push([.166+.727*i,'roll',-.48,.234])
for(let i=0;i<18;i++)track.push([27.53+.779*i,'roll',Math.sin(i*.39)*.72,.228+.038*Math.cos(i*.18)])
track.sort((a,b)=>a[0]-b[0])
export function exportFoley(){
 const ctx=new OfflineAudioContext(2,48000*LEN,48000),fx=mechanism(ctx,.93)
 for(let t=0;t<LEN;t+=.16)fx.roomAt(t,story(t))
 for(let [t,c,p,k] of track)fx.at(c,t,p,k)
 return ctx.startRendering()
}
export function liveSound(){
 let ctx,fx,on=false,chosen=false,lastPulse=-10,lastT=0,liveAt=-1
 async function set(v,explicit=true){
  if(explicit)chosen=true
  if(v&&!ctx){ctx=new AudioContext();fx=mechanism(ctx,0)}
  if(v&&ctx)await ctx.resume()
  on=v
  if(ctx)fx.out.gain.setTargetAtTime(v?1.841:.000001,ctx.currentTime,.084)
  return on
 }
 return {
  set,get on(){return on},get chosen(){return chosen},
  cue(c,p=0,k=1){if(on&&ctx)fx.at(c,ctx.currentTime+.009,p,k)},
  reset(t=0){lastT=t;lastPulse=-10},
  run(s,tour,paused){
   if(!ctx||!on||paused)return
   let now=ctx.currentTime
   if(now-liveAt>.106){fx.roomAt(now,s);liveAt=now}
   if(tour!=null){
    if(tour>=lastT&&tour-lastT<.5)for(let [t,c,p,k] of track)if(t>lastT&&tour>=t)fx.at(c,now+.003,p,k)
    lastT=tour
   }else if(now-lastPulse>.773&&s.mode[2]<.67){
    let [x,y,z]=s.pos,near=Math.min(Math.abs(Math.hypot(x,z)-3.58),Math.hypot(x*.83,z-11.41))
    if(near<3.4)fx.at('roll',now+.012,-x*.073,.213*(1-near/3.9))
    lastPulse=now
   }
  },
  silence(){if(on&&ctx)ctx.suspend().catch(()=>{})},resume(){if(on&&ctx)ctx.resume().catch(()=>{})}
 }
}
