import { Color } from 'three'
import { randomFrom } from './world.js'

const TAU = Math.PI * 2
const LIMIT = 256

// Acceleration in launch diameters per second². Keep launch scale fixed so
// a growing player can outrun a spray of chips without stretching their arcs.
const solid = { gravity: 13, bounce: .44, drag: .45, thick: .78, speed: 1 }
const materials = {
  soil:    { gravity: 14, bounce: .29, drag: .83, thick: .86, speed: .94 },
  grass:   { gravity: 12, bounce: .26, drag: 1.1, thick: .59, speed: .98 },
  cloth:   { gravity: 6,  bounce: .12, drag: 2.6, thick: .32, speed: .72 },
  paint:   { gravity: 9,  bounce: .26, drag: 1.8, thick: .34, speed: .83 },
  water:   { gravity: 14, bounce: 0,   drag: .72, thick: 1.2, speed: 1.1 },
  asphalt: { gravity: 15, bounce: .48, drag: .34, thick: .52, speed: 1 },
  stone:   { gravity: 16, bounce: .53, drag: .3,  thick: .79, speed: 1.08 },
  sand:    { gravity: 13, bounce: .17, drag: 1.2, thick: .88, speed: .86 },
}

function floorAt(w,x,z) {
  return w.terrain ? w.terrain.floorAt(x,z,w.player.d) : w.height(x,z)
}

export class Debris {
  // Active fragments are held in a dense prefix. Recycling a slot also
  // reuses the color object, even in a chain reaction across a city block.
  chips = Array.from({length:LIMIT}, () => ({color:new Color()}))
  sectors = Array.from({length:8}, () => ({hits:0}))

  constructor() { this.reset() }

  reset() {
    this.count = 0
    this.groundBudget = 9
    this.objectBudget = 35
    this.random = randomFrom(13179)
    for (const s of this.sectors) s.hits = 0
  }

  // Reservoir sampling keeps a representative voxel from each side of the
  // bite. Tile traversal order and ground resolution don't affect density.
  burst(x,y,z,pitch,color,kind,w) {
    if (this.count >= LIMIT || pitch <= 0) return
    const p = w.player, dx = x-p.x, dz = z-p.z
    if (dx*dx + dz*dz > 2.56*p.d*p.d) return
    const bin = (dx<0 ? 4 : 0) + (dz<0 ? 2 : 0) + (Math.abs(dx)<Math.abs(dz) ? 1 : 0)
    const s = this.sectors[bin]
    if (++s.hits > 1 && this.random()*s.hits >= 1) return
    s.x=x; s.y=y; s.z=z; s.pitch=pitch; s.color=color; s.kind=kind
  }

  groundChips(w) {
    const rand = this.random, p = w.player, d = p.d
    const start = Math.floor(rand()*8)
    for (let i=0; i<8; ++i) {
      const s = this.sectors[(start+i*5)%8]
      if (!s.hits) continue
      s.hits = 0
      if (this.groundBudget < 1 || this.count >= LIMIT-24) continue
      const material = materials[s.kind] ?? solid
      const pitch = Math.min(.26*d,s.pitch)
      const direction = Math.atan2(s.z-p.z, s.x-p.x)
      const n = Math.min(3, Math.floor(this.groundBudget))
      const y = Math.max(s.y+.44*pitch, w.height(s.x,s.z)-pitch*.4)
      for (let j=0; j<n; j++) {
        const side = (i+j)%2 ? -1 : 1
        const a = direction + side*(.43+rand()*1.38)
        const x = s.x + (rand()-.5)*pitch, z = s.z + (rand()-.5)*pitch
        const size = Math.max(.021*d, Math.min(.092*d,pitch*(.22+rand()*.42)))
        const tint = material===materials.water && rand()<.35 ? 0xc1f7ff : s.color
        this.launch(w,x,y,z,a,size,tint,material,rand()<.37)
        this.groundBudget--
      }
    }
  }

  eat(e,group,w) {
    const p = w.player, d = p.d, rand = this.random
    const ratio = Math.min(1,e.size/d)
    if (ratio<.075 || (!e.goal && this.objectBudget<1) || this.count>=LIMIT) return
    const count = Math.min(LIMIT-this.count, e.goal ? 32 :
      Math.min(Math.floor(this.objectBudget), Math.ceil(1+ratio*10+(group ? 6 : 0))))
    for (let i=0; i<count; i++) {
      const piece = group?.length ? group[Math.floor((i+rand())*group.length/count)] : e
      if (piece.hidden || d<piece.min || d>piece.max) continue
      let m = piece.m
      while (m.far && d>=m.farAt) m=m.far
      if (!m.parts.length) continue
      // Chip a point off a real cuboid, including both levels of rotation.
      const part = m.parts[Math.floor(rand()*m.parts.length)]
      const u = (rand()-.5)*part.a, v = (rand()-.5)*part.c
      const localX = part.x + u*part.cs + v*part.sn
      const localZ = part.z + v*part.cs - u*part.sn
      const c = Math.cos(piece.ry), s = Math.sin(piece.ry)
      const x = piece.x + piece.scale*(localX*c + localZ*s)
      const z = piece.z + piece.scale*(localZ*c - localX*s)
      const y = piece.y + piece.scale*(part.y + part.b*(.5-rand()*.6))
      const size = d*(.026+.061*ratio)*(.68+rand()*.56)
      const a = Math.atan2(z-p.z,x-p.x) + (rand()-.5)*3.85
      this.launch(w,x,y,z,a,size,part.color,solid,rand()<(w.ground===null ? .72 : .48))
      if (!e.goal) this.objectBudget--
    }
  }

  launch(w,x,y,z,a,size,tint,material,pull) {
    const f = this.chips[this.count++], rand = this.random
    const p = w.player, d = p.d
    const speed = d*material.speed*(1.13+rand()*1.52)
    f.x=x; f.y=y; f.z=z
    f.vx = speed*Math.cos(a) + .14*d*(p.vx ?? 0)
    f.vz = speed*Math.sin(a) + .14*d*(p.vz ?? 0)
    f.vy = d*material.speed*(1.84+rand()*1.88)
    f.d = d
    f.width = size
    f.height = size*material.thick*(.75+.43*rand())
    f.depth = size*(.72+.52*rand())
    f.angle = rand()*TAU
    f.spin = (rand()-.5)*26
    f.material = material
    f.color.set(tint).multiplyScalar(.69+rand()*.47)
    f.age = 0
    f.pull = pull ? .12+rand()*.16 : Infinity
    f.life = pull ? f.pull+.24+rand()*.15 : .77+rand()*.45
    f.bounces = 0
    if (w.ground !== null) f.y = Math.max(y,floorAt(w,x,z)+.5*f.height)
  }

  draw(v,w,ground,dt) {
    const p = w.player, d = p.d
    this.groundBudget = Math.min(9,this.groundBudget+dt*106)
    this.objectBudget = Math.min(35,this.objectBudget+dt*132)
    this.groundChips(w)
    const steps = Math.max(1,Math.ceil(dt*50))
    for (let i=this.count-1; i>=0; --i) {
      const f = this.chips[i]
      const age = f.age, end = age+dt
      if (end>=f.life || f.width<d*.006) {
        this.chips[i] = this.chips[--this.count]
        this.chips[this.count] = f
        continue
      }
      f.age = end
      if (age<f.pull) {
        const h = (Math.min(end,f.pull)-age)/steps
        for (let j=0; j<steps; ++j) fly(f,w,h)
      }

      let x = (f.x-p.x)/d, y = (f.y-ground)/d, z = (f.z-p.z)/d
      let scale = Math.min(1,(f.life-end)*6.8)/d
      if (end>f.pull) {
        // Accelerate along a curved arc to the moving core after breaking
        // free. The ballistic endpoint stays fixed in world coordinates.
        const t = (end-f.pull)/(f.life-f.pull), q = t*t
        const a = q*3.6, c = Math.cos(a), s = Math.sin(a)
        const dx = x + .095*t*f.vx/d, dz = z + .095*t*f.vz/d
        x = (dx*c+dz*s)*(1-q)
        z = (dz*c-dx*s)*(1-q)
        y += (.46-y)*t + .32*Math.sin(Math.PI*t)
        scale *= 1-.49*q
      }
      f.angle += f.spin*dt
      v.cube(x,y,z,f.width*scale,f.height*scale,f.depth*scale,f.color,Math.cos(f.angle),Math.sin(f.angle))
    }
  }
}

function fly(f,w,h) {
  const m = f.material, drag = 1-m.drag*h
  const x = f.x+f.vx*h, z = f.z+f.vz*h
  f.vx *= drag
  f.vz *= drag
  if (w.ground===null) {
    f.x=x; f.z=z; f.y+=h*f.vy
    return
  }

  const floor = floorAt(w,x,z)
  const half = f.height*.5
  // Reflect off a vertical cut instead of snapping up to the top of a
  // neighboring block. A step smaller than a chip is treated as roughness.
  if (floor > f.y+half) {
    if (floorAt(w,x,f.z) > f.y+half) f.vx *= -.47
    else f.vz *= -.47
    f.spin *= -.63
  } else {
    f.x=x; f.z=z
  }
  const bottom = (floor > f.y+half ? floorAt(w,f.x,f.z) : floor) + half
  const gravity = f.d*m.gravity
  f.y += h*(f.vy-.5*gravity*h)
  f.vy -= gravity*h
  if (f.y>=bottom) return
  f.y = bottom
  if (f.vy>=0) return
  if (m===materials.water) {
    f.life = Math.min(f.life,f.age+.066)
    f.vy=0
    return
  }
  if (++f.bounces>2 || -f.vy<f.d*.68) {
    f.vx=0; f.vy=0; f.vz=0; f.spin=0
    f.life = Math.min(f.life,f.age+.22)
  } else {
    // An off-centre hit converts a little spin to lateral motion.
    const deflect = f.spin*.016, vx = f.vx
    f.vy *= -m.bounce
    f.vx = .63*vx + deflect*f.vz
    f.vz = .63*f.vz - deflect*vx
    f.spin *= -.55
  }
}
