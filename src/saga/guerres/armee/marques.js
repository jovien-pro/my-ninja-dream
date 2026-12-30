import { DynamicDrawUsage, Mesh, NormalBlending, PlaneGeometry, ShaderMaterial, Vector4 } from 'three'

// Signs painted on the ground, that follow its relief: where a volley will
// fall, where a wall gives way, where an order sends the troop.
export const OMBRE = 0, CERCLE = 1, TRAIT = 2, HALO = 3
const N = 10
const vertex = `
varying vec2 q;varying vec3 p;
void main(){q=uv*2.-1.;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_Position.z-=.0004*gl_Position.w;}`
const fragment = `
varying vec2 q;varying vec3 p;
uniform sampler2D rock;uniform vec4 forme;uniform vec3 teinte;uniform float now,night;uniform vec2 allonge;
void main(){
  float n=texture2D(rock,p.xz*.31).r,m=texture2D(rock,p.xz*1.7+3.).r,r=length(q),a;
  float x=forme.y;
  if(forme.x<.5){
    // The shadow of a flight of arrows, that tightens as it comes down.
    float s=mix(1.,.62,x);
    a=smoothstep(s,s*.35,r+.3*(n-.5))*(.25+.55*x);
    float rim=smoothstep(.05,.0,abs(r-mix(.96,.66,x)))*(.35+.65*x);
    a=max(a,rim*.9);
  }else if(forme.x<1.5){
    // A brushed ring, closing on its last quarter.
    float w=.10+.07*(m-.5),turn=atan(q.x,-q.y)/6.2832+.5;
    a=smoothstep(w,w*.35,abs(r-.84+.03*(n-.5)))*step(turn,x)*(.7+.5*m);
    a=max(a,.16*smoothstep(.84,.3,r));
  }else if(forme.x<2.5){
    float edge=1.-abs(q.y);
    float dash=smoothstep(.1,.3,fract(q.x*allonge.x*.5-now*.8))*smoothstep(1.,.8,fract(q.x*allonge.x*.5-now*.8));
    a=smoothstep(.0,.35,edge+.3*(m-.5))*(.35+.65*dash)*smoothstep(1.,.93,abs(q.x));
  }else if(forme.x<3.5){
    a=pow(max(0.,1.-r),1.6)*(.55+.45*sin(now*4.));
  }else{
    // A blade of light under a door: sharp at its foot, lost in the room.
    float l=.5+.5*q.y,h=mix(.22,1.,l);
    a=smoothstep(h,h*.35,abs(q.x))*pow(1.-l,.8)*smoothstep(0.,.02,l)*(.9+.1*m);
  }
  a*=forme.z;
  if(a<.01)discard;
  gl_FragColor=vec4(teinte*mix(1.,.5,night),min(.92,a));
}`
export function marques({ parent, light, floor }) {
  const all = new Set(), now = { value: 0 }
  function drape(s, origin) {
    const a = s.mesh.geometry.attributes.position, c = Math.cos(s.yaw), d = Math.sin(s.yaw)
    for (let j = 0, i = 0; j <= N; j++) for (let k = 0; k <= N; k++, i++) {
      const u = (k / N - 0.5) * 2 * s.w, v = (0.5 - j / N) * -2 * s.d, x = s.x + c * u + d * v, z = s.z + c * v - d * u
      a.setXYZ(i, x - origin.x, floor(x, z, s.y + 1.2) + 0.045 - origin.y, z - origin.z)
    }
    a.needsUpdate = true
  }
  return {
    // w and d are half sizes. `x` goes from 0 to 1 and `force` is the opacity.
    pose({ kind = CERCLE, x, y = 0, z, w = 1, d = w, yaw = 0, colour = [1, 0.86, 0.5], value = 1, force = 1 }) {
      const g = new PlaneGeometry(1, 1, N, N)
      g.attributes.position.setUsage(DynamicDrawUsage)
      const material = new ShaderMaterial({
        vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, blending: NormalBlending,
        uniforms: { rock: light.u.rock, night: light.u.night, now, forme: { value: new Vector4(kind, value, force, 0) }, teinte: { value: colour }, allonge: { value: [w, d] } },
      })
      const mesh = new Mesh(g, material)
      mesh.frustumCulled = false
      mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
      mesh.layers.set(2)
      mesh.renderOrder = 19
      parent.add(mesh)
      const s = {
        mesh, x, y, z, w, d, yaw, dirty: true,
        set value(v) { material.uniforms.forme.value.y = v }, get value() { return material.uniforms.forme.value.y },
        set force(v) { material.uniforms.forme.value.z = v }, get force() { return material.uniforms.forme.value.z },
        colour(c) { material.uniforms.teinte.value = c },
        move(x, z, y = s.y) {
          if (Math.abs(x - s.x) + Math.abs(z - s.z) < 0.01) return
          Object.assign(s, { x, z, y, dirty: true })
        },
        clear() {
          mesh.removeFromParent()
          g.dispose()
          material.dispose()
          all.delete(s)
        },
      }
      all.add(s)
      return s
    },
    update(dt, origin) {
      now.value += dt
      for (const s of all) {
        if (s.dirty || s.ox !== origin.x || s.oz !== origin.z) {
          drape(s, origin)
          s.ox = origin.x
          s.oz = origin.z
        }
        s.dirty = false
      }
    },
    clear() { for (const s of [...all]) s.clear() },
  }
}
