// Render the game's own synth graph in Chromium. Stepping the scheduler
// ahead lets us examine long transitions without waiting for real time.
import { browser } from './chromium.mjs'
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const preview=process.argv.includes('--preview')
const rate=24000
const diameters=[.04,1,5,21,390,30000,5000000]
try {
  const page=await browser.newPage()
  await page.goto('http://127.0.0.1:5173/src/sound.js')
  const {stats,pcm}=await page.evaluate(async ({preview,diameters,rate})=>{
    const {Sound}=await import('/src/sound.js')
    const length=4*rate, frames=diameters.length*length
    const ctx=new OfflineAudioContext(2,frames,rate)
    // The simulation owns the clock here. All voices, routing, effects and
    // mastering still run on native Web Audio nodes.
    let now=0
    Object.defineProperties(ctx,{currentTime:{get:()=>now},state:{value:'running'}})
    window.AudioContext=class {constructor() {return ctx}}
    window.setInterval=()=>0
    const sound=new Sound({music:63,effects:0,muted:false})
    sound.unlock()
    sound.play(true,true)
    for (; now<frames/rate; now+=.042) {
      sound.react(diameters[Math.floor(now/4)])
      sound.schedule()
    }
    const buffer=await ctx.startRendering()
    const left=buffer.getChannelData(0), right=buffer.getChannelData(1)
    const stats=diameters.map((d,i)=>{
      let squares=0, peak=0
      for (let j=i*length;j<(i+1)*length;j++) {
        peak=Math.max(peak,Math.abs(left[j]),Math.abs(right[j]))
        squares+=left[j]**2+right[j]**2
      }
      return {d,peak,rms:Math.sqrt(squares/(2*length))}
    })
    const pcm=[]
    if (preview) for (let i=0;i<frames;i++) pcm.push(Math.round((left[i]+right[i])*16383))
    return {stats,pcm}
  }, {preview,diameters,rate})
  for (const {d,peak,rms} of stats) {
    console.log(d+' m', 'peak',peak.toFixed(3),'rms',rms.toFixed(3))
    assert(rms>.005 && peak<1,'Silent or clipped at '+d+' m')
  }
  if (preview) {
    const wav=Buffer.alloc(44+2*pcm.length)
    wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4)
    wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16)
    wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
    wav.writeUInt32LE(rate,24);wav.writeUInt32LE(2*rate,28)
    wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34)
    wav.write('data',36);wav.writeUInt32LE(wav.length-44,40)
    pcm.forEach((value,i)=>wav.writeInt16LE(value,44+2*i))
    const filename=join(tmpdir(),'baycrush-score.wav')
    await writeFile(filename,wav)
    console.log(filename)
  }
} finally {await browser.close()}
