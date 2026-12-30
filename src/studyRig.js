import { Group, LatheGeometry, Mesh, Vector2 } from 'three'

// One set of proportions for the recognition exercise. Sample local joint
// rotations after animation and IK, so no costume or body scale gives it away.
export function studyRig(scene, actor, ink) {
  const links = []
  function bone(parent, source, x = 0, y = 0, z = 0, frame = null) {
    const node = new Group()
    node.position.set(x, y, z)
    parent.add(node)
    links.push({ node, source, align: frame?.clone().invert() })
    return node
  }
  // The profile is listed from base to crown.
  function shape(parent, width, depth, points, z = 0) {
    const mesh = new Mesh(
      new LatheGeometry(
        points.map(([y, r]) => new Vector2(r, y)),
        20,
      ),
      ink,
    )
    mesh.scale.set(width, 1, depth)
    mesh.position.z = z
    parent.add(mesh)
    return mesh
  }
  const skeleton = actor.rig
  const root = bone(scene, actor.root)
  const waist = bone(root, skeleton.waist)
  const trunk = bone(waist, skeleton.chest)
  const head = bone(trunk, skeleton.skull, 0, 0.714, -0.013)
  shape(
    waist,
    0.154,
    0.118,
    [
      [-0.097, 0],
      [-0.077, 0.74],
      [-0.041, 1],
      [0.036, 1],
      [0.12, 0.8],
      [0.13, 0],
    ],
    0.018,
  )
  shape(trunk, 0.182, 0.123, [
    [0.031, 0],
    [0.052, 0.68],
    [0.14, 0.706],
    [0.22, 0.756],
    [0.345, 0.98],
    [0.393, 1],
    [0.471, 0.903],
    [0.51, 0.56],
    [0.553, 0.317],
    [0.65, 0.336],
    [0.65, 0],
  ])
  shape(head, 0.113, 0.132, [
    [-0.145, 0],
    [-0.14, 0.42],
    [-0.088, 0.77],
    [0.013, 0.968],
    [0.064, 0.95],
    [0.104, 0.811],
    [0.133, 0.51],
    [0.149, 0],
  ])
  shape(
    head,
    0.018,
    0.032,
    [
      [-0.057, 0],
      [-0.04, 0.93],
      [-0.03, 0.86],
      [0.007, 0],
    ],
    -0.112,
  )
  for (const l of skeleton.limbs) {
    const arm = bone(trunk, l.arm, l.s * 0.185, 0.454)
    const elbow = bone(arm, l.hand, 0, -0.304)
    const hand = bone(elbow, l.wrist, 0, -0.267, 0, l.handFrame)
    const thigh = bone(waist, l.leg, l.s * 0.095, -0.012)
    const shin = bone(thigh, l.shin, 0, -0.426)
    const foot = bone(shin, l.foot, 0, -0.401)
    shape(arm, 0.074, 0.078, [
      [-0.345, 0],
      [-0.32, 0.56],
      [-0.279, 0.65],
      [-0.17, 0.836],
      [-0.09, 0.84],
      [-0.023, 1],
      [0.022, 0.88],
      [0.049, 0.5],
      [0.061, 0],
    ])
    shape(elbow, 0.055, 0.059, [
      [-0.287, 0],
      [-0.275, 0.52],
      [-0.217, 0.64],
      [-0.076, 1],
      [-0.017, 0.88],
      [0.028, 0.45],
      [0.03, 0],
    ])
    shape(hand, 0.038, 0.049, [
      [-0.16, 0],
      [-0.144, 0.56],
      [-0.076, 1],
      [-0.03, 0.86],
      [0.018, 0.63],
      [0.018, 0],
    ])
    shape(
      hand,
      0.021,
      0.022,
      [
        [-0.101, 0],
        [-0.083, 0.98],
        [-0.031, 1],
        [-0.022, 0],
      ],
      -0.044,
    )
    shape(thigh, 0.095, 0.105, [
      [-0.484, 0],
      [-0.466, 0.46],
      [-0.4, 0.694],
      [-0.303, 0.762],
      [-0.15, 1],
      [-0.054, 1],
      [0.023, 0.89],
      [0.063, 0],
    ])
    shape(
      shin,
      0.073,
      0.083,
      [
        [-0.435, 0],
        [-0.412, 0.53],
        [-0.31, 0.61],
        [-0.143, 1],
        [-0.086, 0.95],
        [-0.038, 0.78],
        [0.016, 0.86],
        [0.041, 0.55],
        [0.052, 0],
      ],
      0.012,
    )
    shape(
      foot,
      0.06,
      0.122,
      [
        [-0.084, 0],
        [-0.081, 0.94],
        [-0.043, 1],
        [0.001, 0.697],
        [0.029, 0.44],
        [0.03, 0],
      ],
      -0.063,
    )
  }
  return {
    root,
    sync() {
      root.position.copy(actor.root.position)
      waist.position.copy(skeleton.waist.position)
      for (const { node, source, align } of links) {
        node.quaternion.copy(source.quaternion)
        if (align) node.quaternion.multiply(align)
      }
    },
  }
}
