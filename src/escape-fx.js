import { Color, MathUtils } from 'three'
import { separation } from './liftoff.js'

const {sin,cos,PI,sqrt}=Math
const ease=MathUtils.smoothstep
const ice=[0x76a7b6,0x49819d,0xc6d7cd,0x86baba,0x5f8296].map(c=>new Color(c))
const gold=[0xe69b51,0xffe2a1,0xffca77,0xcb7e4c,0xe8cca0].map(c=>new Color(c))
const shade=new Color()

// Peel small clusters of ice and atmosphere off the near hemisphere.
// Distribute the start points on the actual rotating globe. Each filament
// curls into the same golden orbit around the character as a regular bite.
export function escapeDebris(v,g,flight,angle) {
  const {elapsed:t,hold,wave}=flight
  const ca=cos(angle),sa=sin(angle)
  const burst=t-separation
  const fade=ease(t,0,1)*(1-ease(burst,0,.58))
  if(fade>0) {
    const turn=.86*t+.55*hold
    const r=g.r*1.04
    const nx=sin(g.tilt),ny=cos(g.tilt)
    v.glow=.93+.34*hold
    for (let j=0;j<270;j++) {
      const arm=j%3
      const u=(j*.4274+turn*.76)%1, a=arm*2*PI/3+turn+u*3.72
      const spread=.31+j%13*.028, h=spread*cos(a-u*2.83), k=spread*sin(a-u*2.83)
      const reach=sqrt(1-h*h-k*k)
      const x=g.cx+r*(nx*reach+ny*h), y=g.cy+r*(ny*reach-nx*h), z=r*k
      const mix=ease(u,0,.93)
      const orbit=.55+.47*(1-u)+.028*sin(j*623.3)
      const bx=cos(a)*orbit, by=sin(a)*orbit, bz=.26*sin(a+.71)
      const size=(.012+.031*(.5+.5*sin(j*71.28)))*fade*sin(PI*u)**.58
      shade.copy(ice[j%5]).lerp(gold[j%5],ease(u,.54,.98))
      v.cube(x+(bx-x)*mix,y+(.42+ca*by+sa*bz-y)*mix,z+(-sa*by+ca*bz-z)*mix,
        size,size*1.23,size,shade,cos(a),sin(a))
    }
  }
  // At the downbeat the two halves of the wake separate. The outer
  // grains have more momentum and coast out beyond the edge of the lens.
  if (burst>0 && wave>0) {
    v.glow=1.82
    for(let i=0;i<228;i++) {
      const a=i*2.39996, f=.5+.5*cos(i*673.44)
      const k=1-Math.exp(-1.56*burst*(.68+.58*f))
      const front=i%4===0
      const r=.54+k*(front?6.3:1.5+4.6*f)
      const spin=a+k*.33, depth=sin(a*13)*k*1.7
      const up=sin(spin)*r*(front?.86:.45+f*.61)
      const size=(front?.045:.018+.019*f)*sqrt(wave)*(1-.68*k)
      v.cube(cos(spin)*r,.43+ca*up+sa*depth,-sa*up+ca*depth,
        size*1.26,size,size,front || i%3 ? gold[i%5] : ice[i%5],cos(a),sin(a))
    }
  }
  v.glow=0
}
