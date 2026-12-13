// Exercise the actual WebGL view at a spread of player scales without
// adding teleportation or developer controls to a release build.
import { gameUrl, browser, capturePath } from './chromium.mjs'
import assert from 'node:assert/strict'
const pages = [
  ['gingham',0,.04,0,-8,0], ['weave',0,.049,0,-8,38],
  ['dirt',0,1.1,4,-6,50], ['street',0,6.9,43,0,46], ['city',0,22,-39,63,48],
  ['bridge',0,242,-1380,-1480,0], ['ocean',0,350,-1660,-1690,64],
  ['coast',1,16300,14200,-42000,43], ['atlas',2,470000,-12600000,-4400000,40],
  ['orbit',3,5900000,0,0,0],
  ['tiny-lawn',0,.076,7,-7,20], ['tiny-curb',0,.12,41,-9,20],
  ['marin',0,360,-2590,-4140,6], ['inland',0,72,15420,22240,40],
  ['coastal-edge',0,1180,-1970,970,0], ['far-sea',0,470,-63020,3120,55],
  ['west',1,97500,-2390000,450800,22], ['east',1,39000,3150000,318000,12],
  ['dateline',2,580000,14092861,3061020,14], ['ice',2,480000,3709000,7031990,24],
  ['moonfield',3,5200000,537600000,-131500000,16],
  ['blue-hour',2,195000,-9550000,-2950000,0],
  ['horizon',2,580000,-9550000,-2950000,0],
  ['globe',2,1100000,-9550000,-2950000,0],
  ['rise',2,1610000,-9550000,-2950000,0],
  ['lift',2,2150000,-9550000,-2950000,0],
  ['home',3,2350000,7700000,0,0],
  ['sun',3,1030000000,0,0,0],
  ['giants',3,88000000,0,0,0],
  ['first-span',0,606,-1640,-2164,1],['last-span',0,606,-1640,-2164,31],
  ['blend-city',0,2100,0,120,0],['blend-coast',1,147000,0,0,0],
  ['blend-earth',2,1870000,-9550000,-2950000,0],
]
const errors = []
try {
  const page = await browser.newPage({viewport:{width:1152,height:720}})
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('console',m=>{if (m.type()==='error') {console.error(m.text());errors.push(m.text())}})
  const url = gameUrl
  await page.route(url, route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#131f25"><canvas></canvas></body>'}))
  await page.goto(url)
  await page.evaluate(async()=>{
    const [{World},{View},{stages,survey}]=await Promise.all(['world','view','stages'].map(m=>import('/src/'+m+'.js')))
    const v = new View(document.querySelector('canvas'))
    window.sim = (a,d,x,z,f)=>{
      const [build,,end] = stages[a]
      const w = new World(build,d,end)
      const p=w.player
      p.x=x; p.z=z
      w.step(0,0,0)
      if (a===3 && d>5e7) {
        w.earth.dead=true
        w.eclipse=-7
        for(let i=0;i<325;i++) w.step(0,0,1/60)
        if (d>1e9) {w.goal.x=-d*1.1; w.goal.z=-d*.4}
      }
      v.enter(w)
      w.onEat=(e,g)=>v.eat(e,w,g)
      // Freeze pickup growth to inspect the same lattice after a passage.
      for(let i=0;i<f;i++) {
        w.step(.85,.33,1/60)
        p.d=d; w.mass=d**3
        for(const part of v.swallow) part.age+=1/60
        for(const spark of v.sparks) spark.age+=1/60
        for(const hit of v.hits) hit.age+=1/60
      }
      survey(w,1/60)
      const t=performance.now()
      v.render(w,.025)
      const b=performance.now()
      v.render(w,.025)
      return [v.vox.n,'voxels',Math.round(b-t),'ms init',Math.round((performance.now()-b)*100)/100,'ms redraw',w.terrain?.cuts.size]
    }
  })
  for (const [name,...args] of pages) {
    if (process.argv[2] && !process.argv.slice(2).includes(name)) continue
    console.log(name, await page.evaluate(args=>window.sim(...args),args))
    await page.screenshot({path:capturePath(name)})
  }
  assert.deepEqual(errors,[])
} finally {await browser.close()}
