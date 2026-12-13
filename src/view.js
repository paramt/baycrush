import * as T from 'three'
import { Atmosphere, drawGlobe, horizon, fromOrbit, tangent } from './round.js'
import { ingest, digest, corona } from './consume.js'
import { Light, blockMaterial } from './light.js'
import { Debris } from './debris.js'
import { ResponseFX } from './response-fx.js'
import { voxelModel } from './voxel-model.js'
import { Hero } from './hero.js'
import { escapeDebris } from './escape-fx.js'
import { randomFrom } from './world.js'
import { fov, tilt, viewportScale, streetSpan, speedZoom } from './framing.js'

const colors = new Map()
function rgb(c) {
  if (!colors.has(c)) colors.set(c, new T.Color(c))
  return colors.get(c)
}

// Keep the GPU coordinate system in player diameters, centred under the
// character. The same depth/shadow precision then works for crumbs and Earth.
class Voxels {
  constructor(scene) {
    const geometry = new T.BoxGeometry()
    geometry.setAttribute('pitch',new T.InstancedBufferAttribute(new Float32Array(32768),1))
    this.mesh = new T.InstancedMesh(geometry,blockMaterial(),32768)
    this.mesh.frustumCulled = false
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.setColorAt(0, rgb(0xffffff))
    scene.add(this.mesh)
    this.reset()
  }
  reset() {
    this.n = 0
    this.frame=null
    this.glow=0
    this.a = this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage).array
    this.c = this.mesh.instanceColor.setUsage(T.DynamicDrawUsage).array
    this.pitches = this.mesh.geometry.attributes.pitch.setUsage(T.DynamicDrawUsage).array
  }
  grow() {
    const count = this.n * 2
    const mesh = this.mesh
    mesh.dispose()
    mesh.geometry.dispose()
    const pitch=new T.InstancedBufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage)
    pitch.array.set(this.pitches)
    mesh.geometry.setAttribute('pitch',pitch)
    this.pitches=pitch.array
    mesh.instanceMatrix = new T.InstancedBufferAttribute(new Float32Array(count*16),16).setUsage(T.DynamicDrawUsage)
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
    mesh.instanceMatrix.array.set(this.a)
    mesh.instanceColor.array.set(this.c)
    this.a = mesh.instanceMatrix.array
    this.c = mesh.instanceColor.array
  }
  cube(x,y,z,w,h,l,color,cos=1,sin=0,pitch=0) {
    if (this.n*16 >= this.a.length) this.grow()
    const o = this.n*16, m = this.a
    m[o]=w*cos; m[o+2]=-w*sin; m[o+5]=h
    m[o+8]=l*sin; m[o+10]=l*cos
    m[o+12]=x; m[o+13]=y; m[o+14]=z; m[o+15]=1
    const f=this.frame
    if (f) {
      // Apply a local east/up/south tangent frame to the model, including
      // its normals and all three axes of each individual cuboid.
      for (let j=0;j<3;j++) {
        const a=f[j], b=f[3+j], c=f[6+j]
        m[o+j]=w*(a*cos-c*sin)
        m[o+4+j]=h*b
        m[o+8+j]=l*(a*sin+c*cos)
        m[o+12+j]=a*x+b*y+c*z+f[9+j]
      }
    } else m[o+1]=m[o+4]=m[o+6]=m[o+9]=0
    const i = this.n*3
    this.c[i]=color.r; this.c[i+1]=color.g; this.c[i+2]=color.b
    this.pitches[this.n]=this.glow ? -this.glow : pitch
    this.n++
  }
  model(m,x,y,z,s,angle,breakup=0) {
    const cos = Math.cos(angle), sin = Math.sin(angle)
    const pitch = (m.pitch || 0)*s
    let index=0
    for (const part of m.parts) {
      const {a,b,c,cs,sn} = part
      if (Math.max(a,b,c)*s<.004) continue
      const color = part.rgb ??= rgb(part.color)
      const u=cs*cos-sn*sin, v=sn*cos+cs*sin
      const px=x+s*(cos*part.x+sin*part.z), py=y+s*part.y, pz=z+s*(cos*part.z-sin*part.x)
      if (!breakup) {
        this.cube(px,py,pz,a*s,b*s,c*s,color,u,v,pitch)
        continue
      }
      // Free the merged solids, then open seams between them before the
      // vortex closes. Each part's angular momentum stays fixed for the bite.
      const seed=Math.imul(++index,0x9e3779b9)
      const spin=breakup*((seed&127)/127-.5)*2.6
      const r=1-.33*breakup
      const shift=breakup*Math.min(.25,m.extent*s)
      const dx=((seed>>>9&255)/255-.5)*shift
      const dz=((seed>>>19&255)/255-.5)*shift
      const lift=((seed>>>15&255)/255-.3)*shift
      const ca=Math.cos(spin), sa=Math.sin(spin)
      this.cube(px+dx,py+lift,pz+dz,a*s*r,b*s*r,c*s*r,color,u*ca-v*sa,v*ca+u*sa,pitch*r)
    }
  }
  flush() {
    this.mesh.count = this.n
    for (const attr of [this.mesh.instanceMatrix,this.mesh.instanceColor,this.mesh.geometry.attributes.pitch]) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,Math.max(1,this.n)*attr.itemSize)
      attr.needsUpdate = true
    }
  }
}

function firmament() {
  const coords = [], tint = [], rng = randomFrom(206)
  for (let i=0;i<1040;i++) {
    coords.push(100*rng()-50,0,72*rng()-36)
    const light = rng()**5*.79+.045
    tint.push(.7*light,.85*light,light)
  }
  const geo = new T.BufferGeometry()
  const pos=new T.Float32BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',pos)
  geo.setAttribute('color', new T.Float32BufferAttribute(tint,3))
  // The sky covers the viewport even when the camera is grazing the
  // surface. Keep it behind every solid and the atmospheric scattering.
  const stars=new T.Points(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,vertexColors:true,
    uniforms:{power:{value:1}},
    vertexShader:`
      varying vec3 tint;
      void main() {
        tint=color;
        gl_Position=vec4(position.x/50.,position.z/36.,.99999,1.);
        gl_PointSize=1.2+color.b*1.8;
      }`,
    fragmentShader:`
      uniform float power;
      varying vec3 tint;
      void main(){
        vec2 p=gl_PointCoord-.5;
        gl_FragColor=vec4(tint,power*(1.-smoothstep(.02,.30,dot(p,p))));
        #include <colorspace_fragment>
      }`
  }))
  stars.renderOrder=-1
  stars.frustumCulled=false
  stars.scroll=(x,z)=>{
    // Wrap individual stars far beyond the viewport, not the camera.
    for (let i=0;i<coords.length;i+=3) {
      const u=coords[i]-x,v=coords[i+2]+z
      pos.array[i]=u-100*Math.round(u/100)
      pos.array[i+2]=v-72*Math.round(v/72)
    }
    pos.needsUpdate=true
  }
  return stars
}

function cameraFloor(w) {
  const {x,z,d}=w.player
  const y=w.height(x,z)
  if (d>=1 || !w.terrain) return y
  // A curb can be several character diameters high at the picnic scale.
  const surface=w.terrain.surfaceAt(x,z,d)
  return surface+(y-surface)*T.MathUtils.smoothstep(d,.28,1)
}

export class View {
  scene = new T.Scene()
  foreground = new T.Scene()
  camera = new T.PerspectiveCamera(fov,1,.32,60)
  swallow = []
  sparks = []
  hits = []
  air = new Atmosphere()
  haze = new T.Fog(0xb8bfba,12,22)
  blue = new T.Color(0x010307)
  black = new T.Color(0x000000)
  night = new T.Color()
  hero = new Hero()
  stars = firmament()
  debris = new Debris()
  responseFX = new ResponseFX(this.scene)
  sun = new T.DirectionalLight(0xffddab,2.58)
  constructor(canvas) {
    this.renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
    const renderer = this.renderer
    renderer.autoClear = false
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
    this.light = new Light(renderer)
    const sun = this.sun
    sun.position.set(-15,16,-7)
    sun.castShadow = true
    sun.shadow.mapSize.set(1536,1536)
    sun.shadow.bias = -.00022
    sun.shadow.normalBias = .006
    this.sky = new T.HemisphereLight(0xc6dafa,0xe9c19a,1.64)
    this.scene.add(this.sky,sun,this.stars,this.air)
    this.foreground.add(this.hero.group)
    this.vox = new Voxels(this.scene)
    this.resize()
    this.speed = 0
    this.pop = 0
    this.clock = 0
  }
  resize() {
    const aspect = innerWidth / innerHeight
    this.camera.aspect = aspect
    if (this.response) this.response.aspect=aspect
    this.camera.updateProjectionMatrix()
    this.renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2800000/(innerWidth*innerHeight))))
    this.renderer.setSize(innerWidth,innerHeight,false)
    this.light.resize(this.renderer)
    const r = Math.max(8,4.6*aspect)
    Object.assign(this.sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:54})
    this.sun.shadow.camera.updateProjectionMatrix()
  }
  enter(w,continuing=false) {
    this.response=w.response
    if (this.response) this.response.aspect=this.camera.aspect
    if (!continuing) {
      this.swallow.length=this.sparks.length=this.hits.length=0
      this.pop=this.speed=this.recoil=this.inhale=0
      this.starX=this.starZ=0
    }
    this.debris.reset()
    w.onDig=this.debris.burst.bind(this.debris)
    this.hero.group.position.set(0,0,0)
    this.ground=cameraFloor(w)
  }
  eat(e,w,group) { ingest(this,e,w,group) }

  render(w,dt,transition=0) {
    const p=w.player, d=p.d
    const rise=cameraFloor(w)-this.ground
    this.ground+=rise*(Math.abs(rise)>d?1:1-Math.exp(-dt*9))
    const cY=Math.cos(w.yaw), sY=Math.sin(w.yaw)
    this.speed+=(Math.hypot(p.vx,p.vz)/3.8-this.speed)*(1-Math.exp(-5*dt))
    this.clock+=dt
    const win=T.MathUtils.smoothstep(transition,.61,.96)
    const lift=T.MathUtils.smoothstep(d,860000,2200000)
    const bend=T.MathUtils.smoothstep(d,134000,590000)
    const flight=this.motion && w.escape
    const hold=flight?.hold || 0, wave=flight?.wave || 0
    const angle=tilt(w.yaw)-.385*bend+.52*lift-.235*hold+.078*wave
    const camera=this.camera
    let span=streetSpan-1.2*lift
    if(this.motion) {
      // Draw close as the beat stretches, then open out on the chord.
      span*=speedZoom(this.speed)*(1-.237*hold+.42*wave)
      const peak=this.swallow.find(f=>f.earth || f.sun)
      if(peak)span*=1-.255*Math.sin(Math.PI*Math.min(1,peak.age/peak.duration))**2
    }
    span*=viewportScale(camera.aspect)
    if(win)span*=1-.18*win
    const dist=span/(2*Math.tan(camera.fov*Math.PI/360))
    camera.position.set(0,dist*Math.sin(angle)+.32,dist*Math.cos(angle))
    const rumble=this.motion && !w.finished ? (w.response?.shake || 0)*.044+this.pop*.022:0
    camera.lookAt(rumble*Math.sin(this.clock*42),.32+rumble*Math.cos(this.clock*51),0)
    camera.updateMatrixWorld()
    const mix=w.next ? w.blend || 0:0
    if (w.globe || w.earth || w.next?.globe) {
      // Integrate in screen space. Coordinate rebasing at liftoff and
      // solar-scale velocities must never whip the background past us.
      const rate=this.motion && !w.finished ? (w.earth?.dead ? .48 : 1.35)*dt : 0
      this.starX+=p.vx*rate
      this.starZ+=p.vz*rate
      this.stars.scroll(this.starX,this.starZ)
    }
    if (w.region===1 && mix>0) {
      // The two scales resolve on the same set of columns. Only the
      // initial change of lattice needs a short antialiasing pass.
      const seam=T.MathUtils.smoothstep(mix,0,.09)
      if(seam<1) this.layer(w,dt,-1,span,angle,dist,win)
      this.layer(w,seam<1?0:dt,seam,span,angle,dist,win,w.next)
    } else this.layer(w,dt,1,span,angle,dist,win)
    const pulse=this.motion && !w.finished ? w.response?.pulse || 0:0
    this.hero.animate({vx:p.vx*cY+p.vz*sY,vz:p.vz*cY-p.vx*sY},this.clock,
      this.pop,angle,win,pulse,this.inhale,this.recoil)
    if (flight) {
      this.hero.orbit.scale.multiplyScalar(1-.16*hold+.61*wave)
      this.hero.flare.material.opacity+=.25*hold+.54*wave
      this.hero.body.rotation.z+=.18*hold-.23*wave
      this.hero.shade.visible=false
    }
    const offset=.139*span*win
    this.hero.group.position.set(0,offset*Math.cos(angle),-offset*Math.sin(angle))
    this.renderer.clearDepth()
    this.renderer.render(this.foreground,camera)
  }

  layer(w,dt,blend,span,angle,dist,win,chart=null) {
    const p=w.player, d=p.d, camera=this.camera
    const cY=Math.cos(w.yaw),sY=Math.sin(w.yaw)
    const ground=this.ground
    const globe=chart?horizon(chart):w.globe?horizon(w):null
    const flight=this.motion && w.escape
    const hold=flight?.hold || 0, wave=flight?.wave || 0
    const orbit=w.escape && w.blend>0 ? w.next : null
    // Stretch the gap between the ring and the limb on the first
    // orbital chord, then settle onto the exact orbital coordinates.
    if (wave) {
      globe.cx-=1.27*wave
      globe.cy-=.33*wave
    }
    const space=w.ground===null
    const r=this.renderer
    const dusk=T.MathUtils.smoothstep(Math.log(d),1.4,5.2)
    this.sun.intensity=chart?2.21+.82*w.blend:space||globe?3.03-1.87*hold+1.34*wave:2.84-.63*dusk
    this.sky.intensity=space?1.25:1.6-.12*dusk-.91*hold-(orbit ? .23*w.blend : 0)
    this.scene.fog=w.heading && !chart?this.haze:null
    this.haze.near=dist+span*(1.1-1.65*w.yaw)
    this.haze.far=dist+span*1.59
    const quiet=w.earth?.dead?T.MathUtils.smoothstep(w.t-w.eclipse,.78,4.1):0
    this.stars.visible=space||!!globe
    this.stars.material.uniforms.power.value=.85-quiet*.58-.45*hold+.65*wave
    r.setClearColor(this.stars.visible?(quiet?this.night.copy(this.blue).lerp(this.black,quiet):this.blue):rgb(w.ground),1)
    this.air.visible=false
    const v=this.vox
    v.reset()
    v.mesh.rotation.y=w.yaw
    if (globe||w.earth && !w.earth.dead) {
      const g=globe || fromOrbit(w)
      if (Math.abs(g.cx)<g.r+11 && Math.abs(g.cz)<g.r+11) {
        drawGlobe(v,chart||w,g,camera,this.clock,chart?w:null)
        this.air.show(g.cx,g.cy,g.cz,g.r,false,1+.8*hold+1.3*wave)
      }
    } else if(w.terrain) w.terrain.draw(v,w,ground,span,camera.aspect,angle,dist)
    const ca=Math.cos(angle),sa=Math.sin(angle),lens=span*.5/dist
    // One Earth and depth buffer throughout liftoff. The moons enter
    // around the limb in the same frame as the last surface objects.
    for (const source of chart || orbit ? [w,chart || orbit]:[w]) for (const e of source.entities) {
      if (win===1) break
      if (e.terrain || e.dead || e.earth || e.hidden || d<e.min || d>e.max) continue
      let m=e.m
      while (m.far && d>=m.farAt) m=m.far
      const s=e.scale/d
      let x=(e.x-source.player.x)/d,z=(e.z-source.player.z)/d,y=(e.y-ground)/d
      let scale=s*(1-win)
      const radius=m.extent*s
      let frame
      if (chart && source===w) {
        // The matching atlas model follows the original all the way
        // through the bend. Don't paint a second, shrinking copy.
        if (e.destination) continue
        x*=w.mx
        z*=w.mz
        y-=(x*x+z*z)/(2*globe.r)
        scale*=1-T.MathUtils.smoothstep(w.blend,.36,1)
      } else if (globe && source!==orbit) {
        frame=tangent(globe,e.x,e.z)
        const facing=frame[3]*(camera.position.x-globe.cx)+frame[4]*(camera.position.y-globe.cy)+frame[5]*(camera.position.z-globe.cz)
        if (facing<globe.r-.45) continue
        if(chart && e.coast) {
          frame[9]=T.MathUtils.lerp((e.coast.x-p.x)/d,frame[9],w.blend)
          frame[10]*=w.blend
          frame[11]=T.MathUtils.lerp((e.coast.z-p.z)/d,frame[11],w.blend)
        }
        x=frame[9]; z=frame[11]; y+=frame[10]
        scale*=1-T.MathUtils.smoothstep(globe.flight,.78,1)
        if(chart && !e.coast) scale*=T.MathUtils.smoothstep(w.blend,.17,.94)
      } else if ((space || source===orbit) && !e.goal) {
        if (source===orbit) scale*=w.blend
        if (!e.outer) {
          const retreat=source.earth.dead?T.MathUtils.smoothstep(source.t-source.eclipse,0,1.65):0
          scale*=(1-retreat)*(.16+.84*T.MathUtils.smoothstep(e.size/d,.025,.15))
        }
        if(e.outer) scale*=T.MathUtils.smoothstep(e.age,0,.52)
      }
      const top=y+m.top*s
      const rx=x*cY+z*sY,rz=z*cY-x*sY
      if (Math.max(m.extent,m.top-m.bottom)*scale<.004) continue
      const low=Math.min(0,y+m.bottom*s),shadow=Math.max(0,top)
      const half=span*.5+lens*((.32-low)*sa+(radius-rz)*ca)+.1
      if (top < -12 || Math.abs(rx)>half*camera.aspect+radius+(rx<0?shadow:0)
          || (top-.32)*ca-(rz-radius)*sa < -half
          || (low-.32)*ca-(rz+radius+.5*shadow)*sa > half) continue
      const pixels=Math.max(2*m.extent,m.top-m.bottom)*s*innerHeight/span
      const sink=source.terrain && (e.onGround || !e.update && !e.kit) && e.size<d*1.8 ? source.terrain.depth(e.x,e.z)/d:0
      if (e.goal) {
        corona(v,this.air,x,y,z,scale*.5,this.clock)
        v.glow=1.84+.13*Math.sin(this.clock*2.1)
      }
      if (frame) {
        v.frame=frame
        v.model(voxelModel(m,pixels),0,(e.y-ground)/d-sink,0,scale,e.ry)
        v.frame=null
      } else v.model(voxelModel(m,pixels),x,y-sink,z,scale,e.ry)
      v.glow=0
      if (e.kit && !w.finished && !w.escape?.airborne) this.responseFX.equipment(v,w,e,x,y-sink,z,scale,this.motion)
    }
    // A bite in progress spans both views, but ages only once per frame.
    digest(this,w,dt)
    this.debris.draw(v,w,ground,dt)
    this.responseFX.draw(v,w,ground,this.renderer.domElement.height,this.motion)
    if (flight) escapeDebris(v,globe,flight,angle)
    v.flush()
    this.light.render(r,this.scene,camera,space||!!globe,blend)
  }
}
