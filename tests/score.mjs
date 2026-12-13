// Run the timing and harmony checks without a browser via
// node tests/score.mjs --unit. The default also renders the native graph.
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Sound } from '../src/sound.js'
import { separation } from '../src/liftoff.js'

function checkScheduler() {
  const starts=[]
  const param=()=>({
    cancelScheduledValues(){},
    setValueAtTime(v){assert(Number.isFinite(v))},
    setTargetAtTime(v){this.value=v},
    linearRampToValueAtTime(v){assert(Number.isFinite(v))},
    exponentialRampToValueAtTime(v){assert(v>0 && Number.isFinite(v))},
  })
  const node=()=>({
    gain:param(), frequency:param(), Q:param(), connect(out){assert(out);return out},
    start(t){assert(Number.isFinite(t)); starts.push(t)}, stop(t){assert(Number.isFinite(t))}
  })
  const s=new Sound({music:63,effects:78,muted:false})
  const clock=s.a={currentTime:0,state:'running',createOscillator:node,createGain:node,
    createBiquadFilter:node,createBufferSource:node}
  for (const k of ['music','terrain','sfx','coda','score','echo','air']) s[k]=node()
  s.sides=[node(),node()]
  s.waves={}
  s.play(true,true)
  for (const d of [.04,.58,2.4,3.6,7,13,19,52,170,1210,2500,175000,2200000,12742000,32000000]) {
    if(d===2200000) {
      const previous=s.bpm
      assert(previous>100 && !s.inOrbit)
      s.lift(0)
      const held=starts.length
      s.lift(.68)
      s.event('air')
      s.bite(.73)
      s.schedule()
      assert.equal(starts.length,held,'ordinary cues interrupted the transition')
      s.play(false)
      clock.currentTime+=17
      s.play(true)
      assert.equal(s.lifting,.68)
      assert(starts.length>held)
      clock.currentTime+=separation-.68
      s.lift(separation)
      assert(s.inOrbit && s.lifting==null && s.bpm<previous*.6)
      const count=starts.length
      s.lift(separation+.12)
      assert.equal(starts.length,count,'repeated orbital downbeat')
    }
    s.react(d)
    const count=starts.length
    for(let j=0;j<130;j++) {
      clock.currentTime+=.042
      s.schedule()
      for (const a of s.phrase) for (const b of s.phrase)
        assert([0,3,4,5,7,8,9].includes(Math.abs(a-b)%12),'non-triadic voicing')
    }
    assert(starts.length>count)
    assert.equal(s.fallen,d>=52)
    assert(!s.afterEarth,'diameter alone must not trigger the Earth cue')
  }
  const impact=starts.length
  s.bite(.61)
  assert.equal(starts[impact],clock.currentTime)
  const first=starts.length
  for(let i=0;i<80;i++) s.bite(.61)
  assert.equal(starts.length,first,'same-frame impacts stacked')

  s.earth()
  const crest=starts.length
  assert(crest>first && s.afterEarth && !s.won)
  s.earth()
  s.react(50000000,{engines:1,rotors:1,sirens:1})
  s.event('dispatch')
  clock.currentTime+=3.9
  s.schedule()
  assert.equal(starts.length,crest,'second climax or noise during the rest')
  clock.currentTime+=1
  s.schedule()
  assert(starts.length>crest && starts.length<=crest+4,'expected sparse void voices')
  assert(s.next>clock.currentTime+5)
  s.play(false)
  s.play(true)
  assert(s.afterEarth && !s.won)
  s.play(false)
  s.chime(true)
  assert(s.won && s.coda.gain.value>0)
  s.play(true,true)
  assert(!s.afterEarth && !s.won && !s.fallen && !s.coda.gain.value && !s.inOrbit && s.lifting==null)
  s.settings.muted=true
  const quiet=starts.length
  s.schedule()
  s.bite(.96)
  assert.equal(starts.length,quiet)
  console.log('Score timing, chord voicings, impacts, Earth, void and Sun passed')
}
checkScheduler()
if (!process.argv.includes('--unit')) await renderScore()

async function renderScore() {
  const { gameUrl, browser } = await import('./chromium.mjs')
  const preview=process.argv.includes('--preview')
  const rate=24000
  const sections=[
    ['picnic',.04],['streets',1],['city',5],['dusk',21],['drop',52],
    ['bay',390],['coast',30000],['atlas',940000],['escape',1640000],['orbit',3500000],
    ['return',6500000],['approach',13500000],
    ['earth',14000000],['void',34000000],['deep space',600000000],['sun',1390000000]
  ]
  try {
    const page=await browser.newPage()
    await page.goto(gameUrl+'src/sound.js')
    const {stats,pcm,silence}=await page.evaluate(async ({preview,sections,rate})=>{
      const {Sound}=await import('/src/sound.js')
      const length=4*rate, frames=sections.length*length
      const ctx=new OfflineAudioContext(2,frames,rate)
      // The simulation owns the clock. All voices, routing, effects and
      // mastering still run on native Web Audio nodes.
      let now=0
      Object.defineProperties(ctx,{currentTime:{get:()=>now},state:{value:'running'}})
      window.AudioContext=class {constructor() {return ctx}}
      window.setInterval=()=>0
      const sound=new Sound({music:63,effects:78,muted:false})
      sound.unlock()
      sound.play(true,true)
      let last='',lift
      for (; now<frames/rate; now+=.042) {
        const [section,d]=sections[Math.floor(now/4)]
        sound.react(d)
        if (section==='escape') {
          lift??=now
          sound.lift(now-lift)
        }
        if (section!==last && section==='earth') sound.earth()
        if (section!==last && section==='sun') {
          sound.play(false)
          sound.chime(true)
        }
        last=section
        sound.schedule()
      }
      const buffer=await ctx.startRendering()
      const left=buffer.getChannelData(0), right=buffer.getChannelData(1)
      const stats=sections.map(([section],i)=>{
        let squares=0, peak=0
        for (let j=i*length;j<(i+1)*length;j++) {
          peak=Math.max(peak,Math.abs(left[j]),Math.abs(right[j]))
          squares+=left[j]**2+right[j]**2
        }
        return {section,peak,rms:Math.sqrt(squares/(2*length))}
      })
      let silence=0
      for(let j=Math.floor((lift+2.87)*rate);j<(lift+3.09)*rate;j++)
        silence=Math.max(silence,Math.abs(left[j]),Math.abs(right[j]))
      const pcm=[]
      if(preview) {
        const samples=new Int16Array(frames*2)
        for (let i=0;i<frames;i++) {
          samples[2*i]=Math.round(32767*left[i])
          samples[2*i+1]=Math.round(32767*right[i])
        }
        const bytes=new Uint8Array(samples.buffer)
        for(let i=0;i<bytes.length;i+=32768) pcm.push(btoa(String.fromCharCode(...bytes.subarray(i,i+32768))))
      }
      return {stats,pcm,silence}
    }, {preview,sections,rate})
    const energy=Object.fromEntries(stats.map(s=>[s.section,s.rms]))
    console.log('Pre-separation peak',silence)
    assert(silence<.003,'missing silence at the edge of the atmosphere')
    for (const {section,peak,rms} of stats) {
      console.log(section,'peak',peak.toFixed(3),'rms',rms.toFixed(3))
      const empty=section==='void'||section==='deep space'
      assert(rms>(empty?.0005:.005) && peak<1,'Silent or clipped in '+section)
    }
    assert(energy.void<energy.earth*.56 && energy['deep space']<energy.approach*.56,
      'the void should be much quieter than the Earth sequence')
    if (preview) {
      const data=Buffer.concat(pcm.map(p=>Buffer.from(p,'base64')))
      const wav=Buffer.alloc(44+data.length)
      wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4)
      wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16)
      wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22)
      wav.writeUInt32LE(rate,24);wav.writeUInt32LE(4*rate,28)
      wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34)
      wav.write('data',36);wav.writeUInt32LE(wav.length-44,40)
      data.copy(wav,44)
      const filename=join(tmpdir(),'baycrush-score.wav')
      await writeFile(filename,wav)
      console.log(filename)
    }
  } finally {await browser.close()}
}
