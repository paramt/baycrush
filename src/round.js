import * as T from 'three'
import { circumference } from './globe.js'
import { land, climate } from './planet-map.js'

const {PI,sin,cos,abs,min,max,floor,atan2,hypot}=Math
const radians=2*PI/circumference
const smooth=T.MathUtils.smoothstep
const palette=new Map()
function color(rgb) {
  if (!palette.has(rgb)) palette.set(rgb,new T.Color(rgb))
  return palette.get(rgb)
}
const ocean=[0x255f86,0x26658f,0x296d96,0x286b93]
const ice=[0xb8d6d9,0xcddfe3,0xe4f0ec,0xd8eaf1]
const shade=new T.Color()
const sample={}
const cell=new Float64Array(12)

// The camera rides a tangent to the globe. By escape altitude it sees
// the Earth off its left shoulder, exactly where the orbital flight begins.
export function horizon(w) {
  const {x,z,d}=w.player
  const depart=w.escape?.bend ?? 0
  const anchor=w.escape?.diameter ?? d
  const flight=T.MathUtils.lerp(smooth(anchor,940000,2200000),1,depart)
  const radial=T.MathUtils.lerp(smooth(anchor,590000,2200000),1,depart)
  const r=T.MathUtils.lerp(1/radians,6371000,radial)/d
  const tilt=(PI*.5+atan2(1.3,7.7))*flight
  const offset=T.MathUtils.lerp(r,hypot(7700000,1300000)/d,flight)
  const lat=-z*radians
  const bearing=w.globe?.bearing || 0
  return {
    bc:cos(bearing),bs:sin(bearing),
    r,lon:x*radians,lat,tilt,cx:-offset*sin(tilt),cy:-offset*cos(tilt),cz:0,
    c:cos(tilt),s:sin(tilt),up:sin(lat),out:cos(lat),flight
  }
}

export function fromOrbit(w,shrink=1) {
  const p=w.player,e=w.earth, facing=w.facing
  const tilt=facing?.tilt ?? 1.2
  const lat=facing?.lat ?? .63
  return {r:6371000/p.d*shrink,lon:(facing?.lon ?? -2.1)+e.ry,lat,tilt,
    bc:facing?.bc ?? 1,bs:facing?.bs ?? 0,
    cx:(e.x-p.x)/p.d*shrink,cy:e.y/p.d*shrink+.42*(1-shrink),cz:(e.z-p.z)/p.d*shrink,
    c:cos(tilt),s:sin(tilt),up:sin(lat),out:cos(lat),flight:1}
}

// Three orthogonal basis vectors position an entire model on the tangent
// plane. No screen-space bending. At a pole, east and south turn together.
function basis(g,sl,cl,sp,cp,f) {
  const {s,c,up,out,bc,bs}=g
  const a=-sl*out, b=cp*cl*out+sp*up, k=sp*cl*out-cp*up
  const east=cl*bc-sl*up*bs, normal=sl*cp*bc+(cp*cl*up-sp*out)*bs
  const south=sl*sp*bc+(sp*cl*up+cp*out)*bs
  f[0]=east*c+s*a; f[1]=-east*s+c*a; f[2]=-sl*up*bc-cl*bs
  f[3]=normal*c+s*b; f[4]=-normal*s+c*b; f[5]=(cp*cl*up-sp*out)*bc-sl*cp*bs
  f[6]=south*c+s*k; f[7]=-south*s+c*k; f[8]=(sp*cl*up+cp*out)*bc-sl*sp*bs
  f[9]=g.cx+g.r*f[3]; f[10]=g.cy+g.r*f[4]; f[11]=g.cz+g.r*f[5]
  return f
}

export function tangent(g,x,z,f=cell) {
  const lon=x*radians-g.lon,lat=-z*radians
  return basis(g,sin(lon),cos(lon),sin(lat),cos(lat),f)
}

// The same 1.5 degree cells that carry continents and collision groups
// become solid columns, subdivided near the camera. The inner ends overlap
// so water, scars and terraces meet even on a sharply curved horizon.
export function drawGlobe(v,w,g,camera,t,coast) {
  const grid=w.globe?.grid ?? w.chart
  const eye=camera.position, {r,cx,cy,cz}=g
  const ex=eye.x-cx,ey=eye.y-cy,ez=eye.z-cz
  const clip=camera.projectionMatrix.elements, view=camera.matrixWorldInverse.elements
  const sub=r>55?16:r>27?8:r>13?4:r>6.7?2:1
  const n=120*sub, delta=PI/n, edge=delta*r
  const detail=sub===1?1:smooth(r,sub===2?6.7:13,sub===2?9:18)
  const hScale=min(edge*sub,.09*r)
  const elev=w.terrain
  const mix=coast?.blend || 0
  // Register the local metric grid on the curved chart. The map stretches
  // with latitude, so adjust east and south independently as we pull out.
  const px=coast?.player
  const sine=new Float64Array(2*n), cosine=new Float64Array(2*n)
  for(let i=0;i<2*n;i++){
    const a=(i+.5)*delta-PI-g.lon
    sine[i]=sin(a);cosine[i]=cos(a)
  }
  const f=cell
  v.frame=f
  for(let j=0;j<n;j++){
    const lat=PI/2-(j+.5)*delta
    const cp=cos(lat),sp=sin(lat), row=floor(j/sub)*240
    if (r>12 && sp*g.up+cp*abs(g.out)<1-185/(r*r)) continue
    // A ring of 1,920 slivers at a pole can fill just a few pixels.
    // Merge subdivisions of the same column along short parallels.
    const stride=cp<.12?sub:cp<.33?min(sub,2):1
    const width=edge*(cp+delta*.56)*1.025*stride
    for(let i=0;i<2*n;i+=stride) {
      const sl=sine[i],cl=cosine[i]
      if (r>12 && cp*cl*g.out+sp*g.up<1-185/(r*r)) continue
      basis(g,sl,cl,sp,cp,f)
      const facing=ex*f[3]+ey*f[4]+ez*f[5]
      if (facing<r-.55 || abs(f[9])>12 || f[11]>10 || f[11]<-15) continue
      // Restrict expensive coastal samples to the camera frustum plus a
      // generous margin for shadow casters, raised ground and edge seams.
      const dist=-(view[6]*f[10]+view[10]*f[11]+view[14])
      const margin=.6+1.35*hScale
      if(abs(f[9])>dist/clip[0]+margin ||
        abs(view[5]*f[10]+view[9]*f[11]+view[13])>dist/clip[5]+margin)continue
      const col=floor(i/sub), tile=grid?.[row+col]
      const lon=(i+.5)*delta-PI
      let seed=Math.imul(col+37,0x58f38ded)^Math.imul(floor(j/sub)+127,0x7e8576b1)
      seed=Math.imul(seed^(seed>>>16),0x85ebca6b)
      seed=(seed^seed>>>13)>>>0
      const micro=(i*271^j*373)&7
      const rough=((seed&7)+detail*(micro-3.5)*.23)/7
      const sea=grid ? !tile || tile.reef : !land(lon*180/PI,lat*180/PI)
      const scar=tile?.owner.dead
      let rgb, h
      if (scar) {
        const flood=w.globe ? smooth(w.t-(tile.submerged??Infinity),0,.64) : tile.submerged!==undefined?1:0
        h=hScale*((flood-1)*.19+.015*rough)
        rgb=flood<.17 ? 0x674d40 : flood<.66 ? 0x74a8ad : ocean[seed&3]
      } else if (sea) {
        const shine=sin(col*.86+j/sub*.38+t*.73)
        rgb=tile?.rgb ?? (abs(lat)>1.34?ice:ocean)[seed&3]
        h=hScale*(.021*shine+.017*rough)
      } else {
        rgb=tile?.rgb ?? climate(lon*180/PI,lat*180/PI,(seed&3)>1)
        h=hScale*(.119+.125*rough)
      }
      if (elev && (elev.cuts.size || elev.waves.size)) {
        const cut=elev.depth(lon/radians,-lat/radians)/w.player.d
        if (cut) {
          h-=min(cut,.35*hScale)
          rgb=sea?0x155375:0x775443
        }
      }
      shade.copy(color(rgb)).multiplyScalar(.91+.115*rough)
      if(coast) {
        const inland=smooth(mix+.025*(abs(f[9])+abs(f[11]))+.065*(rough-.5),.16,1)
        if(inland<1) {
          coast.terrain.sample(px.x+px.d*f[9]/coast.mx,px.z+px.d*f[11]/coast.mz,px.d,sample)
          const swell=sample.water ? .009*sin(i*.4+j*.76+1.4*t) : 0
          h=T.MathUtils.lerp(max(-.42*hScale,sample.h)+swell,h,inland)
          const tint=color(sample.rgb)
          const brightness=.89+.14*rough+.027*micro
          shade.r=shade.r*inland+tint.r*brightness*(1-inland)
          shade.g=shade.g*inland+tint.g*brightness*(1-inland)
          shade.b=shade.b*inland+tint.b*brightness*(1-inland)
        }
      }
      const depth=.6*hScale+h
      v.cube(0,h-depth*.5,0,width,depth,edge*1.027,shade)
      // Disconnected bands of high, thin cloud above the solid limb.
      if (sub===1 && abs(lat)<1.15 && (seed&15)<10) {
        const a=lon+.006*t
        const line=sin(lat*22+3*sin(a*6+lat*3)+.75*sin(a*15))
        if (line>.78 && cos(a*4+lat*5)>.13 && r<6.4) {
          const puff=(1-smooth(r,3.5,6.4))*edge
          v.cube(0,.39*hScale,0,puff*cp*1.22,puff*.16,puff*.93,color(ice[seed&3]))
        }
      }
    }
  }
  v.frame=null
}

// Translucent atmosphere behind the solid voxel limb. Its inner edge is
// depth tested against the planet, including mountains and raised islands.
export class Atmosphere extends T.Mesh {
  constructor() {
    super(new T.SphereGeometry(1,72,48),new T.ShaderMaterial({
      side:T.BackSide, blending:T.AdditiveBlending, transparent:true,depthWrite:false,
      uniforms:{sun:{value:false},power:{value:1}},
      vertexShader:`
        varying float falloff;
        void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          falloff=dot(normalize(normalMatrix*normal),normalize(p.xyz));
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`
        varying float falloff;
        uniform bool sun;
        uniform float power;
        void main(){
          float t=clamp(falloff/(sun?.68:.38),0.,1.);
          vec3 tint=sun?vec3(1.,.32,.042):vec3(.19,.56,.86);
          gl_FragColor=vec4(tint,power*t*t*(sun?.84:.43));
          #include <colorspace_fragment>
        }`
    }))
    this.visible=false
  }
  show(x,y,z,r,sun=false,power=1) {
    this.visible=r>.001 && power>0
    this.position.set(x,y,z)
    this.scale.setScalar((sun?1.33:1.075)*r)
    this.material.uniforms.sun.value=sun
    this.material.uniforms.power.value=power
  }
}
