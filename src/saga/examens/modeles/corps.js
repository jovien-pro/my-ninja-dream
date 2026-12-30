import { champ, dehors } from '../outils/champ.js'
import { Vector3, Quaternion, Euler, Matrix4 } from 'three'
import { clamp, mix } from '../../../geo.js'
import { embodied } from '../../cast/jeu.js'
import { poser, reach, clos } from './attitudes.js'
import { tenue, vivants } from './tenue.js'

const place = new Vector3(), visee = new Vector3(), tetePos = new Vector3(), angles = new Euler()

// Only the head, where somebody says: the rest is under a coat. want.cou is
// { x, y, z, yaw, tangage, roulis }, the jaw in the world. The body is one skin:
// every bone but the head draws its part of it into the neck.
const petit = new Matrix4()
function tete(figure) {
  const { root, skull } = figure, skeleton = figure.meshes[0].skeleton, crane = skeleton.bones.indexOf(skull), haut = skull.position.y + figure.waist.position.y - 0.055
  const rentre = new Matrix4().makeTranslation(0, haut, skull.position.z).multiply(new Matrix4().makeScale(0.004, 0.004, 0.004)).multiply(new Matrix4().makeTranslation(0, -haut, -skull.position.z))
  let seule = false
  const tous = skeleton.update
  skeleton.update = function () {
    tous.call(this)
    if (!seule) return
    const m = this.boneMatrices
    petit.fromArray(m, crane * 16).multiply(rentre)
    for (let i = 0; i < this.bones.length; i++) if (i !== crane && this.bones[i] !== skull) petit.toArray(m, i * 16)
  }
  return (cou) => {
    seule = !!cou
    if (!cou) return void (root.rotation.order = 'XYZ')
    root.rotation.order = 'YXZ'
    root.rotation.set(-(cou.tangage || 0), cou.yaw, cou.roulis || 0)
    root.updateMatrixWorld()
    // The collar is made for a jaw 7 cm under the point it gives.
    root.position.add(visee.setFromMatrixPosition(skull.matrixWorld).negate().add(cou)).addScaledVector(visee.setFromMatrixColumn(skull.matrixWorld, 1).normalize(), -0.07)
    root.updateMatrixWorld()
  }
}

// Somebody of ../../cast/ with the attitudes of the exam: laid between the walk
// and the cloth, so that skirts, fingers and face follow whatever they do.
export function incarne(person) {
  const build = embodied(person)
  return (parent, mat, options) => {
    const { id } = options, body = build(parent, mat, options), { figure: f, legs, root } = body, { waist, chest, skull, limbs } = f, rig = { waist, chest, skull, limbs }
    const attitude = poser(rig), seule = tete(f), state = { facing: 0, turn: 0, grounded: true, strafe: 0, forward: 1, velocity: 0, verticalSpeed: 0, travelled: 0 }
    // From the pivot of the head to the eyes.
    const yeux = [0, f.eye - waist.position.y - skull.position.y, -0.1]
    let horloge = null, fresh = true, walked = 0, on = false, vise = body.eye, regard = body.eye, carried = null, leve = 0
    const lache = () => { carried?.object.removeFromParent(); carried = null }
    // Something laid on the shoulders by somebody else: want.dos, an object.
    let dos = null
    const couvre = (o) => { if (o === dos) return; dos?.removeFromParent(); if ((dos = o)) chest.add(o) }
    function porte(want) {
      if (want.carry === carried) return
      lache()
      carried = want.carry
      if (!carried) return
      const { object, where = 'hand', at = [0, 0, 0], turn: a = [0, 0, 0] } = carried
      ;(where === 'hand' ? limbs[1].wrist : where === 'left' ? limbs[0].wrist : where === 'head' ? skull : chest).add(object)
      object.position.set(...at)
      object.quaternion.setFromEuler(angles.set(...a))
    }
    const self = {
      id, root, rig, figure: f,
      // Height of the eyes as they are now: the lens of a conversation comes down
      // to somebody who sits, and does not tremble with their breath.
      get eye() { return regard },
      pose(s) {
        vivants.set(id, self)
        const want = tenue(id), debut = fresh, sol = root.position.y, libre = !want.name && !want.air
        if (want.frozen && !fresh) return
        if (fresh) { legs.reset(s.yaw); walked = s.stride }
        fresh = false
        // The world gives each role an hour of its own, shifted at random: a body
        // kept for the next round would see it go back, and its eyelids with it.
        horloge = horloge === null ? s.t : horloge + s.dt
        if (!want.cou) seule(null)
        root.rotation.x = root.rotation.z = 0
        // Gestures the workshop does not know are laid here, the others there.
        const mien = s.gesture && ['oui', 'appelle'].includes(s.gesture.name) ? s.gesture : null
        body.pose({
          ...s, t: horloge, calm: true, busy: on || !libre, wince: Math.max(s.wince || 0, 0.72 * (want.clos ?? clos(want.name, want.t ?? horloge, want.k))),
          move() {
            Object.assign(state, { facing: s.yaw, velocity: s.speed, verticalSpeed: s.vertical || 0, travelled: clamp(s.stride - walked), grounded: !want.air })
            walked = s.stride
            legs.animate(s.t, Math.max(1e-4, s.dt), state, 0, s.yaw, s.floor)
            on = attitude.apply(s, want, mien)
            if (want.poing !== undefined) limbs[1].fist = want.poing
            if (want.lift) waist.position.y += want.lift
          },
        })
        if (want.reach) {
          root.updateMatrixWorld()
          for (const r of want.reach) reach(rig, r.hand, r.local ? place.set(...r.local).applyMatrix4(rig[r.space || 'chest'].matrixWorld) : r.point, r.w ?? 1, r.pole)
        }
        // Whoever speaks shows a face, even curled up on a roof.
        leve = mix(leve, champ.actif && champ.parle === root.position ? 1 : 0, 1 - Math.exp(-s.dt * 5))
        if (leve > 0.01) {
          skull.updateWorldMatrix(true, false)
          const e = skull.matrixWorld.elements, p = Math.asin(clamp(-e[9] / (Math.hypot(e[8], e[9], e[10]) || 1), -1, 1))
          skull.rotation.x += leve * clamp(-0.04 - p, 0, 1.05)
        }
        porte(want)
        couvre(want.dos || null)
        if (want.cou) return seule(want.cou)
        if (dehors(root, s.voice)) root.visible = false
        skull.updateWorldMatrix(true, false)
        const h = clamp(tetePos.set(...yeux).applyMatrix4(skull.matrixWorld).y - sol, 0.35, body.eye)
        if (debut || Math.abs(h - vise) > 0.14) vise = body.eye - h < 0.14 ? body.eye : h
        regard = debut ? vise : mix(regard, vise, 1 - Math.exp(-s.dt * 9))
      },
      // Sitting down for a scene of the story, when the workshop knows how.
      sit: body.sit,
      renew() { fresh = true; body.sit?.(null) },
      release() {
        lache()
        couvre(null)
        seule(null)
        if (vivants.get(id) === self) vivants.delete(id)
      },
      dispose: body.dispose,
    }
    return self
  }
}

// Building a face takes time: between two rounds the same bodies are kept, and
// let go once the exam no longer asks for them.
const spare = new Map()
export function kept(build) {
  return (parent, mat, options) => {
    const old = spare.get(options.id)
    let body = old
    if (old) {
      clearTimeout(old.timer)
      spare.delete(options.id)
      parent.add(old.root)
      old.renew()
    } else body = build(parent, mat, options)
    return {
      root: body.root, figure: body.figure, get eye() { return body.eye }, pose: body.pose, sit: body.sit,
      dispose() {
        body.release()
        body.root.removeFromParent()
        spare.get(options.id)?.dispose()
        spare.set(options.id, body)
        body.timer = setTimeout(() => {
          if (spare.get(options.id) !== body) return
          spare.delete(options.id)
          body.dispose()
        }, 9000)
      },
    }
  }
}
