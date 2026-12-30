import * as T from 'three'
import { V, Batch, group, array, sin, cos, TAU, METAL, CLOTH } from './geo.js'

// Keep the flame in the plane of the blade and draw its halo on a ribbon
// facing the camera, so it remains visible from the side. Layer 2 is excluded
// from the orthographic shadow passes.
function flame(parent) {
  const mat = new T.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneFactor,
    blendSrcAlpha: T.ZeroFactor,
    blendDstAlpha: T.OneFactor,
    forceSinglePass: true,
    vertexShader: `
  varying vec2 st;
  void main(){
    st=vec2(uv.x*1.17-.03,(uv.y-.5)*.37);
    vec3 shaft=normalize(modelViewMatrix[0].xyz);
    vec3 up=normalize(cross(vec3(0.,0.,1.),shaft));
    vec4 origin=modelViewMatrix*vec4(st.x,0.,0.,1.);
    origin.xyz+=up*st.y;
    origin.z+=.029;
    gl_Position=projectionMatrix*origin;
  }`,
    fragmentShader: `
  uniform float time;
  varying vec2 st;
  void main(){
   float pulse=.93+.07*sin(time*6.8);
   float s=clamp(st.x,.147,.987);
   float d=distance(st,vec2(s,.014*s*s));
   float width=.021+.015*(1.-s)+.0027*sin(46.*s-13.*time);
   float glow=exp(-d/width)*pulse;
   float hotspot=exp(-28.*distance(st,vec2(.138,.0)));
   float blaze=exp(-d*152.)*smoothstep(.15,.23,s)*(.74+.26*sin(4.*s-time*6.));
   float spark=length((st-vec2(.20+.73*fract(time*.683),.015))*vec2(.22,1.));
   vec3 c=vec3(1.,.101,.049)*(glow*1.11+hotspot*1.16);
   c+=vec3(1.56,.31,.141)*(blaze+exp(-74.*spark));
   c+=vec3(.497,.18,.031)*exp(-17.*d)*(.36+.2*sin(time*7.-26.*s));
   for(int i=0;i<14;i++){
     float j=float(i);
     float t=fract(j*.381966+time*(.34+.012*j));
     vec2 ember=vec2(.11+.973*t, .143*sqrt(t)*sin(5.69*j+1.12*t+1.762*j));
     vec2 r=(st-ember)*vec2(.58,1.);
     float rad=length(r);
     c+=vec3(1.,.31,.055)*sin(t*3.1416)*(7.2*exp(-rad*461.)+1.04*exp(-rad*109.));
   }
   gl_FragColor=vec4(c,0.);
  }`,
  })
  const halo = new T.Mesh(new T.PlaneGeometry(1, 1), mat)
  halo.frustumCulled = false
  halo.layers.set(2)
  parent.add(halo)
  return mat.uniforms.time
}
// The luminous cores write depth, which keeps tiny particles in focus
// even when the scenery behind the hand is well outside the focal plane.
function embers(parent, mat) {
  const b = new Batch()
  for (let i = 0; i < 14; i++) {
    b.face(V(), V(1, 0, 0), V(1, 1, 0), V(0, 1, 0), 0xffc066, 26)
  }
  const sparks = b.mesh(parent, mat)
  sparks.frustumCulled = false
  sparks.layers.set(2)
  const pos = sparks.geometry.attributes.position
  return (time) => {
    for (let j = 0; j < 14; j++) {
      const t = (j * 0.381966 + time * (0.34 + 0.012 * j)) % 1
      const x = 0.11 + 0.973 * t,
        y = -0.143 * Math.sqrt(t) * sin(7.452 * j + 1.12 * t)
      const z = 0.078 * cos(j * 2.88 + t * 4)
      const r = 0.0038 * sin(Math.PI * t) * (0.89 + 0.41 * cos(j * 4.631))
      pos.setXYZ(4 * j, x - 4 * r, y, z)
      pos.setXYZ(4 * j + 1, x, y - r, z)
      pos.setXYZ(4 * j + 2, x + 1.8 * r, y, z)
      pos.setXYZ(4 * j + 3, x, y + r, z)
    }
    pos.needsUpdate = true
  }
}
// The scabbard remains strapped to the jacket. The hilt uses exactly
// the same brass fittings as the handheld sword but has no fire pass.
function scabbard(chest, mat, hilt) {
  const carrier = group(chest, 0.295, 0.595, 0.205)
  carrier.rotation.z = -2.182
  const ink = 0x1e2534,
    gold = 0xe79e42,
    burgundy = 0x882c27
  const b = new Batch()
  const profile = (x, ry, rz) =>
    array(16, (i) => {
      const a = (TAU * i) / 16
      return V(x, ry * cos(a) - 0.018 * x * x, rz * sin(a))
    })
  b.skin(
    [
      profile(0.161, 0.042, 0.024),
      profile(0.2, 0.044, 0.024),
      profile(0.64, 0.037, 0.021),
      profile(1.02, 0.024, 0.016),
      profile(1.075, 0.012, 0.014),
    ],
    (i, j) => (i === 4 || i === 12 ? burgundy : j === 3 ? 0x73352a : ink),
    METAL,
  )
  for (const [x, r, w] of [
    [0.183, 0.045, 0.02],
    [0.224, 0.045, 0.008],
    [0.334, 0.042, 0.016],
    [0.644, 0.039, 0.017],
    [1.026, 0.025, 0.02],
  ]) {
    const ring = (u, q) => profile(u, r * q, (0.03 - 0.011 * x) * q)
    b.skin(
      [ring(x - w, 0.87), ring(x - w * 0.73, 1), ring(x + w * 0.73, 1), ring(x + w, 0.87)],
      (i, j) => (j === 1 ? gold : 0x9e451d),
      METAL,
    )
  }
  b.ball(1.057, -0.02, 0, 0.03, 0.021, 0.015, gold, METAL, 12)
  for (const x of [0.334, 0.644]) {
    b.box(x, -0.018 * x * x, -0.041, 0.047, 0.048, 0.074, ink, 0.006, 23)
    b.ball(x, 0, 0.028, 0.0094, 0.0094, 0.005, gold, METAL, 10)
  }
  for (const s of [-1, 1]) {
    const twist = array(98, (i) => {
      const a = (i / 97) * TAU * 4 * s
      return V(0.373 + (0.224 * i) / 97, 0.042 * cos(a) - 0.004, 0.025 * sin(a))
    })
    b.pipe(twist, 0.0055, burgundy, CLOTH, 6)
  }
  b.mesh(carrier, mat)
  carrier.add(hilt)
  return carrier
}
export function sunblade(wrist, mat, chest) {
  const socket = group(wrist, -0.024, -0.076, 0)
  socket.rotation.set(-0.772, Math.PI / 2, 0, 'YXZ')
  const b = new Batch(),
    gold = 0xe79e42,
    copper = 0xac471e,
    ink = 0x291e27
  const ferrule = (x, r, w, c, m = METAL) => b.pipe([V(x - w / 2), V(x + w / 2)], r, c, m, 24)
  ferrule(-0.025, 0.018, 0.261, 0x24334d, 23)
  for (let s of [-1, 1]) {
    const braid = array(156, (i) => {
      const a = s * TAU * (i / 24)
      return V(-0.147 + (0.236 * i) / 155, 0.0183 * cos(a), 0.0183 * sin(a))
    })
    b.pipe(braid, 0.0035, 0xa3b0bd, CLOTH, 6)
  }
  for (let x of [-0.155, -0.139, 0.078, 0.099, 0.156]) {
    ferrule(x, 0.024, 0.016, ink)
    ferrule(x, 0.0246, 0.012, gold)
    ferrule(x, 0.025, 0.004, copper)
  }
  b.ball(-0.166, 0, 0, 0.012, 0.023, 0.023, gold, METAL, 18)
  // Lacquered sword guard and a faceted ember set into the ornate centre.
  for (let s of [-1, 1]) {
    const rim = array(27, (i) => {
      const a = i / 26
      return V(0.096 + 0.067 * Math.pow(a, 1.58), s * 0.081 * a, 0)
    })
    b.pipe(
      rim,
      rim.map((_, i) => 0.022 - i * 0.00066),
      0x6f221c,
      METAL,
      12,
    )
    b.pipe(
      rim.map((p) => p.clone().add(V(0.003, 0, s * 0.01))),
      0.005,
      gold,
      METAL,
    )
    b.ball(0.134, 0, s * 0.019, 0.061, 0.043, 0.022, 0xe64624, 24, 24)
    b.ring(0.134, 0, s * 0.03, 0.059, 0.044, 0.006, gold, METAL)
    b.ring(0.134, 0, s * 0.034, 0.045, 0.032, 0.0026, 0xffcf5a, 24)
  }
  const hilt = b.mesh(socket, mat)
  const stored = hilt.clone()
  stored.visible = false
  const carrier = scabbard(chest, mat, stored)
  const edge = group(socket)
  const sections = [
    [0.142, 0.035],
    [0.208, 0.034],
    [0.314, 0.026],
    [0.839, 0.013],
    [0.972, 0.004],
    [1.046, 0.0004],
  ]
  const bands = [-1, -0.91, -0.57, 0.026, 0.36, 0.78, 0.87, 1]
  for (const s of [-1, 1]) {
    const rows = sections.map(([x, w]) =>
      bands.map((a) => V(x, w * a - 0.018 * x * x, s * w * 0.42 * (1 - Math.abs(a)))),
    )
    const cols = [0xfff9ba, 0xf02024, 0xfb1a32, 0xfffff1, 0xff412a, 0xfff3a5, 0xf85c11]
    for (let i = 0; i < 7; i++)
      b.skin(
        rows.map((row) => row.slice(i, i + 2)),
        cols[i],
        i === 0 || i === 3 || i === 5 ? 25 : 24,
        false,
        false,
      )
  }
  b.mesh(edge, mat)
  const cord = group(socket, -0.154, -0.014)
  b.pipe([V(), V(0, -0.179, 0)], 0.0046, copper, CLOTH)
  for (let i = 0; i < 17; i++) b.ball(0, -0.01 * i, 0, 0.006, 0.0037, 0.006, gold, METAL, 8)
  for (let i = 0; i < 16; i++) {
    const a = (TAU * i) / 16
    b.pipe(
      [
        V(0, -0.168, 0),
        V(0.007 * cos(a), -0.197, 0.007 * sin(a)),
        V(0.016 * cos(a), -0.255 + 0.006 * cos(4 * a), 0.016 * sin(a)),
      ],
      0.0025,
      i % 2 ? gold : copper,
      CLOTH,
    )
  }
  b.mesh(cord, mat)
  const time = flame(edge),
    sparks = embers(edge, mat)
  const q = new T.Quaternion(),
    down = V()
  function update(t, amount, holding = amount > 0.002) {
    socket.visible = holding
    stored.visible = !socket.visible
    if (!socket.visible) return
    edge.visible = amount > 0.002
    edge.position.x = 0.142 * (1 - amount)
    edge.scale.x = amount
    time.value = t
    sparks(t)
    socket.getWorldQuaternion(q)
    down
      .set(0.09 * sin(4 * t), -1, 0.057 * cos(t * 5))
      .normalize()
      .applyQuaternion(q.invert())
    cord.quaternion.setFromUnitVectors(V(0, -1), down)
  }
  return { socket, update, carrier }
}
