// Recipes use a half-centimetre voxel grid. Y denotes the bottom of a layer.
export function picnicFood(w) {
  const recipes = {}
  function food(key, name, size, width, draw, gain = 1) {
    const m = w.model()
    const b = (x, y, z, dx, dy, dz, c, a) =>
      m.box(x * .005, (y + dy / 2) * .005, z * .005, dx * .005, dy * .005, dz * .005, c, a)
    draw(b)
    recipes[key] = { m, size, name, width, gain }
  }

  function disk(b, y, h, r, c, cut = Math.ceil(r * .38)) {
    b(0, y, 0, 2 * r, h, 2 * (r - cut), c)
    for (const s of [-1, 1]) b(0, y, s * (r - cut / 2), 2 * (r - cut), h, cut, c)
  }

  const berry = '#482b45', brown = '#7a3730', crust = '#bd5b22', toast = '#eea246'
  const cream = '#fff0bb', jam = '#e3233b', jade = '#38903c', leaf = '#86c43b'
  const milk = '#fff9e7', edge = '#9cd0df', glaze = '#fff5dc'

  food('crust', 'Toast Crumb', .012, .015, b => {
    b(0, 0, 0, 3, 1.5, 2, crust)
    b(.5, 1.5, 0, 2, 1, 2, '#ffc347')
  }, 2.5)
  food('crumb', 'Crumb', .0095, .012, b => {
    b(0, 0, 0, 2, 2, 2, toast)
    b(-.5, 2, .5, 1, .35, 1, cream)
  }, 2.7)
  food('cheese', 'Cheddar', .023, .028, b => {
    b(0, 0, 0, 5, 3, 4, '#ff9e00')
    b(0, 3, 0, 5, 1, 4, '#ffcd23')
    b(1, 4, -.5, 1, .1, 1, toast)
    b(-1, 4, .5, 1, .1, 1, toast)
    b(-1, 1, 2, 1, 1, .2, '#e78809')
  }, 1.7)
  food('blueberry', 'Blueberry', .018, .023, b => {
    b(0, 0, 0, 4, 3, 4, '#4343a4')
    b(0, 3, 0, 3, 1, 3, '#5a73d9')
    b(.3, 4, -.2, 1.3, .35, 1.3, '#272967')
    b(-1, 3.9, .6, 1, .3, .9, '#91d9f6')
  }, 1.5)
  for (const [key, c, shine] of [
    ['red', '#e53163', '#ff9aa5'], ['aqua', '#00a89b', '#57ffc7'],
    ['lime', '#73bb23', '#d0ff4d'], ['purple', '#8b4eb5', '#ff92fa'],
  ]) {
    food(key, 'Jelly Bean', .015, .021, b => {
      b(0, 0, 0, 3.8, 2, 2, c)
      b(-.4, 2, .1, 2.5, 1, 1.8, c)
      b(-1, 2.95, -.3, 1.1, .22, .7, shine)
    }, 1.7)
  }
  food('mallow', 'Marshmallow', .023, .029, b => {
    disk(b, 0, 4.8, 2.7, '#ffd6b9', 1)
    disk(b, 2, 3, 2.75, '#fff8ee', 1)
  }, 1.4)
  food('cracker', 'Cracker', .028, .036, b => {
    b(0, 0, 0, 7, 1, 7, '#b35e22')
    b(0, 1, 0, 6.5, .5, 6.5, '#ffba36')
    for (const x of [-1.7, 1.7]) for (const z of [-1.7, 1.7]) b(x, 1.5, z, .8, .1, .8, '#d27a26')
    b(.3, 1.5, -.2, .8, .2, .8, glaze)
  }, 1.2)
  food('cherry', 'Cherry', .024, .032, b => {
    b(0, 0, 0, 5, 4, 5, '#bf1135')
    b(0, 4, 0, 4, 1, 4, '#f62345')
    b(-1.4, 4.95, .5, 1, .3, 1, '#ffabb7')
    b(0, 5, -.4, .7, 3, .7, jade)
    b(.65, 7.3, -.4, .7, 2, .7, jade)
    b(2.3, 8.6, -.4, 3, .7, 2, leaf)
  }, 1.5)
  food('strawberry', 'Strawberry', .037, .051, b => {
    b(0, 0, 2, 5, 4, 7, '#ba1637')
    b(0, 1, 0, 7, 5, 8, jam)
    b(0, 2, -1.5, 8, 4, 5, '#ed1535')
    b(0, 6, -1, 6, 1.5, 6, '#ff4040')
    for (const [x, z] of [[-1.8, -.7], [1.8, -.7], [0, 1]]) b(x, 7.5, z, .7, .25, 1, '#ffe277')
    for (const s of [-1, 1]) {
      b(s * 1.7, 6, 3.2, .7, .24, .9, cream)
      b(s * 3.6, 3.9, 1.4, .25, 1, .6, cream)
      b(s * 3.35, 6, -2, 3, 1, 1.5, jade)
    }
    b(0, 7.4, -3.5, 6.5, .9, 2, jade)
    b(0, 7.55, -3.5, 2, 1, 5, leaf)
    b(0, 8, -4.5, 1, 2, 1, jade)
  })
  food('orange', 'Orange Slice', .053, .073, b => {
    disk(b, 0, 2, 7, '#ff8700', 2.7)
    disk(b, 2, .58, 6.5, '#ffed97', 2.5)
    disk(b, 2.58, .3, 5.8, '#ffab0d', 2.1)
    for (let i = 0; i < 4; i++) b(0, 2.88, 0, 12, .25, .5, '#fff4a8', i * Math.PI / 4)
    b(0, 3.1, 0, 2, .23, 2, cream)
  })
  food('watermelon', 'Watermelon', .089, .122, b => {
    for (let i = 0; i < 6; i++) {
      b(0, .4, -8 + i * 3, 2 + i * 4, 4, 3, i % 2 ? '#fc3449' : '#ff4350')
    }
    b(0, 0, 8.75, 22, 4.4, 1.5, '#e7f7a6')
    b(0, 0, 10.5, 22, 4.4, 2, jade)
    for (const x of [-8, -4, 0, 4, 8]) b(x, 3.8, 10.5, 2, .7, 2.1, '#82bf38')
    for (const [x, z] of [[0, -4], [-2, -.5], [2.5, 0], [-5.5, 4], [-.5, 4], [5, 4]]) {
      b(x, 4.4, z, .95, .28, 1.65, berry)
    }
  })
  food('cookie', 'Choc Chip Cookie', .056, .077, b => {
    disk(b, 0, 1.8, 7.5, crust, 3)
    disk(b, 1.8, 1, 7.2, '#f3a643', 3)
    for (const [x, z] of [[-2.3, -5], [2, -3.4], [-4.6, -.8], [-.4, .7], [4.7, .4], [-3.5, 4.2], [2, 4.6]]) {
      b(x, 2.78, z, 1.85, .58, 1.85, brown, x * .22)
    }
  })
  function saucer(b, r) {
    disk(b, .1, 1.5, r, edge)
    disk(b, 1.6, .56, r, glaze)
    disk(b, 2.16, .24, r - 1.2, '#67becf')
    disk(b, 2.4, .3, r - 2, '#fffbea')
  }
  food('plate', 'Porcelain Plate', .117, .175, b => saucer(b, 17))
  food('donut', 'Pink Doughnut', .079, .106, b => {
    for (const [y, h, c, r] of [[0, 1, crust, 9], [1, 4, toast, 10], [5, 1.5, '#f35989', 10], [6.5, 1, '#ff8cba', 9]]) {
      for (const s of [-1, 1]) {
        b(s * (r + 3) * .5, y, 0, r - 3, h, 12, c)
        b(0, y, s * (r + 6) * .5, 12, h, r - 6, c)
        b(0, y, s * 4.5, 6, h, 3, c)
      }
    }
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4, r = i % 2 ? 5.4 : 7.4
      b(r * Math.sin(a), 7.5, r * Math.cos(a), 1.9, .5, .8, ['#fff476', '#42eee9', milk, '#d11149'][i % 4], a * 3)
    }
    for (const x of [-3, 2]) b(x, 3 + x * .25, 10, 2, 3, .6, '#f5598b')
  })
  food('sandwich', 'Deli Sandwich', .108, .153, b => {
    for (const y of [.2, 11.5]) {
      b(0, y, 0, 23, 3.1, 20, crust)
      b(0, y + 1, 0, 21, 2.25, 18, '#ffe391')
    }
    b(0, 3.3, 0, 24, 2.2, 22, '#fc8094')
    b(0, 5.5, 0, 24, 1.5, 22, '#ffc308', -.21)
    b(0, 7, 0, 22, 2.5, 22, '#dec54c')
    for (const x of [-5.25, 5.25]) b(x, 7, 6.5, 9, 2.5, 11, jam)
    for (let i = 0; i < 5; i++) {
      b((i - 2) * 4.7, 9.5, i % 2 ? .6 : -1, 5, 2, 23, i % 2 ? jade : leaf, (i - 2) * .09)
      b(i * 4 - 8, 14.8, Math.sin(i * 4) * 6, 1.6, .2, 1, toast)
    }
    b(0, 14.75, 0, .7, 8, .7, '#b67244')
    b(0, 16.5, 0, 4, 4, 4, '#7cab13')
    b(0, 17.5, 2, 2, 2, .5, jam)
  })
  food('croissant', 'Croissant', .085, .118, b => {
    for (let i = -2; i <= 2; i++) {
      const n = Math.abs(i)
      b(i * 4.6, 0, n * n * 1.6, 5.8, 8 - n * 2, 12 - n * 3, n % 2 ? crust : '#d97821', -i * .3)
      b(i * 4.6, 8 - n * 2, n * n * 1.6, 4.8, 1, 8 - n * 2, '#ffb239', -i * .3)
      b(i * 4.6, 8.98 - n * 2, n * n * 1.6, 1.5, .4, 6 - n * 2, '#ffce64', -i * .3)
    }
  })
  food('apple', 'Apple', .068, .09, b => {
    disk(b, 0, 3, 7, '#bc2331')
    disk(b, 3, 10, 8, '#d02135')
    disk(b, 13, 2, 7, '#f3393e')
    b(0, 15, 0, 2, 4, 2, brown)
    b(3, 17, 0, 6, 1, 3, jade, .4)
    b(-4, 13, 3, 2, 2.6, 3, '#ff9381')
  })
  food('mug', 'Coffee', .091, .138, b => {
    saucer(b, 13)
    disk(b, 2.7, 2, 7, edge)
    disk(b, 4.7, 11, 8, milk)
    disk(b, 15.7, .5, 6.7, '#88462a')
    for (const y of [6, 13]) b(10.5, y, 0, 5, 1.7, 3, milk)
    b(12.5, 7, 0, 1.5, 7, 3, milk)
    b(0, 16.2, 0, 5, .3, 3, '#edbf7e')
    for (const x of [-2, 2]) b(x, 16.2, -2, 3, .3, 2, '#edbf7e')
    b(0, 16.2, 2, 2, .3, 2, '#edbf7e')
  })
  food('soda', 'Lemon Soda', .081, .074, b => {
    disk(b, 0, 24, 6, edge, 2)
    disk(b, 1.5, 21, 6.5, '#0a899c', 2)
    disk(b, 5, 15, 6.6, '#11bdd4', 2)
    b(0, 8, 6.7, 8, 8, 1, '#ffd630')
    b(2, 15, 6.7, 5, 2, 1.1, leaf)
    b(0, 24, 2, 5, .5, 4, berry)
    b(0, 24, -1, 3, .8, 5, milk)
  })
  food('fork', 'Fork', .069, .13, b => {
    b(0, 0, 4, 3, 1.2, 22, '#78a4c4')
    b(0, 1.2, 5, 2, .25, 19, '#b5dbf5')
    b(0, 0, -7, 7, 1.2, 4, '#8fb9d5')
    for (const x of [-3, -1, 1, 3]) b(x, .5, -11, 1, .7, 5, '#bdd7e3')
  })
  food('juice', 'Orange Juice', .094, .09, b => {
    b(0, 0, 0, 15, 21, 14, '#f78124')
    b(0, 3, 0, 15.1, 15, 14.2, '#ffc11f')
    b(0, 20, 0, 15.3, 2, 14.4, milk)
    b(0, 7, 7, 9, 9, 1, milk)
    b(0, 8, 7.5, 7, 6, 1, '#ff8c00')
    b(2, 14, 7.6, 4, 2, 1, jade)
    for (let i = 0; i < 6; i++) b(3, 22 + 2 * i, -2, 1.5, 2, 1.5, i % 2 ? milk : '#db153f')
    b(5, 33, -2, 5.5, 1.5, 1.5, milk)
  })
  food('ant', 'Ant', .012, .017, b => {
    b(0, .3, -1, 1.3, 1, 1.3, '#412431')
    b(0, .3, .7, .9, .8, 2.2, '#3b2329')
    for (const z of [-.45, .5]) b(0, .1, z, 2.9, .35, .3, '#412431')
  })
  return recipes
}
