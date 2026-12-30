import * as T from 'three'
import { noiseVolume } from './noise.js'
import { head, flatVert } from './glsl.js'
import { scatter, STREET } from './scene.js'

export const LIGHTS = 4
export const WAVES = 4
const vectors = (n) => Array.from({ length: n }, () => new T.Vector4())

// Values read by the world, the characters and the final grade. All of them
// rest at zero: without a spell in the air the picture is exactly the same.
export function spellUniforms() {
  return {
    craftOn: 0,
    veil: null,
    halo: null,
    haloGain: 1,
    gauge: null,
    gloom: new T.Vector4(1, 1, 1, 0),
    fringe: 0,
    spellCount: 0,
    spellLight: vectors(LIGHTS),
    spellTint: vectors(LIGHTS),
    waveCount: 0,
    wave: vectors(WAVES),
    waveForce: vectors(WAVES),
    manga: new T.Vector4(0, 0.5, 0.5, 0),
    mangaTint: new T.Vector3(1, 1, 1),
    seenVP: new T.Matrix4(),
  }
}

// Thirteen taps on the way down and a small tent on the way up. The wide
// levels carry most of the glow, so a bright core lights up the whole view.
const down = `
varying vec2 uv0;
uniform sampler2D source,scene;
uniform vec2 texel;
uniform float first;
vec3 tap(vec2 o){
  vec4 v=texture2D(source,uv0+o*texel);
  vec3 c=v.rgb;
  if(first>.5){
    vec4 w=texture2D(scene,uv0+o*texel);
    c+=max(w.rgb-2.1,0.)*(1.-sat(v.a))*w.a*.5;
    float m=max(c.r,max(c.g,c.b));
    c*=min(1.,24./(m+.001))*smoothstep(.12,1.5,m);
  }
  return c;
}
void main(){
  vec3 a=tap(vec2(-1.,-1.))+tap(vec2(1.,-1.))+tap(vec2(-1.,1.))+tap(vec2(1.,1.));
  vec3 b=tap(vec2(-2.,0.))+tap(vec2(2.,0.))+tap(vec2(0.,-2.))+tap(vec2(0.,2.));
  vec3 c=tap(vec2(-2.,-2.))+tap(vec2(2.,-2.))+tap(vec2(-2.,2.))+tap(vec2(2.,2.));
  gl_FragColor=vec4(max(a*.125+b*.0625+c*.03125+tap(vec2(0.))*.125,0.),1.);
}`
const up = `
varying vec2 uv0;
uniform sampler2D source,base;
uniform vec2 texel;
uniform float spreadMix;
void main(){
  vec3 c=texture2D(source,uv0).rgb*4.;
  for(int i=0;i<4;i++){
    vec2 a=i<2?vec2(float(i)*2.-1.,0.):vec2(0.,float(i)*2.-5.);
    c+=texture2D(source,uv0+a*texel).rgb*2.;
    c+=texture2D(source,uv0+vec2(a.x-a.y,a.x+a.y)*texel).rgb;
  }
  gl_FragColor=vec4(texture2D(base,uv0).rgb+c/16.*spreadMix,1.);
}`

// The mean light of the spell over the picture, the middle first: its glow at the
// widest level and the air it lights. Handed from one image to the next on a tiny grid.
// Its lowest row is the whole eye: how dazzled it is, the light it lets in, and the
// share of all there is. Above, sixteen by nine places: the light held there, street and
// spell together, how much it has blinked lately, and the share it keeps. A fireball
// grazing the lens blinks in one corner only, the mean of the picture never sees it.
const mean = `
varying vec2 uv0;
uniform sampler2D source,last;
uniform vec4 gloom;
uniform vec3 pace;
${scatter}
void main(){
  vec2 sum=vec2(0.);
  bool whole=gl_FragCoord.y<1.;
  vec4 before=texture2D(last,vec2(.5,.05));
  vec3 day=mix(vec3(${STREET.toFixed(3)}),vec3(1.),mix(vec3(1.),gloom.rgb,gloom.a)*mix(1.,.3,before.x));
  vec2 home=vec2(gl_FragCoord.x/16.,(gl_FragCoord.y-1.)/9.);
  for(int i=0;i<35;i++){
    vec2 p=(vec2(mod(float(i),7.),floor(float(i)/7.))+.5)/vec2(7.,5.),d=(p-.5)*vec2(1.25,1.45);
    if(!whole)p=clamp(home+(p-.5)*vec2(.18,.24),.01,.99);
    vec3 v=sceneAt(p)-eye;float reach=length(v);
    vec3 c=texture2D(source,p).rgb;
    c=c/(1.+.78*max(c.r,max(c.g,c.b)))+spellScatter(eye,v/reach,min(reach,60.));
    if(!whole){c=c*(before.z>0.?before.z:1.)+clamp(texture2D(frame,p).rgb,0.,4.)*day;c/=1.+.5*c;}
    sum+=vec2(dot(c,vec3(.27,.6,.13)),1.)*exp(-3.*dot(d,d));
  }
  float now=sum.x/sum.y;
  if(!whole){
    // The first blows are free. After them the light may only climb slowly, for a second.
    vec2 old=texture2D(last,gl_FragCoord.xy/vec2(16.,10.)).rg;
    if(old.x+old.y<1e-5)old.x=now;
    float tired=smoothstep(.05,.2,old.y);
    float held=min(now,old.x+mix(1.,pace.z*3.3,tired));
    gl_FragColor=vec4(held,min(1.,old.y*(1.-pace.y*.7)+max(0.,held-old.x)*.9),held/max(now,.001),1.);
    return;
  }
  vec2 was=texture2D(last,vec2(.5,.05)).rg;
  float glare=smoothstep(.15,.4,now),shut=mix(was.x,glare,glare>was.x?pace.x:pace.y);
  // Once dazzled, the light it lets in climbs slowly: a second blow swells, where
  // the first one flashed. Three flashes in a second can harm.
  float most=mix(.8,.2,shut);
  most=mix(most,min(most,was.y+pace.z),clamp((shut-.4)*2.333,0.,1.));
  float kept=min(now,most);
  gl_FragColor=vec4(shut,kept,kept/max(now,.001),1.);
}`
const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)')

export function aether(renderer, camera, u, { frame, mobile = false }) {
  const scene = new T.Scene()
  scene.matrixWorldAutoUpdate = true
  const type = frame.texture.type
  const target = (depth = false) =>
    new T.WebGLRenderTarget(1, 1, { type, depthBuffer: depth, minFilter: T.LinearFilter, magFilter: T.LinearFilter })
  const veil = target()
  const levels = mobile ? 5 : 7
  const falling = Array.from({ length: levels }, () => target()),
    rising = Array.from({ length: levels - 1 }, () => target())
  let meter = target(),
    metered = target(),
    seen = -1e9
  for (const t of [meter, metered]) t.setSize(16, 10)
  const shared = {
    noiseVol: { value: noiseVolume() },
    depthTex: { value: frame.depthTexture },
    frame: { value: frame.texture },
    veilSize: { value: new T.Vector2(1, 1) },
    invVP: { value: new T.Matrix4() },
    eye: { value: new T.Vector3() },
    ambient: { value: new T.Vector3(0.6, 0.63, 0.7) },
    spellCount: u.spellCount,
    spellLight: u.spellLight,
    spellTint: u.spellTint,
    now: { value: 0 },
  }
  const lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const card = new T.PlaneGeometry(2, 2)
  function pass(fragmentShader, uniforms) {
    const mat = new T.ShaderMaterial({
      vertexShader: flatVert,
      fragmentShader: head + fragmentShader,
      uniforms: { ...shared, ...uniforms },
      depthTest: false,
      depthWrite: false,
      blending: T.NoBlending,
    })
    const stage = new T.Scene()
    const mesh = new T.Mesh(card, mat)
    mesh.frustumCulled = false
    stage.add(mesh)
    return { stage, u: mat.uniforms }
  }
  const sink = pass(down, {
    source: { value: null },
    scene: { value: frame.texture },
    texel: { value: new T.Vector2() },
    first: { value: 0 },
  })
  const lift = pass(up, {
    source: { value: null },
    base: { value: null },
    texel: { value: new T.Vector2() },
    spreadMix: { value: 1 },
  })
  const eyelid = pass(mean, {
    source: { value: null },
    last: { value: null },
    gloom: u.gloom,
    pace: { value: new T.Vector3() },
  })
  let width = 0,
    height = 0
  function fit() {
    if (frame.width === width && frame.height === height) return
    width = frame.width
    height = frame.height
    const k = mobile ? 0.42 : 0.6
    const w = Math.max(2, Math.round(width * k)),
      h = Math.max(2, Math.round(height * k))
    veil.setSize(w, h)
    shared.veilSize.value.set(w, h)
    falling.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))))
    rising.forEach((t, i) => t.setSize(falling[i].width, falling[i].height))
  }
  const black = new T.Color(0, 0, 0),
    kept = new T.Color()
  function render() {
    fit()
    u.seenVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    shared.invVP.value.copy(u.seenVP.value).invert()
    shared.eye.value.setFromMatrixPosition(camera.matrixWorld)
    renderer.getClearColor(kept)
    const alpha = renderer.getClearAlpha()
    renderer.setClearColor(black, 0)
    renderer.setRenderTarget(veil)
    renderer.clear(true, false, false)
    renderer.render(scene, camera)
    sink.u.first.value = 1
    for (let i = 0, from = veil; i < levels; from = falling[i++]) {
      sink.u.source.value = from.texture
      sink.u.texel.value.set(1 / from.width, 1 / from.height)
      renderer.setRenderTarget(falling[i])
      renderer.render(sink.stage, lens)
      sink.u.first.value = 0
    }
    for (let i = levels - 2, from = falling[levels - 1]; i >= 0; from = rising[i--]) {
      lift.u.source.value = from.texture
      lift.u.base.value = falling[i].texture
      lift.u.texel.value.set(1 / from.width, 1 / from.height)
      lift.u.spreadMix.value = 0.92
      renderer.setRenderTarget(rising[i])
      renderer.render(lift.stage, lens)
    }
    // A blow dazzles for some thirty milliseconds, then the eye has closed. It opens
    // again in more than a second.
    const at = performance.now(),
      dt = Math.min(0.1, Math.max(0, (at - seen) / 1000))
    eyelid.u.source.value = falling[levels - 1].texture
    eyelid.u.last.value = at - seen > 400 ? null : metered.texture
    eyelid.u.pace.value.set(calm.matches ? 1 : 1 - Math.exp(-dt / 0.03), 1 - Math.exp(-dt / 1.2), dt * 0.12)
    renderer.setRenderTarget(meter)
    renderer.render(eyelid.stage, lens)
    ;[meter, metered] = [metered, meter]
    seen = at
    u.gauge.value = metered.texture
    renderer.setClearColor(kept, alpha)
    u.veil.value = veil.texture
    u.halo.value = rising[0].texture
    u.haloGain.value = 1 / levels
  }
  return {
    scene,
    camera,
    shared,
    mobile,
    render,
    // Build the programs behind the loading screen, not on the first cast.
    // The target matters: a program built for the screen encodes its colours
    // and would be built again for the float layer in the middle of a fight.
    prime() {
      if (!renderer.compileAsync) return
      const back = renderer.getRenderTarget()
      renderer.setRenderTarget(veil)
      for (const [stage, view] of [[scene, camera], [sink.stage, lens], [lift.stage, lens], [eyelid.stage, lens]])
        renderer.compileAsync(stage, view).catch(() => {})
      renderer.setRenderTarget(back)
    },
  }
}
