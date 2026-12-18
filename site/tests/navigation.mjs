import { chromium } from "playwright"
import assert from "node:assert/strict"
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const base=process.env.BASE_URL||'http://localhost:3000'
try{
const p=await browser.newPage({viewport:{width:1366,height:925}})
const errors=[]
p.setDefaultTimeout(16000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
async function snap(id){if(process.env.CAPTURE)await p.screenshot({path:'work/ui-'+id+'.png',caret:'initial'})}
await p.goto(base)
await p.locator('.launch').waitFor()
assert.equal(await p.locator('.gantry i').count(),5)
await p.waitForTimeout(4900)
await snap('lights')
await p.locator('.launch').waitFor({state:'hidden'})
await p.evaluate(()=>window.reviewToken=true)
for(const [route,locator] of [['races','.weekend'],['drivers','main h1'],['teams','main h1'],['circuits','aside'],['standings','.gridOrder'],['telemetry','select']]){
 const t=Date.now()
 await p.locator('header.mast nav a[href="/'+route+'"]').click()
 await p.waitForURL('**/'+route)
 await p.locator(locator).first().waitFor({state:'attached'})
 console.log(route,Date.now()-t,'ms')
 assert(await p.evaluate(()=>window.reviewToken===true))
 await p.waitForTimeout(820)
 await snap(route)
}
await p.goto(base+'/telemetry?driver=VER&round=23&session=Qualifying')
await p.getByRole('button',{name:'Throttle',exact:true}).click()
await snap('solo')
assert.equal(await p.locator('select[aria-label^="Lap for"]').count(),1)
await p.getByRole('button',{name:'Compare',exact:true}).click()
await p.locator('select[aria-label^="Lap for"]').nth(1).waitFor()
assert.deepEqual(errors,[])
}finally{await browser.close()}
