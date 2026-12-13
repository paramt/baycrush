// The audio clock owns the tempo. Rendering only supplies the scale of the
// world and the proximity of the moving sound sources.
const hz = midi => 440*2**((midi-69)/12)
const clamp01 = x => Math.min(1,Math.max(0,x||0))
const scales = [.04,.58,2.4,3.6,7,13,19,52,170,1210,2500,175000,2200000,12742000]
const tempos = [101,103,104,105,107,109,112,127,129,131,124,128,136,149]
const gaps = {panic:.75,skid:.47,dispatch:2.2,guard:2.7,air:2.25,light:.13,heavy:.32,absorb:.12}
// Partial strengths for the bowed strings, brass and hollow choir.
const spectra = {
  bow:  [0,1,.38,.257,.154,.093,.078,.041,.032,.024,.014,.008],
  horn: [0,1,.64,.41,.236,.164,.083,.057,.033,.019],
  choir:[0,1,.08,.264,.09,.113,.084,.048,.019,.024,.011,.007],
}
// Friction band (Hz), decay (s), noise gain, grain pitch (Hz, 0 for soft surfaces).
const surfaces = {
  cloth:   [1100, .19, .113,   0],
  grass:   [2750, .13, .099,   0],
  soil:    [ 570, .14, .201, 151],
  sand:    [3980, .17, .071,   0],
  stone:   [1320, .09, .153, 388],
  paint:   [2340, .08, .112, 530],
  asphalt: [ 780, .12, .177, 223],
  water:   [ 960, .24, .137, 318],
}
// Share the same five voices between the little opening melody and its
// orchestral variations. Every chord contains only its root, third and fifth.
function chord(n,third=3) { return [n,n+7,n+12,n+12+third,n+19] }
const D=chord(38,4), A=chord(33,4), G=chord(31,4), Bm=chord(35)
const Dm=chord(38), Bb=chord(34,4), F=chord(41,4), C=chord(36,4)
const Gm=chord(31), Am=chord(33)
const daylight=[D,A,Bm,G,D,Bm,G,A]
const shadow=[Bm,G,D,A,Bm,G,A,Bm]
const storm=[Dm,Bb,F,C,Gm,Bb,Am,Dm]
const ascent=[Dm,Dm,Bb,Gm,F,C,Am,Dm]
const melody=[
  [[0,4],[3,2],[6,3],[8,4],[12,3]],
  [[2,3],[5,2],[9,1],[13,2]],
  [[0,2],[4,3],[6,4],[10,3],[12,2]],
  [[3,1],[6,2],[8,3],[12,2]]
]
// The interstellar part has no meter. Phrase lengths deliberately leave
// space between the low choir and the very distant high notes.
const orbitals=[
  [38,57,81,7.6], [33,52,null,6.3], [41,60,72,8.5], [38,57,null,6.8],
  [34,53,77,9.1], [41,60,null,7.1], [33,52,76,8.3], [38,57,74,9.7]
]
export class Sound {
  phase = 0
  running = false
  next = 0
  beat = 0
  previous = -1
  nextErode = 0
  streak = 0
  tension = 0
  cooldown = {}
  tails = new Map()
  restUntil = 0
  previousWeight = 0
  afterEarth = false
  fallen = false
  driftIndex = 0
  nearby = [0,0,0]
  ambience = [0,0,0]
  lastReact = -1
  nextRotor = 0
  nextEngine = 0
  nextSiren = 0
  constructor(settings) {
    this.settings = settings
  }
  unlock() {
    if (!(window.AudioContext || window.webkitAudioContext)) return
    if (!this.a) {
      const a = this.a = new (window.AudioContext || window.webkitAudioContext)()
      const master = a.createDynamicsCompressor()
      master.threshold.value = -12
      master.ratio.value = 5
      master.connect(a.destination)
      this.music = a.createGain()
      this.sfx = a.createGain()
      this.music.gain.value = this.sfx.gain.value = 0
      this.score = a.createGain()
      this.score.connect(this.music)
      this.coda = a.createGain()
      this.coda.gain.value = 0
      this.coda.connect(master)
      this.terrain = a.createGain()
      this.terrain.connect(this.sfx)
      this.music.connect(master)
      this.sfx.connect(master)
      this.echo = a.createDelay()
      this.echo.delayTime.value = .21
      const feedback = a.createGain()
      feedback.gain.value = .22
      this.echo.connect(feedback)
      feedback.connect(this.echo)
      feedback.connect(this.score)
      this.waves = {}
      for (const [name,partials] of Object.entries(spectra)) {
        this.waves[name] = a.createPeriodicWave(new Float32Array(partials.length),Float32Array.from(partials))
      }
      // Give sustained voices their own room. The dry attacks and the short
      // arcade sounds stay centred, even under the longer orchestral tails.
      const room = a.createConvolver(), wet = a.createGain()
      const impulse = a.createBuffer(2,Math.floor(2.55*a.sampleRate),a.sampleRate)
      for (let k=0;k<2;k++) {
        const channel = impulse.getChannelData(k)
        for (let j=0;j<channel.length;j++) channel[j] = (Math.random()*2-1)*(1-j/channel.length)**3
      }
      room.buffer = impulse
      wet.gain.value = .36
      room.connect(wet).connect(this.score)
      this.sides = [-.56,.56].map(pan=>{
        const side = a.createStereoPanner()
        side.pan.value = pan
        side.connect(this.score)
        side.connect(room)
        return side
      })
      this.noise = a.createBuffer(1,a.sampleRate,a.sampleRate)
      const data = this.noise.getChannelData(0)
      for (let i=0;i<data.length;i++) data[i] = 2*Math.random()-1
      this.levels()
      setInterval(()=>this.schedule(),42)
    }
    if (this.a.state==='suspended') this.a.resume()
  }
  levels() {
    if (!this.a) return
    const vol = this.settings.muted ? 0 : .58
    const t = this.a.currentTime
    this.music.gain.setTargetAtTime(vol*this.settings.music/100*(this.running?1:.14),t,.04)
    this.score.gain.cancelScheduledValues(t)
    this.score.gain.setTargetAtTime(this.running?1:0,t,.02)
    this.coda.gain.setTargetAtTime(this.won?vol*this.settings.music/100:0,t,.025)
    this.sfx.gain.setTargetAtTime(vol*this.settings.effects/100,t,.02)
    this.terrain.gain.setTargetAtTime(this.running&&!this.afterEarth?1:0,t,.008)
  }
  play(active,reset=false) {
    this.running = active
    if (!active || reset) {
      this.nextErode = this.next = this.nextRotor = this.nextEngine = this.nextSiren = 0
      this.nearby.fill(0)
      this.ambience.fill(0)
      this.cooldown = {}
      if (this.a) this.release(this.a.currentTime+.09)
    }
    if (reset) {
      this.beat = this.phase = this.streak = this.tension = 0
      this.previous = this.lastReact = -1
      this.won = this.afterEarth = this.fallen = false
      this.restUntil = this.driftIndex = this.previousWeight = 0
      this.phrase = this.lastChord = null
      this.bpm = tempos[0]
    }
    this.levels()
  }
  track(node,end,out) {
    node.stop(end)
    if (out===this.sfx) return
    this.tails.set(node,end)
    node.onended = ()=>this.tails.delete(node)
  }
  release(at) {
    // A Web Audio source may already have a scheduled stop time. Never
    // extend a shorter sound when ending an entire phrase.
    for (const [node,end] of this.tails) if (end>at) node.stop(at)
    this.tails.clear()
  }
  cut(t) {
    this.score.gain.cancelScheduledValues(t)
    this.score.gain.setTargetAtTime(0,t,.009)
    this.release(t+.069)
    this.score.gain.setTargetAtTime(1,t+.072,.016)
  }
  note(t,f,len,gain,type='sine',out=this.sfx,end=f,attack=.006) {
    const a = this.a, o = a.createOscillator(), env = a.createGain()
    o.type = type
    o.frequency.setValueAtTime(f,t)
    if (end!==f) o.frequency.exponentialRampToValueAtTime(end,t+len*.8)
    env.gain.setValueAtTime(0,t)
    env.gain.linearRampToValueAtTime(gain,t+attack)
    env.gain.exponentialRampToValueAtTime(.0001,t+len)
    o.connect(env)
    env.connect(out)
    if (out===this.echo) env.connect(this.score)
    o.start(t)
    this.track(o,t+len+.01,out)
  }
  hiss(t,len,freq,gain,out=this.music) {
    const a = this.a, n = a.createBufferSource(), b = a.createBiquadFilter(), env = a.createGain()
    n.buffer = this.noise
    b.type = 'bandpass'
    b.frequency.value = freq
    env.gain.setValueAtTime(gain,t)
    env.gain.exponentialRampToValueAtTime(.0001,t+len)
    n.connect(b).connect(env).connect(out)
    n.start(t,Math.random()*.2)
    this.track(n,t+len,out)
  }
  swell(t,n,len,level,voice,out,end=n,attack=.19) {
    const a = this.a, o = a.createOscillator(), env = a.createGain()
    if (this.waves[voice]) o.setPeriodicWave(this.waves[voice])
    else o.type = voice
    o.frequency.setValueAtTime(hz(n),t)
    o.frequency.exponentialRampToValueAtTime(hz(end),t+len)
    env.gain.setValueAtTime(0,t)
    env.gain.linearRampToValueAtTime(level,t+attack*len)
    env.gain.linearRampToValueAtTime(level*.74,t+.72*len)
    env.gain.linearRampToValueAtTime(0,t+len)
    o.connect(env).connect(out)
    o.start(t)
    this.track(o,t+len+.01,out)
  }
  react(diameter,{sirens,rotors,engines}={}) {
    const d = Math.max(.04,diameter||.04)
    let i = 0
    while (i<scales.length-2 && d>=scales[i+1]) i++
    this.tension = i+clamp01(Math.log(d/scales[i])/Math.log(scales[i+1]/scales[i]))
    if (this.afterEarth) return
    this.nearby[0] = clamp01(sirens)
    this.nearby[1] = clamp01(rotors)
    this.nearby[2] = clamp01(engines)
    this.lastReact = this.a?.currentTime ?? -1
  }
  traffic(now) {
    const dt = Math.min(.24,now-(this.lastTraffic??now-.04))
    this.lastTraffic = now
    for (let i=0;i<3;i++) {
      const goal = now-this.lastReact<.4?this.nearby[i]:0
      this.ambience[i] += (goal-this.ambience[i])*(1-Math.exp(-dt*(goal>.1?9:4)))
    }
    const [siren,rotor,engine] = this.ambience, out = this.terrain
    if (siren>.05 && now>=this.nextSiren) {
      this.nextSiren = now+2.1+Math.random()*1.8
      const n = 71+Math.random()*2, len = .26+Math.random()*.2
      this.swell(now,n,len,.027*siren,'sine',out,n+6,.26)
      this.swell(now+len*.91,n+6,len*1.43,.02*siren,'sine',out,n-1,.12)
    }
    if (rotor>.05 && this.nextRotor<now+.08) {
      const t = Math.max(now,this.nextRotor)
      this.nextRotor = t+.115-.029*rotor+.006*Math.sin(t*4)
      this.note(t,115+rotor*25,.17,.091*rotor,'triangle',out,64)
      this.hiss(t,.116,370,.15*rotor,out)
    }
    if (engine>.05 && now>=this.nextEngine) {
      this.nextEngine = now+.43
      const n = 32+engine*8+Math.sin(now*1.7)*2
      this.swell(now,n,.71,.062*engine,'horn',out,n-2.5,.3)
      this.hiss(now,.79,680,.108*engine,out)
    }
  }
  event(type,intensity=1) {
    const a = this.a
    if (!a || this.afterEarth || !this.running || a.state!=='running' || this.settings.muted || !this.settings.effects) return
    const t = a.currentTime, out = this.terrain
    if (!gaps[type] || intensity<.025 || t<this.cooldown[type]) return
    const fx = type==='light'||type==='heavy'||type==='absorb'
    if (fx && t<this.cooldown.impulse) return
    if (fx) this.cooldown.impulse = t+.056
    this.cooldown[type] = t+gaps[type]
    const g = clamp01(intensity)**.75, pitch = Math.random()*3-1.5
    if (type==='panic') {
      this.swell(t,72+pitch,.16,.051*g,'choir',out,81+pitch)
      this.swell(t+.1,79+pitch,.28,.046*g,'choir',out,70+pitch)
    } else if (type==='skid') {
      this.hiss(t,.42,2540,.18*g,out)
      this.swell(t,80+pitch,.32,.032*g,'bow',out,67+pitch,.11)
    } else if (type==='dispatch') {
      this.hiss(t,.22,1900,.12*g,out)
      this.note(t+.02,983,.16,.093*g,'sine',out)
      this.note(t+.12,725,.23,.094*g,'sine',out)
    } else if (type==='guard') {
      for (const n of (this.phrase||Bm).slice(0,3)) this.swell(t,n,.69,.061*g,'horn',out,n,.09)
      this.note(t,158,.75,.25*g,'sine',out,38)
    } else if (type==='air') {
      this.swell(t,58+pitch,1.17,.071*g,'bow',out,38+pitch,.41)
      this.swell(t+.03,70+pitch,1.07,.038*g,'sine',out,51+pitch,.4)
      this.hiss(t+.34,1.03,735,.23*g,out)
    } else if (type==='light') {
      this.note(t,hz(82+pitch),.107,.089*g,'triangle',out,235,.002)
      this.hiss(t,.056,3010,.068*g,out)
    } else if (type==='heavy') {
      this.note(t,hz(61+pitch),.36,.16*g,'triangle',out,42,.002)
      this.hiss(t,.25,810,.19*g,out)
    } else if (type==='absorb') {
      this.note(t,142,.186,.13*g,'sine',out,hz(77+pitch))
      this.note(t+.035,hz(84+pitch),.132,.062*g,'sine',out,499)
    }
  }
  // The story is driven by size up to Earth, and by the actual bite after
  // that. A large diameter on its own never starts the quiet section.
  schedule() {
    const a = this.a
    if (!a || !this.running || this.won || this.settings.muted || a.state!=='running') return
    const now = a.currentTime
    if (!this.afterEarth && this.settings.effects) this.traffic(now)
    if (!this.settings.music) return
    if (this.afterEarth) {
      if (this.next<now+.265) this.drift(Math.max(now+.01,this.next))
      return
    }
    const heat = this.tension
    const index = Math.min(tempos.length-2,Math.floor(heat))
    const bpm = tempos[index]+(tempos[index+1]-tempos[index])*(heat-index)
    this.bpm ??= bpm
    if (!this.next) this.next = now+.023
    // At skyline scale, cut the street rhythm short. A moment of silence,
    // then a heavy downbeat in the parallel minor with the full ensemble.
    if (!this.fallen && heat>=7) {
      this.fallen = true
      this.cut(now)
      this.next = now+.34
      this.bpm = bpm
      this.beat = 0
    }
    // After a very long frame, skip missed subdivisions without playing a
    // backlog or moving the downbeat to match the graphics frame rate.
    if (this.next<now) {
      const ticks = Math.ceil((now-this.next)*this.bpm/15)
      this.next += ticks*15/this.bpm
      this.beat += ticks
    }
    while (this.next<now+.265) {
      this.bpm += (bpm-this.bpm)*.16
      const step = 15/this.bpm, i = this.beat%16, bar = Math.floor(this.beat/16)%8
      const t = this.next
      // Keep the current voicing until the end of each bar. This also lets
      // the pickup accents harmonize with the music actually being heard.
      if (i===0 || !this.phrase) {
        const progression = this.fallen ? (heat>=11?ascent:storm) : heat>=1?shadow:daylight
        this.lastChord = this.phrase || D
        this.phrase = progression[bar]
        this.changeAt = t
      }
      if (!this.fallen) this.street(t+(i%2?.11*step:0),step,i,bar,heat)
      else this.surge(t,step,i,bar,heat)
      this.next += step
      this.beat++
    }
  }
  // The same rising three-note answer is heard on the picnic blanket,
  // in the low strings in town and finally high above the full orchestra.
  theme(t,i,bar,volume,octave,voice) {
    for (const [pos,degree] of melody[bar%4]) if (i===pos) {
      const n = this.phrase[degree]+octave*12
      if (voice==='keys') {
        this.note(t,hz(n),.52,volume,'triangle',this.echo)
        this.note(t+.006,hz(n+12),.184,volume*.31,'sine',this.sides[bar%2])
      } else {
        this.swell(t,n,.338,volume,voice,this.sides[bar%2],n,.12)
      }
    }
  }
  street(t,step,i,bar,heat) {
    const c=this.phrase, out=this.score, shade=clamp01((heat-.6)/5.7)
    const phraseTime=16*step
    if ([0,6,11].includes(i)) {
      const f=hz(c[i===11?1:0])
      this.note(t,f,step*(i?4:6),.27,'triangle',out)
      this.note(t,f,step*5,.13,'sine',out)
    }
    if ([0,6,12].includes(i)) {
      for (let j=2;j<=4;j++) {
        this.note(t+(j-2)*.017,hz(c[j]),.9,(i?.046:.067)*(1-.52*shade),'triangle',out)
      }
    }
    if (Math.floor(this.beat/128)%2===0 || shade>.38) {
      this.theme(t,i,bar,.116-.031*shade,shade>.47?0:1,shade>.72?'choir':'keys')
    } else if (i%2===0) {
      const n=c[[2,3,4,3,2,4,3,1][i/2]]+12
      this.note(t,hz(n),.76,.087,'sine',this.echo)
    }
    if (i===0 && shade>0) {
      for (const k of [1,2,3]) {
        this.swell(t,c[k],phraseTime,.057*shade,'choir',this.sides[k%2],c[k],.28)
      }
    }
    if (heat>=2.4 && [0,3,6,8,11,14].includes(i)) {
      const n=c[i===11||i===14?1:0]+12
      this.swell(t,n,step*1.82,.085*shade,'bow',this.sides[0],n,.062)
    }
    if (heat>=4 && i===0) {
      this.swell(t,c[0],phraseTime*.94,.096*shade,'horn',this.sides[1])
    }
    if (i===0 || i===8 || i===6 || i===14) this.note(t,138,.28,.31,'sine',out,42)
    if (i===4 || i===12) {
      this.hiss(t,.17,2450,.123-.046*shade,out)
      this.note(t,198,.105,.09,'triangle',out,128)
    }
    if (i%2===0 || (i===15 && bar%2)) this.hiss(t,i===14?.14:.068,7100,i%4?.046:.024,out)
    // Double strike of a cable-car bell, tuned to the fifth.
    if (heat>1.4 && this.beat%64===32) {
      for (const dt of [0,.25]) this.note(t+dt,hz(c[4]+24),.94,.042,'sine',this.echo)
    }
  }
  surge(t,step,i,bar,heat) {
    const c=this.phrase, out=this.score, side=this.sides
    const drive=clamp01((heat-7)/6), time=16*step
    const orbit=heat>=12, ocean=heat>=10
    if (i===0) {
      this.swell(t,c[0]-12,time,.104,'sine',out,c[0]-12,.055)
      this.swell(t,c[0],time*.84,.119,'horn',side[0],c[0],.072)
      for (const j of [2,3,4]) {
        const n=c[j]+(j===4&&ocean?12:0)
        this.swell(t,n,time,.052+.031*drive,ocean?'choir':'bow',side[j%2],n,.21)
      }
      if (this.beat===0 || bar===0 || bar===4) {
        this.note(t,129,.87,.33,'sine',out,32)
        this.hiss(t,.72,940,.1,out)
      }
    }
    // A low 3+3+2 figure under a much slower brass phrase. The growing
    // sense of scale comes from the register, articulation and dynamics.
    if ([0,3,6,8,11,14].includes(i)) {
      const n=c[i===6||i===14?1:0]
      this.note(t,hz(n),step*5,.238,'triangle',out)
      this.swell(t,n+12,step*1.78,.09,'bow',side[1],n+12,.05)
    }
    if ([0,8].includes(i) || (drive>.28 && i===6) || (orbit && i===13)) {
      this.note(t,118,.395,.297,'sine',out,36)
    }
    if (i===4 || i===12 || (orbit && bar%2 && i===15)) {
      this.note(t,181,.276,.154,'triangle',out,78)
      this.hiss(t,.243,1390,.143,out)
    }
    if (i%2 && (drive>.3||i===7||i===15)) this.hiss(t,.076,4230,.04,out)
    if (i===0 || i===10&&(bar%2||orbit)) {
      for (const k of [0,1,3]) this.swell(t,c[k],step*(i?4:6),.085,'horn',side[k%2],c[k],.089)
    }
    if (heat>=8 && i%2===0) {
      const k = [2,3,4,3,2,4,3,1][i/2], n=c[k]+(ocean?12:0)
      this.swell(t,n,step*1.63,.045+.018*drive,'bow',side[i/2%2],n,.12)
    }
    if (orbit || bar%2===0) this.theme(t,i,bar,.082+drive*.022,1,'choir')
    if (orbit && heat>12.4 && (i===0||i===8)) {
      const n=c[i?4:3]+12
      this.swell(t,n,time*.49,.058,'bow',side[1],n,.36)
      this.swell(t,n+12,time*.48,.026,'sine',side[0],n+12,.4)
    }
  }
  drift(t) {
    const [root,fifth,star,span]=orbitals[this.driftIndex++%orbitals.length]
    const side=this.sides[this.driftIndex%2], other=this.sides[1-this.driftIndex%2]
    this.swell(t,root,span*.93,.061,'sine',this.score,root,.35)
    this.swell(t+.28,fifth,span*.74,.036,'choir',side,fifth,.45)
    if (star) {
      this.swell(t+span*.37,star,span*.34,.024,'sine',other,star,.27)
      this.note(t+span*.51,hz(star-12),1.91,.032,'sine',this.echo)
    }
    this.next=t+span
  }
  click() {
    if (!this.a || this.settings.muted || !this.settings.effects) return
    const t = this.a.currentTime
    this.note(t,587,.1,.15,'triangle',this.sfx,880)
    this.note(t+.045,1174,.075,.075)
  }
  bite(ratio) {
    const a=this.a
    if (!a || this.settings.muted || !this.settings.effects || !(ratio>0)) return
    const t=a.currentTime, weight=clamp01(ratio), since=t-this.previous
    if (t<this.restUntil) return
    // A shower of crumbs makes one impact. A much larger object arriving
    // in the same frame can still put a single deeper accent under it.
    const accent=weight>.73 && this.previousWeight<.38
    if (since<(this.afterEarth?.224:.092) && !accent) return
    this.streak=since<.36?this.streak+1:0
    this.previous=t
    this.previousWeight=weight
    const volume=(.34+.66*Math.sqrt(weight))/(1+Math.min(this.streak,6)*.12)
    const chord=(t<this.changeAt?this.lastChord:this.phrase)||D
    const key=[2,3,4,3,2,4][this.streak%6]
    const n=this.afterEarth ? [50,57,62,57][this.streak%4] : chord[key]+(this.tension<1?12:0)
    const f=hz(n)
    // The low thump, a short resonant pop and the octave answer all start
    // from the animation's contact time, independent of the sequencer.
    const g=volume*(this.afterEarth?.58:1)
    this.note(t,158-31*weight,.139+.103*weight,.27*g,'sine',this.sfx,66-24*weight,.003)
    const pop=a.createOscillator(), env=a.createGain()
    pop.frequency.setValueAtTime(f*1.43,t)
    pop.frequency.exponentialRampToValueAtTime(f*.67,t+.016)
    pop.frequency.exponentialRampToValueAtTime(f,t+.047)
    env.gain.setValueAtTime(0,t)
    env.gain.linearRampToValueAtTime(.203*g,t+.004)
    env.gain.linearRampToValueAtTime(.154*g,t+.047)
    env.gain.exponentialRampToValueAtTime(.0001,t+.179+.088*weight)
    pop.connect(env).connect(this.sfx)
    pop.start(t)
    pop.stop(t+.28)
    if (!this.afterEarth) this.hiss(t,.062,2700-1150*weight,.102*g,this.sfx)
    if (weight>.44 || !this.streak)
      this.note(t+.031,f*2,.213,.085*g,'sine',this.sfx,f*2,.006)
  }
  erode(kind,force) {
    const a = this.a
    if (!a || this.afterEarth || !this.running || this.settings.muted || !this.settings.effects || !(force>0)) return
    const t = a.currentTime
    if (t<this.nextErode || a.state!=='running') return
    const rand = Math.random, speed = Math.min(force,1)
    this.nextErode = t+.126-.07*speed+rand()*.049
    const [band,decay,gain,pitch] = surfaces[kind] || surfaces.soil
    const water = kind==='water', hard = pitch && !water
    // About 11 dB below the former mix for ground, including the short
    // chips and splashes. The response and pickup sounds use their own gain.
    const intensity = .28*Math.sqrt(speed)*(.71+rand()*.36)*(t-this.previous<.11?.58:1)
    const f = band*(.71+rand()*.5+.13*speed), duration = decay*(.84+rand()*.37)
    // As the material gives way, the scrape darkens. Softer surfaces
    // overlap slightly, while brittle ones break into short, bright grains.
    const n = a.createBufferSource(), b = a.createBiquadFilter(), env = a.createGain()
    n.buffer = this.noise
    b.type = 'bandpass'
    b.Q.value = hard?1.32:.72
    b.frequency.setValueAtTime(f,t)
    b.frequency.exponentialRampToValueAtTime(f*(water?1.55:.47),t+duration)
    env.gain.setValueAtTime(0,t)
    env.gain.linearRampToValueAtTime(gain*intensity,t+(hard?.002:.014))
    env.gain.linearRampToValueAtTime(gain*intensity*.32,t+duration*.48)
    env.gain.exponentialRampToValueAtTime(.00001,t+duration)
    n.connect(b).connect(env).connect(this.terrain)
    n.start(t,rand()*.6)
    n.stop(t+duration)
    if (kind!=='cloth' && rand()<.34+speed*.48) {
      this.hiss(t+.012+rand()*.041,.025+rand()*.054,f*(1.16+rand()*.88),.056*intensity,this.terrain)
    }
    if (pitch && rand()<(water?.36:.69)) {
      const base = pitch*(.66+rand()*.83)
      this.note(t+rand()*.029,base,water?.114:.052+rand()*.042,
        .051*intensity,water?'sine':'triangle',this.terrain,base*(water?1.74:.59),.002)
    }
  }
  earth() {
    if (this.afterEarth || this.won) return
    this.afterEarth=true
    this.driftIndex=0
    this.nearby.fill(0)
    this.ambience.fill(0)
    if (!this.a) return
    const t=this.a.currentTime
    this.cut(t)
    this.terrain.gain.setTargetAtTime(0,t,.015)
    this.next=t+4.52
    this.restUntil=t+2.94
    if (!this.running || this.settings.muted) return
    if (this.settings.effects) {
      this.note(t,171,1.32,.384,'sine',this.sfx,31,.004)
      this.hiss(t,.92,580,.227,this.sfx)
    }
    if (!this.settings.music) return
    // All of the orchestral registers meet on one D minor chord at impact.
    // The upper voices fall away first. The long decay is followed by air.
    for (const [j,n] of [26,38,45,50,57,62,65,69,74].entries()) {
      const start=t+.08+j*.019
      const voice=j<2?'sine':j<5?'horn':j<7?'bow':'choir'
      this.swell(start,n,3.42-j*.191,j<3?.194:.118,voice,this.sides[j%2],n,.068)
    }
    for (const [j,n] of [62,65,69,74,81,86].entries()) {
      this.note(t+.084+j*.074,hz(n),1.84,.132,'sine',this.echo,hz(n),.015)
    }
  }
  chime(won=false) {
    if (!this.a) return
    const t = this.a.currentTime
    if (!won) {
      if (this.afterEarth || this.settings.muted || !this.settings.effects) return
      const c=(t<this.changeAt?this.lastChord:this.phrase)||D
      this.note(t,139,.65,.185,'sine',this.terrain,41)
      for (const k of [2,3,4]) this.note(t+(k-2)*.104,hz(c[k]+12),.79,.117,'sine',this.terrain)
      return
    }
    if (this.won) return
    this.won = true
    this.levels()
    if (this.settings.muted) return
    // Sun. Bring the opening major third back once, with no beat or fanfare.
    // The win dialog pauses gameplay, so this chord has its own music fader.
    if (this.settings.music) for (const [i,n] of [38,45,50,57,62,69,74,78].entries()) {
      const delay=i*.124
      this.swell(t+delay,n,5.64-delay,i<3?.108:.069,i<3?'sine':'choir',this.coda,n,.18)
    }
    if (this.settings.effects) {
      this.note(t,139,.84,.219,'sine',this.sfx,44)
      this.note(t+.21,hz(74),2.06,.081,'sine',this.sfx)
    }
  }
}
