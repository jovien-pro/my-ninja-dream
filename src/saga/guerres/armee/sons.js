import { preference } from '../../../preferences.js'

// The noise of an army, made with Web Audio: big drums, horns, wood on wood,
// feet, and hundreds of throats. It keeps a bus of its own, and stays silent
// when the player has cut the sound of the game.
//
// Gain adjustments in decibels for the battle mix.
const NIVEAU = {
  cloche: -4, marmite: -6, signe: 3, crue: 6, souffle: 3, arcs: 3, eboulement: 8, bois: 4, toc: 2, plouf: 5, volee: 8, papier: 3, meche: 3, rame: 4,
  haleine: 4, ricochet: 6, acier: 9, fleche: 7, allume: 3, bord: 9, clef: 6, chute: 9, gravier: 7, semelle: 5, dents: 4, reponse: 4, bande: 3,
}
// The tools of `metier`, one by one: what each needs to come through a crowd that shouts,
// ten steps away, measured in third-octave bands.
const OUTIL = { maillet: 5, souffle: 2, buee: 8, ciseaux: 6, ligne: 4, ferre: 5, moulinet: 15, chanvre: 7, vitre: 5, coin: 5, scie: 4, cordage: 3, brique: 16, poche: 9, gond: 11, planche: 0 }
export function sons() {
  let ac = null, bus, room, noise, roar, creux, march, ready = false, muted = false, asked = 0
  const calm = () => typeof document !== 'undefined' && document.hidden
  function open() {
    if (ready || typeof AudioContext === 'undefined' || !globalThis.navigator?.userActivation?.hasBeenActive) return ready
    ac = new AudioContext()
    muted = preference('sound') === 'off'
    bus = ac.createGain()
    bus.gain.value = muted ? 0 : 0.5
    const press = ac.createDynamicsCompressor()
    press.threshold.value = -16
    press.ratio.value = 5
    bus.connect(press).connect(ac.destination)
    // A valley answers late, and without its high notes.
    room = ac.createGain()
    room.gain.value = 0.34
    const far = ac.createDelay(1), back = ac.createGain(), dull = ac.createBiquadFilter()
    far.delayTime.value = 0.41
    back.gain.value = 0.36
    dull.type = 'lowpass'
    dull.frequency.value = 820
    room.connect(far).connect(dull).connect(back).connect(far)
    dull.connect(bus)
    const buffer = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = buffer.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    noise = buffer
    // Voices: noise through the vowels of a crowd. It never stops, it breathes.
    roar = ac.createGain()
    roar.gain.value = 0
    for (const [f, q, k] of [[420, 3.2, 1], [760, 4, 0.7], [1180, 5, 0.34], [2500, 3, 0.1]]) {
      const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), w = ac.createGain()
      s.buffer = buffer
      s.loop = true
      s.playbackRate.value = 0.7 + 0.2 * k
      b.type = 'bandpass'
      b.frequency.value = f
      b.Q.value = q
      g.gain.value = k
      o.frequency.value = 0.31 + k * 0.6
      w.gain.value = f * 0.12
      o.connect(w).connect(b.frequency)
      s.connect(b).connect(g).connect(roar)
      s.start()
      o.start()
    }
    creux = ac.createGain()
    roar.connect(creux)
    creux.connect(bus)
    creux.connect(room)
    march = ac.createGain()
    march.gain.value = 0
    const s = ac.createBufferSource(), b = ac.createBiquadFilter()
    s.buffer = buffer
    s.loop = true
    s.playbackRate.value = 0.32
    b.type = 'lowpass'
    b.frequency.value = 190
    s.connect(b).connect(march).connect(bus)
    s.start()
    return (ready = true)
  }
  const stop = (n, at, ...rest) => {
    n.stop(at)
    n.onended = () => [n, ...rest].forEach((x) => x.disconnect())
  }
  function tone(f, to, life, level, { lag = 0, type = 'sine', attack = 0.004, wet = true } = {}) {
    const t = ac.currentTime + lag, o = ac.createOscillator(), g = ac.createGain()
    o.type = type
    o.frequency.setValueAtTime(f, t)
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + life * 0.6)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + life)
    o.connect(g).connect(bus)
    if (wet) g.connect(room)
    o.start(t)
    stop(o, t + life + 0.02, g)
  }
  function hit(f, q, life, level, { lag = 0, to = f, type = 'bandpass', attack = 0.003, wet = false } = {}) {
    const t = ac.currentTime + lag, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain()
    s.buffer = noise
    b.type = type
    b.Q.value = q
    b.frequency.setValueAtTime(f, t)
    b.frequency.exponentialRampToValueAtTime(to, t + life)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + life)
    s.connect(b).connect(g).connect(bus)
    if (wet) g.connect(room)
    s.start(t, Math.random() * 3)
    stop(s, t + life + 0.02, b, g)
  }
  const near = (d) => 1 / (1 + (d / 11) ** 1.5)
  const play = (fn) => (...a) => { if (open() && !calm()) fn(...a) }
  // Whatever `fn` plays comes from one side, -1 left to 1 right: `tone` and `hit`
  // go to the bus of the instant they are called.
  function cote(pan, fn) {
    const p = ac.createStereoPanner?.(), all = bus
    if (!p) return fn()
    p.pan.value = Math.max(-1, Math.min(1, pan))
    p.connect(all)
    bus = p
    try { fn() } finally { bus = all }
    setTimeout(() => p.disconnect(), 6000)
  }
  // Still water by night: a low breath, and a lap that comes and goes.
  let lit = null
  function couche() {
    if (lit?.ac === ac) return lit
    lit = { ac, g: ac.createGain(), clair: ac.createGain() }
    lit.g.gain.value = lit.clair.gain.value = 0
    for (const [f, q, rate, k, slow, out] of [[170, 0.5, 0.4, 1, 0.13, lit.g], [520, 0.8, 0.6, 0.34, 0.21, lit.g], [1700, 0.7, 0.9, 0.12, 0.37, lit.clair]]) {
      const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator(), w = ac.createGain()
      s.buffer = noise
      s.loop = true
      s.playbackRate.value = rate
      b.type = f < 200 ? 'lowpass' : 'bandpass'
      b.frequency.value = f
      b.Q.value = q
      g.gain.value = k
      o.frequency.value = slow
      w.gain.value = k * 0.45
      o.connect(w).connect(g.gain)
      s.connect(b).connect(g).connect(out)
      s.start()
      o.start()
    }
    lit.g.connect(bus)
    lit.clair.connect(bus)
    return lit
  }
  // Iron and grease along a gutter. It climbs by an octave as it goes faster.
  let gras = null
  function graisse() {
    if (gras?.ac === ac) return gras
    gras = { ac, g: ac.createGain(), filtre: ac.createBiquadFilter(), o: ac.createOscillator() }
    const s = ac.createBufferSource(), k = ac.createGain(), v = ac.createOscillator(), w = ac.createGain()
    gras.g.gain.value = 0
    s.buffer = noise
    s.loop = true
    gras.filtre.type = 'bandpass'
    gras.filtre.Q.value = 2.4
    gras.o.type = 'triangle'
    k.gain.value = 0.09
    v.frequency.value = 6.3
    w.gain.value = 7
    v.connect(w).connect(gras.o.frequency)
    s.connect(gras.filtre).connect(gras.g)
    gras.o.connect(k).connect(gras.g)
    gras.g.connect(bus)
    gras.g.connect(room)
    for (const n of [s, gras.o, v]) n.start()
    return gras
  }
  // The same noises, each through a tap of its own.
  function regle(api) {
    const voies = new Map()
    for (const [nom, db] of Object.entries(NIVEAU)) {
      const joue = api[nom], k = 10 ** (db / 20)
      api[nom] = (...a) => {
        if (!open()) return
        let v = voies.get(nom)
        if (v?.ac !== ac) {
          v = { ac, sec: ac.createGain(), loin: ac.createGain() }
          v.sec.gain.value = v.loin.gain.value = k
          v.sec.connect(bus)
          v.loin.connect(room)
          voies.set(nom, v)
        }
        const all = bus, far = room
        bus = v.sec
        room = v.loin
        try { joue(...a) } finally { bus = all, room = far }
      }
    }
    return api
  }
  return regle({
    // force 0 to 1, d: distance in metres.
    tambour: play((force = 1, d = 0) => {
      const k = near(d) * (0.35 + 0.65 * force)
      tone(118, 44, 1.15, 0.95 * k)
      tone(196, 92, 0.34, 0.34 * k)
      hit(1500, 0.7, 0.07, 0.4 * k, { to: 300 })
      hit(170, 0.8, 0.5, 0.36 * k, { type: 'lowpass', to: 60 })
    }),
    // The same drum with a dressing on it: the skin hardly speaks, the vat does.
    panse: play((d = 0, k = 1) => {
      const n = near(d) * k
      tone(62, 38, 1.5, 1.05 * n)
      tone(124, 74, 0.5, 0.3 * n)
      hit(230, 0.8, 0.34, 0.6 * n, { type: 'lowpass', to: 70 })
      hit(950, 1.1, 0.16, 0.16 * n, { to: 420, attack: 0.012 })
      hit(3400, 2.2, 0.22, 0.05 * n, { lag: 0.02, to: 2300 })
    }),
    bord: play((d = 0) => { hit(2100, 5, 0.06, 0.6 * near(d)); tone(890, 720, 0.07, 0.16 * near(d), { wet: false }) }),
    cor: play((f = 147, life = 2.6, level = 0.24, lag = 0) => {
      for (const [k, a] of [[1, 1], [2, 0.5], [3, 0.36], [4, 0.14], [5.02, 0.07]]) {
        const t = ac.currentTime + lag, o = ac.createOscillator(), g = ac.createGain()
        o.type = k === 1 ? 'triangle' : 'sine'
        o.frequency.setValueAtTime(f * k * 0.94, t)
        o.frequency.exponentialRampToValueAtTime(f * k, t + 0.3)
        o.frequency.setValueAtTime(f * k, t + life * 0.7)
        o.frequency.exponentialRampToValueAtTime(f * k * 0.965, t + life)
        g.gain.setValueAtTime(0.0001, t)
        g.gain.exponentialRampToValueAtTime(level * a, t + 0.28)
        g.gain.setValueAtTime(level * a, t + life * 0.66)
        g.gain.exponentialRampToValueAtTime(0.0001, t + life)
        o.connect(g).connect(bus)
        g.connect(room)
        o.start(t)
        stop(o, t + life + 0.02, g)
      }
    }),
    // A door of four tons that drops by one notch, and is caught by a wedge.
    sabot: play((d = 0) => { const n = near(d); hit(120, 0.7, 0.4, 1.1 * n, { type: 'lowpass', to: 48, wet: true }); tone(74, 41, 0.6, 0.6 * n); hit(1500, 1.4, 0.07, 0.4 * n, { lag: 0.03, to: 700 }); hit(420, 7, 0.7, 0.3 * n, { lag: 0.09, attack: 0.12, to: 610, wet: true }) }),
    bois: play((d = 0, k = 1) => { const n = near(d) * k; hit(560, 1.6, 0.16, 0.85 * n, { to: 190, wet: true }); tone(236, 128, 0.2, 0.4 * n); hit(2600, 1, 0.04, 0.3 * n) }),
    acier: play((d = 0, k = 1) => { const n = near(d) * k, f = 1850 + 900 * Math.random(); for (const r of [1, 1.51, 2.32]) tone(f * r, f * r * 0.995, 0.3 / r, 0.075 * n, { type: 'triangle', wet: false }); hit(5200, 1.4, 0.05, 0.3 * n) }),
    impact: play((k = 1) => { tone(88, 34, 0.75, 0.9 * k); hit(420, 0.7, 0.42, 0.8 * k, { type: 'lowpass', to: 90, wet: true }); hit(1700, 0.8, 0.13, 0.4 * k, { to: 420 }) }),
    chute: play((d = 0) => { hit(230, 0.8, 0.22, 0.6 * near(d), { type: 'lowpass', to: 70 }) }),
    volee: play((life = 1.5) => { hit(1500, 1.6, life, 0.17, { attack: life * 0.7, to: 3600 }); hit(2900, 3, life * 0.9, 0.08, { attack: life * 0.6, to: 5200 }) }),
    fleche: play((d = 0) => { hit(1300, 2, 0.06, 0.5 * near(d), { to: 420 }); tone(210, 150, 0.09, 0.18 * near(d), { wet: false }) }),
    eboulement: play((life = 5, k = 1) => { hit(95, 0.5, life, 0.95 * k, { type: 'lowpass', attack: life * 0.2, to: 45, wet: true }); hit(620, 0.6, life * 0.8, 0.26 * k, { attack: life * 0.3, to: 170 }); for (let i = 0; i < 16; i++) hit(140 + 260 * Math.random(), 1, 0.4, 0.34 * k * Math.random(), { lag: life * 0.8 * Math.random(), to: 70, type: 'lowpass' }) }),
    gravier: play((k = 1) => { for (let i = 0; i < 12; i++) { const l = 1.1 * (i / 12) ** 1.4; hit(1500 + 1900 * Math.random(), 4, 0.035, 0.3 * k * (0.4 + 0.6 * Math.random()), { lag: l, wet: true }) } }),
    souffle: play((life = 3, k = 1) => { hit(240, 0.8, life, 0.6 * k, { attack: life * 0.35, to: 900, wet: true }); hit(900, 1.2, life, 0.3 * k, { attack: life * 0.45, to: 2600 }) }),
    signe: play((i = 0) => { const f = [196, 220, 262, 294][i % 4]; tone(f, f, 0.7, 0.26); tone(f * 2, f * 2, 0.35, 0.08); hit(1200, 1.4, 0.07, 0.35, { wet: true }) }),
    faux: play(() => { tone(150, 104, 0.5, 0.3, { type: 'triangle' }) }),
    plouf: play((d = 0, k = 1) => { const n = near(d) * k; hit(620, 0.7, 0.3, 0.7 * n, { to: 190, wet: true }); hit(2400, 0.8, 0.42, 0.26 * n, { attack: 0.03, to: 900 }); for (let i = 0; i < 4; i++) tone(320 + 420 * Math.random(), 620 + 500 * Math.random(), 0.07, 0.05 * n, { lag: 0.12 + 0.3 * Math.random(), wet: false }) }),
    // The flood itself, long and low, with stones rolling in it.
    crue: play((life = 6, k = 1) => { hit(130, 0.4, life, 1 * k, { type: 'lowpass', attack: life * 0.35, to: 260, wet: true }); hit(900, 0.5, life, 0.5 * k, { attack: life * 0.45, to: 1700, wet: true }); hit(3600, 0.7, life * 0.8, 0.16 * k, { attack: life * 0.5 }); for (let i = 0; i < 22; i++) hit(90 + 200 * Math.random(), 1, 0.3, 0.3 * k * Math.random(), { lag: life * (0.2 + 0.7 * Math.random()), to: 60, type: 'lowpass' }) }),
    // A great bell: partials that beat against each other, and a very long tail.
    cloche: play((f = 58, life = 9, k = 1) => { hit(1100, 0.8, 0.09, 0.5 * k, { to: 300, wet: true }); for (const [r, a, l] of [[0.5, 0.5, 1], [1, 0.62, 0.9], [1.006, 0.5, 0.86], [1.19, 0.34, 0.6], [1.5, 0.2, 0.42], [2, 0.26, 0.36], [2.007, 0.2, 0.34], [2.66, 0.1, 0.2], [3.98, 0.06, 0.12]]) tone(f * r * 2, f * r * 1.998, life * l, a * 0.8 * k, { attack: 0.006 }) }),
    toc: play((d = 0) => { hit(740, 3, 0.07, 0.95 * near(d), { to: 420, wet: true }); tone(312, 250, 0.1, 0.4 * near(d)) }),
    clef: play(() => { for (const l of [0, 0.09, 0.2]) { hit(3600, 6, 0.03, 0.35, { lag: l }); tone(2100, 1900, 0.05, 0.05, { lag: l, type: 'triangle', wet: false }) } }),
    corde: play((f = 294, lag = 0, k = 1) => { for (const [r, a, l] of [[1, 0.2, 1.7], [2.003, 0.08, 0.8], [3.01, 0.035, 0.35]]) tone(f * r, f * r * 0.998, l, a * k, { lag, attack: 0.002 }) }),
    // The night on the river. A stone that skips: each tick higher and sooner.
    ricochet: play((i = 0, d = 0) => { const n = near(d * 0.6), f = 640 * 1.13 ** i; hit(f * 2.2, 3, 0.045, 0.6 * n, { to: f * 1.4, wet: true }); tone(f, f * 1.5, 0.07, 0.22 * n, { wet: false }); hit(3800, 1.2, 0.09, 0.1 * n, { attack: 0.02 }) }),
    rame: play((d = 0) => { const n = near(d); hit(480, 1, 0.42, 0.34 * n, { attack: 0.12, to: 900 }); tone(148, 132, 0.09, 0.16 * n, { wet: false }); hit(1900, 0.9, 0.3, 0.1 * n, { lag: 0.34, attack: 0.05 }) }),
    // The true duck, and the tin one: nearly the same voice, and one can tell.
    canard: play((d = 0, k = 1) => { const n = Math.max(0.12, near(d * 0.5)) * k; for (const l of [0, 0.21, 0.4]) { tone(262 - l * 60, 188, 0.15, 0.3 * n * (1 - l), { lag: l, type: 'sawtooth', attack: 0.012 }); hit(980, 4, 0.14, 0.5 * n * (1 - l), { lag: l, to: 720 }) } }),
    sifflet: play((d = 0) => { const n = near(d); for (const l of [0, 0.17]) { tone(392, 330, 0.13, 0.17 * n, { lag: l, type: 'square', attack: 0.006 }); tone(1180, 960, 0.12, 0.1 * n, { lag: l, type: 'sawtooth', attack: 0.006 }); hit(2300, 5, 0.1, 0.34 * n, { lag: l, to: 1700, wet: true }) } }),
    meche: play((d = 0) => { const n = near(d); hit(3900, 0.8, 0.5, 0.26 * n, { to: 1300, attack: 0.008 }); hit(520, 2, 0.05, 0.3 * n) }),
    allume: play((d = 0) => { const n = near(d); hit(1500, 0.8, 0.16, 0.2 * n, { to: 3400, attack: 0.05 }); tone(660, 700, 0.5, 0.035 * n, { attack: 0.08 }) }),
    // Fifteen bows bend together: wood complains first, then the strings go.
    bande: play((d = 0) => { const n = near(d * 0.6); for (let i = 0; i < 9; i++) { const f = 150 + 130 * Math.random(); tone(f, f * 1.35, 0.5, 0.045 * n, { lag: 0.5 * Math.random(), type: 'sawtooth', attack: 0.2, wet: false }) } hit(720, 3, 0.9, 0.12 * n, { attack: 0.5, to: 1300 }) }),
    arcs: play((d = 0) => { const n = near(d * 0.6); for (let i = 0; i < 12; i++) { const f = 120 + 90 * Math.random(); tone(f, f * 0.94, 0.2, 0.13 * n, { lag: 0.05 * Math.random(), attack: 0.002 }) } hit(1700, 1, 0.16, 0.5 * n, { to: 500, wet: true }) }),
    // Cast iron, a full pot of beans, struck by a mallet: a G that holds four seconds.
    marmite: play((f = 196, life = 4.2, k = 1) => { hit(1500, 1, 0.05, 0.8 * k, { to: 500, wet: true }); hit(210, 0.8, 0.3, 0.7 * k, { type: 'lowpass', to: 80 }); for (const [r, a, l] of [[1, 0.42, 1], [2, 0.3, 0.8], [2.004, 0.24, 0.78], [2.76, 0.17, 0.5], [4.07, 0.12, 0.34], [5.4, 0.08, 0.22], [8.93, 0.05, 0.1]]) tone(f * r, f * r * 0.999, life * l, a * k, { attack: 0.003 }) }),
    haleine: play((k = 1) => { hit(620, 0.9, 0.34, 0.3 * k, { attack: 0.14, to: 1100 }); hit(480, 0.9, 0.42, 0.24 * k, { lag: 0.4, attack: 0.08, to: 300 }) }),
    // Teeth, of somebody who has been standing in a river since midnight.
    dents: play((d = 0, sec = 1.1) => { const n = near(d); let l = 0; while (l < sec) { hit(2900 + 900 * Math.random(), 7, 0.018, (0.2 + 0.2 * Math.random()) * n, { lag: l, wet: false }); l += Math.random() < 0.12 ? 0.22 : 0.062 + 0.02 * Math.random() } }),
    // The first bird of the morning, who knows nothing about it.
    merle: play((d = 0) => { const n = near(d * 0.4), base = 1750 + 300 * Math.random(); let l = 0; for (const [r, to, life] of [[1, 1.12, 0.16], [1.25, 1.2, 0.22], [0.94, 0.9, 0.14], [1.5, 1.33, 0.3], [2.1, 2.5, 0.09], [2.3, 1.9, 0.12]]) { tone(base * r, base * to, life, 0.085 * n, { lag: l, attack: 0.02 }); l += life + 0.03 } }),
    clochette: play((d = 0) => { const n = near(d); for (const [r, a] of [[1, 0.13], [2.71, 0.07], [5.2, 0.03]]) tone(1320 * r, 1318 * r, 1.1 / r ** 0.4, a * n, { attack: 0.002 }) }),
    // A drum that spent the night in a river. `sec` 0 to 1: its note comes back.
    ploc: play((d = 0, sec = 0) => {
      const n = near(d)
      hit(210, 0.7, 0.2 + 0.5 * sec, 0.75 * n, { type: 'lowpass', to: 62 })
      tone(90 + 24 * sec, 62 - 16 * sec, 0.2 + 0.9 * sec * sec, (0.6 + 0.3 * sec) * n, { wet: sec > 0.5 })
      if (sec < 0.8) for (let i = 0; i < 3; i++) hit(1500 + 1400 * Math.random(), 3, 0.05, 0.16 * n * (1 - sec), { lag: 0.02 + 0.09 * Math.random(), to: 700 })
    }),
    // A big trunk that gives way: it complains, clicks faster and faster, then opens.
    craque: play((k = 1, d = 0) => {
      const n = near(d) * k
      tone(74, 51, 1.5, 0.3 * n, { type: 'sawtooth', attack: 0.5 })
      hit(340, 5, 1.25, 0.7 * n, { attack: 0.6, to: 150, wet: true })
      for (let i = 0; i < 15; i++) { const l = 1.12 * (1 - (1 - i / 15) ** 2.1); hit(700 + 1500 * Math.random(), 2.4, 0.045, (0.2 + 0.5 * (i / 15)) * n, { lag: l, to: 240, wet: true }) }
      hit(1250, 0.7, 0.3, 1 * n, { lag: 1.14, to: 170, wet: true })
      tone(132, 46, 0.42, 0.7 * n, { lag: 1.14 })
    }),
    // One step on the water. `souffle` from 1 to 0: it rises by a fifth as breath goes.
    semelle: play((souffle = 1, d = 0) => { const n = near(d), f = 410 * 1.5 ** (1 - souffle); hit(f * 2.1, 2.6, 0.07, 0.42 * n, { to: f * 1.2 }); tone(f, f * 1.18, 0.09, (0.07 + 0.07 * (1 - souffle)) * n, { wet: false }); hit(3300, 1, 0.12, 0.07 * n, { attack: 0.03 }) }),
    // Somebody answers from the dark: 'toux', 'casserole', 'sifflet' or 'mot'.
    // `pan` -1 to 1 is the side it comes from, d its distance.
    reponse: play((quoi = 'toux', pan = 0, d = 12) => cote(pan, () => {
      const n = Math.max(0.16, near(d * 0.5))
      if (quoi === 'casserole') for (const l of [0, 0.24, 0.42]) { hit(3100, 2, 0.03, 0.4 * n, { lag: l, wet: true }); for (const [r, a] of [[1, 0.16], [2.42, 0.1], [3.9, 0.05]]) tone(690 * r, 688 * r, 0.8 / r ** 0.5, a * n, { lag: l, attack: 0.002 }) }
      else if (quoi === 'sifflet') { tone(1480, 2060, 0.34, 0.12 * n, { attack: 0.04 }); tone(2060, 1390, 0.5, 0.13 * n, { lag: 0.36, attack: 0.03 }); hit(2100, 3, 0.7, 0.07 * n, { attack: 0.1, wet: true }) }
      else if (quoi === 'mot') for (const [l, f, a, life] of [[0, 168, 0.26, 0.16], [0.19, 196, 0.32, 0.12], [0.34, 142, 0.34, 0.34]]) { tone(f, f * 0.84, life, a * n, { lag: l, type: 'sawtooth', attack: 0.02 }); hit(f * 4, 4, life, 0.5 * n, { lag: l, attack: 0.02, to: f * 3, wet: true }) }
      else for (const [l, k] of [[0, 1], [0.27, 0.8], [0.46, 0.5]]) { hit(560, 1.3, 0.14, 0.8 * k * n, { lag: l, attack: 0.012, to: 300, wet: true }); hit(1500, 1.6, 0.1, 0.3 * k * n, { lag: l, to: 800 }); tone(172, 112, 0.12, 0.2 * k * n, { lag: l, type: 'sawtooth', attack: 0.01 }) }
    })),
    // The small noises of three hundred people who are trying to keep quiet. Each comes
    // from its own side, so that somebody can walk to it with their eyes shut.
    bruit: play((quoi, pan = 0, d = 0, k = 1) => cote(pan, () => {
      const n = Math.max(0.1, near(d * 0.55)) * k, r = Math.random
      if (quoi === 'verre') { for (const [f, a, l] of [[2093, 0.11, 1.3], [3322, 0.06, 0.8], [5170, 0.025, 0.4]]) tone(f, f * 0.999, l, a * n, { attack: 0.002 }); hit(5200, 5, 0.02, 0.2 * n) }
      else if (quoi === 'clochette') for (const l of [0, 0.19]) for (const [q, a] of [[1, 0.13], [2.71, 0.07], [5.2, 0.03]]) tone(1320 * q, 1318 * q, 1 / q ** 0.4, a * n * (l ? 0.6 : 1), { lag: l, attack: 0.002 })
      else if (quoi === 'casque') for (let i = 0; i < 5; i++) { const l = 0.13 * i + 0.03 * r(); hit(2300 + 500 * r(), 8, 0.03, 0.4 * n * (1 - 0.13 * i), { lag: l, wet: true }); tone(910 + 60 * i, 900 + 60 * i, 0.16, 0.05 * n, { lag: l, attack: 0.002 }) }
      else if (quoi === 'claque') { hit(170, 0.7, 0.22, 0.75 * n, { type: 'lowpass', to: 80, wet: true }); hit(1100, 0.8, 0.1, 0.36 * n, { to: 420 }); hit(780, 0.8, 0.16, 0.24 * n, { lag: 0.2, to: 360 }) }
      else if (quoi === 'ronfle') { tone(71, 56, 1.25, 0.3 * n, { type: 'sawtooth', attack: 0.5 }); hit(230, 1.1, 1.2, 0.5 * n, { attack: 0.55, to: 170 }); hit(1300, 2, 0.6, 0.1 * n, { lag: 1.3, attack: 0.25, to: 2100 }) }
      else if (quoi === 'dents') for (let l = 0; l < 0.95; l += 0.055 + 0.03 * r()) hit(2900 + 900 * r(), 7, 0.018, (0.2 + 0.2 * r()) * n, { lag: l })
      else if (quoi === 'hoquet') { tone(280, 660, 0.1, 0.24 * n, { type: 'triangle', attack: 0.008 }); hit(1000, 1.4, 0.05, 0.3 * n, { lag: 0.05 }) }
      else if (quoi === 'echelle') { tone(190, 330, 0.5, 0.07 * n, { type: 'sawtooth', attack: 0.16 }); hit(720, 9, 0.46, 0.5 * n, { attack: 0.14, to: 1150, wet: true }) }
      else if (quoi === 'braise') for (let i = 0; i < 6; i++) hit(1500 + 2600 * r(), 3, 0.014 + 0.02 * r(), (0.2 + 0.4 * r()) * n, { lag: 1.1 * r(), wet: true })
      else if (quoi === 'pas') { hit(250, 1.2, 0.1, 1.5 * n, { type: 'lowpass', to: 110, wet: true }); hit(1500 + 300 * r(), 2, 0.05, 0.4 * n, { lag: 0.02 }) }
      else if (quoi === 'bande') { hit(850, 0.8, 0.36, 0.34 * n, { attack: 0.12, to: 2100 }); hit(2700, 3, 0.09, 0.14 * n, { lag: 0.24 }) }
      else if (quoi === 'murmure') for (const [l, f] of [[0, 142], [0.17, 156], [0.31, 138], [0.62, 146], [0.78, 131]]) { tone(f, f * 0.92, 0.15, 0.13 * n, { lag: l, type: 'sawtooth', attack: 0.03 }); hit(f * 5, 3, 0.13, 0.24 * n, { lag: l, attack: 0.03, to: f * 4 }) }
      else if (quoi === 'couic') { tone(1560, 2380, 0.13, 0.1 * n, { type: 'triangle', attack: 0.03 }); tone(2260, 1480, 0.11, 0.07 * n, { lag: 0.15, type: 'triangle', attack: 0.02 }) }
    })),
    // Tools that are not there. Everything else can be seen; this is how one finds
    // somebody from behind, in the noise: each has its side and its distance.
    metier: play((quoi, pan = 0, d = 0, k = 1) => cote(pan, () => {
      const n = Math.max(0.05, near(d * 0.6)) * k * 10 ** ((OUTIL[quoi] ?? 0) / 20), r = Math.random
      // Close to somebody who works, the crowd draws back for a moment: one listens to them.
      if (d < 15) creux.gain.setTargetAtTime(0.45 + 0.03 * Math.max(0, d - 5), ac.currentTime, 0.05), creux.gain.setTargetAtTime(1, ac.currentTime + 0.45, 0.4)
      if (quoi === 'maillet') { hit(980, 3.2, 0.05, 0.8 * n, { to: 620, wet: true }); tone(392, 330, 0.11, 0.42 * n, { attack: 0.001 }); tone(1140, 1010, 0.05, 0.12 * n, { lag: 0.004, attack: 0.001 }) }
      else if (quoi === 'souffle' || quoi === 'buee') hit(quoi === 'buee' ? 700 : 1900, 0.7, 0.42, 0.26 * n, { attack: 0.1, to: quoi === 'buee' ? 420 : 3000 })
      else if (quoi === 'ciseaux') for (const l of [0, 0.17, 0.33]) { hit(5200, 4, 0.03, 0.34 * n, { lag: l }); hit(6900, 7, 0.022, 0.3 * n, { lag: l + 0.055 }); tone(3350, 3290, 0.09, 0.035 * n, { lag: l + 0.055, attack: 0.001 }) }
      else if (quoi === 'ligne') { hit(1300, 2, 0.34, 0.42 * n, { attack: 0.16, to: 4200 }); for (let i = 0; i < 9; i++) hit(3100, 9, 0.012, 0.2 * n * (1 - i / 11), { lag: 0.3 + 0.03 * i + 0.004 * i * i }) }
      else if (quoi === 'ferre') { hit(1900, 1.6, 0.16, 0.5 * n, { attack: 0.03, to: 5200 }); tone(520, 940, 0.1, 0.09 * n, { type: 'triangle', attack: 0.01 }) }
      else if (quoi === 'moulinet') for (let i = 0; i < 10; i++) hit(2700 + 160 * (i % 2), 9, 0.014, 0.26 * n, { lag: 0.052 * i })
      else if (quoi === 'chanvre') for (let i = 0; i < 4; i++) { const l = 0.13 * i + 0.03 * r(); tone(118 + 40 * r(), 168 + 50 * r(), 0.12, 0.11 * n, { lag: l, type: 'sawtooth', attack: 0.03 }); hit(820 + 500 * r(), 6, 0.1, 0.3 * n, { lag: l, attack: 0.03, wet: true }) }
      else if (quoi === 'vitre') for (const [l, f, to, life] of [[0, 880, 1240, 0.38], [0.44, 1210, 830, 0.42], [0.92, 900, 1280, 0.4]]) { tone(f, to, life, 0.1 * n, { lag: l, type: 'triangle', attack: 0.09 }); tone(f * 2.02, to * 2.02, life * 0.9, 0.035 * n, { lag: l, attack: 0.1 }) }
      else if (quoi === 'coin') for (const l of [0, 0.15, 0.3]) tone(1720 + 300 * r(), 2280, 0.1, 0.075 * n, { lag: l, type: 'triangle', attack: 0.02 })
      else if (quoi === 'scie') hit(1500, 2.4, 0.46, 0.5 * n, { attack: 0.14, to: 2500, wet: true })
      else if (quoi === 'cordage') { tone(96, 138, 0.62, 0.12 * n, { type: 'sawtooth', attack: 0.2 }); hit(560, 7, 0.6, 0.4 * n, { attack: 0.2, to: 830, wet: true }) }
      else if (quoi === 'brique') { hit(420, 1.4, 0.08, 0.6 * n, { type: 'lowpass', to: 190 }); hit(1700, 3, 0.03, 0.16 * n) }
      else if (quoi === 'planche') { hit(230, 1.1, 0.2, 0.8 * n, { type: 'lowpass', to: 85, wet: true }); tone(148, 98, 0.24, 0.3 * n, { attack: 0.003 }); hit(1250, 6, 0.3, 0.24 * n, { attack: 0.1, to: 860, wet: true }) }
      else if (quoi === 'poche') hit(900, 0.8, 0.22, 0.24 * n, { attack: 0.06, to: 480 })
      else if (quoi === 'gond') { tone(310, 470, 0.5, 0.07 * n, { type: 'sawtooth', attack: 0.16 }); hit(1150, 11, 0.5, 0.4 * n, { attack: 0.16, to: 1700, wet: true }) }
    })),
    // The same duck, heard on one side: `pan` as above. Loud enough to walk by.
    coin: play((pan = 0, d = 0, k = 1) => cote(pan, () => { const n = Math.max(0.2, near(d * 0.4)) * k; for (const l of [0, 0.21, 0.4]) { tone(262 - l * 60, 188, 0.15, 0.3 * n * (1 - l), { lag: l, type: 'sawtooth', attack: 0.012 }); hit(980, 4, 0.14, 0.5 * n * (1 - l), { lag: l, to: 720, wet: true }) } })),
    // Brown paper that somebody unfolds, and does not want to tear.
    papier: play((d = 0, k = 1) => { const n = near(d) * k; for (let i = 0; i < 11; i++) { const l = 0.95 * (i / 11) + 0.07 * Math.random(); hit(2300 + 3400 * Math.random(), 1.4, 0.03 + 0.09 * Math.random(), (0.1 + 0.22 * Math.random()) * n, { lag: l, to: 1500, attack: 0.006 }) } hit(1500, 0.7, 0.9, 0.06 * n, { attack: 0.3, to: 3000 }) }),
    // A small band that plays on the beat, and that one can take apart: `n` players
    // out of ten, the last ones to leave come first. `pas` counts eighths, sixteen
    // to a turn; whoever calls it keeps the time.
    ensemble: play((pas = 0, n = 10, k = 1) => {
      const i = ((pas % 16) + 16) % 16, tour = Math.floor(pas / 16) % 4, la = [146.8, 174.6, 196, 220, 261.6, 293.7, 349.2, 392], racine = [73.4, 73.4, 65.4, 58.3][tour]
      const pince = (f, a, lag = 0) => { tone(f * 1.006, f, 0.9, 0.12 * a * k, { lag, type: 'triangle' }); tone(f * 2, f * 2, 0.4, 0.045 * a * k, { lag }); hit(f * 6, 2, 0.05, 0.16 * a * k, { lag }) }
      if (n > 0 && ![2, 5, 9, 13, 15].includes(i)) pince(la[[0, 0, 0, 2, 3, 0, 4, 3, 5, 0, 4, 3, 2, 0, 1, 0][i]] * (tour === 3 && i > 10 ? 0.89 : 1), i % 4 ? 0.8 : 1.15)
      if (n > 1 && (i === 0 || i === 10)) { tone(96, 46, 0.7, 0.5 * k); hit(200, 0.7, 0.2, 0.22 * k, { type: 'lowpass', to: 70 }) }
      if (n > 2 && (i % 8 === 4 || i === 14)) { hit(1500, 9, 0.07, 0.5 * k); tone(760, 700, 0.07, 0.06 * k) }
      if (n > 3 && (i === 0 || i === 6 || i === 11)) { const f = la[[4, 5, 3, 2][tour] + (i === 6 ? 1 : i === 11 ? -1 : 0)] * 2; tone(f * 0.985, f, 0.4 * (i ? 4 : 5), 0.05 * k, { attack: 0.09 }); hit(f * 2, 3, 0.9, 0.05 * k, { attack: 0.08 }) }
      if (n > 4 && i === 0) for (const h of [1, 1.5, 2]) tone(racine * h, racine * h, 6.3, 0.085 * k / h, { type: 'triangle', attack: 0.7 })
      if (n > 5 && i === 8 && tour % 2) for (const [h, a] of [[1, 0.06], [2.76, 0.03], [5.4, 0.012]]) tone(880 * h, 880 * h, 2.6, a * k)
      if (n > 6 && i % 2 === 1 && i % 8 !== 7) { tone(230, 190, 0.09, 0.1 * k); hit(480, 1.5, 0.07, 0.24 * k) }
      if (n > 7 && [2, 6, 10, 14].includes(i)) pince(la[[2, 3, 1, 2][tour]] * 2, 0.5, 0.02)
      if (n > 8) hit(6800, 1.6, 0.05, (i % 4 === 2 ? 0.13 : 0.06) * k, { attack: 0.012 })
      if (n > 9 && i === 0) for (const h of [2, 3]) tone(racine * h * 0.97, racine * h, 1.5, 0.05 * k, { type: 'sawtooth', attack: 0.16 })
    }),
    // Oiled paper that opens at once, 1, or folds, 0; more than 1 and it turns inside out.
    toile: play((k = 1, d = 0) => {
      const n = near(d)
      if (k <= 0) { hit(900, 0.8, 0.12, 0.3 * n, { to: 260 }); for (let i = 0; i < 4; i++) hit(2600 - 300 * i, 5, 0.03, 0.12 * n, { lag: 0.02 * i }) ; return }
      hit(150, 0.7, 0.26, 0.85 * n * k, { type: 'lowpass', to: 60, wet: true })
      hit(1300, 0.9, 0.16, 0.42 * n * k, { to: 480 })
      for (let i = 0; i < 6; i++) hit(1900 + 260 * i, 7, 0.028, 0.15 * n, { lag: 0.012 * i })
      if (k > 1) for (let i = 0; i < 9; i++) hit(820 + 90 * i, 14, 0.05, 0.36 * n, { lag: 0.05 + 0.034 * i })
    }),
    // One cricket in the grass. It stops before we do.
    grillon: play((d = 0, k = 1) => { const n = near(d) * k, f = 4150 + 500 * Math.random(); for (let i = 0; i < 4; i++) tone(f, f * 0.98, 0.045, 0.05 * n, { lag: i * 0.062, attack: 0.012, wet: false }) }),
    // Somebody who laughs, sitting on the ground. Call it for each one: a crowd that
    // stops laughing does it one by one. `grave` 0…1, from a small voice to a large one.
    rire: play((d = 0, k = 1, grave = 0.5) => {
      const n = near(d) * k, f = 250 - 130 * grave, combien = 4 + Math.floor(4 * Math.random()), pas = 0.15 + 0.05 * grave
      for (let i = 0; i < combien; i++) { const u = i / combien, l = i * pas * (1 + 0.25 * u), a = n * (1 - 0.7 * u) * (i ? 1 : 1.2); tone(f * (1.16 - 0.3 * u), f * (0.92 - 0.3 * u), 0.11, 0.13 * a, { lag: l, type: 'sawtooth', attack: 0.012 }); hit(780 - 220 * grave, 3.4, 0.1, 0.42 * a, { lag: l, attack: 0.012, to: 520, wet: true }); hit(2300, 1.4, 0.07, 0.12 * a, { lag: l }) }
    }),
    // Six grown people on a ladder that leaves: the noise children make on a slide.
    // `haut` 0…1, how far up they are allowed to go.
    houra: play((d = 0, k = 1, haut = 0.4, n = 5) => {
      const a = Math.max(0.12, near(d * 0.6)) * k
      for (let i = 0; i < n; i++) {
        const f = (150 + 46 * i + 22 * Math.random()) * (1 + 0.25 * haut), l = 0.16 * Math.random() + 0.03 * i, life = 0.75 + 0.7 * haut + 0.3 * Math.random()
        tone(f, f * (1.5 + 0.5 * haut), life, 0.085 * a, { lag: l, type: 'sawtooth', attack: 0.09 })
        hit(f * 3.6, 5, life * 0.95, 0.34 * a, { lag: l, attack: 0.1, to: f * 5.2, wet: true })
        hit(f * 7, 5, life * 0.8, 0.12 * a, { lag: l + 0.03, attack: 0.1, to: f * 8.5 })
      }
    }),
    // Continuous beds, 0 to 1, called every frame. The water, and how much it moves.
    nappe(niveau = 0, vif = 0.5) {
      if (!open() || (!lit && niveau <= 0)) return
      const l = couche(), t = ac.currentTime, k = calm() || muted ? 0 : 1
      l.g.gain.setTargetAtTime(0.5 * niveau * k, t, 0.6)
      l.clair.gain.setTargetAtTime(0.5 * niveau * vif * k, t, 0.6)
    },
    // Everything that slides on the gutter, 0 to 1, and how fast, 0 to 1. Every frame.
    glisse(niveau = 0, vite = 0) {
      if (!open() || (!gras && niveau <= 0)) return
      const l = graisse(), t = ac.currentTime, k = calm() || muted ? 0 : 1
      l.g.gain.setTargetAtTime(0.42 * niveau * k, t, 0.12)
      l.filtre.frequency.setTargetAtTime(430 * 2 ** vite, t, 0.1)
      l.o.frequency.setTargetAtTime(196 * 2 ** vite, t, 0.1)
    },
    foule(cris, pas) {
      if (!open()) return
      if (asked-- <= 0) {
        asked = 30
        muted = preference('sound') === 'off'
      }
      const t = ac.currentTime, k = calm() || muted ? 0 : 1
      roar.gain.setTargetAtTime(1.2 * cris * k, t, 0.35)
      march.gain.setTargetAtTime(0.62 * pas * k, t, 0.4)
      bus.gain.setTargetAtTime(muted ? 0 : 0.5, t, 0.1)
    },
    clear() {
      if (!ac) return
      const gone = ac
      bus.gain.setTargetAtTime(0, ac.currentTime, 0.35)
      ac = null
      ready = false
      setTimeout(() => gone.close(), 1800)
    },
  })
}
