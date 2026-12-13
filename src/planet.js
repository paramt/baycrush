import { models, landmarks } from './planet-models.js'
import { climate, land } from './planet-map.js'
import { suspension } from './city-landmarks.js'
import { Globe, degree, projectCoast } from './globe.js'
import { southBay, valleyBounds } from './south-bay.js'
import { western, globalCities } from './destinations.js'
export { orbit } from './planet-orbit.js'

const km=1000, TAU=Math.PI*2
// Coordinates in km east and south of central San Francisco. Breakpoints
// keep the coastline detailed at the Bay but cheap at continental scales.
const shore=[
  [-2600,-485],[-1650,-303],[-1400,-178],[-1110,-185],[-975,-143],
  [-780,-176],[-633,-164],[-507,-158],[-320,-171],[-268,-120],
  [-143,-96],[-93,-55],[-62,-50],[-35,-51],[-34,-37],[-22,-29],
  [-16,-24],[-10,-13],[-8,-10],[-5,-7],[-1,-7.7],[4,-7.3],[12,-7.6],
  [20,-8.1],[26,-4.7],[33,-8],[40,-10],[49,-1],[60,.5],
  [74,12],[88,19],[93,33],[105,50],[116,52],[128,43],[144,40],
  [192,73],[241,120],[304,148],[360,151],[378,222],[391,265],[428,326],
  [434,349],[464,364],[476,367],[512,424],[569,456],[665,496],[802,640],[2500,1430]
]
const bay=[
  [-33,4,6],[-29,-1,12],[-23,-2,8],[-19,-.3,6.4],[-17,.9,1.4],
  [-13,-1,4],[-11,-2,6],[-9,-2.6,8],[-6.5,-5,8.4],[-5.5,-9,8],
  [-4.7,-7,8],[-4.2,-.6,8.7],[-3.5,1.7,9],[-2.1,2.4,8.7],
  [-.3,2.2,9.6],[2,2.7,8.3],[6,2.2,10],[10,1.8,12],[15,3.3,17],
  [21,9,22],[27,15,27],[31,21,28],[33,24,31],[35,26,34],[37,32,37],[40,36,39],[44,37,38]
]
function at(points,z,i=1) {
  let j=1
  while(j<points.length-1&&points[j][0]<z) j++
  const a=points[j-1],b=points[j]
  return a[i]+(b[i]-a[i])*(z-a[0])/(b[0]-a[0])
}
function sea(x,z) {
  return x<at(shore,z) || z>=-33&&z<=44&&x>at(bay,z)&&x<at(bay,z,2)
}
function peninsula(w) {
  const cells=new Map()
  function tile(x,z) {
    const r=Math.max(Math.abs(x),Math.abs(z))
    const size=r<48?12:r<192?48:96
    const u=Math.floor(x/size)*size, v=Math.floor(z/size)*size
    const key=size+':'+u+':'+v
    if(!cells.has(key)) cells.set(key,{x:u+size*.5,z:v+size*.5,size,m:w.model(),rows:new Map(),runs:[],children:[]})
    return cells.get(key)
  }
  let z=-2304
  while(z<2300){
    const dz=Math.min(Math.abs(z)>440?19:Math.abs(z)>95?5:Math.abs(z)>33?1.4:.38,
      (Math.floor(z/12)+1)*12-z)
    const start=at(shore,z)
    const shelf=Math.max(.84,Math.abs(z)*.072)
    let l=start-shelf*4
    const strip=(x,c,top)=>{
      if (x<=l) return
      while(l<x){
        const t=tile(l+.00001,z+dz*.5), end=Math.min(x,t.x+t.size/2)
        const k=l+':'+end+':'+c
        let row=t.rows.get(k)
        if(!row||Math.abs(row.z+row.h-z)>.0001){
          row={l,end,c,top,z,h:dz}
          t.runs.push(row)
          t.rows.set(k,row)
        } else row.h+=dz
        l=end
      }
    }
    strip(start-shelf,0x1caddc,-.055)
    strip(start-shelf*.28,0x38d1e4,-.045)
    strip(start,0x8be8de,-.026)
    strip(start+.22*shelf,0xffdb8d,-.007)
    const coast=0x91c963
    if(z>=-33&&z<=44){
      const west=at(bay,z),east=at(bay,z,2)
      if(west>l){
        strip(west-.14,coast,0)
        strip(west,0xffdd97,-.012)
        strip(west+.21,0x79e7de,-.031)
      }
      strip(east-.31,0x1db4d6,-.041)
      strip(east,0x77e5d9,-.033)
      strip(east+.16,0xffdc8d,-.011)
    }
    const a=6*Math.sin(z*.037)+Math.sin(z*.115)*2
    const cv=112+.54*z+a
    strip(Math.max(start+31+a,cv-68),coast,0)
    strip(cv-22,0x6eb359,0)
    strip(cv+55,0xb6d060,0)
    strip(cv+121,0x79b75d,0)
    strip(cv+204,0x519966,0)
    strip(cv+332,z>0?0xd2c977:0x98c76a,0)
    strip(cv+620+a*5,z>-175?0xf6c375:0xa1c573,0)
    strip(2600,z>0?0xe8a35d:0xb6be67,0)
    z+=dz
  }
  for(const t of cells.values()) {
    for(const {l,end,c,top,z,h} of t.runs) {
      t.m.box(((end+l)/2-t.x)*km,(top-.21)*km/2,(z+h/2-t.z)*km,
        (end-l)*km,(top+.21)*km,h*km,c)
    }
    t.rows.clear()
  }
  // 101 down the Peninsula, the East Bay, and the roads into the valley.
  for(const route of [
    [[-2,.5],[-2,9],[-1,15],[6,23],[19,33],[31,45],[44,59],[53,86],[60,122],[104,210],[173,321],[372,425]],
    [[-2,14],[4,28],[10,35],[19,42],[31,47],[36,51],[46,52],[54,54]],
    [[25,37],[29,40],[34,42],[39,41],[44,43],[47,50]],
    [[29,40],[29,46],[33,53],[38,56],[45,56],[49,54]],
    [[25,38],[23,42],[27,45],[33,45],[37,46],[42,48],[47,50]],
    [[44,59],[41,33],[27,13],[14,2],[14,-5],[11,-12],[16,-24],[24,-41],[43,-66],[86,-91]],
    [[14,-4],[34,-10],[53,6],[95,10],[126,13],[198,78],[239,109],[317,284],[372,425],[485,558]],
    [[86,-91],[66,-158],[17,-233],[3,-295],[18,-402],[6,-526],[-19,-853]],
    [[86,-91],[161,-115],[184,-156],[245,-201],[411,-233],[622,-270],[886,-350]],
  ]) {
    for(let j=1;j<route.length;j++) {
      const [x,z]=route[j-1], dx=route[j][0]-x, dz=route[j][1]-z
      const r=Math.hypot(dx,dz), n=Math.ceil(r/7)
      for(let k=0;k<n;k++){
        const u=x+(k+.5)*dx/n,v=z+(k+.5)*dz/n,t=tile(u,v)
        const a=-Math.atan2(dz,dx), width=Math.min(3,.24+.009*Math.hypot(u,v))
        if(sea(u,v))continue
        t.m.box((u-t.x)*km,3,(v-t.z)*km,(r/n+width*.16)*km,6,width*km,0xf8dd93,a)
        t.m.box((u-t.x)*km,8,(v-t.z)*km,(r/n+width*.08)*km,5,width*.55*km,0xa59989,a)
      }
    }
  }
  return {
    parent(e,x,z) {tile(x,z).children.push(e)},
    finish() {
      for (const t of cells.values()) {
        if (!t.m.parts.length) continue
        const d=Math.max(t.size*1.24*km,...t.children.map(c=>c.size))
        const name=t.x>310+t.z*.46?'Desert':t.x<56?'Coastline':'Countryside'
        w.add(t.m,{terrain:'land',x:t.x*km,z:t.z*km,size:d,gain:.13,name,radius:.2*d,children:t.children})
      }
    }
  }
}

function fly(w,m,x,z,d,angle,span,name='Jetliner') {
  const v=(w.random()*.22+.29), a=w.random()*TAU
  const c=Math.cos(angle),s=Math.sin(angle)
  return w.add(m,{name,x:x*km,z:z*km,size:d*km,scale:d*km,min:d*.17*km,
    gain:.66,radius:d*.28*km,update(e,t){
      const b=a+t*v, u=span*Math.cos(b), h=span*.37*Math.sin(b)
      e.x=(x+u*c-h*s)*km; e.z=(z+u*s+h*c)*km
      e.y=(.57+.11*Math.sin(b*1.7))*d*km
      e.ry=-angle-Math.atan2(.37*Math.cos(b),-Math.sin(b))
    }})
}
function drift(x,z,d,a,r,v) {
  return (e,t)=>{
    const b=a+t*v
    e.x=(x+Math.cos(b)*r)*km; e.z=(z+Math.sin(b)*r)*km
    e.ry=-b-Math.sign(v)*Math.PI/2
    e.y=.009*d*km*Math.sin(1.2*t+a)
  }
}
function ripple(w,x,z,d) {
  const m=w.model()
  m.box(0,0,0,.9,.008,.046,0x81e5f3)
    .box(-.16,.002,.068,.37,.009,.069,0x4ccae8)
  if(w.random()<.3) m.box(.28,0,-.089,.11,.011,.115,0xbaffff)
  w.add(m,{x:x*km,z:z*km,scale:d*km,y:-.023*km,min:d*.19*km,max:d*12*km,
    name:'Whitecap',size:d*.22*km,gain:.03})
}

// Sparse stretches get passing ships, clouds or the occasional flight.
// Keep one transient airliner at most instead of a constant procession.
export function passingTraffic(w,craft=models(w),minimum=0) {
  const pool=[]
  let next=1.2
  w.add(w.model(),{update(_,t,dt,d) {
    if(d<minimum||t<next||!w.started) return
    next=t+1.15
    const {x,z,vx,vz}=w.player
    let nearby=0
    for(const e of w.food) {
      if(e.dead||e.hidden||e.size<.43*d||e.size>d||e.min>d||e.max<d)continue
      if((e.x-x)**2+(e.z-z)**2<(3.9*d)**2 && ++nearby>=4)return
    }
    let e=pool.find(o=>o.dead||Math.hypot(o.x-x,o.z-z)>13*d)
    if(!e&&pool.length>=7)return
    const a=Math.hypot(vx,vz)>.3?Math.atan2(vz,vx)+(w.random()-.5)*.85:w.random()*TAU
    const u=Math.cos(a), v=Math.sin(a), r=6.6+1.5*Math.abs(u)
    const offset=1.15*(w.random()-.5)*2
    const startX=x+(r*u-offset*v)*d, startZ=z+(r*v+offset*u)*d
    const ship=w.random()<.72 && w.terrain.waterAt(x,z,d) && w.terrain.waterAt(startX,startZ,d)
    const air=!ship && w.random()<.24 && !pool.some(o=>!o.dead && o!==e && o.name==='Jetliner')
    const size=d*(.55+w.random()*.34), speed=d*(ship ? .41 : air ? 1.57 : .36)
    if(!e){
      e=w.add(craft.air,{size,gain:.52,update(o,t,dt,d){
        if (o.m===craft.boat && !w.terrain.waterAt(o.x+o.vx*1.4,o.z+o.vz*1.4,d)) {
          o.vx*=-1;o.vz*=-1;o.ry+=Math.PI
        }
        o.x+=o.vx*dt;o.z+=o.vz*dt
      }})
      pool.push(e)
    }
    Object.assign(e,{dead:false,name:ship?'Cargo Ship':air?'Jetliner':'Cloud Bank',x:startX,z:startZ,
      y:ship?w.groundY:size*(air?.61:.43),scale:size,size,radius:.24*size,ry:Math.PI-a,vx:-u*speed,vz:-v*speed,
      m:ship?craft.boat:air?craft.air:craft.fog})
  }})
}

// Keep the same metre grid through San Francisco. The regional survey
// uses a wider street plan, so register it on Alamo Square and the
// bridge, tapering the difference to zero outside the Bay Area.
function register(value,origin) {
  const v=value-origin, u=Math.abs(v)
  if (u<11160) return v/3.1
  if (u>64000) return value
  const inner=3600*Math.sign(v)
  return inner+(origin+Math.sign(v)*64000-inner)*((u-11160)/(64000-11160))
}
const east=x=>register(x,-1620)
const south=z=>register(z,51)
// Lay the suburban street grid out in playable metres and map its centres
// back into survey coordinates for shoreline and land ownership lookups.
function survey(v,origin) {
  if(Math.abs(v)<=3600)return origin+v*3.1
  const sign=Math.sign(v)
  if(Math.abs(v)>=64000+sign*origin)return v
  return origin+sign*(11160+(Math.abs(v)-3600)*52840/(60400+sign*origin))
}
function parcel(x,z) { return [survey(x,-1620)/km,survey(z,51)/km] }
function bayScale(x,z) {
  const u=Math.max(Math.abs(x+1620),Math.abs(z-51))
  return 1/3.1+(1-1/3.1)*Math.min(1,Math.max(0,(u-11160)/25000))
}
function footprint([x,z,size]) {
  return [east(x*km),south(z*km),size*km*bayScale(x*km,z*km)]
}
function alignBay(w,start) {
  for (const e of w.entities.slice(start)) {
    const {x,z}=e
    e.x=east(x); e.z=south(z)
    if(e.subdivision) continue
    if(e.terrain) {
      e.regional=true
      // Adjacent land columns must share the *same* transformed edge.
      const m=w.model()
      for(const p of e.m.parts) {
        const u=x+p.x,v=z+p.z
        const a=east(u-p.a*.5),b=east(u+p.a*.5),c=south(v-p.c*.5),f=south(v+p.c*.5)
        m.box((a+b)/2-e.x,p.y,(c+f)/2-e.z,b-a,p.b,f-c,p.color,Math.atan2(p.sn,p.cs))
      }
      e.m=m
      const s=Math.min(1,(east(x+e.size*.5)-east(x-e.size*.5))/e.size)
      e.size=Math.max(e.size*s,...e.children.map(c=>c.size))
      e.radius=e.size*.2
      continue
    }
    const s=bayScale(x,z)
    e.scale*=s
    if(!e.signature) e.size*=s
    e.min*=s; e.max*=s; e.radius*=s
    if (e.update) {
      // Routes use their authored centres. Project each absolute sample,
      // keeping unmodified axes for paths that only move in one direction.
      const move=e.update
      e.update=(o,t,dt,d)=>{
        o.x=x; o.z=z
        move(o,t,dt,d)
        o.x=east(o.x); o.z=south(o.z)
        o.y*=s
      }
    }
  }
  if (!start) w.start=[east(w.start[0]),south(w.start[1])]
}

// At the California horizon these are big enough to see on both maps.
// Keep their geometry, position and pickup diameter across the whole zoom.
const westernCities=[
  ['Los Angeles',372,425,144],['San Diego',485,558,94],['Las Vegas',617,178,104],
  ['Phoenix',934,466,152],['Portland',-19,-853,143],['Boise',519,-630,127],
  ['Salt Lake City',886,-350,138]
]

export function coast(w,linked=false) {
  const start=w.entities.length
  const p=models(w), random=w.random
  if (!linked) w.setup({start:[5140,-230],ground:0x357fa5,groundY:-.096*km})
  const regions=peninsula(w)
  const used=[]
  function put(name,kind,x,z,d,a=0,gain=1,update) {
    used.push([x,z,d])
    if (linked && !(Math.abs(east(x*km))>2450 || south(z*km)>4050 || south(z*km)<-3900)) return
    const e=w.add(p[kind],{name,x:x*km,z:z*km,ry:a,size:d*km,scale:d*1.03*km,
      gain:gain*.52,update,min:d>10?d*.19*km:0})
    if(!update&&!sea(x,z)) regions.parent(e,x,z)
    return e
  }
  // Players who explored elsewhere can still return to the span.
  if (!linked) w.add(suspension(w,true),{name:'Golden Gate Bridge',x:-6038,z:-5188,
    size:1210,scale:3.1,ry:.43,radius:730,signature:true})
  put('San Francisco','sf',-2.62,.22,9.3,0,1.6)
  put('Bay Bridge','bridge',5.37,-2.18,5.85,.12,1.25)
  put('Alcatraz','caisson',-.26,-6.14,1.48,.31)
  put('Angel Island','island',-.43,-9.47,3.1)
  put('Treasure Island','caisson',4.89,-5.51,2.27,.34)
  put('Yerba Buena','lighthouse',4.82,-3.82,1.18)
  put('Port of Oakland','town',9.71,-2.65,2.43,.2)
  put('Alameda','town',10.78,1.05,4.1,.2)
  put('Oakland','metro',14.01,-3.05,6.14,.18)
  put('Berkeley','metro',11,-9,5.3)
  put('Sausalito','town',-4.86,-10.2,2.68,.25)
  put('Point Bonita','lighthouse',-10.27,-7.06,1.85)
  put('Marin Headlands','forest',-8.88,-10.79,4.5)
  put('Twin Peaks','forest',-5.1,5.46,2.31)
  put('Candlestick Point','town',1,5.28,2.38)
  put('Daly City','town',-3.83,8.8,4.5)
  put('Mount Tamalpais','mountain',-15.79,-21,9)
  put('Half Moon Bay','lighthouse',-9.1,34,6.3)
  put('Napa Valley','vineyard',15,-61,19)
  put('Point Reyes','forest',-40,-42.2,14.2)
  for(const site of western(w,p)) put(...site).destination=true
  southBay(w,p,put,sea,used,parcel,footprint)
  const cities=[
    ['Richmond',6,-16,4.8],['San Rafael',-6,-23,7.1],['Vallejo',14,-38,8.3],
    ['Santa Rosa',-26,-73,18],['Concord',34,-21,9],['San Leandro',17,5,5],
    ['Santa Cruz',21,87,17],['Monterey',53,130,25],
    ['Modesto',126,13,31],['Sacramento',86,-91,44],['Fresno',239,109,60],
    ['Reno',247,-201,56],['Redding',3,-295,56]
  ]
  for(const [name,x,z,d] of cities) put(name,'metro',x,z,d,.11,1.6)
  for(const [name,x,z,d] of westernCities) put(name,'metro',x,z,d,.11,1.6).destination=true
  // Rotating shipping lanes in the Bay, with a median of container vessels.
  for(const [x,z,r,d,n] of [[5.5,-.12,1.65,1.3,4],[2.3,-6.93,1.09,1.17,3],
    [5.62,4.28,2.076,1.66,5],[5.84,-10.64,1.566,1.35,3],[-1.96,-5.32,.53,.88,1]]){
    for(let i=0;i<n;i++){
      const a=TAU*(i+.3)/n
      put(i?'Bay Ferry':'Sailboat',i?'liner':'sail',x+Math.cos(a)*r,z+Math.sin(a)*r,
        d,0,1.2,drift(x,z,d,a,r,.27))
    }
  }
  if (!linked) fly(w,p.air,4,2,1.89,1.1,8.4)
  // Radial density falloff leaves several routes up the size curve, with
  // little things still visible and in motion between larger destinations.
  for(let i=0;i<2800;i++) {
    const r=6.7*Math.pow(152,random()), a=random()*TAU
    const x=4.4+r*Math.cos(a),z=-2.41+r*Math.sin(a)
    const d=Math.min(169,Math.max(1.3,r*(.085+.206*random())))
    if(sea(x,z)&&i%3===0) ripple(w,x,z,d*.57)
    if(used.some(([u,v,s])=>(x-u)**2+(z-v)**2<((s+d)*.575)**2)) continue
    const f=random()
    if(sea(x,z)){
      const fog=f<.22&&d>8||!sea(x+d*.82,z)||!sea(x,z+d*.82)||!sea(x,z-d*.82)
      const kind=fog?'fog':f<.45?'sail':f<.74?'liner':'boat'
      const title={fog:'Fog Bank',sail:'Sailboat',liner:'Ocean Liner',boat:'Cargo Ship'}[kind]
      const e=put(title,kind,x,z,d,0,1,drift(x,z,d,a,d*.37,.16))
      if(fog && e) e.update=(o,t)=>{o.x=(x+d*.29*Math.cos(t*.21+a))*km; o.y=d*.37*km}
    } else if(valleyBounds(east(x*km),south(z*km),d*km*.4)) continue
    else if(x>322+z*.43&&z>-190)
      put('Desert Mesa','mesa',x,z,d,a)
    else if((x>177+z*.48&&x<305+z*.42)||z<-225||f<.17&&d>10)
      put('Mountain Range','mountain',x,z,d,a)
    else if(f<.52 || valleyBounds(east(x*km),south(z*km),12000)) put('Redwood Grove','forest',x,z,d,a)
    else if(f<.79) put('Farmland','vineyard',x,z,d,.12)
    else put('Town','town',x,z,d,.12)
  }
  for(let i=0;i<10;i++){
    const a=random()*TAU,r=9*Math.pow(104,random())
    fly(w,i%2?p.jet:p.air,Math.cos(a)*r,Math.sin(a)*r,r*.107,a+Math.PI*.45,r*.58)
  }
  regions.finish()
  alignBay(w,start)
  passingTraffic(w,p,linked?160:0)
}

// Geographic seed points partition the land into individually removable
// regions. Each owns its coastline, flora, mountains, and small settlements.
const regions=[
  ['Alaska',-149,64],['Yukon',-132,64],['British Columbia',-124,54],
  ['Alberta',-114,54],['Great Plains',-102,45],['Great Lakes',-87,46],
  ['Canadian Arctic',-96,69],['Quebec',-70,55],['Hudson Bay',-95,57],
  ['Greenland',-43,74],['Cascades',-122,45],['California',-120,37],
  ['Mojave Desert',-115,35],['Rocky Mountains',-110,42],['Texas',-98,32],
  ['Appalachia',-84,36],['New England',-73,42],['Caribbean',-77,20],
  ['Mexico',-102,22],['Central America',-85,14],['Andes',-74,-12],
  ['Amazon Basin',-59,-5],['Brazil',-45,-15],['Patagonia',-69,-45],
  ['Pampas',-60,-31],['Colombia',-73,5],['Iceland',-19,65],
  ['British Isles',-3,54],['Iberia',-4,40],['Alps',10,47],['Baltic',23,54],
  ['Scandinavia',18,65],['Balkans',23,43],['Anatolia',35,39],['Ukraine',34,49],
  ['Sahara',4,25],['Nile Valley',29,25],['Sahel',10,13],['West Africa',-5,11],
  ['Congo Basin',20,-4],['Horn of Africa',39,6],['Kalahari',24,-24],['Madagascar',47,-19],
  ['Arabia',46,22],['Iranian Plateau',56,33],['Central Asia',66,47],['India',79,20],
  ['Himalayas',83,31],['Tibetan Plateau',94,34],['Yangtze Basin',113,30],['Gobi Desert',104,45],
  ['East China',118,39],['Southeast Asia',103,16],['Indonesia',114,-1],
  ['Japan',139,37],['Ural Mountains',49,61],['Siberia',94,63],['Far East',141,59],
  ['Chukotka',164,66],['New Guinea',143,-6],['Outback',129,-23],['Australia',146,-29],
  ['New Zealand',172,-42],['West Antarctica',-132,-75],['Antarctic Ice',-81,-74],
  ['Antarctica',-36,-74],['Antarctic Ice',12,-74],['Antarctic Ice',62,-74],
  ['East Antarctica',109,-74],['Antarctic Ice',156,-74]
]
const atlasSites=[
  ['Chichén Itzá','pyramid',-89,21,313],
  ['Eiffel Tower','paris',2,49,352],['Giza Pyramids','pyramid',31,30,572],
  ['Taj Mahal','taj',78,27,528],['Sydney Opera House','opera',151,-34,492],
  ['Miyajima Shrine','torii',133,34,317],['Mount Fuji','mountain',138.1,35.5,122],
  ['Mount Everest','mountain',87,28,722],['Kilimanjaro','mountain',37,-3,641],
  ['Machu Picchu','mesa',-73,-13,384],['Uluru','mesa',131,-25,486],
  ['Mexico City','metro',-99,19,343],['Buenos Aires','metro',-58,-34,398],
  ['Lagos','metro',3,7,454],['Bangkok','metro',101,14,332],
  ['Hong Kong','metro',114,23,384],['Cape Town','metro',19,-33,326],
  ['Denver','town',-105,40,244],
  ['Vancouver','metro',-123,50,231],['Columbia River','lake',-120,46,116],
  ['Mount Whitney','mountain',-118.05,36.2,34],['Redwood Coast','forest',-123.7,40.4,97],
  ['Wine Country','vineyard',-122.6,39.1,106],['Central Valley','vineyard',-120.5,37,67],
  ['Bay Area','metro',-122,37.6,126],['Santa Barbara','town',-120,34.5,119],
  ['Great Salt Lake','lake',-113.5,41.9,70],['Mojave','mesa',-116,38.5,156],
]
export function atlas(w) {
  const p={...models(w),...landmarks(w)},random=w.random
  const step=1.5, unit=degree/km, per=degree
  w.setup({start:[-123.2*per,-37.6*per],
    ground:0x34799b,groundY:-8*km})
  const zones=regions.map(([name,x,y])=>({name,x,y,children:[],cells:[]}))
  function nearest(x,y) {
    let hit, best=Infinity
    for(const a of zones) {
      const d=(a.x-x)**2+(a.y-y)**2
      if(d<best){ best=d; hit=a }
    }
    return hit
  }
  const dry=[], towns=[]
  // Rasterisation as columns instead of a flat texture keeps the contours
  // intact when the world is disassembled, and creates a stepped reef.
  for(let y=-89.25;y<90;y+=step) for(let x=-179.25;x<180;x+=step) {
    if(land(x,y)) {
      const c=climate(x,y,Math.sin(y*.77+x*.33)+random()*1.6>.72)
      nearest(x,y).cells.push([x,y,c,0])
      dry.push([x,y])
    } else if (land(x-step,y)||land(x+step,y)||land(x,y-step)||land(x,y+step))
      nearest(x,y).cells.push([x,y,random()<.6?0x50dce0:0x3ed2eb,-4])
    else if(random()<.052&&Math.abs(x)<176&&Math.abs(y)<76) ripple(w,x*unit,-y*unit,62+random()*166)
  }
  for(const q of zones) {
    const n=q.cells.filter(c=>!c[3]).length
    if(!n) continue
    const m=w.model(), d=Math.min(2100,Math.max(196,Math.sqrt(n)*unit*1.07))
    let x=0,y=0
    for(const c of q.cells) if(!c[3]){x+=c[0]/n;y+=c[1]/n}
    for(const [u,v,c,h] of q.cells)
      m.box((u-x)*per,(-23+h)*km/2,(y-v)*per,step*per+18,(23+h)*km,step*per+18,c)
    w.add(m,{terrain:'land',x:x*per,z:-y*per,name:q.name,size:d*km,children:q.children,
      gain:.33,radius:.312*d*km})
  }
  function populate(name,kind,x,y,d,destination=false) {
    const e=w.add(p[kind],{x:x*per,z:-y*per,name,size:d*km,scale:d*1.023*km,
      gain:.38,destination,ry:kind==='mountain'||kind==='forest'?random()*TAU:0})
    nearest(x,y).children.push(e)
    towns.push([x,y,d])
    return e
  }
  for(const site of [...atlasSites,...globalCities(w,p)]) populate(...site,true)
  for(const [name,kind,x,z,d,ry,gain] of [...western(w,p),
    ...westernCities.map(([name,x,z,d])=>[name,'metro',x,z,d,.11,1.6])]) {
    const [u,v]=projectCoast(x*km,z*km)
    const e=populate(name,kind,u/per,-v/per,d,true)
    Object.assign(e,{ry,gain:gain*.52,scale:d*1.03*km,coast:{x:east(x*km),z:south(z*km)}})
  }
  for(let j=0;j<1200;j++) {
    const [x,y]=dry[Math.floor(random()*dry.length)]
    if(y<-56||y>73) continue
    const r=Math.hypot(x+122,y-37), d=Math.min(654,Math.max(110,60+r*17))*(.61+random()*.73)
    if(towns.some(([u,v,k])=>Math.hypot((u-x)*Math.cos((v+y)*Math.PI/360),v-y)*unit < (k+d)*.63)) continue
    const f=random()
    if(climate(x,y,true)===0xffd681) populate('Desert Mesa','mesa',x,y,d)
    else if(f>.68) populate('Mountain Range','mountain',x,y,d)
    else if(f>.46) populate('Metropolis','town',x,y,d)
    else if(Math.abs(y)<18) populate('Rainforest','jungle',x,y,d)
    else populate('Forest','forest',x,y,d)
  }
  // Ships scale with the chart. Short circuits keep them clear of shore.
  for(let i=0;i<1750;i++) {
    const x=random()*350-175,y=random()*132-64
    if(land(x,y)) continue
    const r=Math.hypot(x+122,y-37), d=Math.max(157,Math.min(910,r*23))*(.51+random()*.58)
    if(towns.some(([u,v,k])=>Math.hypot((u-x)*Math.cos((v+y)*Math.PI/360),v-y)*unit<(d+k)*.815)) continue
    const a=random()*TAU,f=random()
    const h=d*.72/unit
    const close=land(x+h,y)||land(x-h,y)||land(x,y+h)||land(x,y-h)
    const kind=close?'fog':f<.3?'liner':f<.72?'boat':f<.85?'sail':'fog'
    const title={liner:'Ocean Liner',boat:'Cargo Fleet',sail:'Sailboat',fog:'Cloud Bank'}[kind]
    const e=w.add(p[kind],{name:title,size:d*km,scale:d*km,gain:.31,
      update:drift(x*unit,-y*unit,d,a,d*.28,.116)})
    if(kind==='fog') e.update=(o,t)=>{o.x=x*per+d*km*.39*Math.sin(a+t*.34);o.z=-y*per;o.y=.48*d*km}
    towns.push([x,y,d])
  }
  for(let i=0;i<17;i++){
    const x=random()*322-161,y=random()*123-61,d=101+random()*208
    fly(w,i%2?p.air:p.jet,x*unit,-y*unit,d,random()*TAU,d*3.4)
  }
  for(let i=0;i<2;i++) {
    fly(w,i%2?p.jet:p.air,-122*unit+random()*1740-870,-37*unit+random()*1060-530,
      69+random()*61,random()*TAU,584+random()*620)
  }
  w.explore=w.globe=new Globe(w)
  passingTraffic(w,p)
}
