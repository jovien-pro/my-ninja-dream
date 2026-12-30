import { AdditiveBlending, BufferAttribute, BufferGeometry, DynamicDrawUsage, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderTarget } from 'three'

// What the night leaves on a river: every light draws a long trembling stroke
// towards whoever looks, and everything that touches the water draws a ring.
// A black boat is only seen by the strokes it puts out. Two calls, no mirror.
const TRAITS = 180, RONDS = 32
const commun = `
uniform float now,lisse;uniform vec4 ronds[${RONDS}];
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
// Rings push the strokes aside: x = how much, y = the light of the crest.
vec2 anneaux(vec2 p){
  vec2 o=vec2(0.);
  for(int i=0;i<${RONDS};i++){
    vec4 r=ronds[i];if(r.w<=0.)continue;
    float d=distance(p,r.xy),a=r.z,R=.25+1.7*a,w=.10+.16*a,f=r.w*exp(-1.9*a);
    float c=(d-R)/w;o.x+=f*sin(c*2.2)*exp(-c*c*.35);o.y+=f*exp(-c*c*1.6);
  }
  return o;
}`
const vertexTrait = `
attribute vec4 iL,iC;
uniform vec3 eye;uniform float surface,lisse,fin;
varying vec2 q;varying vec3 p;varying vec4 c;varying float loin;
void main(){
  // The stroke is centred where a flat mirror would show the flame.
  float h=max(.05,iL.y-surface),H=max(.3,eye.y-surface);
  vec2 a=iL.xz,e=eye.xz,v=e-a;float D=max(.5,length(v));v/=D;
  float m=D*h/(h+H),D2=D-m;
  float rugueux=mix(1.,.16,lisse),L=(.35+.52*D2*.42)*rugueux+.30*h*lisse,W=(.10+.0085*D2)*(.8+iC.w*.4);
  L=min(L*mix(.55,1.,fin),D2*.86);W*=fin;
  vec2 s=vec2(-v.y,v.x);q=position.xy*2.;
  vec2 g=a+v*(m+q.y*L)+s*q.x*W*2.2;
  p=vec3(g.x,surface+.018,g.y);c=iC;loin=D2;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position.z-=.0003*gl_Position.w;
}`
const fragmentTrait = `
varying vec2 q;varying vec3 p;varying vec4 c;varying float loin;
${commun}
void main(){
  vec2 a=anneaux(p.xz);
  float k=mix(1.,.12,lisse),t=now*mix(1.,.25,lisse);
  // Small waves cut the stroke into slivers that slide against each other.
  float n=bruit(vec2(p.x*1.1+t*.5,p.z*5.2-t*.9))-.5,m=bruit(vec2(p.x*3.1-t*.8,p.z*11.+t*1.3))-.5;
  float x=q.x*2.2+k*(1.5*n+.8*m)+a.x*1.6,y=q.y+k*.22*n;
  float coupe=mix(1.,smoothstep(-.34,.12,m+.35*n+.1),.75*k);
  float f=exp(-x*x*3.2)*coupe,bout=smoothstep(1.,.35,abs(y))*(1.-.25*max(0.,-y));
  float g=f*bout+exp(-dot(vec2(x*1.4,y*7.),vec2(x*1.4,y*7.)))*.7*mix(.4,1.4,lisse);
  g*=1.+1.2*a.y;
  vec3 col=mix(c.rgb,vec3(1.,.86,.6),.45*f*f);
  gl_FragColor=vec4(col*g*c.a,1.);
}`
const vertexRond = `
attribute vec4 iR;uniform float surface;varying vec2 q;varying float age,force,R;
void main(){R=.4+1.9*iR.z;q=position.xy*2.*(R+.5);age=iR.z;force=iR.w;
  gl_Position=projectionMatrix*viewMatrix*vec4(iR.x+q.x,surface+.022,iR.y+q.y,1.);gl_Position.z-=.0004*gl_Position.w;}`
const fragmentRond = `
varying vec2 q;varying float age,force,R;uniform vec3 teinte;uniform float clair;
void main(){
  float d=length(q),a=0.;
  for(int i=0;i<3;i++){float r=.25+(1.7-.42*float(i))*age,w=.035+.05*age;float c=(d-r)/w;a+=exp(-c*c)*(1.-.3*float(i))*step(.02,r);}
  // The light it lends to what stands inside: a pale disc that fades first.
  a+=clair*.35*exp(-d*d/(.35+R*R*.35))*exp(-age*2.2);
  gl_FragColor=vec4(teinte*a*force*exp(-age*1.7),1.);
}`

export function miroir({ parent, light, surface = -0.62, base }) {
  const lumieres = new Set(), ronds = [], u = light?.u
  // `eclat`: what daylight leaves of the strokes. `fin`: thinner ones, for an eye close to the water.
  const M = { lumieres, ronds, lisse: 0, eclat: 1, fin: 1, cache: null, extra: null, clear() {} }
  // A light over the water. `suit` is anything with x, y, z that moves by itself.
  M.lumiere = ({ x = 0, y = 1, z = 0, force = 1, teinte = [1, 0.62, 0.26], suit = null }) => {
    const l = { x, y, z, force, teinte, suit, clear: () => lumieres.delete(l) }
    lumieres.add(l)
    return l
  }
  M.rond = (x, z, force = 1) => {
    if (ronds.length >= RONDS) ronds.shift()
    ronds.push({ x, z, t: 0, force })
  }
  const age = (dt) => { for (let i = ronds.length - 1; i >= 0; i--) if ((ronds[i].t += dt) > 2.6) ronds.splice(i, 1) }
  if (!parent || !u) return Object.assign(M, { update: age })

  const plan = new PlaneGeometry(1, 1)
  const buf = (n) => new InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(DynamicDrawUsage)
  const make = (names, count, vertexShader, fragmentShader, uniforms) => {
    const g = new InstancedBufferGeometry()
    g.index = plan.index
    g.setAttribute('position', plan.attributes.position)
    const attrs = names.map((n) => { const a = buf(count); g.setAttribute(n, a); return a })
    const mesh = new Mesh(g, new ShaderMaterial({ vertexShader, fragmentShader, uniforms, blending: AdditiveBlending, transparent: true, depthWrite: false }))
    mesh.frustumCulled = false
    mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
    mesh.layers.set(2)
    mesh.renderOrder = 6
    mesh.material.side = 2
    parent.add(mesh)
    return { g, mesh, attrs }
  }
  const U = { now: { value: 0 }, lisse: { value: 0 }, eye: u.eye, surface: { value: surface }, ronds: { value: Array.from({ length: RONDS }, () => new Vector4()) }, teinte: { value: [0.55, 0.72, 0.95] }, clair: { value: 1 }, fin: { value: 1 } }
  const traits = make(['iL', 'iC'], TRAITS, vertexTrait, fragmentTrait, U), cercles = make(['iR'], RONDS, vertexRond, fragmentRond, U)
  M.uniformes = U
  M.update = (dt) => {
    age(dt)
    const o = base()
    U.now.value += dt
    U.lisse.value = M.lisse
    U.fin.value = M.fin
    U.surface.value = surface - o.y
    let n = 0
    const nuit = Math.max(0.12, u.night?.value ?? 1)
    const [L, C] = traits.attrs, met = (x, y, z, f, c) => {
      if (n >= TRAITS || f < 0.02) return
      L.setXYZW(n, x - o.x, y - o.y, z - o.z, 0)
      C.setXYZW(n, c[0], c[1], c[2], f * nuit * M.eclat)
      n++
    }
    for (const l of lumieres) {
      const p = l.suit ?? l
      met(p.x, p.y ?? l.y, p.z, l.force * (l.suit?.feu ?? 1), l.teinte)
    }
    // Lights that somebody carries: `extra(met)` goes through the crowd.
    M.extra?.(met)
    traits.g.instanceCount = n
    traits.mesh.visible = n > 0
    L.needsUpdate = C.needsUpdate = true
    const [R] = cercles.attrs
    for (let i = 0; i < RONDS; i++) {
      const r = ronds[i]
      U.ronds.value[i].set(r ? r.x - o.x : 0, r ? r.z - o.z : 0, r?.t ?? 0, r?.force ?? 0)
      if (r) R.setXYZW(i, r.x - o.x, r.z - o.z, r.t, r.force)
    }
    cercles.g.instanceCount = ronds.length
    cercles.mesh.visible = ronds.length > 0
    R.needsUpdate = true
  }
  M.clear = () => {
    for (const q of [traits, cercles]) q.mesh.removeFromParent(), q.g.dispose(), q.mesh.material.dispose()
    plan.dispose()
  }
  return M
}

// The river when nobody moves in it. A sheet over the water of the town, that
// gives back exactly what stands above it, as clearly as `lisse` allows; every
// ring breaks it. It reads the mirror the town already draws. Where there is
// none (phones), it makes a small one, four times a second: nothing moves here,
// and a hundred people are not drawn twice for a picture nobody sees change.
const vertexGlace = `
uniform mat4 vp;uniform float surface;varying vec3 p;varying vec4 s;
void main(){p=vec3(position.x,surface+.008,position.z);s=vp*vec4(position.x,surface,position.z,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position.z-=.0002*gl_Position.w;}`
const fragmentGlace = `
varying vec3 p;varying vec4 s;
uniform sampler2D image;uniform vec3 eye;uniform vec2 bords;uniform float force,reflecting,noire;
${commun}
// Past its edge the picture folds back: stretched, its last points would draw a comb.
vec2 plie(vec2 q){return 1.-abs(1.-abs(q));}
void main(){
  if(reflecting>.5||noire>.5)discard;
  vec3 v=eye-p;float d=length(v);v/=d;
  vec2 a=anneaux(p.xz);
  float k=1.-lisse,loin=1./(1.+.09*d);
  float n=bruit(vec2(p.x*.8+now*.33,p.z*2.6-now*.5))-.5,m=bruit(vec2(p.x*2.7-now*.6,p.z*8.+now*.9))-.5;
  vec2 o=vec2(.014*n+.006*m,.075*n+.05*m)*(k*k+.012)*(.35+loin)+a.x*vec2(.011,.05)*loin;
  vec2 uv=s.xy/s.w*.5+.5+o;
  vec3 c=texture2D(image,plie(uv)).rgb;
  // Rough water mixes what is above with what is a little higher.
  c=mix(c,.5*c+.25*texture2D(image,plie(uv+vec2(.003,.022)*k)).rgb+.25*texture2D(image,plie(uv+vec2(-.003,-.022)*k)).rgb,min(1.,k*1.6));
  float ras=pow(1.-min(1.,abs(v.y)),3.),bord=smoothstep(bords.x,bords.x+.12,p.z)*smoothstep(bords.y,bords.y-.12,p.z);
  float al=force*bord*mix(.16,.97,smoothstep(.04,.86,lisse))*mix(.3,1.,ras);
  c=c*mix(.8,.93,lisse)+vec3(.05,.065,.07)*a.y;
  gl_FragColor=vec4(c,al);
}`
export function glace(t, M, { x0 = 36, x1 = 164, z0 = 17.32, z1 = 30.68, surface = -0.62 } = {}) {
  const { game, root } = t.ctx, L = game?.light, u = L?.u, me = { force: 1, clear() {} }
  if (!M.uniformes || !u?.mirrorVP || !root) return me
  const g = new BufferGeometry()
  // Cut across: one long sheet under the eye loses its depth, and the water comes through.
  const N = 64, P = new Float32Array((N + 1) * 6), I = []
  for (let i = 0; i < N; i++) { const a = i * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2) }
  g.setAttribute('position', new BufferAttribute(P, 3))
  g.setIndex(I)
  const { now, lisse, eye, surface: haut, ronds } = M.uniformes, bords = new Vector2()
  const U = { now, lisse, eye, surface: haut, ronds, reflecting: u.reflecting, image: { value: null }, vp: { value: new Matrix4() }, bords: { value: bords }, force: { value: 1 }, noire: { value: 0 } }
  const mesh = new Mesh(g, new ShaderMaterial({ vertexShader: vertexGlace, fragmentShader: fragmentGlace, uniforms: U, transparent: true, depthWrite: false, side: 2 }))
  mesh.frustumCulled = false
  mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
  mesh.layers.set(2)
  mesh.renderOrder = 2
  root.add(mesh)
  let cible = null, age = 9, dedans = false
  const oeil = new PerspectiveCamera(), dir = new Vector3(), ici = new Vector3(1e9, 0, 0), la = new Vector3(), taille = new Vector2()
  function peint(renderer, scene, camera) {
    const avant = renderer.getRenderTarget(), { mirror, reflecting } = u, image = mirror.value
    renderer.getDrawingBufferSize(taille)
    const w = Math.ceil(taille.x * 0.36), h = Math.ceil(taille.y * 0.36)
    cible ??= new WebGLRenderTarget(w, h, { type: renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float') ? HalfFloatType : undefined })
    if (cible.width !== w || cible.height !== h) cible.setSize(w, h)
    oeil.copy(camera)
    oeil.position.y = 2 * u.waterY.value - camera.position.y
    camera.getWorldDirection(dir)
    dir.y *= -1
    oeil.lookAt(dir.add(oeil.position))
    oeil.updateMatrixWorld()
    U.vp.value.multiplyMatrices(oeil.projectionMatrix, oeil.matrixWorldInverse)
    mirror.value = U.image.value = null, reflecting.value = 1
    dedans = true
    renderer.setRenderTarget(cible)
    renderer.state.buffers.depth.setMask(true)
    renderer.render(scene, oeil)
    dedans = false
    renderer.setRenderTarget(avant)
    mirror.value = image, reflecting.value = 0
  }
  mesh.onBeforeRender = (renderer, scene, camera) => {
    // A picture cannot be read while it is being painted.
    if (dedans || camera !== game.camera) return void (U.image.value = null)
    if (u.reflection.value > 0 && u.mirror.value) return void ((U.image.value = u.mirror.value), U.vp.value.copy(u.mirrorVP.value), (U.noire.value = 0))
    camera.getWorldDirection(la)
    if (age > 0.24 || (age > 0.09 && ici.distanceTo(camera.position) + la.distanceTo(me.vers ?? dir) > 0.5)) peint(renderer, scene, camera), (age = 0), ici.copy(camera.position), (me.vers = la.clone())
    U.image.value = cible.texture
  }
  const p = {
    update(dt) {
      const o = root.position
      age += dt
      bords.set(z0 + o.z, z1 + o.z)
      if (ou !== o.x * 7 + o.z) {
        ou = o.x * 7 + o.z
        for (let i = 0; i <= N; i++) P[i * 6] = P[i * 6 + 3] = x0 + ((x1 - x0) * i) / N + o.x, P[i * 6 + 2] = z0 + o.z, P[i * 6 + 5] = z1 + o.z
        g.attributes.position.needsUpdate = true
      }
      U.force.value = me.force
      mesh.visible = me.force > 0.01
    },
    clear() { mesh.removeFromParent(), g.dispose(), mesh.material.dispose(), cible?.dispose() },
  }
  let ou = null
  t.props.add(p)
  me.clear = () => t.props.delete(p) && p.clear()
  return me
}
