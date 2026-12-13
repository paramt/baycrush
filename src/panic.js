import { Color } from 'three'

const { abs, min, max, sin, cos, hypot, atan2, PI } = Math
const clamp = (n,lo,hi) => max(lo,min(hi,n))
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
      const driver=e.react==='parked'||e.react==='car'
      const actor={e, next:0, motion:null, seed:(++id*.618034)%1}
      if (driver) this.cars.push(actor)
      else this.people.push(actor)
    }
  }

  step(w,dt) {
    if (dt<=0) return
    const d=w.player.d
    if (d>=.58 && d<28) this.react(this.people,w,dt,min(19,1.18+2.6*d),false)
    if (d>=2.4 && d<190) this.react(this.cars,w,dt,d<65 ? min(38,5+2.58*d) : 0,true)
    while (this.marks.length && this.marks[0].t<=w.t-1.65) this.marks.shift()
    while (this.clouds.length && this.clouds[0].t<=w.t-.38) this.clouds.shift()
  }

  react(list,w,dt,range,driver) {
    const p=w.player
    for (const actor of list) {
      const {e,seed}=actor
      if (e.dead || p.d>e.max) { actor.motion=null; continue }
      if (actor.next>w.t) continue
      let a=actor.motion
      if (!a) {
        if (!range || e.hidden || abs(e.x-p.x)>range || abs(e.z-p.z)>range) continue
        const dx=e.x-p.x, dz=e.z-p.z, distance=hypot(dx,dz)
        if (distance>=range || distance<.48*p.d) continue
        a=actor.motion={
          x:e.x, z:e.z, ry:e.ry, homeX:e.x, homeZ:e.z, homeY:e.y, yaw:e.ry,
          age:0, puffAt:0, side:seed<.5?-1:1,
        }
        const volume=clamp(1.24-distance/range,.26,1)
        if (driver) {
          a.fx=sin(e.ry); a.fz=cos(e.ry)
          a.speed=e.cruise || 0
          a.slide=0
          a.front=dx*a.fx+dz*a.fz<0
          a.dodge=dx*a.fz-dz*a.fx>0 ? 3.1 : -2.46
          a.markAt=0
          a.braking=false
          if (w.t>=this.skidAt) {
            w.onEvent?.('skid',volume)
            this.skidAt=w.t+.36
          }
        } else {
          if (e.sidewalk) {
            a.s=streetDistance(e.x,e.z,e.sidewalk)
            destination(a,a.s+1.2,e.sidewalk)
            const ahead=hypot(a.tx-p.x,a.tz-p.z)
            destination(a,a.s-1.2,e.sidewalk)
            a.dir=ahead>hypot(a.tx-p.x,a.tz-p.z)?1:-1
          }
          if (w.t>=this.panicAt) {
            w.onEvent?.('panic',volume)
            this.panicAt=w.t+.48
          }
        }
      }
      a.age+=dt
      const done=driver ? this.drive(actor,w,dt) : this.run(actor,w,dt,range)
      if (done) {
        actor.motion=null
        actor.next=e.react==='parked' ? Infinity : w.t+1.8
      }
    }
  }

  run({e,motion:a,seed},w,dt,range) {
    const p=w.player, dog=e.react==='dog'
    const dx=a.x-p.x, dz=a.z-p.z, dist=hypot(dx,dz)
    const running=a.age<1.45+seed*.57 && (a.age<.72 || dist<range*1.23)
    const speed=running
      ? min(dog?5.9:4.7,dog ? 2.32*p.d+.18 : 2.24*p.d+.35)*(.94+.12*seed)
      : dog?3.7:2.9
    let step=speed*dt
    const tx=e.update?e.x:a.homeX, tz=e.update?e.z:a.homeZ
    if (!running && hypot(tx-a.x,tz-a.z)<step+.022) {
      if (!e.update) { e.x=tx; e.z=tz; e.y=a.homeY; e.ry=a.yaw }
      return true
    }

    if (e.sidewalk) {
      if (running) a.s+=a.dir*step
      else {
        const target=streetDistance(tx,tz,e.sidewalk)
        const delta=(target-a.s+384)%256-128
        a.s+=clamp(delta,-step,step)
      }
      a.s=(a.s+256)%256
      destination(a,a.s,e.sidewalk)
      if (!running && hypot(tx-a.tx,tz-a.tz)<1.5) { a.tx=tx; a.tz=tz }
    } else if (running) {
      const heading=atan2(dx,dz)+a.side*(.18+.19*sin(a.age*4.2+seed*9))
      a.tx=clamp(a.x+sin(heading),-36.2,36.2)
      a.tz=clamp(a.z+cos(heading),-27.3,27.3)
    } else {
      a.tx=tx; a.tz=tz
    }
    const x=a.tx-a.x, z=a.tz-a.z
    step=min(1,step/(hypot(x,z)||1))
    a.x+=x*step; a.z+=z*step
    const stride=w.t*(running?14:7)+seed*11
    a.ry=turn(a.ry,atan2(x,z),1-Math.exp(-dt*16))
    e.x=a.x; e.z=a.z
    e.ry=a.ry+sin(stride)*.13
    e.y=w.height(e.x,e.z)+(e.sidewalk ? .12 : 0)+e.scale*(
      (running ? .105 : .046)*abs(sin(stride)) + .19*sin(PI*min(1,a.age/.28)))
    if (running && a.puffAt<a.age) {
      a.puffAt=a.age+.14
      this.puff(w,e.x-.18*sin(a.ry),e.y,e.z-.18*cos(a.ry),.12,false)
    }
    return false
  }

  drive({e,motion:a,seed},w,dt) {
    const {fx,fz,age}=a
    if (e.react==='parked') {
      // Pull out, then settle into a space on the same curb. Reverse when
      // the player is in front. Limit travel to the original block.
      const t=min(1,age/1.62), dist=(a.front?-1:1)*(7+seed*4)
      const u=.5-.5*cos(t*PI), along=dist*u, cross=-2.7*sin(PI*u)
      a.x=a.homeX+fx*along+fz*cross
      a.z=a.homeZ+fz*along-fx*cross
      a.ry=a.yaw-atan2(2.7*PI*cos(PI*u),abs(dist))*Math.sign(dist)*sin(PI*t)**.55
      a.braking=t>.68
      if (t===1) {
        e.x=a.x; e.z=a.z; e.ry=a.yaw; e.y=a.homeY
        return true
      }
    } else {
      const dx=e.x-a.x, dz=e.z-a.z
      const error=dx*fx+dz*fz-e.cruise*dt
      const cross=dz*fx-dx*fz
      const wrapped=abs(error)>80
      // A route wrap may move the baseline to the far end of the map.
      // Continue past the junction until that merge is safely off screen.
      if (wrapped && hypot(a.x-w.player.x,a.z-w.player.z)>w.player.d*8) return true
      // Drivers initially punch the accelerator when chased. Brake after
      // the swerve so even the fastest car can be caught at its threshold.
      const p=w.player, px=a.x-p.x, pz=a.z-p.z
      const pursued=!a.front && age>.51 && age<2.22 && p.d>=e.size &&
        px*fx+pz*fz>0 && hypot(px,pz)<5+p.d*3.6
      if (!pursued && age>1.2 && abs(error)<.11 && abs(cross)<.08) return true
      a.braking=(age<.44 && a.front) || pursued
      let target=e.cruise+clamp(wrapped ? 0 : error*2,-6,6)
      if (pursued) target=e.cruise*.28
      else if (age<.44) target=e.cruise*(a.front ? .13 : 1.34)
      else if (age<1.02) target=e.cruise*(a.front ? 1.21 : .69)
      a.speed+=clamp(target-a.speed,-37*dt,22*dt)
      const offset=age<.74 ? a.dodge : 0
      const slide=clamp((offset-cross)*5,-7.7,7.7)
      a.slide+=(slide-a.slide)*(1-Math.exp(-dt*12))
      a.x+=dt*(a.speed*fx+a.slide*fz)
      a.z+=dt*(a.speed*fz-a.slide*fx)
      a.ry=a.yaw+clamp(atan2(a.slide,a.speed),-.78,.78)
      e.y=w.height(a.x,a.z)
      e.hidden=e.y===w.groundY
    }
    e.x=a.x; e.z=a.z; e.ry=a.ry
    if (a.markAt<=age && age<1.34 && !e.hidden) {
      a.markAt=age+.052
      this.skid(a,w,age<.58 || a.braking || abs(a.ry-a.yaw)>.22)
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

  draw(v,w,ground) {
    const p=w.player, d=p.d
    if (d<.58 || d>82) return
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
    if (d<13) for (const {e,motion:a} of this.people) {
      if (!a || e.dead || e.hidden || a.age>.39) continue
      const t=a.age/.39, size=(.075+.042*sin(t*PI))*(1-t*t)*e.scale/d
      const sink=w.terrain?.depth(e.x,e.z)??0
      const y=(e.y+e.m.top*e.scale-ground-sink+.12+.25*t)/d
      for (let i=-1;i<=1;i++) {
        const angle=w.yaw+i*1.86
        const r=(.13+.28*t)/d
        v.cube((e.x-p.x)/d+sin(angle)*r,y+size*(1-abs(i)),(e.z-p.z)/d+cos(angle)*r,
          size,size*1.65,size,i===0?white:amber)
      }
    }
    if (d>=2.4 && d<26) for (const {e,motion:a} of this.cars) {
      if (!a || e.dead || e.hidden || !(a.braking || a.age<.42)) continue
      const c=cos(a.ry), s=sin(a.ry), y=e.y-ground+1-(w.terrain?.depth(e.x,e.z)??0)
      for (const side of [-.67,.67]) {
        v.cube((e.x-p.x-2.31*s+side*c)/d,y/d,(e.z-p.z-2.31*c-side*s)/d,
          .6/d,.38/d,.18/d,a.braking?red:amber,c,s)
      }
    }
  }
}
