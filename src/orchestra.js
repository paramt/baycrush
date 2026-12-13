import { separation } from './liftoff.js'

const {min,max,pow,round,sin,cos,exp,PI}=Math
const hz=n=>440*2**((n-69)/12)
const clamp=x=>max(0,min(1,x))

// Resonances stay at the same frequencies as the player changes notes.
// Each band is [centre, width, strength]. The two vowels share their
// lowest partials so that the choir can open up without changing chord.
const bands={
  brass:[[238,130,.56],[560,210,1],[990,380,.47],[1770,560,.28]],
  cello:[[273,108,.55],[560,145,.74],[1210,350,.51],[2290,625,.53]],
  alto: [[707,130,1.1],[1150,175,.82],[2670,300,.28]],
  bass: [[396,95,.95],[805,152,.52],[2320,260,.16]],
  pipe: [[210,150,.53],[710,230,.22],[1470,375,.14]]
}

// All voices are built in the game's AudioContext. Cache by register
// instead of making a new wavetable for every sixteenth note.
export class Orchestra {
  tables=new Map()
  serial=0
  constructor(sound) {
    this.s=sound
  }
  table(type,n) {
    const a=this.s.a
    if (!a.createPeriodicWave) return
    const key=type+round(n/3)
    if (this.tables.has(key)) return this.tables.get(key)
    const fundamental=hz(round(n/3)*3), real=new Float32Array(65), imag=new Float32Array(65)
    for(let j=1;j<real.length;j++) {
      const f=j*fundamental
      let weight=j===1 ? 1 : .1
      for(const [centre,width,amount] of bands[type])
        weight+=amount*exp(-.5*((f-centre)/width)**2)
      if (type==='pipe' && j%2===0) weight*=.41
      if ((type==='bass' || type==='alto') && j>1) weight*=1.57
      const gain=weight/pow(j,type==='brass'?.54:type==='pipe'?1.07:.79)
      const phase=j*j*.64+j*.27
      real[j]=gain*cos(phase)
      imag[j]=gain*sin(phase)
    }
    const wave=a.createPeriodicWave(real,imag)
    this.tables.set(key,wave)
    return wave
  }
  // Two desks, with independent bow timing, minute tuning drift and a
  // moving filter. A short, bright attack turns into a darker sustained tone.
  voice(t,n,len,gain,type,attack=.18,wide=true,tremolo=0) {
    const s=this.s, a=s.a, wave=this.table(type,n)
    const id=++this.serial
    for(let j=0;j<(wide?2:1);j++) {
      const side=wide ? j:id%2
      const osc=a.createOscillator(), env=a.createGain(), filter=a.createBiquadFilter()
      const delay=j*min(.022,.067*len), start=t+delay, span=len-delay
      const sign=side ? 1:-1
      const freq=hz(n+sign*(.026+.018*sin(id*2.4)))
      if (wave) osc.setPeriodicWave(wave)
      else osc.type='triangle'
      const breath=type==='brass'?.985:type==='pipe'?1:.995
      osc.frequency.setValueAtTime(freq*breath,start)
      osc.frequency.exponentialRampToValueAtTime(freq,start+min(.112,attack*span))
      if(span>.58 && (type==='alto'||type==='bass'||type==='cello')) {
        // Independent breaths in each half of the choir. Vibrato grows
        // after the entrance and falls away with the bow at release.
        const depth=type==='alto'?.0052:.0031
        for(let u=.15;u<span;u+=.045) {
          const slow=sin(2*PI*(4.72+.38*sin(id)+.4*j)*u+id)
          const offset=slow*depth*sin(PI*u/span)+sign*.0012
          osc.frequency.linearRampToValueAtTime(freq*(1+offset),start+u)
        }
      }
      osc.frequency.exponentialRampToValueAtTime(freq*(1+.0016*sign),t+len)
      const edge=type==='brass'?2450:type==='cello'?3180:2100
      filter.type='lowpass'
      filter.Q.value=.64
      filter.frequency.setValueAtTime(max(freq*1.28,edge*.21),start)
      filter.frequency.exponentialRampToValueAtTime(edge,start+span*attack)
      filter.frequency.exponentialRampToValueAtTime(max(freq*1.2,.30*edge),t+len)
      const peak=gain*(wide?.72:1)
      env.gain.setValueAtTime(0,start)
      const steps=tremolo ? Math.ceil(span*tremolo*3.5) : 8
      for(let k=1;k<=steps;k++) {
        const u=k/steps, swell=min(1,u/attack)*min(1,(1-u)/.32)
        const shake=tremolo ? .77+.23*sin(id+j+u*span*2*PI*(tremolo+.27*j)) : 1
        env.gain.linearRampToValueAtTime(peak*swell*shake*(1-.16*u),start+span*u)
      }
      osc.connect(filter).connect(env).connect((s.hall || s.sides)[side])
      osc.start(start)
      s.track(osc,t+len+.006,s.score)
    }
  }
  wind(t,len,low,high,gain,rise=.67,out) {
    const s=this.s, a=s.a, source=a.createBufferSource()
    const filter=a.createBiquadFilter(), env=a.createGain()
    source.buffer=s.noise
    source.loop=true
    filter.type='bandpass'
    filter.Q.value=.84
    filter.frequency.setValueAtTime(low,t)
    filter.frequency.exponentialRampToValueAtTime(high,t+len)
    env.gain.setValueAtTime(0,t)
    env.gain.linearRampToValueAtTime(gain,t+len*rise)
    env.gain.linearRampToValueAtTime(0,t+len)
    const dest=out || (s.hall || s.sides)[this.serial%2]
    source.connect(filter).connect(env).connect(dest)
    source.start(t,Math.random()*.5)
    s.track(source,t+len+.004,dest)
  }
  // The impact is a skin falling in pitch over a much slower resonant
  // shell. The second, smaller hit resembles the closing beat of a heart.
  drum(t,level,tail=1,out=this.s.score) {
    const s=this.s
    s.note(t,114,.26*tail,.29*level,'sine',out,47,.006)
    s.note(t+.017,61,1.13*tail,.27*level,'sine',out,34,.026)
    s.note(t+.01,187,.46*tail,.087*level,'triangle',out,93,.004)
    this.wind(t,.36*tail,563,97,.153*level,.03,out)
  }
  // A distant bell recalls the two cable-car strikes. Strike it at half
  // speed in the storm and leave the second stroke unanswered in orbit.
  bell(t,n,gain) {
    const s=this.s
    for(const [offset,amp,len] of [[0,1,2.7],[12,.63,1.86],[19,.27,.87],[24,.18,.53]])
      s.note(t,hz(n+offset),len,amp*gain,'sine',s.echo,hz(n+offset),.014)
  }
  storm(t,step,i,bar,heat) {
    const s=this.s,c=s.phrase, length=16*step
    const drive=clamp((heat-7)/4.8), land=clamp((heat-9)/2.45)
    const turn=Math.floor(s.beat/128)%3
    const accent=bar===0 || bar===4, missing=bar===3 || bar===7
    // Leave a hole at the end of each group of four. The quiet gets
    // shorter and the answering brass gets closer as the world recedes.
    if(i===0) {
      s.swell(t,c[0]-12,length*(missing?.64:1),.121,'sine',s.score,c[0]-12,.08)
      this.voice(t,c[0],length*(missing?.64:.99),.143,'cello',.14,true,drive>.43?6:0)
      if(accent || (land>.26 && bar%2===0)) {
        const len=length*(accent?1.38:.91)
        this.voice(t,c[0],len,.181,'brass',.16)
        this.voice(t+.042,c[1],len*.87,.106,'brass',.23)
        this.wind(t,len,126,440,.122,.37)
      }
      if(!missing && drive>.11) {
        this.voice(t,c[3],length,.084*drive,'bass',.41)
        this.voice(t,c[4]+12,length,.071*drive,'cello',.52,true,8.2)
      }
      if(bar===1 || (land>.4 && bar===5)) {
        const n=c[4]+12
        this.bell(t+.02,n,.094)
        this.bell(t+step*3.1,n-12,.069)
      }
      if(missing) {
        this.wind(t+.17*length,.76*length,115,1450,.132+.045*land,.87)
        this.voice(t+step,c[3]+12,length*.78,.097,'cello',.59,true,10)
      }
      // A distant warning call climbs through the chord, one octave
      // answering the last. At the coast the bows close in, then cut out
      // together to leave the bell hanging above a missing heartbeat.
      if(drive>.16 && (bar%4===1 || missing || (land>.54 && bar%4===2))) {
        const power=clamp((drive-.1)*1.4)
        this.voice(t,c[2]+12,step*9,.097*power,'alto',.32)
        this.voice(t+step*3,c[3]+12,step*8,.081*power,'alto',.41)
        this.voice(t+step*6,c[4]+12,step*8,.087*power,'cello',.43,true,10.7)
        if(land>.12) {
          this.voice(t+step*7,c[2]+24,step*7,.068*land,'alto',.51)
          this.voice(t+step*9,c[4]+24,step*5,.042*land,'cello',.47,true,11.6)
        }
      }
    }
    if(missing && i>=11+round(3*land)) return
    if(i===0 || i===8 && (!missing || turn===1)) {
      const level=i===0 ? (accent?1.16:.87):.69
      this.drum(t,level,accent && i===0?1.46:.89)
      this.drum(t+step*(1.22-.25*drive),level*.49,.64)
    }
    // Unequal bow strokes cross the slow heartbeat. Never repeat the
    // opening's dance backbeat underneath the disaster.
    const pattern=turn===1 ? [0,2,5,8,11,13,14] : bar%2 ? [0,3,5,8,10,13] : [0,3,6,8,11,14]
    if(pattern.includes(i) || land>.6 && i%2===0) {
      const n=c[i===5||i===6||i===10||i===14 ? 1:0]
      const force=i%8===0?1:.71
      this.voice(t,n+12,step*1.84,force*(.095+.061*drive),'cello',.075,false)
      if (i%8===0 || land>.34) this.voice(t+.008,n,step*2.6,.095*force,'brass',.055,false)
    }
    if (drive>.23 && (i===6 || (i===11 && !missing))) {
      this.drum(t,.48*drive,.85)
      this.wind(t,step*2.73,1250,170,.09*drive,.096)
    }
    // The picnic's descending fifth, root, third, now stretched over
    // three gasping entries. The high line enters only near the globe.
    if (bar%4===2 && (i===0 || i===6 || i===10)) {
      const n=c[i===0?4:i===6?2:3]
      this.voice(t,n,step*(i===6?4.4:6.2),.116,'brass',.16)
      if (land>0) this.voice(t,n+12,step*6,.073*land,'alto',.37)
    }
    if (land>.07 && i===4 && !missing) {
      this.voice(t,c[2]+12,step*11,.085*land,'alto',.44)
      this.voice(t,c[3]+12,step*11,.076*land,'cello',.49,true,9.4)
    }
  }
  // The orchestra inhales. Each beat takes longer than the one before
  // it. End the air and the bass just ahead of the break in gravity.
  fall(now,elapsed) {
    const s=this.s, end=separation-.51
    const span=end-elapsed
    if(span<=.12) return
    if(s.settings.music) {
      for(const [when,power,len] of [[.09,.88,.71],[.49,.74,1.04],[1.19,.61,1.38],[2.17,.37,.73]]) {
        if (when>=elapsed) this.drum(now+when-elapsed,power,len)
      }
      this.voice(now+.07,38,span,.14,'brass',.54)
      this.voice(now+.09,57,span,.111,'alto',.57)
      this.voice(now+.11,69,span,.1,'cello',.64,true,6.1)
      this.voice(now+.09,81,span,.046,'alto',.54)
      s.swell(now+.07,38,span,.12,'sine',s.score,26,.4)
      this.wind(now,span,120,2130,.126,.84)
    }
    if(s.settings.effects) {
      this.wind(now,span,770,64,.23,.42,s.air)
      this.wind(now,span,107,1570,.139,.91,s.air)
    }
  }
  // On the snap to orbit, the drums vanish. A much slower choir moves in
  // contrary motion above open organ pipes. The beat only returns as Earth
  // becomes edible. The final chord is tied to contact, never to a timer.
  orbit(t,step,i,bar,heat) {
    const s=this.s,c=s.phrase, len=16*step
    const near=clamp((heat-12.07)/.91)
    if(i===0) {
      if(bar===0) {
        s.note(t,84,2.22,.34,'sine',s.score,29,.024)
        this.wind(t,1.82,1390,103,.188,.057)
      }
      s.swell(t,c[0]-12,len,.13,'sine',s.score,c[0]-12,.129)
      this.voice(t,c[0],len,.157,'pipe',.17)
      this.voice(t,c[1],len,.096,'bass',.34)
      this.voice(t,c[2],len,.118,'bass',.24)
      this.voice(t+.034,c[3]+12,len*.97,.109,'alto',.34)
      this.voice(t+.066,c[4]+12,len*.96,.105,'alto',.43)
      if(bar%2===0) this.bell(t+step*.64,c[2]+12,.073)
      if(near>.22) this.voice(t,c[0],len,.17*near,'brass',.28)
    }
    if (i===0 || i===8) {
      const n=c[(bar%2===0)===(i===0)?4:3]
      this.voice(t,n,len*.56,.11,'alto',.32)
      if(near>.1) {
        this.drum(t,.95*near,1.7)
        this.drum(t+step*1.13,.5*near,.85)
        this.voice(t,n+12,len*.55,.072*near,'cello',.29,true,7.3)
      }
    }
    if (near>.42 && i%4===2) {
      this.voice(t,c[i===6?1:0]+12,step*3,.108*near,'cello',.08,false)
    }
  }
}
