import { AdditiveBlending, Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, Matrix4, Mesh, NormalBlending, PlaneGeometry, Quaternion, ShaderMaterial, Vector3 } from 'three'
import { Batch, CLOTH, V, WOOD } from '../../../geo.js'

// Everything that flies over a battlefield: dust, sparks, straw, petals,
// splinters, and the long arrows of fishermen.
const vertex = `
attribute vec4 aPlace,aVitesse,aForme,aTeinte;
uniform float now;
uniform vec4 brise;
varying vec2 q;varying vec4 c;varying float age,kind,seed;varying vec3 p;
void main(){
  float t=now-aPlace.w,x=t/aVitesse.w;
  kind=floor(aForme.x);seed=fract(aForme.x);
  if(t<0.||x>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  float drag=aForme.z;
  vec3 a=aPlace.xyz+aVitesse.xyz*(1.-exp(-drag*t))/drag;
  a.y-=.5*aForme.w*t*t;
  a.xz+=brise.xy*brise.w*(kind<1.5?.55:.9)*t*min(t,2.)*(kind==1.?0.:.6);
  if(kind>1.5)a+=.14*vec3(sin(t*3.1+seed*40.),.5*sin(t*4.3+seed*9.),cos(t*2.7+seed*23.));
  float size=aForme.y*(kind<.5?.35+1.5*(1.-exp(-2.4*t)):1.);
  q=position.xy*2.;age=x;c=aTeinte;
  vec4 v=viewMatrix*vec4(a,1.);
  p=a;
  if(kind==1.){
    // A spark is drawn along its own flight.
    vec3 w=(viewMatrix*vec4(aVitesse.xyz*exp(-drag*t)-vec3(0.,aForme.w*t,0.),0.)).xyz;
    vec2 d=normalize(w.xy+1e-4),s=vec2(-d.y,d.x);
    v.xy+=d*position.y*size*(1.+.5*length(w))+s*position.x*size*.5;
  }else{
    float r=kind<.5?seed*6.28+t*.2*(seed-.5):seed*6.28+t*(3.+5.*seed);
    float e=kind>1.5?abs(cos(t*(2.6+3.*seed)+seed*30.))*.8+.2:1.;
    v.xy+=mat2(cos(r),sin(r),-sin(r),cos(r))*(position.xy*vec2(1.,e))*size;
  }
  gl_Position=projectionMatrix*v;
}`
const fragment = `
varying vec2 q;varying vec4 c;varying float age,kind,seed;varying vec3 p;
uniform sampler2D rock,depthTex;uniform vec2 pixel;uniform vec3 eye;uniform float night,dusk,near,far;
float line(float z){return near*far/(far-z*(far-near));}
void main(){
  float r=length(q),a=0.;
  vec3 tone=c.rgb;
  if(kind<.5){
    float n=texture2D(rock,q*.19+seed*7.).r*.62+texture2D(rock,q*.47-seed*3.+age*.12).r*.38;
    a=smoothstep(1.,.12,r+.75*(.62-n))*smoothstep(0.,.07,age)*pow(1.-age,1.35);
    tone*=.72+.55*n+.16*q.y;
  }else if(kind<1.5){
    a=smoothstep(1.,.0,abs(q.x))*smoothstep(1.,.4,abs(q.y))*(1.-age*age);
    gl_FragColor=vec4(tone*tone*7.*a*c.a,a*c.a);
    return;
  }else if(kind<2.5){
    a=step(r+.45*q.x*q.x+.14*sin(q.y*9.),.72)*smoothstep(1.,.82,age);
    tone*=.8+.35*q.y;
  }else{
    a=step(abs(q.x),.14)*step(abs(q.y),.96)*smoothstep(1.,.82,age);
  }
  float d=distance(eye,p);
  a*=c.a*(kind<.5?smoothstep(.5,3.2,d):1.);
  if(a<.004)discard;
  tone*=mix(vec3(1.),vec3(.16,.22,.42),night);
  tone*=mix(vec3(1.),vec3(1.06,.68,.5),dusk);
  gl_FragColor=vec4(tone,a);
}`
export const POUSSIERE = 0, ETINCELLE = 1, PETALE = 2, PAILLE = 3
export function nuee({ parent, light, brise, count = 1500 }) {
  const u = light.u, now = { value: 0 }, plane = new PlaneGeometry(1, 1)
  const uniforms = { now, brise, rock: u.rock, depthTex: u.depthTex, pixel: u.pixel, eye: u.eye, night: u.night, dusk: u.dusk, near: { value: 0.18 }, far: { value: 780 } }
  const make = (n, blending) => {
    const g = new InstancedBufferGeometry()
    g.index = plane.index
    g.setAttribute('position', plane.attributes.position)
    const buffers = ['aPlace', 'aVitesse', 'aForme', 'aTeinte'].map((name) => {
      const a = new InstancedBufferAttribute(new Float32Array(n * 4), 4)
      a.setUsage(DynamicDrawUsage)
      g.setAttribute(name, a)
      return a
    })
    buffers[0].array.fill(-1e6)
    const mesh = new Mesh(g, new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, transparent: true, depthWrite: false, blending }))
    mesh.frustumCulled = false
    mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
    mesh.layers.set(2)
    mesh.renderOrder = blending === AdditiveBlending ? 22 : 21
    parent.add(mesh)
    return { mesh, buffers, n, next: 0, until: 0, from: n, to: 0 }
  }
  const soft = make(count, NormalBlending), bright = make(400, AdditiveBlending), tone = new Color(), origin = new Vector3()
  function add(kind, x, y, z, vx, vy, vz, life, size, colour, { drag = 1.6, fall = 0, alpha = 1, wait = 0 } = {}) {
    const pool = kind === ETINCELLE ? bright : soft, i = pool.next, [a, b, c, d] = pool.buffers
    pool.next = (i + 1) % pool.n
    a.array.set([x - origin.x, y - origin.y, z - origin.z, now.value + wait], i * 4)
    b.array.set([vx, vy, vz, life], i * 4)
    c.array.set([kind + 0.999 * Math.random(), size, drag, fall], i * 4)
    tone.set(colour)
    d.array.set([tone.r, tone.g, tone.b, alpha], i * 4)
    pool.until = Math.max(pool.until, now.value + wait + life)
    pool.touched = true
  }
  const r = (a, b) => a + (b - a) * Math.random()
  const api = {
    add,
    // Feet, falls, stones: a ring of dust pushed outwards.
    souffle(x, y, z, { n = 10, r: reach = 0.6, size = 0.9, colour = 0xb9a583, force = 1.6, life = 1.5, alpha = 0.34 } = {}) {
      for (let i = 0; i < n; i++) {
        const a = r(0, 6.283), d = r(0.2, 1) * reach
        add(POUSSIERE, x + d * Math.sin(a), y + r(0.05, 0.25), z + d * Math.cos(a), force * Math.sin(a) * r(0.4, 1), r(0.2, 0.9) * force * 0.5, force * Math.cos(a) * r(0.4, 1), r(0.7, 1.2) * life, r(0.6, 1.25) * size, colour, { alpha: alpha * r(0.6, 1), drag: 2.2 })
      }
    },
    choc(x, y, z, { n = 7, force = 5, colour = 0xffc46b } = {}) {
      for (let i = 0; i < n; i++) add(ETINCELLE, x, y, z, r(-1, 1) * force, r(-0.2, 1.1) * force, r(-1, 1) * force, r(0.12, 0.42), r(0.018, 0.04), colour, { drag: 3.4, fall: 7 })
    },
    copeaux(x, y, z, { n = 8, force = 3.4, colour = 0xb98a55, kind = PAILLE, size = 0.12, life = 1.1 } = {}) {
      for (let i = 0; i < n; i++) add(kind, x + r(-0.2, 0.2), y + r(-0.2, 0.2), z + r(-0.2, 0.2), r(-1, 1) * force, r(0.1, 1) * force, r(-1, 1) * force, r(0.6, 1.2) * life, r(0.6, 1.3) * size, colour, { drag: 1.5, fall: 5.5 })
    },
    voile(x, y, z, radius, { n = 14, size = 4.5, colour = 0xb7a78a, life = 6, alpha = 0.3, vx = 0, vz = 0 } = {}) {
      for (let i = 0; i < n; i++) add(POUSSIERE, x + r(-1, 1) * radius, y + r(0, 2.6), z + r(-1, 1) * radius, vx + r(-0.5, 0.5), r(0, 0.35), vz + r(-0.5, 0.5), r(0.7, 1.25) * life, r(0.7, 1.3) * size, colour, { alpha: alpha * r(0.5, 1), drag: 0.35 })
    },
    update(dt, base) {
      now.value += dt
      // The scene moves under the hero in the provinces: carry the cloud along.
      if (base.distanceToSquared(origin) > 1e-6) {
        for (const { buffers: [a], n } of [soft, bright]) for (let i = 0; i < n; i++) {
          a.array[i * 4] += origin.x - base.x
          a.array[i * 4 + 1] += origin.y - base.y
          a.array[i * 4 + 2] += origin.z - base.z
        }
        soft.touched = bright.touched = true
        origin.copy(base)
      }
      for (const pool of [soft, bright]) {
        pool.mesh.visible = pool.until > now.value
        if (pool.touched) for (const b of pool.buffers) b.needsUpdate = true
        pool.touched = false
      }
    },
    clear() {
      for (const { mesh } of [soft, bright]) {
        mesh.removeFromParent()
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      plane.dispose()
    },
  }
  return api
}

// Volleys. An arrow flies to a chosen place, and stays where it falls.
export function volees({ parent, celMat, dust, count = 320 }) {
  const b = new Batch()
  b.lathe(0, 0, 0, [[-0.5, 0.006], [0.42, 0.0062], [0.44, 0.0095], [0.5, 0.008], [0.6, 0.001]], (i, j) => (j > 2 ? 0x9aa5ae : 0xb79a55), WOOD, 5)
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI * 2) / 3, x = Math.sin(a), z = Math.cos(a)
    b.skin([[V(0.006 * x, -0.47, 0.006 * z), V(0.045 * x, -0.5, 0.045 * z)], [V(0.006 * x, -0.3, 0.006 * z), V(0.034 * x, -0.33, 0.034 * z)]], () => (k ? 0xe8dcc4 : 0xa8372c), CLOTH, true, false)
  }
  const shape = b.mesh(parent, celMat), mesh = new InstancedMesh(shape.geometry, celMat, count)
  shape.removeFromParent()
  mesh.frustumCulled = false
  mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
  mesh.layers.set(2)
  mesh.renderOrder = 3
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  parent.add(mesh)
  const shafts = Array.from({ length: count }, () => ({ on: false })), m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0), dir = new Vector3(), one = new Vector3(1, 1, 1), at = new Vector3(), base = new Vector3()
  let next = 0, live = 0
  const place = (s, i, origin) => {
    q.setFromUnitVectors(up, dir.set(s.dx, s.dy, s.dz).normalize())
    one.setScalar(s.scale)
    mesh.setMatrixAt(i, m.compose(at.set(s.x - origin.x, s.y - origin.y, s.z - origin.z), q, one))
  }
  return {
    // a and b: { x, y, z }. `land(b)` is called at impact and may return a holder
    // { p, yaw } on which the shaft stays, or false when it breaks.
    tire(a, b, { life = 1.5, high = 9, wait = 0, land = null, stay = 14, scale = 1 } = {}) {
      const s = shafts[next]
      next = (next + 1) % count
      Object.assign(s, { on: true, a: { ...a }, b: { ...b }, t: -wait, life, high, land, stay, scale, stuck: null, x: a.x, y: a.y, z: a.z, dx: 0, dy: 1, dz: 0, fixed: false })
      return s
    },
    update(dt, origin) {
      const moved = base.distanceToSquared(origin) > 1e-6
      base.copy(origin)
      live = 0
      shafts.forEach((s, i) => {
        if (!s.on) return
        live = i + 1
        s.t += dt
        if (s.t < 0) return mesh.setMatrixAt(i, m.makeScale(0, 0, 0))
        const x = s.t / s.life
        if (x < 1) {
          s.x = s.a.x + (s.b.x - s.a.x) * x
          s.z = s.a.z + (s.b.z - s.a.z) * x
          s.y = s.a.y + (s.b.y - s.a.y) * x + 4 * s.high * x * (1 - x)
          s.dx = s.b.x - s.a.x
          s.dz = s.b.z - s.a.z
          s.dy = s.b.y - s.a.y + 4 * s.high * (1 - 2 * x)
          return place(s, i, origin)
        }
        if (!s.fixed) {
          s.fixed = true
          const held = s.land?.(s.b)
          if (held === false) {
            s.on = false
            dust?.copeaux(s.b.x, s.b.y, s.b.z, { n: 3, force: 2, colour: 0xb79a55 })
            return mesh.setMatrixAt(i, m.makeScale(0, 0, 0))
          }
          const l = Math.hypot(s.dx, s.dy, s.dz), deep = 0.34
          s.x = s.b.x - (s.dx / l) * deep
          s.y = s.b.y - (s.dy / l) * deep
          s.z = s.b.z - (s.dz / l) * deep
          if (held) s.stuck = { on: held, x: s.x - held.p.x, y: s.y - held.p.y, z: s.z - held.p.z, yaw: held.yaw, dx: s.dx, dz: s.dz }
          return place(s, i, origin)
        }
        if (s.t > s.life + s.stay) {
          s.on = false
          return mesh.setMatrixAt(i, m.makeScale(0, 0, 0))
        }
        if (s.stuck) {
          const { on, x: u, y: v, z: w, yaw } = s.stuck, r = on.yaw - yaw, c = Math.cos(r), d = Math.sin(r)
          s.x = on.p.x + c * u + d * w
          s.y = on.p.y + v
          s.z = on.p.z + c * w - d * u
          s.dx = c * s.stuck.dx + d * s.stuck.dz
          s.dz = c * s.stuck.dz - d * s.stuck.dx
          place(s, i, origin)
        } else if (moved) place(s, i, origin)
      })
      mesh.count = live
      mesh.visible = live > 0
      if (live) mesh.instanceMatrix.needsUpdate = true
    },
    // Everything in the air falls short: a gust, or a drum that stops.
    souffle(k = 0.4) {
      for (const s of shafts) if (s.on && !s.fixed && s.t > 0) s.life = Math.max(s.t + 0.05, s.life * (1 + k))
    },
    clear() {
      mesh.removeFromParent()
      mesh.dispose()
      mesh.geometry.dispose()
    },
  }
}
