import { BufferAttribute, DataTexture, LinearFilter, Mesh, NormalBlending, PlaneGeometry, ShaderMaterial, Vector4 } from 'three'

// A flood. One sheet of water laid over a valley, that knows the ground under
// every point of it: it finds the hollows by itself, leaves the islands, and
// draws its own shore. A wave walks across it, and behind the wave the level is
// not the same. The rules read the same water as the eye: `surface(x, z)`.
const { sin, min, max, exp } = Math
const smooth = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

// The same ripple in the picture and under the boats.
const houle = `
float houle(vec2 q,float t){return .05*sin(q.x*.9-t*2.1+.5*q.y)+.035*sin(q.x*2.1-t*3.3-1.3*q.y)+.022*sin(3.7*q.y+q.x*.8+t*1.7);}`
const ripple = (a, b, t) => 0.05 * sin(a * 0.9 - t * 2.1 + 0.5 * b) + 0.035 * sin(a * 2.1 - t * 3.3 - 1.3 * b) + 0.022 * sin(3.7 * b + a * 0.8 + t * 1.7)

const vertex = `
attribute float fond;
uniform vec4 onde,cotes;uniform float now,mince;uniform vec2 ancre;
varying vec3 p;varying float prof,crete,pente;varying vec2 q;
${houle}
float niveau(vec2 w,out float c){
  float s=onde.z-dot(w,onde.xy)-.9*sin(dot(w,vec2(-onde.y,onde.x))*.21+now*.7);
  float k=smoothstep(0.,onde.w,s);
  c=exp(-pow((s-onde.w*.8)/(onde.w*.75),2.))*step(.001,cotes.z);
  float y=mix(cotes.y,cotes.x,k);
  // Behind the front, a sheet that follows the ground wherever it goes.
  if(mince>0.)y=max(y,fond+mince*k-.04);
  return y+cotes.z*c;
}
void main(){
  vec2 w=position.xz+ancre;
  q=vec2(dot(w,onde.xy),dot(w,vec2(-onde.y,onde.x)));
  float c,c1,c2,y=niveau(w,c),d=y-fond;
  float calme=smoothstep(.02,.7,d);
  float a=houle(q,now)*cotes.w*(.35+.65*calme);
  pente=(niveau(w+onde.xy*.6,c1)-niveau(w-onde.xy*.6,c2))/1.2;
  prof=d+a;crete=c;
  vec3 at=vec3(position.x,y+a,position.z);
  p=(modelMatrix*vec4(at,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragment = `
varying vec3 p;varying float prof,crete,pente;varying vec2 q;
uniform vec4 onde,cotes,ciel;uniform float now,night,dusk,vif,trouble,dentelle;uniform vec3 hero,sun,eye;uniform sampler2D rock,lit;uniform vec4 champ;
// One reading of the water carried by its current for four seconds. The place is
// lost between two readings, so there are always two, and one hides the other.
void porte(vec2 w,vec2 v,float f,out vec3 r,out vec2 g){
  vec2 o=w-v*(f-.5)*4.;
  r.x=texture2D(rock,o*.062).r;
  vec2 m=o*.17+vec2(r.x*.12,0.);
  r.y=texture2D(rock,m).r;
  r.z=texture2D(rock,o*.33+vec2(0.,r.y*.15)).r;
  g=vec2(texture2D(rock,m+vec2(.012,0.)).r,texture2D(rock,m+vec2(0.,.012)).r)-r.y;
}
void main(){
  if(prof<=0.)discard;
  // Everything drifts with the current. Two speeds, so that nothing repeats.
  vec2 u=q*vec2(.045,.13);
  float a=texture2D(rock,u-vec2(now*vif*.045,0.)).r,b=texture2D(rock,u*2.7+vec2(-now*vif*.17,a*.2)).r,c=texture2D(rock,q*.31-vec2(now*vif*.36,b*.15)).r;
  // Slope of the little waves, by differences.
  float gx=texture2D(rock,u*2.7+vec2(-now*vif*.17+.012,a*.2)).r-b,gz=texture2D(rock,u*2.7+vec2(-now*vif*.17,a*.2+.012)).r-b;
  if(champ.z>0.){
    vec2 w=q.x*onde.xy+q.y*vec2(-onde.y,onde.x),l=(texture2D(lit,(w-champ.xy)*champ.zw).rg-.5)*8.,g0,g1;
    vec3 r0,r1;float t=now*.25,f=fract(t),k=abs(1.-2.*f);
    porte(w,l,f,r0,g0);porte(w+7.3,l,fract(t+.5),r1,g1);
    r0=mix(r0,r1,k);g0=mix(g0,g1,k);
    a=r0.x;b=r0.y;c=r0.z;gx=g0.x;gz=g0.y;
  }
  float veine=a*.55+b*.45;
  vec3 v=normalize(eye-p),n=normalize(vec3(-(gx*3.2)-pente*onde.x,1.,-(gz*3.2)-pente*onde.y));
  float f=pow(1.-clamp(dot(v,n),0.,1.),3.);
  float deep=smoothstep(.05,1.9,prof);
  vec3 boue=mix(vec3(.36,.265,.15),vec3(.085,.105,.082),deep),clair=mix(vec3(.13,.34,.34),vec3(.012,.075,.105),deep);
  vec3 body=mix(clair,boue,trouble);
  // Painted in flat tones, like the rest of the country.
  body*=.78+.24*step(.47,veine)+.2*step(.585,veine);
  vec3 sky=mix(mix(vec3(.55,.68,.76),vec3(.93,.55,.33),dusk),vec3(.05,.085,.16),night);
  // In the evening only the side of the sun is gold: elsewhere the water gives back its own sky.
  if(ciel.w>0.){float vers=pow(clamp(dot(normalize(-v.xz+1e-4),normalize(sun.xz+1e-4))*.5+.5,0.,1.),7.);sky=mix(sky,ciel.rgb,ciel.w*dusk*(1.-night)*(1.-vers));}
  float jour=mix(mix(1.,.8,dusk),.27,night);
  body*=jour;
  body=mix(body,sky,clamp(.10+.72*f+.12*smoothstep(.1,.5,abs(gx+gz)*4.),0.,.8));
  float glint=pow(max(0.,dot(reflect(-v,n),sun)),60.);
  body+=mix(vec3(1.,.93,.76),vec3(1.,.55,.25),dusk)*glint*1.4*(1.-night*.8);
  // Foam: along the shore, on the back of the wave, around whoever stands in it.
  float rive=smoothstep(.34,.0,prof-.10*sin(now*1.7+q.x*.6+q.y));
  float d=distance(hero.xz,p.xz),pas=(1.-smoothstep(.35,1.3,d))*(1.-smoothstep(.3,1.2,abs(hero.y-p.y)));
  float mousse=c*.62+veine*.5+rive*.36+crete*mix(.55,.28,dentelle)*step(.05,cotes.z)+pas*.4+.1*abs(pente);
  float blanc=smoothstep(.80,.83,mousse),gris=smoothstep(.68,.71,mousse)*.45;
  vec3 ecume=mix(vec3(.86,.88,.82),vec3(.72,.66,.54),trouble*.6)*mix(1.,.36,night);
  ecume=mix(ecume,vec3(1.,.74,.52),dusk*.35);
  // Lace instead of a plate: folds in the foam, and the moon in it.
  ecume*=mix(vec3(1.),(.62+.2*step(.5,b)+.22*step(.52,c))*mix(vec3(1.),vec3(.84,.97,1.22),night),dentelle);
  body=mix(body,ecume,max(blanc*.95,gris));
  float alpha=mix(.5,.95,smoothstep(.0,.55,prof))*smoothstep(0.,.05,prof);
  gl_FragColor=vec4(body,max(alpha,blanc*.9*smoothstep(0.,.04,prof)));
}`

// x0…x1, z0…z1 in world metres. `dir` is where the wave goes, unit vector.
//   bas     level in front of the wave      haut    level behind it
//   front   metres reached along `dir`      crete   height of the wave itself
//   mince   thickness of the sheet left on the ground behind the front, however high
//           that ground is: a wave that climbs a bank and runs back
//   courant (x, z) => { x, z } in m/s, up to 4: the drawing then follows that field, and
//           whoever swims too. Without it, everything goes along `dir`
//   ciel    [r, g, b, force]: what it reflects at dusk, away from the sun
//   dentelle   0: a plate of foam on the crest, 1: torn and folded
//   trou    { x, z, r, de }: under whoever has no breath left, the surface gives way
export function eau({ parent, light, floor, x0, x1, z0, z1, pas = 1.5, dir = { x: 0, z: 1 }, bas = 0, haut = bas, front = -1e4, large = 4, crete = 0, houle: h = 1, vif = 2, trouble = 1, mince = 0, courant = null, ciel = null, dentelle = 0 }) {
  let now = 0
  const seen = !!parent
  const api = {
    dir, bas, haut, front, large, crete, houle: h, vif, trouble, mince, ciel, dentelle, trou: null, ...(courant && { courant }), clear() {},
    // Level at rest, the wave included; then with its ripples.
    niveau(x, z) {
      const s = api.front - (x * dir.x + z * dir.z) - 0.9 * sin((-x * dir.z + z * dir.x) * 0.21 + now * 0.7), k = smooth(0, api.large, s)
      const y = api.bas + (api.haut - api.bas) * k
      return (api.mince > 0 ? max(y, floor(x, z) + api.mince * k - 0.04) : y) + (api.crete > 0.001 ? api.crete * exp(-(((s - api.large * 0.8) / (api.large * 0.75)) ** 2)) : 0)
    },
    surface(x, z) {
      const c = api.trou, bas = c ? c.de * (1 - smooth(c.r * 0.4, c.r, Math.hypot(x - c.x, z - c.z))) : 0
      return api.niveau(x, z) + ripple(x * dir.x + z * dir.z, -x * dir.z + z * dir.x, now) * api.houle - bas
    },
    fond: (x, z) => floor(x, z),
    profondeur: (x, z) => api.niveau(x, z) - floor(x, z),
    // Metres still to go before the wave reaches this point. Negative: it has passed.
    reste: (x, z) => x * dir.x + z * dir.z - api.front,
    update(dt) { now += dt },
  }
  if (!seen) return api
  const N = Math.ceil((x1 - x0) / pas), M = Math.ceil((z1 - z0) / pas), g = new PlaneGeometry(1, 1, N, M), P = g.attributes.position, F = new Float32Array(P.count), ax = (x0 + x1) / 2, az = (z0 + z1) / 2
  g.deleteAttribute('normal')
  g.deleteAttribute('uv')
  for (let j = 0, i = 0; j <= M; j++) for (let k = 0; k <= N; k++, i++) {
    const x = x0 + ((x1 - x0) * k) / N, z = z0 + ((z1 - z0) * j) / M, y = floor(x, z)
    P.setXYZ(i, x - ax, 0, z - az)
    F[i] = Number.isFinite(y) ? y : 1e3
  }
  g.setAttribute('fond', new BufferAttribute(F, 1))
  // The current, thirty-two readings by thirty-two, refreshed two rows at a time.
  const K = 32, V = courant ? new Uint8Array(K * K * 4).fill(128) : null, carte = V && new DataTexture(V, K, K)
  let rang = 0
  const lire = (n) => {
    for (; n--; rang = (rang + 1) % K) for (let k = 0; k < K; k++) {
      const c = api.courant(x0 + ((k + 0.5) / K) * (x1 - x0), z0 + ((rang + 0.5) / K) * (z1 - z0)), i = (rang * K + k) * 4
      V[i] = min(255, max(0, 128 + c.x * 32))
      V[i + 1] = min(255, max(0, 128 + c.z * 32))
    }
    carte.needsUpdate = true
  }
  if (carte) carte.minFilter = carte.magFilter = LinearFilter, lire(K)
  const L = light.u, u = {
    onde: { value: new Vector4() }, cotes: { value: new Vector4() }, now: { value: 0 }, vif: { value: vif }, trouble: { value: trouble }, mince: { value: mince }, ciel: { value: new Vector4(...(ciel ?? [0, 0, 0, 0])) }, dentelle: { value: dentelle }, lit: { value: carte }, champ: { value: carte ? new Vector4(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0)) : new Vector4() }, ancre: { value: [ax, az] },
    night: L.night, dusk: L.dusk, hero: L.hero, sun: L.sun, eye: L.eye, rock: L.rock,
  }
  const mesh = new Mesh(g, new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: u, transparent: true, depthWrite: false, blending: NormalBlending }))
  mesh.frustumCulled = false
  mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
  mesh.layers.set(2)
  mesh.renderOrder = 17 // under the marks, the dust and the flames
  parent.add(mesh)
  api.mesh = mesh
  api.update = (dt, o) => {
    now += dt
    u.now.value = now
    u.vif.value = api.vif
    u.trouble.value = api.trouble
    u.mince.value = api.mince
    u.dentelle.value = api.dentelle
    if (carte) lire(2)
    u.onde.value.set(dir.x, dir.z, api.front, max(0.2, api.large))
    u.cotes.value.set(api.haut, api.bas, api.crete, api.houle)
    mesh.matrixWorld.makeTranslation(ax - o.x, -o.y, az - o.z)
  }
  api.clear = () => {
    mesh.removeFromParent()
    g.dispose()
    mesh.material.dispose()
    carte?.dispose()
  }
  return api
}
