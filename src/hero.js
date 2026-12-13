import * as T from 'three'

const box = new T.BoxGeometry()
function piece(group, color, x,y,z, w,h,d) {
  const mesh = new T.Mesh(box, new T.MeshBasicMaterial({color}))
  mesh.position.set(x,y,z)
  mesh.scale.set(w,h,d)
  group.add(mesh)
  return mesh
}

function glowMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(32,32,0,32,32,32)
  for (const [d,alpha] of [[0,1],[.25,.8],[.6,.36],[1,0]]) grad.addColorStop(d, 'rgba(255,255,255,'+alpha+')')
  ctx.fillStyle = grad
  ctx.fillRect(0,0,64,64)
  return new T.CanvasTexture(canvas)
}
function halo(parent, map, color, size, opacity) {
  const sprite = new T.Sprite(new T.SpriteMaterial({map,color,opacity,blending:T.AdditiveBlending,depthWrite:false}))
  sprite.scale.setScalar(size)
  parent.add(sprite)
  return sprite
}

// A stepped bevel on each edge, with discrete planes of indigo light.
export class Hero {
  group = new T.Group()
  body = new T.Group()
  orbit = new T.Group()
  eyes = []
  rocks = []
  constructor() {
    const glow = glowMap()
    this.group.add(this.body, this.orbit)
    const b = this.body
    const top = 0x465c69, black = 0x101720, side = 0x233341
    // Three crossing boxes form a cube minus the eight corner voxels.
    for (const dims of [[.63,.63,.45],[.63,.45,.63],[.45,.63,.63]]) {
      const face = new T.Mesh(box, [0x17222c,side,top,black,black,black].map(color=>new T.MeshBasicMaterial({color})))
      face.scale.set(...dims)
      b.add(face)
    }
    piece(b,0x7f929c,0,.316,-.2,.45,.006,.05)
    piece(b,0x667c8d,-.21,.316,.01,.056,.006,.37)
    piece(b,0x96a3ad,-.257,.316,-.158,.09,.006,.12)
    piece(b,0x35495a,-.316,.166,-.08,.006,.1,.28)
    for (const s of [-1,1]) {
      this.eyes.push(piece(b,0xfffce9,s*.127,.035,.32,.078,.178,.02))
      halo(b,glow,0xfdf1cd,.29,.4).position.set(s*.127,.035,.342)
    }
    this.mouth=piece(b,0x060c14,0,-.134,.321,.15,.055,.019)
    this.lip=piece(b,0xc38045,0,-.159,.335,.073,.018,.012)
    // A tilted, stepped belt of glowing solids around the gravity well.
    const ringCells = new Map()
    for (let i=0;i<512;i++) {
      const a = i*Math.PI/256
      const x = Math.round(14*Math.cos(a)), z = Math.round(14*Math.sin(a))
      ringCells.set(x+32*z,[x,z])
    }
    const ring = new T.InstancedMesh(box,new T.MeshBasicMaterial(),ringCells.size)
    const m = new T.Matrix4(), color = new T.Color()
    let index = 0
    for (const [x,z] of ringCells.values()) {
      const size = index%23===2 ? .065:.042
      m.makeScale(size,size*.82,size).setPosition(x*.039,0,z*.039)
      ring.setMatrixAt(index,m)
      ring.setColorAt(index,color.setHex(index%19<=1 ? 0xfff6cb : z<0 ? 0xc78047 : 0xffcc81))
      index++
    }
    this.orbit.add(ring)
    for (let i=0;i<10;i++) {
      const size = [.064,.031,.041,.021][i%4]
      const rock = piece(this.orbit,[0xaf8963,0xfff0ca,0xe9a44d,0xffcd85,0x435462][i%5],
        0,0,0,size,size,size)
      this.rocks.push(rock)
    }
    this.flare = halo(this.group,glow,0xfabb6c,1.55,.28)
    this.shade = new T.Mesh(new T.PlaneGeometry(1.28,1.28),new T.MeshBasicMaterial(
      {map:glow,transparent:true,color:0x111519,opacity:.72,depthWrite:false}))
    this.shade.rotation.x = -Math.PI/2
    this.group.add(this.shade)
  }
  animate(p,t,pop,angle,win,pulse=0,inhale=0,recoil=0) {
    const hover = .45 + .037*Math.sin(t*3.5)
    this.shade.visible = angle < 1
    this.shade.position.y = .015
    this.body.position.y = hover
    this.orbit.position.y = hover-.057
    this.flare.position.y = hover-.022
    this.body.rotation.set(.35-angle+.027*p.vz, .29 + .095*p.vx + Math.sin(t*1.9)*.08,
      .09-.044*p.vx+.045*Math.sin(2.6*t))
    for (const eye of this.eyes) eye.scale.y = .178 * (Math.cos(t*1.86)>.992 && t>.2 ? .14:1-.72*pop)
    this.mouth.visible=this.lip.visible=inhale>.035
    this.mouth.scale.set(.06+.146*inhale,.018+.131*inhale,.02)
    this.lip.position.y=-.134-this.mouth.scale.y*.42
    this.lip.scale.x=this.mouth.scale.x*.55
    this.orbit.rotation.set(.45-angle+Math.sin(t*1.7)*.073,0,.18+Math.cos(t*2)*.1,'ZXY')
    for (let i=0;i<this.rocks.length;i++) {
      const a = i*2.4+t*(1.5+(i%3)*.48), r = .6+.06*Math.sin(i*2+t*3)
      this.rocks[i].position.set(Math.cos(a)*r, .06*Math.sin(t*4.5+i*6.9), Math.sin(a)*r)
      this.rocks[i].rotation.set(t,0,t*2+i)
    }
    this.orbit.scale.setScalar(1-.12*inhale+pop*.32+win*.72+.14*pulse)
    const stretch=.09*inhale-.18*pop+.075*recoil
    this.body.scale.set(1-stretch+win*.68,1+stretch+win*.68,1-stretch+win*.68)
    this.flare.material.opacity = .22+pop*.49+win*.18+.24*pulse
  }
}
