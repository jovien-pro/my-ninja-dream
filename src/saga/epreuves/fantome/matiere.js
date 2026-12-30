import { T } from '../ruse/scene.js'
import { SKIN, EYE } from '../../cast/matiere.js'

// Two materials share every piece of the room. The solid one is the game's own,
// eaten away where the memory is missing. The veil draws what is missing: a pale
// ink sketch. `keep` goes from 0, forgotten, to 1, real.
const cut = `
float grain(){
 vec3 q=localP*.55;
 return .55*texture2D(rock,q.xy+q.z*.37).r+.3*texture2D(rock,q.zy*1.7+q.x*.41).r+.15*texture2D(rock,q.xz*4.1).r;
}
float front(){return grain()-mix(.12,.88,keep);}
`
const eaten = ` float edge=front();
 if(edge>0.)discard;
 paint();
 gl_FragColor.rgb+=vec3(2.6,1.35,.42)*smoothstep(-.035,-.002,edge)*step(keep,.995);
 return;`

const veilVertex = `
attribute vec4 pigment;
varying vec3 p,N,localP,tone;
#ifdef FIGURE
varying vec2 coord;
varying float sort;
#endif
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
void main(){
 vec3 transformed=position,grown=normal;
 #ifdef USE_MORPHTARGETS
 #include <morphtarget_vertex>
 #endif
 #ifdef USE_SKINNING
 #include <skinbase_vertex>
 mat4 pull=bindMatrixInverse*(boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w)*bindMatrix;
 transformed=(pull*vec4(transformed,1.)).xyz;
 grown=mat3(pull)*grown;
 #endif
 #ifdef FIGURE
 coord=uv;sort=pigment.w;
 #endif
 vec4 w=modelMatrix*vec4(transformed,1.);
 localP=position;p=w.xyz;
 N=mat3(modelMatrix)*grown;
 tone=pigment.rgb/255.;
 gl_Position=projectionMatrix*viewMatrix*w;
}`
const veilFragment = `
uniform sampler2D rock;
uniform float keep,strength,time,night,melt,foot;
varying vec3 p,N,localP,tone;
#ifdef FIGURE
uniform sampler2D facePaint;
uniform float irisSize;
varying vec2 coord;
varying float sort;
#endif
${cut}
void main(){
 if(keep>.001&&front()<=0.)discard;
 vec3 n=normalize(N),v=normalize(cameraPosition-p);
 float side=1.-abs(dot(n,v));
 float line=smoothstep(.62,.9,side);
 float stroke=smoothstep(.36,.5,abs(fract((localP.x-localP.y*1.3+localP.z)*7.)-.5))*smoothstep(.35,.6,texture2D(rock,localP.xy*.8+localP.z).r);
 #ifdef FIGURE
 // The eyes, the brows and the mouth are painted on: keep their ink alone.
 float kind=floor(sort+.5);
 if(kind==${SKIN}.&&coord.x>-500.){
  vec4 k=texture2D(facePaint,vec2((coord.x+80.)/160.,(coord.y+20.)/200.));
  line=max(line,k.a*(1.-smoothstep(.16,.42,dot(k.rgb,vec3(.33)))));
  stroke*=.25;
 }else if(kind==${EYE}.)line=max(line,1.-smoothstep(.6,.72,length(coord-vec2(0.,3.4))/irisSize));
 #endif
 float drift=texture2D(rock,vec2(p.x+p.z,p.y*.8-time*.05)*.35).r;
 float gone=smoothstep(melt-.25,melt+.1,p.y-foot+.35*drift);
 float shade=.55+.45*n.y;
 vec3 paper=mix(vec3(.34,.5,.78),vec3(1.05,1.12,1.2),shade)*(.72+.5*dot(tone,vec3(.33)));
 vec3 ink=vec3(.045,.075,.21);
 vec3 c=mix(mix(paper,ink,.32*stroke),mix(ink,vec3(.5,.95,1.6),night),line);
 c=mix(c,c*vec3(.55,.75,1.1)+vec3(.02,.06,.13),night);
 float a=strength*(.42+.2*drift+.14*stroke+.5*line)*gone;
 gl_FragColor=vec4(c,clamp(a,0.,.96));
}`

export function matter(s) {
  const base = s.mat, made = new Set(), shader = !!base.isShaderMaterial
  const own = (m) => (made.add(m), m)
  // What the absent is made of: the veil alone, never eaten.
  // paint: the uniforms of a person from the workshop, whose face is a painting.
  function veil(strength = 0.8, keep = { value: 0 }, paint = null) {
    if (!shader) return own(new T.MeshBasicMaterial({ transparent: true, opacity: 0.4 }))
    const { rock, time, night } = base.uniforms
    return own(new T.ShaderMaterial({
      vertexShader: veilVertex, fragmentShader: veilFragment, transparent: true, side: T.DoubleSide,
      uniforms: { rock, time, night, keep, strength: { value: strength }, melt: { value: -999 }, foot: { value: 0 }, ...(paint && { facePaint: paint.facePaint, irisSize: { value: paint.eyeShape.value.x } }) },
      defines: paint ? { FIGURE: 1 } : {},
    }))
  }
  function solid(keep) {
    if (!shader) return own(new T.MeshBasicMaterial())
    return own(new T.ShaderMaterial({
      vertexShader: base.vertexShader,
      fragmentShader: 'uniform float keep;\n' + base.fragmentShader.replace('void main(){', cut + 'void main(){').replace('paint();return;', eaten),
      uniforms: { ...base.uniforms, keep }, defines: { ...base.defines }, side: base.side, defaultAttributeValues: base.defaultAttributeValues,
    }))
  }
  // Wraps a drawn group. set(k) shows how much of it is remembered.
  function piece(g, keep = 1, strength = 0.8) {
    const k = { value: keep }, twins = []
    let part = null, ghost = null
    g.traverse((o) => o.isMesh && twins.push([o]))
    const self = {
      g, twins,
      get keep() { return k.value },
      set(value) {
        k.value = value
        const whole = value >= 0.999
        if (!whole && !part) {
          part = solid(k)
          ghost = veil(strength, k)
          for (const t of twins) {
            t[1] = new T.Mesh(t[0].geometry, ghost)
            t[1].layers.set(2)
            t[0].parent.add(t[1])
          }
        }
        for (const [mesh, twin] of twins) {
          mesh.material = whole ? base : part
          mesh.visible = value > 0.02
          // A half forgotten bed must not cast the shadow of a whole one.
          mesh.layers.set(value > 0.6 ? 0 : 2)
          if (twin) twin.visible = !whole
        }
      },
      fade(to, seconds = 1.2, end) {
        const from = k.value
        s.tween(seconds, (t) => self.set(from + (to - from) * t), end)
      },
    }
    self.set(keep)
    return self
  }
  return { veil, piece, clear() { for (const m of made) m.dispose() } }
}
