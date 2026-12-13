import * as T from 'three'
import { voxelModel } from './voxel-model.js'
import { drawGlobe, fromOrbit, horizon, tangent } from './round.js'

const {sin,cos,PI,min,max}=Math
const smooth=T.MathUtils.smoothstep
const heat=[0xff751c,0xff9b27,0xffc347,0xffe38a].map(c=>new T.Color(c))
const fragments=[0x447797,0x74b6cd,0xa5bb7e,0xede8c8].map(c=>new T.Color(c))
const gold=new T.Color(0xffce76)

// Illuminated loops rise from the rotating surface and fall back into it.
export function corona(v,air,x,y,z,r,t) {
  air.show(x,y,z,r,true)
  v.glow=1.8
  for(let k=0;k<19;k++) {
    const a=k*2.4+t*.068, b=.37*sin(k*9.3+t*.16)
    const arch=.027+.10*(.5+.5*sin(t*1.06+k*45))
    for(let i=0;i<21;i++) {
      const u=i/20,theta=a+(u-.5)*.178
      const size=r*(.013+.006*sin(i+t*3.2))
      const h=r*(.98+arch*sin(u*PI))
      const l=cos(theta)*h, m=sin(theta)*h
      v.cube(x+l*cos(b),y+m,z+l*sin(b),size,size,size,heat[(i+k)%3])
    }
  }
  v.glow=0
}

export function ingest(view,e,w,group) {
  const p=w.player,d=p.d,ratio=min(1,e.size/d)
  const major=e.earth||e.goal
  const duration=e.goal ? 1.85 : e.earth ? 1.52 : .135+.235*ratio+(e.partial?.08:0)
  const impact={ratio,name:e.name,earth:e.earth,goal:e.goal,partial:e.partial,
    age:0,duration,ink:null}
  if (!major) view.debris.eat(e,group,w)
  if (ratio<.048) return
  // Reserve the most important bite during a crowded sweep of a block.
  if (view.hits.length<36 || major || ratio>.55) view.hits.push(impact)
  for (const part of group||[e]) {
    if (!major && view.swallow.length>=90) break
    if (part.hidden || part.terrain || d>part.max || d<part.min) continue
    let m=part.m
    while (m.far && d>=m.farAt) m=m.far
    if (!m.parts.length || m.extent*part.scale<.012*d) continue
    const piece={
      m:voxelModel(m,m.extent*part.scale*innerHeight/(d*3.4)),x:(part.x-p.x)/d,
      y:(part.y-view.ground)/d,z:(part.z-p.z)/d,scale:part.scale/d,
      ry:part.ry,age:0,duration,earth:e.earth,sun:e.goal,spin:part.x>p.x ? 1:-1,
      vx:p.vx,vz:p.vz
    }
    if (e.earth) piece.frame=fromOrbit(w)
    if (w.globe) {
      const f=tangent(horizon(w),part.x,part.z)
      piece.x=f[9]; piece.y+=f[10]; piece.z=f[11]
    }
    if (!impact.ink) impact.ink=e.earth?fragments[1]:e.goal?heat[2]:new T.Color(m.parts[m.parts.length>>1].color)
    view.swallow.push(piece)
    if (part.kit?.rotor) view.swallow.push({...piece,m:part.kit.rotor,ry:w.t*23+part.phase})
  }
}

// Peel strands of mantle and ocean off the shrinking body. Each strand
// starts on its limb and sweeps into the ring at a slightly different time.
function tides(v,f,x,y,z,t,size) {
  const palette=f.sun?heat:fragments
  v.glow=f.sun?2:1.15
  for(let j=0;j<4;j++) {
    for(let i=0;i<33;i++) {
      const p=(i+.5)/33, a=j*PI/2+f.spin*(4.3*p+4*t)
      const u=smooth(t,.028+p*.27,.16+p*.39)*(1-smooth(t,.58+p*.09,.78+p*.21))
      if(!u) continue
      const r=(.5*f.scale*size*(1-p)+.39*p+u*sin(PI*p)*.82)
      const b=(.016+.024*sin(i*61.8+j*24)**2)*u
      v.cube(x*(1-p)+r*cos(a),y*(1-p)+.4*p+.22*r*sin(a+.5),z*(1-p)+r*sin(a),
        b,b,1.67*b,palette[(i+3*j)%4],cos(a),sin(a))
    }
  }
  v.glow=0
}

// A held object keeps its material, silhouette and momentum as it lifts
// from the ground. At contact a single pulse drives sound, face and ring.
export function digest(view,w,dt) {
  const v=view.vox
  view.pop*=Math.exp(-dt*12)
  view.recoil+=(view.pop-view.recoil)*(1-Math.exp(-dt*6))
  view.inhale=0
  for(let i=view.swallow.length-1;i>=0;i--) {
    const f=view.swallow[i], t=(f.age+=dt)/f.duration
    if(t>=1){view.swallow.splice(i,1); continue}
    const major=f.sun||f.earth
    const q=smooth(t,0,1)
    const size=1-q*q
    const a=f.spin*q*(major?2.35:1.75),c=cos(a),s=sin(a)
    const lag=major?0:f.age*(1-q)*.44
    const dx=f.x-f.vx*lag,dz=f.z-f.vz*lag
    const lift=major?.38*sin(PI*t):0
    const x=(dx*c+dz*s+f.spin*lift)*size,z=(dz*c-dx*s-lift)*size
    const y=f.y*size+.415*q+sin(PI*t)*(major?.21:.27)
    if (f.earth) {
      const g={...f.frame,lon:f.frame.lon+.54*q,cx:x,cy:y,cz:z,r:f.frame.r*size}
      drawGlobe(v,w,g,view.camera,view.clock)
      view.air.show(x,y,z,g.r,false,size)
    } else {
      if (f.sun) {corona(v,view.air,x,y,z,f.scale*size*.5,view.clock);v.glow=1.95}
      v.model(f.m,x,y,z,f.scale*size*(major?1:1-.24*q),f.ry+a,
        sin(PI*q)*(major?.26:.45))
      v.glow=0
    }
    if (major) tides(v,f,x,y,z,t,size)
  }
  for(let i=view.hits.length-1;i>=0;i--) {
    const hit=view.hits[i], t=(hit.age+=dt)/hit.duration
    const special=hit.earth||hit.goal
    if(t<.89) {
      view.inhale=max(view.inhale,Math.sqrt(hit.ratio)*sin(t*PI))
      continue
    }
    view.hits.splice(i,1)
    view.pop=min(1,view.pop+hit.ratio*(hit.partial?1.23:.86))
    view.impact?.(hit)
    const count=special ? 84 : Math.round(hit.ratio*11)
    for(let j=0;j<count && view.sparks.length<220;j++) {
      const angle=j*2.4+view.clock
      view.sparks.push({age:0,duration:special?1.21:.38,angle,
        r:special ? 1.1+j%13*.25 : .32+.27*hit.ratio+.16*sin(j*4.12),
        tint:j%3?hit.ink||gold:gold,scale:special?.078:.026+.025*hit.ratio})
    }
  }
  v.glow=1.48
  for(let i=view.sparks.length-1;i>=0;i--) {
    const f=view.sparks[i], t=(f.age+=dt)/f.duration
    if(t>=1){view.sparks.splice(i,1);continue}
    const r=.35+Math.sqrt(t)*f.r, a=f.angle+t, s=f.scale*(1-t)
    v.cube(cos(a)*r,.43+.21*sin(f.angle)*r+.2*sin(t*PI),sin(a)*r,s,s,s*1.5,f.tint,cos(a),sin(a))
  }
  v.glow=0
}
