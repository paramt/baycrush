// Sample responses in the live game without shipping test shortcuts.
// Freeze diameter only while establishing the shot, using normal world steps
// for the people, vehicles, terrain, sound events, and character collisions.
import { gameUrl, browser, capturePath } from './chromium.mjs'
import assert from 'node:assert/strict'
const preview = `
window.encounter = (map,d,x,z,seconds,vx,vz) => {
  playing=false
  enter(map)
  const w=world, p=w.player, r=w.response
  p.x=x; p.z=z
  p.d=d; w.mass=d**3
  w.started=true
  w.step(0,0,0)
  view.enter(w)
  const events={}
  const hear=w.onEvent
  w.onEvent=(type,volume)=>{events[type]=(events[type]||0)+1;hear(type,volume)}
  ui.tips.style.opacity=0
  for (let i=0;i<seconds*60;i++) {
    w.step(vx,vz,1/60)
    p.d=d; w.mass=d**3
    for (const f of view.sparks) f.age+=1/60
    for (const f of view.swallow) f.age+=1/60
    for (const f of view.hits) f.age+=1/60
  }
  sizeHUD()
  sound.react(d,r.audio)
  ui.level.getAnimations().forEach(a=>a.finish())
  ui.pickup.getAnimations().forEach(a=>a.finish())
  view.render(w,.02)
  const actors=r.crowd ? [...r.crowd.people,...r.crowd.cars]:[]
  const watching=actors.some(a=>a.motion?.look>.1&&!a.motion.flight)
  const airborne=r.crowd?.birds.some(({e,folded})=>!e.dead && !e.hidden && !e.onGround &&
    e.m!==folded && e.y>.08 && Math.hypot(e.x-x,e.z-z)<3.5*d)
  return {watching,airborne,audio:r.audio,units:r.units.filter(e=>!e.dead&&!e.hidden).map(e=>e.kind),tension:sound.tension,
    shots:r.shots.length, events, marks:r.crowd?.marks.length, level:r.level, size:ui.size.innerText}
}
`
const cases=[
  ['pigeon',0,.19,1.22,-9.92,.43,0,0],
  ['glance',0,.75,4,-6,.5,.12,.02],
  ['flee',0,1.25,4,-6,.36,.2,.1],
  ['yield',0,2.5,39,-12,.55,.12,0],
  ['swerve',0,3.2,39,-12,.45,.28,0],
  ['patrol',0,4.7,9,-3,1.46,.05,.21],
  ['police',0,8.2,33,-14,2.36,.10,.15],
  ['guard',0,14.7,19,10,2.22,.19,0],
  ['armor',0,21,40,10,2.97,.15,.13],
  ['air',0,66,210,-220,1.47,.38,-.3],
  ['bay-fleet',0,317,-968,-1620,1.63,.15,.044],
  ['sea-fleet',1,9750,-14000,3700,1.61,.1,.12],
  ['atlas-fleet',2,540000,-13000000,-3800000,1.6,-.14,.02],
  ['orbit-quiet',3,4000000,-12000000,3700000,5.5,.25,-.16],
  ['mobile-guard',0,20,34,20,2.46,.14,.11],
]
const expected={
  pigeon:[], glance:[], flee:[], yield:[], swerve:[], patrol:['patrol','officer'], police:['policeHeli','officer'],
  guard:['truck','guard','heli'], armor:['guard','tank','heli'], air:['jet'],
  'bay-fleet':['ship','jet'], 'sea-fleet':['ship','jet'], 'atlas-fleet':['ship','jet'],
  'orbit-quiet':[], 'mobile-guard':['guard','tank','heli']
}
const errors = []
try {
  const page=await browser.newPage({viewport:{width:1176,height:736}})
  page.on('pageerror',e=>{errors.push(e.message); console.error(e)})
  page.on('console',m=>{if (m.type()==='error') {errors.push(m.text());console.error(m.text())}})
  await page.route('**/src/main.js*',async route=>{
    const response=await route.fetch()
    await route.fulfill({response,body:await response.text()+'\n'+preview})
  })
  await page.goto(gameUrl,{waitUntil:'networkidle'})
  await page.click('[data-action=play]')
  let tension=-1
  for (const [name,...args] of cases) {
    if (process.argv[2] && !process.argv.slice(2).includes(name)) continue
    if (name.startsWith('mobile')) await page.setViewportSize({width:390,height:844})
    const result=await page.evaluate(a=>window.encounter(...a),args)
    console.log(name, result.size, result.tension.toFixed(2), result.units.join(' '),result.shots,'shots',result.events)
    for (const kind of expected[name]) assert(result.units.includes(kind),name+' missing '+kind)
    if (name==='pigeon') assert(result.airborne && !result.events.panic)
    assert(result.units.filter(kind=>kind==='jet').length<=1)
    if (name==='glance') assert(result.watching && !result.events.panic)
    if (name==='yield') assert(!result.events.skid && !result.marks)
    if (name==='flee') assert(result.events.panic && !result.events.skid)
    if (name==='swerve') assert(result.events.skid && result.marks>0)
    assert(!result.shots && !result.events.light && !result.events.heavy && !result.events.absorb)
    if (result.level<2) assert.equal(result.units.length,0)
    else assert(await page.isVisible('#radio'))
    if (name==='orbit-quiet') {
      assert.deepEqual(result.events,{})
      assert.deepEqual(result.audio,{sirens:0,rotors:0,engines:0})
      assert(!(await page.isVisible('#radio')))
    } else if (!name.startsWith('mobile')) assert(result.tension>tension)
    tension=result.tension
    await page.screenshot({path:capturePath(name)})
    assert.deepEqual(errors,[])
  }
} finally {await browser.close()}
