import * as T from 'three'
import { strips, turbulence } from './chakraGeometry.js'

// The cloak follows the player's local frame, facing -Z. It never enters the
// shadow maps or face-outline pass and does not alter the character materials.
const common = `
uniform float time, speed, bank, fury, sage, six;
uniform vec3 ember;
uniform sampler2D field;
varying vec3 uvw;
varying float strength;
const float tau=6.28318530718;
float noiseAt(vec2 uv){return texture2D(field,uv).r;}
float hash(float n){return fract(sin(29.35*n)*4963.17);}
`

const tails = `
vec3 spine(float s, float j) {
  float side=mod(j,2.)*2.-1., level=floor(j*.5);
  float a=level*.582-.43, h=hash(j);
  float pulse=time*(2.68+.72*h)-s*4.6+j*3.13;
  float t=s*s;
  float extent=(1.03+.23*fury+.16*h-.16*six);
  float reach=extent*(1.-.23*speed);
  float arc=sin(s*3.14159);
  vec2 tip=vec2(cos(a),sin(a));
  vec2 wave=vec2(-tip.y,tip.x);
  vec2 p=tip*reach*s+wave*(sin(pulse)*.141*t-(.14+.089*fury)*arc);
  p.x=.092+p.x+.24*arc;
  p.y+=1.02+.075*level+.032*sin(time*4.+j*.3);
  if(j>7.5)p=vec2(.12+.28*s+.13*sin(pulse)*s,1.04-.62*s+.14*arc);
  float z=.095+(.28+h*.35)*s+.098*sin(pulse+1.)*s;
  z+=s*speed*(.65+.46*h);
  return vec3(side*p.x+bank*s*s*.28,p.y,z);
}
void main() {
  float s=position.x, w=position.y, j=position.z;
  vec3 p=spine(s,j);
  vec3 d=spine(s+.007,j)-spine(s-.007,j);
  vec3 side=normalize(vec3(-d.y,d.x,.0012));
  float width=(.115+fury*.065-.033*six)*(.24+1.01*sin(3.14159*pow(s,1.24)));
  width*=1.-smoothstep(.72,1.,s);
  p+=side*width*w;
  p.z+=(1.-w*w)*width*.36;
  uvw=position;
  strength=smoothstep(.02,.31,s)*(1.-smoothstep(.84,1.,s));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const flame = `
void main(){
  float s=uvw.x, w=uvw.y, j=uvw.z;
  vec2 q=vec2(s*.43-time*.44,j+.29*w);
  float v=noiseAt(q), n=noiseAt(q*vec2(1.7,3.)+v*.061);
  float d=abs(w+.15*v-.078);
  float ridge=1.-smoothstep(.0,.13,abs(d-.59-.26*(n-.5)));
  float center=1.-smoothstep(.0,.79,d);
  float envelope=1.-smoothstep(.62,1.,d);
  float life=strength*envelope*mix(.44,.85,fury)*(.74+.56*n);
  vec3 color=ember*(.46+1.62*v+ridge*.96+.58*center);
  vec3 hot=mix(vec3(2.56,1.65,.24),vec3(3.8,.33,.054),fury);
  color+=hot*(ridge+1.14*center*smoothstep(.29,.77,n));
  gl_FragColor=vec4(color*life,life*(.56+.34*fury));
}`

// From a distance these form a continuous mantle. In portrait view the
// windward filaments stay out of the eyes and clear of the lower face.
const silk = `
void main(){
  float s=position.x,w=position.y,j=position.z,h=hash(j+3.);

  float a=j*2.39996+time*(.79+.41*h);
  float f=fract(time*(.31+.35*h)+hash(j));
  uvw=position;
  strength=sin(s*3.14159)*sin(3.14159*f)*(.25+.75*h);
  vec3 p;
  if(j>20.5){
    float size=.003+.019*hash(j+1.);
    float r=.29+h*(.58+.35*fury);
    float y=2.19*f+size*3.*s;
    p=vec3(cos(a)*r+.045*sin(4.*y+j),y,sin(a)*r*.48+.087);
    p.xz+=vec2(-sin(a),cos(a))*w*size;
    strength*=1.-smoothstep(1.34,1.64,y)*(1.-smoothstep(.19,.34,abs(p.x)));
  }else{
    a+=s*.84;
    float r=.206+.27*h+.064*sin(f*6.2+j)+sage*.174;
    r+=w*.091*sin(3.14159*s);
    p=vec3(cos(a)*r, .08+.93*f+s*.49, sin(a)*r*.71+.053+speed*.28*f);
    strength*=.87-.54*fury;
  }
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const wisp = `
void main(){
  float spark=step(20.5,uvw.z);
  float hot=1.-smoothstep(.0,.95,abs(uvw.y));
  float n=noiseAt(vec2(uvw.x-time*.98,uvw.z+uvw.y*.36));
  float power=hot*strength*mix(.27+.77*n,3.26,spark);
  vec3 light=mix(ember*1.97,vec3(3.36,1.39,.24),spark*.86+.069);
  if(sage>.5)light=mix(vec3(1.05,1.89,.38),vec3(3.1,1.32,.19),n);
  gl_FragColor=vec4(light*power,power*.32);
}`

const sphere = `
varying vec3 normalView, eye;
void main(){
  vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
  normalView=normalMatrix*normal;
  eye=-p.xyz;
  gl_Position=projectionMatrix*p;
}`
const black = `
varying vec3 normalView, eye;
void main(){
  vec3 n=normalize(normalView);
  float edge=pow(1.-clamp(dot(n,normalize(eye)),0.,1.),2.74);
  float spec=pow(max(0.,dot(n,normalize(vec3(-.21,.84,.59)))),20.);
  vec3 surface=vec3(.006,.003,.022)+(.05+.18*spec)*vec3(.28,.29,.47);
  gl_FragColor=vec4(surface+vec3(2.43,1.15,.21)*edge,1.);
}`

export function mantle(scene) {
  const rig = new T.Group()
  rig.visible = false
  rig.name = 'Manteau de chakra'
  const u = {
    time: { value: 0 },
    speed: { value: 0 },
    bank: { value: 0 },
    ember: { value: new T.Color() },
    fury: { value: 0 },
    sage: { value: 0 },
    six: { value: 0 },
    field: { value: turbulence() },
  }
  function plasma(geometry, vert, frag) {
    const material = new T.ShaderMaterial({
      uniforms: u,
      vertexShader: common + vert,
      fragmentShader: common + frag,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      blendSrcAlpha: T.ZeroFactor,
      blendDstAlpha: T.OneFactor,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
      side: T.DoubleSide,
    })
    const mesh = new T.Mesh(geometry, material)
    mesh.frustumCulled = false
    rig.add(mesh)
    return mesh
  }
  const fins = plasma(strips(9, 36), tails, flame)
  plasma(strips(86, 12), silk, wisp)
  const pearls = new T.InstancedMesh(
    new T.SphereGeometry(0.089, 20, 14),
    new T.ShaderMaterial({ vertexShader: sphere, fragmentShader: black }),
    9,
  )
  pearls.instanceMatrix.setUsage(T.DynamicDrawUsage)
  pearls.frustumCulled = false
  rig.add(pearls)
  scene.add(rig)
  const mat = new T.Matrix4()
  function update(dt, player, mode) {
    if (!mode || !player?.root.visible) {
      clear()
      return
    }
    const { root } = player
    const active = rig.visible
    const distance = root.position.distanceTo(rig.position)
    const yaw = rig.rotation.y - root.rotation.y
    const follow = 1 - Math.exp(-dt * 9)
    const speed = active && distance < 4 && dt > 0 ? Math.min(distance / (dt * 13), 1) : 0
    const bank = active && dt > 0 ? T.MathUtils.clamp(Math.sin(yaw) / (dt * 6), -1, 1) : 0
    rig.visible = true
    rig.position.copy(root.position)
    rig.rotation.copy(root.rotation)
    rig.scale.copy(root.scale)
    u.time.value += dt
    u.speed.value += (speed - u.speed.value) * follow
    u.bank.value += (bank - u.bank.value) * follow
    u.ember.value.setHex(mode.color)
    u.fury.value = +(mode.id === 'baryon')
    u.sage.value = +(mode.id === 'sage')
    u.six.value = +(mode.id === 'paths')
    fins.visible = !u.sage.value
    pearls.visible = !!u.six.value
    if (pearls.visible) {
      for (let j = 0; j < pearls.count; j++) {
        const a = (j - 4) * 0.582 + 0.034 * Math.sin(u.time.value * 2.9)
        const x = 0.792 * Math.sin(a)
        const y = 1.36 + 0.751 * Math.cos(a) + 0.045 * Math.sin(j + u.time.value * 2.31)
        const z = 0.427 + 0.056 * Math.cos(j + u.time.value * 2.2) + speed * 0.19
        mat.makeTranslation(x, y, z)
        pearls.setMatrixAt(j, mat)
      }
      pearls.instanceMatrix.needsUpdate = true
    }
  }
  function clear() {
    rig.visible = false
    u.speed.value = u.bank.value = 0
  }
  function dispose() {
    rig.removeFromParent()
    for (const child of rig.children) {
      child.geometry.dispose()
      child.material.dispose()
    }
    pearls.dispose()
    u.field.value.dispose()
  }
  return { update, clear, dispose }
}
