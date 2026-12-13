// Exercise real controls and collision volumes. This driver is only used by
// the test suite, never imported into the game or shown to the player.
import assert from 'node:assert/strict'
import { stages } from '../src/stages.js'
import { World, randomFrom } from '../src/world.js'

function pursue(w, rng) {
  const {x,z,d} = w.player
  let min = Infinity, destination
  for (const e of w.food) {
    if (e.dead || e.hidden || d<e.min || d>e.max || d<e.size) continue
    const range = Math.hypot(x-e.x,z-e.z)
    const weight = e.goal ? 0 : (d*.32+range)/e.size*(.34+rng())
    if (weight < min) {
      min = weight
      destination = e
    }
  }
  return destination
}

for (const [build,d,end,label] of stages) {
  const rng = randomFrom(1676)
  const w = new World(build,d,end)
  const p = w.player
  const eaten = []
  const grouped = new Set(w.entities.flatMap(e=>e.children || []))
  const stranded = w.entities.filter(e=>e.m.parts.length && e.size===0 && !grouped.has(e))
  assert.equal(stranded.length,0, label+' has unowned, uncollectible scenery')
  w.onEat = e=>{
    assert(e.size<=p.d && e.dead)
    eaten.push(e.name)
  }
  for (let i=0;i<60;i++) w.step(0,0,1/60)
  assert.equal(w.count,0)
  let dest, next = 0, a = 0
  for (let i=0;i<36*210 && !w.finished;i++) {
    if (w.t>=next) {
      dest = pursue(w,rng)
      a = dest ? Math.atan2(dest.z-p.z,dest.x-p.x) : rng()*Math.PI*2
      a = Math.round(a*4/Math.PI)*Math.PI/4
      next = w.t+.22+rng()*.28
    }
    w.step(Math.cos(a),Math.sin(a),1/36)
  }
  console.log(label, w.t.toFixed(1)+'s', w.count+' eaten', p.d.toPrecision(4)+'m', eaten.slice(-4).join(', '))
  assert(w.finished,label+' did not finish')
  assert(w.goal ? w.goal.dead : p.d>=end)
  if (w.goal) {
    assert(eaten.includes('Earth') && eaten.indexOf('Earth')<eaten.length-1)
    assert.equal(eaten.at(-1),'Sun')
  }
  assert.equal(w.count,eaten.length)
}
