import { preference } from '../../../preferences.js'

// What a full stadium sounds like when it tries not to make any noise: a murmur
// that swells and sinks, a hush that runs from mouth to mouth, linen in the air.
export function rumeur() {
  let ac = null, sortie, fond, gris = null, t = 0, ferme = false
  function ouvre() {
    if (ac) return true
    if (ferme || typeof AudioContext === 'undefined' || !globalThis.navigator?.userActivation?.hasBeenActive || preference('sound') === 'off') return false
    ac = new AudioContext()
    sortie = ac.createGain()
    sortie.gain.value = 0.55
    sortie.connect(ac.destination)
    // Two seconds and a half of soft noise, whose ends meet.
    const n = Math.floor(ac.sampleRate * 2.6), pli = Math.floor(n * 0.12), brut = new Float32Array(n + pli)
    let a = 0, b = 0
    for (let i = 0; i < brut.length; i++) { const w = Math.random() * 2 - 1; a = 0.985 * a + 0.06 * w; b = 0.86 * b + 0.2 * w; brut[i] = a * 1.6 + b * 0.5 + w * 0.08 }
    gris = ac.createBuffer(1, n, ac.sampleRate)
    const out = gris.getChannelData(0)
    for (let i = 0; i < n; i++) { const k = i < pli ? i / pli : 1; out[i] = brut[i] * k + (i < pli ? brut[n + i] * (1 - k) : 0) }
    fond = ac.createGain()
    fond.gain.value = 0
    fond.connect(sortie)
    // Three rows of voices, each in its own register and at its own pace.
    fond.voix = [[310, 1.6, 0.71], [560, 2.1, 1], [980, 2.6, 1.23]].map(([f, Q, v]) => {
      const s = ac.createBufferSource(), filtre = ac.createBiquadFilter(), g = ac.createGain()
      s.buffer = gris
      s.loop = true
      s.playbackRate.value = v
      filtre.type = 'bandpass'
      filtre.frequency.value = f
      filtre.Q.value = Q
      s.connect(filtre).connect(g).connect(fond)
      s.start(0, Math.random() * 2)
      return { s, g, f }
    })
    return true
  }
  function bouffee(f, Q, force, monte, dure, dans = 0, type = 'bandpass') {
    if (!ouvre()) return
    const s = ac.createBufferSource(), filtre = ac.createBiquadFilter(), g = ac.createGain(), t0 = ac.currentTime + dans
    s.buffer = gris
    s.loop = true
    s.playbackRate.value = 1.6 + Math.random() * 0.5
    filtre.type = type
    filtre.frequency.value = f
    filtre.Q.value = Q
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.exponentialRampToValueAtTime(force, t0 + monte)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dure)
    s.connect(filtre).connect(g).connect(sortie)
    s.start(t0, Math.random())
    s.stop(t0 + dure + 0.05)
    s.onended = () => { for (const n of [s, filtre, g]) n.disconnect() }
  }
  return {
    // k: 0 silence, 1 the interval of a feast.
    update(dt, k) {
      t += dt
      if (!ouvre()) return
      fond.gain.setTargetAtTime(0.5 * k, ac.currentTime, 0.35)
      fond.voix.forEach(({ g }, i) => g.gain.setTargetAtTime(0.35 + 0.3 * Math.sin(t * (0.9 + 0.37 * i) + i * 2) + 0.2 * Math.sin(t * (2.3 + i * 0.6)), ac.currentTime, 0.12))
    },
    // « Chut », by thirty mouths that did not agree.
    chut(force = 1) { for (let i = 0; i < 3 + Math.round(3 * force); i++) bouffee(3600 + 1500 * Math.random(), 0.8, 0.5 * force * (0.5 + 0.5 * Math.random()), 0.05 + 0.05 * Math.random(), 0.45 + 0.35 * Math.random(), 0.09 * i, 'highpass') },
    // A breath taken by everybody, and kept.
    retient() { bouffee(1300, 0.7, 0.28, 0.32, 0.5) },
    soupir() { bouffee(620, 0.6, 0.42, 0.12, 1.3) },
    // Sixty pieces of linen.
    toile(force = 1) { for (let i = 0; i < 14; i++) bouffee(900 + 500 * Math.random(), 0.9, 0.16 * force, 0.03, 0.17, 0.11 * i + 0.05 * Math.random()) },
    // Two palms. Then those of a whole stand, never quite together.
    claque(force = 0.6) { bouffee(1250, 0.8, 0.9 * force, 0.002, 0.075); bouffee(2700, 0.9, 0.4 * force, 0.001, 0.04) },
    bravos(force = 0.5) { for (let i = 0; i < 24; i++) bouffee(1000 + 900 * Math.random(), 0.9, 0.2 * force * (0.4 + 0.6 * Math.random()), 0.002, 0.06, 0.95 * Math.random()) },
    // Somebody who sleeps well, a few steps away: in, then out.
    ronfle(force = 1) { bouffee(210, 5, 0.75 * force, 0.5, 0.95); bouffee(330, 2.2, 0.32 * force, 0.25, 1.05, 1.15) },
    // Dry shells under a sole: five or six small breaks, one after the other.
    craque(force = 0.6) { for (let i = 0; i < 6; i++) bouffee(1900 + 2600 * Math.random(), 3.5, 0.5 * force * (0.5 + 0.5 * Math.random()), 0.002, 0.03 + 0.03 * Math.random(), 0.026 * i + 0.012 * Math.random()) },
    // A goose who has something to say. n: how many times. A reed, and no manners.
    oie(n = 1, force = 0.5) {
      if (!ouvre()) return
      for (let i = 0; i < n; i++) {
        const t0 = ac.currentTime + 0.02 + i * (0.3 + 0.05 * Math.random()), f0 = 400 + 50 * Math.random(), g = ac.createGain(), nez = [[980, 5], [1720, 7]].map(([f, Q]) => { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = Q; b.connect(g); return b }), o = ac.createOscillator()
        o.type = 'sawtooth'
        o.frequency.setValueAtTime(f0 * 0.82, t0)
        o.frequency.linearRampToValueAtTime(f0 * 1.22, t0 + 0.05)
        o.frequency.exponentialRampToValueAtTime(f0 * 0.78, t0 + 0.2)
        g.gain.setValueAtTime(0.0001, t0)
        g.gain.exponentialRampToValueAtTime(0.9 * force, t0 + 0.022)
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.21)
        for (const b of nez) o.connect(b)
        g.connect(sortie)
        o.start(t0)
        o.stop(t0 + 0.24)
        o.onended = () => { for (const x of [o, ...nez, g]) x.disconnect() }
      }
    },
    // Two webbed feet on dry sand.
    palme(force = 0.12) { bouffee(1500 + 500 * Math.random(), 1.1, force, 0.004, 0.06) },
    // Sand under a body, a foot, a blow that lands.
    sable(force = 0.5) { bouffee(420, 0.5, 0.6 * force, 0.012, 0.16 + 0.3 * force); bouffee(2300, 0.6, 0.22 * force, 0.01, 0.12 + 0.2 * force) },
    clear() {
      ferme = true
      if (!ac) return
      const fini = ac
      sortie.gain.setTargetAtTime(0, ac.currentTime, 0.2)
      ac = null
      setTimeout(() => fini.close(), 1200)
    },
  }
}
