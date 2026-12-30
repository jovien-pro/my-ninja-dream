export const common = `
uniform float clock, seed, progress, rush, negative, sealed, fluid, whirl, rising;
uniform float heat, electric, mineral, impact, radius, charge;
uniform vec3 tint,line;
uniform sampler2D turbulenceMap;
const float tau = 6.28318530718;
float noiseAt(vec2 uv){return texture2D(turbulenceMap,uv).r;}
mat2 turn(float t) {float c=cos(t),s=sin(t);return mat2(c,s,-s,c);}
float hash(float n){return fract(sin(n*43.783+seed)*2943.729);}
float sat(float v){return clamp(v,0.,1.);}
float sq(float v){return v*v;}
float glint(vec2 uv){
  vec2 q=abs(uv);
  float ray=max(q.x,q.y);
  float spike=exp(-min(q.x,q.y)*(16.+67.*ray));
  return sq(sat(1.-ray))*spike+exp(-dot(q,q)*26.)*.45;
}
`

const polar = `
varying vec3 vNorm,vView;
void main(){
  vec4 mv=modelViewMatrix*vec4(position,1.);
  vNorm=normalMatrix*normal;
  vView=-mv.xyz;
  gl_Position=projectionMatrix*mv;
}
`

export const core = {
  vert: polar,
  solid: true,
  frag: `
varying vec3 vNorm,vView;
void main(){
  vec3 n=normalize(vNorm);
  float z=sat(dot(n,normalize(vView)));
  float r=sqrt(1.-z*z), t=clock+.71*seed;
  float az=atan(n.y,n.x)/tau;
  vec2 swirl=vec2(az+t*.73+r*.71,z*.65+t*.09);
  float warp=noiseAt(swirl);
  vec2 flow=vec2(az-t*.55-r,z+.14*warp);
  float folds=noiseAt(flow);
  float field=.71*folds+.29*noiseAt(swirl*vec2(1.,3.));
  float thread=abs(sin(tau*(z*3.4+az+warp*1.14+t*.87)));
  float arc=(1.-smoothstep(.0,.13,thread))*smoothstep(.1,.7,field);
  float brush=smoothstep(.57,.74,field);
  float hot=pow(z,8.)*(1.12+.6*folds);
  float rim=1.-smoothstep(.0,.43,z);
  vec3 c=tint*(.16+.56*field)+line*(brush*1.13+arc*.91+.15);
  c+=mix(line,vec3(3.1),.68)*(hot+.63*rim+brush*arc);

  // The tailed beast bomb retains a dark heart even while charging.
  if(negative>.5){
    float crack=1.-smoothstep(.0,.064,abs(field-.54));
    c=vec3(.004,.001,.012)+tint*.038*warp+line*(.45*sq(rim)+.074*brush)
      +tint*(crack*pow(1.-z,1.35)+rim);
  }
  if(heat>.5){
    float cell=noiseAt(n.xy*.49+vec2(.02,-.88)*t+.18*warp);
    float hotZone=sat(.7*z+.3*cell-.12*n.y);
    c=mix(tint*.55,line,smoothstep(.35,.68,hotZone));
    c+=(line*.5+vec3(.52))*smoothstep(.76,.82,hotZone)+.34*rim*tint;
    if(negative>.5)c=mix(vec3(.006,.001,.012),line,sq(rim)+arc*.3);
    c*=.54+.46*smoothstep(.26,.32,cell);
  }
  if(fluid>.5){
    float lace=abs(noiseAt(n.xy*.89+folds*.13+t*.18)-.44);
    c=mix(tint*.21,tint,.35+rim-.31*n.y);
    c+=line*(.9*rim+(.21+rim)*(1.-smoothstep(.0,.048,lace)));
    c+=vec3(2.)*smoothstep(.906,.94,dot(n,vec3(-.46,.63,.621)));
  }
  if(mineral>.5){
    float ridge=floor((warp+.31*n.y)*5.)*.17;
    c=.092*tint+mix(tint*.54,line,rim)*max(.05,ridge)+line*.53*arc;
  }
  if(electric>.5)c=tint*(.61+brush*1.6)+line*(arc+hot+rim)+vec3(2.2)*hot;
  if(sealed>.5){
    vec2 knot=abs(fract(vec2(az*12.+clock,z*3.+clock*.34))-.5);
    float ink=1.-smoothstep(.06,.12,min(abs(knot.x+knot.y-.32),length(knot)));
    c=mix(c,vec3(.045,.018,.012),ink*.96*smoothstep(.07,.28,z)*(1.-smoothstep(.8,1.,z)));
  }
  gl_FragColor=vec4(c,1.);
}`,
}

export const halo = {
  vert: `
varying vec2 disc;
void main(){
  disc=position.xy*3.6;
  vec4 center=modelViewMatrix[3];
  center.xy+=disc*length(modelViewMatrix[0].xyz);
  gl_Position=projectionMatrix*center;
}`,
  frag: `
varying vec2 disc;
void main(){
  float r=length(disc);
  float rays=sin(atan(disc.y,disc.x)*8.+clock*2.);
  float glow=exp(-max(0.,r-1.)*2.52)*(.47+.06*rays);
  vec2 ray=turn(-.16)*disc;
  float flare=exp(-23.*abs(ray.y))+.54*exp(-29.*abs(ray.x));
  float streak=flare*exp(-r*.61)*(.48+.24*sin(clock*15.));
  gl_FragColor=vec4(tint*glow+line*streak,(1.-smoothstep(2.,3.54,r))*(1.-.81*mineral));
}`,
}

// Tapered orbital arcs transform into a helical wake along local -Z in flight.
export const ribbons = {
  vert: `
varying vec3 strand;
void main(){
  float s=position.x, w=position.y, j=position.z;
  float h=hash(j), t=clock*(6.+5.7*h);
  float a=seed+j*4.79+t+s*(1.9+1.6*hash(j+17.));
  float tail=step(10.,j)*sat(rush+fluid*.7);
  float envelope=sin(3.14159*s);
  float width=(.016+.044*h+.068*tail)*envelope;
  float r=1.016+.29*hash(j+4.)+.045*sin(a*3.+j)+w*width;
  r*=1.+tail*(s*(1.-s)*2.1-.72*s);
  vec3 p=vec3(cos(a)*r,sin(a)*r,w*width);
  p.yz=turn((2.61*sin(j*2.39+t*.21))*(1.-tail))*p.yz;
  p.xy=turn(j*4.)*p.xy;
  p.z-=tail*s*(1.96+2.01*h+3.1*fluid);
  strand=vec3(s,w,h);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,
  frag: `
varying vec3 strand;
void main(){
  float energy=sin(3.14159*strand.x)*(.58+strand.z*.69);
  float rim=1.-smoothstep(.13,1.,abs(strand.y));
  gl_FragColor=vec4(mix(tint,line+vec3(.69),rim),energy*(.31+.69*rim));
}`,
}

export const blades = {
  vert: `
varying vec3 v;
void main(){
  float s=position.x,w=position.y,j=position.z, arc=step(4.,j);
  float t=clock*11.4+seed;
  float spread=pow(s,.74);
  float a=t+1.570796*j-.48*s*s;
  float edge=(1.-s)*(.87+.22*sin(s*4.));
  float reach=.73+2.1*spread+.07*sin(5.*t+j)*s;
  vec2 tip=vec2(reach,w*edge);
  tip.y-=arc*s*(1.52+.19*sin(t+j));
  vec3 p=vec3(turn(a)*tip,.11*edge*(w*w-1.)+.23*arc);
  p.yz=turn(.52+.28*sin(.24*t))*p.yz;
  p.xz=turn(.28*sin(.35*t))*p.xz;
  v=vec3(s,w,arc);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,
  frag: `
varying vec3 v;
void main(){
  float n=noiseAt(vec2(v.x*.49-clock*2.,v.y*1.3));
  float d=abs(v.y+.05*sin(11.*v.x+clock*5.));
  float edge=1.-smoothstep(.01,.17,abs(d-.8));
  float white=1.-smoothstep(.0,.25,d);
  float amp=mix(.75+.57*white+edge, .14*sq(n)+.46*edge, v.z);
  vec3 color=mix(tint,line+.93*(1.-negative),.46*white+.42*edge+.41*v.x);
  gl_FragColor=vec4(color,amp*(.69+n*.47)*(1.-smoothstep(.82,1.,d)));
}`,
}

// Surface of the first pressure front. Fade its interior as the ring travels.
export const shell = {
  vert: `
varying vec3 norm,eye;
varying vec2 uv0;
void main(){
  float f=1.-pow(1.-sat(progress*2.35),3.);
  float n=noiseAt(uv*vec2(3.,1.5)+clock*.34);
  vec3 p=position*(.05+.87*f)*(.57+.36*n);
  p.y*=.83-.39*max(fluid,mineral)-.27*whirl+.18*heat;
  p.y+=heat*f*.29;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  eye=-mv.xyz;
  norm=normalMatrix*normal;
  uv0=uv;
  gl_Position=projectionMatrix*mv;
}`,
  frag: `
varying vec3 norm,eye;
varying vec2 uv0;
void main(){
  float edge=pow(sat(1.-abs(dot(normalize(norm),normalize(eye)))),1.98);
  vec2 q=uv0*vec2(5.,2.)+vec2(clock*.85,-clock*.39);
  float n=noiseAt(q+.16*noiseAt(q*1.8));
  float streak=noiseAt(q*vec2(.5,2.)+clock*.18);
  float breakup=smoothstep(.16+progress,.58+progress,n+.34*(streak-.5));
  float a=breakup*(.44+edge*1.37)+edge*.23;
  a+=.68*(1.-smoothstep(.0,.08,abs(n-.64)))*breakup;
  float life=1.-smoothstep(.04,.44,progress);
  vec3 c=mix(tint,line,sat(edge+.25*n))*(1.-.7*progress);
  float hot=1.-smoothstep(.0,.12,progress);
  gl_FragColor=vec4(c+vec3(1.9)*sq(hot),a*life*(.69-.35*mineral-.29*negative));
}`,
}

export const wave = {
  vert: `
varying vec3 v;
void main(){
  float s=position.x,w=position.y,j=position.z;
  float f=sat((progress-.033*j)*1.58);
  float a=s*tau+clock*(j+3.)+seed;
  float r=(.13+1.03*(1.-pow(1.-f,3.)))*(1.-.088*j);
  r*=mix(1.,.53,rising);
  float width=(.053+.034*whirl)*(1.-.75*f)*(1.-.29*smoothstep(4.,12.,radius));
  vec3 p=vec3(cos(a),0.,sin(a))*(r+w*width);
  p.y=.042+r*(j*.09+.06*sin(3.*a+j+clock))+.92*f*rising;
  if(sealed<.5 && j>1.5)p.yz=turn(j*1.15+f*.79)*p.yz;
  v=vec3(s,w,j);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,
  frag: `
varying vec3 v;
void main(){
  float a=progress-.033*v.z;
  float fade=step(0.,a)*(1.-smoothstep(.07,.61,a));
  float rim=1.-smoothstep(.0,1.,abs(v.y));
  float spin=v.x*tau;
  float broken=smoothstep(-.23,.7,sin(spin*(2.+v.z)+v.z*4.));
  float seal=step(.16,abs(fract(v.x*32.)-.5));
  float ink=mix(mix(1.,broken,step(.1,v.z)),mix(1.,seal,mod(v.z,2.)),sealed);
  gl_FragColor=vec4(mix(tint,line,rim)+vec3(.32*rim),rim*fade*ink);
}`,
}

export const sparks = {
  vert: `
varying vec4 v;
void main(){
  float s=position.x*2.-1.,w=position.y,j=position.z;
  float h=hash(j+1.),angle=j*2.39996+seed;
  float f=sat((progress-h*.12)*1.21);
  float t=(1.-pow(1.-f,3.))*(.48+hash(j+11.));
  float z=hash(j+7.)*1.46-.49;
  vec3 dir=vec3(cos(angle),z,sin(angle));
  vec3 lift=vec3(.51*dir.x,hash(j+13.)*.28+f,.51*dir.z);
  vec3 p=mix(dir*t-vec3(0.,f*f*.67,0.),lift,rising);
  if(fluid>.5){
    p.xz=dir.xz*(.69+.66*h)*(1.-sq(1.-f));
    p.y=(2.51+2.06*z)*f-4.19*f*f;
    dir.y=2.51+2.06*z-8.38*f;
  }
  if(heat>.5)p.y+=f*(.81+.69*h);
  float flash=(1.-step(.5,j))*(1.-rising);
  float star=max(1.-step(6.,j),rising*step(.76,h));
  vec4 mv=modelViewMatrix*vec4(p*(1.-flash),1.);
  vec2 axis=normalize((mat3(modelViewMatrix)*mix(dir,vec3(0.,1.,0.),rising)).xy+vec2(.0001));
  float width=(.008+.017*hash(j+2.)+.013*fluid)*(1.-.48*f);
  float reach=.017+(1.-rising)*.17*sq(1.-f)*h;
  vec2 offset=axis*s*reach+vec2(-axis.y,axis.x)*w*width;
  if(star>.5){
    offset=turn(.21+h)*vec2(s,w)*mix(.15+.11*h,.86,flash);
    if(flash>.5)f=progress*5.4;
  }
  mv.xy+=length(modelViewMatrix[0].xyz)*offset;
  v=vec4(s,w,f,star);
  gl_Position=projectionMatrix*mv;
}`,
  frag: `
varying vec4 v;
void main(){
  float fade=(1.-smoothstep(.12,1.,v.z))*smoothstep(.0,.07,v.z);
  if(v.w>.5){
    float a=glint(v.xy);
    gl_FragColor=vec4(line+vec3(2.4*a),fade*a);
  }else{
    float streak=(1.-smoothstep(.06,1.,abs(v.y)))*(.5+.5*v.x);
    float drop=1.-smoothstep(.39,.92,length(v.xy));
    gl_FragColor=vec4(mix(tint,line+1.3,sat(.5+.5*v.x)),fade*mix(streak,drop,max(fluid,rising)));
  }
}`,
}

export const clouds = {
  over: true,
  vert: `
varying vec2 disc;
varying float age,offset;
void main(){
  float j=position.z, h=hash(j), a=j*2.4+seed;
  float f=sat((progress-.16*h)*1.21);
  // Summons originate on the ground, unlike the waist-high clone smoke.
  float drift=(1.-pow(1.-f,4.))*mix(.16+.65*hash(j+1.),.67+.34*hash(j+1.),sealed);
  float y=mix(-.46+.76*h+f*(.57+h*.52),.035+.09*h+f*(.24+h*.19),sealed);
  vec3 center=vec3(cos(a)*drift,y,sin(a)*drift);
  vec4 mv=modelViewMatrix*vec4(center,1.);
  disc=vec2(position.x*2.-1.,position.y);
  mv.xy+=disc*length(modelViewMatrix[0].xyz)*(.36+.24*hash(j+2.))*(.34+smoothstep(.0,.33,f));
  offset=j;
  age=f;
  gl_Position=projectionMatrix*mv;
}`,
  frag: `
varying vec2 disc;
varying float age,offset;
void main(){
  vec2 q=turn(offset*3.19+age*.49)*disc*.58+offset;
  float n=noiseAt(q+.25*noiseAt(q+age*.19));
  float cloud=1.-smoothstep(.42,.91,length(disc)+(n-.5)*.57);
  float light=.92+disc.y*.51+(n-.5)*.81;
  float a=smoothstep(.0,.082,age)*(1.-smoothstep(.14,.83-.19*sealed,age));
  gl_FragColor=vec4(tint*light+.19*line,cloud*a*mix(.69,.46,sealed));
}`,
}

// Bursts leave hot radial strokes. Wind sweeps them into helices while the
// heavier dark projectile sends jagged, sparsely connected rays through the air.
export const lances = {
  vert: `
varying vec3 v;
void main(){
  float s=position.x,w=position.y,j=position.z;
  float h=hash(j), t=sat(2.*progress-.12*h);
  float r=(1.-pow(1.-t,4.))*(.62+hash(j+3.)*.86);
  float d=r*(s*(1.-t)+t);
  float a=2.39996*j+seed+whirl*(1.9*s+4.*t);
  float pitch=hash(j+5.)*1.84-.68;
  float width=(.013+h*.068)*(1.-t)*pow(max(0.,sin(3.14159*s)),.64);
  float jitter=negative*(hash(j*100.+s)-.5)*.136;
  vec3 p=vec3(cos(a),pitch+jitter,sin(a))*d;
  p.y+=whirl*r*(.23-.43*s)*mod(j,2.);
  p.y-=fluid*t*t*.64;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  vec2 dir=normalize((mat3(modelViewMatrix)*p).xy+.0001);
  mv.xy+=vec2(-dir.y,dir.x)*width*length(modelViewMatrix[0].xyz)*w;
  v=vec3(s,w,t);
  gl_Position=projectionMatrix*mv;
}`,
  frag: `
varying vec3 v;
void main(){
  float hot=1.-smoothstep(.0,.92,abs(v.y));
  float life=smoothstep(.0,.21,v.z)*(1.-smoothstep(.19,.89,v.z));
  vec3 c=mix(tint,line+vec3(.69),hot*hot);
  gl_FragColor=vec4(c,life*hot);
}`,
}

// Histories live in world space so the tail can outlast the projectile and
// doesn't swing with the aiming hand. Five tapered bands share one draw.
export const samples = 12
export const trailLife = 0.18
export const wake = {
  over: true,
  vert: `
uniform vec4 path[${samples}];
uniform float pathEnd;
varying vec3 v;
void main(){
  float s=position.x,w=position.y,j=position.z;
  float slot=s*pathEnd;
  int i=max(0,min(int(slot),int(pathEnd)-1));
  vec4 point=mix(path[i],path[i+1],slot-float(i));
  float age=sat((clock-point.w)/${trailLife});
  float f=max(age,s*s);
  vec4 p=viewMatrix*vec4(point.xyz,1.);
  vec3 dir=path[i].xyz-path[i+1].xyz;
  vec3 forward=normalize(mat3(viewMatrix)*dir+vec3(.0001));
  vec2 tangent=normalize(forward.xy+vec2(.0001));
  vec2 axis=vec2(-tangent.y,tangent.x);
  float fringe=step(.5,j);
  float phase=j*2.41+point.w*28.-age*3.+seed;
  float wave=sin(phase);
  float cell=point.w*87.+j;
  float noise=mix(hash(floor(cell)),hash(floor(cell)+1.),fract(cell))-.5;
  float width=mix(1.14+.32*fluid-.54*electric,.046+.118*heat,fringe)*(1.-f);
  float bias=fringe*wave*(.51+.61*f)+noise*(electric+.29*heat);
  float swell=1.+.27*sin(f*5.);
  // A rear view sees the helix end-on, a side view sees a tapered ribbon.
  float rear=smoothstep(.72,.99,abs(forward.z));
  vec2 radial=vec2(wave,cos(phase));
  float spread=.84+1.66*f;
  vec2 strand=radial*spread*(.76+.19*noise*electric+w*width*2.);
  p.xy+=radius*mix(axis*(w*width*swell+bias),strand,fringe*rear);
  p.y+=(heat*.96-fluid*.68)*radius*age*age;
  v=vec3(f,w,j);
  gl_Position=projectionMatrix*p;
}`,
  frag: `
varying vec3 v;
void main(){
  float f=v.x,d=abs(v.y);
  float n=noiseAt(vec2(f*.63-clock*1.76,v.y*.46+seed));
  float strand=step(.5,v.z);
  float body=sat(1.-d+(.5-n)*(.81+.67*heat));
  vec3 c=mix(tint,line,smoothstep(.33,.9,body)+.34*strand);
  if(negative>.5)c=mix(tint*.025,line,sat(strand+.49*sq(d)));
  if(heat>.5)c=mix(tint*.77,line,smoothstep(.38,.96,body-.42*f));
  float a=mix(smoothstep(.07,.55,body)*(.51+.47*heat),1.-smoothstep(.12,1.,d),strand);
  if(electric>.5){
    float arc=1.-smoothstep(.04,.31,d);
    c=tint+line*arc+vec3(3.)*sq(arc);
    a=mix(sq(1.-d),a,strand);
  }
  gl_FragColor=vec4(c,a*(1.-smoothstep(.0,1.,f))*(1.-.42*mineral-.27*negative));
}`,
}

// Streamers follow a tightening spiral into the charged core. A second
// set of smaller comets races along the same paths in short cycles.
export const charge = {
  vert: `
varying vec4 v;
void main(){
  float s=position.x,w=position.y,j=position.z;
  float small=step(10.,j),h=hash(j);
  float t=fract(clock*(1.9+1.6*h)+h);
  float f=mix(s,t*(.77+.23*s),small);
  float start=1.-smoothstep(.64,1.,charge);
  float star=1.-step(3.,j);
  if(star>.5)f=.48+.31*sin(.91*clock+j*2.4);
  float swirl=seed+clock*5.+j*2.39996+f*(2.5+3.*h);
  float span=mix(1.48,.61,smoothstep(.16,1.26,radius));
  float dist=1.+(1.-f)*(1.36+h*1.31)*(.41+.59*start)*span;
  vec3 p=vec3(cos(swirl)*dist,sin(swirl)*dist,(f-.5)*2.);
  p.yz=turn(j*3.71+clock*1.47)*p.yz;
  p.xz=turn(j*1.93-clock*.81)*p.xz;
  float envelope=max(0.,sin(s*3.14159));
  float width=mix(.036+.061*h,.054+.028*h,small)*envelope*span;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  vec2 axis=normalize(mv.xy-modelViewMatrix[3].xy+vec2(.0001));
  vec2 offset=axis*w*width;
  if(star>.5)offset=turn(.21+j)*vec2(2.*s-1.,w)*span*.97;
  mv.xy+=offset*length(modelViewMatrix[0].xyz);
  v=vec4(s,w,star,start*mix(.68,1.33*sin(t*3.14159),small));
  gl_Position=projectionMatrix*mv;
}`,
  frag: `
varying vec4 v;
void main(){
  float shine=1.-smoothstep(.06,.9,abs(v.y));
  vec3 c=mix(tint,line+vec3(1.41),shine*shine);
  if(v.z>.5){
    float a=glint(vec2(v.x*2.-1.,v.y));
    gl_FragColor=vec4(line+vec3(3.2*a),a*1.44*v.w);
  }else gl_FragColor=vec4(c,v.w*(.14+.86*shine)*smoothstep(.0,.25,v.x));
}`,
}

// Each discharge has two forks anchored exactly on vertices of its trunk.
// Jitter snaps to a new route at 20 Hz. Growth and extinction remain smooth.
export const arcs = {
  vert: `
varying vec3 v;
vec3 fork(float s,float j,float tick){
  vec3 jitter=vec3(hash(j+s+tick),hash(j-s*3.+tick),hash(j+s*9.+tick))-.5;
  return jitter*(.09+.13*sin(s*3.14159));
}
void main(){
  float s=position.x,w=position.y,k=position.z;
  float j=floor(k/3.),branch=mod(k,3.),h=hash(j);
  float t=floor(clock*20.);
  float f=sat((progress-.06*h)*1.31);
  float reach=mix(1.69+h*1.23,(.75+.64*h)*(1.-pow(1.-sat(f*6.),3.)),impact);
  float a=seed+j*2.39996+.19*hash(t+j);
  float z=.97*sin(3.1*j+.46*seed)+.51*(hash(j+41.)-.5);
  vec3 dir=normalize(vec3(cos(a),z,sin(a)));
  vec3 side=vec3(-sin(a),0.,cos(a));
  float start=(4.+4.*branch)/18.;
  vec3 p;
  if(branch<.5)p=dir*s+fork(s,j,t);
  else{
    vec3 outDir=side*(branch-1.5)*.51+vec3(0.,h-.5,0.)*.47;
    p=dir*start+fork(start,j,t)+s*(outDir+dir*.27)+fork(s,k,t)*smoothstep(.0,.23,s)*.54;
  }
  vec4 mv=modelViewMatrix*vec4(p*reach,1.);
  vec2 axis=normalize((mat3(modelViewMatrix)*dir).xy+vec2(.0001));
  float width=(.09+.052*h)*(1.-.73*s)*(branch<.5?1.:.43);
  mv.xy+=vec2(-axis.y,axis.x)*w*length(modelViewMatrix[0].xyz)*width*reach;
  v=vec3(s,w,(1.-smoothstep(.12,.94,f))*(.53+.47*hash(t-k)));
  gl_Position=projectionMatrix*mv;
}`,
  frag: `
varying vec3 v;
void main(){
  float d=abs(v.y);
  float hot=1.-smoothstep(.05,.2,d);
  float pulse=1.-smoothstep(.63,1.,v.x);
  vec3 c=tint*(1.-smoothstep(.0,1.,d))+line*hot+vec3(3.)*sq(hot);
  gl_FragColor=vec4(c,pulse*v.z*(hot+.47*sq(1.-d)));
}`,
}

// A ribbon is either an orbit around the shot or a strand of the expanding
// front. The release phase pulls winds up, water down and shadows inward.
export const streams = {
  over: true,
  vert: `
varying vec4 v;
void main(){
  float s=position.x,w=position.y,j=position.z;
  float h=hash(j),k=hash(j+17.);
  float a=j*2.39996+seed;
  float f=sat((progress-.086*h)*(1.12+.31*k));
  float reach=1.-pow(1.-sat(f*3.1),3.);
  float lift=sin(3.14159*f);
  float taper=max(0.,sin(3.14159*s));
  float width;
  vec3 p;
  if(impact<.5){
    a+=clock*(2.+h*3.)+s*(.7+fluid*2.2);
    float r=.61+.37*k+.27*taper;
    p=vec3(r*cos(a),r*sin(a),.38-s*(1.73+1.02*h+2.03*rush));
    p.xy*=1.-rush*sq(s)*.58;
    if(heat>.5){
      p.y+=s*(.16+1.51*(1.-rush));
      p.x+=s*.31*sin(clock*11.+s*9.+j);
    }
    width=(.19+.23*h)*pow(taper,.61);
  }else if(heat>.5){
    float r=(.11+.69*k)*reach;
    a+=.97*s+.27*clock+sin(s*8.+j+clock*7.)*.29;
    p=vec3(cos(a)*r*(.5+.81*s),-.09+f*.42,sin(a)*r);
    p.y+=s*(.38+.96*h)*reach*(1.-.49*f);
    width=(.14+.26*k)*reach*pow(taper,.55)*(1.-.63*s);
  }else if(fluid>.5){
    float t=f*(.34+.67*s);
    float r=(.47+.93*k)*(1.-sq(1.-t));
    float y=(2.46+2.14*h)*t-4.59*t*t;
    p=vec3(cos(a)*r,y,sin(a)*r);
    width=(.066+.167*h)*pow(taper,.41)*(1.-.67*s)*reach;
  }else if(mineral>.5){
    float r=(.33+.67*k)*reach*(.62+.49*s);
    float y=s*(.25+.9*h)*reach-.09-.74*smoothstep(.35,.91,f);
    p=vec3(cos(a)*r,y,sin(a)*r);
    width=(.081+.136*k)*reach*(1.-smoothstep(.26+.52*h,1.,s));
  }else if(negative>.5){
    float r=(.31+s*(.41+.7*h))*reach*(1.-.74*sq(f));
    a+=1.46*s+f*(1.91+1.71*k)+.04*sin(s*21.+h);
    p=vec3(cos(a)*r,(k-.32)*(1.17+.53*s)*r,sin(a)*r);
    width=(.032+.13*h)*taper*reach;
  }else{
    float spin=mod(j,2.)*2.-1.;
    float r=(.51+.65*k)*reach*(.66+.48*s);
    a+=spin*(s*(1.2+1.17*h)+f*(4.+4.33*whirl));
    p=vec3(cos(a)*r,0.,sin(a)*r);
    p.yz=turn((h-.5)*(3.92-3.24*whirl))*p.yz;
    p.y+=lift*(.29+whirl*(k-.32)*1.6);
    width=(.03+.132*h)*pow(taper,.73)*reach;
  }
  vec4 mv=modelViewMatrix*vec4(p,1.);
  vec2 heading=normalize((mat3(modelViewMatrix)*p).xy+.0001);
  vec2 axis=mix(heading,vec2(-heading.y,heading.x),negative);
  if(heat+mineral+fluid>.5){
    vec3 side=vec3(-sin(a),0.,cos(a));
    axis=normalize(mix(heading,(mat3(modelViewMatrix)*side).xy,impact)+.0001);
    if(heat+mineral>.5)axis=normalize(vec2(1.,.28*sin(a)));
  }
  mv.xy+=axis*w*width*length(modelViewMatrix[0].xyz);
  v=vec4(s,w,f,h);
  gl_Position=projectionMatrix*mv;
}`,
  frag: `
varying vec4 v;
void main(){
  float s=v.x,w=v.y,f=v.z,h=v.w;
  float fade=(1.-smoothstep(.22,.98,f))*mix(1.,smoothstep(.0,.08,f),impact);
  float n=noiseAt(vec2(w*.33+h,s*.81-clock*1.35));
  float d=abs(w);
  vec3 c;
  float alpha;
  if(heat>.5){
    float burn=n+.38*(1.-s)-.41*d-.26*f;
    float gold=smoothstep(.37,.55,burn);
    float rim=smoothstep(.7,.82,d);
    c=mix(tint*.81,line,gold)+vec3(1.7,1.23,.51)*smoothstep(.62,.78,burn);
    if(negative>.5){
      float fireEdge=1.-smoothstep(.02,.17,abs(burn-.275));
      c=mix(vec3(.007,.001,.014),line,fireEdge*.84+.13*n);
    }
    c*=1.-.51*rim;
    alpha=smoothstep(.03,.2,burn)*(1.-smoothstep(.71,1.,d))*.82;
  }else if(fluid>.5){
    float foam=smoothstep(.68,.77,n+.28*s);
    float rim=smoothstep(.69,.85,d);
    c=mix(tint*.66,line*.83,sat(foam+rim));
    alpha=(.66+.29*rim)*smoothstep(.14,.37,n+.24-.3*d);
  }else if(mineral>.5){
    float face=.25+.48*step(-.43,w)+.38*step(.22+.13*s,w);
    c=tint*face*(.39+.74*h)+line*(.63*step(.89,w)+.18*step(.78,s));
    alpha=.98;
  }else if(negative>.5){
    float rim=smoothstep(.39,.87,d);
    c=mix(vec3(.006,.001,.012),line*.94,rim);
    alpha=.87;
  }else{
    float edge=1.-smoothstep(.02,.24,abs(w-.62));
    float spark=1.-smoothstep(.07,.31,d);
    c=mix(tint,line+vec3(.75),sat(edge+spark));
    alpha=(.27+.63*spark+.42*edge)*(1.-smoothstep(.65,1.,d));
  }
  float nearEye=smoothstep(.39,2.1,1./gl_FragCoord.w);
  gl_FragColor=vec4(c,alpha*fade*nearEye);
}`,
}
