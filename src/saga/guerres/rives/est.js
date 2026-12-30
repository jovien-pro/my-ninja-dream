import { AdditiveBlending, BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector3 } from 'three'
import { EAU } from './lieu.js'

// The east turns green before anybody has decided anything. The town stays in
// its night (its thresholds do not move), but the lamps go pale, the air goes
// grey, and one side of every face takes the colour of an unripe apple.
const NUIT = 0.56 // the shaders keep their night above one half
const vertex = `
varying vec3 w;varying vec2 q;uniform vec3 base;
void main(){w=position;q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position-base,1.);}`
const ciel = `
varying vec3 w;varying vec2 q;uniform float k,now;uniform sampler2D rock;
void main(){
  // A band low on the horizon, wider than high, cut by two or three flat clouds.
  float x=(q.x-.5)*2.,h=q.y,n=texture2D(rock,vec2(q.x*1.7+now*.0006,q.y*6.)).r,m=texture2D(rock,vec2(q.x*4.1-now*.001,q.y*19.)).r;
  float bande=exp(-h*5.2)*exp(-x*x*2.3),haut=exp(-h*1.9)*exp(-x*x*1.4);
  float nue=smoothstep(.52,.6,n+.12*(m-.5))*smoothstep(.02,.1,h)*smoothstep(.6,.2,h);
  vec3 c=mix(vec3(.05,.13,.17),vec3(.22,.40,.29),smoothstep(.0,.8,bande*1.5))*haut+vec3(.31,.35,.19)*pow(bande,3.);
  c*=1.-.62*nue;c+=vec3(.05,.12,.07)*nue*bande;
  gl_FragColor=vec4(c*k*smoothstep(1.,.86,abs(x))*smoothstep(1.,.7,h),1.);
}`
const reflet = `
varying vec3 w;varying vec2 q;uniform float k,now;uniform vec3 eye,base;uniform sampler2D rock;
void main(){
  // The river gives the east back to whoever looks that way.
  vec3 v=w-base-eye;float d=length(v);v/=d;
  float est=smoothstep(.1,.95,v.x),ras=pow(1.-min(1.,abs(v.y)),4.);
  float a=texture2D(rock,vec2(w.x*.11+now*.02,w.z*.7-now*.014)).r,b=texture2D(rock,vec2(w.x*.31-now*.03,w.z*2.1+now*.02)).r;
  float ecaille=smoothstep(.36,.72,.62*a+.42*b);
  float bord=smoothstep(0.,.1,q.y)*smoothstep(1.,.9,q.y);
  gl_FragColor=vec4(mix(vec3(.05,.13,.12),vec3(.2,.46,.29),est*ras)*(est*ras*(.35+.9*ecaille)+.10*ecaille)*k*bord*smoothstep(1.5,6.,d),1.);
}`

//   k, but, vite   how far the morning is, 0 to 1, and where it goes by itself
//   sur            { x, z } whose shoulder it touches first
//   voile          a mist (brume.js) that takes the colour with it
export function aube(t, { k = 0, but = k, vite = 0.03, sur = { x: 76, z: 24 }, voile = null } = {}) {
  const { ctx } = t, u = ctx.game?.celMat?.uniforms, me = { k, but, vite, sur, force: 1, clear() {} }
  const vu = t.vu && u?.night && u.rock, n0 = vu ? u.night.value : 1, base = new Vector3(), meshes = []
  const U = vu ? { k: { value: 0 }, now: { value: 0 }, rock: u.rock, eye: u.eye, base: { value: base } } : null
  function pan(points, fragmentShader, order) {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(points.flat()), 3))
    g.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2))
    g.setIndex([0, 1, 2, 0, 2, 3])
    const m = new Mesh(g, new ShaderMaterial({ vertexShader: vertex, fragmentShader, uniforms: U, blending: AdditiveBlending, transparent: true, depthWrite: false, side: 2 }))
    m.frustumCulled = false
    m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false
    m.layers.set(2)
    m.renderOrder = order
    ctx.root.add(m)
    meshes.push(m)
  }
  if (vu) {
    // Far behind the last roofs, so that they stand out against it.
    pan([[300, -4, -190], [300, -4, 240], [300, 96, 240], [300, 96, -190]], ciel, 1)
    pan([[30, EAU + 0.012, 17.2], [170, EAU + 0.012, 17.2], [170, EAU + 0.012, 30.8], [30, EAU + 0.012, 30.8]], reflet, 5)
  }
  const p = {
    update(dt) {
      me.k += Math.max(-me.vite * dt, Math.min(me.vite * dt, me.but - me.k))
      if (voile) for (const [i, a] of [0.94, 1.14, 1.0].entries()) voile.teinte[i] = 1 + (a - 1) * me.k
      if (!vu) return
      const o = ctx.root.position
      base.set(-o.x, -o.y, -o.z)
      U.k.value = me.k * me.force
      U.now.value += dt
      u.night.value = n0 * (1 - (1 - NUIT) * me.k)
      if (u.spiritLight) {
        u.spiritLight.value[0].set(me.sur.x + 2.9 + o.x, EAU + 1.7 + o.y, me.sur.z - 0.5 + o.z, 0.62 * me.k * me.force)
        u.spiritColor.value[0].set?.(0.42, 0.95, 0.6)
      }
    },
    clear() {
      for (const m of meshes) m.removeFromParent(), m.geometry.dispose(), m.material.dispose()
      if (!vu) return
      u.night.value = n0
      if (u.spiritLight) u.spiritLight.value[0].w = 0
    },
  }
  t.props.add(p)
  me.clear = () => t.props.delete(p) && p.clear()
  return me
}
