import { ramen3D } from './ramen3D.js'
import { fishing3D } from './fishing3D.js'
import { music3D } from './music3D.js'
import { tales } from './adventureVillage.js'
import { hint, simplePad } from './padHints.js'
import { language } from './i18n.js'

const activities = { ramen: ramen3D, fishing: fishing3D, music: music3D }
const setText = (el, text) => {
  if (el.textContent !== text) el.textContent = text
}

export function workshops(game) {
  const panel = document.createElement('section')
  panel.id = 'workshop3D'
  panel.hidden = true
  panel.innerHTML = `<button type="button" class="wsExit" aria-label="Quitter">×</button>
    <div class="wsBrief"><strong></strong><div></div><small></small><meter min="0" max="1"></meter></div>
    <div class="wsStick"><i></i></div><button type="button" class="wsAct"></button>
    <div class="wsHint"></div>`
  document.body.append(panel)
  const [exit, brief, stick, action, guide] = panel.children
  const [title, goal, progress, meter] = brief.children
  const keys = new Set()
  let drag, track, touch, x, y, was, pending, session, waitPad
  function reset() {
    keys.clear()
    drag = touch = track = null
    x = y = 0
    was = pending = false
    stick.firstChild.style.transform = ''
  }
  function finish(ok) {
    if (!session) return
    const { task, callback, camera } = session
    session = null
    reset()
    task.clear()
    game.workshopView?.(false)
    game.camera.position.copy(camera.position)
    game.camera.quaternion.copy(camera.quaternion)
    game.camera.fov = camera.fov
    game.camera.near = camera.near
    game.camera.updateProjectionMatrix()
    panel.hidden = true
    document.body.classList.remove('inWorkshop')
    game.pause()
    callback(ok)
  }
  function start(name, task, callback, dialogue = false) {
    reset()
    waitPad = true
    session = { task, callback, dialogue, camera: game.camera.clone(false) }
    game.pause()
    game.workshopView?.(true)
    document.body.classList.add('inWorkshop')
    panel.hidden = false
    panel.classList.toggle('wsStory', dialogue)
    title.textContent = name
    panel.classList.toggle('wsModel', !!task.move)
    setText(exit, task.move ? 'Retour' : dialogue ? 'Passer' : '×')
    exit.setAttribute('aria-label', task.move ? 'Retour à l’équipe' : dialogue ? 'Passer la scène' : 'Quitter')
    update(0, 0, {})
  }
  function steer(e) {
    if (e.pointerId !== track) return
    const r = stick.getBoundingClientRect()
    const dx = (e.clientX - r.x) / r.width - 0.5
    const dy = (e.clientY - r.y) / r.height - 0.5
    const scale = Math.max(0.31, Math.hypot(dx, dy))
    x = dx / scale
    y = -dy / scale
    stick.firstChild.style.transform = `translate(${x * 80}%, ${-y * 80}%)`
  }
  panel.onpointerdown = (e) => {
    if (!session?.task.move || e.target !== panel) return
    drag = e
    panel.setPointerCapture(e.pointerId)
  }
  panel.onpointermove = (e) => {
    if (e.pointerId !== drag?.pointerId) return
    session?.task.move?.((e.clientX - drag.clientX) * 0.012, (drag.clientY - e.clientY) * 0.0035)
    drag = e
  }
  panel.onlostpointercapture = (e) => {
    if (e.pointerId === drag?.pointerId) drag = null
  }
  panel.onwheel = (e) => {
    if (!session?.task.move) return
    e.preventDefault()
    session.task.move(0, -e.deltaY * 0.0015)
  }
  stick.onpointerdown = (e) => {
    track = e.pointerId
    stick.setPointerCapture(track)
    steer(e)
  }
  stick.onpointermove = steer
  stick.onlostpointercapture = (e) => {
    if (e.pointerId !== track) return
    track = null
    x = y = 0
    stick.firstChild.style.transform = ''
  }
  action.onpointerdown = (e) => {
    e.preventDefault()
    touch = e.pointerId
    action.setPointerCapture(touch)
    pending = true
  }
  action.onlostpointercapture = (e) => {
    if (touch === e.pointerId) touch = null
  }
  exit.onclick = () => finish(false)
  panel.oncontextmenu = (e) => e.preventDefault()
  window.addEventListener('blur', reset)
  function key(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    e.preventDefault()
    if (e.repeat) return
    if (['Tab', 'Escape', 'KeyJ'].includes(e.code)) return finish(false)
    keys.add(e.code)
    if (e.code === 'Space' || e.code === 'Enter') pending = true
  }
  function update(dt, time, pad) {
    const { task, dialogue } = session
    const down = (...codes) => codes.some((key) => keys.has(key))
    const button = !!(pad.attack || (!simplePad() && pad.glide))
    if (!button && dt > 0) waitPad = false
    const held = pending || down('Space', 'Enter') || touch !== null || (!waitPad && button)
    const input = {
      x: down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') || x || pad.x || 0,
      y: down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') || y || -pad.z || 0,
      held,
      pressed: held && !was,
      released: !held && was,
    }
    was = held
    pending = false
    const state = task.update(dt, time, input)
    if (state.done) return finish(true)
    if (state.name) setText(title, state.name)
    setText(goal, state.goal)
    setText(progress, state.progress || '')
    setText(action, state.action)
    action.classList.toggle('pressed', held)
    meter.hidden = !Number.isFinite(state.meter)
    if (!meter.hidden) meter.value = state.meter
    if (simplePad()) {
      const act = hint('U'), back = hint('X')
      return setText(guide, language() === 'en'
        ? (dialogue ? `${act} Continue` : `Stick  ·  ${act} Act`) + `  ·  ${back} Leave`
        : (dialogue ? `${act} Continuer` : `Stick  ·  ${act} Agir`) + `  ·  ${back} Quitter`)
    }
    const padMode = document.body.classList.contains('usingPad')
    setText(
      guide,
      dialogue
        ? padMode
          ? 'A / ✕'
          : 'Espace'
        : padMode
          ? 'Stick gauche  ·  A / ✕ pour agir  ·  B / ○ pour quitter'
          : 'Flèches ou ZQSD  ·  Espace pour agir  ·  Échap pour quitter',
    )
  }
  return {
    play(id, seed, callback, onFrame) {
      const task = activities[id](game, seed)
      start(
        tales[id].person + '  /  ' + tales[id].title,
        {
          update(dt, time, input) {
            onFrame(dt, time)
            return task.update(dt, time, input)
          },
          clear: () => task.clear(),
        },
        callback,
      )
    },
    dialogue(task, callback) {
      start('', task, callback, true)
    },
    get focus() {
      return session?.task.focus
    },
    get sceneDialogue() {
      return !!session?.dialogue
    },
    get active() {
      return !!session
    },
    key,
    up: (code) => keys.delete(code),
    cancel: () => finish(false),
    update,
  }
}
