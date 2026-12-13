import * as T from 'three'
import { Light, blockMaterial } from './light.js'
import { Debris } from './debris.js'
import { ResponseFX } from './response-fx.js'
import { voxelModel } from './voxel-model.js'
import { Hero } from './hero.js'
import { randomFrom } from './world.js'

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
    const i = this.n*3
    this.c[i]=color.r; this.c[i+1]=color.g; this.c[i+2]=color.b
    this.pitches[this.n]=pitch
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
  for (let i=0;i<2000;i++) {
    coords.push(100*rng()-50,0,72*rng()-36)
    const light = rng()**2*.9+.1
    tint.push(.7*light,.85*light,light)
  }
  const geo = new T.BufferGeometry()
  const pos=new T.Float32BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',pos)
  geo.setAttribute('color', new T.Float32BufferAttribute(tint,3))
  const stars=new T.Points(geo,new T.PointsMaterial({size:2.5,vertexColors:true,sizeAttenuation:false}))
  stars.frustumCulled=false
  stars.scroll=(x,z)=>{
    // Wrap individual stars far beyond the viewport, not the camera.
    for (let i=0;i<coords.length;i+=3) {
      const u=coords[i]-x/8000000,v=coords[i+2]-z/8000000
      pos.array[i]=u-100*Math.round(u/100)
      pos.array[i+2]=v-72*Math.round(v/72)-8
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
  camera = new T.PerspectiveCamera(33,1,.32,60)
  swallow = []
  sparks = []
  // Stagger bursts, keeping them in screen space around the final character.
  fireworks = Array.from({length:9}, (_,i)=>({
    x: (i%2?1:-1)*(.2+Math.random()*.23), y:.36-.73*Math.random(),
    offset: i*.38, color:rgb([0xffbc26,0x48eaff,0xff68a2,0x8d6aff][i%4])
  }))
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
    this.stars.position.y = -17
    this.scene.add(this.sky,sun,this.stars)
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
    this.camera.updateProjectionMatrix()
    this.renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2800000/(innerWidth*innerHeight))))
    this.renderer.setSize(innerWidth,innerHeight,false)
    this.light.resize(this.renderer)
    const r = Math.max(8,4.6*aspect)
    Object.assign(this.sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:54})
    this.sun.shadow.camera.updateProjectionMatrix()
  }
  enter(w) {
    this.swallow.length = this.sparks.length = 0
    this.debris.reset()
    w.onDig = this.debris.burst.bind(this.debris)
    this.pop = this.speed = 0
    this.space = w.ground === null
    this.vox.mesh.rotation.y = w.yaw
    this.hero.group.position.set(0,0,0)
    this.ground = cameraFloor(w)
    this.scene.fog = w.heading ? new T.Fog(0xb8bfba, 12, 22) : null
    this.stars.visible = this.space
    this.sun.intensity = this.space ? 3.18 : 2.84
    this.sky.intensity = this.space ? 1.48 : 1.60
    this.renderer.setClearColor(this.space ? 0 : rgb(w.ground),this.space ? 0:1)
  }
  eat(e,w,group) {
    const p = w.player
    this.debris.eat(e,group,w)
    const m = e.m
    // Large structures tumble in as several fragments. Keep a hard cap
    // so a dense district never obscures the next screenful of buildings.
    for (const piece of group || [e]) {
      if (!piece.goal && this.swallow.length>=110) break
      if (piece.terrain || piece.hidden || p.d>piece.max || p.d<piece.min) continue
      let model = piece.m
      while (model.far && p.d>=model.farAt) model = model.far
      if (!model.parts.length || model.extent*piece.scale<.008*p.d) continue
      const duration = piece.goal ? 1.24 : group ? .32 + Math.random()*.18 : .32+.13*Math.min(1,piece.size/p.d)
      this.swallow.push({
        m:voxelModel(model,model.extent*piece.scale*innerHeight/(p.d*3.4)), x:piece.x, z:piece.z, y:piece.y, scale:piece.scale, ry:piece.ry,
        age:0, duration, goal:piece.goal
      })
      if (piece.kit?.rotor) this.swallow.push({
        m:piece.kit.rotor,x:piece.x,z:piece.z,y:piece.y,scale:piece.scale,
        ry:w.t*(this.motion?23:6)+piece.phase,age:0,duration
      })
    }
    const ratio = e.size/p.d
    this.pop = Math.min(1,this.pop+ratio*.84)
    const count = e.goal ? 100 : ratio*3
    for (let i=0;i<count && this.sparks.length<200;i++) {
      const a = Math.random()*Math.PI*2
      const r = .5+Math.random()*(e.goal?2:.53)
      const color = m.parts[i%m.parts.length]?.color ?? 0xffbf25
      this.sparks.push({age:0, x:p.x, z:p.z, vx:r*Math.cos(a),vz:r*Math.sin(a),
        vy:.2+Math.random()*1.2,size:.022+.048*Math.random(),color:rgb(i%3 ? color:0xb5d8da)})
    }
  }
  render(w,dt,transition=0) {
    const p = w.player, d = p.d
    const rise=cameraFloor(w)-this.ground
    this.ground += rise*(Math.abs(rise)>d ? 1:1-Math.exp(-dt*9))
    const ground = this.ground, cY = Math.cos(w.yaw), sY = Math.sin(w.yaw)
    this.vox.mesh.rotation.y = w.yaw
    const camera = this.camera
    const chase = 1-Math.exp(-5*dt)
    this.speed += (Math.hypot(p.vx,p.vz)/3.8-this.speed)*chase
    this.clock += dt
    this.pop *= Math.exp(-dt*7.5)
    const win = this.space ? T.MathUtils.smoothstep(transition,.33,1) : 0
    let span = this.space ? 5.45 : 6.65
    if (this.motion) span *= 1 + this.speed*.072
    span *= Math.max(1, .88/Math.pow(camera.aspect,.72))
    span *= this.space ? 1-.18*win : 1+.34*transition
    if (w.goal && this.motion) {
      const beat = Math.min(1, transition*(this.space ? 2 : 1.45))
      span *= 1-.4*Math.sin(Math.PI*beat)
    }
    const angle = this.space ? 1.09 : .955 - .27*w.yaw
    const dist = span/(2*Math.tan(camera.fov*Math.PI/360))
    camera.position.set(0,dist*Math.sin(angle)+.32,dist*Math.cos(angle))
    const rumble=this.motion && !w.finished ? (w.response?.shake || 0)*.049:0
    const dusk=this.space ? 0 : T.MathUtils.smoothstep(Math.log(d),1.4,5.2)
    this.sun.intensity=this.space?3.18:2.84-.63*dusk
    this.sky.intensity=this.space?1.48:1.6-.12*dusk
    if (this.scene.fog) {
      this.scene.fog.near = dist + span*(1.1-1.65*w.yaw)
      this.scene.fog.far = dist + span*1.59
    }
    camera.lookAt(rumble*Math.sin(this.clock*42),.32+rumble*Math.cos(this.clock*51),0)
    camera.updateMatrixWorld()
    if (this.space) this.stars.scroll(p.x,p.z)
    const v = this.vox
    v.reset()
    w.terrain?.draw(v,w,ground,span,camera.aspect,angle,dist)
    const ca=Math.cos(angle), sa=Math.sin(angle), lens=span*.5/dist
    for (const e of w.entities) {
      if (win===1) break
      if (e.terrain || e.dead || e.hidden || d < e.min || d > e.max) continue
      let m = e.m
      while (m.far && d>=m.farAt) m=m.far
      const s = e.scale/d
      const x = (e.x-p.x)/d, z = (e.z-p.z)/d, r = m.extent*s
      const y = (e.y-ground)/d, top = y + m.top*s
      const rx = x*cY+z*sY, rz = z*cY-x*sY
      if (Math.max(m.extent,m.top-m.bottom)*s<.004) continue
      // Bound the visible model and the shadow it can cast onto the frame.
      // The light is fixed relative to this camera as the city rotates.
      const low=Math.min(0,y+m.bottom*s), shadow=Math.max(0,top)
      const half=span*.5+lens*((.32-low)*sa+(r-rz)*ca)+.1
      if (top < -12 || Math.abs(rx)>half*camera.aspect+r+(rx<0?shadow:0)
          || (top-.32)*ca-(rz-r)*sa < -half
          || (low-.32)*ca-(rz+r+.5*shadow)*sa > half) continue
      const pixels = Math.max(2*m.extent,m.top-m.bottom)*s*innerHeight/span
      const sink = w.terrain && (e.onGround || !e.update && !e.kit) && e.size<d*1.8 ? w.terrain.depth(e.x,e.z)/d : 0
      v.model(voxelModel(m,pixels),x,y-sink,z,s*(1-win),e.ry)
      if (e.kit && !w.finished) this.responseFX.equipment(v,w,e,x,y-sink,z,s,this.motion)
    }
    for (let i=this.swallow.length-1;i>=0;i--) {
      const f = this.swallow[i], t = (f.age+=dt)/f.duration
      if (t>=1) { this.swallow.splice(i,1); continue }
      const pull = f.goal ? t*t*t : t
      const a = pull*pull*2.6, c = Math.cos(a), sn = Math.sin(a), l = (1-pull*pull)/d
      const x = (f.x-p.x)*l,z = (f.z-p.z)*l
      const lift = f.goal ? .78 : .36
      v.model(f.m,c*x+sn*z,(f.y-ground)*l+.46*t+lift*Math.sin(t*Math.PI),
        c*z-sn*x,f.scale*l*(1-.7*pull),f.ry+a,Math.sin(pull*Math.PI*.84))
    }
    for (let i=this.sparks.length-1;i>=0;i--) {
      const f = this.sparks[i], t = (f.age+=dt)/.51
      if (t>=1) { this.sparks.splice(i,1); continue }
      const a = Math.sqrt(t), s = f.size*(1-t*t)
      v.cube((f.x-p.x)/d+f.vx*a,.42+f.vy*t-t*t*.8,(f.z-p.z)/d+f.vz*a,s,s,s,f.color,Math.cos(t*6),Math.sin(t*6))
    }
    this.debris.draw(v,w,ground,dt)
    this.responseFX.draw(v,w,ground,this.renderer.domElement.height,this.motion)
    if (win>0) {
      const offset = .139*span*win
      this.hero.group.position.set(0,offset*Math.cos(angle),-offset*Math.sin(angle))
      for (const burst of this.fireworks) {
        const t=(this.clock*.53+burst.offset)%1
        const length = span*(.012+.14*Math.sqrt(t))*win
        const size = .014*span*(1-t)*win
        for (let i=0;i<31;i++) {
          const a=i*2.4, r=length*(.72+(i%4)*.1)
          const x=burst.x*camera.aspect*span+r*Math.cos(a)
          const y=burst.y*span+r*Math.sin(a)-t*t*.14*span
          v.cube(x,.32+Math.cos(angle)*y,-Math.sin(angle)*y,size,size,size,i%4?burst.color:rgb(0xfffbea))
        }
      }
    }
    v.flush()
    const pulse=this.motion && !w.finished ? w.response?.pulse || 0 : 0
    this.hero.animate({vx:p.vx*cY+p.vz*sY, vz:p.vz*cY-p.vx*sY},this.clock,this.pop,angle,win,pulse)
    const renderer = this.renderer
    this.light.render(renderer,this.scene,camera,this.space)
    renderer.clearDepth()
    renderer.render(this.foreground,camera)
  }
}
