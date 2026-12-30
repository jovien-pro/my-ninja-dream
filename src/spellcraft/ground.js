import * as T from 'three'
import { head } from './glsl.js'
import { over } from './blend.js'

// Projected from the depth of the scene, so a circle drapes over paving,
// steps, walls and the crater the blow has just opened, never over people.
export const CRACKS = 0, SCORCH = 1, SEAL = 2, FROST = 3, WET = 4, RING = 5, SHADE = 6, WEB = 7, GALE = 8, BLOOM = 9
const vert = `
varying vec3 vW;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`
const frag = head + `
varying vec3 vW;
uniform mat4 toLocal;
uniform vec3 deep,mid,hot,axisY;
uniform float age,life,seed,kind,gain,cover,pace,detail,radius,high;
float web(vec2 p,out float id){
  vec2 n=floor(p),f=fract(p),mr=vec2(0.),mg=vec2(0.);float best=9.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 g=vec2(float(i),float(j)),r=g+h22(n+g)-f;float d=dot(r,r);
    if(d<best){best=d;mr=r;mg=g;}
  }
  id=h2(n+mg);
  float e=9.;
  for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
    vec2 g=mg+vec2(float(i),float(j)),r=g+h22(n+g)-f;
    if(dot(mr-r,mr-r)>.0001)e=min(e,dot(.5*(mr+r),normalize(r-mr)));
  }
  return e;
}
float line(float d,float w,float px){return 1.-smoothstep(w-px,w+px,abs(d));}
// Brush characters: a few bold strokes picked on a small grid, one per cell.
float glyph(vec2 p,float id,float px){
  if(abs(p.x)>.5||abs(p.y)>.5)return 0.;
  float v=0.;
  for(int i=0;i<4;i++){
    float k=id*17.3+float(i)*3.71;
    float y=(floor(h1(k)*4.)-1.5)*.24,x=(floor(h1(k+.9)*3.)-1.)*.27;
    float l=.2+.2*h1(k+2.);
    if(h1(k+5.)<.55)v=max(v,line(p.y-y-.05*p.x,.052,px)*step(abs(p.x-x*.3),l+.1));
    else v=max(v,line(p.x-x-.1*(p.y),.05,px)*step(abs(p.y-y*.3),l+.08));
  }
  float hook=line(length(p-vec2(.12,-.1))-.2,.045,px)*step(.0,p.x-p.y*.4)*step(.5,h1(id*31.));
  return max(v,hook);
}
void main(){
  vec2 uv=screenUV();
  if(texture2D(depthTex,uv).r>=.99999)discard;
  // Marks belong to the street, not to the coats of the people on it. Mist
  // drawn over someone raises this value a little, never back to one.
  if(texture2D(frame,uv).a<.96)discard;
  vec3 s=sceneAt(uv);
  vec3 p=(toLocal*vec4(s,1.)).xyz;
  if(max(abs(p.x),max(abs(p.y),abs(p.z)))>1.)discard;
  vec3 fx=dFdx(s),fy=dFdy(s),n=cross(fx,fy);
  float facing=abs(dot(n,axisY))/max(length(n),1e-7);
  facing=mix(1.,smoothstep(.18,.5,facing),step(1e-7,length(n)));
  vec2 q=p.xz;
  float r=length(q),a=atan(q.y,q.x),x=sat(age/life);
  // Hug the paving: ledges and shutters above it stay clean.
  float band=(1.-smoothstep(.55,1.,abs(p.y)))*(1.-smoothstep(.22,.6,p.y*high))*facing;
  float px=max(length(fx),length(fy))/radius;
  vec3 c=vec3(0.);float alpha=0.;
  if(kind<.5){
    // Molten cracks. They open from the centre and close as they cool.
    float id,front=(1.-exp(-age*pace*2.4))*1.08;
    vec2 w=q+(vec2(soft3(vec3(q*.9,seed)),soft3(vec3(q*.9,seed+.5)))-.5)*.22;
    float e=web(w*detail+seed*7.,id);
    float e2=web(w*detail*2.3+seed*3.,id)*.6;
    float star=abs(fract(a/tau*7.+(soft3(vec3(q*1.4,seed+.3))-.5)*1.1)-.5)*r*1.3;
    float open=(1.-r)*(1.-r*.4)*smoothstep(0.,.1,front-r)*(1.-smoothstep(.25,1.,x)*.85);
    float d=min(min(e,star+.015),e2+.05*r+.02);
    float t=.075*open;
    float inner=1.-smoothstep(t*.5-px,t*.5+px*1.5,d);
    float glow=exp(-d/(.045+.05*open))*open;
    float cool=1.-smoothstep(.1,.95,x);
    float pulse=.82+.18*sin(now*5.+r*9.+seed*9.);
    c=(hot*inner*cool*cool+mid*(inner*.8+glow*.95)*pulse+deep*glow*.8)*cool*step(.004,open);
    alpha=.8*inner*step(.004,open)*(1.-smoothstep(.82,1.,x))+.38*exp(-r*r*5.)*(1.-smoothstep(.6,1.,x));
  }else if(kind<1.5){
    float m=cell3(vec3(q*.8,seed))*.6+soft3(vec3(q*2.4,seed))*.4;
    float edge=smoothstep(.98,.2,r+(m-.5)*.7);
    float dark=edge*(.55+.5*m)*(1.-smoothstep(.55,1.,x));
    float burn=smoothstep(.12,.0,abs(r+(m-.5)*.7-.2-.6*smoothstep(0.,.5,x)))*(1.-smoothstep(.1,.8,x));
    float coal=smoothstep(.62,.86,cell3(vec3(q*2.6,seed+now*.03)))*edge*(1.-smoothstep(.15,.85,x));
    c=mid*(burn*.32+coal*.55)+deep*coal*.6;alpha=dark*.86;
  }else if(kind<2.5){
    // Sealing circle: two bands of characters, spokes and a turning heart.
    float open=1.-exp(-age*pace*3.),shut=1.-smoothstep(.7,1.,x);
    float ink=0.;
    q=turn(now*.18*(seed>.5?1.:-1.))*q;a=atan(q.y,q.x);
    ink=max(ink,line(r-.95,.009,px));ink=max(ink,line(r-.915,.004,px));
    ink=max(ink,line(r-.7,.006,px));ink=max(ink,line(r-.41,.008,px));
    float N=detail*6.,k=a/tau*N,cell=floor(k);
    float w=tau*.81/N;
    ink=max(ink,glyph(vec2((fract(k)-.5)*1.25,(r-.81)/w*1.02),cell+seed*50.,px/w*1.4)*step(r,.91)*step(.71,r));
    vec2 back=turn(-now*.5)*q;float a2=atan(back.y,back.x);
    float M=floor(N*.5),k2=a2/tau*M,w2=tau*.55/M;
    ink=max(ink,glyph(vec2((fract(k2)-.5)*1.3,(r-.555)/w2),floor(k2)+seed*90.+7.,px/w2*1.4)*step(r,.69)*step(.42,r)*.9);
    float s8=abs(fract(a/tau*8.+.5)-.5)*tau/8.*r;
    ink=max(ink,line(s8,.006,px)*step(.41,r)*step(r,.7)*.55);
    float swirl=abs(fract((a2+log(max(r,.02))*2.9)/tau*3.)-.5)*r*2.1;
    ink=max(ink,line(swirl-.02,.03*smoothstep(.02,.3,r)+.004,px*2.)*step(r,.36)*.9);
    float show=smoothstep(open*1.15,open*1.15-.12,r)*shut;
    float brush=.72+.5*soft3(vec3(q*5.,seed));
    float glow=(exp(-abs(r-.93)*16.)*.5+exp(-abs(r-.41)*14.)*.34+.1*exp(-r*2.))*show;
    float wave=exp(-pow((r-fract(age*.9)*1.1)/.06,2.));
    c=(hot*ink*.42+mid*(ink*1.25*brush+glow*.55+wave*.2*show))*show;
    alpha=(ink*.55+.2*(1.-smoothstep(.9,.96,r)))*show*cover;
  }else if(kind<3.5){
    float front=(1.-exp(-age*pace*2.))*1.05,id;
    vec2 w=q*(1.+.25*(soft3(vec3(q*1.2,seed))-.5));
    float e=web(w*detail+seed*4.,id),e2=web(turn(id*6.)*w*detail*2.9,id);
    float fern=abs(fract(a/tau*13.+.35*sin(r*17.+seed*9.)+soft3(vec3(q*2.,seed))*.6)-.5)*2.;
    float feather=smoothstep(.2,.0,fern*r)+.6*smoothstep(.09,.0,e)+.35*smoothstep(.07,0.,e2);
    float m=soft3(vec3(q*1.7,seed));
    float edge=smoothstep(0.,.16,front-r-(m-.5)*.3)*smoothstep(1.,.72,r+(m-.5)*.3);
    float gone=1.-smoothstep(.62,1.,x+(m-.5)*.3);
    float glint=pow(h2(floor(q*radius*22.)),26.)*(.5+.5*sin(now*4.+h2(floor(q*radius*22.)+3.)*40.));
    float lead=exp(-pow((front-r)/.07,2.))*(1.-smoothstep(0.,.35,x));
    c=(mid*(.09+.17*feather+.5*lead)+hot*(feather*.045+glint*.5)+ambient*vec3(.6,.82,1.)*(.34+.5*feather))*edge*gone;
    alpha=(.5+.35*feather)*edge*gone;
  }else if(kind<4.5){
    float front=(1.-exp(-age*pace*2.6)),m=soft3(vec3(q*1.3,seed));
    float edge=smoothstep(0.,.05,front-r-(m-.5)*.34)*(1.-smoothstep(.55,1.,x+(m-.5)*.25));
    vec2 f=q*radius;
    float h=soft3(vec3(f*.31,now*.12)),hx=soft3(vec3(f*.31+vec2(.02,0.),now*.12))-h,hy=soft3(vec3(f*.31+vec2(0.,.02),now*.12))-h;
    float rings=sin((r-age*.55)*34.)*exp(-r*2.4)*exp(-age*1.5);
    vec3 nn=normalize(axisY+vec3(hx,0.,hy)*2.6+vec3(q.x,0.,q.y)*rings*.35);
    vec3 v=normalize(s-eye),hv=normalize(normalize(vec3(-.6,.8,.35))-v);
    float spec=pow(sat(dot(nn,hv)),120.)*3.,fres=.05+.8*pow(1.-sat(-dot(nn,v)),4.);
    float foam=smoothstep(.07,.0,abs(front-r-(m-.5)*.34-.02))*(1.-smoothstep(0.,.3,x))+smoothstep(.72,.9,cell3(vec3(f*.35,now*.05)))*exp(-age*1.2);
    vec3 under=texture2D(frame,clamp(uv+nn.xz*.02,.001,.999)).rgb;
    c=(min(under,2.)*exp(-deep*.9)*.62+fres*(ambient*.8+mid*.3)+hot*spec*.3+hot*foam*.1)*edge;
    alpha=edge*.94;
  }else if(kind<5.5){
    // Pressure front along the ground, with torn dust streaks behind it.
    float front=(1.-exp(-age*pace*2.2));
    float m=soft3(vec3(cos(a)*1.6,sin(a)*1.6,seed+age*.2)),st=soft3(vec3(cos(a)*7.,sin(a)*7.,seed+r*.12));
    float d=front*(.86+.12*m)-r;
    float ring=exp(-pow(d/.026,2.))+.5*exp(-pow((d-.05)/.05,2.));
    float tail=smoothstep(0.,.02,d)*exp(-max(d,0.)*5.5)*smoothstep(.42,.72,st);
    float fade=(1.-x)*(1.-x);
    c=(hot*ring*.42+mid*(ring+tail*.85))*fade;alpha=(tail*.3+ring*.15)*fade*cover;
  }else if(kind<6.5){
    // Living shadow: ink that spreads in fingers, edged with a cold light.
    float front=(1.-exp(-age*pace*2.)),shut=1.-smoothstep(.74,1.,x);
    float m=soft3(vec3(cos(a)*1.1,sin(a)*1.1,seed+now*.16))*.6+soft3(vec3(q*1.7,seed-now*.1))*.4;
    float arm=.5+.5*sin(a*9.+6.*soft3(vec3(q,seed+now*.05))+now*.7);
    float lim=front*shut*(.5+.62*m*(.5+.7*arm));
    float d=lim-r;
    float body=smoothstep(0.,.035,d);
    float rim=exp(-pow((d-.012)/.022,2.));
    float veins=smoothstep(.62,.78,soft3(vec3(q*2.6,seed+now*.22)))*body;
    c=mid*(rim*.7+veins*.22)+hot*rim*.1;alpha=body*.95;
  }else if(kind<7.5){
    float beat=floor(now*19.),v=0.,g=0.;
    for(int i=0;i<9;i++){
      float k=float(i),b=h1(k+beat*.37+seed*9.)*tau;
      float len=.45+.55*h1(k*3.1+beat);
      float w=b+(soft3(vec3(r*1.7,k*.31,beat*.137+seed))-.5)*3.1+(soft3(vec3(r*6.,k*.7,beat*.31))-.5)*.9;
      float d=abs(atan(sin(a-w),cos(a-w)))*r;
      float on=step(r,len)*(1.-r*.6);
      v+=(1.-smoothstep(.004,.011+px,d))*on;g+=exp(-d*34.)*on;
    }
    float fade=1.-smoothstep(.35,1.,x);
    c=(hot*v*.8+mid*(v*.6+g*.42)+deep*exp(-r*3.)*.8)*fade;
  }else if(kind<8.5){
    float front=1.-exp(-age*pace*2.2),sp=a+log(max(r,.03))*2.3-now*9.*(seed>.5?1.:-1.);
    float st=soft3(vec3(cos(sp)*.9,sin(sp)*.9,r*1.7+seed))*.6+soft3(vec3(cos(sp)*2.7,sin(sp)*2.7,r*3.+seed))*.4;
    float m=smoothstep(.5,.72,st)*smoothstep(front,front-.2,r)*smoothstep(.05,.3,r)*(1.-smoothstep(.5,1.,x));
    c=(mid*m*.42+hot*m*m*.12)*(1.-r*.5);alpha=m*.22*cover;
  }else{
    float front=1.-exp(-age*pace*1.6),shut=1.-smoothstep(.6,1.,x);
    float lobes=abs(sin(a*4.+now*.3)),petal=smoothstep(.05,.0,abs(r-(.34+.3*lobes)*front));
    float ring=exp(-pow((r-.93*front)/.02,2.))+exp(-pow((r-.24*front)/.018,2.));
    c=(mid*(petal*.8+ring+.16*exp(-r*r*3.))+hot*(petal+ring)*.2)*shut;
  }
  gl_FragColor=vec4(c*band*gain,sat(alpha*band)*min(1.,gain));
}`

export function ground(air) {
  const box = new T.BoxGeometry(2, 2, 2),
    spare = [],
    up = new T.Vector3(0, 1, 0)
  function build() {
    const u = { ...air.shared, toLocal: { value: new T.Matrix4() }, axisY: { value: new T.Vector3(0, 1, 0) } }
    for (const k of ['deep', 'mid', 'hot']) u[k] = { value: new T.Vector3() }
    for (const k of ['age', 'life', 'seed', 'kind', 'gain', 'cover', 'pace', 'detail', 'radius', 'high']) u[k] = { value: 1 }
    const mesh = new T.Mesh(
      box,
      new T.ShaderMaterial({ name: 'craft/ground', uniforms: u, vertexShader: vert, fragmentShader: frag, side: T.BackSide, ...over }),
    )
    mesh.name = 'craft/ground'
    mesh.frustumCulled = false
    mesh.onBeforeRender = () => {
      u.toLocal.value.copy(mesh.matrixWorld).invert()
      mesh.material.uniformsNeedUpdate = true
    }
    return mesh
  }
  function take(kind, palette, q, radius, options = {}) {
    const mesh = spare.pop() || build()
    const u = mesh.material.uniforms
    for (const k of ['deep', 'mid', 'hot']) u[k].value.fromArray(options[k] ?? palette[k])
    u.kind.value = kind
    u.age.value = 0
    u.life.value = options.life ?? 2
    u.seed.value = options.seed ?? 0
    u.gain.value = 1
    u.cover.value = options.cover ?? 1
    u.pace.value = options.pace ?? 1
    u.detail.value = options.detail ?? 4
    u.radius.value = radius
    u.axisY.value.copy(options.normal || up)
    mesh.quaternion.setFromUnitVectors(up, u.axisY.value)
    mesh.scale.set(radius, options.depth ?? Math.max(0.7, radius * 0.45), radius)
    u.high.value = mesh.scale.y
    mesh.position.copy(q)
    mesh.renderOrder = kind === SCORCH || kind === WET || kind === SHADE ? 0 : 1
    air.scene.add(mesh)
    return mesh
  }
  function give(mesh) {
    mesh.removeFromParent()
    spare.push(mesh)
  }
  function prime() {
    const m = take(0, { deep: [0, 0, 0], mid: [0, 0, 0], hot: [0, 0, 0] }, up, 1)
    return () => give(m)
  }
  return { take, give, prime }
}
