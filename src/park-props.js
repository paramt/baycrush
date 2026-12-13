import { cypress } from './city-models.js'

export function parkProps(w) {
  const props = {}
  function make(key, name, size, width, unit, draw, gain = 1) {
    const m = w.model()
    const b = (x, y, z, dx, dy, dz, c, a) => m.box(x * unit, (y + dy / 2) * unit, z * unit, dx * unit, dy * unit, dz * unit, c, a)
    draw(b)
    props[key] = { m, size, width, name, gain }
  }
  const cream = '#fff6e1', peach = '#f4a35d', blue = '#2b719e', mint = '#43c6bb', pine = '#13635a'
  const dark = '#2b344a', yellow = '#ffba2e', wood = '#a55836', red = '#e53647', green = '#61b438'
  const pair = [-1, 1]

  make('basket', 'Picnic Basket', .32, .46, .02, b => {
    b(0, 0, 0, 20, 12, 14, '#a35327')
    b(0, 10, 0, 18, 2.2, 12, '#6c3b29')
    for (let y = 1; y < 10; y += 2) b(0, y, 0, 20.5, 1.35, 14.5, '#d58936')
    for (let x = -8; x <= 8; x += 4) b(x, 1, 0, 1.1, 10, 14.8, peach)
    for (const s of pair) {
      b(s * 10, 10, 0, 1.5, 2, 15.5, peach)
      b(0, 10, s * 7, 20, 2, 1.5, peach)
      b(0, 9, s * 7.7, 1.3, 8, 1.2, wood)
      b(0, 16, s * 6.5, 1.3, 3, 1.5, wood)
    }
    b(0, 18, 0, 1.3, 1.3, 12, wood)
    b(-4, 12, 4.5, 6, .9, 7.5, cream)
    b(-4, 7, 8, 6, 5.5, .9, cream)
    for (const x of [-6, -3]) {
      b(x, 12.8, 4.5, 1.5, .2, 7.5, red)
      b(x, 7, 8.5, 1.5, 6, .2, red)
    }
    b(4, 12, -3, 4, 4, 4, pine)
    b(4, 16, -3, 2, 4, 2, pine)
    b(4, 19, -3, 2.2, 2, 2.2, red)
    b(5, 12, 3, 3.5, 7, 3.5, '#e09a43')
    for (const y of [13, 15, 17]) b(5, y, 4.8, 3, .75, .3, '#ffd880')
    b(-5, 12, -2, 5, 3, 5, red)
    b(-4, 15, -2, 3, .6, 2, green)
  }, 1.22)

  make('cooler', 'Ice Chest', .42, .56, .02, b => {
    b(0, 0, 0, 26, 16, 18, blue)
    b(0, 2, 0, 26.1, 13, 18.1, '#2795cc')
    b(0, 15, 0, 27, 3, 19, cream)
    b(0, 17, 0, 26, 2, 18, '#b8e9ec')
    for (const s of pair) {
      b(s * 13.4, 9, 2, 2, 1.6, 8, cream)
      b(s * 13.4, 5, 5, 2, 6, 2, cream)
      b(s * 9, 13, 9.3, 3, 4, 1, dark)
    }
    b(0, 7, 9, 7, 4, 1, cream)
    b(0, 8, 9.5, 5, 2, .5, red)
  }, 1.4)

  make('camera', 'Instant Camera', .128, .17, .01, b => {
    b(0, 0, 0, 16, 8, 9, '#2b344a')
    b(0, 4, 0, 16, 7, 9.1, '#f7ebcf')
    b(0, 10, 0, 7, 3, 8, cream)
    b(0, 11, 4.1, 5, 2, 1, '#94d6e0')
    b(0, 2, 5, 8, 8, 2, dark)
    b(0, 3, 6.5, 6, 6, 1.5, '#447499')
    b(0, 4, 7.3, 4, 4, .2, dark)
    b(-1, 6, 7.5, 1.5, 1.5, .3, '#93ffff')
    b(-5, 11, 1, 2, 1, 3, red)
    for (let i = 0; i < 3; i++) b(6, 5 + i * 1.2, 4.5, 3.5, 1.2, .4, [mint, yellow, red][i])
  }, 1.3)

  make('radio', 'Radio', .237, .29, .015, b => {
    b(0, 0, 0, 19, 10, 6, '#e1434d')
    b(0, 1, 2.9, 17, 8, .7, '#ffda8d')
    b(-3.6, 2, 3.6, 7, 6, .8, dark)
    for (let i = 0; i < 4; i++) b(-3.6, 2.45 + i * 1.35, 4, 7, .35, .3, '#778093')
    b(4.5, 6, 3.5, 6, 2, 1, dark)
    b(3.3, 6, 4, .5, 2, .3, red)
    for (const s of pair) {
      b(s * 6, 10, 0, 1, 3, 1.5, dark)
      b(4.6 + s * 1.8, 2, 3.9, 2, 2, 1.5, cream)
    }
    b(0, 12.5, 0, 12, 1, 1.5, dark)
    b(-8, 10, -1, .5, 5, .5, cream)
  }, 1.4)

  for (const [key, tint] of [['book', mint], ['novel', '#cf4861']]) {
    make(key, 'Paperback', .167, .22, .01, b => {
      for (const y of [0, 3]) b(0, y, 0, 16, .5, 22, tint)
      b(0, .5, 0, 15, 2.5, 21, cream)
      b(-7.7, 0, 0, .9, 3.5, 22, tint)
      b(.5, 3.5, -6, 10, .15, 2, cream)
      b(.5, 3.5, -3.5, 7, .15, 1, cream)
      b(0, 3.5, 3, 6, .15, 6, yellow)
      b(2, 3.5, 5, 8, .2, 2, dark)
      b(3, 2, 11, 2, .5, 3, red)
    }, 1.2)
  }
  make('pack', 'Backpack', .325, .36, .02, b => {
    b(0, 0, 0, 15, 18, 10, '#14778e')
    b(0, 5, 0, 16, 12, 10.5, '#2395a4')
    b(0, 18, 0, 13, 2, 9, '#3397b4')
    b(0, 2, 6, 12, 7, 4, mint)
    b(0, 8, 8, 11, 1, .5, pine)
    b(0, 12, 5.5, 5, 3, .9, peach)
    for (const s of pair) {
      b(3 * s, 20, 0, 1.5, 2, 1.5, dark)
      b(4 * s, 2, -6, 2, 15, 2, dark)
      b(8 * s, 1, 0, 2, 6, 6, blue)
    }
    b(0, 21.5, 0, 7, 1, 1.5, dark)
  })
  make('hat', 'Sun Hat', .244, .33, .02, b => {
    b(0, 0, 0, 16, 1, 11, '#ffcc65')
    b(0, 0, 0, 11, .95, 16, '#ffcc65')
    b(0, 1, 0, 9, 2, 9, '#d22551')
    b(0, 3, 0, 9, 3, 9, '#e3993f')
    b(0, 6, 0, 8, 1, 8, '#ffc366')
    b(5, 1, 1, 1.5, 2.5, 5, red)
  })

  make('ball', 'Soccer Ball', .18, .228, .02, b => {
    b(0, 0, 0, 7, 11, 7, cream)
    b(0, 2, 0, 11, 7, 7, cream)
    b(0, 2, 0, 7, 7, 11, cream)
    b(0, 11, 0, 3, .3, 3, dark)
    b(0, 4, 0, 11.4, 3, 3, dark)
    b(0, 4, 0, 3, 3, 11.4, dark)
    for (const x of pair) for (const z of pair) b(x * 3, 7.5, z * 3, 2, 2, 2, dark)
  }, 1.3)
  make('tennis', 'Tennis Ball', .062, .078, .01, b => {
    b(0, 0, 0, 5, 7, 5, '#b7dc17')
    b(0, 1, 0, 7, 5, 5, '#bfdf19')
    b(0, 1, 0, 5, 5, 7, '#b3ce21')
    b(0, 0, 0, .8, 7.4, 5.1, cream)
    b(0, 1, 0, .8, 5, 7.3, cream)
  })
  make('frisbee', 'Frisbee', .19, .25, .02, b => {
    b(0, 0, 0, 12, 1.6, 8, red)
    b(0, 0, 0, 8, 1.55, 12, red)
    b(0, 1.6, 0, 9, .4, 7, '#ff6040')
    b(0, 2, 0, 5, .2, 5, cream)
    b(0, 2.2, 0, 3, .2, 3, '#ff9141')
  })
  make('bone', 'Dog Treat', .108, .155, .01, b => {
    b(0, .4, 0, 11, 3, 3, '#e69c46')
    for (const x of pair) for (const z of pair) b(x * 5.7, 0, z * 1.7, 4, 4, 3.5, '#f9c462')
  })
  make('ladybug', 'Ladybug', .026, .036, .004, b => {
    b(0, .5, 1, 6, 3, 6, '#e01832')
    b(0, 0, -2.8, 4, 3, 2, dark)
    b(0, 3, 1, .5, .7, 6, dark)
    for (const s of pair) {
      for (const z of [-.6, 2]) b(s * 1.8, 3.5, z, 1.1, .25, 1, dark)
      b(s * 1.2, 3, -3, .8, .4, .7, cream)
    }
  })

  make('grass', 'Grass', .043, .059, .008, b => {
    b(-2, 0, 0, 2, 4, 1, '#57ab3c')
    b(0, 0, .5, 2, 6, 1.5, '#74b637')
    b(2, 0, -1, 1.5, 3, 2, '#4d9736')
    b(0, 6, .5, 2, 1.3, 1.5, '#c5df4d')
  }, .77)
  make('leaf', 'Leaf', .044, .07, .01, b => {
    b(0, 0, 0, 3, .5, 6, '#e7a537')
    b(0, 0, -.5, 5, .6, 3, '#ffbc39')
    b(0, .6, 1, .65, .3, 6, '#bf7226')
  })
  make('stone', 'Pebble', .087, .123, .015, b => {
    b(0, 0, 0, 8, 2, 6, '#7f8b99')
    b(.5, 2, 0, 6, 1.6, 4.5, '#adb1ab')
  })
  for (const [key, name, color] of [['daisy', 'Daisy', cream], ['poppy', 'Poppy', '#ff5936'], ['aster', 'Aster', '#b87bed']]) {
    make(key, name, .068, .087, .01, b => {
      b(0, 0, 0, 1, 8, 1, '#468f34')
      b(-1.7, 3, 0, 3, 1, 2, green)
      b(1.2, 1, -1, 2, 1, 3, '#359845')
      b(0, 8, 0, 8, 1.2, 3, color)
      b(0, 8, 0, 3, 1.15, 8, color)
      b(0, 9, 0, 2.8, 1.3, 2.8, key === 'poppy' ? dark : yellow)
    })
  }

  for (const [key, name, coat, trim] of [
    ['corgi', 'Corgi', '#df772b', '#fff4d7'], ['lab', 'Labrador', '#533c37', '#b17c4e'],
    ['pup', 'Puppy', '#ffe5bf', '#bd692c'],
  ]) {
    make(key, name, .435, .64, .033, b => {
      for (const x of pair) for (const z of pair) b(x * 2.9, 0, z * 4, 2.7, 6, 3, trim)
      b(0, 4, 0, 9, 6, 14, coat)
      b(0, 3, 2, 8, 3, 9, trim)
      b(0, 6, 6, 9, 4.5, 4.5, '#228aae')
      b(0, 8, 8, 10, 8, 8, coat)
      b(0, 8, 12, 6.5, 3.5, 4, trim)
      b(0, 11, 14, 3, 2, 1.8, dark)
      b(0, 7, 14, 2, 1.5, .8, '#ff6477')
      b(0, 11, 10, 2, 5.2, 4.5, trim)
      for (const s of pair) {
        b(s * 3, 11.8, 12, 1.4, 1.8, .8, dark)
        if (key === 'lab') b(s * 5, 8.8, 7.5, 2, 7, 5, coat)
        else {
          b(s * 3.5, 16, 7, 3.4, 4, 2.5, coat)
          b(s * 3.6, 16, 8.5, 2, 2.5, .7, '#fb9892')
        }
      }
      b(0, 7, -8, 2.7, 4, 3, coat)
      b(0, 10, -10, 2.6, 4, 2.7, trim)
    }, 1.35)
  }
  make('pigeon', 'Pigeon', .218, .3, .023, b => {
    b(0, 1, 0, 5, 4, 8, '#a5b3c2')
    b(0, 2, -4, 4, 1.6, 5, '#5d6580')
    b(0, 4, 3, 4, 4.5, 4, '#42576e')
    b(0, 4.3, 3, 4.1, 1.75, 4.1, '#148377')
    b(0, 6, 5.5, 1.6, 1.4, 2, peach)
    for (const s of pair) {
      b(s * 2.7, 2.6, -.5, 1.5, 1.7, 6.5, '#7985a2')
      b(s * 2, 6.7, 4, .5, .9, .9, dark)
      b(s * 1.5, 0, 1, 1.3, 1, 3, red)
    }
  })
  for (const [i, shirt, skin, hair, cap] of [
    [0, red, '#af623b', '#352533', cream],
    [1, peach, '#ffc392', '#582b21', red],
    [2, mint, '#b96d44', '#40252a', null],
    [3, '#904cbd', '#ffcc94', '#e09137', null],
    [4, '#5199d5', '#8d493a', '#34212c', yellow],
  ]) {
    make('person' + i, 'Park Visitor', .91, .63, .067, b => {
      for (const s of pair) {
        b(s * 1.6, 0, s * 1.5, 2.5, 1.65, 4, cream)
        b(s * 1.6, 1.65, s * .9, 2.3, 6, 2.8, dark)
        b(s * 1.6, 7, 0, 2.3, 2.3, 3, dark)
        b(s * 4, 12, -s * .5, 2.15, 4, 3, shirt)
        b(s * 4, 9, -s * 1.5, 2, 3.6, 2.5, skin)
      }
      b(0, 9, 0, 6, 7.5, 4, shirt)
      b(0, 16, 0, 3.5, 2, 3, skin)
      b(0, 17, 0, 7, 6.5, 6, skin)
      b(0, 22.5, 0, 7.4, 2.5, 6.5, hair)
      b(0, 18, -2.4, 7.5, 6, 2, hair)
      if (cap) {
        b(0, 23, 0, 7.8, 2.5, 7.5, cap)
        b(0, 22.8, 4, 7.9, 1, 4.5, cap)
      } else {
        b(-3, 19, 1, 2, 5, 4, hair)
        b(0, 22, -3, 6, 5, 4, hair)
      }
      for (const s of pair) b(s * 1.6, 19.6, 3, 1, 1.6, .4, dark)
      b(0, 10, -2.6, 5, 6, 2.6, i % 2 ? blue : '#b45234')
    })
  }

  make('bench', 'Park Bench', 1.23, 1.91, .075, b => {
    for (const x of [-10, 10]) {
      for (const z of [-2.5, 2.5]) b(x, 0, z, 1, 8, 1, dark)
      b(x, 7.5, 0, 1.25, 1, 7, dark)
      b(x, 4, 0, 1, 1, 7, dark)
      b(x, 5, -3, 1, 8, 1, dark)
    }
    for (let i = 0; i < 4; i++) {
      b(0, 5, i * 1.5 - 1.7, 25, 1, 1.36, '#b66332')
      b(0, i * 1.6 + 7, -2.3, 25, 1.45, .8, i % 2 ? '#c97939' : '#af5728')
    }
    b(0, 10.2, -1.84, 4, 1.25, .2, '#e4ae5f')
  }, 1.22)
  make('bin', 'Litter Bin', .72, .63, .055, b => {
    b(0, 0, 0, 10, 14, 10, pine)
    b(0, 14, 0, 11, 2, 11, mint)
    b(0, 16, 0, 8, .2, 8, dark)
    for (const s of [-4, -2, 0, 2, 4]) b(s, 1, 0, 1, 12, 10.45, '#234658')
  })
  make('lamp', 'Park Lamp', 1.59, .64, .093, b => {
    b(0, 0, 0, 5, 2, 5, dark)
    b(0, 2, 0, 3, 6, 3, '#35526c')
    b(0, 7, 0, 1.35, 22, 1.35, dark)
    b(0, 26, 0, 2.5, 1, 2.5, '#d39238')
    b(0, 28, 0, 4, 2, 4, dark)
    b(0, 30, 0, 5, 5, 5, '#fff0ae')
    b(0, 35, 0, 7, 1.5, 7, dark)
    b(0, 36.5, 0, 4, 1.5, 4, '#35526c')
    b(0, 38, 0, 1.4, 1.6, 1.4, dark)
  })
  make('parasol', 'Sun Umbrella', 1.66, 2.28, .1, b => {
    b(0, 0, 0, 7, 1, 7, dark)
    b(0, 0, 0, .8, 23, .8, '#f1c795')
    for (let i = -2; i <= 2; i++) {
      const j = Math.abs(i), c = j % 2 ? cream : red
      b(i * 4.5, 19 - j, 0, 4.5, 2, 22 - j * j * 1.7, c)
      b(i * 4.5, 20 - j, 0, 4.5, 2, 14 - j * j * 1.7, c)
      b(i * 4.5, 21 - j, 0, 4.5, 2, 7.5 - j * j * 1.7, c)
    }
    b(0, 23, 0, 2, 1.5, 2, yellow)
  })
  make('table', 'Picnic Table', 1.48, 2.13, .1, b => {
    for (const s of pair) {
      b(0, 4, s * 6, 21, 1, 3, '#ce8447')
      b(s * 7, 2.8, 0, 1, 1.2, 14, wood)
      for (const j of pair) {
        b(s * 7, 0, j * 4.5, 1, 4, 1.5, wood)
        b(s * 7, 4, j * 3, 1, 3, 1.5, wood)
      }
    }
    for (let i = -2; i <= 2; i++) b(0, 7, i * 1.53, 21, 1, 1.42, i % 2 ? '#c46c29' : '#d8893f')
  })
  for (const [key, name, shade, mid, leaf, light] of [
    ['bush', 'Shrub', '#315f3b', '#497e42', '#679b4b', '#9ebf61'],
    ['roses', 'Rose Bush', '#235f47', '#387a50', '#54934b', '#89b156'],
  ]) {
    make(key, name, .55, .81, .075, b => {
      b(0, 0, 0, 7, 2, 6, shade)
      b(-2, 1, -1, 6, 3, 6, mid)
      b(2, 1, .5, 6, 3, 5, mid)
      b(-1, 2, 3, 6, 2, 3, mid)
      b(1, 2, -3, 5, 3, 3, leaf)
      b(3, 3, 2, 3, 2, 4, leaf)
      b(-2, 4, 0, 5, 2, 6, leaf)
      b(.5, 4, 1, 3, 2, 4, leaf)
      b(-2, 6, -1, 2.5, 1, 2, light)
      b(.5, 6, 1.5, 2, 1, 1.5, light)
      b(2.75, 5, -2.5, 1.5, 1, 2, light)
      b(-2.5, 4, 3, 2, 1.5, 2, light)
      b(4, 2, -1.5, 1.8, 2.5, 2, leaf)
      b(-4, 3, -2.5, 1.5, 1.6, 2, light)
      b(-.5, 2.5, 4, 1.5, 1, 1.1, leaf)
      b(2.6, 5, 2, 1.2, .8, 1, light)
      if (key === 'roses') {
        for (const [x,y,z] of [[-2.5,6,1], [2,5,3], [.5,5,-3]]) {
          b(x, y, z, 1.7, 1.3, 1.7, '#dd4763')
          b(x-.25, y+1.3, z-.15, 1.2, .7, 1.1, '#ff9791')
        }
        b(3.6,4,-.25,1,1.3,1,'#ff7874')
      }
    }, 1.1)
    const m = props[key].m
    m.farAt = 2
    m.far = w.model()
      .box(0,.115,0,.68,.23,.53,mid)
      .box(-.08,.31,.02,.51,.16,.57,leaf)
      .box(.27,.30,-.02,.19,.14,.38,leaf)
      .box(-.11,.45,-.04,.32,.12,.31,light)
    if (key==='roses') {
      m.far.box(-.16,.46,.2,.14,.14,.14,'#e46176')
      m.far.box(.18,.455,-.13,.14,.13,.14,'#ff8980')
    }
  }

  props.cypress = {
    name:'Monterey Cypress', size:2.5, width:3.72, gain:1.22,
    m:cypress(w,'#387b5a','#7ba75b','#1e5645',{small:true}),
  }
  // Rounded oak and flowering-plum crowns. Each branch ends in a cluster
  // with a shaded skirt, a split upper surface, and smaller outlying tips.
  for (const [key, name, shade, mid, leaf, light, tip] of [
    ['blossom', 'Flowering Plum', '#874a65', '#af6682', '#cc8096', '#ea9faa', '#ffd2c6'],
    ['oak', 'Coast Live Oak', '#315c35', '#467e3e', '#60963d', '#83ac52', '#aac564'],
  ]) {
    const plum = key === 'blossom'
    make(key, name, 2.5, 3.72, .16, b => {
      const bark = plum ? '#6c4540' : '#725036'
      const limb = plum ? '#80504a' : '#8b6344'
      b(-.3,0,0,3.9,1.5,2.9,'#594335')
      b(.9,0,1.1,1.4,1,2.2,bark)
      b(0,1,0,plum ? 2.5 : 3.1,9,2.7,bark)
      b(-.48,1.5,1.25,.78,5.5,.6,limb)
      b(-.5,9,-.5,2.5,8,2.4,limb)
      b(-2.4,7,-.4,3,2.5,2.1,bark)
      b(-4,9,-1,2.8,2.5,2,limb)
      b(-5.5,11,-1,2.3,3,2,bark)
      b(2,9,0,3.6,2,2,bark)
      b(4,11,0,2.5,2.5,2.3,limb)
      b(5,13,0,2,3,2,bark)
      b(-1,12,-2.5,2,2,4,bark)
      b(-1,14,-4,2,3,2,limb)
      b(1,12,2,2,2,4.5,bark)
      b(1,14,4,2,3,2,limb)
      for (const [x,y,z,a,h,c,side] of [
        [-6.75,12,-1,10,10,9,1], [6.5,14,-1,10,11,10,-1],
        [-.75,15,-5,11,11,10,1], [1.5,15,5.7,12,10,10,-1],
        [-5,18,4,10,10,9,-1], [plum ? 0 : -1,19,-1,13,12,12,1],
      ]) {
        b(x,y,z,a-4,2,c-4,shade)
        b(x,y+2,z,a,h-6,c-4,mid)
        b(x,y+2,z,a-4,h-6,c,mid)
        b(x,y+h-4,z,a-3,2,c-3,leaf)
        b(x-side,y+h-2,z-1,a-6,1,c-5,light)
        b(x-2*side,y+h-1,z-1.5,2,1,2,tip)
        b(x+side*(a*.5-2),y+h-5,z+2,3,2.5,4,side>0 ? light : leaf)
        b(x+side,y+h-3,z+c*.5-2.1,2,2,3,plum ? tip : light)
        b(x-side*(a*.5-1),y+h-5,z-1,2,2.5,2.3,side>0 ? leaf : light)
      }
    }, 1.22)
    const m = props[key].m
    m.farAt = 4
    m.far = w.model()
      .box(0,1.12,0,.49,2.24,.44,'#754d3a')
      .box(-.2,2.66,0,2.96,1.47,2.52,mid)
      .box(-1.19,2.98,-.2,1.29,1.11,1.53,leaf)
      .box(1.1,3.01,-.06,1.42,1.45,1.72,leaf)
      .box(-.12,3.3,-.88,1.52,1.38,1.4,leaf)
      .box(-.24,3.31,.91,1.98,1.52,1.47,leaf)
      .box(-.11,4.12,-.09,2.24,1.02,1.91,light)
      .box(-.37,4.73,-.18,1.04,.42,1.11,tip)
    m.far.farAt = 10
    m.far.far = w.model().box(0,1.45,0,.52,2.9,.49,'#754d3a')
      .box(0,2.98,0,3.25,1.78,2.82,mid)
      .box(-.27,4.21,-.16,2.35,1.33,2.12,light)
  }
  return props
}
