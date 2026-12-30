import { Group, Vector3 } from 'three'
import { Batch, CLOTH } from '../../../geo.js'
import { hero as heros } from '../../cast/heros.js'
import { rino as rinoDuJeu } from '../../cast/rino.js'
import { body, BONE } from '../../cast/corps.js'
import { SKIN } from '../../cast/matiere.js'
import * as V from '../../cast/vestiaire.js'
import { double } from '../double.js'
import { ecrit, pinceau } from '../armee/ecrit.js'

// The names Rinô wrote on our arms the evening before, in hospital ink: it holds
// three weeks, and it is there to mark the leg that must not be cut.
// Sleeves are rolled up for the whole war. The body is the one of the game, cut
// again with its forearms bare; the ink is laid over the skin, one patch a name.
const { PI, sin, cos, min, max, hypot, exp, atan2, round } = Math
const mix = (a, b, k) => a + (b - a) * k, wrap = (a) => atan2(sin(a), cos(a))
const COUDE = 1087 // millimetres, on the arm of the workshop: the elbow

// ---- Rolled sleeves -------------------------------------------------------------------
const BRAS = new Set(['arm', 'hand', 'sleeve'].flatMap((k) => [BONE[k + 'L'], BONE[k + 'R']]).filter((n) => n !== undefined))
const tailles = new Map()
// `bas`: whatever is not skin goes under the skin below that height. `roule`: a band of
// cloth just above the elbow, for the sleeves that came down to the hand.
export function retrousse(person, { bas = 1050, roule = null, bord = roule, peau = false } = {}) {
  const id = person.id + '.encre'
  if (!tailles.has(id)) tailles.set(id, {
    ...person, id,
    wear(m, B) {
      const joints = person.wear(m, B), n = m.count
      const rentre = () => {
        for (let i = 0; i < n; i++) {
          const y = m.p[i * 3 + 1]
          if (y > (roule === null ? bas : bas + 150) || y < 822 || m.c[i * 4 + 3] === SKIN) continue
          let w = 0
          for (let c = i * 4; c < i * 4 + 4; c++) if (BRAS.has(m.skin[c])) w += m.weight[c]
          if (w < 0.5) continue
          // Halfway to the bone: nobody will ever see it there. Above, a wide sleeve is
          // gathered little by little into its own roll.
          const s = m.p[i * 3] > 0 ? 1 : -1, x = m.p[i * 3] - s * B.armX, z = m.p[i * 3 + 2], l = hypot(x, z) || 1, k = max(0, (y - bas) / 150), r = y > bas ? mix(min(l, 47), l, k * k * (3 - 2 * k)) : 16
          m.p[i * 3] = s * B.armX + (x / l) * r
          m.p[i * 3 + 2] = (z / l) * r
        }
      }
      if (m.todo) m.todo.push(rentre)
      else rentre()
      for (const s of [1, -1]) {
        if (peau) V.tight(m, B, s, { c: person.look.skin, from: bas + 40, to: 812, kind: SKIN, folds: 0 })
        // Two turns, and the second one never lies quite flat.
        if (roule !== null) {
          V.cuff(m, B, s, { c: roule, edge: bord, from: bas + 46, to: bas - 6, out: 8.5, kind: CLOTH, ribs: 3 })
          V.cuff(m, B, s, { c: roule, edge: roule, from: bas + 70, to: bas + 28, out: 11, kind: CLOTH, ribs: 2 })
        }
      }
      return joints
    },
  })
  return tailles.get(id)
}
const TISSU = [0xe3bd80, null, 0x232738, 0x2a3048, 0xf6ecd6], DOUBLURE = [0x2b3a55, null, 0xe2b052, 0xe2b052, 0xe2b052]
export function notreCorps(grade, affinite) {
  const g = max(0, min(4, round(grade ?? 1)))
  return retrousse(heros(g, affinite), g === 1 ? { bas: 1080 } : { bas: g ? 1096 : 1056, roule: TISSU[g], bord: DOUBLURE[g], peau: g > 1 })
}
export const corpsRino = () => retrousse(rinoDuJeu, { bas: 1050 })

// ---- The ink ----------------------------------------------------------------------------
// What is written, arm by arm: -1 the left one. `rang`: which side of the arm.
// The last place has nothing. It is the one that matters.
export const NOMS = [
  { cle: 'kaede', texte: 'Kaede', bras: -1, rang: 0 },
  { cle: 'takeru', texte: 'Takeru', bras: -1, rang: 1 },
  { cle: 'moi', texte: null, bras: -1, rang: 2 },
  { cle: 'mio', texte: 'Mio', bras: 1, rang: 0 },
  { cle: 'genjiro', texte: 'Genjirô', bras: 1, rang: 1 },
  { cle: 'isa', texte: 'Isa', bras: 1, rang: 2 },
  { cle: 'vide', texte: '', bras: 1, rang: 3 },
]
const NOIR = 'rgb(29,33,58)', PLUS_NOIR = 'rgb(12,13,26)'
// A patch of skin with a word on it, between two heights of the forearm of limb `s`
// (-1 left). The word runs to the right for whoever owns the arm: towards the hand on
// the left one, towards the elbow on the right one.
// `envers`: written by somebody who stood in front of that person, and for them.
export function patch(parent, mat, B, s, a0, [y0, y1], large, draw, dim, envers = false) {
  const peau = V.forearm(B, -s), nu = 8, nv = 6, X = -s * B.armX, g = s < 0 !== envers
  const rows = Array.from({ length: nv + 1 }, (_, j) => Array.from({ length: nu + 1 }, (_, i) => {
    const y = g ? mix(y0, y1, i / nu) : mix(y1, y0, i / nu), a = a0 + (g ? 1 : -1) * large * (j / nv - 0.5)
    // The workshop looks along +z and the game along -z: half a turn, in metres.
    const p = peau((PI + a) / (2 * PI), y, 0.9)
    return new Vector3(-(p[0] - X), p[1] - COUDE, -p[2]).multiplyScalar(0.001)
  }))
  if (typeof document === 'undefined') {
    // For the drawings of the tests: a stroke that is thick where the word begins.
    const b = new Batch()
    b.skin(rows.slice(1, -1).map((r, j) => r.map((p, i) => (j === 0 ? p.clone().lerp(rows[nv - 1][i], 0.75 * (i / nu)) : p))), 0x1d213a, CLOTH, true, false)
    return b.mesh(parent, mat)
  }
  return ecrit(parent, mat, rows, { ...dim, kind: CLOTH, draw })
}
// `limb.hand` is the bone of the forearm. Returns { tourne, clear }.
export function encre(d, person, mots) {
  if (!d.rig) return { tourne() {}, angle: () => 0, clear() {} }
  const mat = d.encre_, B = body(person.build), pivots = {}
  for (const s of [-1, 1]) {
    const limb = d.rig.limbs.find((l) => l.s === s), g = new Group()
    limb.hand.add(g)
    pivots[s] = { s, g, limb, but: 0, a: 0, pose: false }
  }
  for (const m of mots) if (m.texte) {
    const court = m.y ?? (m.texte.length < 5 ? [1000, 862] : [1030, 858])
    patch(pivots[m.bras].g, mat, B, m.bras, m.rang * (PI / 2), court, m.large ?? 1.36, m.draw ?? ((c, w, h) => pinceau(c, m.texte, w * 0.5, h * 0.52, min(h * 0.78, (w * 1.55) / m.texte.length), NOIR, m.rang + 2, 'center')), { w: 512, h: 208 }, m.envers)
  }
  const p = new Vector3()
  return {
    pivots,
    // Turns the wrist until that name faces the eye. `eye` is a world point.
    tourne(m, eye, dt, base = null) {
      const o = pivots[m.bras]
      if (!eye) return 0
      o.limb.hand.updateWorldMatrix(true, false)
      p.set(eye.x + (base?.x ?? 0), eye.y, eye.z + (base?.z ?? 0))
      o.limb.hand.worldToLocal(p)
      // A turn of `a` about the bone takes the side at angle t to t - a.
      const but = wrap(m.rang * (PI / 2) - atan2(p.z, p.x)), k = o.pose ? 1 - exp(-dt * 9) : 1
      o.a = wrap(o.a + wrap(but - o.a) * k)
      o.pose = true
      o.g.rotation.y = o.a
      return wrap(but - o.a)
    },
    clear() { for (const o of Object.values(pivots)) o.g.traverse((q) => q.userData?.jette?.()), o.g.removeFromParent() },
  }
}

// ---- The two of them ------------------------------------------------------------------------
// The hero of this war. Without a page, the older body stands in and is not cut again.
export function nous(t, x, z, yaw) {
  const { game, save } = t.ctx, page = typeof document !== 'undefined', person = notreCorps(save?.rank, save?.affinity)
  const d = page && t.vu ? double(t, { id: 'hero', name: 'hero', look: 'heros', person }, x, z, yaw) : double(t, 'hero', x, z, yaw)
  d.encre_ = game?.celMat
  if (page && t.vu) {
    // The body of the game stays hidden as long as this one is here.
    const { update, clear } = d
    d.update = (dt, time) => { game.pose?.({ visible: false }); update(dt, time) }
    d.clear = () => { clear(), game.pose?.(null) }
  }
  const nom = save?.name || 'Toi'
  const E = encre(d, person, NOMS.map((m) => m.cle === 'moi' ? {
    // Three coats, near the elbow: blacker than the others, and slightly double.
    ...m, texte: nom, y: nom.length < 6 ? [1062, 948] : [1066, 900],
    draw: (c, w, h) => { for (const k of [0, 1, 2]) pinceau(c, nom, w * 0.5 + 2.2 * k - 2, h * 0.52 + 1.6 * (k % 2), min(h * 0.8, (w * 1.5) / nom.length), PLUS_NOIR, k + 1, 'center') },
  } : m))
  t.props.add(E)
  d.lis = (cle, eye, dt) => E.tourne(NOMS.find((m) => m.cle === cle), eye, dt, t.ctx.root?.position)
  return d
}
// Rinô, with her own name on her own arm if we took the brush: huge, and crooked.
export function soignante(t, x, z, yaw, { ecrite = false } = {}) {
  const page = typeof document !== 'undefined', person = corpsRino()
  const d = page && t.vu && ecrite ? double(t, { id: 'rino', name: 'rino', look: 'rino', person }, x, z, yaw) : double(t, 'rino', x, z, yaw)
  d.encre_ = t.ctx.game?.celMat
  if (!ecrite) return d
  const mot = { cle: 'rino', bras: -1, rang: 0, envers: true, texte: 'Rinô', y: [1036, 850], large: 2.1, draw: (c, w, h) => {
    [...'Rinô'].forEach((l, i) => {
      c.save()
      c.translate(w * [0.17, 0.4, 0.58, 0.83][i], h * [0.5, 0.6, 0.55, 0.47][i])
      c.rotate([-0.14, 0.2, -0.1, 0.16][i])
      c.scale([1, 1.25, 1, 1.2][i], [1.15, 0.9, 1.05, 0.95][i])
      pinceau(c, l, 0, 0, h * 0.86, NOIR, i + 3, 'center')
      c.restore()
    })
  } }, E = encre(d, person, [mot])
  t.props.add(E)
  d.lis = (eye, dt) => E.tourne(mot, eye, dt, t.ctx.root?.position)
  return d
}
