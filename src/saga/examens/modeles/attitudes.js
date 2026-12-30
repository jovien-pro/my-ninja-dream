import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { clamp, cos, mix, sin } from '../../../geo.js'

// Ways of standing, sitting, hanging or waiting that a walk cycle does not have.
// Each one is a table of joint angles laid over the gait, faded in and out, and
// then set down: the lowest point of the body always rests on the ground.
//
// Angles in radians. arm: [forward, twist, out, elbow, hand]. leg: [forward,
// turn, out, knee (negative), foot]. One entry for both sides, or [left, right].
// hands: where the palms rest, in the space of the chest, and where elbows go.
const both = (a) => [a, a]
// About to spring: all the weight on one leg, the other already gone. s: 1 to the
// right of whoever does it, -1 to their left.
const elan = (t, k, s) => {
  const f = 0.02 * sin(t * 23) * k, plie = [0.95 * k, 0.05, 0.12, -1.35 * k - f, 0.36 * k], loin = [0.12 * k, 0.1, 0.12 + 0.62 * k, -0.18 * k, 0], a = [-0.75 * k, 0, 0.3, 0.95, 0], b = [0.85 * k, 0.15, 0.2, 1.05, 0]
  return { base: [-0.16 * k, 0, -0.17 * s * k], chest: [-0.24 * k, -0.22 * s * k, -0.1 * s * k], skull: [0.3 * k, 0.12 * s * k, 0.12 * s * k], arm: s > 0 ? [b, a] : [a, b], leg: s > 0 ? [loin, plie] : [plie, loin] }
}
const table = {
  assis: (t) => ({ low: 'seat', base: [0, 0], chest: [-0.08 + 0.012 * sin(t * 1.7), 0.05 * sin(t * 0.4), 0], skull: [-0.04, 0.2 * sin(t * 0.37), 0], arm: both([0.62, 0.05, 0.16, 0.72, 0]), leg: [[1.42, 0, 0.1, -1.38 + 0.06 * sin(t * 1.3), 0.1], [1.42, 0, 0.1, -1.38 - 0.06 * sin(t * 1.3), 0.1]] }),
  recroqueville: (t) => ({ low: 'seat', base: [0, 0], chest: [-0.62, 0, 0], skull: [-0.35 + 0.02 * sin(t * 9), 0, 0], hands: [[0.03, 0.02, -0.42], [-0.02, 0.05, -0.44]], pole: [0.5, -0.4, 0.1], arm: both([0.95, 0.5, 0.02, 1.25, 0]), leg: both([2.05, 0, 0.06, -2.28, 0.2]) }),
  accroupi: (t) => ({ base: [0, -0.1], chest: [-0.5 + 0.015 * sin(t * 2), 0, 0], skull: [0.42, 0, 0], arm: both([0.72, 0.1, 0.12, 0.72, 0]), leg: [[1.75, 0, 0.16, -2.2, 0.42], [1.2, 0, 0.14, -2.05, 0.8]] }),
  genou: (t) => ({ base: [0, 0.03], chest: [-0.12 + 0.012 * sin(t * 1.8), 0, 0], skull: [-0.12, 0, 0], arm: [[0.1, 0, 0.16, 0.3, 0], [0.62, 0.15, 0.12, 0.95, 0]], leg: [[-0.12, 0, 0.05, -1.5, -0.9], [1.5, 0, 0.08, -1.52, 0.02]] }),
  bras: (t) => ({ base: [0, 0.02], chest: [0.05 + 0.014 * sin(t * 1.6), 0.06 * sin(t * 0.31), 0], skull: [-0.04, 0.16 * sin(t * 0.43), 0.03 * sin(t * 0.29)], hands: [[0.165, 0.2, -0.165], [-0.165, 0.28, -0.205]], pole: [0, -1, -0.35], arm: both([0.5, 0.6, 0.1, 1.6, 0.1]), leg: [[0.05, 0.12, 0.09, -0.05, 0], [-0.03, -0.12, 0.09, -0.03, 0]] }),
  hanches: (t) => ({ base: [0, 0], chest: [0.04 + 0.014 * sin(t * 1.7), 0.05 * sin(t * 0.4), 0], skull: [0.02, 0.18 * sin(t * 0.5), 0], hands: [[-0.17, 0.075, -0.05], [0.17, 0.075, -0.05]], pole: [1, 0.1, 0.55], arm: both([-0.36, 0, 0.72, 1.5, 0.2]), leg: [[0.06, 0.15, 0.13, -0.05, 0], [0, -0.15, 0.13, -0.03, 0]] }),
  essouffle: (t) => ({ base: [0, -0.16], chest: [-0.92 + 0.07 * sin(t * 5.4), 0, 0], skull: [0.3 + 0.05 * sin(t * 5.4 + 1), 0, 0], arm: both([0.98, 0.05, 0.2, 0.28, 0]), leg: both([0.5, 0, 0.14, -0.62, 0.14]) }),
  equilibre: (t) => { const k = sin(t * 3.1), q = sin(t * 5.3 + 1); return { base: [0, -0.05, 0.05 * k], chest: [-0.12, 0.05 * q, -0.14 * k], skull: [-0.16, 0, 0.1 * k], arm: [[0.1 + 0.16 * q, 0, 1.38 + 0.26 * k, 0.24, 0.1], [0.1 - 0.16 * q, 0, 1.38 - 0.26 * k, 0.24, 0.1]], leg: [[0.26, 0, 0.02, -0.34, 0.08], [-0.1, 0, 0.02, -0.26, 0.2]] } },
  tire: (t) => ({ base: [0.42, -0.22], chest: [0.1, 0.12 * sin(t * 6.5), 0], skull: [-0.36, 0, 0], arm: [[1.24, 0.24, -0.05, 0.42 + 0.14 * sin(t * 6.5), 0], [1.12, 0.24, -0.05, 0.62 - 0.14 * sin(t * 6.5), 0]], leg: [[1.02, 0, 0.12, -0.92, -0.32], [0.42, 0, 0.12, -0.7, -0.1]] }),
  pendu: (t) => ({ low: null, base: [0.1 * sin(t * 1.9), 0], chest: [0.05, 0, 0], skull: [0.3, 0.3 * sin(t * 1.1), 0], arm: [[2.94, 0, -0.02, 0.12, 0], [2.94, 0, -0.02, 0.12, 0]], leg: [[0.2 + 0.34 * sin(t * 4.2), 0, 0.06, -0.5, -0.4], [0.2 - 0.34 * sin(t * 4.2), 0, 0.06, -0.62, -0.4]] }),
  // On all fours. k: how far into the step, from 0 to 1.
  rampe: (t, k = 0) => { const q = 0.28 * sin(k * 3.14); return { base: [-1.32, 0], chest: [0.04, 0.03 * sin(t * 1.3), 0], skull: [0.86, 0.1 * sin(t * 0.7), 0], arm: [[1.36 + q, 0, 0.04, 0.1, 0.9], [1.36 - q, 0, 0.04, 0.1, 0.9]], leg: [[1.3 - q, 0, 0.05, -1.52, -0.9], [1.3 + q, 0, 0.05, -1.52, -0.9]] } },
  // Up a rope, one hand after the other, the feet on the wall.
  grimpe: (t) => { const k = sin(t * 4.4); return { low: null, base: [0.05, 0], chest: [0.02, 0.12 * k, 0.03 * k], skull: [0.44, 0.16 * sin(t * 0.8), 0], hands: [[-0.02, 0.84 + 0.16 * k, -0.25], [0.02, 0.84 - 0.16 * k, -0.25]], pole: [0.8, -0.5, 0.25], arm: both([2.6, 0, 0.1, 0.6, 0]), leg: [[1.05 + 0.36 * k, 0, 0.18, -1.3 - 0.34 * k, 0.34], [1.05 - 0.36 * k, 0, 0.18, -1.3 + 0.34 * k, 0.34]] } },
  // Hung by the waist at the end of a rope: folded in two, limbs loose.
  ballotte: (t) => ({ low: null, base: [-0.75 + 0.1 * sin(t * 1.3), 0], chest: [-0.5, 0.14 * sin(t * 1.1), 0], skull: [0.66, 0.2 * sin(t * 0.9), 0], arm: [[1.2 + 0.2 * sin(t * 2.3), 0, 0.3, 0.42, 0.2], [1.3 - 0.2 * sin(t * 2.1), 0, 0.3, 0.3, 0.2]], leg: [[0.86 + 0.16 * sin(t * 2.7), 0, 0.1, -0.5, -0.5], [0.72 - 0.16 * sin(t * 2.7), 0, 0.1, -0.74, -0.5]] }),
  // Bait: flat on the stomach at the end of a rope, arms towards the floor. k closes them.
  appat: (t, k = 0) => ({ low: null, base: [-1.46 + 0.05 * sin(t * 1.7), 0, 0.05 * sin(t * 1.1)], chest: [0.1, 0.06 * sin(t * 1.3), 0], skull: [mix(0.5, 0.05, k), 0.22 * (1 - k) * sin(t * 0.9), 0], arm: both([mix(1.42, 1.5, k), 0, mix(0.34, -0.02, k), mix(0.2, 0.95, k), 0.2]), leg: [[-0.04 + 0.12 * sin(t * 2.6), 0, 0.12, -0.46, -0.6], [0.08 - 0.12 * sin(t * 2.6), 0, 0.12, -0.72, -0.6]] }),
  // The same, but somebody tied the wrong end.
  envers: (t) => ({ low: null, base: [-2.95 + 0.06 * sin(t * 1.5), 0, 0.08 * sin(t * 0.9)], chest: [0.06, 0.2 * sin(t * 0.7), 0], skull: [0.34, 0.3 * sin(t * 0.8), 0], arm: [[2.5 + 0.2 * sin(t * 1.9), 0, 0.5, 0.3, 0], [2.6 - 0.2 * sin(t * 1.7), 0, 0.4, 0.5, 0]], leg: [[0.05, 0, 0.03, -0.2, -0.5], [0.4, 0, 0.1, -1.15, -0.5]] }),
  // Bats: hung by the knees, arms folded, looking at people the wrong way up.
  chauve: (t) => ({ low: null, base: [-3.02 + 0.03 * sin(t * 1.1), 0, 0.05 * sin(t * 0.8)], chest: [0.02, 0.08 * sin(t * 0.6), 0], skull: [-0.16, 0.16 * sin(t * 0.5), 0.05 * sin(t * 0.9)], hands: [[0.165, 0.2, -0.165], [-0.165, 0.2, -0.165]], pole: [0.6, -0.5, -0.4], arm: both([0.7, 0.3, 0.1, 1.5, 0]), leg: [[0.5, 0, 0.06, -1.5, 0], [0.42, 0, 0.08, -1.42, 0]] }),
  // About to pounce: low, arms wide, weight on the front foot. k: how far down.
  guette: (t, k = 1) => ({ base: [-0.12 * k, 0], chest: [-0.5 * k, 0.05 * sin(t * 3.2), 0], skull: [0.5 * k, 0, 0], arm: both([0.72 * k, 0, 0.35 + 0.72 * k + 0.05 * sin(t * 6), 0.62, 0.35]), leg: [[1.12 * k, 0, 0.2 + 0.14 * k, -1.32 * k, 0.2 * k], [-0.42 * k, 0, 0.2 + 0.1 * k, -0.62 * k, -0.5 * k]] }),
  // The leap itself: flat in the air, both hands first.
  plonge: () => ({ low: null, base: [-1.12, 0], chest: [0.1, 0, 0], skull: [0.72, 0, 0], arm: both([2.62, 0, 0.12, 0.16, 0.2]), leg: [[-0.3, 0, 0.1, -0.35, -0.6], [0.12, 0, 0.12, -0.72, -0.6]] }),
  leve: (t) => ({ base: [0, 0.02], chest: [0.1, 0, 0], skull: [0.2, 0, 0], arm: [[0.1, 0, 0.25, 0.5, 0], [2.86, 0, 0.12, 0.14 + 0.08 * sin(t * 7), 0]], leg: [[0.1, 0, 0.09, -0.06, 0], [-0.1, 0, 0.09, -0.04, 0.02]] }),
  victoire: (t) => { const k = Math.abs(sin(t * 5.2)); return { base: [0, 0.02], hop: 0.13 * k, chest: [0.12, 0, 0.05 * sin(t * 5.2)], skull: [0.2, 0, 0], arm: both([2.7, 0, -0.34, 0.4 - 0.2 * k, 0]), leg: [[0.1, 0, 0.1, -0.5 * k, -0.4 * k], [0.05, 0, 0.1, -0.6 * k, -0.4 * k]] } },
  tient: (t) => ({ base: [0, 0], chest: [0.02 + 0.014 * sin(t * 1.7), 0, 0], skull: [-0.22, 0.05 * sin(t * 0.6), 0], hands: [[-0.045, 0.2, -0.29], [0.045, 0.2, -0.29]], pole: [0.5, -1, 0.1], arm: both([0.6, 0.5, 0.04, 1.4, 0.1]), leg: [[0.04, 0.1, 0.08, -0.04, 0], [-0.03, -0.1, 0.08, -0.03, 0]] }),
  // Facing a door to count, forehead on the forearm.
  compte: (t) => ({ base: [-0.14, 0], chest: [-0.1 + 0.012 * sin(t * 1.5), 0, 0], skull: [-0.34, 0, 0], arm: [[0.02, 0, 0.14, 0.2, 0], [2.02, 0.9, 0.02, 1.5, 0]], leg: [[0.2, 0.08, 0.1, -0.06, -0.02], [0.02, -0.08, 0.1, -0.04, 0.1]] }),
  scrute: (t) => ({ base: [0, 0], chest: [-0.24, 0.12 * sin(t * 0.8), 0], skull: [0.06, 0.4 * sin(t * 0.8), 0], arm: [[0.1, 0, 0.18, 0.2, 0], [0.84, 0.34, 0.1, 1.9, 0.1]], leg: [[0.2, 0.1, 0.12, -0.12, 0], [-0.06, -0.1, 0.12, -0.05, 0.02]] }),
  // The hand up, ready to let go: what the count of three looks like from outside.
  arme: (t, k = 1) => ({ base: [0, 0], chest: [0.1 * k, -0.3 * k, 0], skull: [0.04, 0.1 * k, 0], arm: [[0.5 * k, 0, 0.24, 0.5, 0], [2.3 * k, 0, 0.12 + 0.22 * k, 0.3 + 0.75 * k + 0.02 * sin(t * 2.3), 0]], leg: [[0.26 * k, 0, 0.09, -0.14 * k, 0], [-0.24 * k, 0, 0.12, -0.1 * k, 0.04]] }),
  lance: (t, k = 0) => { const a = clamp(k * 2), b = clamp(k * 2 - 1); return { base: [0, 0], chest: [mix(0.18, -0.4, b) * a, mix(-0.6, 0.5, b) * a, 0], skull: [0.1, 0, 0], arm: [[0.7 * a, 0, 0.4, 0.4, 0], [mix(-1.5, 2.3, b) * a, 0, 0.4, mix(1.7, 0.1, b), 0]], leg: [[0.38 * a, 0, 0.1, -0.2, 0], [-0.3 * a, 0, 0.1, -0.16, 0.1]] } },
  porte: (t) => ({ base: [0, 0], chest: [0.1, 0, 0.02 * sin(t * 2)], skull: [-0.1, 0, 0], arm: both([0.92, 0.2, 0.06, 0.82, 0.2]), leg: [[0.14, 0.1, 0.12, -0.16, 0], [-0.03, -0.1, 0.12, -0.12, 0]] }),
  salue: (t) => ({ base: [0, 0], chest: [-0.62, 0, 0], skull: [-0.2, 0, 0], arm: both([0.12, 0, 0.05, 0.06, 0]), leg: both([0.3, 0.02, 0.02, -0.02, 0]) }),
  // The night of the tower. On a chair: the seat is 47 cm high.
  // Seated in the dark, leaning over the table, both palms looking for something. k: how far.
  tatonne: (t, k = 1) => ({ low: 'seat', hop: 0.47, base: [0, 0], chest: [-0.52 * k + 0.012 * sin(t * 1.6), 0.09 * sin(t * 0.7), 0], skull: [0.34 * k, 0.1 * sin(t * 0.5), 0], arm: [[1.22 + 0.06 * sin(t * 1.1), 0, 0.12 + 0.12 * sin(t * 0.9), 0.36, 0.1], [1.16 - 0.06 * sin(t * 1.3), 0, 0.16 - 0.12 * sin(t * 0.8), 0.44, 0.1]], leg: both([1.5, 0.06, 0.07, -1.5, 0]) }),
  // On one knee to tie a sandal, a shoulder against the post, and fast asleep.
  // k: how much of him is awake.
  noeud: (t, k = 0) => { const s = 1 - k, b = sin(t * 1.75); return { base: [0, 0.03], chest: [mix(-0.12, -0.44, s) + 0.03 * s * b, 0, -0.3 * s], skull: [mix(-0.02, -0.26, s) + 0.04 * s * b, 0.1 * k * sin(t * 1.4), -0.34 * s], arm: [[mix(0.42, 0.95, s), 0.12, 0.04, mix(0.8, 0.42, s), 0.2], [mix(0.5, 1.02, s), 0.12, 0.02, mix(0.7, 0.36, s), 0.2]], leg: [[-0.12, 0, 0.05, -1.5, -0.9], [1.5, 0, 0.08, -1.52, 0.02]] } },
  // A heel that slides: over backwards, both arms towards whoever is there. k: how far.
  bascule: (t, k = 0) => ({ base: [0.98 * k, 0], chest: [0.12 * k + 0.05 * k * sin(t * 13), 0.1 * k * sin(t * 9), 0], skull: [-0.72 * k, 0, 0], arm: [[1.62 * k, 0.1, 0.12 + 0.12 * k, 0.3 - 0.1 * k, -0.2 * k], [1.7 * k, 0.1, 0.1 + 0.1 * k, 0.24 - 0.06 * k, -0.2 * k]], leg: [[0.85 * k, 0, 0.08, -0.2 * k, 0.1], [1.5 * k, 0, 0.1, -0.5 * k, 0.45 * k]] }),
  // Water up to the chest, one arm held by somebody: the river pulls the rest. k: how
  // much the face is turned up towards whoever holds on.
  accroche: (t, k = 1) => { const q = sin(t * 3.1), r = sin(t * 2.3 + 1); return { base: [0.14, -0.02, 0.05 * q], chest: [0.05, 0.08 * r, -0.09 * q], skull: [0.1 + 0.36 * k, 0.12 * r * (1 - 0.6 * k), 0.07 * q], arm: [[0.42 + 0.12 * r, 0, 1.0 + 0.22 * q, 0.36, 0.1], [0.42 - 0.12 * r, 0, 1.0 - 0.22 * q, 0.36, 0.1]], leg: [[0.34 + 0.1 * r, 0, 0.05, -0.42, -0.2], [0.08, 0, 0.05, -0.3, -0.1]] } },
  // Sat on the ground against something, asleep. k: which shoulder the head falls on.
  endormi: (t, k = 1) => ({ low: 'seat', base: [0.12, 0], chest: [-0.12 + 0.022 * sin(t * 1.25 + k * 3), 0, 0.2 * k], skull: [-0.34 + 0.02 * sin(t * 1.25 + k * 3), 0, 0.36 * k], arm: [[0.5, 0.3, 0.06, 0.7, 0], [0.42, 0.3, 0.06, 0.8, 0]], leg: [[1.5, 0.06, 0.06, -0.1, 0.1], [1.46, -0.06, 0.06, -0.16, 0.06]] }),
  // The same, awake.
  adosse: (t) => ({ low: 'seat', base: [0.14, 0], chest: [-0.06 + 0.014 * sin(t * 1.6), 0.03 * sin(t * 0.5), 0], skull: [-0.02, 0.12 * sin(t * 0.43), 0], arm: [[0.5, 0.3, 0.08, 0.66, 0], [0.36, 0.2, 0.1, 0.6, 0]], leg: [[1.5, 0.06, 0.06, -0.1, 0.1], [1.3, -0.06, 0.06, -0.5, 0.06]] }),
  // On somebody's back, fast asleep: arms around the neck, a cheek on the shoulder.
  portee: (t) => ({ low: null, base: [-0.16, 0], chest: [-0.2 + 0.018 * sin(t * 1.2), 0, -0.05], skull: [-0.12, 0.72, -0.3 + 0.015 * sin(t * 1.2)], hands: [[-0.1, 0.16, -0.4], [0.1, 0.13, -0.4]], pole: [0.8, -0.4, 0.2], arm: both([1.4, 0, 0.2, 0.7, 0]), leg: [[1.12, 0, 0.36, -1.0, -0.3], [1.02, 0, 0.36, -0.94, -0.4]] }),
  // Sat down without meaning to: legs in front, both palms behind.
  parterre: (t) => ({ low: 'seat', base: [0.2, 0], chest: [-0.06 + 0.02 * sin(t * 2.7), 0.06, 0], skull: [-0.14, 0.1 * sin(t * 0.9), 0], arm: both([-0.72, 0, 0.3, 0.12, -0.7]), leg: [[1.02, 0, 0.12, -0.92, 0.14], [1.28, 0, 0.2, -0.26, 0.05]] }),
  // One long step, and a fist closed on somebody's collar just in time.
  retient: (t) => ({ base: [-0.12, -0.06], chest: [-0.36 + 0.014 * sin(t * 2.6), 0.16, 0], skull: [0.12, -0.12, 0], arm: [[0.55, 0, 0.4, 0.7, 0], [1.42, 0, 0.06, 0.16, 0.1]], leg: [[-0.5, 0, 0.1, -0.24, -0.3], [0.86, 0, 0.08, -0.92, 0.12]] }),
  // Upright, arms down, the face offered to somebody's fist. k: how much the hands shake.
  offre: (t, k = 1) => { const q = 0.03 * k * sin(t * 43) + 0.02 * k * sin(t * 57 + 1); return { base: [0, 0], chest: [0.05 + 0.014 * sin(t * (1.6 + k)), 0, 0], skull: [0.05, 0.012 * k * sin(t * 2.2), 0], arm: [[0.05 + q, 0.1, 0.12, 0.16 - q, 0.1 + 2 * q], [0.05 - q, 0.1, 0.12, 0.2 + q, 0.1 - 2 * q]], leg: both([0.02, 0.06, 0.06, -0.03, 0]) } },
  // Touched on the nose, by surprise more than by force. k: how far back.
  aie: (t, k = 1) => ({ base: [0.05 * k, -0.02 * k], chest: [0.05 + 0.12 * k, 0, 0], skull: [0.05 + 0.26 * k, 0.1 * k, 0.05 * k], arm: both([0.05 + 0.5 * k, 0.2, 0.12 + 0.2 * k, 0.2 + 0.8 * k, 0.2]), leg: [[0.02 - 0.2 * k, 0.06, 0.06, -0.06, 0], [0.1 * k, 0.06, 0.06, -0.12 * k, 0]] }),
  // Somebody who is about to do the dishes: one hand pushes the other sleeve up,
  // twice, then they change over. He takes his time.
  retrousse: (t) => {
    const cote = t % 3.6 > 1.8 ? 1 : 0, u = (t % 1.8) / 1.8, k = clamp(Math.min(u, 1 - u) * 7), m = 0.5 - 0.5 * Math.cos(clamp(u * 2 % 1 / 0.7) * Math.PI), tendu = [0.075, 0.06, -0.37], pousse = [0.02 + 0.13 * m, 0.095 - 0.045 * m, -0.33 + 0.12 * m]
    const s = cote ? 1 : -1, porte = [s * tendu[0], tendu[1], tendu[2]], fait = [s * pousse[0], pousse[1], pousse[2]], repos = [[-0.1, 0.02, -0.3], [0.1, 0.02, -0.3]]
    const main_ = (i) => { const but = i === cote ? porte : fait; return but.map((v, n) => repos[i][n] + (v - repos[i][n]) * k) }
    return { base: [0, 0], chest: [-0.04 + 0.012 * sin(t * 1.5), s * 0.07 * k, 0], skull: [-0.3 * k - 0.04, s * -0.12 * k, 0], hands: [main_(0), main_(1)], pole: [0.7, -0.8, 0.1], arm: both([0.8, 0.3, 0.1, 1.3, 0]), leg: [[0.06, 0.08, 0.08, -0.08, 0], [-0.04, -0.06, 0.08, -0.06, 0]] }
  },
  // A straight blow of the right fist. k: -1 drawn back to the hip, 1 all of it.
  // The fist itself is put where it must stop, with reach.
  cogne: (t, k = 0) => { const a = clamp(k), r = clamp(-k); return { base: [-0.1 * a, -0.05], chest: [-0.05 - 0.13 * a, 0.5 * a - 0.4 * r, 0], skull: [0.04 + 0.16 * a, 0.38 * r - 0.46 * a, 0], arm: [[0.95 - 0.7 * a, 0.35, 0.06 + 0.12 * a, 1.3 + 0.3 * a, 0.1], [0.2 - 0.5 * r + 1.2 * a, 0.1, 0.12, 1.5 - 1.3 * a, 0]], leg: [[0.42 + 0.22 * a, 0.05, 0.08, -0.42 - 0.1 * a, 0.02], [-0.24 - 0.16 * a, 0.2, 0.1, -0.22, -0.22 - 0.06 * a]] } },
  // Looking at one's own right hand, palm up, as if it had answered.
  paume: (t) => ({ base: [0, 0], chest: [-0.03 + 0.014 * sin(t * 1.5), -0.06, 0], skull: [-0.44, -0.16, 0], hands: [null, [0.06, 0.25, -0.3]], poignet: [null, [-0.15, 1.7, 0]], pole: [0.6, -1, 0.2], arm: [[0.06, 0.1, 0.1, 0.18, 0.1], [0.7, -0.6, 0.06, 1.35, 0.5]], leg: both([0.02, 0.06, 0.06, -0.03, 0]) }),
  // Bent over something small, both hands in it. The hands are put with reach.
  mesure: (t, k = 0) => ({ base: [-0.04 - 0.1 * k, -0.02 * k], chest: [-0.12 - 0.3 * k + 0.012 * sin(t * 1.9), 0, 0], skull: [-0.02 + 0.1 * k, 0.05 * sin(t * 0.7), 0.1 * k], arm: both([0.9, 0.3, 0.1, 0.9, 0.1]), leg: [[0.16 + 0.1 * k, 0.05, 0.07, -0.16 - 0.12 * k, 0], [-0.04, 0.05, 0.07, -0.08, 0.02]] }),
  // Seated, knitting. She looks up now and then: she misses nothing. k: 0 she has stopped.
  tricote: (t, k = 1) => { const w = 6.4 * t, lit = clamp(3 * sin(t * 0.47) - 1.2); return { low: 'seat', hop: 0.47, base: [0, 0], chest: [-0.05 + 0.012 * sin(t * 1.6), 0.03 * sin(t * 0.4), 0], skull: [mix(-0.3, -0.06, Math.max(lit, 1 - k)), 0.1 * lit * sin(t * 0.29), 0], hands: [[-0.055, 0.185 + 0.012 * k * sin(w), -0.275 - 0.006 * k * cos(w)], [0.055, 0.185 - 0.012 * k * sin(w), -0.275 + 0.006 * k * cos(w)]], pole: [0.5, -1, 0.1], arm: both([0.6, 0.5, 0.04, 1.4, 0.1]), leg: both([1.5, 0.06, 0.07, -1.5, 0]) } },
  siege: (t) => ({ low: 'seat', hop: 0.47, base: [0, 0], chest: [-0.03 + 0.012 * sin(t * 1.6), 0.04 * sin(t * 0.4), 0], skull: [-0.05, 0.14 * sin(t * 0.33), 0], arm: both([0.5, 0.12, 0.1, 0.72, 0.1]), leg: both([1.5, 0.06, 0.07, -1.5, 0]) }),
  // Seated, a cup in the right hand. k: 0 on the knees, 1 at the lips.
  elanD: (t, k = 1) => elan(t, k, 1),
  elanG: (t, k = 1) => elan(t, k, -1),
  // About to dive: one palm already on the ground.
  elanB: (t, k = 1) => ({ base: [-0.5 * k, 0, 0], chest: [-0.55 * k, 0.12 * k, 0], skull: [0.92 * k, 0, 0], arm: [[1.35 * k, 0, 0.2, 0.12, 0], [-0.5 * k, 0, 0.45, 0.7, 0]], leg: [[1.35 * k, 0, 0.16, -1.75 * k, 0.5 * k], [0.2 * k, 0, 0.2, -1.15 * k, -0.5 * k]] }),
  // About to jump: both arms thrown back, chin up.
  elanH: (t, k = 1) => ({ base: [-0.18 * k, 0, 0], chest: [-0.42 * k, 0, 0], skull: [0.82 * k, 0, 0], arm: both([-1.15 * k, 0, 0.32, 0.2 + 0.03 * sin(t * 21), 0]), leg: both([1.02 * k, 0, 0.1, -1.6 * k, 0.6 * k]) }),
  glisse: (t) => ({ low: 'seat', base: [0.72, 0, 0], chest: [-0.12, 0.2, 0], skull: [-0.5, -0.1, 0], arm: [[0.5, 0, 0.75, 0.3, 0], [-0.9, 0, 0.5, 0.1, 0]], leg: [[0.72, 0, 0.08, -0.12 + 0.03 * sin(t * 20), 0.2], [1.25, 0, 0.12, -1.7, 0.2]] }),
  // Both palms against something, and all of one's weight, which is not much.
  pousse: (t) => ({ base: [-0.24, 0, 0], chest: [-0.16 + 0.03 * sin(t * 7), 0, 0], skull: [0.3, 0.05 * sin(t * 1.1), 0], hands: [[-0.13, 0.27, -0.42], [0.13, 0.27, -0.42]], pole: [0.6, -0.6, 0.2], arm: both([1.4, 0, 0.1, 0.3, 0]), leg: [[0.55, 0, 0.08, -0.5, 0.1], [-0.35 + 0.03 * sin(t * 7), 0, 0.1, -0.12, -0.3]] }),
  // A stick across the shoulders, a hand on each side of it.
  palanche: (t) => ({ base: [0, 0], chest: [-0.05 + 0.012 * sin(t * 1.7), 0, 0.02 * sin(t * 2.2)], skull: [-0.02, 0.05 * sin(t * 0.7), 0], hands: [[-0.37, 0.4, -0.02], [0.37, 0.4, -0.02]], pole: [0, -1, 0.5] }),
  boit: (t, k = 0) => ({ low: 'seat', hop: 0.47, base: [0, 0], chest: [-0.03 + 0.1 * k + 0.012 * sin(t * 1.6), 0, 0], skull: [-0.12 + 0.3 * k * k, 0, 0], hands: [null, [0.06 - 0.05 * k, 0.1 + 0.43 * k, -0.31 + 0.1 * k]], pole: [0.7, -1, 0.1], arm: [[0.5, 0.12, 0.1, 0.72, 0.1], [0.9, -0.2, 0.1, 1.3, 0.2]], leg: both([1.5, 0.06, 0.07, -1.5, 0]) }),
  // The same, asleep: the head falls, comes back, falls.
  somnole: (t) => { const k = (t * 0.19) % 1, f = k < 0.86 ? k / 0.86 : 1 - (k - 0.86) / 0.14; return { low: 'seat', hop: 0.47, base: [0, 0], chest: [-0.1 - 0.12 * f, 0, 0.03], skull: [-0.12 - 0.5 * f, 0.1, 0.12 * f], arm: both([0.42, 0.2, 0.08, 1.0, 0.1]), leg: both([1.46, 0.02, 0.12, -1.4, 0]) } },
  // On the ground, both legs out in front, leaning back on two hands, and looking.
  jambes: (t) => ({ low: 'seat', base: [0.1, 0], chest: [-0.04 + 0.016 * sin(t * 1.5), 0.04 * sin(t * 0.5), 0], skull: [-0.12, 0.1 * sin(t * 0.37), 0.03 * sin(t * 0.6)], arm: both([-0.42, 0, 0.3, 0.16, 0.5]), leg: [[1.42, 0, 0.12, -0.42, 0.1], [1.5, 0, 0.1, -0.1 + 0.03 * sin(t * 1.9), 0.25 + 0.06 * sin(t * 1.9)]] }),
  // Head down over something one should not have done. k: how far down.
  tete: (t, k = 1) => ({ base: [0, 0.01], chest: [-0.2 * k + 0.012 * sin(t * 1.7), 0, 0], skull: [-0.62 * k, 0.05 * k * sin(t * 0.8), 0], arm: both([0.16 + 0.12 * k, 0, 0.05, 0.34 + 0.4 * k, 0.2 * k]), leg: [[0.03, 0.06, 0.05, -0.05, 0], [0.03, 0.06, 0.05, -0.05, 0]] }),
  // Asleep for good, on the side, knees up. Sleeps to the left with k 1, to the right with k -1.
  dort: (t, k = 1) => ({ low: 'couche', base: [0, 0, 1.5 * k], chest: [-0.34 + 0.02 * sin(t * 1.15), 0, 0.05 * k], skull: [-0.3, 0, -0.16 * k], arm: [[1.05, 0.1, 0.06, 1.5, 0], [0.86, 0.1, 0.02, 1.75, 0]], leg: [[1.02, 0, 0.04, -1.35, 0.4], [0.72, 0, 0.02, -1.1, 0.4]] }),
  // On the back, one hand on the stomach, which goes up and down.
  ronfle: (t) => ({ low: 'couche', base: [1.47, 0, 0], chest: [0.02 + 0.05 * sin(t * 1.3), 0, 0], skull: [-0.12, 0.5, 0.1], arm: [[-0.1, 0, 0.75, 0.35, 0], [0.42, 0.5, 0.12, 1.25, 0]], leg: [[0.1, 0, 0.16, -0.2, 0.5], [0.06, 0, 0.12, -0.12, 0.4]] }),
  // Something large, upside down on the head, held by two of its legs.
  surtete: (t) => ({ base: [0, -0.03], chest: [0.06, 0, 0.025 * sin(t * 2.1)], skull: [-0.02, 0, 0.02 * sin(t * 2.1 + 1)], hands: [[-0.2, 0.84, -0.04], [0.2, 0.84, -0.04]], pole: [1, -0.1, 0.1], arm: both([2.35, 0.1, 0.42, 0.95, 0.1]), leg: both([0.06, 0.08, 0.08, -0.1, 0.03]) }),
  // Flat against a wall: heels, back and palms on it, eyes to one side.
  plaque: (t) => ({ base: [0.05, 0], chest: [0.1 + 0.02 * sin(t * 2.4), 0, 0], skull: [0.05, 1.05 + 0.08 * sin(t * 0.9), 0], arm: both([-0.22, -0.5, 0.42, 0.12, -0.6]), leg: both([-0.02, 0.18, 0.06, -0.02, 0]) }),
  // One finger on the mouth, bent forward.
  chut: (t) => ({ base: [0, -0.06], chest: [-0.24 + 0.012 * sin(t * 2), 0.1, 0], skull: [0.08, -0.05, 0], hands: [null, [0.055, 0.478, -0.165]], pole: [0.6, -1, -0.1], arm: [[0.25, 0.1, 0.12, 0.5, 0], [1.4, 0.2, 0.1, 1.9, 0]], leg: [[0.3, 0.1, 0.06, -0.4, 0.1], [-0.06, 0.1, 0.08, -0.22, 0.14]] }),
  // A nose, a handkerchief, and all the strength of two shoulders.
  mouche: (t) => { const k = Math.max(0, sin(t * 4.2)) ** 3; return { base: [0, -0.02 - 0.03 * k], chest: [-0.1 - 0.24 * k, 0, 0], skull: [-0.24 - 0.16 * k, 0, 0], hands: [[-0.045, 0.485, -0.175], [0.045, 0.485, -0.175]], pole: [1, -0.5, 0], arm: both([1.4, 0.2, 0.2, 1.9, 0]), leg: both([0.06, 0.08, 0.07, -0.12, 0.05]) } },
  // Statues of the third round: each one was caught in the middle of something.
  statue0: () => ({ base: [-0.16, 0], chest: [-0.2, 0.42, 0], skull: [0.24, -0.3, 0], arm: [[1, 0, 0.2, 1.5, 0], [-0.9, 0, 0.2, 1.1, 0]], leg: [[-0.62, 0, 0.04, -0.72, -0.7], [0.98, 0, 0.04, -1.12, 0.14]] }),
  statue1: () => ({ base: [0, 0], chest: [0.1, 0, 0.16], skull: [0.05, 0.5, -0.2], arm: [[2.7, 0, 0.5, 0.7, 0], [0.4, 0.5, 0.5, 1.6, 0]], leg: [[0.08, 0, 0.06, -0.06, 0], [0.7, 0.4, 0.3, -1.5, 0.2]] }),
  statue2: () => ({ base: [0, -0.3], chest: [-0.4, 0.3, 0], skull: [0.4, 0, 0], arm: [[0.9, 0, 1.1, 0.4, 0], [1.4, 0, 0.7, 0.2, 0]], leg: [[1.2, 0, 0.2, -1.5, 0.3], [-0.5, 0, 0.2, -0.5, 0.1]] }),
  statue3: () => ({ base: [0, 0], chest: [0.06, 0, 0], skull: [-0.02, 0, 0.02], arm: both([0.1, 0.1, 0.08, 0.2, 0]), leg: both([0.02, 0.05, 0.05, -0.02, 0]) }),
  statue4: () => ({ base: [-0.3, 0], chest: [-0.36, -0.3, 0.1], skull: [0.5, 0.2, 0], arm: [[-0.6, 0, 0.9, 0.3, 0], [1.6, 0, 0.3, 0.2, 0]], leg: [[0.55, 0, 0.05, -0.36, 0.1], [-0.75, 0, 0.05, -0.5, -0.5]] }),
}
export const attitudes = Object.keys(table)
// Whoever sleeps has the eyes shut; whoever nods off opens them with a start.
const paupieres = { endormi: () => 1, portee: () => 1, dort: (t, k = 1) => clamp(2 * Math.abs(k) - 0.9), ronfle: () => 1, somnole: (t) => { const k = (t * 0.19) % 1; return k < 0.86 ? clamp(0.35 + k) : 0 }, noeud: (t, k = 0) => clamp(1.25 - 2.2 * k) }
export const clos = (name, t, k) => paupieres[name]?.(t, k) ?? 0

const gestures = {
  salut: (k, t) => ({ side: 1, arm: [2.5 * k, 0, 0.45, 0.6 + 0.35 * sin(t * 12), 0.2] }),
  montre: (k) => ({ side: 1, arm: [1.45 * k, 0, 0.1, 0.08, 0] }),
  donne: (k) => ({ side: 0, arm: [1.0 * k, 0.1, 0.06, 0.6, 0.2] }),
  appelle: (k, t) => ({ side: 1, arm: [1.7 * k, 0, 0.35, 1.1 + 0.6 * sin(t * 9), 0.2] }),
}

const droit = new Quaternion(), e = new Euler(), q = new Quaternion(), m = new Matrix4(), point = new Vector3()
function turn(node, x, y, z, order, w) {
  q.setFromEuler(e.set(x, y, z, order))
  if (w >= 1) node.quaternion.copy(q)
  else node.quaternion.slerp(q, w)
}
const soles = [[0, -0.105, -0.17], [0, -0.105, 0.07], [0.04, -0.105, -0.05], [-0.04, -0.105, -0.05]]

// One per body. `state` is what performers write: { name, k, weight, reach }.
export function poser(rig) {
  const { waist, chest, skull, limbs } = rig
  const held = new Map()
  const lowest = (kind) => {
    waist.updateMatrixWorld()
    const inverse = m.copy(waist.parent.matrixWorld).invert()
    let y = Infinity
    const test = (node, x, u, z) => (y = Math.min(y, point.set(x, u, z).applyMatrix4(node.matrixWorld).applyMatrix4(inverse).y))
    if (kind === 'couche') {
      for (const u of [-0.12, 0.12]) { test(waist, u, -0.03, 0); test(waist, 0, -0.03, u * 0.85); test(chest, u * 1.35, 0.4, 0); test(chest, 0, 0.36, u); test(skull, u * 0.8, 0.09, 0); test(skull, 0, 0.09, u) }
      for (const limb of limbs) { test(limb.foot, 0, -0.02, 0); test(limb.shin, 0, 0, -0.05); test(limb.hand, 0, 0, 0) }
      return y - 0.01
    }
    if (kind === 'seat') {
      test(waist, 0.09, -0.115, 0.05)
      test(waist, -0.09, -0.115, 0.05)
      return y
    }
    for (const limb of limbs) {
      for (const p of soles) test(limb.foot, ...p)
      test(limb.shin, 0, 0, -0.065)
    }
    return y
  }
  function lay(pose, w) {
    if (w <= 0.002) return
    const before = waist.position.y
    const [pitch = 0, , roll = 0] = [pose.base?.[0], 0, pose.base?.[2]]
    turn(waist, pitch, 0, roll, 'XYZ', w)
    turn(chest, ...pose.chest, 'XYZ', w)
    turn(skull, ...pose.skull, 'XYZ', w)
    limbs.forEach((limb, i) => {
      const s = i ? 1 : -1, [ax, ay, out, elbow, wrist] = pose.arm[i], [lx, ly, spread, knee, foot] = pose.leg[i]
      turn(limb.arm, ax, s * ay, s * out, 'ZXY', w)
      turn(limb.hand, elbow, 0, -s * 0.12, 'XYZ', w)
      limb.wrist.quaternion.slerp(q.setFromEuler(e.set(-0.08 - wrist, 0, s * 0.07)).multiply(limb.handFrame || droit), w)
      turn(limb.leg, lx, s * -ly, s * spread, 'YZX', w)
      turn(limb.shin, knee, 0, 0, 'XYZ', w)
      turn(limb.foot, foot, 0, -s * spread, 'XYZ', w)
    })
    pose.hands?.forEach((p, i) => p && reach(rig, i, null, w, pose.pole && [Math.abs(pose.pole[0]) * (i ? 1 : -1), pose.pole[1], pose.pole[2]], p))
    // A palm turned up, whatever the arm does: [bend, turn, tilt].
    pose.poignet?.forEach((p, i) => p && limbs[i].wrist.quaternion.slerp(q.setFromEuler(e.set(p[0], p[1] * (i ? 1 : -1), p[2])).multiply(limbs[i].handFrame || droit), w))
    waist.position.x *= 1 - w
    waist.position.z *= 1 - w
    if (pose.low === null) waist.position.y = mix(before, 0.9, w)
    else waist.position.y = mix(before, waist.position.y - lowest(pose.low) + (pose.hop || 0), w)
  }
  return {
    // Fades between attitudes. Returns true while one of them is on.
    apply(s, state, gesture) {
      // Legs that walk are never replaced: during a conversation the world moves them.
      const wanted = state?.name && table[state.name] && !(s.speed > 0.6) ? state.name : null
      if (wanted && !held.has(wanted)) held.set(wanted, state.snap ? 1 : 0)
      let on = false
      for (const [name, w] of held) {
        const goal = name === wanted ? 1 : 0
        const next = state?.snap && goal ? 1 : w + Math.sign(goal - w) * Math.min(Math.abs(goal - w), s.dt * 4.6)
        held.set(name, next)
        if (!next && !goal) {
          held.delete(name)
          continue
        }
        on = true
        lay(table[name](state?.t ?? s.t, state?.k), next * next * (3 - 2 * next))
      }
      if (gesture) {
        const k = clamp(gesture.age / 0.22) * clamp((1.5 - gesture.age) / 0.32), g = gestures[gesture.name]?.(1, gesture.age)
        if (gesture.name === 'non') skull.rotation.y += 0.34 * k * sin(gesture.age * 11)
        else if (gesture.name === 'oui') skull.rotation.x -= 0.24 * k * Math.abs(sin(gesture.age * 6))
        else if (gesture.name === 'rire') {
          chest.rotation.x += 0.06 * k * sin(gesture.age * 21)
          skull.rotation.x += 0.18 * k
        } else if (g) limbs.forEach((limb, i) => {
          if (g.side && !i) return
          const s = i ? 1 : -1, [ax, ay, out, elbow, wrist] = g.arm
          turn(limb.arm, ax, s * ay, s * out, 'ZXY', k)
          turn(limb.hand, elbow, 0, -s * 0.12, 'XYZ', k)
          limb.wrist.quaternion.slerp(q.setFromEuler(e.set(-wrist, 0, 0)).multiply(limb.handFrame || droit), k)
        })
      }
      return on
    },
  }
}

// Bends one arm so that its palm lies on a point of the world: a rope, a beam,
// a plaque. pole: where the elbow goes, in the space of the chest.
const target = new Vector3(), upper = new Vector3(), lower = new Vector3(), side = new Vector3(), x = new Vector3(), y = new Vector3(), z = new Vector3(), basis = new Matrix4()
const long = 0.304, short = 0.345
export function reach(rig, i, world, w = 1, pole = [0, -1, 0.25], local) {
  const limb = rig.limbs[i], { arm, hand } = limb
  if (local) target.set(...local)
  else {
    rig.chest.updateWorldMatrix(true, false)
    target.set(world.x, world.y, world.z).applyMatrix4(m.copy(rig.chest.matrixWorld).invert())
  }
  target.sub(arm.position)
  const d = clamp(target.length(), 0.12, long + short - 0.005)
  target.normalize()
  side.set(...pole)
  side.x += (i ? 1 : -1) * 0.45
  side.addScaledVector(target, -side.dot(target)).normalize()
  const cosine = clamp((long * long + d * d - short * short) / (2 * long * d), -1, 1)
  upper.copy(target).multiplyScalar(cosine).addScaledVector(side, Math.sqrt(1 - cosine * cosine)).normalize()
  lower.copy(target).multiplyScalar(d).addScaledVector(upper, -long).normalize()
  y.copy(upper).negate()
  z.copy(lower).addScaledVector(upper, -lower.dot(upper)).negate()
  if (z.lengthSq() < 1e-6) z.set(0, 0, 1)
  z.normalize()
  x.crossVectors(y, z)
  arm.quaternion.slerp(q.setFromRotationMatrix(basis.makeBasis(x, y, z)), w)
  hand.quaternion.slerp(q.setFromEuler(e.set(Math.acos(clamp(upper.dot(lower), -1, 1)), 0, 0)), w)
  limb.wrist.quaternion.slerp(q.setFromEuler(e.set(-0.1, 0, 0)).multiply(limb.handFrame || droit), w)
}
