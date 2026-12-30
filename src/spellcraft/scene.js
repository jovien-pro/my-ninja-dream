// The least daylight a spell leaves to the street, and to a fighter. A technique is
// strong by its colour and its light: blacked out, the fight behind it cannot be read.
export const STREET = 0.56
export const FIGHTER = 0.93
const glsl = (x) => x.toFixed(3)

// What the rest of the picture knows about a spell in the air.
export const spellHead = `
uniform int spellCount;
uniform vec4 spellLight[4],spellTint[4];
vec3 spellGlow(vec3 at,vec3 n){
  vec3 sum=vec3(0.);
  for(int i=0;i<4;i++){
    if(i>=spellCount)break;
    vec3 l=spellLight[i].xyz-at;float r2=dot(l,l);
    sum+=spellTint[i].rgb*(spellLight[i].w*(.26+max(0.,dot(n,l*inversesqrt(r2+.01))))/(spellTint[i].w+r2));
  }
  // Shoulder: a street next to the blast is lit, never erased.
  return sum/(1.+.32*max(sum.r,max(sum.g,sum.b)));
}`

// Light scattered by dusty air between the eye and the scene, in closed form.
export const scatter = `
vec3 spellScatter(vec3 from,vec3 ray,float reach){
  vec3 sum=vec3(0.);
  float keep=mix(${glsl(STREET)},1.,mix(1.,dot(gloom.rgb,vec3(.3,.5,.2)),gloom.a));
  for(int i=0;i<4;i++){
    if(i>=spellCount)break;
    vec3 l=spellLight[i].xyz-from;float b=dot(l,ray);
    float h=sqrt(max(dot(l,l)-b*b,0.)+spellTint[i].w*.6+.12);
    sum+=spellTint[i].rgb*(spellLight[i].w*keep*(atan((reach-b)/h)+atan(b/h))/h);
  }
  sum*=.0062;
  return sum/(1.+1.1*max(sum.r,max(sum.g,sum.b)));
}`

// Last pass, before the film curve: bent air, stolen daylight, glow.
export const spellPost = `
uniform float craftOn,fringe,haloGain;
uniform int waveCount;
uniform vec4 wave[4],waveForce[4],gloom,manga;
uniform vec3 mangaTint;
uniform mat4 seenVP;
uniform sampler2D veil,halo,gauge;
vec2 spellWarp(vec2 uv,vec3 from,vec3 ray,float reach,float aspect){
  vec2 sum=vec2(0.);
  for(int i=0;i<4;i++){
    if(i>=waveCount)break;
    vec4 w=wave[i],f=waveForce[i];
    vec3 l=w.xyz-from;float along=dot(l,ray);
    if(along<-w.w||reach<along-w.w-.6)continue;
    float h=length(l-ray*along);
    vec4 c=seenVP*vec4(w.xyz,1.);
    if(c.w<.1)continue;
    vec2 d=uv-(c.xy/c.w*.5+.5);d.x*=aspect;
    d/=max(length(d),1e-4);
    float a;
    if(f.z<.5){float e=(h-w.w)/f.y;a=-f.x*exp(-e*e)*4.;}
    // Seen from inside its own reach, the pull would tear the whole picture into rays.
    else{float q=w.w/max(h,w.w*.42);a=f.x*q*q*(1.-smoothstep(w.w*1.3,w.w*3.6,h))*mix(.05,1.,smoothstep(1.2,3.2,length(l)/w.w));}
    sum+=d*a/max(c.w,1.2)*vec2(1./aspect,1.);
  }
  return clamp(uv+sum,vec2(.001),vec2(.999));
}
${scatter}
// The lit air is laid down last, by spellOver: it knows whom it would cover.
vec3 spellHaze=vec3(0.);
vec3 spellAir(vec3 from,vec3 ray,float reach){
  spellHaze=spellScatter(from,ray,reach);
  return vec3(0.);
}
// What a dazzled eye still sees: the street, the glow in the air, and how hard
// whatever shines most is pressed.
const vec3 lid=vec3(.3,.25,.8);
// Stolen daylight is only noted here: spellOver adds it to all that dims the picture.
vec3 spellShade=vec3(1.);
vec3 spellDim(vec3 c,float sky){
  float lit=smoothstep(1.5,3.6,max(c.r,max(c.g,c.b)))*(1.-sky);
  spellShade=mix(vec3(1.),gloom.rgb,gloom.a*(1.-lit*.85));
  return c;
}
vec3 spellOver(vec3 c,vec2 uv){
  vec4 v=texture2D(veil,uv);
  vec3 h=texture2D(halo,uv).rgb;
  if(fringe>.0001){
    vec2 o=(uv-.5)*fringe*4.;
    v.r=texture2D(veil,uv+o).r;v.b=texture2D(veil,uv-o).b;
  }
  // The glow saturates on its own, so the largest blasts keep their shape.
  h*=haloGain;float around=max(h.r,max(h.g,h.b));h/=1.+.78*around;
  // Each layer has its own ceiling, their sum had none: point-blank, a blast was a
  // white page. The eye is dazzled for two or three images, then it holds the light
  // back, and whatever glows less than the core finds its colour again.
  vec3 pupil=texture2D(gauge,vec2(.5,.05)).rgb;
  float shut=pupil.x,most=max(v.r,max(v.g,v.b));
  float spot=texture2D(gauge,vec2(uv.x,clamp(.1+.9*uv.y,.15,.95))).z,open=pupil.z*spot;
  // Lightning and sparks are thin: brighter than the glow around them, they keep more.
  float thin=clamp(1.667-around/max(most*.54,.001),0.,1.)*clamp((most-.8)/1.2,0.,1.);
  float hot=thin*smoothstep(1.4,3.4,most);
  vec3 glow=v.rgb+(h+spellHaze)*mix(1.,lid.y,shut);
  glow/=1.+lid.z*shut*max(glow.r,max(glow.g,glow.b));
  // White held back is grey: the same light is given in the colour of the spell, and
  // the hottest threads in a lighter shade of it. A pale spell is deepened, a vivid one is not.
  vec3 hue=h/max(max(h.r,max(h.g,h.b)),1e-4);
  hue=pow(max(hue,.01),vec3(clamp(-1.7/log(clamp(min(hue.r,min(hue.g,hue.b)),.02,.98)),1.,5.)));
  const vec3 weigh=vec3(.27,.6,.13);
  vec3 tinted=max(glow.r,max(glow.g,glow.b))*mix(hue,sqrt(hue),.15*thin+.55*hot);
  tinted*=clamp(dot(glow,weigh)/max(dot(tinted,weigh),1e-4),1.,1.9);
  glow=mix(glow,tinted,clamp((1.-open)*1.35,0.,1.)*smoothstep(.02,.12,around));
  // Whoever fights in that light stands out against it.
  float actor=clamp(1.-texture2D(frame,uv).a,0.,1.),body=actor*shut;
  // Pale light on the street is held back too, or two techniques at once make it blink.
  // Flames are left alone: they are coloured, and pressed flat they lose their drawing.
  vec3 held=c*spellShade;
  float high=max(held.r,max(held.g,held.b));
  vec3 keep=spellShade*mix(1.,lid.x,shut)/(1.+2.5*shut*high*clamp(min(held.r,min(held.g,held.b))/max(high,1e-4)*5.-.25,0.,1.));
  // Stolen daylight, dazzled eye, pale walls held back: one upon the other they turned the
  // street black. Together they stop at its share, and hardly touch the fighters. Only the
  // local share may go lower: it dims nothing, it slows how fast a place lights up.
  keep=mix(vec3(mix(${glsl(STREET)},${glsl(FIGHTER)},actor)),vec3(1.),keep)*mix(spot,1.,.85*actor);
  // Lit by the blast at close range, a fighter keeps the colours of the clothes.
  c*=keep/(1.+1.2*actor*max(shut,gloom.a)*max(0.,max(c.r,max(c.g,c.b))-.85));
  return c*(1.-clamp(v.a,0.,1.))+glow*(1.-.6*body)*mix(open,1.,.2*thin+.3*hot);
}`

// One frame of printed page: hard ink, bare paper, lines rushing outward.
export const mangaPanel = `
vec3 mangaPage(vec3 c,vec2 uv,float aspect,sampler2D grain){
  vec2 d=(uv-manga.yz)*vec2(aspect,1.);
  float r=length(d),a=atan(d.y,d.x);
  float n=textureLod(grain,vec2(a*1.3,manga.w*.37),0.).r*.6+textureLod(grain,vec2(a*4.1,manga.w*.71),0.).r*.4;
  float rush=smoothstep(.5,.545,n)*smoothstep(.1+.5*n,.42+.5*n,r);
  float l=dot(c,vec3(.3,.59,.11));
  // Far from the blow even a flooded street turns to ink.
  float ink=smoothstep(.36,.42,l*(1.-.74*smoothstep(.12,.8,r+(n-.5)*1.5)));
  // The ink is laid thin, the two fighters show through the page.
  vec3 dark=mix(vec3(.012,.01,.018),c,.36),paper=mix(vec3(1.),mangaTint,.16);
  vec3 page=manga.w<1.5?mix(paper,dark,max(ink,rush)):mix(dark,paper,max(ink,rush*.9));
  return mix(c,page,manga.x);
}`
