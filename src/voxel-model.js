// Convert the model's constructive boxes into an actual solid voxel field.
// Work in model units. Translation, yaw and uniform scale belong to the entity.
// The renderer and the fracture effect can share the same immutable solids.
const cache = new WeakMap()
const { min, max, abs, round, floor, ceil } = Math

function describe(m) {
  let left=Infinity, right=-Infinity, bottom=Infinity, top=-Infinity, back=Infinity, front=-Infinity
  for (const p of m.parts) {
    const c=abs(p.cs), s=abs(p.sn)
    const w=(c*p.a+s*p.c)/2, d=(s*p.a+c*p.c)/2
    left=min(left,p.x-w); right=max(right,p.x+w)
    back=min(back,p.z-d); front=max(front,p.z+d)
    bottom=min(bottom,p.y-p.b/2); top=max(top,p.y+p.b/2)
  }
  const long=max(right-left,top-bottom,front-back)
  const short=min(right-left,top-bottom,front-back)
  return {left,back,bottom,long,short}
}

// The only boundaries worth storing are those where a material can change.
// A uniform 64³ cube occupies a single cell in this compressed grid. All
// boundary coordinates are still integers in the same cubic voxel lattice.
function axis(n, origin) {
  return {index:new Uint16Array(n+6), edge:[], origin}
}
function compress({index,edge}) {
  for (let i=0;i<index.length;i++) {
    if (!index[i]) continue
    index[i]=edge.length
    edge.push(i)
  }
  return edge.length-1
}

function tone(rgb, delta) {
  const channel = v => min(255,max(0,(v & 255)+delta))
  return (channel(rgb>>16)<<16) | (channel(rgb>>8)<<8) | channel(rgb)
}

function rasterize(m, bounds, n, marks) {
  const pitch=bounds.long/n
  // Center a column of cells under the model's vertical axis, and an edge
  // at ground level. This keeps narrow posts centered and feet on the floor.
  const X=axis(n,floor(bounds.left/pitch)-1.5)
  const Y=axis(n,floor(bounds.bottom/pitch)-2)
  const Z=axis(n,floor(bounds.back/pitch)-1.5)
  const spans=[]
  function write(x0,x1,y0,y1,z0,z1,rgb) {
    X.index[x0]=X.index[x1]=1
    Y.index[y0]=Y.index[y1]=1
    Z.index[z0]=Z.index[z1]=1
    spans.push(x0,x1,y0,y1,z0,z1,rgb+1) // zero is air, including beside black solids
  }

  // A few small, muted patches in the material itself. They replace surface
  // cells, so there are no decals, coplanar faces or extra floating chips.
  function grain(x0,x1,y0,y1,z0,z1,rgb) {
    const width=x1-x0, depth=z1-z0, height=y1-y0
    const wall=height>depth*1.5, length=wall ? height : depth
    if (width<4 || length<4) return
    const count=min(marks,floor(18*width*length/(n*n)))
    let state=rgb^Math.imul(x0+z1*271+y0*37,0x9e3779b9)
    for (let i=0;i<count;i++) {
      state=(Math.imul(state,1664525)+1013904223)>>>0
      const a=1+(state&3)%min(4,ceil(width*.09))
      const b=1+((state>>3)&3)%min(4,ceil(length*.08))
      const x=x0+((state>>>6)&511)%(width-a+1)
      const t=((state>>>15)&511)%(length-b+1)
      const c=tone(rgb,(state>>>31 ? 1 : -1)*(7+((state>>>24)&3)))
      if (wall) write(x,x+a,y0+t,y0+t+b,z1-1,z1,c)
      else write(x,x+a,y1-1,y1,z0+t,z0+t+b,c)
      marks--
    }
  }

  for (const p of m.parts) {
    const x=p.x/pitch-X.origin, y=p.y/pitch-Y.origin, z=p.z/pitch-Z.origin
    const a=p.a/(2*pitch), b=p.b/(2*pitch), c=p.c/(2*pitch)
    const co=p.cs, si=p.sn
    const w=abs(co)*a+abs(si)*c, d=abs(si)*a+abs(co)*c
    // Give thin features such as trim, seeds and glass at least one cell.
    const y0=min(round(y-b),floor(y)), y1=max(round(y+b),floor(y)+1)
    const z0=min(round(z-d),floor(z)), z1=max(round(z+d),floor(z)+1)
    const color=typeof p.color==='number' ? p.color : parseInt(p.color.slice(1),16)
    if (abs(si)<1e-6 || abs(co)<1e-6) {
      const x0=min(round(x-w),floor(x)), x1=max(round(x+w),floor(x)+1)
      write(x0,x1,y0,y1,z0,z1,color)
      if (marks) grain(x0,x1,y0,y1,z0,z1,color)
      continue
    }

    // Intersect each horizontal row with both pairs of local box faces.
    // Thin diagonal beams need enough width to stay connected at corners.
    const halfA=max(a,.5*(abs(co)+abs(si))), halfC=max(c,.5*(abs(co)+abs(si)))
    const da=halfA/abs(co), dc=halfC/abs(si)
    for(let k=z0;k<z1;k++) {
      const dz=k+.5-z
      const xa=x+dz*si/co, xc=x-dz*co/si
      const lo=max(xa-da,xc-dc), hi=min(xa+da,xc+dc)
      if(hi<=lo) continue
      const center=floor((hi+lo)*.5)
      write(min(round(lo),center),max(round(hi),center+1),y0,y1,k,k+1,color)
    }
  }

  const nx=compress(X), ny=compress(Y), nz=compress(Z)
  const plane=nx*nz
  const cells=new Uint32Array(plane*ny)
  // Later detail boxes paint over the previous layer, just like the recipes.
  for(let k=0;k<spans.length;k+=7) {
    const x0=X.index[spans[k]], x1=X.index[spans[k+1]]
    const y0=Y.index[spans[k+2]], y1=Y.index[spans[k+3]]
    const z0=Z.index[spans[k+4]], z1=Z.index[spans[k+5]]
    for(let y=y0;y<y1;y++) for(let z=z0;z<z1;z++){
      const at=y*plane+z*nx
      cells.fill(spans[k+6],at+x0,at+x1)
    }
  }

  // Greedy 3D merging keeps the solid interior for fracture, unlike a
  // surface-only mesh. Each occupied voxel belongs to exactly one cuboid.
  const parts=[]
  for (let y=0;y<ny;y++) for(let z=0;z<nz;z++) {
    const base=y*plane+z*nx
    for (let x=0;x<nx;) {
      const color=cells[base+x]
      if (!color) { x++; continue }
      let x1=x+1, z1=z+1, y1=y+1
      while(x1<nx && cells[base+x1]===color) x1++
      rows: for (;z1<nz;z1++){
        const at=y*plane+z1*nx
        for(let i=x;i<x1;i++) if(cells[at+i]!==color) break rows
      }
      layers: for(;y1<ny;y1++){
        for(let k=z;k<z1;k++){
          const at=y1*plane+k*nx
          for(let i=x;i<x1;i++) if(cells[at+i]!==color) break layers
        }
      }
      for(let j=y;j<y1;j++) for(let k=z;k<z1;k++){
        const at=j*plane+k*nx
        cells.fill(0,at+x,at+x1)
      }
      parts.push({
        x:((X.edge[x]+X.edge[x1])*.5+X.origin)*pitch,
        y:((Y.edge[y]+Y.edge[y1])*.5+Y.origin)*pitch,
        z:((Z.edge[z]+Z.edge[z1])*.5+Z.origin)*pitch,
        a:(X.edge[x1]-X.edge[x])*pitch,
        b:(Y.edge[y1]-Y.edge[y])*pitch,
        c:(Z.edge[z1]-Z.edge[z])*pitch,
        color:color-1,cs:1,sn:0,
      })
      x=x1
    }
  }
  return {parts,pitch,extent:m.extent+pitch,top:m.top+pitch,bottom:m.bottom-pitch}
}

// A handful of stable resolutions avoids remeshing as the camera glides.
// Already voxelized planetary shells retain their native lattice, and distant
// props fall back to their source cuboids below useful screen resolution.
export function voxelModel(m,pixels) {
  let item=cache.get(m)
  if(!item) {
    const p=m.parts[0]
    const native=m.lattice || m.parts.length>300 && p.a===p.b && p.b===p.c
      && m.parts[1].a===p.a && m.parts[2].a===p.a
    const diameter=max(2*m.extent,m.top-m.bottom)
    const pitch=m.lattice ? .01 : native ? p.a : diameter/16
    item={native,raw:{parts:m.parts,extent:m.extent,top:m.top,bottom:m.bottom,pitch},levels:[]}
    cache.set(m,item)
  }
  if (item.native || pixels<30 || !m.parts.length) return item.raw
  // Smaller increments keep the silhouette steady as individual voxels
  // approach screen resolution. Retain the same grid on detailed facades.
  const level=min(9,floor(Math.log2(pixels/30)*3))
  if (item.levels[level]) return item.levels[level]
  const b=item.bounds ??= describe(m)
  let n=[17,21,25,29,33,39,45,51,57,63][level]
  // Dense architectural detail and very slender suspension bridges need a
  // finer minimum lattice even when the whole model is small on screen.
  if (m.parts.length>=70) n=max(n,61)
  if (m.parts.length>=300 && b.short*9<b.long) n=195
  const marks=[0,1,1,2,3,5,6,8,10,12][level]
  return item.levels[level]=rasterize(m,b,n,marks)
}
