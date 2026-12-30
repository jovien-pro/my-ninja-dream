import { BufferAttribute, BufferGeometry, Matrix4, Sphere, Vector3 } from 'three'
import { Batch, V } from '../../../geo.js'
import { fighterParts } from '../../../crowd.js'
import { face, locks } from '../../../portraits.js'
import { streetArm, streetForearm, streetOutfit } from '../../../streetGarments.js'
import { footwear, hand, jointed, shank, thigh } from '../../../streetFigure.js'
import { attirail, PARURES } from './attirail.js'
import { mannequin } from './mannequin.js'
import { recrue } from '../../cast/recrues.js'

// The bodies of the armies. They are the townspeople of the game, with their
// own clothes: each body is packed into one mesh whose points know their bones,
// so that the graphics card can move hundreds of them at once.
export const OS = ['base', 'buste', 'tete', 'brasG', 'avantG', 'mainG', 'cuisseG', 'jambeG', 'piedG', 'brasD', 'avantD', 'mainD', 'cuisseD', 'jambeD', 'piedD', 'outil', 'bouclier']
const [BASE, BUSTE, TETE, BRAS, AVANT, MAIN, CUISSE, JAMBE, PIED] = OS.keys()
export const OUTIL = 15, BOUCLIER = 16
// What a colour of the instance repaints.
export const TEINTES = { rien: 0, haut: 1, bas: 2, peau: 3, cheveux: 4, camp: 5 }

// The recruits of the cast workshop (cast/recrues.js). Set to false to go back, at
// once and everywhere, to the townspeople described below.
export const RECRUES = true

// Looks borrowed from the streets. `hat` says whether a straw hat fits the hair.
export const SILHOUETTES = [
  { id: 6, nom: 'portefaix', hat: true },
  { id: 8, nom: 'charpentier', hat: true },
  { id: 13, nom: 'forgeron', hat: false },
  { id: 12, nom: 'herboriste', hat: true },
  { id: 3, nom: 'fleuriste', hat: true },
  { id: 33, nom: 'voyageuse', hat: true },
  { id: 4, nom: 'patrouille', hat: false },
  { id: 20, nom: 'pêcheur', hat: true },
]
const legs = jointed('leg', thigh), shins = jointed('shin', shank)
const smooth = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
const known = new Map()

export function corps(k) {
  if (RECRUES) return recrue(k, { gear: attirail, far: mannequin })
  if (known.has(k)) return known.get(k)
  const { rig, v } = fighterParts({ id: SILHOUETTES[k].id, walker: true, name: 'x' }, () => {})
  rig.base.position.set(0, 0.881, 0)
  rig.base.updateMatrixWorld(true)
  const nodes = [rig.base, rig.chest, rig.head]
  for (const { arm, forearm, wrist, leg, shin, foot } of rig.sides) nodes.push(arm, forearm, wrist, leg, shin, foot)
  const rest = nodes.map((n) => n.matrixWorld.clone())
  rest.push(new Matrix4(), new Matrix4())
  const body = {
    k, v: { ...v, playable: false }, rig, rest, inverse: rest.map((m) => m.clone().invert()), nodes,
    scale: v.scale, levels: [], hat: SILHOUETTES[k].hat,
    level(q) { return (this.levels[q] ??= build(this, q)) },
    dispose() {
      for (const g of this.levels) g?.dispose()
      this.levels = []
    },
  }
  known.set(k, body)
  return body
}

// A tint keeps the proportions of a colour. Find which cloth a point was cut from.
function cut(r, g, b, base) {
  const R = (base >> 16) & 255, G = (base >> 8) & 255, B = base & 255
  const k = (r * R + g * G + b * B) / Math.max(1, R * R + G * G + B * B)
  return Math.hypot(r - k * R, g - k * G, b - k * B) / Math.max(12, Math.hypot(r, g, b))
}

function build(body, q) {
  const { v, rest } = body, b = new Batch(), spans = []
  const w = { ...v, hi: q === 0, mid: q < 2, n: [22, 11, 6, 5][q] }
  const part = (bone, draw, gear = 0, slot = null) => {
    const first = b.p.length
    b.flutter = null
    draw(b)
    if (b.p.length > first) spans.push({ first, end: b.p.length, bone, gear, slot, flutter: b.flutter })
  }
  if (q < 3) {
    part(TETE, () => face(b, w))
    part(TETE, () => locks(b, w))
    part(BUSTE, () => streetOutfit(b, w))
    for (const s of [-1, 1]) {
      const at = s > 0 ? 6 : 0
      part(BRAS + at, () => streetArm(b, w, s))
      part(AVANT + at, () => streetForearm(b, w, s))
      part(MAIN + at, () => hand(b, w, s, true))
      part(CUISSE + at, () => legs(b, w, s))
      part(JAMBE + at, () => shins(b, w, s))
      part(PIED + at, () => footwear(b, w, s))
    }
  } else mannequin(part, w)
  attirail(part, w, q)

  const n = b.p.length / 3, P = new Float32Array(b.p.length), N = new Float32Array(b.p.length)
  const uv = new Float32Array(n * 2), os = new Uint8Array(n * 4), poids = new Uint8Array(n * 4), parure = new Uint8Array(n * 4)
  for (const s of spans)
    for (let i = s.first; i < s.end; i += 3) {
      const u = (i / 3) * 2, x = Math.abs(b.n[i]), y = Math.abs(b.n[i + 1]), z = Math.abs(b.n[i + 2])
      uv[u] = b.p[i + (x > Math.max(y, z) ? 2 : 0)] + 1
      uv[u + 1] = b.p[i + (y > Math.max(x, z) ? 2 : 1)]
    }
  b.strandCoords(uv)
  const p = new Vector3(), normal = new Vector3()
  for (const s of spans)
    for (let i = s.first; i < s.end; i += 3) {
      const j = i / 3, k = j * 4, x = b.p[i], y = b.p[i + 1]
      p.set(x, y, b.p[i + 2]).applyMatrix4(rest[s.bone]).toArray(P, i)
      normal.set(b.n[i], b.n[i + 1], b.n[i + 2]).transformDirection(rest[s.bone]).toArray(N, i)
      os[k] = s.bone
      poids[k] = 255
      // Coats and skirts leave the waist to follow the thighs, then the shins.
      if (s.bone === BUSTE && y < 0.05 && !s.gear) {
        const loose = smooth((0.05 - y) / 0.15), knee = smooth((-y - 0.33) / 0.18), side = smooth(0.5 + 8 * x)
        const share = [[BUSTE, 1 - loose], [CUISSE, loose * (1 - side) * (1 - knee)], [CUISSE + 6, loose * side * (1 - knee)], [JAMBE, loose * (1 - side) * knee], [JAMBE + 6, loose * side * knee]]
          .sort((a, c) => c[1] - a[1]).slice(0, 3)
        const sum = share.reduce((t, a) => t + a[1], 0)
        share.forEach(([bone, value], m) => {
          os[k + m] = bone
          poids[k + m] = Math.round((255 * value) / sum)
        })
      }
      const kind = b.c[k + 3]
      const slot = s.slot ?? (kind === 22 ? 3 : kind === 21 ? 4 : kind === 2 || kind === 23
        ? cut(b.c[k], b.c[k + 1], b.c[k + 2], v.top) < 0.045 ? 1 : cut(b.c[k], b.c[k + 1], b.c[k + 2], v.pants) < 0.045 ? 2 : 0 : 0)
      os[k + 3] = slot
      parure[k] = s.gear
      if (s.flutter) poids[k + 3] = Math.round(255 * Math.min(1, Math.max(0, s.flutter(x, y, b.p[i + 2]))))
    }
  // The string of a bow: its ends stay on the wood, its middle follows the hand.
  for (const { first, end, os: bone } of b.greffes ?? []) for (let i = first; i < end; i += 3) if (Math.abs(b.p[i + 1]) < 0.06) os[(i / 3) * 4] = bone
  // Knees and elbows: both halves of a joint share the turn, like the walkers do.
  for (const { first, end, side, knee, lower, weight } of b.flexRings ?? []) {
    const at = side > 0 ? 6 : 0, up = (knee ? CUISSE : BRAS) + at, low = (knee ? JAMBE : AVANT) + at
    for (let i = first; i < end; i += 3) {
      const k = (i / 3) * 4
      os[k] = lower ? low : up
      os[k + 1] = lower ? up : low
      poids[k + 1] = Math.round(255 * weight)
      poids[k] = 255 - poids[k + 1]
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(P, 3))
  g.setAttribute('normal', new BufferAttribute(N, 3))
  g.setAttribute('uv', new BufferAttribute(uv, 2))
  g.setAttribute('pigment', new BufferAttribute(new Uint8Array(b.c), 4))
  g.setAttribute('os', new BufferAttribute(os, 4))
  g.setAttribute('poids', new BufferAttribute(poids, 4, true))
  g.setAttribute('parure', new BufferAttribute(parure, 4))
  g.setIndex(n > 65535 ? new BufferAttribute(new Uint32Array(b.idx), 1) : new BufferAttribute(new Uint16Array(b.idx), 1))
  g.boundingSphere = new Sphere(V(0, 1, 0), 2.6)
  return g
}
export { PARURES }
