import { V, T, near } from '../ruse/scene.js'
import { figurant } from '../ruse/figurants.js'
import { sweeperName } from './textes.js'
import { broom } from './decor.js'

// Gominosuke, road sweeper of the five towns. He is seen from the first second to
// the last, so he is dressed like nobody else: a long thin man in lagoon blue, a
// flat cap on a crown of grey hair, a moustache he combs, the duster over the
// shoulder and the pan at the belt.
// Wants a street where nothing is left on the ground. Will not say that he was
// there all night, nor that some of the dirt was swept away on purpose.
export const cleaner = figurant('enquete.gominosuke', sweeperName, {
  sex: 'h', age: 58, bulk: 'mince', trade: 'porteur', tones: 'lagune', skin: 3, eyes: 'gris', tall: 1.05, motif: null,
  hair: { cut: 'couronne', color: 'gris', beard: 'moustache' }, hat: 'calot', wear: { extras: ['serviette', 'outils', 'bourse'], feet: 'bottes' },
}, { kind: 3, seed: -16, color: 0x2f6b67 })

// A hand is the only part with five fingers on it. The one on the right is at +X.
function hand(root) {
  let best = null
  const at = new T.Vector3()
  root.updateMatrixWorld(true)
  root.traverse((o) => {
    if (o.children.filter((c) => c.type === 'Group' && c.children.length === 1).length < 5) return
    const x = root.worldToLocal(at.setFromMatrixPosition(o.matrixWorld)).x
    if (!best || x > best.x) best = { o, x }
  })
  return best?.o ?? null
}

// A person lends a live point at the bench, and a copy in the game.
const at = ({ x, z }) => ({ x, z })

// The man and Duchess, who never leaves his hand.
//   tick(time, { works, yaw })   works: he sweeps, otherwise she rests on his shoulder side
//   rounds(spots)                he goes from one place to the next, sweeping at each
export function sweeping(s, spot) {
  const man = s.actor(cleaner, spot), brush = s.prop(broom, man.p, spot.yaw ?? 0)
  const up = new T.Vector3(0, 1, 0), foot = new T.Vector3(), grip = new T.Vector3(), away = new T.Vector3(), roll = new T.Quaternion()
  let palm = null, body = null, yaw = spot.yaw ?? 0, was = at(man.p), tour = null, leaning = null
  man.dress((root) => {
    body = root
    palm = hand(root)
  })
  const self = {
    man, brush,
    get p() { return man.p },
    get yaw() { return yaw },
    face(q) {
      yaw = q
      man.face(q)
    },
    // Duchess left alone against something: { x, y, z, yaw, lean }.
    leave(where) { leaning = where },
    take() { leaning = null },
    rounds(spots, pace = 1.4) { tour = spots && { spots, i: 0, pace, wait: 0 } },
    tick(time, { works = true, turn } = {}) {
      const p = man.p, moved = Math.hypot(p.x - was.x, p.z - was.z)
      if (turn !== undefined) yaw = turn
      else if (moved > 0.004 && moved < 1) yaw = Math.atan2(was.x - p.x, was.z - p.z)
      was = at(p)
      if (tour) {
        const goal = tour.spots[tour.i]
        if (near(p, goal) > 0.25) {
          if (tour.sent !== tour.i) man.walk(goal, tour.pace)
          tour.sent = tour.i
          tour.since = time
          works = false
        } else if (time - (tour.since ?? time) > 4.5) {
          tour.i = (tour.i + 1) % tour.spots.length
          tour.since = time
        }
      }
      if (leaning) {
        brush.position.set(leaning.x, leaning.y, leaning.z)
        brush.rotation.set(0, leaning.yaw ?? 0, leaning.lean ?? 0.12, 'YXZ')
        return
      }
      const u = -Math.sin(yaw), w = -Math.cos(yaw), side = works ? 0.34 * Math.sin(time * 5) : 0.16, out = works ? 0.62 : 0.34
      foot.set(p.x + u * out - w * side, p.y, p.z + w * out + u * side)
      grip.set(p.x + 0.14 * u - 0.24 * w, p.y + 0.9, p.z + 0.14 * w + 0.24 * u)
      if (palm && body) {
        palm.updateWorldMatrix(true, false)
        away.setFromMatrixPosition(palm.matrixWorld).sub(body.getWorldPosition(new T.Vector3()))
        if (away.y > 0.4 && away.length() < 2.2) grip.set(p.x + away.x, p.y + away.y, p.z + away.z)
      }
      brush.position.copy(foot)
      // From the ground, through the palm: the straw turns with him.
      brush.quaternion.setFromUnitVectors(up, V(grip.x - foot.x, grip.y - foot.y, grip.z - foot.z).normalize()).multiply(roll.setFromAxisAngle(up, yaw))
    },
  }
  return self
}
