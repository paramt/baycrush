import {
  paint, victorian, apartment, cypress, props, motor, trolley, vessel, airplane,
} from './city-models.js'
import { park } from './park.js'
import { parkProps } from './park-props.js'
import * as landmarks from './city-landmarks.js'

// A hand-plotted, compressed city. +X is east, -Z north. The Richmond, Sunset,
// waterfront, bay and peninsula follow a 92 by 74 m sampling grid. The origin
// is the lawn at Alamo Square. Large landmarks get their own local coordinates.
const W = 92, D = 74, sea = -2.6
const { abs, round, floor, min, max, PI } = Math
const clamp = (v,lo,hi) => min(hi, max(lo,v))
const sides = [-1,1]
const roadway = '#60677a'
const pavement = '#d9c7b3'
const grass = '#94cd66'
const evergreen = ['#309569','#348b62','#347655','#3c9162','#479759']
const lawn = ['#77b866','#6fbb63','#88bb64','#7eb05c','#92c365']
const roofs = ['#994b43','#566278','#7e625f','#525475','#875e50','#486277']
const cars = ['#ec654b','#62a3de','#ebefeb','#60c4ac','#f0bc4e','#bf3e41','#576382','#f28359']
const outerRoofs = ['#aa8274','#bc8d7d','#c8b9a3','#788597','#9c7966','#cbac97','#919795','#c2a49a']
const waterfront = [
  [-15,-12],[-16,-10],[-16,-8],[-17,8],[-17,9],[-17,10],[-18,11],[-18,12],
  [-20,12],[-23,13],[-25,13],[-25,14],[-25,14],[-25,15],[-25,15],[-25,15],
  [-25,15],[-25,14],[-25,14],[-25,14],[-25,14],[-25,14],[-25,14],[-25,13],
  [-25,13],[-25,13],[-25,15],[-25,15],[-25,14],[-25,14],[-25,14],[-25,14],
  [-25,14],[-25,13],[-25,13],[-25,15],[-25,15],[-25,15],[-25,14],[-25,14],
  [-25,12],[-25,11],[-25,10],[-25,8],[-25,8],[-25,9],[-25,9],[-25,8],
  [-25,8],[-25,7],[-25,7],[-25,6],
]
const key = (i,j) => j*100+i
const marketDistance = (i,j) => i*W*.94+j*D-545
const isMarket = (i,j) => i>=0 && i<=14 && abs(marketDistance(i,j))<80
function onLand(i,j) {
  const row = waterfront[j+17]
  return row && i>=row[0] && i<=row[1]
}

function hill(i,j) {
  function rise(x,z,a,b,h) {
    return h * max(0,1-((i-x)/a)**2-((j-z)/b)**2)**2
  }
  return round((
    rise(-13,-10,6.4,5.7,86) + rise(-20,-5,6.7,3.3,50) + rise(-7,10,6,5,137)
    + rise(-6,15,5.6,6,78) + rise(6,-10,3.7,5,58) + rise(9,-13,2,1.9,46)
    + rise(3,17,6,4,55) + rise(-4,-8,6,3,34) + rise(-8,24,12,9,85)
    + rise(11,9,3.2,3.4,45)
  )/5)*5
}
function ecology(i,j) {
  if(i<=-7 && j>=2 && j<=6) return 'Golden Gate Park'
  if((i<=-8 && j<=-7) || (i<=-11 && j<=-5 && i>=-15)) return 'Presidio'
  if(i<=-20 && j<=-4) return 'Lands End'
  if((i+7)**2 + (j-10)**2 < 11) return 'Twin Peaks'
  if((i+19)**2 + (j-24)**2*1.5 < 19) return 'Lake Merced'
  if((i+11)**2 + (j-13)**2 < 6) return 'Mount Davidson'
  if((i-10)**2 + (j-18)**2 < 7) return 'Candlestick Point'
  return null
}
function district(i,j) {
  if (i<=-15 && j>=18) return 'Lakeshore'
  if (i<=-6 && j<=-5) return 'Presidio'
  if (i<=-7 && j<2) return 'Richmond District'
  if (i<=-7 && j<7) return 'Golden Gate Park'
  if (i<=-10) return 'Sunset District'
  if (j>=23) return i<0 ? 'Outer Mission' : 'Visitacion Valley'
  if (i>=8 && j>=13) return 'Bayview'
  if (i<=-4 && j>=11) return 'West Portal'
  if (i>=9 && j>=6) return 'Potrero Hill'
  if (j>=10) return i<=0 ? 'Noe Valley' : 'Mission District'
  if (j>=6 && i>=0) return i<4 ? 'Castro District' : 'Mission Dolores'
  if (i>=8 && j>=1) return 'Mission Bay'
  if (j<=-11 && i<3) return 'Marina District'
  if (j<=-11) return i<7 ? 'Russian Hill' : 'North Beach'
  if (j<=-5 && i<3) return 'Pacific Heights'
  if (j<=-6 && i<8) return 'Nob Hill'
  if (j<=-8 && i<11) return 'Chinatown'
  if (i>=9 && j<=-5) return 'Financial District'
  if (i>=7) return 'SoMa'
  if (i<=-1 && j>1) return 'Haight-Ashbury'
  if (j<=-2 && i<=4) return 'Western Addition'
  if (i>=4) return 'Civic Center'
  return 'Hayes Valley'
}

function kit(w, pick) {
  return {
    ladies: paint.map((tone,i)=>victorian(w,tone,pick(roofs),pick(roofs),i%3===0 ? 3 : 2)),
    flats: paint.map((tone,i)=>apartment(w,tone,pick(cars),3+i%5)),
    cypress: [
      cypress(w,'#429957','#7ac154','#387445'),
      cypress(w,'#438f65','#5ab86f','#1f654c'),
      cypress(w,'#6fad4b','#91cf56','#397748'),
      cypress(w,'#ad83cd','#d8a7e3','#8462a5'),
      cypress(w,'#438e5f','#61ad5e','#327154'),
    ],
    car: cars.map(tone=>motor(w,tone)),
    van: [motor(w,'#f3eee5',true),motor(w,'#69b596',true)],
    trolley: trolley(w),
    empty: w.model(),
    ...props(w),
  }
}

// A reusable street surface under the detailed rows near the park.
function intersection(w) {
  const m = w.model()
  for (const s of sides) {
    for (let j=-4;j<=4;j++) m.box(8*j,-.064,s*36.81,4,.07,.25,'#f9cb67')
    for (let j=-3;j<=3;j++) m.box(s*45.81,-.064,8*j,.25,.07,4,'#f9cb67')
    for (let j=0;j<7;j++) {
      m.box(s*35,-.11,31.9+j*1.67,2.19,.13,.84,'#e5e1cd')
      m.box(40.79+j*1.67,-.11,s*26,.84,.13,2.19,'#e5e1cd')
    }
  }
  return m
}

function alamo(m,put,kit) {
  // The picnic props already live on this lawn. Keep the tallest tree
  // canopies towards the edges so they don't hide the tiny starting area.
  m.box(0,-.057,0,74,.11,56,grass)
  for (const s of sides) {
    for (const k of sides) {
      put(kit.cypress[k===s?3:1],k*18,s*22,5.9,k===s?'Jacaranda':'Cypress',1.1)
      put(kit.cypress[k===s?0:2],k*29,s*14,6.5,'Monterey Cypress',1.28)
      put(kit.cypress[4],k*32,s*5,6.72,'Monterey Cypress',1.52)
      put(kit.cypress[4],k*7,s*24,7.7,'Monterey Cypress',1.56)
    }
    put(kit.cart,s*4,s*17,3.69,s<0?'Ice Cream Cart':'Hot Dog Cart')
    put(kit.cypress[3],s*27,0,5.8,'Jacaranda',1.08)
  }
}

function streets(w,kit,pick,marks,i,j,base,put,children) {
  const x = i*W, z=j*D
  children.push(w.add(marks,{terrain:'paint',x,z,y:hill(i,j),max:106}))
  if (i===0) for (const k of [-2.9,-1.48,1.48,2.9]) base.box(46+k,-.063,0,.22,.09,D,'#babbc0')
  if (j===0) for (const k of [-2.9,-1.48,1.48,2.9]) base.box(0,-.054,37+k,W,.09,.22,'#babbc0')
  for (const s of sides) {
    put(kit.hydrant,-s*34,s*29,1.27,'Hydrant',1,0,86)
    put(kit.mail,s*32,s*29,1.77,'Mailbox',1,s<0 ? PI : 0,86)
    put(kit.lamp,s*37,s*24,3.42,'Street Light',1,0,130)
    put(kit.lamp,-s*37,s*16,3.65,'Street Light',1,0,130)
    put(pick(kit.van),-s*18,s*32.5,4.45,'Delivery Van',1,s*PI/2,70).react='parked'
    put(pick(kit.car),s*13,s*32.5,3.61,'Parked Car',1,s*PI/2,70).react='parked'
    put(pick(kit.car),s*41.5,-s*12,3.65,'Parked Car',1,s>0 ? PI : 0,70).react='parked'
    if(i!==0 || j!==0) {
      for(const t of [-1,1]) {
        const scale = .63+w.random()*.48
        put(pick(kit.cypress),s*19,t*27,5.35*scale,'Street Tree',scale)
      }
      put(pick(kit.cypress),s*36.73,0,5.82,'Cypress',1)
    }
  }
}

function neighborhood(w,kit,pick,i,j,base,put) {
  base.box(0,.051,0,67,.13,49,pick(lawn))
  // Postcard Row faces west along Steiner Street, on the park's east edge.
  if (i===1 && j===0) {
    for (let t=-3;t<=3;++t) put(kit.ladies[t+3],-24,t*7.73,7.28+.21*t,'Painted Lady',.62,-PI/2)
    for (let t=-1;t<=1;++t) put(pick(kit.flats),20,t*17,16.86,'Steiner Street',.76,PI/2)
    for (let t=-2;t<=2;++t) put(pick(kit.cypress),-3,t*10,7.1,'Cypress',1.25)
    return
  }
  for (const s of sides) {
    const group = []
    const flats = w.random()<.41 || i>2
    const n = flats ? 3:5
    const angle = s>0 ? 0 : PI
    for (let j=0; j<n; ++j) {
      const x = (j-(n-1)/2)*66/n
      if(flats) {
        const a = pick(kit.flats)
        group.push(put(a,x,s*13.19,14.2+a.top*.31,'Apartment House',.96,angle))
      } else {
        const scale = .86 + w.random()*.19
        group.push(put(pick(kit.ladies),x,s*12.31,10.78*scale,'Victorian',scale,angle))
      }
    }
    // The row itself is collectible after a few individual houses.
    const e = put(kit.empty,0,14*s,flats ? 37:26,flats?'Storefronts':'Victorian Row')
    Object.assign(e,{children:group,min:e.size*.85,radius:12,gain:.76})
  }
}

function compactBlock(w,pick,base,far,put,i,j) {
  // Market Street cuts diagonally from the Castro to the Ferry Building.
  // South of it the warehouse grid turns to align with the waterfront.
  const market = marketDistance(i,j)
  const soma = i>=5 && i<=14 && j<=4 && market>0
  if(isMarket(i,j)) {
    const x0 = max(-W*.5,(-D*.5-market)/.94)
    const x1 = min(W*.5,(D*.5-market)/.94)
    const x=(x0+x1)*.5, z=-market-x*.94
    const len=(x1-x0)*1.372+1
    for(const m of [base,far]) {
      m.box(0,.34,0,W,.38,D,'#c7c1af')
      m.box(x,.61,z,len,.31,31,'#495165',.7545)
      m.box(x,.79,z,len,.18,2,'#f5d488',.7545)
      for (const s of sides) m.box(x+s*7,.79,z+s*7.4,len,.18,4,'#b95f51',.7545)
      for (const s of sides) for(const t of sides) {
        if (abs(market+s*.94*30+t*22)>45)
          m.box(30*s,8,22*t,16,17,16,pick(evergreen))
      }
    }
    return
  }
  const financial = i>=7 && i<=13 && j>=-10 && j<=0 && !soma
  if (financial) {
    const glass = ['#77b0bf','#6298b7','#4f779d','#7b859b','#475978','#dfae7e','#8892a8']
    const trim = ['#e6d9bf','#d9cfc3','#aec4ca','#acb9cd','#eedcc8']
    const scale = clamp(1-Math.hypot(i-11,j+6)*.108,.31,1)
    for (const s of sides) {
      const h = (74 + w.random()*103)*scale
      const m = landmarks.office(w,26+w.random()*8,h,pick(glass),pick(trim))
      put(m,s*18,s*(w.random()*9+2),18+h*.4,'Office Tower')
    }
    return
  }
  const high = (i>=5 && j<8) || (i>-6 && j<-5) || (i>=-1 && i<=7 && j<15)
  const count = soma || w.random()<(high ? .9 : .36) ? 2:3
  if (w.random()<.09) {
    for(const m of [base,far]) {
      m.box(0,.11,0,75,.48,57,pick(lawn))
      for(let b=0;b<8;b++) m.box(w.random()*61-30,5.9,w.random()*47-23,13,11,12,pick(evergreen))
    }
    return
  }
  for (const s of sides) {
    for(let k=0;k<count;k++) {
      const tone=pick(paint)
      const roof=pick(outerRoofs)
      const length=soma ? 22:66/count-1.72
      const ry=soma ? .754 : 0
      const h=high ? 16+w.random()*30 : 11+w.random()*10
      const x=(k-(count-1)*.5)*66/count+(soma?s*3:0)
      const z=s*(soma ? 16:13)+w.random()*4-2
      const house=w.model()
      house.box(0,h/2,0,length,h,21.5,tone)
        .box(0,h,0,length+.86,2.27,22.43,roof)
      if(high) house.box(-3,h+2,3,length*.38,3.77,8,'#dbd8c3')
      else house.box(0,h+2.2,0,length*.54,3.15,21.66,roof)
      for(let t=3;t<h;t+=6) house.box(0,t,s*10.8,length*.76,2.47,.57,'#5b7591')
      house.farAt=143
      house.far=w.model().box(0,h*.5,0,length,h,21.54,tone).box(0,h+1.14,0,length+.83,2.67,22.33,roof)
      house.far.farAt=775
      house.far.far=w.model().box(0,h*.54,0,length,h*1.08,21.54,roof)
      put(house,x,z,length*.56+h*.37,soma?'Warehouse':high?'Apartments':'House',1,ry).gain=.34
    }
    base.box(30*s,5,s*3,10,10,10,pick(evergreen))
  }
  if(i===4 || j===-5) base.box(44,.021,0,.85,.23,D,'#f6b469')
}

function parkland(w,pick,base,far,kind,i,j,put) {
  const green=pick(lawn)
  base.box(0,0,0,W,.26,D,green)
  far.box(0,0,0,W,.26,D,green)
  const lake = (kind==='Lake Merced' && (i+19)**2+(j-23)**2<9)
    || (j===3 && i>=-21 && i<=-20) || (j===4 && i>=-16 && i<=-14)
  if (lake) {
    base.box(0,.19,0,W,.18,D,'#48afd0')
    far.box(0,.19,0,W,.18,D,'#48afd0')
    for(let k=0;k<3;k++) base.box(w.random()*70-35,.39,w.random()*56-28,17,.23,2.3,'#8ce4df')
    return
  }
  for (let k=0;k<10;k++){
    const x=w.random()*78-39, z=w.random()*60-30, h=12+w.random()*17
    const tone=pick(evergreen)
    const tree=w.model().box(0,h*.31,0,3,h*.61,3,'#986246')
      .box(0,h*.68,0,17,h*.44,16,tone)
      .box(0,h*.88,0,10,h*.38,10,'#5ca355')
    tree.farAt=143
    tree.far=w.model()
    if(k%3===0) tree.far.box(0,h*.49,0,23,h,23,tone)
    put(tree,x,z,h*.7,'Evergreen').gain=.26
  }
  if(kind==='Golden Gate Park') base.box(0,.165,0,W,.12,3,'#eecf9d')
}

function cityBlocks(w,pick,kit,lawnItems) {
  const marks = intersection(w)
  const surface = new Map()
  const buildings = new Map([
    [key(12,-5),[landmarks.salesforce(w),98,'Salesforce Tower']],
    [key(10,-9),[landmarks.pyramid(w),91,'Transamerica Pyramid']],
    [key(5,-1),[landmarks.dome(w,false),52,'City Hall']],
    [key(-4,-14),[landmarks.dome(w,true),46,'Palace of Fine Arts']],
    [key(9,-13),[landmarks.coit(w),39,'Coit Tower']],
    [key(-7,10),[landmarks.sutro(w),112,'Sutro Tower']],
    [key(5,-12),[landmarks.lombard(w),46,'Lombard Street']],
    [key(8,-9),[landmarks.pagoda(w),31,'Chinatown']],
    [key(-10,3),[landmarks.conservatory(w),47,'Conservatory']],
    [key(13,4),[landmarks.ballpark(w),120,'Oracle Park']],
  ])
  const groups = new Map()
  for(let j=-17;j<waterfront.length-17;++j) {
    const [west,east] = waterfront[j+17]
    for(let i=west;i<=east;++i) {
      const x=i*W, z=j*D, y=hill(i,j)
      const base = w.model(), far = w.model(), children = []
      const place = (m,ox,oz,size,name,scale=1,ry=0,cap=Infinity) => {
        const e=w.add(m,{x:x+ox,z:z+oz,y:y+.12,size,name,scale,ry,max:cap})
        children.push(e)
        return e
      }
      const kind=ecology(i,j)
      const beach = i===west && j>=-5
      const center = abs(i)<=4 && abs(j)<=4 && !isMarket(i,j)
      const land = buildings.get(key(i,j))
      const turf = kind ? pick(lawn) : beach ? '#edce9d' : roadway
      const top = center ? pavement : '#c6bfb3'
      for(const m of [base,far]) {
        m.box(0,-(y+5.16)/2,0,W,5+y,D,turf)
        m.box(0,i===0 && j===0 ? -.14 : -.02,0,78,.24,60,top)
      }
      let name=isMarket(i,j)?'Market Street':'City Block', size=48+w.random()*27
      if(center) streets(w,kit,pick,marks,i,j,base,place,children)
      if(i===0 && j===0){
        alamo(base,place,kit)
        children.push(...lawnItems)
        name='Alamo Square'
        size=58
      } else if(land) {
        place(land[0],0,0,land[1],land[2])
        size=max(size,land[1]*1.19)
      } else if ((j===4 || j===5) && i>=12 && i<=14) {
        size=38
        name='Ballpark Plaza'
      } else if (i===west && (j===2 || j===5)) {
        const [tower,blades]=landmarks.windmill(w)
        const mill=place(tower,0,0,31,'Dutch Windmill')
        const wheel=place(blades,0,10,0,'')
        wheel.y+=28
        mill.children=[wheel]
      } else if(beach) {
        base.box(0,0,0,W,.5,D,'#eed19d')
        far.box(0,0,0,W,.5,D,'#eed19d')
        name='Ocean Beach'
      } else if (kind) {
        parkland(w,pick,base,far,kind,i,j,place)
        name=kind
      } else if(center) neighborhood(w,kit,pick,i,j,base,place)
      else compactBlock(w,pick,base,far,place,i,j)
      if(!center){
        base.farAt = 143
        base.far = far
      }
      const e = w.add(base,{terrain:'block',x,z,y,size,name,radius:19,children,gain:.68})
      surface.set(key(i,j),e)
      const groupKey=key(floor((i+1)/3),floor((j+1)/3))
      if(!groups.has(groupKey)) groups.set(groupKey,[])
      groups.get(groupKey).push(e)
    }
  }
  combine(w,groups,kit.empty)
  return (x,z)=>{
    const block = surface.get(key(round(x/W),round(z/D)))
    return block && !block.dead ? block.y : sea
  }
}

// Two tiers of proxy objects consume the still-standing contents in one sweep.
function combine(w,groups,empty) {
  for(let tier=0;tier<=1;tier++) {
    const parents = new Map()
    for(const children of groups.values()) {
      const n=children.length
      const x = children.reduce((a,b)=>a+b.x,0)/n
      const z = children.reduce((a,b)=>a+b.z,0)/n
      const i=round(x/W), j=round(z/D)
      const size = (tier===0 ? 172:546)*(.87+w.random()*.22)*Math.sqrt(n/9)
      const name = tier===1 ? district(i,j) : 'Neighborhood'
      const e = w.add(empty,{x,z,size,name,radius:size*.27,min:size*.91,
        gain:tier===0 ? .81:1.22,children})
      const g=key(floor((i+4)/9),floor((j+4)/9))
      if(!parents.has(g)) parents.set(g,[])
      parents.get(g).push(e)
    }
    groups=parents
  }
}

function traffic(w,pick,kit) {
  // Route traffic travels in the right-hand lane on a closed wraparound route.
  function run(east, lane, lo, hi, n, cable=false){
    for (const s of sides) for (let k=0;k<n;k++){
      const offset = (k+w.random()*.8)/n
      const speed = (cable ? 8 : 11+w.random()*5)/(hi-lo)
      const across = lane+s*(east ? 2.21:-2.21)
      const ry = east ? s*PI/2 : s>0 ? 0:PI
      const van=!cable && w.random()<.17
      const m = cable?kit.trolley:pick(van?kit.van:kit.car)
      w.add(m,{ry,size:cable?7.37:van?4.25:3.46,name:cable?'Cable Car':van?'Van':'Car',max:189,onGround:true,
        react:cable ? undefined : 'car', cruise:speed*(hi-lo),
        update(e,t,dt,d) {
          if (d>e.max) return
          const p = (offset+t*speed)%1
          const pos=lo+(hi-lo)*(s>0?p:1-p)
          e.x = east?pos:across
          e.z = east?across:pos
          e.y = w.height(e.x,e.z)
          e.hidden = e.y===sea
        }})
    }
  }
  for(let i=-5;i<=5;i++) {
    run(true,(i+.5)*D,-540,1190,i===0?6:14,i===0)
    run(false,(i+.5)*W,-615,450,i===0?4:10,i===0)
  }
  run(false,7.5*W,-1030,222,8,true)
  run(true,-7.5*D,-210,1110,7,true)
}

export function city(w) {
  // One coordinate system from the first crumb through the Golden Gate.
  park(w)
  const lawnItems = w.entities.slice()
  const picnicLimit = w.constrain
  const pick = a=>a[floor(w.random()*a.length)]
  w.setup({
    bounds:[-3280,-3280,3540,3320],
    ground:'#43889c', groundY:sea,
    heading(d) {
      const a=clamp(Math.log(d/1.6)/1.68,0,1)
      return .54*a*a*(3-2*a)
    },
    pace: d=>3.8 - 2*clamp(d/1100,0,1),
    constrain(x,z,d) {
      if(d<4) return picnicLimit(x,z,d)
      if(d>=75) return [x,z]
      const r=120+10*d+max(0,d-25)**2*1.1
      return [clamp(x,-r,r),clamp(z,-r*.8,r*.8)]
    },
  })
  const assets = kit(w,pick)
  w.height=cityBlocks(w,pick,assets,lawnItems)
  traffic(w,pick,assets)
  bay(w,pick)
  pedestrians(w)
}

// Foot traffic follows the four pavement edges around each block, including
// the turn at each intersection. Stop updating people at regional scales.
function pedestrians(w) {
  const props=parkProps(w)
  for (let i=-3;i<=3;i++) for(let j=-3;j<=3;j++){
    const x=i*W,z=j*D
    for(let k=0;k<9;k++) {
      const dog=k===7
      const {m,size}=props[dog?'corgi':'person'+(k+5+i)%5]
      const start=w.random()*256, dir=k%2?1:-1
      const rate=1.3+w.random()*1.15
      w.add(m,{x,z,size:size*1.35,name:dog?'Corgi':'Pedestrian',max:26,onGround:true,
        react:dog ? 'dog' : 'person', sidewalk:{x,z},
        update(e,t,dt,d) {
          if (d>e.max) return
          const h=w.height(x,z)
          e.hidden=h===sea
          if (e.hidden) return
          const u=(start+t*rate)%256
          const a=dir===1?u:256-u
          const lane=k%3*.39
          e.x=x+(a<72?a-36:a<128?36:a<200?164-a:-36)
          e.z=z+(a<72?-28:a<128?a-100:a<200?28:228-a)
          const yaw=(a<72?PI/2:a<128?0:a<200?-PI/2:PI)+(dir===1?0:PI)
          e.ry=yaw+.088*Math.sin(6*t+start)
          e.x+=Math.cos(yaw)*lane
          e.z-=Math.sin(yaw)*lane
          e.y=h+.12+.064*Math.abs(Math.sin(5*t+start))
        }})
    }
  }
}

// Water, headlands and islands become visible as the player clears several blocks.
function bay(w,pick) {
  function landmass(name,x,z,size,outline,region) {
    const m=w.model()
    const children=[]
    // Tuple per 230 m band: centre, width, terrace elevation.
    for(let i=0;i<outline.length;i++){
      const [cx,width,h]=outline[i], u=(i-(outline.length-1)/2)*230
      m.box(cx,sea+.18,u,width+149,1.14,230,'#60ced7')
        .box(cx,.1,u,width+47,6.2,230,'#ebd497')
        .box(cx,h/2+2,u,width,h,230,'#79b962')
      const n=Math.max(1,floor(width/184))
      for(let j=0;j<n;j++){
        const xx = cx+width*((j+.5)/n-.5)
        if (region==='east' && j<6 || region==='south' && j>2 && j<n-3) {
          const h2=h+5+w.random()*12
          m.box(xx,h+4,u,width/n,6,230,'#94998c')
          for(const s of sides) for(const k of [-1,0,1]) {
            const tower = region==='east' && j<=2 && i>=9 && i<=10
            const H = tower ? (40+w.random()*96):h2
            m.box(xx+s*44,h+H*.5+8,u+k*76,74,H,63,tower?'#7e9fb8':pick(outerRoofs))
          }
        } else {
          const tall=region==='island'?30:w.random()*95
          m.box(xx,h+.48*tall,u,width/n,tall,230,pick(lawn))
          for (let k=0;k<5;k++){
            const side=27+w.random()*62
            const high=tall+w.random()*62
            m.box(xx+w.random()*151-75,h+high*.52,u+w.random()*187-93,side,high,side,pick(evergreen))
          }
        }
      }
    }
    // Extend the mainland past the playable area as the camera rises.
    // These distant terraces disappear with the adjoining section of coast.
    if(region==='east' || region==='south' || region==='marin'){
      const coast=w.model()
      for(let j=0;j<32;j++) {
        const north = region==='marin'
        const south = region==='south'
        const u = north ? -1360-j*420 : south ? 1015+j*420 : -6550+j*420
        const bend = 170*Math.sin(j*1.8)+120*Math.sin(j*.74)
        const mid = north ? -1220-j*88 : south ? -325+j*113 : 5210
        const width = north ? 3970+j*145 : south ? 2400+j*91 : 9280+abs(j-15)*61
        let left = mid-width*.5+bend
        const right = mid+width*.5
        if(!south && !north && j>=10 && j<=20) left = 2030
        coast.box((left+right)*.5,-1,u,right-left+170,3.4,420,'#67c7bd')
        coast.box((left+right)*.5,9,u,right-left,22,420,j%2 ? '#78ac5f':'#77ac60')
        for(let t=0;t<17;t++){
          const xx = left+(right-left)*(t+w.random())/17
          const H = 58+152*w.random()
          const l = 62+w.random()*247
          coast.box(xx,H*.51,u,(right-left)/17,H,420,pick(lawn))
          coast.box(xx,H,u+317*w.random()-157,l,88,l,pick(evergreen))
        }
      }
      children.push(w.add(coast,{terrain:'land',x,z,min:106}))
    }
    return w.add(m,{terrain:'land',name,x,z,size,radius:size*.41,gain:.62,children})
  }

  landmass('Marin Headlands',-1570,-3190,851,[
    [-1200,3300,66],[-900,3600,73],[-740,3820,84],[-760,3560,56],[-620,3480,128],
    [-500,3180,187],[-470,3100,177],[-580,2550,124],[-645,1690,49],[-470,1260,17],
  ],'marin')
  landmass('Angel Island',380,-2960,621,[
    [0,371,15],[35,691,49],[-24,729,68],[-110,430,30],
  ],'island')
  landmass('Treasure Island',1970,-1480,355,[
    [85,196,4],[41,370,8],[0,336,5],[-61,254,24],
  ],'island')
  landmass('East Bay',3490,-340,1040,[
    [-93,850,51],[-42,1110,4],[7,1140,14],[100,1280,4],[400,1750,8],
    [790,2200,13],[810,2160,9],[815,2130,8],[957,2340,7],[1033,2470,18],
    [947,2320,6],[720,2430,28],[757,2350,15],[913,2175,8],[774,2010,5],
    [914,1770,9],[901,1460,17],[946,1291,47],[867,1060,74],[1056,1080,96],
  ],'east')
  landmass('Daly City',-846,3274,860,[
    [0,2930,8],[-88,2700,7],[-190,2630,20],[-227,2420,17],
    [-300,2400,93],[-350,2390,119],[-310,2310,88],
  ],'south')

  const rock = landmarks.alcatraz(w)
  w.add(rock,{x:329,z:-1901,y:sea,ry:-.55,name:'Alcatraz',size:154})
  w.add(landmarks.ferryBuilding(w),{x:1320,z:-661,ry:-.53,name:'Ferry Building',size:95})
  // Timber fingers trace the Embarcadero to Fisherman's Wharf.
  for(let i=-5;i<=7;i++){
    const m=w.model()
    const length=95+w.random()*96
    m.box(0,.9,0,37,6,length,'#ac8861').box(0,8,0,25,11,length*.73,'#f3c9a3')
      .box(0,16,0,28,6.32,length*.78,pick(roofs))
    if (i===6) {
      for(let j=0;j<4;j++) m.box(j*7-9,25,-39,3,25,4,pick(cars))
    }
    w.add(m,{name:i===6?'Pier 39':'Wharf',x:i*W,z:-1094-length*.5,y:sea,
      size:length*.43,radius:length*.16})
  }
  // Bright crescent of shallow water against the Pacific and the Bay.
  for(let j=-17;j<waterfront.length-17;j++){
    const [west,east]=waterfront[j+17]
    for(const s of sides) {
      const edge = (s<0?west-.5:east+.5)*W
      const m = w.model()
      m.box(s*72,0,0,144,.32,D,'#28bbd2').box(s*26,.24,0,52,.38,D,'#67dcd6')
      if(s<0) m.box(-6,.47,0,12,.28,D,'#ade9dd')
      w.add(m,{x:edge,y:sea,z:j*D,size:95,name:'Coastline',terrain:'water',gain:.23})
    }
  }
  const waves = [
    w.model().box(0,0,0,40,.31,4,'#95e8ee').box(18,.22,6,30,.29,6,'#6ad5e5'),
    w.model().box(0,0,0,23,.29,5,'#7eddde').box(-21,.22,6,43,.21,4,'#3db7d7'),
  ]
  for(let i=0;i<760;i++){
    const x=w.random()*6820-3280, z=w.random()*6600-3280
    if(!onLand(round(x/W),round(z/D))) {
      const m=pick(waves), scale=.51+w.random()*1.87
      w.add(m,{x,z,y:sea+.14,scale,size:22*scale,name:'Ocean Swell',gain:.09})
    }
  }
  // Golden Gate (Presidio to Marin), Bay Bridge (Rincon to Yerba Buena)
  // and the eastern span towards Oakland.
  function crossing(m,name,x1,z1,x2,z2,size,goal=false) {
    const ry=Math.atan2(x2-x1,z2-z1)
    const x=(x1+x2)*.5, z=(z1+z2)*.5
    const children=[]
    const length=Math.hypot(x2-x1,z2-z1)
    for(const s of sides){
      for(let i=0;i<10;i++){
        const pos=w.random()
        const car=w.model().box(0,3,0,7,6,16,pick(cars)).box(0,7,-1,6,3,9,'#345578')
        children.push(w.add(car,{ry,size:12,name:'Car',y:58,max:490,
          update(e,t){
            const u=((pos+t*.026)%1-.5)*length*s
            e.x=x+Math.sin(ry)*u-11*s*Math.cos(ry)
            e.z=z+Math.cos(ry)*u+11*s*Math.sin(ry)
          }}))
      }
    }
    w.add(m,{x,z,y:sea,ry,name,children,size,goal,radius:length*.23})
  }
  crossing(landmarks.suspension(w,true),'Golden Gate Bridge',-1640,-2164,-1210,-1216,1210,true)
  crossing(landmarks.suspension(w,false),'Bay Bridge',1936,-1110,1250,-328,712)
  crossing(landmarks.eastSpan(w),'East Span',1915,-1130,3265,-975,657)
  marineTraffic(w,pick)
}

function marineTraffic(w,pick) {
  // Rows of sailboats off Ocean Beach; ferries and container ships cross the
  // strait. Plane routes pass over downtown and the bay at different heights.
  function sail(name, start, end, period, phase) {
    const large=name==='Container Ship', mid=name==='Ferry'
    const m = vessel(w,name,pick(cars))
    const ry=Math.atan2(end[0]-start[0],end[1]-start[1])
    const scale=large ? 1.15 : .8+w.random()*1.26
    w.add(m,{name,ry,scale,y:sea,size:(large?97:mid?35:16)*scale,
      update(e,t){
        const u=(t/period+phase)%1
        e.x=start[0]*(1-u)+end[0]*u
        e.z=start[1]*(1-u)+end[1]*u
      }})
  }
  for(let i=0;i<6;i++) {
    const west=[-4600,-1550-i*54], east=[2620,-1250-i*81]
    sail(i%2?'Container Ship':'Ferry',i%2?west:east,i%2?east:west,90+i*10,i*.146)
  }
  for(let i=0;i<7;i++) {
    sail('Ferry',[1350,-717],[120-i*161,-2330],41+i*2,i*.147)
    sail('Container Ship',[2460+i*31,-2160],[1710+i*71,3210],103+i*2,i*.171)
  }
  for(let i=0;i<76;++i){
    const z=-2410+w.random()*4650
    const x=i%2 ? -2520-w.random()*1120 : 1640+w.random()*730
    sail('Sailboat',[x,z],[x+190,z+430],33+w.random()*32,w.random())
  }
  const jet=airplane(w)
  for(let i=0;i<13;i++){
    const a=w.random()*2*PI, u=Math.cos(a), v=Math.sin(a)
    const phase=w.random(), h=170+w.random()*160
    const scale=.9+w.random()*1.54, rate=.015+w.random()*.023
    const shift=(i-6)*380
    w.add(jet,{name:'Jetliner',size:44*scale,scale,ry:a,min:27,
      update(e,t){
        const run=((phase+t*rate)%1-.5)*8800
        e.x=run*v+shift*u
        e.z=run*u-shift*v
        e.y=Math.min(h,scale*23)+Math.sin(t*.5)*4
      }})
  }
}
