import assert from 'node:assert/strict'
import { atScale, overlap, survey, advance } from '../src/stages.js'
import { flightTime, separation } from '../src/liftoff.js'
import { horizon, fromOrbit } from '../src/round.js'
import { circumference as lap, degree } from '../src/globe.js'

function arrive(w,d,x,z) {
  Object.assign(w.player,{x,z,d,vx:0,vz:0})
  w.mass=d**3
  w.started=false
  w.step(0,0,0)
  const p=w.player
  assert.equal(p.x,x)
  assert.equal(p.z,z)
}
function cross(w,d,x,z,dx,dz) {
  arrive(w,d,x,z)
  for (let i=0;i<24;i++) {
    w.step(dx,dz,1/60)
    assert(!w.finished)
    w.player.d=d
    w.mass=d**3
  }
  const distance=(w.player.x-x)*dx+(w.player.z-z)*dz
  assert(distance>.56*d,'Stopped near '+[d,x,z])
}
function nearby(w) {
  const {x,z,d}=w.player
  return w.food.filter(e=>!e.hidden && !e.dead && d>=e.min && d<=e.max &&
    e.size<=d && e.size>d*.06 && Math.hypot(x-e.x,z-e.z)<5*d)
}

const city=atScale(0)
// The former radius around the blanket, the two park/street tethers, and
// the hard rectangle. Keep diameter fixed so growth cannot move a boundary.
cross(city,.04,.84,-8,1,0)
cross(city,.5,6.3,-8,1,0)
cross(city,4,159,0,1,0)
cross(city,50,1307,0,1,0)
cross(city,60,-3278,120,-1,0)
cross(city,60,3539,-340,1,0)
cross(city,92,0,-3278,0,-1)
cross(city,92,0,3319,0,1)
for (const point of [[.04,1.6,-8],[.15,18,-20],[125,11023,-13031],
  [70,-90000,7524],[330,400000,-260000],[2100,-120000,-5000]]) {
  arrive(city,...point)
  assert(nearby(city).length,'No food near '+point)
}
// Returning to a streamed area must not replace a swallowed object.
function backtrack(w,d,x,z) {
  arrive(w,d,x,z)
  const e=nearby(w).find(o=>!o.terrain && !o.kit && !o.hidden)
  assert(e)
  const target={name:e.name,x:e.x,z:e.z}
  let ate=false
  w.onEat=o=>{if(o===e) ate=true}
  arrive(w,d,e.x,e.z)
  w.started=true
  w.step(0,0,1/60)
  assert(ate,target.name)
  arrive(w,d,x+120*d,z+120*d)
  arrive(w,d,x,z)
  assert(!nearby(w).some(o=>o.name===target.name && o.x===target.x && o.z===target.z))
  w.onEat=null
}
backtrack(city,.15,18,-20)
backtrack(city,125,11023,-13031)

// Both choices of route are valid, including a run that leaves the
// Golden Gate intact. Position, momentum and uneased mass carry through.
arrive(city,2501,16500,11700)
city.step(1,0,1/60)
assert(city.finished && !city.food.find(e=>e.signature).dead)
const preview=overlap(city,1/60)
const location=[preview.player.x,preview.player.z]
const coast=atScale(1,city)
assert.equal(coast,preview)
assert.deepEqual([coast.player.x,coast.player.z],location)
assert.equal(coast.player.vx,city.player.vx)
assert.equal(coast.player.d,city.player.d)
assert.equal(coast.mass,city.mass)
assert.equal(coast.player.x,city.player.x)
assert.equal(coast.player.z,city.player.z)
assert(coast.food.some(e=>e.signature && !e.dead))
const bridgeRun=atScale(0)
arrive(bridgeRun,1250,-1425,-1690)
bridgeRun.step(1,0,1/60)
assert(bridgeRun.food.find(e=>e.signature).dead && !bridgeRun.finished)
arrive(bridgeRun,2501,0,0)
assert(atScale(1,bridgeRun).food.find(e=>e.signature).dead)
const halfRun=atScale(0)
const bridge=halfRun.food.find(e=>e.signature)
arrive(halfRun,bridge.size/2,bridge.x+480*Math.sin(bridge.ry),bridge.z+480*Math.cos(bridge.ry))
halfRun.step(1,0,1/60)
assert(!bridge.dead && bridge.fracture.cut)
arrive(halfRun,2501,9000,2000)
const kept=atScale(1,halfRun).food.find(e=>e.signature)
assert(!kept.dead && kept.fracture.cut && kept.fracture.cut.nz*bridge.fracture.cut.nz>0)
assert(Math.hypot(kept.x-bridge.x,kept.z-bridge.z)<3,'Unconsumed span shifted')

cross(coast,80000,-939000,0,-1,0)
cross(coast,80000,1099000,0,1,0)
cross(coast,80000,0,-1089000,0,-1)
cross(coast,80000,0,1089000,0,1)
backtrack(coast,16200,3650404,300000)
backtrack(coast,30000,-3900000,2000)

const atlas=atScale(2)
cross(atlas,310000,179*degree,0,1,0)
cross(atlas,310000,-179*degree,0,-1,0)
cross(atlas,310000,0,89*degree,0,1)
cross(atlas,310000,0,-89*degree,0,-1)
const tokyo=atlas.food.find(e=>e.name==='Tokyo')
const {x,z}=tokyo.geo, d=345000
arrive(atlas,d,x,z)
atlas.step(1,0,1/60)
assert(tokyo.dead)
const t=atlas.terrain, depth=t.depth(x,z)
assert(depth>0)
for (const [a,b] of [[x-lap,z],[x+lap*.5,lap*.5-z],[x+lap*137,z-lap*49]]) {
  arrive(atlas,d,a,b)
  assert.equal(t.depth(a,b),depth)
  assert.equal(t.kindAt(a,b,d),t.kindAt(x,z,d))
  assert(!nearby(atlas).some(e=>e.name==='Tokyo'))
}

arrive(atlas,atlas.end,x,z)
const last=horizon(atlas)
const launched=atScale(3,atlas)
const first=fromOrbit(launched)
for (const key of ['r','cx','cy','cz','tilt','lat','lon']) assert(Math.abs(first[key]-last[key])<1e-7,key)
assert.equal(launched.chart,atlas.globe.grid)
// Even a pause in growth after the horizon curves must resolve smoothly.
const empty=atScale(2)
arrive(empty,empty.end*.79,-154*degree,8*degree)
empty.started=true
for (let i=0;i<=Math.ceil(flightTime*60)+1;i++) {
  const last=empty.blend || 0
  survey(empty,1/60)
  assert(empty.blend>=last)
}
assert(empty.finished && empty.blend===1 && empty.player.d<empty.end)
const takeoff=horizon(empty), over=fromOrbit(atScale(3,empty))
for(const key of ['cx','cy','cz','r','tilt'])assert(Math.abs(takeoff[key]-over[key])<1e-7,key)
// Even a huge last bite must leave time for the held breath. Test three
// frame rates, including the instant that control passes to space.
for(const hz of [12,30,90]) {
  const w=atScale(2)
  arrive(w,w.end*.745,-125*degree,-34*degree)
  w.mass=(w.end*1.7)**3
  let exposed=0, seconds=0
  while(!w.finished && seconds<flightTime+1) {
    const before=w.t
    const dt=advance(w,seconds<1.8 ? 1:-1,0,1/hz)
    assert(Math.abs(w.t-before-dt)<1e-8)
    seconds+=1/hz
    if(w.escape.elapsed>2.43 && w.escape.elapsed<separation) {
      assert(w.escape.speed<.06 && w.player.vx<0,'slow physics must still accept turns')
      exposed++
    }
    if(w.escape.elapsed<flightTime) assert(!w.finished)
  }
  assert(exposed && w.finished && seconds>=flightTime && seconds<flightTime+2.1/hz)
  assert(w.t<seconds*.45 && w.escape.speed===1 && w.blend===1)
  const horizonAtExit=horizon(w)
  const space=atScale(3,w)
  assert.equal(space.mass,w.mass)
  assert.equal(w.player.vx,space.player.vx)
  const entry=fromOrbit(space)
  for(const key of ['r','cx','cy','cz','tilt','lon','lat','bc','bs'])
    assert(Math.abs(horizonAtExit[key]-entry[key])<1e-7,key)
}
const space=atScale(3)
cross(space,3300000,32590000,0,1,0)
arrive(space,4000000,510000000,-160000000)
assert(nearby(space).length)
arrive(space,13000000,510000000,-160000000)
for (let i=0;i<360;i++) space.step(1,0,1/60)
const p=space.player, earth=space.earth
assert(!space.finished && (earth.dead || Math.hypot(p.x-earth.x,p.z-earth.z)<2*p.d))
for (let i=0;i<150 && !earth.dead;i++) {
  space.step((earth.x-p.x)/p.d,(earth.z-p.z)/p.d,1/60)
}
assert(!space.finished && earth.dead && space.goal.name==='Sun')
space.step(0,0,1/60)
arrive(space,space.goal.size,space.goal.x,space.goal.z)
space.step(1,0,1/60)
assert(space.finished && space.goal.dead)
console.log('Streaming, alternate routes, split bridges, globe crossings, Earth and Sun passed.')
