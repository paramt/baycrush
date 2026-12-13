import { Color } from 'three'

const { abs, min, max, sin, cos, hypot, atan2, PI } = Math
const clamp = (n,lo,hi) => max(lo,min(hi,n))
const ease = (lo,hi,n) => {
  const t=clamp((n-lo)/(hi-lo),0,1)
  return t*t*(3-2*t)
}
const follow = (rate,dt) => 1-Math.exp(-rate*dt)
const turn = (a,b,k) => a + atan2(sin(b-a),cos(b-a))*k
const tire = [0x232431,0x333745,0x42475a,0x53596b].map(c=>new Color(c))
const dust = [0xffe6ae,0xdec7a1,0xf4eccf,0xb6b5ad].map(c=>new Color(c))
const amber = new Color(0xffae36), white = new Color(0xfff5d1), red = new Color(0xff3026)

// The existing pedestrian circuit is a 72 by 56 m rectangle. Measure
// distance around it so a runner can round a corner without cutting through
// the buildings, even on the way back to their ordinary stroll.
function streetDistance(x,z,block) {
  const u=clamp(x-block.x,-36,36), v=clamp(z-block.z,-28,28)
  if (abs(u)-36>abs(v)-28) return u>0 ? 100+v : 228-v
  return v<0 ? u+36 : 164-u
}

function destination(a,s,block) {
  const t=(s+256)%256
  a.tx=block.x+(t<72?t-36:t<128?36:t<200?164-t:-36)
  a.tz=block.z+(t<72?-28:t<128?t-100:t<200?28:228-t)
}

export class Panic {
  birds=[]
  people=[]
  cars=[]
  marks=[]
  clouds=[]
  panicAt=0
  skidAt=0

  constructor(w) {
    // Leave the route controllers running. While a reaction is active, their
    // output is the moving destination to merge back into after the scare.
    let id=0
    for (const e of w.entities) {
      if (!e.react) continue
      if (e.react==='pigeon') {
        const seed=((this.birds.length+1)*.618034)%1
        this.birds.push({e,seed,folded:e.m,motion:null,next:0})
        continue
      }
      const driver=e.react==='parked'||e.react==='car'
      const seed=(++id*.618034)%1
      const dog=e.react==='dog'
      // Each character has a different sense of personal space and a
      // different time to notice danger. Dogs notice much smaller visitors.
      const actor={e, seed, next:0, motion:null, yaw:e.ry,
        notice:(driver ? 1.58 : dog ? .31 : .4)*(1+.36*seed),
        alarm:(driver ? 4.3 : dog ? 1.08 : 1.46)*(.86+.3*seed),
        reflex:(driver ? 6.8 : dog ? 9.3 : 6.2)*(1.18-.46*seed)}
      if (driver) this.cars.push(actor)
      else this.people.push(actor)
    }
  }

  step(w,dt) {
    if (dt<=0) return
    const d=w.player.d
    if (d<4.6) this.flock(w,dt)
    if (d>.31 && d<28) this.react(this.people,w,dt,min(23,2.1+3.36*d),false)
    if (d>1.58 && d<190) this.react(this.cars,w,dt,min(48,7+3.3*d),true)
    while (this.marks.length && this.marks[0].t<=w.t-1.65) this.marks.shift()
    while (this.clouds.length && this.clouds[0].t<=w.t-.38) this.clouds.shift()
  }

  flock(w,dt) {
    const p=w.player,d=p.d
    const range=min(2.4,.128+2.94*d)
    for (const bird of this.birds) {
      const {e,seed}=bird
      if (e.dead || e.hidden || d>e.max || w.t<bird.next) continue
      let a=bird.motion
      const dx=(a?.x ?? e.x)-p.x, dz=(a?.z ?? e.z)-p.z
      if (!a && (abs(dx)>range || abs(dz)>range)) continue
      const dist=hypot(dx,dz)
      // Let each bird register an approaching visitor at a slightly
      // different distance. The nearest birds lift off first.
      const closing=clamp((dx*p.vx+dz*p.vz)/(dist || 1),0,3.8)
      const near=1-ease(min(.68*d,.64*range),range*(.8+.2*seed),dist-closing*d*.12)
      if (!a) {
        if (near<.04 || dist<d*.5) continue
        a=bird.motion={x:e.x,z:e.z,ry:e.ry,fear:0}
      }
      a.fear+=(near-a.fear)*follow(near>a.fear ? 9+4*seed : 3.8,dt)
      const look=turn(e.ry,atan2(-dx,-dz),ease(.02,.43,a.fear))
      if (a.start===undefined) {
        a.x=e.x; a.z=e.z
        a.ry=turn(a.ry,look,follow(14,dt))
        if (a.fear>.26+.13*seed) {
          // One short escape, then land and watch. Even in mid-flight the
          // original bird is the pickup, with its normal collision radius.
          a.start=w.t
          a.floor=e.y
          a.bearing=atan2(dx,dz)+(seed-.5)*1.5
          a.distance=min(.95,.045+1.53*d)*(.84+.26*seed)
          a.height=min(.39,.035+.86*d)
          a.fromX=a.x; a.fromZ=a.z
        }
      } else {
        const t=(w.t-a.start)/(.69+.22*seed)
        if (t<1) {
          const travel=a.distance*ease(0,1,t), lift=4*t*(1-t)
          const beat=.5+.5*cos(t*PI*2*(4+seed))
          a.x=a.fromX+sin(a.bearing)*travel
          a.z=a.fromZ+cos(a.bearing)*travel
          a.ry=turn(a.ry,a.bearing,follow(18,dt))
          e.onGround=false
          e.y=a.floor+a.height*lift*(.88+.12*beat)
          if (e.wings) e.m=e.wings[Math.round(beat*(e.wings.length-1))]
        } else {
          e.m=bird.folded
          e.onGround=true
          const x=e.x-a.x,z=e.z-a.z, back=hypot(x,z)
          const safe=hypot(e.x-p.x,e.z-p.z)>.82*range
          const walk=safe ? ease(1,1.42,t)*(1-ease(.07,.28,a.fear)) : 0
          const step=min(1,walk*dt*.94/(back || 1))
          a.x+=x*step; a.z+=z*step
          const heading=turn(look,atan2(x,z),walk*ease(.04,.19,back))
          a.ry=turn(a.ry,heading,follow(10,dt))
          if (a.fear<.01 && back<.025) {
            bird.motion=null
            bird.next=w.t+.19
            continue
          }
        }
      }
      if (a.start===undefined && near<.01 && a.fear<.008) {
        bird.motion=null
        continue
      }
      e.x=a.x; e.z=a.z; e.ry=a.ry
    }
  }

  react(list,w,dt,range,driver) {
    const p=w.player, d=p.d
    const vx=p.vx*d, vz=p.vz*d
    for (const actor of list) {
      const {e,seed}=actor
      if (e.dead || d>e.max) { actor.motion=null; continue }
      if (actor.next>w.t || d<actor.notice) continue
      let a=actor.motion
      const x=a ? a.x : e.x, z=a ? a.z : e.z
      const dx=x-p.x, dz=z-p.z
      if (!a && (e.hidden || d>(driver?65:22) || abs(dx)>range || abs(dz)>range)) continue
      const dist=hypot(dx,dz)
      if (!a && (dist>=range || dist<.5*d)) continue
      // Use relative motion to anticipate a close pass. Someone walking
      // away hears a quieter warning than someone directly in the path.
      const cruise=e.cruise || 0
      const ux=vx-cruise*sin(actor.yaw), uz=vz-cruise*cos(actor.yaw)
      const approach=clamp((dx*ux+dz*uz)/(ux*ux+uz*uz+.001),0,driver?.35:.24)
      const projected=hypot(dx-ux*approach,dz-uz*approach)
      const near=1-ease(min(.68*d,.64*range),range*(.85+.15*seed),dist*.37+projected*.63)
      const scale=ease(actor.notice,actor.alarm,d)
      const urgency=near*scale*ease(0,range*.23,range-dist)*(.87+.13*ease(0,.18,approach))
      if (!a) {
        if (urgency<.012) continue
        a=actor.motion={
          x,z,ry:e.ry,homeX:x,homeZ:z,homeY:e.y,yaw:e.ry,age:0,
          fear:0,flight:0,speed:0,puffAt:0,side:seed<.5?-1:1
        }
        if (driver) {
          a.fx=sin(actor.yaw); a.fz=cos(actor.yaw)
          a.yaw=actor.yaw
          a.speed=cruise
          a.x-=cruise*dt*a.fx; a.z-=cruise*dt*a.fz
          a.slide=a.markAt=a.park=a.parkRate=0
          a.front=dx*a.fx+dz*a.fz<0
          a.dodge=dx*a.fz-dz*a.fx>0 ? 3.1 : -2.46
        }
      }
      a.age+=dt
      a.fear+=(urgency-a.fear)*follow(urgency>a.fear ? actor.reflex : 2.55,dt)
      // Interest first, then a physical response. A distant pass can
      // produce only a glance or a gentle tap on the brakes.
      a.calm=urgency<.006 && a.fear<.006
      a.look=ease(.015,.33,a.fear)
      const start=(driver?.17:.19)+.09*seed
      a.flight=ease(start,.68+.12*seed,a.fear)
      if (a.flight>.025 && a.fledAt===undefined) a.fledAt=a.age
      if (!a.startled && a.flight>.24) {
        a.startled=a.age
        const gate=driver?'skidAt':'panicAt'
        if (w.t>=this[gate]) {
          w.onEvent?.(driver?'skid':'panic',clamp(.24+.65*near*scale,.2,.94))
          this[gate]=w.t+(driver?.65:.79)
        }
      }
      const done=driver ? this.drive(actor,w,dt) : this.run(actor,w,dt,range)
      if (done) {
        actor.motion=null
        actor.next=w.t+.22+seed*.32
      }
    }
  }

  run({e,motion:a,seed},w,dt,range) {
    const p=w.player, dog=e.react==='dog'
    const tx=e.update?e.x:a.homeX, tz=e.update?e.z:a.homeZ
    const ty=e.update?e.y:a.homeY, yaw=e.update?e.ry:a.yaw
    const dx=a.x-p.x, dz=a.z-p.z
    const back=hypot(tx-a.x,tz-a.z)
    const watch=turn(yaw,atan2(-dx,-dz),a.look*(dog?.82:.61))
    const pace=min(dog?5.7:4.6,p.d*(dog?2.45:2.14)+.33)*(.92+.16*seed)
    let heading=watch
    if (a.fledAt===undefined) {
      // Stay on the original route during a glance, including its gait.
      a.x=tx; a.z=tz
    } else {
      const running=a.flight>.024
      // Check the route too. A stationary visitor waits at a safe
      // distance if the player is still standing on their picnic.
      const clear=hypot(tx-p.x,tz-p.z)>.79*range
      const returning=!running && (a.returning ? a.fear<.2 : a.fear<.14 && clear)
      a.returning=returning
      // Settle for a beat before heading home. Catch up to moving routes
      // along the sidewalk; never cut across the block to meet them.
      const speed=running ? pace*Math.sqrt(a.flight) :
        returning ? (dog?3.8:3.15)*(e.update ? 1 : min(1,back*2.8)) : 0
      a.speed+=(speed-a.speed)*follow(running?(dog?12:8):7,dt)
      const step=dt*a.speed
      if (e.sidewalk) {
        if (a.s===undefined) {
          a.s=streetDistance(a.x,a.z,e.sidewalk)
          destination(a,a.s+1.2,e.sidewalk)
          const ahead=hypot(a.tx-p.x,a.tz-p.z)
          destination(a,a.s-1.2,e.sidewalk)
          a.dir=ahead>hypot(a.tx-p.x,a.tz-p.z)?1:-1
        }
        const delta=(streetDistance(tx,tz,e.sidewalk)-a.s+384)%256-128
        a.s=(a.s+(returning ? clamp(delta,-step,step) : a.dir*step)+256)%256
        destination(a,a.s,e.sidewalk)
        if (returning && abs(delta)<1.3) { a.tx=tx; a.tz=tz }
      } else if (!returning) {
        const side=a.side*((dog?.34:.18)+.18*sin(a.age*4.2+seed*9))
        const bearing=atan2(dx,dz)+side
        a.tx=clamp(a.x+sin(bearing),-36.2,36.2)
        a.tz=clamp(a.z+cos(bearing),-27.3,27.3)
        // At an edge, continue along the park instead of running in place.
        if (hypot(a.tx-a.x,a.tz-a.z)<.15) {
          if (abs(dx)>abs(dz)) a.tz=clamp(a.z+a.side,-27.3,27.3)
          else a.tx=clamp(a.x+a.side,-36.2,36.2)
        }
      } else {
        a.tx=tx; a.tz=tz
      }
      const x=a.tx-a.x, z=a.tz-a.z, length=hypot(x,z)
      const amount=min(1,step/(length || 1))
      a.x+=x*amount; a.z+=z*amount
      const walk=ease(.05,.8,a.speed)*(returning ? ease(.08,.75,back) : 1)
      heading=turn(watch,atan2(x,z),walk)
      if (running && a.flight>.25 && a.puffAt<a.age) {
        a.puffAt=a.age+.21-.08*a.flight
        this.puff(w,a.x-.18*sin(a.ry),ty,a.z-.18*cos(a.ry),.12*a.flight,false)
      }
      if (returning && back<.044) {
        a.x=tx; a.z=tz
        a.fledAt=a.s=undefined
        a.speed=0
      }
    }
    const stride=w.t*(dog?17:13)+seed*11
    const leap=a.startled ? sin(PI*min(1,(a.age-a.startled)/.32)) : 0
    const effort=min(1,a.speed/pace)
    a.ry=turn(a.ry,heading,follow(dog?14:10,dt))
    e.x=a.x; e.z=a.z
    e.ry=a.ry+sin(stride)*.095*effort
    e.y=ty+e.scale*(.08*effort*abs(sin(stride))+.13*leap*a.look)
    if (a.fledAt===undefined && a.calm) {
      if (abs(sin((yaw-e.ry)*.5))>.06) return false
      e.x=tx; e.z=tz; e.y=ty; e.ry=yaw
      return true
    }
    return false
  }

  drive({e,motion:a,seed},w,dt) {
    const {fx,fz,age}=a
    const calm=a.calm
    const fled=a.fledAt===undefined ? 0 : age-a.fledAt
    if (e.react==='parked') {
      // Creep away from the curb, then ease back into the original space.
      // A damped spring keeps a second close pass continuous mid-return.
      if (a.flight>.025) a.peak=max(a.peak||0,a.flight)
      const goal=a.peak && (a.fear>.11 || fled<1) ? .18*a.peak+.82*ease(.035,.64,a.peak) : 0
      const rate=goal ? 3.6+seed*.7 : 2.55+seed*.3
      const delta=a.park-goal, impulse=a.parkRate+rate*delta
      const damping=Math.exp(-rate*dt)
      a.park=goal+(delta+impulse*dt)*damping
      a.parkRate=(a.parkRate-rate*impulse*dt)*damping
      const dist=(a.front?-1:1)*(6+seed*3.5)
      const along=dist*a.park, cross=-2.44*sin(PI*a.park)
      a.x=a.homeX+fx*along+fz*cross
      a.z=a.homeZ+fz*along-fx*cross
      const angle=-atan2(2.44*PI*cos(PI*a.park),abs(dist))*Math.sign(dist)
      a.ry=turn(a.ry,a.yaw+angle*max(0,sin(PI*a.park))**.6,follow(10,dt))
      a.braking=abs(a.parkRate)<.62 && a.look>.18
      if (calm && a.park<.001 && abs(a.parkRate)<.01) {
        e.x=a.homeX; e.z=a.homeZ; e.ry=a.yaw; e.y=a.homeY
        return true
      }
    } else {
      const dx=e.x-a.x, dz=e.z-a.z
      const error=dx*fx+dz*fz-e.cruise*dt
      const cross=dz*fx-dx*fz
      const wrapped=abs(error)>80
      // The normal route can wrap to the opposite side of the map. Allow
      // the visible car to clear the camera before resuming there.
      if (wrapped && hypot(a.x-w.player.x,a.z-w.player.z)>w.player.d*8) {
        e.ry=a.yaw
        return true
      }
      if (calm && abs(error)<.04 && abs(cross)<.03 && abs(a.slide)<.08) {
        e.ry=a.yaw
        return true
      }
      const cruise=e.cruise
      const catchUp=clamp(wrapped ? 0 : error*1.76,-6,6)
      // A car being followed pulls ahead briefly, then slows enough for
      // a player near its pickup threshold to catch it.
      const braking=a.front || fled>.48+seed*.24
      const change=(braking ? -.67 : .36)*a.flight-.13*a.look
      const target=cruise*(1+change)+catchUp*(1-.84*a.flight)
      a.braking=target<cruise*.83 || target<a.speed-1.8
      a.speed+=clamp((target-a.speed)*follow(6.2,dt),-24*dt,15*dt)
      const offset=a.dodge*(.08*a.look+.92*a.flight)
      const slide=clamp((offset-cross)*5.1,-6.3,6.3)
      a.slide+=(slide-a.slide)*follow(10,dt)
      a.x+=dt*(a.speed*fx+a.slide*fz)
      a.z+=dt*(a.speed*fz-a.slide*fx)
      a.ry=turn(a.ry,a.yaw+clamp(atan2(a.slide,a.speed),-.68,.68),follow(11,dt))
      e.y=w.height(a.x,a.z)
      e.hidden=e.y===w.groundY
    }
    e.x=a.x; e.z=a.z; e.ry=a.ry
    if (a.markAt<=age && !e.hidden && a.fledAt!==undefined) {
      a.markAt=age+.048
      this.skid(a,w,a.flight>.23 && (a.braking || abs(a.ry-a.yaw)>.13 || abs(a.parkRate)>.58))
    }
    return false
  }

  skid(a,w,paint) {
    const c=cos(a.ry), s=sin(a.ry)
    const x=a.x-s*1.37, z=a.z-c*1.37
    if (a.lastX!==undefined && paint) {
      for (const side of [-.92,.92]) {
        const x1=x+c*side, z1=z-s*side
        const dx=x1-(a.lastX+a.lastC*side), dz=z1-(a.lastZ-a.lastS*side)
        const length=hypot(dx,dz)
        if (length<.07 || length>2.6) continue
        if (this.marks.length>=156) this.marks.shift()
        this.marks.push({t:w.t,x:x1-dx*.5,z:z1-dz*.5,length:length+.04,c:dz/length,s:dx/length})
      }
      if (a.puffAt<a.age) {
        a.puffAt=a.age+.12
        this.puff(w,x+c*.88*a.side,w.height(x,z),z-s*.88*a.side,.34,true)
      }
    }
    a.lastX=x; a.lastZ=z; a.lastC=c; a.lastS=s
  }

  puff(w,x,y,z,size,smoke) {
    if (this.clouds.length>=92) this.clouds.shift()
    this.clouds.push({x,y,z,size,smoke,t:w.t})
  }

  draw(v,w,ground,motion=true) {
    const p=w.player, d=p.d
    if (d<.31 || d>82) return
    for (const mark of this.marks) {
      const t=(w.t-mark.t)/1.65, x=mark.x, z=mark.z
      if (w.terrain?.depth(x,z)>.05 || w.height(x,z)===w.groundY) continue
      const y=w.terrain?.floorAt(x,z,d) ?? w.height(x,z)
      v.cube((x-p.x)/d,(y-ground)/d+.003,(z-p.z)/d,.21*(1-t*.66)/d,.009,mark.length/d,tire[min(3,Math.floor(t*4))],mark.c,mark.s)
    }
    for (const cloud of this.clouds) {
      const t=(w.t-cloud.t)/.38, size=cloud.size/d*(1-t*t)
      const x=(cloud.x-p.x)/d, y=(cloud.y-ground+cloud.size*(.45+1.8*t))/d, z=(cloud.z-p.z)/d
      v.cube(x,y,z,size,size*.83,size,cloud.smoke?dust[3]:dust[1])
      v.cube(x-size*.85,y+size*.65,z+size*.5,size*.58,size*.7,size*.64,cloud.smoke?dust[2]:dust[0])
    }
    // A few physical flecks of light at the moment a visitor startles.
    if (motion && d<13) for (const {e,motion:a} of this.people) {
      if (!a?.startled || e.dead || e.hidden || a.age-a.startled>.42) continue
      const t=(a.age-a.startled)/.42, size=.098*sin(t*PI)*e.scale/d
      const sink=w.terrain?.depth(e.x,e.z)??0
      const y=(e.y+e.m.top*e.scale-ground-sink+.12+.25*t)/d
      for (let i=-1;i<=1;i++) {
        const angle=w.yaw+i*1.86
        const r=(.13+.28*t)/d
        v.cube((e.x-p.x)/d+sin(angle)*r,y+size*(1-abs(i)),(e.z-p.z)/d+cos(angle)*r,
          size,size*1.65,size,i===0?white:amber)
      }
    }
    if (d>=1.58 && d<26) for (const {e,motion:a} of this.cars) {
      if (!a || e.dead || e.hidden || a.look<.08) continue
      const c=cos(a.ry), s=sin(a.ry), y=e.y-ground+1-(w.terrain?.depth(e.x,e.z)??0)
      const lamp=a.look*(a.braking ? 1 : .73+.14*sin((motion?8:2)*a.age))
      for (const side of [-.67,.67]) {
        v.cube((e.x-p.x-2.31*s+side*c)/d,y/d,(e.z-p.z-2.31*c-side*s)/d,
          .59*lamp/d,.34*lamp/d,.18*lamp/d,a.braking?red:amber,c,s)
      }
    }
  }
}
