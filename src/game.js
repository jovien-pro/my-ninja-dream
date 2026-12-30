import './browserSupport.js'
import { createHome } from './home.js'
import { localizeGame, t } from './i18n.js'
import { streetPortrait } from './saga/monde/portrait.js'
import { lanterns } from './adventureSky.js'
import { createAdventure } from './adventure.js'
import { impactDirector } from './impactDirector.js'
import { groundCamera, travelCamera } from './cameraTrack.js'
import { impactPose } from './impactPose.js'
import { createFighter } from './playable.js'
import { battleBeast, formSwitch } from './bijuForm.js'
import { bondOf, worldBeast, sealCost, sealDuration, sealRecovery } from './biju.js'
import { weaponFor, comboTips } from './weapons.js'
import { ultimateStyle } from './ultimateStyles.js'
import { comboStyle } from './combos.js'
import { bladeWeapon } from './bladeChains.js'
import { bladeLesson } from './bladeLesson.js'
import { castWorld } from './castWorld.js'
import { legends } from './castPlaces.js'
import { beginFigureFrame } from './saga/cast/figure.js'
import { priceOfArt } from './saga/combat/liberte.js'
import { brawl } from './saga/melee/index.js'
import { scale as blows } from './saga/melee/strikes.js'
import { detailContact } from './detailContact.js'
import { shotTrace } from './shotTrace.js'
import { swordplay } from './sword.js'
import { ninjutsu } from './ninjutsu.js'
import { scrollBook } from './scroll.js'
import { beastSize } from './castBeasts.js'
import { techniquePreview } from './techniquePreview.js'
import { lookouts } from './lookouts.js'
import { schedule, approachResident } from './roster.js'
import { excursions } from './paths.js'
import { atlas } from './atlas.js'
import { overworld, km } from './overworld.js'
import { byId } from './geography.js'
import { residents, conversations } from './encounters.js'
import * as T from 'three'
import { V, seedGeometry, clamp, sin, cos, min, max, abs } from './geo.js'
import { meadow } from './meadow.js'
import { understory } from './trees.js'
import { lighting } from './renderer.js'
import { compactGraphics, limitedMemory } from './graphicsProfile.js'
import { ink, foliage } from './ink.js'
import { village, targets } from './village.js'
import { shinobi } from './shinobi.js'
import { physics } from './motion.js'
import { ninjaWake } from './ninjaWake.js'
import { life, particles, banner, steam, currents } from './life.js'
import { ambience } from './audio.js'
import { interfaceGame, places, $ } from './interface.js'
import { gamepad } from './gamepad.js'
import { twoButtons } from './twoButtons.js'
import { quickMenu } from './quickMenu.js'
import { padMenus } from './padMenus.js'
import { hint, padHints, setupSimplePad, simplePad, zoomHint } from './padHints.js'
import { touchControls, touchScreen } from './touch.js'
import { interiors } from './interiors.js'
import { createSaga } from './saga/monde/index.js'
import { repertoire } from './saga/combat/arts.js'

localizeGame()
const canvas = $('view')
const turnPhone = $('turnPhone')
canvas.addEventListener('webglcontextcreationerror', () => {
  $('loading').querySelector('small').textContent = 'Ce jeu nécessite WebGL 2. Essaie un autre navigateur ou appareil.'
})
const renderer = new T.WebGLRenderer({ canvas })
// The shaders pass flat values. By default Safari then rewrites every triangle list: 3 GB instead of 1.2
// once in the village, and a lost picture on iPhone before iOS 18.5 (WebKit bugs 286297 and 289601).
// The corners of a triangle carry the same value, except on two rings a few millimetres high on some
// sleeves (limbCuts.js, mistHunter.js), so reading the first one draws the same image.
function readFirstCorner() {
  const flat = renderer.getContext().getExtension('WEBGL_provoking_vertex')
  flat?.provokingVertexWEBGL(flat.FIRST_VERTEX_CONVENTION_WEBGL)
}
readFirstCorner()
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(54, 1, 0.18, 780)
const limited = limitedMemory() || renderer.capabilities.maxTextureSize <= 4096
const compact = limited || compactGraphics()
const light = lighting(renderer, scene, camera, ink(compact), foliage(compact), compact, limited)
light.resize()
// A phone may take the picture back for a moment. The baked shadows are empty when it returns.
let contextLost = false
canvas.addEventListener('webglcontextlost', () => {
  contextLost = true
  last = 0
})
canvas.addEventListener('webglcontextrestored', () => {
  contextLost = false
  readFirstCorner()
  light.invalidate()
  resizeView()
})
const home = new T.Group(),
  locals = new T.Group(),
  homeFx = new T.Group()
light.staticWorld.add(home)
light.actors.add(locals)
scene.add(homeFx)
seedGeometry(231498)
const world = village(home, light.mat, light.mobile, true)
light.setVillageView(world.views)
seedGeometry(3451)
const firstGrass = world.detail.length
understory(home, light.mat, world.detail, light.mobile)
seedGeometry(42233)
meadow(home, light.mat, world.detail, light.mobile)
// A blade is narrower than one shadow texel. Keep the colour pass and
// received lighting, skip rendering individual blades into both sun maps.
if (compact) for (let i = firstGrass; i < world.detail.length; i++) world.detail[i].mesh.layers.set(2)
seedGeometry(816)
const styles = ['armor', 'teen', true, false]
const names = ['Naruto · Armure', 'Naruto · Shippuden', 'Naruto · Enfant', 'Shinobi de Konoha']
let stepIndex = 0
let wardrobe = 0,
  kid = false
const avatars = [shinobi(light.actors, light.celMat, styles[0])]
let player = avatars[0]
let hero = null, freeSession = null, festival = null
let selected = residents.find((r) => r.character === 'naruto')
const bond = () => (wardrobe === 3 ? null : bondOf(selected.character))
const playerKey = () =>
  form.bond?.key ?? (wardrobe === -1 ? selected.character : ['naruto', 'teen', 'kid', 'leaf'][wardrobe])
const melee = () => !!hero || form.active || wardrobe <= 0 || duel.active
const defaultZoom = () =>
  player.beast ? (player.beast.chase ?? player.beast.distance + (player.beast.large ? 3.83 : 1.55)) : 4.16
const fighter = () => ({ key: playerKey(), drawn: !!player.drawn, air: !sim.grounded && !sim.climbing })
const playerName = () => hero?.name ?? form.bond?.name ?? (wardrobe === -1 ? selected.name : names[wardrobe])

const chats = conversations()
const audio = ambience()
const form = formSwitch(scene, light, audio)
let humanBook = null
seedGeometry(64211)
const boards = targets(homeFx, light.mat),
  ambient = life(homeFx, { ...light, actors: locals }),
  fx = particles(scene, light)
const techniques = currents(scene)
const wake = ninjaWake(scene, fx, matchMedia('(prefers-reduced-motion: reduce)').matches)
const updateSteam = steam(homeFx, light, world.stacks)
banner(homeFx, light, home)
const env = overworld({ scene, light, home: [home, homeFx], locals, ambience: ambient, world })
const sim = physics(world.solids, residents, env),
  p = sim.p
const followHeight = groundCamera()
const followTravel = travelCamera()
env.connect(sim.index)
const visitors = castWorld(env, sim, light)
let yaw,
  pitch,
  zoom,
  reach,
  portrait = null,
  camY,
  time = 0,
  charge = 100,
  cast = 0,
  drag = null,
  last = 0,
  recover = 0
let dialogueZoom = 1,
  dialogueOrbit = 0,
  dialogueLift = 0,
  speakingTime = 0,
  approach = false,
  opening = true
let recharge = new Map(),
  keys = new Set(),
  score = 0
const moves = [
  null,
  { name: 'Dash', cost: 17, cd: 0.65, left: 0 },
  { name: 'Super saut', cost: 29, cd: 1.9, left: 0 },
]
schedule(0)
const ui = interfaceGame({
  onHour(hour) {
    chats.clear()
    schedule(hour)
  },
  meet,
  challenge,
  playAs,
  rehearsal,
  world,
  light,
  audio,
  kept,
  travel: (i) => saga.live?.tied || travel(i),
  state: () => ({
    tale: saga.live?.chart,
    site: env.place?.id,
    p,
    yaw,
    fighter: wardrobe === 3 ? '' : selected.character,
    score,
    away: !env.leaf,
    plan: env.plan,
    lots: env.lots,
    cityView: env.plan && (!env.leaf || Math.hypot(p.x, p.z) > 201),
  }),
  visit(d, i, mark) {
    if (!mark && saga.live?.tied) return
    const site = env.place,
      x = site.x + d.x,
      z = site.z + d.z
    if (mark) {
      waypoint = { x, z, name: d.name }
      ui.notify('Repère · ' + d.name)
      return
    }
    if (!i) {
      if (env.leaf) travel(7)
      else warp(site)
      return
    }
    env.set(x, z, true)
    travel(-1, [null, d.x, d.z, d.yaw, d.pitch ?? -0.183])
    ui.notify(site.name + ' · ' + d.name)
  },
})
const spell = ninjutsu({
  scene,
  light,
  env,
  sim,
  camera,
  audio,
  boards,
  change: nextOutfit,
  restore(n) {
    charge = scroll.free ? 100 : clamp(charge + n, 0, 100)
  },
  notify: ui.notify,
  damage: () => scroll.damage,
  hitTarget(board) {
    board.visible = false
    score++
    audio.bell(311 + score * 43)
    ui.notify(score === 5 ? 'Entraînement réussi  ·  5 / 5' : 'Cibles brisées  ·  ' + score + ' / 5')
  },
})
light.damage = spell.dents
const details = detailContact(light, spell.dents)
sim.setDetails(details)
const trace = shotTrace(light, spell.dents, p)
const impacts = impactDirector(scene, audio, sim)
const fight = brawl({
  scene,
  light,
  sim,
  env,
  trace,
  notify: ui.notify,
  audio,
  fx,
  onContact: impacts.hit,
  onTechnique: impacts.technique,
  playerName,
  playerBody: () => player,
  interrupt() {
    katana.clear()
    fight.cut()
    resetSequence()
    duel.cancelChase()
  },
  camera,
  fighter: () => fighter(),
  yaw: () => attackYaw(),
  locked: () => lockedOn(),
  pitch: () => pitch,
  ready: () => readyWeapon(),
  blade: () => katana.pose,
  casting: () => cast > 0,
  charge: () => charge,
  spend(n) {
    if (scroll.free) return true
    if (charge < n) return false
    charge -= n
    recover = 0.65
    return true
  },
  reset() {
    katana.clear()
    fight.cut()
    resetSequence()
  },
  held: () => chats.speaking ? {} : {
    guard: keys.has('KeyC') || pad.guard || touch.guard,
    autoGuard: simplePad() && !pad.attack && !pad.heavy && !pad.sprint && !screen() && document.hasFocus(),
    heavy: keys.has('KeyY') || pad.heavy || touch.heavy || drag?.button === 2,
  },
  faceAfterSwap: (newYaw) => light.faceAfterWarp(newYaw),
  // Whoever opens the fight, the hero stops what they were doing and faces it.
  begin() {
    chats.clear()
    readyWeapon()
    katana.clear()
    resetSequence()
    freeLook = 0
    yaw = Math.atan2(p.x - duel.position.x, p.z - duel.position.z)
    sim.face(yaw)
  },
  playerRadius: () => player.beast?.radius || 0.44,
  playerBeast: () => player.beast,
})
const { duel } = fight, showDuel = fight.show
const updateBlades = bladeLesson(duel, $('hud'))
const drawFight = (hero, foe) => {
  updateBlades()
  duel.battle?.army.draw(hero, foe)
  light.draw(time, p)
}
// The first adventure keeps its own rules. A later one takes over while it plays.
fight.rules.use('adventure', {
  // Its numbers are whole ones, on the scale of the old blows.
  attack: (damage, kind) => adventure.attack(damage / blows.player, kind) * blows.player,
  defense: (loss, health) => adventure.defense(loss, health),
})
const noMovement = new Set()
let freeLook = 0,
  duelOffset = 0
light.duel = duel
light.celMat.userData.duelTarget = () => duel.position
light.faceAfterWarp = (newYaw) => {
  yaw = newYaw
  sim.face(yaw)
  camY = p.y
}

light.enemy = () => duel.position
light.enemyBeast = () => duel.beast
light.casterBeast = () => player.beast
sim.setOpponent(light.enemy, () => duel.beast)
light.onImpact = (q, r, power, style, name) => {
  if (duel.active) impacts.technique(q, r, power, style)
  return duel.impact(q, r, power, name)
}
const katana = swordplay({ scene, sim, spell, trace, duel, audio, env, boards, fx, getFighter: fighter })
fight.hold(katana)
let followRequested = false,
  bufferedStrike = 0,
  earlyHits = 0,
  earlyDrop = false
function resetSequence() {
  followRequested = earlyDrop = false
  earlyHits = 0
  bufferedStrike = 0
}
function stopCombat() {
  resetSequence()
  impacts.reset()
  katana.clear()
  duel.clear()
  showDuel()
}
function readyWeapon() {
  if (aerial) {
    pitch = savedPitch
    aerial = false
  }
  closePortrait()
  approach = false
}
// `person` may be a list of opponents. `terms` are the conditions of the contest.
function challenge(person = chats.nearby, mission = false, options = {}) {
  // A duel of the story can be left, never in the middle of a line.
  if (!mission && saga.live && (saga.live.talking || (!duel.active && !duel.result && kept()))) return
  if (!mission && adventure.running) {
    if (!duel.result) adventure.open()
    return
  }
  if (duel.result) {
    if (saga.live?.fighting) return
    if (duel.battle) return startBattle()
    ;[person, options] = duel.called
    stopCombat()
  }
  const group = person
  person = Array.isArray(person) ? person[0] : person
  resetSequence()
  impacts.reset()
  audio.init()
  chats.clear()
  readyWeapon()
  katana.clear()
  drag = null
  if (duel.active) {
    duel.toggle(yaw)
    showDuel()
    return
  }
  if (person) {
    saga.live?.meet(person)
    // Don't carry charged shots or unfinished attacks across the handshake.
    clearPowers(true)
    yaw = Math.atan2(p.x - person.x, p.z - person.z)
    reach = zoom = defaultZoom() + (person.character === 'kurama' || person.beast?.large ? 1.26 : 0.45)
  }
  if (duel.toggle(yaw, group || null, options)) {
    freeLook = 0
    $('toast').hidden = true
    if (person) {
      yaw = Math.atan2(p.x - duel.position.x, p.z - duel.position.z)
      pitch = person.beast?.eye < 0.8 ? 0.21 : player.beast?.eye > 1.5 ? 0.29 : 0.12
    } else pitch = 0.13
    sim.face(yaw)
  }
  showDuel()
}
$('challenge').onclick = () => challenge()
$('leaveDuel').onclick = () => {
  if (duel.active || duel.result) challenge()
}
function swordStatus() {
  showDuel()
  $('bladeKeys').hidden = aerial || !!portrait || !!chats.speaking || duel.active || !!duel.result
  if (katana.pose) {
    const a = katana.pose
    if (a.launcher) return a.name
    return (
      (a.air ? 'Air · ' : '') +
      (a.name || 'Frappe') +
      '   ·   ' +
      (a.step || a.swing + 1) +
      ' / ' +
      (a.total || 3)
    )
  }
  if (duel.shieldTime) return 'Protection · ' + Math.ceil(duel.shieldTime) + ' s'
  return ''
}
function clearPowers(keepForm = false) {
  stopCombat()
  if (!keepForm) {
    if (form.active) returnHuman(true)
    form.reset()
  }
  spell.clear()
  recharge.clear()
  charge = 100
  recover = cast = 0
  for (const move of moves) if (move) move.left = 0
  scroll.resetCombo()
}
const preview = techniquePreview({
  rock: light.u.rock.value,
  makeActor(stage, nextOutfit = false) {
    if (hero) return shinobi(stage.actors, stage.celMat, hero)
    const key = form.bond?.key
    const person = key ? { character: key, name: form.bond.name, beast: beastSize[key] } : selected
    const actor = person.beast
      ? battleBeast(stage, person)
      : wardrobe === -1
        ? createFighter(stage.actors, stage.celMat, person)
        : shinobi(stage.actors, stage.celMat, styles[(wardrobe + Number(nextOutfit)) % styles.length])
    if (player.drawn) actor.setDrawn(true)
    return actor
  },
})
let artOwner = null
const costOfArt = art => priceOfArt(spell.cost(art), artOwner)
const scroll = scrollBook({
  preview,
  notify: ui.notify,
  cost: costOfArt,
  moves,
  fire(i) {
    audio.init()
    power(i)
  },
  pause() {
    keys.clear()
    drag = null
  },
  rebuild() {
    if (kept()) return
    clearPowers()
    spell.dents.reset()
    boards.forEach((b) => (b.visible = true))
    score = 0
    ui.notify('Monde restauré  ·  Cibles rétablies')
  },
})
let aerial = false,
  aerialDistance = 112,
  savedPitch = 0
let atlasOpen = false,
  waypoint = null
const absolute = () => ({ x: env.origin.x + p.x, z: env.origin.z + p.z, yaw, target: waypoint })
function closeAtlas() {
  atlasOpen = false
  book.hide()
  keys.clear()
  drag = null
  document.activeElement?.blur()
}
const book = atlas({
  position: absolute,
  tale: () => saga.live?.chart,
  travel(destination) {
    closeAtlas()
    if (saga.live?.chart.travel(destination)) return
    const s = byId.get(destination.id)
    if (s?.kind === 'leaf') {
      travel(7)
      return
    }
    warp(destination)
  },
  mark(target) {
    waypoint = target
    closeAtlas()
    ui.notify(target ? 'Repère · ' + target.name : 'Repère retiré')
  },
  close: closeAtlas,
  local() {
    closeAtlas()
    $('openMap').click()
  },
})
function openAtlas() {
  ui.menu()
  keys.clear()
  drag = null
  atlasOpen = true
  book.open()
}
$('tabAtlas').onclick = $('openAtlas').onclick = $('course').onclick = openAtlas
function updateCourse() {
  const box = $('course')
  box.hidden = !waypoint || !!portrait || !!chats.speaking
  if (box.hidden) return
  const here = absolute(),
    dx = waypoint.x - here.x,
    dz = waypoint.z - here.z
  const d = Math.hypot(dx, dz)
  const limit = waypoint.id ? 101 : 10
  if (d < limit) {
    ui.notify('Arrivée · ' + waypoint.name)
    waypoint = null
    box.hidden = true
    return
  }
  const heading = Math.atan2(dx, -dz) + yaw
  box.firstElementChild.style.transform = 'rotate(' + (heading - Math.PI / 2) + 'rad)'
  box.querySelector('strong').textContent = waypoint.name
  box.lastElementChild.textContent = km(d)
}
function warp(destination, view = null) {
  const { x, z, id } = destination
  env.set(x, z, true)
  const path = excursions.get(id)
  const offset = view ?? (path ? { yaw: path.yaw, pitch: path.pitch } : id ? env.arrival : {})
  const u = x - env.origin.x + (offset.x ?? 0),
    v = z - env.origin.z + (offset.z ?? (id && env.place?.kind === 'town' ? 66 : 0))
  travel(-1, [null, u, v, offset.yaw ?? 0, offset.pitch ?? (id ? -0.105 : 0.085)])
  ui.notify(destination.name + '  ·  ' + env.region.name)
}
function meet(person) {
  if (saga.live) return saga.live.seek(person)
  const target = approachResident(person)
  const site = byId.get(person.siteId)
  env.set((site?.x ?? 0) + target.x, (site?.z ?? 0) + target.z, true)
  const small = person.beast?.eye < 0.8
  const large = person.character === 'kurama' || person.beast?.large
  travel(-1, [
    null,
    target.x,
    target.z,
    target.yaw + (large ? 0.31 : small ? 0.69 : 0.47),
    small ? 0.185 : 0.049,
  ])
  zoom = reach = player.beast ? defaultZoom() : worldBeast(person)?.factor ? 11.8 : large ? 5.4 : 3.12
  if (worldBeast(person)?.factor && !player.beast) pitch = -0.126
  $('hud').hidden = false
  ui.notify(person.name + ' · ' + person.spot)
}
function travel(i, coordinates) {
  if (rooms.active) leaveRoom()
  rooms.scan([], p, time, false)
  adventure.interrupt()
  closePortrait()
  aerial = false
  chats.clear()
  const [, x, z, a, b] = coordinates ?? places[i]
  if (!coordinates) env.set(x, z, true)
  $('mapLabel').textContent = env.leaf ? 'Carte' : env.plan ? 'Quartiers' : 'Konoha'
  fx.update(5)
  approach = i === 7
  yaw = a
  pitch = b
  portrait = null
  portraitUI(false)
  clearPowers()
  reach = zoom = player.beast ? defaultZoom() : i === 7 ? 4.74 : 4.16
  spell.dents.shift(x, z)
  camY = sim.floor(x, z, 0.437, -Infinity)
  details.invalidate()
  details.update(x, camY, z)
  const facing = i === 7 ? Math.PI : yaw
  sim.reset(V(x, camY, z), facing)
  player.reset(facing)
  keys.clear()
  visitors.sync(p)
  if (i === 4 && score === 5) {
    boards.forEach((b) => (b.visible = true))
    score = 0
  }
  $('toast').hidden = true
  if (i === 4) ui.notify(simplePad() ? 'Dojo · Choisis une technique dans le menu' : 'Dojo  ·  Cinq cibles à briser au sabre ou avec ' + hint('E'))
}
function portraitUI(active) {
  $('mobility').hidden = active
  $('openMap').hidden = active
  $('outfit').hidden = !active || !!hero
  $('togglePortrait').setAttribute('aria-pressed', String(active))
  $('portraitLabel').textContent = active ? 'Retour' : 'Portrait'
  $('hud').classList.toggle('portrait', active)
}
function pose() {
  portraitUI(true)
  yaw = player.root.rotation.y + Math.PI - (wardrobe === 0 ? 0 : 0.24)
  pitch = wardrobe === 0 ? 0.025 : 0.072
  reach = zoom =
    (player.beast ? player.beast.distance : wardrobe === 0 ? 1.463 : 1.172) *
    Math.max(1, Math.min(1.47, 0.926 / camera.aspect))
}
function closePortrait() {
  if (!portrait) return
  festival?.clear()
  festival = null
  document.body.classList.remove('inauguration')
  ;({ yaw, pitch, zoom, reach } = portrait)
  portrait = null
  portraitUI(false)
}
function power(i, cursor = null) {
  if (duel.surging) return
  if (duel.result || duel.stun || saga.live?.still) return
  const a = scroll.active
  if (!i && adventure.meleeOnly) return ui.notify('Épreuve de taijutsu · Frappe au corps à corps')
  const cost = i ? moves[i].cost : costOfArt(a)
  if (atlasOpen || ui.current || scroll.open) return
  if (
    duel.rooted &&
    (i || a.kind === 'rush' || a.kind === 'blink' || a.pattern === 'contact' || a.id === 'swap')
  )
    return
  if (i === 0 ? recharge.has(a.id) : moves[i].left > 0) return
  if (!scroll.free && charge < cost) {
    ui.notify('Chakra insuffisant  ·  ' + cost + ' requis')
    return
  }
  const direct = !!portrait || aerial
  if (aerial) {
    pitch = savedPitch
    aerial = false
  }
  closePortrait()
  chats.clear()
  katana.clear()
  fight.cut()
  duel.cancelChase()
  resetSequence()
  charge = scroll.free ? 100 : charge - cost
  if (i && spell.cancelRasengan()) cast = 0
  if (i) moves[i].left = moves[i].cd
  recover = 0.65
  if (i === 0) {
    approach = false
    recharge.set(a.id, a.cd * (adventure.has('spark') ? 0.75 : 1))
    scroll.trigger(a, time)
    duel.combine(a)
    cast = spell.cast(a, player, yaw, pitch, cursor, direct)
  } else if (i === 1) {
    const stick = movement()
    const x = down('KeyD') - down('KeyA') + stick.x
    const z = down('KeyS') - down('KeyW') + stick.z
    if (!lockedOn() || !sim.dodge(x, z, duel.padding)) sim.blink(yaw, false, { x, z })
    audio.swing()
  } else {
    adventure.lifted()
    sim.wind()
    audio.swing()
    audio.bell(247)
  }
  if (i) fx.burst(p.clone().add(V(0, 0.38, 0)), i, 62)
}
function loadout() {
  const { key, drawn } = fighter()
  const weapon = weaponFor(key)
  const name = playerName()
  const label = drawn && weapon ? weapon.name : player.beast ? 'Griffes et crocs' : 'Mains nues'
  const fighterName = $('pickFighter').querySelector('span')
  fighterName.translate = !hero
  fighterName.textContent = name
  $('pickFighter').dataset.fighter = key
  $('pickFighter').title = hero ? 'Journal de l’aventure' : 'Ouvrir le carnet des combattants'
  $('drawWeapon').hidden = !weapon
  $('drawWeapon').querySelector('span').textContent = drawn ? 'Ranger' : 'Dégainer'
  $('drawWeapon').title = (drawn ? 'Ranger · ' : 'Dégainer · ') + (weapon?.name || '')
  $('drawWeapon').dataset.drawn = String(drawn)
  $('attackHint').textContent = hint('U') === 'U'
    ? (melee() ? label : 'Clic gauche · Technique')
    : hint('U') + ' · ' + label
  const tips = comboTips(key, drawn), style = comboStyle(key, drawn)
  const showBlades = bladeWeapon(weapon) && !hero
  $('tryBlades').hidden = !showBlades
  $('weaponSummary').textContent = melee()
    ? 'Enchaînements · ' + label + (weapon && !document.body.classList.contains('touch') ? ' · ' + hint('L') + ' pour ' + (drawn ? 'ranger' : 'dégainer') : '')
    : 'Combat · Tenue classique'
  if (bond())
    $('weaponSummary').textContent += form.active
      ? ' · ' + hint('O') + ' pour redevenir ' + selected.name
      : ' · ' + hint('O') + ' pour libérer ' + bond().name
  showSeal()
  if (simplePad()) {
    $('weaponSummary').textContent = t('Enchaînements') + ' · ' + t(label)
    $('moveText').textContent = [t(style.name), tips.ground.join('  →  '), t('Maintenir pour frapper') + ' · ' + hint('U')].join('\n')
    return
  }
  $('moveText').textContent = [
    t(style.name) + ' · ' + t(style.tip),
    (melee() && hint('U') === 'U' ? 'Clics successifs ou maintien · ' : 'Touche ' + hint('U') + ' · ') + tips.ground.join('  →  '),
    'Après un saut · ' + tips.air.join('  →  '),
    'En sprint · ' + tips.run,
    ...(drawn && bladeWeapon(weapon) ? [
      ['UYY', 'UYUU', 'UYUY'].map((seq, i) =>
        [...seq].map(k => hint(k)).join(' ') + ' · ' + t(['Brise-lame', 'Grand arc', 'Envol'][i])).join('    '),
      t('Frappe sur le trait bleu pour renforcer la coupe suivante.'),
    ] : []),
    t('Ultime') + ' · ' + t(ultimateStyle(key).name) + ' · ' + hint('Y') + ' ' + t('(Élan plein)'),
  ].join('\n')
}
function showSeal() {
  const b = bond(),
    el = $('unseal')
  const hide = !b || aerial
  if (el.hidden !== hide) el.hidden = hide
  if (hide) return
  const cooling = !scroll.free && form.cooldown > 0
  const phase = form.active ? 'active' : cooling || (!scroll.free && charge < sealCost) ? 'waiting' : 'ready'
  const label = form.active
    ? 'Retour · ' + Math.ceil(form.left) + ' s'
    : b.name +
      ' · ' +
      (cooling ? Math.ceil(form.cooldown) + ' s' : scroll.free ? 'Libre' : sealCost + ' chakra')
  if (el.dataset.phase !== phase) el.dataset.phase = phase
  if (el.lastElementChild.textContent !== t(label)) el.lastElementChild.textContent = label
  if (el.dataset.biju !== b.key) {
    el.dataset.biju = b.key
    el.style.setProperty('--aura', '#' + b.color.toString(16).padStart(6, '0'))
  }
  const part = form.active ? form.left / sealDuration : cooling ? 1 - form.cooldown / sealRecovery : 1
  const bar = (100 * part).toFixed(1) + '%'
  if (el.style.getPropertyValue('--left') !== bar) el.style.setProperty('--left', bar)
}
function releaseAttack() {
  resetSequence()
  katana.clear()
  fight.cut()
  spell.changeBody()
  cast = 0
}
function returnHuman(silent = false) {
  releaseAttack()
  closePortrait()
  player = form.leave(player, p, silent)
  sim.setBody(undefined, player.scale)
  kid = wardrobe === 2
  scroll.setFighter(selected.character, selected.name, humanBook)
  humanBook = null
  reach = defaultZoom() + (duel.active ? 0.45 : 0)
  if (aerial) savedPitch = 0.12
  else pitch = 0.12
  loadout()
  if (!silent) ui.notify('Sceau refermé · ' + selected.name)
}
function transform() {
  if (duel.surging) return
  if (saga.live) return
  if (ui.current || atlasOpen || scroll.open || chats.speaking || aerial) return
  if (form.active) return returnHuman()
  if (!bond()) return ui.notify(hint('J') + ' · Filtre Jinchûriki pour choisir un hôte')
  if (!scroll.free) {
    if (form.cooldown > 0) return ui.notify('Sceau disponible dans ' + Math.ceil(form.cooldown) + ' s')
    if (charge < sealCost) return ui.notify('Transformation · ' + sealCost + ' de chakra requis')
  }
  readyWeapon()
  releaseAttack()
  humanBook = scroll.snapshot()
  player = form.enter(selected.character, player, p)
  kid = false
  sim.setBody(player.beast)
  scroll.setFighter(form.bond.key, form.bond.name, { seal: true })
  if (!scroll.free) charge -= sealCost
  recover = 0.65
  reach = defaultZoom()
  pitch = duel.active ? 0.29 : 0.46
  loadout()
  ui.notify(form.bond.name + ' · ' + sealDuration + ' s · ' + (simplePad() ? '' : hint('E') + ' pour ') + scroll.active.name)
}
$('unseal').onclick = () => {
  audio.init()
  transform()
  $('unseal').blur()
}
function toggleWeapon() {
  if (duel.surging) return
  if (!weaponFor(playerKey())) {
    ui.notify('Mains nues · ' + hint('U') + ' pour frapper')
    return
  }
  if (chats.speaking || aerial) return
  katana.clear()
  fight.cut()
  player.setDrawn(!player.drawn)
  loadout()
  ui.notify(weaponFor(playerKey()).name + (player.drawn ? ' · En main' : ' · Rangé'))
}
function playAs(person) {
  if (saga.live) return ui.notify('Dans l’histoire, tu restes toi-même.')
  if (hero) return ui.notify('Journal · Passe au mode libre pour changer de personnage')
  const next =
    person.character === 'naruto'
      ? avatars[0]
      : person.beast
        ? battleBeast(light, person)
        : createFighter(light.actors, light.celMat, person)
  const facing = player.root.rotation.y
  clearPowers()
  readyWeapon()
  chats.clear()
  keys.clear()
  drag = null
  player.root.visible = false
  if (wardrobe === -1) player.dispose()
  wardrobe = person.character === 'naruto' ? 0 : -1
  player = next
  sim.setBody(player.beast, player.scale)
  sim.haltDash()
  selected = person
  kid = false
  player.root.position.copy(p)
  player.root.visible = true
  player.reset(facing)
  sim.face(facing)
  scroll.setFighter(person.character, person.name)
  $('hud').hidden = false
  reach = zoom = defaultZoom()
  pitch = player.beast?.factor
    ? 0.46
    : person.character === 'kurama' || person.beast?.large
      ? 0.204
      : person.beast?.eye < 0.6
        ? 0.12
        : 0.08
  loadout()
  ui.notify(person.name + ' · ' + (simplePad() ? t('Menu') + ' → ' + t('Techniques') : hint('K') + ' pour les techniques et les combos'))
}
$('pickFighter').onclick = () => {
  if (hero) return adventure.open()
  keys.clear()
  drag = null
  ui.menu('people')
}
$('drawWeapon').onclick = () => {
  toggleWeapon()
  $('drawWeapon').blur()
}
function nextOutfit() {
  if (duel.surging) return
  if (saga.live) return saga.live.bag('tenue')
  if (hero) return adventure.open()
  if (form.active) returnHuman(true)
  form.reset()
  if (wardrobe === -1) {
    playAs(residents.find((r) => r.character === 'naruto'))
    return
  }
  stopCombat()
  chats.clear()
  player.root.visible = false
  const facing = player.root.rotation.y
  wardrobe = (wardrobe + 1) % styles.length
  kid = styles[wardrobe] === true
  sim.setBody()
  player = avatars[wardrobe] ??= shinobi(light.actors, light.celMat, styles[wardrobe])
  player.reset(facing)
  if (portrait) pose()
  loadout()
  ui.notify(names[wardrobe])
}

function togglePortrait() {
  if (!portrait && kept()) return
  if (aerial) {
    pitch = savedPitch
    aerial = false
  }
  if (moving() || adventure.fighting) return
  chats.clear()
  if (portrait) closePortrait()
  else {
    stopCombat()
    portrait = { yaw, pitch, zoom, reach }
    pose()
  }
}
for (const [id, action] of [
  ['togglePortrait', togglePortrait],
  ['outfit', nextOutfit],
]) {
  $(id).onclick = () => {
    audio.init()
    action()
    $(id).blur()
  }
}
const down = (c) => (keys.has(c) ? 1 : 0)
const quick = quickMenu(runQuick)
const screen = () => quick.open ? 'quick' : titleScreen.visible ? 'home' : saga.page ? 'saga' : adventure.openBook ? 'adventure' : $('portraitSheet').open ? 'portrait' : atlasOpen ? 'atlas' : scroll.open ? 'arts' : ui.current
const touch = touchControls({ screen, action: perform, rotate, zoom: changeZoom, start: () => audio.init() })
const rooms = interiors({
  scene, light, camera, audio, ui, env, sim,
  restore(n) {
    charge = min(100, charge + n)
    return Math.floor(charge)
  },
})
function clearInput() {
  keys.clear()
  touch.reset()
  drag = null
  document.activeElement?.blur()
}
// The world's own actions wait while the story has the player.
function kept() {
  if (!saga.live?.engaged) return false
  ui.notify('Termine d’abord ce que tu as commencé.')
  return true
}
function enterRoom() {
  if (!rooms.near || saga.live?.engaged || rooms.active || screen() || duel.active || duel.result || chats.speaking ||
      portrait || aerial || form.active || katana.pose || cast > 0 || !sim.grounded) return
  if (navigator.userActivation?.hasBeenActive !== false) audio.init()
  clearInput()
  chats.clear()
  approach = false
  sim.haltDash()
  rooms.enter(player, time, env.place?.name || 'Konoha')
  adventure.enterBuilding(rooms.current)
}
function leaveRoom() {
  if (!rooms.active) return
  clearInput()
  adventure.exitBuilding()
  camY = p.y
  sim.reset(p, rooms.leave(p))
}
$('enterRoom').onclick = enterRoom
$('exitRoom').onclick = leaveRoom
$('roomHour').onclick = () => rooms.action('KeyT')
$('roomView').onclick = () => rooms.action('KeyP')
$('roomTalk').onclick = () => rooms.action('KeyC')
// Day, dusk, night: three turns see them all. A damaged save may ask for another
// hour, and the game must not turn for ever.
const turnTo = (hour) => { for (let i = 0; i < 3 && ui.hour !== hour; i++) ui.changeHour() }
const stagePorts = {
  scene, sim, env, duel, camera, actors: light.actors, celMat: light.celMat, notify: ui.notify, bell: audio.bell,
  burst: (pt) => fx.burst(pt, 1, 38),
  audio: () => audio.init(),
  yaw: () => yaw,
  refill(n) { charge = min(100, charge + n) },
  enterQuest(door) {
    // Use the district's actual threshold, including the per-address floor plan.
    travel(-1, [null, door.x + 1.65*sin(door.yaw), door.z + 1.65*cos(door.yaw), door.yaw, 0.1])
    rooms.scan([door], p, time, true, true)
    rooms.enter(player, time, env.place.name)
    if (rooms.active) adventure.enterBuilding(rooms.current)
    return rooms.active
  },
  leaveRoom,
  workshopView(active) {
    if (active) rooms.scan([], p, time, false)
    locals.visible = !active && env.leaf
  },
  score: () => score,
  hero: () => ({ ...hero }),
  music: audio,
  canMeet: () => !aerial && !portrait && !chats.speaking && !duel.active && !duel.result,
  faceGate() { yaw = 0; pitch = 0.16 },
  pause() {
    if (ui.current) ui.menu()
    keys.clear()
    touch.reset()
    drag = null
  },
  stop() {
    clearPowers()
    chats.clear()
    readyWeapon()
  },
  equip(save, grade, school) {
    clearPowers()
    closePortrait()
    if (!freeSession) {
      freeSession = {
        player, wardrobe, kid, where: absolute(), pitch, hour: ui.hour, score,
        boards: boards.map((b) => b.visible), spells: scroll.snapshot(), free: scroll.free,
      }
      waypoint = null
      $('freeCast').disabled = true
      $('freeCast').checked = false
    }
    const rebuild = hero?.grade !== grade || hero?.affinity !== save.affinity
    const bindings = hero && !rebuild ? scroll.snapshot() : {}
    if (rebuild) {
      const facing = player.root.rotation.y
      player.root.visible = false
      if (hero) player.dispose()
      hero = { grade, affinity: save.affinity, name: save.name }
      player = shinobi(light.actors, light.celMat, hero)
      wardrobe = 3
      kid = player.scale < 0.94
      sim.setBody(undefined, player.scale)
      player.root.position.copy(p)
      player.reset(facing)
      sim.face(facing)
    }
    scroll.setFighter('adventure.' + save.seed, save.name, { ...bindings, school })
    $('hud').hidden = false
    loadout()
  },
  travel([x, z, direction, tilt], hour, targets) {
    spell.dents.reset()
    if (targets) {
      boards.forEach((b) => (b.visible = true))
      score = 0
    }
    turnTo(hour)
    env.set(x, z, true)
    travel(-1, [null, x - env.origin.x, z - env.origin.z, direction, tilt])
  },
  challenge(person, options) { challenge(person, true, options) },
  sandals(active) {
    moves[1].cost = active ? 10 : 17
    moves[2].cost = active ? 17 : 29
  },
  restore() {
    player.dispose()
    hero = null
    const { where, spells, hour, free, boards: visible, ...old } = freeSession
    freeSession = null
    ;({ player, kid, wardrobe, score } = old)
    player.root.visible = true
    boards.forEach((b, i) => (b.visible = visible[i]))
    sim.setBody(player.beast, player.scale)
    $('freeCast').disabled = false
    $('freeCast').checked = free
    scroll.setFighter(selected.character, selected.name, spells)
    waypoint = where.target
    turnTo(hour)
    env.set(where.x, where.z, true)
    travel(-1, [null, where.x - env.origin.x, where.z - env.origin.z, where.yaw, old.pitch])
    loadout()
  },
  ceremony() {
    sim.face(0)
    player.reset(0)
    pose()
    portrait = { yaw: Math.PI, pitch: 0.18, zoom: 4.16, reach: 4.16 }
    festival = lanterns(scene, p)
    document.body.classList.add('inauguration')
    $('advHero').textContent = playerName()
    yaw = Math.PI
    zoom = reach = 4.4
    pitch = 0.27
    audio.bell(392)
  },
}
const adventure = createAdventure(stagePorts)
loadout()
// The open story. Everything it does lives in src/saga: these are its hands here.
let heroPose = null, heroSpeed = 0
const saga = createSaga({
  scene, sim, env, duel, camera, light, fx, spell, actors: light.actors, celMat: light.celMat, music: audio,
  notify: ui.notify, bell: audio.bell, burst: stagePorts.burst, audio: stagePorts.audio, yaw: () => yaw,
  home(door) {
    if (rooms.active || duel.active || duel.result || chats.speaking || !sim.grounded || portrait || aerial) {
      ui.notify('Pose les pieds au sol et termine ton action avant de rentrer.')
      return
    }
    clearInput()
    chats.clear()
    readyWeapon()
    sim.haltDash()
    rooms.enter(player, time, 'Konoha', door)
    adventure.enterBuilding(rooms.current)
  },
  roster: [...residents, ...legends],
  still: matchMedia('(prefers-reduced-motion: reduce)').matches,
  key: () => hint('C'),
  hour: () => ui.hour,
  hero: () => ({ p, figure: player.figure, yaw: player.root.rotation.y, speed: heroSpeed, grounded: sim.grounded, eye: 1.66 * player.scale, eyes: player.eyes?.() }),
  pose(next) { heroPose = next },
  mark: (target) => { waypoint = target },
  people: () => ui.menu('people'),
  go: (x, z, facing, hour) => stagePorts.travel([x, z, facing, 0.1], hour),
  wear(save) {
    artOwner = save
    stagePorts.equip({ name: save.name, affinity: save.affinity, seed: 'saga' }, save.rank, repertoire(save))
  },
  rules: fight.rules,
  fight: (people, options) => challenge(people, true, options),
  conclude: (end) => duel.conclude?.(end),
  chakra: stagePorts.refill,
  // What the blows have dug and knocked down is put back, and the hero out of the hole.
  mend: () => spell.dents.count && spell.dents.reset(),
  // Nobody talks while sliding away.
  halt: () => sim.haltDash(),
  // The view and the hero turn towards a heading, by that share of what is left.
  turn(to, share) { sim.face(yaw += Math.atan2(sin(to - yaw), cos(to - yaw)) * share) },
  compile: (object) => renderer.compileAsync?.(object, camera, scene).catch(() => {}),
  leave() { artOwner = null; if (freeSession) stagePorts.restore() },
})
let previewIn = 0
const trialRoster = [...residents, ...legends].filter(person => person.character)
const bladeRoster = trialRoster.filter(person => bladeWeapon(weaponFor(person.character)))
const trialMenu = document.createElement('div')
trialMenu.id = 'trialMenu'
trialMenu.hidden = true
trialMenu.innerHTML = '<button aria-label="Personnage précédent">‹</button><button><b>Changer</b> <span></span></button><button aria-label="Personnage suivant">›</button>'
$('fightTerms').after(trialMenu)
function trialStep(delta) {
  const blades = duel.called[1].terms?.blades
  const roster = blades ? bladeRoster : trialRoster
  const index = roster.findIndex(person => person.character === selected.character)
  rehearsal(roster[(index + delta + roster.length) % roster.length], blades)
}
trialMenu.firstElementChild.onclick = () => trialStep(-1)
trialMenu.lastElementChild.onclick = () => trialStep(1)
trialMenu.children[1].onclick = () => $('pickFighter').click()
$('tryBlades').onclick = () => {
  if (saga.live || hero || duel.active || duel.result) return
  $('exitArts').click()
  rehearsal(selected, true)
}
function rehearsal(person, blades = false) {
  if (saga.live || hero) return
  env.set(0, 159, true)
  travel(-1, [null, 0, 159, 0, .13])
  playAs(person)
  if (blades && !player.drawn) {
    player.setDrawn(true)
    loadout()
  }
  challenge(null, true, { terms: { trial: true, blades } })
}
duel.watch((event) => {
  if (event === 'start' || event === 'clear') $('tryBlades').disabled = event === 'start'
  if (event === 'clear' || event === 'surge') previewIn = 0
  if (event === 'clear') trialMenu.hidden = true
  if (event === 'start' && duel.called[1].terms?.trial) {
    const blades = duel.called[1].terms.blades
    const roster = blades ? bladeRoster : trialRoster
    previewIn = blades ? 0 : .65
    trialMenu.hidden = false
    const index = roster.findIndex(person => person.character === selected.character)
    trialMenu.querySelector('span').textContent = (index + 1) + ' / ' + roster.length
  }
})
function startBattle() {
  // The clearing facing the great gate, away from traffic and buildings.
  env.set(0, 159, true)
  travel(-1, [null, 0, 159, 0, 0.21])
  $('hud').hidden = false
  challenge(null, true, { battle: true, terms: { ring: { x: 0, z: 157, radius: 14, out: 'wall' } } })
}
const titleScreen = createHome(ui, adventure, audio, saga, startBattle)
const menuControls = padMenus(book)
setupSimplePad()
const padLaunch = new URLSearchParams(location.hash.slice(1)).has('manette')
const pad = gamepad({
  simple: twoButtons({
    enabled: simplePad,
    context: padContext,
    command: padCommand,
    lowAttack: () => !duel.airStage && sim.grounded && duel.target?.threat === 'sweep',
    progress(ratio) {
      const meter = $('padHold')
      if (ratio) meter.style.setProperty('--held', ratio)
      else if (meter.style.length) meter.style.removeProperty('--held')
    },
  }),
  screen,
  menus: {
    enter(view) {
      if (view === 'quick') return
      if (view === 'home') titleScreen.focusFirst()
      else if (view === 'saga') return
      else if (view === 'adventure') adventure.focusFirst()
      else menuControls.enter(view)
    },
    update(view, pressed, direction, rx, ry, dt) {
      if (view === 'quick') quick.update(pressed, direction)
      else if (view === 'home') titleScreen.pad(pressed, direction)
      else if (view === 'saga') saga.live.pad(pressed, direction)
      else if (view === 'adventure') adventure.pad(pressed, direction, ry, dt)
      else menuControls.update(view, pressed, direction, rx, ry, dt)
    },
  },
  change(layout) {
    if (layout) {
      touch.reset()
      document.body.classList.remove('touch')
      audio.init()
    } else if (touchScreen) document.body.classList.add('touch')
    padHints(layout)
    padLabel = ''
    if (rooms.active) rooms.refresh()
    loadout()
  },
  unplug() {
    if (quick.open) quick.close()
    if (rooms.active) leaveRoom()
    if (!screen()) ui.menu('help')
  },
  action(k) {
    audio.init()
    if (adventure.workshop.active) {
      if (['Escape','KeyX','Tab','KeyJ'].includes(k)) adventure.workshop.cancel()
      return
    }
    if (saga.live?.talking) return saga.live.key({ KeyK: 'prev', KeyH: 'next' }[k] || k)
    if (rooms.active && (k === 'KeyY' || k === 'KeyX')) return leaveRoom()
    if (rooms.active) return perform(({ KeyF: 'KeyT', KeyU: 'KeyE', KeyE: 'KeyF' })[k] || k)
    if (k === 'KeyY' && rooms.near && (pad.sprint || !(chats.nearby || saga.live?.offers))) return enterRoom()
    if (k === 'KeyK') return scroll.openBook()
    if (k === 'prev' || k === 'next') return scroll.cycle(k === 'prev' ? -1 : 1)
    if (k.startsWith('Digit')) return scroll.shortcut(Number(k.at(-1)) - 1)
    if (k === 'KeyY' && !duel.active) k = 'KeyC'
    // The right shoulder holds the guard: the thumb never leaves the blows.
    // With the guard held, the jump becomes the great one, unless a blow comes low.
    else if (k === 'Space' && duel.active && pad.guard && !duel.airStage && !duel.fighters.some((f) => f.standing && f.threat === 'sweep')) k = 'KeyF'
    else if (k === 'KeyF' && duel.active) k = 'KeyC'
    if (k === 'KeyX' && chats.speaking) return chats.clear()
    perform(k)
  },
})
function padContext() {
  if (adventure.workshop.active) return 'workshop'
  if (rooms.active) return 'inside'
  if (saga.live?.talking || chats.speaking) return 'dialogue'
  if (duel.result) return 'result'
  if (duel.active) return 'fight'
  if (saga.live?.trial) return saga.live.still ? 'trial' : 'running'
  if (saga.live?.practiceChallenge) return 'intro'
  if (portrait || aerial) return 'photo'
  return 'field'
}
function padCommand(mode, kind) {
  audio.init()
  const back = kind === 'back'
  if (mode === 'inside') {
    if (!rooms.simpleAction(kind)) leaveRoom()
    return
  }
  if (mode === 'workshop') {
    if (back) adventure.workshop.cancel()
    return
  }
  if (mode === 'dialogue') {
    if (saga.live?.talking) return saga.live.key(back ? 'KeyX' : kind === 'primary' ? 'KeyC' : kind)
    if (back) chats.clear()
    else if (kind === 'primary') chats.talk()
    return
  }
  if (kind === 'hold') return openQuick(mode === 'fight')
  if (mode === 'result') {
    if (!back) challenge()
    return
  }
  if (mode === 'trial' || mode === 'running') {
    if (back) return perform(mode === 'trial' ? 'KeyX' : 'Space')
    saga.live.key('KeyC')
    return
  }
  if (mode === 'fight') {
    freeLook = 0
    if (kind === 'jump') return perform('Space')
    if (back) return perform('KeyX')
    if (adventure.wantsTechnique && !recharge.has(scroll.active.id)) return perform('KeyE')
    if (!approachOnHold()) perform('KeyU')
    return
  }
  if (mode === 'photo') return perform(portrait ? 'KeyP' : 'KeyB')
  if (back) return perform('Space')
  if (chats.nearby || saga.live?.offers) return perform('KeyC')
  if (rooms.near) return enterRoom()
  perform(adventure.wantsTechnique ? 'KeyE' : 'KeyU')
}
function runQuick(action) {
  if (action === 'door') return enterRoom()
  if (action === 'arts') return scroll.openBook()
  if (action === 'cast') return power(0)
  if (action === 'book') return adventure.open()
  if (action === 'support') return adventure.support()
  if (action === 'people') return ui.menu('people')
  perform(action)
}
function openQuick(combat) {
  clearInput()
  const weapon = weaponFor(playerKey()) && [player.drawn ? 'Ranger' : 'Dégainer', 'KeyL']
  const changeForm = !saga.live && bond() && [form.active ? 'Reprendre forme humaine' : 'Transformation', 'KeyO']
  const options = ['Pause', 'Escape']
  const equipped = [scroll.active.name, 'cast']
  const arts = ['Choisir une technique', 'arts']
  const support = adventure.running && !$('supportCall').hidden && ['Soutien', 'support']
  if (combat) {
    quick.show('Combat', [
      equipped, [duel.elan.full ? 'Ultime' : 'Frappe lourde', 'KeyY'],
      duel.foes.length > 1 && ['Changer d’adversaire', 'KeyR'],
      ['Autres actions', [arts, weapon, changeForm, support, ['Sauter', 'Space'], ['Super saut', 'KeyF'],
        duel.canSwap && ['Permutation', 'KeyC'], !trialMenu.hidden && ['Changer de personnage', 'PageDown']]],
      options, !adventure.running && ['Quitter le duel', 'KeyH'],
    ])
    return
  }
  quick.show('Menu', [
    rooms.near && ['Entrer', 'door'],
    chats.nearby && ['Défier', 'KeyH'],
    saga.live ? ['Journal', 'KeyJ'] : adventure.running ? ['Journal', 'book'] : ['Rencontres', 'people'],
    saga.live && ['Sacoche', 'Tab'],
    ['Carte', 'KeyG'],
    ['Techniques', [equipped, arts, weapon, changeForm, ['Super saut', 'KeyF'], ['Esquive', 'KeyX']]],
    ['Autres actions', [
      !chats.nearby && !adventure.running && ['Duel', 'KeyH'],
      ['Carte locale', 'KeyM'], ['Recentrer', 'KeyR'], ['Portrait', 'KeyP'],
      ['Vue aérienne', 'KeyB'], support, !hero && ['Tenue', 'KeyN'],
      !saga.live && !adventure.running && ['Aventure', 'book'],
    ]],
    options,
  ])
}
let padLabel = ''
function updatePadBar() {
  const mode = padContext()
  const field = mode === 'field'
  const trial = mode === 'trial' || mode === 'running'
  const first = !field ? (trial ? 'Agir' : '') :
    chats.nearby ? 'Parler' : saga.live?.offers ? 'Agir' : rooms.near ? 'Entrer' :
      adventure.wantsTechnique ? 'Technique' : 'Frapper'
  const label = mode + first + hint('U')
  if (label === padLabel) return
  padLabel = label
  const combat = mode === 'fight'
  const hold = $('padHold')
  hold.hidden = !(field || combat || mode === 'photo')
  const button = hold.querySelector('kbd')
  button.dataset.key = combat ? 'X' : 'U'
  button.textContent = hint(button.dataset.key)
  const bar = $('padField')
  bar.hidden = !(field || trial)
  if (!bar.hidden) {
    bar.querySelector('b').textContent = t(first)
    bar.lastElementChild.querySelector('b').textContent = t(mode === 'trial' ? 'Annuler' : 'Sauter')
  }
}

const movement = () => touch.x || touch.z || touch.glide ? touch : pad
const moving = () => movement().x || movement().z || ['KeyW', 'KeyS', 'KeyA', 'KeyD'].some((k) => keys.has(k))
addEventListener('keydown', (e) => {
  if (quick.open) return quick.key(e)
  if (titleScreen.visible) return titleScreen.key(e)
  if (saga.page) return
  if (adventure.workshop.active) return adventure.workshop.key(e)
  if (adventure.openBook) {
    if (e.repeat && (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape')) return e.preventDefault()
    return adventure.key(e)
  }
  if (turnPhone.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
  // Keep the movement cluster physical, but M is on Semicolon on AZERTY.
  const k = e.key.toLowerCase() === 'm' ? 'KeyM' : e.code
  if (rooms.active || (k === 'Enter' && rooms.near && !screen())) {
    e.preventDefault()
    if (rooms.active) {
      audio.init()
      keys.add(k)
      perform(k)
    } else enterRoom()
    return
  }
  if (k !== 'Escape' && e.target.closest?.('#peopleFilters')) return
  if (atlasOpen) {
    if (k === 'Escape' || (k === 'KeyG' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'SELECT')) {
      e.preventDefault()
      closeAtlas()
    }
    return
  }
  if (k === 'Tab' && !screen() && !e.shiftKey) {
    e.preventDefault()
    return perform(k)
  }
  if (saga.live?.talking) {
    e.preventDefault()
    return perform(k)
  }
  if (!ui.current && scroll.handle(e, k)) return
  if (k === 'Space' && !ui.current) e.preventDefault()
  if (!ui.current) keys.add(k)
  perform(k)
})
function perform(k) {
  if (rooms.active) {
    if ((k === 'Tab' || k === 'KeyJ') && adventure.inBuilding) return adventure.open()
    if (k === 'Enter' || k === 'Escape') return leaveRoom()
    return rooms.action(k)
  }
  if (saga.live && (saga.live.talking || (!duel.active && !duel.result)) && !screen() && saga.live.key(k)) return
  if (k === 'Tab') return saga.live ? saga.live.bag() : adventure.open()
  if (!trialMenu.hidden && !screen() && (k === 'PageUp' || k === 'PageDown')) return trialStep(k === 'PageUp' ? -1 : 1)
  if (duel.result && !['KeyH', 'KeyI', 'Escape', 'KeyJ'].includes(k)) return
  if (k === 'KeyG') {
    openAtlas()
    return
  }
  if (k === 'KeyJ' && saga.live && !ui.current) return saga.live.journal()
  if (k === 'KeyJ' && hero && !ui.current && !saga.live) return adventure.open()
  if (k === 'KeyJ') {
    keys.clear()
    drag = null
    ui.menu(ui.current === 'people' ? '' : 'people')
    return
  }
  if (k === 'KeyV') {
    if (!env.plan) {
      if (!ui.current) ui.notify('Quartiers accessibles en ville · G pour choisir une destination')
      return
    }
    keys.clear()
    drag = null
    ui.menu(ui.current === 'wards' ? '' : 'wards')
    return
  }
  if (k === 'Escape' || k === 'KeyM') {
    keys.clear()
    drag = null
    if (!ui.current && k === 'KeyM') $('openMap').click()
    else ui.menu(ui.current ? '' : 'help')
    return
  }
  if (atlasOpen || ui.current || scroll.open) return
  audio.init()
  if (fight.key(k)) return
  if (k === 'KeyB' && (aerial || !kept())) {
    chats.clear()
    closePortrait()
    approach = false
    aerial = !aerial
    if (aerial) {
      savedPitch = pitch
      pitch = 0.16
      ui.notify(simplePad() ? hint('X') + ' · ' + t('Retour') : 'Vue aérienne · ' + zoomHint() + ' pour zoomer · ' + hint('B') + ' pour revenir')
    } else pitch = savedPitch
  }
  if (aerial && (k === 'KeyC' || k === 'KeyP' || k === 'KeyR')) {
    aerial = false
    pitch = savedPitch
  }
  if (k === 'KeyO') transform()
  if (k === 'KeyN' && adventure.support()) return
  if (k === 'KeyN') nextOutfit()
  if (k === 'KeyL') toggleWeapon()
  if (k === 'KeyU' && !chats.speaking) strike()
  if (k === 'KeyY' && !chats.speaking) sendFlying()
  if (k === 'KeyP') togglePortrait()
  if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'Space', 'KeyR'].includes(k)) closePortrait()
  if (k === 'KeyH') challenge()
  if (k === 'KeyC') {
    chats.talk()
    if (chats.speaking) stopCombat()
  }
  if (k === 'KeyR' || k === 'KeyP' || k === 'KeyE' || k === 'KeyX' || k === 'KeyF') chats.clear()
  if (k === 'KeyT' && !kept()) ui.changeHour()
  if (k === 'KeyR') {
    approach = false
    yaw = player.root.rotation.y
    pitch = player.beast?.factor ? 0.46 : 0.12
    reach = zoom = defaultZoom()
  }
  if (k === 'KeyI') $('hud').hidden = !$('hud').hidden
  if (k === 'Space') {
    if (duel.pursuing || duel.airStage === 'slam') return
    if (
      duel.requestChase() ||
      (duel.active && fight.hands.launchQueued && !(katana.pose?.launcher && katana.pose.phase >= 0.45))
    ) {
      followRequested = true
      return
    }
    if (!duel.rooted && !duel.stun && sim.jump()) {
      audio.swing()
      fx.burst(p, 1, 25, 2.4)
    }
  }
  if (k === 'KeyE') power(0)
  if (k === 'KeyX') power(1)
  if (k === 'KeyF') power(2)
}
addEventListener('keyup', (e) => {
  keys.delete(e.code)
  adventure.workshop.up(e.code)
})
addEventListener('blur', () => {
  keys.clear()
  drag = null
})
function resizeView() {
  if (contextLost) return
  light.resize()
  if (titleScreen.visible || saga.page || adventure.openBook || atlasOpen || ui.current || scroll.open) {
    if (rooms.active) light.draw(rooms.current.time, rooms.position, rooms.current.scene)
    else light.draw(time, p)
  }
}
addEventListener('resize', resizeView)
function buffering() {
  return followRequested || (duel.airStage === 'chase' && duel.airAge < 0.154)
}
function lockedOn() {
  return duel.active && (duel.surging || (!freeLook && !portrait && !aerial))
}
// Use a normal forward step while the target is out of striking range.
// Steering, a manual guard or releasing the button gives control back at once.
const forwardStep = { x: 0, z: -1, sprint: false, glide: false }
function approachOnHold() {
  if (!simplePad() || !pad.attack || pad.heavy || pad.guard || !lockedOn() || moving() ||
      !sim.grounded || sim.evading || katana.pose || cast > 0 || duel.airStage || duel.rooted ||
      duel.stun || duel.surging || duel.paused || saga.live?.still || chats.speaking) return false
  const to = duel.position
  return abs(to.y - p.y) < 1.25 && Math.hypot(to.x - p.x, to.z - p.z) > 3.8 + duel.padding && duel.visible
}
function attackYaw() {
  if (duel.pursuing) return duel.airAim
  return lockedOn() ? Math.atan2(p.x - duel.position.x, p.z - duel.position.z) : yaw
}
function strike(repeat = false) {
  if (duel.result) return
  if (saga.live?.struck()) return
  if (sim.evading || duel.stun) {
    // Let a tap during an escape arm the response without cancelling the step.
    bufferedStrike = 0.23
    return
  }
  if (buffering()) {
    earlyHits = Math.min(3, earlyHits + 1)
    return
  }
  readyWeapon()
  duel.active ? fight.light(repeat) : katana.press(attackYaw(), pitch)
}
function sendFlying() {
  if (duel.result) return
  if (!duel.active) {
    ui.notify(hint('H') + ' · Commence un duel pour projeter un adversaire')
    return
  }
  if (buffering()) {
    earlyDrop = true
    return
  }
  fight.heavy({ sprint: !!(down('ShiftLeft') || down('ShiftRight') || pad.sprint || touch.sprint) })
}
canvas.onpointerdown = (e) => {
  if (e.pointerType === 'touch' || atlasOpen || ui.current || scroll.open) return
  audio.init()
  canvas.setPointerCapture(e.pointerId)
  drag = { x: e.clientX, y: e.clientY, dist: 0, id: e.pointerId, button: e.button, start: time, held: false }
  // In a duel a blow leaves with the press, not with the release.
  if (!duel.active || !melee() || rooms.active || e.button === 1) return
  drag.held = true
  e.button ? sendFlying() : strike()
}
canvas.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  rotate(dx, dy)
  drag.x = e.clientX
  drag.y = e.clientY
  drag.dist += Math.hypot(dx, dy)
}
function rotate(dx, dy) {
  if (rooms.active) return rooms.rotate(dx, dy)
  approach = false
  if (chats.speaking) {
    dialogueOrbit = clamp(dialogueOrbit - dx * 0.0046, -1.23, 1.23)
    dialogueLift = clamp(dialogueLift + dy * 0.00186, -0.32, 0.37)
  } else {
    freeLook = 1.5
    yaw -= dx * 0.0046
    pitch = clamp(pitch + dy * 0.0042, -0.92, 1.33)
  }
}
canvas.onpointerup = (e) => {
  if (e.pointerType === 'touch') return
  if (
    !rooms.active &&
    !chats.speaking &&
    drag &&
    drag.id === e.pointerId &&
    drag.dist < 5 &&
    !drag.held &&
    !ui.current &&
    !atlasOpen &&
    !scroll.open
  ) {
    if (e.button === 0 && melee()) {
      strike()
    } else if (e.button === 0 || e.button === 2) {
      power(0, { x: (2 * e.clientX) / innerWidth - 1, y: 1 - (2 * e.clientY) / innerHeight })
    }
  }
  drag = null
}
canvas.onpointercancel = () => (drag = null)
canvas.onwheel = (e) => changeZoom(e.deltaY)
function changeZoom(delta) {
  if (rooms.active) return rooms.zoom(delta)
  if (aerial) {
    aerialDistance = clamp(aerialDistance + delta * 0.084, 48, 228)
    return
  }
  if (chats.speaking) dialogueZoom = clamp(dialogueZoom + delta * 0.00156, 0.675, 1.58)
  else
    reach = clamp(
      reach + delta * (player.beast?.factor ? 0.014 : 0.005),
      1.01,
      player.beast?.factor || duel.beast?.factor ? 38 : 10.3,
    )
}
canvas.oncontextmenu = (e) => e.preventDefault()
// A background tab or a lost WebGL context must not advance a fight or
// feed a long gap into the resolution controller on the first frame back.
let playingFrame = false
document.addEventListener('visibilitychange', () => { last = 0 })
function frame(now) {
  requestAnimationFrame(frame)
  if (document.hidden || contextLost) {
    last = 0
    return
  }
  const frameTime = last ? (now - last) / 1000 : 1 / 60
  const sample = last > 0 && playingFrame
  const elapsed = clamp(frameTime, 0.001, 0.05)
  last = now
  pad.poll(now, elapsed)
  if (quick.open || titleScreen.visible || saga.page || adventure.openBook || atlasOpen || ui.current || scroll.open) {
    playingFrame = false
    if (scroll.open) preview.frame(elapsed)
    touch.reset()
    keys.clear()
    return
  }
  playingFrame = true
  if (sample) light.adapt(frameTime)
  beginFigureFrame(light.mobile, duel.active || frameTime > 0.024, saga.live?.opening)
  if (adventure.workshop.active) {
    time += elapsed
    player.root.visible = false
    const focus = adventure.workshop.focus ?? (adventure.workshop.sceneDialogue ? V(p.x,p.y,p.z-3) : p)
    light.u.subjectPoint.value.copy(focus)
    adventure.workshop.update(elapsed, time, pad)
    light.draw(time, focus)
    return
  }
  if (rooms.active) {
    rooms.frame(elapsed, keys, movement(), pad)
    adventure.inside(elapsed)
    return
  }
  const dt = impacts.clock(elapsed, duel.position) * fight.pace(elapsed)
  if (duel.result) {
    const slow = dt * 0.32
    time += slow
    // Let the winning strike follow through without resolving another hit.
    if (duel.result === 'win' && (katana.pose || duel.airStage === 'ground')) {
      const state = duel.airStage === 'ground' ?
        sim.step(slow, noMovement, yaw, audio, fx, time) :
        { facing: player.root.rotation.y, combat: true, grounded: sim.grounded, forward: 1,
          strafe: 0, speed: 0, velocity: 0, verticalSpeed: 0, travelled: 0, turn: 0, dash: 0,
          impact: 0, climb: false, flight: false, clearance: 0 }
      player.root.position.copy(p)
      const pose = katana.settle(slow)
      player.animate(time, slow, state, 0, pose?.yaw ?? state.facing, sim.floor, false, pose)
    }
    katana.afterPose(player, slow)
    const verdict = duel.result, rival = duel.person
    const target = duel.resolve(elapsed, slow, time)
    if (target && duel.airStage === 'ground') {
      // The landing can be several metres below the last airborne frame.
      // Settle the lens on the fighters without moving the boom through scenery.
      const aim = p.clone().lerp(target, 0.5)
      aim.y += 0.98
      const old = camera.quaternion.clone()
      camera.lookAt(aim)
      camera.quaternion.slerp(old, Math.exp(-elapsed * 5))
    }
    if (!duel.result) {
      if (saga.live) saga.live.outcome(verdict === 'win', rival)
      else adventure.outcome(verdict)
      if (adventure.openBook) return
      resetSequence()
      katana.clear()
      drag = null
    } else {
      fx.update(slow)
      // The last technique dies away in real time behind the final image.
      spell.linger?.(elapsed)
      // So does a flash of lightning: the sky does not move on during that image.
      light.u.storm.value.y *= Math.exp(-7.5 * elapsed)
      showDuel()
      fight.render(elapsed, drawFight)
      return
    }
  }
  time += dt
  form.update(dt, player, p)
  if (form.active && !form.left && !duel.surging) returnHuman()
  showSeal()
  const input = movement()
  if (input.x || input.z) closePortrait()
  if (pad.zoom) changeZoom(pad.zoom * elapsed * 1080)
  if (down('ArrowDown') || down('ArrowUp') || pad.lookY || pad.lookX) approach = false
  if (opening && (!approach || portrait || aerial || Math.hypot(p.x, p.z - 172) > 0.6)) {
    $('location').classList.remove('opening')
    opening = false
  }
  if (approach && !portrait) {
    const advance = clamp((172 - p.z) / 24)
    pitch = -0.199 + 0.31 * advance * advance * (3 - 2 * advance)
    if (advance === 1) approach = false
  }
  const horizontal = (down('ArrowLeft') - down('ArrowRight') - pad.lookX * 1.35) * dt
  const vertical = (down('ArrowDown') - down('ArrowUp') + pad.lookY * 1.2) * dt
  if (chats.speaking) {
    dialogueOrbit = clamp(dialogueOrbit + horizontal * 1.178, -1.23, 1.23)
    dialogueLift = clamp(dialogueLift + vertical * 0.529, -0.32, 0.37)
  } else {
    if (horizontal || vertical || drag?.dist > 2) freeLook = 1.5
    freeLook = Math.max(0, freeLook - dt)
    if (lockedOn()) {
      const angle = Math.atan2(p.x - duel.position.x, p.z - duel.position.z) - yaw
      const turn = Math.atan2(sin(angle), cos(angle)) * (1 - Math.exp(-elapsed * 9.5))
      // Changing targets across a formation should not whip the lens around.
      yaw += duel.battle ? clamp(turn, -4.5 * elapsed, 4.5 * elapsed) : turn
    }
    yaw += horizontal * 1.93
    pitch = clamp(pitch + vertical * 1.23, -0.92, 1.33)
  }
  recover -= dt
  if (scroll.free) charge = 100
  else if (recover <= 0) charge = min(100, charge + dt * (saga.live?.haste ?? 1) * (adventure.has('breath') ? 17.55 : 13))
  for (const [id, left] of recharge) {
    if (left <= dt) recharge.delete(id)
    else recharge.set(id, left - dt)
  }
  for (const move of moves) if (move) move.left = max(0, move.left - dt)
  if (chats.speaking && moving()) chats.clear()
  details.update(p.x, p.y, p.z)
  // Buffer jump through the wind-up, but pursue only if the blow landed.
  if (followRequested) {
    if (duel.airStage === 'launch') {
      duel.requestChase()
      if (duel.beginChase()) {
        katana.clear()
        freeLook = 0
        followRequested = false
      }
    } else if (!duel.active || !fight.hands.launchQueued || (katana.pose?.launcher && katana.pose.phase >= 0.45))
      resetSequence()
  }
  if (duel.airStage === 'slam') sim.dive()
  const assist = duel.pursuit(dt)
  const immobilized = duel.rooted || duel.stun || duel.surging || assist || saga.live?.still
  const lock = lockedOn() && !assist ? {
    pose: katana.pose,
    rooted: duel.rooted || duel.stun,
    // The guard has its own button: a step back is only a step back.
    canGuard: false,
    padding: duel.padding,
    get visible() { return duel.visible },
  } : null
  const closing = !immobilized && approachOnHold()
  const [steps, lean] = immobilized ? [noMovement, null] : fight.steer(keys, closing ? forwardStep : input)
  const exploring = saga.live && !saga.live.engaged && !immobilized && !duel.active && !duel.result &&
    !chats.speaking && !katana.pose && !player.beast && cast <= 0
  const mastery = exploring ? Number(saga.live.save.flags?.['liberte.vitesse']) || 0 : null
  const state = sim.step(dt, steps, yaw, audio, fx, time, assist, lean, lock, mastery)
  if (assist && duel.airStage === 'chase') fx.trail(p, time, 1)
  // Cross a streaming boundary without changing velocity, camera angle
  // or travel distance. Projectiles move into the same local coordinate frame.
  const ox = env.origin.x,
    oy = env.origin.y,
    oz = env.origin.z
  if (env.set(ox + p.x, oz + p.z)) {
    const delta = V(ox, oy, oz).sub(env.origin)
    p.add(delta)
    // Keep prints fixed to the terrain while crossing a floating-origin seam.
    for (const step of light.u.treads.value) {
      step.x += delta.x
      step.y += delta.z
    }
    camY += delta.y
    saga.live?.shift(delta)
    spell.shift(delta)
    duel.shift(delta)
    impacts.shift(delta)
    katana.shift()
    details.update(p.x, p.y, p.z)
    fx.update(5)
    $('mapLabel').textContent = env.leaf ? 'Carte' : env.plan ? 'Quartiers' : 'Konoha'
  }
  audio.landscape(env.place, env.sky ?? env.region?.biome, p, light.u.night.value)
  if (env.struck && !env.struck.heard) (env.struck.heard = true), audio.thunder(env.struck.far)
  player.root.position.copy(p)
  techniques(time, p, state)
  const heldClick =
    !chats.speaking && drag?.button === 0 && drag.dist < 5 && melee() && time - drag.start > 0.24
  if (heldClick) drag.held = true
  const heldStrike = heldClick || (!chats.speaking && (keys.has('KeyU') || (pad.attack && !closing) || touch.attack))
  if (previewIn > 0 && !duel.paused && (previewIn -= dt) <= 0 && !katana.pose && duel.canSurge) fight.heavy()
  if (!buffering()) {
    if (duel.pursuing) {
      if (earlyDrop) katana.special(duel.airAim, pitch, true)
      else for (let j = 0; j < earlyHits; j++) strike()
    }
    earlyHits = 0
    earlyDrop = false
    bufferedStrike = Math.max(0, bufferedStrike - dt)
    if ((heldStrike || bufferedStrike) && !sim.evading && !duel.stun && !katana.pose && cast <= 0 &&
        duel.airStage !== 'slam' && duel.airStage !== 'launch') {
      strike(!bufferedStrike)
      bufferedStrike = 0
    }
  }
  const continueCombo = heldStrike && !buffering() && !katana.pose?.launcher && !katana.pose?.branch && fight.repeats && duel.airStage !== 'slam'
  fight.before(dt)
  katana.update(dt, attackYaw(), pitch, state, continueCombo)
  fight.after(dt, state, cast > 0)
  if (katana.pose) state.guarding = false
  saga.live?.round(dt)
  duel.update(dt, time, state)
  fight.update(elapsed)
  // Held for a dialogue: the hero stands up straight, face in the picture.
  state.combat = duel.active && !portrait && !saga.live?.talking
  state.flinch = duel.flinch
  state.parry = duel.parry
  if (state.combat) {
    state.combatFloor = sim.floor
    state.rival = duel.position
    state.rivalEye = duel.target?.body?.eye
    state.reaction = duel.stung ?? duel.heroPose
    state.danger = duel.target?.threat
  }
  player.root.position.copy(p)
  if ((katana.pose || duel.rooted || duel.stun || assist) && spell.cancelRasengan()) cast = 0
  const release = katana.pose ?? spell.pose
  light.release = release
  let ankle = null
  if (player.animate(time, dt, state, cast, release?.yaw ?? yaw, sim.floor, !!portrait, release)) {
    audio.step(state.water || p.y < 0)
    if (state.water) ankle = player.stance.getWorldPosition(V())
    else if (abs(p.y - env.ground(p.x, p.z, 0.12)) < 0.087) {
      // Use the animated ankle that just made contact, even during a turn.
      const print = player.stance.getWorldPosition(V())
      light.u.treads.value[stepIndex].set(print.x, print.z, state.facing, time)
      stepIndex = (stepIndex + 1) % light.u.treads.value.length
    }
  }
  wake(dt, time, p, state, ankle, exploring)
  if (release?.launcher)
    impactPose(player, {
      kind: 'uppercut',
      side: 1,
      phase: release.phase,
      age: release.phase * release.duration,
      weight: 1,
    })
  else if (duel.airStage === 'chase')
    impactPose(player, {
      kind: 'chase',
      side: 1,
      age: duel.airAge,
      weight: clamp((0.245 - duel.airAge) / 0.097),
    })
  if (duel.heroPose && !release && !saga.live?.talking) impactPose(player, duel.heroPose)
  katana.afterPose(player, dt)
  impacts.afterPose(player)
  // Keep the side-on view through the last hit. The ordinary camera
  // returns only when both combat rigs have finished their recovery.
  if (duel.result) {
    showDuel()
    fight.render(elapsed, drawFight)
    return
  }
  cast -= dt
  camY = followHeight(camY, p.y, dt, state.grounded && !duel.active && !state.dash)
  visitors.sync(p)
  chats.update(
    p,
    !adventure.running && !saga.live?.busy && state.grounded && state.velocity < 6 && !portrait && !aerial && !duel.active && !katana.pose,
    env.people,
    yaw,
    env.leaf,
    env.guests,
  )
  const person = chats.speaking
  heroSpeed = state.velocity
  if (person) saga.live?.meet(person)
  light.u.subjectPoint.value.copy(person || p)
  light.u.speaking.value = person ? 1 : 0
  speakingTime = person ? speakingTime + dt : 0
  if (person) closePortrait()
  else {
    dialogueZoom = 1
    dialogueOrbit = dialogueLift = 0
  }
  zoom += (reach - zoom) * (1 - Math.exp(-dt * 16))
  const cameraLift = player.beast
    ? portrait
      ? player.beast.eye - 1.42
      : player.beast.factor
        ? player.beast.eye * 0.84 - 1.19
        : player.beast.large
          ? 1.94
          : player.beast.eye * 0.82 - 0.79
    : wardrobe === -1 || hero
      ? 1.54 * (player.scale - 1)
      : 0
  const space = portrait || aerial ? 0 : spell.giant
  // Orbit the boom independently of the attack axis. At short range,
  // both silhouettes should be visible, even during a drawn-weapon combo.
  const follow = lockedOn()
  const gap = follow ? Math.hypot(p.x - duel.position.x, p.z - duel.position.z) : 0
  const giant = !aerial && !portrait && (player.beast?.factor || duel.beast?.factor)
  // Blend between a centred versus view and an over-the-shoulder view for
  // ranged techniques. Ease out sooner in a narrow portrait viewport.
  const width = clamp(camera.aspect / 1.36, 0.52, 1)
  const close = follow && !giant ? clamp((7.9 - gap / width) / 5.85) : 0
  const track = fight.lens(elapsed, impacts.frame(elapsed, duel, !freeLook && !portrait && !aerial, close))
  // Keep the space between the two pairs of hands visible. Resume the
  // normal side view when the double lets go, without changing aim.
  const forming = release?.partner && release.age < release.windup * 0.9
  const flank = follow && duel.battle && !giant ? 0.21 + 0.12 * close :
    follow && giant
      ? clamp(1.22 - gap * 0.026, 0.48, 1.22)
      : follow
        ? clamp(2.3 / (gap + 0.34), 0.11, 0.55) + (forming ? 0.11 : 0.73) * close
        : 0
  if (portrait || aerial || !duel.active) duelOffset = 0
  else duelOffset += (flank + track.tracking * (1.17 - flank) - duelOffset) * (1 - Math.exp(-elapsed * 9))
  // A side view keeps a human opponent visible in front of the giant.
  const center = giant && follow ? p.clone().lerp(duel.position, 0.45) : track.center
  if (giant && !follow && player.beast?.factor) {
    // Leave the reticle clear of the upward spread of the tails.
    const side = zoom * (camera.aspect < 1 ? 0.215 : 0.31)
    center.addScaledVector(V(cos(yaw), 0, -sin(yaw)), side)
  }
  const raised = giant && duel.beast?.factor && !player.beast?.factor
  const span =
    giant && duel.active
      ? Math.max(zoom, (raised ? duel.beast.chase * 0.69 : 0) + Math.min(5, gap * 0.29))
      : giant && player.beast?.factor
        ? zoom * 1.14
        : zoom - track.framing * clamp(zoom - 3.62, 0, 0.97) * width * (1 - track.tracking)
  const framingMove = followTravel(state, dt, camY,
    exploring && !portrait && !aerial && !freeLook && zoom > 3.96)
  player.root.visible = sim.positionCamera(
    camera,
    yaw + duelOffset + track.swing,
    pitch + track.tilt,
    span + 1.66 * space + track.zoom + framingMove.zoom,
    elapsed,
    camY + framingMove.height + (raised ? duel.beast.eye * 0.48 : cameraLift) + 0.55 * space + track.height -
      0.58 * track.framing * (1 - track.tracking),
    kid,
    !form.active && wardrobe === 0,
    center,
    giant,
    giant && !follow && player.beast?.factor ? trace : null,
    track.framing,
  )
  if (festival && portrait) {
    const age = festival.update(dt)
    const a = yaw + (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.32 * Math.exp(-age * 0.52))
    const offset = camera.aspect > 1 ? 0.74 : 0
    const aim = V(p.x + offset * cos(a), p.y + 1.1, p.z - offset * sin(a))
    camera.position.copy(aim).addScaledVector(V(sin(a) * cos(pitch), sin(pitch), cos(a) * cos(pitch)), zoom)
    camera.lookAt(aim)
    player.root.visible = true
  }
  if (player.beast && portrait) {
    const { eye, z } = player.beast
    const front = player.root.rotation.y
    const center = V(p.x + sin(front) * z, p.y + eye * 0.91, p.z + cos(front) * z)
    camera.position
      .copy(center)
      .addScaledVector(V(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)), zoom)
    camera.lookAt(center)
    player.root.visible = true
  }
  if (aerial && !person) {
    const rise = clamp(0.65 + pitch * 0.64, 0.33, 1.35)
    // Preserve manual steering and keep the walls in view when
    // opening the overhead camera on the forest approach.
    const center =
      p.z -
      (env.leaf
        ? Math.min(1, clamp((56 - Math.abs(p.x)) / 48), clamp((p.z - 105) / 63), clamp((262 - p.z) / 85)) *
          Math.min(92, aerialDistance * 0.85)
        : 0)
    camera.position.set(
      p.x + sin(yaw) * aerialDistance * cos(rise),
      p.y + aerialDistance * sin(rise),
      center + cos(yaw) * aerialDistance * cos(rise),
    )
    camera.position.y = max(camera.position.y, sim.floor(camera.position.x, camera.position.z) + 7)
    camera.lookAt(p.x, p.y + 6, center)
    camera.fov = 64
    camera.updateProjectionMatrix()
    player.root.visible = true
  }
  if (home.visible) for (const o of world.detail) o.mesh.visible = o.p.distanceToSquared(p) < o.limit ** 2
  if (person) {
    // Cut to a portrait just in front of the interlocutor. Controls and
    // the follow camera stay in their previous state until the player exits.
    const facing = Math.atan2(person.x - p.x, person.z - p.z)
    const gap = Math.atan2(sin(facing - person.yaw), cos(facing - person.yaw))
    const turn = person.yaw + Math.PI + clamp(gap, -0.84, 0.84) * 0.66 + 0.079 * sin(speakingTime * 0.88)
    const sasuke = person.character === 'sasuke',
      sakura = person.character === 'sakura'
    const scale = person.scale ?? (sakura ? 0.956 : sasuke ? 1.023 : 1)
    const close = person.lineIndex === 1
    const push = 1 - Math.exp(-speakingTime * 2.7)
    const pushIn = close ? 1 - Math.exp(-person.elapsed * 3.6) : 0
    const gapToFace = sasuke ? 1.38 : sakura ? 1.164 : person.walker ? 1.128 : person.legend ? 1.32 : 1.26
    const distance =
      gapToFace *
      scale *
      dialogueZoom *
      (camera.aspect < 1 ? 1.29 : 1) *
      (1.14 - 0.14 * push - 0.137 * pushIn)
    const height = person.y + (sakura ? 1.623 : person.walker ? 1.564 : 1.57) * scale
    const offset = (sasuke ? -0.048 : sakura ? -0.032 : 0) * scale
    const eyeHeight = person.y + (person.walker ? 1.608 : 1.621) * scale
    // The cap, crown and hair tips need extra headroom as the lens moves in.
    const crown =
      person.character === 'naruto'
        ? 1.985
        : sasuke
          ? 1.951
          : sakura
            ? 1.897
            : person.legend
              ? 2.005
              : person.kind === 2
                ? 1.998
                : 1.928
    const framing = ((sasuke ? 0.279 : sakura ? 0.233 : 0.191) * distance) / gapToFace
    const aimY = Math.max(
      eyeHeight - framing,
      Math.min(eyeHeight, person.y + crown * scale - 0.409 * distance),
    )
    // Keep the listener fixed while a player inspects the profile.
    person.focusYaw = turn + 0.054 * pushIn - Math.PI
    const shoulder = turn + 0.054 * pushIn + dialogueOrbit
    camera.position.set(
      person.x + distance * sin(shoulder),
      height + dialogueLift * scale,
      person.z + distance * cos(shoulder),
    )
    camera.lookAt(person.x + offset * cos(shoulder), aimY, person.z - offset * sin(shoulder))
    if (person.beast) {
      const { eye, z, dialogue } = worldBeast(person)
      const cx = person.x + z * sin(person.yaw)
      const cz = person.z + z * cos(person.yaw)
      const size = { akamaru: 1.58, kamatari: 1.68, tonton: 0.9, pakkun: 0.95 }[person.character] ?? dialogue
      const space = size * dialogueZoom * (camera.aspect < 1 ? 1.23 : 1) * (1.06 - 0.09 * pushIn)
      const cy = person.y + eye
      camera.position.set(
        cx + space * sin(shoulder),
        cy + size * (0.105 + dialogueLift),
        cz + space * cos(shoulder),
      )
      camera.lookAt(cx, cy - 0.067 * size, cz)
    }
    camera.fov = 45
    camera.updateProjectionMatrix()
    if (saga.live && !person.beast && !person.character) streetPortrait(camera, person, p, speakingTime, dialogueOrbit, dialogueLift, dialogueZoom, sim)
    player.root.visible = false
  }
  if (saga.live) {
    const stick = movement()
    saga.live.update(dt, time, {
      looking: !!(aerial || portrait || drag || person || Math.abs(pitch-.1)>.035 || Math.abs(yaw)>.035),
      strikePose: katana.pose,
      x: stick.x + down('KeyD') + down('ArrowRight') - down('KeyA') - down('ArrowLeft'),
      y: -stick.z + down('KeyW') + down('ArrowUp') - down('KeyS') - down('ArrowDown'),
      run: !!(down('ShiftLeft') || down('ShiftRight') || pad.sprint || touch.sprint), held: !!(pad.interact || down('KeyC') || down('Enter') || (pad.heavy && !duel.active) || (saga.live.still && (down('Space') || pad.glide))),
    })
    // A view from above or a portrait gives way to what begins.
    if (saga.live.engaged && (aerial || portrait)) readyWeapon()
    if (heroPose) {
      const { visible, facing } = heroPose
      player.root.visible = visible
      if (facing) sim.face(yaw = Math.atan2(p.x - facing.x, p.z - facing.z))
    }
    if (saga.live.subject) {
      light.u.subjectPoint.value.copy(saga.live.subject)
      light.u.speaking.value = 1
    }
    light.u.staged.value = saga.live.portrait ? 1 : 0
  }
  document.body.classList.toggle('padIntro', (simplePad() || padLaunch) && !!saga.live?.practiceChallenge)
  if (!aerial && !person && !portrait && !saga.live?.camera) impacts.shake(camera)
  light.u.bladeStart.value.w = 0
  if (player.root.visible && player.blade?.visible) {
    const blade = player.blade
    blade.updateWorldMatrix(true, false)
    const start = light.u.bladeStart.value
    start.set(0.145, 0, 0, 1).applyMatrix4(blade.matrixWorld)
    light.u.bladeEnd.value.set(0.968, 0, 0).applyMatrix4(blade.matrixWorld)
  }
  const voice = chats.expression(dt)
  spell.update(dt, player, yaw, kid, charge)
  if (!duel.result) {
    const spoken = saga.live?.speaking
    env.life(time, p, spoken?.person ?? person, spoken ? spoken.voice : voice)
    rooms.street(dt, p)
    visitors.animate(time, dt, p, person, voice)
  }
  fx.update(dt)
  ui.update(p, charge, env.location(p))
  if (env.leaf) updateSteam()
  const status = swordStatus()
  scroll.update(
    [katana.pose ? status : '', spell.status() || (!katana.pose ? status : '')].filter(Boolean).join('\n'),
    !!portrait || !!person || aerial || approach,
    recharge,
    charge,
    time,
  )
  updateCourse()
  if (!$('loading').hidden) $('hud').hidden = false
  rooms.scan(env.doors, p, time, !aerial && !person && !portrait && !duel.active && !form.active && !saga.live?.engaged && !saga.live?.opening,
    state.grounded && !katana.pose && cast <= 0, chats.nearby || saga.live?.offers)
  adventure.partyFrame(dt, time)
  fight.render(elapsed, drawFight)
  adventure.update(dt, time)
  if (simplePad()) updatePadBar()
  if (!$('loading').hidden) {
    $('loading').hidden = true
    const params = new URLSearchParams(location.hash.slice(1))
    if (params.has('entrainement')) {
      adventure.free()
      saga.practice()
      if (!padLaunch && !simplePad()) ui.notify('Entraînement sans sauvegarde · Kôri')
    } else if (params.has('aventure')) adventure.open()
    else if (params.get('visite') === 'ichiraku') enterRoom()
    else if (['libre', 'bataille', 'ultime', 'sabres', 'voyage', 'jouer', 'rencontre', 'duel', 'technique', 'apercu', 'heure'].some((key) => params.has(key))) {
      scroll.inspect(params.get('apercu'))
    } else titleScreen.open()
  }
}
// The offline travel log links directly to the same arrivals as the atlas.
function arrivalFromLog() {
  const params = new URLSearchParams(location.hash.slice(1))
  const roster = [...residents, ...legends].filter((r) => r.character)
  const opponent = roster.find((r) => r.character === params.get('duel'))
  const guest = opponent || roster.find((r) => r.character === params.get('rencontre'))
  const key = params.get('voyage')
  const target = byId.get(key) || excursions.get(key)
  const view = lookouts[key]
  if (guest) meet(guest)
  else if (params.get('visite') === 'ichiraku') travel(2)
  else if (target && target.kind !== 'leaf') warp(target, view?.key === params.get('vue') ? view : null)
  else travel(7)
  const playing = [...residents, ...legends].find((a) => a.character && a.character === params.get('jouer'))
  if (params.has('ultime')) return rehearsal(playing || residents.find(r => r.character === 'naruto'))
  if (params.has('sabres')) return rehearsal(bladeRoster.includes(playing) ? playing : bladeRoster.find(r => r.character === 'sasuke'), true)
  if (playing) playAs(playing)
  scroll.equip(params.get('technique'))
  if (params.has('bataille')) startBattle()
  else if (opponent) challenge(opponent)
  const hour = Number(params.get('heure'))
  if ((guest || target) && (hour === 1 || hour === 2)) {
    for (let i = 0; i < hour; i++) ui.changeHour()
  }
}
function startGame() {
  arrivalFromLog()
  requestAnimationFrame(frame)
}
// A direct link to a duel must not start the fight behind the rotation prompt.
if (turnPhone.open) turnPhone.addEventListener('close', startGame, { once: true })
else startGame()
