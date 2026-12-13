import { clamp, randomFrom } from './world.js'
import { responders } from './responders.js'
import { Panic } from './panic.js'
import { outsideStreetView } from './framing.js'

const { min, max, abs, hypot, cos, sin, atan2, PI, round } = Math
const TAU = 2*PI
const specs = {
  // Size is the same pickup threshold in metres used by every other object.
  officer:    {name:'Police Officer',     size:1.58, speed:5.5, foot:true},
  patrol:     {name:'Police Cruiser',     size:4.15, speed:22, unload:'officer'},
  policeHeli: {name:'Police Helicopter',  size:8.7,  speed:40, rotor:true},
  guard:      {name:'National Guard',     size:1.78, speed:6, foot:true},
  truck:      {name:'Guard Transport',    size:6.4,  speed:26, unload:'guard'},
  tank:       {name:'Tank',               size:8.2,  speed:21, heavy:true},
  heli:       {name:'Guard Helicopter',   size:12.3, speed:65, rotor:true},
  jet:        {name:'Jet',                size:16,   speed:0, wing:true},
  ship:       {name:'Patrol Ship',        size:42,   speed:0, heavy:true}
}

// The streets use the same 92 x 74 m grid as the city. The open ground of
// Alamo Square connects to all four perimeter streets.
function road(x,z,margin) {
  return (abs(x)<46 && abs(z)<37) ||
    abs(x-round(x/92)*92)>35+margin || abs(z-round(z/74)*74)>26+margin
}
function offshore(w,x,z,height=w.height(x,z)) {
  return height===w.groundY || w.terrain?.kindAt?.(x,z,w.player.d)==='water'
}
function angleDiff(a,b) { return atan2(sin(a-b),cos(a-b)) }
const turns=[0,.35,-.35,.78,-.78,1.3,-1.3,1.72,-1.72,2.32,-2.32,PI]

export class Response {
  aspect=16/9
  units=[]
  shots=[]
  sparks=[]
  smoke=[]
  deadlines={}
  audio={sirens:0,rotors:0,engines:0}
  pulse=0
  shake=0
  level=0
  chatter=null
  lastSmoke=-1
  nextPulse=null
  constructor(w,region) {
    this.region=region
    this.random=randomFrom(78931+region*733)
    // Keep the same silent audio interface after leaving Earth, without
    // constructing any responders or scheduling radio messages in space.
    this.models=region<3 ? responders(w) : {}
    if (region===0) this.crowd=new Panic(w)
  }

  radio(w,from,line) {
    this.chatter={from,line,start:w.t}
  }

  escalate(w) {
    const d=w.player.d, previous=this.level
    // Dispatch follows diameter independently of the path taken.
    const level=d>=175000 ? 8 : d>=2500 ? 7 : d>=180 ? 6 :
      d>=52 ? 5 : d>=13 ? 4 : d>=7 ? 3 : d>=3.6 ? 2 : d>=.58 ? 1 : 0
    if (level===previous) return
    this.level=level
    if (level===2) {
      this.radio(w,'SFPD',hypot(w.player.x,w.player.z)<55 ?
        'Dispatch, something’s moving through Alamo Square.' : 'Dispatch, we’re checking out a strange sighting.')
      w.onEvent?.('dispatch')
    } else if (level===3) {
      this.radio(w,'Air unit','We have eyes on it. It’s still growing.')
      w.onEvent?.('air')
    } else if (level===4) {
      this.radio(w,'National Guard','Ground units on scene. Send air support.')
      w.onEvent?.('guard')
    } else if (level===5) {
      this.radio(w,'Air command','Inbound over San Francisco.')
    } else if (level===6) {
      this.radio(w,'Dispatch','We’ve lost contact with half the city.')
    } else if (level===7) {
      this.radio(w,'Coast Guard',w.bridgeGone ? 'The Golden Gate is gone. Repeat, gone.' :
        'All stations, evacuate the coast.')
      w.onEvent?.('guard')
    } else if (level===8) {
      this.radio(w,'Emergency broadcast','We can see it from orbit.')
    }
  }

  // Pool the edible entities. A recalled unit is hidden until its next
  // dispatch, and a swallowed one stays dead through the whole bite.
  deploy(w,kind,x,z,heading,scale=1) {
    if (!specs[kind] || !this.models[kind]) return null
    let e=this.units.find(u=>u.hidden)
    const spec=specs[kind], kit=this.models[kind], size=spec.size*scale
    if (!e) {
      if (this.units.length>=42) return null
      e=w.add(kit.body,{size})
      this.units.push(e)
    }
    const air=!!(spec.rotor || spec.wing)
    const y=air ? this.altitude(w,kind,x,z,scale) : kind==='ship' ? w.groundY : w.height(x,z)
    Object.assign(e,{
      kind,kit,spec,name:spec.name,m:kit.body,x,y,z,ry:heading,scale,size,
      radius:.19*size,gain:spec.foot?.63:spec.wing?.28:.38,
      hidden:false,dead:false,onGround:!air && kind!=='ship',
      born:w.t, phase:this.random()*TAU, spin:this.random()<.5?1:-1,
      vx:0,vz:0,speed:0,unloaded:false,
      lastTrail:-1,trail:[]
    })
    return e
  }

  altitude(w,kind,x,z,scale) {
    const {d}=w.player
    const y=w.height(x,z)
    if (this.region!==0) return y+.82*d
    // In the built-up area, clear the roofs and canopies before descending.
    const park=abs(x)<39 && abs(z)<30
    const roof=park ? 8 : d<90 ? 21:44
    return y+max(roof,kind==='jet'?1.12*d:.84*d,scale*7.5)
  }

  // Choose different approaches as the player changes direction. A convoy
  // can meet a fast-moving player without teleporting any unit already seen.
  entry(w,offset,range) {
    const p=w.player
    // Even at a standstill, the two sides of one wave share a bearing.
    const a=(hypot(p.vx,p.vz)>.45 ? atan2(p.vx,p.vz) : w.t*1.83)+offset
    return [p.x+sin(a)*range*p.d, p.z+cos(a)*range*p.d,a]
  }
  patrol(w,scale) {
    const p=w.player,d=p.d,body=this.models.patrol.body
    const outside=outsideStreetView(w,this.aspect,scale*hypot(body.extent,body.top+.3))
    // Trace each street back from the nearest lane to a dry entry point.
    // An approach through the open square can also start on its lawn.
    let best, cost=Infinity
    const approaches=[[0,1],[0,-1],[1,0],[-1,0]]
    if (abs(p.x)<36 && abs(p.z)<27) approaches.push(...approaches.map(([x,z])=>[x,z,true]))
    for (const [dx,dz,park] of approaches) {
      const u=dx || park ? p.x : round((p.x-46)/92)*92+46+dz*2
      const v=dz || park ? p.z : round((p.z-37)/74)*74+37-dx*2
      for (let r=.5;r<=12;r+=.25) {
        const x=u+dx*r*d,z=v+dz*r*d,h=w.height(x,z)
        if (!road(x,z,2) || offshore(w,x,z,h)) break
        if (!outside(x,z,h)) continue
        const range=hypot(x-p.x,z-p.z)/d
        const score=range+this.random()*1.6-.9*(dx*p.vx+dz*p.vz)
        if (score<cost) {
          cost=score
          best={x,z,heading:atan2(-dx,-dz)}
        }
        break
      }
    }
    if (!best) return
    const car=this.deploy(w,'patrol',best.x,best.z,best.heading,scale)
    if (car) car.speed=min(4.8*d,car.spec.speed*scale+.52*d)
    return car
  }
  groundTeam(w,kind,side) {
    const p=w.player,d=p.d
    const foot=specs[kind].foot
    const scale=foot ? max(1,d*.08) : max(kind==='tank'?1.25:1,min(1.5,d*.056))
    if (kind==='patrol') return this.patrol(w,scale)
    for (let k=0;k<10;k++) {
      let [x,z,a]=this.entry(w,side+(this.random()-.5)*(.78+k*.48),3.65+this.random()*1.18)
      if (!road(x,z,2)) {
        const sx=round((x-46)/92)*92+46, sz=round((z-37)/74)*74+37
        if (abs(sx-x)<abs(sz-z)) x=sx+2*Math.sign(sx-x)
        else z=sz+2*Math.sign(sz-z)
      }
      if (offshore(w,x,z) || hypot(x-p.x,z-p.z)<2*d) continue
      a=atan2(p.x-x,p.z-z)
      return this.deploy(w,kind,x,z,a,scale)
    }
  }

  dismount(w,e) {
    e.unloaded=true
    const kind=e.spec.unload, scale=e.scale*(kind==='guard'?1.45:1)
    const c=cos(e.ry),s=sin(e.ry)
    for (const sign of [-1,1]) {
      const x=e.x+c*sign*2*e.scale,z=e.z-s*sign*2*e.scale
      if (!road(x,z,0) || offshore(w,x,z)) continue
      this.deploy(w,kind,x,z,e.ry,scale)
    }
  }

  ground(w,e,dt,range,age) {
    const p=w.player, d=p.d, foot=e.spec.foot
    const margin=foot?.15:1.3*e.scale
    const standOff=foot ? 1.05 : e.kind==='tank' ? 1.55 : 1.9
    const distance=range/d
    const inbound=e.kind==='patrol' && distance>=2.45
    if (e.spec.unload && !e.unloaded && !inbound && (distance<2.45 || age>1.55)) this.dismount(w,e)
    // Vehicles brake and pull across the road. Responders on foot spread
    // out after dismounting. They hold their ground if the player closes in.
    const side=sin(e.phase+age*.97)*min(1,distance*.32)
    const face=atan2(p.x-e.x,p.z-e.z)
    const heading=inbound && cos(face-e.ry)>.7 ? e.ry : face+side*.57
    const pace=min(foot?2.42:4.8,e.spec.speed*e.scale/d+(foot?.27:.52))*d
    const stop=distance<standOff || e.spec.unload && e.unloaded && age<2.1
    const target=stop?0:pace*clamp(distance-standOff+.25,.24,1)
    e.speed+=(target-e.speed)*(1-Math.exp(-dt*(target?5.2:11)))
    let desired=stop ? face+(e.spec.unload?e.spin*.98:0) : heading
    if (e.speed>.01*d) {
      const stride=e.speed*dt
      let best=-Infinity,chosen=desired
      for (const turn of turns) {
        const a=heading+turn
        const x=e.x+sin(a)*stride,z=e.z+cos(a)*stride
        if (!road(x,z,margin) || offshore(w,x,z)) continue
        const score=cos(turn)+.26*cos(a-e.ry)+.16*e.spin*sin(turn)
        if (score>best) { best=score;chosen=a }
        if (score>1.16) break
      }
      if (best>-Infinity) {
        e.x+=sin(chosen)*stride
        e.z+=cos(chosen)*stride
        if (!stop) desired=chosen
      } else e.speed=0
    }
    e.ry+=angleDiff(desired,e.ry)*min(1,(foot?16:6)*dt)
    // Spread a roadblock along the street instead of parking every vehicle
    // in the same spot. Once inside the ring an entity can't dodge the bite.
    for (const other of this.units) {
      if (other===e || other.dead || other.hidden || !other.onGround) continue
      if (!foot && other.spec.foot) continue
      const gap=(e.size+other.size)*(foot?.26:.58)
      const dx=e.x-other.x, dz=e.z-other.z, length=hypot(dx,dz)
      if (length>=gap || length===0 || hypot(e.x-p.x,e.z-p.z)<=d*.5+e.radius) continue
      const push=(gap-length)*min(.5,dt*7)/length
      const x=e.x+dx*push,z=e.z+dz*push
      if (road(x,z,margin) && !offshore(w,x,z)) {
        e.x=x; e.z=z
      }
    }
    const ground=w.height(e.x,e.z)
    if (offshore(w,e.x,e.z,ground)) {
      // A street can disappear under a convoy. An exposed unit still in
      // reach gets picked up on this step, just like the rest of the block.
      if (range>d*.5+e.radius) e.hidden=true
      return
    }
    e.y=ground+.08+(foot ? abs(sin(age*12+e.phase))*.13*e.scale*min(1,e.speed):0)
  }

  helicopter(w,kind) {
    const p=w.player
    const [x,z,a]=this.entry(w,this.random()*2.6-1.3,4.65)
    this.deploy(w,kind,x,z,a+PI,max(1,p.d*(kind==='heli'?.038:.067)))
  }

  circle(w,e,dt,age) {
    const p=w.player,d=p.d
    const a=e.phase+e.spin*age*.93
    const approach=1.88+.68*sin(age*1.39+e.phase)
    // A banking pass periodically cuts across the centre, putting even
    // hovering units within the gravity well's reach.
    const crossing=age>2.5 ? max(.13,abs(cos((age-2.5)*.69))):1
    const x=p.x+sin(a)*approach*d*crossing,z=p.z+cos(a)*approach*d*crossing
    const dx=x-e.x,dz=z-e.z
    const k=min(3.35,5.9*d/(hypot(dx,dz)||1)), ease=1-Math.exp(-dt*4.1)
    e.vx+=(dx*k-e.vx)*ease
    e.vz+=(dz*k-e.vz)*ease
    e.x+=e.vx*dt
    e.z+=e.vz*dt
    e.ry+=angleDiff(atan2(p.x-e.x,p.z-e.z),e.ry)*min(1,dt*5.3)
    const y=this.altitude(w,e.kind,e.x,e.z,e.scale)+.07*d*sin(e.phase+age*3)
    e.y+=(y-e.y)*min(1,dt*5)
  }

  flyby(w) {
    const p=w.player, d=p.d
    const [x,z,a]=this.entry(w,(this.random()-.5)*2.65,5.95)
    // A lone plane crosses the view on a slightly offset path. It can
    // still be intercepted, but most passes leave the player in the clear.
    const drift=(this.random()<.5 ? -1 : 1)*(.45+this.random()*1.28)
    const course=atan2(p.x+(p.vx*.39+cos(a)*drift)*d-x,
      p.z+(p.vz*.39-sin(a)*drift)*d-z)
    const e=this.deploy(w,'jet',x,z,course,max(1,d*(.017+this.random()*.006)))
    if (!e) return
    e.vx=sin(course)*d*4.18
    e.vz=cos(course)*d*4.18
    w.onEvent?.('air',this.region===2 ? .12 : .26)
  }

  ship(w) {
    const p=w.player,d=p.d
    for (let i=0;i<12;i++) {
      const [x,z]=this.entry(w,(this.random()-.5)*TAU,3.15+this.random()*2.3)
      if (!w.terrain.waterAt(x,z,d)) continue
      const a=atan2(p.x-x,p.z-z)
      return this.deploy(w,'ship',x,z,a,max(1,d*.011))
    }
  }

  sail(w,e,dt,age) {
    const p=w.player
    const desired=atan2(p.x-e.x,p.z-e.z)
    const angle=desired+e.spin*(age>2 ? 1.18:.28)
    const move=e.scale*113*dt
    for (const turn of [0,.45,-.45,1,-1,1.7,-1.7,PI]) {
      const a=angle+turn,x=e.x+move*sin(a),z=e.z+move*cos(a)
      if (!w.terrain.waterAt(x,z,p.d)) continue
      e.x=x;e.z=z
      e.ry+=angleDiff(a,e.ry)*min(1,dt*3.4)
      break
    }
  }

  dispatch(w) {
    const p=w.player,d=p.d
    // Allocate by local population. Whole waves may be eaten in a single
    // sweep, so leave space between arrivals even when the street is empty.
    const counts={}
    // A distant, outgrown flight can still be eaten but shouldn't prevent
    // the next group from arriving at the new scale.
    for (const e of this.units) if (!e.hidden && !e.dead && e.size>d*.07 && (e.kind==='patrol' || hypot(e.x-p.x,e.z-p.z)<6*d))
      counts[e.kind]=(counts[e.kind]||0)+1
    // Stagger arrivals after the radio call. Crossing a size threshold
    // opens a dispatch window rather than materializing an entire fleet.
    const due=(kind,limit,interval,delay)=>{
      if (this.deadlines[kind]===undefined) this.deadlines[kind]=w.t+delay
      if ((counts[kind]||0)>=limit || this.deadlines[kind]>w.t) return false
      this.deadlines[kind]=w.t+interval*(.87+.32*this.random())
      return true
    }
    if (this.region===0) {
      const side=this.random()<.5?1:-1
      if (d<25 && due('patrol',2,2.45,.39)) this.groundTeam(w,'patrol',side*.47)
      if (d<14 && due('officer',4,2.14,.78)) this.groundTeam(w,'officer',-side*.26)
      if (d>=7 && d<40 && due('policeHeli',1,4.3,1.11)) this.helicopter(w,'policeHeli')
      if (d>=13 && d<65 && due('truck',2,2.7,.62)) this.groundTeam(w,'truck',side*.14)
      if (d>=13 && d<47 && due('guard',4,1.62,1.02)) this.groundTeam(w,'guard',-side*.68)
      if (d>=18 && d<128 && due('tank',2,2.58,1.42)) this.groundTeam(w,'tank',side*.26)
      if (d>=14 && d<390 && due('heli',d<32?1:2,3.24,1.36)) this.helicopter(w,'heli')
    }
    if (d>=52 && due('jet',1,this.region===2?14:9.8,.83)) this.flyby(w)
    if (d>=165 && due('ship',this.region===2?1:2,this.region===2?5.8:2.8,.48)) this.ship(w)
  }

  signal(w,e,range) {
    // A rare arcade spark arcs into the ring once the city is below us.
    // Only its arrival makes a sound. It never affects motion or mass.
    const d=w.player.d
    if (this.region>1 || d<350 || d>=120000 || (!e.spec.wing && e.kind!=='ship')) return
    if (this.nextPulse===null) this.nextPulse=w.t+2.6
    if (w.t<this.nextPulse || range<1.12 || range>3.6 || this.shots.length) return
    const x=e.x, y=e.y+e.m.top*e.scale*.6, z=e.z
    this.shots.push({x,y,z,energy:.52,duration:.43+.075*range,
      start:w.t,curve:(this.random()<.5 ? 1:-1)*(.34+this.random()*.35)})
    this.nextPulse=w.t+5.5+this.random()*2.8
  }

  updateShots(w,dt) {
    this.pulse*=Math.exp(-dt*9)
    this.shake*=Math.exp(-dt*7)
    for (let i=this.shots.length-1;i>=0;i--) {
      const s=this.shots[i]
      if (w.t<s.start+s.duration) continue
      this.shots.splice(i,1)
      this.pulse=min(1,this.pulse+.68*s.energy)
      const a=atan2(s.x-w.player.x,s.z-w.player.z)
      this.sparks.push({a,energy:s.energy,start:w.t})
      w.onEvent?.('absorb',s.energy)
    }
    while (this.sparks.length && w.t-this.sparks[0].start>.34) this.sparks.shift()
    while (this.smoke.length && w.t-this.smoke[0].start>3.1) this.smoke.shift()
  }

  eaten(w,e) {
    if (this.region>=3) return
    const d=w.player.d
    if (e.kind && e.spec && e.size>.1*d) {
      this.shake=max(this.shake,min(.75,e.size/d))
      if (e.kind==='patrol' && !this.lostCar && w.t-(this.chatter?.start||0)>3.8 && d<13) {
        this.radio(w,'SFPD','Dispatch, it just swallowed a cruiser!')
        this.lostCar=true
      }
    }
    const rubble=e.terrain==='block' || (e.size>=7 && !e.update && !e.terrain && !e.kit)
    if (this.region===0 && d>=10 && (rubble || e.onGround && e.kit) &&
        e.size>d*.19 && w.t-this.lastSmoke>.15 && !e.goal) {
      this.lastSmoke=w.t
      const size=min(d*.68,e.size)
      this.smoke.push({x:e.x,z:e.z,y:w.height(e.x,e.z),size,start:w.t,seed:this.random()*TAU})
      this.shake=max(this.shake,min(.85,size/d))
    }
  }

  step(w,dt) {
    if (!w.started || dt<=0 || this.region>=3) return
    this.crowd?.step(w,dt)
    this.escalate(w)
    if (this.level<2) return
    this.updateShots(w,dt)
    const p=w.player,d=p.d, mix=this.audio
    mix.sirens=mix.rotors=mix.engines=0
    for (const e of this.units) {
      if (e.dead || hypot(e.x-p.x,e.z-p.z)>(e.kind==='patrol'?14:10)*d) e.hidden=true
    }
    if (!w.escape) this.dispatch(w)
    for (const e of this.units) {
      if (e.hidden || e.dead) continue
      const age=w.t-e.born
      const distance=hypot(e.x-p.x,e.z-p.z)
      if (e.spec.rotor) this.circle(w,e,dt,age)
      else if (e.spec.wing) {
        e.x+=e.vx*dt
        e.z+=e.vz*dt
        if (age>4.8 && distance>d*5) e.hidden=true
      } else if (e.kind==='ship') this.sail(w,e,dt,age)
      else this.ground(w,e,dt,distance,age)
      if (e.hidden) continue
      const range=distance/d
      const near=clamp(1-range/5.5,0,1)
      const weight=near*near*(3-2*near)*min(1,4*e.size/d,age*2.4)
      if (e.kit.flashA) mix.sirens=max(mix.sirens,weight)
      if (e.spec.rotor) mix.rotors=max(mix.rotors,weight)
      if (e.spec.wing || e.spec.heavy) mix.engines=max(mix.engines,weight)
      if (e.size>d*.044) this.signal(w,e,range)
      if (!e.spec.foot && w.t-e.lastTrail>.036) {
        e.lastTrail=w.t
        e.trail.push({x:e.x,y:e.y,z:e.z,t:w.t,ry:e.ry})
        if (e.trail.length>16) e.trail.shift()
      }
    }
  }
}
