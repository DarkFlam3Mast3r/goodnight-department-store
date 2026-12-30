const {open}=require('./preview.cjs')
;(async()=>{
 let {page,browser}=await open({width:1440,height:810})
 try{
 console.log(await page.evaluate(async()=>{
 const gl=mall.optics.R.getContext(),stats=[]
 const frame=()=>new Promise(r=>requestAnimationFrame(r))
 let s=[0,0,0]
 mall.w.scene.traverse(o=>{if(o.isMesh||o.isPoints){if(o.geometry.index){s[o.layers.mask===1?0:o.layers.mask===2?1:2]+=o.geometry.index.count/3*(o.count||1)}}})
 for(let [w,h,fast] of [[1440,810,false],[1168,657,false],[880,495,true]]){
  mall.optics.set(w,h,fast)
  let start=performance.now(),t=start,n=0,list=[]
  while(n<52&&t-start<10000){
   mall.render(n*.02,{pos:[0,3.15,13.47],to:[0,2.869,0],fov:56})
   await frame();let now=performance.now()
   if(n>=5)list.push(now-t)
   n++;t=now
  }
  list.sort((a,b)=>a-b);stats.push({w,median:list[Math.floor(list.length/2)],msAvg:list.reduce((a,b)=>a+b,0)/list.length})
 }
 return {triangles:s,stats,graphics:gl.getError(),mem:performance.memory?.usedJSHeapSize}
 }))
 }finally{await browser.close()}
})()
