// The street grid is compressed. Each site fits inside a 78 x 60 m pavement,
// leaving a clear carriageway around the buildings. +Z south, +X east.
// Recipes share the same dimensions at both levels of detail, including
// their roof heights and key negative spaces (courtyards, lanes and atria).
const sides=[-1,1]
const limestone=0xe7dfcb, silver=0xb7c4c5, white=0xf1efe3, slate=0x42505a
const smoke=0x304253, glass=0x668d9a, pale=0x94b5bf, bronze=0x976949
const pine=0x44735f, sage=0x739760, gravel=0xb1ada3

// Small architectural signs. Each bit represents one square of enamel.
const enamel={
  A:[2,5,7,5,5], B:[6,5,6,5,6], E:[7,4,6,4,7], H:[5,5,7,5,5],
  I:[7,2,2,2,7], K:[5,5,6,5,5], L:[4,4,4,4,7], M:[5,7,7,5,5],
  N:[5,7,7,7,5], O:[7,5,5,5,7], R:[6,5,6,5,5], T:[7,2,2,2,2],
  U:[5,5,5,5,7], '+':[0,2,7,2,0], 8:[7,5,7,5,7], 5:[7,4,7,1,7], 0:[7,5,5,5,7],
}
function sign(m,text,x,y,z,u,color) {
  for(let k=0;k<text.length;k++) {
    const glyph=enamel[text[k]]
    if(!glyph)continue
    for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(glyph[j]&(4>>i)) {
      m.box(x+((k-(text.length-1)/2)*4+i-1)*u,y+(2-j)*u,z,u,u,.84*u,color)
    }
  }
}
function grove(m,x,y,z,r) {
  m.box(x,y+r*.57,z,r*.31,r*1.14,r*.31,0x7c5c41)
    .box(x,y+r*1.26,z,r*1.63,r*1.21,r*1.53,pine)
  m.box(x-r*.17,y+r*1.91,z+.2*r,r*1.18,r*.59,r*1.01,sage)
}
function vents(m,x,y,z,n) {
  for(let i=0;i<n;i++) {
    const u=x+4*i
    m.box(u,y+.75,z,3.4,1.5,4.2,silver)
      .box(u,y+1.6,z,2.31,.41,2.42,slate)
  }
}
function parapet(m,x,y,z,w,d,col) {
  for(const s of sides)m.box(x,y,z+s*d*.5,w+1,1.62,1.1,col)
    .box(x+s*w*.5,y,z,1.1,1.62,d,col)
}

// 415 Mission. The silver sunshades gradually disappear into the pale
// perforated light crown. Long, continuous facets keep its taper visible.
function salesforce(m,detail) {
  const tiers=detail?31:9
  const slab=248/tiers
  for(let i=0;i<tiers;i++) {
    const p=i/(tiers-1), y=(i+.5)*slab
    const width=57-19*p**2.67
    const sky=p>.899 ? 0xc7dce0 : p>.71 ? 0x83aab8 : p>.41 ? 0x6b95a8 : 0x517f96
    const facet=p>.899 ? 0xe2e8e5 : p>.71 ? 0x9cbcc6 : 0x729cad
    m.box(0,y,0,width,slab,width*.59,sky)
      .box(0,y,0,width*.59,slab,width,facet)
      .box(0,y,0,width*.889,slab,width*.889,sky)
    if(!detail)continue
    const a=width+1.1,h=y+slab*.29,c=p>.899?white:0xaec1c7
    m.box(0,h,0,a,1.63,a*.6,c).box(0,h,0,a*.6,1.63,a,c)
      .box(0,h,0,a*.89,1.63,a*.89,c)
    if(p<.899)for(const s of sides) {
      m.box(s*width*.29,y,0,1.75,slab,width+.4,0x94b3bb)
        .box(0,y,s*width*.29,width+.5,slab,1.75,0x6b899c)
    }
  }
  m.box(0,249,0,31,3,31,0x8aa6b2).box(0,251,0,22,2,22,0xaabcc3)
    .box(0,5,0,56,10,48,smoke).box(0,9,26,36,2.5,7,limestone)
  if(detail)for(const s of sides)for(let i=-2;i<=2;i++)
    m.box(s*28,6.1,i*9,1.7,12.2,1.8,silver)
}

// Transbay Transit Center. The roof walk winds between botanical gardens
// and the amphitheater. The white outer screen flares out over the plaza.
function transit(m,detail) {
  m.box(0,7,0,70,14,31,slate).box(0,11,0,72,9,35,silver)
    .box(0,16,0,74,3,39,white).box(0,17.7,0,72,.9,37,sage)
    .box(2,18.3,0,25,.8,12,0x99b769).box(-27,19,0,12,1.8,12,limestone)
  if(!detail)return
  for(const s of sides) {
    for(let j=0;j<18;j++) {
      const x=(j-8.5)*4
      m.box(x,8.5,17.4*s,1.45,7,1.7,white)
        .box(x+1.3,12,18.4*s,1.99,5,1.64,white)
      const v=s*(9+1.55*Math.sin(j*.94))
      m.box(x,18.42,v,4.1,.76,3.44,0xead6b6)
      if(j%3!==1)grove(m,x,18,v+s*5,1.7+(j%5)*.41)
    }
    for(let j=0;j<3;j++)m.box(-26+j,19+j*.83,s*(6.1-j),12-j*2,1,1.76,0xb68359)
  }
  m.box(29,18.32,0,7,.73,16,limestone).box(28,19,0,5,1.41,12,glass)
}

// Foundry Square IV, 500 Howard. Dark stone piers and a recessed glazed
// volume frame the elevated corner plaza, its trees and open sculpture.
function foundry(m,detail) {
  const granite=0x4d5054
  m.box(-10,20,-7,47,40,34,granite).box(17,19,1,27,38,49,0x63818b)
    .box(-9,21,11,30,35,11,glass).box(1,41,-2,64,2.3,43,0x838887)
    .box(6,43,-6,23,4,13,gravel).box(-22,.6,19,26,1.18,15,0x9c9b91)
  if(!detail)return
  for(let i=0;i<10;i++) {
    const y=2.6+3.78*i
    m.box(-10,y,-7,47.7,2.54,34.8,i%3?0x516f80:0x7595a4)
      .box(17,y,1,27.6,2.61,49.7,i<5?0x466578:0x668c9a)
      .box(-9,y+1.1,16.6,30,1.04,1.27,silver)
  }
  for(let j=0;j<7;j++)m.box(-34,20,j*5-22,1.23,40,1.59,granite)
    .box(-22+j*4.41,21,16.97,1.12,36,1.45,silver)
  for(let j=0;j<5;j++)m.box(6+j*5.68,19,25.91,1.92,38,2.1,granite)
  m.box(-9,8,18,30,1.23,5.6,0xd09a71).box(-9,3.8,17.14,9,7,2.6,smoke)
    .box(-27,2,22,7,2.1,7,granite).box(-27,8,22,8,1.33,5,0x779bb1)
  for(const s of sides)m.box(-27+s*3.41,5.5,22,1.29,6.4,5,0x94b4cb)
  for(const x of [-16,-6,1])grove(m,x,1,24,3)
  vents(m,-24,42.2,-13,3)
}

// 222 Second. Three blocks of overlapping glass shingles change direction
// at the two setbacks. The street floor opens up into a public lobby.
function second(m,detail) {
  const tiers=[[0,5,58,43,0,0],[5,14,46,40,6,-1],[14,26,40,32,9,-5]]
  for(const [lo,hi,w,d,x,z] of tiers) {
    const h=(hi-lo)*4
    m.box(x,lo*4+h*.5,z,w,h,d,0x4d6674)
      .box(x,hi*4,z,w+.5,1.1,d+.5,0x87959b)
    if(!detail)continue
    for(let j=lo;j<hi;j++) {
      const y=j*4+2
      const lip=lo===5?1.51:-1.51
      const c=j<2?0x304554:j%3===0?0x7191a1:0x638896
      m.box(x,y,z,w+1.15,3.72,d+1.15,c)
        .box(x,y+lip,z,w+2,.93,d+2,0xacc2c7)
    }
    for(const s of sides)for(let j=-3;j<=3;j++) {
      m.box(x+w*.15*j,lo*4+h*.5,z+s*(d*.5+.71),.88,h,.97,0x445763)
    }
  }
  m.box(10,106,-7,31,4,20,0x85929b)
  if(!detail)return
  vents(m,0,108,-6,6)
  m.box(-11,5,22,22,9,2,smoke).box(-11,10,23,24,1.41,4,limestone)
    .box(17,5.5,23,8,8,1.56,0x326f93)
    .box(15,5.4,24.1,1.11,3.11,.89,white).box(15,7.9,24.1,1.14,1.18,.89,white)
    .box(18,6.34,24.1,3.12,1.04,.89,white)
  for(const s of sides)m.box(18+s,5.29,24.1,1.04,2.84,.89,white)
  for(const z of [-17,-5,8,19])grove(m,-34,0,z,3.11)
}

// Google's offices at 345 Spear. The brick podium at Hills Plaza picks
// up the rhythm of the arched windows of the older coffee plant next door.
function hillsPlaza(m,detail) {
  const brick=0x9a6652, trim=0xbf9271
  m.box(-13,14,-1,37,28,45,brick).box(15,13,-1,27,26,41,0xb17c61)
    .box(-13,49,-7,29,42,28,0x8c6b5d).box(-13,71,-7,24,3,23,0xb2947c)
    .box(15,27,-1,28,2,42,0x8d7061)
  if(!detail)return
  for(let j=0;j<10;j++) {
    m.box(-13,30.1+j*4,-7,29.5,2.85,28.5,j%3?0x617888:0x7d949b)
  }
  for(const s of sides) {
    for(let j=-2;j<=2;j++) {
      m.box(-13+j*6,49,-7+s*14.39,1.64,42,1.33,trim)
        .box(-13+s*14.88,49,-7+j*5.9,1.38,42,1.52,trim)
    }
    for(let j=0;j<6;j++) {
      m.box(-13,2.8+j*4.44,s*22.55-1,34,2.95,1.02,slate)
    }
    for(let j=-3;j<=3;j++)m.box(-13+5.15*j,14,s*22.84-1,1.77,28,1.33,brick)
  }
  for(let j=0;j<6;j++)m.box(-31.62,2.8+j*4.44,-1,1.07,2.95,42,0x57616b)
  for(let j=-4;j<=4;j++)m.box(-31.92,14,-1+4.99*j,1.27,28,1.22,brick)
  for(let j=-2;j<=2;j++) {
    const x=15+j*5
    for(const z of [-21.6,19.6]) {
      m.box(x,11.2,z,3.55,20.55,1.14,smoke).box(x,21.85,z,2.1,2.17,1.14,smoke)
      for(const h of [4,8,12,16,20])m.box(x,h,z,3.6,1.33,1.54,0x9e674e)
    }
  }
  m.box(16,29,-8,14,3,21,0x756458).box(-12,73.6,-7,14,2.7,17,gravel)
  vents(m,11,30.5,-3,3)
  for(const x of [-26,-19,6,14,23])grove(m,x,0,25,2.57)
}

// 888 Brannan's former battery warehouse. The interior garden is visible
// from overhead through the long clerestory in the middle of the roof.
function brannan(m,detail) {
  const plaster=0xe3dbc8
  m.box(0,10,0,69,20,45,plaster).box(0,20,0,70,1.6,46,0xccc7bb)
    .box(0,21,0,43,2.21,19,glass).box(0,22.6,0,40,1.5,14,pale)
    .box(0,23.7,0,39,1.01,6,silver).box(0,21.2,23,18,5.64,2.4,slate)
  if(!detail)return
  parapet(m,0,21.17,0,69,45,white)
  for(const s of sides) {
    for(let floor=0;floor<4;floor++) {
      const y=2.7+floor*4.86
      const c=floor===0?0x4a6571:floor===3?0x92aeb1:0x668697
      m.box(0,y,s*22.46,66,3.71,.88,c)
        .box(s*34.45,y,0,.88,3.71,42,c)
    }
    for(let i=-5;i<=5;i++)m.box(i*6,10,s*22.84,1.45,20,1.51,plaster)
      .box(i*6+3,10,s*22.95,.39,20,.58,0xc4c1b5)
    for(let i=-3;i<=3;i++)m.box(s*34.83,10,i*6,1.45,20,1.21,plaster)
    m.box(s*13.5,1.2,26,17,2,3.2,0x978d79)
    for(const x of [9,18])grove(m,x*s,2.1,26,2.3)
  }
  for(let i=-5;i<=5;i++)m.box(3.8*i,23.15,0,.91,1.51,14.26,white)
  m.box(0,3,23,11,6,1.82,smoke).box(0,6,25,13,1.35,5,slate)
  sign(m,'888',0,21.65,24.97,1.12,white)
  vents(m,-31,20.8,-16,3)
  vents(m,23,20.8,14,3)
}

// 601 Townsend. Adobe occupies the brick Baker & Hamilton warehouse.
// The freestanding letter sign and clerestories stand above the cornice.
function townsend(m,detail) {
  const brick=0xa06450, deep=0x794539
  m.box(0,8,0,71,16,44,brick).box(0,16,0,72,2,45,deep)
    .box(0,17,0,70,1.16,43,0xb4a692)
  for(let n=-2;n<=2;n++)m.box(13*n,17.9,0,7,1.6,30,slate)
    .box(13*n,18.94,0,5,1.09,28,pale)
  if(!detail)return
  parapet(m,0,17,0,71,44,deep)
  for(const s of sides) {
    for(let j=0;j<3;j++) {
      const y=2.7+5.1*j
      m.box(0,y,s*22,67,3.83,1.04,smoke).box(s*35.5,y,0,1.1,3.83,40,smoke)
        .box(0,y-1.71,s*22.49,68,.65,1.2,0xb5836a)
    }
    for(let j=-6;j<=6;j++)m.box(j*5.24,8,s*22.44,2.36,16,1.52,j%3?brick:0x945743)
    for(let j=-4;j<=4;j++)m.box(s*35.83,8,j*4.85,1.21,16,1.9,brick)
  }
  for(let i=-4;i<=4;i++)m.box(i*7.45,20,19,.83,6.5,.86,slate)
  m.box(0,19,19,64,.82,1,slate).box(0,24,19,64,.71,1,slate)
    .box(-17,3,22.72,11,5.67,1.41,deep).box(-17,6.21,24,12,.99,5,limestone)
  sign(m,'BAKER + HAMILTON',0,21.65,20.4,1.09,0xe6dfcd)
  for(const x of [-29,-6,21,29])grove(m,x,0,26,2.36)
}

// OpenAI's 1455/1515 Third Street buildings, designed by SHoP for Uber.
// Stepped indoor walkways show through the glass double skin. Two bridges
// connect the eleven- and six-storey wings across Pierpoint Lane.
function pierpoint(m,detail) {
  const amber=0xc6945f
  for(const [x,z,w,n] of [[-9,-15,43,11],[0,15,60,6]]) {
    const h=n*4
    m.box(x,h*.5,z,w,h,20,0x486573)
      .box(x,h+.62,z,w+1.1,1.4,21,0xb8b8ad)
      .box(x+3,h+2.25,z-2,w*.42,3.11,10,0x939b9a)
      .box(x-w*.5,h*.54,z,2.5,h*.9,20,bronze)
    if(!detail)continue
    for(let i=0;i<n;i++) {
      const y=i*4+2
      const tint=i===0?smoke:i%3===1?0x638893:0x729da2
      m.box(x,y,z,w+.82,3.21,20.87,tint)
        .box(x,y+1.63,z,w+1.28,.62,21.31,i%3?0x456274:amber)
    }
    // Projecting sun fins in front of the bronze-clad upper facade.
    for(let k=0;k<6;k++)m.box(x-w*.5+.1,h*.5,z-9+3.6*k,2.21,h,.82,0x956946)
    for(const s of sides) {
      const face=z+10.73*s
      for(let k=0;k<=w/4;k++) {
        const u=x-w*.5+k*4
        m.box(u,h*.5,face,1.12,h,1.14,k%4===0?bronze:0xb1a389)
      }
      m.box(x+5,h*.57,face,14,h*.65,1.66,0x34545b)
      for(let i=0;i<n-2;i++) {
        const u=x+5+((i%4)<2?1:-1)*2.83
        m.box(u,5.83+i*4,face+.93*s,6.74,1.68,.92,i%2?amber:0xaa7856)
      }
    }
    parapet(m,x,h+1,z,w,20,limestone)
    vents(m,x+1,h+3.78,z-2,3)
    for(const s of sides)m.box(x+s*w*.32,h+1.45,z,6,1.39,14,sage)
  }
  for(const [x,y] of [[-19,12],[4,20]]) {
    m.box(x,y,0,6,4.74,11,0x91b5bc).box(x,y-2.45,0,6.2,.82,11,bronze)
    if(detail)for(let i=-4;i<=4;i+=2)m.box(x,y,i,6.43,5,.55,slate)
  }
  m.box(24,.25,-15,18,.51,20,0x8cab70).box(17,.37,-15,3,.38,22,limestone)
  if(detail) {
    for(const z of [-22,-13,-7])grove(m,25,.5,z,3.1)
    m.box(-14,3,25,16,6,2.5,smoke).box(-14,6.3,26,18,1.59,4.6,bronze)
  }
}

// 550 Terry Francois. Two unequal wings joined at the north end form the
// six-storey J around a sheltered, landscaped yard by the waterfront.
function waterfront(m,detail) {
  for(const [x,z,w,d] of [[-20,0,20,49],[2,-14,25,21],[22,-4,18,41]]) {
    m.box(x,12,z,w,24,d,0xb7b7ad).box(x,24.63,z,w+1.22,1.35,d+1.17,gravel)
    if(!detail)continue
    for(let j=0;j<6;j++) {
      m.box(x,2.31+j*3.92,z,w+.65,2.52,d+.69,j===0?slate:j%2?glass:0x537683)
    }
    for(const s of sides)for(let j=-2;j<=2;j++) {
      m.box(x+w*.5*s,12,z+j*d*.20,1.71,24,1.35,limestone)
        .box(x+j*w*.2,12,z+d*.5*s,1.51,24,1.52,0xb4886b)
    }
    parapet(m,x,25,z,w,d,limestone)
    m.box(x,26,z,w*.6,2.36,d*.56,0x888f90)
    vents(m,x-4,27.13,z,3)
  }
  m.box(2,.32,10,18,.63,17,sage)
  if(detail) {
    for(const x of [-4,6])for(const z of [4,16])grove(m,x,.6,z,2.7)
    m.box(-20,5,24.7,16,9.6,1.52,smoke)
    sign(m,'550',-20,5.6,25.8,1.1,white)
  }
}

// 1655 and 1725 Third Street. Uber's two Chase Center office towers sit
// on broader podiums around a public passage to the arena.
function uber(m,detail) {
  for(const s of sides) {
    const z=s*16, x=-6*s
    m.box(0,6,z,61,12,19,0x42505c)
      .box(x,27.5,z,40,32,17,0x638294).box(x,44,z,41.5,1.5,18,white)
      .box(x,46,z,24,3.84,12,0xaab1b3)
      .box(-x*3.95,12.53,z,11.45,1.31,16,0x85a263)
    if(!detail)continue
    for(let j=0;j<11;j++) {
      const y=j*4+2
      const roof=j>2
      m.box(roof?x:0,y,z,roof?40.95:61.6,2.83,roof?18.03:19.7,
        roof?(j%4===0?0x7da0ab:0x507084):0x303e4c)
    }
    for(const sign of sides) {
      for(let i=0;i<10;i++) {
        const u=x-18+i*4
        m.box(u,27.5,z+sign*9.22,1.33,32.56,1.29,i%3?0xdce1dd:0xb7c6c9)
      }
      for(let j=-2;j<=2;j++)m.box(x+sign*20.43,27.89,z+j*3.75,1.79,32.31,1.03,white)
      m.box(x,29.6,z+sign*9.1,41,1.31,1.2,white)
    }
    for(let j=-4;j<=4;j++)m.box(7.1*j,6,z,1.52,11.7,20.26,0x6a6c68)
    vents(m,x-8,48,z,5)
    for(const j of [-1,1])grove(m,-x*3.95,13,z+j*4,1.95)
  }
  if(detail) {
    m.box(-9,6,26,23,9,1.43,0x202932)
    sign(m,'UBER',-9,6,27.27,1.3,white)
    for(const x of [-32,31])grove(m,x,0,1,2.77)
  }
}

// Chase Center anchors the eastern edge of the Third Street campus.
function arena(m,detail) {
  function ring(y,w,d,h,tone) {
    m.box(0,y,0,w,h,d*.51,tone).box(0,y,0,w*.91,h,d*.81,tone)
      .box(0,y,0,w*.69,h,d,tone)
  }
  ring(7,66,51,14,0x536879)
  ring(18,72,55,14,0xd8d9d1)
  ring(26,65,52,3,0x989e9a)
  ring(28,51,40,2,0x787f7f)
  if(!detail)return
  for(let j=0;j<4;j++) {
    ring(13.42+3.38*j,71.9+Math.sin(j)*1.79,55.8,2.07,0xf0eee2)
  }
  for(const s of sides) {
    for(let j=-5;j<=5;j++)m.box(j*4,6.15,s*25.78,1.3,12.3,1.91,silver)
    for(let j=-3;j<=3;j++)m.box(s*33.34,6.15,j*3.3,1.39,12.3,1.11,silver)
  }
  m.box(-32,13.24,0,5.92,12.1,23,0x1f354e)
    .box(-35,12.2,0,1.21,6.56,16,0xd9ad4e)
    .box(0,29.3,0,14,1.6,14,0x33588c).box(0,29.3,0,17,1.6,8,0x33588c)
    .box(0,29.3,0,8,1.6,17,0x33588c).box(0,30.2,0,7,.55,7,0xa8b1af)
  for(let i=-2;i<=2;i++)m.box(i*8.62,29.29,13,5.96,.63,3.44,0xa6abac)
}

// The map's reference points are the existing Salesforce Tower and Oracle
// Park. The two Mission Bay blocks continue down Third south of the creek.
export function sfOffices(w,key) {
  function site(draw,size,name) {
    const m=w.model()
    draw(m,true)
    m.farAt=178
    m.far=w.model()
    draw(m.far,false)
    return [m,size,name,true]
  }
  return [
    [key(12,-5),site(salesforce,98,'Salesforce Tower')],
    [key(12,-4),site(transit,63,'Salesforce Park')],
    [key(11,-3),site(foundry,53,'Anthropic')],
    [key(10,-2),site(second,66,'LinkedIn')],
    [key(14,-3),site(hillsPlaza,58,'Google Hills Plaza')],
    [key(7,3),site(brannan,44,'Airbnb')],
    [key(8,4),site(townsend,42,'Adobe')],
    [key(12,7),site(pierpoint,59,'OpenAI')],
    [key(13,7),site(waterfront,51,'OpenAI Waterfront')],
    [key(12,8),site(uber,64,'Uber')],
    [key(13,8),site(arena,71,'Chase Center')],
  ]
}
