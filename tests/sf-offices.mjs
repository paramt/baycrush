import assert from 'node:assert/strict'
import { city } from '../src/city.js'
import { World } from '../src/world.js'
import { installFractures, fracture } from '../src/fracture.js'
import { voxelModel } from '../src/voxel-model.js'

const w=new World(city,4,2500)
installFractures(w,0)
const sites=[
  ['Salesforce Tower',12,-5],
  ['Salesforce Park',12,-4],
  ['Anthropic',11,-3],
  ['LinkedIn',10,-2],
  ['Google Hills Plaza',14,-3],
  ['Airbnb',7,3],
  ['Adobe',8,4],
  ['OpenAI',12,7],
  ['OpenAI Waterfront',13,7],
  ['Uber',12,8],
  ['Chase Center',13,8],
]
let near=0,far=0
for(const [name,i,j] of sites) {
  const x=92*i, z=74*j
  const block=w.food.find(e=>e.terrain==='block' && e.x===x && e.z===z)
  assert(block && block.name!=='Market Street',name+' must stay off Market')
  const [e,...overlap]=block.children.filter(child=>!child.terrain)
  assert.equal(e.name,name)
  assert.equal(overlap.length,0,'Generic buildings overlap '+name)
  assert(e.breakable && e.fracture && block.fracture.group.has(e))
  assert.equal(w.food.filter(item=>item.name===name).length,1)
  assert(block.size>e.size && e.size>0 && e.m.far)
  assert.equal(w.height(e.x,e.z),0)
  assert(!w.terrain.waterAt(e.x,e.z,4))
  const {m}=e
  assert(m.parts.length>60 && m.parts.length>m.far.parts.length)
  assert(Math.abs(m.top-m.far.top)<8,name+' changed height at distance')
  for(const model of [m,m.far]) {
    const seen=new Set()
    for(const p of model.parts) {
      assert(Number.isFinite(p.a+p.b+p.c+p.x+p.y+p.z))
      assert(p.a>0 && p.b>0 && p.c>0 && p.y-p.b*.5>=-.01)
      // Half-widths of the pavement. A clear margin for car lanes remains.
      assert(Math.abs(p.x)+p.a*.5<=39,name+' extends into a north/south street')
      assert(Math.abs(p.z)+p.c*.5<=30,name+' extends into an east/west street')
      const id=[p.x,p.y,p.z,p.a,p.b,p.c].join('/')
      assert(!seen.has(id),name+' duplicate '+id)
      seen.add(id)
    }
  }
  near+=voxelModel(m,220).parts.length
  far+=m.far.parts.length

  for(const [u,v] of [[5,0],[0,-5]]) {
    // Test both directions on independent copies of the original geometry.
    const item={...e,fracture:{...e.fracture}}
    const p=w.player
    Object.assign(p,{x:e.x+u,z:e.z+v,d:e.size*.49})
    assert.equal(fracture(w,item),null)
    p.d=e.size*.5
    const bite=fracture(w,item)
    assert(bite?.partial,name+' missing half')
    assert((bite.x-item.x)*u+(bite.z-item.z)*v>0)
    assert(item.m.parts.length && item.m.far?.parts.length)
    assert.equal(fracture(w,item),null)
    Object.assign(p,{x:item.x,z:item.z})
    assert.equal(fracture(w,item),item)
    assert(Math.abs(bite.gain*bite.size**3+item.gain*item.size**3-e.gain*e.size**3)<1e-7)
  }
}

// Pierpoint Lane stays open below two high-level pedestrian bridges.
const lane=w.food.find(e=>e.name==='OpenAI').m.parts.filter(p=>Math.abs(p.z)<p.c*.5)
assert(lane.length && lane.every(p=>p.y-p.b*.5>8))
assert(lane.some(p=>p.x<0) && lane.some(p=>p.x>0))
const third=w.movers.filter(e=>Math.abs(Math.abs(e.x-11.5*92)-2.21)<.01 && e.z>74*5.5)
assert(third.length>=6 && third.every(e=>!e.hidden))
assert(near<10000 && far<300)
console.log(sites.length+' SF sites verified, '+near+' close-up cuboids, '+far+' distant cuboids.')
