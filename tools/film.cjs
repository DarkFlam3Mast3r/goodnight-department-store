const {open,dir}=require('./preview.cjs')
const fs=require('node:fs'),path=require('node:path'),{spawn,spawnSync}=require('node:child_process'),{once}=require('node:events')
const stamp=process.argv[2]||'rough',width=+(process.argv[3]||1280),height=+(process.argv[4]||720),fps=+(process.argv[5]||30),duration=+(process.argv[6]||88),scale=+(process.argv[7]||1)
if(!/^[a-z]+$/.test(stamp))throw Error('Invalid name')
const soundtrack=path.join(dir,'checks/foley.wav')
const file=path.join(dir,'checks',stamp+'.mp4')
async function audioFX(p){
 let raw=await p.evaluate(async()=>{
  const audio=await mall.exportFoley()
  const n=audio.length,l=audio.getChannelData(0),r=audio.getChannelData(1),b=new Int16Array(n*2)
  let peak=0,squares=0
  for(let i=0;i<n;i++){
   b[2*i]=Math.round(Math.max(-1,Math.min(1,l[i]))*32766);b[2*i+1]=Math.round(Math.max(-1,Math.min(1,r[i]))*32766)
   peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
   squares+=l[i]**2+r[i]**2
  }
  console.log('stereo 48kHz, peak '+peak.toFixed(4)+' RMS '+(10*Math.log10(squares/(n*2))).toFixed(2)+'dB')
  const a=new Uint8Array(b.buffer)
  let data=[]
  for(let j=0;j<a.length;j+=49152)data.push(btoa(String.fromCharCode(...a.subarray(j,j+49152))))
  return data.join('')
 })
 const prep=spawnSync('ffmpeg',['-v','error','-y','-f','s16le','-ar','48000','-ac','2','-i','pipe:0','-af','volume=3,alimiter=limit=0.84:level=disabled:latency=1,afade=t=in:ss=0:d=0.57,afade=t=out:st=86.42:d=1.57','-c:a','pcm_s16le',soundtrack],{input:Buffer.from(raw,'base64'),windowsHide:true})
 if(prep.status)throw Error(prep.stderr.toString())
}
async function run(){
 const begin=Date.now(),{page:p,browser,errors}=await open({width:Math.round(width*scale),height:Math.round(height*scale)})
 let proc
 try{
  if(!fs.existsSync(soundtrack)||stamp==='sound')await audioFX(p)
  if(stamp==='sound')return
  await p.evaluate(({width,height})=>{
   const c=document.createElement('canvas');c.width=width;c.height=height
   mall.optics.u.grain.value=.334
   let context=c.getContext('2d',{alpha:false}),gl=document.getElementById('gl')
   context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high'
   window.stillFrame=(t)=>{
    mall.render(t,{story:true})
    context.drawImage(gl,0,0,width,height)
    let caption=mall.textAt(t)
    if(caption){
     const x=context
     x.save();x.scale(width/1920,height/1080)
     x.font='bold 35px "Songti SC","STSong","SimSun",serif';x.textBaseline='middle';x.textAlign='center'
     x.letterSpacing='4px';const line=caption.line,y=972,span=x.measureText(line).width
     x.globalAlpha=caption.opacity
     let fill=x.createRadialGradient(0,0,10,0,0,span*.661+150)
     fill.addColorStop(0,'#15081fb8');fill.addColorStop(.57,'#15081f8f');fill.addColorStop(1,'#15081f00')
     x.save();x.translate(960,y);x.scale(1,83/(span*.661+150));x.fillStyle=fill;x.fillRect(-1190,-1360,2380,2720);x.restore()
     x.shadowColor='#15061a';x.shadowOffsetY=2;x.shadowBlur=7
     x.fillStyle=caption.style?'#fff6ef':'#fff5db';x.fillText(line,960,y)
     x.restore()
    }
    return c.toDataURL('image/jpeg',.962).split(',')[1]
   }
  },{width,height})
  let args=['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',''+fps,'-vcodec','mjpeg','-i','pipe:0','-i',soundtrack,'-t',String(duration),'-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset',width>1500?'medium':'veryfast','-crf',width>1500?'19':'18','-maxrate','10800k','-bufsize','18000k','-threads','6','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title=晚安百货 · 四层半','-metadata','comment=Three.js 实机放映','-shortest',file]
  proc=spawn('ffmpeg',args,{stdio:['pipe','ignore','inherit'],windowsHide:true})
  const closed=once(proc,'exit')
  proc.stdin.on('error',e=>console.error('pipe',e.message))
  const n=Math.round(fps*duration)
  for(let i=0;i<n;i++){
   if(proc.exitCode!=null||errors.length)throw Error('Frame '+i+' failed')
   let frame=await p.evaluate(t=>window.stillFrame(t),i/fps)
   if(!proc.stdin.write(Buffer.from(frame,'base64')))await once(proc.stdin,'drain')
   if(!(i%(fps*5))||i===n-1)console.log((i+1)+'/'+n,Math.round((Date.now()-begin)/1000)+'s')
  }
  proc.stdin.end()
  const [code]=await closed
  if(code!==0)throw Error('ffmpeg '+code)
  console.log('done',file,fs.statSync(file).size)
 }finally{
  if(proc&&proc.exitCode===null)proc.kill()
  await browser.close()
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
