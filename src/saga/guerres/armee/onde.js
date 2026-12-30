import { BufferAttribute, BufferGeometry, DoubleSide, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NormalBlending, ShaderMaterial, Sphere, Vector3, Vector4 } from 'three'

// What the great bell does to a meadow. Nobody sees the wave itself: the grass
// lies down and stands up again, a low line of dust walks in front, and behind
// it people have lost their colours (see `cendre` in nuancier.js). Where a name
// is being said, the line opens.
//   onde({ parent, celMat, light, ancre: { x, y, z }, herbe })
// Everything is written around `ancre`, in metres: a far province stays exact.
const MAXI = 44, TROUS = 40, GRANDES = 3
const { max, min, hypot } = Math

// A blow of wind around a point. `onde`: x, z, radius, strength. `traine`: metres
// behind the front where the grass has not stood up yet.
const champ = `
uniform vec4 onde[${MAXI}];
uniform float traine[${MAXI}];
uniform int combien;
vec3 couche(vec2 q){
  vec3 o=vec3(0.);
  for(int i=0;i<combien;i++){
    vec2 r=q-onde[i].xy;
    float l=length(r),d=l-onde[i].z,f=abs(onde[i].w),s=-d/traine[i];
    if(d>4.||s>4.)continue;
    // It bends a little before, lies flat, and swings back once.
    float k=d>0.?exp(-d*1.25):exp(-s*1.5)*cos(s*3.4);
    o.xy+=r/max(l,.1)*k*f;
    o.z+=f*exp(-d*d*(d>0.?1.1:.22));
  }
  return o;
}`

// ---- The grass ---------------------------------------------------------------
const brin = `
attribute vec4 aTouffe;
attribute float aVif;
varying vec4 roadFrame,habitat;
varying vec3 p,N,clr,localP,localN;
varying vec2 coord;
flat varying float kind;
uniform float time;
uniform vec4 brise;
${champ}
void main(){
  kind=0.;roadFrame=habitat=vec4(0.);coord=vec2(0.);localP=position;localN=vec3(0.,1.,0.);
  float c=cos(aTouffe.z),d=sin(aTouffe.z),h=position.y,k=h*h*7.;
  vec3 a=vec3(c*position.x+d*position.z,h,c*position.z-d*position.x)*aTouffe.w;
  vec2 q=aTouffe.xy;
  float t=time*2.1+q.x*.35+q.y*.28+aVif*2.;
  vec2 vent=brise.xy*brise.w*(.10+.07*sin(t)+.03*sin(t*2.7+aVif*6.));
  vec3 o=couche(q);
  vec2 l=vent+o.xy*1.35;
  float n=length(l);
  // The tip goes round: a blade that lies down keeps its length.
  float plie=min(1.45,n);
  if(n>.001){vec2 u=l/n;a.xz+=u*sin(plie)*h*aTouffe.w*1.0;a.y*=mix(1.,cos(plie),smoothstep(0.,.35,plie));}
  vec4 w=modelMatrix*vec4(a+vec3(q.x,0.,q.y),1.);
  p=w.xyz;N=normalize(vec3(l.x*.35,1.,l.y*.35));
  vec3 pied=mix(vec3(.205,.225,.105),vec3(.30,.27,.15),aVif),bout=mix(vec3(.52,.56,.27),vec3(.73,.66,.40),aVif*aVif);
  clr=mix(pied,bout,smoothstep(0.,.34,h));
  // Lying down, it shows its pale side.
  clr=mix(clr,vec3(.86,.86,.72),min(.85,o.z*1.1)*smoothstep(.02,.2,h));
  gl_Position=projectionMatrix*viewMatrix*w;
}`
// Seven blades leaning out of the same foot, each in two pieces.
function touffe(rnd) {
  const at = [], index = []
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.283 + rnd() * 0.8, r = 0.05 + 0.07 * rnd(), h = 0.2 + 0.17 * rnd(), e = 0.05 + 0.09 * rnd(), w = 0.0085 + 0.004 * rnd(), c = Math.cos(a), d = Math.sin(a), n = at.length / 3
    for (const [t, k] of [[0, 1], [0.55, 0.8], [1, 0]]) for (const s of k ? [-1, 1] : [0]) at.push(d * (r + e * t * t) + s * w * k * c, h * t * (1 - 0.12 * t), c * (r + e * t * t) - s * w * k * d)
    index.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4)
  }
  return { at: new Float32Array(at), index }
}

// ---- The line of dust -----------------------------------------------------------
const rideau = `
#ifdef ROND
attribute vec4 iRond;
#else
uniform vec4 front;
#endif
uniform float now,haut,arc;
uniform vec3 trou[${TROUS}];
uniform int trous;
varying vec3 p;varying vec4 q;
void main(){
  #ifdef ROND
  vec4 f=iRond;
  #else
  vec4 f=front;
  #endif
  float a=(position.x-.5)*arc,v=position.y,lay=position.z,s=a*46.;
  vec2 dir=vec2(sin(a),cos(a));
  float bord=.34*sin(s*.31+now*.9)+.2*sin(s*.83-now*1.7)+.1*sin(s*2.1+now*2.6);
  float r=max(.05,f.z-lay*(.7+.45*lay)*min(1.,f.z*.2)-v*v*.55+bord*min(1.,f.z*.08));
  vec2 g=f.xy+dir*r;
  float k=f.w*smoothstep(.5,.40,abs(position.x-.5));
  #ifdef ROND
  k=f.w;
  #else
  for(int i=0;i<trous;i++)k*=smoothstep(trou[i].z*.6,trou[i].z*1.2+.4,distance(g,trou[i].xy));
  #endif
  float h=haut*(1.+.55*lay)*(.78+.3*sin(s*.57+now*1.1+lay*2.3)+.16*sin(s*1.9-now*2.2))*sqrt(max(0.,k));
  vec4 w=modelMatrix*vec4(g.x,.02+v*h,g.y,1.);
  p=w.xyz;q=vec4(s,v,lay,k);
  gl_Position=projectionMatrix*viewMatrix*w;
}`
const sable = `
varying vec3 p;varying vec4 q;
uniform sampler2D rock;uniform vec3 eye,teinte;uniform float night,dusk,now,force;
void main(){
  float s=q.x,v=q.y,lay=q.z;
  float n=texture2D(rock,vec2(s*.031+lay*.37,v*.16-now*.045)).r,m=texture2D(rock,vec2(s*.107-now*.06,v*.42+lay*.61-now*.09)).r;
  float d=n*.62+m*.38,a=smoothstep(v*.82-.06,v*.82+.42,d+.12)*(1.-v*v);
  a*=q.w*force*(lay<.5?.92:lay<1.5?.55:.3)*smoothstep(.35,2.4,distance(eye,p));
  if(a<.008)discard;
  vec3 tone=teinte*(.74+.42*d+.16*v);
  tone*=mix(vec3(1.),vec3(.2,.26,.46),night)*mix(vec3(1.),vec3(1.05,.76,.6),dusk);
  gl_FragColor=vec4(tone,min(.94,a));
}`
// A strip that goes all along the arc: `cols` steps wide, three veils deep.
function ruban(cols, rows, voiles, Base) {
  const g = new Base(), at = [], index = []
  for (let l = voiles - 1; l >= 0; l--) for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    if (i < cols && j < rows) { const n = at.length / 3; index.push(n, n + 1, n + cols + 1, n + 1, n + cols + 2, n + cols + 1) }
    at.push(i / cols, j / rows, l)
  }
  g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
  g.setIndex(index)
  return g
}

//   herbe: { zones: [[x0, x1, z0, z1, tufts for each square metre]], vide(x, z), hasard }
export function onde({ parent, celMat, light, brise, ancre, herbe = null }) {
  const vu = !!(parent && light), g = vu ? new Group() : null
  const etat = { grandes: [], ronds: [], trous: [], haut: 0.62, force: 1, teinte: 0xc8bfa8 }
  const u = { onde: { value: Array.from({ length: MAXI }, () => new Vector4(0, 0, -99, 0)) }, traine: { value: new Float32Array(MAXI).fill(3) }, combien: { value: 0 } }
  const rideaux = [], now = { value: 0 }, haut = { value: 0.62 }, trou = { value: Array.from({ length: TROUS }, () => new Vector3()) }, trous = { value: 0 }, teinte = { value: new Vector3(0.784, 0.749, 0.659) }, force = { value: 1 }
  let anneaux = null
  if (vu) {
    g.position.set(ancre.x, ancre.y ?? 0, ancre.z)
    parent.add(g)
    const L = light.u, commun = { now, trou, trous, teinte, force, rock: L.rock, eye: L.eye, night: L.night, dusk: L.dusk }
    const poussiere = (uniforms, defines) => new ShaderMaterial({ vertexShader: rideau, fragmentShader: sable, uniforms: { ...commun, ...uniforms }, defines, transparent: true, depthWrite: false, side: DoubleSide, blending: NormalBlending })
    const ligne = ruban(192, 4, 3, BufferGeometry)
    const pose = (mesh, order) => { mesh.frustumCulled = false, mesh.layers.set(2), (mesh.renderOrder = order), (mesh.visible = false), g.add(mesh); return mesh }
    for (let i = 0; i < GRANDES; i++) {
      const front = { value: new Vector4() }
      rideaux.push({ front, mesh: pose(new Mesh(ligne, poussiere({ front, haut, arc: { value: 2.9 } }, {})), 20 + i * 0.1) })
    }
    const rond = ruban(56, 2, 1, InstancedBufferGeometry), a = new InstancedBufferAttribute(new Float32Array(TROUS * 4), 4)
    rond.setAttribute('iRond', a)
    rond.instanceCount = 0
    anneaux = { a, g: rond, mesh: pose(new Mesh(rond, poussiere({ haut: { value: 0.3 }, arc: { value: 6.2832 }, teinte: { value: new Vector3(1, 0.93, 0.74) }, force: { value: 0.75 } }, { ROND: 1 })), 20.5) }
    if (herbe) {
      // In squares of 22 m, so that what is behind the camera costs nothing.
      const rnd = herbe.hasard ?? Math.random, brins = touffe(rnd), cases = new Map(), COTE = 22
      for (const [x0, x1, z0, z1, d] of herbe.zones) for (let i = Math.round((x1 - x0) * (z1 - z0) * d); i > 0; i--) {
        const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd()
        if (herbe.vide?.(x, z)) continue
        const cle = Math.floor(x / COTE) + ',' + Math.floor(z / COTE)
        if (!cases.has(cle)) cases.set(cle, [])
        cases.get(cle).push(x, z, 6.283 * rnd(), 0.75 + 0.6 * rnd() * rnd())
      }
      const material = new ShaderMaterial({ vertexShader: brin, fragmentShader: celMat.fragmentShader, uniforms: { ...celMat.uniforms, brise, ...u }, defines: { ...celMat.defines }, side: DoubleSide })
      for (const [cle, list] of cases) {
        const b = new InstancedBufferGeometry(), n = list.length / 4, [cx, cz] = cle.split(',').map((v) => (Number(v) + 0.5) * COTE)
        b.setAttribute('position', new BufferAttribute(brins.at, 3))
        b.setAttribute('normal', new BufferAttribute(new Float32Array(brins.at.length).map((_, i) => +(i % 3 === 1)), 3))
        b.setIndex(brins.index)
        b.setAttribute('aTouffe', new InstancedBufferAttribute(new Float32Array(list), 4))
        b.setAttribute('aVif', new InstancedBufferAttribute(new Float32Array(n).map(() => rnd()), 1))
        b.instanceCount = n
        b.boundingSphere = new Sphere(new Vector3(cx, 0.2, cz), COTE * 0.75)
        const mesh = new Mesh(b, material)
        mesh.layers.set(2)
        g.add(mesh)
      }
      etat.matiere = material
    }
  }
  const p = {
    etat, g,
    // The fronts of `loi.js`: { r, vite, de: { x, z } }, in world metres.
    suis(liste) { etat.grandes = liste },
    // A small clear ring, from somebody who was called: it goes out and fades.
    rond(x, z, { loin = 9, s = 1.1, force: f = 1 } = {}) { if (etat.ronds.length < TROUS) etat.ronds.push({ x, z, loin, s, t: 0, force: f, r: 0 }) },
    // Around `x, z`, the line of dust stays open.
    troue(x, z, r = 4) { etat.trous.push({ x, z, r }), etat.trous.length > TROUS && etat.trous.shift() },
    ferme() { etat.trous.length = 0 },
    update(dt, tempo = 1) {
      now.value += dt * max(0.3, tempo)
      for (const o of [...etat.ronds]) {
        o.t += dt * tempo
        const k = o.t / o.s
        o.r = o.loin * (1 - (1 - min(1, k)) ** 2)
        o.f = o.force * (1 - k)
        if (k >= 1) etat.ronds.splice(etat.ronds.indexOf(o), 1)
      }
      if (!vu) return
      let n = 0
      const mets = (x, z, r, f, l) => { if (n < MAXI) u.onde.value[n].set(x - ancre.x, z - ancre.z, r, f), (u.traine.value[n++] = l) }
      rideaux.forEach((q, i) => {
        const o = etat.grandes[i]
        q.mesh.visible = !!o && etat.force > 0
        if (!o) return
        // It is born under a roof, and dies on the road.
        const f = min(1, o.r / 12) * min(1, max(0, (o.fin ?? 150) - o.r) / 25) * (o.force ?? 1)
        q.front.value.set(o.de.x - ancre.x, o.de.z - ancre.z, o.r, f)
        mets(o.de.x, o.de.z, o.r, f, max(1.6, o.vite * 0.42))
      })
      haut.value = etat.haut
      force.value = etat.force
      const t = [...etat.trous.map((o) => [o.x, o.z, o.r]), ...etat.ronds.map((o) => [o.x, o.z, o.r])].slice(-TROUS)
      trous.value = t.length
      t.forEach(([x, z, r], i) => trou.value[i].set(x - ancre.x, z - ancre.z, r))
      etat.ronds.forEach((o, i) => { anneaux.a.array.set([o.x - ancre.x, o.z - ancre.z, o.r, max(0, o.f)], i * 4), mets(o.x, o.z, o.r, 0.6 * max(0, o.f), 1.2) })
      anneaux.g.instanceCount = etat.ronds.length
      anneaux.mesh.visible = etat.ronds.length > 0
      if (etat.ronds.length) anneaux.a.needsUpdate = true
      u.combien.value = n
    },
    // The dust that the line lifts, near the lens only: a handful each frame.
    souleve(dust, oeil, dt, tempo = 1) {
      if (!vu || !oeil) return
      for (const o of etat.grandes) {
        const dx = oeil.x - o.de.x, dz = oeil.z - o.de.z, d = hypot(dx, dz)
        if (Math.abs(d - o.r) > 42 || Math.random() > dt * 26 * max(0.35, tempo)) continue
        const a = Math.atan2(dx, dz) + (Math.random() - 0.5) * min(1.6, 34 / max(6, o.r)), x = o.de.x + o.r * Math.sin(a), z = o.de.z + o.r * Math.cos(a)
        if (etat.trous.some((q) => hypot(q.x - x, q.z - z) < q.r)) continue
        dust.add(0, x, (ancre.y ?? 0) + 0.15, z, 1.6 * Math.sin(a), 0.5 + 0.7 * Math.random(), 1.6 * Math.cos(a), 1.6 + Math.random(), 0.8 + 0.7 * Math.random(), 0xc8bfa8, { alpha: 0.3 })
      }
    },
    clear() {
      if (!g) return
      g.removeFromParent()
      g.traverse((o) => { o.geometry?.dispose(), o.material?.dispose() })
    },
  }
  return p
}
