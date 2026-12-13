// Keep the player's path continuous. The same longitude repeats every
// circumference. Crossing either pole reverses latitude and puts the
// traveller on the meridian on the opposite side of the planet.
//
// The old chart used 78 km per degree. Make the equator an exact multiple
// of four voxels even at the coarsest atlas resolution, so a trench meets
// itself perfectly at both the date line and the poles.
export const circumference=.005*2**25*168
export const degree=circumference/360
const half=circumference*.5
export function nearest(value,centre) {
  return value+circumference*Math.round((centre-value)/circumference)
}

export function globeKey(i,j,span) {
  j+=span*.25
  j-=span*Math.floor(j/span)
  if (j>=span*.5) {
    j=span-1-j
    i+=span*.5
  }
  return i-span*Math.floor(i/span)+j*span
}

export class Globe {
  constructor(w) {
    // Every landmark owns one collision and pickup state. Moving ships
    // added later by the local traffic system already use unwrapped space.
    this.sites=w.entities.slice()
    for (const e of this.sites) e.geo={x:e.x,z:e.z,ry:e.ry}
  }
  step(w) {
    const p=w.player
    for (const e of this.sites) {
      if (e.dead) continue
      const {x,z,ry}=e.update ? e : e.geo
      const a=nearest(x,p.x), b=nearest(z,p.z)
      const c=nearest(x+half,p.x), f=nearest(half-z,p.z)
      const flip=(a-p.x)**2+(b-p.z)**2>(c-p.x)**2+(f-p.z)**2
      e.x=flip?c:a
      e.z=flip?f:b
      e.ry=flip?-ry:ry
    }
  }
}
