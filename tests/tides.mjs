import assert from 'node:assert/strict'
import { World } from '../src/world.js'
import { atScale, locationName, survey } from '../src/stages.js'
import { degree, Globe } from '../src/globe.js'
import { horizon, tangent } from '../src/round.js'
import { fracture } from '../src/fracture.js'

// An isolated excavation below sea level stays dry. Breach the seawall
// and follow the rising surface across the trench, with the player still.
const field=new World(w=>{
  w.setup({groundY:-.028,tidal:true,ground:0x43889c})
  w.add(w.model().box(0,-.1,0,2,.2,2,0x7d8949),{terrain:'land',name:'Levee',size:20})
},.32,100)
const t=field.terrain
const tick=(w,n)=>{for(let j=0;j<n;j++)w.step(0,0,1/60)}
for(let i=0;i<=21;i++) {
  t.cuts.set(t.cellKey(i,0),{i,j:0,depth:2})
  t.tide.open(i,0,2+t.sea/t.pitch)
}
tick(field,61)
assert(!t.waterAt(.02,.02,.32),'Isolated hole flooded')
for(let i=22;i<=24;i++) {
  t.cuts.set(t.cellKey(i,0),{i,j:0,depth:2})
  t.tide.open(i,0,2+t.sea/t.pitch)
}
const mass=field.mass
tick(field,8)
assert(t.waterAt(.98,.02,.32) && !t.waterAt(.02,.02,.32))
const rising=t.floorAt(.98,.02,.32)
assert(rising<t.sea && rising>-.08)
tick(field,90)
assert.equal(t.floorAt(.02,.02,.32),t.sea)
assert.equal(field.mass,mass)
assert.equal(t.tide.moving.size,0)

// Keep diameter steady to distinguish the moving flood front and the
// shoreline beneath it from a change in voxel size during this crossing.
const bay=atScale(0), p=bay.player, g=bay.terrain
function locate(d,x,z) {
  Object.assign(p,{x,z,d,vx:0,vz:0})
  bay.mass=d**3
  bay.finished=false
  bay.started=false
  bay.step(0,0,0)
}
assert.equal(bay.food.filter(e=>e.name==='Golden Gate Bridge').length,1)
assert(bay.food.filter(e=>e.name==='Jetliner').length<=13)
assert(bay.offices.length>=11)
for(const site of bay.offices) {
  const {x,z,size}=site
  locate(size*.51,x,z)
  assert(!g.waterAt(x,z,p.d),site.name+' sits over the bay')
  assert.equal(locationName(bay,0),site.name.split(' · ')[0])
  assert(bay.food.some(e=>e.terrain && e.children?.includes(site)))
  const clone={...site,fracture:{...site.fracture}}
  assert(fracture(bay,clone)?.partial && !clone.dead)
}
const ring=bay.offices.find(e=>e.name==='Apple Park')
const google=bay.offices.find(e=>e.name==='Google Bay View')
const meta=bay.offices.find(e=>e.locality==='Menlo Park')
assert(meta.z<google.z && google.z<ring.z)
assert.equal(ring.locality,'Cupertino')
const neighborhoods=bay.food.filter(e=>e.subdivision && e.children)
assert(neighborhoods.length>350)
assert(neighborhoods.every(e=>!g.waterAt(e.x,e.z,1200)))
for(const d of [100,350,1200,4800]) {
  locate(d,30900,51500)
  assert(!bay.food.some(e=>e.name==='Farmland' && Math.hypot(e.x-p.x,e.z-p.z)<14000))
}
const block=neighborhoods.find(e=>e.z>48000 && e.name==='Residential Block')
const car=block.children.find(e=>e.update)
const home=block.children.find(e=>e.name==='Ranch House')
locate(home.size,home.x,home.z)
const start=[car.x,car.z]
tick(bay,12)
assert(Math.hypot(car.x-start[0],car.z-start[1])>10)
bay.collect()
assert(home.dead && !block.dead && !car.dead)
locate(block.size,block.x,block.z)
bay.collect()
assert(block.dead && block.children.every(e=>e.dead))
console.log(neighborhoods.length,'suburban parcels, moving traffic, individual houses and grouped pickups passed.')
locate(510,-2500,-110)
assert(!g.waterAt(-600,-110,510))
let moving=0
for(let i=0;i<280;i++) {
  bay.step(i<183?1:0,0,1/60)
  moving=Math.max(moving,g.tide.moving.size)
  p.d=510
  bay.mass=p.d**3
}
assert(moving>30)
const connected=d=>{
  for(let x=-2550;x<=2010;x+=g.pitch) assert(g.waterAt(x,-110,d),'Blockage at '+x)
}
connected(510)
locate(2510,p.x,p.z)
const coast=atScale(1,bay)
assert.equal(coast,bay)
assert.equal(coast.terrain,g)
connected(2510)
let blend=0
for(let i=0;i<80;i++) {
  locate(43000+1700*i,p.x,p.z)
  survey(coast,1/60)
  const mix=coast.blend||0
  assert(mix>=blend && mix-blend<.027)
  blend=mix
}
assert.equal(blend,1)
assert.equal(coast.next,atScale(2,coast))
assert.equal(coast.pairs.length,16)
for(const [a,b] of coast.pairs) {
  assert.deepEqual([a.name,a.x,a.z,a.size,a.scale],[b.name,b.coast.x,b.coast.z,b.size,b.scale])
  assert.equal(a.m,b.m,a.name+' geometry changes under the camera')
}
console.log('South Bay sites, inland water, a Pacific-to-bay channel and continuous zoom passed.')

// At contact the atlas is already interactive. Over a stretch of empty
// sea the zoom must finish even at a constant diameter below 136.5 km.
const pacific=atScale(1)
const placeAt=(x,z)=>{
  Object.assign(pacific.player,{x,z,d:131000})
  pacific.mass=pacific.player.d**3
}
placeAt(0,0)
const tahoe=pacific.food.find(e=>e.name==='Lake Tahoe')
pacific.eat(tahoe)
survey(pacific,1/60)
assert(pacific.next.food.find(e=>e.name===tahoe.name).dead)
const target=pacific.next.food.find(e=>e.name==='Wine Country')
placeAt((target.geo.x/degree+122.41)*88000,(target.geo.z/degree+37.77)*111000)
pacific.started=true
let bites=0
pacific.onEat=(e,group,source)=>{
  if(e!==target) return
  assert.equal(source,pacific.next)
  bites++
}
survey(pacific,1/60)
assert(target.dead && pacific.mass>pacific.player.d**3)
survey(pacific,1/60)
assert.equal(bites,1)
placeAt(-1800000,900000)
for(let i=0;i<280 && !pacific.finished;i++) survey(pacific,1/60)
assert(pacific.finished)
assert.equal(pacific.blend,1)
const round=atScale(2,pacific)
assert(!round.finished)
const canyon=round.food.find(e=>e.name==='Grand Canyon')
Object.assign(round.player,{x:canyon.geo.x,z:canyon.geo.z,d:canyon.size})
round.mass=canyon.size**3
round.step(0,0,1/60)
assert(canyon.dead && !round.finished)
console.log('Atlas pickup during zoom and crossing open water at constant size passed.')

// Compare the visible motion of a point left behind against held screen
// input. Testing only longitude would miss the inversion beyond a pole.
for (const sign of [-1,1]) {
  const g=new Globe({entities:[]})
  const player={x:degree*17,z:sign*degree*88,d:240000}
  const w={globe:g,player}
  for(const [dx,dz] of [[0,sign],[0,sign],[0,sign],[1,0],[-1,0],
    [1,sign],[1,0],[0,-sign],[-1,-sign],[0,-sign]]) {
    const {x,z}=player
    g.move(player,dx*degree,dz*degree)
    const f=tangent(horizon(w),x,z)
    assert(Math.abs(f[9]*player.d/degree+dx)<.001,'East/west reversed at pole')
    assert(Math.abs(f[11]*player.d/degree+dz)<.001,'North/south reversed at pole')
  }
}
console.log('Screen-space steering across both poles and back passed.')
