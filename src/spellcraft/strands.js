import * as T from 'three'
import { head } from './glsl.js'
import { over } from './blend.js'

// Calligraphy in the air. Each family of ribbons is a path on the GPU; the
// brush thins out at both ends and breaks up into dry bristles.
const N = 30, M = 34
export const GATHERING = 0, CYCLONE = 1, WAKE = 2, FLUNG = 3, SLASH = 4, SPOKES = 5, RISING = 6, COIL = 7, BLADES = 8
const vert = `
uniform float age,life,seed,path,count,girth,spin,reachS,now;
uniform vec3 eye;
varying vec2 at;
varying float power,tint;
varying vec3 world;
float h(float n){return fract(sin(n*127.31+seed*17.7+3.7)*4375.853);}
vec3 tilt(vec3 p,float a,float b){
  float c=cos(a),s=sin(a);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);
  c=cos(b);s=sin(b);p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);return p;
}
vec3 curve(float u,float i,out float w){
  float k=h(i),j=h(i+41.3),x=clamp(age/life,0.,1.),a=i*2.39996+k;
  w=1.;
  if(path<.5){
    // Threads of chakra fall into the core, faster and faster.
    float cycle=fract(age*(1.1+.9*k)+j),v=clamp(cycle*1.5-u*.42,0.,1.);
    float r=pow(1.-v,1.6)*(1.6+1.5*k)+.12;
    float t=a+v*v*(5.+3.*j)*spin;
    w=smoothstep(0.,.2,v)*(1.-smoothstep(.82,1.,v))*(.4+.6*(1.-v));
    return tilt(vec3(cos(t)*r,sin(t)*r,(k-.5)*.5*r),a*1.7,j*3.);
  }else if(path<1.5){
    // A whirl, not a braid: every ribbon climbs at its own pace and radius.
    float v=fract(k+age*(.3+.34*j))-u*(.05+.1*h(i+5.));
    float hgt=v*reachS,r=(.2+.85*pow(max(v,0.),1.2))*(.62+.62*h(i+13.))*(1.+.12*sin(now*3.+i+u*4.));
    float t=a+spin*(now*(9.-4.*v)+u*-(2.2+1.8*k));
    w=smoothstep(0.,.1,v)*(1.-smoothstep(.75,1.,v));
    return vec3(cos(t)*r,hgt,sin(t)*r);
  }else if(path<2.5){
    // Torn slipstream: long flat strokes that waver instead of braiding.
    float z=-u*reachS*(.35+.8*k),r=(.2+.85*j)*(1.-.35*u)*(1.-exp(-3.*u-.5));
    float t=a+spin*(now*8.+u*(.9+1.5*k))+.5*sin(u*5.+now*11.+i);
    r*=1.+.22*sin(u*9.-now*13.+i*2.);
    return vec3(cos(t)*r,sin(t)*r,z+.25);
  }else if(path<3.5){
    float go=1.-exp(-age*(5.+4.*k));
    float v=go*(1.-.62*u*(1.-x*.5)),r=(.35+1.1*j)*v*1.15+.1;
    float t=a+spin*v*(1.2+1.4*k);
    vec3 p=tilt(vec3(cos(t)*r,sin(t)*r*.92,(k-.5)*.6*r),a*1.3,i*.77);
    w=(1.-smoothstep(.35,1.,x))*(.35+.8*k);
    return p;
  }else if(path<4.5){
    // Wide crescents, one after the other, crossing at the point of impact.
    float wait=k*.18*life,t0=clamp((age-wait)/(life*.42),0.,1.),sweep=1.-pow(1.-t0,3.);
    float t=-1.9+3.8*(sweep-u*.62*(1.-.55*smoothstep(.35,1.,x)))+k*.3;
    float r=.78+.3*j;
    w=sin(3.14159*clamp(u*.96+.02,0.,1.))*step(wait,age)*(1.-smoothstep(.4,1.,x))*1.4;
    return tilt(vec3(cos(t)*r,sin(t)*r*.5,sin(t)*r*.62),a*1.9+seed*6.,(j-.5)*1.7);
  }else if(path<5.5){
    float go=1.-exp(-age*(7.+7.*k)),r=go*(.55+.85*j)*(1.-u*.55*(1.-x))+.06;
    w=(1.-smoothstep(.2,.9,x))*.7;
    float y=(j-.5)*1.5;
    vec3 d=normalize(vec3(cos(a),y*(1.-.6*reachS),sin(a)));
    return d*r;
  }else if(path<6.5){
    float cycle=fract(age*(.8+.7*k)+j),v=cycle;
    float r=.72+.4*k,y=(v-u*.26)*(1.+1.4*j)*reachS;
    float t=a+spin*(v*1.5+now*.6);
    w=smoothstep(0.,.18,v)*(1.-smoothstep(.55,1.,v))*step(0.,y);
    return vec3(cos(t)*r,max(y,0.),sin(t)*r);
  }
  if(path>7.5){
    // Four curved blades of wind turning around the sphere, in the XZ plane.
    float arm=mod(i,4.),layer=floor(i/4.)*.25;
    float r=.75+u*(2.5-.5*layer)*reachS;
    float t=arm*1.5707963+spin*now*17.+u*(1.15+.35*layer)-layer*.34;
    w=(1.-u*.55)*(1.9-layer*1.2);
    return vec3(cos(t)*r,(k-.5)*.12,sin(t)*r);
  }
  // Helix around a beam that runs along +Z.
  float z=u*reachS,t=a+spin*(z*.5-now*13.);
  float r=(.75+.6*k)*(.75+.25*sin(z*.4+now*9.+i));
  w=.75;
  return vec3(cos(t)*r,sin(t)*r,z);
}
void main(){
  float u=position.x,i=position.y,w,skip;
  if(i>=count){gl_Position=vec4(2.,2.,2.,1.);at=vec2(0.);power=0.;tint=0.;world=vec3(0.);return;}
  vec3 p=curve(u,i,w),q=curve(u+.012,i,skip);
  vec4 a=modelMatrix*vec4(p,1.),b=modelMatrix*vec4(q,1.);
  world=a.xyz;
  vec3 side=cross(b.xyz-a.xyz,eye-a.xyz);
  float l=length(side);side=l>1e-7?side/l:vec3(0.);
  float brush=pow(max(4.*u*(1.-u),0.),.6)*(path>1.5&&path<2.5?1.-u:1.);
  float width=girth*(.35+.9*h(i+9.))*brush*w;
  world+=side*position.z*max(width,0.);
  at=vec2(u,position.z);power=w;tint=h(i+77.);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const frag = head + `
uniform vec3 deep,mid,hot;
uniform float gain,cover,dry,seed;
varying vec2 at;
varying float power,tint;
varying vec3 world;
void main(){
  if(power<=.001)discard;
  float y=abs(at.y);
  float bristle=soft3(vec3(at.x*.55+tint*9.,at.y*.62,seed+tint*3.-now*.35));
  float body=1.-smoothstep(.55,1.,y+(bristle-.5)*dry*1.5);
  float torn=mix(1.,smoothstep(.3,.62,bristle+.32*(1.-y)),dry);
  float core=exp(-y*y*16.);
  vec3 s=sceneAt(screenUV());
  float soft=sat((length(s-eye)-length(world-eye))*4.+.3);
  float f=body*torn*min(power,1.)*soft;
  vec3 c=mix(mid,deep,tint*.5)*f+hot*core*f*(.34+.4*tint);
  gl_FragColor=vec4(c*gain,f*cover*min(1.,gain));
}`

export function strands(air) {
  const position = [],
    index = []
  for (let i = 0; i < N; i++)
    for (let j = 0; j <= M; j++) {
      const n = position.length / 3
      position.push(j / M, i, -1, j / M, i, 1)
      if (j < M) index.push(n, n + 1, n + 2, n + 2, n + 1, n + 3)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  geo.setIndex(index)
  const spare = []
  function build() {
    const u = { ...air.shared }
    for (const k of ['deep', 'mid', 'hot']) u[k] = { value: new T.Vector3() }
    for (const k of ['age', 'life', 'seed', 'path', 'count', 'girth', 'spin', 'reachS', 'gain', 'cover', 'dry'])
      u[k] = { value: 1 }
    const mesh = new T.Mesh(
      geo,
      new T.ShaderMaterial({ name: 'craft/strands', uniforms: u, vertexShader: vert, fragmentShader: frag, side: T.DoubleSide, ...over }),
    )
    mesh.name = 'craft/strands'
    mesh.frustumCulled = false
    return mesh
  }
  function take(path, palette, options = {}) {
    const mesh = spare.pop() || build()
    const u = mesh.material.uniforms
    for (const k of ['deep', 'mid', 'hot']) u[k].value.fromArray(options[k] ?? palette[k])
    u.path.value = path
    u.age.value = 0
    u.life.value = options.life ?? 1
    u.seed.value = options.seed ?? 0
    u.count.value = Math.min(N, options.count ?? 14)
    u.girth.value = options.girth ?? 0.05
    u.spin.value = options.spin ?? 1
    u.reachS.value = options.reach ?? 1
    u.gain.value = 1
    u.cover.value = options.cover ?? 0
    u.dry.value = options.dry ?? 0.5
    mesh.renderOrder = options.order ?? 4
    mesh.position.set(0, 0, 0)
    mesh.quaternion.identity()
    mesh.scale.setScalar(1)
    mesh.visible = true
    air.scene.add(mesh)
    return mesh
  }
  function give(mesh) {
    mesh.removeFromParent()
    spare.push(mesh)
  }
  function prime() {
    const m = take(0, { deep: [0, 0, 0], mid: [0, 0, 0], hot: [0, 0, 0] })
    return () => give(m)
  }
  return { take, give, prime }
}
