// The ground camera works in player diameters. Dispatch uses the widest
// moving shot, including the extra distance on portrait screens.
export const fov=33
export const tilt=yaw=>.955-.27*yaw
export const viewportScale=aspect=>Math.max(1,.88/aspect**.72)
export const streetSpan=6.65
export const speedZoom=speed=>1+speed*.072

export function outsideStreetView(w,aspect,radius) {
  const {x,z,d}=w.player, floor=w.height(x,z)
  const c=Math.cos(w.yaw), s=Math.sin(w.yaw)
  const ca=Math.cos(tilt(w.yaw)), sa=Math.sin(tilt(w.yaw))
  const lens=Math.tan(fov*Math.PI/360)
  const half=streetSpan*viewportScale(aspect)*speedZoom(1)/2
  // Pad the whole vehicle for shake, ground smoothing and a frame of
  // travel. Measure the sphere against the sloping perspective planes.
  const pad=radius/d+.74
  return (u,v,h)=>{
    const dx=(u-x)/d,dz=(v-z)/d,y=(h-floor)/d-.32
    const across=dx*c+dz*s,along=dz*c-dx*s
    const extent=half-lens*(y*sa+along*ca)
    return Math.abs(across)>aspect*extent+pad*Math.hypot(1,aspect*lens) ||
      Math.abs(y*ca-along*sa)>extent+pad*Math.hypot(1,lens)
  }
}
