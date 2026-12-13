import { city } from './city.js'
import { coast, atlas, orbit } from './planet.js'
import { Response } from './response.js'
import { World, clamp } from './world.js'
import { degree, nearest, circumference, projectCoast } from './globe.js'
import { land } from './planet-map.js'
import { Forage } from './forage.js'
import { Hinterland } from './hinterland.js'
import { installFractures } from './fracture.js'
import { horizon } from './round.js'
import { escapeSize, flightTime, liftoff, separation } from './liftoff.js'

// Install the local response after the town, its occupants and ordinary
// routes exist. Tests and interactive games use the same simulation.
function populate(build,region) {
  return w=>{
    w.region=region
    build(w)
    if (region===0) {
      // Both the streets and the entire West Coast share a surface, a
      // collision list, a water table and one persistent damage history.
      // No second San Francisco is built beneath a cleared neighbourhood.
      w.coastal=true
      coast(w,true)
    }
    if (region<2) installFractures(w,region)
    w.places=w.food.filter(e=>e.breakable || e.destination)
    if (region<=1) {
      const outer=new Hinterland(w,region)
      const small=region===0 ? new Forage(w) : null
      w.explore={step(world,dt) {
        outer.step(world,dt)
        small?.step(world,dt)
      }}
    }
    w.response=new Response(w,region)
  }
}

// Builder, reference diameter, next level of detail (metres), HUD caption.
// Only the Sun ends the run. Any route can reach the next scale.
export const stages = [
  [populate(city,0), .04, 2500, 'The Picnic'],
  [populate(coast,1), 2500, 175000, 'Pacific Coast'],
  [populate(atlas,2), 175000, 2200000, 'World Tour'],
  [populate(orbit,3), 2200000, 1392700000, 'Outer Space']
]

// The pin follows the place under the player, independent of which
// resolution is painting it. Never announce an internal scale change.
export function locationName(w,stage) {
  const {x,z,d}=w.player
  const title=stages[stage][3]
  if (w.escape?.elapsed>=separation) return stages[3][3]
  for (const e of w.places) {
    if (e.dead || d<e.min || d>e.size*1.12 || !e.m.parts.length) continue
    const distance=w.globe ? w.globe.distanceSquared(w.player,e) : (x-e.x)**2+(z-e.z)**2
    if (distance<(.43*e.m.extent*e.scale)**2) return e.name.split(' · ')[0]
  }
  if (stage<=1) {
    const district=w.offices?.find(o=>!o.dead && Math.hypot(x-o.x,z-o.z)<.68*o.scale && d<2*o.scale)
    if (district) return district.locality
    if (Math.abs(x)<2450 && z>-1370 && z<2350) {
      if (d>=4 || Math.abs(x)>40 || Math.abs(z)>31) return 'San Francisco'
      return Math.hypot(x,z+8)>2 ? 'Alamo Square' : title
    }
    if (x< -620000 || (x< -2450 || z>57000) && w.terrain.waterAt(x,z,d)) return 'Pacific Ocean'
    if (z>30000 && z<72500 && x>9000 && x<59000) return 'South Bay'
    if (z>2300 && z<40500 && x> -7900 && x<18000 && !w.terrain.waterAt(x,z,d)) return 'The Peninsula'
    if (Math.abs(x)<21500 && Math.abs(z)<34000) {
      if (w.terrain.waterAt(x,z,d)) return 'San Francisco Bay'
      if (x>2600) return 'East Bay'
      if (z< -2000) return 'North Bay'
      return 'San Francisco'
    }
    if (Math.hypot(x-207000,z+144000)<52000) return 'Lake Tahoe'
    if (Math.hypot(x-247000,z-4000)<56000) return 'Yosemite'
    if (x>1150000) return 'North America'
    return 'Pacific Coast'
  }
  if (stage===2) {
    const v=nearest(z,0), pole=circumference*.25
    const flip=Math.abs(v)>pole
    const lat=-(flip ? Math.sign(v)*2*pole-v : v)/degree
    const lon=nearest(x+(flip?2*pole:0),0)/degree
    if (lat>70) return 'Arctic'
    if (lat< -70) return 'Antarctica'
    if (land(lon,lat)) {
      if (lon< -34) return lat>12?'North America':'South America'
      if (lon>108 && lat< -9) return 'Oceania'
      if (lon<47 && lat<36) return 'Africa'
      return lon<53?'Europe':'Asia'
    }
    if (lat< -55) return 'Southern Ocean'
    if (lon< -90 || lon>135 || lon< -67 && lat<12) return 'Pacific Ocean'
    return lon>22 ? 'Indian Ocean':'Atlantic Ocean'
  }
  if (w.earth?.dead) return d>4e8 ? 'Solar Corona' : 'The Void'
  return Math.hypot(x,z)>36500000 ? 'Deep Space':title
}

function position(w,previous,dt) {
  const p=previous.player
  const [x,z]=w.globe ? projectCoast(p.x,p.z) : [7700000,0]
  Object.assign(w.player,{x,z,d:p.d,vx:0,vz:0})
  w.mass=p.d**3
  for (const [a,b] of previous.pairs) {
    if (a.dead) b.dead=true
  }
  w.step(0,0,dt)
  w.player.vx=p.vx
  w.player.vz=p.vz
  w.mass=previous.mass
  if (w.earth) {
    w.facing=horizon(previous)
    w.chart=previous.globe.grid
    w.earth.ry=0
    w.earth.epoch=w.t
  }
}

// Prepare the next survey before the current one retires. Both run their
// ships, sky and terrain live. Transfer contact to the emerging globe as
// its models become dominant, keeping one mass and one bite per object.
export function overlap(previous,dt) {
  if (previous.region===0) return previous
  const stage=previous.region+1
  if (stage>=stages.length) return
  if (!previous.next) {
    const [build,,end]=stages[stage]
    previous.next=new World(build,previous.player.d,end)
    const old=new Map()
    for (const e of previous.food) if (e.destination) old.set(e.name,e)
    previous.pairs=[]
    for (const e of previous.next.food) if (e.coast && old.has(e.name)) {
      // Reuse the original skyline, down to the last procedural rooftop.
      const original=old.get(e.name)
      e.m=original.m
      previous.pairs.push([original,e])
    }
  }
  position(previous.next,previous,dt)
  if (dt && previous.started && previous.globeContact) {
    const next=previous.next
    next.onEat=previous.onEat
    next.collect()
    previous.mass=next.mass
    for(const [a,b] of previous.pairs) if(b.dead) a.dead=true
  }
  return previous.next
}

export function survey(world,dt,realTime=dt) {
  if (world.region===0 || world.region>=stages.length-1) return
  const size=world.player.d/world.end
  const coast=world.region===1
  if (size<(coast ? .27 : .68)) return
  if (!coast) {
    if (world.started && size>=escapeSize) {
      const flight=world.escape
      world.escape=liftoff(flight ? flight.elapsed+realTime : 0,flight?.diameter ?? world.player.d)
      world.blend=world.escape.reveal
      world.finished=world.escape.elapsed>=flightTime
    }
    overlap(world,dt)
    return
  }
  // Resolve the overlap even when the player coasts over empty water.
  const t=clamp((size-.32)/.68,0,1)
  const amount=t*t*(3-2*t)
  world.globeContact=amount>=.62
  if (world.started && world.globeContact) {
    world.crossing=Math.min(1,(world.crossing||0)+dt/4.5)
    world.departure=world.crossing**2*(3-2*world.crossing)
  }
  world.blend=1-(1-amount)*(1-(world.departure||0))
  if (world.blend>=1) world.finished=true
  overlap(world,dt)
  // Conserve speed on screen as the geographic grid foreshortens.
  const latitude=world.next.player.z*(2*Math.PI/circumference)
  const longitudeScale=Math.max(.26,Math.abs(Math.cos(latitude)))
  world.mx=1+world.blend*(longitudeScale*degree/88000-1)
  world.mz=1+world.blend*(degree/111000-1)
}

// Physics, orbiting bodies, trails and bite animations share the slow
// clock. Inputs remain live. Only the lift itself advances in real time.
export function advance(w,dx,dz,seconds) {
  const dt=Math.min(.09,seconds)*(w.escape?.speed ?? 1)
  const steps=Math.max(1,Math.ceil(dt*36))
  if (w.terrain) w.terrain.dug=0
  for(let j=0;j<steps;j++) w.step(dx,dz,dt/steps)
  survey(w,dt,seconds)
  return dt
}

export function atScale(stage,previous) {
  const [build,start,end]=stages[stage]
  if (!previous) return new World(build,start,end)
  if (previous.region===0 && stage===1) {
    previous.finished=false
    previous.end=end
    previous.region=previous.response.region=1
    return previous
  }
  const w=overlap(previous,0)
  w.started=previous.started
  return w
}
