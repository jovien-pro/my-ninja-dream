import * as T from 'three'

// One indexed mesh per family of ribbons or billboards. The third component
// identifies the strand, the first two are longitudinal and transverse UVs.
export function strips(count, steps) {
  const mesh = new T.BufferGeometry(),
    data = [],
    faces = []
  for (let i = 0; i < count; i++) {
    for (let j = 0; j <= steps; j++) {
      const n = data.length / 3,
        s = j / steps
      data.push(s, -1, i, s, 1, i)
      if (j < steps) faces.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
    }
  }
  mesh.setAttribute('position', new T.Float32BufferAttribute(data, 3))
  mesh.setIndex(faces)
  return mesh
}

// Seamless turbulence field. Independent seed so casting never affects world generation.
export function turbulence() {
  const n = 128,
    field = new Float32Array(n * n)
  let seed = 1273
  for (let size = 5; size <= 80; size *= 2) {
    const grid = Float32Array.from(
      { length: size * size },
      () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296 - 0.5,
    )
    const at = (x, y) => grid[(x % size) + (y % size) * size]
    const smooth = (x) => x * x * (3 - 2 * x)
    const weight = 0.71 * Math.pow(5 / size, 0.76)
    for (let k = 0; k < field.length; k++) {
      const u = ((k % n) * size) / n,
        v = (Math.floor(k / n) * size) / n,
        x = Math.floor(u),
        y = Math.floor(v)
      const fx = smooth(u - x),
        fy = smooth(v - y)
      field[k] +=
        weight *
        ((at(x, y) * (1 - fx) + at(x + 1, y) * fx) * (1 - fy) +
          (at(x, y + 1) * (1 - fx) + at(x + 1, y + 1) * fx) * fy)
    }
  }
  const bytes = Uint8Array.from(field, (x) => Math.max(0, Math.min(255, 128 + x * 255)))
  const map = new T.DataTexture(bytes, n, n, T.RedFormat)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}
