import * as T from 'three'
import { Batch, V, TAU, WOOD, GOLD, CLOTH } from './geo.js'
import { hall } from './arenaHall.js'

const vermilion = 0xcc3524,
  ivory = 0xffe6ae
const coats = [0x563747, 0x325865, 0xa64634, 0x743c4c, 0xc98d41, 0x355083, 0x8c836a, 0x567364, 0x473b5c]

// A single low-poly spectator. pigment.w identifies the joint / fabric to
// animate. There are no individual skeletons, CPU transforms or texture maps.
function spectator() {
  const b = new Batch()
  b.lathe(
    0,
    0,
    0,
    [
      [0, 0.28, 0.18],
      [0.72, 0.22, 0.15],
      [1.19, 0.3, 0.19],
      [1.32, 0.12],
    ],
    0,
    0,
    5,
  )
  b.lathe(
    0,
    1.253,
    0,
    [
      [0, 0.086],
      [0.066, 0.102, 0.128, 0, 0.031],
      [0.155, 0.174, 0.169, 0, 0.015],
      [0.29, 0.18, 0.17],
      [0.35, 0.145],
    ],
    0,
    1,
    8,
  )
  b.lathe(
    0,
    1.51,
    -0.03,
    [
      [0, 0.198, 0.213],
      [0.102, 0.211, 0.23],
      [0.21, 0.148],
      [0.241, 0.039],
    ],
    0,
    2,
    8,
  )
  // A fringe in front of the forehead, temple locks and a small knot.
  for (let i = -2; i <= 2; i++) {
    const x = 0.069 * i,
      z = 0.202 - 0.019 * i * i
    b.tri(
      V(x - 0.06, 1.598, z + 0.042 * i),
      V(x + 0.055, 1.579, z - 0.042 * i),
      V(x + 0.022, 1.483 - 0.014 * Math.abs(i), z + 0.009),
      0,
      5,
    )
  }
  b.lathe(
    0,
    1.736,
    -0.061,
    [
      [0, 0.047],
      [0.068, 0.104],
      [0.136, 0.045],
    ],
    0,
    6,
    6,
  )
  for (const s of [-1, 1]) {
    b.tri(V(0.152 * s, 1.59, 0.131), V(0.199 * s, 1.55, -0.042), V(0.174 * s, 1.344, 0.068), 0, 5)
    b.tri(V(0.171 * s, 1.62, -0.015), V(0.222 * s, 1.64, -0.226), V(0.154 * s, 1.28, -0.192), 0, 5)
    b.pipe(
      [V(s * 0.19, 1.13), V(s * 0.33, 1.46, 0.06), V(s * 0.32, 1.65, 0.15)],
      [0.14, 0.124, 0.082],
      0,
      3,
      4,
    )
    b.ball(s * 0.32, 1.707, 0.174, 0.087, 0.115, 0.089, 0, 4, 6)
  }
  return b.mesh(new T.Group(), null).geometry
}

const crowd = /* glsl */ `
attribute vec4 pigment;
uniform float clock, roar;
varying vec3 tint;
varying vec3 local;
flat varying vec3 face;
void main() {
  vec3 p=position;
  local=p;
  float part=pigment.w;
  float variation=fract(float(gl_InstanceID)*.618034);
  float phase=variation*71.;
  float wave=max(0.,cos(clock*2.35+instanceMatrix[3].x*.24+instanceMatrix[3].z*.14));
  float cheer=min(1.,pow(wave,6.)+roar);
  float bounce=sin(clock*(4.+variation*2.)+phase);
  float style=fract(variation*73.817);
  face=vec3(part,style,cheer);
  if(part==2.) {
    p.y+=smoothstep(1.5,1.73,p.y)*(.053*style+.034*sin(18.*p.x+phase));
    p.x+=.051*(style-.5);
  }
  if(part==5.){
    p.y+=(1.-smoothstep(1.32,1.58,p.y))*(.044-.221*step(.74,style));
    if(p.z>.06)p.x+=.04*sin(phase);
  }
  if(part==6.&&style<.75)p=vec3(0.,1.62,0.);
  if(part==3. || part==4.) {
    float reach=p.y-1.13;
    float lift=mix(1.52+variation*1.14,.28+.26*bounce,cheer);
    p.yz=vec2(1.13,0.)+mat2(cos(lift),sin(lift),-sin(lift),cos(lift))*vec2(reach,p.z);
    p.x+=sign(p.x)*reach*(.09+.13*sin(clock*3.+phase));
  }
  p.y+=(.12*cheer+.07*bounce*(cheer+.28))*min(1.,p.y);
  p.x+=.048*sin(phase+clock*2.)*p.y;
  vec3 color=instanceColor;
  if(part==1. || part==4.) color=mix(vec3(.52,.246,.136),vec3(.98,.67,.40),variation);
  if(part==2. || part>4.) color=style<.17?vec3(.58,.42,.25):style<.39?vec3(.227,.063,.029):
    style<.65?vec3(.014,.019,.036):style<.81?vec3(.093,.042,.063):vec3(.046,.029,.026);
  float light=.48+.31*smoothstep(.15,1.3,p.y)+.17*normal.y+.11*normal.z;
  tint=color*light*(.74+.28*cheer)+vec3(.029,.031,.053);
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
}`

const audience = /* glsl */ `
varying vec3 tint,local;
flat varying vec3 face;
void main(){
  vec3 c=tint;
  float x=abs(local.x),y=local.y;
  vec3 ink=vec3(.017,.012,.027);
  if(face.x==1. && local.z>.066){
    float eye=length(vec2(x-.071,(y-1.433)*1.32));
    c=mix(c,ink,1.-smoothstep(.017,.035,eye));
    float brow=abs(y-1.476-.092*x);
    c=mix(c,ink,(1.-smoothstep(.004,.015,brow))*(1.-smoothstep(.026,.052,abs(x-.071))));
    float mouth=length(vec2(local.x*mix(.57,.84,face.z),y-1.357-.10*x));
    c=mix(c,vec3(.102,.023,.023),1.-smoothstep(.004+.024*face.z,.022+.024*face.z,mouth));
  }
  if(face.x==2. && face.y>.34 && face.y<.64 && y<1.576)c=vec3(.19,.33,.41);
  if(face.x==0. && local.z>.035){
    float lapel=abs((1.312-y)*.51-x);
    c=mix(c,face.y>.56?vec3(.42,.325,.215):ink,.86*(1.-smoothstep(.02,.036,lapel)));
    if(y<.94&&y>.815)c*=.48;
  }
  gl_FragColor=vec4(c,1.);
}`

const silk = /* glsl */ `
uniform float clock;
varying vec3 tint;
varying vec3 fabric;
void main(){
  vec3 p=position;
  float drop=1.-uv.y, edge=abs(p.x)*2.;
  float h=length(instanceMatrix[1].xyz);
  float phase=clock*3.1+instanceMatrix[3].x*.85+instanceMatrix[3].z;
  float fold=sin(p.x*11.+drop*6.4-phase)+.38*sin(p.x*19.+drop*8.3+phase);
  tint=instanceColor;
  fabric=vec3(uv.x,drop,.79+.18*fold);
  if(h<1.25){
    p.x*=1.-drop;
    p.z+=drop*(.28*sin(phase+drop*2.)+.19);
    p.x+=drop*.14*cos(phase);
    fabric.x=-1.;
  } else {
    p.z+=drop*(.19*fold+.24);
    p.x+=.038*drop*drop*sin(phase);
    p.y+=drop*(.18*edge+.022*sin(phase+3.*p.x));
    fabric.z*=1.-.22*drop;
  }
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
}`

// Print the sunburst per pixel so it stays sharp even on a coarse cloth mesh.
const brocade = /* glsl */ `
varying vec3 tint,fabric;
void main(){
  vec3 color=tint;
  if(fabric.x>=0.){
    float drop=fabric.y;
    vec2 q=abs(vec2(fabric.x-.5,(drop-.39)*1.6));
    float r=length(q);
    float crossRay=max(q.x,q.y)+1.85*min(q.x,q.y);
    float slantRay=.707*(q.x+q.y+1.85*abs(q.x-q.y));
    float edge=abs(fabric.x-.5);
    bool crest=r<.112 || (r>.15 && min(crossRay,slantRay)<.332);
    bool hem=(drop>.903 && drop<.965) || abs(drop-.854)<.011 || abs(edge-.453)<.018;
    if(crest) color=vec3(1.,.844,.506);
    if(hem) color=vec3(.99,.52,.094);
  }
  gl_FragColor=vec4(color*fabric.z,1.);
}`

// Lacquered taiko and brass tacks mounted either side of the main gate.
function drum(b, x) {
  for (const s of [-1, 1]) {
    const foot = V(x + s * 1.52, 0, -38.9)
    const top = V(x - s * 1.27, 4.89, -39.35)
    b.pipe([foot, top], 0.19, 0x542a22, WOOD)
    b.box(foot.x, 0.23, foot.z, 0.65, 0.46, 0.88, 0x352637, 0.03)
  }
  b.box(x, 2.77, -39.3, 3.54, 0.34, 1.52, 0x92251b, 0.03, WOOD)
  b.place(x, 4.65, -40.86, [Math.PI / 2, 0, 0], () => {
    b.lathe(
      0,
      0,
      0,
      [
        [0, 1.48],
        [0.92, 1.7],
        [1.85, 1.48],
      ],
      0x942f22,
      WOOD,
      24,
    )
    b.lathe(
      0,
      1.84,
      0,
      [
        [0, 1.52],
        [0.17, 1.52],
      ],
      0x332024,
      WOOD,
      32,
    )
    b.lathe(
      0,
      2,
      0,
      [
        [0, 1.4],
        [0.04, 1.4],
      ],
      ivory,
      CLOTH,
      32,
    )
    b.lathe(
      0,
      2.04,
      0,
      [
        [0, 0.48],
        [0.02, 0.48],
      ],
      vermilion,
      CLOTH,
      24,
    )
    for (let i = 0; i < 20; i++) {
      const a = (i * TAU) / 20
      b.ball(1.28 * Math.cos(a), 2.04, 1.28 * Math.sin(a), 0.067, 0.055, 0.067, 0x482828, GOLD, 6)
    }
  })
}

export function arena({ scene, sim, duel, celMat }, yaw) {
  const root = new T.Group()
  root.position.set(sim.p.x - 2.05 * Math.sin(yaw), 0, sim.p.z - 2.05 * Math.cos(yaw))
  const clock = { value: 0 },
    roar = { value: 0 }
  const dummy = new T.Object3D()
  const tint = new T.Color()
  function instances(
    geometry,
    vertexShader,
    count,
    fragmentShader = 'varying vec3 tint; void main(){ gl_FragColor=vec4(tint,1.); }',
  ) {
    const material = new T.ShaderMaterial({
      uniforms: { clock, roar },
      side: T.DoubleSide,
      vertexShader,
      fragmentShader,
    })
    const mesh = new T.InstancedMesh(geometry, material, count)
    mesh.count = 0
    root.add(mesh)
    return (x, y, z, angle, w, h, d, color) => {
      dummy.position.set(x, y, z)
      dummy.rotation.y = angle
      dummy.scale.set(w, h, d)
      dummy.updateMatrix()
      mesh.setMatrixAt(mesh.count, dummy.matrix)
      mesh.setColorAt(mesh.count++, tint.setHex(color))
    }
  }
  const seats = instances(spectator(), crowd, 16 * 22, audience)
  const flag = instances(new T.PlaneGeometry(1, 1, 8, 10).translate(0, -0.5, 0), silk, 16 * 6, brocade)
  const b = new Batch()
  const restore = hall(
    b,
    (x, y, z, a, w, h, d, n) => {
      const coat = coats[Math.floor(Math.abs(Math.cos(n * 57.31)) * 100) % coats.length]
      seats(x, y, z, a, w, h, d, coat)
    },
    flag,
    drum,
    sim,
    root,
    celMat,
  )
  scene.add(root)
  let health = duel.hp + duel.enemy
  return {
    update(dt, time) {
      clock.value = time
      const total = duel.hp + duel.enemy
      // A hit from either side sends the spectators to their feet.
      roar.value = total < health ? 1 : Math.max(0, roar.value - dt * 1.65)
      health = total
    },
    clear() {
      restore()
      root.removeFromParent()
      for (const obj of root.children) {
        obj.geometry.dispose()
        if (obj.isInstancedMesh) {
          obj.dispose()
          obj.material.dispose()
        }
      }
    },
  }
}
