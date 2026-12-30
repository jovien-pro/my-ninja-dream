import { province } from './provinces.js'

// Inertia, ringing frequency and resonance. Dampen sand and serrated edges.
const edges = {
  sun: [.52, 1410, .87], sword: [.4, 1767, 1], twins: [.25, 2070, .84],
  heavy: [1, 974, .58], hook: [.74, 1218, .86], sand: [.6, 1170, .16],
  morph: [.42, 2130, .7], knife: [.08, 2430, .52], claws: [.14, 1960, .68],
}
function edgeOf(move) {
  if (!move || !Object.hasOwn(edges, move.kind)) return null
  const [mass, hz, ring] = edges[move.kind]
  const action = move.edge || move.action
  const point = action === 'drill' || action === 'jab'
  const rise = action === 'rise' || action === 'return' || action === 'vault'
  const spin = action === 'wheel' || action === 'circle'
  const drop = action === 'drop' || action === 'split'
  const reverse = action === 'left' || action === 'back' || rise || move.turn < 0
  const side = (reverse ? -1 : 1) * (point || drop ? 0 : spin ? .63 : .39)
  const end = move.edgeEnd || move.closing || move.finish || move.charge >= 1 ||
    (!move.edge && !move.intoSpin && move.swing === 2 && move.step === move.total)
  const duration = move.duration || .36
  const speed = Math.max(.74, Math.min(1.32, (.38 / duration) ** .35))
  const pitch = hz * (rise ? 1.12 : point ? 1.2 : drop ? .83 : 1) * (1 + .21 * (speed - 1))
  return { mass, pitch, ring, point, rise, spin, drop, side, end, duration, speed }
}

// The wind, bell partials, footfalls and ninjutsu sounds all come from Web Audio.
export function ambience() {
  let ac,
    bus,
    buffer,
    wind,
    water,
    canopy,
    forge,
    insects,
    surf,
    rain,
    nextChirp = 0,
    previousShop,
    lastMix = -Infinity,
    nextBird = 0,
    nextStrike = 0,
    pendingDoor = false,
    muted = false
  // Only the fixed environmental channels live for the duration of a scene.
  // Every one-shot owns its filter/envelope and releases them on the audio
  // clock, including when an offline render runs faster than real time.
  const directions = new Map(),
    levels = new Map()
  function end(source, at, ...nodes) {
    source.onended = () => {
      source.onended = null
      source.disconnect()
      for (const node of nodes) node.disconnect()
    }
    source.stop(at)
  }
  function mix(channel, value, at, fade) {
    const was = levels.get(channel)
    if (was === value || (value !== 0 && was !== undefined && Math.abs(was - value) < 0.004)) return
    channel.gain.setTargetAtTime(value, at, fade)
    levels.set(channel, value)
  }
  function note(f, duration, level, lag = 0, slide = 1, out = bus) {
    if (!ac) return
    const t = ac.currentTime + lag,
      o = ac.createOscillator(),
      g = ac.createGain()
    o.frequency.setValueAtTime(f, t)
    o.frequency.exponentialRampToValueAtTime(f * slide, t + duration)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(level, t + 0.015)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    o.connect(g).connect(out)
    o.start(t)
    end(o, t + duration, g)
  }
  function hiss(f, duration, level, loop = false, out = bus, rate = 1, swell = 0) {
    if (!ac) return
    let src = ac.createBufferSource(),
      g = ac.createGain(),
      filter = ac.createBiquadFilter(),
      t = ac.currentTime
    src.buffer = buffer
    src.loop = loop
    src.playbackRate.value = rate
    filter.type = 'lowpass'
    filter.frequency.value = f
    g.gain.value = level
    src.connect(filter).connect(g).connect(out)
    src.start(t, rate === 1 ? 0 : 1.71 * rate)
    if (!loop) {
      g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
      end(src, t + duration, g, filter)
    } else {
      let lfo = ac.createOscillator(),
        depth = ac.createGain()
      lfo.frequency.value = 0.089 * rate
      depth.gain.value = f * (rate === 1 ? 0.44 : 0.16)
      lfo.connect(depth).connect(filter.frequency)
      if (swell) {
        const tide = ac.createGain()
        tide.gain.value = level * swell
        lfo.connect(tide).connect(g.gain)
      }
      lfo.start()
    }
  }
  function bell(f = 110) {
    for (let [i, a] of [1, 2.01, 2.65, 4.07, 5.21, 6.81].entries()) note(f * a, 6 - i * 0.59, 0.086 / (i + 1))
  }
  // Sample a different window of the existing noise bed for each contact.
  // A moving cutoff doubles as the upward or downward rush of air.
  let noiseWindow = 0
  function sweep(from, to, attack, duration, level, lag = 0, out = bus) {
    const t = ac.currentTime + lag
    const noise = ac.createBufferSource(),
      tone = ac.createBiquadFilter(),
      env = ac.createGain()
    noise.buffer = buffer
    tone.type = 'lowpass'
    tone.frequency.setValueAtTime(from, t)
    tone.frequency.exponentialRampToValueAtTime(to, t + duration)
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(level, t + attack)
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    noise.connect(tone).connect(env).connect(out)
    noiseWindow = (noiseWindow + 0.477) % 3.8
    noise.start(t, noiseWindow)
    end(noise, t + duration, tone, env)
  }
  // The hilt starts on one side and the edge passes on the other. The
  // peak is just before contact, including when a long frame skips over
  // the start of the swing. A miss gets only this pass, never a clang.
  function pass(move, e) {
    const { mass, speed, point, rise, spin, drop, side, end } = e
    const lead = Math.max(.016, (.45 - (move.phase ?? .21)) * e.duration)
    const tail = point ? .066 : spin ? .22 : .104 + mass * .078
    const near = pan(bus, -side), far = pan(bus, side)
    const peak = (point ? 6150 : rise ? 5350 : drop ? 3340 : 4280) * speed * (1 - .38 * mass)
    const air = .14 + mass * .066 + (end ? .04 : 0)
    sweep(290, peak, lead * .7, lead + .023, air * 1.45, 0, near)
    sweep(peak, rise ? 1420 : 144, lead * .23, lead * .29 + tail, air, lead * .65, far)
    // Narrow whistle at the tip, short and bright on thrusts. A second
    // blade trails the first by only the separation of the two wrists.
    const pitch = e.pitch * (point ? 1.34 : .83)
    note(pitch, tail, .016 * e.ring, lead * .46, rise ? 1.76 : .41, far)
    if (move.action === 'cross' || spin) {
      sweep(peak * .9, 370, .012, tail, air * .76, lead + (spin ? .058 : .019), near)
    } else if (move.edge === 'draw') {
      sweep(8900, 1300, .002, lead, .10, 0, near)
    } else if (move.edge === 'vault') {
      sweep(630, 6400, lead * .65, lead + .13, air, lead * .41)
    }
  }
  function impact(kind, armed, strike) {
    if (!ac || muted) return
    if (kind === 'parry' || kind === 'guard' || kind === 'evade') {
      const clean = kind !== 'guard'
      sweep(clean ? 5800 : 2100, 410, 0.003, clean ? 0.235 : 0.13, 0.32)
      note(207, 0.16, 0.155, 0, 0.42)
      if (clean) {
        note(1245, 0.31, 0.059, 0.01, 1.04)
        note(1866, 0.37, 0.05, 0.042, 1)
      }
      return
    }
    if (kind === 'chase') {
      sweep(720, 5800, 0.066, 0.32, 0.28)
      note(193, 0.19, 0.076, 0, 3.8)
      note(440, 0.23, 0.034, 0.04, 2.1)
      return
    }
    const ground = kind === 'ground'
    const edge = armed && !ground && edgeOf(strike)
    const heavy = ground || kind === 'heavy' || kind === 'slam' || edge?.end
    const level = ground ? .47 : edge?.end ? .405 : heavy ? .37 : kind === 'launch' ? .34 : .26
    const root = ground ? 52 : heavy ? 73 : kind === 'taken' ? 85 : kind === 'air' ? 126 : 109
    const pitch = edge ? root * (1.14 - .44 * edge.mass) * (edge.point ? 1.18 : 1) : root
    const duration = ground ? .56 : edge?.end ? .45 : heavy ? .31 : edge ? .14 + edge.mass * .12 : .21
    // The short transient cuts through a swing. Tune the falling fundamental
    // fast enough that the deeper body arrives during the impact hold.
    const t = ac.currentTime
    const body = ac.createOscillator(),
      envelope = ac.createGain()
    body.frequency.setValueAtTime(pitch * 4.8, t)
    body.frequency.exponentialRampToValueAtTime(pitch, t + 0.034)
    body.frequency.exponentialRampToValueAtTime(pitch * 0.56, t + duration)
    envelope.gain.setValueAtTime(0, t)
    envelope.gain.linearRampToValueAtTime(level, t + 0.004)
    envelope.gain.exponentialRampToValueAtTime(level * 0.54, t + duration * 0.33)
    envelope.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    body.connect(envelope).connect(bus)
    body.start(t)
    end(body, t + duration, envelope)
    sweep(armed ? 8100 : 4770, 360, 0.002, 0.107, level * 1.14)
    sweep(1360, 227, 0.009, duration * 1.3, level * 0.92, 0.012)
    if (edge) {
      const { side, pitch: metal, mass, end, rise, ring, speed } = edge
      const tail = end ? .49 : (.16 + .14 * mass) / speed
      const out = pan(bus, side * .56)
      note(metal, tail, (end ? .084 : .063) * ring, .002, rise ? 1.04 : .96, out)
      note(metal * 1.63, tail * .51, .031 * ring, .005, .87, out)
      // Tangential scrape, shortening on a fast changing of the guard.
      sweep(4500 * speed, 530, .004, tail * .58, end ? .24 : .13, end ? .043 : .017, out)
    } else if (armed && !ground) {
      note(1767, 0.32, 0.075, 0.002, 0.93)
      note(2781, 0.19, 0.032, 0.006, 0.98)
    } else note(pitch * 2.17, 0.131, level * 0.28, 0.004, 0.57)
    if (kind === 'launch') sweep(640, 4750, 0.061, 0.32, 0.27, 0.014)
    if (kind === 'slam') sweep(3050, 216, 0.058, 0.4, 0.31)
    if (ground) {
      sweep(526, 137, 0.05, 0.97, 0.45, 0.028)
      note(98, 0.7, 0.21, 0.057, 0.36)
      // Stone chips returning at staggered times after the low boom.
      for (let i = 0; i < 6; i++) {
        const lag = 0.087 + 0.044 * i + 0.009 * Math.sin(i * 8)
        const gain = 0.12 / (1 + i * 0.36)
        sweep(2800, 470, 0.002, 0.067, gain, lag)
        note(343 + 123 * Math.sin(i * 11), 0.087, gain * 0.4, lag, 0.55)
      }
    }
  }
  function layer(level) {
    const channel = ac.createGain()
    channel.gain.value = level
    channel.connect(bus)
    return channel
  }
  function pan(channel, position) {
    if (!ac.createStereoPanner) return channel
    const key = Math.round(position * 4)
    if (!key) return channel
    if (!directions.has(channel)) directions.set(channel, new Map())
    const cache = directions.get(channel)
    if (!cache.has(key)) {
      const source = ac.createStereoPanner()
      source.pan.value = key / 4
      source.connect(channel)
      cache.set(key, source)
    }
    return cache.get(key)
  }
  // A short phrase shares pitch and direction. Bend each syllable through
  // an asymmetric arc with a little flutter in the breath and pitch.
  function bird(time) {
    const out = pan(canopy, Math.random() * 1.45 - 0.725)
    const base = 1520 + 1010 * Math.random(),
      count = 2 + Math.floor(3 * Math.random())
    for (let i = 0; i < count; i++) {
      const duration = 0.075 + Math.random() * 0.113
      const pitch = base * (0.87 + 0.22 * Math.random())
      const bend = Math.random() < 0.48 ? -0.32 : 0.29
      const trill = 2 + 3 * Math.random()
      const voice = ac.createOscillator(),
        envelope = ac.createGain()
      const frequencies = new Float32Array(48),
        levels = new Float32Array(48)
      for (let j = 0; j < frequencies.length; j++) {
        const u = j / (frequencies.length - 1)
        const flutter = Math.sin(2 * Math.PI * u * trill)
        frequencies[j] = pitch * (1 + bend * u + 0.19 * Math.sin(Math.PI * u) + 0.023 * flutter)
        levels[j] = (0.006 + 0.0016 * flutter) * Math.sin(Math.PI * u) ** 2 * (1 - 0.15 * i)
      }
      voice.frequency.setValueCurveAtTime(frequencies, time, duration)
      envelope.gain.setValueCurveAtTime(levels, time, duration)
      voice.connect(envelope).connect(out)
      voice.start(time)
      end(voice, time + duration, envelope)
      time += duration + 0.027 + Math.random() * 0.101
    }
  }
  // Inharmonic ringing and a quieter return across the canyon.
  function hammer(time) {
    const side = Math.random() * 0.92 - 0.46
    const direct = pan(forge, side),
      reflection = pan(forge, -side)
    const f = 523 + 106 * Math.random()
    const lag = time - ac.currentTime
    for (const [ratio, decay, gain] of [
      [1, 0.61, 0.008],
      [1.71, 0.87, 0.006],
      [2.83, 0.46, 0.004],
      [4.67, 0.18, 0.002],
    ]) {
      note(f * ratio, decay, gain, lag, 0.993, direct)
      if (ratio < 3) note(f * ratio, decay * 1.27, gain * 0.24, lag + 0.217, 0.996, reflection)
    }
  }
  // The spaces between the strokes and short, inharmonic tails separate
  // the sound of clay, wooden shuttles, cups and dockside mallets.
  const workshops = {
    tea: [931, 2.38, 0.49, 2, 0.271],
    bath: [681, 2.51, 0.64, 2, 0.433],
    kiln: [586, 2.67, 0.31, 3, 0.243],
    loom: [323, 1.67, 0.12, 5, 0.181],
    paper: [251, 2.18, 0.18, 2, 0.457],
    study: [446, 2.73, 0.11, 3, 0.178],
    fish: [194, 1.68, 0.22, 3, 0.354],
    harvest: [295, 2.92, 0.17, 3, 0.271],
    herb: [383, 1.53, 0.145, 4, 0.196],
  }
  function workshop(at, trade) {
    if (trade === 'forge') {
      hammer(at)
      if (Math.random() < 0.42) hammer(at + 0.52 + Math.random() * 0.68)
      return
    }
    const [pitch, ratio, duration, count, period] = workshops[trade] || workshops.paper
    const out = pan(forge, Math.random() * 1.46 - 0.73)
    const f = pitch * (0.91 + 0.2 * Math.random())
    for (let i = 0; i < count; i++) {
      const lag = at - ac.currentTime + i * period + Math.random() * 0.034
      const level = i % 2 ? 0.005 : 0.008
      note(f * (i % 2 ? 0.88 : 1), duration, level, lag, duration < 0.25 ? 0.79 : 0.998, out)
      note(f * ratio, duration * 0.66, level * 0.53, lag, 0.99, out)
      note(f * 3.71, 0.058, level * 0.36, lag, 0.84, out)
    }
  }
  // Short plucked notes leave room for the second voice on the bridge.
  function string(f, lag = 0) {
    note(f, 1.15, .12, lag, .998)
    note(2 * f, .46, .06, lag, 1.003)
    note(3.007 * f, .18, .026, lag)
    note(4.01 * f, .1, .014, lag)
  }
  // Five short answers in D. The drums follow the same phrasing, trading
  // the low downbeat against a lighter, higher strike near the rim.
  const phrases = [
    [294, 330, 440, 523, 440],
    [440, 523, 587, 440, 330],
    [349, 440, 330, 349, 294],
    [587, 523, 440, 349, 440],
    [330, 440, 349, 330, 294],
  ]
  function playPhrase(name, index) {
    const phrase = phrases[index]
    const times = index % 2 ? [0, .13, .39, .65, .78] : [0, .26, .39, .52, .78]
    phrase.forEach((f, i) => {
      const t = times[i]
      if (name === 'Taiko') {
        const rim = i !== 0 && f >= 440
        const level = i === 0 || i === 4 ? .25 : .16
        const pitch = (rim ? 169 : 106) + (f - 440) * .058
        note(pitch, rim ? .26 : .56, level, t, .56)
        note(pitch * 1.61, .22, level * .52, t, .76)
        sweep(rim ? 4500 : 2340, 164, .002, .108, level * .77, t)
      } else if (name === 'Shamisen') {
        // A dry plectrum click and a short, buzzing bridge resonance.
        sweep(5100, 610, .002, .075, .081, t)
        note(f * .75, .58, .094, t, .992)
        note(f * 1.5, .314, .046, t, 1.006)
        note(f * 2.26, .158, .034, t, .982)
        note(f * 3.75, .12, .023, t)
      } else {
        string(f, t)
        note(f * .5, 1.04, .023, t + .018, 1.002)
      }
    })
  }
  // Food and strike sounds represent one contact each. The animation
  // controls their cadence, even when interrupted halfway through.
  function object(type, name, index = 0) {
    if (!ac || muted) return
    const variation = (index >>> 0) % phrases.length
    const pitch = [1, 1.064, .955, 1.029, .918][variation]
    if (type === 'music') playPhrase(name, variation)
    else if (type === 'sit' || type === 'kneel' || type === 'sleep') {
      sweep(1530, 311, .053, type === 'sleep' ? .69 : .32, .119)
      note(type === 'sit' ? 143 : 95, .19, .058, .042, .61)
      if (type === 'sit') note(321, .14, .019, .089, .78)
    } else if (type === 'bath') {
      sweep(430, 2500, .082, .72, .161)
      sweep(1770, 462, .042, .53, .136, .208)
      for (let i = 0; i < 6; i++) note(377 + (i * 193) % 450, .093, .032, .04 + i * .067, 1.76)
    } else if (type === 'ramen' || type === 'tea') {
      const sip = type === 'tea'
      sweep(493, sip ? 1720 : 2700, .084, sip ? .28 : .36, .116)
      note(339 * pitch, .102, .028, .077, 1.55)
      note(257 * pitch, .108, .04, .183, .57)
      if (sip) note(1280 * pitch, .261, .019, .293)
      else sweep(3210, 614, .003, .095, .063, .269)
    } else if (type === 'read') {
      sweep(1160, 5380, .048, .236, .097)
      sweep(3910, 620, .016, .238, .087, .108)
    } else if (type === 'herbs') {
      for (let i = 0; i < 4; i++) sweep(4230, 1180, .024, .17, .069, i * .113)
    } else if (type === 'train') {
      sweep(2400, 281, .004, .149, .204)
      note(161 * pitch, .257, .178, 0, .43)
      note(416 * pitch, .12, .048, .012, .83)
    } else if (type === 'forge') {
      sweep(7110, 387, .002, .112, .231)
      note(162, .162, .108, 0, .51)
      note(908 * pitch, .68, .067, 0, .997)
      note(1553 * pitch, .95, .04)
      note(2570 * pitch, .46, .027)
    } else if (type === 'cook') {
      sweep(1270, 5960, .17, 1.12, .121)
      for (let i = 0; i < 7; i++) sweep(5500, 1800, .002, .062, .083, .073 + .016 * i * i)
    } else if (type === 'weave') {
      for (let i = 0; i < 4; i++) {
        sweep(2200, 487, .041, .15, .106, i * .176)
        note(i % 2 ? 267 : 349, .135, .068, i * .176 + .073, .78)
      }
    } else if (type === 'wake' || type === 'done') {
      const wake = type === 'wake'
      note(wake ? 440 : 587, .618, .055)
      note(wake ? 659 : 880, .75, .042, wake ? .195 : .09)
    }
  }
  function chirp(at) {
    const out = pan(insects, Math.random() * 1.66 - 0.83)
    const pitch = 3150 + Math.random() * 1090
    const duration = 0.15 + Math.random() * 0.088
    const speed = Math.floor(4 + Math.random() * 4)
    const contour = Float32Array.from({ length: 128 }, (_, j) => {
      const u = j / 127
      return 0.0032 * Math.sin(Math.PI * u) ** 0.7 * Math.sin(Math.PI * speed * u) ** 2
    })
    for (let i = 0; i < 3; i++) {
      const t = at + i * (duration + 0.16)
      const voice = ac.createOscillator(),
        level = ac.createGain()
      voice.frequency.setValueAtTime(pitch * (1 + 0.004 * i), t)
      voice.frequency.linearRampToValueAtTime(pitch * 1.024, t + duration)
      level.gain.setValueCurveAtTime(contour, t, duration)
      voice.connect(level).connect(out)
      voice.start(t)
      end(voice, t + duration, level)
    }
  }
  // Drive transitions and occasional calls from the audio clock alone.
  // An offline render can also queue its positions in timestamp order.
  function landscape(place, biome, p, night = 0, at = ac?.currentTime) {
    if (!ac || at - lastMix < 0.08) return
    lastMix = at
    const id = place?.id
    const woods = place?.style === 'forest' || biome === 'forest' || biome === 'jungle'
    const shop = province(id)
    const distance = Math.hypot(p.x, p.z)
    const sheltered = !!shop && distance < 201
    const elevation = Math.min(1, Math.max(0, p.y || 0) / 80)
    // Measure to the falling sheet, from the lip down to the spray pool.
    let spray = 0
    if (id === 'final') {
      const height = Math.min(43, Math.max(0, p.y || 0))
      const d = Math.hypot(Math.max(0, Math.abs(p.x) - 15), p.z + 48 + height * 0.23, (p.y || 0) - height)
      spray = 1 / (1 + (d / 49) ** 2)
    }
    const daylight = 1 - night
    const sea = biome === 'ocean'
    const cold = biome === 'snow' || biome === 'alpine'
    const arid = biome === 'desert' || biome === 'volcanic'
    const harbor = shop && ['dock', 'port', 'island'].includes(shop.profile)
    const density = woods ? 1 : biome === 'marsh' ? 0.93 : cold || arid ? 0.148 : 0.55
    const coast = sea ? 1 : harbor ? 0.77 : biome === 'coast' ? 0.51 : 0
    const song = sea ? 0 : daylight * (1 - 0.72 * spray) * (sheltered ? (arid ? 0.27 : 0.64) : density)
    const crickets = sea || cold ? 0 : night * density * (sheltered ? 0.62 : 1) * (1 - 0.84 * spray)
    const center = shop ? daylight / (1 + (distance / (id === 'iwa' ? 196 : 136)) ** 2) : 0
    const breeze = (sheltered ? 0.49 : woods ? 0.66 : arid ? 1.06 : 0.9) + elevation * 0.31
    mix(wind, breeze * (1 - 0.26 * spray - 0.28 * coast), at, 0.82)
    mix(water, spray, at, 0.55)
    mix(surf, coast * (1 - 0.34 * elevation), at, 0.85)
    mix(rain, biome === 'rain' ? (sheltered ? 0.65 : 1) : 0, at, 0.7)
    mix(canopy, song, at, 0.27)
    mix(forge, center, at, 0.41)
    mix(insects, crickets, at, 0.47)
    if (crickets < 0.08) nextChirp = 0
    else if (!nextChirp) nextChirp = at + 0.51 + Math.random() * 1.65
    else if (at >= nextChirp) {
      chirp(at)
      nextChirp = at + 1.63 + Math.random() * 3.12
    }
    if (song < 0.09) nextBird = 0
    else if (!nextBird) nextBird = at + 0.82 + Math.random() * 2.8
    else if (at >= nextBird) {
      bird(at)
      nextBird = at + 4.1 + Math.random() * 10.7
    }
    if (previousShop !== shop) {
      previousShop = shop
      nextStrike = 0
    }
    if (center < 0.083) nextStrike = 0
    else if (!nextStrike) nextStrike = at + 1.32 + Math.random() * 2.9
    else if (at >= nextStrike) {
      workshop(at, shop.trade)
      nextStrike = at + 9 + Math.random() * 16
    }
  }
  function init(context) {
    if (ac) {
      if (ac.state === 'suspended' && !ac.startRendering) ac.resume()
      return
    }
    if (!context && !globalThis.AudioContext) return
    // Without sound the game must still start and the stick still move.
    try { ac = context || new AudioContext() } catch { return }
    bus = ac.createGain()
    bus.gain.value = muted ? 0 : 0.46
    bus.connect(ac.destination)
    buffer = ac.createBuffer(1, ac.sampleRate * 5, ac.sampleRate)
    let data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    wind = layer(1)
    water = layer(0)
    canopy = layer(0)
    forge = layer(0)
    insects = layer(0)
    surf = layer(0)
    rain = layer(0)
    // The foamy crest and the slower roll have different periods and
    // stereo positions to avoid an audible repeating five-second loop.
    hiss(381, 1, 0.087, true, pan(surf, -0.46), 1.213, 0.66)
    hiss(2380, 1, 0.036, true, pan(surf, 0.48), 1.491, 0.84)
    hiss(4710, 1, 0.022, true, rain, 0.973)
    hiss(550, 1, 0.081, true, wind)
    hiss(121, 1, 0.23, true, wind)
    hiss(735, 1, 0.104, true, water, 0.81)
    hiss(3560, 1, 0.034, true, water, 1.117)
    bell(146.83)
  }
  // The sky after a flash: a crack if it is close, then a long roll that comes
  // back from the mountains. far: 0 overhead, 3 beyond the peaks.
  function thunder(far) {
    if (!ac || muted) return
    const lag = 0.35 + 0.9 * far, level = 0.42 / (1 + 0.5 * far)
    if (far < 1.4) sweep(5200, 300, 0.004, 0.5, level * 0.7, lag)
    sweep(900 - 180 * far, 70, 0.05, 2.9, level, lag + 0.04)
    for (const [after, share] of [[0.7, 0.72], [1.55, 0.5], [2.6, 0.34]]) sweep(420, 58, 0.28, 2.4, level * share, lag + after)
    note(41, 2.6, level * 0.5, lag + 0.05, 0.7)
  }
  return {
    init,
    thunder,
    // The two voices of a blow, for the signals of a fight. Null while silent.
    tones: () => (ac && !muted ? { note, sweep } : null),
    landscape,
    bell,
    string,
    object,
    ceremony(theme) {
      if (!ac) return
      const drum = (t, level) => {
        note(137, .46, level, t, .42)
        note(213, .29, level * .31, t, .69)
        sweep(1700, 130, .004, .14, level * .47, t)
      }
      if (theme === 'arena') {
        drum(0,.27)
        drum(.14,.16)
        drum(.49,.32)
        sweep(470,1350,.23,1.56,.09,.38)
        sweep(870,370,.44,1.8,.12,.43)
        return
      }
      if (theme === 'exam') {
        drum(0,.27)
        drum(.36,.21)
        this.string(294,.36)
        this.string(440,.48)
        return
      }
      if (theme === 'promotion') {
        drum(0,.3)
        drum(.55,.27)
        ;[294,440,494,587,880].forEach((f,i)=>this.string(f,[.03,.22,.33,.55,.77][i]))
        return
      }
      ;[392,494,587,494,440,523,659,784].forEach((f,i)=>this.string(f,[0,1,2,3.5,4.5,5.5,6.5,8][i]*.37))
    },
    impact,
    door(enter) {
      pendingDoor = enter && !ac
      if (!ac) return
      lastMix = -Infinity
      previousShop = null
      nextStrike = 0
      if (enter) {
        for (const layer of [surf, rain, water, wind, canopy, insects, forge])
          mix(layer, layer === wind ? 0.13 : layer === forge ? 0.87 : 0, ac.currentTime, 0.28)
      }
      sweep(360, 1340, 0.075, 0.34, 0.092)
      note(153, 0.157, 0.09, 0.26, 0.53)
      note(enter ? 880 : 659, 0.65, 0.031, 0.14)
    },
    inside(kind) {
      if (!ac || nextStrike > ac.currentTime) return
      if (pendingDoor) this.door(true)
      const trade = { ramen: 'tea', clinic: 'herb', library: 'paper', academy: 'study', garden: 'harvest' }[kind]
      workshop(ac.currentTime, trade || kind)
      nextStrike = ac.currentTime + 6 + Math.random() * 10
    },
    unseal(tails, back) {
      const base = back ? 92 : 118 - 3 * tails
      hiss(back ? 1350 : 521, back ? 0.57 : 1.04, 0.22)
      note(base, 0.58, 0.21, 0, back ? 2.16 : 0.38)
      if (!back) {
        note(82, 1.15, 0.22, 0.15, 0.46)
        note(370 + 17 * tails, 0.73, 0.041, 0.08, 1.52)
        hiss(1954, 0.57, 0.11)
      }
    },
    mute() {
      muted = !muted
      if (bus) bus.gain.value = muted ? 0 : 0.46
      return muted
    },
    visitor(enter, volume) {
      if (!ac || muted || volume <= 0) return
      sweep(360, 1340, 0.075, 0.34, 0.038 * volume)
      note(153, 0.157, 0.047 * volume, 0.26, 0.53)
      note(enter ? 880 : 659, 0.65, 0.021 * volume, 0.14)
    },
    step(wet, volume = 1) {
      hiss(wet ? 2900 : 804, 0.247, 0.086 * volume)
      note(116, 0.143, 0.044 * volume, 0, 0.37)
      note(1490, 0.087, 0.014 * volume, 0.017, 0.84)
    },
    slash(index, move) {
      if (!ac || muted) return
      if (move && ['heel', 'kick', 'lowkick', 'knee'].includes(move.action)) return this.swing()
      const edge = edgeOf(move)
      if (edge) return pass(move, edge)
      hiss([1930, 2480, 1320][index], index === 2 ? 0.32 : 0.21, 0.205)
      note(339 + 35 * index, 0.14, 0.052, 0, 0.19)
      note(1570 + 120 * index, 0.175, 0.017, 0.024, 0.52)
    },
    clang() {
      hiss(3920, 0.106, 0.145)
      note(1957, 0.34, 0.064, 0, 0.94)
      note(3044, 0.23, 0.026, 0.008, 0.91)
      note(172, 0.23, 0.164, 0, 0.25)
    },
    swing() {
      hiss(1566, 0.36, 0.176)
      note(261, 0.16, 0.053, 0, 0.13)
    },
    focus(style, duration) {
      const bass = style.startsWith('beast') || style === 'lava'
      const hz = bass ? 74 : 252
      hiss(bass ? 578 : 2408, duration + 0.21, 0.124)
      note(hz, duration + 0.11, 0.059, 0, bass ? 0.43 : 2.86)
      note(hz * 1.52, duration + 0.157, 0.041, 0.026, bass ? 0.39 : 2.93)
    },
    breakage(radius, collapse = false) {
      const r = Math.min(1, radius / 9)
      hiss(collapse ? 730 : 1700, 0.88 + r, 0.18 + 0.31 * r)
      hiss(256, 1 + r, 0.5 * r + 0.18)
      note(135 - r * 51, 0.44 + 0.72 * r, 0.24 + 0.12 * r, 0, 0.24)
      for (let j = 0; j < (collapse ? 10 : 4); j++) {
        note(
          184 + Math.random() * 374,
          0.078 + Math.random() * 0.15,
          0.021 + Math.random() * 0.018,
          0.082 + j * 0.078,
          0.39,
        )
      }
    },
    hit() {
      hiss(3264, 0.25, 0.23)
      note(781, 0.41, 0.097)
      note(114, 0.45, 0.21, 0, 0.24)
    },
  }
}
