import { ShaderMaterial, SphereGeometry, Mesh, SkinnedMesh, Vector3, Vector4, BackSide, AdditiveBlending } from 'three'
import { clamp } from '../../../geo.js'

// Seeing with the fingers. The room is drawn as usual, then a black veil hides
// all of it. What has just been touched is drawn once more on top, engraved in
// ivory, and fades: 2.6 seconds is how long a hand remembers.
// Both live on layer 2: the lens sees them, the lamps that cast shadows do not.
const N = 24, memoire = 2.6
const vertex = `
attribute vec4 pigment;
varying vec3 w,n,c;
#include <skinning_pars_vertex>
void main(){
  vec3 transformed=position,objectNormal=normal;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  vec4 p=modelMatrix*vec4(transformed,1.);
  w=p.xyz;
  n=normalize(mat3(modelMatrix)*objectNormal);
  c=pigment.rgb/255.;
  gl_Position=projectionMatrix*viewMatrix*p;
  gl_Position.z-=.0005*gl_Position.w;
}`
const fragment = `
uniform vec4 doigts[${N}];
uniform float forces[${N}];
uniform vec4 onde;
uniform float eclat;
uniform vec3 centre;
varying vec3 w,n,c;
void main(){
  float k=0.;
  for(int i=0;i<${N};i++){
    if(forces[i]<=0.)continue;
    float d=distance(w,doigts[i].xyz)/doigts[i].w;
    k=max(k,forces[i]*(1.-smoothstep(.3,1.,d)));
  }
  float bord=onde.w>0.?exp(-pow((distance(w,onde.xyz)-onde.w)/.035,2.))*eclat:0.;
  k=max(k,bord);
  if(k<.012)discard;
  vec3 m=normalize(n);
  if(!gl_FrontFacing)m=-m;
  float f=1.-abs(dot(m,normalize(cameraPosition-w))),plat=step(.72,abs(m.y));
  // Cut like a wood block: lines that follow the grain, thick where it is pale.
  float h=mix(w.y*92.,length(w.xz-centre.xz)*92.,plat),e=fwidth(h);
  float ton=dot(c,vec3(.3,.58,.12))*(.55+.45*clamp(dot(m,normalize(vec3(-.4,.8,.45))),0.,1.));
  float large=mix(.16,.74,sqrt(clamp(ton*1.35,0.,1.)));
  float trait=smoothstep(large+e,large-e,abs(fract(h)-.5)*2.);
  trait=mix(trait,large,smoothstep(.45,1.2,e));
  vec3 ivoire=vec3(1.,.93,.78),encre=mix(ivoire,c/max(.25,max(c.r,max(c.g,c.b))),.42);
  float v=trait*.62+pow(f,2.4)*1.15+.035;
  gl_FragColor=vec4(encre*v*k*k*1.15+ivoire*bord*.5*trait,1.);
}`
const voile = `
uniform float noir,force,ouvre;
uniform vec3 lueur;
varying vec3 w;
void main(){
  float a=acos(clamp(dot(normalize(w-cameraPosition),normalize(lueur-cameraPosition)),-1.,1.));
  gl_FragColor=vec4(.004,.005,.012,noir*(1.-force*(1.-smoothstep(ouvre*.12,ouvre,a))));
}`

export function toucher(st, centre) {
  const doigts = Array.from({ length: N }, () => new Vector4(0, -99, 0, 0.3)), forces = Array(N).fill(0), ages = Array(N).fill(9)
  const uniforms = { doigts: { value: doigts }, forces: { value: forces }, onde: { value: new Vector4(0, -99, 0, 0) }, eclat: { value: 0 }, centre: { value: new Vector3(centre.x, centre.y, centre.z) } }
  const encre = new ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, blending: AdditiveBlending })
  const nuit = new ShaderMaterial({
    uniforms: { noir: { value: 1 }, force: { value: 0 }, ouvre: { value: 0.3 }, lueur: { value: new Vector3() } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: voile, transparent: true, depthTest: false, depthWrite: false, side: BackSide,
  })
  const drap = new Mesh(new SphereGeometry(0.4, 24, 16), nuit), doubles = []
  drap.renderOrder = 50
  drap.userData.voulu = true // this dark is the round itself: what a palm feels is drawn in it
  drap.frustumCulled = false
  drap.layers.set(2)
  st.root.add(drap)
  let at = 0, palme = 9, but = 1, vite = 1.5
  // Bodies change of skin with the distance: what is worn now is what is felt.
  const corps = []
  function habille({ root, pour }) {
    for (const [o, d] of pour) if (o.parent !== root) { d.removeFromParent(); pour.delete(o) } else d.visible = o.visible && nuit.uniforms.noir.value > 0.3
    for (const o of [...root.children]) {
      if (!o.isSkinnedMesh || o.userData.double || pour.has(o) || !o.layers.isEnabled(2) || !o.geometry.attributes.pigment) continue
      const d = new SkinnedMesh(o.geometry, encre)
      d.bind(o.skeleton, o.bindMatrix)
      d.boundingSphere = o.boundingSphere
      d.userData.double = true
      d.renderOrder = 60
      d.layers.set(2)
      root.add(d)
      pour.set(o, d)
    }
    for (const [o, d] of pour) d.geometry = o.geometry
  }
  const self = st.add({
    encre,
    // Everything in `root` can be felt from now on.
    montre(root) {
      if (root.children.some((o) => o.isSkinnedMesh)) return void corps.push({ root, pour: new Map() })
      const list = []
      root.traverse((o) => o.isMesh && !o.isSkinnedMesh && o.geometry.attributes.pigment && !o.userData.double && list.push(o))
      for (const o of list) {
        const d = new Mesh(o.geometry, encre)
        d.userData.double = true
        d.renderOrder = 60
        d.layers.set(2)
        o.add(d)
        doubles.push(d)
      }
    },
    // One finger, in the space of the stage.
    doigt(p, rayon = 0.3, force = 1) {
      st.root.localToWorld(self.v.set(p.x, p.y, p.z))
      doigts[at].set(self.v.x, self.v.y, self.v.z, rayon)
      forces[at] = force
      ages[at] = 0
      doigts[at].f = force
      at = (at + 1) % N
    },
    // The whole palm: a ring runs along the wood, and what it crossed stays.
    paume(p, rayon = 0.95) {
      self.doigt(p, rayon, 0.86)
      uniforms.onde.value.set(self.v.x, self.v.y, self.v.z, 0.001)
      self.large = rayon
      palme = 0
    },
    get repos() { return palme > 0.75 },
    v: new Vector3(),
    noir(k, v = 1.5) { but = k; vite = v },
    noirci(k) { but = nuit.uniforms.noir.value = k },
    get obscur() { return nuit.uniforms.noir.value },
    // A hole in the dark around a lamp: force 0 to 1, ouvre in radians.
    lueur(p, force, ouvre) {
      st.root.localToWorld(nuit.uniforms.lueur.value.set(p.x, p.y, p.z))
      nuit.uniforms.force.value = force
      nuit.uniforms.ouvre.value = Math.max(0.02, ouvre)
    },
    suit(p) { drap.position.set(p.x, p.y, p.z) },
    update(dt) {
      for (let i = 0; i < N; i++) {
        ages[i] += dt
        forces[i] = ages[i] < memoire ? (doigts[i].f || 0) * Math.min(1, ages[i] / 0.07) * (1 - (ages[i] / memoire) ** 2) : 0
      }
      palme += dt
      uniforms.onde.value.w = palme < 0.7 ? Math.max(0.001, (palme / 0.5) * (self.large || 1)) : 0
      uniforms.eclat.value = clamp(1 - palme / 0.65)
      const n = nuit.uniforms.noir
      n.value += clamp(but - n.value, -vite * dt, vite * dt)
      drap.visible = n.value > 0.004
      for (const d of doubles) d.visible = n.value > 0.3
      corps.forEach(habille)
    },
    clear() {
      for (const d of [...doubles, ...corps.flatMap((q) => [...q.pour.values()])]) d.removeFromParent()
      drap.removeFromParent()
      drap.geometry.dispose()
      encre.dispose()
      nuit.dispose()
    },
  })
  return self
}
