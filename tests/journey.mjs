import { gameUrl, browser, capturePath } from './chromium.mjs'
import assert from 'node:assert/strict'

// The injected helper fast-forwards the simulation using only 8-way movement.
// Vite and the production bundle don't contain any test or level shortcuts.
const simulation = `
import {horizon,tangent} from './round.js'
window.eclipsed = () => world.earth?.dead && sound.afterEarth && !world.finished
window.currentRegion = () => phase
window.flight = () => [world.escape?.elapsed,world.escape?.speed,sound.inOrbit,sound.bpm]
window.runTo = (limit,untilEarth=false) => {
  const w = world, p = w.player
  // Photograph the bend before the timed crossing starts. The player
  // can keep moving across empty ocean without having to grow again.
  const ascent=limit==='overlap' && w.region===2
  if (limit==='overlap') limit=ascent ? Infinity : w.end*(w.region===1?.64:.775)
  let next = 0, angle = 0
  while(!w.finished && w.t<230 && p.d<limit && (!untilEarth || !w.earth.dead) && !(ascent && w.escape)) {
    if(w.t>=next) {
      let best = Infinity
      const surface=w.globe && horizon(w)
      for (const e of w.food) {
        if (e.dead || e.hidden || p.d<e.min || p.d>e.max || p.d<e.size) continue
        const range = surface ? Math.sqrt(w.globe.distanceSquared(p,e)) : Math.hypot(e.x-p.x,e.z-p.z)
        const score = e.goal ? -1 : (p.d*.28+range)/e.size
        if(score<best) {
          if(surface) {
            const f=tangent(surface,e.x,e.z)
            angle=Math.atan2(f[5],f[3]*surface.c-f[4]*surface.s)
          } else angle = Math.atan2(e.z-p.z,e.x-p.x)
          best = score
        }
      }
      angle=Math.round(angle*4/Math.PI)*Math.PI/4
      next = w.t+.21
    }
    for(const part of view.swallow) part.age+=1/36
    for(const part of view.sparks) part.age+=1/36
    for(const part of view.hits) part.age+=1/36
    advance(w,Math.cos(angle),Math.sin(angle),1/36)
    if(w.escape) sound.lift(w.escape.elapsed)
    time+=1/36
  }
  return [phase, p.d, w.count, w.t, w.finished, w.blend??0]
}
`
const errors = []
try {
  const page = await browser.newPage({viewport:{width:1120,height:700}})
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('console',m=>{if (m.type()==='error') errors.push(m.text())})
  await page.route('**/src/main.js*', async route=>{
    const response = await route.fetch()
    await route.fulfill({response,body:await response.text()+'\n'+simulation})
  })
  await page.goto(gameUrl,{waitUntil:'networkidle'})
  await page.screenshot({path:capturePath('title')})
  await page.click('[data-action=play]')
  const snap = async name=>{
    await page.waitForTimeout(320)
    await page.screenshot({path:capturePath(name)})
  }
  for (const [stage,limit,region] of [['The Picnic',.62,0],['San Francisco',23,0],['Pacific Coast',26000,1],['World Tour',630000,2],['Outer Space',7400000,3]]) {
    await page.waitForFunction(n=>window.currentRegion()===n,region,{timeout:18000})
    await page.waitForTimeout(600)
    console.log(stage, await page.evaluate(n=>window.runTo(n),limit))
    await snap(stage)
    if(stage==='The Picnic') {
      await page.evaluate(()=>window.runTo(4))
      continue
    }
    if(stage==='San Francisco') {
      await page.evaluate(()=>window.runTo(570))
      await snap('Bay')
    }
    if(stage==='Outer Space') {
      const earth=await page.evaluate(()=>window.runTo(Infinity,true))
      assert(!earth[4])
      await snap('Earth')
      await page.waitForFunction(()=>window.eclipsed(),null,{timeout:15000})
      for (const [label,size] of [['void',8e7],['corona',9e8]]) {
        console.log(label,await page.evaluate(d=>window.runTo(d),size))
        await snap(label)
      }
    }
    if(stage!=='Outer Space') {
      const next=await page.evaluate(()=>window.runTo('overlap'))
      assert(!next[4])
      if(region===2) {
        // Let the actual RAF loop, settings and live audio clock own the
        // entire flight. A paused frame cannot skip the musical release.
        await page.waitForFunction(()=>window.flight()[0]>=.92)
        await page.keyboard.press('Escape')
        const held=await page.evaluate(()=>window.flight())
        assert(held[1]<.2 && !held[2])
        await page.waitForTimeout(490)
        assert.deepEqual(await page.evaluate(()=>window.flight()),held)
        await page.keyboard.press('Escape')
        await snap('approach-2')
        await page.waitForFunction(()=>window.flight()[2])
        const release=await page.evaluate(()=>window.flight())
        assert(release[0]>=3.12 && release[3]<70)
        console.log('slow motion and separation',held,release)
        await snap('separation')
        await page.waitForFunction(()=>window.currentRegion()===3)
        assert.equal(await page.locator('#level').textContent(),'Outer Space')
        await snap('orbit-entry')
        continue
      }
      if(region>0) assert(next[5]>0 && next[5]<1)
      await snap('approach-'+next[0])
    }
    const result = await page.evaluate(()=>window.runTo(Infinity))
    console.log('Complete',result)
    assert(result[4])
    if(stage==='Outer Space') {
      await page.waitForTimeout(475)
      await snap('final-bite')
    }
  }
  await page.waitForSelector('#dialogTitle',{timeout:16000})
  await snap('won')
  assert.match(await page.locator('#dialogTitle').innerText(),/Sun consumed/i)
  await page.click('.dialog [data-action=play]')
  assert.equal(await page.locator('#size').innerText(),'4 cm')
  assert.deepEqual(errors,[])
} finally { await browser.close() }
