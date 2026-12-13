import assert from 'node:assert/strict'
import { atScale } from '../src/stages.js'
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
const coast=atScale(1,city)
assert.equal(coast.player.vx,city.player.vx)
assert.equal(coast.player.d,city.player.d)
assert.equal(coast.mass,city.mass)
assert(coast.player.x>40000 && coast.player.z>30000)
assert(coast.food.some(e=>e.signature && !e.dead))
const bridgeRun=atScale(0)
arrive(bridgeRun,1250,-1425,-1690)
bridgeRun.step(1,0,1/60)
assert(bridgeRun.food.find(e=>e.signature).dead && !bridgeRun.finished)
arrive(bridgeRun,2501,0,0)
assert(atScale(1,bridgeRun).food.find(e=>e.signature).dead)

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

const space=atScale(3)
cross(space,3300000,32590000,0,1,0)
arrive(space,4000000,510000000,-160000000)
assert(nearby(space).length)
arrive(space,13000000,510000000,-160000000)
for (let i=0;i<360;i++) space.step(1,0,1/60)
const p=space.player, earth=space.goal
assert(!space.finished && Math.hypot(p.x-earth.x,p.z-earth.z)<2*p.d)
for (let i=0;i<150 && !space.finished;i++) {
  space.step((earth.x-p.x)/p.d,(earth.z-p.z)/p.d,1/60)
}
assert(space.finished && earth.dead)
console.log('Free movement, streaming, alternate routes, globe crossings and distant Earth capture passed.')
