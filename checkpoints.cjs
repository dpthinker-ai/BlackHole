const {chromium}=require('playwright')
const assert=require('node:assert')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1366,height:768},offline:true})
 const errors=[]
 p.on('pageerror',e=>{console.log(e);errors.push(e.message)})
 await p.goto('file://'+process.cwd()+'/黑洞之旅.html')
 for(const chapter of ['study','trial','five','trial5','stairs','six']){
 await p.evaluate(chapter=>localStorage.setItem('bh2',JSON.stringify({chapter,name:'Zoe',gender:'女',parts:[1,2,1,1],spent:0,defeated:7})),chapter)
 await p.reload();await p.click('#resume')
 await p.waitForTimeout(550)
 await p.screenshot({path:'/tmp/resume-'+chapter+'.jpg'})
 console.log(chapter,await p.locator('#mission').textContent())
 assert.ok((await p.locator('#mission').textContent()).length>0)
 }
 await p.keyboard.down('Space')
 await p.waitForTimeout(500)
 await p.keyboard.up('Space')
 await p.keyboard.down('w')
 await p.waitForFunction(()=>document.querySelector('#mission').innerText.includes('信标 1'),null,{timeout:7000})
 await p.keyboard.up('w')
 await p.keyboard.press('v')
 await p.mouse.move(640,300);await p.mouse.down({button:'right'});await p.mouse.move(640,765);await p.mouse.up({button:'right'})
 await p.waitForTimeout(400);await p.screenshot({path:'/tmp/down.jpg'})
 assert.deepStrictEqual(errors,[])
 }finally{await browser.close()}
})()
