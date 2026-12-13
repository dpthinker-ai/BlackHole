const {chromium}=require('playwright')
const assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1100,height:690},offline:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e)})
 await p.goto('file://'+process.cwd()+'/黑洞之旅.html')
 const shot=async name=>{await p.waitForTimeout(450);await p.screenshot({path:'/tmp/'+name+'.jpg'})}
 const key=k=>p.keyboard.press(k)
 const click=text=>p.locator('#panel button').filter({hasText:text}).first().click({timeout:4000})
 const warp=async (x,z,y)=>{
 await key('g');await click('任意坐标')
 for(const [i,val] of [x,z,y].entries())await p.locator('#panel input').nth(i).fill(String(val))
 await click('开启星门');await p.waitForTimeout(400)
 }
 const walk=async (k,txt)=>{await p.keyboard.down(k);await p.waitForFunction(v=>document.querySelector('#hint').innerText.includes(v),txt,{timeout:9000});await p.keyboard.up(k)}
 await p.click('#free');await p.fill('#username','星河');await p.click('#next');await p.click('#male');await p.click('#next');await shot('before')
 await warp(-22,0,0)
 await walk('w','购物');await key('e');await click('门芯')
 await warp(22,0,0);await walk('w','云端酒店');await key('e');await click('登上屋顶');await shot('roof')
 await key('e');await click('返回大厅')
 await warp(96*83,96*45,0);await walk('w','进入');await key('e');await shot('remote')
 await click('关闭')
 await warp(0,0,139);await p.keyboard.down('Space')
 await p.waitForFunction(()=>parseInt(document.querySelector('#mission').innerText.match(/(\d+) m/)?.[1])>151)
 await p.keyboard.up('Space');await p.mouse.move(530,225);await p.mouse.down({button:'right'});await p.mouse.move(530,427);await p.mouse.up({button:'right'})
 await shot('skyline')
 await key('m');await click('天穹广场')
 await p.reload();await p.click('#raidStart');await p.fill('#username','护卫');await p.click('#next');await p.click('#female');await p.click('#next')
 await p.waitForSelector('#danger',{timeout:4000})
 await key('h');await key('c')
 await shot('campaign')
 console.log(await p.locator('#danger').innerText())
 assert.deepStrictEqual(errors,[])
 }finally{await b.close()}
})()
