// Bay rescue fleet. Local +Z faces forward. All pieces of a unit share
// the same ground origin, including the rotating and flashing overlays.
const sides = [-1,1]
const black = 0x1c222c, tire = 0x21252a, graphite = 0x363e46, metal = 0x88929a
const navy = 0x192f4c, blue = 0x315885, enamel = 0xe9e8d8, stripe = 0xfaf2cb
const glass = 0x24445a, sky = 0x5994ae, glint = 0xbce3e5, beam = 0xffedaa
const green = 0x707945, pine = 0x414f34, sage = 0x9e9c64, ochre = 0xe2a23f
const amber = 0xffc451, red = 0xc24a32

// Integer courses of bricks, with the vertical coordinate at the bottom.
function build(w, pitch) {
  const model=w.model()
  function b(x,y,z,a,h,d,color) {
    model.box(x*pitch,(y+h/2)*pitch,z*pitch,a*pitch,h*pitch,d*pitch,color)
  }
  return { model,b }
}

function person(w, guard) {
  const {model:body,b}=build(w,.05)
  const coat=guard?green:navy, trim=guard?sage:blue, boot=guard?pine:black
  const skin=guard ? 0xa86e4c : 0xdb996a
  for(const s of sides) {
    b(2.7*s,0,1,4.7,3,7,boot)
    b(2.7*s,3,0,4.5,9,5,coat)
    b(2.7*s,6,2.4,4.5,2,1.3,trim)
    b(7*s,14,0,4,9,6,coat)
    b(7*s,12,1,3.6,3,5,skin)
    b(7*s,20,0,4.3,3.5,6.3,trim)
    b(7.6*s,19,.4,3,1.4,6.1,guard?ochre:stripe)
  }
  b(0,11,0,11,12,7,coat)
  b(0,12,0,12,2,8,boot)
  b(0,12,4.2,3,2.4,1.1,amber)
  b(0,22,0,7,3,6,skin)
  b(0,24,0,11,10,10,skin)
  b(0,27,-4,11.6,7,3,0x473127)
  for(const s of sides)b(2.5*s,28,5,1.45,2,1,black)
  if (guard) {
    b(0,14,-4.4,10.6,9,4.2,pine)
    b(0,15,3,10,7,2.8,sage)
    b(0,18,4.5,10,2,1.3,stripe)
    for(const s of sides)b(2.65*s,15,5,3.8,3,2,pine)
    b(0,27,5,10,4,2,glass)
    b(0,30,6,9,1,1,sky)
    b(0,31,0,14,4,12,green)
    b(0,35,0,11.6,3,10.8,sage)
    b(0,37,0,4,1.6,11,ochre)
  } else {
    b(0,16,3.65,1.6,7,1,black)
    b(3,18,4,2.8,3,1,amber)
    b(-3.4,17,3.8,2.42,4,2,graphite)
    b(-3,20,4.82,1.5,1.25,.48,glint)
    b(0,31.5,0,12,3.5,11,navy)
    b(0,35,0,14,3,12,blue)
    b(0,32,6,11,1.34,4,black)
    b(0,34,5.7,3,3,1.4,amber)
    b(0,35,-6,11,1,1.32,stripe)
  }
  return {body}
}

function beacons(w,pitch,draw) {
  function lamps(left) {
    const {model,b}=build(w,pitch)
    draw(b,left ? 0xff3d34 : 0x842836, left ? 0x224a8b : 0x3f9cff,left)
    return model
  }
  return {flashA:lamps(true),flashB:lamps(false)}
}

function wheel(b,x,z,r) {
  const s=Math.sign(x)
  b(x,0,z,4,2*r,1.37*r,tire)
  b(x,r*.31,z,4,1.38*r,2*r,tire)
  b(x+2*s,r*.5,z,1,r,r,metal)
  b(x+2.5*s,r*.76,z,.45,.48*r,.48*r,graphite)
}

function patrol(w) {
  const {model:body,b}=build(w,.1)
  b(0,3,0,21,6,51,black)
  b(0,6,0,22,6,48,navy)
  b(0,8,0,22.6,4,24,enamel)
  b(0,11,-1,20,5,32,glass)
  b(0,14,-2,20,3,27,sky)
  b(0,15,-2,19,3,21,enamel)
  b(0,10,19.6,21,2,10,blue)
  b(0,10,-20,20,2,9,navy)
  b(0,12,-21,18,1,2,black)
  b(0,18,-.5,19,1,6,black)
  b(0,19,-.5,3,2,4,glint)
  b(0,5,25.6,22,2.6,2.7,graphite)
  b(0,7.2,25,10,3.2,2.4,black)
  b(0,5,-25.6,21,2.4,2.7,graphite)
  b(0,7,-25.5,6,2.4,1,ochre)
  for(const s of sides) {
    for(const z of [-16.3,16.3])wheel(b,9*s,z,4.1)
    b(10*s,12,-2,1.5,4,2.1,navy)
    b(11.3*s,8,0,1,1.34,21.52,blue)
    b(11.64*s,7.85,3,1,4.1,4.2,ochre)
    b(11.54*s,12,8.25,2.2,1.8,3.1,black)
    b(7.7*s,8,24.77,4.5,2.33,2.5,beam)
    b(7.5*s,8,-24.77,5.5,2.2,2.25,red)
    b(4*s,5,26.61,1.1,5,.78,black)
  }
  const lights=beacons(w,.1,(light,a,c,left)=>{
    light(-5.34,19,-.5,7.6,2.6,5.7,a)
    light(5.34,19,-.5,7.6,2.6,5.7,c)
    light(left?-5.5:5.5,21.65,-.5,4.3,.6,2.8,left?0xffbf99:0xc9f5ff)
    light(-2.4,8,26.2,2.6,1.8,.86,a)
    light(2.4,8,26.2,2.6,1.8,.86,c)
  })
  return {body,...lights}
}

function truck(w) {
  const {model:body,b}=build(w,.1)
  b(0,5,0,25,8,69,pine)
  b(0,11,1,29,5,65,green)
  b(0,13,17,27,11,21,green)
  b(0,18,29,24,4.2,12,sage)
  b(0,15,28.6,26,4,13,green)
  b(0,21,17,27,9,20,glass)
  b(0,26,17,27.4,3.4,20.5,sky)
  b(0,21,27.3,1.8,10,1.21,pine)
  b(0,30,17.33,28.4,3,21,sage)
  b(0,33.15,16.41,13,1,9,green)
  b(0,13,34.52,13,6,1.77,black)
  b(0,8,35,30,4,2,graphite)
  for(let x=-4;x<=4;x+=2)b(x,13.6,35.6,.82,5,.67,metal)
  // Ribbed canvas canopy with a stepped ochre and ivory chevron.
  b(0,15,-14.6,28,14,40.6,green)
  b(0,28,-14.6,24,5,40.6,sage)
  b(0,33,-14.6,18,2,40.6,sage)
  for (const z of [-32,-22,-6,4]){
    b(0,29,z,27,4,2,pine)
    b(0,33,z,21,2.7,2,green)
  }
  for(const s of sides) {
    for(const z of [-24,-9,22])wheel(b,13.16*s,z,6.15)
    b(10*s,14,34.6,5,4,2.4,beam)
    b(14*s,16,-15,1.1,3,38,ochre)
    b(13.6*s,21,8,1.42,9,2,green)
    b(10*s,12,-35.1,4,3,1.8,red)
    b(11*s,33,25,4,3,3,amber)
    for(let i=0;i<3;i++)b(s*(1.6+i*2.8),35,-11-i*2.1,3,1.2,4.3,i===2?ochre:stripe)
  }
  return {body}
}

function crawler(w) {
  const {model:body,b}=build(w,.1)
  b(0,4,-4,33,12,57,pine)
  for(const s of sides) {
    const x=15.63*s
    b(x,0,-5.3,10.6,13,56,tire)
    b(x,3,-5.3,10.6,7,63,tire)
    for(let k=0;k<6;k++){
      const z=-28+k*9.2
      b(20.57*s,3,z,1.4,7.8,7.8,green)
      b(21*s,5.23,z,.98,3.5,3.5,sage)
    }
    for(let k=0;k<11;k++)b(x,11.7,-34+k*5.66,11.1,2.1,3.1,graphite)
    b(x,13.56,-5.1,9.2,2.5,43,green)
    b(x,15.6,12.2,9.5,1.2,3.4,stripe)
    b(x,15.6,-20.4,9.5,1.2,3.4,ochre)
    b(13*s,13,21,6.4,3,4,beam)
    b(13*s,10,-32,5.2,2.28,3,red)
  }
  b(0,11,-4,29,7,47,green)
  b(0,14,20,22,3,8,sage)
  b(0,18,-4,23,4,34,sage)
  b(0,22,-5,26,6,24,pine)
  b(0,28,-5,22,4,21,green)
  b(0,31,-5,18,3,18,sage)
  b(-4,33,-8,8,3,9,pine)
  b(-4,36,-8,6,1,6,green)
  for (const s of sides)b(11.3*s,23,-5,4.88,4,13,ochre)
  b(6.1,33,-8,4.4,4,4.4,amber)
  b(0,26,6.2,17,4,3,glass)
  // Long cartoon searchlight with a broad, warm square lens.
  b(0,21,9,11,8,9,green)
  b(0,22,21,6.4,6.34,21,green)
  b(0,22,17,6.8,6.8,4,stripe)
  b(0,20,32,10.32,11,9.41,ochre)
  b(0,21,36.74,8.41,9.03,1.56,black)
  b(0,22,37.7,6.76,7,1.55,beam)
  b(0,23,38.55,4.7,5,.61,0xfffff1)
  return {body}
}

function helicopter(w,police) {
  const unit=police ? .1 : .13
  const {model:body,b}=build(w,unit)
  const top=police?navy:green, lower=police?enamel:pine, trim=police?blue:ochre
  for (const s of sides) {
    b(11.34*s,0,1,2.8,2.6,56,graphite)
    b(11.34*s,2,28,2.8,2.75,5,metal)
    for(const z of [-11,16]) b(10*s,2,z,3.31,6,2.7,graphite)
  }
  b(0,6,4,19,6,57,lower)
  b(0,10,4,24,13,54,lower)
  b(0,12,34,17,11,12,top)
  b(0,14,41,12,6,4,top)
  b(0,14,12,25,3,44,trim)
  b(0,18,4,24,11,50,top)
  b(0,18,28,22,11,15,glass)
  b(0,22,21,21,9,18,sky)
  b(0,26,24,20,3,14,glint)
  b(0,18,26,1.83,13.45,20,top)
  b(0,29,0,22,4,27,top)
  b(0,33,-3,12,3,22,lower)
  b(0,36,0,5,5.5,5,metal)
  // Swept-looking tail assembled from square courses.
  b(0,15,-25,15,13,16,top)
  b(0,18,-44,6,7,36,top)
  b(0,18,-47,6.5,7.7,7,stripe)
  b(0,21,-57,27,2,7,trim)
  b(0,18,-61,3.6,13,10,top)
  b(0,29,-63,3.6,8,8,trim)
  b(0,35,-63,3.8,2,8,stripe)
  for (const s of sides){
    for(const z of [-10,5])b(12*s,19,z,1.48,8,11,glass)
    b(10*s,30,-6,5.9,4.54,18,trim)
    b(10*s,30,-15.28,4.77,4,2.62,graphite)
    b(12*s,10,6,3.56,3.47,23,trim)
    if(!police)b(12*s,11,-5,6.7,6,18,green)
  }
  b(0,10,37,6.84,5,7.5,graphite)
  b(0,10.54,40.92,5,3.95,1.42,beam)
  const {model:rotor,b:r}=build(w,unit)
  for(const s of sides) {
    r(s*30,40.6,0,57,1.8,4,black)
    r(0,40.6,s*30,4,1.8,57,black)
    r(s*56.5,40.54,0,5,1.92,4.1,amber)
    r(0,40.54,s*56.5,4.1,1.92,5,amber)
    r(s*48,40.54,0,3,1.92,4.1,stripe)
    r(0,40.54,s*48,4.1,1.92,3,stripe)
  }
  r(0,39.5,0,7,4,7,metal)
  const lamps=police?beacons(w,unit,(light,a,c)=>{
    light(-9,34,-2,5.81,2.7,10,a)
    light(9,34,-2,5.81,2.7,10,c)
    light(0,37,-63,4,3,5,a)
  }):{}
  return {body,rotor,...lamps}
}

function jet(w) {
  const {model:body,b}=build(w,.5)
  b(0,0,0,5,4,29,pine)
  b(0,1,15,4,3,5,green)
  b(0,1,18,2,2,2,sage)
  b(0,3.5,2,6,2,23,green)
  b(0,4,8,4,2,9,glass)
  b(0,6,8,3,1.8,6,sky)
  b(0,7.66,9,2,.54,2,glint)
  b(0,5.54,-2,3,.62,5,stripe)
  for(const s of sides) {
    // A staggered wing and twin circular lift fans make the overhead silhouette.
    for(let i=0;i<5;i++){
      b(s*(3.55+i*2.35),2,-.1-i*1.6,2.53,2,16-i*1.31,green)
      b(s*(3.55+i*2.35),4,5.9-i*2.2,2.53,.67,2.18,i===2?stripe:sage)
    }
    const x=11.55*s
    b(x,1,-3,8.8,3,6,ochre)
    b(x,1,-3,6,3,8.75,ochre)
    b(x,4,-3,6.72,1,4.44,black)
    b(x,4,-3,4.44,1,6.72,black)
    b(x,5,-3,5,.37,1.32,metal)
    b(x,5,-3,1.32,.37,5,metal)
    b(x,5,-3,2,1,2,enamel)
    b(3.84*s,1,-10,4,4,13,green)
    b(3.84*s,1,-16,3.48,3,5,graphite)
    b(3.84*s,1.5,-18.66,2.42,2,.68,amber)
    b(6*s,2,-14,9,1.4,4,green)
    b(5.34*s,4,-13,1.72,4,7,pine)
    b(5.34*s,8,-14,1.72,2,5,ochre)
  }
  return {body}
}

function ship(w) {
  const {model:body,b}=build(w,.5)
  b(0,0,-9,24,5,86,navy)
  b(0,4,-9,26,3,86,enamel)
  b(0,6.9,-9,24,1,85,metal)
  for(let i=0;i<5;i++){
    const width=24-i*4
    b(0,0,36+i*3.55,width,6,4,navy)
    b(0,4,36+i*3.55,width+1,4,4,enamel)
    b(0,7.83,36+i*3.55,width-1,1,4,metal)
  }
  b(0,7,-1,19,5,39,enamel)
  b(0,11,4,16,5,22,enamel)
  b(0,14,6,19,4,13,glass)
  b(0,18,6,20,2,14,stripe)
  b(0,19,4,7,3,8,green)
  b(0,22,4,2,6,2,metal)
  b(0,26,4,13,1.4,2,black)
  b(0,8,30,9,3,11,green)
  b(0,11,30,7,1,4,stripe)
  b(0,11.9,30,3,1,8,stripe)
  for(const s of sides) {
    b(10.17*s,8,-12,3.8,3.15,12,ochre)
    b(4*s,12,-10,5,6,8,green)
    b(4*s,18,-10,5.4,2,8.5,graphite)
    b(13*s,4,17,1,3.45,11,ochre)
    b(13*s,4,24,1,3.45,3,navy)
    b(10.63*s,8,10,2,1,16,stripe)
    b(4*s,8,-35,2,1.1,13,stripe)
    b(10*s,8,-35,1,1,18,ochre)
  }
  b(0,8,-35,9,1,2,stripe)
  return {body}
}

function orbiter(w) {
  const {model:body,b}=build(w,.5)
  const hull=0x262941, fin=0x434862, trim=0x8688a4, glow=0x80e6f5
  b(0,0,0,14,6,45,hull)
  b(0,3,6,18,6,33,fin)
  b(0,5,18,10,6,16,hull)
  b(0,6,28,6,4,8,trim)
  b(0,10,13,10,3,19,0x286989)
  b(0,13,14,7,2,12,glow)
  b(0,15,16,4,1,4,glint)
  b(0,9,-2,11,4,10,hull)
  b(0,13,-3,6,1,4,ochre)
  for (const s of sides) {
    for (let i=0;i<6;i++){
      const x=s*(9+i*2.7)
      b(x,4,-i*4.66,3,4,35-i*4,hull)
      b(x,8,14-i*6.61,3,1.4,5.42,trim)
      if(i<5)b(x,8,8-i*6.58,3,1,3,ochre)
    }
    b(21.5*s,3,-19,9,6,18,fin)
    b(22*s,4,-11,4,6,12,trim)
    b(22*s,8,-19,2,3,16,glow)
    b(13*s,5,-20,7,6,19,fin)
    b(13*s,11,-22,4,4,13,hull)
    b(13*s,14,-22,4,1,7,ochre)
    b(13*s,5,-29,6,5,4,black)
    b(13*s,6,-31,5,3,2,glow)
    b(5*s,2,-22,7,7,11,hull)
    b(5*s,3,-27,4,5,4,glow)
  }
  return {body}
}

export function responders(w) {
  return {
    officer:person(w,false), patrol:patrol(w), policeHeli:helicopter(w,true),
    guard:person(w,true), truck:truck(w), tank:crawler(w), heli:helicopter(w,false),
    jet:jet(w), ship:ship(w), orbiter:orbiter(w),
  }
}
