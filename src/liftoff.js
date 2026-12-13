// The last beat and the camera pullback meet at separation. These times
// are seconds of active play, independent of the slowed physics clock.
export const separation=3.12
export const flightTime=5.4
export const escapeSize=.74

function ease(t,a,b) {
  const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return x*x*(3-2*x)
}

export function liftoff(t,diameter) {
  const elapsed=Math.min(flightTime, Math.max(0,t))
  const pull=ease(t,0,.83)*(1-ease(t,separation+.14,flightTime))
  const hold=ease(t,.08,separation-.35)*(1-ease(t,separation,separation+.81))
  const wave=ease(t,separation,separation+.35)*(1-ease(t,separation+.35,flightTime))
  const bend=.42*ease(t,0,separation)+.58*ease(t,separation,flightTime-.24)
  return {
    elapsed, diameter, hold, wave, pull, bend,
    speed:1-.86*pull-.095*hold,
    reveal:ease(t,separation-.16,flightTime-.16),
    // Lose contact as the character clears the surface. Incoming space
    // debris remains out of reach until it is fully visible.
    airborne:t>=.84
  }
}
