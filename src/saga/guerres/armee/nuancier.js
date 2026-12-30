import { AddEquation, CustomBlending, DoubleSide, DstAlphaFactor, FrontSide, OneFactor, ShaderMaterial, Vector4, ZeroFactor } from 'three'
import { BLOC, LARGEUR, PLI } from './gestes.js'
import { ink } from '../../cast/recrues.js'

// The materials of the armies. Same paint, same sun, same fog as everyone else
// in the game: only the way the points move is new.
// One step of lean, as it travels with the body number: see `penche`.
export const CRAN = 0.0012
const squelette = `
attribute vec4 os,poids,parure;
attribute vec4 iPlace,iGeste,iTeinte,iCamp;
uniform highp sampler2D gestes;
struct Rang{vec4 x,y,z;};
Rang lire(int b,int r){
  int u=b*3+(int(iGeste.w)&7)*${LARGEUR}+(r/${PLI})*${BLOC};
  r-=(r/${PLI})*${PLI};
  return Rang(texelFetch(gestes,ivec2(u,r),0),texelFetch(gestes,ivec2(u+1,r),0),texelFetch(gestes,ivec2(u+2,r),0));
}
Rang meler(Rang a,Rang b,float t){return Rang(mix(a.x,b.x,t),mix(a.y,b.y,t),mix(a.z,b.z,t));}
Rang moment(int b,float row){
  int r=int(row);
  #ifdef LOINTAIN
  return lire(b,r);
  #else
  float f=fract(row);
  return meler(lire(b,r),lire(b,r+1),f);
  #endif
}
Rang membre(int b){
  Rang a=moment(b,iGeste.x);
  if(iGeste.z>.002)a=meler(a,moment(b,iGeste.y),iGeste.z);
  return a;
}
Rang corps(){
  Rang r=membre(int(os.x));
  if(poids.x<.996){
    r=Rang(r.x*poids.x,r.y*poids.x,r.z*poids.x);
    if(poids.y>.003){Rang s=membre(int(os.y));r.x+=s.x*poids.y;r.y+=s.y*poids.y;r.z+=s.z*poids.y;}
    if(poids.z>.003){Rang s=membre(int(os.z));r.x+=s.x*poids.z;r.y+=s.y*poids.z;r.z+=s.z*poids.z;}
  }
  return r;
}
// Bit 0 is the body: it travels as the sign, so that 24 pieces fit in one float.
bool porte(){int g=int(abs(iCamp.y)),k=int(parure.x);return k==0?iCamp.y>=0.:((g>>(k-1))&1)==1;}
// How far a crowd bends somebody: metres of drift for each metre of height.
vec2 penche(){int k=int(iGeste.w)>>3;return vec2(float(k&1023)-512.,float(k>>10)-512.)*${CRAN};}
void plie(inout vec3 w,float h){vec2 l=penche();h=max(0.,h-.09);w.xz+=l*h;w.y-=.5*dot(l,l)*h;}
vec3 encre(float v){return vec3(floor(v/65536.),mod(floor(v/256.),256.),mod(v,256.))/64.;}
`
const lointain = `
 if(abroad<.5&&w.z< -87.&&projectionMatrix[2][3]<-.5){
   float farView=smoothstep(121.,169.,hero.z)*smoothstep(-2.,18.,w.y)*smoothstep(87.,96.,-w.z);
   w.y+=farView*(82.+.531*w.y);
   w.x*=1.+.49*farView;
 }`
// cast: for the paint of the recruits, which also follows the fibre of the hair and
// wants no flat varying: phones choke on them.
const soldat = (cast) => `
attribute vec4 pigment;
${cast ? 'attribute vec4 more;\nattribute vec3 along;\nvarying vec4 extra;\nvarying vec3 strand;\nvarying float sort,eclat;' : 'varying vec4 roadFrame,habitat;\nflat varying float kind;\nflat varying float eclat;'}
varying vec3 p,N,clr,localP,localN;
varying vec2 coord;
uniform float time,abroad;
uniform vec3 hero;
uniform vec4 brise;
${squelette}
void main(){
 ${cast ? 'sort=pigment.w;extra=more;strand=vec3(0.);' : 'kind=pigment.w;roadFrame=habitat=vec4(0.);'}coord=uv;localP=position;localN=normal;eclat=iCamp.w;
 if(!porte()){gl_Position=vec4(2.,2.,2.,1.);p=N=clr=vec3(0.);return;}
 Rang r=corps();
 vec4 q=vec4(position,1.);
 vec3 a=vec3(dot(r.x,q),dot(r.y,q),dot(r.z,q));
 vec3 n=normalize(vec3(dot(r.x.xyz,normal),dot(r.y.xyz,normal),dot(r.z.xyz,normal)));
 float s=floor(iPlace.w)/1024.,yaw=fract(iPlace.w)*6.2831853;
 a*=vec3(.95*s,s,.98*s);
 float c=cos(yaw),d=sin(yaw);
 mat3 turn=mat3(c,0.,-d,0.,1.,0.,d,0.,c);
 vec3 debout=turn*a;
 plie(debout,a.y);
 vec4 w=modelMatrix*vec4(debout+iPlace.xyz,1.);
 if(poids.w>.003){
   float t=time*4.6+w.x*1.3+w.z*.9,f=poids.w*poids.w;
   w.xz+=brise.xy*f*(.26+.10*sin(t))*brise.w;
   w.y+=f*brise.w*(.09+.06*sin(t*1.37+position.y*7.));
   vec3 side=turn*vec3(0.,0.,1.);
   w.xyz+=side*f*brise.w*(.075*sin(t+position.y*8.+position.x*5.)+.04*sin(2.3*t+position.y*13.));
   n=normalize(n+turn*vec3(0.,.3*cos(t+position.y*8.),0.)*f);
 }
 p=w.xyz;N=turn*n;
 N=normalize(vec3(N.x,N.y-dot(penche(),N.xz),N.z));
 ${cast ? 'strand=turn*vec3(dot(r.x.xyz,along),dot(r.y.xyz,along),dot(r.z.xyz,along));' : ''}
 clr=pigment.rgb/255.;
 int slot=int(os.w);
 if(slot==5)clr*=encre(iCamp.x);
 else if(slot>0)clr*=encre(iTeinte[slot-1]);
 ${lointain}
 gl_Position=projectionMatrix*viewMatrix*w;
}`
// Somebody who has lost their name loses their colours with it. `s.cendre`, from 0
// to 1, travels below zero in the place of the flash: nothing changes without it.
const eclair = 'if(eclat>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(3.4,2.7,1.7),eclat);'
// A blow lights somebody up for a moment. Mixed with a plain cream it turned them, at
// night, into a shape cut out of paper: their own colours burst instead, folds and face kept.
const vive = 'if(eclat>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*3.6+vec3(.3,.235,.145),min(1.,eclat*2.4));'
const ternir = (text) => {
  if (!text.includes(eclair)) return console.warn('nuancier: les couleurs ne peuvent plus s’éteindre'), text
  return text.replace(eclair, () => vive + 'else if(eclat<0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.03,.995,.93)*(.05+.86*dot(gl_FragColor.rgb,vec3(.3,.56,.14))),-.86*eclat);')
}
// Between the camera and the hero, a crowd becomes a sieve instead of a wall.
const voile = `
uniform float tamis;
void voile(){
 if(tamis<.5)return;
 vec3 a=hero+vec3(0.,1.15,0.),ray=eye-a;
 float t=clamp(dot(p-a,ray)/max(.01,dot(ray,ray)),0.,1.);
 float near=length(p-a-ray*t);
 if(t>.12&&t<1.&&near<.34+.5*hash(gl_FragCoord.xy)&&distance(p,a)>.9)discard;
 if(distance(p,eye)<1.2+.9*hash(gl_FragCoord.yx))discard;
}`
export function toileDeSoldat(celMat, gestes, { far = false } = {}) {
  const paint = 'paint();return;'
  if (!celMat.fragmentShader.includes(paint)) throw new Error('La peinture des personnages a changé de forme : nuancier.js est à revoir.')
  return new ShaderMaterial({
    vertexShader: soldat(false),
    fragmentShader: ternir(celMat.fragmentShader.replace('void main(){', 'flat varying float eclat;' + voile + '\nvoid main(){').replace(paint, 'voile();paint();' + eclair + 'return;')),
    uniforms: { ...celMat.uniforms, gestes: { value: gestes }, brise, tamis },
    defines: { ...celMat.defines, ...(far ? { LOINTAIN: 1 } : {}) },
    side: DoubleSide,
  })
}
// The same for one of the recruits: each has a face of its own, painted apart.
export function toileDeRecrue(celMat, gestes, k, { far = false } = {}) {
  const m = ink(celMat, k, { vertexShader: soldat(true), veil: voile, uniforms: { gestes: { value: gestes }, brise, tamis }, defines: far ? { LOINTAIN: 1 } : {} })
  m.fragmentShader = ternir(m.fragmentShader)
  return m
}
// The paint of the scenery, for what is taller than the hero and can be walked
// around: it thins out in front of the camera instead of filling the picture.
export const perce = (celMat) => new ShaderMaterial({
  vertexShader: celMat.vertexShader,
  fragmentShader: celMat.fragmentShader.replace('void main(){', voile + '\nvoid main(){voile();'),
  uniforms: { ...celMat.uniforms, tamis },
  defines: { ...celMat.defines },
  side: FrontSide,
})
// Wind on every scarf and flag: direction in x and y, strength in w.
export const brise = { value: new Vector4(0.8, 0.5, 0, 1) }
export const tamis = { value: 1 }

// Shadows laid on the ground. Two passes: the first writes how dark the ground
// becomes in the alpha channel, the second applies it once and puts the alpha
// back, so that an arm over a leg never makes the shade twice as black.
const ombre = `
uniform float time,abroad;
uniform vec3 hero,sun,eye;
varying vec3 p;
${squelette}
void main(){
 if(!porte()){gl_Position=vec4(2.,2.,2.,1.);p=vec3(0.);return;}
 Rang r=corps();
 vec4 q=vec4(position,1.);
 vec3 a=vec3(dot(r.x,q),dot(r.y,q),dot(r.z,q));
 float s=floor(iPlace.w)/1024.,yaw=fract(iPlace.w)*6.2831853;
 a*=vec3(.95*s,s,.98*s);
 float c=cos(yaw),d=sin(yaw);
 vec3 o=(modelMatrix*vec4(iPlace.xyz,1.)).xyz,w=mat3(c,0.,-d,0.,1.,0.,d,0.,c)*a;
 plie(w,a.y);
 // Slope of the ground, packed with the height the body has jumped.
 vec3 g=normalize(vec3(fract(iCamp.z)*2.-1.,1.,fract(iCamp.z*256.)*2.-1.));
 float lift=floor(iCamp.z)/64.;
 w.y+=lift;o.y-=lift;
 float h=max(0.,dot(w,g)),l=max(.24,dot(sun,g));
 w-=sun*min(h/l,5.5);
 p=o+w-g*(dot(w,g)-.022);
 vec4 v=vec4(p,1.);
 ${lointain.replaceAll('w.', 'v.')}
 gl_Position=projectionMatrix*viewMatrix*v;
 gl_Position.z-=.00012*gl_Position.w;
}`
const lumiere = `
varying vec3 p;
uniform highp sampler2DShadow solar;
uniform mat4 sunVP;
uniform float night,dusk;
uniform vec3 eye,sun;
void main(){
 vec3 a=(sunVP*vec4(p+vec3(0.,.2,0.)+sun*.24,1.)).xyz*.5+.5;
 float lit=max(abs(a.x-.5),abs(a.y-.5))>.498?1.:texture(solar,a);
 float k=mix(.46,.66,max(night,dusk*.4));
 k=mix(1.,k,lit*(1.-smoothstep(70.,190.,distance(eye,p))));
 gl_FragColor=vec4(1.,1.,1.,k);
}`
export function ombres(celMat, gestes) {
  const u = celMat.uniforms
  const uniforms = { gestes: { value: gestes }, time: u.time, abroad: u.abroad, hero: u.hero, sun: u.sun, eye: u.eye, solar: u.solar, sunVP: u.sunVP, night: u.night, dusk: u.dusk }
  const common = { vertexShader: ombre, uniforms, side: DoubleSide, depthWrite: false, defines: { LOINTAIN: 1 }, blending: CustomBlending, blendEquation: AddEquation }
  return [
    // rgb kept, alpha replaced.
    new ShaderMaterial({ ...common, fragmentShader: lumiere, blendSrc: ZeroFactor, blendDst: OneFactor, blendSrcAlpha: OneFactor, blendDstAlpha: ZeroFactor }),
    // rgb multiplied by the alpha just written, alpha back to one.
    new ShaderMaterial({ ...common, fragmentShader: 'varying vec3 p;void main(){gl_FragColor=vec4(0.,0.,0.,1.);}', blendSrc: ZeroFactor, blendDst: DstAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: ZeroFactor }),
  ]
}
