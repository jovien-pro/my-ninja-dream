import * as T from 'three'
import { head } from './glsl.js'
import { over } from './blend.js'

// Every spark, ember, leaf and droplet lives in one buffer. The processor
// writes a particle once, at birth: the whole flight is solved on the GPU.
export const EMBER = 0, SPARK = 1, SMOKE = 2, CHUNK = 3, LEAF = 4, DROP = 5, SHARD = 6, GLINT = 7, GATHER = 8, STREAK = 9
const vert = `
attribute vec4 birth,push,tone,trait;
attribute vec2 ground;
uniform float now;
uniform vec3 eye;
varying vec2 at;
varying vec4 color;
varying float kind,seed,u,away;
varying vec3 world;
float h(float n){return fract(sin(n*91.7+trait.w*37.1)*4375.853);}
void main(){
  float age=now-birth.w,life=push.w;
  u=age/life;
  kind=floor(trait.z+.5);seed=trait.w;color=tone;at=position.xy;
  world=birth.xyz;away=0.;
  if(age<0.||u>=1.||life<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
  float drag=max(trait.x,.01),fall=trait.y,size=tone.w;
  float k=(1.-exp(-drag*age))/drag;
  vec3 p=birth.xyz+push.xyz*k,speed=push.xyz*exp(-drag*age);
  if(kind==8.){
    // Drawn into the hand: a spiral that tightens as it accelerates.
    float f=1.-u,r=f*f;
    vec3 off=birth.xyz-push.xyz;
    float a=(1.-f)*(2.6+2.*seed)*(seed>.5?1.:-1.);
    vec3 spun=vec3(off.x*cos(a)-off.z*sin(a),off.y,off.x*sin(a)+off.z*cos(a));
    p=push.xyz+spun*r;speed=-spun*2.2;
  }else{
    p.y-=.5*fall*age*age/(1.+drag*age*.5);
    speed.y-=fall*age/(1.+drag*age);
    float wave=kind==0.||kind==4.?1.:kind==2.?.5:0.;
    p+=wave*.22*min(age,1.6)*vec3(sin(age*3.1+seed*40.),.4*sin(age*2.3+seed*71.),cos(age*2.7+seed*57.));
  }
  float rest=0.;
  if(kind!=8.&&p.y<ground.x+size*.4){p.y=ground.x+size*.4;rest=1.;speed*=.05;}
  float fade=1.;
  if(kind==2.)size*=.45+1.5*sqrt(u);
  else if(kind==7.)size=min(size,.32*length(p-eye))*sin(min(u*1.3,1.)*3.14159);
  else if(kind==8.)size*=smoothstep(0.,.2,u)*(1.-.5*u);
  else if(kind==0.||kind==1.||kind==9.)size*=1.-u*u*.8;
  else size*=1.-smoothstep(.8,1.,u);
  // A stone that grazes the lens would hide the fight behind a black square.
  if(kind==3.)size=min(size,.034*length(p-eye));
  vec4 e=viewMatrix*vec4(p,1.);
  vec2 o=position.xy;
  if(kind==1.||kind==5.||kind==8.||kind==9.){
    vec3 v=mat3(viewMatrix)*speed;
    float l=length(v.xy);
    vec2 d=l>.02?v.xy/l:vec2(0.,1.);
    float stretch=1.+min(l*(kind==9.?.42:.16),kind==9.?26.:11.)/(1.+size*3.);
    o=vec2(-d.y,d.x)*o.x+d*(o.y*stretch-(stretch-1.));
  }else if(kind==3.||kind==6.||kind==4.){
    float a=(age*(2.+9.*seed))*(1.-rest)+seed*50.;
    float tilt=kind==4.?abs(cos(age*(4.+3.*seed)+seed*20.))*.85+.15:.8;
    o=vec2(o.x*cos(a)-o.y*tilt*sin(a),o.x*sin(a)+o.y*tilt*cos(a));
    at=position.xy;
  }else if(kind==2.){
    float a=seed*50.+age*(seed-.5)*1.2;
    o=vec2(o.x*cos(a)-o.y*sin(a),o.x*sin(a)+o.y*cos(a));
  }
  float px=-e.z*.0011;
  if(kind!=2.)size=max(size,px);
  e.xy+=o*size;
  world=p;away=length(p-eye);
  gl_Position=e.z>-.1?vec4(2.,2.,2.,1.):projectionMatrix*e;
}`
const frag = head + `
varying vec2 at;
varying vec4 color;
varying float kind,seed,u,away;
varying vec3 world;
void main(){
  float r=length(at);
  vec3 c=color.rgb;float a=0.,glow=1.;
  float soft=1.;
  float gap=length(sceneAt(screenUV())-eye)-away;
  if(kind==0.){
    if(r>1.)discard;
    float flick=.7+.3*sin(now*(17.+seed*20.)+seed*90.);
    glow=(exp(-r*r*5.)*1.6+.25*(1.-r))*flick*(1.-u*u);
    c*=mix(1.,.4,u);soft=sat(gap*5.+.4);
  }else if(kind==1.||kind==9.||kind==8.){
    float x=1.-abs(at.x),y=sat(1.-abs(at.y));
    glow=x*x*x*smoothstep(0.,.8,y)*(at.y*.35+.75)*(kind==8.?smoothstep(0.,.25,u):1.-u*u);
    soft=sat(gap*6.+.5);
  }else if(kind==2.){
    if(r>1.)discard;
    vec3 q=vec3(at*.24,seed*3.+now*.06)+seed*7.;
    float n=cell3(q)*.66+cell3(q*2.3)*.34;
    float m=smoothstep(.05,.62,(1.-r)*1.25+(n-.6)*1.25);
    float lit=.42+.9*sat(.5+(n-cell3(q+vec3(-.05,.07,0.)))*2.+at.y*.28);
    a=m*(1.-smoothstep(.35,1.,u))*smoothstep(0.,.07,u)*.72*smoothstep(1.2,5.,length(world-eye));
    c=c*(ambient*lit*1.15+bathed(world)*(.35+.65*lit)+.02);
    soft=sat(gap*1.6);
    gl_FragColor=vec4(c*a*soft,a*soft);return;
  }else if(kind==3.){
    vec2 q=abs(at);
    float edge=max(q.x*(.9+.3*h1(seed*7.)),q.y)+.24*h1(seed*3.)*q.x;
    if(edge>.78)discard;
    float face=.45+.75*step(at.x*(.4+seed),at.y)+.2*step(.1,at.x-at.y*.3);
    // Street stone, not soot: black debris on a daylit street blinks as it goes by.
    c=max(c,vec3(.36,.325,.3));
    c*=(ambient+bathed(world))*face+.05;a=1.;
    soft=step(0.,gap+.06);
    gl_FragColor=vec4(c,1.)*soft;return;
  }else if(kind==4.){
    float leaf=abs(at.x)*1.5-(1.-at.y*at.y)*.72;
    if(leaf>0.)discard;
    c*=.75+.45*step(0.,at.x);
    soft=step(0.,gap+.05);
    gl_FragColor=vec4(c,1.)*soft;return;
  }else if(kind==5.){
    float y=at.y*.5+.5,w=mix(.18,1.,smoothstep(0.,.86,y))*sqrt(sat((1.-y)*7.));
    float d=abs(at.x)/max(w,.02);
    if(d>1.)discard;
    glow=.42+.9*pow(1.-d,2.)+1.6*smoothstep(.45,0.,length(at-vec2(-.18,.62)));
    soft=sat(gap*6.+.4);
    gl_FragColor=vec4(c*glow*soft,.38*soft);return;
  }else if(kind==6.){
    float e=abs(at.x)*2.2+abs(at.y)*(at.y>0.?1.:1.35);
    if(e>1.)discard;
    float side=step(0.,at.x+.12*at.y);
    glow=.3+.55*side+1.6*pow(sat(1.-abs(at.x)*7.),2.)*(.5+.5*sin(now*9.+seed*60.));
    soft=step(0.,gap+.05);
    gl_FragColor=vec4(c*glow,.62)*soft;return;
  }else{
    vec2 q=abs(at);
    float star=exp(-q.y*34.)*pow(sat(1.-q.x),2.2)+.62*exp(-q.x*40.)*pow(sat(1.-q.y*1.7),2.);
    glow=star*1.5+exp(-r*r*42.)*2.4+.09*pow(sat(1.-r),3.);
    soft=sat(gap*2.+1.);
  }
  gl_FragColor=vec4(c*glow*soft,0.);
}`

export function motes(air) {
  const N = air.mobile ? 2200 : 7000
  const quad = new T.PlaneGeometry(2, 2)
  const g = new T.InstancedBufferGeometry()
  g.index = quad.index
  g.setAttribute('position', quad.attributes.position)
  const at = {}
  for (const [k, size] of [['birth', 4], ['push', 4], ['tone', 4], ['trait', 4], ['ground', 2]]) {
    at[k] = new T.InstancedBufferAttribute(new Float32Array(N * size), size)
    at[k].setUsage(T.DynamicDrawUsage)
    g.setAttribute(k, at[k])
  }
  g.instanceCount = N
  const mesh = new T.Mesh(
    g,
    new T.ShaderMaterial({ name: 'craft/motes', uniforms: { ...air.shared }, vertexShader: vert, fragmentShader: frag, side: T.DoubleSide, ...over }),
  )
  mesh.name = 'craft/motes'
  mesh.frustumCulled = false
  mesh.renderOrder = 5
  mesh.visible = false
  air.scene.add(mesh)
  let next = 0,
    until = 0,
    lo = N,
    hi = 0
  function add(kind, p, v, life, size, color, { drag = 1.5, fall = 0, floor = -1e4, seed = 0, wait = 0 } = {}) {
    const i = next
    next = (next + 1) % N
    const start = air.shared.now.value + wait
    at.birth.setXYZW(i, p.x, p.y, p.z, start)
    at.push.setXYZW(i, v.x, v.y, v.z, life)
    at.tone.setXYZW(i, color[0], color[1], color[2], size)
    at.trait.setXYZW(i, drag, fall, kind, seed)
    at.ground.setXY(i, floor, 0)
    until = Math.max(until, start + life)
    lo = Math.min(lo, i)
    hi = Math.max(hi, i)
  }
  function update() {
    mesh.visible = air.shared.now.value < until
    if (hi < lo) return
    for (const a of Object.values(at)) {
      a.clearUpdateRanges()
      a.addUpdateRange(lo * a.itemSize, (hi - lo + 1) * a.itemSize)
      a.needsUpdate = true
    }
    lo = N
    hi = 0
  }
  function shift(d) {
    if (!mesh.visible && hi < lo) return
    for (let i = 0; i < N; i++) {
      at.birth.setXYZ(i, at.birth.getX(i) + d.x, at.birth.getY(i) + d.y, at.birth.getZ(i) + d.z)
      if (at.trait.getZ(i) === GATHER)
        at.push.setXYZ(i, at.push.getX(i) + d.x, at.push.getY(i) + d.y, at.push.getZ(i) + d.z)
      at.ground.setX(i, at.ground.getX(i) + d.y)
    }
    lo = 0
    hi = N - 1
  }
  function clear() {
    for (let i = 0; i < N; i++) at.push.setW(i, 0)
    until = 0
    lo = 0
    hi = N - 1
  }
  return { add, update, shift, clear, mesh, get busy() { return air.shared.now.value < until } }
}
