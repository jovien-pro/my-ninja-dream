import './browserSupport.js'
import * as T from 'three'
import { residents } from './encounters.js'
import { legends } from './castPlaces.js'
import { createFighter } from './playable.js'
import { shinobi } from './shinobi.js'
import { playBeast } from './playBeasts.js'
import { physics } from './motion.js'
import { swordplay } from './sword.js'
import { weaponFor } from './combos.js'
import { studyRig } from './studyRig.js'
import { landscape } from './inkLandscape.js'

const $ = (q) => document.querySelector(q)
const people = [...residents, ...legends]
  .filter((p) => p.character)
  .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
const humans = people.filter((p) => !p.beast)
const byKey = new Map(people.map((p) => [p.character, p]))
const requested = location.hash.slice(1).split(',')
const pair = ['naruto', 'lee'].map((fallback, i) => byKey.get(requested[i]) || byKey.get(fallback))
const canvas = $('#view')
const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
renderer.autoClear = false
renderer.setClearColor(0, 0)
const ink = new T.MeshStandardMaterial({ color: 0x1b2125, roughness: 0.89, side: T.DoubleSide })
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 55)
const dt = 1 / 60
let angle = 1.04,
  mode = 'sprint',
  neutral = false,
  armed = false,
  challenge = false,
  paused = false
let width,
  height,
  dirty = true,
  accumulator = 0
const stages = []
let wanted = 0
let framing
// Reserve the same field of view on either side while comparing weapons.
// Keep room for the blade above the head and the tip of a sweeping strike.
const longWeapons = {
  heavy: [4.78, 5.25],
  hook: [4.55, 5.2],
  pole: [4.55, 5.24],
  wind: [4.45, 5.3],
  puppet: [4.25, 5.45],
  sword: [3.92, 4.35],
  sun: [3.92, 4.35],
  twins: [3.92, 4.35],
  sand: [3.97, 4.35],
}
const audio = { swing() {}, slash() {}, hit() {}, clang() {}, step() {} }
const fx = { trail() {}, burst() {} }
const empty = new Set()
const start = new T.Vector3(160, 0, 50)
const flat = () => 0
const beasts = {
  akamaru: [2.68, 3.46],
  kurama: [7.4, 9.16],
  kamatari: [2.97, 3.26],
  tonton: [1.28, 1.3],
  pakkun: [1.38, 1.4],
}

function stage(person, i) {
  const scene = new T.Scene()
  const key = person.character
  const actor = person.beast
    ? playBeast(scene, ink, person)
    : key === 'naruto'
      ? shinobi(scene, ink, 'armor')
      : createFighter(scene, ink, person)
  scene.overrideMaterial = ink
  const proxy = person.beast ? null : studyRig(scene, actor, ink)
  const rim = new T.DirectionalLight(0xffc381, 5.2)
  scene.add(new T.HemisphereLight(0xffebce, 0x854335, 0.95), rim)
  const sim = physics([])
  const combat = swordplay({
    scene: new T.Scene(),
    sim,
    audio,
    fx,
    duel: {
      cut() {
        return true
      },
    },
    getFighter: () => ({ key, drawn: armed && !!weaponFor(key), air: mode === 'air' }),
  })
  const shadow = document.querySelectorAll('.shadow')[i]
  let frame = 0,
    steps = 0
  function tick() {
    const running = mode === 'sprint' || mode === 'run'
    const jumping = ['jump', 'double', 'air'].includes(mode)
    const cycle = mode === 'double' ? 167 : mode === 'jump' ? 123 : 162
    const f = frame++ % cycle
    if (jumping && (f === 13 || (mode === 'double' && f === 43))) sim.jump()
    // Use the game's jump, landing and dive integrator on a flat stage.
    const state = sim.step(dt, empty, 0, audio, fx, steps * dt)
    if (running) {
      const speed = mode === 'run' ? 4.2 : 13.5
      state.sprint = mode === 'sprint'
      state.travelled = speed * dt
      state.velocity = speed
      state.speed = speed / 13.5
      sim.p.z -= state.travelled
    }
    state.combat = mode === 'guard' || mode === 'combo' || mode === 'air'
    if ((mode === 'combo' && f === 13) || (mode === 'air' && f === 22)) {
      combat.press(0, 0.04)
      for (let j = 1; j < combat.pose.total; j++) combat.press(0, 0.04)
    }
    combat.update(dt, 0, 0.04, state)
    actor.root.position.copy(sim.p)
    actor.animate(steps++ * dt, dt, state, 0, 0, flat, false, combat.pose)
  }
  function reset() {
    actor.setDrawn(armed && !!weaponFor(key))
    actor.reset(0)
    sim.reset(start, 0)
    combat.clear()
    frame = -36
    steps = 0
    while (frame < 1) tick()
  }
  function render() {
    actor.root.visible = !neutral
    if (proxy) proxy.root.visible = neutral
    if (neutral) proxy.sync()
    const p = sim.p
    const ratio = width / (2 * height)
    const airborne = mode === 'air' || mode === 'jump' || mode === 'double'
    const size = neutral ? 1 : actor.root.scale.x
    const [tall, wide] = person.beast?.view || beasts[key] || framing
    const view = Math.max(tall + (airborne ? 0.52 : 0), wide / ratio) * size
    const y = 0.256 * view + p.y - 0.126 * view * Math.min(1, p.y / 3.5)
    const s = Math.sin(angle),
      c = Math.cos(angle)
    camera.position.set(p.x + s * 13, y + 0.22, p.z - c * 13)
    camera.lookAt(p.x, y, p.z)
    camera.top = view * 0.5
    camera.bottom = -camera.top
    camera.right = camera.top * ratio
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    const side = i ? 1 : -1
    rim.position.set(p.x - 4 * s + side * c * 2, y + 2, p.z + 4 * c + side * s * 2)
    rim.target = actor.root
    const x = Math.floor(i * width * 0.5)
    const viewport = Math.floor((i + 1) * width * 0.5) - x
    renderer.setViewport(x, 0, viewport, height)
    renderer.setScissor(x, 0, viewport, height)
    renderer.render(scene, camera)
    shadow.style.width =
      Math.min(width * 0.35, (height * (person.beast ? wide * 0.65 : 1.04) * size) / view) + 'px'
    shadow.style.opacity = 0.68 / (1 + p.y)
  }
  function dispose() {
    scene.traverse((n) => n.geometry?.dispose())
    actor.dispose?.()
  }
  return { person, reset, tick, render, dispose }
}

function resize() {
  width = $('#scene').clientWidth
  height = $('#scene').clientHeight
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
  renderer.setSize(width, height, false)
  landscape($('#land'), width, height)
  dirty = true
}
new ResizeObserver(resize).observe($('#scene'))

const cards = ['A', 'B'].map((letter, i) => {
  const div = document.createElement('div')
  div.className = 'identity'
  div.innerHTML =
    '<button aria-label="Précédent ' +
    letter +
    '">‹</button><div><select title="Choisir un personnage" aria-label="Personnage ' +
    letter +
    '"></select><button class="unknown" hidden>Silhouette ' +
    letter +
    '</button><a>Incarner ↗</a></div><button aria-label="Suivant ' +
    letter +
    '">›</button>'
  $('.row').append(div)
  const select = div.querySelector('select')
  for (const p of people) select.add(new Option(p.name, p.character))
  select.onchange = () => {
    pair[i] = byKey.get(select.value)
    refresh()
  }
  const buttons = div.querySelectorAll(':scope > button')
  div.querySelector('.unknown').onclick = () => {
    challenge = false
    refresh(false)
    $('#puzzle').hidden = false
    $('#puzzle').textContent =
      (i === wanted ? 'Bien vu ! ' : 'Raté ! ') +
      pair[wanted].name +
      ' était ' +
      (wanted ? 'à droite.' : 'à gauche.')
    $('#challenge').focus({ preventScroll: true })
  }
  buttons.forEach(
    (b, j) =>
      (b.onclick = () => {
        select.selectedIndex = (select.selectedIndex + (j ? 1 : -1) + people.length) % people.length
        select.onchange()
      }),
  )
  return { select, link: div.querySelector('a'), label: div.querySelector('.unknown'), buttons }
})
function pressed(el, value) {
  el.setAttribute('aria-pressed', String(value))
}
function refresh(restart = true) {
  const common = pair.every((p) => !p.beast)
  if (!common) neutral = false
  const weapons = pair.filter((p) => weaponFor(p.character))
  if (neutral || !weapons.length) armed = false
  framing = [3.05, 2.56]
  if (armed)
    for (const p of weapons) {
      if (p.beast) continue
      const frame = longWeapons[weaponFor(p.character).kind] || [3.38, 3.54]
      framing = frame.map((v, i) => Math.max(v, framing[i]))
    }
  $('#armed').disabled = neutral || !weapons.length
  $('#neutral').disabled = !common || challenge
  pressed($('#neutral'), neutral)
  pressed($('#armed'), armed)
  $('#challenge span').textContent = challenge ? 'Révéler' : 'Qui est qui ?'
  $('#puzzle').hidden = !challenge
  if (challenge) $('#puzzle').textContent = 'Où est ' + pair[wanted].name + ' ?'
  for (const b of document.querySelectorAll('[data-mode]')) {
    pressed(b, b.dataset.mode === mode)
    if (b.dataset.mode === mode) $('#stamp').textContent = b.textContent
  }
  pair.forEach((p, i) => {
    const card = cards[i]
    card.select.value = p.character
    card.link.href = 'Konoha.html#jouer=' + encodeURIComponent(p.character)
    card.link.hidden = card.select.hidden = challenge
    card.label.hidden = !challenge
    card.buttons.forEach((b) => (b.hidden = challenge))
    if (stages[i]?.person !== p) {
      stages[i]?.dispose()
      stages[i] = stage(p, i)
    }
    if (restart) stages[i].reset()
  })
  $('#hint').textContent = challenge
    ? 'Choisis la silhouette A ou B. Tu peux changer de mouvement pour t’aider.'
    : neutral
      ? 'Même gabarit, sans équipement. Compare les appuis, les coudes et le rythme.'
      : armed
        ? weapons.map((p) => p.name + ' · ' + weaponFor(p.character).name).join('     /     ')
        : !common
          ? 'Les créatures ont une échelle adaptée. Le gabarit commun est réservé aux humains.'
          : 'Fais glisser la scène pour tourner. Espace pour la pause, flèche droite pour avancer image par image.'
  dirty = true
}
$('#challenge').onclick = () => {
  challenge = !challenge
  if (challenge) {
    neutral = true
    wanted = Math.floor(Math.random() * 2)
    pair[0] = humans[Math.floor(Math.random() * humans.length)]
    do {
      pair[1] = humans[Math.floor(Math.random() * humans.length)]
    } while (pair[1] === pair[0])
    pause(false)
  }
  refresh(challenge)
  if (!challenge) {
    $('#puzzle').hidden = false
    $('#puzzle').textContent = pair[wanted].name + ' était ' + (wanted ? 'à droite.' : 'à gauche.')
  }
}
$('#neutral').onclick = () => {
  neutral = !neutral
  refresh(armed)
}
$('#armed').onclick = () => {
  armed = !armed
  refresh()
}
for (const b of document.querySelectorAll('[data-mode]'))
  b.onclick = () => {
    mode = b.dataset.mode
    refresh()
    pause(false)
  }
function turn(a) {
  angle = a
  for (const b of document.querySelectorAll('[data-angle]'))
    pressed(b, Math.cos(angle - Number(b.dataset.angle)) > 0.9998)
  dirty = true
}
for (const b of document.querySelectorAll('[data-angle]')) b.onclick = () => turn(Number(b.dataset.angle))
let drag
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  drag = angle + e.clientX * 0.012
}
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) turn(drag - e.clientX * 0.012)
}
function pause(value) {
  paused = value
  const b = $('#pause')
  b.textContent = value ? '▶' : 'Ⅱ'
  b.setAttribute('aria-label', value ? 'Lecture' : 'Pause')
  b.title = (value ? 'Lecture' : 'Pause') + ' (espace)'
}
$('#pause').onclick = () => pause(!paused)
$('#step').onclick = () => {
  pause(true)
  stages.forEach((s) => s.tick())
  dirty = true
}
window.onkeydown = (e) => {
  if (e.target.matches('select,input') || e.ctrlKey || e.altKey || e.metaKey) return
  if (e.code === 'Space' || e.code === 'ArrowRight') {
    e.preventDefault()
    if (!e.repeat || e.code === 'ArrowRight') $(e.code === 'Space' ? '#pause' : '#step').click()
  }
}
let last = 0
function animate(now) {
  if (!paused) accumulator += Math.min(0.1, (now - last) / 1000) * Number($('#speed').value)
  last = now
  while (accumulator >= dt) {
    stages.forEach((s) => s.tick())
    accumulator -= dt
    dirty = true
  }
  if (dirty) {
    renderer.setScissorTest(false)
    renderer.clear()
    renderer.setScissorTest(true)
    stages.forEach((s) => s.render())
    dirty = false
  }
  requestAnimationFrame(animate)
}
resize()
turn(angle)
refresh()
$('#load').hidden = true
requestAnimationFrame(animate)
