// Package Vite's browser build into one portable, file://-safe document.
// Nothing is fetched at runtime, including typography and music.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const output = (name, encoding) => readFileSync(resolve('dist',name), encoding)
const licenses = ['three','@fontsource/jersey-10','@fontsource/space-grotesk'].map(pkg=>
  pkg+'\n'+readFileSync('node_modules/'+pkg+'/LICENSE','utf8')
).join('\n\n')
writeFileSync('dist/LICENSES.txt',licenses)

let html = output('index.html','utf8')
for (const [asset,mime] of [['icon.svg','image/svg+xml']]) {
  const data = 'data:'+mime+';base64,'+output(asset).toString('base64')
  html = html.replaceAll('./'+asset,data).replaceAll('"'+asset+'"','"'+data+'"')
  if (html.includes(asset)) throw new Error('Missing inline asset '+asset)
}
html = html.replace(/<script type="module"[^>]* src="([^"]+)"><\/script>/,(_,file)=>
  '<script type="module">'+output(file,'utf8').replace(/<\/script/gi,'<\\/script')+'</script>'
)
html = html.replace(/<link rel="stylesheet"[^>]* href="([^"]+)"[^>]*>/,(_,file)=>
  '<style>'+output(file,'utf8')+'</style>'
)
if (html.includes('./assets/') || html.includes('<link rel="stylesheet"') || !html.includes('<script type="module">'))
  throw new Error('Build changed -- check standalone packaging')
html += '\n<!--\n'+licenses.replaceAll('--','—')+'\n-->\n'
writeFileSync('dist/Baycrush.html',html)
console.log('Standalone edition built in dist/Baycrush.html')
