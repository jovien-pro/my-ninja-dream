import { t } from './i18n.js'
import * as T from 'three'
import { V, clamp, sin, cos } from './geo.js'
import { dailyLife } from './dailyLife.js'
import { roomActions } from './roomActions.js'
import { roomPad } from './roomPad.js'
import { roomMap } from './roomMap.js'
import { indoorWalk } from './indoorWalk.js'
import { cameraClearance } from './cameraTrack.js'
import { makeRoom, roomName } from './room.js'
import { roomMaterial } from './roomLight.js'
import { hint, simplePad } from './padHints.js'

const $ = (id) => document.getElementById(id)
const walkingKeys = new Set()

// Use the outdoor depth buffer, so the far side of the block never shows
// through the buildings. Only the nearest few doors need a sign.
function thresholdSigns(scene) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 128
  const ctx = tile.getContext('2d')
  ctx.beginPath()
  ctx.arc(64, 54, 47, 0, Math.PI * 2)
  ctx.fillStyle = '#19232c'
  ctx.strokeStyle = '#ffcb6b'
  ctx.lineWidth = 5
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#ffb136'
  ctx.fill(new Path2D('M47 104h34l-17 20z'))
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.lineWidth = 7
  ctx.strokeStyle = '#ffdf98'
  ctx.stroke(new Path2D('M32 46L64 25L96 46M41 47V79H87V47M57 77V54H71V77'))
  const map = new T.CanvasTexture(tile)
  map.colorSpace = T.SRGBColorSpace
  const material = new T.SpriteMaterial({ map, depthWrite: false, alphaTest: 0.5 })
  const group = new T.Group()
  scene.add(group)
  return Array.from({ length: 6 }, () => {
    const sprite = new T.Sprite(material)
    sprite.visible = false
    group.add(sprite)
    return sprite
  })
}

export function interiors({ scene, light, camera, audio, ui, restore, env, sim }) {
  const life = dailyLife({ env, sim, light, ui, camera, audio })
  const signs = thresholdSigns(scene)
  const prompt = $('enterRoom')
  const talk = $('roomTalk')
  let near, visit, material
  for (const [id, key] of [
    ['roomDo', 'KeyE'],
    ['roomMeal', 'KeyF'],
    ['roomNext', 'KeyV'],
  ]) {
    $(id).onclick = () => {
      if (visit) {
        audio.init()
        action(key)
      }
    }
  }
  $('roomPlan').onclick = () => {
    if (visit) action('KeyM')
  }
  function scan(doors, p, time, show, canEnter, nearby) {
    const visible = []
    near = null
    if (show && !$('hud').hidden)
      for (const door of doors) {
        const dx = p.x - door.x,
          dz = p.z - door.z
        if (Math.abs(dx) > 20 || Math.abs(dz) > 20 || Math.abs(p.y - door.y) > 3.6) continue
        const d = Math.hypot(dx, dz)
        if (d > 20 || dx * sin(door.yaw) + dz * cos(door.yaw) < -0.78) continue
        if (light.damage?.excised(door.x - sin(door.yaw), door.y + 1.4, door.z - cos(door.yaw))) continue
        visible.push({ door, d })
      }
    visible.sort((a, b) => a.d - b.d)
    if (canEnter) near = visible.find(({ door, d }) => d <= 3.15 && Math.abs(door.y - p.y) < 1.76)?.door
    for (const [i, sprite] of signs.entries()) {
      sprite.visible = !!visible[i]
      if (!sprite.visible) continue
      const { door, d } = visible[i]
      const offset = Math.min(0.59, d * 0.25)
      sprite.position.set(
        door.x + offset * sin(door.yaw),
        door.y + 1.81 + 0.053 * sin(time * 2.8),
        door.z + offset * cos(door.yaw),
      )
      const lens = camera.position.distanceTo(sprite.position)
      sprite.visible = lens > 1.65
      sprite.scale.setScalar(Math.min(lens * 0.066, clamp(d * 0.067, 0.34, 0.92)) * clamp((20 - d) * 0.37))
    }
    prompt.hidden = !near
    if (!near) return
    const resident = life.resident(near)
    const name = resident ? 'Chez ' + resident.name : roomName(near)
    const label = hint('C')
    const key = simplePad()
      ? (nearby ? 'Maintenir ' : '') + hint('U')
      : label === 'C' ? 'Entrée' : (nearby ? (label === 'Y' ? 'LT + ' : 'L2 + ') : '') + label
    if (prompt.lastElementChild.textContent !== t(name)) prompt.lastElementChild.textContent = name
    if (prompt.firstElementChild.textContent !== t(key)) prompt.firstElementChild.textContent = key
  }
  function enter(player, time, town, home) {
    if (home && !visit) near = home
    if (!near || visit) return
    material ??= roomMaterial(light.u)
    const room = makeRoom(near, material, light.celMat)
    // Keep the outside simulation, clock, and quest at the point of entry.
    // Indoor walking uses the usual footwork but cannot auto-climb furniture.
    const walk = indoorWalk(room)
    const { root } = player
    visit = {
      ...room,
      ...walk,
      map: roomMap(room.plan),
      player,
      time,
      door: near,
      town,
      parent: root.parent,
      wasDrawn: player.drawn,
      facing: root.rotation.y,
      line: -1,
      first: !!player.beast,
      yaw: 0,
      pitch: 0.16,
      reach: 3.26,
      boom: 2.55,
      near: camera.near,
      fov: camera.fov,
    }
    if (!player.beast) {
      room.scene.add(root)
      player.setDrawn(false)
      player.reset(0)
    }
    visit.actions = roomActions(visit, camera, light.celMat, audio, ui, restore, refresh)
    visit.pad = roomPad(visit, action, refresh)
    visit.guests = home ? home.guests(visit, light.celMat) : life.enter(visit)
    const resident = !home && life.resident(near)
    if (resident) visit.town += '  ·  Chez ' + resident.name
    camera.near = 0.066
    light.u.bladeStart.value.w = 0
    $('roomTitle').textContent = roomName(near)
    $('roomTown').textContent = town
    $('roomView').hidden = !!player.beast
    $('hud').classList.add('indoors')
    prompt.hidden = true
    for (const sign of signs) sign.visible = false
    audio.door(true)
    refresh()
    fade()
  }
  function refresh() {
    visit.actions.display()
    visit.map.refresh()
    $('roomView').lastElementChild.textContent = visit.first ? 'Vue arrière' : 'Vue subjective'
    $('roomHour').lastElementChild.textContent = ['Jour', 'Crépuscule', 'Nuit'][ui.hour]
    const pad = hint('C') !== 'C'
    $('roomHour').firstElementChild.textContent = pad ? hint('F') : 'T'
    $('roomView').firstElementChild.textContent = hint('P')
    $('exitRoom').firstElementChild.textContent = pad ? hint('C') : 'Entrée'
    talk.querySelector('kbd').textContent = pad ? hint('Espace') : 'C'
    if (visit.speaker) {
      talk.firstElementChild.textContent = visit.speaker.name
      talk.querySelector('span').textContent = visit.speaker.lines[visit.line] || ''
      talk.lastElementChild.textContent = ['Parler', 'Suite', 'Fermer'][visit.line + 1]
    }
    visit.pad.display()
  }
  function fade() {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('view').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 285, easing: 'ease-out' })
  }
  function leave(point) {
    const { player, parent, wasDrawn, facing } = visit
    visit.guests.dispose()
    visit.actions.dispose()
    visit.pad.dispose()
    if (!player.beast) {
      parent.add(player.root)
      player.setDrawn(wasDrawn)
    }
    player.root.position.copy(point)
    player.root.visible = true
    player.reset(facing)
    camera.near = visit.near
    camera.fov = visit.fov
    camera.updateProjectionMatrix()
    visit.dispose()
    visit = near = null
    talk.hidden = true
    $('hud').classList.remove('indoors')
    $('hud').hidden = false
    audio.door(false)
    fade()
    return facing
  }

  function rotate(dx, dy) {
    visit.yaw -= dx * 0.0046
    visit.pitch = clamp(visit.pitch + dy * 0.0042, -1, 1.14)
  }
  function zoom(delta) {
    visit.reach = clamp(visit.reach + delta * 0.005, 0, 4.6)
  }
  function action(k) {
    if (visit.actions.key(k)) return refresh()
    if ((k === 'KeyC' || k === 'Space') && !talk.hidden) visit.line = visit.line === 1 ? -1 : visit.line + 1
    if (k === 'KeyM') visit.map.toggle()
    if (k === 'KeyT') {
      visit.line = -1
      ui.changeHour()
    }
    if (k === 'KeyP' && !visit.player.beast) {
      visit.first = !visit.first
      if (!visit.first) visit.reach = 3.26
    }
    if (k === 'KeyR') {
      visit.yaw = visit.player.root.rotation.y
      visit.pitch = 0.16
      visit.reach = 3.26
    }
    if (k === 'KeyI') $('hud').hidden = !$('hud').hidden
    refresh()
  }
  function frame(dt, keys, input, pad) {
    const { sim, player, plan, floor, blocked, scene, actions } = visit
    const { p } = sim
    visit.time += dt
    const held = (k) => Number(keys.has(k))
    const turn = held('ArrowLeft') - held('ArrowRight') - pad.lookX * 1.35
    const tilt = held('ArrowDown') - held('ArrowUp') + pad.lookY * 1.2
    visit.yaw += turn * dt * 1.93
    visit.pitch = clamp(visit.pitch + tilt * dt * 1.23, -1, 1.14)
    if (pad.zoom) zoom(pad.zoom * dt * 1080)
    const pace = input.sprint || keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1 : 0.68
    const stick = { x: input.x + held('KeyD') - held('KeyA'), z: input.z + held('KeyS') - held('KeyW') }
    visit.pad.steer(dt, stick)
    const scale = pace / Math.max(1, Math.hypot(stick.x, stick.z))
    stick.x *= scale
    stick.z *= scale
    actions.advance(dt, stick)
    const { yaw, time, first } = visit
    const state = sim.step(dt, walkingKeys, yaw, audio, null, time, null, stick)
    const zone = plan.locate(p)
    if (zone && zone !== visit.zone) {
      visit.zone = zone
      visit.show(zone)
      const floorName = ['RDC', '1er étage', '2e étage'][zone.floor]
      $('roomTown').textContent =
        visit.town +
        '  ·  ' +
        (zone.style === 'steps' ? (zone.floor ? '1er ↔ 2e étage' : 'RDC ↔ 1er étage') : floorName)
      $('roomTitle').textContent =
        zone.id === 'main' || zone.id === 'vestibule' ? roomName(visit.door) : zone.label
    }
    const point = actions.point
    if (zone) visit.map.update(zone, point, yaw)
    const guest = visit.guests.update(dt, point)
    const { host } = visit
    host?.animate(time, point, visit.speaker === host && visit.line >= 0)
    const counter = host && zone?.id === 'main' && Math.hypot(point.x - host.x, point.z - host.z) <= 3.5
    const speaker = actions.busy ? null : counter ? host : guest
    talk.hidden = !speaker
    if (visit.speaker !== speaker) {
      visit.line = -1
      visit.speaker = speaker
      refresh()
    }
    if (!player.beast) {
      player.root.position.copy(p)
      if (player.animate(time, dt, state, 0, yaw, floor)) audio.step(false)
    }
    audio.inside(visit.door.kind)
    const resting = actions.draw(zone)
    visit.pad.display()
    if (resting) return light.draw(time, point, scene)
    const stair = plan.flight(p.x, p.z)
    const rise = stair ? (stair.floor ? -1 : 1) * cos(yaw) * clamp(Math.min(p.z + 2, 6 - p.z) * 0.74) : 0
    visit.tilt = (visit.tilt || 0) + (rise - (visit.tilt || 0)) * (1 - Math.exp(-dt * 7))
    const pitch = clamp(visit.pitch - visit.tilt * 0.41, -1.02, 1.19)
    const eye = V(p.x, p.y + 1.57 * (player.scale || 1), p.z)
    const axis = V(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch))
    // Offset the boom over the right shoulder, keeping the centre of the
    // room in sight. The offset contracts as the camera approaches a wall.
    const shoulder = clamp((camera.aspect - 0.8) * 0.26, 0, 0.24)
    axis.x += cos(yaw) * shoulder
    axis.z -= sin(yaw) * shoulder
    // Pull in before the camera reaches a wall or a tall furnishing. At
    // arm's length switch to the player's eyes rather than clipping the head.
    const limit = first ? 0 : cameraClearance(visit.reach, .05, .055, .06, d =>
      blocked(p.x + axis.x * d, eye.y + axis.y * d, p.z + axis.z * d))
    visit.boom = Math.min(limit, visit.boom + (limit - visit.boom) * (1 - Math.exp(-dt * 9)))
    const distance = visit.boom * clamp((visit.boom - .28) / .55)
    if (!player.beast) player.root.visible = distance >= .83
    camera.position.copy(eye).addScaledVector(axis, distance)
    camera.rotation.set(-pitch, yaw, 0, 'YXZ')
    camera.fov = (camera.aspect < 1 ? 79 : 65 + 12 * clamp((p.z - 5) * 0.25)) + 4 * (1 - clamp(distance / .83))
    camera.updateProjectionMatrix()
    light.draw(time, p, scene)
  }
  return {
    street: life.street,
    scan,
    enter,
    leave,
    frame,
    rotate,
    zoom,
    action,
    simpleAction: (kind) => visit.pad.press(kind),
    refresh,
    get near() {
      return near
    },
    get active() {
      return !!visit
    },
    get current() {
      return visit
    },
    get position() {
      return visit?.sim.p
    },
  }
}
