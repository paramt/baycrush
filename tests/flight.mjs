// A synchronized 24 fps pass through the real renderer and audio graph.
// With --capture it also saves JPEG frames and stereo PCM for a clip.
import assert from 'node:assert/strict'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { browser,gameUrl } from './chromium.mjs'
import { separation, flightTime } from '../src/liftoff.js'

const capture=process.argv.includes('--capture')
const folder=capture && await mkdtemp(join(tmpdir(),'baycrush-lift-'))
const fps=24, seconds=16, rate=44100
if (folder) console.log(folder)
try {
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.route(gameUrl,r=>r.fulfill({contentType:'text/html',body:'<canvas></canvas>'}))
  await page.goto(gameUrl)
  await page.evaluate(async ({rate,fps,seconds,capture})=>{
    const [{View},{Sound},{degree},{advance,atScale}]=await Promise.all(
      ['view','sound','globe','stages'].map(name=>import('/src/'+name+'.js')))
    const canvas=document.querySelector('canvas')
    const v=new View(canvas)
    v.motion=true
    const start=2
    const audio=new OfflineAudioContext(2,(seconds+start)*rate,rate)
    let now=0
    Object.defineProperties(audio,{currentTime:{get:()=>now},state:{value:'running'}})
    window.AudioContext=class {constructor(){return audio}}
    window.setInterval=()=>0
    const s=new Sound({music:63,effects:78,muted:false})
    s.unlock()
    s.play(true,true)
    let w=atScale(2),entry,choir,exit
    function attach() {
      w.onEat=(e,g,src)=>v.eat(e,src,g)
      w.onEvent=(name,amount)=>s.event(name,amount)
      v.enter(w,!!w.earth)
    }
    v.impact=e=>{if(e.ratio>.11) s.bite(e.ratio)}
    Object.assign(w.player,{x:-160*degree,z:-35*degree,d:1490000})
    w.mass=w.player.d**3
    attach()
    for (let i=0;i<start*fps;i++) {
      now=i/fps
      s.react(w.player.d)
      s.schedule()
    }
    window.frame=i=>{
      now=start+i/fps
      const dx=w.globe ? .28 : .13, dz=w.globe ? -.08 : -.18
      const dt=advance(w,dx,dz,1/fps)
      s.react(w.player.d,w.response.audio)
      if(w.escape) {
        entry??=i/fps
        s.lift(w.escape.elapsed)
        if(s.inOrbit) choir??=i/fps
      }
      if(w.terrain?.dug) s.erode(w.terrain.kind,Math.hypot(dx,dz))
      s.schedule()
      v.render(w,dt)
      if(w.finished) {
        exit=i/fps
        w=atScale(3,w)
        attach()
      }
      if(capture) return canvas.toDataURL('image/jpeg',.95).split(',')[1]
    }
    window.finish=async()=>{
      const b=await audio.startRendering()
      const l=b.getChannelData(0),r=b.getChannelData(1)
      const samples=new Int16Array(seconds*rate*2)
      let peak=0,rest=0,release=0
      for(let i=0;i<seconds*rate;i++){
        const j=i+start*rate, power=Math.max(Math.abs(l[j]),Math.abs(r[j]))
        peak=Math.max(power,peak)
        if(i/rate>choir-.21 && i/rate<choir-.03) rest=Math.max(rest,power)
        if(i/rate>=choir && i/rate<choir+.3) release=Math.max(release,power)
        samples[2*i]=Math.round(l[j]*32767)
        samples[2*i+1]=Math.round(r[j]*32767)
      }
      const blocks=[]
      if(capture) {
        const bytes=new Uint8Array(samples.buffer)
        for(let i=0;i<bytes.length;i+=32768)
          blocks.push(btoa(String.fromCharCode(...bytes.subarray(i,i+32768))))
      }
      return {blocks,entry,choir,exit,peak,rest,release}
    }
  },{rate,seconds,fps,capture})
  for(let i=0;i<seconds*fps;i++){
    const jpeg=await page.evaluate(i=>window.frame(i),i)
    if (capture) await writeFile(join(folder,i+'.jpg'),Buffer.from(jpeg,'base64'))
  }
  const {blocks,...mix}=await page.evaluate(()=>window.finish())
  console.log(mix)
  if(capture) await writeFile(join(folder,'mix.s16le'),Buffer.concat(blocks.map(b=>Buffer.from(b,'base64'))))
  assert.deepEqual(errors,[])
  assert(Math.abs(mix.choir-mix.entry-separation)<=1/fps)
  assert(Math.abs(mix.exit-mix.entry-flightTime)<=1/fps)
  assert(mix.peak<1 && mix.rest<.003 && mix.release>.08)
} finally {await browser.close()}
