import * as T from 'three'

// A tiling 64³ volume shared by every raymarched effect.
// Red: soft value noise. Green: inverted cellular noise, for billowing smoke.
const N = 64
let data

function table(n, seed) {
  // Private generator: the world's own random sequence must stay untouched.
  let s = seed
  return Float32Array.from({ length: n }, () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 3266489917) | 0
    return ((s ^ (s >>> 13)) >>> 0) / 4294967296
  })
}
function value(out, cells, gain, seed) {
  const grid = table(cells ** 3, seed)
  const at = (x, y, z) => grid[((z % cells) * cells + (y % cells)) * cells + (x % cells)]
  const ease = (f) => f * f * (3 - 2 * f)
  for (let z = 0, i = 0; z < N; z++) {
    const c = (z * cells) / N,
      cz = c | 0,
      fz = ease(c - cz)
    for (let y = 0; y < N; y++) {
      const b = (y * cells) / N,
        cy = b | 0,
        fy = ease(b - cy)
      for (let x = 0; x < N; x++, i++) {
        const a = (x * cells) / N,
          cx = a | 0,
          fx = ease(a - cx)
        const mix = (j, k) => at(cx, cy + j, cz + k) * (1 - fx) + at(cx + 1, cy + j, cz + k) * fx
        out[i] += gain * ((mix(0, 0) * (1 - fy) + mix(1, 0) * fy) * (1 - fz) + (mix(0, 1) * (1 - fy) + mix(1, 1) * fy) * fz)
      }
    }
  }
}
function cellular(out, cells, gain, seed) {
  const px = table(cells ** 3, seed),
    py = table(cells ** 3, seed + 71),
    pz = table(cells ** 3, seed + 193)
  const wrap = (i) => (i + cells) % cells
  for (let z = 0, i = 0; z < N; z++)
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++, i++) {
        const a = (x * cells) / N,
          b = (y * cells) / N,
          c = (z * cells) / N
        const cx = a | 0,
          cy = b | 0,
          cz = c | 0
        let best = 9
        for (let k = cz - 1; k <= cz + 1; k++)
          for (let j = cy - 1; j <= cy + 1; j++) {
            const row = (wrap(k) * cells + wrap(j)) * cells
            for (let h = cx - 1; h <= cx + 1; h++) {
              const n = row + wrap(h)
              const dx = h + px[n] - a,
                dy = j + py[n] - b,
                dz = k + pz[n] - c
              const d = dx * dx + dy * dy + dz * dz
              if (d < best) best = d
            }
          }
        out[i] += gain * (1 - Math.min(1, Math.sqrt(best)))
      }
}
export function noiseVolume() {
  if (!data) {
    const soft = new Float32Array(N ** 3),
      cell = new Float32Array(N ** 3)
    value(soft, 4, 0.52, 91)
    value(soft, 8, 0.29, 417)
    value(soft, 16, 0.19, 1301)
    cellular(cell, 4, 0.66, 53)
    cellular(cell, 9, 0.34, 2207)
    data = new Uint8Array(N ** 3 * 2)
    const level = (v, lo, hi) => Math.max(0, Math.min(255, ((v - lo) / (hi - lo)) * 255))
    for (let i = 0; i < soft.length; i++) {
      data[i * 2] = level(soft[i], 0.2, 0.8)
      data[i * 2 + 1] = level(cell[i], 0.16, 0.86)
    }
  }
  const tex = new T.Data3DTexture(data, N, N, N)
  tex.format = T.RGFormat
  tex.minFilter = tex.magFilter = T.LinearFilter
  tex.wrapS = tex.wrapT = tex.wrapR = T.RepeatWrapping
  tex.unpackAlignment = 1
  tex.needsUpdate = true
  return tex
}
