const {chromium}=require('playwright')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1366,height:768},offline:true})
p.on('pageerror',e=>console.error(e))
await p.goto('file://'+process.cwd()+'/黑洞之旅.html')
await p.evaluate(()=>localStorage.setItem('bh2',JSON.stringify({chapter:'trial',name:'Zoe',gender:'女',parts:[1,2,1,1],spent:0,defeated:7})))
await p.reload();await p.click('#resume');await p.keyboard.down('w')
await p.waitForSelector('#deploy',{timeout:9000})
await p.keyboard.up('w');await p.keyboard.press('c');await p.keyboard.press('v')
await p.waitForTimeout(1700)
await p.screenshot({path:'/tmp/clone_pov.jpg'})
await p.waitForFunction(()=>document.querySelector('#mission').textContent.includes('击退 12'),null,{timeout:20000})
console.log(await p.locator('#mission').innerText())
}finally{await b.close()}
})()
