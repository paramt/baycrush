import { city } from './city.js'
import { coast, atlas, orbit } from './planet.js'
import { Response } from './response.js'

// Install the local response after the town, its occupants and ordinary
// routes exist. Tests and interactive games use the same simulation.
function populate(build,region) {
  return w=>{
    build(w)
    w.response=new Response(w,region)
  }
}

// Builder, starting diameter, regional scale boundary (metres), HUD caption.
// For SF and orbit, the last bite triggers the transition instead.
export const stages = [
  [populate(city,0), .04, 2500, 'The Picnic'],
  [populate(coast,1), 2500, 175000, 'Pacific Coast'],
  [populate(atlas,2), 175000, 2200000, 'World Tour'],
  [populate(orbit,3), 2200000, 12742000, 'Outer Space']
]
