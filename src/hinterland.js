import { models } from './planet-models.js'
import { land } from './planet-map.js'
import { valleyBounds } from './south-bay.js'

// A sparse extension around each authored map. World coordinates are metres.
// Parcels and their occupants have different spatial frequencies, so distant
// farmland stays continuous while the player climbs through the size ranges.
const {floor,round,sin,cos,abs,min,max,log2,PI} = Math
const km=1000
const original=0, ocean=1, beach=2, scrub=3, meadow=4, fields=5, forest=6, suburb=7, ridge=8, ice=9
const colors=[
  [],[],[0xe7cc95,0xeac38e,0xf0d49d],[0xc99865,0xd8ad6f,0xe0ba78],
  [0x94bb6b,0x8db364,0x9bbf71],[0xabbe61,0xd3b863,0xb8c96c],
  [0x55935b,0x5e9b65,0x579968],[0x9caa7c,0xb0b68b,0xa6ac7f],
  [0x8f9d7d,0x95a089,0x99a47e],[0xd1e1e1,0xc4dbe2,0xe8efec],
]
const place=['','','Sand Dunes','Badlands','Meadow','Farmland','Woodland','Hillside Town','Foothills','Ice Shelf']
function random(i,j,salt) {
  let n=Math.imul(i,0x2c1b3c6d)^Math.imul(j,0x297a2d39)^Math.imul(salt,0x58f38ded)
  n=Math.imul(n^n>>>16,0x7feb352d)
  n=Math.imul(n^n>>>15,0x846ca68b)
  return ((n^n>>>16)>>>0)/4294967296
}
const key=(i,j,side)=>side+'/'+i+'/'+j
const lerp=(a,b,t)=>a+(b-a)*max(0,min(1,t))

// Independent recipe seed: crossing a stream boundary never changes the
// random sequence used by the city, traffic or response.
function scenery(w) {
  let sequence=0
  const m=()=>w.model()
  const art=models({model:m, random:()=>random(295,++sequence,15)})
  art.pine=m().box(0,.26,0,.13,.52,.13,0x855c3a)
  for(let j=0;j<4;j++){
    const r=.69-j*.133
    art.pine.box(0,.43+j*.23,0,r,.31,r,j%2 ? 0x467e4a:0x2d694b)
      .box(0,.57+j*.23,0,r*.71,.16,r*.71,0x549157)
  }
  art.barn=m().box(-.09,.17,0,.56,.34,.67,0xad4d35)
    .box(-.09,.36,0,.65,.08,.76,0x574943).box(-.09,.43,0,.49,.08,.76,0x67544d)
    .box(-.09,.51,0,.32,.09,.76,0x8b6f60).box(-.09,.59,0,.16,.08,.76,0x8b6f60)
    .box(-.09,.16,.344,.29,.32,.025,0xffebc7).box(-.09,.13,.361,.23,.26,.031,0x6d382d)
    .box(.33,.27,-.2,.19,.54,.21,0xe8dcc1).box(.33,.56,-.2,.23,.08,.25,0x865342)
    .box(.33,.63,-.2,.14,.07,.16,0x925844)
  art.hut=m().box(0,.18,0,.81,.36,.66,0xcda26d)
    .box(0,.38,0,.94,.12,.74,0x61574e).box(0,.5,0,.68,.14,.74,0x776258)
    .box(0,.61,0,.36,.11,.74,0x725548).box(-.25,.15,.34,.17,.29,.05,0x673f2f)
    .box(.17,.21,.34,.24,.16,.05,0x406272).box(.23,.55,-.18,.14,.41,.12,0xa55941)
  art.cistern=m().box(0,.13,0,.45,.26,.44,0x5a5658)
    .box(0,.32,0,.74,.14,.73,0x614841).box(0,.52,0,.71,.28,.7,0xa17354)
    .box(0,.68,0,.74,.071,.73,0x6e5449).box(0,.74,0,.64,.053,.63,0x8d958d)
    .box(0,.79,0,.42,.047,.41,0xb2b9a9)
  art.grove=m()
  for(let i=0;i<5;i++){
    const x=.29*sin(i*2.38),z=.32*cos(i*2.38),h=.18+.16*random(91,27,i)
    art.grove.box(x,.12,z,.08,.24,.08,0x6f492d)
      .box(x,h,z,.32,.23,.27,0x427052).box(x-.02,h+.14,z,.22,.12,.19,0x619252)
  }
  art.bluff=m()
  for(let j=0;j<6;j++){
    const a=2.4*j, r=j*.065, h=.25+.24*cos(a*1.43)
    const x=cos(a)*r,z=sin(a)*r
    art.bluff.box(x,h*.5,z,.37,h,.35,0x7c7463)
      .box(x,h,z,.32,.13,.28,0xb6a27c).box(x,h+.09,z,.24,.08,.24,0x829553)
  }
  art.buoy=m().box(0,.09,0,.78,.21,.72,0xaf4b35)
    .box(0,.24,0,.58,.19,.53,0xefac44).box(0,.42,0,.36,.18,.33,0xe16a38)
    .box(0,.68,0,.14,.45,.12,0xf2e8ca).box(0,.92,0,.24,.18,.2,0x354653)
    .box(0,1.05,0,.16,.14,.15,0xffcd48)
  art.kelp=m()
  for(let j=0;j<8;j++){
    const x=.27*cos(j*2.4),z=.31*sin(j*2.4)
    art.kelp.box(x,.021,z,.31,.058,.14,j%2 ? 0x598861:0x386859)
      .box(x+.08,.05,z-.045,.079,.068,.068,0xd29a51)
  }
  art.whale=m().box(0,.046,0,.84,.18,.33,0x344d62)
    .box(.05,.14,0,.52,.11,.28,0x486075).box(.38,.083,0,.23,.14,.27,0x354d62)
    .box(-.36,.16,0,.08,.19,.09,0x364c5c).box(-.5,.08,0,.25,.12,.13,0x324d62)
    .box(-.61,.13,0,.14,.08,.38,0x354e61).box(.24,.29,0,.035,.25,.038,0xdceeed)
    .box(.215,.429,0,.12,.056,.067,0xd2ecf0)
  for(const s of [-1,1]){
    art.whale.box(.29,.105,s*.16,.12,.06,.07,0xf2f3dc)
      .box(-.06,.036,s*.195,.42,.036,.063,0xb9d9d9)
  }
  art.reef=m()
  for(let i=0;i<12;i++){
    const a=i*.535, x=cos(a)*.37,z=sin(a)*.31
    art.reef.box(x,.012,z,.25,.046,.2,i%2 ? 0x61b6b2:0x6bbfc1)
    if(i>1 && i<10)art.reef.box(x,.051,z,.17,.077,.14,i%3 ? 0xe5d5a6:0x86b370)
  }
  art.foam=m().box(0,.003,0,.87,.012,.053,0xafe1e0)
    .box(.17,.009,-.075,.39,.019,.082,0x7cc6cd)
    .box(-.31,.012,.097,.21,.017,.055,0xe1ebda)
  return art
}

// Beyond the Coast view's own surveyed strips, segue into the same map used
// on the globe. Keep the two ends of the drawn shoreline at their exact x.
function continental(x,z) {
  if(z>=-2304 && z<2304 && x<2600 && x> -1000) return original
  const east=x>=2600, south=z>=2304, north=z< -2304
  if(!east && !north && !south && x> -4100) return ocean
  const lon=((x/88-122.43+180)%360+360)%360-180
  const lat=37.77-z/111
  if(lat>78 || lat< -71) return ice
  if(!east && abs(z)<2970 && abs(z)>=2304 && x> -2200) {
    const shore=north ? lerp(-434,-1820,(-2304-z)/666) : lerp(1340,2450,(z-2304)/666)
    if(x<shore)return ocean
    if(x<shore+37)return beach
  } else if(!land(lon,lat) && !(east && x<2780 && abs(z)<2304))return ocean
  const climate=sin(x*.009+z*.006)+cos(x*.016-z*.003)+sin(z*.024)
  if(abs(lat)>65)return ice
  if(abs(lat)>51)return climate>.8 ? ridge:forest
  if(lat>14 && lat<33 && x>0 && x<3600)return climate>1.1 ? ridge:scrub
  if(climate>1.56)return ridge
  if(climate>.62)return forest
  if(climate< -1.56)return suburb
  return climate< -.52 ? fields:meadow
}

// The Bay model is approximately one third scale. Preserve its six closest
// landmasses and extend both sides of the bay into winding terraces.
function bayCountry(x,z,east) {
  const wrinkle=94*sin(z*.0027)+55*cos(z*.0051)
  if(z>=-4340 && z<4079) {
    // The hand-modelled East Bay ends at a different x for each 230 m band.
    let edge
    if(z>=-2640 && z<1960)edge=east[floor((z+2640)/230)]??4100
    else if(z< -2640)edge=3100+.26*(z+2640)+wrinkle
    else edge=3730-.18*(z-1960)+wrinkle
    if(x<edge){
      if(z< -2040 && x> -4610)return original
      return x< -2530 ? ocean:original
    }
  } else {
    const north=z<0
    const v=north ? -4340-z : z-4079
    const west=(north ? -4420-.33*v : -2340+.21*v)+wrinkle+161*sin(v*.00067)
    if(x<west)return ocean
    if(x<west+78)return beach
    // San Pablo Bay narrows to the delta. South Bay tapers toward the
    // Santa Clara Valley. The islands and channels are part of the sea.
    const left=north ? -1090+.32*v+130*sin(z*.00167) : -130+.39*v
    const right=north ? 2680-.29*v+wrinkle : 3380-.086*v+wrinkle
    if(x>left && x<right)return ocean
    if(abs(x-left)<48 || abs(x-right)<48)return beach
  }
  const hills=sin(.0019*x-.00048*z)+.66*cos(.00205*z)+.39*sin(.0045*x+.00278*z)
  if(x>5450 && x<9950 && abs(z)<9200)return hills>.18 ? forest:ridge
  if(z< -4300 && x<400)return hills>1 ? ridge:forest
  if(hills>1.45)return ridge
  if(hills>.42)return forest
  if(hills< -1.24)return fields
  return hills< -.36 ? meadow:suburb
}

function dryArt(zone, size, local, value) {
  if(local && size<10) {
    return value<.25 ? ['bluff','Boulders'] : ['pine','Pine']
  }
  if(local && size<45) {
    if(zone===suburb || zone===fields)return value<.63 ? ['hut','Cottage']:['barn','Barn']
    return value<.32 ? ['pine','Redwood'] : value<.68 ? ['grove','Cypress Grove']:['bluff','Outcrop']
  }
  if(zone===ice)return ['mountain','Ice Field']
  if(zone===beach)return ['bluff','Sea Cliffs']
  if(zone===ridge)return value<.66 ? ['mountain','Mountain Range'] : ['forest','Forest']
  if(zone===forest)return value<.77 ? ['forest','Redwood Grove']:['bluff','Outcrop']
  if(zone===fields)return value<.77 ? ['vineyard','Vineyard']:['barn','Dairy Farm']
  if(zone===suburb)return value<.81 ? ['town','Town']:['metro','City']
  if(zone===scrub)return value<.75 ? ['mesa','Desert Mesa']:['bluff','Sandstone']
  return value<.47 ? ['vineyard','Farmland']:value<.66 ? ['town','Village']:['grove','Grove']
}

function waterArt(size,local,f) {
  if(f<.4)return ['foam','Whitecap']
  if(local && size<7)return f<.72 ? ['kelp','Giant Kelp']:['buoy','Channel Buoy']
  if(local && size<42)return f<.48 ? ['whale','Whale']:f<.76 ? ['kelp','Kelp Bed']:['bluff','Sea Stack']
  if(f<.52)return ['reef','Reef']
  if(f<.53 && local && size<175)return ['lighthouse','Lighthouse']
  if(f<.63)return ['island','Islet']
  if(f<.76)return ['bluff','Sea Stack']
  return ['fog','Fog Bank']
}

export class Hinterland {
  tiles=new Map()
  props=new Map()
  empty=new Set()
  split=new Set()
  constructor(w,region) {
    this.local=region===0
    this.coastal=w.coastal
    this.base=this.local && !this.coastal ? 256 : 96000
    this.offset=this.local && !this.coastal ? 0 : 2600000
    this.sea=w.groundY
    this.art=scenery(w)
    this.east=[]
    const previous=w.height
    this.outlines=[]
    if(this.local) {
      const names=new Set(['East Bay','Marin Headlands','Daly City','Angel Island','Treasure Island'])
      for(const e of w.entities)if(names.has(e.name)) {
        const bands=[]
        for(const p of e.m.parts)if(p.y<0 && p.c===230) {
          const edge=e.x+p.x+p.a*.5
          bands.push([e.x+p.x-p.a*.5,edge])
          if(e.name==='East Bay')this.east.push(edge-118)
          if(bands.length===1)this.outlines.push({start:e.z+p.z-115,bands,e})
        }
      }
    }
    w.height=(x,z)=>{
      if (this.coastal && (Math.abs(x)>2450 || z>2469 || z< -1300)) {
        return w.terrain?.surfaceAt(x,z,w.player.d) ?? 0
      }
      const h=this.surface(x,z)
      if(h!==undefined)return h
      // Hills, rooftops and beaches in the hand-drawn bands are higher
      // than sea level. Their rasterized surface already holds that relief.
      if(this.local && w.terrain && this.bandAt(x,z))return w.terrain.surfaceAt(x,z,w.player.d)
      return previous(x,z)
    }
  }

  bandAt(x,z) {
    if(x<1700 && z>=-2040 && z<2469)return
    for(const {start,bands,e} of this.outlines) {
      const band=bands[floor((z-start)/230)]
      if(band && x>=band[0] && x<band[1])return e
    }
  }

  zone(x,z) {
    return this.local && !this.coastal ? bayCountry(x,z,this.east) : continental(x/km,z/km)
  }

  // Undefined denotes territory owned by the original builders. This query
  // deliberately does not create tiles for route planning or distant traffic.
  landAt(x,z) {
    const y=this.surface(x,z)
    return y===undefined ? undefined : y!==this.sea
  }

  surface(x,z) {
    const zone=this.zone(x,z)
    if(zone===original)return undefined
    if(zone===ocean)return this.sea
    const t=this.owner(x,z)
    if(t){
      if(!t.e || t.e.dead)return this.sea
      const i=floor((x-t.x)/t.step),j=floor((z-t.z)/t.step)
      return t.tops[i+j*4]??this.sea
    }
    if(this.gone(x,z,this.base))return this.sea
    return this.height(zone,x,z)
  }

  gone(x,z,side) {
    if(!this.empty.size)return false
    for(let s=side;s<=this.base*32;s*=2) {
      if(this.empty.has(key(floor((x-this.offset)/s),floor(z/s),s)))return true
    }
    return false
  }

  height(zone,x,z) {
    if(!this.local || zone===beach)return 0
    const relief=zone===ridge?31:zone===forest?19:zone===suburb?3:6
    return round(relief*(.99+.51*sin(x*.0018)+.48*cos(z*.0025)))
  }

  owner(x,z) {
    for(let side=this.side;side>=this.base;side/=2) {
      const t=this.tiles.get(key(floor((x-this.offset)/side),floor(z/side),side))
      if(t)return t
    }
  }

  // A cleared parcel forces its ancestors to retain their child boundaries.
  // Zooming out therefore cannot fill an already eaten piece of coastline.
  clear(t) {
    this.empty.add(t.id)
    let i=t.i, j=t.j
    for(let n=t.side*2;n<=this.base*32;n*=2) {
      i=floor(i/2);j=floor(j/2)
      this.split.add(key(i,j,n))
    }
  }

  parcel(w,i,j,side,next) {
    const id=key(i,j,side)
    if(side>this.base && this.split.has(id)){
      for(let v=0;v<2;v++)for(let u=0;u<2;u++)this.parcel(w,2*i+u,2*j+v,side/2,next)
      return
    }
    const existing=this.tiles.get(id)
    if(existing) { next.set(id,existing);return }
    const x=this.offset+i*side,z=j*side,step=side/4
    const t={id,i,j,x,z,side,step,tops:[]}
    next.set(id,t)
    if(this.gone(x,z,side))return
    const cells=[],m=w.model()
    let mass=0, biome=meadow
    for(let v=0;v<4;v++)for(let u=0;u<4;u++) {
      const cx=x+(u+.5)*step, cz=z+(v+.5)*step
      const zone=this.zone(cx,cz)
      if(zone===original || zone===ocean)continue
      const y=this.height(zone,cx,cz)
      const n=random(i*4+u,j*4+v,775)
      const rgb=colors[zone][floor(n*3)]
      t.tops[v*4+u]=y
      cells.push([u,v,zone,y,rgb])
      if(mass++===0 || (u===2 && v===2))biome=zone
    }
    if(!mass)return
    // At a boundary, refine the parcel before rasterization to keep the
    // authored landmark edges and preserve thin beaches through camera turns.
    if(side>this.base && mass<16) {
      next.delete(id)
      for(let v=0;v<2;v++)for(let u=0;u<2;u++)this.parcel(w,2*i+u,2*j+v,side/2,next)
      return
    }
    for(const [u,v,zone,y,rgb] of cells) {
      const px=(u-1.5)*step,pz=(v-1.5)*step
      m.box(px,(y+this.sea)/2,pz,step,y-this.sea,step,rgb)
      if(zone===suburb || zone===fields) {
        const paving=zone===suburb ? 0x60677a:0xe1bf88
        const dy=this.local ? .04:4
        m.box(px-step*.43,y,pz,step*.087,dy,step,paving)
        if(zone===suburb)m.box(px,y,pz+step*.43,step,dy,step*.087,paving)
      }
    }
    const size=side*(.49+.17*random(i,j,72))*max(.43,Math.sqrt(mass/16))
    t.e=w.add(m,{x:x+side/2,z:z+side/2,size,radius:.18*size,terrain:'land',name:place[biome],
      children:[],gain:.17})
    w.terrain.addSource(t.e)
    t.size=size
  }

  objects(w,x,z,d,spacing) {
    const next=new Map()
    const width=d*11.5
    for(let layer=0;layer<3;layer++){
      const pitch=spacing*2**layer
      const left=floor((x-width)/pitch), right=floor((x+width)/pitch)
      const near=floor((z-width)/pitch), far=floor((z+width)/pitch)
      for(let j=near;j<=far;j++)for(let i=left;i<=right;i++) {
        const hue=random(i,j,pitch)
        if(hue>(layer===2 ? .32:.54))continue
        const u=(i+.24+.52*random(i,j,pitch+1))*pitch
        const v=(j+.24+.52*random(i,j,pitch+2))*pitch
        let zone=this.zone(u,v)
        const size=pitch*(.31+.296*random(i,j,pitch+4))
        const outer=this.coastal && zone===original && (abs(u)>4400 || v< -4340 || v>=4079)
        if(outer){
          if(d>2900 || hue>.25 || max(abs(u-x),abs(v-z))>7*d)continue
          if(w.offices?.some(o=>Math.abs(u-o.x)+Math.abs(v-o.z)<o.scale+size*.58))continue
          if(w.terrain.waterAt(u,v,d)) zone=ocean
          else if(size>48 && valleyBounds(u,v,size*.5))continue
        } else if(zone===original){
          // Only decorate the otherwise empty outer terraces. The houses
          // and streets inside San Francisco already have their own props.
          if(!this.local || d>94 || hue>.21 || size>46 || max(abs(u-x),abs(v-z))>8.5*d)continue
          const band=this.bandAt(u,v)
          if(!band || band.dead)continue
        }
        const code='p'+key(i,j,pitch)
        if(this.empty.has(code))continue
        const prior=this.props.get(code)
        if(prior?.dead){ this.empty.add(code); continue }
        if(zone===original && prior?.pitch===w.terrain.pitch){
          next.set(code,prior)
          continue
        }
        const owner=zone>=beach ? this.owner(u,v):null
        const value=random(i,j,pitch+3)
        let h,art
        if(zone===original) {
          h=w.terrain.surfaceAt(u,v,d)
          if(h<=0 && !outer)continue
          const grassy=w.terrain.kindAt(u,v,d)==='grass'
          // The wooded slopes on either side of the valley lie inside
          // the same view as the first and last streets of the suburbs.
          const biome=outer && valleyBounds(u,v,12000) ? forest : grassy?meadow:suburb
          art=outer && size>48 ? dryArt(biome,size,true,value)
            : grassy ? dryArt(forest,min(size,40),true,value)
            : value<.68 ? ['cistern','Water Tower']:['hut','Rooftop Shed']
        } else if(zone===ocean) {
          h=this.sea
          art=waterArt(size,this.local,value)
        } else {
          h=this.surface(u,v)
          if(!owner?.e || h===this.sea)continue
          art=dryArt(zone,size,this.local,value)
        }
        const [type,name]=art
        const model=this.art[type]
        const y=type==='fog'?h+.43*size:h
        const angle=(type==='foam' ? .17:type==='town'||type==='metro'?0:2*PI)*random(i,j,pitch+5)
        const gain=type==='foam' ? .035:zone===ocean ? .31:.49
        const e=prior||w.add(model,{x:u,z:v,ry:angle,size,scale:size*1.08,name,gain,radius:.21*size})
        e.y=y
        if(zone===original){e.m=model;e.name=name;e.pitch=w.terrain.pitch;e.localProp=true}
        if(zone===ocean){
          e.floatY=y
          e.phase=value*PI*2
          e.rock=type==='fog' ? .047:type==='foam' ? .014:.023
        } else if(owner) {
          owner.e.children.push(e)
          owner.e.size=max(owner.e.size,size)
        }
        next.set(code,e)
      }
    }
    return next
  }

  step(w,dt) {
    const {x,z,d}=w.player
    const reach=d*14.5
    const core=this.local ? 1700 : 960000
    if(!this.tiles.size && max(abs(x),abs(z))+reach<core)return
    const side=this.base*2**max(0,floor(log2(d*3/this.base)))
    const spacing=2**floor(log2(max(d,4)*1.65))
    if(side!==this.side || spacing!==this.spacing || abs(x-this.x)+abs(z-this.z)>.96*d || d>this.d*1.12) {
      this.side=side;this.spacing=spacing;this.x=x;this.z=z;this.d=d
      const next=new Map(), prune=new Set()
      for(const t of this.tiles.values()) {
        if(t.e?.dead)this.clear(t)
        if(t.e){t.e.children.length=0;t.e.size=t.size}
      }
      if(max(abs(x),abs(z))+reach>=core) {
        const left=floor((x-reach-this.offset)/side),right=floor((x+reach-this.offset)/side)
        const near=floor((z-reach)/side),far=floor((z+reach)/side)
        for(let j=near;j<=far;j++)for(let i=left;i<=right;i++)this.parcel(w,i,j,side,next)
      }
      for(const [id,t] of this.tiles)if(t.e && !next.has(id)){
        w.terrain.removeSource(t.e)
        prune.add(t.e)
      }
      this.tiles=next
      const props=next.size && d>=3.6 ? this.objects(w,x,z,d,spacing):new Map()
      for(const [id,e] of this.props)if(!props.has(id)) {
        if(e.dead)this.empty.add(id)
        prune.add(e)
      }
      this.props=props
      w.retire(prune)
    }
    for(const e of this.props.values()){
      if(!e.dead && e.rock)e.y=e.floatY+e.size*e.rock*sin(w.t*1.4+e.phase)
    }
  }
}
