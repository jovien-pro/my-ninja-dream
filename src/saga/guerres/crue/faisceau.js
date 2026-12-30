import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from 'three'
import { clamp } from '../../../geo.js'

// The beam of a lamp: a soft cone in the damp air, the oval it draws on what it
// meets, water or ground, and a real light there, so that a face lights up.
const { max, hypot, exp, sin, cos, PI } = Math
function cone(n = 28, m = 6) {
  const p = [], idx = []
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) p.push(cos((i / n) * 2 * PI), sin((i / n) * 2 * PI), j / m)
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1) }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3))
  g.setIndex(idx)
  return g
}
// `de()` is where the lamp is. `vise(x, z)` moves the light, `force` 0…1 lights
// it, `large` is the half width of the oval in metres. `eau`: it falls on water,
// and the ripples break it into threads. `rond` makes the oval alone brighter.
export function faisceau(t, { de, large = 1.7, portee = 35, force = 1, teinte = [1, 0.86, 0.6], lampe = 1, eau = 0, rond = 1 } = {}) {
  const page = t.vu && typeof document !== 'undefined', but = { x: de().x, z: de().z - 4 }, me = { x: but.x, z: but.z, y: 0, large, force, vu: 0, vite: 9 }
  const feu = t.lanterne({ sorte: 0, x: me.x, y: 0, z: me.z, taille: 0.001, feu: 0, force: lampe })
  let g = null, air = null, tache = null
  if (page) {
    const L = t.ctx.game.light.u, base = { transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide }, commun = { rock: L.rock, now: { value: 0 }, force: { value: 0 }, teinte: { value: teinte }, eau: { value: eau }, night: L.night }
    air = new Mesh(cone(), new ShaderMaterial({ ...base, uniforms: { ...commun, a: { value: new Vector3() }, b: { value: new Vector3() }, u: { value: new Vector3() }, v: { value: new Vector3() } },
      vertexShader: `uniform vec3 a,b,u,v;varying float k,nu;varying vec3 n,e;varying vec2 w;
void main(){k=position.z;
 // Whoever stands in the beam and looks at the lamp does not see the air in between.
 vec3 A=(modelMatrix*vec4(a,1.)).xyz,D=(modelMatrix*vec4(b,1.)).xyz-A,h=cameraPosition-A;float s=clamp(dot(h,D)/max(dot(D,D),.01),0.,1.);nu=smoothstep(1.,2.6,length(h-D*s)/max(length(u)*s,.25));
 vec3 d=u*position.x+v*position.y;vec3 p=mix(a,b,k)+d*mix(.03,1.,k);n=normalize(d);vec4 q=modelViewMatrix*vec4(p,1.);n=normalize(mat3(modelViewMatrix)*n);e=normalize(-q.xyz);w=vec2(k*6.,position.x*2.+position.y);gl_Position=projectionMatrix*q;}`,
      fragmentShader: `uniform sampler2D rock;uniform float now,force,night;uniform vec3 teinte;varying float k,nu;varying vec3 n,e;varying vec2 w;
void main(){float f=abs(dot(normalize(n),normalize(e)));float m=texture2D(rock,w*.09+vec2(-now*.02,now*.013)).r;
 float a=pow(f,1.8)*(.05+.2*pow(1.-k,1.6))*smoothstep(0.,.04,k)*smoothstep(1.,.82,k)*(.6+.8*m)*mix(.45,1.,night)*force*nu;if(a<.003)discard;gl_FragColor=vec4(teinte*a,1.);}` }))
    tache = new Mesh(new PlaneGeometry(2, 2, 10, 10), new ShaderMaterial({ ...base, uniforms: { ...commun, teinte: { value: teinte.map((c) => c * rond) } },
      vertexShader: 'varying vec2 q,w;void main(){q=uv*2.-1.;vec4 p=modelMatrix*vec4(position,1.);w=p.xz;gl_Position=projectionMatrix*viewMatrix*p;gl_Position.z-=.0005*gl_Position.w;}',
      fragmentShader: `uniform sampler2D rock;uniform float now,force,night,eau;uniform vec3 teinte;varying vec2 q,w;
void main(){float r=length(q),m=texture2D(rock,q*.35+now*.03).r;float a=smoothstep(1.,.55,r+.1*(m-.5))*.34+.3*smoothstep(.12,.0,abs(r-.86))*m;
 if(eau>0.){float g=texture2D(rock,w*.13+vec2(now*.02,-now*.013)).r,h=texture2D(rock,w*.19-vec2(now*.016,now*.023)+g*.1).r,fil=pow(clamp(1.-abs(g-h)*5.,0.,1.),3.);a=mix(a,smoothstep(1.,.3,r+.16*(g-.5))*(.1+.3*fil)+.12*smoothstep(.1,.0,abs(r-.9))*g,eau);}
 a*=mix(.5,1.,night)*force;if(a<.004)discard;gl_FragColor=vec4(teinte*a,1.);}` }))
    g = new Group()
    for (const o of [air, tache]) o.frustumCulled = false, o.layers.set(2), (o.renderOrder = 18), g.add(o)
    t.ctx.root.add(g)
  }
  const d = new Vector3(), u = new Vector3(), v = new Vector3()
  // What the light meets, as seen from the lamp.
  const fond = (x, z) => max(t.sol(x, z), t.b.eau?.surface(x, z) ?? -1e3)
  Object.assign(me, {
    but,
    vise(x, z, net = false) {
      const o = de(), l = hypot(x - o.x, z - o.z), k = l > portee ? portee / l : 1
      but.x = o.x + (x - o.x) * k, but.z = o.z + (z - o.z) * k
      if (net) me.x = but.x, me.z = but.z
    },
    eclaire: (p, plus = 0) => me.vu > 0.4 && hypot(p.x - me.x, p.z - me.z) < me.large + plus,
    update(dt, time) {
      const o = de(), k = 1 - exp(-dt * me.vite)
      me.x += (but.x - me.x) * k, me.z += (but.z - me.z) * k
      me.y = fond(me.x, me.z)
      me.vu += (clamp(me.force) - me.vu) * (1 - exp(-dt * 6))
      Object.assign(feu, { x: me.x, y: me.y + 0.9, z: me.z, but: me.vu })
      if (!g) return
      g.visible = me.vu > 0.01
      const l = hypot(me.x - o.x, me.z - o.z) || 1, loin = clamp(1 + l * 0.022, 1, 1.9)
      d.set(me.x - o.x, me.y - o.y, me.z - o.z).normalize()
      u.set(-d.z, 0, d.x).normalize(), v.copy(d).cross(u).normalize()
      const q = air.material.uniforms
      q.a.value.set(o.x, o.y, o.z), q.b.value.set(me.x, me.y, me.z)
      q.u.value.copy(u).multiplyScalar(me.large), q.v.value.copy(v).multiplyScalar(me.large)
      q.now.value = time % 1000, q.force.value = me.vu
      tache.position.set(me.x, me.y + 0.05, me.z)
      tache.rotation.set(-PI / 2, 0, Math.atan2(-(me.x - o.x), -(me.z - o.z)))
      tache.scale.set(me.large, me.large * loin, 1)
    },
    clear() { feu.clear?.(); if (g) g.removeFromParent(), g.traverse((c) => { c.geometry?.dispose(), c.material?.dispose() }) },
  })
  t.props.add(me)
  return me
}
