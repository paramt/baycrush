// Regional positions are kilometres east and south of central San Francisco.
// Enlarge the lots to read from above, keeping the north-south order of the
// Peninsula, the shoreline and the gaps between neighbouring campuses.
import { randomFrom } from './world.js'

const {round,floor,abs,sqrt,sin,cos,PI}=Math
const stone=0xe1dac4, concrete=0xb9b5a7, roof=0xdbe1db, shade=0x98a5a4
const glass=0x426276, silver=0x9caeb7, midnight=0x294456, slate=0x56666d
const meadow=0x82975a, lawn=0x799459, brick=0xa0553c
const canopy=[0x426950,0x527d4f,0x608541,0x6c904c,0x38644b]
function lot(w,seed) {
  const m=w.model(), rand=randomFrom(seed)
  // All measurements are hundredths of one lot, heights start at the floor.
  const box=(x,y,z,a,h,b,tint)=>m.box(x*.01,(y+h/2)*.01,z*.01,a*.01,h*.01,b*.01,tint)
  function tree(x,z,y=1,height=3+3*rand()) {
    const r=height*.74
    box(x,y,z,1,height*.53,1,0x795a46)
    const leaf=canopy[floor(5*rand())]
    box(x,y+height*.32,z,r,height*.55,r,leaf)
    box(x,y+height*.84,z,r*.67,height*.22,r*.67,leaf)
  }
  function building(x,z,a,b,levels,paint=roof,window=glass,rise=0) {
    box(x,rise+1,z,a,levels*3,b,window)
    for(let i=0;i<=levels;i++) box(x,rise+1+3*i,z,a+1,.87,b+1,paint)
    box(x,rise+2+3*levels,z,a-2,.5,b-2,shade)
    for (let i=-1;i<=1;i++) box(x+i*a*.19,rise+2.5+3*levels,z,3,1.1,4,roof)
  }
  function disc(x,z,r,y,h,tint) {
    for(let i=-r+1;i<r;i++) box(x,y,z+i,2*round(sqrt(r*r-i*i)),h,1,tint)
  }
  function border() {
    for(let i=-41;i<=41;i+=6) for(const side of [-1,1]) {
      if(rand()>.25) tree(i,side*(42+rand()*3))
      if(rand()>.25) tree(side*(41+rand()*3),i)
    }
  }
  m.lattice=true
  return {m,box,tree,building,disc,border,rand}
}

// Curved glass curtain walls, pale floor plates, dark solar roof, orchards
// and a separate low circular theatre at the southern edge of the site.
function apple(a) {
  const {box,tree,rand,disc,border}=a
  box(0,0,0,95,1,95,meadow)
  disc(0,-2,40,1,.6,concrete)
  disc(0,-2,38,1.6,.5,lawn)
  disc(0,-2,24,2.1,.7,stone)
  disc(0,-2,22,2.8,.4,meadow)
  for(let i=-36;i<=36;i++) {
    const outer=round(sqrt(37**2-i*i)), inner=round(sqrt(Math.max(0,25**2-i*i)))
    for(const side of [-1,1]){
      const x=side*(inner+outer)*.5, width=outer-inner, z=i-2
      box(x,2,z,width,11,1,glass)
      for(let k=0;k<=4;k++) box(x,2+k*2.75,z,width+1,.79,1,roof)
      box(x,13.8,z,width,.54,1,midnight)
      if (i%6===0)box(x,14.34,z,width,.2,.43,slate)
    }
  }
  for(let k=0;k<32;k++) {
    const angle=k*PI/16
    for(let j=24;j<=37;j++) box(round(j*cos(angle)),14.6,round(j*sin(angle))-2,1,.36,1,k%4?silver:roof)
  }
  for(let i=0;i<78;i++) {
    const x=rand()*41-20,z=rand()*41-20
    if(x*x+z*z<410 && (x+7)**2+(z-1)**2>45)tree(x,z-2,3.1,1.6+3*rand())
  }
  disc(-7,-1,6,3.25,.5,0x51888a)
  border()
  disc(29,33,8,1,3,glass)
  disc(29,33,9,4,1.2,roof)
}

// Bay View's pair of broad folded roofs. Each tent has dark photovoltaic
// scales, white valley seams and a clerestory at its raised edge.
function google(a) {
  const {box,tree,disc,border}=a
  box(0,0,0,98,1,90,lawn)
  box(-4,1,0,88,.6,72,concrete)
  for (const side of [-1,1]) {
    const cx=side*22,cz=side*7
    box(cx,1.6,cz,37,7,51,glass)
    for(let x=-9;x<=9;x++)for(let z=-13;z<=13;z++) {
      const u=x/9,v=z/13
      if(abs(u)+abs(v)>1.68) continue
      const slope=abs(sin((x+9)*PI/9)*sin((z+13)*PI/13))
      const h=round(8+7*slope+3*(1-u*u))
      const seam=x===0||z===0||abs(x)===9||abs(z)===13
      const c=seam ? roof : (x+z)%4===0 ? 0x66818c : z%2 ? 0x475968 : 0x3c5060
      box(cx+2*x,7,cz+2*z,2,h-7,2,shade)
      box(cx+2*x,h,cz+2*z,2,1,2,c)
    }
    for(let i=0;i<7;i++) tree(cx-15+i*5,side*36,1.6)
  }
  border()
  disc(9,-34,8,1.7,1,0x548e8e)
  const colors=[0x4976bb,0xbd5342,0xe5af49,0x578458]
  for(let i=0;i<4;i++)box(-1,2,-12+7*i,4,1,6,colors[i])
}

function nvidia(a) {
  const {box,tree,border}=a
  box(0,0,0,96,1,96,lawn)
  box(0,1,0,89,.5,82,concrete)
  // Two offset triangular shells, leafy pedestrian spine and triangular
  // skylights. Their slopes meet along the folded facets of the white roof.
  for(const side of [-1,1]){
    for(let j=0;j<29;j++) {
      const width=1+floor(j*.52)
      const z=side*(32-2*j), x=side*(37-2*width)
      box(x,1.5,z,4*width,8,2,glass)
      for(let i=0;i<2*width;i++) {
        const h=11+round(1.8*sin(j*.33+i*.16)+1.1*cos(i*.67))
        const pane=(i+floor(j/2))%7<=j%6-3 && j%6<5
        box(x-width*2+1+i*2,8,z,2,h-8,2,pane?midnight:i%2?0xd2d7d4:roof)
      }
    }
    for(let j=0;j<11;j++) tree(side*(1.47*j-6),side*(j*3-13),2)
  }
  box(0,7,0,24,1.2,4,0xb7c87c)
  border()
}

function meta(a) {
  const {box,tree,building,rand}=a
  box(0,0,0,99,1,66,concrete)
  for(let i=0;i<10;i++) {
    const x=i*9-40, z=round(3-11*sin(i*.4))
    box(x,1,z,9,8,28,glass)
    box(x,9,z,9,2,29,meadow)
    box(x,11,z,9,.5,2,stone)
    box(x+2,2,z+14.5,2,7,2,silver)
    for(const s of [-1,1]) {
      for(let j=0;j<3;j++) tree(x+j*2-3,z+s*(4+7*rand()),11,2+rand()*3)
      if(i%3===1)box(x,11,z+s*8,6,2,6,roof)
    }
  }
  for(let j=-2;j<3;j++) building(j*18,23,13,10,1,stone)
}

function stanford({box,tree}) {
  box(0,0,0,92,1,85,0x8a9e5f)
  box(0,1,0,70,1,54,0xddc190)
  for (const side of [-1,1]) {
    for(let j=-3;j<=3;j++) {
      box(j*9,2,side*19,8.8,5,9,0xe0bd89)
      box(j*9,7,side*19,9,2,10,brick)
      box(j*9,9,side*19,9,1,5,0xbc6743)
      box(j*9,3,side*14,5,3,1,0x805943)
    }
    box(side*27,2,0,9,5,32,0xe0bd89)
    box(side*27,7,0,10,2,33,brick)
    for(let i=-3;i<=3;i++)tree(18*side,i*4,2,3.3)
  }
  box(0,2,20,17,12,15,stone)
  box(0,14,20,18,2,16,brick)
  box(0,16,20,12,2,12,brick)
  box(36,1,-9,8,32,8,0xe0c598)
  box(36,32,-9,9,4,9,stone)
  box(36,36,-9,8,3,8,brick)
  box(36,39,-9,5,2,5,brick)
}

function business(a,kind) {
  const {box,border,building,tree}=a
  box(0,0,0,94,1,81,0x899580)
  box(0,1,0,86,1,71,concrete)
  if(kind==='adobe') {
    building(-20,-12,32,21,13,silver,0x446675,1)
    building(-21,16,30,17,9,silver,glass,1)
    building(20,-18,23,22,10,concrete,glass,1)
    building(19,15,28,23,16,slate,0x355a70,1)
    box(0,13,14,23,4,5,glass)
    box(14,43,27.5,9,8,1.2,0xd14b36)
    for(let i=0;i<4;i++)for(const s of [-1,1])box(14+s*i,49-1.6*i,28.3,1.6,2,1,roof)
  } else if(kind==='tesla') {
    box(0,2,-5,80,8,47,roof)
    for(let j=0;j<18;j++)box(j*4.2-36,10,-5,1,1,45,silver)
    for(let i=-3;i<=3;i++)box(i*11,2,23,9,6,11,stone)
    box(2,11,-5,67,.6,6,0xbe4935)
  } else if(kind==='oracle') {
    a.disc(0,2,24,2,1,0x4c8590)
    for(let j=0;j<6;j++) {
      const angle=j*.85+.47, x=round(cos(angle)*33),z=round(sin(angle)*29)
      const h=14+(j%3)*4
      a.disc(x,z,10,2,h,0x47768a)
      for(let k=0;k<=h;k+=4)a.disc(x,z,10,2+k,.65,silver)
      a.disc(x,z,10,h+2,1,roof)
      a.disc(x,z,6,h+3,1,shade)
    }
  } else if(kind==='googleplex') {
    for (const i of [-1,1])for(const j of [-1,1]) {
      building(i*24,j*21,26,14,2,stone,glass,1)
      building(i*15,j*13,10,14,2,silver,glass,1)
      box(i*26,9.55,j*21,14,.5,8,slate)
    }
    box(0,2,0,20,.5,48,meadow)
    for(let j=-3;j<=3;j++)tree(j*8,1,2.5,3.5)
  } else if(kind==='stripe') {
    building(-18,0,23,53,5,stone,0x456676,1)
    building(16,-17,36,18,6,roof,glass,1)
    building(17,16,29,22,6,silver,glass,1)
  } else {
    for (const i of [-1,1])for(const j of [-1,1]) {
      building(i*21,j*17,34,19,4,stone,slate,1)
      for(let k=-2;k<=2;k++)box(i*21+k*7,2,j*17+10,1.5,12,1,brick)
    }
    box(0,1,0,6,1,62,brick)
    for(const i of [-1,1])for(let j=-5;j<=5;j++)tree(i*5,j*6,2,3.5)
  }
  border()
}

function runway({box,building}) {
  box(0,0,0,58,1,98,meadow)
  for (const x of [-21,-8]) {
    box(x,1,0,7,1,96,slate)
    for(let j=-7;j<=7;j++)box(x,2,j*6,1,.4,3,stone)
    for(const s of [-1,1])box(x,2,s*44,6,.5,2,stone)
  }
  box(9,1,0,18,1,85,concrete)
  building(10,2,7,61,1,roof,glass,1)
  building(24,-11,4,5,5,concrete)
  for(let i=-4;i<=4;i++)box(5,3,i*6,8,1,2,silver)
}

const sites=[
  ['Stripe · Oyster Point','South San Francisco',1,14.1,2.1,0,a=>business(a,'stripe')],
  ['SFO','San Bruno',3.9,17.1,4.7,.48,runway],
  ['Oracle · Redwood Shores','Redwood Shores',13.1,27.5,3.5,.44,a=>business(a,'oracle')],
  ['Meta · MPK 21','Menlo Park',22,32.9,4.4,.38,meta],
  ['Stanford University','Stanford',22.4,39.2,5.1,.32,stanford],
  ['Google Bay View','Mountain View',30.9,38.4,5.1,.11,google],
  ['Googleplex','Mountain View',26.8,40.6,3.1,.23,a=>business(a,'googleplex')],
  ['Apple Park','Cupertino',35.5,48.7,5.6,0,apple],
  ['NVIDIA · Voyager & Endeavor','Santa Clara',39.6,45.1,4.5,.04,nvidia],
  ['Adobe · Founders Tower','San Jose',46,49.8,3.7,.51,a=>business(a,'adobe')],
  ['Netflix','Los Gatos',38.5,57,3.6,.22,a=>business(a,'netflix')],
  ['Tesla Fremont Factory','Fremont',38,31,5,-.46,a=>business(a,'tesla')],
  ['San Jose Mineta Airport','San Jose',44.3,45.1,4.3,-.52,runway],
]

export function southBay(w,p,put,sea,used,parcel,footprint) {
  w.offices=[]
  for (const [name,locality,x,z,d,angle,shape] of sites) {
    const campus=lot(w,Math.round(x*1441))
    shape(campus)
    p[name]=campus.m
    const e=put(name,name,x,z,d,angle,1.28)
    Object.assign(e,{locality,breakable:true,min:d*26,campus:true})
    w.offices.push(e)
  }
  for (const [name,x,z,d] of [
    ['San Mateo',5,24,6.4],['Fremont',37,25,5.7],['Palo Alto',26.4,37,3.1],
    ['Mountain View',30,43,2.9],['Sunnyvale',34,44,2.7],['Santa Clara',41,49,2.7],
    ['Cupertino',31,50,3],['Milpitas',45,38,4.5],['San Jose',51,50,6.2],
    ['Redwood City',16,32,5.8],['Campbell',41,54,3],['Los Gatos',39,61,3.2],
  ]) {
    p[name]=downtown(w,round(x*923),name==='San Jose')
    put(name,name,x,z,d,name==='San Jose'?.42:.08,1.3).breakable=true
  }

  // The two low crossings south of the Bay Bridge sit on pilings. Keep
  // them separate from the salt ponds and adjacent towns on both shores.
  for(const [name,x,z,length,yaw] of [
    ['San Mateo Bridge',15.1,22,14.6,.17],['Dumbarton Bridge',26,31.3,8.6,.19]
  ]) {
    const m=w.model()
    m.box(0,.026,0,1,.009,.055,0xb4aca1).box(0,.031,0,1,.005,.041,slate)
    for(let j=-10;j<=10;j++)m.box(j*.045,.008,0,.014,.035,.035,concrete)
    for(const i of [-1,1])m.box(i*.46,.034,0,.012,.002,.037,stone)
    const e=w.add(m,{name,x:x*1000,z:z*1000,ry:yaw,scale:length*1000,size:length*415,
      gain:.75,radius:length*287,min:320,breakable:true})
    p[name]=e.m
  }
  valley(w,p,put,sea,used.map(footprint),parcel)
}

// A tract follows a pair of residential streets. Share the same layout
// across detail levels so the roofs stay put as the camera pulls back.
const tiles=[0xb1795c,0x8d604b,0x967968,0xa2907b,0x75635b,0x887f74,0x696466,0xb6a18a]
const paving=0x61696b
function subdivision(w,seed,style) {
  const {m,box,tree,rand,building}=lot(w,seed)
  m.houses=[]
  const mid=lot(w,seed), far=lot(w,seed)
  m.farAt=2250; m.far=mid.m
  mid.m.farAt=6800; mid.m.far=far.m
  function shared(...args) { box(...args);mid.box(...args);far.box(...args) }
  const deadEnd=style==='court'
  const grass=[0x88946a,0x969873,0x8e996e,0x7e9064][seed%4]
  shared(0,0,0,100,1.2,100,paving)
  shared(0,1.2,0,93,.35,93,grass)
  if(style==='shops') {
    shared(0,1.55,0,87,.35,86,0x858785)
    for(let j=-1;j<=1;j++) {
      const x=j*28,z=j===1?8:-19
      building(x,z,21,33,j===0?3:2,stone,0x657a80,1)
      for (const view of [mid,far]) view.box(x,2,z,22,j===0?10:7,34,0xc5c0b2)
      for(let i=0;i<7;i++)box(x-10+i*3,2,14,1,.25,13,stone)
      for(let i=0;i<4;i++) tree(x-10+i*7,37,2,8)
    }
    return m
  }
  const park=style==='park'
  for(const side of [-1,1]){
    const street=side*23
    if(park && side===1) {
      shared(0,1.55,23,89,.25,42,0x748e55)
      shared(-16,1.8,23,44,.4,27,0x4a7956)
      box(-16,2.2,23,1,.2,27,stone)
      for (const end of [-1,1]) box(-16+end*21,2.2,23,2,2,9,stone)
      shared(26,1.8,21,21,.4,31,0xc48764)
      for(let j=-4;j<=4;j++) tree(j*10,42,2,6+rand()*4)
      continue
    }
    const court=deadEnd && side===1
    shared(court?-12:0,1.55,street,court?76:100,.35,5,paving)
    if(court) {
      shared(23,1.55,street,13,.4,11,paving)
      shared(36,1.55,street,10,5,15,tiles[seed%8])
      for(let i=-1;i<=1;i++)tree(43,street+i*10,1.6,7)
    }
    for(const front of [-1,1]) for(let j=0;j<5;j++) {
      const x=j*18-36, z=street+front*(11+rand()*2)
      if(court && j===4)continue
      const h=rand()<.17?6:3.5, width=10+floor(rand()*4)
      const paint=tiles[floor(rand()*tiles.length)]
      if(!j && front===side) {
        const house=lot(w,seed)
        house.box(0,0,0,width,h,10,stone)
        for(let k=0;k<3;k++)house.box(0,h+k,0,width+1,1,12-k*4,paint)
        house.box(-3,0,-front*5,6,4,5,concrete)
        house.box(2.6,1.5,-front*5,3,1.5,.6,glass)
        box(x-3,1.6,street+front*5,5,.28,6,0xc7bdab)
        m.houses.push({x:x*.01,z:z*.01,m:house.m})
        continue
      }
      // Stucco, stepped roof ridge, projecting garage, short driveway.
      box(x,1.55,z,width,h,10,rand()<.5?stone:concrete)
      for(let k=0;k<3;k++)box(x,1.55+h+k,z,width+1,1,12-k*4,paint)
      box(x-3,1.55,z-front*5,6,3.4,5,concrete)
      box(x-3,4.95,z-front*5,7,1.25,6,paint)
      box(x-3,1.6,street+front*5,5,.28,6,0xc7bdab)
      box(x+2.6,3.1,z-front*5,3,1.5,.6,glass)
      mid.box(x,1.55,z,width,h,10,stone)
      mid.box(x,1.55+h,z,width+1,2,12,paint)
      far.box(x,1.55,z,width+1,h+2,12,paint)
      if(rand()<.65) {
        const tx=x+6,tz=street+front*6, height=5+rand()*5
        tree(tx,tz,1.6,height)
        mid.box(tx,3,tz,6,height*.72,6,canopy[j])
      }
      if(rand()<.13) {
        box(x+1,1.6,street+front*20,8,.25,4,stone)
        box(x+1,1.85,street+front*20,7,.25,3,0x548b99)
      }
    }
  }
  return m
}

function downtown(w,seed,tall) {
  const {m,box,tree,building,rand}=lot(w,seed)
  box(0,0,0,98,1,98,paving)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++) {
    const x=i*31,z=j*31
    box(x,1,z,28,.5,28,0xaaa99a)
    const floors=(tall?3:1)+floor(rand()*(tall?6:3))
    if(!i && !j && (tall || seed%2)) {
      box(x,1.5,z,26,.5,26,lawn)
      box(x,2,z,6,1,24,stone)
      box(x,2,z,24,1,6,stone)
    } else if(!tall && rand()<.43) {
      for(const side of [-1,1]) {
        box(x,1.5,z+6*side,21,4,9,concrete)
        box(x,5.5,z+6*side,22,1,10,tiles[seed%8])
        box(x,6.5,z+6*side,22,1,6,tiles[seed%8])
      }
    } else {
      building(x-4,z,13,21,floors,rand()<.5?concrete:stone,0x506977,1)
      box(x+8,1.5,z-4,8,5,13,0x977c6a)
      box(x+8,6.5,z-4,9,1,14,roof)
    }
    for (let k=-1;k<=1;k++)tree(x+10*k,z+12,1.6,5)
  }
  return m
}

// Valley floor from the Peninsula and East Bay to the narrowing gap
// between the Santa Cruz and Diablo ranges south of San Jose.
export function valleyBounds(x,z,margin=0) {
  if(z<5700-margin || z>72700+margin)return false
  const west=Math.max(-1700,.8*z-19300,1.42*z-54500)
  const east=Math.min(56800,.86*z+19400,68500-.2*z)
  return x>west-margin && x<east+margin
}

// Compact residential courts fit between larger blocks and campus edges.
function court(w,seed) {
  const {box,m,tree}=lot(w,seed)
  box(0,0,0,100,2.4,100,paving)
  box(0,2.4,0,86,.6,86,meadow)
  box(-12,3,0,76,.6,10,paving)
  box(21,3,0,20,.65,17,paving)
  for(const side of [-1,1])for(let i=0;i<3;i++) {
    const x=(i-1)*28,z=side*23,color=tiles[(seed+i+side)%8]
    box(x,3,z,21,7,19,stone)
    box(x,10,z,23,2,21,color)
    box(x,12,z,23,3,13,color)
    box(x-4,3,side*10,8,.6,10,concrete)
    tree(x+8,side*10,3,13)
  }
  return m
}

// Local traffic loops around the perimeter streets. Each car belongs to
// its block, so clearing a neighborhood also clears its remaining traffic.
function traffic(w,block,model,phase) {
  const lane=block.scale*.482, length=block.scale*.066
  const car=w.add(model,{name:'Car',x:block.x,z:block.z,y:block.scale*.014,
    size:length,scale:length,min:52,subdivision:true,update(e,t,dt,d){
      if(d<e.min)return
      const path=(phase+t*.19)%4, side=floor(path), u=2*(path-side)-1
      e.ry=side*PI/2
      e.x=block.x+lane*(side===0?-1:side===1?u:side===2?1:-u)
      e.z=block.z+lane*(side===0?u:side===1?1:side===2?-u:-1)
    }})
  block.children.push(car)
}

// Sample the shoreline in survey coordinates. Streets meet at their edges
// even where the regional map compresses around the Peninsula.
function valley(w,p,put,sea,occupied,parcel) {
  const rand=randomFrom(875662), pitch=1800
  const styles=['homes','court','park','shops']
  for(let i=0;i<16;i++) p['valley'+i]=subdivision(w,420+i,styles[i%4])
  for(let i=0;i<4;i++)p['court'+i]=court(w,578+i)
  const cars=[0x945040,0xc8c6ba,0x384957,0x72828a].map(color=>{
    const m=w.model().box(0,.16,0,.41,.24,1,color)
      .box(0,.34,-.05,.39,.17,.56,glass).box(0,.44,-.05,.39,.06,.43,color)
    m.lattice=true
    return m
  })
  function build(u,v,width) {
    const small=width<pitch
    const [x,z]=parcel(u,v)
    if(sea(x,z) || z>30 && z<41 && x>z-5 && x<z+1.5)return
    for(const dx of [-1,1])for(const dz of [-1,1]) {
      // The survey raster holds each shoreline sample to the next row.
      const [a,b]=parcel(u+dx*width*.45,v+dz*width*.45)
      if(sea(a,b) || sea(a,b-(b>33?1.4:.38)))return
    }
    if(occupied.some(([a,b,s])=>Math.max(abs(a-u),abs(b-v))<s*.51+width*.47))return
    const f=rand(), type=f<.1?3:f<.19?2:f<.46?1:0
    const name=small?'Residential Court':['Residential Block','Cul-de-sac','Neighborhood Park','Shopping Center'][type]
    const id=small?'court'+floor(rand()*4):'valley'+(floor(rand()*4)*4+type)
    const e=put(name,id,x,z,width*.00075,floor(rand()*4)*PI/2,.44)
    if(!e)return
    Object.assign(e,{min:52,radius:width*.26,scale:width,subdivision:true,children:[]})
    // The corner homes can go first. Keep the driveways behind and attach
    // any surviving homes to the block for a later, larger bite.
    for(const house of e.m.houses || []) {
      const c=cos(e.ry),s=sin(e.ry)
      const [a,b]=parcel(u+width*(house.x*c+house.z*s),v+width*(house.z*c-house.x*s))
      e.children.push(w.add(house.m,{x:a*1000,z:b*1000,y:width*.0155,ry:e.ry,
        name:'Ranch House',size:width*.094,scale:width,min:e.min,subdivision:true}))
    }
    traffic(w,e,cars[floor(rand()*4)],rand()*4)
    return e
  }
  for(let j=3;j<41;j++)for(let i=-1;i<32;i++){
    const u=(i+.5)*pitch,v=(j+.5)*pitch
    if(!valleyBounds(u,v,-2200*rand()) || build(u,v,pitch))continue
    for(const dx of [-450,450])for(const dz of [-450,450])build(u+dx,v+dz,pitch/2)
  }
  // Levees and brackish water in the Alviso and Eden Landing complexes.
  for(const [i,[x,z,n]] of [[33.6,38.7,1.52],[35.4,39.6,1.38],[36.8,40.5,1.35],
    [31.9,34,1.7],[30.4,32.9,1.53],[29.1,31.6,1.3],[20.6,30.1,1.19]].entries()) {
    const m=w.model()
    const salt=[0x819680,0xb79a75,0x548b89,0x7e9e87,0xad8069,0x709999,0x9f8168]
    m.box(0,0,0,1.15,.03,.85,0xb0a585).box(0,.018,0,1.06,.012,.76,salt[i])
    w.add(m,{x:x*1000,z:z*1000,scale:n*1000,size:n*674,name:'Salt Pond',ry:-.46,gain:.11})
  }
}
