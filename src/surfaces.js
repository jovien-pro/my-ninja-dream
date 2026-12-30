import * as T from 'three'
import { clamp, mix, rand, TAU } from './geo.js'

// Periodic material swatches. R stores reflectance variation, GB the two
// derivatives of the relief, and A the boundary between the base and worn layer.
const N = 512,
  count = N * N
function noise(fx, fy = fx) {
  const grid = Float32Array.from({ length: fx * fy }, () => rand(-1, 1))
  const result = new Float32Array(count)
  for (let y = 0; y < N; y++) {
    const v = (y * fy) / N,
      iy = Math.floor(v),
      t = v - iy,
      b = t * t * (3 - 2 * t)
    const row = iy * fx,
      next = ((iy + 1) % fy) * fx
    for (let x = 0; x < N; x++) {
      const u = (x * fx) / N,
        ix = Math.floor(u),
        s = u - ix,
        a = s * s * (3 - 2 * s),
        k = (ix + 1) % fx
      result[y * N + x] = mix(
        mix(grid[row + ix], grid[row + k], a),
        mix(grid[next + ix], grid[next + k], a),
        b,
      )
    }
  }
  return result
}
function swatch(paint, slope) {
  const height = new Float32Array(count),
    bytes = new Uint8Array(count * 4)
  for (let i = 0; i < count; i++) {
    const [col, h, age] = paint(i, i % N, Math.floor(i / N))
    height[i] = h
    bytes[i * 4] = clamp(col) * 255
    bytes[i * 4 + 3] = clamp(age) * 255
  }
  for (let i = 0; i < count; i++) {
    const dx = height[i % N ? i - 1 : i + N - 1] - height[(i + 1) % N ? i + 1 : i - N + 1]
    const dy = height[(i + count - N) % count] - height[(i + N) % count]
    bytes[i * 4 + 1] = clamp(0.5 + slope * dx) * 255
    bytes[i * 4 + 2] = clamp(0.5 + slope * dy) * 255
  }
  return bytes
}

export function surfaces() {
  const base = noise(4),
    grit = noise(92),
    veins = noise(14),
    sand = noise(225),
    fine = noise(48)
  const fibre = noise(131, 8),
    ring = noise(16, 3),
    crack = noise(220, 13)
  const lumber = swatch((i, x) => {
    const warp = 0.091 * base[i] + 0.031 * ring[i] + 0.006 * veins[i]
    const g = x / N + warp
    const hard = Math.pow(0.5 + 0.5 * Math.sin(TAU * (g * 18 + fibre[i] * 0.125)), 5)
    const split = clamp((-crack[i] + 0.16 * ring[i] - 0.51) * 5)
    const a = 0.582 + 0.101 * fibre[i] + 0.08 * crack[i] + 0.11 * ring[i] - 0.21 * hard - 0.32 * split
    return [
      a + 0.047 * grit[i] + 0.05 * sand[i],
      a * 0.51 - 0.15 * split,
      0.53 + 0.3 * ring[i] + 0.28 * base[i] - 0.26 * hard,
    ]
  }, 1.21)
  const ceramic = swatch((i) => {
    const deposit = 0.58 * base[i] + 0.32 * veins[i] + 0.28 * grit[i] + 0.18 * sand[i] + 0.18 * fine[i]
    const salt = clamp((deposit - 0.318) * 4.6)
    const pits = clamp((-sand[i] - 0.61 - 0.29 * grit[i]) * 5.6)
    const crack =
      clamp(1 - Math.abs(veins[i] + 0.24 * fine[i] + 0.12 * grit[i] + base[i] * 0.48) * 16) *
      clamp(0.71 - base[i])
    const h =
      0.55 + 0.05 * sand[i] + 0.066 * grit[i] + 0.084 * fine[i] - 0.32 * pits - 0.11 * crack + 0.18 * salt
    return [h + 0.09 * base[i] + 0.062 * rand(-1, 1), h, salt - 0.13 * pits]
  }, 1.06)
  const cortex = swatch((i) => {
    const ridge = Math.abs(ring[i] + 0.39 * fibre[i] + 0.56 * base[i] + 0.051 * grit[i])
    const peel = clamp((0.178 - ridge) * 5)
    const patina = 0.43 * (ring[i] + fibre[i]) + 0.22 * grit[i]
    const grain = 0.56 + 0.121 * base[i] + 0.136 * fibre[i] + 0.065 * sand[i] + 0.053 * grit[i] - 0.34 * peel
    return [grain + 0.11 * crack[i], grain - 0.19 * peel, 0.42 + patina]
  }, 1.64)
  const fabric = swatch((i, x, y) => {
    const warp = TAU * (x / 8 + 0.067 * fine[i])
    const weft = TAU * (y / 8 + 0.023 * grit[i])
    const strand = 0.5 + 0.5 * Math.cos(warp * 0.5 + weft * 0.5)
    const h = 0.5 + 0.22 * mix(Math.sin(warp), Math.cos(weft), strand) + 0.064 * sand[i] + rand(-0.044, 0.044)
    return [h + 0.1 * base[i], h, 0.5 + 0.36 * ring[i]]
  }, 0.66)
  // All four material maps have the same size, wrapping and filtering.
  // Sharing one array frees sampler units for the spatial damage index.
  const layers = [lumber, ceramic, cortex, fabric]
  const data = new Uint8Array(layers.length * count * 4)
  layers.forEach((bytes, i) => data.set(bytes, i * count * 4))
  const tex = new T.DataArrayTexture(data, N, N, layers.length)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.anisotropy = 4
  tex.needsUpdate = true
  return { swatches: tex }
}
