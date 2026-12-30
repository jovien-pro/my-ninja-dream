import { province } from './provinces.js'
import * as T from 'three'
import { hash, sample } from './relief.js'

// Animated by the vertex shaders. The CPU only rebuilds a small table of
// flight paths when the player enters a different patch of countryside.
const TAU = Math.PI * 2
const attributes = (mesh, name, length, n = 4) => {
  const data = new T.InstancedBufferAttribute(new Float32Array(length * n), n)
  data.setUsage(T.DynamicDrawUsage)
  mesh.setAttribute(name, data)
  return data
}
function actor(group, geometry, uniforms, vertexShader, fragmentShader, points = false, solid = false) {
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    // Wings, body and tail overlap: only they need to hide one another.
    depthWrite: solid,
    side: T.DoubleSide,
    forceSinglePass: true,
  })
  const obj = points ? new T.Points(geometry, material) : new T.Mesh(geometry, material)
  obj.frustumCulled = false
  obj.layers.set(2)
  obj.visible = false
  group.add(obj)
  return obj
}
const solidPigment = `
varying vec4 paint;
void main(){
  // A bird that has faded out must not hide the air behind it.
  if(paint.a<.02)discard;
  gl_FragColor=paint;
}
`

function flock(group, uniforms) {
  const g = new T.InstancedBufferGeometry()
  const vertices = [],
    pigments = [],
    tri = []
  // +Z is the beak. A shade below zero marks the horn of the beak.
  function point(x, y, z, c) {
    vertices.push(x, y, z)
    pigments.push(c)
    return pigments.length - 1
  }
  function quad(a, b, c, d) {
    tri.push(a, b, c, a, c, d)
  }
  const mix = (a, b, t) => a + (b - a) * t
  // Closed rings from the rump to the forehead: [z, y, half width, half height, shade].
  function hull(rows, sides, tone) {
    let last
    for (const [z, y, w, h, c] of rows) {
      const row = []
      for (let i = 0; i < sides; i++) {
        const a = (i * TAU) / sides
        row.push(point(Math.sin(a) * w, y + Math.cos(a) * h, z, tone(c, Math.cos(a))))
      }
      if (last) for (let i = 0; i < sides; i++) quad(row[i], row[(i + 1) % sides], last[(i + 1) % sides], last[i])
      last = row
    }
  }
  hull(
    [
      [-0.3, 0.02, 0.012, 0.012, 0.6],
      [-0.235, 0.014, 0.043, 0.034, 0.68],
      [-0.12, 0.004, 0.073, 0.067, 0.8],
      [0.02, 0, 0.088, 0.086, 0.88],
      [0.13, 0.01, 0.078, 0.076, 0.9],
      [0.21, 0.029, 0.054, 0.053, 0.9],
      [0.262, 0.043, 0.051, 0.05, 0.94],
      [0.302, 0.045, 0.043, 0.043, 0.94],
      [0.33, 0.04, 0.022, 0.024, 0.9],
    ],
    8,
    (c, up) => c * (0.82 + 0.18 * up),
  )
  // Beak, slightly hooked over the lower half, and an eye on each side.
  hull(
    [
      [0.32, 0.041, 0.0175, 0.0165, -1],
      [0.355, 0.038, 0.0115, 0.0115, -1],
      [0.384, 0.031, 0.006, 0.007, -0.8],
      [0.392, 0.021, 0.001, 0.001, -0.55],
    ],
    6,
    (c, up) => c * (0.86 + 0.14 * up),
  )
  for (const s of [-1, 1])
    quad(
      point(s * 0.0465, 0.059, 0.299, 0.06),
      point(s * 0.0435, 0.067, 0.288, 0.06),
      point(s * 0.0505, 0.057, 0.278, 0.06),
      point(s * 0.0505, 0.048, 0.289, 0.06),
    )
  // One vane: shaft from a to b, widest past the middle, rounded at the end.
  function feather(a, b, width, drop, base, end, profile) {
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      l = Math.hypot(dx, dz),
      nx = -dz / l,
      nz = dx / l
    let last
    for (const [t, w] of profile) {
      const x = mix(a[0], b[0], t),
        y = mix(a[1], b[1], t) - drop * t * t,
        z = mix(a[2], b[2], t),
        c = mix(base, end, t)
      const row = [
        point(x - nx * w * width, y - 0.004, z - nz * w * width, c * 0.8),
        point(x, y + 0.004, z, c * 1.08),
        point(x + nx * w * width, y - 0.004, z + nz * w * width, c * 0.92),
      ]
      if (last) for (let i = 0; i < 2; i++) quad(row[i], row[i + 1], last[i + 1], last[i])
      last = row
    }
    const tip = point(b[0], b[1] - drop, b[2], end * 0.9)
    tri.push(last[0], last[1], tip, last[1], last[2], tip)
  }
  for (const s of [-1, 1]) {
    // Primaries fan out of the hand and only separate towards the tip.
    for (let i = 0; i < 7; i++) {
      const t = i / 6,
        a = -1.42 + 1.32 * t,
        reach = 0.2 + 0.17 * Math.sin(t * 1.75)
      const x = mix(0.49, 0.615, t),
        z = mix(0.02, 0.105, t)
      feather(
        [s * x, mix(0.052, 0.02, t), z],
        [s * (x + Math.cos(a) * reach), mix(0.03, -0.045, t), z + Math.sin(a) * reach],
        0.04 - 0.012 * t,
        0.012,
        0.62,
        0.26,
        [
          [0, 0.8],
          [0.5, 1],
          [0.84, 0.72],
        ],
      )
    }
    // Secondaries overlap into one scalloped trailing edge.
    for (let i = 0; i < 7; i++) {
      const x = 0.07 + i * 0.066,
        y = 0.05 + 0.02 * Math.sin(i * 0.5)
      feather(
        [s * x, y, 0.05],
        [s * (x + 0.008 + i * 0.005), y - 0.012, -0.176 - 0.022 * Math.sin(i * 0.5 + 0.2)],
        0.045,
        0.006,
        0.76,
        0.42,
        [
          [0, 0.9],
          [0.84, 1],
        ],
      )
    }
    // Arm: a cambered surface over the quills, closed below.
    let last
    for (const [x, y, front, rear, h] of [
      [0.02, 0.04, 0.15, -0.075, 0.03],
      [0.12, 0.062, 0.176, -0.055, 0.03],
      [0.26, 0.078, 0.206, -0.03, 0.026],
      [0.41, 0.075, 0.226, -0.005, 0.022],
      [0.54, 0.052, 0.204, 0.03, 0.016],
      [0.64, 0.024, 0.158, 0.07, 0.01],
      [0.72, 0, 0.112, 0.094, 0.003],
    ]) {
      const at = (t, up, c) => point(s * x, y + up, mix(front, rear, t), c * mix(1, 0.8, x))
      const row = [at(0, 0, 0.84), at(0.3, h, 1), at(0.68, h * 0.72, 0.9), at(1, 0.001, 0.66), at(0.55, -h * 0.35, 0.62)]
      if (last) for (let i = 0; i < 5; i++) quad(row[i], last[i], last[(i + 1) % 5], row[(i + 1) % 5])
      last = row
    }
  }
  // Tail fan, the middle vanes on top.
  for (const i of [-3, 3, -2, 2, -1, 1, 0]) {
    const a = i * 0.17
    feather(
      [i * 0.0085, 0.016 - Math.abs(i) * 0.002, -0.23],
      [Math.sin(a) * 0.25, 0.022 - Math.abs(i) * 0.004, -0.22 - Math.cos(a) * 0.215],
      0.029,
      -0.004,
      0.7,
      0.36,
      [
        [0, 0.6],
        [0.45, 1],
        [0.84, 0.95],
      ],
    )
  }
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('shade', new T.Float32BufferAttribute(pigments, 1))
  g.setIndex(tri)
  const count = 128
  const path = attributes(g, 'path', count),
    course = attributes(g, 'course', count),
    bird = attributes(g, 'bird', count)
  const obj = actor(
    group,
    g,
    uniforms,
    `
    uniform float t,night,dusk;
    uniform vec3 sky;
    attribute vec4 path,course,bird;
    attribute float shade;
    varying vec4 paint;
    void main(){
      float seed=bird.y;
      float time=t*course.y+course.x;
      float leg=path.w+bird.z+sin(t*.561+seed)*.585;
      vec2 dir=vec2(cos(time),sin(time));
      vec2 tangent=normalize(vec2(-dir.y,dir.x*course.z))*sign(course.y);
      vec3 pos=path.xyz+vec3(dir.x*leg,1.377*sin(time*2.+course.w)+.526*sin(t*.915+seed),dir.y*leg*course.z);
      pos.y+=bird.z*.278;
      float flap=t*(14.41+1.59*sin(seed))+seed;
      float lift=smoothstep(-.392,.214,sin(t*1.193+seed*.512));
      float a=abs(position.x);
      float reach=smoothstep(.096,.912,a);
      float beat=.169+(.131+.752*lift)*sin(flap-.851*reach);
      float bank=.286*sign(course.y)+.166*sin(time*2.+course.w);
      vec3 local=position;
      local.y+=sin(beat)*a;
      local.x*=cos(beat);
      local.z-=reach*.056*cos(flap-.73)*lift;
      local.xy=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*local.xy;
      local.y-=.036*sin(flap)*lift;
      local*=bird.x;
      pos+=vec3(-tangent.y*local.x+tangent.x*local.z,local.y,tangent.x*local.x+tangent.y*local.z);
      float d=distance(pos,cameraPosition);
      vec3 feathers=mix(vec3(.052,.037,.033),vec3(.923,.862,.704),bird.w)*shade;
      if(shade<0.)feathers=vec3(.71,.39,.075)*(.42+.58*bird.w)*-shade;
      feathers*=vec3(1.,1.-dusk*.25,1.-dusk*.59);
      vec3 color=mix(feathers,sky,(1.-exp(-d*.00256))*.756);
      paint=vec4(color*(1.-.85*night),smoothstep(4.,13.,d)*(1.-smoothstep(119.,187.,d)));
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`,
    solidPigment,
    false,
    true,
  )
  obj.name = 'Volées'
  let stamp = ''
  return (p, site, biome, o) => {
    const step = 164
    const ix = Math.round((p.x + o.x) / step),
      iz = Math.round((p.z + o.z) / step)
    const key = [site?.id, biome, ix, iz, o.x, o.z].join()
    if (stamp === key) return
    stamp = key
    let i = 0
    function gather(x, y, z, r, h, speed, size, n, light, offset = 0) {
      const seed = hash(Math.round(x * 11), Math.round(z * 13))
      for (let j = 0; j < n && i < count; j++, i++) {
        const rand = (k) => hash(j + Math.floor(seed * 1000), k * 13)
        const wing = j % 2 === 0 ? 1 : -1
        const lag = Math.ceil(j / 2)
        const wide = (lag * 1.533 + rand(2)) * wing
        const lead = offset - ((lag * (1.986 + rand(1) * 0.774)) / r) * Math.sign(speed)
        path.setXYZW(i, x, y + rand(17) * 0.768, z, r)
        course.setXYZW(i, lead, speed / r, h / r, seed * 6.28)
        bird.setXYZW(
          i,
          size * (0.875 + rand(3) * 0.258),
          rand(7) * 9.93,
          wide,
          light * (0.718 + 0.281 * rand(6)),
        )
      }
    }
    if (site?.id === 'iwa') {
      gather(0, 33.76, 2, 23.41, 12.51, 8.15, 1.091, 8, 0.045, -2.631)
      // Rock doves sweep across the sun court below the monumental arch.
      gather(0, 8.372, 28.36, 8.821, 9.784, 5.08, 0.757, 5, 0.916, -0.916)
      gather(4, 64.11, -78, 48.75, 28.55, -9.41, 1.354, 6, 0.189, 0.317)
      gather(79, 35.67, 43, 22.72, 31.61, -6.719, 0.856, 4, 0.788, 2.13)
      gather(-86, 45.64, 4, 26.721, 20.53, 7.15, 1.067, 5, 0.059, 3.54)
    } else if (site?.style === 'valley') {
      gather(0, 12.127, 3, 21.211, 9.15, 8.14, 1.056, 7, 0.048, -0.94)
      gather(-6, 68.72, -81, 36.121, 23.719, -9.776, 1.217, 8, 0.129, 2.71)
    }
    // A regular world-space grid keeps groups independent of tile motion.
    const gulls = ['coast', 'ocean', 'mist', 'marsh'].includes(biome)
    const raptors = ['desert', 'alpine', 'volcanic', 'cloud'].includes(biome)
    if (site && site.id !== 'iwa' && site.style !== 'valley') {
      const seed = hash(site.x + 91, site.z - 17)
      const port = gulls || ['port', 'dock', 'island'].includes(province(site.id)?.profile)
      const high = ['ame', 'kumo', 'newleaf', 'ryuran'].includes(site.id)
      gather(
        2 + seed * 16,
        (high ? 55 : 29) + seed * 13,
        30,
        42,
        31,
        8.35,
        1.21,
        raptors ? 3 : 6,
        port ? 0.94 : 0.11,
        seed * TAU,
      )
      gather(
        -39 + seed * 51,
        (high ? 43 : 23) + 7 * seed,
        67,
        24,
        19,
        -6.27,
        0.855,
        4,
        port ? 0.81 : 0.27,
        seed * TAU,
      )
    }
    for (let k = ix - 1; k <= ix + 1; k++)
      for (let l = iz - 1; l <= iz + 1; l++) {
        const seed = hash(k, l)
        if (seed < 0.139) continue
        const x = (k + 0.134 * (seed - 0.5)) * step,
          z = (l + 0.117 * (hash(l, k) - 0.5)) * step
        if (site && Math.hypot(x - o.x, z - o.z) < 217) continue
        const r = 26 + seed * 21
        let level = 0
        for (let j = 0; j < 8; j++) {
          const u = (j * TAU) / 8
          level = Math.max(level, sample(x + Math.cos(u) * r, z + Math.sin(u) * r * 0.763).height)
        }
        const elevation = gulls ? 15 : raptors ? 38 : 29
        gather(
          x - o.x,
          level - o.y + elevation + seed * 9,
          z - o.z,
          r,
          r * 0.763,
          6.83 + seed * 5.117,
          raptors ? 1.289 : 0.93,
          Math.floor(raptors ? 2 + seed * 3 : 4 + seed * 5),
          gulls ? 0.943 : 0.081,
          seed * TAU,
        )
      }
    for (const attr of [path, course, bird]) attr.needsUpdate = true
    g.instanceCount = i
    obj.visible = i > 0
  }
}

function dust(group, uniforms) {
  const geometry = new T.BufferGeometry(),
    pts = []
  for (let i = 0; i < 216; i++) pts.push(hash(i, 237), hash(i, 408), hash(i, 717))
  geometry.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  const obj = actor(
    group,
    geometry,
    uniforms,
    `
    uniform float t,rocky,night,reflecting;
    uniform vec3 hero,grid;
    varying vec4 paint;
    void main(){
      vec3 span=vec3(24.,7.,24.);
      float seed=position.z*137.;
      vec3 q=span*position;
      q.x+=t*(.311+position.y*.25+rocky*.76)+.318*sin(t*.93+seed);
      q.z+=t*.163+.715*sin(t*.561+seed*.982);
      q.y+=t*.101+.354*cos(t*1.169+seed*.413);
      vec3 a=mod(q-(grid+hero)+span*.5,span)-span*.5;
      float fade=1.-smoothstep(8.,11.88,length(a.xz));
      fade*=1.-smoothstep(2.42,3.51,abs(a.y));
      vec3 pos=a+hero+vec3(0.,2.214,0.);
      vec4 mv=viewMatrix*vec4(pos,1.);
      float alpha=smoothstep(1.42,3.18,-mv.z)*fade*(.456+.317*sin(seed+1.866*t));
      float brightness=mix(1.09,.791,rocky)*(.973+.583*night);
      paint=vec4(mix(vec3(1.632,1.369,.588),vec3(1.872,.941,.266),rocky)*brightness,alpha*(1.-reflecting));
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp((23.+19.*position.x)/max(.51,-mv.z),1.01,7.11);
    }`,
    `
    varying vec4 paint;
    void main(){
      vec2 a=gl_PointCoord-.5;
      float glow=1.-smoothstep(.007,.229,dot(a,a));
      gl_FragColor=vec4(paint.rgb,paint.a*glow*glow);
    }`,
    true,
  )
  obj.name = 'Pollen'
  obj.renderOrder = 34
  return obj
}

// The clay kilns are fixed to the same arc as the potters' lane in stoneIwa.
// At altitude the larger translucent wisps represent wind-borne dry earth.
function plumes(group, uniforms) {
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  g.setIndex([0, 1, 2, 0, 2, 3])
  const puffs = []
  for (let side of [-1, 1]) {
    for (let i of [0, 2, 3, 4]) {
      const seed = hash(side, i)
      for (let k = 0; k < 11; k++)
        puffs.push(side * (91.01 + 6.151 * Math.cos(i * 1.863)), 6.84, 5 + 13.53 * i, seed + k / 11)
    }
    for (const [x, y, z] of [
      [43, 24, -39],
      [74, 17, -83],
      [52, 28, 30],
      [94, 33, 56],
      [17, 22, -58],
    ]) {
      for (let k = 0; k < 5; k++) puffs.push(side * x, y, z, 4 + hash(x, side) + k * 0.2)
    }
  }
  g.setAttribute('source', new T.InstancedBufferAttribute(new Float32Array(puffs), 4))
  g.instanceCount = puffs.length / 4
  const obj = actor(
    group,
    g,
    uniforms,
    `
    attribute vec4 source;
    uniform float t;
    varying vec4 vapor;
    varying vec2 mistUV;
    void main(){
      float haze=step(3.,source.w);
      float seed=dot(source.xz,vec2(.71,.34));
      float age=fract(source.w+t*mix(.124,.043,haze));
      vec3 p=source.xyz;
      p.x+=age*(1.76+age*6.42+.937*sin(seed+t*.739))*(1.+haze*1.965);
      p.z+=age*1.533*sin(seed*.541+t*.719+age*3.756);
      p.y+=age*(13.78+1.674*sin(seed+age*4.771+t*.782));
      vec4 mv=viewMatrix*vec4(p,1.);
      vec2 scale=mix(vec2(.436+age*3.741,.872+age*3.425),vec2(14.86,5.183)+age*3.973,haze);
      mv.xy+=position.xy*scale;
      float density=mix(.294,.117,haze)*smoothstep(0.,.132,age)*(1.-smoothstep(.313,1.,age));
      density*=smoothstep(2.,11.,-mv.z)*(1.-smoothstep(118.,220.,-mv.z));
      vapor=vec4(age,seed,density,haze);
      mistUV=position.xy;
      gl_Position=projectionMatrix*mv;
    }`,
    `
    uniform float t,night,dusk;
    uniform sampler2D rock;
    varying vec4 vapor;
    varying vec2 mistUV;
    void main(){
      vec2 uv=mistUV*vec2(.227,.174)+vec2(vapor.y*.71+.021*t,vapor.x-.051*t);
      float cloud=.74*texture2D(rock,uv).r+.26*texture2D(rock,uv*2.761).r;
      float alpha=(1.-smoothstep(.013,1.,dot(mistUV,mistUV)+.54*(cloud-.5)))*vapor.z;
      vec3 smoke=mix(vec3(.535,.487,.397),vec3(.932,.724,.512),vapor.x);
      vec3 color=mix(smoke,vec3(.873,.536,.278),vapor.w);
      gl_FragColor=vec4(color*vec3(1.,1.-dusk*.19,1.-dusk*.32)*(1.-.859*night),alpha*(.384+1.174*cloud));
    }`,
  )
  obj.name = 'Fours et falaises'
  obj.renderOrder = 31
  return obj
}
function butterflies(group, uniforms) {
  const g = new T.InstancedBufferGeometry()
  const vertices = [],
    swatches = []
  // First coordinate: from the root of the wing to its margin, or -1 on the body.
  // Second: along the margin, plus 2 on the hindwing.
  const add = (x, y, z, u, v) => (vertices.push(x, y, z), swatches.push(u, v))
  // Pointed forewings with a hollow outer edge, scalloped hindwings with a short tail.
  const fore = [
    [0.12, 0.17],
    [0.34, 0.47],
    [0.58, 0.7],
    [0.8, 0.83],
    [0.94, 0.82],
    [0.99, 0.71],
    [0.92, 0.54],
    [0.88, 0.37],
    [0.86, 0.2],
    [0.76, 0.07],
    [0.5, 0.0],
    [0.2, -0.045],
  ]
  const hind = [
    [0.22, 0.02],
    [0.55, 0.01],
    [0.75, -0.1],
    [0.79, -0.26],
    [0.72, -0.4],
    [0.67, -0.54],
    [0.54, -0.6],
    [0.46, -0.79],
    [0.37, -0.64],
    [0.23, -0.6],
    [0.1, -0.36],
  ]
  for (const s of [-1, 1])
    for (const [edge, n] of [
      [hind, 2],
      [fore, 0],
    ]) {
      const root = [0.02, n ? 0 : 0.014]
      const at = ([x, z], k, v) => {
        const X = root[0] + (x - root[0]) * k
        // Wings at rest are raised a little and the pair in front lies on top.
        return [s * X, 0.02 + 0.24 * X - (n ? 0.012 : 0) - 0.05 * k * k * X, root[1] + (z - root[1]) * k, k, v + n]
      }
      for (let i = 1; i < edge.length; i++) {
        const u = (i - 1) / (edge.length - 1),
          v = i / (edge.length - 1)
        const a = at(edge[i - 1], 0.62, u),
          b = at(edge[i], 0.62, v),
          c = at(edge[i - 1], 1, u),
          d = at(edge[i], 1, v)
        for (const p of [at(root, 0, u), a, b, a, c, d, a, d, b]) add(...p)
      }
    }
  // Furry thorax, slender abdomen, round head and clubbed antennae.
  let ring
  for (const [z, r, y] of [
    [-0.52, 0.008, -0.03],
    [-0.38, 0.04, -0.018],
    [-0.12, 0.034, 0.004],
    [0.03, 0.062, 0.018],
    [0.15, 0.046, 0.022],
    [0.2, 0.05, 0.02],
    [0.262, 0.012, 0.012],
  ]) {
    const next = Array.from({ length: 5 }, (_, i) => [r * Math.sin((i * TAU) / 5), y + r * Math.cos((i * TAU) / 5), z, -1, z])
    if (ring)
      for (let i = 0; i < 5; i++) {
        const k = (i + 1) % 5
        for (const p of [ring[i], next[i], next[k], ring[i], next[k], ring[k]]) add(...p)
      }
    ring = next
  }
  for (const s of [-1, 1]) {
    const w = 0.0085
    for (const [x, y, z, X, Y, Z, q] of [
      [0.018, 0.045, 0.235, 0.1, 0.12, 0.43, w],
      [0.1, 0.12, 0.43, 0.2, 0.15, 0.6, w],
      [0.19, 0.147, 0.58, 0.225, 0.155, 0.64, w * 2.4],
    ])
      for (const p of [
        [s * (x - w), y, z],
        [s * (x + w), y, z],
        [s * (X + q), Y, Z],
        [s * (x - w), y, z],
        [s * (X + q), Y, Z],
        [s * (X - q), Y, Z],
      ])
        add(...p, -1, 0.3)
  }
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('vein', new T.Float32BufferAttribute(swatches, 2))
  g.instanceCount = 0
  const roost = attributes(g, 'roost', 36)
  const obj = actor(
    group,
    g,
    uniforms,
    `
    uniform float t,night;
    uniform vec3 hero;
    attribute vec4 roost;
    attribute vec2 vein;
    varying vec2 wing;
    varying vec4 paint;
    void main(){
      float seed=roost.w*6.28;
      float age=seed+t*(.941+roost.w*.67);
      float bank=.39*sin(age*2.613);
      float phase=seed+t*(32.324+roost.w*9.137);
      float fold=.4+sin(phase)*.72;
      vec3 p=roost.xyz;
      p.x+=.861*sin(age)+.388*cos(age*1.77);
      p.z+=.678*cos(age)+.374*sin(age*1.514);
      p.y+=.419*sin(age*2.039)+.051*cos(phase)+.282*sin(age*.429);
      float avoid=1.-smoothstep(.067,2.127,length(hero.xz-p.xz));
      p.y+=avoid*1.362;
      vec3 q=position;
      if(vein.x>=0.){
        q.y+=abs(q.x)*sin(fold);
        q.x*=cos(fold);
      }
      q.xy=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*q.xy;
      q.xz=mat2(cos(age),-sin(age),sin(age),cos(age))*q.xz;
      p+=q*(.059+.031*roost.w);
      float d=distance(cameraPosition,p);
      wing=vein;
      vec3 tint=mix(vec3(1.69,.537,.044),vec3(1.73,1.421,.743),smoothstep(.34,.751,roost.w));
      float alpha=smoothstep(.86,2.33,d)*(1.-smoothstep(10.,15.66,d))*(1.-night);
      paint=vec4(tint,alpha);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    `
      varying vec2 wing;
      varying vec4 paint;
      void main(){
        if(paint.a<.02)discard;
        const vec3 soot=vec3(.078,.031,.023);
        vec3 c=paint.rgb;
        if(wing.x<0.)c=soot*mix(1.,2.6,step(.5,fract(wing.y*14.)));
        else{
          float along=fract(wing.y),r=wing.x;
          // Veins open like a fan, towards a dark border dotted with cream.
          float cell=abs(fract(along*6.)-.5);
          float vein=smoothstep(.5-.05/max(r,.12),.5,cell)*smoothstep(.1,.3,r);
          float border=smoothstep(.76,.82,r+.05*cos(along*37.7));
          c*=mix(.72,1.12,smoothstep(.05,.6,r));
          c=mix(c,soot,max(.82*vein,border));
          vec2 dot2=vec2((fract(along*12.)-.5)*.9,(r-.905)*7.);
          c=mix(c,vec3(1.35,1.2,.86),1.-smoothstep(.2,.3,length(dot2)));
          // An eye spot on each hindwing.
          if(wing.y>=2.){
            float eye=length(vec2((along-.56)*r*2.1,r-.56));
            c=mix(c,soot,1.-smoothstep(.12,.14,eye));
            c=mix(c,vec3(.24,.52,1.25),1.-smoothstep(.06,.08,eye));
          }
        }
        gl_FragColor=vec4(c,paint.a);
      }`,
    false,
    true,
  )
  obj.name = 'Papillons'
  let stamp = ''
  return (green, p, o) => {
    obj.visible = green
    if (!green) return
    const ix = Math.round((p.x + o.x) / 7),
      iz = Math.round((p.z + o.z) / 7)
    const key = [ix, iz, o.x, o.z].join()
    if (key === stamp) return
    stamp = key
    let i = 0
    for (let j = ix - 3; j <= ix + 3; j++)
      for (let k = iz - 3; k <= iz + 3; k++) {
        if (hash(j, k) > 0.654 || i >= 36) continue
        const x = j * 7 + (hash(j + 71, k) - 0.5) * 5,
          z = k * 7 + (hash(j, k + 72) - 0.5) * 5
        const location = sample(x, z)
        if (location.water || location.road < 2.88 || location.urban || location.shore < 4) continue
        roost.setXYZW(i++, x - o.x, location.height - o.y + 1.15, z - o.z, hash(j - 29, k - 17))
      }
    roost.needsUpdate = true
    g.instanceCount = i
  }
}
// Workshop steam and hearth smoke are tied to the same parcels as
// the rendered roofs. Never move a plume as a LOD switches underneath it.
function hearths(group, uniforms) {
  const node = plumes(group, uniforms)
  node.name = 'Foyers'
  const source = attributes(node.geometry, 'source', 16 * 11)
  let last,
    ox = Infinity,
    oz = Infinity
  return (site, p, far, extensions) => {
    if (last === site && Math.hypot(p.x - ox, p.z - oz) < 46) return
    ox = p.x
    oz = p.z
    last = site
    const style = province(site?.id)
    node.visible = false
    if (!style || site.id === 'ryuran') return
    let n = 0
    const smoke = (x, y, z) => {
      const r = hash(x, z)
      for (let j = 0; j < 11 && n < source.count; j++) source.setXYZW(n++, x, y, z, r + j / 11)
    }
    if (['forge', 'bath', 'kiln', 'tea', 'harvest'].includes(style.trade))
      for (const shop of far.userData.workshops || [])
        smoke(shop.x + Math.sin(shop.a) * -0.75, shop.y + 3.06, shop.z - Math.cos(shop.a) * 0.75)
    for (const roof of extensions.lots) {
      if (roof.kind !== 'house' || Math.abs(roof.x - ox) > 186 || Math.abs(roof.z - oz) > 186) continue
      if (hash(roof.z + 143, roof.x) > 0.145 || !Number.isFinite(roof.h)) continue
      smoke(roof.x, roof.h - 0.41, roof.z)
      if (n >= source.count) break
    }
    node.geometry.instanceCount = n
    node.visible = n > 0
    source.needsUpdate = true
  }
}
export function airlife(scene) {
  const group = new T.Group()
  group.name = 'Vie aérienne'
  scene.add(group)
  const uniforms = {
    t: { value: 0 },
    night: { value: 0 },
    dusk: { value: 0 },
    hero: { value: new T.Vector3() },
    grid: { value: new T.Vector3() },
    rock: { value: null },
    sky: { value: new T.Vector3() },
    rocky: { value: 0 },
    reflecting: { value: 0 },
  }
  group.visible = false
  const route = flock(group, uniforms),
    particles = dust(group, uniforms),
    smoke = plumes(group, uniforms),
    fireplaces = hearths(group, uniforms),
    insects = butterflies(group, uniforms)
  return function update(time, p, active, biome, origin, light, far, extensions) {
    const iwa = active?.id === 'iwa'
    group.visible = true
    fireplaces(active, p, far, extensions)
    const green = ['forest', 'jungle', 'marsh', 'plains'].includes(biome)
    const u = light.u
    uniforms.t.value = time
    uniforms.night.value = u.night.value
    uniforms.dusk.value = u.dusk.value
    uniforms.rocky.value = +(iwa || biome === 'volcanic' || biome === 'desert')
    uniforms.hero.value.copy(p)
    uniforms.grid.value.set(origin.x % 24, origin.y % 7, origin.z % 24)
    uniforms.sky.value.copy(u.climate.value)
    uniforms.rock.value = u.rock.value
    uniforms.reflecting = u.reflecting
    particles.visible =
      uniforms.rocky.value > 0 || (green && (active?.kind !== 'leaf' || p.z > 195 || Math.abs(p.x) > 185))
    smoke.visible = iwa && p.x * p.x + p.z * p.z < 310 * 310
    route(p, active, biome, origin)
    insects(
      green && active?.kind !== 'town' && active?.kind !== 'leaf' && uniforms.night.value < 0.5,
      p,
      origin,
    )
  }
}
