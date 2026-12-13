import { Terrain } from './terrain.js'
import { fracture } from './fracture.js'

// World units are metres. Keeping the simulation independent of Three makes
// it possible to playtest the entire scale curve without a browser or a GPU.
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi))
export function randomFrom(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function sizeText(d) {
  const [n, unit] = d < 1 ? [d * 100, 'cm'] : d < 1000 ? [d, 'm'] : [d / 1000, 'km']
  return (n < 10 ? Math.floor(n * 10) / 10 : Math.floor(n)).toLocaleString('en-US') + ' ' + unit
}

export class Model {
  parts = []
  extent = 0
  top = 0
  bottom = 0
  farAt = Infinity
  box(x,y,z,a,b,c,color,ry=0) {
    const cs = Math.cos(ry), sn = Math.sin(ry)
    this.parts.push({x,y,z,a,b,c,color,cs,sn})
    this.extent = Math.max(this.extent, Math.hypot(x,z) + .5*Math.hypot(a,c))
    this.top = Math.max(this.top, y+b/2)
    this.bottom = Math.min(this.bottom, y-b/2)
    return this
  }
}

function remove(e, group) {
  if (e.dead) return
  e.dead = true
  if (group) group.push(e)
  if (e.children) for (const child of e.children) remove(child,group)
}

export class World {
  entities = []
  movers = []
  food = []
  ground = '#80c362'
  yaw = 0
  pace = () => 3.8
  height = () => 0
  start = [0,0]
  t = 0
  count = 0
  started = false
  finished = false
  random = randomFrom(4031)
  constructor(build, diameter, end) {
    this.player = {x:0, z:0, d:diameter, vx:0, vz:0}
    this.end = end
    this.mass = diameter**3
    build(this)
    this.player.x = this.start[0]
    this.player.z = this.start[1]
    if (this.goal) this.end = this.goal.size
    if (this.ground !== null) this.terrain = new Terrain(this)
    this.step(0,0,0)
  }
  setup(opts) { Object.assign(this, opts) }
  model() { return new Model() }
  box(x,y,z,a,b,c,color,ry=0) {
    return this.add(this.model().box(0,0,0,a,b,c,color), {x,y,z,ry})
  }
  add(m, opts = {}) {
    const e = {m, x:0,y:0,z:0, ry:0,scale:1, min:0,max:Infinity, size:0, gain:1,
      radius:(opts.size || 0)*.15, hidden:false,dead:false, ...opts}
    this.entities.push(e)
    if (e.update) this.movers.push(e)
    if (e.size > 0) this.food.push(e)
    if (e.goal) this.goal = e
    return e
  }
  // Drop streamed objects as a batch. Keep the lists themselves stable
  // and preserve the collision order of all surviving entities.
  retire(expired) {
    if (!expired.size) return
    for (const list of [this.entities,this.food,this.movers]) {
      let n=0
      for (const e of list) if (!expired.has(e)) list[n++]=e
      list.length=n
    }
  }
  eat(e) {
    const group=e.children ? [] : null
    remove(e,group)
    if (this.terrain) {
      if (this.globe && e.terrain) this.globe.breached=true
      if (group) {
        for (const part of group) if (part.terrain) this.terrain.invalidate(part,true)
      } else if (e.terrain) this.terrain.invalidate(e,true)
    }
    this.mass+=.65*e.gain*e.size**3
    this.count++
    if (e===this.earth) this.eclipse=this.t
    this.response?.eaten(this,e)
    this.onEat?.(e,group,this)
    if (e.goal) this.finished=true
  }
  step(dx,dz,dt) {
    if (this.finished) return
    const p = this.player
    const d = p.d
    this.t += dt
    if (dx || dz) this.started = true
    const accel = 1 - Math.exp(-dt * 15 / (this.escape?.speed ?? 1))
    const speed = this.pace(d) / Math.max(1, Math.hypot(dx,dz))
    p.vx += (dx*speed-p.vx)*accel
    p.vz += (dz*speed-p.vz)*accel
    const stepX=p.vx*d*dt/(this.mx??1), stepZ=p.vz*d*dt/(this.mz??1)
    if (this.globe) this.globe.move(p,stepX,stepZ)
    else { p.x+=stepX; p.z+=stepZ }
    for (const e of this.movers) if (!e.dead) e.update(e,this.t,dt,d)
    if (this.terrain) this.terrain.step(this, this.escape?.airborne ? 0 : Math.hypot(stepX,stepZ))
    this.explore?.step(this,dt)
    this.response?.step(this,dt)
    if (this.started && !this.globeContact && !this.escape?.airborne) this.collect()
    this.terrain?.tide?.step(this)
    // Mass is conserved even when an entire block disappears at once.
    // Cap logarithmic zoom speed so the camera travels through every scale.
    const gain=(Math.cbrt(this.mass)-d)*(1-Math.exp(-6.4*dt))
    const zoom=this.region===1 && d>=this.end*.3 ? .35 : !this.goal && d>=this.end*.68 ? .47 : .78
    p.d+=Math.min(gain,d*Math.expm1(zoom*dt))
    if (this.heading) this.yaw = this.heading(p.d)
    if (this.escape) p.d=Math.min(p.d,this.end)
    else if (!this.goal && p.d >= this.end) this.finished = true
  }
  collect() {
    const p=this.player, d=p.d
    for (const e of this.food) {
      if (e.dead || e.hidden || d < e.min) continue
      if (e.fracture) {
        const bite=fracture(this,e)
        if (bite) this.eat(bite)
        continue
      }
      if (e.size>d) continue
      const x = e.x-p.x, z = e.z-p.z
      const r2 = this.globe ? this.globe.distanceSquared(p,e) : x*x+z*z
      if (r2 <= (d*.5 + e.radius)**2) {
        this.eat(e)
        if (this.finished) break
      }
    }
    if (this.globe?.breached) this.globe.inundate(this.t)
  }
}
