import { BufferAttribute, CanvasTexture, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, SRGBColorSpace, ShaderMaterial } from 'three'
import { Batch, CLOTH, METAL, STONE, TAU, V, WOOD, array, cos, mix, sin, tint } from '../../../geo.js'
import { program } from '../armee/bande.js'
import { pinceau } from '../armee/ecrit.js'

// What the last battle needs and nobody had made: a way down, a broom that is
// too short for its owner, a bandage for a forehead, and thirty-six crows.
// Everything is modelled at its own origin and placed by `lieu.js`.
const grain = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const fini = (b, celMat) => { const g = new Group(); b.mesh(g, celMat); return g }

// ---- The mouth of the stairs ---------------------------------------------------
// Three steps up to a lip, then the dark. Everybody in this war wants to stand on
// the first one. Two people wide, and worn in the middle by those who came before.
// It opens to the south; its lip is at z = 0 and the hood runs to the north.
export const MARCHE = { h: 0.17, prof: 0.4, large: 2.5, n: 3 }
export function bouche(celMat) {
  const b = new Batch(), pierre = 0x8b897e, { h, prof, large, n } = MARCHE
  // Slabs, each sagging where feet have passed.
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const w = large / 3, x = (k - 1) * w, z = prof * (n - i - 0.5), y = h * (i + 0.5)
    b.box(x, y - (k === 1 ? 0.012 : 0), z, w - 0.004, h, prof + 0.05, tint(pierre, 0.86 + 0.2 * grain(i * 3 + k)), 0.022, STONE)
  }
  // The other side of the lip: steps that go down as far as one can see.
  for (let i = 0; i < 3; i++) b.box(0, h * (2.5 - i) - 0.09, -0.24 - 0.42 * i, large - 0.1, h, 0.44, tint(pierre, 0.5 - 0.14 * i), 0.012, STONE)
  b.box(0, 0.012, -1.2, large + 0.3, 0.02, 2.5, 0x0c0b0d, 0, STONE)
  // Two walls, and a hood of three long stones, moss on the north side.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) {
      const z = 0.36 - i * 1.02 - (j % 2) * 0.3, y = 0.22 + j * 0.43
      if (j === 4 && i === 0) continue
      b.box(s * (large / 2 + 0.24 + 0.02 * grain(j + i * 5)), y, z, 0.46, 0.42, 1.0, tint(pierre, 0.72 + 0.3 * grain(j * 7 + i * 3 + s)), 0.03, STONE)
    }
    b.box(s * (large / 2 + 0.03), 0.95, -1.35, 0.05, 1.9, 2.3, 0x16140f, 0, STONE)
  }
  for (let i = 0; i < 3; i++) b.place(0, 2.18 + 0.02 * i, -0.36 - i * 0.92, [0.05, 0, 0.012 * (i - 1)], () => b.box(0, 0, 0, large + 1.15, 0.28, 0.9, tint(i === 2 ? 0x6f7a58 : pierre, 0.84 + 0.16 * grain(i + 40)), 0.04, STONE))
  b.box(0, 1.05, -2.62, large + 0.9, 2.1, 0.3, tint(pierre, 0.6), 0.03, STONE)
  b.box(0, 1.05, -2.44, large, 2.0, 0.04, 0x0a090b, 0, STONE)
  // Forty lines cut in the left stone. Somebody has counted the steps, once.
  for (let i = 0; i < 40; i++) b.box(-large / 2 + 0.005, 0.9 + 0.05 * (i % 2) + 0.11 * Math.floor(i / 10), 0.62 - 0.045 * (i % 10), 0.012, 0.07, 0.008, 0x3a382f, 0, STONE)
  return fini(b, celMat)
}

// ---- The broom -----------------------------------------------------------------
// The handle was cut for somebody of a normal height. Origin: where the right hand
// holds it, 0.34 m under the end; it hangs to -Y.
export function balai(celMat) {
  const b = new Batch(), bois = 0xa07d4e
  b.pipe([V(0, 0.34, 0), V(0.004, -0.2, 0.002), V(-0.003, -0.72, 0)], [0.0135, 0.0145, 0.0165], (i) => tint(bois, 0.86 + 0.2 * grain(i * 3)), WOOD, 8)
  for (let i = 0; i < 4; i++) b.place(0, -0.7 - 0.022 * i, 0, [Math.PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.034 + 0.007 * i, 0.03 + 0.005 * i, 0.0075, tint(0x6a4630, 0.9 + 0.14 * (i % 2)), CLOTH, 16, 5))
  // Twigs, longer on the side that has been used less.
  for (let i = 0; i < 74; i++) {
    const a = i * 2.39996, r = Math.sqrt(i / 74), x = r * cos(a), z = r * sin(a), l = 0.36 + 0.05 * grain(i) + 0.05 * x
    b.pipe([V(x * 0.026, -0.68, z * 0.022), V(x * 0.07, -0.86, z * 0.045), V(x * 0.16 + 0.012 * grain(i + 9), -0.72 - l, z * 0.085)], [0.0042, 0.0034, 0.0016], tint(i % 5 ? 0x8a6a3a : 0x6c5230, 0.8 + 0.36 * grain(i * 1.7)), WOOD, 4)
  }
  return fini(b, celMat)
}

// ---- One bandage, like everybody --------------------------------------------------
// Round a head of the workshop. `r` half widths of the skull at the eyebrows.
export function bandeau(celMat, { x = 0.081, z = 0.098, y = 0 } = {}) {
  const b = new Batch(), lin = 0xf1ead8
  for (let k = 0; k < 3; k++) b.skin(array(29, (i) => {
    const a = (i / 28) * TAU, c = cos(a), s = sin(a), h = y + 0.012 * (k - 1) + 0.004 * sin(a * 2 + k), e = 1.012 + 0.012 * k
    return [V(x * e * s, h - 0.017, z * e * c), V(x * (e + 0.03) * s, h, z * (e + 0.03) * c), V(x * e * s, h + 0.017, z * e * c)]
  }), tint(lin, 0.94 + 0.04 * k), CLOTH, true, false)
  // The knot is on the side: Rinô was in a hurry.
  b.ball(x * 1.06, y, 0.012, 0.011, 0.014, 0.015, lin, CLOTH, 8)
  for (const s of [-1, 1]) b.pipe([V(x * 1.1, y, 0.012), V(x * 1.26, y - 0.02, 0.02 + 0.02 * s), V(x * 1.2, y - 0.07 - 0.012 * s, 0.03 + 0.03 * s)], [0.004, 0.006, 0.0035], tint(lin, 0.92), CLOTH, 6)
  return fini(b, celMat)
}

// ---- The two scarves of somebody who did not want to upset anybody ------------------
// One of each camp, one over the other, tied by two different people. Origin: the
// base of the neck, on the chest; the front is -z.
export function foulards(celMat, couleurs = [0x3a4a78, 0xa5482c]) {
  const b = new Batch()
  couleurs.forEach((c, k) => {
    const y = 0.034 - 0.04 * k, x = 0.094 + 0.011 * k, z = 0.088 + 0.012 * k
    b.skin(array(27, (i) => {
      const a = (i / 26) * TAU, s = sin(a), q = cos(a), h = y + 0.02 * q * (k ? 1 : 0.7) + 0.005 * sin(a * 3 + k * 2), g = 0.02 + 0.003 * sin(a * 5 + k)
      return array(7, (j) => { const w = -(j / 7) * TAU; return V((x + g * 1.05 * cos(w)) * s, h + g * 0.92 * sin(w), -0.008 + (z + g * 1.05 * cos(w)) * q) })
    }), (i, j) => tint(c, 0.88 + 0.16 * grain(i + j * 3)), CLOTH, true, true)
    // The knots are on opposite sides, and one tail is longer than the other.
    const s = k ? -1 : 1, kx = s * x * 0.72, kz = -z * 0.86
    b.ball(kx, y - 0.012, kz, 0.024, 0.02, 0.02, tint(c, 0.94), CLOTH, 10)
    for (const [u, l] of [[0.4, 0.17 + 0.05 * k], [-0.5, 0.12]]) b.skin(array(5, (j) => {
      const m = j / 4, w = 0.014 + 0.02 * m, cx = kx + u * 0.05 * m, cy = y - 0.02 - l * m, cz = kz - 0.016 - 0.012 * sin(m * 3) - 0.006 * u
      return [V(cx - w, cy, cz), V(cx, cy - 0.004 * m, cz - 0.007), V(cx + w, cy + 0.008 * m, cz), V(cx, cy, cz + 0.005)]
    }), tint(c, 0.9 + 0.08 * k), CLOTH, true, true)
  })
  return fini(b, celMat)
}
// ---- A bandage being rolled: the roll in one hand, the rest wherever it likes ---------
export function rouleau(celMat, { pend = 0.34 } = {}) {
  const b = new Batch(), lin = 0xf1ead8
  // Turn after turn, a little cone-shaped, as rolls are when one is in a hurry.
  b.lathe(0, -0.034, 0, [[0, 0.002], [0.001, 0.03], [0.008, 0.034], [0.06, 0.035], [0.067, 0.031], [0.068, 0.012], [0.062, 0.003]], (i, j) => tint(lin, 0.86 + 0.16 * grain(j * 5 + i)), CLOTH, 14)
  b.ring(0, 0.0345, 0, 0.001, 0.001, 0.001, lin, CLOTH, 6, 3)
  const n = 9
  b.skin(array(n, (j) => {
    const m = j / (n - 1), x = 0.034 + 0.03 * sin(m * 5), y = -pend * m, z = 0.02 * sin(m * 7 + 1)
    return [V(x, y, z - 0.03), V(x + 0.004, y, z), V(x, y, z + 0.03), V(x - 0.002, y, z)]
  }), (i, j) => tint(lin, 0.9 + 0.1 * grain(i * 2 + j)), CLOTH, true, true)
  return fini(b, celMat)
}

// ---- What people put down in front of the stairs: a bowl, and another one -----------
export function bols(celMat, deux = [[-0.13, 0, 0x7f4a34], [0.14, 0.05, 0x4f6a6e]]) {
  const b = new Batch()
  for (const [x, z, c] of deux) {
    b.lathe(x, 0, z, [[0, 0.001], [0, 0.036], [0.012, 0.038], [0.018, 0.05], [0.05, 0.074], [0.072, 0.079], [0.074, 0.074], [0.05, 0.066], [0.022, 0.03], [0.02, 0.001]], (i, j) => tint(j > 5 ? 0xe9dfc6 : c, 0.92 + 0.1 * grain(i + j)), STONE, 22)
  }
  return fini(b, celMat)
}
// The one somebody holds.
export const bol = (celMat, c = 0x7f4a34) => bols(celMat, [[0, 0, c]])
export function casserole(celMat) {
  const b = new Batch()
  b.lathe(0, 0, 0, [[0.002, 0.001], [0, 0.1], [0.015, 0.116], [0.12, 0.122], [0.126, 0.128], [0.13, 0.122], [0.12, 0.114], [0.02, 0.106], [0.012, 0.001]], (i, j) => tint(j > 5 ? 0x8a8f92 : 0x4c5156, 0.9 + 0.14 * grain(i * 2 + j)), METAL, 26)
  b.pipe([V(0.12, 0.1, 0), V(0.2, 0.125, 0), V(0.34, 0.135, 0)], [0.011, 0.012, 0.014], 0x5a4030, WOOD, 7)
  return fini(b, celMat)
}

// ---- Two things that are held in front of the stairs --------------------------------
// The gourd of a messenger: it has been dropped, sat on, and stamped. Origin: the
// hand that carries it by the neck; the belly hangs.
export function gourde(celMat) {
  const b = new Batch(), peau = 0xb98a42
  const bosse = (y, a) => 1 + 0.1 * Math.exp(-((y + 0.17) ** 2) / 0.003 - (a - 1.1) ** 2 * 2) - 0.2 * Math.exp(-((y + 0.2) ** 2) / 0.002 - (a - 3.6) ** 2 * 2.4)
  const profil = [[-0.262, 0.004], [-0.26, 0.045], [-0.24, 0.079], [-0.2, 0.096], [-0.155, 0.09], [-0.12, 0.062], [-0.098, 0.046], [-0.07, 0.054], [-0.04, 0.058], [-0.012, 0.044], [0.006, 0.026], [0.02, 0.023], [0.024, 0.002]]
  b.skin(profil.map(([y, r], j) => array(25, (i) => { const a = (-i / 24) * TAU, k = r * bosse(y, (a + TAU) % TAU); return V(k * cos(a) + 0.012 * Math.max(0, -y - 0.1) * 4, y, k * sin(a) * 0.93) })), (i, j) => tint(peau, 0.8 + 0.22 * grain(i * 5 + j)), WOOD)
  b.lathe(0, 0.018, 0, [[0, 0.018], [0.014, 0.02], [0.034, 0.016], [0.036, 0.002]], 0x5c3c26, WOOD, 12)
  // A red cord round the waist, knotted three times because it broke twice.
  for (let k = 0; k < 2; k++) b.place(0.002, -0.103 + 0.011 * k, 0, [Math.PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.051, 0.049, 0.0055, tint(0xa53a2c, 0.9 + 0.14 * k), CLOTH, 20, 5))
  for (const [x, z] of [[0.05, 0.012], [0.054, -0.008], [0.046, 0.03]]) b.ball(x, -0.092, z, 0.02, 0.02, 0.02, 0xa53a2c, CLOTH, 8)
  b.pipe([V(0.05, -0.09, 0.02), V(0.07, -0.13, 0.034), V(0.066, -0.18, 0.05)], [0.004, 0.0045, 0.006], 0x8c2f24, CLOTH, 6)
  return fini(b, celMat)
}
// A chopper, wrapped in a tea towel like a loaf. Origin: the middle; it lies along X.
export function hachoir(celMat) {
  const b = new Batch(), linge = 0xe6dcc4
  b.skin(array(9, (i) => {
    const x = -0.13 + 0.26 * (i / 8), k = 0.86 + 0.16 * sin((i / 8) * Math.PI) + 0.05 * grain(i)
    return array(15, (j) => { const a = (-j / 14) * TAU; return V(x, 0.026 * k * sin(a) + 0.004 * sin(i * 2 + j), 0.075 * k * cos(a) * (1 + 0.04 * sin(i * 3 + j * 2))) })
  }), (i, j) => tint(i % 3 === 1 ? 0xa8503c : linge, 0.9 + 0.12 * grain(i * 4 + j)), CLOTH)
  for (const s of [-1, 1]) b.ball(s * 0.127, 0, 0, 0.02, 0.027, 0.07, tint(linge, 0.84), CLOTH, 10)
  // The corner of the steel, and the handle nobody could hide.
  b.box(-0.148, 0.004, 0.02, 0.05, 0.005, 0.07, 0xaeb6ba, 0.001, METAL)
  b.pipe([V(0.12, 0, -0.03), V(0.2, 0.002, -0.032), V(0.262, -0.004, -0.03)], [0.013, 0.0155, 0.013], 0x6a4428, WOOD, 9)
  return fini(b, celMat)
}

// ---- Thirty-six crows on a lintel --------------------------------------------------
// They leave three seconds before the bell, all together, without a sound: that is
// how one knows. One draw call; the wings are bent by the card.
//   part(t)  they fly away       revient()  they are back, as if nothing had happened
const plume = `
attribute vec4 aPose,aVol;attribute float aile;
uniform float now,depart;
varying vec3 vN;varying float vH,vA;
void main(){
  float g=aVol.w,t=max(0.,depart-g*.32),vol=smoothstep(0.,.22,t),libre=smoothstep(.1,.9,t);
  vec3 a=position;float s=abs(aile),bat=sin(depart*(17.+5.*g)+g*40.)*mix(1.,.55,smoothstep(1.4,3.4,t));
  // Folded against the body, then as wide as two hands.
  float x=mix(.075+.05*s,abs(a.x),vol)*sign(a.x+1e-5);
  if(s>0.){a.x=x;a.y+=vol*s*s*.42*bat+(1.-vol)*(.02-.09*s);a.z+=mix(.24*s,.05*s,vol);}
  // Standing, it leans and looks around; in the air the head comes down.
  float tangue=mix(-.55+.1*sin(now*.9+g*30.),.08,vol),cT=cos(tangue),sT=sin(tangue);
  a=vec3(a.x,a.y*cT-a.z*sT,a.y*sT+a.z*cT);
  float cap=mix(aPose.w,atan(-aVol.x,-aVol.z),libre)+(1.-vol)*.5*sin(now*.5+g*21.)*step(.6,fract(now*.13+g)),c=cos(cap),d=sin(cap);
  vec3 n=normal;n=vec3(c*n.x+d*n.z,n.y,c*n.z-d*n.x);
  a=vec3(c*a.x+d*a.z,a.y,c*a.z-d*a.x);
  float v=t*(2.2+6.5*smoothstep(0.,1.6,t));
  vec3 q=aPose.xyz+a+vec3(aVol.x,0.,aVol.z)*v+vec3(0.,.34*vol*(1.-libre)+aVol.y*v+.5*sin(t*1.7+g*9.)*libre,0.);
  vec4 w=modelMatrix*vec4(q,1.);
  vN=n;vH=position.y;vA=1.-smoothstep(5.5,8.,t);
  gl_Position=projectionMatrix*viewMatrix*w;
}`
const noir = `
varying vec3 vN;varying float vH,vA;uniform float night,dusk;
void main(){
  if(vA<fract(dot(gl_FragCoord.xy,vec2(.754877,.569840))))discard;
  float l=.5+.5*dot(normalize(vN*(gl_FrontFacing?1.:-1.)),normalize(vec3(.5,.75,.42)));
  vec3 c=mix(vec3(.045,.05,.068),vec3(.25,.27,.33),l*l);
  c*=mix(vec3(1.),vec3(.34,.4,.6),night)*mix(vec3(1.),vec3(1.1,.86,.74),dusk);
  gl_FragColor=vec4(c,1.);
}`
function oiseau() {
  const p = [], w = [], idx = []
  const put = (x, y, z, a = 0) => (p.push(x, y, z), w.push(a), w.length - 1)
  // Body: beak to tail along -Z, six sides.
  const coupes = [[-0.235, 0.004, 0.018], [-0.185, 0.014, 0.016], [-0.165, 0.032, 0.02], [-0.12, 0.038, 0.014], [-0.06, 0.052, -0.004], [0.03, 0.058, -0.012], [0.11, 0.036, 0], [0.16, 0.03, 0.006], [0.27, 0.046, 0.01]]
  const rangs = coupes.map(([z, r, y], j) => array(6, (i) => { const a = (i / 6) * TAU; return put(r * cos(a) * (j === 8 ? 1.2 : 1), y + r * sin(a) * (j > 6 ? 0.22 : 1), z) }))
  for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) { const a = rangs[j][i], b = rangs[j][(i + 1) % 6], c = rangs[j + 1][(i + 1) % 6], d = rangs[j + 1][i]; idx.push(a, d, b, b, d, c) }
  for (const s of [-1, 1]) {
    const bords = array(6, (i) => { const u = i / 5, x = s * mix(0.03, 0.44, u); return [put(x, 0.02, -0.075 - 0.05 * sin(u * 2.6) + 0.1 * u * u, u), put(x, 0.018, mix(0.09, 0.12, sin(u * 3.1)) + 0.05 * u + (i % 2 ? 0.02 : 0), u)] })
    for (let i = 0; i < 5; i++) { const [a, d] = bords[i], [b, c] = bords[i + 1]; s > 0 ? idx.push(a, d, b, b, d, c) : idx.push(a, b, d, b, c, d) }
  }
  return { p, w, idx }
}
// `perchoir(i, n)` gives [x, y, z, yaw] of a claw; positions are local to `g`.
export function corneilles(parent, light, perchoir, { n = 36 } = {}) {
  const { p, w, idx } = oiseau(), g = new InstancedBufferGeometry(), pose = new Float32Array(n * 4), vol = new Float32Array(n * 4)
  g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3))
  g.setAttribute('aile', new BufferAttribute(new Float32Array(w), 1))
  g.setIndex(idx)
  g.computeVertexNormals()
  for (let i = 0; i < n; i++) {
    pose.set(perchoir(i, n), i * 4)
    // South, away from the bell, spreading like a hand.
    const a = (grain(i * 3) - 0.5) * 1.9
    vol.set([sin(a), 0.16 + 0.3 * grain(i * 5 + 2), cos(a), grain(i * 7 + 1)], i * 4)
  }
  g.setAttribute('aPose', new InstancedBufferAttribute(pose, 4))
  g.setAttribute('aVol', new InstancedBufferAttribute(vol, 4))
  g.instanceCount = n
  const uniforms = { now: { value: 0 }, depart: { value: 0 }, night: light.u.night, dusk: light.u.dusk }
  const mesh = new Mesh(g, new ShaderMaterial({ vertexShader: plume, fragmentShader: noir, uniforms, side: DoubleSide }))
  mesh.frustumCulled = false
  mesh.layers.set(2)
  parent.add(mesh)
  let part = false
  return {
    mesh,
    get parties() { return part },
    part() { if (!part) part = true, (uniforms.depart.value = 0.001) },
    revient() { part = false, (uniforms.depart.value = 0) },
    update(dt) { uniforms.now.value += dt; if (part) uniforms.depart.value += dt; mesh.visible = uniforms.depart.value < 8.5 },
    clear() { mesh.removeFromParent(), g.dispose(), mesh.material.dispose() },
  }
}

// ---- What a lady puts on somebody who has fallen asleep in the grass --------------------
// Lying along x, a body underneath: the shoulder makes a hill, the feet stick out.
export function couverture(celMat) {
  const b = new Batch(), L = 1.36, W = 0.98
  b.skin(array(13, (i) => {
    const u = i / 12, x = (u - 0.5) * L, haut = 0.33 + 0.07 * sin(u * 5.2 + 0.4) ** 2 - 0.2 * u ** 5
    return array(11, (j) => {
      const v = j / 10 - 0.5, y = Math.max(0.016, haut * cos(Math.min(1, Math.abs(v) * 2.15) * Math.PI / 2) ** 0.7) + 0.012 * sin(v * 26 + u * 9)
      return V(x + 0.02 * sin(v * 9), y, v * W + 0.035 * sin(u * 11 + v * 3))
    })
  }), (i, j) => tint([0x8a4a3a, 0xb99c6a, 0x4f6a6e][(i + (j > 5)) % 3], 0.9 + 0.12 * grain(i * 11 + j)), CLOTH, true, false)
  return fini(b, celMat)
}

// ---- Thirty names round a pole ----------------------------------------------------------
// She had no cloth left, so she sewed them on a strip, and wound it round the wood. A
// red knot for each: in the dark, with a finger, one still knows where one is.
//   y(n)   how high the n-th knot is, from 1 to 30
export const NOEUDS = 30
export const noeud = (n) => 0.62 + (1.32 * (n - 1)) / (NOEUDS - 1)
export function hampe(celMat, noms) {
  const g = new Group(), b = new Batch(), lin = new Batch(), TOURS = 8, PAS = 240, R = 0.0345, l = 0.052, bas = noeud(1) - 0.03, haut = noeud(NOEUDS) + 0.03, page = typeof document !== 'undefined'
  const en = (u, d = 0) => { const a = -u * TOURS * TAU, r = R + d; return [r * sin(a), bas + (haut - bas) * u, r * cos(a)] }
  lin.skin(array(PAS + 1, (i) => { const [x, y, z] = en(i / PAS); return [V(x, y + l, z), V(x, y - l, z)] }), (i, j) => tint(0xefe6d2, 0.93 + 0.08 * grain(j * 3)), CLOTH, true, false)
  const drap = lin.mesh(g, celMat)
  if (page) {
    const P = drap.geometry.attributes.position, uv = new Float32Array(P.count * 2), c = document.createElement('canvas')
    for (let k = 0; k < P.count; k++) uv[k * 2] = (k >> 1) / PAS, uv[k * 2 + 1] = k & 1 ? 0.96 : 0.04
    drap.geometry.setAttribute('feuille', new BufferAttribute(uv, 2))
    c.width = 4096
    c.height = 96
    const x = c.getContext('2d')
    x.fillStyle = '#fff'
    x.fillRect(0, 0, 4096, 96)
    noms.forEach((n, i) => pinceau(x, n, ((i + 0.5) / NOEUDS) * 4096, 50, Math.min(40, 220 / Math.max(4, n.length)), i === 16 ? '#a5282c' : '#2f3c66', i * 7, 'center'))
    const toile = new CanvasTexture(c)
    toile.colorSpace = SRGBColorSpace
    toile.anisotropy = 8
    drap.material = new ShaderMaterial({ ...program(celMat), uniforms: { ...celMat.uniforms, toile: { value: toile } }, defines: { ...celMat.defines }, side: DoubleSide })
    drap.userData.jette = () => { toile.dispose(); drap.material.dispose() }
  } else drap.material = Object.assign(drap.material.clone(), { side: DoubleSide })
  for (let n = 1; n <= NOEUDS; n++) {
    const [x, , z] = en((n - 0.5) / NOEUDS, 0.006), y = noeud(n)
    // The seventeenth has been touched so often that it is flat.
    b.ball(x, y, z, 0.0085, n === 17 ? 0.005 : 0.0085, 0.0085, tint(0xa5282c, n === 17 ? 0.7 : 0.95), CLOTH, 7)
    b.pipe([V(x, y, z), V(x * 1.16, y - 0.018, z * 1.16), V(x * 1.2 + 0.004 * sin(n), y - 0.04, z * 1.2)], [0.0026, 0.002, 0.001], 0xa5282c, CLOTH, 4)
  }
  b.mesh(g, celMat)
  return g
}

// ---- A dressing for a drum ----------------------------------------------------------------
// Twice round the vat, across the split, and a knot where somebody can check it. It is
// made to be hung on the drum of `armee/decor.js`: same axis, same height.
export function pansement(celMat, { R = 0.6, D = 0.62 } = {}) {
  const b = new Batch(), lin = 0xf3eddc
  // Across the skin and over the rim: a rounded rectangle, seen from the side.
  const tour = (m, d) => {
    const L = R * 1.06 + d, E = D + 0.014 + d, c = Math.cos(m * TAU), s = Math.sin(m * TAU), q = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** -0.2
    return [L * c * q, E * s * q]
  }
  for (const [a, x, d] of [[1.9, -0.09, 0], [1.72, 0.05, 0.006]]) b.skin(array(65, (i) => {
    const [u, z] = tour(-i / 64, d), w = 0.076
    return [-w, w].map((v) => { const l = x + v; return V(u * cos(a) - l * sin(a), 1.16 + u * sin(a) + l * cos(a), z) })
  }), (i, j) => tint(lin, 0.9 + 0.1 * grain(i * 3 + j + d * 900)), CLOTH, true, true)
  b.ball(0.1, 1.2, -D - 0.034, 0.05, 0.042, 0.03, tint(lin, 0.96), CLOTH, 10)
  for (const [x, y] of [[0.075, -0.1], [-0.055, -0.13]]) b.skin(array(5, (j) => { const m = j / 4; return [V(0.1 + x * m - 0.018, 1.19 + y * m, -D - 0.03 - 0.02 * m), V(0.1 + x * m + 0.018, 1.19 + y * m, -D - 0.036 - 0.02 * m)] }), tint(lin, 0.92), CLOTH, true, true)
  return fini(b, celMat)
}

// ---- The spool Kiyose gave. There is enough on it to sew four names, and it is whole.
export function bobine(celMat) {
  const b = new Batch(), bois = 0xa07d4e, fil = 0xa5282c
  b.lathe(0, -0.024, 0, [[0, 0.001], [0, 0.017], [0.005, 0.0175], [0.007, 0.012], [0.041, 0.012], [0.043, 0.0175], [0.048, 0.017], [0.048, 0.001]], (i, j) => tint(bois, 0.88 + 0.16 * grain(i + j * 3)), WOOD, 14)
  for (let i = 0; i < 9; i++) b.place(0, -0.0155 + i * 0.0039, 0, [Math.PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.0132, 0.0132, 0.0024, tint(fil, 0.86 + 0.2 * (i % 2)), CLOTH, 16, 5))
  b.pipe([V(0.013, 0.01, 0.004), V(0.019, 0.004, 0.007), V(0.022, -0.008, 0.009), V(0.0225, -0.022, 0.01), V(0.024, -0.036, 0.01)], [0.0014, 0.0014, 0.0014, 0.0014, 0.0014], fil, CLOTH, 5)
  return fini(b, celMat)
}
