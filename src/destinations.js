// Local models use a forty-cell footprint, east to the right and south
// towards the camera. The third coordinate of a block is its bottom edge.
function craft(w) {
  const model=w.model()
  function block(x,z,y,width,depth,height,color) {
    model.box(x/40,(y+height/2)/40,z/40,width/40,height/40,depth/40,color)
  }
  return {model,block}
}
const fir=0x286553, pine=0x41845b, meadow=0x88aa60, granite=0x9b9c99,
  snow=0xf0f3ed, chalk=0xd9d4be, sand=0xe1ba78, water=0x428eb7, spray=0xacf0ec
function conifer(b,x,z,y,h=5) {
  b(x,z,y,h*.16,h*.16,h*.6,0x775341)
  b(x,z,y+h*.27,h*.62,h*.62,h*.42,fir)
  b(x,z,y+h*.66,h*.37,h*.37,h*.34,pine)
}
function peak(b,x,z,h,y=0) {
  for(let n=0;n<6;n++) {
    const d=h*(1.1-.175*n)
    b(x,z,y+n*h/6,d,d*.88,h/6,[pine,0x738461,0x888a80,granite,0xc5d3d1,snow][n])
  }
}

function yosemite(b) {
  b(0,1,0,39,23,2,meadow)
  b(0,-4,0,32,21,3,0x69924e)
  // The Merced winds between El Capitan on the north wall and Cathedral
  // Rocks on the opposite bank. The pale rim traces the gravel bars.
  const meander=[5,6,5,3,3,4,3,2,2,1,2,1,0]
  for(let i=0;i<meander.length;i++) {
    const z=meander[i],x=3*i-18
    b(x,z,2,3,5,1.35,0xc3bc81)
    b(x,z,3.35,3,3,1,water)
  }
  // Sheer front of El Capitan with a projecting nose and a forested crown.
  b(-12,-5,3,12,13,12,0x898985)
  b(-12,-5,15,11,12,4,0xb8b3a8)
  b(-13,-5,19,9,9,2,0xd2cfc1)
  b(-12,1,3,5,3,14,0xc3bdae)
  b(-14,1,3,2,2,12,0xa39a8f)
  b(-8,1,3,2,2,14,0xbcb5a7)
  b(-16,2,3,1,1,10,0xd6c8b2)
  b(-11,2,8,1,2,6,0xdad4c4)
  for(const [x,z,h] of [[-7,-10,13],[-4,-9,11],[-2,-8,9]]) {
    b(x,z,3,5,7,h,granite)
    b(x,z,h+3,4,5,2,chalk)
  }
  // Yosemite Falls, with two drops separated by a ledge.
  b(3,-9,3,9,8,14,granite)
  b(3,-9,17,7,7,2,chalk)
  b(3,-5,3,6,4,6,0x797f78)
  b(3,-6,18,2,5,2,spray)
  b(3,-4,9,2,1.5,10,0xf3ffff)
  b(3,-4,9,3,4,1,spray)
  b(3,-2,4,2,1.5,6,0xd6faff)
  b(3,-1,3,4,4,1.4,spray)
  // Half Dome at the east end. The northwest wall remains vertical
  // while the opposite slope rounds back in successively narrower steps.
  b(13,-7,3,12,12,9,granite)
  for(const [i,d] of [11,11,10,9,7,4].entries()) {
    b(8+d/2,-6.5,12+2*i,d,d+1,2,i<2?0xaaa698:i<5?0xcac7ba:0xe5e1d4)
  }
  b(8,-6,6,1,6,12,0x858786)
  b(9,-1,8,1.5,1,10,0xb7b2a6)
  for(const [x,z,h] of [[-13,11,7],[-9,11,9],[-6,12,5],[11,9,5]]) {
    b(x,z,2,5,5,h,granite)
    b(x,z,2+h,3,3,2,chalk)
  }
  for(const [x,z,y] of [[-14,-7,21],[-11,-8,21],[-4,-2,3],[-1,-4,3],
    [-15,3,3],[-18,1,3],[-2,7,2],[2,9,2],[5,7,2],[8,6,2],[14,7,2],[17,4,2]])
    conifer(b,x,z,y,3+(x*x%3))
}
function tahoe(b) {
  b(0,0,0,30,36,1,pine)
  b(0,0,0,36,29,1,0x618056)
  // Sand Harbor on the east shore, Emerald Bay reaching southwest.
  const shores=[[-5,5],[-8,8],[-9,9],[-9,8],[-8,9],[-8,10],[-9,10],
    [-9,10],[-10,10],[-10,9],[-9,9],[-8,9],[-8,8],[-12,8],[-8,7],[-6,5],[-4,2]]
  for(const [i,[l,r]] of shores.entries()) {
    const x=(l+r)/2,z=i*2-16
    b(x,z,1,r-l+3,2,1,0xd7c68d)
    b(x,z,2,r-l+1,2,1,0x62c5c6)
    if(i>0 && i<16)b(x,z,3,r-l-1,2,1,0x238cb3)
    if(i>1 && i<15)b(x,z,4,r-l-5,2,1,i<4||i>12?0x2475a8:0x225e93)
  }
  for(const [x,z,h] of [[-13,-11,9],[-14,-3,8],[-14,3,9],[13,-9,7],[15,1,6],[13,11,9]])
    peak(b,x,z,h,1)
  b(-10,10,4,7,2,1,0x3ab5a4)
  b(-11,10,5,2,2,1,0x85796e) // Fannette Island
  b(-11,10,6,1,1,1,chalk)
  for(const [x,z] of [[-11,-6],[-16,7],[-12,14],[10,6],[11,-14],[8,15],[-10,-15]])
    conifer(b,x,z,1,4)
  // Short piers and a sail casting a small shadow on the water.
  b(-1,15,3,1,4,2,0xad7452)
  b(4,14,3,1,4,2,0xb9875a)
  b(3,-4,5,1,3,1,0x954b3c)
  b(3,-4,6,1,2,1,snow)
  b(3,-4.5,7,1,1,2,snow)
  b(-4,1,5,3,1,.55,0x80c9e2)
  b(5,6,5,2,1,.55,0x80c9e2)
}
function shasta(b) {
  // The main snowy cone and the lower Shastina vent to the west.
  for(const [x,z,h] of [[4,0,24],[-8,-2,16]]) {
    for(let i=0;i<8;i++) {
      const d=h*(1.18-i*.14)
      b(x,z,i*h/8,d,d*.92,h/8,[fir,pine,0x758066,0x827973,granite,0xc1ced1,snow,snow][i])
      if(i>2 && i<6)b(x-1,z+d*.45,i*h/8,3,2,h/8,snow)
    }
  }
  for(let i=-3;i<=3;i++)conifer(b,i*4.5,14-Math.abs(i),1,i%2?4:3)
}
function crater(b) {
  // A broken rim rather than a peak. Wizard Island sits west of centre.
  for(let k=-8;k<=8;k++) {
    const d=2*Math.round(Math.sqrt(81-k*k))
    b(0,2*k,0,d*2,2,4,0x827d75)
    b(0,2*k,4,d*2-3,2,1,pine)
    if(Math.abs(k)>6)continue
    const edge=2*Math.round(Math.sqrt(47-k*k))
    b(0,2*k,5,edge*2,2,1,0x1b528c)
    for(const side of [-1,1]) {
      b(side*(edge+1.5),2*k,5,3,2,2+(k*k%4),granite)
    }
  }
  for(const x of [-8,-4,0,4,8])b(x,-14,4,4,4,4+(x%3),chalk)
  b(-7,2,6,6,6,1,0x928369)
  b(-7,2,7,4,4,2,fir)
  b(-7,2,9,2,2,1,granite)
  b(7,7,6,1,1,1,0x817369)
}
function canyon(b) {
  const route=[0,-1,-2,-1,-1,0,2,2,1,0,0,1,1,-1,-3,-3,-4,-5,-6,-8]
  for (const [k,z] of route.entries()) {
    const x=2*k-19
    b(x,z,0,2,4,1,0x53aaa8)
    for(const side of [-1,1]) {
      const steps=3+(k*k%5<2?1:0)
      for(let j=0;j<steps;j++) {
        const depth=3+j
        b(x,z+side*(2+3*j+depth/2),0,2,depth,j*3+3,
          [0x903e26,0xcc5b35,0xe99557,0xf1be7d][j])
      }
    }
  }
  for(const x of [-12,-2,9])b(x,9,7,3,4,5,0xbd4f30)
}
function badwater(b) {
  b(0,0,0,31,35,1,0xeac48a)
  for(let i=-8;i<=8;i++) {
    const x=i*.65,d=10-Math.abs(i)
    b(x,i*2,1,d+4,2,1,0xe4d4b7)
    b(x,i*2,2,d,2,1,i%3?0xf6eed4:0xe9e2cb)
    for(const side of [-1,1]) {
      const h=3+Math.abs((i*i+side)%4)+(side<0?2:0)
      b(x+side*10,i*2,1,7,2,h,side<0?0x9c6850:0xc88153)
      b(x+side*11,i*2,h+1,4,2,h*.5,side<0?0xb3896e:0xe3a371)
    }
  }
}
function mittens(b) {
  b(0,0,0,36,26,1,0xd78d58)
  for(const [x,z,s] of [[-12,1,1],[0,-5,-1],[12,3,0]]) {
    b(x,z,1,11,10,2,0xab5131)
    b(x,z,3,9,8,3,0xc26134)
    b(x,z,6,6,5,8,0xb14c2c)
    b(x,z,14,6.5,5.5,1,0xef9967)
    if(s) {
      b(x+s*4,z,5,2,3,7,0xac4929)
      b(x+s*4,z,12,2,3,1,0xef9967)
    }
  }
}
function grove(b) {
  b(0,0,0,36,30,1,0x749450)
  for(const [x,z,h] of [[-13,-7,18],[-6,-11,21],[1,-4,30],[12,-7,22],[-11,8,18],[12,9,15]]) {
    const d=h/9
    b(x,z,1,d*1.7,d*1.7,4,0x90492e)
    b(x,z,5,d,d,h*.69,0xb66038)
    for(let j=0;j<4;j++) {
      const a=(3.6-j*.62)*d
      b(x+(j%2-.5)*1.2,z,h*(.4+j*.14),a,a,h*.18,j%2?fir:pine)
    }
  }
  b(-1,10,1,3,10,1,0xe0c381)
}
function bigSur(b) {
  b(0,0,0,35,31,1,0x418eac)
  for(const s of [-1,1]) {
    b(s*15,0,1,9,29,9,granite)
    b(s*15,0,10,9,29,2,pine)
    b(s*11,4,1,5,18,5,0x837d70)
    b(s*12,0,6,2,6,8,chalk)
    for(let j=0;j<6;j++) {
      const y=12-Math.floor(j*j*.18)
      b(s*(j*2+1),0,y-1,2,4,1,chalk)
      b(s*(j*2+1),0,y,1,4,14-y,chalk)
    }
  }
  b(0,0,14,39,6,1,0xede4cb)
  b(0,0,15,39,4,1,0x706f67)
  b(0,0,16,39,.58,.5,0xffd178)
}
export function western(w,models) {
  const sites=[
    ['Yosemite','yosemite',247,4,83,yosemite],
    ['Lake Tahoe','tahoe',207,-144,72,tahoe],
    ['Mount Shasta','shasta',19,-402,94,shasta],
    ['Death Valley','badwater',480,151,103,badwater],
    ['Grand Canyon','canyon',925,196,148,canyon],
    ['Crater Lake','crater',23,-569,91,crater],
    ['Sequoia National Park','grove',325,133,63,grove],
    ['Big Sur','bixby',68,172,47,bigSur],
    ['Monument Valley','mittens',1082,91,98,mittens],
  ]
  return sites.map(([name,key,x,z,d,build])=>{
    const {model,block}=craft(w)
    build(block)
    models[key]=model
    return [name,key,x,z,d,0,1.34]
  })
}


// Each place reserves the central part of its street grid for its landmark.
// Plinths extend into the globe so that the curved coast can meet the quay.
const glass=0x78a4b9, steel=0x486581, ivory=0xf4e8cd, roof=0xb85b3a,
  slate=0x495261, gold=0xe6ad45, jade=0x459884, stone=0xcbb69a
const districts={
  modern:[glass,steel,0xe1d6ca,0xb2ccd5],
  old:[0xebcfad,0xe0b984,0xc08a6c,0xe8dcc4],
  coastal:[0xebdec4,0xe7ac88,0xe2c980,0xf2eee1],
  tropical:[0x81c5bb,0xe2c0a4,0xf0e8d5,0x98b9bd]
}
function streets(b,style,index) {
  const palette=districts[style], historic=style==='old', shore=style==='coastal'
  b(0,0,-1,33,29,4,shore?0xc1aa75:0x94958a)
  b(0,-1,3,32,21,1.2,0x969890)
  b(0,3,3,34,1,1.6,ivory)
  if(shore)b(0,12,3,33,7,1.5,water)
  for(let k=0;k<6;k++) {
    for(const side of [-1,1]) {
      const r=(index*17+k*13+side+19)%11
      const h=historic?3+r%4:3+(r%8)
      const x=side*13, z=k*4.6-12
      if(shore&&k===5)continue
      const color=palette[(index+k+(side>0?2:0))%4]
      b(x,z,4,5,3.9,h,color)
      b(x,z,4+h,5,4,1,historic?roof:r%2?chalk:slate)
    }
  }
  for(let j=-1;j<=1;j++){
    const h=3+((index*5+j*3+7)%7)
    b(j*6,-12,3,5,4,h,palette[j+1])
    b(j*6,-12,h+3,5,4,1,historic?roof:ivory)
  }
}
function tower(b,x,z,h,c,w=5) {
  b(x,z,4,w,w,h-4,c)
  b(x,z,h,w,w,1,ivory)
  for(let y=8;y<h-1;y+=4)b(x,z,y,w+.4,w+.4,.94,0xb2cede)
}
function needle(b,x,z,h,accent) {
  b(x,z,4,2,2,h-4,ivory)
  b(x,z,h*.67,7,7,2,steel)
  b(x,z,h*.67+2,6,6,1.4,accent)
  b(x,z,h*.67+3.4,4,4,1.5,ivory)
  b(x,z,h-3,1,1,6,accent)
}
function gate(b,x,z,h,c) {
  for(const s of [-1,1])b(x+s*5,z,4,3,4,h-4,c)
  b(x,z,h-3,8,4,3,c)
  b(x,z,h,15,5,1.5,ivory)
}
function dome(b,x,z,y,d,c) {
  for(const [i,k] of [1,.9,.72,.42].entries()) b(x,z,y+i*d/7,d*k,d*k,d/7,c)
}
function pagoda(b,c) {
  for(let i=0;i<3;i++) {
    const size=17-i*4
    b(0,0,4+i*6,size-3,size-6,4,c)
    b(0,0,8+i*6,size,size-3,1.6,0x265161)
    b(0,0,9.6+i*6,size-3,size-5,1,0x497e82)
    for(const s of [-1,1]) b(s*(size-6)*.5,(size-5)*.5,4+i*6,1,1,4,gold)
  }
  b(0,0,22,1,1,5,gold)
}
function manhattan(b) {
  // Liberty on the harbour island. Behind her, Lower Manhattan narrows
  // towards the Battery. The stepped Art Deco crown is further upriver.
  b(0,5,4,30,18,1,0x32758b)
  b(1,-4,5,19,13,1,0x888988)
  b(-1,3,5,12,6,1,0x747b71)
  tower(b,-6,-6,20,glass,4)
  tower(b,-1,-7,15,steel,4)
  tower(b,8,-3,19,0x83a4bc,4)
  tower(b,3,1,14,slate,4)
  for(let j=0;j<4;j++)b(-3,0,6+j*5,6-j,6-j,5,0x6a9ab5)
  b(-3,0,26,1,1,7,ivory)
  b(4,-7,6,5,5,16,stone)
  for(let j=0;j<3;j++)b(4,-7,22+j*2,4-j,4-j,2,ivory)
  b(4,-7,28,1,1,4,steel)
  b(-8,10,5,7,6,1,meadow)
  b(-8,10,6,5,4,3,stone)
  b(-8,10,9,3,3,5,0x418c78)
  b(-8,10,14,2,2,4,0x76c5a7)
  b(-8,10,18,4,3,1,jade)
  b(-10,10,14,1,1,6,jade)
  b(-10,10,20,1.6,1.6,2,gold)
  b(-6.4,11.3,13,1,1,2,0x326f6a)
}
function london(b) {
  b(0,9,4,32,7,1.1,water)
  b(-5,3,4,12,5,8,0xd4aa67)
  b(-5,3,12,12,5,2,slate)
  for(let i=-9;i<=0;i+=3)b(i,6,6,1,1,5,0x6a584b)
  b(-1,3,4,4,4,17,0xcca262)
  b(-1,3,17,4.5,4.5,4,ivory)
  b(-1,5.3,18,1,1,2,slate)
  b(-1,3,21,5,5,1,gold)
  b(-1,3,22,3,3,3,slate)
  b(-1,3,25,1,1,3,gold)
  for(let i=0;i<7;i++)b(7,-4,4+3*i,6-i*.78,6-i*.78,3,glass)
  b(3,9,5,2,10,1,0xb8b496)
  b(9,10,5,4,1,1,0xe26044)
}
function tokyo(b) {
  tower(b,-8,-5,19,glass)
  tower(b,7,-5,22,steel)
  tower(b,-8,3,12,0xc4d6db,4)
  const red=0xe84a2b
  for(let n=0;n<7;n++)for(const s of [-1,1]) {
    b(s*(5-.63*n),3,4+2*n,2,3,2,red)
  }
  b(0,3,10,9,4,1.3,snow)
  b(0,3,18,6,5,2,red)
  for(let i=0;i<5;i++) b(0,3,20+i*2,i>2?1:2,i>2?1:2,2,i%2?red:snow)
  b(0,10,4,19,3,1,0x5f895a)
  for(let i=0;i<4;i++)b(i*5-8,10,5,4,3,2,0xe4a8a8)
}
function chicago(b) {
  b(0,10,4,29,3,1.5,0x4794a9)
  b(-3,-2,4,8,8,17,0x303e4d)
  for(const [x,z,h] of [[-5,-4,27],[-1,0,26],[-5,0,22],[-1,-4,23]]) {
    b(x,z,21,4,4,h-21,0x263747)
    if(h>24)b(x,z,h,1,1,6,snow)
  }
  for(let j=0;j<4;j++)b(6,-3,4+5*j,6-.7*j,6-.7*j,5,slate)
  for(const s of [-1,1])b(6+s,-3,24,1,1,4,ivory)
  tower(b,5,4,13,glass,4)
  tower(b,-6,5,11,stone,4)
}
function shanghai(b) {
  b(0,11,4,31,5,1,water)
  for(let j=0;j<6;j++)b(5-j*.33,-4,4+4*j,7-j*.59,7-j*.59,4,glass)
  tower(b,6,4,19,steel,4)
  b(-4,1,4,2,2,25,ivory)
  for(const y of [10,20]) {
    b(-4,1,y,5,5,5,0xc6536e)
    b(-4,1,y+2,6,6,1,0xf4b6ad)
  }
  for(const s of [-1,1])b(-4+s*2,1,4,1,1,6,0xc8dfe2)
  b(-4,1,29,1,1,3,roof)
}
function rio(b) {
  b(0,8,4,24,4,1,sand)
  for(const [x,z,h] of [[-4,-2,12],[7,3,8]]) {
    for(let i=0;i<4;i++) b(x,z,4+i*h*.25,14-i*3,12-i*2,h*.25,i===3?granite:pine)
  }
  b(-4,-2,16,4,3,2,slate)
  b(-4,-2,18,3,2,7,snow)
  b(-4,-2,24,14,2,2,snow)
  b(-4,-2,26,2.4,2,3,snow)
}
function spires(b) {
  for(const x of [-5,5]) {
    for(let i=0;i<6;i++) {
      const d=6-i*.7
      b(x,0,4+i*3,d,d,2.3,glass)
      b(x,0,6.3+i*3,d,d,.7,ivory)
    }
    b(x,0,22,1,1,6,snow)
  }
  b(0,0,13,10,2,2,steel)
}
function marinaBay(b) {
  for(const x of [-6,0,6]) {
    tower(b,x,-1,19,glass,4)
    b(x+1,-1,9,4,5,10,glass)
  }
  b(0,-1,20,22,6,2,ivory)
  b(0,-1,22,18,4,1,0x348aa0)
  b(0,10,4,28,6,2,water)
  for(const s of [-1,1])b(s*7,6,4,3,3,7,pine)
}
function dubai(b) {
  for(let j=0;j<9;j++) {
    const d=9-j*.93
    b(0,-2,4+j*3,d,d,3,j%2?0x98bac6:glass)
  }
  b(0,-2,31,1,1,6,ivory)
  tower(b,-7,1,14,ivory,4)
  tower(b,7,2,17,0x70838e,4)
  b(0,9,4,16,5,1,0x4aabc3)
}
function rome(b) {
  for(let k=0;k<20;k++) {
    const a=k*Math.PI/10, x=Math.round(Math.cos(a)*9),z=Math.round(Math.sin(a)*7)
    const h=9+(z<0?4:0)
    b(x,z,4,2.6,2,h,0xd6b183)
    if(k%2===0)b(x,z,5,3,2.6,5,0x865c40)
    b(x,z,h+4,3.4,3,1,ivory)
  }
  b(0,0,4,10,7,1,sand)
}
function moscow(b) {
  b(0,0,4,16,9,8,0xb5523b)
  for(const [x,z,c,h] of [[0,-2,roof,12],[-6,3,jade,7],[6,3,gold,7],[0,5,0x538aaf,6]]) {
    b(x,z,11,4,4,h,ivory)
    dome(b,x,z,11+h,6,c)
    b(x,z,14+h,1,1,2,gold)
  }
}
function istanbul(b) {
  b(0,0,4,16,12,7,stone)
  dome(b,0,0,11,12,0x5c8191)
  for(const s of [-1,1])for(const j of [-1,1]) {
    b(8*s,6*j,4,1.6,1.6,15,ivory)
    b(8*s,6*j,19,1,1,3,steel)
  }
}
function athens(b) {
  b(0,0,4,20,13,4,stone)
  for(const z of [-4,4])for(let x=-8;x<=8;x+=3.2)b(x,z,8,1.6,1.6,7,ivory)
  for(const x of [-8,8])b(x,0,8,1.6,1.6,7,ivory)
  b(0,0,15,20,11,2,chalk)
  b(0,0,17,14,11,1.5,ivory)
  b(0,0,18.5,7,11,1.5,ivory)
}
function prado(b) {
  b(0,0,4,18,10,7,0xd3ab7b)
  b(0,0,11,19,11,2,roof)
  for(const x of [-7,7]) {
    b(x,3,11,4,4,6,ivory)
    b(x,3,17,5,5,2,roof)
    b(x,3,19,2,2,2,slate)
  }
  b(0,6,5,4,3,5,0x6c493b)
  b(0,9,4,13,3,1,meadow)
}
function berlin(b) {
  for(let j=0;j<6;j++)b(3*j-8,3,4,2,5,7,stone)
  b(0,3,11,20,6,3,chalk)
  b(0,3,14,7,4,2,jade)
  needle(b,6,-7,23,roof)
}
function skylineTower(b) {
  tower(b,-5,-1,18,steel)
  tower(b,1,0,14,0xb4c1c1)
  needle(b,7,-5,26,0xcca158)
  b(1,8,4,17,4,1,meadow)
}
function highrise(b,i) {
  const colors=[glass,0xc1cfd4,0xad8466,steel]
  for(let k=0;k<5;k++) {
    const h=13+((i*7+k*5)%11)-(k>2?6:0)
    tower(b,[-6,0,6,-4,3][k],k>2?4:-4,h,colors[(k+i)%4],k>2?4:5)
  }
}
function waterfront(b,i) {
  b(0,8,4,29,5,1.5,water)
  b(0,3,4,20,3,1,sand)
  for(const x of [-7,0,7])tower(b,x,-4,14+((x+i)%9),x===0?glass:ivory)
  for(const x of [-8,6])b(x,1,4,4,3,3,pine)
}

// Neighbouring centres use smaller footprints. A few coastal locations
// shift to the closest land cell of the hand-drawn 1.5-degree chart.
const citySites=[
  ['New York',-74.01,40.73,323,'modern',manhattan],
  ['Chicago',-87.63,41.88,284,'modern',chicago],
  ['Seattle',-122.33,47.6,124,'modern',b=>{tower(b,5,-4,18,steel);needle(b,-4,1,25,0xe78c39)}],
  ['Toronto',-79.38,43.65,224,'modern',b=>{tower(b,-6,-4,17,glass);needle(b,1,1,28,roof);dome(b,7,5,4,7,snow)}],
  ['Houston',-95.37,29.76,238,'modern',highrise],
  ['Miami',-80.19,25.76,190,'coastal',waterfront],
  ['Washington DC',-77.17,38.71,130,'old',b=>{
    b(0,0,4,19,8,7,ivory);dome(b,0,0,11,8,snow);b(-8,7,4,2,2,14,ivory)
  }],
  ['Bogotá',-74.07,4.71,329,'tropical',highrise],
  ['Lima',-76.47,-11.47,169,'coastal',waterfront],
  ['Rio de Janeiro',-43.61,-22.91,378,'coastal',rio],
  ['Santiago',-70.42,-34.06,286,'modern',b=>{peak(b,-4,-4,16,4);tower(b,6,0,22,glass)}],
  ['Brasília',-47.88,-15.79,311,'tropical',b=>{
    for(const x of [-2,2])tower(b,x,-3,24,ivory,3)
    dome(b,-7,5,4,7,ivory);b(7,5,4,3,3,2,snow);b(7,5,6,7,7,2,ivory)
  }],
  ['London',-.93,51.92,186,'old',london],
  ['Madrid',-3.7,40.42,245,'old',prado],
  ['Rome',12.5,41.9,256,'old',rome],
  ['Berlin',13.4,52.52,219,'old',berlin],
  ['Athens',22.4,37.96,208,'old',athens],
  ['Stockholm',17.94,60.07,215,'old',b=>{prado(b);b(0,11,4,32,5,1,water)}],
  ['Moscow',37.62,55.75,321,'old',moscow],
  ['Istanbul',27.9,41.06,245,'old',istanbul],
  ['Marrakesh',-7.44,31.63,255,'old',b=>{
    b(0,1,4,17,11,6,0xbf8054);b(-5,-1,10,5,5,11,0xe0b180);b(-5,-1,21,3,3,3,jade)
  }],
  ['Addis Ababa',38.76,9.03,319,'tropical',highrise],
  ['Johannesburg',28.05,-26.2,344,'modern',skylineTower],
  ['Kinshasa',15.32,-4.32,321,'tropical',waterfront],
  ['Dakar',-16.41,15.11,241,'coastal',waterfront],
  ['Dubai',55.27,25.2,392,'modern',dubai],
  ['Mumbai',72.88,19.08,311,'coastal',b=>{tower(b,5,-5,18,glass);gate(b,-2,4,14,stone)}],
  ['Tokyo',140.65,36.12,196,'modern',tokyo],
  ['Shanghai',121.47,31.23,325,'modern',shanghai],
  ['Beijing',116.4,39.91,329,'old',b=>pagoda(b,0xb14231)],
  ['Seoul',126.98,37.57,273,'modern',b=>{tower(b,5,-4,19,glass);needle(b,-4,1,29,roof)}],
  ['Singapore',102.92,.85,158,'tropical',marinaBay],
  ['Kuala Lumpur',101.69,3.14,170,'tropical',spires],
  ['Jakarta',106.85,-6.21,251,'tropical',b=>{
    b(0,0,4,13,13,2,meadow);b(0,0,6,7,7,4,ivory);b(0,0,10,2,2,14,snow);b(0,0,24,2,2,3,gold)
  }],
  ['Manila',120.98,14.6,287,'coastal',waterfront],
  ['Perth',115.86,-31.95,248,'coastal',waterfront],
  ['Melbourne',144.96,-37.37,278,'modern',highrise],
  ['Auckland',175.61,-36.85,241,'coastal',skylineTower],
]
export function globalCities(w,models) {
  return citySites.map(([name,lon,lat,d,style,build],index)=>{
    const key='city'+index
    const {model,block}=craft(w)
    streets(block,style,index)
    build(block,index)
    models[key]=model
    return [name,key,lon,lat,d]
  })
}
