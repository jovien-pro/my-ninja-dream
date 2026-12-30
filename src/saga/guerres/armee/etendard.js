import { BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, Matrix4, Mesh, ShaderMaterial, SRGBColorSpace } from 'three'
import { Batch, CLOTH, GOLD, V, WOOD, array, cos, sin, tint } from '../../../geo.js'
import { brise, tamis } from './nuancier.js'

// The great banners. The crest was unpicked, and first names were sewn in its
// place, in back stitch, by people who had never held a banner before.
const L = 1.5, H = 3.3, POLE = 4.9, NU = 14, NV = 30
const css = (c, k = 1) => '#' + tint(c, k).toString(16).padStart(6, '0')

function cloth() {
  const n = (NU + 1) * (NV + 1), position = new Float32Array(n * 3), normal = new Float32Array(n * 3), uv = new Float32Array(n * 2), index = []
  for (let j = 0, i = 0; j <= NV; j++)
    for (let k = 0; k <= NU; k++, i++) {
      position.set([k / NU, j / NV, 0], i * 3)
      normal.set([0, 0, 1], i * 3)
      uv.set([1 + (L * k) / NU, 1 + (H * j) / NV], i * 2)
      if (j < NV && k < NU) index.push(i, i + NU + 1, i + 1, i + 1, i + NU + 1, i + NU + 2)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(position, 3))
  g.setAttribute('normal', new BufferAttribute(normal, 3))
  g.setAttribute('uv', new BufferAttribute(uv, 2))
  g.setIndex(index)
  return g
}
const vertex = `
varying vec4 roadFrame,habitat;
varying vec3 p,N,clr,localP,localN;
varying vec2 coord,cote;
flat varying float kind;
uniform float time,abroad,ouvert,rage,graine;
uniform vec3 hero;
uniform vec4 brise;
uniform mat4 hampe;
vec3 drap(vec2 q){
  // Hung from a crossbar: tied on the left and at the top, free elsewhere.
  float u=q.x,v=q.y,down=min(v,ouvert)*${H.toFixed(2)};
  vec3 a=vec3(.05+u*${L.toFixed(2)},${(POLE - 0.22).toFixed(2)}-down,0.);
  // What is not unrolled yet stays in a tight roll at the bottom.
  if(v>ouvert){
    float r=.035+.055*(1.-ouvert),s=(v-ouvert)*${H.toFixed(2)}/r;
    a.y-=r*sin(s);a.z+=r*(1.-cos(s));
  }
  float loose=pow(clamp(v,0.,1.),1.35)*(.22+.78*u)*ouvert,t=time*(2.3+2.2*rage)+graine;
  float wave=sin(t-5.2*u-3.1*v)+.45*sin(1.9*t-9.*u+4.*v)+.22*sin(3.3*t+13.*u-7.*v);
  a.z+=loose*(.17+.28*rage)*wave;
  a.x+=loose*.05*sin(1.3*t+6.*v);
  a.y+=loose*(.10+.55*rage)*(.5+.5*sin(.7*t+u*2.));
  return a;
}
void main(){
  kind=2.;roadFrame=habitat=vec4(0.);coord=uv;cote=position.xy;clr=vec3(1.);
  vec2 q=position.xy;
  vec3 a=drap(q),e=drap(q+vec2(.03,0.))-a,f=drap(q+vec2(0.,.02))-a;
  localP=a;localN=vec3(0.,0.,1.);
  vec4 w=hampe*vec4(a,1.);
  float loose=q.y*q.y*(.3+.7*q.x)*ouvert;
  w.xz+=brise.xy*brise.w*loose*(.42+.5*rage);
  p=w.xyz;N=normalize(mat3(hampe)*cross(f,e));
  if(abroad<.5&&w.z< -87.){
    float farView=smoothstep(121.,169.,hero.z)*smoothstep(-2.,18.,w.y)*smoothstep(87.,96.,-w.z);
    w.y+=farView*(82.+.531*w.y);w.x*=1.+.49*farView;
  }
  gl_Position=projectionMatrix*viewMatrix*w;
}`

// Letters drawn as stitches: short threads, never quite aligned.
function sew(c, text, x, y, size, colour, seed) {
  c.font = `700 ${size}px LeafText, Georgia, serif`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.lineJoin = c.lineCap = 'round'
  c.save()
  c.translate(x, y)
  c.rotate(0.03 * sin(seed * 7.1))
  c.globalAlpha = 0.16
  c.fillStyle = colour
  c.fillText(text, 0, 0)
  c.globalAlpha = 0.35
  c.strokeStyle = '#2a1c14'
  c.lineWidth = size * 0.075
  c.setLineDash([size * 0.105, size * 0.055])
  c.strokeText(text, 2, 3)
  c.globalAlpha = 1
  c.strokeStyle = colour
  c.lineWidth = size * 0.062
  c.strokeText(text, 0, 0)
  c.restore()
}
// A banner is five square metres of linen: hung between the camera and the hero, it hides
// everything. While we play, it opens into a sieve around whoever we follow, like the crowd
// does (`voile` in nuancier.js), taller than it is wide since a person is. Never in a film.
const ecarte = `
uniform float tamis;
void ecarte(){
 if(tamis<.5)return;
 vec3 a=hero+vec3(0.,1.,0.),ray=eye-a;
 float t=clamp(dot(p-a,ray)/max(.01,dot(ray,ray)),0.,1.),grain=hash(gl_FragCoord.xy);
 vec3 d=p-a-ray*t;d.y*=.62;
 if(t>.06&&t<1.&&length(d)<.62+.6*grain)discard;
 if(distance(p,eye)<1.7+1.1*grain)discard;
}`
export function etendards({ parent, celMat }) {
  const geometry = cloth(), all = new Set(), needle = 'vec3 base=clr;'
  if (!celMat.fragmentShader.includes(needle)) throw new Error('La peinture des personnages a changé de forme : etendard.js est à revoir.')
  const fragmentShader = 'varying vec2 cote;uniform sampler2D toile;\n' + celMat.fragmentShader.replace('void main(){', ecarte + '\nvoid main(){ecarte();').replace(needle, 'vec2 lu=vec2(gl_FrontFacing?cote.x:1.-cote.x,1.-cote.y);vec4 sewn=texture2D(toile,lu);if(sewn.a<.5)discard;vec3 base=clr*sewn.rgb;')
  const wood = new Batch()
  wood.lathe(0, 0, 0, [[-0.1, 0.024], [0, 0.029], [POLE * 0.5, 0.027], [POLE - 0.05, 0.022], [POLE, 0.018]], (i, j) => tint(0xb79a55, 0.9 + 0.1 * sin(i * 3 + j)), WOOD, 12)
  for (let y = 0.35; y < POLE; y += 0.42) wood.lathe(0, y, 0, [[-0.014, 0.0275], [-0.004, 0.0325], [0.004, 0.0325], [0.014, 0.0275]], 0x8f763c, WOOD, 12)
  wood.pipe([V(-0.12, POLE - 0.14, 0), V(L + 0.12, POLE - 0.13, 0)], 0.018, 0x9a7f44, WOOD, 8)
  for (const x of [0, 0.35, 0.8, 1.25, L + 0.02]) wood.ring(x + 0.04, POLE - 0.17, 0, 0.026, 0.05, 0.006, 0xd9c79a, CLOTH, 14, 4)
  for (let y = POLE - 0.7; y > POLE - H; y -= 0.55) wood.pipe(array(13, (i) => V(0.018 + 0.042 * sin((i * Math.PI) / 6), y, 0.036 * cos((i * Math.PI) / 6))), 0.005, 0xd9c79a, CLOTH, 4)
  wood.lathe(0, POLE, 0, [[0, 0.02], [0.02, 0.05], [0.07, 0.058], [0.12, 0.03], [0.2, 0.008]], 0xc39a4a, GOLD, 14)
  const poleMesh = wood.mesh(parent, celMat)
  poleMesh.visible = false
  const m = new Matrix4()

  return {
    all,
    // names: from top to bottom. `ink` is the thread, `base` the linen.
    add({ names = [], camp = 0x33487c, ink = camp, base = 0xe9dcbd, x = 0, y = 0, z = 0, yaw = 0, open = 1 } = {}) {
      const canvas = document.createElement('canvas'), c = canvas.getContext('2d'), lit = new Set()
      canvas.width = 640
      canvas.height = Math.round((640 * H) / L)
      const texture = new CanvasTexture(canvas)
      texture.colorSpace = SRGBColorSpace
      texture.anisotropy = 8
      const paint = () => {
        const { width: w, height: h } = canvas
        c.clearRect(0, 0, w, h)
        c.fillStyle = css(base)
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(w, 0)
        c.lineTo(w, h - 16)
        for (let i = 24; i >= 0; i--) c.lineTo((w * i) / 24, h - 6 - 24 * Math.abs(sin(i * 5.3 + names.length)))
        c.closePath()
        c.fill()
        c.save()
        c.clip()
        // Two dyed bands, and the ghost of the crest with its needle holes.
        c.fillStyle = css(camp)
        c.fillRect(0, 0, w, 92)
        c.fillRect(0, h - 128, w, 128)
        c.fillStyle = css(camp, 1.35)
        c.fillRect(0, 98, w, 9)
        c.fillRect(0, h - 144, w, 9)
        c.fillStyle = '#fff6dd'
        c.globalAlpha = 0.5
        c.beginPath()
        c.arc(w / 2, h * 0.4, w * 0.33, 0, 7)
        c.fill()
        c.globalAlpha = 0.5
        c.fillStyle = '#6a5637'
        for (let i = 0; i < 90; i++) {
          const a = (i * Math.PI) / 45
          c.fillRect(w / 2 + w * 0.33 * cos(a) - 2, h * 0.4 + w * 0.33 * sin(a) - 2, 4, 4)
        }
        c.globalAlpha = 0.05
        for (let i = 0; i < 26; i++) {
          c.fillStyle = i % 2 ? '#3a2a18' : '#fff'
          c.beginPath()
          c.ellipse(w * (0.5 + 0.5 * sin(i * 12.9)), h * (0.5 + 0.5 * sin(i * 7.7)), 50 + 60 * Math.abs(sin(i)), 20 + 50 * Math.abs(cos(i * 3)), i, 0, 7)
          c.fill()
        }
        c.globalAlpha = 1
        const top = 190, room = h - 128 - 60 - top, line = Math.min(150, room / Math.max(1, names.length))
        names.forEach((n, i) => sew(c, n, w / 2 + 16 * sin(i * 2.3), top + line * (i + 0.35), Math.min(line * 0.8, 1150 / Math.max(6, n.length)), lit.has(i) ? '#c02a1e' : css(ink, 0.92), i + n.length))
        c.restore()
        texture.needsUpdate = true
      }
      paint()
      document.fonts?.ready?.then?.(paint)
      const own = { toile: { value: texture }, ouvert: { value: open }, rage: { value: 0 }, graine: { value: (names.length * 2.7 + x + z) % 9 }, hampe: { value: new Matrix4() }, brise, tamis }
      const material = new ShaderMaterial({ vertexShader: vertex, fragmentShader, uniforms: { ...celMat.uniforms, ...own }, defines: { ...celMat.defines }, side: DoubleSide })
      const cloth = new Mesh(geometry, material), pole = poleMesh.clone()
      cloth.frustumCulled = pole.frustumCulled = false
      cloth.matrixAutoUpdate = cloth.matrixWorldAutoUpdate = pole.matrixAutoUpdate = pole.matrixWorldAutoUpdate = false
      cloth.layers.set(2)
      pole.layers.set(2)
      cloth.renderOrder = pole.renderOrder = 3
      pole.visible = true
      parent.add(cloth, pole)
      const flag = {
        p: V(x, y, z), yaw, lean: 0, roll: 0, names, open, goal: open, rage: 0, bearer: null, drop: 0, cloth, pole, lit,
        // Turn a name red: the thread Kiyose lends for the dead who are read aloud.
        light(i) { lit.add(i), paint() },
        rewrite(list) { names.splice(0, names.length, ...list), paint() },
        clear() {
          cloth.removeFromParent()
          pole.removeFromParent()
          material.dispose()
          texture.dispose()
          all.delete(flag)
        },
      }
      all.add(flag)
      return flag
    },
    // `army` gives the hands of the bearers.
    update(dt, origin, army) {
      for (const f of all) {
        const u = f.cloth.material.uniforms
        f.open += (f.goal - f.open) * (1 - Math.exp(-dt * 2.6))
        u.ouvert.value = Math.max(0.001, f.open)
        u.rage.value += (f.rage - u.rage.value) * (1 - Math.exp(-dt * 3))
        if (f.bearer) {
          army.bone(f.bearer, 15, m)
          // The grip of the hand is one metre up the pole.
          const e = m.elements, sx = Math.hypot(e[4], e[5], e[6])
          f.p.set(e[12] - (e[4] / sx) * 1.02, e[13] - (e[5] / sx) * 1.02, e[14] - (e[6] / sx) * 1.02)
          for (const i of [0, 4, 8]) {
            const l = Math.hypot(e[i], e[i + 1], e[i + 2])
            e[i] /= l
            e[i + 1] /= l
            e[i + 2] /= l
          }
          m.setPosition(f.p.x - origin.x, f.p.y - origin.y, f.p.z - origin.z)
        } else {
          m.makeRotationFromEuler({ isEuler: true, x: f.lean, y: f.yaw, z: f.roll, order: 'YXZ' })
          m.setPosition(f.p.x - origin.x, f.p.y - origin.y, f.p.z - origin.z)
        }
        u.hampe.value.copy(m)
        f.pole.matrixWorld.copy(m)
        f.cloth.matrixWorld.identity()
      }
    },
    clear() {
      for (const f of [...all]) f.clear()
      poleMesh.removeFromParent()
      poleMesh.geometry.dispose()
      geometry.dispose()
    },
  }
}
