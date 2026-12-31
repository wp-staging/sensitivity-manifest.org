const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright-core')
const fs=require('node:fs'),assert=require('node:assert/strict')
const origin='https://sensitivity-manifest.org'
const urls=[...fs.readFileSync('public/sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 if(!process.env.LIVE)await p.route('**/*',r=>{
 const u=new URL(r.request().url())
 assert.equal(u.origin,origin)
 return r.fulfill({path:'public'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')})
 })
 for(const width of [1440,390,320]){
 await p.setViewportSize({width,height:950})
 for(const u of urls){
 await p.goto(u)
 const check=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelectorAll('h1').length,document.querySelector('link[rel=canonical]').href,document.querySelectorAll('button[hidden]').length])
 assert.deepEqual(check,[width,1,u,0])
 for(const block of await p.locator('figure:not(.snippet) pre code').all())JSON.parse(await block.textContent())
 if(width===1440 && ['/tools/','/ai-agents/','/plugin-authors/','/spec/v1/'].includes(new URL(u).pathname)){
   const snippets=await p.locator('figure.snippet').all()
   assert.ok(snippets.length>0)
   await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}}))
   for(const snippet of snippets){
     await snippet.locator('button').click()
     const value=await p.evaluate(()=>window.copied)
     assert.equal(value,await snippet.locator('code').textContent())
     assert.ok(value.length>0)
   }
 }
 if(u===origin+'/tools/'){
   assert.ok(await p.locator('figure.snippet code').evaluateAll(nodes=>nodes.some(n=>n.textContent.startsWith('        with:'))))
 }
 if(u===origin+'/'){
 await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}}))
 if(width!==320)await p.screenshot({path:'home'+width+'.png',fullPage:true})
 assert.equal(await p.getByRole('link',{name:/GitHub Marketplace/}).getAttribute('href'),'https://github.com/marketplace/actions/validate-sensitivity-manifest')
 await p.getByRole('button',{name:'Copy workflow step'}).click()
 assert.equal(await p.evaluate(()=>window.copied),'- name: Validate Sensitivity Manifest\n  uses: wp-staging/sensitivity-manifest.org@v1.0.0')
 await p.locator('figure:not(.snippet) button').click()
 assert.deepEqual(JSON.parse(await p.evaluate(()=>window.copied)),JSON.parse(fs.readFileSync('starter.json')))
 }
 if(u===origin+'/validator/'){
   await p.waitForFunction(()=>!document.getElementById('validate').disabled, null, {timeout:3000})
   const requests=[]
   const track=r=>{if(!r.url().endsWith('/mark.svg')) requests.push(r.url())}
   p.on('request',track)
   const result=p.locator('#result')
   const check=async(text,state)=>{
     await p.fill('#manifest',text)
     await p.click('#validate')
     assert.equal(await result.getAttribute('data-state'),state,await result.innerText())
   }
   await check('{"name":','error')
   await check('{"name":"a","name":"b","platform":"go","manifestVersion":1}','error')
   assert.match(await result.innerText(),/Duplicate/)
   await check('{"name":"a","platform":"wordpress","manifestVersion":1,"tables":{"options":{}}}','error')
   await check('{"name":"a","platform":"laravel","manifestVersion":2}','error')
   await check('{"name":"a","platform":"go","manifestVersion":1,"unknown":true}','error')
   await check('{"name":"a","platform":"go","manifestVersion":1,"tables":{"users":{"columns":{"a":"no-such-type"}}}}','error')
   for(const option of ['wordpress','laravel','django','nextjs','go']){
     await p.click('#clear')
     await p.selectOption('#platform',option)
     await p.click('#load')
     assert.equal(await result.getAttribute('data-state'),'ok',await result.innerText())
   }
   if(width!==320)await p.screenshot({path:'validator'+width+'.png',fullPage:true})
   await p.click('#clear')
   await p.setInputFiles('#file','starter.json')
   await p.waitForSelector('#result[data-state=ok]',{timeout:3000})
   if(width===1440)for(const file of fs.readdirSync('examples'))await check(fs.readFileSync('examples/'+file,'utf8'),'ok')
   await p.fill('#manifest','{}')
   assert.equal(await result.getAttribute('data-state'),'')
   assert.deepEqual(requests,[])
   p.off('request',track)
 }
 if(u===origin+'/spec/v1/'&&width===1440)await p.screenshot({path:'reference.png'})
 }
 console.log(width,urls.length,'pages passed')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
