import { DataArrayTexture, LinearMipmapLinearFilter, LinearFilter, RepeatWrapping } from 'three'
import { mix, clamp } from './geo.js'

const { min, max, abs, sin, cos, sqrt, floor } = Math
const smooth = (x) => x * x * (3 - 2 * x)

// A single WebGL2 texture unit holds all the new relief maps. Each layer
// stores diffuse value, two signed derivatives and elevation. Generate the
// height field first so colour, parallax, contact darkening and normals agree.
export function materials(size = 768) {
  let seed = 598622
  function rnd() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const n = size * size,
    h = new Float32Array(n)
  const data = new Uint8ClampedArray(n * 4 * 5)
  function noise(freq, rows = freq) {
    const grid = Float32Array.from({ length: freq * rows }, () => rnd() - 0.5)
    const result = new Float32Array(n)
    for (let j = 0; j < size; j++) {
      const v = (j * rows) / size,
        iz = floor(v),
        y0 = iz * freq,
        y1 = ((iz + 1) % rows) * freq,
        t = smooth(v - iz)
      for (let i = 0; i < size; i++) {
        const u = (i * freq) / size,
          x0 = floor(u),
          x1 = (x0 + 1) % freq,
          k = smooth(u - x0)
        result[j * size + i] = mix(
          mix(grid[y0 + x0], grid[y0 + x1], k),
          mix(grid[y1 + x0], grid[y1 + x1], k),
          t,
        )
      }
    }
    return result
  }
  const bank = noise(5),
    large = noise(14),
    grit = noise(88),
    fine = noise(288),
    chip = noise(41),
    streak = noise(183, 11),
    streaks = noise(53, 5)
  function finish(layer, power) {
    const offset = layer * 4 * n
    for (let j = 0; j < size; j++) {
      const up = ((j + size - 1) % size) * size,
        down = ((j + 1) % size) * size
      for (let i = 0; i < size; i++) {
        const t = j * size + i,
          k = offset + 4 * t
        const l = h[t + (i ? -1 : size - 1)],
          r = h[t + (i === size - 1 ? 1 - size : 1)]
        const u = h[up + i],
          v = h[down + i]
        data[k + 1] = 128 + power * (l - r)
        data[k + 2] = 128 + power * (u - v)
        data[k + 3] = 255 * h[t]
        data[k] -= min(43, max(0, (l + r + u + v - 4 * h[t]) * 87))
      }
    }
  }
  // Old flagstones, desiccated clay / basalt, and small water-worn setts.
  // Distances are measured to the bisector between two displaced seeds.
  for (const [layer, nx, ny, scatter, joint, bias] of [
    [0, 10, 14, 0.62, 0.045, 0.089],
    [1, 18, 17, 0.91, 0.023, 0.244],
    [2, 23, 32, 0.31, 0.069, 0.076],
  ]) {
    const centres = []
    for (let y = -2; y < ny + 2; y++)
      for (let x = -2; x < nx + 2; x++) {
        const k = ((y + ny) % ny) * nx + ((x + nx) % nx)
        if (!centres[k]) centres[k] = [rnd(), rnd(), rnd(), rnd(), rnd(), rnd()]
      }
    const offset = layer * n * 4
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const id = j * size + i
        const d = grit[id] * 0.04 + fine[id] * 0.021
        const x = (i * nx) / size + large[id] * bias + chip[id] * 0.037 + d
        const y = (j * ny) / size + bank[id] * bias + grit[id] * 0.038 + fine[id] * 0.016
        const ax = floor(x),
          ay = floor(y)
        let best = 10,
          next = 10,
          local,
          u = 0,
          v = 0,
          sx = 0,
          sy = 0
        for (let a = ay - 1; a <= ay + 1; a++)
          for (let b = ax - 1; b <= ax + 1; b++) {
            const props = centres[((a + ny) % ny) * nx + ((b + nx) % nx)]
            const dx = b + 0.5 - x + scatter * (props[0] - 0.5) + (layer === 2 ? (a & 1) * 0.39 - 0.194 : 0)
            const dy = a + 0.5 - y + scatter * (props[1] - 0.5)
            const r2 = dx * dx + dy * dy
            if (r2 < best) {
              next = best
              sx = u
              sy = v
              best = r2
              u = dx
              v = dy
              local = props
            } else if (r2 < next) {
              next = r2
              sx = dx
              sy = dy
            }
          }
        const cut = (next - best) / max(0.26, 2 * sqrt((sx - u) ** 2 + (sy - v) ** 2))
        const nicks = max(0, -grit[id] - 0.116 - 2 * abs(chip[id])) * 0.148
        const edge = cut - nicks
        const face = smooth(clamp(edge / joint))
        const lip = smooth(clamp((edge - 0.008) / (joint * 2.18)))
        const dent = clamp((-fine[id] + 0.44 * chip[id] - 0.38) * 11)
        const grain = 0.129 * grit[id] + 0.119 * chip[id] + 0.097 * fine[id] + 0.079 * (rnd() - 0.5)
        const depth =
          0.43 + 0.19 * local[3] + 0.108 * (u * (local[4] - 0.5) + v * (local[5] - 0.5)) - 0.115 * best
        const fracture = abs(0.31 * chip[id] + 0.65 * large[id] + 0.17 * grit[id] + 0.064 * fine[id])
        const split = clamp(1 - fracture * 71) * clamp(1.69 * bank[id] - 0.034)
        const rim = layer === 1 ? 0.57 * face + 0.43 * sqrt(lip) : lip
        h[id] = 0.22 + rim * depth + 0.49 * grain - 0.07 * dent - 0.105 * split
        data[offset + 4 * id] =
          255 *
          (0.176 +
            (0.284 + 0.173 * local[2]) * face +
            grain -
            0.074 * dent -
            0.192 * split +
            0.061 * (face - lip) +
            0.089 * large[id] +
            0.044 * depth)
      }
    finish(layer, layer === 2 ? 156 : 257)
  }
  // Limewash bonded to a granular substrate. The contour of a flake
  // catches light while the layer below it stays chalky and porous.
  for (let i = 0; i < n; i++) {
    const grain = 0.158 * fine[i] + 0.173 * grit[i] + 0.068 * (rnd() - 0.5)
    const eroded = clamp(
      (0.51 * large[i] + 0.41 * bank[i] + 0.26 * chip[i] + 0.19 * grit[i] + 0.12 * fine[i] - 0.164) * 14,
    )
    const craze = abs(0.48 * large[i] + 0.18 * chip[i] + 0.084 * grit[i] + 0.046 * fine[i] + 0.34 * bank[i])
    const split = clamp(1 - craze * 73) * smooth(clamp(0.81 - 1.6 * streaks[i]))
    const pores = clamp((grit[i] - fine[i] - 0.49) * 4)
    h[i] = 0.62 + 0.094 * chip[i] + 0.48 * grain - 0.36 * eroded - 0.16 * split - 0.12 * pores
    data[n * 12 + i * 4] =
      255 * (0.578 + 0.106 * large[i] + grain - 0.215 * eroded - 0.254 * split - 0.085 * pores)
  }
  finish(3, 232)
  // Deflect the fibres and growth rings around knots in the sawn wood.
  const knots = Array.from({ length: 22 }, () => [rnd(), rnd(), 0.018 + 0.021 * rnd()])
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const q = j * size + i,
        y = j / size,
        x = i / size
      let u = x + 0.019 * bank[q] + 0.0035 * large[q] + 0.002 * streaks[q],
        knot = 0,
        split = 0
      for (let k = 0; k < knots.length; k++) {
        const knot0 = knots[k]
        let dx = x - knot0[0],
          dy = y - knot0[1]
        dx -= floor(dx + 0.5)
        dy -= floor(dy + 0.5)
        if (abs(dx) > 0.095 || abs(dy) > 0.096) continue
        const len = sqrt(dx * dx + 0.62 * dy * dy)
        const fall = clamp(1 - len / 0.094)
        u -= dx * fall * fall * 1.14
        knot = max(knot, clamp(1 - len / knot0[2]))
        split = max(split, 0.5 * max(0, sin(len * 1031)) * knot)
      }
      const fibre = 0.5 + 0.5 * cos(u * 534.07075 + 0.71 * streak[q] + 0.18 * grit[q])
      const ring = fibre ** 5,
        groove = clamp((streak[q] - 0.224 + streaks[q] * 0.44) * 8)
      const tone = 0.17 * streaks[q] + 0.12 * streak[q] + 0.047 * grit[q] + 0.05 * fine[q]
      data[16 * n + 4 * q] =
        255 * (0.604 + tone - 0.111 * ring - 0.243 * groove - 0.274 * knot - 0.239 * split)
      h[q] = 0.57 + 0.56 * tone - 0.138 * ring - 0.22 * groove - 0.269 * knot - 0.314 * split
    }
  finish(4, 246)
  const tex = new DataArrayTexture(new Uint8Array(data.buffer), size, size, 5)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.minFilter = LinearMipmapLinearFilter
  tex.magFilter = LinearFilter
  tex.anisotropy = 4
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}
