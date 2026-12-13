import { city } from './city.js'
import { coast, atlas, orbit, passingTraffic } from './planet.js'
import { Response } from './response.js'
import { World, clamp } from './world.js'
import { degree, nearest, circumference } from './globe.js'
import { land } from './planet-map.js'
import { Forage } from './forage.js'
import { Hinterland } from './hinterland.js'
import { installFractures, transferFracture } from './fracture.js'
import { horizon } from './round.js'

// Install the local response after the town, its occupants and ordinary
// routes exist. Tests and interactive games use the same simulation.
function populate(build,region) {
  return w=>{
    w.region=region
    build(w)
    if (region<2) installFractures(w,region)
    if (region<=1) {
      const outer=new Hinterland(w,region)
      const small=region===0 ? new Forage(w) : null
      w.explore={step(world,dt) {
        outer.step(world,dt)
        small?.step(world,dt)
      }}
      if (region===0) passingTraffic(w,undefined,10)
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

// The existing location pin describes where the player already is.
// Leave the broad survey name in place as the next view first opens.
export function locationName(w,stage) {
  const {x,z,d}=w.player
  const title=stages[stage][3]
  if (stage===0) {
    if (Math.abs(x)<2450 && z>-1370 && z<2350) {
      if (d>=4 || Math.abs(x)>40 || Math.abs(z)>31) return 'San Francisco'
      return Math.hypot(x,z+8)>2 ? 'Alamo Square' : title
    }
    if (x< -4800 || x< -2500 && z>-2030) return 'Pacific Ocean'
    if (w.terrain.waterAt(x,z,d)) return 'San Francisco Bay'
    if (x>2600) return 'East Bay'
    if (z< -2000) return 'North Bay'
    if (z>2300) return 'The Peninsula'
    return 'San Francisco'
  }
  if (w.t<3) return title
  if (stage===1) {
    if (x< -620000 || x< -50000 && w.terrain.waterAt(x,z,d)) return 'Pacific Ocean'
    if (x>1150000) return 'North America'
    return title
  }
  if (stage===2) {
    const v=nearest(z,0), pole=circumference*.25
    const flip=Math.abs(v)>pole
    const lat=-(flip ? Math.sign(v)*2*pole-v : v)/degree
    const lon=nearest(x+(flip?2*pole:0),0)/degree
    if (lat>70) return 'Arctic'
    if (lat< -70) return 'Antarctica'
    if (land(lon,lat)) return title
    if (lat< -55) return 'Southern Ocean'
    if (lon< -90 || lon>135 || lon< -67 && lat<12) return 'Pacific Ocean'
    return lon>22 ? 'Indian Ocean':'Atlantic Ocean'
  }
  if (w.earth?.dead) return d>4e8 ? 'Solar Corona' : 'The Void'
  return Math.hypot(x,z)>36500000 ? 'Deep Space':title
}

// The street plan and coastal map share one grid centred at Alamo Square.
// Register the coast on the world chart, then the chart in orbital space.
function project(stage,x,z) {
  if (stage===1) return [x,z]
  if (stage===2) return [-122.41*degree+x*degree/88000,-37.77*degree+z*degree/111000]
  return [7700000,0]
}

// These are represented in more than one survey. A second view of a
// missing landmark must not make it edible a second time.
const shared=new Set(['Golden Gate Bridge','Bay Bridge','Angel Island','Alcatraz',
  'Treasure Island','Marin Headlands','Daly City','San Diego','Los Angeles','Las Vegas'])

function position(w,previous,dt) {
  const p=previous.player
  const [x,z]=project(w.region,p.x,p.z)
  Object.assign(w.player,{x,z,d:p.d,vx:0,vz:0})
  w.mass=p.d**3
  for (const [a,b] of previous.pairs) {
    if (a.dead) {
      b.dead=true
      if (a.name==='Golden Gate Bridge') w.bridgeGone=true
    } else if (a.fracture?.cut) transferFracture(a,b)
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

// Prepare the next survey before the current one retires. During the
// overlap, both run their ships, sky and terrain live. Only the active
// simulation handles bites, so a crossing never grants duplicate mass.
export function overlap(previous,dt) {
  const stage=previous.region+1
  if (stage>=stages.length) return
  if (!previous.next) {
    const [build,,end]=stages[stage]
    previous.next=new World(build,previous.player.d,end)
    const old=new Map()
    for (const e of previous.food) if (shared.has(e.name)) old.set(e.name,e)
    previous.pairs=[]
    for (const e of previous.next.food) if (old.has(e.name)) previous.pairs.push([old.get(e.name),e])
  }
  position(previous.next,previous,dt)
  return previous.next
}

export function survey(world,dt) {
  if (world.region>=stages.length-1) return
  const size=world.player.d/world.end
  if (size<.68) return
  // Resolve the overlap even when the player coasts over empty water
  // without growing. No frame should hold two maps indefinitely, or
  // require eating more surface objects after leaving the atmosphere.
  if (world.started && size>=.74) {
    world.crossing=Math.min(1,(world.crossing||0)+dt/2.45)
    world.departure=world.crossing**2*(3-2*world.crossing)
  }
  const t=clamp((size-.74)/.26,0,1)
  world.blend=1-(1-t*t*(3-2*t))*(1-(world.departure||0))
  if (world.blend>=1) world.finished=true
  overlap(world,dt)
}

export function atScale(stage,previous) {
  const [build,start,end]=stages[stage]
  if (!previous) return new World(build,start,end)
  const w=overlap(previous,0)
  w.started=previous.started
  return w
}
