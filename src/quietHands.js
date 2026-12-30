import { Batch, V, FACE_INK, CLOTH, group, mix, sin, cos } from './geo.js'
import { temperament } from './temperament.js'
import { ease } from './strikeMotion.js'

// An open pocket book. Facing the reader, both page blocks angle up from
// the spine. The cover and paper are in a single mesh in the weapon rack.
export function pocketBook(parent, mat) {
  const b = new Batch()
  const book = group(parent)
  const ink = 0x401c29, orange = 0xe94c13, paper = 0xffe6af
  for (const s of [-1, 1]) {
    b.place(0, 0, 0, -s * .58, () => {
      const x = .054 * s
      b.box(x, 0, 0, .11, .153, .006, orange, .0014, CLOTH)
      b.box(x, 0, .009, .103, .145, .012, paper, .0015, CLOTH)
      for (let i = 0; i < 4; i++) {
        b.box(x, .071, .004 + .0028 * i, .10, .002, .0008, 0xb67743, 0, CLOTH)
        b.box(x, .054 - .027*i, .015, .068, .002, .001, ink, 0, FACE_INK)
      }
      b.box(x, -.056, -.003, .108, .018, .001, ink, 0, CLOTH)
      b.box(x, .064, -.003, .108, .004, .001, paper, 0, FACE_INK)
      b.box(x, -.059, -.004, .065, .002, .001, 0xffbb4a, 0, FACE_INK)
      b.ball(x, .012, -.004, .034, .034, .001, paper, FACE_INK, 16)
      const spiral = []
      for (let j = 0; j < 26; j++) {
        const f = j / 25, r = .024 * (1 - .91 * f)
        spiral.push(V(x + r * cos(10 * f), .012 + r * sin(10 * f), -.006))
      }
      b.pipe(spiral, .0034, 0xbd201e, FACE_INK, 5)
    })
  }
  b.box(0, 0, -.002, .014, .155, .009, 0x963119, .002, CLOTH)
  b.box(.013, -.088, .008, .011, .046, .003, 0xbf1624, 0, CLOTH)
  b.mesh(book, mat)
  book.visible = false
  return book
}

// Positions in chest space, with the wrist tilted independently of
// the fingers. Leave the low, loose arm from locomotion on other styles.
export function idleHand(p, key, time, rest, book, rig) {
  // Match a free hand to the pace of its owner's gestures even when
  // the other arm is occupied by a drawn weapon.
  const profile = temperament(key)
  const t = time * (profile?.tempo ?? 1)
  const breath = sin(2.1 * t + (profile?.tilt ?? 0) * 13)
  const beat = Math.max(0, cos(.69 * t + 1.24 + .28 * sin(.54 * t))) ** 5
  let pose
  switch (key) {
    case 'kakashi': {
      const read = ease(.43, .95, rest)
      const high = .372 - .071 * beat + .005 * breath
      pose = [-.175, high, -.351, .64 + .039 * beat, .22, .51, 0]
      book.visible = read > .003
      book.scale.setScalar(Math.max(.001, read))
      book.rotation.set(-.54 + .08 * beat, -.19, -.105 + .025 * breath)
      // Displacement from the wrist to the gutter, in chest space.
      book.position.set(.079, .091, -.098).multiplyScalar(read)
      // Read over the top of the mask. Briefly look up at the opponent.
      const gaze = read * (1 - .86 * beat)
      const head = rig.skull.rotation
      head.x = mix(head.x, -.403 - .024 * breath, gaze)
      head.y = mix(head.y, .208 + .034 * sin(2.64 * t), gaze)
      head.z = mix(head.z, -.052, gaze)
      break
    }
    case 'itachi':
      pose = [-.028, .316 + .089 * beat, -.244, .92 + .32 * beat, -.44, .31, ease(.12, .87, beat)]
      break
    case 'gaara':
      pose = [-.201 + .082 * beat, .27 + .092 * beat, -.292, .49 + .47 * beat, .58, .51 + .37 * beat, 0]
      break
    case 'sasuke':
      pose = [-.245, .052 + .008 * breath, -.152 - .017 * beat, -.78, -.33, .57, 0]
      break
    case 'madara':
      pose = [-.239, .089 + .03 * beat, -.162, -.46, -.19, .34 - .23 * beat, 0]
      break
    case 'minato':
      pose = [-.195 + .095 * beat, .152 + .244 * beat, -.254 - .053 * beat, -.26 + 1.39 * beat, -.23, .64, ease(.37,.95,beat)]
      break
    case 'shikamaru':
      pose = [-.147 + .089 * beat, .346 + .13 * beat, -.203, 1.18, -.4, .44, 0]
      break
    default:
      return false
  }
  const [x,y,z,pitch,roll,open,sign] = pose
  p.x = mix(p.x, x, rest)
  p.y = mix(p.y, y + .009 * breath, rest)
  p.z = mix(p.z, z, rest)
  p.pitch = mix(p.pitch, pitch, rest)
  p.roll = mix(p.roll, roll, rest)
  p.open = mix(p.open, open, rest)
  p.sign = mix(p.sign, sign, rest)
  return true
}
