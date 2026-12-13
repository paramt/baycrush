// Landmark recipes share the same runtime voxelizer and pickup registration
// as the release build. No renderer or browser is needed to check them.
import assert from 'node:assert/strict'
import { western, globalCities } from '../src/destinations.js'
import { World } from '../src/world.js'
import { coast, atlas } from '../src/planet.js'
import { land } from '../src/planet-map.js'
import { degree } from '../src/globe.js'
import { voxelModel } from '../src/voxel-model.js'

const sample=n=>(Math.floor(n/1.5)+.5)*1.5
for (const [builder,sites,start,end] of [[coast,western,2500,175000],[atlas,globalCities,175000,2200000]]) {
  const w=new World(builder,start,end)
  const models={}, geographic=sites===globalCities
  const entries=sites(w,models)
  const names=new Set(entries.map(([name])=>name))
  const art=new Set()
  const places=[]
  assert.equal(entries.length,names.size)
  assert(entries.length>=(geographic?35:8))
  for(const [name,key,x,z,d] of entries) {
    const m=models[key], parts=voxelModel(m,240).parts
    assert(m.extent>.33 && m.extent<.87 && m.top>.18,name+' silhouette')
    assert(parts.length>12 && parts.length<900,name+' voxel count')
    const colors=new Set()
    for(const p of parts) {
      assert([p.x,p.y,p.z,p.a,p.b,p.c,p.color].every(Number.isFinite))
      assert(Math.min(p.a,p.b,p.c)>0)
      colors.add(p.color)
    }
    assert(colors.size>=4,name+' materials')
    art.add(JSON.stringify(m.parts))
    const found=w.food.filter(e=>!e.terrain && name===e.name)
    assert.equal(found.length,1,name+' must be registered once')
    const e=found[0]
    assert(e.size===d*1000 && !e.hidden && e.size<=end,name+' pickup diameter')
    assert(w.entities.some(region=>region.terrain && region.children?.includes(e)),name+' terrain ownership')
    if(geographic) {
      assert(land(x,z) && land(sample(x),sample(z)),name+' centre must be on charted land')
      assert(Math.abs(e.geo.x-x*degree)<1 && Math.abs(e.geo.z+z*degree)<1,name+' longitude and latitude')
    }
    for(const other of places) {
      const distance=geographic?Math.sqrt(w.globe.distanceSquared(e,other)):Math.hypot(e.x-other.x,e.z-other.z)
      assert(distance>(e.size+other.size)*.47,name+' overlaps '+other.name)
    }
    places.push(e)
  }
  assert(art.size>=entries.length*.88,'too many identical skylines')
  const target=places.find(e=>e.name===(geographic?'New York':'Yosemite'))
  const p=w.player
  p.x=target.geo?.x??target.x; p.z=target.geo?.z??target.z
  p.d=target.size*.75; w.mass=p.d**3
  w.started=true
  w.step(0,0,0)
  assert(!target.dead,target.name+' eaten too early')
  p.d=target.size; w.mass=p.d**3
  w.step(0,0,0)
  assert(target.dead,target.name+' not collected')
  console.log(entries.length,geographic?'atlas cities':'Western landmarks','checked')
}
