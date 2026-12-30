import { ceremony, polite, sway } from './regles.js'
import { crowd, draw } from './decor.js'
import { birds } from './attirail.js'
import { beside, flat, sides, straight } from './rues.js'

// The four troubles of the road, and what a twist adds to all of them.
// Each one gives update(dt, time, input, hero) and answers
//   { stop, text, target, cue, now, meter }   cue: what a player reads in the
//   text, in one word, for the tests and for whoever draws an icon.
const spot = (name, p) => ({ name, x: p.x, z: p.z })
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))

// The load leans, and somebody has to hold it up.
export function leaning(k, v, rate = k.rule.lean) {
  const { st, words } = k
  const ring = k.ring({ ...v.p }, 1.5, 0xff8a4a)
  ring.off()
  let lean = 0, flip = false, age = 0
  const self = {
    get lean() { return lean },
    kick(side, turnsOver = false) {
      if (lean) return false
      lean = side
      flip = turnsOver
      age = 0
      ring.on()
      st.bell(196)
      return true
    },
    side(h) {
      const dx = h.x - v.p.x, dz = h.z - v.p.z, c = Math.cos(v.yaw), s = Math.sin(v.yaw)
      const right = dx * c - dz * s, ahead = -dx * s - dz * c
      return ahead > -5 && ahead < 3 && Math.abs(right) > 0.3 && Math.abs(right) < 3.4 && Math.abs(h.y - v.p.y) < 2.6 ? Math.sign(right) : 0
    },
    // Returns 'held', 'fell', 'turned' or nothing.
    update(dt, h) {
      age += dt
      const r = sway(v.lean, { lean, side: self.side(h), dt, rate })
      v.lean = r.a
      if (!lean) return null
      const q = v.near(lean * 1.8)
      ring.to(q)
      ring.fill(Math.abs(v.lean))
      if (flip && age > 0.9 && Math.abs(v.lean) > 0.12) {
        flip = false
        lean = -lean
        return 'turned'
      }
      if (!r.held && !r.fell) return null
      const side = lean
      lean = 0
      ring.off()
      if (r.fell) {
        v.drop(side)
        k.shout('driver', words.paves.bad)
        return 'fell'
      }
      st.bell(523)
      k.waves.ring(q, 2.4, 0x9fe08a, 0.45)
      return 'held'
    },
    get target() { return lean ? spot(words.spot.side, v.near(lean * 1.7)) : null },
  }
  return self
}

// Heaps of stones across the road: they only give way to a run-up.
export function heaps(k, v, count) {
  const { st, words } = k, list = []
  for (let i = 0; i < count; i++) {
    const s = straight(v.way, (v.length * (i + 0.7)) / (count + 0.6), 3), q = k.on(v.way.at(s), v.p.y), stones = []
    for (let j = 0; j < 7; j++) {
      const p = beside(q, (j - 3) * 0.55, j % 2 ? 0.35 : -0.3), r = 0.3 + 0.3 * k.luck.next()
      stones.push({ g: k.put({ ...p, y: q.y - 0.04, yaw: j * 1.3 }, (b) => draw.rock(b, j + i * 9, r)), vx: 0, vy: 0, vz: 0 })
    }
    list.push({ s, q, stones, open: false, t: 0 })
  }
  st.add({
    update(dt) {
      for (const o of list) if (o.open && o.t < 2.4) {
        o.t += dt
        for (const { g, ...f } of o.stones) {
          g.position.x += f.vx * dt
          g.position.z += f.vz * dt
          g.position.y = Math.max(o.q.y - (o.t > 1.6 ? (o.t - 1.6) * 1.6 : 0), g.position.y + (f.vy - 15 * o.t) * dt)
          g.rotation.x += f.vx * dt
        }
      }
    },
  })
  return {
    list,
    update(dt, input, h) {
      const o = list.find((e) => !e.open)
      if (!o) return null
      if (k.close(h, o.q, 2.3) && (h.speed > 6 || input.strike || input.act || st.still > 1.6)) {
        o.open = true
        const a = h.yaw
        for (const f of o.stones) Object.assign(f, { vx: -Math.sin(a) * 4 + (k.luck.next() - 0.5) * 7, vz: -Math.cos(a) * 4 + (k.luck.next() - 0.5) * 7, vy: 4 + 4 * k.luck.next() })
        k.fx.spray(o.q, { count: 40, color: 0x9c948a, speed: 7, up: 5, size: 0.13 })
        k.waves.ring(o.q, 5, 0xd9c7a0, 0.6)
        st.bell(98)
        k.shout('driver', words.rubble, { every: 5 })
        return null
      }
      return v.s > o.s - 14 || flat(h, o.q) < 14 ? { stop: v.s > o.s - 4, text: words.text.rubble, target: spot(words.spot.rubble, o.q), cue: 'rush' } : null
    },
  }
}

// 1. Washing lines. Jump under each one before the cart gets there. Halfway,
// the owner starts to put them back.
function linge(k, v) {
  const { st, words } = k, w = words.linge, n = Math.max(2, Math.min(5, Math.floor((v.length - 6) / 7.5)))
  const lines = Array.from({ length: n }, (_, i) => {
    const s = straight(v.way, 9 + (i * (v.length - 13)) / Math.max(1, n - 1), 1.5), q = v.way.at(s), room = sides(k.map, q, 3.8)
    const half = Math.max(1.7, (room.left + room.right) / 2), c = k.on(beside(q, (room.right - room.left) / 2), v.p.y), giant = i === n - 1
    k.put({ ...c, yaw: q.yaw }, (b) => draw.poles(b, half))
    const sheet = k.put({ ...c, y: c.y + 2.5, yaw: q.yaw }, (b) => (giant ? draw.drawers(b) : draw.washing(b, half, i)))
    if (giant) sheet.scale.setScalar(Math.min(1.1, half / 1.75))
    return { s, c, half, yaw: q.yaw, sheet, base: c.y + 2.5, up: 0, goal: 0, hang: 0, passed: false, seen: false, giant, late: n > 2 && i >= Math.ceil(n / 2) }
  })
  const ghost = k.put({ ...v.front }, draw.shroud), rings = k.ring({ ...lines[0].c }, 2, 0x8fd0ff)
  ghost.visible = false
  k.scene(k.lines('scout', w.rule), { now: true })
  let blind = 0, told = false, giantTold = false
  k.c.lines = { raised: 0, hit: 0 }
  return {
    leash: 16, pace: 0.84,
    done() {
      k.c.allies.linge = true
      k.scene(k.lines('window', w.end))
    },
    update(dt, time, input, h) {
      blind = Math.max(0, blind - dt)
      ghost.visible = blind > 0
      ghost.position.set(v.front.x, v.front.y - 0.02, v.front.z)
      ghost.rotation.y = v.yaw + 0.3 * Math.sin(time * 9)
      for (const o of lines) {
        o.up += Math.sign(o.goal - o.up) * Math.min(Math.abs(o.goal - o.up), dt * (o.goal ? 3.4 : 0.9))
        o.sheet.position.y = o.base + o.up * 1.75
        o.sheet.rotation.x = 0.1 * Math.sin(time * 1.7 + o.s) + 0.5 * o.up * (1 - o.up) * Math.sin(time * 14)
        if (o.passed) continue
        if (o.hang > 0 && v.s < o.s - 1 && (o.hang -= dt) <= 0) o.goal = 0
        if (v.s >= o.s - 0.7) {
          o.passed = true
          o.goal = 1
          if (o.up >= 0.5) continue
          blind = 2.6
          k.c.lines.hit++
          v.shake = 1
          v.drop()
          k.fx.spray({ ...o.c, y: o.c.y + 1.4 }, { count: 26, color: 0xf4efe2, speed: 4, up: 3, size: 0.1, fall: 5 })
          k.shout('driver', w.bad)
        }
      }
      const o = lines.find((e) => !e.passed && !e.goal)
      if (!o) {
        rings.off()
        return { stop: blind > 0, text: words.text.follow }
      }
      rings.on()
      rings.to(o.c)
      if (o.late && !told && flat(h, o.c) < 14) {
        told = true
        k.scene(w.again)
      }
      if (o.giant && !giantTold && flat(h, o.c) < 9) {
        giantTold = true
        k.scene(w.giant)
      }
      const under = Math.hypot(h.x - o.c.x, h.z - o.c.z) < Math.max(2.2, Math.min(o.half + 0.4, 2.9))
      if (under && ((h.grounded === false && h.y > o.c.y + 0.6 && h.y < o.c.y + 6) || (h.grounded !== false && k.ready(input)))) {
        o.goal = 1
        o.hang = o.late ? 5.2 + k.rule.ease : 99
        k.c.lines.raised++
        st.bell(700)
        k.fx.spray({ ...o.c, y: o.c.y + 2.4 }, { count: o.giant ? 46 : 14, color: o.giant ? 0xf2c14e : 0xf4efe2, speed: o.giant ? 6 : 3, up: 3, fall: 6, size: 0.07 })
        k.waves.ring({ ...o.c }, 3.2, 0xbfe3ff, 0.5)
        if (!k.talking) k.c.lines.raised % 2 ? k.tell('window', w.owner, { every: 3 }) : k.tell('driver', w.good, { every: 3 })
      }
      const gap = o.s - v.s
      return { stop: blind > 0, text: o.late ? words.text.back : words.text.linge, target: spot(words.spot.line, o.c), cue: 'jump', now: !o.late || gap < 11, meter: 1 - gap / v.length }
    },
  }
}

// 2. Cobbles. The load tips left or right. Halfway, the seventh crate helps.
function paves(k, v) {
  const { st, words } = k, w = words.paves, sway1 = leaning(k, v), bumps = []
  for (let s = 5, i = 0; s < v.length - 3; s += i > 5 ? 3.1 : 3.8, i++) bumps.push({ s, side: k.luck.chance(0.5) ? 1 : -1, over: s > v.length * 0.5 && k.luck.chance(0.6) })
  if (bumps.length > 2) bumps[Math.floor(bumps.length * 0.55)].over = true
  // Loose cobbles, eleven to a bump, all of them badly laid.
  const stones = crowd(st.root, st.mat, bumps.length * 11, (b) => draw.rock(b, 4, 0.24))
  bumps.forEach((o, i) => {
    const q = k.on(v.way.at(o.s), v.p.y)
    for (let j = 0; j < 11; j++) {
      const p = beside(q, -1.5 + (j % 6) * 0.6 + 0.25 * k.luck.next(), (j > 5 ? 0.55 : 0) + 0.3 * k.luck.next())
      stones.put(i * 11 + j, { ...p, y: k.ground(p.x, p.z, q.y) - 0.15, yaw: j * 2.1, scale: 0.7 + 0.6 * k.luck.next() })
    }
  })
  k.scene(k.lines('driver', w.rule), { now: true })
  let i = 0, shifted = false
  k.c.bumps = { held: 0, fell: 0 }
  return {
    leash: 11, pace: 0.62, leans: true,
    done() {
      k.c.allies.paves = true
      k.scene(k.lines('driver', w.end))
    },
    update(dt, time, input, h) {
      v.shake = Math.max(v.shake, v.speed > 0.3 ? 0.35 : 0)
      const o = bumps[i]
      if (o && v.s >= o.s - 0.2 && sway1.kick(o.side, o.over)) {
        i++
        v.shake = 1.4
        k.fx.spray(v.p, { count: 12, color: 0x9c948a, speed: 3, up: 2.5 })
        k.tell('driver', o.side < 0 ? w.left : w.right, { every: 0.5, urgent: !k.talking })
      }
      const what = sway1.update(dt, h)
      if (what === 'held') {
        k.c.bumps.held++
        k.tell('driver', w.good, { every: 8 })
      }
      if (what === 'fell') k.c.bumps.fell++
      if (what === 'turned') {
        v.shake = 0.8
        st.bell(294)
        if (shifted) k.shout('box', w.sorry, { every: 6 })
        else k.scene(w.shift)
        shifted = true
      }
      return { text: sway1.lean ? words.text.lean : words.text.paves, target: sway1.target, cue: sway1.lean ? 'side' : 'follow', meter: v.s / v.length }
    },
  }
}

// 3. Geese. Walk and they follow, run and they judge. Then they escort you.
function oies(k, v) {
  const { st, words } = k, w = words.oies, n = k.props.flock, kind = birds[k.props.bird]
  const mid = v.length * 0.42, home = k.on(v.way.at(mid), v.p.y)
  // The trough stands off the road, or behind the cart when there is no room.
  const away = k.map.from(home), road = (p) => v.way.project(p)
  let best = null
  for (const s of k.map.all()) {
    const d = away(s.x, s.z)
    if (d < 9 || d > 24 || s.room < 2) continue
    const r = road(s), score = Math.min(9, r.gap) + (r.s < mid ? 3 : 0) - Math.abs(d - 15) * 0.2
    if (!best || score > best.score) best = { ...s, score }
  }
  const eat = best ?? k.on(v.way.at(1), v.p.y)
  k.put({ ...eat, yaw: k.luck.range(0, 6) }, draw.trough)
  const ring = k.ring({ x: eat.x, y: eat.y, z: eat.z }, 3.4, 0xf2d06b)
  ring.off()
  const flock = crowd(st.root, st.mat, n, kind.one), boss = k.put({ ...home }, kind.boss)
  boss.scale.setScalar(kind.size)
  const pack = Array.from({ length: n + 1 }, (_, i) => {
    const p = beside(home, k.luck.range(-1.8, 1.8), k.luck.range(-3, 3)), q = k.map.open(p.x, p.z) ? p : home
    return { x: q.x, z: q.z, y: home.y, yaw: k.luck.range(-3, 3), v: 0, hop: 0, seed: k.luck.next() * 9, boss: i === n }
  })
  k.scene(k.lines('scout', w.rule), { now: true })
  let mode = 'pond', scare = 0, warned = 0, trust = 0, fed = false, aboard = 0, bites = 0, bored = 0, waited = 0
  k.c.geese = { panics: 0, fed: false }
  const to = (g, x, z, pace, dt) => {
    const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz)
    g.v += ((d > 0.3 ? Math.min(pace, d * 2.5) : 0) - g.v) * (1 - Math.exp(-dt * 6))
    if (d < 0.05 || g.v < 0.05) return
    const nx = g.x + (dx / d) * g.v * dt, nz = g.z + (dz / d) * g.v * dt
    if (k.map.open(nx, nz) || !k.map.open(g.x, g.z)) {
      g.x = nx
      g.z = nz
    } else if (k.map.open(nx, g.z)) g.x = nx
    else if (k.map.open(g.x, nz)) g.z = nz
    const a = Math.atan2(-dx, -dz) - g.yaw
    g.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 7))
  }
  return {
    leash: 30, pace: 1.02,
    done() {
      k.c.allies.oies = k.c.geese.fed
    },
    update(dt, time, input, h) {
      let cx = 0, cz = 0, close = Infinity, there = 0
      for (const g of pack) {
        cx += g.x / pack.length
        cz += g.z / pack.length
        close = Math.min(close, flat(g, h))
        if (flat(g, eat) < 4.6) there++
      }
      const centre = { x: cx, z: cz, y: home.y }, running = h.speed > 7.5 && h.grounded !== false
      const near = close < 5.5 && Math.abs(h.y - home.y) < 5
      scare = Math.max(0, scare - dt)
      trust = Math.max(0, trust - dt)
      if (near && running && !scare && (!fed || mode === 'escort')) {
        scare = 2
        warned++
        k.c.geese.panics++
        st.bell(311)
        k.shout('driver', w.panic)
        for (const g of pack) g.hop = 0.3 + 0.3 * k.luck.next()
        // The first fright is free. After that they take it out on the crates.
        if (warned > 1 + k.rule.ease && bites < 2 && flat(centre, v.p) < 26) {
          bites++
          v.drop()
        }
      } else if (near && !running && !fed) trust = 2.6
      pack.forEach((g, i) => {
        g.hop = Math.max(0, g.hop - dt)
        if (g.boss && aboard) {
          aboard = Math.min(1, aboard + dt * 1.4)
          return
        }
        const a = (i / pack.length) * 6.28, r = 0.9 + (i % 4) * 0.55
        if (scare) {
          const d = flat(g, h) || 1
          to(g, g.x + ((g.x - h.x) / d) * 5 + Math.sin(g.seed + time * 3), g.z + ((g.z - h.z) / d) * 5, 5.5, dt)
        } else if (mode === 'escort') {
          const q = beside(v.way.at(Math.max(0, v.s - 9.5 - (i >> 1) * 0.85)), i % 2 ? 0.55 : -0.55)
          to(g, q.x, q.z, 5.2, dt)
        } else if (fed) to(g, eat.x + Math.cos(a) * r * 0.8, eat.z + Math.sin(a) * r * 0.8, 3, dt)
        else if (trust) to(g, h.x + Math.cos(a) * r, h.z + Math.sin(a) * r, 4.6, dt)
        else to(g, g.x + Math.sin(time * 0.7 + g.seed) * 0.6, g.z + Math.cos(time * 0.6 + g.seed * 2) * 0.6, 0.8, dt)
        g.y += (k.ground(g.x, g.z, g.y) - g.y) * (1 - Math.exp(-dt * 10))
      })
      pack.forEach((g, i) => {
        const waddle = 0.13 * Math.sin(time * 11 + g.seed) * Math.min(1, g.v), y = g.y + 1.6 * g.hop
        if (!g.boss) return flock.put(i, { x: g.x, y, z: g.z, yaw: g.yaw, roll: waddle, pitch: fed && mode !== 'escort' ? -0.35 - 0.2 * Math.sin(time * 6 + g.seed) : 0.12 * scare })
        if (aboard) {
          const q = v.tail.root.position
          boss.position.set(g.x + (q.x - g.x) * aboard, y + (q.y + 0.93 - y) * aboard + 2.4 * aboard * (1 - aboard), g.z + (q.z - g.z) * aboard)
          boss.rotation.set(0, v.tailYaw + 0.5 * Math.sin(time * 0.6), 0)
        } else {
          boss.position.set(g.x, y, g.z)
          boss.rotation.set(0, g.yaw, waddle)
        }
      })
      if (!fed) {
        if (trust) ring.on()
        // Some always stay behind, in a corner: whoever waits by the trough does
        // not have to wait for the last one.
        if (there && flat(h, eat) < 4) waited += dt
        const most = pack.length * Math.max(0.3, 0.7 - k.rule.ease * 0.1 - Math.max(0, waited - 4) * 0.04)
        ring.fill(there / most)
        if (there >= most && close < 8) {
          fed = true
          k.c.geese.fed = true
          aboard = 0.001
          st.bell(660)
          ring.off()
          k.fx.spray(eat, { count: 40, color: 0xe6c25a, speed: 3, up: 5, size: 0.05 })
          k.scene(w.general)
        } else if ((bored += dt) > 60) {
          // They got bored first. Nobody is stuck here for ever.
          fed = true
          ring.off()
          k.scene(k.lines('driver', w.bored))
        } else if (close > 14 && flat(centre, home) > 6) k.tell('scout', w.lost, { every: 12 })
        else if (trust && !k.talking) k.tell('driver', w.idle, { every: 7 })
        const lead = trust > 0 || flat(centre, home) > 5
        return {
          stop: v.s > mid - 8, text: lead ? words.text.lead : words.text.oies, cue: close > 12 ? 'go' : 'walk', meter: there / pack.length,
          target: lead && close < 6 ? spot(words.spot.trough, eat) : spot(words.spot.geese, pack.reduce((a, b) => (flat(b, h) < flat(a, h) ? b : a))),
        }
      }
      // They have eaten. They have decided. They come along.
      if (mode !== 'escort' && v.s > Math.min(v.length * 0.62, mid + 9)) {
        mode = 'escort'
        k.scene(w.escort)
      }
      return { text: mode === 'escort' ? words.text.calm : words.text.follow, cue: 'calm', meter: v.s / v.length }
    },
  }
}

// 4. A wedding. One gong: bow and freeze. Two gongs: dance.
function noce(k, v) {
  const { st, words } = k, w = words.noce, rows = 11
  const [plum, teal] = k.props.guests.map((look) => crowd(st.root, st.mat, rows, (b) => draw.guest(b, ...look), { tall: 1.7, hero: st.hero }))
  const gong = k.put({ ...v.front }, draw.gong)
  const cast = ['groom', 'bride', 'aunt'].map((who, i) => k.actor(who, v.way.at(8 + i)))
  const guests = Array.from({ length: rows * 2 }, (_, i) => {
    const q = beside(v.way.at(8 + (i >> 1) * 1.15), i % 2 ? 0.8 : -0.8)
    return { x: q.x, z: q.z, y: v.p.y, yaw: q.yaw, seed: k.luck.next() * 6 }
  })
  const n = Math.max(4, Math.min(6, Math.round(v.length / 11))), acts = ceremony(n, k.luck), marks = acts.map((_, i) => (v.length * (i + 0.8)) / (n + 0.6))
  k.scene(w.rule, { now: true })
  let i = 0, stage = null, t = 0, from = null, jumped = false, moved = 0, faults = 0, turned = false
  k.c.gongs = { good: 0, bad: 0, taken: 0 }
  const strike = () => {
    st.bell(98)
    k.waves.ring({ x: gong.position.x, y: gong.position.y, z: gong.position.z }, 14, 0xffd27a, 0.9)
  }
  return {
    leash: 13, pace: 0.9,
    done() {
      k.c.allies.noce = true
      k.scene(w.end)
      for (let j = 0; j < 5; j++) st.after(j * 0.3, () => k.fx.spray({ ...v.front, y: v.front.y + 2.5 }, { count: 24, color: [0xf2c14e, 0xe0563a, 0x8fd0ff][j % 3], power: 1.8, speed: 6, up: 5, life: 1.2 }))
    },
    update(dt, time, input, h) {
      const kind = acts[i]
      if (!stage && i < acts.length && v.s >= marks[i]) {
        stage = 'warn'
        t = 0
        st.bell(146)
      }
      if (stage) t += dt
      if (stage === 'warn' && t > 1.5) {
        stage = 'play'
        t = 0
        strike()
        if (kind === 'danse') st.after(0.22, strike)
        if (kind === 'danse' && !turned) {
          turned = true
          k.scene(k.lines('aunt', w.turn))
        }
        moved = 0
        jumped = false
        from = { x: h.x, z: h.z }
      } else if (stage === 'play') {
        // A short grace: nobody stops dead on the very stroke.
        if (t > 0.55 || kind === 'danse') moved += flat(h, from)
        if (t > 0.55 || kind === 'danse') jumped ||= h.grounded === false && h.y > v.p.y + 0.4
        from = { x: h.x, z: h.z }
        if (kind === 'danse' && (input.act || input.strike)) jumped = true
        if (t > 2.5) {
          const good = polite(kind, { moved, jumped }) && flat(h, v.p) < 26
          stage = null
          i++
          k.c.gongs[good ? 'good' : 'bad']++
          st.bell(good ? 587 : 155)
          if (good) k.tell('aunt', kind === 'salut' ? w.bow : w.dance, { every: 1, urgent: !k.talking })
          else if (++faults >= k.rule.faults && v.count() > 0) {
            faults = 0
            k.c.gongs.taken++
            v.lose([...v.crates].reverse().find((o) => o.state === 'cart'))
            k.scene(k.lines('aunt', k.next(w.fine)))
            k.fx.spray(v.back, { count: 20, color: 0xb98a55, speed: 3, up: 4 })
          } else k.shout('aunt', kind === 'salut' ? w.fidget : w.stiff)
        }
      } else if (!k.talking) k.tell('driver', w.aside, { every: 9 })
      const bowing = stage === 'play' && kind === 'salut' ? Math.min(1, t * 3, (2.5 - t) * 3) : 0
      const dancing = stage === 'play' && kind === 'danse' ? Math.min(1, t * 4, (2.5 - t) * 4) : 0
      const ease = 1 - Math.exp(-dt * 5)
      guests.forEach((g, j) => {
        // At the end of the road the two files part and make a lane.
        const row = j >> 1, want = v.s + 9 + row * 1.15, last = v.length - 1 - row * 0.9, out = want > last
        const q = beside(v.way.at(Math.min(want, Math.max(2, last))), (j % 2 ? 1 : -1) * (out ? 2.1 : 0.8))
        const x = k.map.open(q.x, q.z) ? q : beside(v.way.at(Math.min(want, last)), (j % 2 ? 1 : -1) * 0.8)
        g.x += (x.x - g.x) * ease
        g.z += (x.z - g.z) * ease
        g.y += (k.ground(g.x, g.z, g.y) - g.y) * ease
        g.yaw = out ? x.yaw + (j % 2 ? 1.57 : -1.57) : x.yaw
        const step = v.speed > 0.3 ? 0.05 * Math.abs(Math.sin(time * 6 + g.seed)) : 0
        ;(j % 2 ? teal : plum).put(row, {
          x: g.x, z: g.z, y: g.y + step + dancing * 0.45 * Math.abs(Math.sin(time * 9 + g.seed)),
          yaw: g.yaw + dancing * 0.9 * Math.sin(time * 5 + g.seed), pitch: -0.75 * bowing, roll: (v.speed > 0.3 ? 0.05 : 0) * Math.sin(time * 6 + g.seed) + dancing * 0.16 * Math.sin(time * 9),
        })
      })
      cast.forEach((p, j) => {
        const q = k.on(beside(v.way.at(v.s + 4.6 + (j === 2 ? 0 : 1.7)), [-0.5, 0.5, 1][j]), v.p.y)
        k.seat(p, { ...q, y: q.y + dancing * 0.3 * Math.abs(Math.sin(time * 9 + j)) }, q.yaw + (j === 2 && stage ? Math.PI : 0) + dancing * Math.sin(time * 5), v.speed)
      })
      const g = k.on(beside(v.way.at(v.s + 5.6), -1.5), v.p.y)
      gong.position.set(g.x, g.y, g.z)
      gong.rotation.set(stage === 'play' ? 0.12 * Math.sin(time * 30) * Math.exp(-t * 2) : 0, g.yaw + Math.PI, 0)
      return {
        stop: !!stage, meter: i / acts.length, faults,
        text: stage === 'warn' ? words.text.gong : stage ? (kind === 'salut' ? words.text.bow : words.text.dance) : words.text.noce,
        cue: stage === 'warn' ? 'gong' : stage ? (kind === 'salut' ? 'freeze' : 'dance') : 'follow',
      }
    },
  }
}

export const embuches = { linge, paves, oies, noce }
export { clamp, spot }
