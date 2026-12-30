import { Group, PlaneGeometry, ShaderMaterial, Mesh } from 'three'
import { Batch, V, array, tint, PI, TAU, sin, cos, clamp, GOLD, WOOD } from './geo.js'
import { SKIN } from './stallWares.js'
import { broth, hoop, noodles, noriSheet, oil, porkSlice, scallion, shoot, softEgg } from './ramenToppings.js'

const ivory = 0xfff1d6,
  red = 0xb3291a,
  gold = 0xf2bd5e,
  noodle = 0xffcd61,
  // The bowl held in two hands is this much smaller than the cook's.
  small = 0.46

function ramen(b) {
  // Vermilion lacquer outside and on the lip, plain cream band and lining.
  b.lathe(
    0,
    0,
    0,
    [
      [0, 0.049],
      [0.001, 0.052],
      [0.013, 0.05],
      [0.016, 0.055],
      [0.016, 0.056],
      [0.026, 0.074],
      [0.041, 0.092],
      [0.058, 0.105],
      [0.072, 0.1125],
    ],
    (_, row) => (row < 4 ? 0x7c1c14 : red),
    SKIN,
    48,
  )
  hoop(
    b,
    [
      [0.072, 0.1125],
      [0.085, 0.1175],
      [0.0976, 0.1216],
    ],
    ivory,
    0,
    48,
  )
  hoop(
    b,
    [
      [0.0975, 0.1215],
      [0.104, 0.1245],
      [0.1062, 0.1235],
      [0.1062, 0.1205],
      [0.1035, 0.119],
    ],
    red,
    SKIN,
    48,
  )
  hoop(
    b,
    [
      [0.1035, 0.119],
      [0.088, 0.112],
    ],
    0xffe9c4,
    0,
    48,
  )
  // Repeating vermilion fret just below the lip.
  for (let i = 0; i < 24; i++) {
    const line = [
      [0, 0],
      [0, 0.94],
      [0.76, 0.94],
      [0.76, 0.32],
      [0.36, 0.32],
      [0.36, 0.59],
    ]
    b.pipe(
      line.map(([u, v]) => {
        const a = (TAU * (i + u)) / 24,
          r = 0.1141 + 0.0067 * v
        return V(r * sin(a), 0.0765 + 0.0165 * v, r * cos(a))
      }),
      0.0015,
      red,
      0,
      4,
    )
  }
  b.place(0, 0.0915, 0, 0, () => broth(b, 0.1135, 0x9a4312, 0xc8691f))
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      r = 0.086 + 0.02 * sin(i * 5.1)
    oil(b, r * sin(a), 0.0922, r * cos(a), 0.0035 + 0.0022 * (i % 3))
  }
  const serve = (x, y, z, turn, fn, scale = small) => b.place(x, y, z, turn, fn, scale)
  serve(
    0.006,
    0.0935,
    0.012,
    0.2,
    () => noodles(b, { long: 0.16, count: 13, lift: 0.024, r: 0.0053, sides: 4 }),
    0.52,
  )
  serve(-0.05, 0.0965, 0.035, [0.22, 0.62, 0.16], () => softEgg(b), 0.36)
  // Two slices of pork lean on the wall of the bowl, seaweed stands behind.
  serve(-0.056, 0.105, -0.04, [0.5, 0.35, -0.42], () => porkSlice(b), 0.56)
  serve(-0.014, 0.107, -0.061, [0.68, -0.1, -0.12], () => porkSlice(b), 0.56)
  for (const [x, z, turn] of [
    [0.044, -0.076, -0.36],
    [0.064, -0.062, -0.62],
  ])
    b.place(x, 0.117, z, [0, turn, 0.05], () =>
      b.place(0, 0, 0, [1.36, 0, 0], () => noriSheet(b, 0.05, 0.064, 0.003)),
    )
  for (let i = 0; i < 4; i++)
    serve(0.071 + 0.003 * i, 0.099 + 0.003 * (i % 2), 0.004 + 0.012 * i, [0.1, 0.5 + 0.12 * i, 0.12], () =>
      shoot(b),
    )
  for (let i = 0; i < 17; i++) {
    const a = 2.4 * i,
      r = 0.0072 * Math.sqrt(i)
    serve(
      0.028 + r * sin(a),
      0.1235 - 0.3 * r + 0.0012 * (i % 3),
      0.022 + r * cos(a),
      [0.5 * sin(i * 2), i, 0.5 * cos(i * 3)],
      () => scallion(b, 0.0155, i % 2 ? 0x59a932 : 0x35802a),
      small,
    )
  }
}

function tea(b) {
  const glaze = 0x2f8580,
    foot = 0xb07a4c
  // Wheel-thrown cup: bare clay foot, celadon glaze and a cream lip where the
  // second glaze has run.
  b.lathe(
    0,
    0,
    0,
    [
      [0, 0.0315],
      [0.0008, 0.0335],
      [0.007, 0.033],
      [0.0082, 0.0345],
      [0.0083, 0.0346],
      [0.0115, 0.0392],
      [0.016, 0.0428],
      [0.022, 0.0456],
      [0.03, 0.0475],
      [0.04, 0.0489],
      [0.052, 0.05],
      [0.063, 0.0509],
      [0.0632, 0.0513],
      [0.0662, 0.0516],
      [0.0664, 0.0513],
      [0.084, 0.0527],
      [0.0985, 0.0543],
      [0.0986, 0.0544],
      [0.1035, 0.055],
      [0.1055, 0.0542],
      [0.1055, 0.0524],
      [0.1035, 0.0512],
      [0.0725, 0.0475],
    ],
    (i, j) =>
      j < 4
        ? foot
        : j < 12
          ? tint(glaze, 0.8 + 0.04 * (j - 4) + 0.04 * sin(i * 0.8))
          : j < 14
            ? 0x174a50
            : j < 17
              ? ivory
              : j < 20
                ? 0x174a50
                : 0xfff6e2,
    0,
    48,
    (p, a, j) => {
      if (j > 10 && j < 15) p.y += 0.0034 * sin(3 * a) + 0.0022 * sin(7 * a + 1)
    },
  )
  // Brushed sprigs of bamboo hang on the cream band.
  for (const turn of [0.5, 2.6, 4.7]) {
    const at = (u, y) => {
      const a = turn + u / 0.053,
        r = 0.0532 + 0.09 * (y - 0.084)
      return V(r * sin(a), y, r * cos(a))
    }
    for (const [u, y, lean, l] of [
      [-0.001, 0.094, -0.85, 0.015],
      [0, 0.0945, -0.1, 0.0175],
      [0.001, 0.094, 0.7, 0.014],
      [0.0125, 0.0955, 0.35, 0.0115],
    ]) {
      const along = (k, w) => at(u + l * k * sin(lean) + w * cos(lean), y - l * k * cos(lean) + w * sin(lean))
      b.skin(
        [-1, 1].map((e) => array(5, (i) => along(i / 4, e * 0.0021 * sin(PI * (i / 4) ** 0.7)))),
        0x1d5058,
        0,
        true,
        false,
      )
    }
    b.skin(
      [0.0959, 0.0951].map((y) => array(5, (i) => at(-0.006 + i * 0.0062, y + 0.0006 * sin(i)))),
      0x1d5058,
      0,
      true,
      false,
    )
  }
  b.lathe(
    0,
    0.0725,
    0,
    [
      [0, 0.0474],
      [0.0062, 0.0484],
      [0.0064, 0.044],
      [0.0066, 0.02],
      [0.0066, 0.001],
    ],
    (_, j) => (j < 2 ? 0xc5cf72 : j < 3 ? 0x9cab3c : 0x7f9430),
    0,
    40,
  )
}

function chopsticks(b) {
  for (const s of [-1, 1]) {
    const at = (z) => V(s * (0.012 + 0.043 * z), 0, z)
    // One continuous taper: bare cedar at the tip, lacquer in the hand.
    b.pipe(
      [-0.2, -0.198, -0.13, -0.0215].map(at),
      [0.0012, 0.0018, 0.003, 0.0043],
      (_, j) => (j < 2 ? 0xdf9c50 : 0xf4bc70),
      WOOD,
      12,
    )
    b.pipe(
      [-0.0215, -0.0205, 0.02, 0.066, 0.0695, 0.0704].map(at),
      [0.0043, 0.0046, 0.0051, 0.0055, 0.0048, 0.0008],
      (_, j) => (j ? 0x8e1f17 : 0x4d1410),
      SKIN,
      12,
    )
    for (const [z, w, r] of [
      [-0.0165, 0.0022, 0.0049],
      [0.049, 0.0045, 0.0056],
      [0.057, 0.0018, 0.0057],
    ])
      b.pipe([at(z), at(z + w)], r, gold, GOLD, 12)
  }
}

// A translucent wisp in view space follows the bowl without tilting into the face.
function plume(parent) {
  const mesh = new Mesh(
    new PlaneGeometry(0.145, 0.213),
    new ShaderMaterial({
      uniforms: { clock: { value: 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 st;
      void main(){
        st=uv;
        vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
        p.xy+=(position.xy+vec2(0.,.1065))*vec2(length(modelViewMatrix[0].xyz),length(modelViewMatrix[1].xyz));
        gl_Position=projectionMatrix*p;
      }`,
      fragmentShader: `
      uniform float clock;
      varying vec2 st;
      void main(){
        float y=st.y;
        float x=st.x-.5-.12*sin(9.*y-3.*clock)-.06*cos(14.*y-clock);
        float a=(1.-smoothstep(.0,.13+.3*y,abs(x)))*smoothstep(.0,.08,y)*(1.-y);
        gl_FragColor=vec4(1.,.91,.73,a*(.19+.08*sin(13.*y-clock*4.)));
      }`,
    }),
  )
  mesh.position.y = 0.097
  mesh.layers.set(2)
  parent.add(mesh)
  return mesh
}

export function mealProps(chest, mat) {
  const bowl = new Group()
  chest.add(bowl)
  function batch(parent, draw) {
    const b = new Batch()
    draw(b)
    return b.mesh(parent, mat)
  }
  const soup = batch(bowl, ramen),
    cup = batch(bowl, tea),
    steam = plume(bowl)
  const sticks = batch(chest, chopsticks)
  const strands = batch(chest, (b) => {
    for (let i = 0; i < 4; i++)
      b.pipe(
        array(21, (j) => {
          const t = j / 20
          return V(
            (i - 1.5) * 0.004 + 0.004 * sin(11 * t + i),
            -t * (0.151 - 0.015 * i),
            0.004 * cos(9 * t + i * 2),
          )
        }),
        0.0021,
        noodle,
        0,
        5,
      )
  })
  bowl.visible = sticks.visible = strands.visible = false
  function move(item, pose) {
    item.position.copy(pose.position)
    item.quaternion.copy(pose.quaternion)
  }
  function update(meal, props, progress, time) {
    bowl.visible = !!(meal && props?.bowl)
    sticks.visible = !!(meal === 'ramen' && props?.sticks && bowl.visible)
    strands.visible = false
    if (!bowl.visible) return
    move(bowl, props.bowl)
    cup.visible = meal === 'tea'
    soup.visible = !cup.visible
    steam.material.uniforms.clock.value = time
    steam.scale.x = cup.visible ? 0.58 : 1
    if (!sticks.visible) return
    move(sticks, props.sticks)
    // The tips pick up three bites in roomPose. Let the noodles hang below
    // the moving grip, then draw them into the mouth before the return stroke.
    const phase = (progress * 3) % 1
    const length = clamp((phase - 0.157) / 0.221) * clamp((0.621 - phase) / 0.171)
    if (length < 0.01) return
    strands.visible = true
    strands.position.set(0, 0, -0.2).applyQuaternion(sticks.quaternion).add(sticks.position)
    strands.quaternion.copy(bowl.quaternion)
    strands.rotateZ(0.082 * sin(6 * time))
    strands.scale.y = length
  }
  function dispose() {
    chest.remove(bowl, sticks, strands)
    for (const mesh of [soup, cup, sticks, strands, steam]) mesh.geometry.dispose()
    steam.material.dispose()
  }
  return { update, dispose }
}
