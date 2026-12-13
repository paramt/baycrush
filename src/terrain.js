import { circumference, nearest, globeKey } from './globe.js'
import { Tide } from './tide.js'

// Solid terrain in metres. Each column is a run of material voxels, ending at
// a free surface. Only exposed faces need drawing. Excavations live outside
// the chunk cache, including after an entire district has left the screen.
const { floor, round, ceil, min, max, abs, cos, sin } = Math
const N = 32
const ROW = 16777216
// Keep a numeric fast path close to home and avoid aliasing far-away tiles.
const key = (i,j) => abs(i)<ROW/2 && abs(j)<2**28 ? i+j*ROW : i+','+j
function hash(x,z) {
  let n = Math.imul(x, 0x58f38ded) ^ Math.imul(z, 0x7e8576b1)
  n = Math.imul(n ^ n>>>15, 0x2c1b3c6d)
  return (n ^ n>>>12) >>> 0
}
function hex(color) {
  return typeof color==='string' ? parseInt(color.slice(1),16) : color
}
const shades = new Map()
const paintColor = {r:0,g:0,b:0}
// Store linear intensities. The same lighting is used for scenery and earth.
function tint(rgb, brightness) {
  let base = shades.get(rgb)
  if (!base) {
    const lin = n => ((n/255+.055)/1.055)**2.4
    base = {r:lin(rgb>>16),g:lin(rgb>>8 & 255),b:lin(rgb & 255)}
    shades.set(rgb,base)
  }
  paintColor.r = base.r*brightness
  paintColor.g = base.g*brightness
  paintColor.b = base.b*brightness
  return paintColor
}

const strength = {cloth:.042,grass:.038,sand:.032,soil:.032,paint:.022,asphalt:.022,stone:.016,water:0}
function material(type,rgb) {
  if (type!=='block' && type!=='land') return type
  const r=rgb>>16, g=rgb>>8 & 255, b=rgb & 255
  if (rgb===0x60677a || rgb===0x495165) return 'asphalt'
  if (b>r*1.32 && g>r*1.26) return 'water'
  if (g>r*1.08 && g>b) return 'grass'
  if (r>g && g>b*1.29) return type==='block' && r<225 ? 'paint':'sand'
  return 'stone'
}
function strata(kind,k,noise) {
  if (kind==='water') return k<2 ? 0x326777:0x224257
  if (kind==='cloth' && k===1) return noise&1 ? 0x77805b:0x808961
  if (kind==='sand' && k===1) return 0xb59269
  if (kind==='asphalt' || kind==='paint' || kind==='stone') {
    if (k===1) return noise&2 ? 0x716c66:0x626061
    if (k===2) return 0x6e584a
    return 0x514741
  }
  if (k<2) return 0x94613f
  if (k<4) return noise&2 ? 0x775039:0x85533c
  return 0x563c30
}

const fine={},coarse={}
function surface(out,i,j,s,kind,base,depth,time,rx,half) {
  const water=kind==='water'
  const bits=hash(i,j), noise=(bits&255)/255-.5
  let top=-s*depth, rgb=base, shade=1
  if (depth) {
    rgb=strata(kind,depth,bits)
    shade=(.96+noise*.28)/(1+.16*depth)
  } else if (water) {
    const wave=sin(i*.33+j*.71+time*1.6)+sin(j*1.73-i*.13-time*1.4)
    top+=s*(wave>1.2?.075:wave<-.8?-.09:0)
    const light=max(0,1-abs(rx+half*.55)/(half*.75))
    const glint=max(0,wave-1.47)*(.65+light)*((bits&7)<4?1:.17)
    shade=.92+.081*wave+noise*.10+.085*light+glint
    if (glint>.39) rgb=0xb0b5a8
    else if (wave>1.78) rgb=0x81a9ac
  } else if (kind==='cloth') {
    const warp=((i^j)&1)
    top+=s*(warp?.022:-.055)
    shade=.96+noise*.13+warp*.065
  } else if (kind==='grass') {
    top+=s*((bits>>9 & 3)-2)*.063
    shade=.97+noise*.18+((hash(i>>2,j>>2)&3)-1.5)*.032
  } else {
    const rough=kind==='sand'?.085:.038
    top-=s*rough*(bits>>11 & 3)
    shade=1+noise*.137
  }
  out.y=top
  const c=tint(rgb,shade)
  out.r=c.r; out.g=c.g; out.b=c.b
}

// Only terrain tiles are rasterized. Moving and freestanding objects have
// their own, much finer, local lattices. Use world space for roads and paths
// so adjacent patches always share a voxel edge, even at arbitrary rotations.
function paint(chunk,e,m,pitch,px=e.x,pz=e.z,flip=1) {
  const {i,j,height,colors,kinds} = chunk
  const c = cos(e.ry), s = sin(e.ry)
  const scale = e.scale/pitch, x = px/pitch-i-.5, z = pz/pitch-j-.5
  for (const part of m.parts) {
    const cx = x+(c*part.x+s*part.z)*scale, cz = z+flip*(c*part.z-s*part.x)*scale
    const u = c*part.cs-s*part.sn, v = s*part.cs+c*part.sn
    let a = part.a*.5*scale, b = part.c*.5*scale
    // Preserve threads, lane dividers and street markings as one-voxel inlays.
    if (e.terrain==='cloth' && pitch<.016) { a=max(.5,a); b=max(.5,b) }
    if (e.terrain==='paint' && pitch<2) { a=max(.5,a); b=max(.5,b) }
    const rx = abs(u)*a+abs(v)*b, rz = abs(u)*b+abs(v)*a
    const left=max(0,ceil(cx-rx-1e-7)),right=min(N,ceil(cx+rx-1e-7))
    const front=max(0,ceil(cz-rz-1e-7)),back=min(N,ceil(cz+rz-1e-7))
    if (left>=right || front>=back) continue
    const top=e.y+(part.y+part.b*.5)*e.scale
    const rgb=hex(part.color), kind=material(e.terrain,rgb)
    for (let q=front;q<back;q++) for (let t=left;t<right;t++) {
      const n = q*N+t
      // The city already owns the full thickness of its peninsula. Never
      // let a lower-resolution land column plug a bite through to the sea.
      if (e.regional && chunk.city) {
        const a=(i+t+.5)*pitch, b=(j+q+.5)*pitch
        if (b>=-4340 && b<4079 && a< (b<1960 ? 4420:1820) && a> (b< -2040 ? -4480:-2450)) continue
      }
      if (top<height[n]-1e-8) continue
      if (abs(u*v)>1e-7 && (abs((t-cx)*u-(q-cz)*v)>a || abs((t-cx)*v+(q-cz)*u)>b)) continue
      height[n]=top
      colors[n]=rgb
      kinds[n]=kind
    }
  }
}

export class Terrain {
  chunks = new Map()
  cuts = new Map()
  waves = new Map()
  dug = 0
  constructor(w) {
    this.city=!!w.coastal
    if (w.coastal || w.region===1 || w.tidal) this.tide=new Tide(this)
    this.sources = w.entities.filter(e=>e.terrain)
    this.globe = !!w.globe
    this.sea = w.groundY ?? 0
    this.background = hex(w.ground)
    this.base = w.groundY===undefined ? 'grass':'water'
    this.rescale(w.player.d)
  }

  rescale(d) {
    // Doubling cell size coalesces eight solids. Keep the deepest surviving
    // channel and discard sub-voxel scratches as the player grows.
    const pitch = .005*2**floor(Math.log2(d/.04))
    const ratio = pitch/this.pitch
    if (ratio===1) return
    const old = this.cuts
    this.cellKey = this.globe ? (i,j)=>globeKey(i,j,round(circumference/pitch)) : key
    this.cuts = new Map()
    for (const cut of old.values()) {
      const i=floor(cut.i/ratio), j=floor(cut.j/ratio), k=this.cellKey(i,j)
      const depth=floor(cut.depth/ratio)
      if (depth && (this.cuts.get(k)?.depth ?? 0)<depth) this.cuts.set(k,{i,j,depth})
    }
    this.pitch=pitch
    if (old.size || this.tide?.beds.size) this.tide?.rescale(ratio)
    this.waves.clear()
    this.chunks.clear()
  }

  invalidate(e,removed=false) {
    // A large region can intersect more than one visible meridian.
    if (this.globe) { this.chunks.clear(); return }
    const r=e.m.extent*e.scale, side=this.pitch*N
    for (const [k,chunk] of this.chunks) {
      const dx=chunk.i*this.pitch-e.x,dz=chunk.j*this.pitch-e.z
      if (dx<=r && dz<=r && dx+side>=-r && dz+side>=-r) {
        if (removed) this.tide?.cleared(k,chunk)
        this.chunks.delete(k)
      }
    }
  }

  addSource(e) {
    this.sources.push(e)
    this.invalidate(e)
  }
  removeSource(e) {
    const i=this.sources.indexOf(e)
    if (i>=0) {
      this.sources[i]=this.sources[this.sources.length-1]
      this.sources.pop()
      this.invalidate(e)
    }
  }

  chunk(i,j,d) {
    const id=key(i,j), held=this.chunks.get(id)
    if (held && d<held.until) return held
    if (this.chunks.size>=160) this.chunks.delete(this.chunks.keys().next().value)
    const pitch=this.pitch, side=pitch*N, x=(i+.5)*side, z=(j+.5)*side
    const tile = {
      city:this.city,
      i:i*N,j:j*N,until:Infinity,
      height:new Float64Array(N*N).fill(this.sea),
      colors:new Uint32Array(N*N).fill(this.background),
      kinds:new Array(N*N).fill(this.base),
    }
    for (const e of this.sources) {
      if (e.dead || d>e.max) continue
      const r=e.m.extent*e.scale+side*.5
      if (this.globe) {
        // Paint both orientations around a pole. Each continental patch
        // is an axis-aligned voxel model, always using its original origin.
        const half=circumference*.5
        let u=nearest(e.geo.x,x), v=nearest(e.geo.z,z)
        if (abs(u-x)<=r && abs(v-z)<=r) paint(tile,e,e.m,pitch,u,v)
        u=nearest(e.geo.x+half,x); v=nearest(half-e.geo.z,z)
        if (abs(u-x)<=r && abs(v-z)<=r) paint(tile,e,e.m,pitch,u,v,-1)
        continue
      }
      if (abs(e.x-x)>r || abs(e.z-z)>r) continue
      if (d<e.min) { tile.until=min(tile.until,e.min); continue }
      let m=e.m
      while (m.far && d>=m.farAt) m=m.far
      tile.until=min(tile.until,m.farAt,e.max+Number.EPSILON*e.max)
      paint(tile,e,m,pitch)
    }
    this.chunks.set(id,tile)
    return tile
  }

  depth(x,z) {
    const k=this.cellKey(floor(x/this.pitch),floor(z/this.pitch))
    const b=this.tide?.beds.get(k)
    if(b?.fill)return b.depth*(1-b.fill)*this.pitch
    return ((this.cuts.get(k) || this.waves.get(k))?.depth ?? 0)*this.pitch
  }

  baseWater(i,j,d) {
    const tile=this.chunk(floor(i/N),floor(j/N),d)
    return tile.kinds[(j-tile.j)*N+i-tile.i]==='water'
  }

  // The rising camera samples the actual damaged coast onto the globe,
  // including new inlets. One sample feeds one solid spherical column.
  sample(x,z,d,out) {
    const i=floor(x/this.pitch),j=floor(z/this.pitch)
    const tile=this.chunk(floor(i/N),floor(j/N),d)
    const slot=(j-tile.j)*N+i-tile.i,k=this.cellKey(i,j)
    const bed=this.tide?.beds.get(k)
    const wet=bed ? bed.fill>.06 : tile.kinds[slot]==='water'
    const cut=wet?0:this.cuts.get(k)?.depth || 0
    out.water=wet
    out.rgb=wet ? this.background:cut ? strata(tile.kinds[slot],cut,hash(i,j)):tile.colors[slot]
    out.h=wet ? 0 : (tile.height[slot]-cut*this.pitch)/d
  }

  kindAt(x,z,d) {
    const i=floor(x/this.pitch), j=floor(z/this.pitch)
    const b=this.tide?.beds.get(this.cellKey(i,j))
    if (b) return b.fill>.06?'water':'soil'
    const tile=this.chunk(floor(i/N),floor(j/N),d)
    return tile.kinds[(j-tile.j)*N+i-tile.i]
  }

  waterAt(x,z,d) {
    return this.kindAt(x,z,d)==='water'
  }

  surfaceAt(x,z,d) {
    const i=floor(x/this.pitch), j=floor(z/this.pitch)
    const tile=this.chunk(floor(i/N),floor(j/N),d)
    return tile.height[(j-tile.j)*N+i-tile.i]
  }

  // The simulator and the renderer share tile ownership. Chips that leave a
  // raised curb, woven cloth or a clifftop land on the actual exposed layer.
  floorAt(x,z,d) {
    const i=floor(x/this.pitch), j=floor(z/this.pitch)
    const b=this.tide?.beds.get(this.cellKey(i,j))
    if (b) return this.sea-b.depth*(1-b.fill)*this.pitch
    const tile=this.chunk(floor(i/N),floor(j/N),d)
    const slot=(j-tile.j)*N+i-tile.i
    const store=tile.kinds[slot]==='water' ? this.waves:this.cuts
    return tile.height[slot]-(store.get(this.cellKey(i,j))?.depth || 0)*this.pitch
  }

  step(w,distance) {
    const {x,z,d} = w.player
    this.rescale(d)
    // Water has no nutritional value and flows back into the wake.
    for (const [k,cell] of this.waves) {
      if (cell.time>w.t) continue
      if (--cell.depth<=0) this.waves.delete(k)
      else cell.time+=.085
    }
    if (!w.started || distance<d*.00008) return
    const pitch=this.pitch, cx=x/pitch-.5, cz=z/pitch-.5
    const r=d*.445/pitch, h=d*.31/pitch
    let volume=0, tile, hits=0, nearest=Infinity
    for (let j=floor(cz-r);j<=ceil(cz+r);j++) for (let i=floor(cx-r);i<=ceil(cx+r);i++) {
      const n=hash(i,j), rr=((i-cx)**2+(j-cz)**2)/(r*r)
      if (rr>1) continue
      const target=round((1-rr)*h+.36+((n&15)/15-.5)*.68)
      if (target<=0) continue
      if (!tile || i<tile.i || i>=tile.i+N || j<tile.j || j>=tile.j+N) {
        tile=this.chunk(floor(i/N),floor(j/N),d)
      }
      const slot=(j-tile.j)*N+(i-tile.i)
      const k=this.cellKey(i,j)
      const kind=this.tide?.beds.get(k)?.fill>.06?'water':tile.kinds[slot],liquid=kind==='water'
      const store=liquid ? this.waves:this.cuts
      const cell=store.get(k)
      if (liquid && cell) cell.time=w.t+.42
      const old=cell?.depth || 0
      if (old>=target) continue
      store.set(k,{i,j,depth:target,time:w.t+.42})
      if (!liquid && tile.height[slot]-target*pitch<this.sea) {
        this.tide?.open(i,j,target-(tile.height[slot]-this.sea)/pitch)
      }
      hits+=target-old
      volume+=(target-old)*strength[kind]
      if (rr<nearest) { this.kind=kind; nearest=rr }
      if (w.onDig) for (let level=old;level<target;level++) {
        w.onDig((i+.5)*pitch,tile.height[slot]-(level+.5)*pitch,(j+.5)*pitch,pitch,
          level ? strata(kind,level,n):tile.colors[slot],level && !liquid ? 'soil':kind,w)
      }
    }
    this.dug+=hits
    w.mass+=volume*pitch**3
  }

  draw(v,w,ground,span,aspect,angle,dist) {
    const p=w.player, d=p.d
    this.rescale(d)
    const u=min(1,max(0,(d/this.pitch-10)/6))
    const merge=u*u*(3-2*u)
    const s=this.pitch/d, cx=p.x/this.pitch-.5, cz=p.z/this.pitch-.5
    const c=cos(w.yaw), sn=sin(w.yaw), sa=sin(angle), ca=cos(angle)
    const f=span*.5/dist, half=span*.5, margin=s*1.3
    const far=(half+.32*(ca+f*sa))/(sa-f*ca)+1
    const near=(half-.32*(ca-f*sa))/(sa+f*ca)+1
    const wide=aspect*(half+far*ca*f)+1
    const x0=floor((cx-(wide*c+near*sn)/s)/N), x1=floor((cx+(wide*c+far*sn)/s)/N)
    const z0=floor((cz-(wide*sn+far*c)/s)/N), z1=floor((cz+(wide*sn+near*c)/s)/N)
    for (let b=z0;b<=z1;b++) for (let a=x0;a<=x1;a++) {
      const dx=((a+.5)*N-cx)*s,dz=((b+.5)*N-cz)*s
      const radius=s*N*.72
      if (abs(dx*c+dz*sn)>wide+radius || dz*c-dx*sn < -far-radius || dz*c-dx*sn>near+radius) continue
      const tile=this.chunk(a,b,d)
      for (let row=0;row<N;row++) {
        const j=tile.j+row, z=(j-cz)*s
        for (let col=0;col<N;col++) {
          const i=tile.i+col, n=row*N+col, x=(i-cx)*s
          const rx=x*c+z*sn, rz=z*c-x*sn
          const height=(tile.height[n]-ground)/d
          const proj=half-((height-.32)*sa+rz*ca)*f
          if (abs(rx)>proj*aspect+margin || abs((height-.32)*ca-rz*sa)>proj+margin+.56) continue
          const k=this.cellKey(i,j), bed=this.tide?.beds.get(k)
          const kind=bed ? bed.fill>.06?'water':'soil':tile.kinds[n], water=kind==='water'
          const depth=(water ? this.waves:this.cuts).get(k)?.depth || 0
          const base=bed ? water?this.background:0x655548 : tile.colors[n]
          surface(fine,i,j,s,kind,base,water?0:depth,w.t,rx,half)
          let top=height+fine.y
          // Converge a 2x2 group to its parent's grain, wave phase and
          // exposed trench depth. At the grid change they already agree.
          if (merge>0) {
            const a=floor(i/2), b=floor(j/2)
            const source=n+(1-(col&1))+(1-(row&1))*N
            const same=tile.kinds[source]===kind
            const coarseDepth=depth && !water ? floor(depth/2):0
            surface(coarse,a,b,2*s,kind,same && !bed?tile.colors[source]:base,
              coarseDepth,w.t,rx,half)
            top+=(coarse.y-fine.y)*merge
            fine.r+=(coarse.r-fine.r)*merge
            fine.g+=(coarse.g-fine.g)*merge
            fine.b+=(coarse.b-fine.b)*merge
          }
          if (bed) top=(this.sea-ground)/d-s*bed.depth*(1-bed.fill)+(water?fine.y:0)
          if (water) {
            // A moving bow wave and thin cap of foam, then a low wake
            // that flattens into the common ocean surface without a seam.
            const crest=bed ? sin(Math.PI*bed.fill) : 0
            const wake=this.waves.get(k), age=wake ? max(0,w.t-wake.time+.42):2
            const surge=max(0,1-age/.78)*min(1,depth*.48)
            const froth=min(1,.62*crest+.32*surge*(1+sin(i+j*.7+age*12)))
            top+=s*(.25*crest+surge*(.38*sin(age*10)-.16))
            fine.r+=(.62-fine.r)*froth
            fine.g+=(.78-fine.g)*froth
            fine.b+=(.76-fine.b)*froth
          }
          let pigment=fine
          // Merge vertically contiguous material. Split out the surface and
          // subsoil where a cut exposes the side of the stack.
          // Skip buried faces. Keep full walls at chunk boundaries so a
          // neighbouring tile can be evicted without leaving a visible seam.
          const cuts=water ? this.waves:this.cuts
          const exposed=cuts.size ? max(cuts.get(this.cellKey(i+1,j))?.depth||0,cuts.get(this.cellKey(i-1,j))?.depth||0,
            cuts.get(this.cellKey(i,j+1))?.depth||0,cuts.get(this.cellKey(i,j-1))?.depth||0)-depth:0
          let drop
          if (bed || water || col===0 || row===0 || col===N-1 || row===N-1) drop=max(.55,top+1)
          else {
            const h=tile.height
            const edge=min(h[n-1],h[n+1],h[n-N],h[n+N])
            const shore=tile.kinds[n-1]!==kind || tile.kinds[n+1]!==kind ||
              tile.kinds[n-N]!==kind || tile.kinds[n+N]!==kind
            drop=max(shore?.5:0,(h[n]-edge)/d+(max(0,exposed)+.53)*s)
          }
          if (exposed>1 && !water) {
            const lip=kind==='cloth' && !depth ? .26*s:s
            v.cube(x,top-.5*lip,z,s,lip,s,pigment)
            top-=lip
            drop-=lip
            pigment=tint(strata(kind,depth+1,hash(i,j)),.74)
          }
          v.cube(x,top-.5*drop,z,s,drop,s,pigment)
        }
      }
    }
  }
}
