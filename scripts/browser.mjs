import {chromium} from 'playwright-core'
import {once} from 'node:events'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {serve} from './serve.mjs'

const executablePath=process.env.CHROME_PATH||process.env.CHROMIUM_PATH||process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
const browser=await chromium.launch({executablePath,args:process.env.CHROME_NO_SANDBOX==='1'?['--no-sandbox']:[]})
const server=serve(0),errors=[]
try{
  await once(server,'listening')
  const url='http://127.0.0.1:'+server.address().port+'/'
  await mkdir('test-results',{recursive:true})
  console.log(process.platform,process.arch,process.version,'Chromium',browser.version())
  for(const width of [1366,390]){
    const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'})
    ctx.on('weberror',e=>errors.push(e.error().message))
    const page=await ctx.newPage()
    page.setDefaultTimeout(40000)
    const click=selector=>page.locator(selector).click()
    const idle=async()=>{
      await page.waitForSelector('main:not([aria-busy])')
      const error=await page.locator('#notice').textContent()
      assert.doesNotMatch(error,/failed|unavailable/i)
    }
    const eligible=async(total)=>{
      await idle()
      assert.equal(await page.locator('.metrics strong').first().textContent(),total+' / 240')
    }
    const noOverflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
    const cold=performance.now()
    await page.goto(url)
    await eligible(156)
    console.log(width,'px, initial render',Math.round(performance.now()-cold),'ms')
    await page.evaluate(()=>document.fonts.ready)
    await noOverflow()
    await page.screenshot({path:'test-results/reader-'+width+'.png',fullPage:true})
    await page.waitForFunction(()=>document.querySelector('#offline').textContent==='Offline ready')
    assert.deepEqual(await page.locator('main h1,main h2').allTextContents().then(a=>a.slice(1,3)),['Change the rule','The voting line'])
    await page.locator('#range').press('End')
    await eligible(16)
    assert.equal(await page.locator('.dots .lost').count(),80)
    await click('article [data-proof="lost"]')
    assert.equal(await page.locator('#table tbody tr').count(),80)
    await click('details:first-of-type summary')
    assert.match(await page.locator('details').first().innerText(),/success/)
    await noOverflow()
    await page.keyboard.press('Escape')
    await ctx.setOffline(true)
    await page.reload()
    await eligible(16)
    await click('[data-action=reset]')
    await eligible(156)
    await click('[data-action=replay]')
    await idle()
    assert.match(await page.locator('#notice').textContent(),/Receipts match/)
    await click('[data-go=library]')
    await noOverflow()
    await click('[data-open="2"]')
    await noOverflow()
    const start=performance.now()
    await click('[data-action=replay]')
    await idle()
    assert.match(await page.locator('#notice').textContent(),/Receipts match/)
    assert.equal(await page.locator('.dots i').count(),512)
    console.log(width,'px, two 512-row transactions including worker launch',Math.round(performance.now()-start),'ms')
    await click('[data-go=studio]')
    await noOverflow()
    await page.locator('input[name=author]').fill('Field Desk')
    await page.locator('textarea[name=scores]').fill('0, 12, 24')
    await click('#editor button[type=submit]')
    await idle()
    assert.equal(await page.locator('.byline b').innerText(),'By Field Desk')
    assert.equal(await page.locator('.metrics strong').first().textContent(),'2 / 3')
    if(width>500){
      for(const kind of ['html','archive']){
        await click('[data-action=export]')
        const event=page.waitForEvent('download')
        await click('[data-export='+kind+']')
        const file=resolve('test-results/story.'+(kind==='html'?'html':'json'))
        await (await event).saveAs(file)
        if(kind==='html'){
          const standalone=await ctx.newPage()
          await standalone.goto(pathToFileURL(file).href)
          await standalone.locator('#range').press('End')
          await standalone.waitForSelector('main:not([aria-busy])')
          assert.equal(await standalone.locator('.metrics strong').first().textContent(),'0 / 3')
          await standalone.close()
        }else{
          const archive=JSON.parse(await readFile(file,'utf8'))
          archive.proof.values.eligible=99
          await click('[data-go=library]')
          const chooser=page.waitForEvent('filechooser')
          await click('[data-action=import]')
          await (await chooser).setFiles({name:'stale.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(archive))})
          await page.getByText(/Stale claim/).waitFor()
          assert.equal(await page.locator('h1').innerText(),'Library')
        }
      }
    }
    await ctx.close()
  }
  assert.deepEqual(errors,[])
}finally{
  server.close()
  await browser.close()
}
