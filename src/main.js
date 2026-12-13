import { clamp, sizeText } from './world.js'
import { View } from './view.js'
import { Sound } from './sound.js'
import { stages, atScale, locationName } from './stages.js'
import { icon } from './icons.js'
import { logo } from './logo.js'
import { Bay } from './bay.js'

const $ = selector => document.querySelector(selector)
const ui = {
  menu: $('#menu'), hud: $('#hud'), overlay: $('#overlay'), dialog: $('.dialog'),
  sound: $('[data-action=mute]'), pause: $('[data-action=pause]'), settings: $('[data-action=settings]'),
  world: $('#world'), size: $('#size'), growth: $('#growth'), level: $('#level'),
  pickup: $('#pickup'), tips: $('#tips'), wash: $('#wash'), banner: $('#banner'), stick: $('#stick'),
  radio: $('#radio'), sender: $('#sender'), message: $('#message')
}
const settings = {music:63, effects:78, muted:false, motion:!matchMedia('(prefers-reduced-motion)').matches}
try { Object.assign(settings,JSON.parse(localStorage.getItem('baycrush-prefs'))) } catch {}
const sound = new Sound(settings)
function syncSettings() {
  const label = settings.muted ? 'Unmute audio' : 'Mute audio'
  ui.sound.innerHTML = icon(settings.muted?'muted':'sound')
  ui.sound.setAttribute('aria-label',label)
  ui.sound.title = label+' (M)'
  lastBayFrame = -Infinity
  sound.levels()
  if (view) view.motion = settings.motion
  try { localStorage.setItem('baycrush-prefs',JSON.stringify(settings)) } catch {}
}
for (const i of document.querySelectorAll('i[data-icon]')) i.innerHTML = icon(i.dataset.icon)
$('h1').innerHTML = logo()
let bay, lastBayFrame = -Infinity
try {
  bay = new Bay($('.cover'))
} catch (error) {
  // Keep menu controls accessible for the graphics help dialog.
  console.error(error)
}
function drawBay(now) {
  if (!bay || ui.menu.hidden || document.hidden) return
  const animate = settings.motion && !dialog
  if (lastBayFrame !== -Infinity && (!animate || now-lastBayFrame<40)) return
  lastBayFrame=now
  bay.draw(now*.001,settings.motion)
}

let world, view, phase, time, total, transition, lastPop, lastSize, previousFrame
let playing = false, dialog = '', fromPause = false, canContinue = false
syncSettings()
const keys = new Set()
let pointer = null

function stopInput() {
  keys.clear()
  pointer = null
  ui.stick.hidden = true
}

function setRunning(active) {
  playing = active
  stopInput()
  previousFrame = performance.now()
  sound.play(active)
}

function showMenu(visible) {
  $('.tools').hidden = false
  ui.menu.hidden = ui.settings.hidden = !visible
  if (visible) lastBayFrame = -Infinity
  ui.hud.hidden = ui.pause.hidden = visible
  ui.world.hidden = visible
  for (const animation of ui.wash.getAnimations()) animation.cancel()
}

function sizeHUD() {
  const d = world.player.d
  const label = sizeText(d)
  if (label!==lastSize) ui.size.textContent = lastSize = label
  if (phase===0 && d>=4 && sound.phase===0) {
    announce(locationName(world,phase))
    sound.phase = 1
    sound.chime()
  }
  // Avoid flickering between nearby names along a winding shoreline.
  const place=locationName(world,phase)
  if (place!==candidate) {
    candidate=place
    candidateSince=world.t
  } else if (world.t-candidateSince>.7 && ui.level.textContent!==place) {
    ui.level.innerHTML=icon('pin')+place
  }
  const start = stages[phase][1]
  const percent = clamp(Math.log(d/start)/Math.log(world.end/start),0,1)*100
  ui.growth.style.width = percent+'%'
  const call = world.response?.chatter
  const age = call ? world.t-call.start : Infinity
  ui.radio.hidden = age>3.5 || world.finished
  if (!ui.radio.hidden) {
    if (ui.message.textContent!==call.line) {
      ui.sender.textContent = call.from
      ui.message.textContent = call.line
    }
    ui.radio.style.opacity = Math.min(1,age*9,(3.5-age)*4)
  }
}

function eat(e,group) {
  total++
  if (world.player.d>e.max) return
  view.eat(e,world,group)
  const ratio = e.size/world.player.d
  if (ratio>.12) sound.bite(ratio)
  if (e.signature) sound.chime()
  if (!e.goal && !e.signature && (world.t-lastPop < .42 || ratio<.3)) return
  lastPop = world.t
  ui.pickup.textContent = e.name
  for (const a of ui.pickup.getAnimations()) a.cancel()
  ui.pickup.animate([
    {opacity:.8,transform:'translate(-50%, 0) scale(.8)'},
    {opacity:1,transform:'translate(-50%, -22%) scale(1.04)',offset:.18},
    {opacity:1,transform:'translate(-50%, -35%)',offset:.64},
    {opacity:0,transform:'translate(-50%, -68%)'}
  ],{duration:e.goal?1400:720,easing:'ease-out'})
}

function enter(stage,previous) {
  phase = stage
  world = atScale(stage,previous)
  world.onEat = eat
  world.onEvent = (type,volume)=>sound.event(type,volume)
  sound.react(world.player.d,world.response.audio)
  view.enter(world)
  view.motion = settings.motion
  sound.phase = phase===0 ? 0 : phase+1
  transition = 0
  lastPop = -2
  lastSize = ''
  ui.tips.style.opacity = phase===0?1:0
  announce(stages[stage][3],phase>0)
  sizeHUD()
  view.render(world,0)
}

// Keep input live through changes of scale. The outgoing frame dissolves
// over the new detail level while the character continues moving.
function zoomOut() {
  if (settings.motion) {
    const {wash,world:canvas}=ui
    wash.width=canvas.width
    wash.height=canvas.height
    wash.getContext('2d').drawImage(canvas,0,0)
  }
  enter(phase+1,world)
  if (settings.motion) ui.wash.animate([
    {opacity:1,transform:'scale(1)'},
    {opacity:0,transform:'scale(.82)'}
  ],{duration:460,easing:'ease-out'})
  previousFrame=performance.now()
}

let candidate, candidateSince
function announce(title,banner=true) {
  candidate=title
  candidateSince=world.t
  ui.level.innerHTML = icon('pin')+title
  ui.banner.hidden = true
  if (banner) {
    ui.level.animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],{duration:2000})
    ui.banner.hidden = false
    ui.banner.textContent = title
    ui.banner.animate([{opacity:0},{opacity:1,offset:.22},{opacity:1,offset:.72},{opacity:0}],
      {duration:1850,fill:'forwards'})
  }
}

function play() {
  closeDialog()
  try {
    view ??= new View(ui.world)
  } catch (e) {
    console.error(e)
    showDialog('graphics')
    return
  }
  canContinue = true
  showMenu(false)
  time = total = 0
  enter(0)
  setRunning(true)
  sound.play(true,true)
  if (settings.motion) ui.world.animate([{opacity:.3,transform:'scale(1.14)'},{opacity:1,transform:'scale(1)'}],{duration:430,easing:'ease-out'})
}

function movement() {
  let x = 0, z = 0
  for (const key of keys) {
    if (key==='KeyW'||key==='ArrowUp') z--
    if (key==='KeyS'||key==='ArrowDown') z++
    if (key==='KeyA'||key==='ArrowLeft') x--
    if (key==='KeyD'||key==='ArrowRight') x++
  }
  if (!x && !z && pointer) return [pointer.x,pointer.z]
  return [x,z]
}

function frame(now) {
  requestAnimationFrame(frame)
  if (!ui.menu.hidden) drawBay(now)
  if (dialog==='won' && settings.motion) {
    view.render(world,Math.min(.08,(now-previousFrame)*.001),1)
    previousFrame = now
  }
  if (!playing) return
  const dt = clamp((now-previousFrame)*.001,0,.09)
  previousFrame = now
  if (world.finished && phase===stages.length-1) {
    const t = Math.min(1,(transition+=dt)/2.16)
    if (t>.55) {
      ui.hud.hidden = $('.tools').hidden = true
    }
    view.render(world,dt,settings.motion?t:t>=1?1:0)
    if (t>=1) {
      canContinue = false
      showDialog('won')
    }
    return
  }
  const [u,v] = movement()
  const c = Math.cos(world.yaw), s = Math.sin(world.yaw)
  const dx = u*c-v*s, dz = u*s+v*c
  if (world.started) time += dt
  // Bound displacement per step to keep collision detection reliable even
  // on slower devices or a heavily loaded city frame.
  const substeps = Math.max(1, Math.ceil(dt*36))
  if (world.terrain) world.terrain.dug = 0
  for (let j=0;j<substeps;j++) world.step(dx,dz,dt/substeps)
  sound.react(world.player.d,world.response.audio)
  if (world.terrain?.dug) sound.erode(world.terrain.kind, Math.min(1, Math.hypot(dx,dz)))
  if (world.started && phase===0) ui.tips.style.opacity = 0
  sizeHUD()
  view.render(world,dt)
  if (world.finished) {
    sound.chime()
    if (phase<stages.length-1) zoomOut()
  }
}

const button = (action,label,glyph,primary=false) => '<button data-action="'+action+'" class="pixel '+(primary?'primary':'secondary')+'">'+icon(glyph)+label+'</button>'
const minor = (action,label) => '<button data-action="'+action+'" class="fine">'+label+'</button>'
const elapsed = () => Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0')
const score = () => '<div class="score"><div>'+total.toLocaleString('en-US')+'<span>Eaten</span></div><div>'+elapsed()+'<span>Play time</span></div></div>'
function showDialog(type) {
  if (!dialog) fromPause = playing
  setRunning(false)
  dialog = type
  let title, body, close = true
  if (type==='help') {
    title = 'How to play'
    body = '<div class="keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> &nbsp; or &nbsp; <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd></div>'+
      '<p>Move with the keys, hold the mouse button to steer, or drag on a touchscreen.</p>'+
      '<p>Carve through the ground as you move. Glide over anything smaller than you to eat it and grow.</p>'+
      '<p>Explore in any direction. You’re invincible, and even the units sent to stop you can be eaten. Grow big enough to swallow Earth!</p>'+
      button(fromPause?'back':'play',fromPause?'Back':'Play','play',true)
  } else if (type==='settings') {
    title = 'Settings'
    const slider = (id,name)=>'<label>'+name+'<input type="range" min="0" max="100" id="'+id+'" value="'+settings[id]+'"></label>'
    body = slider('music','Music')+slider('effects','Sound FX')+
      '<label>Audio on<input type="checkbox" id="enabled" '+(!settings.muted?'checked':'')+'></label>'+
      '<label>Camera effects<input type="checkbox" id="motion" '+(settings.motion?'checked':'')+'></label>'+
      (document.fullscreenEnabled?minor('fullscreen',icon('fullscreen')+(document.fullscreenElement?'Exit full screen':'Full screen')):'')+
      button('back','Done','check',true)
  } else if (type==='pause') {
    title = 'Paused'
    body = score()+'<div class="stack">'+button('resume','Resume','play',true)+button('settings','Settings','settings')+button('help','How to play','gamepad')+button('home','Main menu','home')+'</div>'
  } else if (type==='home') {
    title = 'End this run?'
    body = '<p>Returning to the main menu will reset your progress.</p><div class="stack">'+button('resume','Keep playing','play',true)+button('quit','End run','home')+'</div>'
  } else if (type==='won') {
    title = 'Earth eaten!'
    close = false
    sound.chime(true)
    ui.overlay.classList.add('winner')
    body = '<div class="victory">'+score()+'</div>'+
      '<div class="stack">'+button('play','Play again','retry',true)+button('quit','Main menu','home')+'</div>'
  } else {
    title = 'WebGL unavailable'
    body = '<p>Baycrush needs WebGL 2 to render the city. Turn on hardware acceleration or try another browser.</p>'
  }
  ui.overlay.hidden = false
  ui.menu.inert = true
  $('.tools').inert = true
  ui.dialog.innerHTML = (close?'<button class="pixel icon" data-action="back" aria-label="Close">'+icon('close')+'</button>':'')+
    '<h2 id="dialogTitle" class="'+(type==='won'?'final':'')+'">'+title+'</h2>'+body
  ui.dialog.scrollTop = 0
  if (settings.motion) ui.dialog.animate([{transform:'scale(.9)',opacity:.6},{transform:'scale(1)',opacity:1}],{duration:145,easing:'ease-out'})
  if (type==='won') ui.dialog.querySelector('.primary').focus({preventScroll:true})
}
function closeDialog() {
  ui.overlay.hidden = true
  ui.overlay.classList.remove('winner')
  ui.menu.inert = $('.tools').inert = false
  ui.dialog.innerHTML = ''
  dialog = ''
}
function back() {
  if (dialog==='won') return
  if (fromPause && dialog!=='pause') { showDialog('pause'); return }
  closeDialog()
  if (fromPause && canContinue) setRunning(true)
}
function mute() {
  settings.muted = !settings.muted
  syncSettings()
  if ($('#enabled')) $('#enabled').checked = !settings.muted
}

document.addEventListener('click',async event=>{
  if (event.target===ui.overlay) { back(); return }
  const node = event.target.closest('[data-action]')
  if (!node) return
  const action = node.dataset.action
  sound.unlock()
  if (action==='mute') mute()
  sound.click()
  node.blur()
  switch (action) {
    case 'play': play(); break
    case 'quit': closeDialog(); canContinue = false; showMenu(true); break
    case 'back': back(); break
    case 'resume': closeDialog(); setRunning(true); break
    case 'help': case 'pause': case 'settings': case 'home': showDialog(action); break
    case 'fullscreen':
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch { node.textContent = 'Full screen unavailable' }
  }
})
ui.dialog.addEventListener('input', e=>{
  const el = e.target
  if (el.id==='enabled') settings.muted = !el.checked
  else if (el.id==='motion') settings.motion = el.checked
  else settings[el.id] = Number(el.value)
  syncSettings()
})
ui.dialog.addEventListener('change',e=>{
  if (e.target.id==='effects') sound.bite(.72)
  if (e.target.id==='music' && sound.a) sound.note(sound.a.currentTime,587,.63,.49,'triangle',sound.music)
})
window.addEventListener('keydown',e=>{
  if (e.altKey || e.metaKey || e.ctrlKey) return
  if (e.code==='KeyM' && !e.repeat) { mute(); return }
  if (e.code==='Escape' || e.code==='KeyP') {
    if (e.repeat || (playing && world.finished)) return
    if (dialog) back()
    else if (playing) showDialog('pause')
    return
  }
  if (dialog) return
  if (!playing) {
    if (['Enter','Space'].includes(e.code) && !e.repeat && !e.target.closest('button')) {
      e.preventDefault()
      sound.unlock()
      play()
    }
    return
  }
  if (/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(e.code)) {
    e.preventDefault()
    keys.add(e.code)
  }
})
window.addEventListener('keyup',e=>keys.delete(e.code))

function point(e) {
  if (!pointer || e.pointerId!==pointer.id) return
  const dx = e.clientX-pointer.ox, dz = e.clientY-pointer.oz
  const r = Math.hypot(dx,dz)
  const k = r<6 ? 0 : 1/Math.max(pointer.touch?46:80,r)
  pointer.x = dx*k
  pointer.z = dz*k
  if (pointer.touch) ui.stick.firstElementChild.style.transform = 'translate('+pointer.x*42+'px,'+pointer.z*42+'px)'
}
ui.world.addEventListener('pointerdown',e=>{
  if (!playing || pointer || e.button!==0) return
  ui.world.setPointerCapture(e.pointerId)
  const touch = e.pointerType!=='mouse'
  pointer = {id:e.pointerId,touch,ox:touch?e.clientX:innerWidth/2,oz:touch?e.clientY:innerHeight/2}
  if (touch) {
    ui.stick.style.left = pointer.ox+'px'
    ui.stick.style.top = pointer.oz+'px'
    ui.stick.hidden = false
  }
  point(e)
})
ui.world.addEventListener('pointermove',point)
ui.world.addEventListener('lostpointercapture',e=>{
  if (pointer?.id===e.pointerId) { pointer = null; ui.stick.hidden = true }
})
window.addEventListener('resize',()=>{
  lastBayFrame = -Infinity
  if (view) {
    view.resize()
    if (!playing && world) view.render(world,0,dialog==='won'?1:0)
  }
})
document.addEventListener('fullscreenchange',()=>{
  if (dialog==='settings') showDialog(dialog)
})
document.addEventListener('visibilitychange',()=>{
  if (document.hidden && playing && !world.finished) showDialog('pause')
})
window.addEventListener('blur',stopInput)
requestAnimationFrame(frame)
