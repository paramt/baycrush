import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { city } from '../src/city.js'
import { coast } from '../src/planet.js'
import { installFractures, transferFracture } from '../src/fracture.js'

function close(a,b) {
  assert(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),a+' != '+b)
}
function at(e,x,z) {
  return {x:e.x+(x*Math.cos(e.ry)+z*Math.sin(e.ry))*e.scale,
    z:e.z+(z*Math.cos(e.ry)-x*Math.sin(e.ry))*e.scale}
}
function aim(w,e,x,z,d) {
  Object.assign(w.player,at(e,x,z),{d})
  w.mass=d**3
  w.started=true
  w.step(0,0,0)
}
function quiet(build=()=>{}) {
  const w=new World(world=>{world.setup({ground:null});build(world)},4,Infinity)
  w.bites=[]
  w.onEat=(e,group)=>{
    assert(e.dead && e.size<=w.player.d)
    w.bites.push({e,group})
  }
  return w
}
function isolate(e) {
  // Real assets and collision code with unrelated pickups out of the way.
  const w=quiet()
  w.food.push(e)
  w.entities.push(e)
  for(const child of e.children||[])if(child.update)w.movers.push(child)
  return w
}
function partVolume(m) {
  return m.parts.reduce((total,p)=>total+p.a*p.b*p.c,0)
}

// Overlapping windows, extra volume on one side, model scale, rotation,
// and overlapping parents with lower pickup thresholds than the tower.
{
  let tower,row,block
  const w=quiet(world=>{
    const m=world.model().box(0,10,0,20,20,10,0x765243)
      .box(5,10,0,10,20,10,0x708397)
      .box(5,25,0,10,10,10,0x445977)
    m.far=world.model().box(0,10,0,20,20,10,0x765243)
    m.farAt=61
    tower=world.add(m,{name:'Office Tower',x:7,z:-4,size:80,scale:2,ry:.713,gain:2.8})
    row=world.add(world.model(),{size:25,radius:100,children:[tower]})
    block=world.add(world.model(),{size:32,radius:100,children:[tower,row]})
    installFractures(world,0)
  })
  const next=at(tower,-5,0)
  aim(w,tower,11,0,39.99)
  assert.equal(w.count,0)
  aim(w,tower,11,0,40)
  assert.equal(w.count,1)
  const first=w.bites[0].e
  assert(first.partial && !tower.dead)
  close(w.mass,40**3+.65*2.8*80**3*.6)
  close(first.m.far.parts[0].a,10)
  close(tower.m.far.parts[0].a,10)
  close(tower.x,next.x)
  close(tower.z,next.z)
  for(let i=0;i<120;i++)w.step(0,0,1/60)
  assert(w.player.d>80 && !tower.dead && !row.dead && !block.dead)
  aim(w,tower,0,0,40)
  assert(tower.dead && row.dead && block.dead)
  assert.equal(w.bites[1].e,tower)
  close(tower.gain*tower.size**3,2.8*80**3*.4)
}

function build(fn,region) {
  return new World(w=>{fn(w);installFractures(w,region)},region?2500:4,Infinity)
}
const sf=build(city,0), ca=build(coast,1)
function find(w,name) {
  const e=w.food.find(o=>o.name===name && o.fracture?.whole)
  assert(e,name+' missing')
  return e
}
for(const [name,side,half] of [['Golden Gate Bridge',1,522],['Bay Bridge',-1,522],['East Span',1,683]]) {
  const e=find(sf,name), original={...e}, w=isolate(e)
  const d=e.size*.5
  // The broad-phase circle alone must not swallow an empty corner.
  aim(w,e,d*.5+70,0,d)
  aim(w,e,0,side*half,d-.01)
  assert.equal(w.count,0)
  aim(w,e,0,side*half,d)
  assert.equal(w.count,1)
  assert(!e.dead && e.fracture.locked)
  const first=w.bites[0].e
  assert(first.partial && !first.signature)
  close(e.size,d)
  close(partVolume(first.m)+partVolume(e.m),partVolume(original.m))
  const axis=o=>((o.x-original.x)*Math.sin(e.ry)+(o.z-original.z)*Math.cos(e.ry))*side
  for(const p of first.m.parts)assert(axis(first)+side*p.z-p.c*.5>=-1e-7)
  for(const p of e.m.parts)assert(axis(e)+side*p.z+p.c*.5<=1e-7)
  assert(e.children.length && first.children.length)
  assert(first.children.every(car=>car.dead))
  // The north and south tower trim differ slightly in actual volume.
  if(name!=='East Span')assert(Math.abs(first.gain/original.gain/8-.5)<1e-5)
  for(let i=0;i<160;i++) {
    w.step(0,0,.17)
    for(const car of e.children)assert(axis(car)<0 && axis(car)>-half)
  }
  assert(!e.dead && w.count===1,'Stationary growth collected '+name)
  if(name!=='East Span') {
    const dest=find(ca,name), old={...dest}
    assert(transferFracture(e,dest))
    assert(!transferFracture(e,dest))
    assert((dest.x-old.x)*e.fracture.cut.nx+(dest.z-old.z)*e.fracture.cut.nz<0)
    close(dest.size,old.size*.5)
    const other=isolate(dest)
    aim(other,dest,0,0,dest.size)
    assert(dest.dead)
  }
  Object.assign(w.player,{x:e.x,z:e.z})
  w.step(0,0,0)
  assert(e.dead && w.count===2 && e.children.every(car=>car.dead))
  close(w.mass,d**3+.65*original.gain*original.size**3)
}

// Both axes and both sides of the local footprint. The sum of all box
// volumes and the palette should survive the cut, even on diagonal trim.
for(const [i,name] of ['Salesforce Tower','Transamerica Pyramid','Coit Tower','Ferry Building',
  'Oracle Park','City Hall','Conservatory','Palace of Fine Arts','Sutro Tower','Apartment House',
  'Office Tower','Alcatraz','Warehouse','Pier 39'].entries()) {
  const e=find(sf,name), w=isolate(e), original={...e}
  const side=i%2?1:-1
  const x=i%4<2?side*2:0, z=x?0:side*2
  aim(w,e,x,z,e.size*.5)
  assert(!e.dead && w.count===1,name)
  const bite=w.bites[0].e
  close(partVolume(bite.m)+partVolume(e.m),partVolume(original.m))
  const pieces=[...bite.m.parts,...e.m.parts]
  assert.deepEqual(new Set(pieces.map(p=>p.color)),new Set(original.m.parts.map(p=>p.color)))
  assert(pieces.every(p=>p.a>0 && p.b>0 && p.c>0))
  assert((bite.x-e.x)**2+(bite.z-e.z)**2>0)
  w.step(0,0,.5)
  w.step(0,0,.5)
  assert(!e.dead)
  Object.assign(w.player,{x:e.x,z:e.z})
  w.step(0,0,0)
  assert(e.dead && w.count===2)
  close(w.mass,(original.size*.5)**3+.65*original.gain*original.size**3)
}

// An intact crossing remains available in one bite at its normal size.
{
  const e=find(build(city,0),'Golden Gate Bridge'), w=isolate(e)
  aim(w,e,0,-518,e.size)
  assert(e.dead && w.count===1 && !w.finished && !e.fracture.cut)
}
{
  const e=find(ca,'San Francisco'), w=isolate(e)
  aim(w,e,-.35,0,e.size*.5)
  assert(!e.dead && w.count===1)
  aim(w,e,0,0,e.size)
  assert(e.dead && w.count===2)
}
console.log('Fractures verified across city structures, bridges and the coastal map.')
