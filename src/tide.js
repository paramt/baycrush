// A sparse, sea-level flood fill. Track only newly opened ground and
// connected cuts. An inland hole stays dry until an inlet reaches it.
const {floor,max,min}=Math
const sides=[[1,0],[0,-1],[-1,0],[0,1]]

export class Tide {
  beds=new Map()
  changed=new Set()
  moving=new Set()
  removed=new Map()
  constructor(terrain) {
    this.ground=terrain
  }
  // Cache the land mask once per invalidated chunk. A whole district can
  // drop in one tick. Wait for the last building and road to leave before
  // deciding where the new channel is open.
  cleared(id,chunk) {
    if (!this.removed.has(id)) this.removed.set(id,chunk)
  }
  open(i,j,depth,hole=false) {
    const k=this.ground.cellKey(i,j)
    let b=this.beds.get(k)
    if (b) {
      if (hole) b.hole=true
      b.depth=max(b.depth,depth)
      return b
    }
    b={i,j,depth,hole,fill:0,k}
    this.beds.set(k,b)
    this.changed.add(b)
    return b
  }
  rescale(ratio) {
    const old=this.beds
    this.beds=new Map()
    this.changed.clear()
    this.moving.clear()
    this.removed.clear()
    for(const b of old.values()) {
      const i=floor(b.i/ratio),j=floor(b.j/ratio)
      const depth=floor(b.depth/ratio)
      if(!depth && !b.hole)continue
      const next=this.open(i,j,max(1,depth),b.hole)
      next.fill=max(b.fill,next.fill)
      next.check=true
    }
  }
  step(w) {
    const g=this.ground,d=w.player.d,t=w.t
    for(const tile of this.removed.values()) {
      const n=Math.sqrt(tile.kinds.length)
      const current=g.chunk(tile.i/n,tile.j/n,d)
      for(let k=0;k<n*n;k++) {
        if(tile.kinds[k]==='water'||current.kinds[k]!=='water')continue
        const i=tile.i+k%n,j=tile.j+floor(k/n)
        g.cuts.delete(g.cellKey(i,j))
        this.open(i,j,1.65,true)
      }
    }
    this.removed.clear()
    if (!this.changed.size && !this.moving.size) return
    for (const b of this.changed) {
      const {i,j,k}=b
      if(b.check) {
        b.check=false
        const water=g.baseWater(i,j,d)
        const cut=g.cuts.get(k)
        if (!water && (!cut || g.surfaceAt((i+.5)*g.pitch,(j+.5)*g.pitch,d)-cut.depth*g.pitch>g.sea)) {
          this.beds.delete(k)
          continue
        }
        b.hole=water
      }
      if (b.start!==undefined) continue
      if (!b.fill) {
        let source=false
        for (const [u,v] of sides) {
          const other=this.beds.get(g.cellKey(i+u,j+v))
          if(other ? other.fill>=.065 : g.baseWater(i+u,j+v,d)) { source=true;break }
        }
        if (!source) continue
      }
      b.start=t-b.fill*.34
      this.moving.add(b)
    }
    this.changed.clear()
    for(const b of this.moving) {
      b.fill=min(1,(t-b.start)/.34)
      if(!b.spread && b.fill>=.065) {
        b.spread=true
        for(const [u,v] of sides){
          const neighbour=this.beds.get(g.cellKey(b.i+u,b.j+v))
          if(neighbour && neighbour.start===undefined)this.changed.add(neighbour)
        }
      }
      if(b.fill>=1){
        this.moving.delete(b)
        if(b.hole)this.beds.delete(b.k)
      }
    }
  }
}
