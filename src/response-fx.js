import * as T from 'three'

const {sin,cos,min,max,PI}=Math
const color = (hex,brightness=1)=>new T.Color(hex).multiplyScalar(brightness)
const smoke=[0x443f40,0x5a5350,0x6f6861,0x7d7871,0xa7a29a].map(c=>color(c))
const frost=color(0xb5ced0), vapor=color(0xe1dccb), sand=color(0xb5a289)
const ivory=color(0xfff6d7,3), ember=color(0xff7522,2.2), gold=color(0xffad3d,2)
const red=color(0xff2d1a,2), blue=color(0x2689ff,2.6), ice=color(0x86ddff,1.7)
const sides=[-1,1]

// Small depth-tested halos, drawn together. These light the individual
// signal lamps and passing shots without an extra light per vehicle.
class Halos extends T.Points {
  constructor() {
    const geo=new T.BufferGeometry()
    for (const [key,count] of [['position',3],['power',3],['width',1]]) {
      geo.setAttribute(key,new T.BufferAttribute(new Float32Array(160*count),count).setUsage(T.DynamicDrawUsage))
    }
    super(geo,new T.ShaderMaterial({
      uniforms:{halfPixels:{value:1}},
      blending:T.AdditiveBlending,depthWrite:false,transparent:true,
      vertexShader:`
        attribute vec3 power;
        attribute float width;
        uniform float halfPixels;
        varying vec3 vPower;
        void main(){
          vec4 mv=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*mv;
          gl_PointSize=clamp(halfPixels*projectionMatrix[1][1]*width/-mv.z,1.,164.);
          vPower=power;
        }`,
      fragmentShader:`
        varying vec3 vPower;
        void main(){
          vec2 p=gl_PointCoord*2.-1.;
          float d=dot(p,p);
          gl_FragColor=vec4(vPower, max(0.,1.-d)*(.69*exp(-d*7.)+.31*exp(-d*2.4)));
          #include <colorspace_fragment>
        }`
    }))
    this.frustumCulled=false
    this.n=0
  }
  shine(x,y,z,width,c,intensity) {
    const a=this.geometry.attributes
    if (this.n>=a.width.count) return
    a.position.setXYZ(this.n,x,y,z)
    a.power.setXYZ(this.n,c.r*intensity,c.g*intensity,c.b*intensity)
    a.width.setX(this.n++,width)
  }
  flush(w,height) {
    this.rotation.y=w.yaw
    this.material.uniforms.halfPixels.value=height*.5
    this.visible=this.n>0
    this.geometry.setDrawRange(0,this.n)
    if (this.visible) for (const a of Object.values(this.geometry.attributes)) a.needsUpdate=true
    this.n=0
  }
}

export class ResponseFX {
  halos=new Halos()
  constructor(scene) {
    scene.add(this.halos)
  }
  // Light bars and rotor assemblies share the body's origin, so the
  // silhouette stays together during braking and orbit changes.
  equipment(v,w,e,x,y,z,s,motion) {
    const kit=e.kit
    if (kit.rotor) v.model(kit.rotor,x,y,z,s,w.t*(motion?23:6)+e.phase)
    if (kit.flashA) {
      const lit=sin(15*w.t+e.phase)>0
      v.model(lit?kit.flashA:kit.flashB,x,y,z,s,e.ry)
      const side=(lit?-1:1)*(kit.rotor?.9:.53)*s
      const lamp=lit?red:blue
      this.halos.shine(x+cos(e.ry)*side,y+(kit.rotor?3.81:2.27)*s,z-sin(e.ry)*side,
        min(.87,5.1*s),lamp,motion?.82:.3)
    }
    if (kit.rotor) {
      const l=s*(e.kind==='heli'?5.39:4.13)
      this.halos.shine(x+sin(e.ry)*l,y+.31*l,z+cos(e.ry)*l,l*.9,ivory,.35)
    }
    if (e.spec.wing) {
      const l=e.size/w.player.d
      this.halos.shine(x-sin(e.ry)*l*.59,y+.095*l,z-cos(e.ry)*l*.59,.51*l,
        e.kind==='jet'?ember:ice,.94)
    }
  }
  trails(v,w,e,ground) {
    const {x,z,d}=w.player
    const fly=e.spec.wing, boat=e.kind==='ship', width=e.size/d
    if (width<.05 || e.trail.length<2 || e.spec.rotor || e.spec.foot) return
    for (let i=e.trail.length-1;i>=1;i--) {
      const p=e.trail[i], last=e.trail[i-1], age=w.t-p.t
      const a=(p.x-x)/d,b=(p.z-z)/d,h=(p.y-ground)/d
      const c=cos(p.ry),s=sin(p.ry)
      if (fly) {
        const t=age/.55
        if (t>=1) break
        const u=(p.x-last.x)/d,q=(p.z-last.z)/d,l=Math.hypot(u,q)
        const size=width*(.061-.048*t)
        for (const j of sides) {
          const k=width*j*(.24+.12*t)
          v.cube(a-u*.5-s*width*.52+c*k,h+.103*width,b-q*.5-c*width*.52-s*k,
            size,size*.88,l*(1-.67*t),i%4?frost:vapor,c,s)
        }
      } else if (boat) {
        for (const j of sides) {
          const k=width*j*(.12+age*.45)
          const r=width*max(.008,.058-.075*age)
          v.cube(a+c*k-s*width*.37,h+.01,b-s*k-c*width*.37,r,r*.5,r*2.6,frost,c,s)
        }
      } else {
        if (age>.4 || Math.hypot(p.x-last.x,p.z-last.z)<.004*d) continue
        const dx=(i%2?1:-1)*width*.19
        const r=width*.092*(1-age*2.46)
        v.cube(a+c*dx-s*width*.46,h+age*width*.42,b-s*dx-c*width*.46,r,r,r,sand)
      }
    }
  }
  volley(v,w,ground,motion) {
    const {x,z,d}=w.player
    const r=w.response
    for (const shot of r.shots) {
      const t=(w.t-shot.start)/shot.duration, power=shot.energy
      const x0=(shot.x-x)/d, y0=(shot.y-ground)/d, z0=(shot.z-z)/d
      const angle=Math.atan2(x0,z0)
      const dx=sin(angle),dz=cos(angle)
      const hot=shot.blue?ice:shot.heavy?ember:gold
      // A tapering strand of luminous cubes bends toward the orbit ring.
      // The head is a little brighter than the trail and vanishes on impact.
      for (let i=0;i<10;i++) {
        const u=t-i*.025
        if (u<0) break
        const a=sin(PI*u), drift=a*shot.curve
        const px=x0*(1-u)+.46*u*dx+dz*drift
        const pz=z0*(1-u)+.46*u*dz-dx*drift
        const py=y0*(1-u)+u*.47+a*(shot.heavy?.62:.18)
        const size=(.029+.068*power)*(1-.079*i)
        v.cube(px,py,pz,size,size,size*(i===0?1.2:1.64),i<2?ivory:hot,dz,dx)
        if (!i) this.halos.shine(px,py,pz,size*6.7,hot,motion?.77:.3)
      }
      if (t<.29 && motion) this.halos.shine(x0,y0,z0,.76*power,hot,(.29-t)*3.35)
    }
    for (const hit of r.sparks) {
      const t=(w.t-hit.start)/.34
      for (let i=0;i<10;i++) {
        const a=hit.a+(i-5)*.075+2.46*t
        const reach=.56+t*(.21+.28*sin(i*2.17))
        const s=(1-t)*(.03+.035*hit.energy)
        v.cube(sin(a)*reach,.39+t*(.33+.39*cos(i*3))-t*t*.28,cos(a)*reach,
          s,s,s,i%3===0 ? ivory:hit.blue?ice:gold)
      }
    }
  }
  collapse(v,w,ground) {
    const p=w.player,d=p.d
    for (const site of w.response.smoke) {
      const age=w.t-site.start,size=site.size/d
      const x=(site.x-p.x)/d, z=(site.z-p.z)/d
      if (size<.05 || x*x+z*z>64) continue
      const h=(site.y-ground)/d
      // Stagger rising clumps of dust. Height and wind use the size of
      // the destroyed structure, so older plumes shrink as the city recedes.
      for (let i=0;i<20;i++) {
        const t=(age-i*.052)/2.1
        if (t<=0 || t>=1) continue
        const a=i*2.4+site.seed,l=(.18+.39*t)*size
        const u=cos(a)*l+(t*t+.35*t)*size
        const vY=h+size*(t*1.91+.07+.14*cos(i*1.71))
        const rad=(.17+.072*sin(i*.7))*size*sin(PI*Math.sqrt(t))
        v.cube(x+u,vY,z+sin(a)*l,rad*1.21,rad,rad,smoke[Math.floor(t*4.99)])
      }
      if (age<.54) {
        this.halos.shine(x,h+size*.18,z,size*1.35,ember,.39*(1-age/.54))
        for (let j=0;j<6;j++) {
          const a=j*2.4+site.seed,s=size*.074*(1-age/.54)
          v.cube(x+cos(a)*size*.36,h+size*(.1+age*(j%3+.6)),z+sin(a)*size*.36,s,s,s,ember)
        }
      }
    }
  }
  draw(v,w,ground,height,motion) {
    const r=w.response
    if (r && !w.finished) {
      r.crowd?.draw(v,w,ground)
      for (const e of r.units) if (!e.dead && !e.hidden) this.trails(v,w,e,ground)
      this.collapse(v,w,ground)
      this.volley(v,w,ground,motion)
    }
    this.halos.flush(w,height)
  }
}
