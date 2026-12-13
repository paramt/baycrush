import { climate, land } from './planet-map.js'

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
  w.setup({ground:null,pace:()=>2.74,start:[-8720*km,3660*km],bounds:[-33000*km,-33000*km,33000*km,33000*km],
    constrain(x,z) {
      const k=Math.min(1,32600*km/Math.hypot(x,z))
      return [x*k,z*k]
    }})
  w.add(earth(w),{name:'Earth',size:12742*km,scale:12742*km,goal:true,radius:3400*km,
    y:1300*km,update(e,t){e.ry=.19*Math.sin(.14*t);e.y=(1300+90*Math.sin(t*.7))*km}})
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
}
