import { t } from './i18n.js'
import { Mesh, MeshBasicMaterial, OctahedronGeometry } from 'three'
import { clamp, cos, sin } from './geo.js'
import { restAt } from './roomRest.js'
import { workAt } from './roomWork.js'
import { hint } from './padHints.js'

const $ = (id) => document.getElementById(id)
const labels = {
  sit: 'S’asseoir',
  kneel: 'S’asseoir',
  bath: 'Prendre un bain',
  sleep: 'Dormir',
  cook: 'Cuisiner',
  weave: 'Tisser',
  read: 'Lire',
  train: 'S’entraîner',
  forge: 'Forger',
  herbs: 'Cueillir',
  music: 'Jouer',
}
const seconds = {
  sleep: 5.8,
  bath: 5,
  ramen: 5.4,
  tea: 5.4,
  herbs: 1.55,
  forge: 2.4,
  train: 2.4,
  music: 1.6,
  weave: 2.6,
  cook: 3,
}
const activity = {
  sleep: 'Jusqu’au matin',
  bath: 'Bain chaud',
  ramen: 'Ramen au miso',
  tea: 'Thé vert',
  herbs: 'Cueillette',
  forge: 'Travail du métal',
  train: 'Enchaînement',
  weave: 'Tissage',
  cook: 'Préparation du bouillon',
}
const result = {
  sleep: 'Bonjour !',
  bath: 'Bain terminé',
  ramen: 'Bol terminé',
  tea: 'Tasse terminée',
  herbs: 'Infusion de menthe',
  forge: 'Métal martelé',
  train: 'Trois frappes réussies',
  weave: 'Motif terminé',
  cook: 'Bouillon dégusté',
}
const recovery = { sleep: 100, bath: 50, ramen: 40, tea: 15, herbs: 15, cook: 25 }
const isSeat = (type) => ['sit', 'kneel', 'bath', 'sleep'].includes(type)
const useLabel = ({ type, name }) =>
  labels[type] + (type === 'music' || type === 'read' ? ' · ' + name : '')
const mealLabel = (meal) => meal === 'ramen' ? 'Manger un ramen' : 'Boire du thé'
const setText = (node, s) => {
  if (node.textContent !== t(s)) node.textContent = s
}

export function roomActions(visit, camera, mat, audio, ui, restore, refresh) {
  const { sim, items, player } = visit
  const use = $('roomUse'),
    main = $('roomDo'),
    extra = $('roomMeal'),
    next = $('roomNext')
  const notice = $('roomNotice'),
    [title, subtitle, progress] = notice.children
  const mark = new Mesh(new OctahedronGeometry(1), new MeshBasicMaterial({ color: 0xffcb57 }))
  mark.layers.set(2)
  mark.visible = false
  visit.scene.add(mark)
  let current,
    choice,
    preview,
    nearby = [],
    rest,
    work,
    task,
    reading,
    book,
    leaving = false,
    blend = 0
  let clearAt = 0,
    released = false,
    tune = 0

  function scan(zone) {
    const { p } = sim
    nearby = []
    for (const item of items) {
      if (item.room !== zone || item.occupant) continue
      const dx = item.x - p.x,
        dz = item.z - p.z,
        distance = Math.hypot(dx, dz)
      if (distance > (item.radius ?? 1.7)) continue
      const ahead = -(dx * sin(visit.yaw) + dz * cos(visit.yaw))
      nearby.push({ item, score: distance - 0.34 * ahead })
    }
    nearby.sort((a, b) => a.score - b.score)
    if (choice && !nearby.some((n) => n.item === choice)) choice = null
    current = choice || nearby[0]?.item
  }

  function show(message, detail = '', duration = 0, bar = false) {
    title.textContent = message
    subtitle.textContent = detail
    progress.hidden = !bar
    progress.firstElementChild.style.transform = 'scaleX(0)'
    notice.hidden = false
    clearAt = duration ? visit.time + duration : 0
  }
  function hide() {
    notice.hidden = true
    clearAt = 0
  }
  function display() {
    const active = visit.line < 0 && !leaving
    use.hidden = !current || !active
    mark.visible = !use.hidden && !rest && !reading && !work && !$('hud').hidden
    if (mark.visible) {
      const { x, y, z, type } = preview || current
      let height = type === 'bath' ? 0.77 : type === 'train' ? 1.02 : 0.35
      if (type === 'cook' || type === 'weave') height = 1.1
      mark.position.set(x, y + height + 0.048 * sin(visit.time * 3.1), z)
      mark.rotation.y = visit.time * 2.7
      const size = clamp(camera.position.distanceTo(mark.position) * 0.018, 0.038, 0.092)
      mark.scale.set(size, size * 1.52, size)
    }
    if (use.hidden) return
    const { type, meal } = current
    let verb = useLabel(current)
    if (reading) verb = 'Refermer'
    else if (work) verb = 'Arrêter'
    else if (rest) verb = type === 'sleep' ? 'Se réveiller' : type === 'bath' ? 'Sortir du bain' : 'Se lever'
    setText(main.lastElementChild, verb)
    extra.hidden = !(meal || book) || !!task || !!reading
    if (!extra.hidden)
      setText(
        extra.lastElementChild,
        book ? 'Lire · ' + book.name : mealLabel(meal),
      )
    next.hidden = !!(rest || reading || work) || nearby.length < 2
    if (!next.hidden)
      setText(
        next.lastElementChild,
        nearby.findIndex((n) => n.item === current) + 1 + ' / ' + nearby.length + ' ›',
      )
    const pad = hint('C') !== 'C'
    setText(main.firstElementChild, pad ? hint('U') : 'E')
    setText(extra.firstElementChild, pad ? hint('E') : 'F')
    setText(next.firstElementChild, pad ? '→' : 'V')
  }
  function hour(value) {
    for (let i = 0; i < 2 && ui.hour !== value; i++) ui.changeHour()
    refresh()
  }
  function start(type) {
    task = { type, elapsed: 0, progress: 0, struck: 0, hour: ui.hour }
    if (type === 'music') {
      audio.object(type, current.name, tune++ % 5)
      show(current.name, '', 0, true)
    } else {
      if (!['ramen', 'tea', 'forge', 'train'].includes(type)) audio.object(type)
      show(activity[type], '', 0, true)
    }
  }
  function finish(type) {
    task = null
    work?.dispose()
    work = null
    if (type === 'music') return hide()
    if (type === 'sleep') {
      hour(0)
      leaving = true
    }
    audio.object(type === 'sleep' ? 'wake' : 'done')
    const n = recovery[type]
    show(result[type], n ? 'Chakra  ' + restore(n) + ' / 100' : '', 2.45)
  }
  function stop() {
    if (task?.type === 'sleep') hour(task.hour)
    task = null
    work?.dispose()
    work = reading = null
    if (rest) leaving = true
    hide()
  }
  function key(k) {
    if (k === 'KeyT' && task?.type === 'sleep') return true
    if (rest && (k === 'KeyR' || k === 'KeyP')) {
      if (k === 'KeyR') rest.recenter()
      else if (!player.beast) rest.toggle()
      return true
    }
    if (use.hidden) return false
    if (k === 'KeyV' || k === 'prev' || k === 'next') {
      if (!next.hidden) {
        const i = nearby.findIndex((n) => n.item === current)
        current = choice = nearby[(i + (k === 'prev' ? -1 : 1) + nearby.length) % nearby.length].item
      }
      return true
    }
    if (k !== 'KeyE' && (k !== 'KeyF' || extra.hidden)) return false
    released = false
    if (k === 'KeyE' && reading) {
      reading = null
      hide()
      return true
    }
    if (k === 'KeyE' && (work || rest)) {
      stop()
      return true
    }
    const { type, meal } = current
    hide()
    if (type === 'read' || book) {
      reading = book || current
      if (!rest) sim.reset(sim.p, player.root.rotation.y)
      audio.object('read')
      show(reading.title, reading.text)
    } else if (isSeat(type)) {
      if (!rest) {
        rest = restAt(visit, current, camera, mat)
        // The text at a desk is reachable even when its stool blocks the aisle.
        if (type === 'sit' && !meal) {
          book = items
            .filter((item) => item.room === current.room && item.type === 'read')
            .map((item) => ({ item, dx: item.x - current.x, dz: item.z - current.z }))
            .filter(
              ({ dx, dz }) =>
                Math.hypot(dx, dz) < 1.48 && dx * sin(current.yaw) + dz * cos(current.yaw) < -0.31,
            )
            .sort((a, b) => Math.hypot(a.dx, a.dz) - Math.hypot(b.dx, b.dz))[0]?.item
        }
        if (seconds[type]) start(type)
        else audio.object(type)
      }
      if (k === 'KeyF') start(meal)
    } else {
      work = workAt(visit, current, mat)
      start(type)
    }
    return true
  }
  function advance(dt, stick) {
    if (clearAt && visit.time > clearAt) hide()
    if (!reading && !work && !rest) return
    // Holding forward to reach a chair must not immediately cancel the action.
    if (Math.hypot(stick.x, stick.z) < 0.12) released = true
    else if (released && !leaving) stop()
    if (!reading && !work && !rest) return
    stick.x = stick.z = 0
    if (rest) {
      blend = clamp(blend + dt * (leaving ? -2.8 : current.type === 'sleep' ? 1.35 : 2.45))
      if (leaving && blend === 0) {
        rest.dispose()
        rest = book = null
        leaving = false
        refresh()
      }
      if (blend < 1) return
    }
    if (!task) return
    const { type } = task
    task.elapsed += dt
    const prev = task.progress,
      t = (task.progress = clamp(task.elapsed / seconds[type]))
    progress.firstElementChild.style.transform = 'scaleX(' + t + ')'
    if (type === 'sleep') {
      if (prev < 0.18 && t >= 0.18 && ui.hour === 0) hour(1)
      if (prev < 0.42 && t >= 0.42) hour(2)
    }
    if (['tea', 'ramen', 'train', 'forge'].includes(type)) {
      const impacts = type === 'tea' ? 2 : 3
      if (t * impacts >= task.struck + 0.5) {
        audio.object(type, current.name, task.struck++)
        work?.impact()
      }
    }
    if (t === 1) finish(type)
  }
  function draw(zone) {
    if (!rest && !reading && !work) scan(zone)
    display()
    if (work) work.draw(task.progress)
    if (!rest) return false
    rest.draw(blend, task?.type === current.meal ? current.meal : null, task?.progress || 0)
    return true
  }
  function dispose() {
    if (task?.type === 'sleep') hour(task.hour)
    rest?.dispose()
    work?.dispose()
    hide()
    use.hidden = true
    mark.material.dispose()
  }
  return {
    advance,
    key,
    draw,
    display,
    dispose,
    choices() {
      if (use.hidden || work || reading || rest) return []
      return nearby.flatMap(({ item }) => {
        const options = [{ item, key: 'KeyE', label: useLabel(item) }]
        if (item.meal) options.push({ item, key: 'KeyF', label: mealLabel(item.meal) })
        return options
      })
    },
    preview(item) {
      preview = item
    },
    select(item) {
      // Another visitor can take the seat between opening the list and confirming.
      if (item.occupant || !nearby.some((n) => n.item === item)) return false
      current = choice = item
      display()
      return true
    },
    get seat() {
      return rest ? current : null
    },
    get busy() {
      return !!(reading || task || work || leaving)
    },
    get point() {
      return rest?.point || sim.p
    },
  }
}
