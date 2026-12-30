const fs=require('node:fs'),path=require('node:path'),url=require('node:url')
const {chromium}=require("playwright-core")
const dir=path.resolve(__dirname,'..')
const html=url.pathToFileURL(path.resolve(dir,'dist/Goodnight.html')).href
async function open({width=1152,height=648,hash='#studio',mobile=false,options={}}={}){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,...options})
 let errors=[]
 page.on('console',m=>{const msg=m.text();if(!msg.includes('GL Driver Message')&&!msg.includes('ReadPixels'))console.log(m.type(),msg.slice(-1900));if(m.type()==='error')errors.push(msg.slice(-1900))})
 page.on('pageerror',e=>{console.log('error',e.message.slice(0,360));errors.push(e.message)})
 try{
 await page.goto(html+hash,{waitUntil:'load',timeout:45000})
 await page.waitForFunction(()=>!!window.mall,undefined,{timeout:19000})
 if(errors.length)throw Error('runtime errors')
 }catch(e){await browser.close();throw e}
 return {browser,page,errors}
}
async function run(cases=[{}],opts){
 let {page,browser,errors}=await open(opts)
 try{
 for(let i=0;i<cases.length;i++){
  let o=cases[i],b=await page.evaluate(o=>window.mall.capture(o.t||0,o,o.q||.96),o)
  if(!b.includes(','))throw Error(b)
  fs.writeFileSync(path.resolve(dir,'checks',o.file||('p'+i+'.jpg')),Buffer.from(b.split(',')[1],'base64'))
 }
 console.log(await page.evaluate(()=>{const x=mall.optics,r=x.R,g=r.getContext(),dbg=g.getExtension('WEBGL_debug_renderer_info')
 return {timing:performance.now()|0,render:r.info.render,geoms:r.info.memory.geometries,gpu:dbg&&g.getParameter(dbg.UNMASKED_RENDERER_WEBGL),hdr:x.hdr}}))
 if(errors.length)throw Error('runtime errors')
 }finally{await browser.close()}
}
if(require.main===module){
 let file=process.argv[2]||'shots.json'
 const p=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{shots:[{}, {pos:[.07,1.9,5.75],to:[0,1.893,3.33],fov:49}]}
 run(p.shots,p.opts).catch(e=>{console.error(e);process.exitCode=1})
}
module.exports={open,html,dir,run}
