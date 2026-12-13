// The audio clock owns the tempo. Rendering only supplies the scale of the
// world and the proximity of the moving sound sources.
const hz = midi => 440*2**((midi-69)/12)
const clamp01 = x => Math.min(1,Math.max(0,x||0))
const scales = [.04,.58,2.4,3.6,7,13,19,52,170,1210,2500,175000,2200000,12742000]
const tempos = [103,109,116,118,123,128,134,140,144,149,128,143,74,94]
const gaps = {panic:.75,skid:.47,dispatch:2.2,guard:2.7,air:2.25,light:.13,heavy:.32,absorb:.12}
// Partial strengths for the bowed strings, brass and hollow choir.
const spectra = {
  bow:  [0,1,.47,.33,.25,.12,.16,.11,.06,.08,.05,.044,.033,.04,.023,.017],
  horn: [0,.91,1,.81,.36,.31,.14,.06,.075,.025],
  choir:[0,1,.05,.36,.09,.28,.16,.07,.014,.07,.026,.018],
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
const harmony = [
  [38,57,61,64,66], [42,57,61,64,69], [35,54,57,62,66], [33,55,59,61,64],
  [31,54,57,59,62], [38,54,57,61,64], [40,55,59,62,66], [33,55,59,61,64],
]
const tune = [
  [[0,69,2],[3,73,1],[6,76,1],[8,78,3],[12,76,2]],
  [[2,73,2],[5,69,2],[10,71,2],[13,73,1]],
  [[0,74,3],[4,73,1],[6,71,2],[10,66,1],[12,69,2]],
  [[3,64,2],[6,69,2],[12,73,3]],
  [[0,71,1],[3,74,2],[6,78,2],[10,81,3],[14,78,2]],
  [[0,76,2],[4,73,3],[10,69,1],[12,66,2]],
  [[2,67,2],[5,71,2],[8,74,3],[13,76,1]],
  [[0,73,4],[6,71,1],[8,69,3],[14,64,1]]
]
// D minor, with the opening tune's thirds lowered. The E-flat, flat ninth
// and split fifth creep into the voicings as the player gets larger.
const minor = [
  [38,50,57,62,65,76], [39,51,58,62,67,69], [34,53,58,62,65,72], [33,52,58,61,67,70],
  [38,50,57,60,65,75], [41,53,56,60,63,71], [34,53,58,62,64,69], [37,49,55,58,61,70]
]
const shadowTune = [
  [[0,69],[3,72],[6,76],[8,77],[12,75]], [[2,70],[5,69],[11,67],[14,63]],
  [[0,74],[4,72],[7,69],[10,65],[12,69]], [[3,64],[6,70],[9,69],[13,61]]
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
  tails = new Set()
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
      const impulse = a.createBuffer(2,Math.floor(1.85*a.sampleRate),a.sampleRate)
      for (let k=0;k<2;k++) {
        const channel = impulse.getChannelData(k)
        for (let j=0;j<channel.length;j++) channel[j] = (Math.random()*2-1)*(1-j/channel.length)**3
      }
      room.buffer = impulse
      wet.gain.value = .31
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
    this.score.gain.setTargetAtTime(this.running?1:0,t,.02)
    this.coda.gain.setTargetAtTime(this.won?vol*this.settings.music/100:0,t,.025)
    this.sfx.gain.setTargetAtTime(vol*this.settings.effects/100,t,.02)
    this.terrain.gain.setTargetAtTime(this.running?1:0,t,.008)
  }
  play(active,reset=false) {
    this.running = active
    if (!active || reset) {
      this.nextErode = this.next = this.nextRotor = this.nextEngine = this.nextSiren = 0
      this.nearby.fill(0)
      this.ambience.fill(0)
      this.cooldown = {}
      // A six-second orbital swell must not follow a quick restart back to
      // the picnic. Stop it after the pause fader has reached silence.
      for (const source of this.tails) source.stop(this.a.currentTime+.09)
      this.tails.clear()
    }
    if (reset) {
      this.beat = this.phase = this.streak = this.tension = 0
      this.previous = this.lastReact = -1
      this.won = false
      this.bpm = tempos[0]
    }
    this.levels()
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
    o.stop(t+len+.01)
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
    n.stop(t+len)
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
    o.stop(t+len+.01)
    if (len>.5) {
      this.tails.add(o)
      o.onended = ()=>this.tails.delete(o)
    }
  }
  react(diameter,{sirens,rotors,engines}={}) {
    const d = Math.max(.04,diameter||.04)
    let i = 0
    while (i<scales.length-2 && d>=scales[i+1]) i++
    this.tension = i+clamp01(Math.log(d/scales[i])/Math.log(scales[i+1]/scales[i]))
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
      this.swell(now,n,len,.04*siren,'sine',out,n+6,.26)
      this.swell(now+len*.91,n+6,len*1.43,.029*siren,'sine',out,n-1,.12)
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
    if (!a || !this.running || a.state!=='running' || this.settings.muted || !this.settings.effects) return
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
      for (const n of [38,45,51]) this.swell(t,n,.69,.079*g,'horn',out,n-.3,.09)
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
  schedule() {
    const a = this.a
    if (!this.running || this.settings.muted || a.state!=='running') return
    const now = a.currentTime
    if (this.settings.effects) this.traffic(now)
    if (!this.settings.music) return
    const tension = Math.max(this.tension,[0,3,10,11,12][this.phase]||0)
    const index = Math.min(tempos.length-2,Math.floor(tension))
    const bpm = tempos[index]+(tempos[index+1]-tempos[index])*(tension-index)
    this.bpm ??= bpm
    if (!this.next) this.next = now+.023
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
      if (tension<1) this.picnic(t+(i%2?.11*step:0),step,i,bar)
      else if (tension<10) this.pursuit(t,step,i,bar,tension)
      else this.horizon(t,step,i,bar,tension)
      this.next += step
      this.beat++
    }
  }
  picnic(t,step,i,bar) {
    const chord = harmony[bar], out = this.score
    if ([0,6,11].includes(i)) {
      const j = i===11 ? chord[1]-12 : chord[0]
      this.note(t,hz(j),step*(i?4:6),.29,'triangle',out)
      this.note(t,hz(j),step*5,.11,'sine',out)
    }
    if ([0,6,12].includes(i)) {
      for (const [v,n] of chord.slice(1).entries()) {
        this.note(t+v*.017,hz(n),1.05,i?.042:.066,'triangle',out,hz(n)*1.002)
      }
    }
    if (Math.floor(this.beat/128)%2===0) {
      for (const [pos,n,l] of tune[bar]) if (pos===i) {
        this.note(t,hz(n),l*step+.17,.122,'triangle',this.echo)
        this.note(t,hz(n+12),.15,.034,'sine',this.echo)
      }
    } else if (i%2===0 && i!==10) {
      const f = hz(chord[1+([0,2,1,3,1,0,2,1][i/2])] + (i%6?12:0))
      this.note(t,f,1.5,.083,'sine',this.echo)
      this.note(t,f*3,.13,.012,'sine',this.echo)
    }
    if (i===0 || i===8 || i===6 || i===14) this.note(t,138,.28,.37,'sine',out,38)
    if (i===4 || i===12) {
      this.hiss(t,.17,2450,.17,out)
      this.note(t,198,.105,.09,'triangle',out,128)
    }
    if (i%2===0 || (i===15 && bar%2)) this.hiss(t,i===14?.14:.068,8200,i%4?.062:.031,out)
  }
  metal(t,n,g) {
    const f = hz(n)
    this.hiss(t,.17,2240,.15*g,this.score)
    for (const h of [1,2.14,3.28,5.18]) this.note(t,f*h,.42,.096*g/h,'sine',this.echo,f*h*.979,.002)
  }
  pursuit(t,step,i,bar,heat) {
    const chord = minor[bar], root = chord[0], drive = (heat-1)/9, out = this.score
    // A 3+3+2 pulse gradually moves off the grid. The seven-note figure
    // rotates against it, while the strings trade places in the stereo field.
    const pulse = (bar%2 && heat>=3?[0,3,5,8,10,13,15]:[0,3,6,8,11,14])
    if (pulse.includes(i)) {
      const n = root+(i===11?7:i>=14&&bar%2?-1:0)
      this.note(t,hz(n),step*4,.254,'triangle',out)
      this.note(t,hz(n),step*5,.158,'sine',out)
      if (heat>=2) this.swell(t,n+12,step*1.36,.046+.04*drive,'bow',this.sides[0],n+11.89,.04)
    }
    if (i===0) {
      for (let j=1;j<=4;j++) {
        const n = chord[j]
        this.swell(t,n,step*18,.054,'choir',this.sides[j%2],n+(j%2?.09:-.08),.16)
      }
      if (heat>=2) this.swell(t,chord[5],step*19,.033+.024*drive,'bow',this.sides[1],chord[5]-.46,.47)
      if (heat>=5) this.swell(t,root-12,step*13,.131,'sine',out,root-12.35,.06)
    }
    if (heat<4) {
      for (const [pos,n] of shadowTune[bar%4]) if (pos===i) {
        const f = hz(n-(heat>=2&&i>=10?1:0))
        this.note(t,f,.48,.125,'triangle',this.echo,f*.992)
        this.note(t,f*2.02,.32,.023,'sine',out)
      }
    } else if (i%2===0 || (heat>=7 && [3,9,15].includes(i))) {
      const j = [1,2,3,2,4,3,2][Math.floor(this.beat/2)%7]
      const n = chord[j]+(i%2?13:0)
      this.swell(t,n,step*1.49,.07,'bow',this.sides[j%2],n-.17,.047)
    }
    if (heat>=3 && bar%2 && (i===3||i===10)) {
      // Two slowly diverging alert tones, part of the harmony.
      const n = i===3?69:68
      this.swell(t,n,step*5,.041,'sine',this.sides[0],n+.12)
      this.swell(t,n+6,step*5,.025,'sine',this.sides[1],n+6.32)
    }
    if (heat>=5 && (i===0||i===10&&bar%2)) {
      for (const n of [root,root+7,root+13]) this.swell(t,n,step*(i?4:8),.09,'horn',this.sides[n%2],n-.25,.094)
    }
    if (heat>=7 && i===8) {
      const n = chord[4]+12
      this.swell(t,n-3,step*10,.041,'bow',this.sides[0],n+.35,.57)
      this.swell(t,n,step*11,.035,'choir',this.sides[1],n-1,.59)
    }
    if (heat>=8 && i===0) {
      // In the Bay, two foghorns drift apart by a semitone underneath
      // the moving string figure. The second voice hangs over the barline.
      this.swell(t,45,step*13,.082,'horn',this.sides[0],44.83,.28)
      this.swell(t+step*5,45,step*15,.071,'horn',this.sides[1],46.04,.41)
      if (heat>=9) this.swell(t,74,step*18,.041,'bow',this.sides[bar%2],80,.63)
    }
    if (i===0 || i===6 || i===8 || heat>=6&&i===13) this.note(t,128,.35,.32,'sine',out,37)
    if (i===4 || i===12 || heat>=5&&bar%2&&i===15) {
      this.hiss(t,.21,1760,.148,out)
      this.note(t,192,.24,.139,'triangle',out,103)
    }
    if (i%2===1) this.hiss(t,.064,6390,.04+.03*drive,out)
    if (heat>=4 && (i===10 || i===2&&bar%2)) this.metal(t,52-bar%4,.58+drive*.47)
    if (heat>=6 && [9,11,14].includes(i)) this.note(t,174-i*3,.31,.151,'sine',out,49)
    if (this.beat%128===96) {
      // A cable-car bell, increasingly detuned.
      for (const dt of [0,.25]) for (const h of [1,2.08,3.13])
        this.note(t+dt,784*h*(1-dt*drive*.24),.95,.049/h,'sine',this.echo)
    }
  }
  horizon(t,step,i,bar,heat) {
    const orbit = heat>=12, atlas = heat>=11, out = this.score
    const root = (orbit?[38,37,38,32,38,39,37,32]:[38,39,34,37,38,32,34,37])[bar]
    const duration = step*16
    if (i===0) {
      this.swell(t,root-12,duration*1.23,.147,'sine',out,root-12.49)
      this.swell(t,root,duration,.117,'horn',this.sides[0],root-.26,.07)
      const cluster = orbit?[12,18,25,31,32]:[12,19,25,30,36]
      for (const [j,k] of cluster.entries()) {
        const n = root+k, drift = j%2?-.36:.23
        this.swell(t,n,duration*1.45,.062,orbit?'choir':'bow',this.sides[j%2],n+drift,.36)
      }
      // Overlapping glissandi trade octaves so the ascent never resolves.
      for (const n of [43,55,67])
        this.swell(t,n,duration*2,orbit?.044:.035,'bow',this.sides[bar%2],n+12,.48)
    }
    if (orbit) {
      const dread = heat-12
      if (i===0||i===3||i===10&&dread>.46) {
        this.note(t,i?81:108,.66,i?.19:.29,'sine',out,34)
        this.hiss(t,.49,343,.143,out)
      }
      if (i===6 || i===13) {
        const f = hz(i===6?81:75)
        this.note(t,f,2.7,.059,'sine',this.echo,f*.968,.037)
        this.note(t,f*1.018,2,.038,'sine',this.sides[1],f*1.061,.092)
      }
      if (i===7) {
        this.swell(t,57,duration,.046+dread*.043,'choir',this.sides[0],58.2,.43)
        this.swell(t,63,duration,.032+dread*.037,'bow',this.sides[1],62.3,.43)
      }
      return
    }
    // Slower brass and irregular iron strikes over a fast, relentless bass.
    if ([0,3,7,8,11,14].includes(i)) {
      const n = root+(i===7?1:i===11?6:0)
      this.note(t,hz(n),step*5,.278,'triangle',out)
      this.note(t,127,.33,.31,'sine',out,34)
      this.swell(t,n+12,step*1.9,.104,'bow',this.sides[1],n+11.84,.033)
    }
    if ([0,7,13].includes(i)) {
      this.metal(t,i?47:39,i?.67:1.13)
      this.hiss(t,.43,631,.164,out)
    }
    if (i===8 || i===2&&bar%2) {
      for (const k of [0,6,13]) this.swell(t,root+k,step*6,.103,'horn',this.sides[k%2],root+k-.94,.075)
    }
    if (atlas && i%2===0) {
      const n = [74,75,69,68,69,75,74,80][i/2]
      this.swell(t,n,step*1.7,.047,'bow',this.sides[i/2%2],n+.23,.12)
    }
    if (i%2) this.hiss(t,.12,3890,.066,out)
  }
  click() {
    if (!this.a || this.settings.muted || !this.settings.effects) return
    const t = this.a.currentTime
    this.note(t,587,.1,.15,'triangle',this.sfx,880)
    this.note(t+.045,1174,.075,.075)
  }
  bite(ratio) {
    if (!this.a || this.settings.muted) return
    const t = this.a.currentTime
    if (t-this.previous < .069) return
    this.streak = t-this.previous<.45 ? (this.streak+1)%8 : 0
    this.previous = t
    const f = hz(62+[0,2,4,7,9,12,14,16][this.streak] - 3*this.phase)
    const strength = .4+ratio*.6
    this.note(t,f*.71,.16,.25*strength,'sine',this.sfx,f*1.9)
    this.note(t+.028,f*2,.19,.09*strength,'triangle',this.sfx,f*2.04)
    this.hiss(t,.085,1400,.13*strength,this.sfx)
    this.note(t,113,.2,.23*strength,'sine',this.sfx,47)
  }
  erode(kind,force) {
    const a = this.a
    if (!a || !this.running || this.settings.muted || !this.settings.effects || !(force>0)) return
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
  chime(won=false) {
    if (!this.a) return
    const t = this.a.currentTime
    if (!won) {
      // Even the last transition holds the resolution until the win screen.
      this.note(t,139,.94,.247,'sine',this.terrain,34)
      this.hiss(t,.8,762,.143,this.terrain)
      for (const [i,n] of [62,69,75].entries())
        this.note(t+i*.113,hz(n),1.34,.122,'triangle',this.terrain,hz(n-.44))
      return
    }
    this.won = true
    this.levels()
    // Let the original major third ring out. The coda has its own music
    // fader because the game and sequencer are already paused here.
    for (const [i,n] of [38,50,57,62,66,73,76,81].entries()) {
      const delay = i*.097
      this.swell(t+delay,n,3.32-delay,i<2?.136:.084,i<3?'horn':'choir',this.coda,n,.12)
      this.note(t+delay,hz(n+12),.87,.157,'triangle',this.sfx)
    }
    this.note(t+.85,hz(86),2.06,.137,'sine',this.sfx)
    this.note(t,174,.7,.19,'sine',this.sfx,41)
  }
}
