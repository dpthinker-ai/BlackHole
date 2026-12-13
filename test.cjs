const {chromium}=require("playwright");
(async()=>{const b=await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});let p;try{
p=await b.newPage({viewport:{width:960,height:540}});
p.on("pageerror",e=>console.log(e));p.on("console",m=>console.log(m.text().slice(0,170)));
const js=require('esbuild').buildSync({stdin:{contents:require('fs').readFileSync('game.js','utf8').replace('if(!lost&&!bitten)explore(dt)',`
if(window.steer){
 let diff=path(z+1)-x
 keys.KeyD=diff>.4;keys.KeyA=diff<-.4
}
if(!lost&&!bitten)explore(dt)
window.part=chapter;window.progress=[stage,z,x,lost,wave,defeated]
window.targets=enemies.map(o=>project(o.position))`).replace('previous=now','previous=now;if(phase=="game")dt=.08'),resolveDir:process.cwd()},bundle:true,loader:{'.glb':'binary','.png':'dataurl','.jpg':'dataurl'},write:false}).outputFiles[0].text
await p.route('**/play.js',r=>r.fulfill({contentType:'application/javascript',body:js}))
await p.goto('file://'+process.cwd()+'/index.html');
const shot=async n=>{await p.waitForTimeout(400);await p.screenshot({path:'/tmp/'+n+'.jpg'})}
await shot('start')
await p.click('#start');await p.click('#skip')
await p.fill('#username','Zoe');await p.click('#next');await p.click('#female');await shot('id')
await p.click('#next');await shot('path')
await p.keyboard.down('a')
await p.waitForFunction(()=>window.progress[3])
await p.keyboard.up('a')
await p.keyboard.press('Space');await p.keyboard.press('Space')
await p.evaluate(()=>window.steer=true)
await p.keyboard.down('w')
await p.waitForSelector('#hint button',{timeout:30000})
await shot('wall');await p.click('#hint button')
await p.waitForFunction(()=>document.querySelector('#mission').textContent.includes('2/4'),null,{timeout:15000})
await shot('forest')
await p.waitForFunction(()=>document.querySelector('#hint').textContent.includes('抓住'),null,{timeout:15000})
await shot('mount')
await p.keyboard.press('q')
for(let i=0;i<5;i++)await p.keyboard.press('Space')
await shot('peak')
await p.waitForSelector('#hint button',{timeout:30000});await shot('mask')
await p.click('#hint button')
await p.waitForSelector('#aim',{timeout:20000});await shot('fight')
await p.keyboard.up('w')
for(let j=0;j<8;j++){
 const pos=await p.evaluate(()=>window.targets[0])
 if(!pos)break
 await p.mouse.move((1+pos.x)*480,(1-pos.y)*270)
 await p.keyboard.press('Space')
}
await shot('clear')
await p.waitForFunction(()=>window.progress[5]===3,null,{timeout:4000})
await p.keyboard.down('w')
await p.waitForFunction(()=>window.progress[4]===2,null,{timeout:9000})
const down=async()=>{await p.keyboard.up('w');await p.keyboard.down('w')}
const wait=async f=>p.waitForFunction(f,null,{timeout:18000})
async function clearwave(){
 await p.keyboard.up('w')
 for(let i=0;i<32;i++){
 const pt=await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(window.targets[0]))))
 if(!pt)return
 await p.mouse.click((pt.x+1)*480,(1-pt.y)*270)
 }
}
const action=async()=>{await p.locator('#panel button').first().click({timeout:8000})}
await clearwave();await down();await wait(()=>window.part==='study')
await shot('vista')
await down();await wait(()=>!document.querySelector('#panel').hidden)
await shot('study')
for(let i=0;i<4;i++)await action()
await down();await wait(()=>!document.querySelector('#panel').hidden)
await shot('lab')
await action();await shot('clone')
await action();await action();await action()
await down();await wait(()=>window.progress[4]==3)
await p.keyboard.press('c');await p.keyboard.press('v');await shot('bat');console.log('POV',await p.locator('#identityChip').innerText())
await p.keyboard.press('r');await clearwave()
await wait(()=>window.part==='portal');await down();await wait(()=>window.part==='five')
await down();await wait(()=>window.part==='build')
await shot('build')
await action()
await p.locator('#panel button').last().click()
await down();await wait(()=>window.progress[4]==4)
await clearwave();await wait(()=>window.part==='stairs')
await down();await wait(()=>window.progress[1]>=310);await p.keyboard.up('w')
await shot('steps')
for(let i=0;i<7;i++)await p.keyboard.press('Space')
await wait(()=>window.part==='six');await shot('six')
console.log(await p.evaluate(()=>[window.progress,window.part]))
}catch(e){console.log(await p.evaluate(()=>[window.progress,document.body.innerText]));throw e}finally{await b.close()}})()
