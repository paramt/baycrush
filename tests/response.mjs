import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { stages } from '../src/stages.js'
import { Response } from '../src/response.js'

function size(w,d) {
  w.player.d=d
  w.mass=d**3
}

// Use real moving citizens and roads. Hold size steady so surrounding
// scenery can't trigger the next reaction while we check this one.
{
  const w=new World(...stages[0])
  const {people,cars,marks}=w.response.crowd
  const person=people.find(({e})=>e.react==='person' && Math.hypot(e.x,e.z)<10)
  const distant=people.find(({e})=>Math.hypot(e.x,e.z)>30)
  const car=cars.find(({e})=>e.react==='parked' && e.x===41.5 && e.z===-12)
  const events=[]
  const tick=(d,n)=>{
    for (let i=0;i<n;i++) {
      size(w,d)
      w.step(0,0,1/60)
    }
  }
  w.started=true
  w.onEvent=kind=>events.push(kind)
  w.player.x=person.e.x-1.5
  w.player.z=person.e.z
  tick(.57,1)
  assert(!person.motion)
  tick(.59,18)
  assert(person.motion && person.e.x>w.player.x+1.7)
  assert(!distant.motion)
  assert(events.includes('panic'))
  w.player.x=car.e.x-5
  w.player.z=car.e.z
  tick(2.39,1)
  assert(!car.motion)
  tick(2.41,25)
  assert(car.motion && Math.abs(car.e.x-41.5)>.5)
  assert(marks.length>0 && events.includes('skid'))
  assert.equal(w.response.units.length,0)
  tick(3.6,1)
  assert(events.includes('dispatch'))
  assert(w.response.units.some(e=>e.kind==='patrol'))
  assert(w.response.units.some(e=>e.kind==='officer'))
  assert(!w.response.units.some(e=>e.spec.rotor))
}

// Remove ordinary food and terrain growth to isolate the mass, input and
// position changes caused by an encounter.
function arena(d) {
  const w=new World(w=>{
    w.setup({ground:null,groundY:-1,bounds:[-5000,-5000,5000,5000]})
    w.response=new Response(w,0)
  },d,Infinity)
  w.started=true
  w.terrain={step(){},waterAt(){return true}}
  return w
}

{
  const w=arena(4), r=w.response
  const events=[]
  w.onEvent=kind=>events.push(kind)
  const tank=r.deploy(w,'tank',0,8,Math.PI)
  tank.nextShot=0
  const initial={...w.player}
  for (let i=0;i<27;i++) w.step(0,0,1/60)
  assert(events.includes('heavy') && events.includes('absorb'))
  assert(r.pulse>0 && r.sparks.length>0)
  assert.deepEqual(w.player,initial)
  assert.equal(w.mass,64)
  assert.equal(w.count,0)
}

const kinds=Object.keys(arena(10).response.models)
assert.equal(kinds.length,10)
for (const kind of kinds) {
  const w=arena(1)
  const unit=w.response.deploy(w,kind,0,0,0)
  assert(w.food.includes(unit) && unit.size>0 && unit.gain>0)
  const bites=[]
  w.onEat=e=>{ if (e===unit) bites.push(e.kind) }
  size(w,unit.size*.99)
  w.step(0,0,1/60)
  assert(!unit.dead,kind+' was swallowed below its threshold')
  size(w,unit.size)
  const mass=w.mass
  w.step(0,0,1/60)
  assert.deepEqual(bites,[kind])
  assert(unit.dead && w.mass>mass)
}

// Repeated sweeps must not leave unbounded numbers of entities in the
// world's collision list, even when whole formations disappear at once.
{
  const w=arena(22), r=w.response
  const seen=new Set()
  for (let i=0;i<2400;i++) {
    size(w,i<1200?22:180)
    w.step(Math.sin(i/33),Math.cos(i/89),1/60)
    for (const unit of r.units) if (!unit.hidden) seen.add(unit.kind)
    assert(r.shots.length<=18 && w.food.length<=42)
  }
  for (const kind of ['guard','tank','heli','jet','ship']) assert(seen.has(kind))
  assert.equal(w.food.length,new Set(w.food).size)
}
console.log('Crowds, swerves, harmless impacts, all ten unit pickups and repeated waves passed.')
