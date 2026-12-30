import * as T from 'three'

import { strips } from './chakraGeometry.js'

const vertexShader = `
uniform float clock, phase, lengthFx, radius, kind;
varying vec3 stroke;
void main(){
  float u=position.x, edge=position.y, id=position.z;
  float seed=fract(id*.618+0.173);
  float thick=1.-step(3.,id);
  float curve=sin(3.14159*u);
  vec3 p;
  if(kind<1.5){
    // A pressure jet has a straight core, tight threads and a flaring lip.
    // Melee blows cross half way through and thin to a point at both ends.
    float strike=step(.5,kind);
    float turn=id*2.4+mix(u*9.-clock*16.,u*1.3, strike);
    vec2 side=vec2(cos(turn),sin(turn));
    float cone=mix(kind<-.5 ? .008+smoothstep(.0,.32,u) : .25+u*.88,curve,strike);
    float spread=mix(.25+seed,.04+seed*.28,thick)*cone;
    float width=(.036+.22*thick)*(.68+seed)*(.45+.55*curve);
    if(kind<-.5)width*=cone;
    float swell=1.+.14*sin(23.*u+id*8.-clock*34.);
    vec2 offset=side*spread*swell;
    if(id<.5)offset=vec2(0.);
    if(strike>.5)offset=vec2((u-.35)*(seed-.5)*4.,cos(id*4.)*(.4-u)*2.)*curve;
    vec2 across=id<.5 ? normalize(vec2(.001,1.)) : side.yx*vec2(1.,-1.);
    p=vec3((offset+across*width*edge)*radius, u*lengthFx);
  } else {
    // Spiral upward from the ground or close in on the implosion.
    float pull=step(2.5,kind);
    float h=clamp(u*1.5-.5*seed,0.,1.);
    float lift=mix(u,h,pull);
    float turn=id*2.4+u*(8.+seed*6.)-clock*(8.+3.*seed);
    float r=mix(.15+.65*u,1.-.94*h,pull);
    r*=.59+.47*seed+.053*sin(13.*u+clock*5.+id);
    vec2 spiral=vec2(cos(turn),sin(turn))*r;
    float width=(.015+.108*thick)*edge*(.5+.6*curve);
    p=vec3(spiral.x,lift*lengthFx+width,spiral.y)*radius;
    p.xz+=vec2(.09,.04)*radius*sin(lift*6.28-clock*3.)*lift;
  }
  stroke=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fragmentShader = `
uniform float clock,phase,kind;
uniform vec3 tint;
varying vec3 stroke;
void main(){
  float u=stroke.x, e=abs(stroke.y), id=stroke.z;
  float bright=1.-step(3.,id);
  float wave=.5+.5*sin(u*17.+id*32.-clock*19.+sin(u*31.+id-clock*7.));
  float core=exp(-e*e*88.);
  float light=exp(-e*e*5.);
  float envelope=smoothstep(.0,.11,phase)*(1.-smoothstep(.52,1.,phase));
  float tail=smoothstep(0.,.16,u)*(1.-smoothstep(.76,1.,u));
  float flow=mix(.08+.92*wave,.45+.55*wave,bright);
  float a=tail*flow*envelope;
  vec3 color=tint*(light+core*2.)+vec3(.68,.77,.82)*core*bright;
  gl_FragColor=vec4(color,a*(.48+.38*bright));
}`

export function energyRibbons(register) {
  const geometry = strips(13, 56)
  const uniforms = { tint: { value: new T.Color() } }
  for (const key of ['clock', 'phase', 'lengthFx', 'radius', 'kind']) uniforms[key] = { value: 0 }
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor,
    blendDst: T.OneFactor,
    blendSrcAlpha: T.ZeroFactor,
    blendDstAlpha: T.OneFactor,
  })
  function swirl(parent, color, kind) {
    const mesh = new T.Mesh(geometry, material)
    mesh.frustumCulled = false
    mesh.renderOrder = 3
    parent.add(mesh)
    const pigment = new T.Color(color).multiplyScalar(2.4)
    let time = 0,
      progress = 0,
      distance = 0,
      width = 0
    mesh.onBeforeRender = () => {
      uniforms.tint.value.copy(pigment)
      uniforms.clock.value = time
      uniforms.phase.value = progress
      uniforms.kind.value = kind
      uniforms.lengthFx.value = distance
      uniforms.radius.value = width
      material.uniformsNeedUpdate = true
    }
    return {
      mesh,
      update(t, x, length, radius) {
        time = t
        progress = x
        distance = length
        width = radius
      },
    }
  }

  function jet(parent, a, end) {
    const strike = a.kind === 'strike'
    const flow = swirl(parent, a.color, strike ? 1 : a.breath ? -1 : 0)
    const axis = new T.Vector3(0, 0, 1),
      direction = end.clone().normalize()
    flow.mesh.quaternion.setFromUnitVectors(axis, direction)
    const width = strike ? 0.79 : a.kind === 'beam' ? 0.41 + 0.36 * a.power : 0.23
    return (t, x, length) => {
      if (a.breath) flow.mesh.quaternion.setFromUnitVectors(axis, direction.copy(end).normalize())
      flow.update(t, x, length, width * Math.sin(Math.PI * x) ** 0.42)
    }
  }

  function vortex(q, r, color, inward = false, life = inward ? 0.6 : 1.07) {
    const root = register(q, life, (_, t, x) => {
      const width = r * Math.min(1, x * 7) * (inward ? 1 - x * x : 1 - x ** 4)
      flow.update(t, x, inward ? 0.33 : 1.96, width)
    })
    const flow = swirl(root, color, inward ? 3 : 2)
  }
  return { jet, vortex }
}
