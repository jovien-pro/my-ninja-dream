import * as T from 'three'
import { Batch, PI, TAU } from '../../../geo.js'
import { shapes } from './shapes.js'
import { fire } from './atmosphere.js'

// Original props of the action trials, all built here in code. `mat` is the
// shared cel material: never dispose it. y is the ground given by the caller.
export function build(parent, mat, { x = 0, y = 0, z = 0, yaw = 0 } = {}, draw) {
  const g = new T.Group()
  g.position.set(x, y, z)
  g.rotation.y = yaw
  const b = new Batch()
  draw(b)
  if (mat) b.mesh(g, mat)
  parent.add(g)
  return g
}

export { shapes }
export { fire, mist, pools, shaft } from './atmosphere.js'

// The iron basket and what burns in it.
export function brazier(parent, mat, p) {
  const g = build(parent, mat, p, shapes.brazier)
  fire(g, { y: 1.02 }, 1.05)
  return g
}

// A thing on the ground with its own light: glow(color, strength) for lamps,
// markers, rings. The colours go above 1 on purpose, the picture blooms.
const bright = (hex, k) => new T.Color(hex).multiplyScalar(k)
export function glow(parent, { x = 0, y = 0, z = 0, r = 0.24, color = 0xffb35c, power = 2.4 } = {}) {
  const mesh = new T.Mesh(new T.SphereGeometry(r, 12, 9), new T.MeshBasicMaterial({ color: bright(color, power) }))
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return {
    mesh,
    set(power, hex = color) { mesh.material.color.copy(bright(hex, power)) },
  }
}
// Painted ring on the ground that breathes. Shows where, and how full.
export function circle(parent, { x, y, z, r = 2, color = 0xffd27a } = {}) {
  const g = new T.Group()
  g.position.set(x, y + 0.07, z)
  const paint = (k, o) => new T.MeshBasicMaterial({ color: bright(color, k), transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false })
  const edge = new T.Mesh(new T.RingGeometry(r * 0.93, r, 48).rotateX(-PI / 2), paint(1.7, 0.85))
  const disc = new T.Mesh(new T.CircleGeometry(r * 0.9, 40).rotateX(-PI / 2), paint(1.2, 0.28))
  disc.scale.setScalar(0.001)
  g.add(edge, disc)
  parent.add(g)
  return {
    root: g,
    fill(k) { disc.scale.setScalar(Math.max(0.001, Math.min(1, k))) },
    tint(hex, k = 1.7) {
      edge.material.color.copy(bright(hex, k))
      disc.material.color.copy(bright(hex, k * 0.7))
    },
    move(p) { g.position.set(p.x, p.y + 0.07, p.z) },
    show(v) { g.visible = v },
    update(dt, time) { edge.material.opacity = 0.62 + 0.25 * Math.sin(time * 4) },
  }
}
// Fan of light on the ground: what a guard can see. Follows the eye, and is
// cut by walls when `reach(angle)` says so.
export function sight(parent, { angle = 1, length = 12, color = 0xffe08a } = {}) {
  const n = 22, g = new T.BufferGeometry(), points = new Float32Array((n + 2) * 3), index = []
  for (let i = 0; i < n; i++) index.push(0, i + 1, i + 2)
  g.setAttribute('position', new T.BufferAttribute(points, 3))
  g.setIndex(index)
  const m = new T.MeshBasicMaterial({ color: bright(color, 1.2), transparent: true, opacity: 0.24, side: T.DoubleSide, depthWrite: false })
  const mesh = new T.Mesh(g, m)
  mesh.frustumCulled = false
  parent.add(mesh)
  return {
    mesh,
    show(v) { mesh.visible = v },
    tint(hex, opacity = 0.24) {
      m.color.copy(bright(hex, 1.2))
      m.opacity = opacity
    },
    set(p, yaw, reach = null, height = null) {
      points.set([p.x, p.y + 0.12, p.z], 0)
      for (let i = 0; i <= n; i++) {
        const a = yaw + (i / n - 0.5) * angle, d = reach ? reach(a) : length
        const x = p.x - Math.sin(a) * d, z = p.z - Math.cos(a) * d
        points.set([x, (height ? height(x, z) : p.y) + 0.12, z], (i + 1) * 3)
      }
      g.attributes.position.needsUpdate = true
    },
  }
}
// Ring that spreads and fades: a noise, a shock, a landing.
export function ripples(parent, count = 10) {
  const pool = Array.from({ length: count }, () => {
    const mesh = new T.Mesh(new T.RingGeometry(0.9, 1, 48).rotateX(-PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }))
    mesh.visible = false
    parent.add(mesh)
    return { mesh, t: 1, r: 1, life: 1 }
  })
  let next = 0
  return {
    ring(p, r = 6, color = 0xffffff, life = 0.7) {
      const o = pool[next++ % count]
      Object.assign(o, { t: 0, r, life })
      o.mesh.visible = true
      o.mesh.position.set(p.x, p.y + 0.14, p.z)
      o.mesh.material.color.copy(bright(color, 1.5))
    },
    update(dt) {
      for (const o of pool) if (o.mesh.visible) {
        o.t += dt / o.life
        o.mesh.scale.setScalar(Math.max(0.01, o.r * (1 - (1 - o.t) ** 2)))
        o.mesh.material.opacity = Math.max(0, 0.8 * (1 - o.t))
        if (o.t >= 1) o.mesh.visible = false
      }
    },
  }
}
// Soft smoke that always faces the camera: it swells, thins out and lets the light
// through at its top. alpha and seed travel with each instance.
function puffs(parent, limit) {
  const g = new T.PlaneGeometry(2, 2), thin = new T.InstancedBufferAttribute(new Float32Array(limit * 2), 2)
  thin.setUsage(T.DynamicDrawUsage)
  g.setAttribute('thin', thin)
  const mesh = new T.InstancedMesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    // The alpha of the frame marks the characters: leave it alone.
    blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    vertexShader: `
      attribute vec2 thin;
      varying vec2 q; varying vec2 v; varying vec3 tone;
      void main(){
        q=position.xy; v=thin; tone=instanceColor;
        vec4 at=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        float size=length(instanceMatrix[0].xyz);
        // Never a wall of smoke in front of the lens.
        v.x*=smoothstep(.5,2.6,-at.z);
        gl_Position=projectionMatrix*(at+vec4(position.xy*size,0.,0.));
      }`,
    fragmentShader: `
      varying vec2 q; varying vec2 v; varying vec3 tone;
      float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
      float cloud(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
      void main(){
        float a=v.y*6.283; vec2 p=mat2(cos(a),-sin(a),sin(a),cos(a))*q+v.y*19.;
        float n=cloud(p*2.1)*.62+cloud(p*4.7)*.38, r=length(q);
        float body=1.-smoothstep(.28+.5*n,.52+.48*n,r);
        float k=body*v.x*(.62+.5*n);
        if(k<.004)discard;
        gl_FragColor=vec4(tone*(.66+.34*smoothstep(-.7,.8,q.y+.5*(n-.5))),k);
      }`,
  }), limit)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parent.add(mesh)
  return { mesh, thin }
}
// Particles for dust, embers, splinters, splashes. Two draws for the whole trial:
// big ones are smoke, small ones are grains.
export function motes(parent, limit = 420) {
  const paint = new T.MeshBasicMaterial({ transparent: true, opacity: 0.92 })
  // A grain that brushes the lens would fill the picture: it shrinks on the way.
  paint.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed*=smoothstep(.3,4.6,-(modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).z);\n#endif')
  }
  const mesh = new T.InstancedMesh(new T.OctahedronGeometry(1, 0), paint, limit), many = Math.ceil(limit / 2), smoke = puffs(parent, many)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const none = new T.Matrix4().makeScale(0, 0, 0), color = new T.Color(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), at = new T.Vector3(), s = new T.Vector3()
  for (const [o, n] of [[mesh, limit], [smoke.mesh, many]]) for (let i = 0; i < n; i++) {
    o.setMatrixAt(i, none)
    o.setColorAt(i, color.set(0xffffff))
  }
  parent.add(mesh)
  const list = Array.from({ length: limit }, () => ({ life: 0 })), clouds = Array.from({ length: many }, () => ({ life: 0 }))
  let next = 0, last = 0
  const born = (o, p, { speed, up, life, fall, spread }) => {
    const a = Math.random() * TAU, r = Math.sqrt(Math.random())
    return Object.assign(o, {
      x: p.x + Math.cos(a) * r * spread, y: p.y + 0.15, z: p.z + Math.sin(a) * r * spread,
      vx: Math.cos(a) * r * speed, vy: up * (0.5 + Math.random() * 0.7), vz: Math.sin(a) * r * speed,
      life, age: 0, fall, spin: Math.random() * 9,
    })
  }
  return {
    mesh,
    spray(p, { count = 16, color: hex = 0xcbb489, power = 1, speed = 5, up = 4, size = 0.09, life = 0.8, fall = 12, spread = 0.4 } = {}) {
      if (size >= 0.14 && power <= 1) {
        // Fewer, larger, slower: the same quantity of dust, seen as a cloud.
        const n = Math.max(1, Math.round(count * 0.42))
        for (let i = 0; i < n; i++) {
          const k = last++ % many
          born(clouds[k], p, { speed: speed * 0.5, up: up * 0.34, life: life * 1.5 + 0.5, fall: 0, spread })
          clouds[k].size = size * (3 + Math.random() * 2.4)
          smoke.mesh.setColorAt(k, color.set(hex).multiplyScalar(0.72 + Math.random() * 0.24))
          smoke.thin.setY(k, Math.random())
        }
        smoke.mesh.instanceColor.needsUpdate = true
        return
      }
      for (let i = 0; i < count; i++) {
        const k = next++ % limit
        born(list[k], p, { speed, up, life, fall, spread })
        list[k].size = size * (0.6 + Math.random() * 0.8)
        mesh.setColorAt(k, color.set(hex).multiplyScalar(power * (0.8 + Math.random() * 0.4)))
      }
      mesh.instanceColor.needsUpdate = true
    },
    update(dt) {
      for (let i = 0; i < limit; i++) {
        const o = list[i]
        if (!o.life) continue
        o.age += dt
        if (o.age >= o.life) {
          o.life = 0
          mesh.setMatrixAt(i, none)
          continue
        }
        o.vy -= o.fall * dt
        o.x += o.vx * dt
        o.y += o.vy * dt
        o.z += o.vz * dt
        const k = o.size * (1 - (o.age / o.life) ** 2)
        mesh.setMatrixAt(i, m.compose(at.set(o.x, o.y, o.z), q.setFromEuler(e.set(o.spin * o.age, o.spin, 0)), s.set(k, k * 1.5, k)))
      }
      mesh.instanceMatrix.needsUpdate = true
      let alive = false
      for (let i = 0; i < many; i++) {
        const o = clouds[i]
        if (!o.life) continue
        alive = true
        o.age += dt
        const t = o.age / o.life
        if (t >= 1) {
          o.life = 0
          smoke.mesh.setMatrixAt(i, none)
          continue
        }
        const slow = Math.exp(-2.6 * dt)
        o.vx *= slow
        o.vz *= slow
        o.vy = o.vy * slow + 0.25 * dt
        o.x += o.vx * dt
        o.y += o.vy * dt
        o.z += o.vz * dt
        const k = o.size * (0.45 + 0.85 * Math.sqrt(t))
        smoke.mesh.setMatrixAt(i, m.makeScale(k, k, k).setPosition(o.x, o.y + k * 0.35, o.z))
        smoke.thin.setX(i, 0.62 * Math.min(1, t * 9) * (1 - t) ** 1.4)
      }
      smoke.mesh.visible = alive
      if (alive) smoke.mesh.instanceMatrix.needsUpdate = smoke.thin.needsUpdate = true
    },
  }
}
// Cart with wheels that turn with the distance covered.
export function cart(parent, mat, p, yaw = 0) {
  const root = build(parent, mat, { ...p, yaw }, shapes.cartBody)
  const wheels = [-1, 1].map((s) => {
    const w = build(root, mat, { x: s * 0.98, y: 0.62, z: 0.3 }, shapes.wheel)
    return w
  })
  let roll = 0
  return {
    root, wheels,
    roll(metres) {
      roll -= metres / 0.6
      for (const w of wheels) w.rotation.x = roll
    },
  }
}
// Many copies of one shape, moved one by one: a crowd of attackers, arrows, debris.
export function troop(parent, mat, count, draw) {
  const b = new Batch(), holder = new T.Group()
  draw(b)
  const model = b.mesh(holder, mat), geometry = model.geometry
  const mesh = new T.InstancedMesh(geometry, mat, count)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parent.add(mesh)
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), at = new T.Vector3(), s = new T.Vector3()
  const none = new T.Matrix4().makeScale(0, 0, 0)
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, none)
  return {
    mesh, count,
    set(i, { x, y, z, yaw = 0, pitch = 0, roll = 0, scale = 1 }) {
      mesh.setMatrixAt(i, m.compose(at.set(x, y, z), q.setFromEuler(e.set(pitch, yaw, roll)), s.setScalar(scale)))
      mesh.instanceMatrix.needsUpdate = true
    },
    hide(i) {
      mesh.setMatrixAt(i, none)
      mesh.instanceMatrix.needsUpdate = true
    },
    tint(i, hex) {
      mesh.setColorAt(i, new T.Color(hex))
      mesh.instanceColor.needsUpdate = true
    },
  }
}
