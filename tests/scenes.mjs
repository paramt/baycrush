// Exercise the actual WebGL view at a spread of player scales without
// adding teleportation or developer controls to a release build.
import { browser, capturePath } from './chromium.mjs'
import assert from 'node:assert/strict'
const pages = [
  ['gingham',0,.04,0,-8,0], ['weave',0,.049,0,-8,38],
  ['dirt',0,1.1,4,-6,50], ['street',0,6.9,43,0,46], ['city',0,22,-39,63,48],
  ['bridge',0,242,-1380,-1480,0], ['ocean',0,350,-1660,-1690,64],
  ['coast',1,16300,14200,-42000,43], ['atlas',2,470000,-12600000,-4400000,40],
  ['orbit',3,5900000,0,0,0]
]
const errors = []
try {
  const page = await browser.newPage({viewport:{width:1152,height:720}})
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('console',m=>{if (m.type()==='error') {console.error(m.text());errors.push(m.text())}})
  const url = 'http://127.0.0.1:5173/'
  await page.route(url, route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#131f25"><canvas></canvas></body>'}))
  await page.goto(url)
  await page.evaluate(async()=>{
    const [{World},{View},{stages}]=await Promise.all(['world','view','stages'].map(m=>import('/src/'+m+'.js')))
    const v = new View(document.querySelector('canvas'))
    window.sim = (a,d,x,z,f)=>{
      const [build,,end] = stages[a]
      const w = new World(build,d,end)
      const p=w.player
      p.x=x; p.z=z
      w.step(0,0,0)
      v.enter(w)
      w.onEat=(e,g)=>v.eat(e,w,g)
      // Freeze pickup growth to inspect the same lattice after a passage.
      for(let i=0;i<f;i++) {
        w.step(.85,.33,1/60)
        p.d=d; w.mass=d**3
        for(const part of v.swallow) part.age+=1/60
        for(const spark of v.sparks) spark.age+=1/60
      }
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
