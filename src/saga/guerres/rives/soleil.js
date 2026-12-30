import { AdditiveBlending, BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector3 } from 'three'
import { EAU } from './lieu.js'

// The sun does not come over the wall of the town, that is twelve metres high:
// it comes in under it, with the river, through half a metre of open air. It is
// seen between the piles of the second bridge, and it lays a path on the water.
const PORTE = { x: 146.3, z: 24, haut: -0.06 }, FEU = [1, 0.56, 0.2], BOUT = 66, EUX = 76
const vertex = `
varying vec3 w;varying vec2 q;uniform vec3 base;
void main(){w=position;q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position-base,1.);/**/}`
const astre = `
varying vec3 w;varying vec2 q;uniform float k,now;
void main(){
  vec2 d=vec2(w.z-${PORTE.z.toFixed(1)},w.y-(${EAU.toFixed(2)}));float r=length(d*vec2(1.,1.25));
  // Its edge is all one sees: a flat burning slit under the stones, then what
  // such a light does to the air in front of it.
  float large=mix(.3,2.6,k),fente=smoothstep(large,large*.55,abs(d.x))*smoothstep(${(PORTE.haut + 0.05).toFixed(2)},${(PORTE.haut - 0.12).toFixed(2)},w.y);
  float air=.95*exp(-r*r/(1.2+5.*k))+.42*exp(-r/2.6)+.15*exp(-r/7.5);
  // Thin rays that turn slowly, as through lashes.
  float a=atan(d.y,d.x),rais=.5+.5*sin(a*23.+.3*sin(now*.21)*7.)*sin(a*11.-now*.13);
  air*=1.+.35*rais*smoothstep(.6,5.,r);
  vec3 c=vec3(1.,.93,.72)*fente*9.+vec3(1.,.58,.24)*air*1.55;
  gl_FragColor=vec4(c*smoothstep(0.,.12,k)*(.35+.65*k)*smoothstep(1.,.8,abs(q.x*2.-1.))*smoothstep(1.,.75,q.y),1.);
}`
const sentier = `
varying vec3 w;varying vec2 q;uniform float k,now,front,lisse;uniform vec3 base,eye;uniform vec4 ronds[32];
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
  float bout=${PORTE.x.toFixed(1)}-w.x,tete=front*(${PORTE.x.toFixed(1)}-${BOUT.toFixed(1)});
  float n=bruit(vec2(w.x*.9+now*.7,w.z*3.4))-.5,m=bruit(vec2(w.x*3.4-now*1.1,w.z*9.+now*.6))-.5,o=0.;
  for(int i=0;i<32;i++){vec4 r=ronds[i];if(r.w<=0.)continue;float d=distance(w.xz-base.xz,r.xy),R=.25+1.7*r.z,c=(d-R)/(.1+.16*r.z);o+=r.w*exp(-1.9*r.z)*sin(c*2.2)*exp(-c*c*.35);}
  float large=mix(.24,1.5,smoothstep(-10.,60.,w.x-${EUX.toFixed(1)})),x=(w.z-${PORTE.z.toFixed(1)}+.5*n*(1.-.7*lisse)+.09*n+o*.7)/large;
  // Flakes that slide on each other; the calmer the water, the fewer the gaps.
  float ecaille=mix(smoothstep(-.2,.24,m+.5*n),1.,.35+.45*lisse),coeur=exp(-x*x*2.6),bord=exp(-abs(x)*1.5)*.22;
  float ici=smoothstep(tete+.2,tete-7.,bout)+1.6*exp(-pow((bout-tete)/2.4,2.))*step(.01,front)*step(front,.995);
  // Under the bridge the light is lower, and its planks do not let any through.
  gl_FragColor=vec4((vec3(1.,.66,.25)*coeur*ecaille*1.7+vec3(1.,.4,.1)*bord)*ici*k*smoothstep(0.,2.5,bout)*mix(1.,.36,smoothstep(${EUX.toFixed(1)},${(EUX - 3).toFixed(1)},w.x))*smoothstep(${BOUT.toFixed(1)},${(BOUT + 3).toFixed(1)},w.x),1.);
}`
// The air between the bridge and us, when the light comes through all of it.
const lueur = `
varying vec3 w;varying vec2 q;uniform float k,now,front;
void main(){
  vec2 d=vec2(w.z-${PORTE.z.toFixed(1)},(w.y-(${(EAU + 0.12).toFixed(2)}))*1.15);float r=length(d),a=atan(d.y,d.x);
  float rais=.5+.5*sin(a*17.+.2*now)*sin(a*9.-.13*now);
  float g=.34*exp(-r*r/.5)+.2*exp(-r*r/3.6)*(.8+.4*rais)+.06*exp(-r/2.6);
  gl_FragColor=vec4(mix(vec3(1.,.4,.12),vec3(1.,.68,.3),exp(-r*r))*g*k*(.4+.6*front)*smoothstep(1.,.6,abs(q.x*2.-1.))*smoothstep(1.,.5,q.y)*smoothstep(0.,.05,q.y),1.);
}`
export function soleil(t, M) {
  const { ctx } = t, u = ctx.game?.light?.u, me = { k: 0, front: 0, corps: 0, lieu: PORTE, clear() {} }
  if (!t.vu || !u || !M.uniformes) return me
  const base = new Vector3(), meshes = [], U = { k: { value: 0 }, front: { value: 0 }, now: M.uniformes.now, lisse: M.uniformes.lisse, ronds: M.uniformes.ronds, eye: u.eye, base: { value: base } }
  const pan = (points, fragmentShader, order, ras = '') => {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(points.flat()), 3))
    g.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2))
    g.setIndex([0, 1, 2, 0, 2, 3])
    const m = new Mesh(g, new ShaderMaterial({ vertexShader: vertex.replace('/**/', ras), fragmentShader, uniforms: U, blending: AdditiveBlending, transparent: true, depthWrite: false, side: 2 }))
    m.frustumCulled = m.matrixAutoUpdate = m.matrixWorldAutoUpdate = m.visible = false
    m.layers.set(2)
    m.renderOrder = order
    ctx.root.add(m)
    meshes.push(m)
  }
  const { x, z } = PORTE
  pan([[x, EAU, z - 24], [x, EAU, z + 24], [x, 17, z + 24], [x, 17, z - 24]], astre, 3)
  pan([[BOUT, EAU + 0.015, z - 3.4], [x, EAU + 0.015, z - 3.4], [x, EAU + 0.015, z + 3.4], [BOUT, EAU + 0.015, z + 3.4]], sentier, 4, 'gl_Position.z-=.00025*gl_Position.w;')
  pan([[EUX + 2.6, EAU, z - 9], [EUX + 2.6, EAU, z + 9], [EUX + 2.6, EAU + 8, z + 9], [EUX + 2.6, EAU + 8, z - 9]], lueur, 5)
  const p = {
    update() {
      const o = ctx.root.position
      base.set(-o.x, -o.y, -o.z)
      U.k.value = me.k, U.front.value = me.front
      for (const m of meshes) m.visible = me.k > 0.002
      // What it does to people: a golden edge, from very far and all the same way.
      if (u.spiritLight && (me.corps > 0.001 || mis)) mis = me.corps > 0.001, u.spiritLight.value[0].set(x + o.x, 2.4 + o.y, z + o.z, 4300 * me.corps), u.spiritColor.value[0].set?.(...FEU)
    },
    clear() {
      for (const m of meshes) m.removeFromParent(), m.geometry.dispose(), m.material.dispose()
      if (mis) u.spiritLight.value[0].w = 0
    },
  }
  let mis = false
  t.props.add(p)
  me.clear = () => t.props.delete(p) && p.clear()
  return me
}
