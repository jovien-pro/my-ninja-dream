import * as T from 'three'
import { head } from './glsl.js'
import { brightest } from './blend.js'

const CAPACITY = 420
const vert = `
attribute vec3 from,to;
attribute vec3 stroke;
uniform float girth;
uniform vec2 veilSize;
varying vec2 at;
varying float lenW,power,wide;
varying vec3 world;
void main(){
  vec3 a=(viewMatrix*vec4(from,1.)).xyz,b=(viewMatrix*vec4(to,1.)).xyz;
  // Keep segments crossing the near plane from flipping over the screen.
  a.z=min(a.z,-.12);b.z=min(b.z,-.12);
  float u=position.y*.5+.5;
  vec3 mid=mix(a,b,u);
  wide=mix(stroke.x,stroke.y,u)*girth;
  float px=-mid.z/(projectionMatrix[1][1]*veilSize.y*.5);
  wide=max(wide,px*.8);
  vec2 dir=b.xy/-b.z-a.xy/-a.z;
  dir=dot(dir,dir)>1e-10?normalize(dir):vec2(0.,1.);
  float halo=wide*7.;
  vec3 p=mid;
  p.xy+=vec2(-dir.y,dir.x)*position.x*halo+dir*position.y*halo*.5;
  lenW=length(b-a);
  at=vec2(position.x*7.,(u*lenW+position.y*halo*.5)/wide);
  lenW/=wide;
  power=stroke.z;
  world=mix(from,to,u);
  gl_Position=projectionMatrix*vec4(p,1.);
}`
const frag = head + `
uniform vec3 deep,mid,hot;
uniform float gain,cover;
varying vec2 at;
varying float lenW,power,wide;
varying vec3 world;
void main(){
  float y=at.y-clamp(at.y,0.,lenW);
  float r=length(vec2(at.x,y));
  float fall=sat(1.-r/7.);
  float core=1.-smoothstep(.55,1.25,r);
  float glow=exp(-r*.78)*fall;
  vec3 s=sceneAt(screenUV());
  float soft=sat((length(s-eye)-length(world-eye)+.16)*5.);
  vec3 c=hot*core+mid*glow*1.15+deep*fall*fall*.16;
  gl_FragColor=vec4(c*power*gain*soft,core*cover*min(1.,gain)*soft);
}`

export function bolts(air) {
  const quad = new T.PlaneGeometry(2, 2),
    spare = []
  let s = 7741
  const rnd = (a = 1, b) => {
    s = (Math.imul(s ^ (s >>> 15), 2246822519) + 3266489917) | 0
    const f = ((s ^ (s >>> 13)) >>> 0) / 4294967296
    return b === undefined ? f * a : a + f * (b - a)
  }
  function build() {
    const g = new T.InstancedBufferGeometry()
    g.index = quad.index
    g.setAttribute('position', quad.attributes.position)
    for (const k of ['from', 'to', 'stroke']) {
      const a = new T.InstancedBufferAttribute(new Float32Array(CAPACITY * 3), 3)
      a.setUsage(T.DynamicDrawUsage)
      g.setAttribute(k, a)
    }
    const u = { ...air.shared }
    for (const k of ['deep', 'mid', 'hot']) u[k] = { value: new T.Vector3() }
    for (const k of ['gain', 'cover', 'girth']) u[k] = { value: 1 }
    const mesh = new T.Mesh(
      g,
      new T.ShaderMaterial({ name: 'craft/bolt', uniforms: u, vertexShader: vert, fragmentShader: frag, side: T.DoubleSide, ...brightest }),
    )
    mesh.name = 'craft/bolt'
    mesh.frustumCulled = false
    mesh.renderOrder = 6
    return mesh
  }
  let mesh, n
  function segment(a, b, w0, w1, power) {
    if (n >= CAPACITY) return
    const { from, to, stroke } = mesh.geometry.attributes
    from.setXYZ(n, a.x, a.y, a.z)
    to.setXYZ(n, b.x, b.y, b.z)
    stroke.setXYZ(n++, w0, w1, power)
  }
  const side = new T.Vector3(),
    lift = new T.Vector3(),
    axis = new T.Vector3()
  // Midpoint displacement gives the large zigzags first, then the small ones.
  function path(a, b, o) {
    const levels = o.levels ?? 5,
      count = 1 << levels
    const pts = Array(count + 1)
    pts[0] = a.clone()
    pts[count] = b.clone()
    const length = a.distanceTo(b)
    if (length < 0.01) return
    axis.subVectors(b, a).normalize()
    side.set(axis.y, axis.z, axis.x).cross(axis).normalize()
    lift.crossVectors(axis, side)
    let amp = length * (o.jag ?? 0.16)
    const sx = side.clone(),
      sy = lift.clone()
    for (let step = count; step > 1; step >>= 1) {
      for (let i = step >> 1; i < count; i += step) {
        const p = pts[i - (step >> 1)].clone().lerp(pts[i + (step >> 1)], rnd(0.4, 0.6))
        const t = rnd(Math.PI * 2),
          d = amp * rnd(0.35, 1)
        p.addScaledVector(sx, Math.cos(t) * d).addScaledVector(sy, Math.sin(t) * d)
        if (o.floor) p.y = Math.max(p.y, o.floor(p.x, p.z) + 0.05)
        pts[i] = p
      }
      amp *= 0.54
    }
    const width = o.width ?? 0.05,
      power = o.power ?? 1,
      thin = o.thin ?? 0.6
    for (let i = 0; i < count; i++) {
      const u = i / count
      segment(pts[i], pts[i + 1], width * (1 - thin * u), width * (1 - thin * (u + 1 / count)), power)
      if (o.forks && i > 1 && i < count - 2 && rnd() < o.forks) {
        const dir = pts[i + 1].clone().sub(pts[i]).normalize()
        const t = rnd(Math.PI * 2),
          k = rnd(0.5, 1.15)
        dir.addScaledVector(sx, Math.cos(t) * k).addScaledVector(sy, Math.sin(t) * k).normalize()
        const end = pts[i].clone().addScaledVector(dir, length * rnd(0.12, 0.34) * (1 - 0.4 * u))
        path(pts[i], end, {
          ...o,
          levels: Math.max(2, levels - 2),
          width: width * (1 - thin * u) * 0.52,
          power: power * 0.7,
          forks: levels > 4 ? o.forks * 0.7 : 0,
          thin: 0.85,
        })
      }
    }
  }
  function redraw(target, trace) {
    mesh = target
    n = 0
    trace(path, rnd)
    const g = mesh.geometry
    g.instanceCount = n
    for (const k of ['from', 'to', 'stroke']) {
      g.attributes[k].clearUpdateRanges()
      g.attributes[k].addUpdateRange(0, n * 3)
      g.attributes[k].needsUpdate = true
    }
  }
  function take(palette, options = {}) {
    const m = spare.pop() || build()
    const u = m.material.uniforms
    for (const k of ['deep', 'mid', 'hot']) u[k].value.fromArray(options[k] ?? palette[k])
    u.gain.value = 1
    u.cover.value = options.cover ?? 0
    u.girth.value = options.girth ?? 1
    m.geometry.instanceCount = 0
    air.scene.add(m)
    return m
  }
  function give(m) {
    m.removeFromParent()
    spare.push(m)
  }
  function prime() {
    const m = take({ deep: [0, 0, 0], mid: [0, 0, 0], hot: [0, 0, 0] })
    m.geometry.instanceCount = 1
    return () => give(m)
  }
  return { take, give, redraw, prime, rnd }
}
