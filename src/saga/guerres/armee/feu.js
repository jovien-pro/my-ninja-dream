import { DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NormalBlending, PlaneGeometry, ShaderMaterial, Vector3, Vector4 } from 'three'

// A grass fire that walks. Every flame has its tuft of grass: it catches when
// the front reaches it, burns for a few metres behind it, and goes out. What
// has burnt stays black, with a red edge.
const flame = `
attribute vec4 aLieu;attribute vec2 aSort;
uniform float now;uniform vec4 front;uniform vec4 brise;
varying vec2 q;varying float vif,s;varying vec3 p;
void main(){
  // front: line reached, depth that burns, strength, breath that lays it down
  float d=(front.x-aLieu.w)/max(.1,front.y);
  vif=smoothstep(0.,.16,d)*smoothstep(1.,.5,d)*front.z*smoothstep(0.,.35,aSort.x+.35);
  s=aSort.y;
  q=vec2(position.x*2.,position.y+.5);
  float h=(.75+1.7*aSort.x)*(.45+.75*vif)*(1.+.18*sin(now*7.+s*40.)),w=.62+.55*aSort.x;
  if(vif<.02){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 a=aLieu.xyz;
  vec3 side=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));
  float y=q.y*q.y;
  a+=side*position.x*w*(.7+.5*vif);
  a.y+=q.y*h*(1.-.55*abs(front.w));
  a.xz+=brise.xy*brise.w*y*.55;
  a.z-=front.w*y*2.6;
  a.x+=.12*sin(now*5.+s*31.)*y;
  p=a;
  gl_Position=projectionMatrix*viewMatrix*vec4(a,1.);
}`
const flameColour = `
varying vec2 q;varying float vif,s;varying vec3 p;uniform float now;uniform sampler2D rock;
void main(){
  float n=texture2D(rock,vec2(q.x*.21+s*7.,q.y*.32-now*.62-s)).r,m=texture2D(rock,vec2(q.x*.5-s*3.,q.y*.7-now*1.15)).r;
  float body=1.-abs(q.x)*(1.05+.7*q.y)-pow(q.y,1.4)*.92+(n-.5)*1.05+(m-.5)*.55;
  body*=smoothstep(0.,.08,q.y+.05);
  // Three flat tones, as if cut out of paper.
  float a=smoothstep(.19,.23,body);
  if(a<.02)discard;
  vec3 c=mix(vec3(.86,.13,.02),vec3(1.,.42,.05),smoothstep(.34,.37,body));
  c=mix(c,vec3(1.,.83,.36),smoothstep(.62,.65,body));
  c*=1.05+1.5*smoothstep(.6,.7,body);
  gl_FragColor=vec4(c,a*(.6+.4*vif));
}`
const ground = `varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_Position.z-=.0006*gl_Position.w;}`
const ash = `
varying vec3 p;uniform vec4 front;uniform float now,night;uniform vec3 base;uniform vec2 bords;uniform sampler2D rock;
void main(){
  vec3 w=p+base;
  float n=texture2D(rock,w.xz*.12).r,m=texture2D(rock,w.xz*.9).r;
  float d=front.x-w.z+(n-.5)*2.6+(m-.5)*.7,e=min(w.x-bords.x,bords.y-w.x)+(n-.5)*4.;
  float a=smoothstep(0.,.5,d)*smoothstep(0.,1.6,e)*.86;
  float red=smoothstep(.0,.3,d)*smoothstep(1.7,.4,d)*smoothstep(0.,1.6,e)*front.z;
  if(a<.01)discard;
  vec3 c=mix(vec3(.045,.036,.034),vec3(.1,.085,.08),m)*mix(1.,.5,night);
  c+=vec3(1.4,.32,.04)*red*(.45+.55*sin(now*3.+w.x*2.+n*20.))*step(.45,m);
  gl_FragColor=vec4(c,a);
}`
export function feu({ parent, light, floor, brise, x0, x1, z0, z1, count = 420, hasard = Math.random }) {
  const u = light.u, now = { value: 0 }, front = { value: new Vector4(z0, 5.5, 0, 0) }, base = { value: new Vector3() }, plane = new PlaneGeometry(1, 1, 3, 6), origin = new Vector3(1e9, 0, 0)
  const g = new InstancedBufferGeometry()
  g.index = plane.index
  g.setAttribute('position', plane.attributes.position)
  const place = new InstancedBufferAttribute(new Float32Array(count * 4), 4), sort = new InstancedBufferAttribute(new Float32Array(count * 2), 2), feet = []
  place.setUsage(DynamicDrawUsage)
  for (let i = 0; i < count; i++) {
    const k = (i + hasard()) / count, x = x0 + (x1 - x0) * hasard(), z = z0 + (z1 - z0) * k
    feet.push([x, floor(x, z) - 0.06, z])
    sort.setXY(i, hasard(), hasard())
  }
  g.setAttribute('aLieu', place)
  g.setAttribute('aSort', sort)
  const uniforms = { now, front, brise, rock: u.rock, night: u.night, base, bords: { value: [x0, x1] } }
  const flames = new Mesh(g, new ShaderMaterial({ vertexShader: flame, fragmentShader: flameColour, uniforms, transparent: true, depthWrite: false, blending: NormalBlending }))
  const N = 22, M = 22, sol = new PlaneGeometry(1, 1, N, M)
  sol.attributes.position.setUsage(DynamicDrawUsage)
  const burnt = new Mesh(sol, new ShaderMaterial({ vertexShader: ground, fragmentShader: ash, uniforms, transparent: true, depthWrite: false }))
  const heights = []
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const x = x0 - 2 + (x1 - x0 + 4) * (i / N), z = z0 - 3 + (z1 - z0 + 4) * (j / M)
    heights.push([x, floor(x, z) + 0.05, z])
  }
  for (const [mesh, order] of [[flames, 20], [burnt, 18]]) {
    mesh.frustumCulled = false
    mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
    mesh.layers.set(2)
    mesh.renderOrder = order
    parent.add(mesh)
  }
  const api = {
    // The line reached, in world metres; how strong it burns, 0 to 1; the wind that lays it.
    ligne: z0, force: 0, plie: 0, x0, x1,
    update(dt, o) {
      now.value += dt
      if (o.distanceToSquared(origin) > 1e-6) {
        origin.copy(o)
        base.value.copy(o)
        feet.forEach(([x, y, z], i) => place.setXYZW(i, x - o.x, y - o.y, z - o.z, z))
        place.needsUpdate = true
        heights.forEach(([x, y, z], i) => sol.attributes.position.setXYZ(i, x - o.x, y - o.y, z - o.z))
        sol.attributes.position.needsUpdate = true
      }
      front.value.set(api.ligne, 5.5, api.force, api.plie)
      flames.visible = api.force > 0.01
    },
    clear() {
      for (const mesh of [flames, burnt]) {
        mesh.removeFromParent()
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      plane.dispose()
    },
  }
  return api
}
