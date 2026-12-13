import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { stages } from '../src/stages.js'
import { Response } from '../src/response.js'
import { Panic } from '../src/panic.js'

function size(w,d) {
  w.player.d=d
  w.mass=d**3
}

// Isolate a single actor and advance the same route/controller handoff
// that the world uses. Its original path continues during a reaction.
function actor(react,d,x) {
  const e={react,x,y:0,z:0,ry:0,scale:1,max:100}
  if (react==='car') Object.assign(e,{ry:-Math.PI/2,cruise:12})
  const events=[]
  const w={player:{x:0,z:0,vx:0,vz:0,d},t:0,entities:[e],height:()=>0,
    onEvent(kind,volume){ events.push(kind); assert(volume>0 && volume<=1) }}
  const c=new Panic(w)
  const a=c.people[0]||c.cars[0]
  function tick(n,dt=1/60) {
    for(let i=0;i<n;i++) {
      const prev={...e}
      w.t+=dt
      if(e.cruise) { e.x=x-w.t*e.cruise; e.z=0 }
      e.update?.(e,w.t)
      c.step(w,dt)
      assert(Number.isFinite(e.x+e.z+e.ry+e.y))
      assert(Math.hypot(prev.x-e.x,prev.z-e.z)<20*dt+.025,'Route discontinuity')
    }
  }
  return {e,p:w.player,c,a,tick,events}
}

for (const react of ['person','dog']) {
  const {e,p,a,tick,events}=actor(react,.68,1.9)
  tick(30)
  assert(a.motion.look>0 && !a.motion.flight)
  assert.equal(e.x,1.9)
  assert.equal(events.length,0)
  p.d=1.5
  tick(1)
  assert(a.motion.fear<.46)
  tick(45)
  assert(e.x>2.75 && a.motion.flight>0)
  assert.deepEqual(events,['panic'])
  // Waiting at the picnic keeps the visitor at a safe distance.
  tick(240)
  const x=e.x, z=e.z
  tick(120)
  assert(Math.hypot(x-e.x,z-e.z)<.03)
  p.x=-40
  tick(360)
  assert(!a.motion && e.x===1.9 && e.z===0 && e.ry===0)
}

// Equal distances but different closing speeds produce different reactions.
{
  const incoming=actor('person',1.5,4.3), outgoing=actor('person',1.5,4.3)
  incoming.p.vx=3.5; outgoing.p.vx=-3.5
  incoming.tick(5); outgoing.tick(5)
  assert(incoming.a.motion.fear>outgoing.a.motion.fear)
}

{
  const {e,p,a,c,tick,events}=actor('parked',2.5,4.2)
  tick(24)
  assert(a.motion.look>0 && !a.motion.flight)
  assert(!c.marks.length && !events.length)
  p.d=3.7
  tick(1)
  assert(Math.abs(e.x-4.2)<.01)
  tick(40)
  assert(Math.abs(e.x-4.2)>.6 && c.marks.length && events.includes('skid'))
  p.x=-50
  tick(375)
  assert(!a.motion && !c.marks.length && !c.clouds.length)
  assert.equal(e.x,4.2)
  assert.equal(e.z,0)
}

{
  const {e,p,a,tick,events}=actor('car',3.7,10)
  tick(36)
  assert(Math.abs(e.z)>.55 && a.motion.speed<e.cruise && events.includes('skid'))
  p.x=-350
  tick(444)
  assert(!a.motion)
  assert(Math.abs(e.x-(10-8*12))<.001 && e.z===0 && e.ry===-Math.PI/2)
}

// A pedestrian near a corner stays on the pavement on the way out and back.
{
  const {e,p,a,tick}=actor('person',2.2,35)
  p.x=32; p.z=e.z=-28
  e.sidewalk={x:0,z:0}
  e.update=(e,t)=>{
    e.x=Math.min(36,35+1.5*t)
    e.z=-28+Math.max(0,1.5*t-1)
    e.ry=e.x<36 ? Math.PI/2 : 0
    e.y=.12
  }
  for (let i=0;i<480;i++) {
    if (i===95) p.x=-30
    tick(1)
    assert(e.x>35.3 || e.z< -27.3)
  }
  assert(!a.motion)
  assert(Math.abs(e.z+17)<.001)
}

// Real Alamo Square actors and the first radio call. Sending a patrol and
// dismounting officers now follow the call with separate delays.
{
  const w=new World(...stages[0])
  const {people,cars,marks}=w.response.crowd
  const distant=people.find(({e})=>Math.hypot(e.x,e.z)>90)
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
  w.player.x=39
  w.player.z=-12
  tick(2.5,20)
  assert(!marks.length)
  tick(3.35,34)
  assert(car.motion && !distant.motion && marks.length && events.includes('skid'))
  tick(3.6,1)
  assert(events.includes('dispatch'))
  assert.equal(w.response.units.length,0)
  tick(3.6,30)
  assert(w.response.units.some(e=>e.kind==='patrol'))
  tick(3.6,30)
  assert(w.response.units.some(e=>e.kind==='officer'))
  assert(!w.response.units.some(e=>e.spec.rotor))
}

function arena(d,region=0,sea=false) {
  const w=new World(w=>{
    w.setup({ground:null,groundY:-1,height:()=>sea?-1:0})
    w.response=new Response(w,region)
  },d,Infinity)
  w.started=true
  w.terrain={step(){},waterAt(){return sea},kindAt(){return sea?'water':'stone'}}
  return w
}

const kinds=Object.keys(arena(10).response.models)
assert.equal(kinds.length,9)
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

// Several real waves spanning the entire early sequence. No incoming
// projectiles, even with a full fleet on screen and plenty of time.
for (const [d,region,sea] of [[22,0,false],[180,0,true],[349,0,true],[540000,2,true]]) {
  const w=arena(d,region,sea), r=w.response
  const seen=new Set(), events=[]
  w.onEvent=kind=>events.push(kind)
  for (let i=0;i<1200;i++) {
    size(w,d)
    w.step(Math.sin(i/33),Math.cos(i/89),1/60)
    for (const unit of r.units) if (!unit.hidden) seen.add(unit.kind)
    assert(!r.shots.length && !r.sparks.length && !r.pulse)
    assert(w.food.length<=42)
  }
  const expected=sea ? ['jet','ship'] : ['guard','tank','heli']
  for (const kind of expected) assert(seen.has(kind))
  assert(!events.some(k=>['light','heavy','absorb'].includes(k)))
  assert.equal(w.food.length,new Set(w.food).size)
}

// A late spark only reaches the ring occasionally, with no effect on play.
{
  const w=arena(620), r=w.response
  r.dispatch=()=>{}
  r.deploy(w,'jet',0,1240,0,11)
  const initial={...w.player}, hits=[]
  w.onEvent=kind=>{if(kind==='absorb')hits.push(w.t)}
  for (let i=0;i<1440;i++) {
    w.step(0,0,1/60)
    assert(r.shots.length<=1)
  }
  assert(hits.length>=2 && hits.length<=4 && hits[0]>3)
  for (let i=1;i<hits.length;i++) assert(hits[i]-hits[i-1]>=5.4)
  assert.deepEqual(w.player,initial)
  assert.equal(w.mass,620**3)
  assert.equal(w.count,0)
}

for (const region of [3,4]) {
  const w=arena(4000000,region), r=w.response
  w.onEvent=kind=>assert.fail('Unexpected event in space: '+kind)
  for (let i=0;i<1200;i++) w.step(1,0,1/30)
  assert(!r.level && !r.chatter && !r.units.length && !r.shots.length && !r.sparks.length)
  assert.deepEqual(r.audio,{sirens:0,rotors:0,engines:0})
  assert(!Object.keys(r.models).length)
}
console.log('Gradual reactions, recovery, nine responder pickups, sparse late effects and peaceful space passed.')
