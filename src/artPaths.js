// Vertex paths share the five pilot techniques' 3D strip tessellator. u is
// the position on the stroke, i the strand, x normalized time. The emitter
// sets +Z along the shot. Floor-bound paths use XZ, with Y pointing up.
export const palette = `
uniform vec3 baseInk, accent, tip;
uniform float variant, intensity, distanceFx, spin, weightFx;
vec3 around(float b,float r,float y){return vec3(unit(b)*r,y).xzy;}
float curveFade(float x){return 1.-smoothstep(.48,1.,x);}
float tooth(float x){return mix(hash(floor(x)),hash(floor(x)+1.),fract(x))-.5;}
float teeth(float u,float b){return tooth(12.*u+b)+.41*tooth(26.*u+76.+b);}
`
export const stroke = `
  float phase=variant*tau;
  a+=phase;
  float mid=sin(pi*sat(u));
  // Five images to light up: at once, two techniques that meet make the picture blink.
  float fade=curveFade(x)*smoothstep(0.,.09,t);
  float strong=1.-step(4.,i);
  float speed=spin*(.78+.48*variant);
  float advance=1.-pow(1.-x,3.);
  vec3 pigment=mix(baseInk,accent,.19+.64*j);
  vec3 lightInk=mix(pigment,tip,.45+.37*k);
  color=vec4(mix(pigment,lightInk,strong)*intensity,fade);
  width=(.036+.071*strong)*mid;
`
export const finish = `
varying vec4 ink;
varying float edge;
void main(){
  float e=abs(edge), line=1.-smoothstep(.035,.21,e);
  float a=1.-smoothstep(.16,1.,e);
  gl_FragColor=vec4(ink.rgb*(.62+1.57*line+.42*a),ink.a*a*smoothstep(.9,3.4,1./gl_FragCoord.w));
}`

export const paths = {
  // Palm-sized closed helices unfurl behind the tip only after it moves.
  orbit: `
    float b=a+speed*(t*(5.+4.*k)+u*(3.6+1.8*j));
    float r=span*(1.04+.48*k+.17*sin(a+7.*u+t*5.));
    float back=distanceFx*u*(.5+.54*k);
    vec3 p=vec3(unit(b)*r,span*(.62-u*1.25)-back);
    p.xz=mix(p.xz,vec2(p.x*cos(a)-p.z*sin(a),p.x*sin(a)+p.z*cos(a)),1.-smoothstep(.0,.3,distanceFx));
    width*=span*(1.4+weightFx);
    return p;`,
  rotor: `
    float spoke=mod(i,4.)*pi*.5+phase;
    float layer=floor(i*.25);
    float b=spoke+speed*(t*18.-.22*layer-.94*u*u);
    float radius=span*(.43+u*(3.4-.21*layer));
    width=span*(.36-.064*layer)*mid*(1.-.56*u);
    color=vec4(mix(accent,tip,u)*1.76,.94-.16*layer);
    return around(b,radius,(.11*layer-.23)*span+span*.23*sin(b)*u);`,
  needle: `
    vec2 side=unit(a)*span*(.18+1.06*k)*(1.-u);
    width*=span*1.28;
    return vec3(side,span*(4.*u-1.42)-distanceFx*(1.-u));`,
  claw: `
    float side=mod(i,3.)-1.;
    float b=phase+floor(i/3.)*tau/4.+.32*side+u*1.51*speed;
    float r=span*(.53+mid*1.48+u*.36);
    width=span*(.036+.14*mid)*mid;
    return vec3(unit(b)*r,span*(1.83-4.*u)-u*distanceFx);`,
  flameTail: `
    float b=a+t*2.+sin(9.*u-8.*t+j)*.5;
    float flutter=1.+.21*sin(u*15.-t*22.+a);
    float r=span*(.64+k*.81)*flutter*(1.-.71*u);
    vec3 p=vec3(unit(b)*r,span*(.62-u*2.)-distanceFx*u*(.7+j*.47));
    p.y+=span*u*u*(.4+1.5*k);
    width=span*(.18+.31*j)*mid*flutter;
    color=vec4(mix(tip,baseInk,sat(u*1.72))*intensity,.86-.55*u);
    return p;`,
  forks: `
    float f=floor(t*22.);
    float zig=teeth(u,37.*i+f*128.);
    float b=a+f*.42+.67*zig;
    float r=(span+.57)*(.1+u*(.5+k)+.24*zig*mid);
    width=(.023+.034*strong)*(1.-u)*(.56+.58*hash(i+f));
    return vec3(unit(b)*r,span*(.51-2.*u)-distanceFx*u+zig*.31);`,
  // The travelling end is clipped and updated by the same trace as the beam.
  jet: `
    float b=a+speed*(u*11.-t*(8.+k*4.));
    float wave=.7+.3*sin(24.*u-t*21.+a);
    float r=span*(.28+u*.91)*(.37+.72*k)*mid;
    r+=span*mid*.31*wave;
    width*=span*1.87*wave;
    return vec3(unit(b)*r,u*distanceFx);`,
  streamBolt: `
    float seg=floor(t*23.)*180.+i*41.;
    vec2 jitter=vec2(teeth(u,seg),teeth(u,seg+987.));
    width=(.027+.046*strong)*mid;
    return vec3((jitter*.76+unit(a)*k)*span*mid,u*distanceFx);`,
  sonar: `
    float h=fract(.21*floor(i*.5)+1.85*t);
    float r=(.11+1.26*h)*span;
    width=.066*mid;
    return vec3(unit(u*tau+mod(i,2.)*pi)*r,h*distanceFx);`,
  slice: `
    float index=floor(i/3.);
    float b=variant*1.6-.81+index*1.57+phase*.14;
    float across=spin*(u-.5+(x-.37)*1.28);
    float radius=.51+.26*index+.06*mod(i,3.);
    vec2 d=unit(b)*across*radius*2.7;
    float z=1.-across*across*1.07;
    width=(.054+.102*(1.-step(.5,mod(i,3.))))*mid*(1.-x);
    color.a*=1.-smoothstep(.52,.9,abs(across));
    return vec3(d,clamp(z,.08,1.)*distanceFx);`,
  // At impact, a broken circumference or an oblique fan replaces the
  // projectile. The front travels much faster than the falling fragments.
  cut: `
    float b=spin*(u*2.93+advance*2.3)+a;
    float r=span*(.13+.94*advance)*(.43+k*.53);
    vec2 d=unit(b)*r;
    float slope=sin(phase+i*1.37)*.87;
    vec3 p=vec3(d.x,d.y*slope,r*.39*sin(b+phase));
    p.y=max(-height+.024,p.y);
    width=span*(.023+.051*strong)*mid*(1.-x);
    return p;`,
  spiral: `
    float b=a+speed*(u*5.24+advance*5.87);
    float r=span*(.13+advance*.77)*(.23+.74*u)*(.61+.51*k);
    vec3 p=vec3(unit(b)*r,span*(.57*u-.22)*advance);
    p.y=max(-height+.026,p.y);
    width*=span*.51*(1.-x);
    return p;`,
  shock: `
    float b=phase+floor(i*.5)*2.39996+.11*mod(i,2.);
    float r=span*(.19+advance*(.62+.31*k))*(.2+.8*u);
    vec3 p=vec3(unit(b)*r,(.4-u)*span*(.28+.58*j)*advance);
    p.y=max(-height+.02,p.y);
    width*=span*.61*(1.-x);
    color.rgb*=.79+strong;
    return p;`,
  fracture: `
    float r=span*(.1+advance*.87);
    float b=phase+floor(i*.5)*2.39996;
    vec2 crack=unit(b+.17*teeth(u,i*36.))*u*r*(.54+.46*j);
    float h=mod(i,2.)*mid*span*(.18+.43*k)*bell(x);
    width=(.042+.087*strong)*mid;
    color=vec4(mix(baseInk,tip,mod(i,2.))*intensity,fade);
    return vec3(crack,h-height+.046).xzy;`,
  splash: `
    float b=a+.26*sin(t*4.2+u*8.+a);
    float r=span*(.15+.88*advance)*u*(.39+.61*k);
    float h=span*advance*(.3+.64*j)*mid - u*height - 3.8*t*t*u;
    width=span*(.025+.094*k)*mid*fade*(.78+.22*sin(14.*u-7.*t+a));
    color=vec4(mix(baseInk,tip,sat(u+.16*j))*1.51,fade);
    return around(b,r,max(.045-height,h));`,
  inferno: `
    float b=a+sin(7.*u-8.*t+a)*.34;
    float h=span*(.44+.82*k)*(.13+.87*advance)*u;
    float r=span*(.19+.57*j)*(.26+.74*advance)*(1.-.66*u);
    float curl=.31*span*sin(a+7.*u-t*7.)*u;
    width=span*(.059+.126*k)*mid*(.78+.29*sin(14.*u-t*18.+a))*fade;
    color=vec4(mix(tip,baseInk,sat(u*1.63+.19*k))*intensity,fade*.92);
    return around(b,r,h-min(.45*height,.43))+vec3(curl,0.,0.);`,
  thunder: `
    float pulse=floor(t*19.)*131.;
    float b=phase+i*2.4;
    float r=span*(.12+.92*advance);
    vec3 jitter=vec3(teeth(u,pulse+i*31.),teeth(u,pulse+i*31.+514.),teeth(u,pulse+i*31.+778.));
    vec3 p=vec3(unit(b)*r*u,span*(j-.5)*advance*u)+jitter*r*mid*.37;
    p.y=max(-height+.022,p.y);
    width=(.021+.051*strong)*(1.-u)*fade;
    color.rgb*=1.6;
    return p;`,
  flare: `
    float b=a+speed*(t*4.+u*2.6);
    float r=span*(.17+.77*advance)*(.56+.51*j);
    vec2 d=unit(b)*r;
    float tilt=sin(i*4.2+phase);
    vec3 p=vec3(d.x,d.y*tilt,d.y*cos(i*4.2+phase));
    p.y=max(-height+.032,p.y);
    width=(.032+.13*strong)*mid*fade;
    return p;`,
  // Body- and ground-space motions.
  bind: `
    float lock=smoothstep(.04,.41,t);
    float b=a+speed*(u*(6.1+3.*j)+t*1.45);
    float r=mix(span,.53+.11*sin(pi*u)+.056*k,lock)+.12*sin(4.*u+a);
    float h=.08+u*min(2.1,4.7*t)*(.68+.46*j);
    width=(.042+.087*strong)*mid;
    color.a=.89*(1.-smoothstep(.82,1.,x));
    return around(b,r,h);`,
  roots: `
    float reach=smoothstep(.0,.32,t);
    float b=a+speed*(u*(1.4+2.*k)+.24*sin(4.*t));
    float h=reach*u*(1.18+1.28*j);
    float r=mix(span*(.58+.45*k),.28+.34*k,reach*u);
    width=(.05+.19*j)*(1.-u*u)*reach;
    color=vec4(mix(baseInk,tip,u*u),1.-smoothstep(.8,1.,x));
    return around(b,r,h);`,
  fault: `
    float f=(i/9.-.5)*2.;
    float h=smoothstep(0.,.26,t-abs(f)*.14);
    float y=(1.61+1.38*k)*h*u;
    width=(.045+.063*strong)*mid;
    color.a=1.-smoothstep(.62,1.,x);
    return vec3(f*span+.094*teeth(u,i*51.),y+.061,.41*abs(f)-.39);`,
  shield: `
    float b=a+speed*(.97*t+u*1.78);
    float h=(u-.5)*pi*.94;
    float r=span*cos(h);
    width=(.029+.083*strong)*mid;
    color.a=(.61+.28*sin(9.*u-6.*t+a))*(1.-smoothstep(.86,1.,x));
    return around(b,r,1.08+sin(h)*1.29);`,
  petals: `
    float spinUp=t*(1.63+.49*k);
    float h=fract(.106*i+spinUp*.41);
    float b=a+speed*(u*2.5+t*2.2);
    float r=span*(.41+.61*k)*(.52+.48*mid);
    width=(.043+.062*strong)*mid*bell(h);
    color.a=1.-smoothstep(.72,1.,x);
    return around(b,r,(.12+1.86*h+.43*u)*height);`,
  wings: `
    float side=mod(i,2.)*2.-1.;
    float index=floor(i*.5);
    float h=.44+u*(1.56+.94*k)+.21*mid*sin(8.*u-9.*t+a);
    float wide=span*side*(.21+u*(.33+.94*j));
    width=span*(.036+.13*k)*mid;
    return vec3(wide,h*height,span*(.18+.73*u+.14*sin(6.*u-t*7.+index)));`,
  sense: `
    float lag=fract(t*.9+.33*floor(i/4.));
    float b=u*pi*.64+floor(mod(i,4.))*pi*.5+phase+t*.43;
    float r=span*(.1+.94*lag);
    width=.063*mid*bell(lag);
    color=vec4(mix(accent,tip,lag),fade);
    return around(b,r,.075+.38*(1.-lag));`,
  iris: `
    float b=phase*spin+speed*t*1.57+floor(i*.5)*tau/6.+u*1.39;
    float ring=mod(i,2.);
    float r=span*(.2+.62*ring+.15*sin(u*pi));
    vec2 d=unit(b)*r;
    color=vec4(mix(baseInk,tip,u),fade);
    width=span*(.071+.073*ring)*mid;
    return vec3(d.x,d.y+height,.29+.23*ring);`,
  script: `
    float b=a+spin*t*.63;
    float r=span;
    float outer=step(3.,i);
    if(i<3.){
      b=phase+tau*u;
      r*=.39+.27*i;
    }else{
      b=(i-3.)*tau/24.+spin*t*.63+phase;
      b+=.086*step(.47,u)*sin(u*pi);
      r*=.68+u*(.13+k*.093);
    }
    width=(.031+outer*.044)*(.92+.08*sin(t*9.));
    color=vec4(mix(accent,tip,outer)*1.49,fade);
    return around(b,r*smoothstep(.0,.165,t),.056+.06*mid*outer);`,
  split: `
    float side=mod(i,2.)*2.-1.;
    float b=phase+k*2.13+u*3.1+t*2.;
    float r=span*(.27+advance*.74);
    width=(.04+.15*strong)*mid*fade;
    return vec3(side*r*u,.21+1.46*j+mid*.28*sin(b),.31*cos(b));`,
  blink: `
    float b=a+.39*sin(4.*u+t*9.);
    float head=sat(x*3.6);
    float v=mix(sat(x*2.35-.98),head,u);
    vec2 d=unit(b)*(.23+.62*k)*sin(pi*v);
    width=(.028+.061*strong)*mid;
    return vec3(d.x,d.y+height,v*distanceFx);`,
  vortex: `
    float b=a+speed*(t*5.31+u*6.02);
    float r=span*(1.-u)*(.49+.58*k);
    width=(.051+.16*strong)*mid*fade;
    return around(b,r,u*height+.066);`,
  sky: `
    float f=floor(t*22.)*171.;
    float front=smoothstep(.054,.235,t);
    float v=front*u;
    vec2 d=vec2(teeth(v,f+3.),teeth(v,f+49.))*.73;
    d+=unit(a)*(.12+.26*k)*mid;
    d+=unit(a)*span*step(3.,i)*max(0.,v-.52)*1.45;
    d+=vec2(teeth(v,f+i*49.),teeth(v,f+126.+i*49.))*.26*mid;
    float show=1.-smoothstep(.27,.61,t);
    width=(.033+.148*strong)*(1.-.61*u)*show;
    color=vec4(mix(accent,tip,k)*2.36,show);
    return vec3(d,(1.-v)*9.4+.12).xzy;`,
}

// A single call draws the whole spray, including the two faces of folded
// paper, thin ice splinters and tumbling chunks. Fragments are real volumes.
// Their height is relative to the contact point, also on elevated surfaces.
export const fragmentVertex = `
attribute float indexFx;
uniform float debrisKind;
varying float shade;
void main(){
  float i=indexFx;
  float k=hash(i+variant*3.), j=hash(i+17.27), h=hash(i+83.);
  float a=i*2.39996+variant*tau;
  float x=sat((t-.086*j)/life);
  float fade=1.-smoothstep(.48,.97,x);
  float radius=span*(.21+.85*k);
  float angle=a+spin*x*(.13+.97*h);
  float rise=span*(.38+.96*j);
  vec3 size=vec3(.039,.043,.051)*span*(.37+.91*h);
  float turn=h*8.+t*(2.+6.*j);
  float travel=1.-pow(1.-x,2.4);
  float y=(rise+height)*x*2.44-(rise*2.43+height*4.)*x*x;
  vec3 pigment=mix(baseInk,accent,.19+.64*j);
  if(debrisKind<.5){
    size*=vec3(.35,.34,1.71);
    pigment=mix(accent,tip,h);
  }else if(debrisKind<1.5){
    y+=.081*sin(16.*t+a);
    size*=vec3(1.,.092,1.54);
    turn+=t*4.;
  }else if(debrisKind<2.5){
    size*=vec3(.77,.51,2.65);
    turn=x*1.1;
    pigment=mix(accent,tip,h);
  }else if(debrisKind<3.5){
    size*=vec3(1.63,1.38,1.72);
    pigment=mix(baseInk,accent,.47*j);
    y*=.72;
  }else if(debrisKind<4.5){
    size*=vec3(.33,.31,.63);
    angle+=spin*x*3.9;
    y=span*x*(.5+.61*k);
    pigment=mix(accent,tip,h);
  }else{
    size*=vec3(.51,.32,.61);
    angle+=spin*x*6.2;
    y=.4+sin(a+t*7.)*.28+.73*j;
  }
  vec3 centre=around(angle,travel*radius,max(y,.04-height));
  vec3 p=position*size*fade;
  p.yz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p.yz;
  p.xz=mat2(sin(angle),cos(angle),-cos(angle),sin(angle))*p.xz;
  shade=.74+.25*normal.y+.15*normal.x;
  ink=vec4(pigment*intensity,fade*smoothstep(.001,.036,x));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(centre+p,1.);
}`
export const fragmentInk = `
varying vec4 ink;
varying float shade;
void main(){gl_FragColor=vec4(ink.rgb*shade,ink.a);}
`
