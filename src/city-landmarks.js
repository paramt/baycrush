// Bay landmarks. The skyline and both bridge towers are exaggerated for legibility.
const ivory = '#fff2d4'
const white = '#f2f6ec'
const brass = '#ecac4e'
const glass = '#345578'
const dark = '#35445c'
const teal = '#439d98'
const terra = '#e16546'
const brick = '#c35b46'
const rust = '#be3422'
const silver = '#b6c9cd'
const sides = [-1, 1]

export function suspension(w, gate) {
  const m = w.model()
  const p = gate ? '#ff4a25' : '#b7cdd5'
  const edge = gate ? '#ff7434' : '#eeefe4'
  const shade = gate ? '#c13123' : '#6e8ca5'
  // Deck, double truss, sidewalks and lane stripes. Local +Z is the south end.
  m.box(0,49,0,57,11,1040,shade).box(0,55,0,53,5,1043,dark)
  m.box(0,57.6,0,1.8,.95,1040,brass)
  for (const s of sides) {
    m.box(28*s,57,0,4.6,8.1,1042,p)
    m.box(27.8*s,44,0,3.19,4.2,1042,p)
    for (let i = -25; i <= 25; i++) m.box(s*29,49,i*20,2.35,8.4,5,edge)
    for (const end of sides) {
      m.box(24*s,26,end*449,9,52,18,p)
      m.box(24*s,26,end*364,9,52,18,p)
      m.box(25*s,175,end*244,4.5,47,6,p)
      m.box(25*s,206,end*244,7.38,8.5,9.7,edge)
    }
  }
  for (const end of sides) {
    const z = 244*end
    m.box(0,5,z,91,14,64,'#c5ae94').box(0,15,z,78,13,54,'#edccab')
    m.box(0,32,z,71,26,25,shade)
    for(const s of sides) {
      m.box(30*s,106,z,16,170,23,p)
      m.box(30*s,119,z,12,165,19,p)
      m.box(30*s,108,z+11.9,6,158,2.3,edge)
      m.box(30*s,106,z-11.73,5,150,2.3,edge)
      m.box(30*s,204,z,12,6.8,19,shade)
      m.box(30*s,210,z,8,7.8,12,p)
    }
    for(let j=0;j<4;++j){
      m.box(0,89+j*33,z,52,10,14,shade)
      m.box(0,91+j*33,z,52,6.2,17,p)
      m.box(0,95+j*33,z,52,2,15,edge)
    }
  }
  // Discrete parabolic suspension catenaries and repeated vertical hangers.
  function sag(z) {
    const t = Math.abs(z)/244
    return t <= 1 ? 76 + 122*t*t : 64 + 134*Math.pow(Math.max(0,2-t),2)
  }
  for(let j=-60;j<=60;++j){
    const z = j*8
    const y = sag(z)
    const h = Math.abs(sag(z+4)-sag(z-4)) + 5.4
    for(const s of sides){
      m.box(s*28,y,z,6.8,h,8.38,p)
      if (j%3 === 0) m.box(s*28,(y+57)/2,z,2.8,y-57,2.88,shade)
    }
  }
  return m
}

export function eastSpan(w) {
  const m = w.model()
  m.box(0,44,0,47,10,1365,silver).box(0,50,0,43,4,1366,dark)
  for (let i=-5;i<=6;i++) m.box(0,20,i*108,28,40,17,'#acafaa')
  m.box(0,88,-285,18,176,19,white)
  for(let i=0;i<72;i++){
    const h = 56+117*Math.pow(Math.abs(i-36)/36,2)
    m.box(0,h,-645+i*10,6.4,10.7,10.4,white)
    if(i%4===0) m.box(0,(h+51)/2,-645+i*10,2.7,h-51,3.8,silver)
  }
  return m
}

export function office(w, width, h, tint, trim) {
  const m = w.model()
  const wt = width*.91
  m.box(0,h/2,0,wt,h,wt,tint)
  m.box(0,4,0,width,8,width,glass)
  m.box(0,h,0,width,3.3,width,trim)
  m.box(0,h+2,0,wt*.92,1.58,wt*.92,dark)
  m.box(-wt*.16,h+4,wt*.16,wt*.47,5,wt*.32,trim)
  const n = Math.floor(h/6)
  for(let j=1;j<n;j++) {
    m.box(0,h*j/n,0,wt+.87,j%4===0 ? 2.44 : 1.26,wt+.87,trim)
  }
  for(const s of sides) {
    m.box(s*wt*.4,h/2,0,1.5,h,width*.98,trim)
    m.box(0,h/2,s*wt*.4,width*.98,h,1.5,trim)
  }
  m.far = w.model().box(0,h/2,0,wt,h,wt,tint)
    .box(0,h,0,width,4,width,trim).box(-wt*.16,h+4,wt*.16,wt*.5,6,wt*.4,dark)
  for(let i=1;i<5;++i) m.far.box(0,h*i/5,0,wt+1.38,2.61,wt+1.38,trim)
  m.farAt = 355
  return m
}

export function pyramid(w) {
  const m = w.model()
  m.box(0,8,0,58,16,58,dark)
  for(let i=0;i<32;i++){
    const width = 58-i*1.72
    m.box(0,18+6*i,0,width,6.12,width,ivory)
    if (i<24) m.box(0,18+6*i,0,width+.1,1.87,width+.1,'#a89c88')
  }
  for(const s of sides) m.box(s*15.8,95,0,10,96,13,white)
  m.box(0,216,0,3.2,24,3.2,white)
  return m
}

export function salesforce(w) {
  const m = w.model()
  for(let i=0;i<31;i++){
    const y = i*8+4
    const width = 60 - (i/30)**3 * 19
    const color = i>27 ? '#c8e9f0' : i>19 ? '#7fbbd9' : '#5792b3'
    m.box(0,y,0,width,8,width*.62,color)
    m.box(0,y,0,width*.62,8,width,color)
    m.box(0,y,0,width*.88,8,width*.88,color)
    if(i<=27){
      m.box(0,y+3.71,0,width+.5,1.2,width*.64,silver)
      m.box(0,y+3.71,0,width*.64,1.2,width+.5,silver)
      m.box(0,y+3.71,0,width*.9,1.2,width*.9,silver)
    }
  }
  m.box(0,250,0,28,4,28,'#99b2bf')
  return m
}

export function dome(w, golden) {
  const m = w.model()
  const roof = golden ? '#aa693e' : '#657e81'
  if (!golden) {
    m.box(0,15,0,73,30,33,'#cdbdaa').box(0,30,0,75,3.25,34,ivory)
    m.box(0,32,0,68,2.5,31,roof)
    m.box(0,18,0,36,37,42,ivory).box(0,38,0,38,2.3,44,'#dbcead')
    for(let i=-3;i<=3;i++) m.box(i*4.4,19,21.4,2.2,29,1.63,white)
  }
  const y=golden?0:39
  const size = golden?40:27
  for (let i=0;i<12;++i){
    const a=i*Math.PI/6
    const x=Math.sin(a)*size*.43
    const z=Math.cos(a)*size*.43
    m.box(x,y+12,z,4,24,4,golden?'#ebab72':ivory)
  }
  m.box(0,y+24,0,size*1.05,5.7,size*1.05,golden?'#f8cf91':ivory)
  for(let j=0;j<7;j++){
    const d = size*Math.sqrt(1-(j/7)**2)
    m.box(0,y+28+j*2.44,0,d,2.46,d*.74,roof)
    m.box(0,y+28+j*2.44,0,d*.74,2.46,d,roof)
  }
  m.box(0,y+45,0,8,6,8,golden?'#c1834e':ivory)
  if (!golden) m.box(0,y+51,0,4.63,7.71,4.63,brass).box(0,y+58,0,1,7,1,brass)
  return m
}

export function coit(w) {
  const m = w.model()
  m.box(0,6,0,29,12,29,ivory)
  m.box(0,33,0,16,64,16,'#e0d5ba')
  for(const d of sides) {
    m.box(0,34,8*d,9,66,3,ivory)
    m.box(8*d,34,0,3,66,9,ivory)
  }
  m.box(0,65,0,22,4,22,ivory).box(0,71,0,20,10,20,glass)
    .box(0,77,0,22,4,22,ivory).box(0,82,0,17,6,17,ivory)
  for(const d of sides) for(const s of sides) m.box(s*9,70,d*9,4,12,4,ivory)
  return m
}

export function ferryBuilding(w) {
  const m = w.model()
  m.box(0,4,0,68,8,139,'#9f897b').box(0,15,0,41,18,131,ivory)
    .box(0,25,0,44,5.77,132,slateBlue).box(0,28,0,30,3.52,128,slateBlue)
    .box(0,40,0,21,72,21,ivory).box(0,77,0,26,5.21,26,ivory)
    .box(0,81,0,22,4,22,slateBlue).box(0,89,0,10,15,10,ivory)
    .box(0,96,0,12.47,3.5,12.47,slateBlue).box(0,101,0,2,9,2,brass)
  for (const d of sides) {
    m.box(0,63,d*10.6,14,14,2,glass).box(0,63,d*11.67,11,11,1.4,white)
      .box(0,65,d*12.66,.85,5,1,glass).box(1.55,62,d*12.62,4,.86,1,glass)
    for(let i=-6;i<=6;i++) m.box(d*20.6,13,i*10,1.11,10,6.79,glass)
  }
  return m
}
const slateBlue = '#5a7b8f'

export function sutro(w) {
  const m = w.model()
  // Tripod with the three red and white masts above Twin Peaks.
  for(let i=0;i<3;i++){
    const a = i*Math.PI*2/3
    for(let j=0;j<22;j++){
      const r = j<8 ? 36 - j*3.5 : j<14 ? 9 + (j-8)*3.27 : 27
      m.box(Math.sin(a)*r,5.5+j*10,Math.cos(a)*r,j<14?5.24:3.24,10.8,j<14?5.24:3.24,
        Math.floor(j/2)%2 ? white : '#f33d2a')
    }
  }
  for(const j of [2,7,11,13]){
    const d = j===7 ? 29 : 56
    m.box(0,10*j,0,d,4,6,rust).box(0,10*j,0,6,4,d,white)
  }
  return m
}

export function lombard(w) {
  const m = w.model().box(0,1,0,78,2,59,'#659954')
  for (let i=0;i<9;++i) {
    const u = i%2===0 ? 1 : -1
    m.box(0,2+i*.55,(i-4)*5.45,45,1.81,9.32,'#d88662',u*.25)
      .box(u*24,2.26+i*.55,(i-4)*5.45,8.74,2.3,6.74,'#d88662')
      .box(u*30,4+i*.55,(i-4)*5.45,5.7,5.2,6.25,'#386944')
      .box(-u*28,3+i*.55,(i-4)*5.45,4.23,4.1,5.3,'#e47b96')
  }
  return m
}

export function ballpark(w) {
  const m = w.model()
  m.box(0,4,0,153,8,124,brick).box(0,8.3,0,130,1.2,104,'#70ba6e')
  m.box(0,9,13,55,1.2,55,'#e09c65',Math.PI*.25)
    .box(0,9.6,13,29,1.2,29,'#8cc362',Math.PI*.25)
  for (let j = 0; j<4; j++) for(const s of sides){
    m.box(s*(54+j*5),10+j*4,0,12,5.4,113,'#487474')
    m.box(0,11+j*4,44+j*5,141,6,8,'#519892')
    m.box(66*s,26,30,3,47,3,glass).box(66*s,50,30,15,6,3,white)
  }
  m.box(-20,27,-55,57,38,4,dark).box(-20,29,-52,50,25,3,'#3675a1')
  m.box(-20,48,-55,46,5,4,terra)
  return m
}

export function alcatraz(w) {
  const m = w.model()
  m.box(0,5,0,195,12,91,'#bdb39b').box(-14,14,-7,160,13,90,'#dbcbab')
    .box(-8,22,-5,143,6,83,'#9aaf6d').box(-11,37,0,100,24,49,ivory)
    .box(-11,49,0,103,4,51,'#887862').box(-11,53,0,84,5,12,ivory)
  for (let j=0;j<8;++j) m.box(-48+j*10,37,24.7,4,16,1,glass)
  m.box(49,45,19,10,48,10,white).box(49,67,19,15,4,15,dark)
    .box(49,71,19,10,7,10,brass).box(49,76,19,13,4,13,dark)
  m.box(62,20,-23,26,23,24,ivory).box(62,33,-23,28,3,25,brick)
  return m
}

export function conservatory(w) {
  const m = w.model()
  m.box(0,8,0,76,17,27,white).box(0,11,0,78,9,29,'#b9dfe3')
    .box(0,18,0,68,4,28,white).box(0,21,0,21,36,21,white)
    .box(0,32,0,24,11,23,'#b3dce7').box(0,40,0,19,8,19,white)
    .box(0,46,0,11,7,11,white).box(0,51,0,2,6,2,brass)
  for (let j=-7;j<=7;j++) m.box(j*5,12,0,1.28,16,31,white)
  return m
}

export function windmill(w) {
  const m = w.model().box(0,13,0,15,26,15,'#ad7452')
    .box(0,25,0,13,17,13,'#cc9671').box(0,35,0,16,6,16,dark)
  const blades = w.model().box(0,0,0,5,5,4,brass)
  for(const s of sides){
    blades.box(s*11,0,0,22,2,2,dark).box(s*14,s*2.4,0,18,4,1.8,ivory)
    blades.box(0,s*11,0,2,22,2,dark).box(-s*2.4,s*14,0,4,18,1.8,ivory)
  }
  return [m, blades]
}

export function pagoda(w) {
  const m = w.model()
  for (let j=0;j<4;j++){
    const d = 34-5*j
    const y = 8+13*j
    m.box(0,y,0,d,16,d,brick).box(0,y+1,0,d+.45,7,d+.45,glass)
    m.box(0,y+6,0,d+13,4,d+13,teal).box(0,y+9,0,d+6,4,d+6,'#337373')
    for (const s of sides) for(const a of sides) {
      m.box(s*(d/2-1),y,a*(d/2-1),3,14,3,terra)
      m.box(s*(d/2+4),y+9,a*(d/2+4),4.8,4.6,4.8,teal)
    }
  }
  m.box(0,61,0,4,18,4,brass)
  return m
}
