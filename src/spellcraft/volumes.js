import * as T from 'three'
import { head, volumeVert, rays, march } from './glsl.js'

// Everything with a body: fireballs, explosions, smoke, water, twisters and
// spheres of energy. Each form is one program; the element only changes the
// palette and a few weights.
const sunward = 'vec3(-.09,.115,.05)'

// Local unit = ball radius. The head sits at the origin and the tail runs
// along -Z, so the same volume serves the charge in the hands and the flight.
const comet = `
uniform float tail,flow,twist,grain,ragged;
vec4 sampleAt(vec3 p){
  float back=max(-p.z,0.),u=back/max(tail,.15);
  float rad=p.z>0.?1.:mix(1.,.24,sqrt(sat(u)));
  float r=p.z>0.?length(p):length(p.xy);
  if(p.z<=0.&&tail<1.)r=mix(length(p),r,tail);
  vec3 q=p;
  q.xy=turn(now*twist+p.z*twist*.12)*q.xy;
  q=q*vec3(.36,.36,.2)*grain+seed;
  q.z+=now*flow;
  float b=cell3(q),f=cell3(q*2.3+vec3(0.,0.,now*flow*.9)),g=soft3(q*5.1+vec3(0.,now*.3,now*flow*1.7));
  float n=b*.52+f*.31+g*.17;
  float s=rad*(.6+.72*n)-r;
  float body=smoothstep(0.,.11,s)*(1.-smoothstep(.42,1.,u+(.52-n)*ragged));
  if(body<.004)return vec4(0.);
  float heat=sat(.2+s*.86+(f-.45)*.95-u*.62);
  float lit=sat(.5+2.*(b-cell3(q+${sunward}*grain)));
  vec3 c=ramp(heat)+soot*(light*(.25+.95*lit)+mid*.05);
  return vec4(c,body*mix(2.6,7.5,heat));
}`

// Age is in seconds. The front leaves fast, then the body rolls, cools from
// the outside and tears apart. "smokey" keeps a dark cloud after the heat.
const blast = `
uniform float swell,grain,smokey,rise,cooling;
vec4 sampleAt(vec3 p){
  float x=sat(age/life),grow=1.-exp(-age*swell);
  float R=mix(.1,.74,grow)*(1.+.13*x);
  vec3 w=p;w.y-=rise*x*x*.42;
  float r=length(w*vec3(1.,1.+.12*x,1.));
  if(r>R*1.42)return vec4(0.);
  vec3 q=(w*(1.-.16*grow))*.62*grain+seed;q.y-=age*.045;
  float b=cell3(q),f=cell3(q*2.2-vec3(0.,age*.07,0.)),g=cell3(q*4.7+f*.06);
  float n=b*.54+f*.3+g*.16;
  float s=(R*(.5+.92*n)-r)/R;
  float gone=smoothstep(.2,1.,x);
  float body=smoothstep(0.,.075,s)*smoothstep(gone*1.02-.06,gone*1.02+.12,n+.06);
  if(body<.004)return vec4(0.);
  float cool=smoothstep(0.,cooling,x);
  float heat=sat(.66+s*.62+(.5-g)*.52+(f-.5)*.5-cool*1.22);
  float lit=sat(.42+2.3*(n-(cell3(q+${sunward})*.54+cell3(q*2.2+${sunward}*1.6-vec3(0.,age*.07,0.))*.3+g*.16)));
  vec3 c=ramp(heat)+soot*(light*(.2+1.25*lit)+mid*.09*(1.-cool));
  return vec4(c,body*mix(mix(1.2,13.,smokey),15.,heat));
}`

// A rising plume. Local y runs from -1 (ground) to 1.
const plume = `
uniform float lean,grain,smokey;
vec4 sampleAt(vec3 p){
  float x=sat(age/life),h=(p.y+1.)*.5;
  float top=1.-exp(-age*1.5);
  if(h>top*1.1)return vec4(0.);
  p.x-=lean*h*h;
  float wide=mix(.26,.86,pow(h,.7))*mix(.6,1.,top);
  float r=length(p.xz);
  vec3 q=vec3(p.x,p.y*.8-age*.42*(1.-.4*x),p.z)*.5*grain+seed;
  q.xz=turn(h*1.4+age*.2)*q.xz;
  float b=cell3(q),f=cell3(q*2.3-vec3(0.,age*.12,0.)),g=soft3(q*5.3);
  float n=b*.55+f*.3+g*.15;
  float s=wide*(.4+.95*n)-r;
  float cap=1.-smoothstep(top*.74,top*1.06,h+(.5-n)*.36);
  float gone=smoothstep(.34,1.,x);
  float body=smoothstep(0.,.2,s)*cap*smoothstep(gone-.05,gone+.2,n+.05);
  if(body<.004)return vec4(0.);
  float heat=sat(1.05-h*2.6-x*2.6+(f-.5)*.9+s*.4);
  float lit=sat(.42+2.1*(b-cell3(q+${sunward})));
  vec3 c=ramp(heat)+soot*(light*(.24+1.2*lit)+mid*.12*exp(-h*5.)*(1.-x));
  return vec4(c,body*mix(.7,6.4,smokey)*(1.-.5*x));
}`

// Twisting wind, sand, water or fire. The funnel is a thin wall of streaks.
const twister = `
uniform float speed,grain,smokey,flare;
vec4 sampleAt(vec3 p){
  float x=sat(age/life),h=(p.y+1.)*.5;
  float rise=1.-exp(-age*4.2);
  float sway=.1*h;
  p.xz+=sway*vec2(sin(h*5.-now*3.1),cos(h*4.3-now*2.7));
  float wide=mix(.2,.74,pow(h,flare))*mix(.35,1.,rise);
  float r=length(p.xz),a=atan(p.z,p.x);
  float phase=a+speed*age*(1.4-.5*h)+5.2*(1.-h)-r*1.6;
  vec3 q=vec3(cos(phase)*.32,h*.85*grain-age*.32,sin(phase)*.32)+seed;
  float b=soft3(q),f=cell3(vec3(q.x*1.4,q.y*3.4+phase*.1,q.z*1.4)),g=soft3(vec3(q.x*2.,q.y*9.,q.z*2.));
  float n=b*.4+f*.36+g*.24;
  float wall=exp(-pow((r-wide*(.72+.4*n))/(.09+.13*h),2.));
  float inside=smoothstep(wide,.0,r)*.18;
  float ends=smoothstep(0.,.04,h)*(1.-smoothstep(rise*.72,rise*1.02,h+(.5-n)*.3));
  float body=(wall*smoothstep(.36,.68,n)+inside*n)*ends*(1.-smoothstep(.55,1.,x));
  if(body<.003)return vec4(0.);
  float heat=sat(n*1.42-.34+wall*.12-.25*x);
  vec3 c=ramp(heat)+soot*light*(.3+1.1*n);
  return vec4(c,body*mix(1.5,8.,smokey));
}`

// Surfaces rather than fog: shared by the ball of water and its splash.
const waterBody = `
vec3 dyeWater(vec2 uv,vec3 n,vec3 ray,vec3 thick,float foam){
  vec3 v=normalize(ray);
  vec2 bend=(vec2(dot(n,vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x)),
    dot(n,vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y))))*.055;
  vec3 back=texture2D(frame,clamp(uv-bend,.002,.998)).rgb;
  float fres=pow(1.-sat(-dot(n,v)),3.);
  vec3 h=normalize(normalize(vec3(-.6,.8,.35))-v);
  float spec=pow(sat(dot(n,h)),90.)*7.+pow(sat(dot(n,h)),14.)*.42;
  vec3 c=min(back,2.)*exp(-thick*1.4)*.8+mid*.16*(.35+.65*sat(n.y*.5+.5));
  c+=fres*(ambient*.9+mid*.42)+hot*(spec*.2+foam*.27);
  return c;
}`
const liquid = `
uniform mat4 modelMatrix;
uniform float tail,flow,twist,ragged;
float shape(vec3 p){
  float back=max(-p.z,0.),u=back/max(tail,.15);
  float rad=p.z>0.?1.:mix(1.,.12,pow(sat(u),.8));
  float r=p.z>0.?length(p):length(p.xy);
  if(p.z<=0.&&tail<1.)r=mix(length(p),r,tail);
  float a=atan(p.y,p.x);
  float spin=sin(a*3.+p.z*2.1+now*twist*2.)*.09+sin(a*2.-p.z*3.4+now*twist*1.3)*.06;
  float n=soft3(vec3(p.xy*.33,p.z*.24+now*flow)+seed)-.5;
  float end=max(back-tail,0.);
  return r-rad*(.82+spin+n*.42)+end*2.;
}
void main(){
  vec3 d=vL-vE;
  vec2 span=boxHit(vE,d,vec3(-1.5,-1.5,-6.5),vec3(1.5));
  float reach=length(vW-eye),stop=sceneStop(),len=length(d);
  span=vec2(max(span.x,.03/reach),min(span.y,stop));
  if(span.y<=span.x)discard;
  float t=span.x,s=1.;
  for(int i=0;i<STEPS+10;i++){
    s=shape(vE+d*t);
    if(s<.012||t>span.y)break;
    t+=max(s*.62,.012)/len;
  }
  if(t>span.y||s>.05)discard;
  vec3 p=vE+d*t;vec2 e=vec2(.05,0.);
  vec3 n=normalize(vec3(shape(p+e.xyy)-shape(p-e.xyy),shape(p+e.yxy)-shape(p-e.yxy),shape(p+e.yyx)-shape(p-e.yyx)));
  float inside=0.;
  for(int i=1;i<5;i++)inside+=step(shape(p+d/len*float(i)*.4),0.)*.4;
  float streak=soft3(vec3(turn(now*twist)*p.xy*.5,p.z*.18+now*flow*1.4)+seed*2.);
  float foam=smoothstep(.6,.86,streak+.2*sat(-p.z/max(tail,1.)))+.4*smoothstep(.55,.8,cell3(p*.7+vec3(0.,0.,now*flow)));
  vec3 world=normalize((modelMatrix*vec4(n,0.)).xyz);
  vec3 c=dyeWater(screenUV(),world,vW-eye,deep*(.5+inside),foam);
  gl_FragColor=vec4(c*gain,min(1.,gain)*sat((stop-t)*reach/.12)*.97);
}`

// Rasengan, spheres of light and black holes: everything is analytic, from
// where the ray enters and leaves a few rotating shells.
const orb = `
uniform float whirl,dark,arcs,rays5,shellMix;
float streaks(vec3 p,float k,float s){
  float lat=p.y,lon=atan(p.z,p.x);
  float a=lon+lat*2.6*whirl-now*s;
  vec3 q=vec3(cos(a)*.35,lat*k,sin(a)*.35)+seed+k*.17;
  float n=soft3(q)*.62+soft3(q*vec3(2.2,2.7,2.2))*.38;
  return smoothstep(.54,.8,n+.05)*(1.-pow(abs(lat),6.));
}
void main(){
  vec3 d=normalize(vL-vE);
  float b=dot(vE,d);
  vec3 near=vE-d*b;
  float h=length(near)*HALO;
  float reach=length(vW-eye),stop=sceneStop()*length(vL-vE);
  float soft=sat((stop+b+.35/HALO)*reach/length(vL-vE)/.3);
  if(soft<=0.||h>=HALO)discard;
  vec3 c=vec3(0.);float alpha=0.;
  vec3 view=normalize(vL-vE);
  for(int i=0;i<3;i++){
    float r=1.-.2*float(i),k=r*r-h*h;
    if(k<0.)continue;
    k=sqrt(k);
    float tilt=float(i)*2.1+now*(.7+.4*float(i));
    for(int j=0;j<2;j++){
      vec3 p=(near*HALO+d*(j==0?-k:k))/r;
      p.xy=turn(tilt)*p.xy;p.yz=turn(tilt*.7+1.)*p.yz;
      float s=streaks(p,1.6+float(i)*.7,(5.+3.*float(i))*whirl);
      float limb=pow(1.-k/r,1.5);
      c+=(mix(mid,hot,s*.55)*s*(j==0?.62:.3)+mid*limb*.4*shellMix)*(1.-.18*float(i));
    }
  }
  float core=exp(-h*h*5.5),spark=exp(-h*h*26.);
  float beat=.92+.08*sin(now*31.+seed*9.);
  vec3 light=c+hot*(core*.55+spark*1.6)*beat;
  if(dark>.5){
    float hole=1.-smoothstep(.62,.8,h);
    float ring=exp(-pow((h-.86)/.07,2.));
    alpha=hole;
    light=c*smoothstep(.55,.9,h)*.8+hot*ring*.9+mid*ring;
  }else alpha=.5*(1.-smoothstep(.7,1.,h))*shellMix;
  float edge=exp(-pow((h-.985)/.05,2.));
  light+=mid*edge*.7;
  float out2=max(h,1.);
  float halo=(1./(out2*out2)-1./(HALO*HALO))*smoothstep(.8,1.1,h);
  vec2 s=near.xy;
  float a=atan(dot(near,vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y)),dot(near,vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x)));
  float ray=soft3(vec3(cos(a)*.7,sin(a)*.7,now*.42+seed));
  halo*=mix(1.,.35+1.5*smoothstep(.45,.75,ray),rays5);
  light+=mix(mid,deep,sat((h-1.)/2.))*halo*.42;
  gl_FragColor=vec4(light*soft*gain,alpha*soft*cover*min(1.,gain));
}`

// A blade of energy between two points: closest approach of the view ray to
// the axis gives an even thickness from any angle. Local z spans the length.
const lance = `
uniform float reachZ,flow,knots,girth;
void main(){
  vec3 o=vE,d=normalize(vL-vE);
  float stop=sceneStop()*length(vL-vE);
  float a=dot(d.xy,d.xy),b=dot(o.xy,d.xy);
  float t=clamp(-b/max(a,1e-5),0.,stop);
  vec3 p=o+d*t;
  p.z=clamp(p.z,0.,reachZ);
  t=clamp(dot(vec3(0.,0.,p.z)-o,d),0.,stop);
  p=o+d*t;
  float z=clamp(p.z,0.,reachZ),r=length(vec3(p.xy,p.z-z));
  float u=z/max(reachZ,.01);
  float n=soft3(vec3(p.xy*.21,z*.11-now*flow)+seed),m=soft3(vec3(p.xy*.6,z*.34-now*flow*2.1)+seed*3.);
  float width=girth*(.62+.62*n)*(.75+.25*sin(z*knots-now*21.))*smoothstep(0.,.05,u+.02);
  float front=exp(-pow((reachZ-z)/(girth*2.4),2.));
  width*=1.+.9*front;
  float q=r/max(width,.001);
  float core=exp(-q*q*2.2),mantle=exp(-q*.9);
  float fil=smoothstep(.5,.78,m)*exp(-pow((q-1.1)/.75,2.));
  vec3 c=hot*(core*1.25+front*core)+mid*(mantle*.75+fil*1.3)+deep*exp(-q*.34)*.5;
  float bound=1.-smoothstep(3.4*girth,5.*girth,r);
  gl_FragColor=vec4(c*bound*gain,cover*sat(core*1.2)*bound*gain);
}`

// Transparent shells: shock fronts, barriers and domes.
const shell = `
uniform float weave,rim,fill,floorY,crack;
vec3 pattern(vec3 p,float r){
  float n=soft3(p*.8+seed+vec3(0.,now*.09,0.)),m=cell3(p*1.6+seed-vec3(0.,now*.12,0.));
  float a=atan(p.z,p.x),y=p.y;
  float lines=0.;
  if(weave>.5&&weave<1.5){
    vec2 g=vec2(a*3.82,y*3.4);g.x+=.5*mod(floor(g.y*1.1547),2.);
    vec2 c=vec2(1.,1.732),h=c*.5,s=vec2(a*3.82,y*4.8);
    vec2 u=mod(s,c)-h,v=mod(s-h,c)-h;
    vec2 k=dot(u,u)<dot(v,v)?u:v;
    float e=.5-max(abs(k.x),abs(dot(k,vec2(.5,.866))));
    lines=1.-smoothstep(.0,.05,e);
    lines*=.4+.9*smoothstep(.4,.7,n);
  }else if(weave>1.5&&weave<2.5){
    float s=sin(a*5.+y*7.-now*5.)*.5+.5;
    lines=smoothstep(.62,1.,s*.7+n*.5);
  }else if(weave>2.5)lines=smoothstep(.5,.72,m)*.6;
  return vec3(lines,n,m);
}
void main(){
  vec3 d=normalize(vL-vE);
  vec2 hit=ballHit(vE,d,.98);
  if(hit.y<0.)discard;
  float reach=length(vW-eye)/length(vL-vE),stop=sceneStop()*length(vL-vE);
  vec3 c=vec3(0.);float alpha=0.;
  for(int i=0;i<2;i++){
    float t=i==0?hit.y:hit.x;
    if(t<.0||t>stop)continue;
    vec3 p=vE+d*t;
    if(p.y<floorY)continue;
    vec3 n=p/.98;
    float f=pow(1.-abs(dot(n,d)),rim);
    vec3 w=pattern(n,1.);
    float touch=exp(-(stop-t)*reach*5.);
    float base=exp(-(p.y-floorY)*7.)*step(-.97,floorY);
    // The near side opens up when the camera stands close to the dome.
    float gone=smoothstep(crack-.12,crack+.05,w.z+.02)*(i==0?.75:smoothstep(1.6,6.,t*reach));
    c+=(mid*(f*(.45+.75*w.y)+fill*.12*w.y+w.x*.55)+hot*(f*f*.35+w.x*.12+touch*.4+base*.22))*gone;
    alpha+=(f*.25+fill*.2)*gone;
  }
  gl_FragColor=vec4(c*gain,min(alpha,.8)*cover*min(1.,gain));
}`

// A low tide: a flat sheet of water with a bed, a shore and a current. Local x
// and z are measured in its radius, y in its height, and z runs with the flow.
const tide = `
uniform mat4 modelMatrix;
uniform float wide,high,flood,front;
// The current runs away from the caster and turns around whoever stands inside.
vec2 drift(vec2 m){
  float r2=dot(m,m);
  return vec2(0.,1.15)*(1.-.8*exp(-r2*.8))+vec2(-m.y,m.x)*1.5/(.3+r2)*exp(-r2*.3);
}
// Water level. It sweeps in from the caster's side behind a small crest.
float level(vec2 m){
  float r=length(m)/wide,n=soft3(vec3(m*.24,seed+now*.03));
  float come=front*2.9-1.35-m.y/wide+(n-.5)*.5;
  float shore=1.02-r+(n-.5)*.42;
  float body=smoothstep(0.,.34,min(shore,come*.7));
  float crest=exp(-pow((come-.22)/.17,2.))*(1.-smoothstep(.75,1.,front));
  return body*flood*(.8+.36*crest);
}
// Two copies of the pattern take turns, so it can flow without ever stretching.
float flows(vec2 m,vec2 v,float size){
  float a=fract(now*.8+seed),b=fract(a+.5);
  float x=soft3(vec3((m-v*a*1.2)*size,seed+now*.1)),y=soft3(vec3((m-v*b*1.2)*size+vec2(.37,.61),seed+now*.1));
  return mix(x,y,abs(1.-2.*a));
}
float flecks(vec2 m,vec2 v,float size){
  float a=fract(now*.8+seed),b=fract(a+.5);
  float x=cell3(vec3((m-v*a*1.2)*size,seed+now*.06)),y=cell3(vec3((m-v*b*1.2)*size+vec2(.37,.61),seed+now*.06));
  return mix(x,y,abs(1.-2.*a));
}
float waves(vec2 m,vec2 v){
  float r=length(m);
  return (flows(m,v,.36)-.5)*.3+(flows(m,v,.95)-.5)*.09+.022*sin(r*15.-now*8.)*exp(-r*1.3)-.09*exp(-r*r*4.);
}
void main(){
  vec3 d=vL-vE;
  vec2 span=boxHit(vE,d,vec3(-1.3,0.,-1.3),vec3(1.3,1.3,1.3));
  float reach=length(vW-eye),stop=sceneStop(),leave=span.y;
  span=vec2(max(span.x,.03/reach),min(span.y,stop));
  if(span.y<=span.x)discard;
  // From inside the water there is no surface to look at.
  vec3 p=vE+d*span.x;
  if(p.y<level(p.xz*wide))discard;
  float t=span.x,low=t,dt=(span.y-span.x)/float(STEPS);bool wet=false;
  for(int i=0;i<STEPS;i++){
    low=t;t+=dt;p=vE+d*t;
    if(p.y<level(p.xz*wide)){wet=true;break;}
  }
  if(!wet)discard;
  for(int i=0;i<5;i++){
    float half_=(low+t)*.5;p=vE+d*half_;
    if(p.y<level(p.xz*wide))t=half_;else low=half_;
  }
  p=vE+d*t;
  vec2 m=p.xz*wide,v=drift(m),e=vec2(.07,0.);
  float h=level(m),w=waves(m,v);
  vec2 slope=vec2(waves(m+e.xy,v)-w,waves(m+e.yx,v)-w)/e.x*1.25+vec2(level(m+e.xy)-h,level(m+e.yx)-h)/e.x*high*.7;
  vec3 n=normalize(normalize(modelMatrix[0].xyz)*-slope.x+vec3(0.,1.,0.)+normalize(modelMatrix[2].xyz)*-slope.y);
  vec3 ray=(vW-eye)/reach;
  float gap=(min(stop,leave)-t)*reach;
  // What stands in the water is seen through it, bent, never what stands before it.
  vec2 uv=screenUV(),bend=vec2(dot(n,vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x)),n.z*.4+n.x*.2)*.028*sat(gap*3.);
  vec2 at=clamp(uv-bend,.002,.998);
  if(length(sceneAt(at)-eye)<t*reach)at=uv;
  vec3 under=min(texture2D(frame,at).rgb,2.);
  float grain=flows(m,v,2.3),fleck=flecks(m,v,.62);
  float fres=.03+.62*pow(1.-sat(-dot(n,ray)),4.);
  vec3 hv=normalize(normalize(vec3(-.6,.8,.35))-ray);
  float spec=pow(sat(dot(n,hv)),110.)*2.4+pow(sat(dot(n,hv)),18.)*.22;
  vec3 c=under*exp(-deep*(.1+gap*1.15));
  c+=ambient*vec3(.07,.34,.44)*(1.-exp(-gap*2.4))+mid*.035;
  c+=fres*(ambient*.85+mid*.12)+hot*spec*.12;
  // Foam: along the shore, around the legs, and in lines carried by the current.
  float touch=smoothstep(.3*grain+.06,.0,gap-.03);
  float lines=smoothstep(.56,.72,fleck)*smoothstep(.3,.62,grain)*.75;
  float eddy=smoothstep(.5,.64,flows(m,v,.8))*exp(-pow((length(m)-.62)/.3,2.))*.7;
  float come=front*2.9-1.35-m.y/wide;
  float crest=exp(-pow((come-.2)/.16,2.))*(1.-smoothstep(.75,1.,front))*smoothstep(.35,.6,grain+.15);
  float foam=sat(touch*.9+lines+eddy+crest);
  c=mix(c,ambient*(1.15+.35*n.y)*(.8+.4*grain)+hot*.012,foam*.88);
  float a=smoothstep(0.,.09,h)*sat(gap/.02)*min(1.,gain);
  gl_FragColor=vec4(c*a,a);
}`

const forms = {
  comet: { src: comet + march('boxHit(vE,d,vec3(-1.5,-1.5,-6.5),vec3(1.5))', '.3'), steps: 26, box: 'tail' },
  blast: { src: blast + march('ballHit(vE,d,1.08)', '.45'), steps: 34, box: 'ball' },
  plume: { src: plume + march('boxHit(vE,d,vec3(-1.2,-1.,-1.2),vec3(1.2,1.,1.2))', '.6'), steps: 22, box: 'tower' },
  twister: { src: twister + march('boxHit(vE,d,vec3(-1.1,-1.,-1.1),vec3(1.1,1.,1.1))', '.4'), steps: 30, box: 'tower' },
  liquid: { src: waterBody + liquid, steps: 22, box: 'tail' },
  orb: { src: '#define HALO 4.\n' + orb, steps: 1, box: 'ball' },
  lance: { src: lance, steps: 1, box: 'bar' },
  shell: { src: shell, steps: 1, box: 'ball' },
  tide: { src: tide, steps: 14, box: 'slab' },
}
const defaults = {
  tail: 0, flow: 0.6, twist: 0, grain: 1, ragged: 0.9, swell: 7, smokey: 1, rise: 1, cooling: 0.5, lean: 0,
  speed: 9, flare: 1.3, whirl: 1, dark: 0, arcs: 0, rays5: 0, shellMix: 1, reachZ: 1, knots: 0, girth: 0.2,
  weave: 0, rim: 2.6, fill: 0, floorY: -2, crack: 0, wide: 1, high: 1, flood: 1, front: 1,
}

function bodies() {
  const bar = new T.BoxGeometry(1, 1, 1)
  bar.translate(0, 0, 0.5)
  const tail = new T.BoxGeometry(3, 3, 8)
  tail.translate(0, 0, -2.5)
  const slab = new T.BoxGeometry(2.6, 1.3, 2.6)
  slab.translate(0, 0.65, 0)
  return {
    tail,
    bar,
    slab,
    ball: new T.IcosahedronGeometry(1.14, 2),
    tower: new T.BoxGeometry(2.4, 2, 2.4),
  }
}

export function volumes(air) {
  const shapes = bodies(),
    spare = {},
    programs = {}
  function build(form) {
    const f = forms[form]
    const u = { ...air.shared }
    for (const k of ['deep', 'mid', 'hot', 'soot']) u[k] = { value: new T.Vector3() }
    for (const [k, v] of Object.entries({ age: 0, life: 1, seed: 0, cover: 1, gain: 1, ...defaults }))
      u[k] = { value: v }
    const mat = new T.ShaderMaterial({
      name: 'craft/' + form,
      uniforms: u,
      vertexShader: volumeVert,
      fragmentShader: head + rays + f.src,
      defines: { STEPS: air.mobile ? Math.ceil(f.steps * 0.55) : f.steps, ...(f.box === 'bar' ? { BAR: 1 } : {}) },
      side: T.BackSide,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      // Premultiplied: alpha hides what stands behind, colour is added.
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      blendSrcAlpha: T.OneFactor,
      blendDstAlpha: T.OneMinusSrcAlphaFactor,
    })
    const mesh = new T.Mesh(shapes[f.box], mat)
    mesh.name = 'craft/' + form
    mesh.frustumCulled = false
    mesh.userData.form = form
    return mesh
  }
  function take(form, palette, options = {}, order = 2) {
    const mesh = (spare[form] ??= []).pop() || build(form)
    const u = mesh.material.uniforms
    for (const k in defaults) u[k].value = options[k] ?? defaults[k]
    for (const k of ['deep', 'mid', 'hot', 'soot']) u[k].value.fromArray(options[k] ?? palette[k])
    u.age.value = 0
    u.life.value = options.life ?? 1
    u.seed.value = options.seed ?? 0
    u.cover.value = options.cover ?? 1
    u.gain.value = 1
    mesh.renderOrder = order
    mesh.position.set(0, 0, 0)
    mesh.quaternion.identity()
    mesh.scale.setScalar(1)
    mesh.visible = true
    air.scene.add(mesh)
    return mesh
  }
  function give(mesh) {
    mesh.removeFromParent()
    spare[mesh.userData.form].push(mesh)
  }
  // Leave one of each in the scene while the programs are compiled.
  function prime() {
    const all = Object.keys(forms).map((form) => take(form, { deep: [0, 0, 0], mid: [0, 0, 0], hot: [0, 0, 0], soot: [0, 0, 0] }))
    return () => all.forEach(give)
  }
  return { take, give, prime, programs }
}
