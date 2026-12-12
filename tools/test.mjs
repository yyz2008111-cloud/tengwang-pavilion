import { chromium } from 'playwright-core'
import {createServer} from 'node:http'
import {readFile, mkdir, writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {extname} from 'node:path'
await mkdir('qa',{recursive:true})
const base='/tengwang-pavilion/'
const host=createServer(async(req,res)=>{
 let path=req.url.slice(base.length).split('?')[0]||'index.html'
 if(!req.url.startsWith(base)||!/^[a-zA-Z0-9_.\/-]+$/.test(path)||path.includes('..'))return res.writeHead(404).end()
 try{
  const data=await readFile('dist/'+path)
  const type={'.css':'text/css','.html':'text/html;charset=utf-8','.js':'application/javascript','.webp':'image/webp','.svg':'image/svg+xml','.glb':'model/gltf-binary','.woff2':'font/woff2'}[extname(path)]
  res.writeHead(200,{'content-type':type||'text/plain','content-length':data.length});res.end(data)
 }catch{res.writeHead(404).end()}
})
await new Promise(cb=>host.listen(0,'127.0.0.1',cb))
const browser=await chromium.launch({executablePath:process.env.EDGE_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--disable-background-networking','--no-first-run','--enable-unsafe-swiftshader']})
const url=process.env.PAGE_URL||'http://127.0.0.1:'+host.address().port+base
const errors=[],report=[]
const check=async mobile=>{
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'})
 page.setDefaultTimeout(18000)
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())})
 page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,220))})
 const click=async(label)=>page.getByRole('button',{name:label,exact:true}).click()
 const snap=async(name)=>{await page.waitForTimeout(270);await page.screenshot({path:'qa/'+(mobile?'m-':'d-')+name+'.png',fullPage:true})}
 await page.goto(url)
 await page.waitForSelector('h1')
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})
 await snap('home')
 const first=await page.evaluate(()=>({bytes:performance.getEntriesByType('resource').reduce((v,r)=>v+r.encodedBodySize,0),glb:performance.getEntriesByType('resource').some(r=>r.name.endsWith('.glb')),loaded:document.fonts.check('15px Ink'),overflow:document.documentElement.scrollWidth>innerWidth}))
 console.log({mobile,...first})
 assert(!first.glb&&first.bytes<10000000&&!first.overflow)
 await click('分享');await page.waitForSelector('dialog img');await click('关闭')
 await click('开启音乐');await click('关闭音乐')
 await click('贴金彩画')
 await page.locator('.facade').evaluate(i=>i.decode())
 await snap('detail')
 await click('查看高清大图')
 await page.waitForSelector('.print')
 await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 await click('材质对照')
 await page.getByRole('slider').fill('61')
 await click('放大')
 await snap('compare')
 await click('全屏看图');await click('退出全屏')
 await click('琉璃瓦');await click('暖光')
 await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 await snap('gallery')
 await page.getByRole('link',{name:'序厅'}).click()
 await click('进入三维漫游')
 await page.waitForSelector('.locations',{timeout:40000})
 await snap('tour')
 await page.locator('.viewport canvas').click({position:mobile?{x:195,y:345}:{x:720,y:420}})
 await page.waitForSelector('.pick',{timeout:8000})
 await click('关闭介绍')
 await click('夜景')
 await snap('night')
 await click('第一人称')
 if(mobile){await page.getByTitle('前进').tap()}
 else{await page.keyboard.down('w');await page.waitForTimeout(200);await page.keyboard.up('w')}
 await snap('walk');await click('退出步行')
 await click('黄昏');await click('自动环绕');await page.waitForTimeout(300);await click('自动环绕')
 await click('重置视角')
 const scene=await page.evaluate(()=>!!document.querySelector('canvas')?.getContext('webgl2'))
 assert(scene)
 if(!mobile){
  for(const k of ['东立面','琉璃瓦','转角斗拱','补间铺作','贴金彩画','朱漆廊柱','白石台基']){
   await click(k);await snap(page.url().split('/').pop())
  }
 }
 await click('查看图鉴');await page.waitForSelector('.gallery')
 await page.close()
 report.push({mobile,first,scene})
}
try{
 await Promise.all([check(false),check(true)])
 console.log(report,errors)
 assert.deepEqual(errors,[])
 await writeFile('qa/test.json',JSON.stringify({report,errors},null,2))
}finally{await browser.close();host.close()}
