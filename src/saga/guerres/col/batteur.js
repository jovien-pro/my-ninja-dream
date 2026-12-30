import { Group, Quaternion, Vector3 } from 'three'
import { Batch, CLOTH, WOOD, V, array, tint } from '../../../geo.js'
import { DEBOUT, double, pose } from '../double.js'
import { EST, TAMBOUR } from './lieu.js'

// Oren at his drum, bone by bone. He is seventeen, he struck once by mistake and
// two armies ran: since then both sticks stay up, because the next beat is
// always about to be needed. The arms come down, not the hands of a clock.
const ECART = 1.24 // from the middle of the drum to his heels
const PEAU = 0.627 // from the middle to the skin he strikes
const AFFUT = pose(DEBOUT, {
  hanches: [0, 0.09, -0.03, -0.07, 0, 0], torse: [-0.06, 0, 0], tete: [0.02, 0, 0],
  g: [-0.21, 0.5, -0.24, -0.9, -0.5, 0.35, 0, 0.1, 1], d: [0.21, 0.5, -0.24, 0.9, -0.5, 0.35, 0, 0.1, 1],
  pg: [-0.23, 0, -0.17, 0.3, 0], pd: [0.24, 0, 0.17, -0.46, 0],
})
// Hand and end of the stick, from his heels: [right, up, forward].
const HAUT = { main: [0.35, 1.44, 0.14], bout: [0.33, 1.77, 0.05] }
const PRET = { main: [0.2, 1.1, 0.27], bout: [0.13, 1.26, 0.5] }
const BAS = { main: [0.29, 0.79, 0.1], bout: [0.22, 0.52, 0.27] }
const COUP = { main: [0.12, 1.24, 0.3], bout: [0.05, 1.17, ECART - PEAU] }
const ease = (t) => t * t * (3 - 2 * t), mix = (a, b, k) => a + (b - a) * k

// Cherry wood, thinner where thirty years of other hands held it, cloth at the end.
function mailloche(parent, celMat, seed) {
  const b = new Batch(), g = new Group(), n = 13
  b.lathe(0, 0, 0, array(n, (j) => {
    const t = j / (n - 1), y = mix(-0.085, 0.325, t), r = t > 0.94 ? 0.0135 : 0.0125 + 0.0045 * Math.sin(Math.PI * Math.min(1, t * 0.9)) ** 2 - (t < 0.06 ? 0.003 : 0)
    return [y, r]
  }), (i, j) => tint(j > n - 3 ? 0xd9bd92 : 0xc39a68, 0.86 + 0.16 * Math.abs(Math.sin(i * 2.7 + seed + j * 0.4))), WOOD, 12)
  for (let k = 0; k < 6; k++) b.lathe(0, -0.05 + 0.0165 * k, 0, [[-0.009, 0.0148], [-0.004, 0.0172], [0.004, 0.0172], [0.009, 0.0148]], tint(0xdcd3c0, 0.84 + 0.16 * Math.abs(Math.sin(k * 3 + seed))), CLOTH, 12)
  b.pipe([V(0.015, -0.055, 0), V(0.024, -0.09, 0.006), V(0.02, -0.135, 0.012)], [0.004, 0.004, 0.0025], 0xcfc5b0, CLOTH, 6)
  b.mesh(g, celMat)
  parent.add(g)
  return g
}
// `garde`: 1 both sticks up, 0.5 in front of him, 0 hanging.
export function batteur(t, caisse, { garde = 1, cap = EST } = {}) {
  const { ctx } = t, O = double(t, 'oren', TAMBOUR.x - ECART, TAMBOUR.z, cap), mains = { d: { s: 1, age: 9, de: garde }, g: { s: -1, age: 9, de: garde } }, up = V(0, 1, 0), a = V(), c = V(), m = V(), q = new Quaternion(), h = new Vector3()
  O.tient(AFFUT, { sec: true })
  O.humeur = 'peur'
  O.halete = 0.034
  O.souffle_ = 2.6
  const bois = t.vu && ctx.root ? { d: mailloche(ctx.root, ctx.game.celMat, 1), g: mailloche(ctx.root, ctx.game.celMat, 4) } : null
  let main = 'd', temps = 0, niveau = garde, mot = 0, choc = 0
  // A point given from his heels, in the axes of his body.
  const monde = ([x, y, f], s, out) => { const sn = Math.sin(O.yaw), cs = Math.cos(O.yaw); return out.set(O.x + x * s * cs - f * sn, O.y + y * O.scale, O.z - x * s * sn - f * cs) }
  const entre = (de, vers, k, quoi, s, out, autre) => monde(de[quoi], s, out).lerp(monde(vers[quoi], s, autre), k)
  function vise(o, quoi, out) {
    // At rest between hanging, ready and raised.
    const n = niveau * 2, k = ease(n - Math.min(1, Math.floor(n)))
    if (n < 1) entre(BAS, PRET, ease(n), quoi, o.s, out, m)
    else entre(PRET, HAUT, k, quoi, o.s, out, m)
    // The blow: down in five hundredths, a bounce, then all the way up again.
    const u = o.age, f = u < 0.055 ? ease(u / 0.055) : u < 0.1 ? 1 : u < 0.24 ? mix(1, 0.62, ease((u - 0.1) / 0.14)) : u < 1 ? mix(0.62, 0, ease((u - 0.24) / 0.76)) : 0
    if (f > 0) {
      out.lerp(monde(COUP[quoi], o.s, m), f)
      out.y += 0.09 * Math.sin(Math.PI * f) * (u < 0.1 ? 1 : 0)
    }
    // Seven hours of it: the raised arms shake.
    out.y += (0.004 + 0.007 * niveau) * (1 - f) * Math.sin(temps * 31 + o.s * 2) * (0.6 + 0.4 * Math.sin(temps * 2.3))
    return out
  }
  for (const k of ['d', 'g']) O.prend(k, () => vise(mains[k], 'main', a))
  O.vie = (o) => {
    const f = Math.max(0, 1 - choc / 0.35)
    o[1] += 0.045 * f * f
    o[6] -= 0.17 * f * f
    o[7] += (main === 'd' ? 0.12 : -0.12) * f * f
    o[9] -= 0.1 * f * f
  }
  const me = Object.assign(O, {
    frappe() {
      main = main === 'd' ? 'g' : 'd'
      mains[main].age = 0
      choc = 0
      caisse.frappe()
    },
    leve(n = 1) { return (me.garde = n), me },
    garde,
    entend(who, texte) { if (who === 'oren') mot = 0.35 + texte.length / 17 },
  })
  const p = {
    update(dt) {
      temps += dt
      choc += dt
      mot -= dt
      O.parle = mot > 0
      for (const k of ['d', 'g']) mains[k].age += dt
      niveau += (me.garde - niveau) * (1 - Math.exp(-dt * 5))
      if (bois) for (const k of ['d', 'g']) {
        // The stick leaves from the closed hand, wherever the arm really got to.
        O.os(k, h, [0, -0.075, 0])
        vise(mains[k], 'bout', c).sub(vise(mains[k], 'main', a)).normalize()
        bois[k].position.copy(h)
        bois[k].quaternion.copy(q.setFromUnitVectors(up, c))
      }
    },
    clear() { if (bois) for (const g of Object.values(bois)) g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) },
  }
  t.props.add(p)
  return me
}
