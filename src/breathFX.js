import * as T from 'three'
import { strips } from './chakraGeometry.js'

// The core, the rolling flame sheets and the flying embers share one draw.
// Local +Z follows the launch direction. Distances are measured from the lips.
const vertexShader = `
uniform float clock, phase, radius, reach;
varying vec4 strand;
void main(){
  float u=position.x, w=position.y, j=position.z;
  float seed=fract(j*.61803+.23);
  float core=1.-step(.5,j);
  float ember=step(10.,j);
  float curtain=smoothstep(.64,1.,phase);
  float flight=fract(clock*(3.4+seed*3.)+seed);
  float s=mix(u,flight*(.9+.1*u),ember);
  float z=reach*mix(curtain,1.,s);
  float r0=clamp(.035*radius,.006,.018);
  float flare=1.-exp(-z/(.47+2.25*radius));
  float cone=mix(r0,radius*.73,flare);
  float wave=z/max(.25,radius)-clock*32.;
  float twist=j*2.39996+.87*wave+.44*sin(1.33*wave+j);
  float curl=(.44+.65*seed+.23*sin(wave*2.1+j))*(1.-core)+.56*ember;
  vec2 offset=vec2(cos(twist),sin(twist))*curl*cone*flare;
  float pulse=.9+.1*sin(1.93*wave+j)+.08*sin(.9*wave-.3*j);
  float width=mix((.17+.28*seed)*flare,.89,core);
  width=mix(width,.065*max(0.,sin(3.14159*u)),ember);
  width*=cone*pulse*(1.-.7*curtain);
  vec4 p=modelViewMatrix*vec4(offset,z,1.);
  // Keep the ribbon transverse to the jet even when aiming nearly
  // straight into the camera. No geometry extends behind the mouth.
  vec3 axis=modelViewMatrix[2].xyz;
  vec3 side=cross(axis,-modelViewMatrix[3].xyz);
  if(dot(side,side)<.00001)side=modelViewMatrix[0].xyz;
  p.xyz+=normalize(side)*width*w;
  float fade=(1.-smoothstep(.72,1.,phase))*(1.-smoothstep(.93,1.,s));
  fade*=mix(1.,smoothstep(.0,.41,s),smoothstep(.58,.65,phase));
  fade*=mix(1.,sin(flight*3.14159),ember);
  strand=vec4(w,wave,j,fade);
  gl_Position=projectionMatrix*p;
}`

const fragmentShader = `
uniform vec3 tint;
varying vec4 strand;
void main(){
  float x=strand.x, t=strand.y, j=strand.z;
  float core=1.-step(.5,j);
  float ember=step(10.,j);
  float flicker=sin(1.8*t+j+sin(t*.72+x*2.9))*.23+sin(t*3.7-j+x*3.)*.09;
  float d=abs(x)+flicker*(1.-.66*core);
  float hot=1.-smoothstep(.09,.46,d);
  float cut=1.-smoothstep(.58,.98,d);
  float density=mix(.29+.27*flicker,.91,core);
  float light=mix(density,.95,ember)*strand.w*cut;
  float cool=step(tint.r,tint.b);
  vec3 rim=mix(vec3(1.,.51,.045),vec3(.11,.84,1.),cool);
  vec3 shine=mix(vec3(1.34,.83,.44),vec3(.61,.93,1.58),cool);
  vec3 c=mix(tint,rim,hot*.85)*2.08+shine*hot*(core+ember);
  // Partial background attenuation retains the orange edge in daylight.
  gl_FragColor=vec4(c*light,light*.74);
}`

const forward = new T.Vector3(0, 0, 1)
export function breathFX(scene) {
  const active = new Set()
  const uniforms = {
    clock: { value: 0 },
    phase: { value: 0 },
    radius: { value: 0 },
    reach: { value: 0 },
    tint: { value: new T.Color() },
  }
  let geometry, material
  function emit(
    anchor,
    direction,
    color,
    radius,
    duration,
    speed = 32 + 28 * (radius - 0.16),
    limit = Infinity,
    delay = 0,
  ) {
    if (!(radius > 0 && duration > 0 && speed > 0 && limit > 0)) return
    const origin = new T.Vector3()
    if (anchor(origin) === false) return
    geometry ??= strips(25, 44)
    material ??= new T.ShaderMaterial({
      name: 'chakra/breath',
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      // Preserve the character mask for the game's ink pass.
      blendSrcAlpha: T.ZeroFactor,
      blendDstAlpha: T.OneFactor,
    })
    const jet = new T.Mesh(geometry, material)
    jet.name = 'chakra/breath'
    jet.frustumCulled = false
    jet.renderOrder = 2
    jet.position.copy(origin)
    jet.quaternion.setFromUnitVectors(forward, direction.clone().normalize())
    const tint = new T.Color(color)
    const fx = { jet, anchor, duration, age: -delay }
    jet.onBeforeRender = () => {
      uniforms.clock.value = fx.age
      uniforms.phase.value = fx.age / duration
      uniforms.radius.value = radius
      uniforms.reach.value = Math.min(limit, 0.05 + speed * fx.age)
      uniforms.tint.value.copy(tint)
      material.uniformsNeedUpdate = true
    }
    active.add(fx)
    scene.add(jet)
  }
  function update(dt) {
    for (const fx of active) {
      fx.age += dt
      if (fx.age >= fx.duration || fx.anchor(fx.jet.position) === false) {
        fx.jet.removeFromParent()
        active.delete(fx)
      }
    }
  }
  function clear() {
    for (const fx of active) fx.jet.removeFromParent()
    active.clear()
    geometry?.dispose()
    material?.dispose()
    geometry = material = null
  }
  return { emit, update, clear }
}
