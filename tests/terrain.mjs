import assert from 'node:assert/strict'
import { World, Model } from '../src/world.js'
import { stages } from '../src/stages.js'
import { voxelModel } from '../src/voxel-model.js'
import { Debris } from '../src/debris.js'

function field(w) {
  w.setup({bounds:[-30,-30,30,30],groundY:-.25,ground:0x43889c})
  const slab = w.model().box(0,-.5,0,4,1,4,0x60677a)
  w.add(slab,{terrain:'block',name:'Street',size:3})
  const paint = w.model().box(0,-.03,0,1.8,.08,.18,0xf4d38e)
  w.add(paint,{terrain:'paint',ry:Math.PI*.25,name:'Road stripe',size:2})
}

const w = new World(field,.04,80)
const t = w.terrain
assert.equal(t.pitch,.005)
assert(Math.abs(t.floorAt(0,0,.04)-.01)<1e-7)
assert.equal(t.floorAt(.5,0,.04),0)
const chips = new Debris(), kinds = new Set()
w.onDig = (...args)=>{ kinds.add(args[5]); chips.burst(...args) }
for (let i=0;i<60;i++) w.step(0,0,1/60)
assert.equal(t.cuts.size,0)
const initial=w.mass
for (let i=0;i<110;i++) w.step(1,0,1/60)
assert(w.mass>initial)
assert(kinds.has('paint') && kinds.has('asphalt'))
assert(t.cuts.size>150)
const depth=t.depth(0,0)
assert(depth>.005)
assert(t.floorAt(0,0,w.player.d)<.01)
assert.equal(t.depth(.1,.5),0)
const render = {pieces:0, cube(x,y,z,a,b,c,color) {
  assert([x,y,z,a,b,c,color.r,color.g,color.b].every(Number.isFinite))
  assert(a>0 && b>0 && c>0)
  this.pieces++
}}
chips.draw(render,w,0,1/60)
assert(render.pieces>0)
for (let i=0;i<120;i++) chips.draw(render,w,0,1/60)
assert.equal(chips.count,0)
// Force cache eviction, revisit the cut and then coarsen to the next scale.
const prev=t.chunk(0,0,w.player.d)
for(let i=1;i<230;i++) t.chunk(i,1000,w.player.d)
assert.notEqual(t.chunk(0,0,w.player.d),prev)
assert.equal(t.depth(0,0),depth)
assert(Math.abs(t.floorAt(0,0,w.player.d)-(.01-depth))<1e-7)
t.rescale(.08)
assert(t.depth(0,0)>0)
assert(t.depth(0,0)<=depth+t.pitch)
assert.equal(t.pitch,.01)
// A refill is visual only. Crossing the ocean never generates infinite mass.
const ocean = new World(field,.1,100)
ocean.player.x=-8
const mass=ocean.mass
for(let i=0;i<20;i++) ocean.step(-1,0,1/60)
assert(ocean.terrain.waves.size>0)
for(let i=0;i<200;i++) ocean.step(0,0,1/60)
assert.equal(ocean.terrain.waves.size,0)
assert.equal(ocean.mass,mass)
assert.equal(ocean.terrain.cuts.size,0)
// A single sector bite also removes its surface from the cached terrain.
const giant=new World(field,4,100)
assert(giant.terrain.floorAt(0,0,4)>=0)
giant.step(1,0,1/60)
assert.equal(giant.count,2)
assert.equal(giant.terrain.floorAt(0,0,4),-.25)
// Ensure a rotated beam is actually stair-stepped on a cubic lattice.
const beam=new Model().box(0,.5,0,2,1,.25,0x666666,Math.PI/4)
const solid=voxelModel(beam,180)
assert(solid.parts.length>5)
assert.equal(solid,voxelModel(beam,181))
for(const p of solid.parts) {
  assert.equal(p.sn,0)
  for (const n of [p.a,p.b,p.c]) assert(Math.abs(n/solid.pitch-Math.round(n/solid.pitch))<1e-6)
}
for(const [build,d,end,label] of stages) {
  const level=new World(build,d,end)
  if (level.ground===null) {
    assert(!level.terrain)
    continue
  }
  assert(level.terrain.sources.length)
  level.step(1,0,1/60)
  if (label==='The Picnic') assert.equal(level.terrain.kind,'cloth')
  const draw = level.terrain
  assert(draw.cuts.size || draw.waves.size)
  for (const aspect of [.48,1.77]) {
    render.pieces=0
    draw.draw(render,level,0,6.65,aspect,.955,11.22)
    assert(render.pieces>2000)
  }
  console.log(label, draw.sources.length, 'terrain models,',render.pieces,'visible terrain runs')
}
console.log('Terrain, voxelization, debris and water checks passed.')
