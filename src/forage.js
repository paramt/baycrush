// Small objects beyond the hand-placed picnic. Each band is a fixed lattice
// in metres, rotated slightly so even walking along a street crosses the rows.
const { floor, abs, sin, cos, min } = Math
const TAU = 2 * Math.PI
const LIMIT = 320
const picnicClearance = [1.6,4.8,17,49] // squared metres per band
const bands = Array.from({length:9},(_,i) => {
  const unit = .03 * 2**i
  return {i,unit,spacing:unit*3.58, c:cos(i*1.97+.4), s:sin(i*1.97+.4)}
})

function hash(i,j,level) {
  let n=Math.imul(i,0x6c8e9cf5)^Math.imul(j,0x7f4a7c15)^Math.imul(level+1,0x9e3779b9)
  n=Math.imul(n ^ n>>>16,0x21f0aaad)
  n=Math.imul(n ^ n>>>15,0x735a2d97)
  return (n ^ n>>>15)>>>0
}

// Recipes use tenths of a pickup's width. Keep the silhouettes legible from
// above, even for an acorn small enough to sit between the blades of grass.
function objects(w) {
  const cream='#fff1ce', brown='#81502e', amber='#eda445', teal='#218680'
  const dark='#324256', red='#df533b', green='#55963d', pale='#a0c154'
  const stone='#837c71', slate='#607780', sand='#d3ab7d'
  function model(name,draw) {
    const m=w.model()
    draw((x,y,z,a,b,c,color)=>m.box(.1*x,.1*(y+b/2),.1*z,.1*a,.1*b,.1*c,color))
    return {name,m}
  }
  const acorn=model('Acorn',b=>{
    b(0,0,0,6,4,8,'#ca7437')
    b(0,1,3,4,2,4,amber)
    b(0,0,-3,8,5,3,brown)
    b(0,2,-5,2,2,2,'#553829')
    b(-2,4,-3,2,1.5,2,sand)
  })
  const leaf=model('Fallen Leaf',b=>{
    b(0,0,0,4,1,8,'#cf7633')
    b(0,0,-.5,7,1.2,4,amber)
    b(-1,1,-1,2,1,4,'#f7c461')
    b(0,1,2,1,1,7,brown)
  })
  const pebble=model('Pebble',b=>{
    b(0,0,0,9,3,6,stone)
    b(-.5,3,-1,6,2,5,'#ada798')
    b(-1,5,-1,2,.5,2,'#cbc3ad')
  })
  const clover=model('Clover',b=>{
    b(0,0,2,1,1,6,'#468239')
    b(0,1,-2.5,4,2,4,green)
    b(-2.5,1,1,4,2,4,'#70ac41')
    b(2.5,1,1,4,2,4,green)
    b(0,3,0,2,1,2,pale)
  })
  const mushroom=model('Toadstool',b=>{
    b(0,0,0,3,6,3,cream)
    b(0,5,0,9,2,7,'#b8412c')
    b(0,6,0,7,2,9,red)
    b(0,8,0,5,1,5,'#f16c39')
    b(-2,8,2,2,1.3,2,cream)
    b(1,9,-1,1.5,.5,1.5,cream)
  })
  const cone=model('Pine Cone',b=>{
    for(let i=0;i<4;i++) {
      b(i%2-.5,.5,i*2.2-3.2,7-i*.8,5-i*.56,2.3,i%2 ? brown : '#a46032')
      b(i%2-1,5-i*.56,i*2.2-3.2,3,.9,1.6,'#c78d50')
    }
  })
  const fern=model('Fern',b=>{
    b(0,0,0,5,2,5,'#347445')
    for(let i=-2;i<=2;i++) {
      const h=7-abs(i)*1.7
      b(i*2,1,i%2,1.6,h,2,i%2?green:'#498448')
      b(i*2.35,h,i%2,2,1.5,2.5,i%2?pale:'#80b54b')
    }
  })
  const rock=model('Sandstone',b=>{
    b(0,0,0,10,3,7,'#94765e')
    b(0,1,0,7,4,9,'#ab8d70')
    b(-1,5,-1,6,2,6,sand)
    b(3,2,2,3,2,4,'#c5a580')
  })
  const coin=model('Quarter',b=>{
    b(0,0,0,10,1,6,slate)
    b(0,0,0,6,1,10,slate)
    b(0,1,0,9,.6,6,'#c3d0cc')
    b(0,1,0,6,.6,9,'#c3d0cc')
    b(-.4,1.6,-.5,4,.6,4,'#83999d')
    b(0,1.6,2,5,.6,1,'#83999d')
  })
  const cap=model('Bottle Cap',b=>{
    b(0,0,0,9,2,7,'#aa3726')
    b(0,0,0,7,2,9,'#aa3726')
    b(0,2,0,7,1,7,red)
    b(0,3,0,2,.5,5,cream)
    b(0,3,0,5,.5,2,cream)
  })
  const ticket=model('Muni Ticket',b=>{
    b(0,0,0,10,1,6,cream)
    b(-3,1,0,3,.3,6,red)
    b(1,1,-1,4,.35,1,dark)
    b(0,1,1,2,.35,1,teal)
  })
  const cup=model('Coffee Cup',b=>{
    b(0,0,0,5,8,5,cream)
    b(0,2,0,5.5,4,5.5,'#ba7954')
    b(0,3,2.8,2,2,.4,teal)
    b(0,8,0,6,1.2,6,dark)
    b(0,9,0,5,1,5,'#516677')
    b(1,10,1,2,.3,1,dark)
  })
  const paper=model('Newspaper',b=>{
    b(0,0,0,8,1.6,11,'#d3cab6')
    b(0,1.6,0,8,.5,10,cream)
    b(0,2,-3,7,.4,2,dark)
    b(-1.5,2,.5,3,.4,3,slate)
    for(let z=0;z<4;z++) b(2,2,z,2,.4,.5,stone)
  })
  const crate=model('Fruit Crate',b=>{
    b(0,0,0,8,6,8,brown)
    for(const y of [1,4]) b(0,y,0,9,1.75,9,'#be864b')
    for(const x of [-2,2]) for(const z of [-2,2])
      b(x,6,z,3,2,3,x===z?'#da6633':amber)
  })
  const traffic=model('Traffic Cone',b=>{
    b(0,0,0,8,1,8,dark)
    b(0,1,0,6,3,6,'#f57024')
    b(0,4,0,4,3,4,cream)
    b(0,7,0,3,3,3,'#fa6429')
    b(0,10,0,1,.3,1,brown)
  })
  const box=model('Parcel',b=>{
    b(0,0,0,9,6,7,'#bc8659')
    b(0,0,0,2,6.1,7.1,'#e9bd81')
    b(2,6,1,2.5,.3,2,cream)
    b(2,6.3,1,1.8,.3,.6,dark)
  })
  const barrel=model('Road Barrel',b=>{
    b(0,0,0,9,1,9,dark)
    b(0,1,0,7,9,7,'#e4612c')
    for(const y of [3,7]) b(0,y,0,7.1,1.5,7.1,cream)
    b(0,10,0,4,.5,4,amber)
  })
  const barrier=model('Road Barrier',b=>{
    for(const x of [-3.8,3.8]) {
      b(x,0,0,1.3,5,1.4,dark)
      b(x,0,0,2,.8,4,slate)
      b(x,5,0,1.6,1,1.6,amber)
    }
    b(0,2,0,10,2,1.5,cream)
    for(const x of [-3,0,3]) b(x,2,0,1.4,2.1,1.6,red)
  })
  const planter=model('Planter',b=>{
    b(0,0,0,8,3,6,'#966349')
    b(0,2,0,9,1.5,7,'#c18b63')
    b(0,3,0,7,2,5,green)
    b(-2,5,1,4,2,3,'#86ad4b')
    b(2,4,0,3,2,4,'#6c9842')
    for(const x of [-2,2]) b(x,6,x*.5,1.7,1.5,1.7,x>0?amber:'#eb7783')
  })
  const shell=model('Clam Shell',b=>{
    b(0,0,0,8,2,6,'#ce9470')
    for(let i=-2;i<=2;i++) {
      const h=2.5-abs(i)*.75
      b(i*2,1,0,2,h,8-abs(i),i%2?'#f4c090':cream)
    }
    b(0,0,4,5,2,2,sand)
  })
  const kelp=model('Kelp',b=>{
    b(0,0,0,2,1,10,teal)
    b(1.5,.6,-2,3,1,4,'#679b45')
    b(-2,.5,0,4,1,3,'#408f66')
    b(1.5,.4,2,3,1,2,'#91a547')
  })
  const driftwood=model('Driftwood',b=>{
    b(0,0,0,2,2,10,'#b58b5b')
    b(.6,1,-1,1.3,1.7,6,sand)
    b(2,0,-2,2,2,2,'#966143')
    b(3,0,-3,1,1.5,3,'#c09a65')
    b(-1,0,2,2,1.5,2,'#9e7148')
  })
  const eelgrass=model('Eelgrass',b=>{
    for (let i=-1;i<=1;i++) {
      b(i*2.5,.4,0,1.8,1.2,6,i===0 ? '#547147':'#418260')
      b(i*2.5+.8,.3,-3,1.5,1.2,3,i===1 ? '#85a050':'#78af55')
      b(i*2.5-.9,.3,3,1.5,1.2,3,'#356f57')
    }
    b(.8,1.6,-2,1.7,1,1.5,pale)
  })
  const float=model('Fishing Float',b=>{
    b(0,0,0,7,3,7,red)
    b(0,3,0,7,2,7,cream)
    b(0,5,0,5,2,5,'#d84231')
    b(0,7,0,1,3,1,dark)
    b(0,9,0,2,2,2,amber)
  })
  const ring=model('Life Ring',b=>{
    for(const s of [-1,1]) {
      b(3.5*s,0,0,3,2.4,7,red)
      b(0,0,3.5*s,7,2.4,3,red)
      b(3.5*s,0,0,3.1,2.6,2,cream)
      b(0,0,3.5*s,2,2.6,3.1,cream)
    }
  })
  const boat=model('Dinghy',b=>{
    b(0,0,0,4,1,10,'#875c3d')
    for(const x of [-2,2]) b(x,.5,0,1,1.4,9,teal)
    b(0,.4,4,4,1,2,teal)
    b(0,.4,-4,4,1,2,teal)
    for (const z of [-2,1]) b(0,1.2,z,3,.5,1,cream)
  })
  return {
    lawn:[[leaf,acorn,clover],[clover,leaf,cone,pebble],[cone,mushroom,pebble,fern],
      [fern,rock,mushroom],[fern,rock,crate],[rock,planter],[rock,planter]],
    street:[[coin,cap,leaf],[leaf,ticket,cap],[ticket,cup,leaf],[paper,cup,box],
      [box,crate,traffic],[barrel,traffic,box],[barrier,planter]],
    sand:[[shell,pebble,leaf],[shell,pebble],[pebble,shell,kelp],[kelp,rock],
      [rock,crate,kelp],[rock,crate],[rock,boat]],
    water:[[kelp,leaf,driftwood],[kelp,float,driftwood],[float,kelp,driftwood],[kelp,float,eelgrass],
      [float,ring,driftwood,eelgrass],[float,ring,eelgrass],[boat,float,driftwood,eelgrass],
      [boat,eelgrass,driftwood],[boat,eelgrass]],
  }
}

export class Forage {
  live = new Map()
  eaten = new Set()
  spare = []
  obstacles = new Map()
  lastD = 0

  constructor(w) {
    this.objects = objects(w)
    // Reserve the original park furniture, flowers and picnic supplies.
    // Keep this mask stable even after the player clears the lawn.
    for(const e of w.food) {
      if(e.terrain || e.update || abs(e.x)>38 || abs(e.z)>29) continue
      const id = floor(e.x) + floor(e.z)*128
      if(!this.obstacles.has(id)) this.obstacles.set(id,[])
      this.obstacles.get(id).push({x:e.x,z:e.z,r:min(.62,.55*e.size)})
    }
  }

  busy(x,z,r) {
    const id = floor(x) + floor(z)*128
    for(let j=-128;j<=128;j+=128) for(let i=-1;i<=1;i++) {
      const list = this.obstacles.get(id+i+j)
      if (list) for(const e of list) {
        if ((x-e.x)**2 + (z-e.z)**2 < (e.r+r)**2) return true
      }
    }
    return false
  }

  step(w,dt) {
    const p=w.player, d=p.d
    if (!this.live.size && d>13) return
    for (const e of this.live.values()) {
      // Collision skips hidden objects even on frames between refreshes.
      e.hidden=d>e.max
      if (e.floatY!==undefined) e.y=e.floatY+e.size*.024*sin(w.t*1.6+e.ry)
    }
    // The margin is larger than the travel distance between refreshes.
    if (this.pitch===w.terrain.pitch && abs(d-this.lastD)<d*.05 &&
        (p.x-this.x)**2+(p.z-this.z)**2 < (.36*d)**2) return
    const rescale=this.pitch!==w.terrain.pitch
    this.x=p.x; this.z=p.z; this.lastD=d; this.pitch=w.terrain.pitch
    const radius=8.4*d
    for(const [id,e] of this.live) {
      if (e.dead) this.eaten.add(id)
      if (e.dead || d>e.max || d<e.min || (e.x-p.x)**2+(e.z-p.z)**2 > radius**2) {
        this.live.delete(id)
        e.hidden=true
        this.spare.push(e)
      }
    }
    if (d>13) return
    // A few floating objects bridge open water to the first sailboats.
    // Land already has pedestrians, traffic and architecture above 3.6 m.
    if (d>=3.6 && abs(p.x)+radius<380 && abs(p.z)+radius<290) return
    for(const {i,unit,spacing,c,s} of bands) {
      if (d<unit*.51 || d>unit*4.12) continue
      const gx=(p.x*c+p.z*s)/spacing, gz=(p.z*c-p.x*s)/spacing, r=radius/spacing
      for(let j=floor(gz-r);j<=floor(gz+r);j++) for(let k=floor(gx-r);k<=floor(gx+r);k++) {
        const h=hash(k,j,i)
        const u=(k+.1+(h&1023)*(.8/1023))*spacing
        const v=(j+.1+(h>>>10&1023)*(.8/1023))*spacing
        const x=u*c-v*s, z=v*c+u*s
        if ((x-p.x)**2+(z-p.z)**2 > radius**2) continue
        const park=abs(x)<37 && abs(z)<28
        if (park && (i>=4 || x*x+(z+8)**2 < picnicClearance[i])) continue
        const id=i+'/'+k+'/'+j
        if (this.eaten.has(id)) continue
        const held=this.live.get(id)
        if (held) {
          if (rescale) {
            held.y=w.terrain.surfaceAt(x,z,d)
            if (held.floatY!==undefined) held.floatY=held.y
          }
          continue
        }
        const size=unit*(.8+.4*(h>>>20&255)/255)
        const cap=unit*(3.25+.87*(h>>>28)/15)
        const minimum=unit*(.51+.18*((h>>>8)&127)/127)
        if (d<minimum || d>cap || (park && this.busy(x,z,size*.57))) continue
        const kind=w.terrain.kindAt(x,z,d)
        if (kind==='cloth' || (kind!=='water' && (d>=3.6 || i>6))) continue
        const area=kind==='water' ? 'water' :
          park || kind==='grass' || kind==='soil' ? 'lawn' : kind==='sand' ? 'sand' : 'street'
        // Leave wider channels for the road and boat traffic.
        const water=area==='water'
        if (area==='street' && (h&7)>(i>=4 ? 3 : 5)) continue
        if (water && i>=4 && (h&7)>(i>=6 ? 3 : 5)) continue
        const choices=this.objects[area][i]
        const bits=hash(j,k,13+i)
        const {m,name}=choices[bits%choices.length]
        if (this.live.size>=LIMIT) return
        const e=this.spare.pop() || w.add(m,{size,onGround:true})
        e.x=x; e.z=z; e.y=w.terrain.surfaceAt(x,z,d)
        e.floatY=water ? e.y : undefined
        e.ry=(bits>>>12)*TAU/1048576
        e.m=m; e.name=name; e.size=size; e.scale=size*1.13
        e.radius=(water ? .29 : .24)*size
        e.gain=water ? (i>=4 ? 1.78 : 1.46) : (area==='street' ? 1.38 : 1.18)
        e.min=minimum; e.max=cap
        e.hidden=false; e.dead=false
        this.live.set(id,e)
      }
    }
  }
}
