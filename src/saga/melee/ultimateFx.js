import * as T from 'three'
import { TAU, sin, cos, clamp } from '../../geo.js'
import { ease } from '../../strikeMotion.js'

const { PI, min, max, floor } = Math
const none = { frame() {}, clear() {}, dispose() {} }
const fract = (x) => x - floor(x)
const mix = (x, y, t) => x + (y - x) * t
const noise = (i) => fract(sin(187.37 * i + 19.9) * 15731.74)

// One transparent pass in the same HDR space as the swords. Both ribbon
// edges live in the scene. The thin filaments turn towards the camera so
// that even a bolt seen in profile keeps its white core.
function ink(scene) {
  const capacity = 3072, stride = 12
  const buffer = new T.InterleavedBuffer(new Float32Array(capacity * stride), stride).setUsage(T.DynamicDrawUsage)
  const indices = new T.BufferAttribute(new Uint16Array(capacity * 5), 1).setUsage(T.DynamicDrawUsage)
  const geometry = new T.BufferGeometry().setIndex(indices)
  for (const [name, size, offset] of [['position', 3, 0], ['colour', 4, 3], ['bend', 3, 7], ['edge', 2, 10]])
    geometry.setAttribute(name, new T.InterleavedBufferAttribute(buffer, size, offset))
  const primary = new T.Color(), trim = new T.Color()
  const material = new T.ShaderMaterial({
    side: T.DoubleSide, transparent: true, depthWrite: false,
    uniforms: { primary: { value: primary }, trim: { value: trim } },
    vertexShader: `
      uniform vec3 primary, trim;
      attribute vec4 colour;
      attribute vec3 bend;
      attribute vec2 edge;
      varying vec4 pigment;
      varying vec3 st;
      void main() {
        vec4 p = modelViewMatrix * vec4(position,1.);
        if (colour.w > 2.5) p.xy += bend.xy;
        else if (colour.w > 1.5) {
          vec2 dir = (modelViewMatrix * vec4(bend,0.)).xy;
          p.xy += vec2(-dir.y,dir.x) * (edge.x*edge.y/max(.0001,length(dir)));
        }
        st = vec3(edge,colour.w);
        pigment = vec4(mix(primary,trim,colour.x)*colour.y,colour.z*smoothstep(.22,.92,-p.z));
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying vec4 pigment;
      varying vec3 st;
      void main() {
        vec3 c = pigment.rgb;
        float a = pigment.a;
        if (st.z > 2.5) {
          float d = dot(st.xy,st.xy);
          float glow = max(0.,1.-d);
          a *= glow*glow;
          c *= .45+1.7*glow*glow;
        } else if (st.z > 1.5) {
          float edge = abs(st.y);
          c = mix(c,vec3(3.2,3.55,3.8),1.-smoothstep(.03,.24,edge));
          a *= (1.-smoothstep(.22,1.,edge))*(1.-.53*smoothstep(.25,.55,edge));
        } else if (st.z > .5) {
          float lip = smoothstep(.67,.8,st.y)*(1.-smoothstep(.89,.99,st.y));
          float stroke = smoothstep(.08,.14,st.y)*(1.-smoothstep(.17,.21,st.y));
          c = mix(c*(.38+.85*st.y),vec3(2.6,2.7,2.8),lip*.68+stroke*.28);
          a *= (.22+st.y*.65+stroke*.38+lip*.18)*(1.-smoothstep(.95,1.,st.y));
        }
        gl_FragColor = vec4(c,a);
      }`,
  })
  material.forceSinglePass = true
  const mesh = new T.Mesh(geometry, material)
  mesh.visible = mesh.frustumCulled = false
  mesh.name = 'Ultimate'
  mesh.renderOrder = 13
  scene.add(mesh)
  const vertices = buffer.array, faces = indices.array
  const vr = { start: 0, count: 0 }, ir = { start: 0, count: 0 }
  let n = 0, k = 0
  function vertex(x, y, z, tint, gain, opacity, mode = 0, dx = 0, dy = 0, dz = 0, u = 0, v = 0) {
    const j = n++ * stride
    vertices[j] = x; vertices[j + 1] = y; vertices[j + 2] = -z
    vertices[j + 3] = tint; vertices[j + 4] = gain; vertices[j + 5] = opacity; vertices[j + 6] = mode
    vertices[j + 7] = dx; vertices[j + 8] = dy; vertices[j + 9] = -dz
    vertices[j + 10] = u; vertices[j + 11] = v
  }
  function tri(a, b, c) {
    faces[k++] = a
    faces[k++] = b
    faces[k++] = c
  }
  function join() {
    tri(n - 4, n - 3, n - 2)
    tri(n - 3, n - 1, n - 2)
  }
  function strip(i, x, y, z, dx, dy, dz, tint, gain, opacity) {
    vertex(x, y, z, tint, gain * 0.62, opacity, 1)
    vertex(x + dx, y + dy, z + dz, tint, gain, opacity, 1, 0, 0, 0, 0, 1)
    if (i) join()
  }
  function line(i, x, y, z, thickness, tint, opacity) {
    const j = (n - 2) * stride
    const dx = i ? x - vertices[j] : 0, dy = i ? y - vertices[j + 1] : 0, dz = i ? z + vertices[j + 2] : 0
    if (i === 1) {
      vertices[j + 7] = vertices[j + stride + 7] = dx
      vertices[j + 8] = vertices[j + stride + 8] = dy
      vertices[j + 9] = vertices[j + stride + 9] = -dz
    }
    vertex(x, y, z, tint, 2.1, opacity, 2, dx, dy, dz, thickness, -1)
    vertex(x, y, z, tint, 2.1, opacity, 2, dx, dy, dz, thickness, 1)
    if (i) join()
  }
  function halo(x, y, z, r, tint, opacity) {
    if (opacity < 0.01) return
    for (let i = 0; i < 4; i++) {
      const u = i & 1 ? 1 : -1, v = i & 2 ? 1 : -1
      vertex(x, y, z, tint, 1.5, opacity, 3, r * u, r * v, 0, u, v)
    }
    join()
  }
  // An oblique bipyramid. The off-centre ridge and contrasting sides
  // give both small leaves and large columns a changing silhouette.
  function shard(x, y, z, dx, dy, dz, w, angle, tint, gain, opacity) {
    const m = n, a = cos(angle) * w, b = sin(angle) * w
    vertex(x, y, z, tint, gain * 0.2, opacity)
    vertex(x + dx, y + dy, z + dz, 1, gain * 1.7, opacity)
    x += 0.35 * dx; y += 0.35 * dy; z += 0.35 * dz
    vertex(x + a, y, z + b, tint, gain, opacity)
    vertex(x - b * 0.65, y + 0.21 * w, z + a * 0.65, tint, gain * 0.7, opacity)
    vertex(x - a, y, z - b, tint, gain * 0.24, opacity)
    vertex(x + b * 0.65, y - 0.21 * w, z - a * 0.65, tint, gain * 0.38, opacity)
    for (let i = 0; i < 4; i++) {
      const a = m + 2 + i, b = m + 2 + ((i + 1) % 4)
      tri(m, a, b)
      tri(m + 1, b, a)
    }
  }
  // Fold a split petal along its midrib. Varying the opening angle lets
  // the bud unfold before sending individual petals into the air.
  function petal(x, y, z, length, a, up, roll, tint, opacity) {
    const c = cos(a), s = sin(a), m = n, r = length * cos(up), h = length * sin(up)
    const w = length * .31 * cos(roll), b = length * .31 * sin(roll)
    vertex(x, y, z, tint, .32, opacity)
    vertex(x + .52 * c * r, y + .52 * h + length * .08, z + .52 * s * r, tint, .95, opacity)
    for (let side = -1; side <= 1; side += 2) {
      vertex(x + c * r * .64 + side * w * s, y + h * .64 + b * side, z + s * r * .64 - side * w * c, tint, 1.53, opacity)
      vertex(x + c * r + side * w * .56 * s, y + h + b * side * .56, z + s * r - side * w * .56 * c, 1, 2.4, opacity)
    }
    vertex(x + .84 * c * r, y + .84 * h - length * .05, z + .84 * s * r, .8, 1.73, opacity)
    for (let i = m + 2; i < m + 6; i += 2) {
      tri(m, i, m + 1)
      tri(i, i + 1, m + 1)
      tri(i + 1, m + 6, m + 1)
    }
  }
  // A pair of angular wings, lit only along their leading edges.
  function wings(x, y, z, a, w, beat, alpha) {
    const dx = w * cos(a), dz = w * sin(a)
    const m = n
    vertex(x + .42 * dx, y, z + .42 * dz, 0, .13, alpha)
    vertex(x - .53 * dx, y - .12 * w, z - .53 * dz, 0, .02, alpha)
    for (let side = -1; side <= 1; side += 2) {
      const j = n
      vertex(x + .2 * dx + .52 * side * dz, y + .45 * beat * w, z + .2 * dz - .52 * side * dx, 0, .11, alpha)
      vertex(x - .37 * dx + .47 * side * dz, y + .27 * beat * w, z - .37 * dz - .47 * side * dx, 0, .025, alpha)
      vertex(x - .4 * dx + side * dz, y + w * (beat - .22), z - .4 * dz - side * dx, 0, .56, alpha)
      tri(m, j, m + 1)
      tri(m + 1, j, j + 1)
      tri(j, j + 1, j + 2)
    }
  }
  function clear() {
    n = k = 0
    mesh.visible = false
    geometry.setDrawRange(0, 0)
  }
  return {
    line, halo, shard, strip, petal, wings, clear,
    draw(origin, yaw, style) {
      primary.setHex(style.color)
      trim.setHex(style.accent)
      mesh.position.copy(origin)
      mesh.rotation.y = yaw
      mesh.visible = k > 0
      geometry.setDrawRange(0, k)
      vr.count = n * stride
      ir.count = k
      buffer.updateRanges[0] = vr
      indices.updateRanges[0] = ir
      buffer.needsUpdate = indices.needsUpdate = true
      n = k = 0
    },
    dispose() {
      mesh.removeFromParent()
      geometry.dispose()
      material.dispose()
    },
  }
}

export function ultimateFx({ scene, light }) {
  if (!scene?.isScene) return none
  let paint, small, active = false, disposed = false
  let line, halo, shard, strip
  // Local coordinates: X across the guard, Y up, Z forward. The impact
  // stays in the clearing when knockback carries the victim out of it.
  const contact = new T.Vector3(), origin = new T.Vector3()
  let x, y, z, ground, turn, phase, size, strength, pulse, blast, wave, seed
  function arc(radius, base, angle, span, slope, rise, width, tint, alpha) {
    const steps = small ? 15 : 30
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, a = angle + span * t, c = cos(a), s = sin(a)
      const w = width * sin(PI * t)
      strip(i, x + c * radius, base + slope * c * radius + rise * t, z + s * radius,
        c * w, w * (0.25 + slope * c), s * w, tint, 1.95, alpha)
    }
  }
  function lightning() {
    const count = small ? 5 : 8, beat = floor(phase * 52)
    for (let k = 0; k < count; k++) {
      const a = k * TAU / count + seed, c = cos(a), s = sin(a)
      const sky = k === 0 && blast
      const length = size * (sky ? 0.45 : 1 + noise(k) + wave)
      const h = sky ? 5 : (0.6 - noise(k + 3)) * length
      for (let j = 0; j <= 10; j++) {
        const t = j / 10, jitter = size * 0.38 * sin(t * PI)
        const u = length * t, v = (noise(beat + j + k * 23) - 0.5) * jitter
        const bx = x + c * u + s * v, bz = z + s * u - c * v
        const by = max(ground + 0.03, y + h * t + jitter * (noise(j + k * 9 + beat * 3) - 0.5))
        line(j, bx, by, bz, size * (1 - 0.85 * t) * (sky ? 0.14 : 0.068), k % 3 === 1 ? 1 : 0, strength * (1 - t * t))
      }
    }
  }
  function fire() {
    const count = small ? 7 : 12
    for (let k = 0; k < count; k++) {
      const t = fract(phase * 4.2 + k * 0.63)
      const height = size * (1.3 + noise(k) * 1.3)
      const a = k * 2.4 + turn * 0.29, c = cos(a), s = sin(a)
      const r = size * (0.38 + wave + t * 0.49), alpha = strength * (1 - t * t)
      for (let i = 0; i <= 13; i++) {
        const u = i / 13, v = u * u
        const w = size * 0.42 * (1 - v), curl = size * (0.4 * u + 0.11 * sin(13 * u + k + turn))
        const lift = max(ground, y - size * 0.64) + (u - 0.3 + t * 0.46) * height
        strip(i, x + r * c - curl * s, max(ground, lift), z + r * s + curl * c,
          w * s, w * 0.2, -w * c, 1 - u, 2.4, alpha * min(1, u * 6))
      }
    }
  }
  function tide() {
    // The lip travels faster than the foot of the wave and curls back.
    const steps = small ? 20 : 37
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i <= steps; i++) {
          const t = i / steps, a = -1.32 + t * (4.1 + 0.32 * sin(turn * 0.71))
          const r = size * (1.33 - t * t * 0.81 + 0.11 * j), w = size * 0.36 * sin(t * PI)
          const bx = x + side * (size * (1.14 + wave) + r * cos(a)), by = max(y, ground + size) + r * sin(a)
          const bz = z + size * (t - 0.7 + 0.16 * j + 0.13 * sin(a * 2 + turn))
          strip(i, bx, by, bz, w * side * cos(a), w * sin(a), w * 0.4, j * 0.31, 1.6, strength * (1 - t ** 5))
          if (j === 0 && i > steps * 0.6 && i % 2 === 0)
            halo(bx + side * w * 1.5, by + w * 1.6, bz, 0.1 * size, 1, strength * 0.8)
        }
      }
    }
  }
  function crystal(rock) {
    const count = small ? 8 : 13
    for (let i = 0; i < count; i++) {
      const a = seed + TAU * i / count + (rock ? 0 : turn * 0.16), c = cos(a), s = sin(a)
      const r = size * (0.71 + wave * 1.1 + noise(i) * 0.51)
      const h = size * (0.55 + noise(i + 8) * (rock ? 0.84 : 1.65))
      const base = rock ? ground - 0.05 : mix(ground, y, 0.44 + 0.24 * sin(a + turn)) - h * 0.24
      const bx = x + r * c, bz = z + r * s
      shard(bx, base, bz, c * h * 0.35, h, s * h * 0.35, h * (rock ? 0.54 : 0.15), a, i % 3 ? 0 : 0.42,
        rock ? 1.13 : 1.97, strength * (rock ? 1 : 0.8))
      if (rock) for (let j = 0; j <= 5; j++) {
        const v = (noise(i * 5 + j) - 0.5) * 0.36 * size, d = j * size * 0.47
        line(j, bx + c * d - s * v, ground + 0.05, bz + s * d + c * v, 0.066 * size, 1, strength * (1 - j / 5))
      }
      else halo(bx + c * h * 0.35, base + h, bz + s * h * 0.35, 0.12 * size, 1, strength)
    }
  }
  function vortex(sand) {
    const count = small ? 4 : 7
    for (let k = 0; k < count; k++) {
      const u = fract(k / count + phase * 2.7), height = sand ? ground : y - size * 1.15
      const radius = (sand ? 1.38 - u * 0.68 : 0.55 + u * 1.1) + wave * 0.71
      arc(size * radius, max(ground, height + size * u * 1.95), turn + k * 2.4,
        sand ? 5.6 : 4.3, sand ? 0.21 : 0.43 * sin(k + phase * TAU),
        size * (sand ? 1.15 : 0.4), size * (sand ? 0.53 : 0.34), sand ? u : u * .36, strength * sin(PI * u))
    }
    if (sand) {
      // Sand rises from the ground in clumps. The back wall closes first.
      for (let i = 0; i < (small ? 20 : 54); i++) {
        const t = fract(i * .317 + phase * 2.4), a = turn + i * 2.4
        const r = size * (1.78 - .74 * t + wave)
        const w = size * (.025 + .04 * noise(i + 7))
        shard(x + cos(a) * r, ground + t * size * 2.71, z + sin(a) * r,
          -w * sin(a), w * 1.4, w * cos(a), w, a, .22, .97, strength * (1 - t * t))
      }
    } else {
      // A rolling, compressed core formed by three intersecting inclinations.
      // It tears open on the final strike.
      const steps = small ? 14 : 27
      for (let j = 0; j < 3; j++) {
        const a = turn * 1.28 + j * 2.095, c = cos(a), s = sin(a)
        for (let i = 0; i <= steps; i++) {
          const t = i / steps, b = 5.57 * t + turn * 1.64 + j
          const r = size * (.33 + .12 * t + wave * .83)
          const u = r * sin(b), v = r * cos(b)
          line(i, x + v * s, y + u, z + v * c, size * (.045 + .026 * wave) * t,
            j === 0 ? 1 : .03, strength * sin(t * PI) * (1 - .3 * wave))
        }
      }
      halo(x, y, z, .6 * size, .04, strength * .95)
    }
  }
  // The fragments follow ballistic paths from the actual impact. A dense
  // element releases chips, and a fast one leaves tapered incandescent lines.
  function fragments(element) {
    const heavy = element === 'stone' || element === 'frost' || element === 'sand'
    const wet = element === 'tide' || element === 'venom'
    const count = heavy || wet ? (small ? 12 : 28) : (small ? 16 : 34)
    const drag = 1 - (1 - blast) ** 2
    for (let i = 0; i < count; i++) {
      const a = i * 2.4 + seed, c = cos(a), s = sin(a)
      const scale = size / (1 + wave * .9)
      const r = scale * (.48 + (2.12 + 3.75 * noise(i)) * drag)
      const bx = x + c * r, bz = z + s * r
      const v = .17 + noise(i + 7) * (heavy || wet ? 6.42 : 5.7)
      const by = y + scale * (.57 + blast * (v - 5.96 * blast))
      if (by < ground) continue
      const tint = i % 4 ? .12 : .86
      if (heavy) {
        const w = scale * (.067 + noise(i + 5) * .096)
        const twist = i + blast * 18
        shard(bx, by, bz, w * sin(twist), w * cos(twist) * 2.8, w * s, w, twist, tint, 1.8, strength)
      } else if (wet) {
        halo(bx, by, bz, scale * (.062 + .18 * noise(i + 6)), tint, strength)
      } else {
        const trail = scale * (.44 + .55 * noise(i + 8)) * (1 - blast)
        line(0, bx - trail * c, by - (v - 11.92 * blast) * trail * .1, bz - trail * s,
          scale * .012, tint, 0)
        line(1, bx, by, bz, scale * .044, tint, strength)
        if (!(i % 3)) halo(bx, by, bz, .16 * scale, tint, .65 * strength)
      }
    }
  }
  function petals() {
    const n = small ? 6 : 10, opening = .48 + .42 * wave + .22 * pulse
    for (let j = 0; j < 2; j++) {
      const length = size * (1.16 + j * .6 + .35 * wave)
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n + turn * .17 + j * PI / n
        const tilt = 1.48 - opening - .54 * j + .17 * sin(a * 3 + turn)
        const r = size * (.12 + j * .19 + wave * 1.1)
        paint.petal(x + r * cos(a), max(ground, y - size * .63), z + r * sin(a), length, a, tilt,
          a * .11, j ? .07 : .36, strength * (.48 + wave * .3))
      }
    }
    for (let i = 0; i < (small ? 13 : 32); i++) {
      const t = fract(i * .591 + phase * 1.8)
      const a = turn * .68 + i * 2.4, r = size * (.42 + 1.25 * t + 1.68 * wave)
      const by = max(ground, y + size * (t * 2.3 - .72 + wave * (2 * noise(i) - .8)))
      paint.petal(x + cos(a) * r, by, z + sin(a) * r, size * (.14 + noise(i) * .19),
        a - 1.25, .6 + .97 * sin(i + turn), turn + i, .17, strength * sin(PI * t))
    }
  }
  function shadow() {
    const count = small ? 9 : 18
    for (let i = 0; i < count; i++) {
      const flit = sin(phase * 55 + i * 4.7)
      const a = turn * .79 + i * 2.4, r = size * (.6 + noise(i) * .96 + wave * 1.36)
      const height = y + size * (noise(i + 7) * 2.14 - .94 + .24 * flit + wave * .6)
      const bx = x + r * cos(a), by = max(ground + .16, height), bz = z + r * sin(a)
      const w = size * (.21 + .27 * noise(i + 11))
      paint.wings(bx, by, bz, a + 1.2 - wave, w, flit, strength)
      halo(bx + .42 * w * cos(a + 1.2 - wave), by, bz + .42 * w * sin(a + 1.2 - wave),
        w * .23, .95, strength)
    }
    // Thin tendrils pull in towards the victim rather than hovering above it.
    for (let j = 0; j < (small ? 5 : 8); j++) {
      const a = turn * .17 + j * 2.4
      for (let i = 0; i <= 16; i++) {
        const t = i / 16, ang = a + t * 1.74, r = size * (1 - t * t + wave)
        const w = size * (.02 + .25 * sin(t * PI))
        strip(i, x + r * cos(ang), mix(ground + .04, y + size * .82, t), z + r * sin(ang),
          w * sin(ang), w * .21, -w * cos(ang), 0, .14, strength)
      }
    }
  }
  function venom() {
    const count = small ? 3 : 5
    for (let j = 0; j < count; j++) {
      const base = j * TAU / count + seed
      const end = size * (1.52 + .4 * sin(turn * 1.6 + j))
      const segments = small ? 15 : 30
      for (let i = 0; i <= segments; i++) {
        const t = i / segments, a = base + t * 4.4 + turn * .48
        const r = size * (.74 + wave + .31 * sin(turn + 8.3 * t + j))
        const curl = t > .67 ? ((t - .67) / .33) ** 2 : 0
        const bx = x + r * cos(a), bz = z + r * sin(a)
        const by = max(ground, y - size * .75) + end * (t - .33 * curl)
        const w = size * (.33 - .14 * t + .12 * sin(t * PI * 5 + j))
        strip(i, bx, by, bz, w * cos(a), w * .23, w * sin(a), t * .6, 1.55, strength)
        if (i === segments) {
          shard(bx, by, bz, -cos(a) * size * .32, -size * .51, -sin(a) * size * .32,
            .18 * size, a, .65, 1.62, strength)
          halo(bx, by, bz, size * .21, .5, strength)
        }
      }
    }
    for (let i = 0; i < (small ? 6 : 16); i++) {
      const t = fract(i * .51 + phase * 3.2), a = i * 2.4 + turn * .3
      const r = size * (.94 + wave + .46 * t)
      halo(x + cos(a) * r, max(ground, y + size * (2.35 * t - .89)), z + sin(a) * r,
        size * (.1 + noise(i) * .24), .6, strength * sin(PI * t))
    }
  }
  function seal() {
    // Two counter-rotating squares within a broken ring of eight bars.
    const radius = size * (1.32 + .75 * wave)
    const base = max(ground + .05, y - size * .76)
    for (let i = 0; i < 8; i++) {
      const a = turn * .27 + i * PI / 4
      const r = radius * 1.06, bx = x + r * cos(a), bz = z + r * sin(a)
      const h = size * (.76 + (i % 2 ? .6 : 1.5) * (.54 + wave))
      line(0, bx, base, bz, .051 * size, .12, strength)
      line(1, bx, base + h, bz, .02 * size, .4, strength * .32)
      halo(bx, base + h, bz, .17 * size, .86, strength)
      for (let j = 0; j < 2; j++) {
        const width = r * .098, start = r + .21 * j * radius
        for (let k = 0; k <= 6; k++) {
          const ang = a + k * .094
          strip(k, x + cos(ang) * start, base, z + sin(ang) * start, width * cos(ang), .008, width * sin(ang),
            j, 2.25, strength)
        }
      }
    }
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j <= 4; j++) {
        const a = (turn * .38) * (i ? 1 : -1) + i * PI / 4 + j * PI / 2
        line(j, x + cos(a) * radius, base, z + sin(a) * radius, size * .045, i, strength)
      }
    }
  }
  function force() {
    // Focus lines start off the fist and expand down the striking axis.
    const count = small ? 10 : 18
    for (let j = 0; j < count; j++) {
      const a = j * TAU / count + turn * .12, c = cos(a), s = sin(a)
      const r = size * (.43 + noise(j) * .31 + wave * 1.23)
      const length = size * (.43 + noise(j + 3) * .73 + wave * .7)
      const bx = x + r * c, by = y + r * s, bz = z + size * (.5 - noise(j * 3))
      line(0, bx, max(ground, by), bz, size * .046, .02, strength)
      line(1, bx + length * c, max(ground, by + length * s), bz - length * (1 - wave * 1.4),
        size * .003, .63, 0)
    }
    for (let i = 0; i < 3; i++) {
      const t = fract(phase * 3.6 + i * .333), r = size * (.39 + t + wave)
      const base = z + size * (.73 - t * 1.34)
      const steps = small ? 16 : 32
      for (let j = 0; j <= steps; j++) {
        const a = j * TAU / steps, c = cos(a), s = sin(a), w = size * .12 * (1 - t * t)
        strip(j, x + r * c, max(ground, y + r * s), base, w * c, w * s, -w * .9, .18 * i, 2.4, strength * (1 - t))
      }
    }
  }
  // Direction and point of contact are captured on the first frame of the
  // final blow. A recoil or camera switch cannot drag this imprint with it.
  let heading = 0
  function frame({ hero, foe, style, progress, yaw, impact = 0, charge = 0, burst = 0, side = 1,
      small: compact = false, heroHeight = 1.75, foeHeight = 1.75 }) {
    if (disposed) return
    if (!paint) {
      paint = ink(scene)
      ;({ line, halo, shard, strip } = paint)
    }
    small = compact || !!light?.mobile
    phase = clamp(progress)
    pulse = clamp(impact)
    blast = clamp(burst)
    wave = 1 - (1 - blast) ** 3
    seed = (style.color & 255) * TAU / 256
    turn = seed + phase * TAU * 2.4 * side
    const h = clamp(heroHeight, .5, 6), enemy = clamp(foeHeight, .5, 6)
    const scale = clamp((h + enemy) / 3.5, .76, 2.8)
    if (blast > 0) {
      if (!active) {
        contact.copy(foe)
        heading = yaw
        active = true
      }
      origin.copy(contact)
      x = z = ground = 0
      y = enemy * (.58 - .23 * wave)
      size = scale * (.68 + .61 * wave)
      strength = 1 - ease(.32, .94, blast)
    } else {
      active = false
      origin.copy(hero)
      heading = yaw
      const gap = Math.hypot(foe.x - hero.x, foe.z - hero.z)
      const focus = style.pattern === 'bind' ? ease(.1, .47, phase) : max(pulse, ease(.74, .80, phase))
      ground = mix(0, foe.y - hero.y, focus)
      x = side * h * .21 * (1 - focus)
      y = ground + mix(h * (.63 + .045 * sin(turn)), enemy * .60, focus)
      z = mix(min(h * .36, gap * .5), max(0, gap - enemy * .12), focus)
      size = scale * (.26 + .21 * charge + .21 * pulse + .27 * ease(.60, .80, phase))
      if (style.element === 'bloom') size *= .84
      strength = .46 + .4 * max(pulse, charge)
    }
    switch (style.element) {
      case 'storm': lightning(); break
      case 'flame': fire(); break
      case 'tide': tide(); break
      case 'stone': crystal(true); break
      case 'frost': crystal(false); break
      case 'sand': vortex(true); break
      case 'wind': vortex(false); break
      case 'shadow': shadow(); break
      case 'bloom': petals(); break
      case 'venom': venom(); break
      case 'light': seal(); break
      default: force()
    }
    if (blast && style.element !== 'shadow' && style.element !== 'bloom') fragments(style.element)
    halo(x, y, z, size * 1.27, .04, strength * (blast ? .48 : .36))
    halo(x, y, z, size * .37, .82, strength * .93)
    paint.draw(origin, heading, style)
  }
  function clear() {
    active = false
    paint?.clear()
  }
  return {
    frame, clear,
    dispose() {
      if (disposed) return
      disposed = true
      paint?.dispose()
    },
  }
}
