// Reusable foreground models. All façades and traffic face local +Z.
const cream = '#fff3d6'
const slate = '#43516c'
const dark = '#253653'
const glass = '#31516d'
const shine = '#79bcd4'
const red = '#e64f38'
const gold = '#ffc353'
const white = '#f3f5ee'
const panes = [glass, '#40596b', '#90a5a2', '#344957', glass, '#d6b482', '#4a606b', glass]

export const paint = [
  '#abda98', '#e8987f', '#fed777', '#8bc9e1', '#d8a3ce', '#89cbb1', '#fad6a9',
  '#e7be85', '#d87864', '#8cb1e0', '#a6ccb9', '#e9dfb4', '#ebb4a1', '#b4a3da',
]

export function victorian(w, tone, accent, roof, floors = 2) {
  const m = w.model()
  const b = (...a) => m.box(...a)
  const h = 2.6 + 3.45 * floors
  const pitch = 6
  const bay = 1.65
  // Raised basement, clapped siding and a stepped gable with an ivory verge.
  b(0, 1.2, 0, 11.9, 2.4, 18, accent)
  b(0, 2.45, 0, 12.1, .25, 18.35, cream)
  b(0, (h+2.6)/2, 0, 11.85, h-2.6, 18, tone)
  b(0, h, 0, 12.25, .65, 18.75, cream)
  for (let j = 0; j < pitch; ++j) {
    const x = 5.4 - j
    b(0, h + .33 + j*.85, 0, x*2, .86, 18, tone)
    for (const d of [-1, 1]) {
      b(d*x, h+.55+j*.85, 0, 1.11, .97, 19.3, roof)
      b(d*x, h+.55+j*.85, 9.69, 1.12, .97, .23, cream)
    }
  }
  b(0,h+1.9,9.12,1.95,2.8,.27,cream)
  b(0,h+1.9,9.28,1.24,2.17,.09,accent)
  b(0,h+1.9,9.36,.92,1.96,.08,glass)
  b(0,h+1.8,9.42,1.5,.14,.09,cream)
  b(-3.8,h+1.7,-4,1.6,4.25,1.6,'#a95240')
  b(-3.8,h+3.85,-4,1.95,.37,1.95,'#854435')
  // Rear stair enclosure and attic vents. The camera looks down on these
  // from both sides of the block as it turns toward downtown.
  b(2.9,h*.46,-9.5,4.6,h*.92,1.4,accent)
  b(2.9,h*.92,-9.67,5.1,.48,1.96,roof)
  b(0,h+2.4,-9.17,2,1.94,.34,cream)
  b(0,h+2.4,-9.41,1.34,1.43,.23,glass)
  b(1.7,1.1,9.04,5.6,2.02,.17,slate)
  for (let i = 0; i < 4; ++i) b(1.7, .44 + i*.42, 9.14, 5.46,.26,.08,'#7a8996')
  // Projecting bay, matching cornices, entrance steps, windows, trim.
  b(bay, (h+2.3)/2,9.6,6.5,h-2.3,1.35,accent)
  for (let j = 0; j < floors; ++j) {
    const y = 4.25 + j*3.45
    b(2.9,y-.1,-10.31,2.24,1.77,.3,glass)
    for (const x of [-4,-1.13]) {
      b(x,y,-9.12,2.13,2.66,.32,cream)
      b(x,y,-9.37,1.71,2.24,.27,panes[(floors+2*j+(x<-3 ? 1:0))%8])
    }
    b(bay,y-1.72,9.92,6.97,.35,1.35,cream)
    for (let u = -1; u <= 1; ++u) {
      const x = bay + u*2.09
      b(x,y,10.34,1.88,2.65,.21,cream)
      b(x,y,10.5,1.47,2.22,.15,panes[(j*3+u+floors)%8])
      b(x,y+.47,10.62,1.47,.84,.1,shine)
      b(x,y-.06,10.69,1.74,.15,.16,cream)
    }
    b(-3.75,y,9.12,2.77,2.87,.34,cream)
    b(-3.75,y,9.32,2.1,2.38,.26,j ? glass : roof)
    b(-3.75,y+.54,9.47,1.72,.85,.08,shine)
    if (j === 0) b(-3.75,2.7,9.32,2.09,.65,.24,roof)
    for (const k of [-1,1]) {
      for (const z of [-6,-3,4]) b(k*5.95,y,z,.18,2.2,1.4,glass)
      b(k*5.65,y,9,.45,3.6,.35,cream)
    }
  }
  b(bay,h,9.66,7.07,.52,2.31,cream)
  b(bay,h+.44,9.71,6.58,.38,2.01,roof)
  b(-3.75,5.84,9.68,3.56,.48,1.74,accent)
  for (let j = 0; j < 7; ++j) {
    const y = 2.55 - j*.34
    b(-3.75,y/2,9.86+j*.42,3.24,y,.49,'#d3bda9')
    for (const s of [-1,1]) b(-3.75 + s*1.51,y+.22,9.86+j*.42,.28,1.23,.45,cream)
  }
  const lod = w.model()
  lod.box(0,h/2,0,11.9,h,18,tone)
  lod.box(0,h+.7,0,12.3,1.52,19,roof)
  lod.box(0,h+2.32,0,7.8,2.26,19,roof)
  lod.box(0,h+4.17,0,3.4,1.8,19,roof)
  lod.box(1.5,h*.58,9.6,6.9,h*.79,2.1,cream)
  lod.box(1.5,h*.59,10.78,5.45,h*.53,.48,glass)
  lod.box(-3.74,h*.43,9.2,2.45,h*.76,.58,accent)
  lod.far = w.model().box(0,h/2,0,11.9,h,18,tone).box(0,h+1.4,0,12.3,3.5,19,roof)
  lod.farAt = 178
  m.far = lod
  m.farAt = 21
  return m
}

export function apartment(w, color, awning, floors) {
  const m = w.model()
  const h = floors*4 + 4.5
  const key=parseInt(color.slice(1),16)
  const roof=['#555a60','#706c68','#5d6464','#44505a'][key%4]
  const unit=key%2 ? 1:-1
  const chimney=unit*5
  m.box(0,h/2,0,21.8,h,21,color)
  m.box(0,h,0,22.42,1.13,21.58,cream)
  m.box(0,h+.68,0,20.35,.32,19.46,roof)
  m.box(chimney,h+1.77,-5,6,2.4,5,'#d1c3ae')
  m.box(chimney,h+3.01,-5,6.39,.39,5.38,'#928679')
  m.box(-unit*6,h+1.7,4,3.47,1.94,3.5,'#a4acbb')
  m.box(-unit*6,h+2.71,4,2.86,.27,2.86,slate)
  m.box(-unit*6,h+1.22,-1,1,.75,7,'#a39783')
  if (floors%2) {
    for (let i=0;i<4;i++) m.box(unit*5,h+1.2,1+i*2,6,.88,1.58,'#405663')
  } else {
    for (let i=0;i<3;i++) m.box(unit*(3+i*2),h+1.43,6,1.44,1.7,1.44,'#a39584')
  }
  m.box(0,2.1,10.5,20.8,4,.5,glass)
  for (let i = -5; i <= 5; ++i) {
    m.box(i*1.92,3.93,11.3,1.93,.8,2.39,i%2 ? awning : cream)
    if(i%2 === 0) m.box(i*1.92,1.88,10.93,.28,3.59,.4,cream)
  }
  for (let j = 0; j < floors; ++j) {
    const y = 6.5 + j*4
    m.box(0,y-1.95,10.6,21.89,.37,.4,cream)
    // Narrow landings and a staggered steel fire escape facing the yard.
    m.box(0,y-1.4,-11.43,6.7,.46,2.29,slate)
    m.box(0,y-.41,-12.48,6.7,.31,.32,dark)
    m.box(j%2?2.53:-2.53,y-2.24,-11.65,.63,4.33,.69,dark)
    for (let k = -2; k <= 2; k++) {
      const pane=(key+j*11+k*5)&7
      m.box(k*4.1,y,10.6,2.54,2.54,.5,panes[pane])
      m.box(k*4.1,y,-10.58,2.45,2.37,.41,panes[7-pane])
      m.box(k*4.1,y+.75,10.94,2.56,.57,.28,shine)
      m.box(k*4.1,y-1.2,10.94,2.82,.39,.52,cream)
      for (const s of [-1,1]) m.box(s*10.9,y,k*4,.36,2.38,1.98,panes[(pane+s)&7])
    }
  }
  m.far = w.model().box(0,h/2,0,21.8,h,21,color)
    .box(0,h,0,22.4,1.4,21.6,cream)
    .box(0,h+.8,0,19.45,.21,18.7,roof)
    .box(chimney,h+1.77,-5,6,2.4,5,'#d1c3ae')
  for (let j = 0; j < floors; j++) {
    m.far.box(0,6.5+j*4,10.6,18.85,2.51,.5,glass)
    m.far.box(0,6.5+j*4,-10.6,18.85,2.51,.5,glass)
  }
  m.far.far = w.model().box(0,h/2,0,21.8,h,21,color)
    .box(0,h,0,22.4,1.4,21.6,cream).box(0,h+.8,0,19.45,.21,18.7,roof)
  m.far.farAt = 178
  m.farAt = 25
  return m
}

export function cypress(w, mid, light, dark, {small=false} = {}) {
  const rgb = c => typeof c === 'number' ? c : parseInt(c.slice(1),16)
  const blend = (a,b) => ((rgb(a)&0xfefefe) + (rgb(b)&0xfefefe)) >> 1
  const underside = blend(dark,mid), tips = blend(light,mid)
  const fresh = blend(light,blend(light,'#dfdca3'))
  const flip = rgb(mid)&2 ? -1 : 1
  const wind = (rgb(mid)>>4)%3-1
  const ux = small ? .16 : .35, uy = small ? .16 : 8.49/26, uz = small ? .16 : .284
  const bark = '#754d3a', limb = '#895f43'
  // Monterey cypress limbs reach out horizontally before turning upward.
  // Keep the lower boughs separate from the windswept table of the crown.
  const sprays = [
    [-7,12+wind,-1,9.5,8], [6.5,13-wind,0,10,9], [1,15,-5.5,11,9],
    [2.5,16,6,10,9], [-4,17,-3,12,9], [-2.5+wind,20,2.5,12,9],
  ]
  function tree(level) {
    const m = w.model()
    const b = (x,y,z,dx,dy,dz,c) => m.box(flip*x*ux,(y+dy*.5)*uy,z*uz,dx*ux,dy*uy,dz*uz,c)
    if (level===2) {
      b(0,0,0,3,12,3,bark)
      b(0,12,0,21,6,14,mid)
      b(-2,18,1,16,5,16,tips)
      b(-3,23,0,9,3,9,light)
      return m
    }
    if (level===1) {
      b(0,0,0,3,13,3,bark)
      b(0,10,0,11,4,2,limb)
      for (const [i,[x,y,z,a,c]] of sprays.entries()) {
        b(x,y,z,a,4,c-1,i%2 ? mid : underside)
        b(x-.5,y+4,z,a-3,2,c-3,i<3 ? tips : light)
      }
      return m
    }
    b(0,0,0,2.8,10,2.7,bark)
    b(-.7,9,-.25,2.5,9,2.5,limb)
    b(-3,8,0,5,2,2,bark)
    b(-5,10,0,2,3,2,limb)
    b(2,10,0,5,2,2,bark)
    b(4,12,0,2,3,2,limb)
    b(-.4,0,0,3.9,1.4,2.9,'#604333')
    b(.8,0,1.25,1.5,.9,1.6,bark)
    b(-.32,1,1.25,.72,6,.6,'#a37552')
    b(-1,13,0,1.7,1.5,9,bark)
    b(-1,14,-4,1.5,3,1.5,limb)
    b(0,14,4,2.5,4,1.6,limb)
    for (const [i,[x,y,z,a,c]] of sprays.entries()) {
      const side = (i+rgb(mid))%2 ? -1 : 1
      b(x,y,z,a-3,2,c-3,dark)
      b(x,y+1,z,a,3,c-4,underside)
      b(x-.5,y+2,z,a-4,2,c,mid)
      b(x+.5,y+4,z,a-3,1,c-3,i%2 ? tips : mid)
      b(x-side*2,y+5,z-1,a*.29,1,c*.31,i<2 ? tips : light)
      b(x+side*2,y+5,z+1.5,2+i%2,1,2.2,i<3 ? light : fresh)
      b(x+side*(a*.5-2),y+2,z+2,3,2,3,i%2 ? mid : tips)
      b(x-side*2,y+3,z+c*.5-1,2,2,2.2,i<2 ? mid : tips)
      b(x+side*(a*.5-.94),y+3,z-1.5,1.8,2,1.8,side>0 ? mid : tips)
    }
    return m
  }
  const m = tree(0)
  m.far = tree(1)
  m.farAt = small ? 4 : 12
  m.far.far = tree(2)
  m.far.farAt = small ? 10 : 25
  return m
}

export function props(w) {
  const bench = w.model()
  for (const s of [-1,1]) {
    bench.box(s*.92,.31,0,.16,.62,.76,dark)
    bench.box(s*.92,.86,-.34,.16,.73,.14,dark)
  }
  for (let j = 0; j < 3; j++) bench.box(0,.6,-.27+j*.27,2.42,.15,.22,'#bd6f3e')
  bench.box(0,1.03,-.38,2.42,.44,.18,'#d98f49')
  const lamp = w.model()
  lamp.box(0,.59,0,.57,1.18,.57,slate).box(0,3,0,.29,5.9,.29,dark)
    .box(0,5.8,0,1.33,.36,1.33,dark).box(0,6.47,0,.92,1.32,.92,'#ffedb1')
    .box(0,7.2,0,1.45,.3,1.45,slate).box(0,7.49,0,.79,.38,.79,dark)
  const hydrant = w.model().box(0,.58,0,.69,1.12,.69,red)
    .box(0,.73,0,1.18,.38,.43,red).box(0,1,0,.84,.15,.83,cream).box(0,1.22,0,.54,.3,.54,red)
  const mail = w.model().box(0,.89,0,1.13,1.73,1.2,'#285b99')
    .box(0,1.2,.62,.98,.25,.09,dark).box(0,1.52,.73,1.13,.31,.37,'#4780c0')
    .box(0,.69,.62,.66,.45,.08,white)
  const cart = w.model().box(0,1.04,0,2.88,1.23,1.73,'#f0c28d')
    .box(0,1.72,0,3.24,.26,1.88,cream).box(0,2.85,0,.13,2.23,.14,slate)
  for(const a of [-1,1]) for(const s of [-1,1]) {
    cart.box(a*.96,.5,s*.79,.83,.78,.39,dark)
    cart.box(a*.96,.53,s*1.04,.32,.34,.12,cream)
    cart.box(a*1.05,3.76,s*1.05,2.1,.45,2.1,a===s ? cream : red)
    cart.box(a*.66,4.17,s*.66,1.32,.39,1.32,a===s ? cream : red)
  }
  const table = w.model().box(0,1.08,0,3.65,.26,1.74,'#ce8046')
  for(const a of [-1,1]) {
    table.box(0,.57,a*1.43,3.65,.23,.67,'#ad6b37')
    table.box(a*1.35,.38,0,.37,.72,2.98,'#854a36')
    table.box(a*1.35,.81,0,.33,.58,1.42,'#854a36')
    table.box(a*1.19,1.42,-.42,.33,.4,.3,red)
  }
  table.box(0,1.36,0,1.02,.38,.92,cream).box(0,1.63,0,.98,.15,.91,gold)
  const shrub = w.model().box(0,.73,0,3.67,1.45,2.67,'#498458')
    .box(0,1.56,0,3.15,.88,2.12,'#64aa52')
  for (let i=0;i<5;++i){
    shrub.box(w.random()*2.64-1.32,2,w.random()*1.66-.83,.42,.35,.46,i%2 ? '#f98187':cream)
  }
  return { bench, lamp, hydrant, mail, cart, table, shrub }
}

export function motor(w, coat, van = false) {
  const m = w.model()
  m.box(0,.78,0,2.05,.81,4.4,coat)
  m.box(0,.4,0,1.87,.23,4.45,slate)
  if (van) {
    m.box(0,1.61,-.71,2.08,1.5,3.07,coat)
    m.box(0,1.63,1.25,1.99,.91,1.37,glass)
    m.box(0,2.17,1.21,2.12,.34,1.35,coat)
    m.box(0,1.5,-.68,2.16,.37,2.81,gold)
  } else {
    m.box(0,1.49,-.34,1.85,.79,2.64,glass)
    m.box(0,1.99,-.34,1.96,.24,2.57,coat)
    m.box(0,1.51,-.19,1.96,.8,.22,coat)
  }
  for(const a of [-1,1]) {
    m.box(a*.67,.91,2.21,.54,.31,.11,'#fff2b5')
    m.box(a*.63,.91,-2.22,.68,.31,.12,'#ff6449')
    for (const s of [-1,1]) m.box(a*.94,.43,s*1.37,.4,.77,.82,dark)
  }
  m.farAt = 38
  m.far = w.model().box(0,.78,0,2.15,.95,4.42,coat)
    .box(0,1.59,-.36,1.94,1,van?3.6:2.65,van ? coat : slate)
  return m
}

export function trolley(w) {
  const m = w.model()
  const burgundy = '#aa372a'
  m.box(0,.7,0,3.19,.89,9.35,slate)
  m.box(0,1.68,0,3.32,1.47,9.25,burgundy)
  m.box(0,1.05,0,3.49,.22,9.38,gold)
  m.box(0,2.39,0,3.58,.23,9.44,gold)
  m.box(0,3.13,0,3.03,1.59,8.94,glass)
  m.box(0,4.06,0,3.67,.44,9.92,cream)
  m.box(0,4.39,0,3.74,.22,10.03,burgundy)
  m.box(0,4.74,0,2.08,.51,7.07,'#946d48')
  m.box(0,5.05,0,2.27,.26,7.45,cream)
  for (const s of [-1,1]) {
    for (let i = -3; i <= 3; ++i) m.box(s*1.58,3.18,i*1.51,.23,1.57,.22,cream)
    m.box(0,3.12,s*4.47,.25,1.57,.22,cream)
    m.box(0,1.86,s*4.69,.77,.77,.21,'#ffd16d')
    m.box(0,1.86,s*4.83,.53,.53,.12,white)
    m.box(s*1.68,1.7,0,.15,.71,2.48,cream)
  }
  return m
}

export function vessel(w, type, color) {
  const m = w.model()
  const ship = type === 'Container Ship'
  const ferry = type === 'Ferry'
  const length = ship ? 132 : ferry ? 49 : 20
  const beam = length * (ship ? .22 : .34)
  const h = length * .082
  // Wake and stepped hull.
  m.box(0,.12,-length*.69,beam*1.2,.32,length*.63,'#b8f6f6')
  for(const s of [-1,1]) {
    m.box(s*beam*.61,.09,-length*.4,beam*.24,.25,length*.59,'#d4ffff',-s*.25)
    m.box(s*beam*.72,.08,-length*.77,beam*.31,.24,length*.46,'#8be5ed',-s*.22)
    m.box(s*beam*.37,.06,length*.22,beam*.54,.31,length*.26,'#d6fbfa')
  }
  m.box(0,h*.34,-length*.04,beam,h*.84,length*.84,ship ? red : color)
  m.box(0,h*.68,length*.425,beam*.65,h*.62,length*.15,ship ? slate : white)
  m.box(0,h*.9,-length*.04,beam*1.04,h*.58,length*.87,ship ? slate : white)
  if (ship) {
    m.box(0,h*1.92,-46,26,19,14,white).box(0,h*2.41,-46,30,4.3,16,glass)
      .box(0,h*2.77,-46,32,4.7,17,white).box(0,h*3.36,-47,8,12,8,red)
    const colors = [gold, red, '#0e827e', '#f0854a', '#547ba1', cream]
    for(let i = -1; i < 2; ++i) for(let j = 0; j < 6; ++j) {
      const v = 9 + ((i+j)%3===0 ? 8 : 0)
      m.box(i*9.3,h+v/2,-30+j*13.5,8.68,v,12.38,colors[Math.floor(w.random()*6)])
    }
  } else if(ferry) {
    m.box(0,7,0,15,5,38,white).box(0,8,0,15.6,2,37,glass)
      .box(0,11,0,12,4,31,white).box(0,11.4,0,12.65,1.72,31.26,glass)
      .box(0,13.8,0,13.42,.98,32,white).box(0,16,-6,5,5,6,color)
  } else {
    m.box(0,10,1,.58,19,.58,slate)
    for(let i = 0; i < 6; ++i) {
      const len = 8 - i*1.18
      m.box(0,4.44+2.61*i,.8-len/2,.68,2.68,len,i === 1 || i === 4 ? color : white)
      if(i < 4) m.box(0,4.29+2.89*i,1.6+len*.36,.68,2.96,len*.68,cream)
    }
  }
  return m
}

export function airplane(w) {
  const m = w.model()
  m.box(0,.4,0,6,6,45,white).box(0,.47,23,4.54,4.67,5,white)
    .box(0,1.53,24.38,4.79,1.54,2.56,glass)
    .box(0,5.68,-19.71,1.47,9.7,7.12,red).box(0,10,-22,1.5,4.94,4.13,red)
    .box(0,.6,-17.7,18,.96,4.19,white)
  for (const d of [-1,1]) {
    m.box(d*3.02,.59,1,.28,.84,33,shine)
    for(let j = 0; j < 5; ++j) m.box(d*(4.88+j*4.55),0,3.9-j*2,4.63,1.46,10-j*1.13,white)
    m.box(d*24.43,.91,-4.2,1.61,2.41,5.21,red)
      .box(d*11,-2,2,3.53,3.61,8,slate).box(d*11,-2,6,3.61,3.61,.96,shine)
  }
  return m
}
