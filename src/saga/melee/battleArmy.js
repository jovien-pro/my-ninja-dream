import { V } from '../../geo.js'
import { bataille } from '../guerres/bataille.js'
import { legion } from '../guerres/armee/troupe.js'
import { PARURES } from '../guerres/armee/attirail.js'
import { GESTES } from '../guerres/armee/gestes.js'
import { bearing, planar, chest } from './space.js'

// Ordinary soldiers share animated meshes with the story armies. Officers
// retain their own duel rigs, moves, health bars and individual lock-on.
const gestures = Object.fromEntries(Object.entries(GESTES).filter(([g]) =>
  /^(regarde|chute|assis|envol|genou)$|^(arme|hampe)\.(course|marche|assaut|garde|repos|pare|coup1|coup2|touche)$/.test(g)))
const red = [0x9c3031, 0x982e23, 0x742436, 0xb54b32]
const blue = [0x147389, 0x166fa2, 0x138788, 0x2257a0]
const hair = [0x20182a, 0x3f2524, 0x171526, 0x7d716b, 0x443636]
const empty = V()
const up = (f) => f.etat !== 'terre' && f.etat !== 'fuite'
const sq = (p, q) => (p.x - q.x) ** 2 + (p.z - q.z) ** 2
const { sin, cos, abs, min, max, PI } = Math

// Same actors and combat logic without uploading a mesh on a rules-only run.
function bench() {
  return {
    table: gestures, all: new Set(), seconds: (g) => gestures[g][0],
    enlist(o) {
      const s = { p: V(o.x, o.y, o.z), yaw: o.yaw, gear: o.gear, shown: true, scale: 1 }
      this.all.add(s)
      return s
    },
    play(s, g) { s.g = g }, advance() {}, dismiss(s) { this.all.delete(s) }, clear() { this.all.clear() },
  }
}

export function battleArmy({ scene, light, camera, sim, see, yaw, officers, damageHero, onHit, bounds }) {
  const small = !!light.mobile
  const strength = small ? 36 : 54, squad = small ? 10 : 16
  const player = sim.p, start = player.clone(), center = bounds.ring || start
  const radius = bounds.ring?.radius ?? 14
  const real = !!(camera?.isCamera && light.celMat?.uniforms && scene?.isScene)
  const bodies = small ? [0, 3] : [0, 3, 5]
  const army = real ? legion({ parent: scene, celMat: light.celMat, bodies, gestures,
    capacity: 130, paliers: small ? [0, 4, 11] : [0, 7, 16], places: small ? [0, 3, 34] : [0, 10, 64] }) : bench()
  if (real) camera.layers.enable(2)
  // Their own sequence never draws from the opponents' AI or from the story.
  let seed = 7521
  const roll = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
  const floor = (x, z) => sim.floor(x, z, 0.19, start.y + 0.55, true)
  const columns = []
  function obstacles() {
    columns.length = 0
    for (const o of sim.solids || []) {
      if (o.surface || o.h < start.y + 0.48 || sq(o, center) > (radius + 2 + o.w) ** 2) continue
      const tree = o.kind === 'tree' || o.kind === 'pine'
      columns.push({ x: o.x, z: o.z, w: tree ? min(o.w, 0.56) : o.w, d: o.d, round: o.round || tree, a: o.a })
    }
    return columns
  }
  const b = bataille({ army, floor, hero: () => player, oeil: () => camera?.position, hasard: roll, murs: obstacles })
  let wave = 1, arrivals = 0, rest = 1.65, kills = 0, assists = 0, allyHits = 0, losses = 0
  let next = 0, finished = false, disposed = false, airborne = 0
  const soldiers = b.tous, pending = []
  // Formation is made in local metres. The two blue wings converge on the
  // outside files while a wedge of red fighters charges straight at the gate.
  function recruit(ally, x, z, angle) {
    const id = next++, spear = id % 3 === 0
    const f = b.recrute({ x, z, camp: +!ally, yaw: angle, body: id % bodies.length,
      kit: spear ? 'lance' : id % 5 === 1 ? 'maillet' : 'sabre', size: 0.88 + roll() * 0.1,
      couleur: ally ? 0x20cafa : 0xf43920,
      extra: ['foulard', 'brassard', ...(id % 6 === 1 ? ['fanion'] : id % 4 === 2 ? ['cape'] : [])],
      habits: { haut: (ally ? blue : red)[id % 4], bas: ally ? 0x123451 : 0x371d31, cheveux: hair[id % hair.length] } })
    if (id % 4) f.gear &= ~(1 << PARURES.couvercle)
    Object.assign(f, { id, ally, souffle: ally ? 2.8 : 1, alerte: true, seek: roll() * 0.15,
      reach: spear ? 1.92 : 1.49, attente: 0.24 + roll() * 0.77, rival: null, targetHero: false })
    return f
  }
  function line(ally, i) {
    const flank = i % 2 ? -1 : 1
    const file = (i >> 1) % (small ? 4 : 5), rank = Math.floor(i / (small ? 8 : 10))
    const across = flank * (ally ? 2.4 + (i >> 1) % 4 * 1.25 : 0.64 + file * 1.25 + 0.28 * (rank % 2))
    const forward = (ally ? 0.75 - 1.33 * Math.floor(i / 8) : 3.28 + rank * 1.26 + 0.28 * file) + roll() * 0.42
    const f = recruit(ally, start.x + across * cos(yaw) - forward * sin(yaw),
      start.z - across * sin(yaw) - forward * cos(yaw), yaw + (ally ? 0 : PI))
    if (bounds.hold(f.p, 1)) b.pose(f)
  }
  for (let i = 0; i < strength; i++) line(false, i)
  for (let i = 0; i < squad; i++) line(true, i)
  const alive = (ally) => b.debout(+!ally)
  b.aTerre = (f) => { f.outAt = b.time }
  function refill() {
    const ally = alive(true) < squad
    if (!ally && alive(false) >= strength) return
    const face = bearing(player, center)
    // New ranks run in from the edge furthest from the player, in files.
    for (let i = 0; i < 10; i++) {
      const a = face + (ally ? (next % 2 ? -1.32 : 1.32) : 0) + (roll() - 0.5) * 2.3
      const d = radius * (0.83 + 0.12 * roll())
      const x = center.x - d * sin(a), z = center.z - d * cos(a)
      if (sq({ x, z }, player) < 64 || abs(floor(x, z) - start.y) > 0.7 ||
          soldiers.some(f => up(f) && sq(f.p, { x, z }) < 0.78)) continue
      recruit(ally, x, z, bearing({ x, z }, player))
      break
    }
  }

  // Every unit has its own opponent, wind-up and contact. A blow can be
  // interrupted, and misses if its target moves or gets thrown in the meantime.
  function decide(f, dt) {
    if (!up(f) || f.envol || f.fige > 0) return
    f.seek -= dt
    if (f.seek <= 0 || (f.rival && !up(f.rival))) {
      f.seek = 0.24 + roll() * 0.25
      let nearest = Infinity, enemy = null
      for (const other of soldiers) {
        if (f.ally === other.ally || !up(other) || other.envol) continue
        const n = sq(f.p, other.p) + (other.rival && other.rival !== f ? 3.4 : 0)
        if (n < nearest) nearest = n, enemy = other
      }
      f.targetHero = !f.ally && (!enemy || f.id % 3 === 0 || sq(f.p, player) < min(8, nearest * 1.3))
      f.rival = f.targetHero ? null : enemy
    }
    const rival = f.rival
    const to = f.targetHero ? player : rival?.p
    if (!to) { f.but = f.regard = null; return }
    const d = planar(f.p, to)
    f.regard = to
    if (d > f.reach + 0.2) {
      f.assaut = d > 3.8
      const k = (f.reach - 0.33) / d
      f.but = { x: to.x + (f.p.x - to.x) * k, z: to.z + (f.p.z - to.z) * k,
        pace: (f.assaut ? 4.5 : 2.8) * (0.9 + f.grain * 0.28), stop: 0.08 }
      return
    }
    f.but = null
    if ((f.attente -= dt) > 0 || (f.targetHero && rest > 0)) return
    f.attente = 0.3 + roll() * 0.7
    if (f.targetHero) rest = 1.65
    const towardHero = f.targetHero
    b.joue(f, f.style + (roll() < 0.5 ? '.coup1' : '.coup2'), {
      fade: 0.09, vite: towardHero ? 0.87 : 1.13, au: 0.49, quand() {
        if (finished || !up(f) || (rival && (!up(rival) || rival.envol)) || abs(to.y - f.p.y) > 1.2 ||
            planar(to, f.p) > f.reach + 0.47 || !see.clear(f.p, to)) return
        if (towardHero) {
          if (damageHero(f.p) === 'parry') launch(f, { x: player.x, z: player.z, yaw: f.yaw + PI }, 15, 1.2, 2)
        } else {
          const block = !rival.fige && roll() < 0.26
          if (block) {
            b.joue(rival, rival.style + '.pare', { fade: 0.05 })
            rival.flash = 0.2
          } else {
            if (f.ally) allyHits++
            b.repousse(rival, { ...f.p, yaw: f.yaw }, { force: 3.7, perte: f.ally ? 0.36 : 0.17, eclats: 0 })
            if (!up(rival)) f.ally ? assists++ : losses++
          }
        }
      },
    })
  }
  function launch(f, from, power, lift, loss) {
    b.repousse(f, from, { force: power, hauteur: lift, perte: loss, eclats: 0 })
    if (!up(f)) kills++
  }
  function strike(at, yaw, move, direct, wave) {
    if (finished || disposed || (move.air && !move.dive) || (move.assault && !move.closing)) return null
    const burst = move.branch === 'whirl' || move.branch === 'cleave' || move.finish || move.closing || move.dive || move.charge >= 1
    // Let a queued whirlwind catch the front row. Its lead-in staggers
    // instead of emptying the circle a fraction of a second too early.
    const heavy = !move.intoSpin && !!(burst || move.swing === 2 || move.heavy || move.counter || move.technique)
    const wide = burst || move.turn || move.branch === 'sweep'
    const finish = move.assault && wave
    const radius = finish ? wave.radius : move.technique ? move.range : burst ? 6.35 : heavy ? 4.8 : move.launcher ? 3.25 :
      move.branch === 'sweep' ? 3.9 : max(move.range ?? 0, move.armed ? 2.8 : 2.15)
    const arc = finish ? wave.arc : move.branch === 'cleave' ? .16 : move.technique || wide ? -1 : heavy ? -0.22 : move.armed ? 0.06 : 0.36
    const targets = soldiers.filter(f => !f.ally && up(f) && !f.envol && (!move.technique || b.time >= (f.nextArt || 0)) &&
      see.connects(at, f.p, yaw, radius, arc, move.technique ? radius : 1.45))
    if (!targets.length) return null
    const from = { x: at.x, z: at.z, yaw }, points = [], chain = new Set()
    let damage = 0
    for (const f of targets) {
      if (move.technique) f.nextArt = b.time + 0.26
      const loss = move.intoSpin ? min(0.24, max(0, f.souffle - 0.04)) :
        burst ? 2 : heavy ? 1 : move.launcher ? 0.85 : wide ? 0.66 : 0.36
      damage += min(f.souffle, loss) * 40
      points.push(chest(f.p, 0.94))
      const weight = 0.82 + roll() * 0.35
      launch(f, from, (finish ? wave.push : burst ? 19 : heavy ? 14 : move.launcher ? 7 : 2.9) * weight,
        (finish ? wave.lift : burst ? 2.8 : heavy ? 1.65 : move.launcher ? 2.5 : 0) * weight, loss)
      if (!burst) continue
      // Only a second rank standing behind an actual contact catches the
      // travelling shock. A formation behind a wall remains untouched.
      for (const other of soldiers) {
        if (other.ally || !up(other) || chain.has(other) || targets.includes(other) || other.envol) continue
        const dx = other.p.x - f.p.x, dz = other.p.z - f.p.z
        if (dx * dx + dz * dz > 6.25 || (f.p.x - at.x) * dx + (f.p.z - at.z) * dz <= 0 ||
            !see.clear(f.p, other.p)) continue
        chain.add(other)
        pending.push({ f: other, from, due: b.time + 0.065 + Math.hypot(dx, dz) * 0.053, name: move.name })
      }
    }
    const event = { at: at.clone(), yaw, radius, arc, hits: targets.length, armed: !!move.armed, heavy,
      points, damage, direct, move, name: move.name, technique: !!move.technique }
    onHit(event)
    return event
  }

  function tick(dt) {
    if (disposed) return
    rest -= dt
    // Officers sustain the assault until the last captain falls. Let the
    // cleared ground breathe before another file reaches the front.
    if (!finished && (arrivals -= dt) <= 0) {
      arrivals = 0.56 - 0.055 * wave
      const file = (small ? 5 : 8) + (alive(false) < strength * 0.5 ? 3 : 0)
      for (let j = 0; j < file; j++) refill()
    }
    const points = []
    let damage = 0
    for (let i = pending.length - 1; i >= 0; i--) {
      const q = pending[i], f = q.f
      if (q.due > b.time) continue
      pending.splice(i, 1)
      if (!up(f) || f.envol || finished) continue
      damage += min(f.souffle, 1) * 40
      points.push(chest(f.p))
      launch(f, q.from, 13, 1.3 + roll() * 0.85, 1)
    }
    if (points.length) onHit({ at: player.clone(), yaw: 0, radius: 0, arc: -1, hits: points.length,
      heavy: true, armed: false, direct: true, chain: true, points, damage, name: 'En chaîne' })
    const leaders = officers()
    for (let i = soldiers.length - 1; i >= 0; i--) {
      const f = soldiers[i]
      if (!up(f)) {
        if (!f.envol && b.time - f.outAt > 1.45) b.renvoie(f)
        continue
      }
      if (!finished) decide(f, dt)
      if (f.envol) continue
      for (const o of leaders) {
        const d = sq(o.pos, f.p)
        if (d >= 0.81 || d < 0.0001) continue
        const push = (0.9 / Math.sqrt(d) - 1) * min(1, dt * 13)
        f.p.x += (f.p.x - o.pos.x) * push
        f.p.z += (f.p.z - o.pos.z) * push
      }
    }
    b.update(dt)
    airborne = 0
    for (const f of soldiers) {
      if (f.envol) airborne += min(1, (f.p.y - f.gy) / 1.65)
      else if (up(f)) bounds.hold(f.p, 0.48)
    }
  }
  // Keep the battlefield behind the actors in a close shot. Test the line
  // to each chest separately because the two can be several metres apart.
  const ray = V(), offset = V()
  function obscures(f, actor) {
    ray.copy(actor).sub(camera.position)
    ray.y += 1
    offset.copy(f.p).sub(camera.position)
    offset.y += .94
    const distance = offset.dot(ray) / max(.01, ray.lengthSq())
    return distance > 0 && distance < 1.04 && offset.addScaledVector(ray, -distance).lengthSq() < 1.32
  }
  return {
    strength, squad, soldiers, tick, strike,
    get enemies() { return alive(false) }, get allies() { return alive(true) },
    get kills() { return kills }, get assists() { return assists }, get losses() { return losses }, get allyHits() { return allyHits },
    get drawn() { return army.drawn },
    get airborne() { return min(1, airborne / (small ? 14 : 21)) },
    rally() { wave++; rest = 1.5; arrivals = 0 },
    end(won) {
      finished = true
      pending.length = 0
      for (const f of soldiers) if (up(f)) {
        f.but = f.regard = null
        if (!f.envol && f.ally !== won) b.fuit(f, f.p.x * 2 - player.x, f.p.z * 2 - player.z, { sans: false })
      }
    },
    draw(hero, foe) {
      if (!real || disposed) return
      for (const f of soldiers) {
        const dx = camera.position.x - f.p.x, dz = camera.position.z - f.p.z
        const close = dx * dx + dz * dz < 1.45 && camera.position.y - f.p.y < 2.4
        f.shown = !close && !(hero && (obscures(f, hero) || obscures(f, foe)))
      }
      army.draw(camera, empty)
    },
    shift(delta) {
      start.add(delta)
      for (const f of soldiers) { f.p.add(delta); f.gy += delta.y }
      obstacles()
    },
    clear() { disposed = true; pending.length = 0; b.clear(); army.clear() },
  }
}
