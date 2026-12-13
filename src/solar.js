import { randomFrom, clamp } from './world.js'

const {sin,cos,hypot,abs,PI,min,max,floor}=Math
const TAU=2*PI, million=1e6
const bands=[
  [0x3d536c,0x466581,0x719fb0,0xa1c2c3,0x71919b],
  [0x4e3631,0x966146,0xc9976c,0xddc3a3,0xc08b66],
  [0x846e57,0xae8963,0xc7b28f,0xe7d3a1,0xbfa580],
  [0x243649,0x34445a,0x435a6a,0x738898,0x536b82],
  [0x423948,0x725567,0x9b7881,0xc09b97,0x655867]
]

function gas(w,ball,kind,ring,giant=false) {
  const rng=randomFrom(22346+kind), palette=bands[kind]
  const m=ball(w,giant?17:10,(lon,lat)=>{
    const phi=lat+2.6*sin(lon*.061+lat*.1)+1.9*cos(lon*.12-lat*.23)
    if (kind===1 && ((lon-4)/21)**2+((lat+21)/10)**2<1) return 0xb65739
    const shade=2.14+1.03*sin(phi*.17)+.83*sin(phi*.42)+rng()*.9
    return palette[clamp(floor(shade),0,4)]
  })
  if (ring) {
    // A tilted, broken disc with the dark gap visible from both sides.
    for (const r of [.645,.685,.722,.791,.819,.86]) {
      const n=floor(r*133)
      for (let j=0;j<n;j++) {
        if (rng()<.044) continue
        const a=j*TAU/n, x=cos(a)*r, z=sin(a)*r
        m.box(x*.95-z*.18,.21*x+.13*z,z*.94+x*.16,.05,.014,.049,
          rng()<.58 ? palette[3]:palette[2],-a)
      }
    }
  }
  return m
}
function photosphere(w,ball) {
  const tones=[0xdb4c19,0xf47120,0xff922c,0xffb439,0xffce54,0xffe294,0xffefb2]
  const rng=randomFrom(81402)
  const m=ball(w,34,(lon,lat,x,y,z)=>{
    const eddies=sin(16*x+4*cos(6*z))+cos(22*y+3*sin(9*x))+sin(18*z+y*15)
    const heat=3.6+eddies*.8+rng()*2.8-1.4
    return tones[clamp(floor(heat),0,6)]
  })
  return m
}

// After Earth, the inner asteroid fields fall away. Slow outer orbits leave
// long sight lines. Worlds enter outside the camera, stay physically present
// on their path, and can be caught at any point on the pass.
export class Solar {
  rng=randomFrom(701039)
  worlds=[]
  unique=[]
  next=0
  constructor(w,ball) {
    this.sun=w.add(photosphere(w,ball),{name:'Sun',size:1392.7*million,
      scale:1392.7*million,goal:true,hidden:true,radius:474*million,gain:1.42})
    this.pool=bands.map((_,i)=>gas(w,ball,i,i===2||i===4))
    this.giants=[
      ['Neptune',49.24,3],['Uranus',50.72,0],['Saturn',116.46,2],['Jupiter',139.82,1]
    ].map(([name,diameter,kind])=>({name,d:diameter*million,m:gas(w,ball,kind,kind===2,true)}))
  }
  orbit(w) {
    const p=w.player, d=p.d
    const rng=this.rng, giants=this.giants
    const giant=giants.find(g=>!g.out && d>.7*g.d)
    if (giant) giant.out=true
    const type=floor(rng()*this.pool.length)
    const size=giant?.d ?? d*(.58+.46*rng())
    const name=giant?.name ?? (d<125*million ? ['Ice Giant','Gas Giant','Ringed Planet','Blue Giant','Dust Rings']:
      ['Ice Cloud','Ember Cloud','Stellar Halo','Cold Nebula','Dust Rings'])[type]
    const m=giant?.m ?? this.pool[type]
    const heading=hypot(p.vx,p.vz)>.3 ? Math.atan2(p.vx,p.vz):TAU*rng()
    const a=heading+(rng()-.5)*1.35
    const offset=(rng()-.5)*(giant?2:4.4)
    const x=p.x+(8.6*sin(a)+offset*cos(a))*d,z=p.z+(8.6*cos(a)-offset*sin(a))*d
    const speed=(.34+rng()*.57)*d
    const e=w.add(m,{name,x,z,size,scale:size,y:(rng()-.5)*size*.33,ry:TAU*rng(),
      radius:.32*size,gain:giant?5.8:3.8,outer:true,age:0,vx:-sin(a)*speed,vz:-cos(a)*speed})
    if (giant) this.unique.push(e)
    this.worlds.push(e)
  }
  step(w,dt) {
    const p=w.player,d=p.d,s=this.sun,t=w.t-w.eclipse
    if (this.start===undefined) {
      this.start=w.t
      s.x=p.x+s.size*2.6
      s.z=p.z-s.size*1.3
    }
    // The star rises out of the distance. It stays within the field of
    // view once it can be eaten, leaving the final approach to the player.
    const r=hypot(p.x-s.x,p.z-s.z)
    const orbit=1.87*d+max(0,s.size-d)*1.32
    if (d>90*million && r>orbit) {
      const u=(p.x-s.x)/r,v=(p.z-s.z)/r
      const match=max(0,p.vx*u+p.vz*v)*d
      const step=min(r-orbit,dt*(match+.86*(r-orbit)))
      s.x+=u*step; s.z+=v*step
    }
    s.hidden=d<90*million
    s.ry=.079*t
    if (t<.75) return
    const expired=new Set()
    for (let j=this.worlds.length-1;j>=0;j--) {
      const e=this.worlds[j]
      e.age+=dt
      e.x+=e.vx*dt; e.z+=e.vz*dt
      e.ry+=.085*dt
      if (e.dead || hypot(e.x-p.x,e.z-p.z)>13*d) {
        this.worlds.splice(j,1)
        if (!this.unique.includes(e)) expired.add(e)
      }
    }
    w.retire(expired)
    if (this.next<=t && d<s.size && this.worlds.length<15) {
      this.next=t+.43+this.rng()*.46
      this.orbit(w)
    }
  }
}
