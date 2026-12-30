// Shared by every material of the spell layer. The layer has no depth buffer:
// each fragment reads the depth of the finished scene and fades against it.
export const head = `
precision highp float;
precision highp sampler3D;
uniform sampler3D noiseVol;
uniform sampler2D depthTex,frame;
uniform vec2 veilSize;
uniform mat4 invVP;
uniform vec3 eye,ambient;
uniform float now;
const float tau=6.28318530718;
float sat(float x){return clamp(x,0.,1.);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float h1(float n){return fract(sin(n*127.31+3.7)*4375.853);}
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec2 h22(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float soft3(vec3 p){return texture(noiseVol,p).r;}
float cell3(vec3 p){return texture(noiseVol,p).g;}
vec2 screenUV(){return gl_FragCoord.xy/veilSize;}
uniform int spellCount;
uniform vec4 spellLight[4],spellTint[4];
// Smoke and dust soak up the colour of the blast they hide.
vec3 bathed(vec3 at){
  vec3 s=vec3(0.);
  for(int i=0;i<4;i++){
    if(i>=spellCount)break;
    vec3 l=spellLight[i].xyz-at;
    s+=spellTint[i].rgb*spellLight[i].w*.2/(spellTint[i].w+dot(l,l));
  }
  return s/(1.+.42*max(s.r,max(s.g,s.b)));
}
vec3 sceneAt(vec2 uv){
  vec4 q=invVP*vec4(uv*2.-1.,texture2D(depthTex,uv).r*2.-1.,1.);
  return q.xyz/q.w;
}
`
// Volumes are solid proxies drawn from behind, so they also work when the
// camera stands inside. The ray is expressed in the local space of the mesh.
export const volumeVert = `
uniform vec3 eye;
#ifdef BAR
uniform float reachZ,girth;
#endif
varying vec3 vL,vE,vW;
void main(){
  vec3 at=position;
  #ifdef BAR
  // A beam keeps metres as its local unit: stretch the proxy, not the space.
  at=vec3(at.xy*girth*10.,at.z*(reachZ+girth*10.)-girth*5.);
  #endif
  vec4 w=modelMatrix*vec4(at,1.);
  vW=w.xyz;vL=at;
  vE=(inverse(modelMatrix)*vec4(eye,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
}`
export const rays = `
varying vec3 vL,vE,vW;
uniform vec3 deep,mid,hot,soot;
uniform float age,life,seed,cover,gain;
vec3 light=vec3(0.);
vec2 ballHit(vec3 o,vec3 d,float r){
  float a=dot(d,d),b=dot(o,d),h=b*b-a*(dot(o,o)-r*r);
  if(h<0.)return vec2(1.,-1.);
  h=sqrt(h);return vec2(-b-h,-b+h)/a;
}
vec2 boxHit(vec3 o,vec3 d,vec3 lo,vec3 hi){
  vec3 a=(lo-o)/d,b=(hi-o)/d,n=min(a,b),f=max(a,b);
  return vec2(max(n.x,max(n.y,n.z)),min(f.x,min(f.y,f.z)));
}
vec3 ramp(float h){
  vec3 c=deep*smoothstep(.02,.3,h);
  c=mix(c,mid,smoothstep(.24,.56,h));
  return mix(c,hot,smoothstep(.6,.97,h));
}
// Position of the visible scene along the current ray, 1 at the back face.
float sceneStop(){
  vec3 b=vW-eye;
  return dot(sceneAt(screenUV())-eye,b)/dot(b,b);
}
`
export const march = (hit, softness = '.3') => `
void main(){
  vec3 d=vL-vE;
  vec2 span=${hit};
  float reach=length(vW-eye),stop=sceneStop();
  span=vec2(max(span.x,.03/reach),min(span.y,stop));
  if(span.y<=span.x)discard;
  float dt=(span.y-span.x)/float(STEPS),t=span.x+dt*ign(gl_FragCoord.xy),len=dt*length(d);
  vec4 acc=vec4(0.);
  light=ambient+bathed(eye+(vW-eye)*mix(span.x,span.y,.3));
  for(int i=0;i<STEPS;i++){
    vec4 s=sampleAt(vE+d*t);
    if(s.a>.001){
      float a=(1.-exp(-s.a*len))*sat((stop-t)*reach/(${softness}));
      acc.rgb+=(1.-acc.a)*a*s.rgb;
      acc.a+=(1.-acc.a)*a;
      if(acc.a>.985)break;
    }
    t+=dt;
  }
  gl_FragColor=vec4(acc.rgb*gain,acc.a*cover*min(1.,gain));
}`
export const flatVert = `varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`
