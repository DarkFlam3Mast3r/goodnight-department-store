const {run,dir}=require('./preview.cjs')
const fs=require('node:fs'),path=require('node:path')
const desktop=[
 ['01-晚安百货','foyer',{t:5.417,pos:[0,3.158,13.47],to:[0,3.044,0],fov:56.4,angle:.051}],
 ['02-请拿好游园券','sale',{t:11.66,pos:[-3.745,1.459,6.296],to:[-5.571,1.681,3.11],fov:52}],
 ['03-末场木马','fair',{t:1.636,pos:[.154,1.44,6.698],to:[-.309,3.004,.014],fov:68}],
 ['04-系红领结的小朋友','wait',{t:72.756,story:true}],
 ['05-绿色箭头','loop',{t:66.6,story:true}],
 ['06-没有的楼层','half',{t:55.815,story:true}],
 ['07-打烊后','dark',{t:2.733,mode:[0,0,1],pos:[-.472,2.21,10.325],to:[0,3.314,0],fov:64}],
 ['08-兔兔星球','bunny',{t:22.976,story:true}]
]
const vertical=[
 ['09-扶梯口','stairs',{place:'home',t:8.2,angle:.318}],
 ['10-一次一元','booth',{place:'ticket',t:5.342}],
 ['11-上行','tube',{pos:[3.419,1.418,-4.322],to:[8.427,13.544,-4.122],fov:72,t:4.738}],
 ['12-请沿出口走','corridor',{place:'exit',t:1.728}]
]
const mode=process.argv[2]||'web'
async function main(){
 const out=path.join(dir,'剧照')
 fs.mkdirSync(out,{recursive:true})
 const list=mode==='phone'?vertical:desktop
 const width=mode==='web'?1600:mode==='phone'?2160:3840,height=mode==='web'?900:mode==='phone'?3840:2160
 const shots=list.map(([name,alias,o],i)=>({...o,q:mode==='web'?.873:.973,file:mode==='web'?'../assets/'+alias+'.jpg':'../剧照/'+name+'.jpg'}))
 await run(shots,{width,height})
}
main().catch(e=>{console.error(e);process.exitCode=1})
