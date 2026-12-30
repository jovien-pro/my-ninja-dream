import { preference } from '../../../preferences.js'

// Eight small voices that call their number, each on its own note. The bell of the
// game rings, it does not call: these are throats, a buzz through two or three
// doors that open and close the way a mouth does. One hears where they stand.
//   crie(i, p, { force, loin })   i: 0 to 7. p: where, in metres of the world
//   tape(p)                       the one who claps
//   chante(hz, p)                 the ninth
// A number, as a mouth says it: [seconds, first door, second, third], then what
// closes it. `s` hisses before, `k` or `t` clicks.
const mots = [
  { v: [[0, 620, 1420, 2700], [1, 560, 1300, 2700]] },
  { avant: 'd', v: [[0, 420, 1750, 2700], [1, 430, 1650, 2650]] },
  { avant: 't', v: [[0, 420, 900, 2600], [0.28, 900, 1450, 2800], [1, 950, 1500, 2850]] },
  { avant: 'k', v: [[0, 900, 1650, 2900], [1, 850, 1500, 2800]], apres: 't' },
  { avant: 's', v: [[0, 720, 1900, 2900], [1, 680, 1800, 2900]], apres: 'k' },
  { avant: 's', v: [[0, 340, 2750, 3500], [1, 330, 2800, 3500]], apres: 's' },
  { avant: 's', v: [[0, 640, 2200, 3000], [1, 620, 2150, 3000]], apres: 't' },
  { v: [[0, 330, 1900, 2700], [0.22, 340, 2700, 3400], [1, 330, 2750, 3450]], apres: 't' },
]
// How each of them throws it: length, breath, how much it slides up to the note.
const gorges = [
  { d: 0.34, a: 0.9, glisse: 0.94 }, { d: 0.3, a: 1.15, glisse: 0.86 }, { d: 0.22, a: 0.7, glisse: 0.99 }, { d: 0.42, a: 0.85, glisse: 0.9 },
  { d: 0.2, a: 1.2, glisse: 0.8 }, { d: 0.5, a: 0.8, glisse: 0.97 }, { d: 0.3, a: 0.95, glisse: 0.92 }, { d: 0.46, a: 1, glisse: 0.84 },
]
export function gosiers(st, air) {
  let ac = null, bus = null, souffle = null, vallee = null
  function ouvre() {
    if (ac) return true
    if (typeof AudioContext === 'undefined' || !globalThis.navigator?.userActivation?.hasBeenActive || preference('sound') === 'off') return false
    ac = new AudioContext()
    bus = ac.createGain()
    bus.gain.value = 0.42
    const presse = ac.createDynamicsCompressor()
    presse.threshold.value = -16
    presse.ratio.value = 4
    bus.connect(presse).connect(ac.destination)
    // The hills give a little of it back.
    vallee = ac.createGain()
    vallee.gain.value = 0.2
    const loin = ac.createDelay(1), encore = ac.createGain(), sourd = ac.createBiquadFilter()
    loin.delayTime.value = 0.31
    encore.gain.value = 0.32
    sourd.type = 'lowpass'
    sourd.frequency.value = 1500
    vallee.connect(loin).connect(sourd).connect(encore).connect(loin)
    sourd.connect(bus)
    const n = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate), d = n.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    souffle = n
    return true
  }
  // Left or right of the lens, near or far.
  function ou(p) {
    const c = st.game.camera, e = c?.matrixWorld?.elements
    if (!e || !p) return { pan: 0, d: 4 }
    const o = st.root.position, x = p.x + o.x - e[12], y = (p.y ?? 0) + 1 + o.y - e[13], z = p.z + o.z - e[14], d = Math.hypot(x, y, z) || 1
    return { pan: Math.max(-0.9, Math.min(0.9, (x * e[0] + z * e[2]) / d)), d }
  }
  // A place in the ears: gain, a door on the high notes, left and right.
  function place(p, force) {
    const { pan, d } = ou(p), g = ac.createGain(), l = ac.createBiquadFilter(), s = ac.createStereoPanner?.() ?? ac.createGain()
    g.gain.value = force / (1 + 0.055 * Math.max(0, d - 3))
    l.type = 'lowpass'
    l.frequency.value = Math.max(1300, 7200 - 190 * d)
    if (s.pan) s.pan.value = pan
    l.connect(g).connect(s).connect(bus)
    const echo = ac.createGain()
    echo.gain.value = Math.min(1, 0.25 + d / 22)
    s.connect(echo).connect(vallee)
    return { entree: l, fin: (t) => setTimeout(() => { for (const n of [g, l, s, echo]) n.disconnect() }, (t - ac.currentTime + 0.4) * 1000) }
  }
  const bruit = (sortie, t, dure, f, q, a) => {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain()
    s.buffer = souffle
    b.type = 'bandpass'
    b.frequency.value = f
    b.Q.value = q
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(a, t + Math.min(0.02, dure * 0.3))
    g.gain.exponentialRampToValueAtTime(0.0001, t + dure)
    s.connect(b).connect(g).connect(sortie)
    s.start(t, Math.random() * 0.2)
    s.stop(t + dure + 0.02)
  }
  const claque = (sortie, k, t, a) => (k === 's' ? bruit(sortie, t, 0.085, 6400, 1.1, 0.34 * a) : bruit(sortie, t, 0.032, k === 'k' ? 2300 : k === 'd' ? 1500 : 4200, 1.4, 0.42 * a))
  function voix(f, mot, { d, a, glisse }, p, force) {
    const lieu = place(p, force), t0 = ac.currentTime + 0.01, avant = mot.avant === 's' ? 0.07 : mot.avant ? 0.02 : 0, t = t0 + avant, corps = ac.createGain()
    if (mot.avant) claque(lieu.entree, mot.avant, t0, a)
    corps.gain.setValueAtTime(0.0001, t)
    corps.gain.linearRampToValueAtTime(a, t + 0.035)
    corps.gain.setValueAtTime(a * 0.92, t + d * 0.72)
    corps.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.05)
    corps.connect(lieu.entree)
    const o = ac.createOscillator(), o2 = ac.createOscillator(), vib = ac.createOscillator(), peu = ac.createGain(), melange = ac.createGain()
    o.type = 'sawtooth'
    o2.type = 'triangle'
    melange.gain.value = 0.5
    for (const q of [o, o2]) {
      q.frequency.setValueAtTime(f * glisse, t0)
      q.frequency.exponentialRampToValueAtTime(f, t + Math.min(0.09, d * 0.4))
      q.frequency.setValueAtTime(f, t + d * 0.8)
      q.frequency.linearRampToValueAtTime(f * 0.97, t + d + 0.05)
    }
    vib.frequency.value = 6.1
    peu.gain.setValueAtTime(0, t)
    peu.gain.linearRampToValueAtTime(f * 0.011, t + d)
    vib.connect(peu)
    peu.connect(o.frequency)
    o.connect(melange)
    o2.connect(melange)
    const portes = [0, 1, 2].map((i) => {
      const b = ac.createBiquadFilter(), g = ac.createGain()
      b.type = 'bandpass'
      b.Q.value = [5, 9, 9][i]
      g.gain.value = [1.5, 1.05, 0.5][i]
      for (const [k, ...fs] of mot.v) k ? b.frequency.linearRampToValueAtTime(fs[i], t + k * d) : b.frequency.setValueAtTime(fs[i], t0)
      melange.connect(b).connect(g).connect(corps)
      return b
    })
    // The note itself, under the mouth: what one hums the next day.
    const note = ac.createGain()
    note.gain.value = 0.34
    o2.connect(note).connect(corps)
    if (mot.apres) claque(lieu.entree, mot.apres, t + d, a * 0.8)
    for (const q of [o, o2, vib]) { q.start(t0); q.stop(t + d + 0.08) }
    o.onended = () => { for (const n of [corps, melange, note, peu, ...portes]) n.disconnect() }
    lieu.fin(t + d + 0.1)
  }
  return {
    crie(i, p, { force = 0.8 } = {}) {
      if (!ouvre()) return void st.bell(air[i])
      voix(air[i], mots[i], gorges[i], p, force)
    },
    tape(p, force = 0.8) {
      if (!ouvre()) return void st.bell(air[5])
      const l = place(p, force), t = ac.currentTime + 0.01
      for (const k of [0, 0.13]) { bruit(l.entree, t + k, 0.05, 1500, 0.8, 1.3); bruit(l.entree, t + k, 0.03, 3400, 0.9, 0.8) }
      // Two hands, and the note one was waiting for, very low.
      st.bell(air[5])
      l.fin(t + 0.3)
    },
    chante(hz, p, dure = 1.6) {
      if (!ouvre()) return void st.bell(hz)
      voix(hz, { v: [[0, 480, 1500, 2600], [0.3, 640, 1850, 2700], [1, 420, 1500, 2500]] }, { d: dure, a: 0.8, glisse: 0.97 }, p, 0.8)
    },
    clear() {
      if (!ac) return
      const fini = ac
      bus.gain.setTargetAtTime(0, ac.currentTime, 0.2)
      ac = null
      setTimeout(() => fini.close(), 1400)
    },
  }
}
