import { preference } from '../../../preferences.js'

// The horn of the pass. Two calls, and it is time to begin; one call that never
// stops, and nobody knows yet what it is time for. It has a throat of its own:
// the bell of the game cannot hold a note.
export function trompe() {
  let ac = null, bus, vallee
  const vivants = new Set()
  function ouvre() {
    if (ac) return true
    if (typeof AudioContext === 'undefined' || !globalThis.navigator?.userActivation?.hasBeenActive || preference('sound') === 'off') return false
    ac = new AudioContext()
    bus = ac.createGain()
    bus.gain.value = 0.5
    const presse = ac.createDynamicsCompressor()
    presse.threshold.value = -18
    presse.ratio.value = 4
    bus.connect(presse).connect(ac.destination)
    // The other side of the valley gives it back, late and dull.
    vallee = ac.createGain()
    vallee.gain.value = 0.42
    const loin = ac.createDelay(1), retour = ac.createGain(), sourd = ac.createBiquadFilter()
    loin.delayTime.value = 0.53
    retour.gain.value = 0.38
    sourd.type = 'lowpass'
    sourd.frequency.value = 760
    vallee.connect(loin).connect(sourd).connect(retour).connect(loin)
    sourd.connect(bus)
    return true
  }
  // f: the note. dure: seconds. force: 0 to 1. The breath opens the sound: the
  // high partials come after the low ones and leave before them.
  function souffle(f, dure, force, dans = 0) {
    if (!ouvre()) return
    const t = ac.currentTime + dans, corps = ac.createGain(), clair = ac.createBiquadFilter(), tremble = ac.createOscillator(), peu = ac.createGain()
    clair.type = 'lowpass'
    clair.Q.value = 0.7
    clair.frequency.setValueAtTime(f * 1.6, t)
    clair.frequency.linearRampToValueAtTime(f * 7, t + Math.min(0.9, dure * 0.4))
    clair.frequency.setValueAtTime(f * 7, t + dure * 0.72)
    clair.frequency.linearRampToValueAtTime(f * 1.8, t + dure)
    corps.gain.setValueAtTime(0.0001, t)
    corps.gain.exponentialRampToValueAtTime(force, t + 0.2)
    corps.gain.setValueAtTime(force, t + dure * 0.74)
    corps.gain.exponentialRampToValueAtTime(0.0001, t + dure)
    tremble.frequency.value = 4.7
    peu.gain.value = f * 0.006
    tremble.connect(peu)
    clair.connect(corps).connect(bus)
    corps.connect(vallee)
    const voix = [[1, 'sawtooth', 0.34], [1.004, 'sawtooth', 0.26], [0.5, 'sine', 0.4], [2, 'triangle', 0.2]].map(([k, type, a]) => {
      const o = ac.createOscillator(), g = ac.createGain()
      o.type = type
      g.gain.value = a
      // Lips find the note: it starts under it and slides up.
      o.frequency.setValueAtTime(f * k * 0.92, t)
      o.frequency.exponentialRampToValueAtTime(f * k, t + 0.26)
      o.frequency.setValueAtTime(f * k, t + dure * 0.8)
      o.frequency.exponentialRampToValueAtTime(f * k * 0.96, t + dure)
      peu.connect(o.frequency)
      o.connect(g).connect(clair)
      o.start(t)
      o.stop(t + dure + 0.05)
      return [o, g]
    })
    tremble.start(t)
    tremble.stop(t + dure + 0.05)
    const lot = { corps }
    vivants.add(lot)
    tremble.onended = () => { vivants.delete(lot); for (const [o, g] of voix) { o.disconnect(); g.disconnect() } for (const n of [clair, corps, tremble, peu]) n.disconnect() }
  }
  return {
    // Two calls, the second a little higher.
    deux(force = 0.3) { souffle(147, 1.15, force); souffle(165, 1.7, force, 1.45) },
    // The one that does not stop.
    sansFin(dure = 16, force = 0.4) { souffle(131, dure, force); souffle(196, dure - 1.2, force * 0.45, 1.2) },
    clear() {
      if (!ac) return
      const fini = ac
      bus.gain.setTargetAtTime(0, ac.currentTime, 0.5)
      ac = null
      vivants.clear()
      setTimeout(() => fini.close(), 2600)
    },
  }
}
