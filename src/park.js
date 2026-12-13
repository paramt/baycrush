import { picnicFood } from './park-food.js'
import { parkProps } from './park-props.js'

const tau = Math.PI * 2
const startZ = -8
const grass = '#94cd66'

// Plain weave, checked border and a row of tassels. The coarse version
// continues to read as gingham when the whole picnic is only a few pixels.
function blanket(w, palette, fine = false) {
  const m = w.model(), dx = fine ? 35 : 15, dz = fine ? 27 : 11
  const width = 1.4, depth = 1.08
  const a = width / dx, b = depth / dz
  for (let i = 0; i < dx; i++) for (let j = 0; j < dz; j++) {
    const x = a * (i + .5) - width / 2
    const z = b * (j + .5) - depth / 2
    const level = (i & 1) + (j & 1)
    m.box(x, -.0005, z, a, .003, b, palette[level])
    if (fine) {
      const detail = ['#ffe8ca', '#ffc5b4', '#ff8a80'][level]
      m.box(x - .014, .0011, z, .0016, .0002, b, detail)
      m.box(x + .0027, .0011, z - .014, a - .0054, .0002, .0016, detail)
    }
  }
  for (const sign of [-1, 1]) {
    m.box(0, 0, sign * .55, 1.44, .003, .02, palette[2])
    m.box(sign * .71, 0, 0, .02, .003, 1.08, palette[2])
    if (fine) {
      for (let j = -17; j <= 17; j++) {
        m.box(j * .04, .0015, sign * .55, .023, .0004, .0025, palette[0])
      }
      for (let j = -21; j <= 21; j++) {
        m.box(sign * .736, 0, j * .026, j % 2 ? .033 : .043, .003, .015, palette[j % 2 ? 0 : 1])
      }
    }
  }
  if (fine) {
    m.farAt = .58
    m.far = blanket(w, palette)
  } else {
    m.farAt = 1.7
    m.far = w.model().box(0, -.001, 0, 1.44, .006, 1.12, palette[1])
    for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) {
      m.far.box(i * .2, .002, j * .215, .2, .001, .215, palette[Math.abs(i % 2) + Math.abs(j % 2)])
    }
  }
  return m
}

export function park(w) {
  const r = w.random, angle = () => r() * tau, sign = () => r() < .5 ? -1 : 1
  const pick = list => list[Math.floor(r() * list.length)]
  const between = (min, max) => min + r() * (max - min)
  const recipes = { ...picnicFood(w), ...parkProps(w) }
  w.setup({
    start: [0, startZ], ground: grass,
    height: () => .0012,
  })

  function add(key, x, z, ry = angle(), scale = 1, opts = {}) {
    const { m, size, name, gain } = recipes[key]
    if (key.startsWith('person')) opts.react = 'person'
    if (key==='corgi' || key==='pup' || key==='lab') opts.react = 'dog'
    const s = size * scale
    // Small scattered seeds are easy to skim past. Give them a little
    // extra pickup reach and growth at the beginning of the run.
    const small = Math.max(0, 1 - s / .085)
    return w.add(m, {
      x, z, ry, scale, name, gain: gain * (1 + small * .84), size: s, onGround: true,
      radius: s * (.2 + .17 * small), max: Math.max(.36, s * 18),
      min: s > 1 ? s * .097 : 0, ...opts,
    })
  }

  const scarlet = ['#fff2d7', '#ffb2a2', '#f36365']
  const spread = w.add(blanket(w, scarlet, true), {
    x: 0, z: startZ, size: 1.01, name: 'Picnic Blanket', terrain: 'cloth', children: [], gain: 1.4,
  })
  const spaces = [[0,0,.033]]
  const busy = (x,z,s) => spaces.some(([a,b,k]) => (a - x) ** 2 + (b - z) ** 2 < (k + s) ** 2)
  function serve(key, x, z, ry = angle(), scale = 1, y = .0014, opts = {}) {
    const item = add(key, x, startZ + z, ry, scale, { y, ...opts })
    spaces.push([x, z, recipes[key].width * .52 * scale])
    spread.children.push(item)
    return item
  }

  // First view. Leave sight lines to the player between the taller snacks.
  serve('watermelon', -.155, -.114, .56)
  serve('strawberry', -.047, -.108, 2.32)
  serve('cookie', .081, -.114, -.32)
  serve('orange', .177, -.09, .36)
  const plate = serve('plate', -.195, .03, .15)
  plate.children = [serve('sandwich', -.197, .028, -.09, 1, .015)]
  serve('donut', .162, .039, -.31)
  serve('croissant', -.085, .146, -.43)
  serve('orange', .032, .154, .5)
  serve('strawberry', .065, .076, -.89)
  serve('cherry', -.086, -.02, .78)
  serve('crust', -.091, .009, .42)
  serve('cherry', -.058, .06, -.52, .9)
  serve('cracker', -.05, .011, .21)
  serve('cheese', .002, -.055, -.52)
  serve('blueberry', .052, -.022, .34, 1.18)
  serve('blueberry', .079, -.015)
  serve('blueberry', .081, -.044)
  serve('cracker', .089, .015, -.27, .82)
  serve('blueberry', -.009, .056, .21)
  serve('lime', .034, .027, .8)
  serve('crust', -.029, -.026, -.57)
  serve('crumb', -.042, -.044)
  serve('crumb', -.021, -.042)
  serve('purple', .023, -.097, -.65)
  serve('aqua', -.042, .089, .54)
  serve('red', .02, .081, -.38)
  serve('mallow', .111, .112)
  serve('ladybug', -.092, .094, -1.2, .86, .0014, {
    update(e, t) {
      e.ry = -1.2 + t
      e.x = -.092 - .012 * Math.cos(e.ry)
      e.z = startZ + .094 + .009 * Math.sin(e.ry)
    },
  })

  // Larger pickups in the next concentric rings.
  serve('basket', -.46, -.372, .07)
  serve('book', .452, -.37, .31, 1.32)
  serve('camera', .493, -.087, -.23, 1.12)
  serve('radio', -.496, .287, .2)
  serve('hat', .496, .304, -.11)
  serve('novel', -.161, .384, -.15)
  serve('apple', -.045, -.226, .14, 1.23)
  serve('mug', .109, -.27, .1)
  serve('soda', .266, .011, .21)
  serve('juice', -.334, .079, -.39)
  serve('fork', -.307, -.074, .11)
  serve('fork', .209, .199, -.35)
  serve('mug', .085, .36, -.32, 1.22)
  serve('sandwich', .277, -.193, .36)
  serve('soda', .291, -.432, -.18, 1.14)
  serve('cookie', -.236, .207, .06, 1.2)
  serve('watermelon', -.529, .042, -.21, 1.35)

  const crumbs = ['crumb','crust','crust','red','lime','purple','aqua','blueberry']
  const fingerFood = ['cherry', 'cracker', 'cheese', 'strawberry', 'blueberry', 'mallow']
  const snacks = ['donut', 'sandwich', 'cookie', 'croissant', 'juice', 'apple', 'watermelon', 'orange', 'mug', 'soda']
  for (const [count, menu, low, high] of [[80, snacks, .86, 1.45], [125, fingerFood, .9, 1.25], [200, crumbs, .63, 1.2]]) {
    for (let i = 0; i < count; i++) {
      const key = pick(menu), scale = between(low, high)
      const radius = recipes[key].width * scale * .58
      const x = (1.35 - 2 * radius) * (r() - .5), z = (.98 - 2 * radius) * (r() - .5)
      if (Math.hypot(x, z) < .152 || busy(x, z, radius)) continue
      serve(key, x, z, angle(), scale)
    }
  }
  // A winding trail of ants.
  for (let i = 0; i < 18; i++) {
    serve('ant', 0, 0, 0, .82, .0015, {
      update(e,t) {
        const u = t * .37 + i * .154
        e.x = .022 + .302 * Math.cos(u)
        e.z = startZ + .22 * Math.sin(u) + .044 * Math.cos(u * 3)
        e.ry = Math.atan2(-.302 * Math.sin(u), .22 * Math.cos(u) - .132 * Math.sin(u * 3)) + Math.PI
      },
    })
  }

  // Set pieces immediately beyond the cloth.
  const occupied = []
  function reserve(key, x, z, ry, scale = 1) {
    const radius = recipes[key].width * scale * .5
    occupied.push([x,z,radius])
    return add(key,x,z,ry,scale)
  }
  for (const [key, x, z, yaw, s] of [
    ['cooler', .865, -.63, -.43], ['pack', -.855, .61, .67],
    ['basket', 1.225, .315, -.47, .92], ['radio', .377, -.854, -.23, 1.2],
    ['ball', .29, .774, .34], ['frisbee', -.267, .721, -.37], ['ball', -.933, -.3, -.08, 1.07],
    ['bone', -1.11, .09, -.25], ['pack', -.455, -.905, .2, .85], ['hat', .87, .848, .29, 1.12],
    ['novel', .99, -.178, .4], ['camera', -.083, -.78, -.06], ['tennis', .8, .167, -.88, 1.06],
    ['cooler', -.627, 1.212, .14, 1.1], ['basket', -1.54, -.4, .55],
  ]) reserve(key, x, z + startZ, yaw, s)

  const slope = Math.atan2(28, 37), ca = Math.cos(slope), sa = Math.sin(slope)
  const pathDist = (x, z) => Math.abs(Math.abs(x * sa) - Math.abs(z * ca))
  const free = (x,z,radius) => (Math.abs(x) > .754 + radius || Math.abs(z-startZ) > .564 + radius) &&
    pathDist(x,z) > 1.82 + radius &&
    !occupied.some(([a,b,k]) => (a-x)**2 + (b-z)**2 < (k + radius)**2)

  // Alamo Square's paths line up with the next scale of the city.
  for (const dir of [-1, 1]) {
    const yaw = slope * dir, sn = sa * dir
    const line = (along, cross) => [along*ca + cross*sn, cross*ca - along*sn]
    const surface = dir > 0 ? .002 : 0
    // A strip of path is a single pickup, including its edging and flecks.
    const segments = Array.from({length: 24}, () => {
      const m = w.model().box(0, -.025, 0, 92 / 24, .05, 3.6, '#efcd96')
      for (const s of [-1,1]) m.box(0, -.019, s * 1.72, 92/24, .045, .16, '#dfb17a')
      return m
    })
    for (const side of [-1, 1]) {
      for (let i = -4; i <= 4; i++) {
        if (!i) continue
        const t = i * 9.3 + side * 2.2, facing = side === 1 ? yaw + Math.PI : yaw
        reserve('bench', ...line(t, side * 2.26), facing)
        reserve('bin', ...line(t - 1.72, side * 2.32), facing)
        reserve('lamp', ...line(t + 2.22, side * 2.36), facing)
        reserve(pick(['roses','bush']), ...line(t + 3.3, side * 2.42), facing, 1.28)
        reserve(pick(['roses','bush']), ...line(t + 4.37, side * 2.42), facing, 1.28)
      }
    }
    for (let i=0; i<135; i++) {
      const t = between(-45.5, 45.5), cross = between(-1.45,1.45), [x,z] = line(t, cross)
      const n = Math.floor((t+46) * 24/92), offset = t + 46 - (n+.5)*92/24
      segments[n].box(offset,0,cross,between(.17,.5),.002,.11,pick(['#ffe1ad','#dfb783']))
      if (i % 4 === 0) add(pick(['stone','tennis','leaf','leaf']),x,z,angle(),between(1.2,2.2),{y:surface})
    }
    for (const [i,m] of segments.entries()) {
      const [x,z] = line((i-11.5)*92/24,0)
      w.add(m,{x,z,y:surface,ry:yaw,size:3.12,name:'Garden Path',terrain:'sand',gain:.32})
    }
    for (let i=0; i<26; i++) {
      const v = sign(), lane = between(.18,1.28)*v
      const offset = r()*86, speed = between(.91,1.73)
      const dog = i % 3 === 0
      add(dog ? pick(['corgi','pup','lab']) : 'person' + i % 5,0,0,yaw + v*Math.PI/2,
        dog ? between(.85,1.25) : between(.84,1.05), {
          update(e,t) {
            const position = v*((offset + t*speed)%86 - 43)
            e.x = ca*position + sn*lane
            e.z = ca*lane - sn*position
            e.y = .002 + .04*Math.abs(Math.sin(t*(dog ? 8 : 5) + i))
            e.ry = yaw + v*Math.PI/2 + Math.sin(6*t+i)*.085
          },
        })
    }
  }

  // Sunbathers, dog walkers, picnics and patches of shade.
  const cloths = [
    blanket(w, ['#fffbde', '#a5d9dc', '#3a9bb7']),
    blanket(w, ['#fff7ca', '#ffcf77', '#f07a3e']),
    blanket(w, scarlet),
  ]
  function picnic(x, z, i) {
    const yaw = between(-.52, .52)
    const cs = Math.cos(yaw), sn = Math.sin(yaw)
    const picnic = w.add(cloths[i%3], {
      x,z,ry:yaw,name:'Picnic Blanket',terrain:'cloth',size:1.01, gain:1.32, min:.12, children:[],
    })
    occupied.push([x,z,1])
    function place(key, u, v, scale) {
      picnic.children.push(add(key, x+u*cs+v*sn, z+v*cs-u*sn, yaw + between(-.25,.25), scale, {y:.002, min:.12}))
    }
    place(pick(['basket','cooler']), -.402,-.23,.96)
    place(pick(['book','hat','radio']), .434,.304,1.12)
    place(pick(['ball','camera','pack']), -.47,.253, 1)
    place(pick(['book','hat','basket']), .42,-.246, 1.04)
    for(let j=0;j<6;j++) place(pick(snacks),j%2 ? .07 : -.105, Math.floor(j/2)*.284-.282,between(1.03,1.42))
    if (i % 3 === 0) {
      const a = x + sn * -1.25, b = z + cs * -1.25
      if (free(a,b,.22)) reserve('parasol',a,b,yaw,1)
    } else add('person' + i%5,x + .87*cs,z - .87*sn,yaw-1.33, .94)
  }
  picnic(2.72, -9.2, 0)
  picnic(-3.5, -8.67, 2)
  picnic(1.27, -12.26, 1)
  for (let i=0;i<180;i++) {
    const x=between(-33,33), z=between(-25,25)
    if (!free(x,z,1.4)) continue
    if (i % 7 === 0) picnic(x,z,i)
    else if (i % 6 === 0) reserve('table', x,z,between(-.56,.56))
    else {
      const kind = pick(['oak','cypress','cypress','blossom','oak'])
      const scale = between(.74,1.23)
      reserve(kind,x,z,angle(),scale)
      for (let k=0;k<3;k++) {
        const a = angle(), u = x + Math.sin(a)*1.73, v = z + Math.cos(a)*1.73
        if (pathDist(u,v) > 2.21) add(pick(['bush','roses']),u,v,angle(),between(.78,1.45))
      }
    }
  }

  // Wing poses are shared by the entire flock. Separate rows of coverts
  // and dark primaries fan out from each shoulder as a pigeon takes off.
  const pigeon=recipes.pigeon.m
  const wings=Array.from({length:10},(_,i)=>{
    const frame=w.model()
    for (const part of pigeon.parts) {
      frame.box(part.x,part.y,part.z,part.a,part.b,part.c,part.color)
    }
    const angle=-.28+i*.16
    for (const side of [-1,1]) for (let j=0;j<6;j++) {
      const r=.021+j*.033, tip=j>=3
      const x=side*(.055+Math.cos(angle)*r), y=.093+Math.sin(angle)*r
      const feather=tip ? (j===5?'#43526b':'#596580') : (j===2?'#8591a3':'#a9b9c9')
      frame.box(x,y,-.007-j*j*.002,.038,.036,.158-j*.013,feather)
      if (tip) frame.box(x,y+.002,.04-j*j*.002,.034,.026,.024,'#c3ccd2')
    }
    return frame
  })

  // Short animated patrols on lawn. The tiny hops distinguish walking,
  // sniffing and pecking, without skeletal animation on individual voxels.
  function wander(key, x, z, radius, speed, scale) {
    const phase = angle(), dir = sign()
    const e=add(key,x,z,0,scale,{
      update(e,t) {
        const a = phase + t*speed*dir
        e.x = x + Math.cos(a)*radius
        e.z = z + Math.sin(2*a)*radius*.58
        e.ry = Math.atan2(-dir * Math.sin(a), 1.16 * dir * Math.cos(2*a))
        e.y = .027 * scale * Math.abs(Math.sin(8*t+phase))
      },
    })
    if (key==='pigeon') { e.react='pigeon'; e.wings=wings }
  }
  wander('corgi', 1.78,-7.55,.69,.82,.94)
  wander('pup',-.34,-10.27,.84,.67,.79)
  wander('lab',-2.14,-7.2,.88,.62,1.12)
  for (let i=0;i<44;i++) {
    const x = between(-30,30), z = between(-22,22)
    if (pathDist(x,z)<2.9 || Math.hypot(x,z-startZ)<2.7) continue
    wander(pick(['lab','corgi','pup']),x,z,between(1.2,2.9),between(.41,.73),between(.82,1.34))
    if (i%2 === 0) wander('person'+i%5,x,z,2.2,.29,.96)
    add(pick(['frisbee','ball','tennis','bone']),x+.61,z-.3)
  }
  for (let i=0;i<20;i++) {
    const x = i === 0 ? 1.27 : between(-23,23), z = i === 0 ? -9.7 : between(-20,20)
    for (let j=0;j<4;j++) wander('pigeon',x+.63*(j%2),z+.6*Math.floor(j/2),between(.2,.51),between(.51,1.26),between(.84,1.16))
  }

  // Natural scatter is denser close to the starting point, where even
  // individual blades of grass are at player scale.
  const flowers = ['daisy','poppy','aster','daisy']
  const small = ['tennis','grass','leaf','grass','stone','ladybug',...flowers]
  const medium = ['frisbee','stone','ball','tennis','bone','book','hat','pack']
  for (let i=0;i<2150;i++) {
    const a = angle(), dist = .62 + 6.9 * r() ** 1.55
    const x = dist*Math.cos(a), z = startZ + dist*Math.sin(a)
    const key = dist > 1.32 && r() < .23 ? pick(medium) : pick(small)
    const k = between(.76, 1.4 + dist * .06)
    if (!free(x,z,recipes[key].width*k*.43)) continue
    reserve(key,x,z,angle(),k)
  }
  for (let i=0;i<800;i++) {
    const a = angle(), dist = between(.56,1.49)
    const x = dist*Math.cos(a), z = startZ + dist*Math.sin(a)
    const key = pick(['grass','grass','leaf','daisy','poppy','ladybug'])
    const k = between(.56,.91)
    if (!free(x,z,recipes[key].width*k*.53)) continue
    reserve(key,x,z,angle(),k)
  }
  for (let i=0;i<1750;i++) {
    const x = between(-37,37), z = between(-28,28)
    if (pathDist(x,z) < 1.85 || Math.hypot(x,z-startZ) < 3.8) continue
    const bush = i % 7 === 0
    if (bush) {
      if (free(x,z,.42)) reserve(pick(['bush','roses']),x,z,angle(),between(.72,1.68))
    } else {
      const key = i % 5 ? pick([...flowers,'grass','grass','leaf']) : pick(medium)
      const k = i % 5 ? between(1.65,3.12) : between(.85,1.38)
      add(key,x,z,angle(),k,{min:.21})
      if (i % 5 && i % 2) {
        add('grass',x-.16,z-.25,angle(),k*.93,{min:.21})
        add(key,x+.22,z-.12,angle(),k*.69,{min:.21})
      }
    }
  }

  // Patches of lighter and darker lawn. Keep under the paths and blankets.
  for (let i=0;i<960;i++) {
    const x = between(-36,36), z = between(-27,27)
    if (pathDist(x,z)<2.7) continue
    const width = between(.48,2.2), depth = between(.2,.95)
    const turf = w.model().box(0,-.006,0,width,.012,depth,
      pick(['#9ad16b','#8cc659','#8bc960','#a2d76d']))
    w.add(turf,{x,z,y:-r()*.0006,size:Math.max(width,depth)*.86,name:'Lawn',terrain:'grass',min:.18,gain:.13})
  }
}
