import { doorway } from './doorways.js'
import {
  V,
  array,
  tint,
  rand,
  pick,
  max,
  min,
  sin,
  cos,
  PI,
  TAU,
  STONE,
  GOLD,
  WOOD,
  CLOTH,
  METAL,
  GLASS,
  CLIFF,
  LIGHT,
  WATER,
} from './geo.js'
import { moss, sides, ink, gold, wood } from './landmarkKit.js'

import { ivory, bronze } from './stoneWorkshop.js'
const clay = 0xbe6538,
  wall = 0xd38c5c,
  limestone = 0xe6b77c,
  umber = 0x5d3527,
  red = 0x9b3223,
  shutter = 0x356662
const palette = [0xbb6940, 0xcc7740, 0xc17b4d, 0xc9884d, 0xbd6b37, 0xad6644, 0xd18c52]
// Carve openings into the same rings as the escarpment. Connecting the
// outer cell to the lip, then to the reveal, leaves a true recessed sill.
function rockTown(S) {
  const { b, box, post, disc, medallion } = S
  function basin(x, z, y, r, floors, options = {}) {
    const {
      angle = 0,
      fine = false,
      official = false,
      bare = false,
      col = pick(palette),
      taper = 0.245,
      entry = true,
    } = options
    const slots = options.slots || max(7, Math.round((TAU * r) / (fine ? 4.1 : 4.7)))
    const arc = TAU / slots,
      high = official ? 5.83 : fine ? 4.44 : 4.147,
      H = high * floors
    const a0 = rand(-PI, PI),
      fissures = rand(0.08, 0.14),
      lip = rand(0.023, 0.055)
    // Keep the bases fixed. Each upper storey steps back by a different
    // amount as the old quarter climbs from the street into the rock.
    const parcel = Math.abs(Math.floor(x * 19.41 + z * 2.9 + y * 17)) % 6
    const girth = (f) => {
      if (official) return r * (1 - taper * f - 0.038 * sin(f * PI))
      const neck = [0.077, 0.014, 0.134, 0.061, 0.113, 0.046][parcel]
      // Keep the coping above the outer gallery on walkable townhouses.
      // A deep setback here traps the camera under the balcony when landing.
      const taperScale = [1.16, 0.71, 0.955, 1.27, 0.654, 0.439][parcel]
      const fall = taper * (fine && !bare ? min(0.854, taperScale) : taperScale)
      return r * (1 - fall * f - neck * sin(f * PI))
    }
    const shift = official ? 0 : rand(-0.073, 0.073) * r * (parcel === 2 || parcel === 0 ? 1.65 : 1)
    const color = tint(
      official ? col : [0xad5834, col, 0xd99760, 0xac583a, col, 0xe3aa6a][parcel],
      rand(0.945, 1.043),
    )
    const at = (u, v, d = 0) => {
      let a = u * arc,
        f = v / floors
      const natural = official ? 0.36 : parcel === 2 ? 1.258 : parcel === 1 ? 0.57 : 1
      const warp =
        natural *
        (0.044 * sin(3 * a + a0) +
          (0.023 + 0.1 * fissures) * cos(5 * a - 1.6 * a0) +
          lip * cos(v * 0.91 + 2 * a))
      let radius = girth(f) * (1 + warp) + d
      return V(radius * sin(a) + shift * f, v * high, radius * cos(a))
    }
    // Hash the parcel and a local feature index. Adding a shutter must
    // never advance the sequence used to position all the other basins.
    const seed = 13.471 * x + 61.388 * z + 7.13 * y
    function choice(k) {
      const value = sin(seed + 17.383 * k) * 19264.493
      return value - Math.floor(value)
    }
    const patina = [0x34716e, 0x23505b, 0x8e3721, 0x684031, 0x7d2821, 0x517672][Math.floor(choice(3) * 6)]
    const chalk = [0xe9b479, 0xe6ca96, 0xf0c07c, 0xd99054][Math.floor(choice(9) * 4)]
    const exposed = Math.abs(x) < 74 && z > -82
    const frontRow = Math.abs(x) < 32 && z > -36
    const quality = fine || frontRow || official
    const roofType = Math.floor(choice(6) * 5)
    const world = (X, Z) => [x + X * cos(angle) + Z * sin(angle), z + Z * cos(angle) - X * sin(angle)]
    function obstacle(X, Z, radius, height) {
      const [cx, cz] = world(X, Z)
      disc(cx, cz, Math.max(0.09, radius - 0.146), y + height)
    }
    function surface() {
      // Sample the coping and each outward-sloping storey. Ranges are
      // measured from that storey's own centre, which shifts as it rises.
      const count = slots * 2
      const rings = array(floors + 1, (j) => {
        const offset = j === floors ? 0.412 : j === 0 ? 0.146 : 0.105
        const localX = shift * (j / floors)
        const range = array(count, (i) => {
          const p = at((i - 1) / 2, j, offset)
          return Math.hypot(p.x - localX, p.z)
        })
        return { localX, range }
      })
      const outer = Math.max(...rings.map((o) => Math.abs(o.localX) + Math.max(...o.range))) + 0.267
      disc(x, z, outer, y + H + 0.219)
      S.solids.at(-1).surface = (px, pz) => {
        const X = (px - x) * cos(angle) - (pz - z) * sin(angle)
        const Z = (px - x) * sin(angle) + (pz - z) * cos(angle)
        for (let j = floors; j >= 0; j--) {
          const { localX, range } = rings[j]
          const u = X - localX,
            distance = Math.hypot(u, Z)
          const slot = 1 + count + (count * Math.atan2(u, Z)) / TAU,
            i = Math.floor(slot)
          const R = range[i % count] * (1 - slot + i) + range[(i + 1) % count] * (slot - i)
          if (distance > R + (j === floors ? 0.031 : 0.187)) continue
          if (j === floors) return y + H + (distance > R - 0.761 ? 0.219 : 0)
          // Once off the coping, the wall beneath is always narrower
          // than the footprint at ground level.
          return y + j * high + (j === 0 ? 0.971 : 0)
        }
        return 0
      }
    }
    function planters(pos, size, key) {
      const p = pos
      b.lathe(
        p.x,
        p.y,
        p.z,
        [
          [0, size * 0.724],
          [0.94 * size, size],
          [1.113 * size, 0.907 * size],
        ],
        (i, j) => (j === 1 ? chalk : patina),
        14,
        7,
      )
      for (let j = 0; j < 12; j++) {
        const a = 2.4 * j,
          reach = size * (0.489 + 0.918 * choice(key + j)),
          h = size * (1.182 + 1.93 * choice(key - j))
        const foot = V(p.x, p.y + size, p.z)
        const mid = foot.clone().add(V(0.631 * reach * sin(a), h * 0.819, 0.631 * reach * cos(a)))
        const width = V(size * 0.245 * cos(a), 0, -size * 0.245 * sin(a))
        const tip = foot.clone().add(V(reach * sin(a), h, reach * cos(a)))
        const c = tint(j % 3 ? 0x6a913b : 0x699043, 0.694 + 0.612 * choice(key + 7 * j))
        b.tri(foot, mid.clone().sub(width), tip, c, 18)
        b.tri(foot, tip, mid.clone().add(width), tint(c, 0.835), 18)
      }
    }
    function shutters(i, j, width, bottom, spring, value) {
      // Folding screens turn away from the wall. Their hinge, rails and
      // slats follow the true taper of the carved facade.
      for (let s of sides) {
        const edge = i + s * (width + 0.042)
        const outside = (t, v, d = 0) =>
          at(
            edge + s * t * 0.148,
            j + bottom + (spring - bottom) * v,
            0.116 + t * (0.171 + 0.392 * value) + d,
          )
        const panel = (low, top, color, d = 0) =>
          b.face(outside(0, low, d), outside(1, low, d), outside(1, top, d), outside(0, top, d), color, WOOD)
        panel(0, 1, patina)
        if (!bare) {
          for (let t of [0, 1])
            b.face(outside(t, 0), outside(t, 1), outside(t, 1, -0.078), outside(t, 0, -0.078), umber, WOOD)
          for (let t of [0, 0.912]) panel(t, t + 0.088, wood, 0.023)
          if (quality)
            for (let k = 1; k < 7; k++)
              panel(k * 0.123 + 0.018, k * 0.123 + 0.081, tint(patina, 1.396), 0.031)
        } else panel(0.188, 0.276, chalk, 0.018)
      }
    }
    function awning(i, j, width, value) {
      const reach = 0.894 + 0.632 * value
      const edge = (u, t) =>
        at(i + u * (width + 0.113), j + 0.917 - 0.118 * t + 0.014 * u * u, t * reach + 0.112)
      const n = quality ? 8 : 4
      for (let k = 0; k < n; k++) {
        const u = (k * 2) / n - 1,
          v = ((k + 1) * 2) / n - 1
        const c = k % 3 === 0 ? ivory : patina
        const p = edge(u, 1),
          q = edge(v, 1)
        b.face(edge(u, 0), edge(v, 0), q, p, c, CLOTH)
        b.face(p, q, q.clone().add(V(0, -0.191, 0)), p.clone().add(V(0, -0.194, 0)), c, CLOTH)
      }
      if (quality)
        for (let q of sides)
          b.pipe([at(i + q * (width + 0.113), j + 0.592), edge(q, 1)], 0.057, wood, WOOD, 4)
    }
    function laundry(anchor, other, key) {
      const sag = 0.211 + 0.268 * choice(key + 13)
      const path = (t) =>
        anchor
          .clone()
          .lerp(other, t)
          .add(V(0, -sag * sin(PI * t), 0.091 * sin(TAU * t)))
      const dir = other.clone().sub(anchor).normalize()
      const drift = V(dir.z, 0, -dir.x)
      b.pipe(
        array(11, (i) => path(i * 0.1)),
        0.029,
        wood,
        WOOD,
        4,
      )
      for (let k = 0; k < 5; k++) {
        if (choice(key + k) < 0.157) continue
        const center = (k + 0.5) / 5
        const h = 0.456 + 0.861 * choice(key - k)
        const c = [patina, chalk, ivory, red, 0x697367][Math.floor(choice(key - 13 * k) * 5)]
        const cloth = array(3, (j) =>
          array(5, (i) => {
            const t = j / 2
            return path(center + (i - 2) * 0.037)
              .addScaledVector(drift, 0.11 * t * sin(i * 2.514 + k) + 0.113 * t * t)
              .add(V(0.102 * t, -h * t + 0.062 * t * sin(i * 2.311), 0.138 * t))
          }),
        )
        b.skin(
          cloth,
          (i, j) => (i === 1 && k % 2 ? chalk : tint(c, 0.937 + 0.099 * cos(i * 3.1))),
          CLOTH,
          true,
          false,
        )
      }
    }
    // Keep windows off the coping. Low galleries follow the terrace rim,
    // crown workshops turn away from the street towards the inner courtyard.
    const loftWidth = [0.499, 0.532, 0.413, 0.63, 0.508][roofType]
    const loftX = roofType === 2 ? -0.21 : roofType === 0 ? 0.139 : roofType === 1 ? 0.121 : 0
    const loftZ = roofType === 4 ? -0.163 : roofType === 1 ? -0.115 : 0
    const vents = roofType === 2 ? [0] : roofType === 3 ? [-1, 0, 1] : roofType === 0 ? [1] : sides
    function loftRoom(k, height) {
      const size = k * loftWidth
      const X = shift + k * loftX,
        Z = k * loftZ
      obstacle(X, Z, size, H + height + 0.287)
      b.place(X, H, Z, 0, () => {
        const rim =
          roofType === 1 ? patina : roofType === 0 ? red : roofType === 4 ? umber : tint(color, 0.713)
        const n = roofType === 3 ? 10 : roofType === 2 ? 7 : 9
        b.lathe(
          0,
          0,
          0,
          [
            [0, size * 1.07],
            [height * 0.17, size],
            [height - 0.16, size * 0.94],
            [height - 0.053, size + 0.24],
            [height + 0.157, size + 0.233],
            [height + 0.28, size],
          ],
          (i, j) =>
            j === 0
              ? tint(rim, 0.793)
              : j === 1
                ? roofType === 1
                  ? chalk
                  : color
                : j === 2
                  ? limestone
                  : j === 3
                    ? rim
                    : chalk,
          STONE,
          n,
          null,
          false,
          -PI / n,
        )
        for (let i = 0; i < n; i++) {
          const a = (i * TAU) / n
          b.place(0, 0, 0, a, () => {
            const z = 0.981 * size * cos(PI / n),
              w = 1.48 * size * sin(PI / n)
            S.face(0, height * 0.526, z + 0.028, w, height * 0.448, umber, WOOD)
            S.face(
              0,
              height * 0.536,
              z + 0.062,
              w * 0.856,
              height * 0.341,
              choice(i + 3) < 0.311 ? 0xf3bf76 : 0x364856,
              GLASS,
            )
            if (quality) S.face(0, height * 0.526, z + 0.077, 0.081, height * 0.517, wood, WOOD)
          })
        }
        for (const s of vents) {
          const x = s * size * 0.586,
            h = roofType === 2 ? 2.54 : s === -1 ? 1.84 : 1.357
          const d = roofType === 2 ? 0.479 : 0.276
          obstacle(X + x, Z, d, H + height + h)
          b.lathe(
            x,
            height + 0.19,
            0,
            [
              [0, d * 1.371],
              [h - 0.51, d * 0.83],
              [h - 0.396, d * 1.3],
              [h - 0.204, d * 1.23],
            ],
            (i, j) => (j === 1 ? chalk : j === 2 ? rim : j === 3 ? umber : roofType === 2 ? clay : 0x806253),
            roofType === 2 ? CLIFF : METAL,
            7,
            null,
            false,
          )
        }
      })
    }
    function roofGarden(k, height) {
      const loft = !bare && floors > 1
      // The drum and its flues are playable surfaces. Keep all other
      // terrace work back from the lip where the player takes off.
      if (loft) loftRoom(k, height)
      const canopy = roofType === 1 || roofType === 4
      if (canopy) {
        const wide = k * (loft ? 0.552 : 0.68),
          z = k * (loft ? 0.733 : 0.193),
          d = k * (loft ? 0.166 : 0.486)
        const point = (u, t) =>
          V(shift + wide * u, H + 2.344 + 0.267 * t + 0.529 * u * u + 0.183 * sin(u * 8.6), z + d * t)
        const lanes = quality ? 14 : 7
        const rows = array(3, (i) => array(lanes + 1, (j) => point((2 * j) / lanes - 1, i - 1)))
        b.skin(rows, (i, j) => (i % 3 === 0 ? ivory : patina), CLOTH, true, false)
        for (let s of sides) {
          for (let t of sides) {
            const corner = point(s, t)
            post(corner.x, H, corner.z, corner.y - H + 0.088, 0.081, wood, WOOD, 4)
          }
          b.pipe([point(s, -1), point(s, 1)], 0.079, umber, WOOD, 4)
        }
        if (!bare) laundry(point(-1, 1), point(1, 1), 577)
      } else if (!bare || exposed) {
        const u = choice(159) * 2
        let a = at(-1.16 + u, floors, -0.668),
          p = at(1.16 + u, floors, -0.658)
        for (let q of [a, p]) post(q.x, H, q.z, 2.447, 0.066, wood, WOOD, 5)
        if (!bare) laundry(a.add(V(0, 2.254, 0)), p.add(V(0, 2.301, 0)), 499)
        else b.pipe([a.add(V(0, 2.182, 0)), p.add(V(0, 2.181, 0))], 0.051, wood, WOOD, 4)
      }
      if (bare && (roofType === 0 || roofType === 3)) {
        const d = k * (roofType === 3 ? 0.411 : 0.282)
        b.lathe(
          shift - 0.241,
          H,
          0.231,
          [
            [0, d * 1.21],
            [1.27, d * 0.91],
            [1.617, d * 0.86],
            [1.917, d],
          ],
          roofType === 0 ? clay : limestone,
          STONE,
          9,
        )
        post(shift - 0.241, H + 1.827, 0.231, 0.243, d + 0.157, patina, 14, 9)
        obstacle(shift - 0.241, 0.231, d + 0.157, H + 2.07)
      }
      if (!bare) {
        const n = quality ? 4 : 2
        for (let i = 0; i < n; i++) {
          const a = i * 0.341 + 1.011 + choice(317)
          planters(
            V(shift + k * 0.767 * sin(a), H, k * 0.767 * cos(a)),
            0.298 + 0.231 * choice(i),
            713 + i * 29,
          )
        }
      }
    }
    function belt(v, offsets, c, m = CLIFF, segments = slots * 2) {
      b.skin(
        offsets.map(([Y, D]) =>
          array(segments, (i) => at(slots * (i / segments - 0.5 / slots), v + Y / high, D)),
        ),
        c,
        m,
        false,
      )
    }
    function relief(i, j, mode) {
      const n = fine && cos(arc * i) > -0.115 ? 6 : !quality && cos(arc * i) < -0.144 ? 3 : 4
      const value = choice(19 * i + 131 * j + 221)
      const glowTint = [0x3e5a67, 0x59716c, 0x41586a, 0x68827c, 0x864523][
        Math.floor(choice(3 * i + 22 * j) * 5)
      ]
      const front = cos(arc * i) > 0.053
      const bevel = official
        ? limestone
        : value < 0.187
          ? tint(chalk, 0.817)
          : value < 0.516
            ? patina
            : tint(col, 0.763)
      const bottom = mode === 'door' ? 0.032 : rand(0.191, 0.289),
        spring = mode === 'door' ? 0.574 : 0.613
      const arch =
        mode === 'slot'
          ? 0.06
          : mode === 'door'
            ? 0.248
            : parcel === 1
              ? 0.032
              : parcel === 3
                ? 0.237
                : 0.084 + 0.141 * choice(j * 3 + 13)
      const width =
        mode === 'door'
          ? 0.297
          : mode === 'slot'
            ? 0.175
            : rand(0.194, 0.311) * [0.943, 1.133, 0.868, 1.027, 1.087, 0.798][parcel]
      const depth = fine ? 0.42 : 0.262
      const stone = official
        ? color
        : j === floors - 1 && (parcel === 0 || parcel === 4)
          ? chalk
          : j === 0 && parcel === 1
            ? tint(umber, 1.193)
            : j === 1 && parcel === 5
              ? 0xb47147
              : j === floors - 2 && parcel === 2
                ? 0xa65737
                : color
      const surface = tint(stone, rand(0.971, 1.034) * (1.032 + 0.136 * cos(j * 0.72 + a0 * 3)))
      if (bare) {
        const archRing = (w, b, t, u) => [
          at(i - w, j + b),
          at(i - w, j + t),
          at(i - u, j + t + arch * 0.823),
          at(i + u, j + t + arch * 0.823),
          at(i + w, j + t),
          at(i + w, j + b),
        ]
        const points = archRing(width, bottom, spring, width * 0.62)
        const outline = archRing(0.5, 0, 1 - arch * 0.823, 0.5)
        b.skin([points, outline], surface, STONE, false)
        const glass = rand() < 0.226 ? 0xf3b670 : glowTint
        const pane = (l, v, r, t, c, m = WOOD, depth = -0.092) =>
          b.face(
            at(i + l * width, j + v, depth),
            at(i + r * width, j + v, depth),
            at(i + r * width, j + t, depth),
            at(i + l * width, j + t, depth),
            c,
            m,
          )
        const inside = points.map((p) => p.clone().add(V(-0.163 * sin(arc * i), 0, -0.163 * cos(arc * i))))
        if (front || (exposed && cos(arc * i) > -0.681)) {
          b.skin([inside, points], tint(bevel, 0.89), STONE, false)
          b.face(inside[0], inside[5], inside[4], inside[1], glass, GLASS)
          b.face(inside[1], inside[4], inside[3], inside[2], value < 0.43 ? glass : patina, 14)
          pane(-0.063, bottom, 0.063, spring, wood)
          pane(-1, spring - 0.053, 1, spring + 0.011, wood)
          if (value < 0.326) shutters(i, j, width, bottom, spring, value)
          else if (value > 0.871 && exposed) awning(i, j, width, value)
        } else {
          b.face(points[0], points[5], points[4], points[1], glass, GLASS)
          b.face(points[1], points[4], points[3], points[2], patina, WOOD)
        }
        b.face(
          at(i - width - 0.096, j + bottom - 0.032, 0.086),
          at(i + width + 0.096, j + bottom - 0.032, 0.086),
          at(i + width + 0.096, j + bottom, 0.086),
          at(i - width - 0.096, j + bottom, 0.086),
          limestone,
          CLIFF,
        )
        return
      }
      const rectangle = [at(i - 0.5, j), ...array(n + 1, (q) => at(i + q / n - 0.5, j + 1)), at(i + 0.5, j)]
      const archPoints = (dw, ds, d) => {
        let w = width + dw
        return [
          at(i - w, j + bottom - ds, d),
          ...array(n + 1, (q) =>
            at(
              i - w * cos((q * PI) / n),
              j + spring + (arch + ds) * sin((q * PI) / n) ** (parcel === 3 && !official ? 2.71 : 1),
              d,
            ),
          ),
          at(i + w, j + bottom - ds, d),
        ]
      }
      const edge = archPoints(0.033, 0.034, 0),
        reveal = archPoints(0, 0, -0.093),
        inside = archPoints(-0.004, 0.003, -depth)
      b.skin([edge, rectangle], surface, STONE, false)
      if (front || official) {
        b.skin([reveal, edge], bevel, STONE, false)
        b.skin([inside, reveal], tint(col, 0.57), CLIFF, false)
      } else b.skin([inside, edge], bevel, STONE, false)
      if (front || official) {
        const trim = archPoints(0.051, 0.052, 0.082)
        b.skin([edge, trim], value < 0.341 ? chalk : bevel, 14, false)
        if (!official) {
          if (value < 0.31 && mode !== 'door') shutters(i, j, width, bottom, spring, value)
          if ((value > 0.883 || (mode === 'door' && frontRow)) && j !== floors - 1) awning(i, j, width, value)
        }
      }
      const inner = at(i, j + 0.483, -depth - 0.092)
      const woodDoor = mode === 'door',
        glow = rand() < 0.239
      const dark = glow ? 0xbc7842 : value > 0.688 ? patina : 0x493729
      for (let q = 0; q < inside.length; q++)
        b.tri(inner, inside[q], inside[(q + 1) % inside.length], dark, WOOD)
      const pane = (u1, v1, u2, v2, c, m = WOOD, offset = 0.032) => {
        const pt = (u, v) => at(i + u * width, j + v, -depth + offset)
        b.face(pt(u1, v1), pt(u2, v1), pt(u2, v2), pt(u1, v2), c, m)
      }
      pane(
        -0.984,
        bottom,
        0.984,
        spring,
        woodDoor ? umber : glow ? 0xf4bc75 : glowTint,
        woodDoor ? WOOD : GLASS,
      )
      const beamColor = woodDoor ? tint(col, 0.71) : value > 0.561 ? tint(chalk, 0.76) : umber
      pane(-1, spring - 0.026, 1, spring + 0.011, beamColor, WOOD, 0.077)
      if (front || quality) {
        pane(-0.052, bottom, 0.052, spring, beamColor, WOOD, 0.071)
        if (fine) {
          for (let q of sides) {
            pane(0.607 * q, bottom, 0.682 * q, spring, beamColor, WOOD, 0.064)
            if (woodDoor) {
              pane(0.06 * q, 0.216, 0.127 * q, 0.278, gold, GOLD, 0.095)
              pane(0.085 * q, 0.373, 0.84 * q, 0.512, glow ? 0xffab59 : 0x584333, GLASS, 0.073)
            } else if (i % 3 === 0) {
              for (let v = 0; v < 4; v++)
                pane(
                  0.594 * q,
                  bottom + 0.079 * v,
                  0.98 * q,
                  bottom + 0.079 * v + 0.071,
                  shutter,
                  WOOD,
                  0.134,
                )
            }
          }
          pane(-1, 0.451, 1, 0.47, beamColor, WOOD, 0.122)
          if (woodDoor || (official && front)) b.pipe(edge.slice(1, n + 2), 0.107, limestone, CLIFF, 6)
          if (front && quality && !official && !woodDoor && value > 0.41 && value < 0.654) {
            const sill = at(i, j + bottom - 0.036, 0.247)
            b.place(sill.x, sill.y, sill.z, i * arc, () => {
              box(0, 0.01, 0, 1.323, 0.227, 0.467, wood, WOOD)
              planters(V(0, 0.113, 0.063), 0.255, 37 * i + j)
            })
          }
        }
      }
      if (fine || i % 3 === 0) {
        const left = at(i - width * 1.27, j + bottom - 0.032, 0.203),
          right = at(i + width * 1.27, j + bottom - 0.032, 0.203)
        b.pipe([left, right], 0.127, tint(col, 1.179), CLIFF, 5, false)
      }
    }
    function veranda(j, center, extent) {
      const count = extent * 4 + 1,
        y = j + 0.077
      const strip = (d, h) => array(count, (q) => at(center + q * 0.25 - extent / 2, y + h / high, d))
      b.skin(
        [strip(-0.29, 0), strip(1.48, 0), strip(1.48, -0.301), strip(-0.29, -0.302)],
        wood,
        WOOD,
        false,
        false,
      )
      if (!official) {
        const ix = center - extent * 0.356
        const a = at(ix, y, 1.071),
          p = at(ix + 1.191, y, 1.071)
        if (choice(j * 12 + 111) > 0.516) {
          for (let q of [a, p]) post(q.x, q.y, q.z, 2.994, 0.055, wood, WOOD, 5)
          laundry(a.add(V(0, 2.697, 0)), p.add(V(0, 2.837, 0)), j + 101)
        } else {
          for (let l = 0; l < 3; l++)
            planters(
              at(center + extent * 0.338 - 0.195 * l, y + 0.021, 0.755),
              0.279 + 0.136 * choice(l * 7 + j),
              j * 151 + l,
            )
        }
      }
      if (!official && j === floors - 1 && (parcel === 1 || parcel === 4 || parcel === 5)) {
        const high = strip(0.03, 2.958),
          edge = strip(1.626, 2.6)
        b.skin([edge, high], (i) => (i % 4 === 0 ? ivory : patina), CLOTH, false, false)
        b.skin([edge, strip(1.626, 2.31)], (i) => (i % 4 === 0 ? ivory : patina), CLOTH, false, false)
        for (const q of [0, count - 1]) {
          const p = edge[q]
          post(p.x, p.y - 2.61, p.z, 2.723, 0.081, wood, WOOD, 5)
        }
      }
      b.pipe(strip(1.326, 1.016), 0.081, patina, WOOD, 5)
      b.pipe(strip(1.326, 0.371), 0.058, wood, WOOD, 5)
      for (let q = 0; q <= extent * 2; q++) {
        let u = center + q * 0.5 - extent / 2
        const p = at(u, y, 1.326)
        post(p.x, p.y - 0.133, p.z, 1.274, 0.079, umber, WOOD, 6)
        if (q % 2 === 0) b.pipe([at(u, y - 0.31, -0.183), at(u, y - 0.021, 1.43)], 0.141, wood, WOOD, 6)
      }
    }
    b.place(x, y, z, angle, () => {
      const segments = slots * 2
      for (let j = 0; j < floors; j++) {
        for (let i = 0; i < slots; i++) {
          let mode = entry && i === 0 && j === 0 ? 'door' : j === floors - 1 && floors > 3 ? 'slot' : 'window'
          relief(i, j, mode)
        }
        belt(
          j,
          [
            [-0.323, -0.071],
            [-0.186, 0.163],
            [0.041, 0.194],
            [0.112, -0.018],
          ],
          j === 0 ? umber : parcel === 4 ? patina : j % 3 === 1 ? tint(chalk, 0.891) : tint(col, 0.852),
        )
        if (!official && j === floors - 1 && j > 0 && parcel !== 3 && parcel !== 2) {
          const r = parcel === 1 ? 0.687 : 0.474
          belt(
            j,
            [
              [-0.71, 0.033],
              [-0.566, r * 0.81],
              [-0.484, r],
              [-0.281, r],
              [-0.24, 0.037],
            ],
            (i, q) => (q === 2 && (i + parcel) % 4 === 0 ? ivory : q === 2 ? patina : tint(color, 0.86)),
            CLIFF,
          )
        }
        if (!bare && j > 0 && (fine || j % 2 === 0)) {
          const extent = min(
            5,
            Math.round(slots * (official ? 0.267 : [0.236, 0.357, 0.194, 0.27, 0.39, 0.244][parcel])),
          )
          veranda(j, parcel === 1 && !official ? 0 : j % 2 === 0 ? 1 : -1, extent)
          if (official) veranda(j, slots / 2, extent)
        }
      }
      belt(
        0,
        [
          [-0.61, 0.326],
          [-0.056, 0.383],
          [0.139, 0.319],
          [0.219, 0],
        ],
        tint(col, 0.762),
      )
      // An uneven coping made of separately shaded rock beds.
      belt(
        floors,
        [
          [-0.414, -0.104],
          [-0.362, 0.226],
          [-0.172, 0.477],
          [0.121, 0.496],
          [0.219, 0.248],
          [0.219, -0.416],
        ],
        (i, j) =>
          tint(j === 3 && official ? limestone : col, 0.857 + 0.181 * sin(0.2 + 3.717 * i) + 0.052 * j),
      )
      const last = array(segments, (i) => at((i - 1) / 2, floors, -0.318))
      for (let i = 0; i < segments; i++) {
        const q = last[i],
          t = last[(i + 1) % segments]
        b.tri(q, t, V(shift, H, 0), tint(col, 0.986 + 0.031 * sin(11.418 * i)), STONE)
      }
      belt(
        floors,
        [
          [0, -0.325],
          [0.242, -0.336],
        ],
        tint(col, 0.69),
      )
      if (quality && !official && parcel !== 1 && parcel !== 3) {
        // Alternating mineral insets in the sun-facing parapets.
        for (let i = 0; i < slots; i++) {
          const p = (u, v) => at(i + u, floors + v / high, 0.571)
          const ivoryStone = parcel === 0 ? patina : chalk
          b.face(p(-0.48, -0.071), p(0.48, -0.071), p(0.48, 0.023), p(-0.48, 0.023), tint(umber, 0.81), CLIFF)
          for (const s of [-1, 1]) {
            const mark = (u, v) => at(i + u * s, floors + v / high, 0.606)
            b.face(mark(0.08, 0), mark(0.229, -0.163), mark(0.35, 0), mark(0.229, 0.106), ivoryStone, STONE)
          }
        }
      }
      if (official) {
        belt(
          floors,
          [
            [-0.713, 0.033],
            [-0.671, 0.22],
            [-0.498, 0.231],
            [-0.439, 0.08],
          ],
          red,
          14,
        )
        for (let i = 0; i < slots; i++) {
          const p = at(i, floors, 0.071)
          post(p.x, H + 0.168, p.z, 0.667, 0.419, limestone, CLIFF, 6)
          post(p.x, H + 0.76, p.z, 0.134, 0.491, umber, WOOD, 6)
        }
      } else {
        const k = girth(1),
          height = rand(0.93, 2.638) + [0.34, 0.68, 1.94, 0.26, 0.787][roofType]
        roofGarden(k, height)
        if (fine) {
          const p = at(0.016, 0, 0)
          b.place(p.x, 0.057, p.z + 0.321, 0, () => {
            for (let q of sides) {
              S.lantern(q * 1.681, 2.023, 0.197, 0.628, 0xfb8d31)
              box(q * 1.681, 2.671, -0.113, 0.079, 0.084, 0.813, wood, WOOD)
            }
            box(0, 0.176, 0.041, 3.83, 0.347, 1.18, limestone, CLIFF, 0.091)
          })
        }
      }
    })
    if (entry && !bare) {
      const depth = at(0, 0).z + 0.99
      doorway(S.solids, x, z, angle, depth, official ? 'office' : undefined, official ? 'Siège du Tsuchikage' : undefined, y)
    }
    surface()
    return y + H
  }
  function keep() {
    const X = 0,
      Z = -86,
      Y = 13
    basin(X, Z, Y, 17.742, 4, { slots: 23, taper: 0.174, fine: true, official: true, col: 0xc27243 })
    basin(X - 1.63, Z - 2.37, 36.32, 12.715, 2, {
      slots: 16,
      taper: 0.189,
      fine: true,
      official: true,
      col: 0xb96338,
      entry: false,
    })
    basin(X - 3.23, Z - 4.19, 47.98, 7.23, 1, {
      slots: 10,
      taper: 0.22,
      official: true,
      col: 0xdfa26b,
      entry: false,
    })
    // Curved front buttresses flanking the audience hall.
    for (let s of sides) {
      const x = s * 13.97,
        z = Z + 9.34
      basin(x, z, Y, 5.641, s > 0 ? 4 : 5, {
        slots: 9,
        taper: 0.29,
        col: 0xe1a26d,
        angle: s * 0.57,
        entry: false,
      })
      post(x, Y, z, 0.671, 5.917, umber, CLIFF, 15)
      for (let i = 0; i < 3; i++) post(x, 15.11 + i * 2.7, z, 0.194, 5.691 - i * 0.33, red, 14, 16)
      const p = s * 8.985
      b.pipe(
        [V(p, 13, -66.03), V(p, 23.91, -68.26), V(p, 31.42, -71.24), V(p, 38.04, -76.64)],
        [2.841, 2.316, 1.328, 0.093],
        0xa75834,
        CLIFF,
        9,
        false,
      )
      disc(p, -66.19, 2.321, 23.012)
      b.place(p, 13, -63.47, 0, () => {
        const cloth = (u, t) =>
          V(u * 1.524, 18.632 - 15.67 * t + 0.873 * u * u, -4.37 + 4.032 * t + 0.28 * sin(7 * t + u))
        b.skin(
          array(16, (j) => array(7, (i) => cloth(i / 3 - 1, j / 15))),
          (i, j) => (j === 1 || j === 13 ? 0xf7cb69 : red),
          CLOTH,
          true,
          false,
        )
      })
    }
    b.place(0, 13, Z + 17.61, 0, () => {
      b.place(0, 0, 0, 0, () => S.door(2.42, umber, true, true), 1.64)
      const curve = (t) =>
        V(6.983 * cos(PI * t), 3.84 + 4.271 * sin(PI * t), 0.98 * cos(PI * t) * cos(PI * t))
      b.pipe(
        array(23, (i) => curve(i / 22)),
        0.717,
        limestone,
        CLIFF,
        9,
        false,
      )
      for (let s of sides) {
        post(s * 6.993, 0, 0.973, 3.966, 0.744, limestone, CLIFF, 9)
        post(s * 6.993, 0, 0.973, 0.83, 1.093, umber, CLIFF, 9)
        S.lantern(s * 4.418, 4.523, 1.086, 1.291)
      }
      box(0, 6.311, 0.36, 9.21, 0.298, 2.931, umber, WOOD, 0.078)
    })
    b.place(0, 33.48, -68.482, 0, () => {
      b.ball(0, 0, -2.62, 8.52, 8.4, 3.737, 0xbd784b, CLIFF, 24)
      medallion(0, 0, 1.306, 6.574, true)
      for (let j = 0; j < 16; j++) {
        const a = (TAU * j) / 16
        b.place(7.378 * sin(a), 7.378 * cos(a), -0.21, [0, 0, -a], () => {
          box(0, 0, 0, 2.612, 1.683, 2.724, j % 2 ? limestone : 0xc9824d, CLIFF, 0.16)
        })
      }
    })
    for (let j = 0; j < 5; j++) {
      const x = -7.65 + j * 2.51,
        z = -94.18,
        h = rand(2, 7)
      post(x, 53.79, z, h, 0.297, umber, METAL, 8)
      post(x, 53.81 + h, z, 0.339, 0.419, red, METAL, 8)
    }
  }
  return { basin, keep }
}
// The arch opening is real geometry. The springers, spandrel panels,
// radiating voussoirs and wedge-shaped key share a continuous intrados.
function aqueduct(S, x, z, y, length, depth, bays, turn = false, base = 0) {
  const { b, box, hit } = S
  const span = length / bays,
    R = span * 0.43,
    H = y - base,
    cap = H - 1.69,
    foot = max(0.936, cap - 0.93 * R)
  b.place(x, base, z, turn ? PI / 2 : 0, () => {
    for (let i = 0; i <= bays; i++) {
      const X = (i - bays / 2) * span,
        w = span * 0.167
      box(X, cap * 0.49, 0, w, cap * 1.034, depth - 0.39, wall, CLIFF, 0.086)
      box(X, 0.53, 0, w + 0.983, 1.08, depth + 0.719, umber, CLIFF, 0.112)
      box(X, foot, 0, w + 0.77, 0.688, depth + 0.346, limestone, CLIFF, 0.112)
      for (let s of sides) {
        box(X, H + 0.29, s * (depth * 0.5 - 0.243), 0.861, 0.971, 0.784, 0x9e5d38, CLIFF, 0.123)
        box(X, H + 0.876, s * (depth * 0.5 - 0.243), 1.029, 0.251, 0.927, limestone, CLIFF, 0.043)
      }
    }
    for (let i = 0; i < bays; i++) {
      const X = (i + 0.5 - bays / 2) * span
      const point = (a, d, t) => V(X + (R + d) * cos(a), foot + (cap - foot + d) * sin(a), t)
      const n = 17
      b.skin(
        array(n + 1, (j) => [point((PI * j) / n, 0, -depth / 2), point((PI * j) / n, 0, depth / 2)]),
        0x935335,
        CLIFF,
        false,
        false,
      )
      for (let s of sides) {
        const Z = s * (depth * 0.5 - 0.088)
        for (let j = 0; j < n; j++) {
          let a = (j * PI) / n,
            q = ((j + 1) * PI) / n
          const P = point(a, 0, Z),
            Q = point(q, 0, Z)
          b.face(
            P,
            Q,
            V(Q.x, H - 0.372, Z),
            V(P.x, H - 0.372, Z),
            tint(wall, 0.89 + 0.073 * cos(i + j)),
            CLIFF,
          )
          let t = s * (0.5 * depth + 0.072),
            k = j === 8 ? 1.291 : 0.871
          b.skin(
            [0.004 + a, q - 0.004].map((u) => [
              point(u, 0, Z),
              point(u, 0, t),
              point(u, k, t),
              point(u, k, Z),
            ]),
            tint(j === 8 ? limestone : 0xd39861, 0.89 + 0.102 * cos(j * 2.14)),
            CLIFF,
            false,
            false,
          )
        }
      }
      box(X, H - 0.598, 0, span, 0.689, depth + 0.62, 0x72422d, CLIFF, 0.074)
      box(X, H - 0.174, 0, span + 0.01, 0.341, depth + 0.473, 0xcf9864, CLIFF, 0.078)
      for (let s of sides) {
        box(X, H + 0.267, s * (depth * 0.5 - 0.226), span, 0.653, 0.573, wall, CLIFF, 0.071)
        box(X, H + 0.651, s * (depth * 0.5 - 0.226), span, 0.157, 0.673, 0xf1c488, CLIFF, 0.047)
      }
    }
  })
  hit(x, z, turn ? depth / 2 : length / 2, turn ? length / 2 : depth / 2, y)
}
function canyon(S, s, basin) {
  const { ridge, dais, climb } = S
  // Thick sedimentary buttresses and high cave dwellings above the western
  // and eastern roads. The winding side stair opens into a second basin.
  for (let j = 0; j < 7; j++) {
    const x = s * (23.63 * j + 10.47),
      r = rand(16, 25),
      z = -152 + max(0, x * s - 64) * 0.65
    const H = rand(44, 81)
    ridge(x, z, -0.873, H, r, r * 0.79, 0xd18c52, true, 19)
    for (let i = 0; i < 5; i++) {
      const a = rand(-1.27, 1.27),
        w = rand(3.684, 8.094),
        X = x + r * sin(a),
        Z = z + r * 0.7 * cos(a),
        h = H * rand(0.43, 1.18)
      ridge(X, Z, -0.11, h, w, w * 0.96, 0xab7244, true, 11)
    }
    if (j % 2 !== 0 && j < 5) basin(x, z, H, 6.341, 2, { bare: true, entry: false })
  }
  for (let j = 0; j < 9; j++) {
    const x = s * (143.79 + 7 * cos(j * 2.9)),
      r = rand(15, 23),
      z = -74 + j * 22.87,
      h = rand(25, 63)
    ridge(x, z, -0.62, h, r, r * 0.813, 0xbc7549, true, 13)
    for (let q = 0; q < 4; q++) {
      let X = x - s * rand(9, 24),
        Z = z + rand(-9, 9)
      ridge(X, Z, -0.19, h * rand(0.34, 0.979), rand(5, 13), rand(6, 11), 0xc47e4b, true, 10)
    }
    if (j % 2 === 0) basin(x - 9 * s, z, h, 6.741, rand() > 0.5 ? 2 : 1, { bare: true })
  }
  for (let j = 0; j < 5; j++) {
    const x = s * (37.721 + j * 7.38),
      z = -101.99 - j * 4.74,
      H = rand(15.34, 26.61)
    ridge(x, z, -0.452, H, rand(10.47, 12.7), 15.771, 0xcd8754)
    if (j % 2 === 0) basin(x, z, H, 7.831, 3, { bare: true })
  }
  dais(s * 84, -61, 13, 22.94, 0xce8655)
  dais(s * 83, -121, 32.5, 20.18, 0xd7905a)
  basin(s * 96.44, -68.37, 13, 8.46, 4, { fine: true, angle: -s * 0.65 })
  basin(s * 84, -127, 32.5, 8.82, 3, { angle: -s * 0.618 })
  basin(s * 71.73, -121.4, 32.5, 5.614, 2)
  climb(s * 84, -12, 0, 26.826, 13, 6.72, { color: 0xc8814a })
  climb(s * 76, -82, 13, 20.873, 19.5, 6.23, { color: 0xba7241 })
  for (let i = 0; i < 5; i++) {
    const x = s * (74 + sin(i * 1.65)),
      z = -81 - i * 5.69
    ridge(x, z, -0.619, 8.61 + 4.766 * i, 9.23, 5.44, 0xb36a40)
  }
  aqueduct(S, s * 43.578, -61, 13, 41.872, 6.54, 3)
  for (let j = 0; j < 6; j++) {
    let x = s * (107 + sin(j * 3.23) * 6.74),
      z = -32 + j * 21.829,
      r = rand(7.74, 10.36)
    basin(x, z, 0, r, 3 + (j % 3), { angle: (-s * PI) / 2, bare: true })
    const k = x + s * 8.83
    ridge(k, z + rand(-3, 4), -0.62, rand(21, 46), r, r * 0.982, 0xbc7e4c)
  }
}
function oldQuarter(S, s, basin) {
  const { ridge } = S
  const side = s === 1
  for (let j = 0; j < 6; j++) {
    const x = s * (44 + rand(-6.34, 6.71)),
      z = -27.34 + j * 22.14,
      h = rand(6, 19.87)
    const r = rand(9.27, 13.2)
    ridge(x, z, -0.56, h, r, r * 0.972, 0xb76936)
    basin(x, z, h, r * 0.726, 3 + (j % 3), { angle: -s * 1.21, bare: true })
    if (j !== 1) {
      const X = x + s * 17.73,
        Z = z + rand(-7, 7),
        w = rand(4.749, 7.214)
      basin(X, Z, 0, w, 2 + (j % 3), { angle: s * 0.823 })
    }
    for (let i = 0; i < 3; i++) {
      const a = rand(-0.43, 2.61),
        X = x + s * r * sin(a),
        Z = z + r * cos(a)
      ridge(X, Z, -0.49, rand(7, 22), rand(3.76, 6.16), rand(4, 8), 0xcd844d)
    }
  }
  const front = side
    ? [
        [24, -24, 8.71, 5],
        [19.85, 0.85, 8.2, 3],
        [23.81, 21, 9.638, 4],
        [20.41, 43.72, 7.45, 3],
        [24.54, 65.13, 9.74, 4],
        [19.47, 88, 7.69, 2],
      ]
    : [
        [21.07, -20, 7.81, 4],
        [24, -3, 6.01, 5],
        [22.14, 16.47, 9.34, 3],
        [21.5, 37.31, 7.28, 5],
        [25.74, 60.739, 9.79, 4],
        [19.43, 83.8, 7.33, 3],
      ]
  for (let j = 0; j < front.length; j++) {
    let [x, z, r, n] = front[j]
    basin(s * x, z, 0, r, n, { fine: j % 3 !== 0, angle: -s * (1.145 + 0.311 * cos(j * 2.13)), slots: 13 })
    for (let i = 0; i < 2; i++) {
      const X = s * (x + rand(2, 7)),
        Z = z + rand(-1, 1) * r
      ridge(X, Z, -0.54, n * 4 * rand(0.61, 1.31), rand(3.121, 5.741), rand(4, 6), 0xc57345)
    }
    if (j > 0) S.vendor(s * (x - r + 0.112), z - 1.534, 0, (-s * PI) / 2, pick([4, 7, 5, 21, 19, 32, 8, 11]))
  }
}
export function iwa(S) {
  const { climb, dais, flush } = S
  const { basin, keep } = rockTown(S)
  dais(0, -86, 13, 36.4, 0xd99c68)
  keep()
  climb(0, -16, 0, 24, 13, 11.38, { color: 0xd08b53 })
  aqueduct(S, 0, -45.5, 13, 13.21, 11.68, 1, true)
  flush()
  for (let s of sides) {
    canyon(S, s, basin)
    flush()
    oldQuarter(S, s, basin)
    flush()
  }
  redPass(S)
  sunCourt(S)
  for (let s of sides) kilnYard(S, s)
  for (let s of sides) upperBazaars(S, s)
  return { x: 0, z: 68, yaw: 0, pitch: -0.119 }
}
// The old city entrance follows a mineral vein crossing the gorge. The
// stone ribs are offset in depth, revealing cut faces behind the masonry.
function redPass(S) {
  const { b, ridge, medallion } = S,
    Z = 7.61
  const bend = (u, r, z) =>
    V(
      (10.736 + r) * cos(PI * u) + 0.56 * sin(6.32 * u),
      11.27 + (11.836 + r) * sin(PI * u),
      Z + z + 0.42 * sin(11 * u),
    )
  for (let i = 0; i < 27; i++) {
    const k = i === 13 ? 3.96 : 2.529 + 0.72 * cos(i * 2.612)
    for (let s of sides) {
      const d = s * (3.74 + 0.269 * cos(i * 1.561))
      const path = (u) => [
        bend(u - 0.0006, 0, 0),
        bend(u, -0.142, d * 0.827),
        bend(u, 0.17, d),
        bend(u, k, d),
        bend(u, k, d * 0.61),
        bend(u, k, 0),
      ]
      const a = path(i / 27),
        q = path((i + 1) / 27)
      b.skin(
        [a, q],
        tint(i === 13 ? limestone : 0xc98655, 0.914 + 0.115 * sin(i * 1.13)),
        CLIFF,
        false,
        false,
      )
      for (let strip of [a, q])
        for (let f = 1; f < strip.length - 1; f++) b.tri(strip[0], strip[f], strip[f + 1], 0x91512f, CLIFF)
    }
  }
  const profile = array(32, (j) => {
    let t = j / 31
    const x = bend(t, 1.12, -0.33)
    return V(x.x, x.y + 1.714 + 1.178 * sin(17 * t), x.z)
  })
  b.pipe(
    profile,
    array(32, (j) => 3.577 + 0.426 * cos(j * 2.148)),
    0xa96234,
    CLIFF,
    9,
    false,
  )
  for (let s of sides) {
    const x = s * 12.69
    ridge(x, Z, -0.43, 14.61, 4.582, 5.39, wall, true, 13, 0xb06539)
    for (let q = 0; q < 3; q++)
      ridge(x + s * (1.089 + 0.343 * q), Z + 3 * q - 1.785, -0.42, 11 + 4.613 * q, 2.96, 2.57, 0xac6443)
    for (let j = 0; j < 4; j++) {
      const u = s === 1 ? 0.108 + j * 0.055 : 0.892 - j * 0.055
      let p = bend(u, 5.24, 0.107)
      ridge(p.x, p.z, p.y - 4, p.y + rand(0.4, 4.216), 2.21, 3.257, wall, false, 9)
    }
    for (let q = 0; q < 3; q++) {
      let p = bend(s === 1 ? 0.084 + q * 0.029 : 0.916 - q * 0.029, -0.22, 3.489)
      const cloth = (u, t) =>
        V(
          p.x + u * 0.661,
          p.y - (8.64 - q * 1.171) * t + 0.647 * u * u,
          p.z + 0.648 * sin(t * 4.286) - 0.274 * u + 0.14 * sin(t * 8.15 + u),
        )
      b.skin(
        array(16, (j) => array(5, (i) => cloth(i / 2 - 1, j / 15))),
        (i, j) => (j === 12 || j === 1 ? ivory : q % 2 ? 0xa7311e : 0xed9e3b),
        CLOTH,
        true,
        false,
      )
      b.pipe([cloth(-1, 0), cloth(1, 0)], 0.084, wood, WOOD)
    }
    b.ball(12.37 * s, 7.77, Z + 5.87, 2.47, 2.58, 2.028, 0xa35f38, CLIFF, 14)
    medallion(12.37 * s, 7.77, Z + 7.976, 2.099)
  }
  medallion(0, 24.637, Z + 4.22, 2.147)
}
// Radially laid paving with interlocking courses at the public well.
function sunCourt(S) {
  const { b, rail, post, disc } = S,
    z = 38
  post(0, 0.006, z, 0.033, 13.43, 0x985e3d, CLIFF, 66)
  for (let r = 1; r < 10; r++) {
    const w = 1.307,
      n = 6 * r,
      step = TAU / n
    for (let j = 0; j < n; j++) {
      const a = step * (j + 0.45 * (r % 2)) + 0.002,
        q = a + step - 0.004
      const point = (u, k) => V(k * sin(u), 0.049, z + k * cos(u))
      const c = r === 9 || r === 4 ? 0x9f542d : r === 8 && j % 2 ? 0xb5683a : 0xdfa671
      const t = (r - 0.05) * w,
        h = (r + 0.918) * w
      b.face(point(a, t), point(q, t), point(q, h), point(a, h), tint(c, rand(0.87, 1.128)), CLIFF)
    }
  }
  for (let r of [1.32, 5.154, 11.641, 12.989]) rail(0, 0.036, z, r, r, 0.063, red, CLIFF, 60)
  for (let j = 0; j < 12; j++) {
    const a = (TAU * j) / 12,
      P = (r, d) => V(r * sin(a + d), 0.066, z + r * cos(a + d))
    b.tri(P(1.093, -0.247), P(4.846, 0), P(1.094, 0.247), j % 2 ? 0x8e502e : 0xb46537, CLIFF)
  }
  for (let s of sides) {
    const X = s * 8.71
    post(X, 0.06, z, 0.414, 2.439, 0x9d5437, CLIFF, 18)
    post(X, 0.48, z, 0.43, 2.28, 0xca8053, CLIFF, 18)
    post(X, 0.926, z, 0.148, 2.137, 0x4f948b, WATER, 24)
    rail(X, 1.074, z, 2.14, 2.14, 0.176, 0xd39360, CLIFF, 24)
    b.lathe(
      X,
      0.977,
      z,
      [
        [0, 0.641],
        [0.293, 0.668],
        [0.5, 0.416],
        [1.29, 0.214],
        [1.561, 0.611],
        [1.714, 0.688],
        [1.833, 0.321],
      ],
      limestone,
      CLIFF,
      12,
    )
    for (let j = 0; j < 6; j++) {
      let a = (TAU * j) / 6
      b.pipe(
        array(11, (q) =>
          V(
            X + sin(a) * (0.427 + q * 0.098),
            2.69 + 0.043 * q - 0.019 * q * q,
            z + cos(a) * (0.427 + q * 0.098),
          ),
        ),
        0.054,
        0x97e2e8,
        24,
        5,
      )
    }
    disc(X, z, 2.28, 1.23)
  }
}
function kilnYard(S, s) {
  const { b, post, disc, clump, rock } = S
  const pot = (x, z, k, herbs = false) => {
    const c = pick([0x9e4730, 0xc3784e, 0x43676b, 0xb38957])
    b.lathe(
      x,
      0,
      z,
      [
        [0, 0.34 * k],
        [0.24 * k, 0.416 * k],
        [0.59 * k, 0.464 * k],
        [0.8 * k, 0.291 * k],
        [0.919 * k, 0.303 * k],
        [0.939 * k, 0.175 * k],
      ],
      (i, j) => (j === 4 ? limestone : c),
      14,
      9,
    )
    if (herbs) clump(x, z, k * 0.984, k * 0.92, pick([0x708332, 0x556738, 0x647647]))
  }
  for (let j = 0; j < 7; j++) {
    const x = s * (8.61 + rand(0, 1.11)),
      z = [-9, 1, 16, 24, 49, 58, 77][j]
    pot(x, z, rand(1.044, 1.622), true)
    for (let i = 0; i < 3; i++) pot(x + s * rand(0.32, 1.57), z + rand(0.45, 1.27), rand(0.37, 0.911))
    disc(x, z, 0.613, 1.31)
    if (j === 0 || j === 2 || j === 5) {
      const X = x - 0.74 * s,
        Z = z - 2.37
      post(X, 0.014, Z, 4.97, 0.151, wood, WOOD, 8)
      post(X, 0.011, Z, 0.81, 0.28, umber, METAL, 8)
      post(X, 3.687, Z, 0.237, 0.206, bronze, METAL, 8)
      b.ball(X, 4.998, Z, 0.221, 0.319, 0.221, gold, GOLD, 8)
      S.lantern(X, 4.116, Z, 1.032, 0xf5ab45)
      disc(X, Z, 0.185, 4.61)
      const point = (u, t) =>
        V(
          X - 0.585 * s * u + 0.137 * sin(6 * t + u),
          3.214 - 2.51 * t + 0.391 * t * u * u,
          Z + 0.17 * u + 0.169 * cos(4 * t + u) + 0.652,
        )
      b.skin(
        array(15, (q) => array(5, (i) => point((i - 2) * 0.613, q / 14))),
        (i, j) => (j === 2 || j === 11 ? 0xf9cd7d : j % 2 ? red : 0xb13420),
        CLOTH,
        true,
        false,
      )
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = s * rand(6.91, 23),
      z = rand(-36, -16)
    rock(x, z, rand(0.421, 2.94), pick(palette), 0, true)
    clump(x + 0.29, z + 1.621, rand(0.496, 1.194), 0.028, 0x86803b)
  }
  // Low kilns and their ventilated crowns along the clay workers' lane.
  for (let i = 0; i < 5; i++) {
    const x = s * (91.01 + 6.151 * cos(1.863 * i)),
      z = 5 + i * 13.53
    b.lathe(
      x,
      0,
      z,
      [
        [0, 3.29],
        [1.819, 3.216],
        [3.417, 2.67],
        [4.859, 0.92],
        [6.341, 0.619],
        [6.64, 0.734],
      ],
      rand() > 0.5 ? clay : wall,
      CLIFF,
      16,
    )
    post(x, 1.39, z, 0.276, 3.294, umber, METAL, 16)
    post(x, 3.18, z, 0.212, 2.811, umber, METAL, 16)
    post(x, 6.64, z, 0.224, 0.695, umber, METAL, 14)
    disc(x, z, 3.218, 5.517)
    b.place(x, 0, z + 3.298, 0, () => {
      b.ball(0, 1.024, -0.319, 1.074, 1.261, 0.361, 0x431d11, CLIFF, 12)
      b.ball(0, 0.521, 0.048, 0.812, 0.227, 0.232, 0xe74113, LIGHT, 10)
      b.pipe(
        array(17, (q) => V(1.137 * cos((PI * q) / 16), 0.987 + 1.419 * sin((PI * q) / 16), -0.031)),
        0.191,
        0xb56545,
        CLIFF,
        6,
      )
    })
  }
}
// Quarter of the potters, overlooking the arched causeways. Baked clay
// shades are tensioned from the cliff to the heads of a bamboo frame.
function upperBazaars(S, s) {
  const { b, box, post, beam, disc, hit, rock, clump } = S
  function clothHall(x, y, z, c) {
    const X = 6,
      D = 3.71
    const fabric = (u, t) =>
      V(
        u * X,
        4.27 - 0.746 * (1 - u * u) - 0.862 * (1 - t * t) + 0.243 * u * t,
        0.133 * sin(u * 6.28) + t * D,
      )
    b.place(x, y, z, 0, () => {
      b.skin(
        array(15, (j) => array(31, (i) => fabric(i / 15 - 1, j / 7 - 1))),
        (i, j) => (i % 5 === 0 ? limestone : c),
        CLOTH,
        true,
        false,
      )
      for (let q of sides) {
        for (let d of sides) {
          const p = fabric(q, d)
          post(p.x, 0, p.z, p.y + 0.431, 0.128, wood)
          post(p.x, p.y + 0.178, p.z, 0.307, 0.163, bronze, METAL)
          post(p.x, 0, p.z, 0.587, 0.261, umber, METAL)
        }
        const line = array(23, (j) => fabric(q, (2 * j) / 22 - 1))
        b.pipe(line, 0.078, wood, WOOD)
        b.pipe(
          array(21, (i) => fabric(i / 10 - 1, q)),
          0.072,
          wood,
          WOOD,
        )
        for (let i = 0; i < 8; i++) {
          const point = (v) => fabric((i + v) * 0.25 - 1, q)
          const a = point(0),
            d = point(1),
            p = point(0.5)
          b.tri(a, p.add(V(0, -0.485, 0.073 * q)), d, c, CLOTH)
        }
      }
      for (let j = 0; j < 3; j++) {
        const X = 3.531 * (j - 1)
        box(X, 0.355, -0.31, 3.376, 0.71, 2.104, wood, WOOD, 0.077)
        box(X, 0.826, -0.31, 3.484, 0.284, 2.19, 0xa76e37, WOOD, 0.043)
        for (let i = 0; i < 7; i++) {
          const h = rand(0.612, 1.08),
            w = rand(0.228, 0.352)
          b.lathe(
            X + ((i % 4) - 1.5) * 0.81,
            0.936,
            i < 4 ? -0.74 : 0.104,
            [
              [0, w * 0.811],
              [h * 0.46, w],
              [h * 0.68, w * 0.851],
              [h * 0.82, w * 0.44],
              [h, w * 0.538],
            ],
            pick([red, 0x59716a, clay, limestone, umber]),
            14,
            8,
          )
        }
      }
    })
    for (let q of sides) for (let d of sides) disc(x + q * X, z + d * D, 0.187, y + 4.37)
    hit(x, z - 0.34, 5.24, 1.153, y + 0.925)
  }
  clothHall(93.5 * s, 13, -50.76, s > 0 ? red : shutter)
  clothHall(68.05 * s, 13, -67.976, s > 0 ? shutter : clay)
  const x = 18.41 * s,
    z = -70.969
  for (let j = 0; j < 4; j++) {
    const X = x + 3.89 * j * s,
      Z = z - 1.1 * j
    post(X, 13, Z, 0.458, 1.45, umber, CLIFF, 14)
    post(X, 13.427, Z, 0.251, 1.161, 0xbb7e44, CLIFF, 14)
    post(X, 13.642, Z, 0.261, 0.944, moss, CLIFF, 14)
    clump(X, Z, 1.614, 13.874, 0x9d913c)
    disc(X, Z, 1.15, 13.696)
    if (j === 0) S.tree(X, Z, 8.314, 13.89, false, false)
  }
  // Tall standards mark each landing at the top of the aqueduct.
  for (let X of [29 * s, 58 * s]) {
    for (let d of sides) {
      const z = -61 + 3.113 * d
      post(X, 13, z, 6.52, 0.118, wood, WOOD, 8)
      post(X, 13, z, 0.832, 0.283, umber, CLIFF, 8)
      post(X, 19.37, z, 0.341, 0.174, gold, GOLD, 8)
      beam([X - 1, 19, z], [X + 1, 19, z], 0.086, wood, WOOD)
      b.skin(
        array(15, (j) =>
          array(7, (i) => {
            let u = i / 3 - 1,
              t = j / 14
            return V(
              X + u * 0.863 + 0.52 * t * t,
              18.947 - 4.42 * t + 0.47 * t * u * u,
              z + 0.51 * t * sin(t * 5 + u * 0.68),
            )
          }),
        ),
        (i, j) => (j === 12 || j === 2 ? ivory : red),
        CLOTH,
        true,
        false,
      )
      disc(X, z, 0.153, 19.71)
    }
  }
  for (let j = 0; j < 34; j++) {
    let x = s * rand(6.76, 12.41),
      z = rand(16, 87)
    if (Math.abs(x) < 8.6 && z < 29) continue
    clump(x, z, rand(0.243, 0.668), 0.03, pick([0x868049, 0x737445, 0xa8944b]))
  }
  for (let j = 0; j < 78; j++) {
    let x = s * rand(16, 107),
      z = rand(88, 125)
    if (Math.abs(x) > 72 || z < 93) {
      rock(x, z, rand(0.36, 1.32), pick(palette), 0, true)
      clump(x + 0.31, z + 0.66, rand(0.481, 0.96), 0.03, 0x8c7c40)
    }
  }
}
