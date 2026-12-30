import * as T from 'three'
import {
  V,
  clamp,
  sin,
  cos,
  TAU,
  WOOD,
  WATER,
  METAL,
  GOLD,
  ROOF,
  GLASS,
  TILE,
  THATCH,
  SIGN,
  CLOTH,
} from './geo.js'
import { afterglow } from './fracturePalette.js'

const { min, max, random, sqrt } = Math
const earth = [0x86543a, 0x645443, 0xa08465, 0xaf805c, 0x564f45, 0xb7a088, 0x704433]
const wood = [0x68462c, 0x904321, 0xbb8351, 0x503225]
const slate = [0x515661, 0x68636a, 0x9d6450, 0x6e7680]
const masonry = [0xab8b6b, 0x645b55, 0x988d81, 0xd7b497]
const spray = [0.42, 1.36, 1.98]
const spark = [3.32, 1.06, 0.19]
const stoneLimit = 380,
  dustLimit = 108,
  sparkLimit = 260

// Compact the live prefix in place. On saturation, recycle successive slots
// rather than allocating and disposing objects throughout a volley.
function particles(limit) {
  const data = []
  let size = 0,
    cursor = 0
  return {
    add() {
      const i = size < limit ? size++ : cursor++ % limit
      return (data[i] ??= { pos: V(), vel: V(), scale: V(), color: new T.Color() })
    },
    each(fn) {
      for (let i = size - 1; i >= 0; i--) {
        const p = data[i]
        if (fn(p) === false) {
          data[i] = data[--size]
          data[size] = p
        }
      }
    },
    get size() {
      return size
    },
    clear() {
      size = cursor = 0
    },
  }
}

function fragmentMaterial(u, timber) {
  return new T.ShaderMaterial({
    uniforms: { night: u.night, sun: u.sun, stone: u.rock, flash: u.flare, flashColor: u.flareTint },
    defines: timber ? { SPLINTER: 1 } : {},
    vertexShader: `
    varying vec3 tint; varying vec2 chipUV;
    uniform float night; uniform vec3 sun,flashColor; uniform vec4 flash;
    void main(){
      mat3 axes=mat3(instanceMatrix);
      vec3 n=normalize(axes*(normal/max(vec3(.000001),
        vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2])))));
      vec3 d=flash.xyz-instanceMatrix[3].xyz;
      vec3 halo=.42*flashColor*flash.w/(1.+dot(d,d));
      float rim=1.-abs(dot(n,normalize(cameraPosition-instanceMatrix[3].xyz)));
      vec3 key=(.36+.14*n.y+1.35*max(dot(n,sun),0.))*mix(vec3(1.),vec3(.17,.24,.46),night);
      tint=instanceColor*(key+halo)+rim*rim*(.026+.22*halo);
      #ifdef SPLINTER
        chipUV=vec2(position.x*.27,(position.y+position.z)*.69);
      #else
        chipUV=vec2(position.x*.29,position.y*.375)+position.z*vec2(.18,.48);
      #endif
      chipUV+=instanceColor.rg;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec3 tint; varying vec2 chipUV;
    uniform sampler2D stone;
    void main(){
      vec4 f=texture2D(stone,chipUV);
      float grain=.48+.92*f.r+.29*f.a;
      #ifdef SPLINTER
        float stripe=sin(chipUV.y*89.+f.r*6.);
        grain*=.92+.19*stripe;
      #endif
      gl_FragColor=vec4(tint*grain,1.);
    }`,
  })
}

function dustMaterial(u) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { noise: u.rock, night: u.night, flash: u.flare, flashColor: u.flareTint },
    vertexShader: `
    varying vec4 tint; varying vec2 coord,roll; varying vec3 backlight;
    uniform vec4 flash; uniform vec3 flashColor; uniform float night;
    void main(){
      vec3 center=instanceMatrix[3].xyz;
      vec4 p=modelViewMatrix*vec4(center,1.);
      p.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
      coord=uv-.5;
      roll=instanceMatrix[2].xy;
      tint=vec4(instanceColor*mix(vec3(1.),vec3(.14,.21,.37),night),
        instanceMatrix[2].z*smoothstep(.35,2.4,-p.z));
      vec3 d=flash.xyz-center;
      backlight=flashColor*.39*flash.w/(2.+dot(d,d));
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader: `
    uniform sampler2D noise;
    varying vec4 tint; varying vec2 coord,roll; varying vec3 backlight;
    void main(){
      vec2 uv=coord*.46+roll.x;
      float coarse=texture2D(noise,uv-vec2(.06,.17)*roll.y).r;
      float fine=texture2D(noise,uv*3.1+vec2(.23,-.27)*roll.y+.22*coarse).r;
      float density=(.432-length(coord))+.41*(coarse-.5)+.22*(fine-.5);
      float alpha=smoothstep(.006,.31,density)*(1.-smoothstep(.39,.5,length(coord)));
      vec3 rgb=tint.rgb*(.43+.75*coarse+.45*fine+.7*coord.y);
      gl_FragColor=vec4(rgb+backlight*(1.-.55*alpha),alpha*tint.a);
    }`,
  })
}

// Each instance is a tapered ribbon following a short section of the real
// ballistic trajectory. Derive its screen-space width from the tangent.
function streakMaterial() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader: `
    varying vec4 tint; varying vec2 coord;
    void main(){
      vec3 vel=instanceMatrix[0].xyz;
      float gravity=instanceMatrix[1].x, dt=uv.y*instanceMatrix[1].y;
      vec3 p=instanceMatrix[3].xyz-vel*dt;
      p.y-=.5*gravity*dt*dt;
      vec4 view=modelViewMatrix*vec4(p,1.);
      vec2 tangent=(mat3(modelViewMatrix)*(vel+vec3(0.,gravity*dt,0.))).xy;
      vec2 across=normalize(vec2(-tangent.y,tangent.x)+vec2(.0001));
      view.xy+=across*position.x*instanceMatrix[1].z*(1.-.72*uv.y);
      tint=vec4(instanceColor,instanceMatrix[2].x);
      coord=uv;
      gl_Position=projectionMatrix*view;
    }`,
    fragmentShader: `
    varying vec4 tint; varying vec2 coord;
    void main(){
      float a=1.-abs(coord.x*2.-1.);
      float trail=(1.-coord.y)*smoothstep(0.,.09,coord.y);
      gl_FragColor=vec4(tint.rgb*(.4+1.7*a*a),a*tint.a*trail);
    }`,
  })
}

// Up to four draws for the entire salvo, independent of the number of cuts.
export function debris(scene, sim, light) {
  const stones = particles(stoneLimit),
    clouds = particles(dustLimit),
    glints = particles(sparkLimit)
  function pool(name, geo, material, limit) {
    const m = new T.InstancedMesh(geo, material, limit)
    m.name = name
    m.frustumCulled = m.visible = false
    m.count = 0
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.setColorAt(0, new T.Color())
    m.instanceColor.setUsage(T.DynamicDrawUsage)
    scene.add(m)
    return m
  }
  const chip = new T.IcosahedronGeometry(1, 1)
  const vertices = chip.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      y = vertices.getY(i),
      z = vertices.getZ(i)
    const s = 0.86 + 0.19 * sin(55 * x + 22 * y + 34 * z)
    vertices.setXYZ(i, x * s + y * 0.1, clamp(y * s, -0.59, 0.86), z * s)
  }
  chip.computeVertexNormals()
  const timber = new T.BoxGeometry(1, 1, 1, 1, 3, 1)
  const ends = timber.getAttribute('position')
  for (let i = 0; i < ends.count; i++) {
    const x = ends.getX(i),
      y = ends.getY(i),
      z = ends.getZ(i)
    ends.setXYZ(i, x + 0.148 * sin(17 * y + 4 * z + x), y * (1 - 0.41 * x), z * (1 - 0.78 * x))
  }
  timber.computeVertexNormals()
  const rock = pool('Gravats', chip, fragmentMaterial(light.u, false), stoneLimit)
  const beam = pool('Échardes', timber, fragmentMaterial(light.u, true), stoneLimit)
  const plume = pool('Poussière', new T.PlaneGeometry(1, 1), dustMaterial(light.u), dustLimit)
  const trail = pool('Étincelles', new T.PlaneGeometry(1, 1, 1, 7), streakMaterial(), sparkLimit)
  trail.renderOrder = 12
  const parts = [rock, beam, plume, trail]
  const object = new T.Object3D(),
    matrix = new T.Matrix4(),
    direct = V(),
    center = V()
  const color = new T.Color()
  const gravity = 19.7

  function puff(at, hue, size, alpha, delay, life, width, x, y, z) {
    const c = clouds.add()
    c.pos.copy(at)
    c.vel.set(x, y, z)
    c.age = -delay
    c.end = life
    c.size = size
    c.opacity = alpha
    c.width = width
    c.seed = random() * 7
    c.color.setHex(hue).multiplyScalar(0.66 + random() * 0.62)
  }
  function streak(at, velocity, hue, scale, wet, delay) {
    const p = glints.add()
    p.pos.copy(at)
    p.vel.copy(velocity)
    p.age = -delay
    p.end = (wet ? 0.61 : 0.79) + random() * 0.74
    p.length = (wet ? 0.053 : 0.12) * (0.5 + random())
    p.width = (0.031 + 0.052 * random()) * scale
    p.color.fromArray(hue).multiplyScalar(0.53 + random() * 0.64)
  }
  function emit(q, r, power, { collapse, shear, inward, cut, face, style } = {}) {
    r = min(13, r)
    const id = face?.material
    const wet = id === WATER || (cut?.wet && !face && q.y - light.u.waterY.value <= r)
    // An airburst must not produce stones in an empty sky.
    if (cut && !face && !wet && cut.r === 0 && style !== 'blade') return
    const woodHit = [WOOD, 17, THATCH, SIGN, CLOTH].includes(id)
    const roof = id === ROOF || id === TILE
    const brittle = id === GLASS || style === 'ice' || style === 'crystal'
    const metal = id === METAL || id === GOLD
    const sprayHit = wet || brittle || style === 'water'
    const dust = sprayHit
      ? 0xbfe9ff
      : woodHit
        ? 0xc39561
        : roof
          ? 0xa59c98
          : style === 'fire' || style === 'lava'
            ? 0x645651
            : style === 'sand'
              ? 0xf0bb77
              : 0xbfa382
    const tint = sprayHit ? spray : afterglow(style) || spark
    const charge = 0.67 + 0.46 * power
    const n = Math.floor((collapse ? 24 + 10 * r : 14 + 8 * r) * (shear ? 0.43 : 1))
    const speed = (0.76 * r + 3.35) * charge
    const normal = face?.normal
    const up = normal?.y ?? 1
    const base = face ? q.y : wet ? light.u.waterY.value : cut?.r ? min(q.y, cut.ground) : q.y
    const scale = sqrt(r)
    // A second impact can remove the support beneath settled debris. Lift
    // those pieces off the old floor and let them find the new crater bed.
    if (cut && !wet)
      stones.each((p) => {
        if (p.hops < 3 || p.pos.distanceToSquared(q) > (r * 1.24) ** 2) return
        p.vel
          .subVectors(p.pos, q)
          .normalize()
          .multiplyScalar(speed * 0.55)
        p.vel.y = 1.86 + scale * 1.4
        p.hops = 0
      })
    // Send chips through the hit face. On a structural failure, start along
    // the actual eaves, then force a lower front out from the foundations.
    function origin(angle, spread) {
      let x = cos(angle),
        z = sin(angle)
      center.set(q.x, base, q.z)
      if (collapse) {
        const { w, d, c, s, top, lintel } = collapse
        const reach = 1 / max(Math.abs(x), Math.abs(z))
        center.x += (x * w * c + z * d * s) * reach
        center.z += (-x * w * s + z * d * c) * reach
        center.y += shear
          ? lintel + (top - q.y - lintel) * (0.38 + random() * 0.47)
          : 0.15 + random() * r * 0.27
        x = (center.x - q.x) / max(r, w, d)
        z = (center.z - q.z) / max(r, w, d)
      } else {
        center.x += x * spread
        center.z += z * spread
        center.y += 0.07 + random() * r * (inward ? 0.06 : 0.105)
      }
      direct.set(x, 0, z)
      if (normal && up < 0.85) {
        const dot = direct.dot(normal)
        direct.addScaledVector(normal, 0.68 + random() * 0.55 - dot)
        if (dot < 0) center.addScaledVector(normal, -dot * spread)
      }
    }
    const sparks = inward ? 0 : Math.floor(n * (wet ? 1.8 : metal || brittle ? 1.48 : collapse ? 0.28 : 1))
    for (let i = 0; i < sparks; i++) {
      origin(random() * TAU, random() * r * 0.31)
      direct.multiplyScalar(speed * (0.34 + random() * 1.16))
      direct.y += (0.22 + random()) * (4 + 3.8 * scale)
      streak(center, direct, tint, (0.66 + 0.32 * scale) * (wet ? 1.96 : 1), wet, random() ** 2 * 0.31)
    }
    for (let i = 0; !wet && i < n; i++) {
      const angle = random() * TAU
      origin(angle, r * (inward ? 0.48 + random() * 0.84 : random() * 0.58))
      const p = stones.add()
      p.pos.copy(center)
      const heavy = i % 9 === 0
      const mass = heavy ? 0.91 + 0.45 * random() : 0.088 + random() ** 2 * 0.69
      const l = mass * (0.12 + 0.037 * r) * charge * (brittle ? 0.63 : inward ? 1.26 : 1)
      const splinter = woodHit || (collapse && i % 3 === 0)
      const flat = brittle || roof || metal || (collapse && i % 3 === 1)
      p.mesh = splinter ? beam : rock
      p.scale.set(
        l * (splinter ? 2.45 + random() * 2.28 : 1.42),
        l * (flat ? 0.24 : 0.43 + random() * 0.55),
        l * (splinter ? 0.58 : brittle ? 0.47 : 1.06),
      )
      const colors = splinter ? wood : flat ? slate : id === 0 || collapse ? masonry : earth
      p.color.setHex(brittle ? 0xafe2ff : colors[i % colors.length])
      if (face?.color && !brittle) p.color.lerp(color.setHex(face.color), 0.52 + 0.31 * random())
      p.color.multiplyScalar(0.73 + 0.59 * random())
      p.vel.copy(direct).multiplyScalar(speed * (0.52 + 0.63 * random()) * (heavy ? 0.74 : 1))
      p.vel.y += (shear ? -1.6 : 1.63) + (0.16 + random()) * (2 + 3.04 * scale) * charge
      p.hops = 0
      p.age = inward ? 0 : -(random() ** 2) * (heavy ? 0.169 : 0.062)
      p.end = brittle ? 1.23 + random() : 3.25 + 3.33 * random()
      p.seed = angle
      p.heavy = heavy
      p.dust = dust
      p.spin = angle
      p.pull = null
    }
    // A fast, low front gives way to slower rolling columns. Keep the
    // central silhouette readable by placing the largest puffs at the rim.
    const count = min(32, Math.ceil(n * 0.39))
    for (let i = 0; i < count; i++) {
      const a = (TAU * (i + random())) / count
      const front = !shear && !inward && i % 2 === 0
      origin(a, r * (0.19 + 0.52 * random()))
      const size = (0.68 + r * (0.29 + 0.48 * random())) * (shear ? 0.68 : 1)
      const drift = (inward ? -0.62 : front ? 1.2 : 0.38) * speed
      const delay = front || inward ? 0 : 0.106 + random() * 0.23
      const life = (inward ? 0.62 : front ? 0.83 : collapse ? 2.67 : 1.83) + random() * 0.44
      puff(
        center,
        dust,
        size,
        front ? 0.46 : 0.37,
        delay,
        life,
        front ? 1.75 : 1,
        direct.x * drift,
        front ? 0.37 : 0.81 + random() * 1.56,
        direct.z * drift,
      )
    }
  }

  function attract(q, radius, power = 0.49, duration = 0.62) {
    emit(q, radius, power, { inward: true })
    stones.each((p) => {
      if (p.pos.distanceToSquared(q) > (radius * 2.15) ** 2) return
      p.pull = (p.pivot ??= V()).copy(q)
      p.vel.subVectors(p.pos, q)
      p.hops = 0
      p.age = 0
      p.end = duration * (0.91 + random() * 0.11)
      p.lift = (0.26 + random() * 0.63) * radius
    })
  }
  function draw(mesh, p, transform) {
    mesh.setMatrixAt(mesh.count, transform)
    mesh.setColorAt(mesh.count++, p.color)
  }
  function update(dt) {
    if (!stones.size && !clouds.size && !glints.size) return
    for (const pool of parts) pool.count = 0
    stones.each((p) => {
      const { pos, vel, seed, scale, mesh } = p
      p.age += dt
      if (p.age >= p.end) return false
      if (p.age < 0) return
      let fade = clamp((p.end - p.age) * 1.63)
      if (p.pull) {
        const f = p.age / p.end
        const turn = (1.76 + 0.42 * seed) * (f + f * f)
        const x = cos(turn),
          z = sin(turn),
          radius = 1 - f * f
        pos.set(
          p.pull.x + radius * (vel.x * x - vel.z * z),
          p.pull.y + radius * vel.y + p.lift * sin(f * Math.PI),
          p.pull.z + radius * (vel.z * x + vel.x * z),
        )
        p.spin = seed + turn * 2.3
        fade = clamp((1 - f) * 4)
      } else if (p.hops < 3) {
        const step = min(p.age, dt)
        pos.addScaledVector(vel, step)
        pos.y -= 0.5 * gravity * step * step
        vel.y -= gravity * step
        if (vel.y < 0) {
          const h = sim.floor(pos.x, pos.z, 0, pos.y, true) + scale.y * 0.5
          if (pos.y < h && h < pos.y + 1.5) {
            pos.y = h
            if (p.heavy && !p.hops && vel.y < -3) {
              puff(pos, p.dust, 0.44 + scale.x * 2.1, 0.41, 0, 0.67, 1.35, vel.x * 0.18, 0.64, vel.z * 0.18)
            }
            vel.multiplyScalar(mesh === beam ? 0.39 : 0.51)
            vel.y *= -0.72
            p.hops++
            if (vel.y < 0.57) p.hops = 3
          }
        }
        p.spin += (step * (3 + seed * 1.21)) / (1 + p.hops)
      }
      object.position.copy(pos)
      object.rotation.set(p.hops >= 3 ? 0 : p.spin, seed, p.hops >= 3 ? 0 : p.spin * 0.8)
      object.scale.copy(scale).multiplyScalar(fade)
      object.updateMatrix()
      draw(mesh, p, object.matrix)
    })
    clouds.each((c) => {
      const f = (c.age += dt) / c.end
      if (f >= 1) return false
      if (f < 0) return
      const step = min(c.age, dt)
      c.pos.addScaledVector(c.vel, step)
      const drag = Math.exp(-step * 2.8)
      c.vel.x *= drag
      c.vel.z *= drag
      c.vel.y *= Math.exp(-step * 0.56)
      const size = c.size * (0.36 + 1.37 * sqrt(f))
      const opacity = c.opacity * clamp(f * 9) * (1 - f) ** 1.68
      matrix.makeScale(size * c.width, size / c.width, opacity)
      matrix.elements[8] = c.seed
      matrix.elements[9] = f
      draw(plume, c, matrix.setPosition(c.pos))
    })
    glints.each((g) => {
      const f = (g.age += dt) / g.end
      if (f >= 1) return false
      if (f < 0) return
      const step = min(g.age, dt)
      g.pos.addScaledVector(g.vel, step)
      g.pos.y -= 0.5 * gravity * step * step
      g.vel.y -= gravity * step
      matrix.set(
        g.vel.x,
        gravity,
        1 - f * f,
        g.pos.x,
        g.vel.y,
        min(g.age, g.length),
        0,
        g.pos.y,
        g.vel.z,
        g.width,
        0,
        g.pos.z,
        0,
        0,
        0,
        1,
      )
      draw(trail, g, matrix)
    })
    for (const m of parts) {
      m.visible = !!m.count
      if (m.visible)
        for (const buffer of [m.instanceMatrix, m.instanceColor]) {
          buffer.clearUpdateRanges()
          buffer.addUpdateRange(0, buffer.itemSize * m.count)
          buffer.needsUpdate = true
        }
    }
  }
  return {
    emit,
    update,
    attract,
    shift(delta) {
      for (const set of [stones, clouds, glints])
        set.each((p) => {
          p.pos.add(delta)
          p.pull?.add(delta)
        })
    },
    clear() {
      for (const set of [stones, clouds, glints]) set.clear()
      for (const mesh of parts) {
        mesh.visible = false
        mesh.count = 0
      }
    },
  }
}
