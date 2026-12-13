// Keep the player's path continuous. The same longitude repeats every
// circumference. Crossing either pole reverses latitude and puts the
// traveller on the meridian on the opposite side of the planet.
//
// The old chart used 78 km per degree. Make the equator an exact multiple
// of four voxels even at the coarsest atlas resolution, so a trench meets
// itself perfectly at both the date line and the poles.
export const circumference=.005*2**25*168
export const degree=circumference/360
// The Pacific chart is centred on Alamo Square. Use the same projection
// for the player, landmarks and the ground underneath the rising camera.
export function projectCoast(x,z) {
  return [(-122.41+x/88000)*degree,(-37.77+z/111000)*degree]
}
const half=circumference*.5
const toRadians=Math.PI/half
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
  bearing=0
  // Carry the player's screen axes along a great circle. A longitude
  // increment shrinks to zero metres at a pole and reverses direction on
  // the far side, so integrate a tangent displacement in 3D instead.
  move(p,dx,dz) {
    const n=Math.hypot(dx,dz)
    if (!n) return
    const a=n*toRadians, sa=Math.sin(a), ca=Math.cos(a)
    const b=this.bearing, c=Math.cos(b), s=Math.sin(b)
    const east=(dx*c-dz*s)/n, south=(dz*c+dx*s)/n
    const lat=-p.z*toRadians, up=Math.sin(lat), out=Math.cos(lat)
    const ex=east*sa, ey=ca*out+south*sa*up, ez=ca*up-south*sa*out
    // Choose the nearer representation of the same meridian, including
    // an unwrapped latitude for the terrain grid and orbit handoff.
    const flip=ey<0?-1:1
    const dl=Math.atan2(ex*flip,ey*flip)
    const next=Math.atan2(ez,flip*Math.hypot(ex,ey))
    p.x+=dl/toRadians
    p.z=nearest(-next/toRadians,p.z)
    // Parallel transport of the original screen-right vector. Only its
    // component along the direction of travel turns during the step.
    const along=dx/n
    const u=c+along*east*(ca-1), v=-along*sa, k=s+along*south*(ca-1)
    const h=v*out+k*up, y=v*up-k*out
    const right=u*Math.cos(dl)-h*Math.sin(dl)
    const down=(u*Math.sin(dl)+h*Math.cos(dl))*Math.sin(next)-y*Math.cos(next)
    this.bearing=Math.atan2(down,right)
  }
  // Longitudes converge near a pole. Use chord length on the sphere so
  // a ship touching the ring there can be eaten across several meridians.
  distanceSquared(p,e) {
    const dz=(e.z-p.z)*toRadians*.5, dx=(e.x-p.x)*toRadians*.5
    return Math.max(0,Math.sin(dz)**2+Math.cos(p.z*toRadians)*Math.cos(e.z*toRadians)*Math.sin(dx)**2)
      *4/(toRadians*toRadians)
  }
  constructor(w) {
    // Every landmark owns one collision and pickup state. Moving ships
    // added later by the local traffic system already use unwrapped space.
    this.sites=w.entities.slice()
    this.grid=new Array(240*120)
    for (const e of this.sites) {
      e.geo={x:e.x,z:e.z,ry:e.ry}
      if (!e.terrain) continue
      e.columns=[]
      for (const part of e.m.parts) {
        const x=Math.floor(120+(e.x+part.x)/(degree*1.5))
        const z=Math.floor(60+(e.z+part.z)/(degree*1.5))
        const index=x+240*z
        this.grid[index]={owner:e,rgb:part.color,reef:part.y+part.b*.5<0}
        e.columns.push(index)
      }
    }
  }
  // Resolve continental breaches in rings, seeded by adjacent seas. The
  // edges wrap through the date line; an inland crater waits for contact.
  inundate(t) {
    const grid=this.grid, queue=[]
    const neighbours=i=>{
      const col=i%240
      const across=i+(col>=120?-120:120)
      return [i+(col===239?-239:1), i+(col===0?239:-1),
        i<240 ? across : i-240, i>=grid.length-240 ? across : i+240]
    }
    for(const e of this.sites) if(e.dead && e.columns) {
      for(const i of e.columns) {
        const cell=grid[i]
        if(cell.submerged!==undefined) continue
        if(neighbours(i).some(j=>!grid[j] || grid[j].reef || grid[j].submerged<=t)) {
          cell.submerged=t
          queue.push(i)
        }
      }
    }
    for(let k=0;k<queue.length;k++) {
      const i=queue[k]
      for(const j of neighbours(i)) {
        const cell=grid[j]
        if(cell?.owner.dead && cell.submerged===undefined) {
          cell.submerged=grid[i].submerged+.045
          queue.push(j)
        }
      }
    }
    this.breached=false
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
