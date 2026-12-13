import { randomFrom } from './world.js'
import { climate, land } from './planet-map.js'
import { Solar } from './solar.js'

const TAU = Math.PI*2, km = 1000
// Only the exposed shell of the voxel sphere is needed. Generate with integer
// coordinates to preserve a crisp silhouette and avoid gaps on the limb.
function ball(w, r, paint, clouds=false) {
  const m=w.model(), step = 1/(2*r+1)
  for (let x=-r;x<=r;x++) for (let y=-r;y<=r;y++) for (let z=-r;z<=r;z++) {
    const q=x*x+y*y+z*z
    if (q>r*r || q+2*Math.max(Math.abs(x),Math.abs(y),Math.abs(z))+1<=r*r) continue
    const d=Math.sqrt(q), i=x/d, j=y/d, k=z/d
    // Project geography on a tipped axis to see the Americas at first sight.
    const lat=Math.asin(.8*j-.6*k)*360/TAU, lon=Math.atan2(i,.8*k+.6*j)*360/TAU
    m.box(x*step,y*step,z*step,step,step,step,paint(lon,lat,i,j,k))
    if (!clouds || Math.abs(lat)>58) continue
    const wave=lat+Math.sin(lon*.09+lat*.08)*9+Math.sin(lon*.23+lat*.27)*2
    if (Math.cos(wave*.36)+.48*Math.sin(lon*.19+lat*.12)+w.random()*.34<1.31) continue
    const a=.518, s=step*1.14
    m.box(i*a,j*a,k*a,s,s*.87,s,0xf4ffff)
  }
  return m
}

function earth(w) {
  return ball(w,29,(lon,lat)=>{
    const x=(lon+467)%360-180, n=w.random()
    if(land(x,lat)) return climate(x,lat,n<.47)
    if(Math.abs(lat)>74) return 0xd4f7ff
    if(land(x+3.6,lat)||land(x-3.6,lat)||land(x,lat+3.6)||land(x,lat-3.6))
      return n<.5 ? 0x31ded3 : 0x36d2e0
    return n<.3 ? 0x1b92ea : n<.8 ? 0x177de8 : 0x1e6bd7
  },true)
}

function moon(w,r,palette,bands=false) {
  const pits=[]
  for(let i=0;i<16;i++){
    const a=w.random()*TAU, b=w.random()*2-1, c=Math.sqrt(1-b*b)
    pits.push([Math.cos(a)*c,b,Math.sin(a)*c,.9+w.random()*.095])
  }
  return ball(w,r,(lon,lat,x,y,z)=>{
    if(bands) {
      const stripe = Math.sin(lat*.25+Math.sin(lon*.04))+Math.sin(lat*.08+x)
      return palette[Math.min(3,Math.floor(2+stripe*.84+w.random()*.3))]
    }
    let c=2
    for(const [i,j,k,t] of pits) {
      const dot=x*i+y*j+z*k
      if(dot>t){ c=dot>t+.02 ? 0:1; break }
    }
    return palette[c+(w.random()>.47?1:0)]
  })
}

function satellite(w,station) {
  const m=w.model()
  m.box(0,0,0,1.08,.053,.048,0xc3c9e0)
  for(const s of [-1,1]){
    const x=s*.365
    m.box(x,0,0,.375,.07,.41,0xf6c857)
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++)
      m.box(x+.114*i,.042,j*.127,.105,.035,.114,[0x565bca,0x3251ad,0x3f89dd][i+1])
  }
  m.box(0,0,0,.272,.22,.25,0xffe7bb)
    .box(0,.128,0,.2,.05,.18,0xe59532)
    .box(.02,.16,0,.04,.29,.04,0xd1edff)
    .box(.02,.3,0,.085,.07,.085,0xff545d)
  if(station) {
    m.box(0,0,0,.14,.14,.87,0xdbe2ea).box(0,0,.26,.36,.125,.139,0xffffff)
      .box(0,0,-.26,.71,.08,.06,0xffffff).box(0,0,-.43,.25,.21,.173,0xf6ba58)
    for(const i of [-1,1]) m.box(i*.298,0,-.285,.153,.11,.203,0x6d82e9)
  } else {
    m.box(0,0,.2,.1,.1,.26,0x677494).box(0,0,.29,.26,.26,.08,0xffffff)
      .box(0,0,.337,.103,.1,.05,0x78c6ff)
  }
  return m
}

function comet(w,i) {
  const m=w.model()
  const [core,ice,tail]=[[0xc6ffff,0x48deff,0x4a7bfa],[0xffe396,0xfe9166,0xf54f8b],
    [0xebd0ff,0xc57eff,0x7958e5]][i]
  m.box(.16,0,0,.5,.4,.47,ice).box(.31,.028,0,.35,.366,.38,core)
    .box(.36,.175,.04,.11,.163,.126,0xffffff)
  for(let j=0;j<13;j++) {
    const z=w.random()*.4-.2,y=w.random()*.37-.18,s=.075+w.random()*.064
    const l=.36+w.random()*.66
    m.box(.19-l/2,y,z,l,s,s,j%3===0?core:ice)
      .box(.092-l,y,z,.18,s*.8,s*.8,tail)
      .box(-.14-l,y,z,.09,s*.7,s*.7,tail)
  }
  return m
}

export function orbit(w) {
  w.setup({ground:null,pace:()=>w.earth?.dead ? 1.92 : 2.74,start:[7700*km,0]})
  w.earth=w.add(earth(w),{name:'Earth',size:12742*km,scale:12742*km,radius:3400*km,
    gain:1.55,earth:true,y:1300*km,epoch:0,update(e,t){e.ry=.12*(t-e.epoch)}})
  // This is a compressed celestial neighbourhood. Actual moon and planet
  // diameters, but orbits are close enough to slingshot between them.
  function place(m,name,d,r,a,v,gain=1,scale=d,spin=false) {
    const e=w.add(m,{x:r*km*Math.cos(a),z:r*km*Math.sin(a),size:d*km,scale:scale*km,
      name,gain:gain*.42,radius:.23*d*km,update(o,t) {
        const b=a+t*v
        o.x=r*km*Math.cos(b); o.z=r*km*Math.sin(b)
        o.y=(.12+.058*Math.sin(a+t*.8))*d*km
        o.ry=spin?a+t*.14:-b-(v>0?1:-1)*Math.PI/2
      }})
    e.update(e,0)
  }
  const satellites=[satellite(w,false),satellite(w,true)]
  const comets=[0,1,2].map(i=>comet(w,i))
  const stones=[]
  for(let n=0;n<6;n++){
    const m=w.model()
    for(let j=0;j<16;j++){
      const sz=.203+w.random()*.3
      m.box(w.random()*.56-.28,w.random()*.45-.22,w.random()*.53-.265,
        sz,sz,sz,[0x85739c,0x544d79,0xa9acd2,0xc1aecb,0x9883b2][j%5])
    }
    stones.push(m)
  }
  for(let j=0;j<25;j++){
    const sat=j%3===0
    place(sat?satellites[j%2]:stones[j%6],sat?(j%2?'Space Station':'Satellite'):'Asteroid',
      sat?1850:1160+w.random()*820,9350+w.random()*750,(j+.3)/25*TAU,.044,1.3,undefined,!sat)
  }
  // Leave gaps between the moons for the little ice-tailed visitors.
  for(let j=0;j<28;j++) {
    const tail=j%4===0
    place(tail?comets[j%3]:stones[j%6],tail?'Ice Comet':'Asteroid',
      1820+w.random()*1150,13850+Math.cos(j*2.4)*950,j/28*TAU,-.026,1.3,undefined,!tail)
  }
  const gray=[0x747388,0x938d9e,0xc6c0c5,0xe8e4dc], ice=[0x80b9d1,0x97c7e8,0xc4e3f3,0xe7fbff]
  const bodies=[
    ['Moon',3475,gray], ['Callisto',4821,[0x745b57,0x91685d,0xab8973,0xcfab8c]],
    ['Triton',2707,ice], ['Europa',3122,[0xb78968,0xd4ac8d,0xffd8a9,0xffedca],true],
    ['Mercury',4879,gray], ['Pluto',2377,[0x997386,0xbc8082,0xe4af9e,0xffdcc6]],
    ['Titan',5150,[0xc65817,0xef7a1f,0xffb133,0xffc65b],true],
    ['Io',3643,[0xc1682b,0xe28e34,0xf2c651,0xffec93]],['Ganymede',5268,ice]
  ]
  for(let i=0;i<bodies.length;i++){
    const [name,d,colors,bands]=bodies[i], a=i/bodies.length*TAU+2.62
    place(moon(w,9,colors,bands),name,d,19300,a,.012,1.85,d,true)
    place(comets[i%3],'Comet',3640+w.random()*980,20100,a+.32,.012,1.65)
  }
  const mars=ball(w,14,(lon,lat,x,y,z)=>{
    if(Math.abs(lat)>71) return 0xfcf1d8
    return Math.sin(9*x+y)+Math.cos(8*z+y*2)>1.08?0xac4432:w.random()<.55?0xff8656:0xe6683b
  })
  const venus=moon(w,17,[0xcb5112,0xec7817,0xffb525,0xffdf83],true)
  place(mars,'Mars',6779,27800,3.78,-.009,2.15,6779,true)
  place(venus,'Venus',11040,28600,.63,-.009,1.8,12104,true)
  for(let i=0;i<16;i++) {
    if([1,2,3,9,10,11].includes(i)) continue
    const diameter=5500+w.random()*2360
    place(comets[i%3],'Great Comet',diameter,28300,TAU*i/16,-.009,1.6,diameter*.86)
  }
  w.explore=new OuterSpace(w)
}

// The inner orbits are composed by hand. Beyond them each patch of space
// owns a small, independently seeded system. Positions are functions of
// absolute world time, so revisiting a system resumes its motion exactly.
const cell = 24000*km

function fragment(w,palette) {
  const m=w.model(), u=1/9, fracture=w.random()*TAU
  for(let i=-4;i<=4;i++) for(let k=-4;k<=4;k++) {
    const q=16.5-i*i-k*k*1.19+4*w.random()-1.8
    if(q<=0) continue
    const h=Math.floor(Math.sqrt(q)*.73), offset=Math.round(.24*i+.6*Math.sin(k+fracture))
    const seam=Math.abs(k*.8-i*.37+Math.sin(fracture+i))<.8
    const c=seam?palette[3]:palette[Math.floor(w.random()*3)]
    m.box(i*u,offset*u,k*u,u,(1+h*2)*u,u,c)
  }
  return m
}

function iceTail(w,warm) {
  const m=w.model(), p=warm?[0xe4cbb6,0xb79389,0x846b77]:[0xd5e3e5,0x96b4bf,0x617d94]
  m.box(0,0,0,.51,.39,.41,p[1]).box(.08,.01,0,.41,.31,.46,p[0])
    .box(.23,0,0,.24,.24,.28,p[0]).box(0,.2,0,.17,.09,.24,p[0])
  for(let j=0;j<12;j++) {
    const y=w.random()*.33-.165,z=w.random()*.35-.175,s=.046+w.random()*.081
    const l=.33+.69*w.random()
    m.box(-l/2,y,z,l,s,s,p[j%2])
      .box(-l-.119,y,z,.23,s*.76,s*.76,p[2])
      .box(-l-.32-w.random()*.19,y,z,.09,s*.65,s*.65,p[1])
  }
  return m
}

// A moon far below the player's scale keeps its actual colours and
// silhouette, but a stack of identical cubes becomes one solid column.
function distantMoon(w,m,ringed) {
  const low=w.model(), step=1/9
  for(let i=-4;i<=4;i++) for(let k=-4;k<=4;k++) {
    const q=16-i*i-k*k
    if(q<0)continue
    const h=Math.floor(Math.sqrt(q)), x=i*step, z=k*step
    let best=Infinity, color
    for(const p of m.parts) {
      const dist=(x-p.x)**2+(h*step-p.y)**2+(z-p.z)**2
      if(dist<best){ best=dist; color=p.color }
    }
    low.box(x,0,z,step,(2*h+1)*step,step,color)
  }
  if(ringed)for(let i=0;i<20;i++) {
    const a=i*TAU/20, x=Math.cos(a)*.689,z=Math.sin(a)*.689
    low.box(x,.35*x+.39*z,z,.164,.079,.164,0xbca698)
  }
  return low
}

function outerModels(w) {
  // A separate generator leaves the authored bodies and response waves
  // unchanged. All cells share these immutable voxel models.
  const art={model:()=>w.model(),random:randomFrom(82168)}
  const rocks=[
    [0x625c67,0x75626a,0x977f7a,0xb59073],
    [0x565568,0x746f80,0x958e99,0xada9ab],
    [0x576372,0x7a8d9e,0x96a5ad,0xb4c7c9],
    [0x755f57,0x947165,0xad8b75,0x665954],
  ].flatMap(p=>[fragment(art,p),fragment(art,p)])
  for(const [index,m] of rocks.entries()) {
    m.farAt=(8150+index*490)*km
    const c=m.parts[0].color
    m.far=w.model().box(0,0,0,.68,.49,.63,c)
      .box(.027,0,0,.44,.71,.47,m.parts[12].color)
      .box(0,-.02,0,.42,.39,.81,m.parts[23].color)
      .box(-.29,-.06,.07,.33,.36,.39,m.parts[7].color)
      .box(.29,.053,0,.26,.34,.37,m.parts[35].color)
  }
  const ringed=moon(art,8,[0x766375,0x99808b,0xbb9e91,0xd2b6a1],true)
  const u=1/17
  for(let i=-14;i<=14;i++) for(let j=-14;j<=14;j++) {
    const r=Math.hypot(i,j)
    if(r<10.4||r>14.2||(r>12&&r<13)||art.random()<.14)continue
    ringed.box(i*u,Math.round(.35*i+.39*j)*u,j*u,u,u,u,r<12?0xbda598:0x877886)
  }
  const models={
    rocks, comets:[iceTail(art,false),iceTail(art,true)],
    worlds:[
      ['Ringed World',ringed],
      ['Frost Moon',moon(art,7,[0x5d788d,0x8aa2b3,0xaec5ca,0xcddee1])],
      ['Basalt Moon',moon(art,7,[0x504956,0x695961,0x928387,0xa59794])],
      ['Cloud Planet',moon(art,8,[0x456475,0x608689,0x91a9a4,0xb7c7b2],true)],
      ['Ochre Moon',moon(art,7,[0x814f43,0xa66a51,0xc58e67,0xd6ae83])],
    ]
  }
  for(const [,m] of models.worlds) m.far=distantMoon(w,m,m===ringed)
  for(const m of models.comets) {
    m.farAt=17100*km
    m.far=w.model()
    for(const p of m.parts.slice(0,12)) m.far.box(p.x,p.y,p.z,p.a,p.b,p.c,p.color)
  }
  return models
}

function drift(e,t) {
  const a=e.angle+t*e.speed
  e.x=e.cx+Math.cos(a)*e.orbit
  e.z=e.cz+Math.sin(a)*e.orbit
  e.y=e.size*(.13+.074*Math.sin(a+t*.27))
  e.ry=e.comet?-a-Math.PI/2:e.angle+t*e.spin
}

function populate(w,models,i,j,eaten) {
  const seed=Math.imul(i,0x7feb352d)^Math.imul(j,0x846ca68b)^0x1404b4f1
  const random=randomFrom(seed^seed>>>16), members=[]
  const pick=items=>items[Math.floor(random()*items.length)]
  let slot=0
  function body(x,z,size,m,name,travel,gain,comet=false) {
    const bit=1<<slot++
    const angle=random()*TAU,speed=(comet?.19:.031)*(.73+random()*.59)
    const spin=(random()-.5)*(size>4200?.23:.84)
    // Always draw from the generator before skipping a previously eaten
    // slot, otherwise the rest of the belt would change on return.
    if((eaten&bit)||Math.hypot(x,z)<33200+travel+.46*size)return
    // Planetary shells share the same vertices at different scales.
    if(m.far && m.farAt===Infinity)m={...m,farAt:2.28*size*km}
    const e=w.add(m,{name,size:size*km,scale:size*km,gain,radius:.23*size*km,
      cx:x*km,cz:z*km,orbit:travel*km,angle,speed,spin,bit,comet,update:drift})
    drift(e,w.t)
    members.push(e)
  }
  const cx=(i+.5)*cell/km, cz=(j+.5)*cell/km
  const a=random()*TAU, ca=Math.cos(a), sa=Math.sin(a)
  const x=cx+4200*(random()-.5), z=cz+4200*(random()-.5)
  if(random()<.76) {
    const [name,m]=pick(models.worlds)
    body(x,z,3700+random()*5170,m,name,385,.86)
  } else {
    body(x,z,4780+random()*2940,pick(models.comets),'Great Comet',2420,.72,true)
  }
  // Inclined, broken belts and a few outliers leave different routes
  // through each system. The small rocks are edible even at orbit entry.
  const count=5+Math.floor(random()*4)
  for(let n=0;n<count;n++) {
    const f=a+n*(2.74+random()*1.34)/(count-1)
    const r=7070+random()*3400, d=850+random()*(n%3===0?2400:1080)
    body(cx+Math.cos(f)*r,cz+Math.sin(f)*r,d,pick(models.rocks),'Meteorite',320+random()*530,.64)
  }
  const r=8650+random()*1330
  body(cx+sa*r,cz-ca*r,2250+random()*2830,pick(models.comets),'Ice Comet',1740,.77,true)
  const [name,m]=pick(models.worlds.slice(1))
  body(cx+sa*5010+ca*7680,cz-ca*5010+sa*7680,2160+random()*1890,m,name,518,.81)
  body(cx+sa*5750-ca*7750,cz-ca*5750-sa*7750,1260+random()*750,pick(models.rocks),'Iron Asteroid',680,.69)
  return {i,j,members}
}

class OuterSpace {
  cells=new Map()
  eaten=new Map()
  pull=0
  constructor(w) {
    this.models=outerModels(w)
    this.solar=new Solar(w,ball)
  }

  step(w,dt) {
    const p=w.player, earth=w.earth
    if (earth.dead) {
      // The departing belt has finished receding. Retire its physics too,
      // so invisible pebbles can never drive growth in the quiet section.
      if (!this.cleared && w.t-w.eclipse>=1.65) {
        w.retire(new Set(w.entities.filter(e=>!e.earth && !e.goal && !e.outer)))
        this.cells.clear()
        this.eaten.clear()
        this.cleared=true
      }
      this.solar.step(w,dt)
      return
    }
    if(p.d>=earth.size && !earth.dead) {
      const dx=p.x-earth.x,dz=p.z-earth.z,r=Math.hypot(dx,dz)
      if(this.pull || r>4*p.d || Math.abs(dz)>3*p.d) {
        // A distant Earth accelerates into view, matching outward motion
        // as it catches up. Leave the last approach entirely to the player.
        this.pull=Math.min(1,this.pull+dt*.79)
        // Far beyond planetary size the gravity well can pull Earth all
        // the way in, even on a straight flight out of the inner system.
        const approach=Math.max(.35,1.5-1.4*Math.max(0,p.d/earth.size-1.32))*p.d
        if(r>approach) {
          const excess=r-approach
          const outward=Math.max(0,(p.vx*dx+p.vz*dz)/r)*p.d
          const amount=Math.min(excess,dt*this.pull*(outward+1.36*excess))/r
          earth.x+=dx*amount
          earth.z+=dz*amount
        }
      }
    }
    const i=Math.floor(p.x/cell),j=Math.floor(p.z/cell)
    const rx=Math.min(7,Math.ceil((p.d*9+5e6)/cell))
    const rz=Math.min(5,Math.ceil((p.d*5+5e6)/cell))
    if(i===this.i && j===this.j && rx===this.rx && rz===this.rz)return
    this.i=i; this.j=j; this.rx=rx; this.rz=rz
    const expired=new Set()
    for(const [key,region] of this.cells) {
      if(Math.abs(i-region.i)<=rx && Math.abs(j-region.j)<=rz)continue
      let mask=this.eaten.get(key)||0
      for(const e of region.members) {
        if(e.dead) mask|=e.bit
        expired.add(e)
      }
      if(mask)this.eaten.set(key,mask)
      this.cells.delete(key)
    }
    w.retire(expired)
    for(let x=i-rx;x<=i+rx;x++) for(let z=j-rz;z<=j+rz;z++) {
      const key=x+','+z
      if(!this.cells.has(key))
        this.cells.set(key,populate(w,this.models,x,z,this.eaten.get(key)||0))
    }
  }
}
