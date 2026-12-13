import { city } from './city.js'
import { coast, atlas, orbit, passingTraffic } from './planet.js'
import { Response } from './response.js'
import { World } from './world.js'
import { degree, nearest, circumference } from './globe.js'
import { land } from './planet-map.js'
import { Forage } from './forage.js'
import { Hinterland } from './hinterland.js'

// Install the local response after the town, its occupants and ordinary
// routes exist. Tests and interactive games use the same simulation.
function populate(build,region) {
  return w=>{
    build(w)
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
// Only the Earth bite ends the run. Any route can reach the next scale.
export const stages = [
  [populate(city,0), .04, 2500, 'The Picnic'],
  [populate(coast,1), 2500, 175000, 'Pacific Coast'],
  [populate(atlas,2), 175000, 2200000, 'World Tour'],
  [populate(orbit,3), 2200000, 12742000, 'Outer Space']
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
  return Math.hypot(x,z)>36500000 ? 'Deep Space':title
}

// The street plan and coastal map are compressed by different amounts.
// Anchor both at Alamo Square, then register the coast on the world chart.
function project(stage,x,z) {
  if (stage===1) return [x*3.1-1620,z*3.1+51]
  if (stage===2) return [-122.41*degree+x*degree/88000,-37.77*degree+z*degree/111000]
  // Lift off on the side of Earth where the player left the surface.
  const lat=-z/degree*Math.PI/180, lon=x/degree*Math.PI/180
  const a=Math.atan2(-Math.sin(lat),Math.cos(lat)*Math.sin(lon))
  return [9550000*Math.cos(a),9550000*Math.sin(a)]
}

// These are represented in more than one survey. A second view of a
// missing landmark must not make it edible a second time.
const shared=new Set(['Golden Gate Bridge','Bay Bridge','Angel Island','Alcatraz',
  'Treasure Island','Marin Headlands','Daly City','San Diego','Los Angeles','Las Vegas'])

export function atScale(stage,previous) {
  const [build,start,end]=stages[stage]
  const p=previous?.player
  const w=new World(build,p?.d ?? start,end)
  if (!p) return w
  const [x,z]=project(stage,p.x,p.z)
  Object.assign(w.player,{x,z,vx:p.vx,vz:p.vz})
  w.mass=previous.mass
  if (stage!==3) {
    const gone=new Set()
    for (const e of previous.food) if (e.dead && shared.has(e.name)) gone.add(e.name)
    for (const e of w.food) if (gone.has(e.name)) e.dead=true
    w.bridgeGone=gone.has('Golden Gate Bridge')
  }
  // Prime local geometry before the first frame without collecting
  // anything until the view and audio callbacks are attached.
  w.step(0,0,0)
  w.started=previous.started
  return w
}
