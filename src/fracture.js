// Breakable structures remain a single entity until the first bite. Split
// their constructive boxes in model space, then move the two origins to the
// new footprints. The renderer and suction effect use the same two meshes.
const {abs,cos,sin,max,min,ceil} = Math
const spans=new Set(['Golden Gate Bridge','Bay Bridge','East Span','Dumbarton Bridge','San Mateo Bridge'])
const buildings=new Set([
  'Office Tower','Apartment House','Apartments','Warehouse',
  'Palace of Fine Arts','Coit Tower','Transamerica Pyramid','Salesforce Tower',
  'Chinatown','City Hall','Conservatory','Oracle Park','Sutro Tower',
  'Ferry Building','Alcatraz','Pier 39','Wharf',
])
const coast=new Set([
  'San Francisco','Alcatraz','Port of Oakland','Point Bonita','Yerba Buena',
  'Half Moon Bay','Treasure Island','Oakland','Alameda','Berkeley',
])

export function installFractures(w,region) {
  if(region>1)return
  const make=()=>w.model()
  const parents=new Map()
  for(const e of w.food) {
    if(e.children)for(const child of e.children) {
      if(!parents.has(child))parents.set(child,[])
      parents.get(child).push(e)
    }
    if(e.terrain || e.update || e.fracture || !e.m.parts.length)continue
    const bridge=spans.has(e.name)
    if(!bridge && !e.breakable && !(region===0 ? buildings:coast).has(e.name))continue
    e.fracture={make,bridge,whole:e.size}
  }
  // A building may belong directly to its block and to a row on that
  // same block. Guard every ancestor without changing its visibility or
  // the physics of the ground beneath it.
  function guard(child,root) {
    const list=parents.get(child)
    if(!list)return
    for(const parent of list) {
      const f=parent.fracture??={group:new Set()}
      if(!f.group || f.group.has(root))continue
      f.group.add(root)
      guard(parent,root)
    }
  }
  for(const e of w.food)if(e.fracture?.whole)guard(e,e)
}

function bounds(m) {
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
  for(const p of m.parts) {
    const a=(abs(p.cs)*p.a+abs(p.sn)*p.c)*.5
    const c=(abs(p.sn)*p.a+abs(p.cs)*p.c)*.5
    x0=min(x0,p.x-a); x1=max(x1,p.x+a)
    z0=min(z0,p.z-c); z1=max(z1,p.z+c)
  }
  return {x0,x1,z0,z1,x:(x0+x1)*.5,z:(z0+z1)*.5,w:x1-x0,h:z1-z0}
}

// Exact footprint of the recipe, including piers, side wings and setbacks.
function touches(m,x,z,r) {
  for(const p of m.parts) {
    const dx=x-p.x, dz=z-p.z
    const a=max(0,abs(dx*p.cs-dz*p.sn)-p.a*.5)
    const b=max(0,abs(dx*p.sn+dz*p.cs)-p.c*.5)
    if(a*a+b*b<=r*r)return true
  }
  return false
}

// Compute the union, so overlapped walls, floors, mullions and painted
// stripes don't pay out the same material twice. Sweep the long axis first
// to keep the active list small even on a suspension bridge.
function volume(m,axis) {
  const events=[]
  for(const p of m.parts) {
    const i=axis==='x'?p.x:axis==='z'?p.z:p.y
    const r=(axis==='x'?p.a:axis==='z'?p.c:p.b)*.5
    const j=axis==='x'?p.y:p.x, s=(axis==='x'?p.b:p.a)*.5
    const k=axis==='z'?p.y:p.z, t=(axis==='z'?p.b:p.c)*.5
    const rect={x0:j-s,x1:j+s,z0:k-t,z1:k+t}
    events.push([i-r,rect,true],[i+r,rect,false])
  }
  events.sort((a,b)=>a[0]-b[0])
  const active=new Set()
  let total=0,last=0
  for(const [u,rect,start] of events) {
    if(u>last && active.size)total+=(u-last)*area(active)
    if(start)active.add(rect)
    else active.delete(rect)
    last=u
  }
  return total
}

function area(active) {
  const rects=Array.from(active).sort((a,b)=>a.z0-b.z0)
  const edges=[]
  for(const p of rects)edges.push(p.x0,p.x1)
  edges.sort((a,b)=>a-b)
  let total=0,from=edges[0]
  for(const to of edges) {
    if(to===from)continue
    let end=-Infinity
    for(const p of rects) {
      if(p.x0>=to || p.x1<=from || p.z1<=end)continue
      total+=(to-from)*(p.z1-max(end,p.z0))
      end=p.z1
    }
    from=to
  }
  return total
}

// A few details such as the infield at Oracle Park are diagonal. Each
// interval between corners has linear edges, so strips sampled midway
// between those edges keep the exact area and make a stepped voxel edge.
function diagonal(p,alongX,cut,write) {
  const a=alongX?p.x:p.z, b=alongX?p.z:p.x
  const c=alongX?p.cs:-p.sn, s=alongX?p.sn:p.cs
  const w=abs(c)*p.a, h=abs(s)*p.c, lo=a-(w+h)*.5
  const points=[lo,lo+w,lo+h,lo+w+h]
  if(cut>lo && cut<lo+w+h)points.push(cut)
  points.sort((x,y)=>x-y)
  const aw=abs(p.a*.5/s), bw=abs(p.c*.5/c)
  for(let j=1;j<points.length;j++) {
    const low=points[j-1], high=points[j]
    const steps=ceil(28*(high-low)/(w+h))
    for(let i=0;i<steps;i++) {
      const width=(high-low)/steps, u=low+width*(i+.5)
      const base=alongX?u-a:a-u
      const v0=c*base/s, v1=-s*base/c
      const from=max(v0-aw,v1-bw), to=min(v0+aw,v1+bw)
      write(u-width*.5,u+width*.5,b+(from+to)*.5,to-from)
    }
  }
}

function divide(make,m,alongX,cut,offsets) {
  const halves=[make(),make()]
  for(const p of m.parts) {
    const write=(lo,hi,v,depth)=>{
      if(depth<=0)return
      for(let i=0;i<2;i++) {
        const begin=i?max(lo,cut):lo, end=i?hi:min(hi,cut)
        if(end-begin<1e-9)continue
        const mid=(begin+end)*.5-offsets[i]
        halves[i].box(alongX?mid:v,p.y,alongX?v:mid,
          alongX?end-begin:depth,p.b,alongX?depth:end-begin,p.color)
      }
    }
    if(abs(p.cs*p.sn)>1e-7) {
      diagonal(p,alongX,cut,write)
      continue
    }
    const u=alongX?p.x:p.z, v=alongX?p.z:p.x
    const wide=alongX===(abs(p.cs)>.5)
    const r=(wide?p.a:p.c)*.5
    write(u-r,u+r,v,wide?p.c:p.a)
  }
  if(m.far) {
    const distant=divide(make,m.far,alongX,cut,offsets)
    for(let i=0;i<2;i++)if(distant[i].parts.length) {
      halves[i].farAt=m.farAt
      halves[i].far=distant[i]
    }
  }
  return halves
}

// Existing cars on the swallowed deck go with it. Each surviving lane
// wraps at the new end of the deck rather than driving through the gap.
function lanes(e,taken,nx,nz,cut,half) {
  const midX=e.x+nx*cut, midZ=e.z+nz*cut
  const u=car=>(car.x-midX)*nx+(car.z-midZ)*nz
  const keep=[]
  for(const car of e.children||[]) {
    if(car.dead)continue
    if(u(car)>=0) { (taken.children??=[]).push(car);continue }
    keep.push(car)
    const update=car.update
    if(!update)continue
    const inset=min(half*.1,car.m.extent*car.scale), length=half-2*inset
    car.update=(o,t,dt,d)=>{
      update(o,t,dt,d)
      const at=u(o)
      const shift=-inset-(((-at-inset)%length+length)%length)-at
      o.x+=nx*shift
      o.z+=nz*shift
    }
  }
  if(e.children)e.children=keep
}

function split(e,b,alongX,sign) {
  const f=e.fracture, cut=alongX?b.x:b.z
  const quarter=(alongX?b.w:b.h)*.25, offsets=[cut-quarter,cut+quarter]
  const halves=divide(f.make,e.m,alongX,cut,offsets)
  if(e.m.lattice)for(const half of halves)half.lattice=true
  const sweep=f.bridge?(alongX?'x':'z'):'y'
  const first=sign>0?1:0, second=1-first
  const a=volume(halves[first],sweep), c=volume(halves[second],sweep)
  if(!a || !c)return null
  const fraction=a/(a+c)
  const size=f.whole*.5, gain=e.gain*8
  const ax=alongX?cos(e.ry):sin(e.ry), az=alongX?-sin(e.ry):cos(e.ry)
  const nx=ax*sign, nz=az*sign
  const removed=offsets[first]*e.scale, kept=offsets[second]*e.scale
  const taken={
    m:halves[first],size,gain:gain*fraction,x:e.x+removed*ax,z:e.z+removed*az,
    y:e.y,ry:e.ry,scale:e.scale,min:e.min,max:e.max,radius:0,
    name:f.bridge?e.name+' span':'Half of '+e.name,
    partial:true,dead:false,
  }
  if(f.bridge)lanes(e,taken,nx,nz,sign*cut*e.scale,quarter*2*e.scale)
  f.cut={nx,nz,reach:quarter*e.scale*.68,x:e.x,z:e.z,radius:e.m.extent*e.scale}
  e.m=halves[second]
  e.x+=kept*ax
  e.z+=kept*az
  e.size=size
  e.radius*=.5
  e.gain=gain*(1-fraction)
  f.locked=true
  return taken
}

// Called by the normal pickup loop. A temporary piece is eaten immediately,
// not inserted into any world lists. The original stays addressable by name.
export function fracture(w,e) {
  const f=e.fracture, p=w.player
  if(f.group) {
    if(p.d<e.size || (p.x-e.x)**2+(p.z-e.z)**2>(p.d*.5+e.radius)**2)return null
    for(const child of f.group) {
      if(!child.dead && (child.fracture.locked || p.d<child.fracture.whole))return null
    }
    return e
  }
  if(p.d<f.whole*.5)return null
  const dx=p.x-e.x,dz=p.z-e.z,r=p.d*.5
  const close=dx*dx+dz*dz<=(e.m.extent*e.scale+r)**2
  if(f.locked) {
    // A stationary player may grow into range of the second half. Release
    // only after crossing the seam or leaving the original footprint.
    const cut=f.cut
    if(dx*cut.nx+dz*cut.nz>cut.reach &&
      (p.x-cut.x)**2+(p.z-cut.z)**2<=(r+cut.radius)**2)return null
    f.locked=false
  }
  if(!close)return null
  const c=cos(e.ry),s=sin(e.ry)
  const x=(dx*c-dz*s)/e.scale,z=(dx*s+dz*c)/e.scale
  if(!touches(e.m,x,z,r/e.scale))return null
  if(f.cut || p.d>=f.whole)return e
  const b=bounds(e.m)
  const alongX=f.bridge ? b.w>b.h : abs(x-b.x)*b.h>abs(z-b.z)*b.w
  const u=alongX?x-b.x:z-b.z
  return split(e,b,alongX,u<0?-1:1)
}

// The Bay Bridge runs along local Z in the city and local X on the coast.
// Match the swallowed side in world space, then clip the destination model
// at its own scale instead of copying low-altitude geometry into the map.
export function transferFracture(from,to) {
  const cut=from?.fracture?.cut
  if(!cut || from.dead || !to?.fracture?.whole || to.dead || to.fracture.cut)return false
  const b=bounds(to.m), c=cos(to.ry), s=sin(to.ry)
  const x=cut.nx*c-cut.nz*s, z=cut.nx*s+cut.nz*c
  const alongX=to.fracture.bridge ? b.w>b.h : abs(x)>abs(z)
  const taken=split(to,b,alongX,(alongX?x:z)<0?-1:1)
  if(!taken)return false
  to.fracture.locked=from.fracture.locked
  return true
}
