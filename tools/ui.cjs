const {open}=require('./preview.cjs')
const assert=require('node:assert/strict')
async function test(mobile){
 const {browser,page:p,errors}=await open({hash:'',width:mobile?390:1280,height:mobile?844:720,mobile})
 try{
 const prefix=mobile?'m':'d',sleep=n=>p.waitForTimeout(n),click=s=>mobile?p.tap(s,{timeout:4000}):p.click(s,{timeout:4000}),shot=s=>p.screenshot({path:'checks/'+prefix+s+'.jpg',quality:94})
 const place=()=>p.evaluate(()=>mall.g.place),arrive=async name=>{await p.waitForFunction(name=>mall.g.place===name&&!mall.g.transition,name,{timeout:5300});await sleep(177)}
 const menu=async id=>{await click('#nav');await click('[data-id="'+id+'"]');await arrive(id)}
 await sleep(1900);await shot('home')
 console.log(prefix,await p.evaluate(()=>({info:mall.info(),dir:document.querySelector('#nav').getBoundingClientRect().toJSON(),ray:mall.g.pointer(innerWidth*.5,innerHeight*.5)?.id,ready:document.body.className})))
 await click('#nav');await shot('map')
 await click('[data-id="ticket"]');await arrive('ticket')
 await click('#action');await sleep(250);await shot('stub')
 await click('#redeem');await arrive('ride');await shot('ride')
 await click('#action');await arrive('merry')
 await menu('claw');await sleep(241);await shot('claw')
 await click('#action')
 await sleep(490);await shot('playing')
 await sleep(3935)
 console.log('grip',await p.evaluate(()=>({prize:mall.g.hasBunny,grab:mall.g.grip,mode:mall.g.mode})))
 await click('#back');await arrive('home')
 await click('#tour')
 await sleep(2696);await p.mouse.move(23,27)
 await shot('tour')
 await p.keyboard.press('Space')
 await sleep(300);console.log('tour',await p.evaluate(()=>[mall.g.tour,mall.g.paused,mall.ctrl.fx.on,document.getElementById('caption').textContent]))
 await click('#stop');await arrive('home')
 await click('#walk');await arrive('walk');await sleep(575);await shot('walk')
 if(errors.length)throw Error('errors in console')
 }finally{await browser.close()}
}
const which=process.argv[2]||'both'
;(async()=>{if(which!=='m')await test(false);if(which!=='d')await test(true)})().catch(e=>{console.error(e);process.exitCode=1})
