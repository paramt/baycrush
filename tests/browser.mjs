import { gameUrl, browser, capturePath } from './chromium.mjs'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
const errors = []
try {
  const page = await browser.newPage({viewport:{width:1440,height:900}})
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('console',m=>{if (['error','warning'].includes(m.type())) console.log(m.text())})
  // Verify the in-game audio bus without recording any system audio.
  await page.addInitScript(()=>{
    const create = AudioContext.prototype.createDynamicsCompressor
    AudioContext.prototype.createDynamicsCompressor = function() {
      const node = create.call(this)
      const meter = this.createAnalyser()
      node.connect(meter)
      window.volume = ()=>{
        const samples = new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(samples)
        return samples.reduce((highest,n)=>Math.max(highest,Math.abs(n)),0)
      }
      return node
    }
  })
  const offline = process.argv.includes('--offline')
  if (offline) {
    await page.context().setOffline(true)
    page.on('request', r=>{if (r.resourceType()!=='document' && !r.url().startsWith('data:')) errors.push(r.url())})
  }
  await page.goto(offline ? pathToFileURL('dist/Baycrush.html').href : gameUrl,{waitUntil:'networkidle'})
  const snap = async name=>{
    await page.waitForTimeout(320)
    const file = capturePath(name)
    await page.screenshot({path:file})
    console.log(file)
  }
  const click = action=>page.click('[data-action='+action+']:visible',{timeout:5000})
  await snap('menu')
  await click('help')
  await snap('help')
  await click('back')
  await click('settings')
  await snap('settings')
  await click('back')
  await page.setViewportSize({width:390,height:844})
  await snap('tall')
  await click('help')
  await snap('touch-help')
  await click('back')
  assert(await page.locator('.cover').evaluate(canvas=>canvas.width>0 && canvas.width<canvas.height && !!canvas.getContext("webgl2")))
  await page.setViewportSize({width:768,height:1024})
  await snap('tablet')
  await page.setViewportSize({width:1280,height:720})
  await snap('wide')
  await click('play')
  await snap('first')
  await page.waitForFunction(()=>window.volume?.()>.003,undefined,{timeout:5000})
  await page.keyboard.press('m')
  await page.waitForFunction(()=>window.volume()<.0001,undefined,{timeout:5000})
  await click('mute')
  await page.waitForFunction(()=>window.volume()>.003,undefined,{timeout:5000})
  for (const k of ['w','a','s','d']) {
    await page.keyboard.down(k)
    await page.waitForTimeout(680)
    await page.keyboard.up(k)
  }
  await snap('picnic')
  console.log(await page.locator('#size').innerText())
  assert.notEqual(await page.locator('#size').innerText(),'4 cm')
  const beforeMouse=await page.locator('#size').innerText()
  await page.mouse.move(1040,132)
  await page.mouse.down()
  await page.waitForFunction(d=>document.querySelector('#size').innerText!==d,beforeMouse,{timeout:8000})
  await page.mouse.up()
  await page.keyboard.press('Escape')
  await snap('paused')
  await click('resume')
  await page.setViewportSize({width:390,height:844})
  await snap('phone')
  const touch = await page.context().newCDPSession(page)
  await touch.send('Emulation.setTouchEmulationEnabled',{enabled:true})
  const send = (type,points)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:points})
  await send('touchStart',[{x:125,y:670}])
  await send('touchMove',[{x:185,y:595}])
  await snap('drag')
  assert(await page.isVisible('#stick'))
  await send('touchEnd',[])
  await page.waitForSelector('#stick',{state:'hidden'})
  await touch.send('Emulation.setTouchEmulationEnabled',{enabled:false})
  await click('pause')
  await click('home')
  await click('quit')
  assert(await page.isVisible('#menu'))
  await click('play')
  assert.equal(await page.locator('#size').innerText(),'4 cm')
  assert(await page.isVisible('#world'))
  assert.deepEqual(errors,[])
} finally { await browser.close() }
