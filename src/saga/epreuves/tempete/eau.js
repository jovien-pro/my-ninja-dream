import * as T from 'three'

// Water, rain, darkness and lightning, drawn for this trial only. Everything is
// in metres from the middle of the scene: world coordinates run into the
// hundreds of thousands, too much for the 32 bits of a buffer.
const swell = /* glsl */ `
float swell(vec2 q,float t){
  return .075*sin(q.x*.83+q.y*.31-t*1.9)+.052*sin(q.y*1.21-q.x*.57-t*2.6)+.026*sin(q.x*2.7+q.y*2.1-t*4.1);
}`
const noise = /* glsl */ `
float hash21(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float value(vec2 p){
  vec2 b=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash21(b),hash21(b+vec2(1.,0.)),f.x),mix(hash21(b+vec2(0.,1.)),hash21(b+vec2(1.,1.)),f.x),f.y);
}`

// Splinters of blue glass lying in the sand: one in three cells, each with its
// own angle, bright for the moment when it faces the eye.
const glass = /* glsl */ `
vec4 splinters(vec2 q,vec3 eye,float t){
  vec2 home=floor(q),p=fract(q)-.5;
  float seed=hash21(home),a=seed*41.;
  p-=.3*(vec2(fract(seed*17.3),fract(seed*31.7))-.5);
  p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
  float d=max(abs(p.x)*2.1+p.y*.8,-p.y*1.5)-.10-.09*fract(seed*7.1);
  float shape=(1.-smoothstep(-.012,.012,d))*step(.66,seed);
  float face=.5+.5*sin(a*3.+eye.x*13.+eye.z*11.+t*(.9+seed));
  float glint=pow(face,22.);
  vec3 c=mix(vec3(.05,.26,.42),vec3(.16,.56,.72),fract(seed*5.3)+.4*p.y)+vec3(1.6,2.7,3.2)*glint;
  return vec4(c,shape);
}`

// One sheet over every street in reach, following their slope. `grid` is bedOf().
export function sheet(parent, grid, shared, sand = false) {
  const { n, half, cell, height, edge } = grid
  const id = new Int32Array(n * n).fill(-1), position = [], shore = [], flow = [], index = []
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const y = height(i, j)
    if (Number.isNaN(y)) continue
    id[j * n + i] = position.length / 3
    position.push((i - half) * cell, y, (j - half) * cell)
    shore.push(edge(i, j))
    // Downhill, or along the wind on flat ground.
    const near = (a, b) => { const v = height(i + a, j + b); return Number.isNaN(v) ? y : v }
    const dx = near(-1, 0) - near(1, 0), dz = near(0, -1) - near(0, 1), l = Math.hypot(dx, dz)
    flow.push(l > 0.06 ? dx / l : 0.8, l > 0.06 ? dz / l : 0.6, Math.min(1, l / 1.6))
  }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = id[j * n + i], b = id[j * n + i + 1], c = id[(j + 1) * n + i], d = id[(j + 1) * n + i + 1]
    if (a >= 0 && b >= 0 && c >= 0) index.push(a, c, b)
    if (b >= 0 && c >= 0 && d >= 0) index.push(b, c, d)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('shore', new T.Float32BufferAttribute(shore, 1))
  g.setAttribute('flow', new T.Float32BufferAttribute(flow, 3))
  g.setIndex(index)
  const mesh = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false,
    vertexShader: swell + /* glsl */ `
      uniform float clock,level;
      attribute float shore;
      attribute vec3 flow;
      varying vec3 at,world,current;
      varying float bank;
      void main(){
        at=position;
        at.y+=level+swell(position.xz,clock)*smoothstep(.02,.5,level);
        bank=shore;
        current=flow;
        vec4 w=modelMatrix*vec4(at,1.);
        world=w.xyz;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    // Sand rises and falls with the very same swell, but it is dry: no rings, no
    // reflection, ripples like those of a dune, and glass.
    fragmentShader: sand ? swell + noise + glass + /* glsl */ `
      uniform float clock,level,flash,rough;
      uniform vec3 wader;
      varying vec3 at,world,current;
      varying float bank;
      float dune(vec2 q,vec2 way){
        float along=dot(q,way),bend=value(q*.55)*2.6;
        float r=.5+.5*sin(along*7.5+bend*2.2);
        return r*r*(3.-2.*r)*.62+value(q*2.1)*.38;
      }
      void main(){
        vec2 way=normalize(current.xy+vec2(.0001,0.)),run=way*(1.1+2.4*current.z);
        float t=clock*.42,a=fract(t),b=fract(t+.5),k=abs(a*2.-1.);
        vec2 q=at.xz,qa=q-run*a*1.8,qb=q-run*b*1.8+7.3;
        float e=.09,h=mix(dune(qa,way),dune(qb,way),k);
        float hx=mix(dune(qa+vec2(e,0.),way),dune(qb+vec2(e,0.),way),k),hz=mix(dune(qa+vec2(0.,e),way),dune(qb+vec2(0.,e),way),k);
        vec3 n=normalize(vec3((h-hx)*.55+swell(q-vec2(e,0.),clock)-swell(q+vec2(e,0.),clock),2.*e,(h-hz)*.55+swell(q-vec2(0.,e),clock)-swell(q+vec2(0.,e),clock)));
        vec3 eye=normalize(cameraPosition-world);
        float sun=clamp(dot(n,normalize(vec3(.45,.62,-.38))),0.,1.);
        float grain=hash21(floor(q*46.-run*clock*9.));
        // Dust that runs along the crests before they move.
        float smoke=value(vec2(dot(q,way)*.7-clock*(3.+5.*rough),dot(q,vec2(-way.y,way.x))*2.6));
        vec3 c=mix(vec3(.205,.118,.050),vec3(.560,.375,.190),sun*.72+h*.28);
        c*=.86+.28*grain;
        float wake=1.-smoothstep(.4,1.5,distance(wader.xz,q)+.9*abs(h-.5));
        float drift=1.-smoothstep(.3,2.4,bank+.8*h);
        c=mix(c,vec3(.720,.520,.300),.55*smoothstep(.52,.9,smoke+.2*rough)+.34*wake*step(wader.y,at.y+1.2)+.22*drift);
        vec4 ga=splinters(qa*1.55,eye,clock),gb=splinters(qb*1.55+3.1,eye,clock);
        c=mix(c,ga.rgb,ga.a*(1.-k)*.95);
        c=mix(c,gb.rgb,gb.a*k*.95);
        c+=flash*vec3(.62,.52,.40)*(.25+.5*sun);
        gl_FragColor=vec4(c,smoothstep(0.,.10,level));
      }` : swell + noise + /* glsl */ `
      uniform float clock,level,flash,rough,silt;
      uniform vec3 wader;
      varying vec3 at,world,current;
      varying float bank;
      // Foam is a web of threads, never a sheet: a flood that is white all over
      // looks like snow.
      float web(vec2 q){
        float a=1.-abs(2.*value(q*1.15)-1.),b=1.-abs(2.*value(q*2.6+17.)-1.);
        return max(smoothstep(.80,.98,a)*smoothstep(.30,.80,b),.75*smoothstep(.90,1.,b)*smoothstep(.45,.9,a));
      }
      void main(){
        // Two copies of the foam slide along the stream and take turns, so
        // that it never tears where the streets bend.
        vec2 way=normalize(current.xy+vec2(.0001,0.))*(1.1+2.4*current.z);
        float t=clock*.55,a=fract(t),b=fract(t+.5),k=abs(a*2.-1.);
        vec2 q=at.xz,qa=q-way*a*1.8,qb=q-way*b*1.8+7.3;
        float bubbles=mix(value(qa*1.35)*.62+value(qa*3.7)*.38,value(qb*1.35)*.62+value(qb*3.7)*.38,k);
        // Ripples: two crossed grids of small waves, on top of the swell.
        float e=.12;
        vec2 r1=q*2.3+vec2(clock*.9,-clock*.6),r2=q*3.9+vec2(-clock*1.1,clock*.8);
        vec2 fine=vec2(value(r1+vec2(.3,0.))-value(r1-vec2(.3,0.))+.6*(value(r2+vec2(.3,0.))-value(r2-vec2(.3,0.))),
                       value(r1+vec2(0.,.3))-value(r1-vec2(0.,.3))+.6*(value(r2+vec2(0.,.3))-value(r2-vec2(0.,.3))));
        vec3 n=normalize(vec3(swell(q-vec2(e,0.),clock)-swell(q+vec2(e,0.),clock)-fine.x*.055,2.*e,
                              swell(q-vec2(0.,e),clock)-swell(q+vec2(0.,e),clock)-fine.y*.055));
        // Rings of the drops
        vec2 tile=q*1.7,home=floor(tile);
        float seed=hash21(home),age=fract(clock*1.6+seed*7.);
        float ring=length(fract(tile)-.5-.22*(vec2(seed,fract(seed*17.))-.5));
        float drop=(1.-smoothstep(0.,.05,abs(ring-age*.42)))*(1.-age)*step(.35,seed);
        vec3 eye=normalize(cameraPosition-world);
        float fres=.05+.95*pow(1.-clamp(dot(n,eye),0.,1.),4.);
        vec3 body=mix(vec3(.018,.058,.066),vec3(.046,.128,.126),smoothstep(.25,.8,bubbles));
        body=mix(body,mix(vec3(.170,.104,.044),vec3(.300,.200,.098),bubbles),silt);
        // What the water gives back: a heavy sky, and the lit windows as long
        // warm streaks that break on the ripples.
        vec3 back=reflect(-eye,n);
        back.y=abs(back.y);
        vec3 sky=mix(vec3(.105,.135,.160),vec3(.265,.325,.370),smoothstep(.04,.62,back.y));
        float turned=atan(back.x,back.z)*11.;
        float lamp=smoothstep(.70,.93,value(vec2(turned,3.)))*smoothstep(.46,.10,back.y)*smoothstep(.02,.09,back.y);
        sky+=vec3(.62,.33,.10)*lamp;
        sky=mix(sky,vec3(.420,.315,.190),silt*.55);
        vec3 c=mix(body,sky,clamp(fres*1.35,0.,.86))+vec3(.12,.15,.16)*drop;
        float wake=(1.-smoothstep(.35,1.25,distance(wader.xz,at.xz)+.9*abs(bubbles-.5)))*step(wader.y,at.y+1.2);
        float threads=mix(web(qa),web(qb),k),rush=.30+.35*rough+.9*current.z;
        float edge=(1.-smoothstep(.10,.75,bank+.55*bubbles))*(.45+.55*sin(clock*1.7+q.x*1.3+q.y*1.1)*.5+.25);
        float foam=clamp(threads*rush+.75*edge*smoothstep(.35,.7,bubbles)+wake*smoothstep(.40,.66,bubbles)+smoothstep(.62,.9,bubbles)*current.z*.8,0.,1.);
        vec3 white=mix(vec3(.40,.50,.52),vec3(.74,.84,.85),bubbles);
        white=mix(white,vec3(.66,.54,.36),silt*.85);
        c=mix(c,white,foam*.82);
        c+=flash*(vec3(.46,.56,.80)*(.18+fres)+.3*foam);
        gl_FragColor=vec4(c,smoothstep(0.,.16,level)*(.86+.12*foam));
      }`,
  }))
  mesh.frustumCulled = false
  mesh.renderOrder = -1
  parent.add(mesh)
  return mesh
}

// Rain that follows the hero and leans with the wind.
export function shower(parent, shared, drops = 1500) {
  const lines = new Float32Array(drops * 6)
  for (let i = 0; i < drops; i++) lines.set([i + 1, 0, 0, i + 1, 1, 0], i * 6)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(lines, 3))
  const mesh = new T.LineSegments(g, new T.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      uniform vec3 wader;
      uniform vec2 gale;
      uniform float clock,flash;
      varying float mist;
      void main(){
        float i=position.x;
        vec3 size=vec3(28.,16.,28.);
        vec3 start=fract(vec3(.68731,.314159,.87257)*i)*size;
        vec3 fall=vec3(gale.x,-20.,gale.y);
        // The slant only moves the streak: a changing wind must not make the
        // whole curtain jump.
        vec3 p=mod(start+vec3(0.,-20.*clock,0.)-wader,size)+wader-size*.5;
        p+=fall*(.02+.014*fract(i*.618))*position.y+vec3(gale.x,0.,gale.y)*(p.y-wader.y)*-.05;
        vec4 view=modelViewMatrix*vec4(p,1.);
        mist=smoothstep(1.5,4.,-view.z)*(1.-smoothstep(9.,15.,-view.z))*(.05+.30*position.y)*(1.+2.*flash);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader: /* glsl */ `
      uniform float silt;
      varying float mist;
      void main(){gl_FragColor=vec4(mix(vec3(.70,.83,1.),vec3(.95,.74,.42),silt),min(1.,mist));}`,
  }))
  mesh.frustumCulled = false
  mesh.renderOrder = 2
  parent.add(mesh)
  return mesh
}

// What replaces the rain in the desert: sand streaming level with the ground, and
// one grain in twelve is glass. `carried` is how far the wind has come, summed by
// the caller: the curtain turns with it and never jumps.
export function grit(parent, shared, grains = 1700) {
  const lines = new Float32Array(grains * 6)
  for (let i = 0; i < grains; i++) lines.set([i + 1, 0, 0, i + 1, 1, 0], i * 6)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(lines, 3))
  const mesh = new T.LineSegments(g, new T.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      uniform vec3 wader;
      uniform vec2 gale,carried;
      uniform float clock,flash;
      varying vec4 tint;
      void main(){
        float i=position.x,own=fract(i*.618034),blue=step(.917,fract(i*.7548777));
        vec3 size=vec3(26.,7.,26.);
        vec3 start=fract(vec3(.68731,.314159,.87257)*i)*size;
        // Low grains are slower: friction, and a real sense of depth.
        vec3 p=start+vec3(carried.x,-.7*clock,carried.y)*(1.+.25*step(.5,own));
        p=mod(p-wader,size)+wader-vec3(size.x*.5,.4,size.z*.5);
        p.y+=.22*sin(clock*2.1+i)+.1*own;
        p+=vec3(gale.x,.4*sin(i),gale.y)*(.018+.03*own)*(1.-.75*blue)*position.y;
        vec4 view=modelViewMatrix*vec4(p,1.);
        float seen=smoothstep(1.2,3.6,-view.z)*(1.-smoothstep(8.,13.,-view.z));
        float glint=pow(.5+.5*sin(clock*(5.+4.*own)+i*2.4),10.);
        tint=mix(vec4(.92,.68,.38,seen*(.10+.26*position.y)*(1.+flash)),vec4(vec3(.35,1.5,2.1)*(.35+2.*glint),seen*(.25+.7*glint)),blue);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader: /* glsl */ `
      varying vec4 tint;
      void main(){gl_FragColor=vec4(tint.rgb,min(1.,tint.a));}`,
  }))
  mesh.frustumCulled = false
  mesh.renderOrder = 2
  parent.add(mesh)
  return mesh
}

// Darkness over the picture, with a hole of light around the hero, lifted by
// each flash. The alpha of the frame marks the characters: leave it alone.
export function veil(parent, shared, sand = false) {
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: shared, transparent: true, depthTest: false, depthWrite: false,
    blending: T.CustomBlending, blendEquation: T.AddEquation,
    blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    vertexShader: /* glsl */ `
      varying vec2 uv0;
      void main(){uv0=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: noise + /* glsl */ `
      uniform float dark,flash,clock;
      varying vec2 uv0;
      void main(){
        float d=length(uv0*vec2(1.,.82)+vec2(0.,.12));
        float hole=1.-smoothstep(.12,.92,d);
        float smoke=value(uv0*2.3+vec2(clock*.11,-clock*.05));
        float k=dark*(1.-.62*hole)*(.86+.2*smoke)*(1.-.92*min(1.,flash));
        vec3 c=${sand ? 'vec3(.052,.030,.012)*(.6+.8*smoke)*k+vec3(.50,.40,.28)*flash*.38' : 'vec3(.006,.012,.022)*k+vec3(.30,.36,.50)*flash*.42'};
        gl_FragColor=vec4(c,clamp(k,0.,.94));
      }`,
  }))
  mesh.frustumCulled = false
  mesh.renderOrder = 60
  parent.add(mesh)
  return mesh
}

// The great wave: 1 m of it, stretched by the caller. Front towards -z.
export function breaker(parent, shared, sand = false) {
  const mesh = new T.Mesh(new T.PlaneGeometry(1, 1, 36, 20), new T.ShaderMaterial({
    uniforms: shared, transparent: true, side: T.DoubleSide,
    vertexShader: noise + /* glsl */ `
      uniform float clock;
      varying vec2 q;
      varying vec3 world,normalAt;
      vec3 curl(float x,float v){
        float side=1.-pow(abs(x*2.),4.)*.35;
        float back=1.-smoothstep(0.,.62,v);
        float y=v<.62?smoothstep(0.,1.,v/.62):1.-.55*pow((v-.62)/.38,1.6);
        float z=v<.62?2.4*back:-1.05*sin((v-.62)/.38*1.75);
        float ragged=value(vec2(x*9.+clock*.8,v*3.-clock*2.4))-.5;
        return vec3(x,(y+.13*ragged*smoothstep(.2,.7,v))*side,z+.3*ragged);
      }
      void main(){
        float v=position.y+.5;
        q=vec2(position.x,v);
        vec3 p=curl(position.x,v),a=curl(position.x+.02,v),b=curl(position.x,v+.02);
        vec4 w=modelMatrix*vec4(p,1.);
        world=w.xyz;
        normalAt=normalize(cross((modelMatrix*vec4(b,1.)).xyz-w.xyz,(modelMatrix*vec4(a,1.)).xyz-w.xyz)+vec3(0.,.0001,0.));
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    // A wall of sand that never stops falling down its own front, full of glass.
    fragmentShader: sand ? noise + glass + /* glsl */ `
      uniform float clock,flash;
      varying vec2 q;
      varying vec3 world,normalAt;
      void main(){
        float slide=value(vec2(q.x*30.+2.*value(q*7.),q.y*6.+clock*1.6))*.6+value(vec2(q.x*84.,q.y*17.+clock*3.4))*.4;
        vec3 eye=normalize(cameraPosition-world),n=normalize(normalAt);
        float sun=clamp(abs(dot(n,normalize(vec3(.45,.62,-.38))))*.8+.2*slide,0.,1.);
        vec3 c=mix(vec3(.170,.095,.038),vec3(.590,.400,.205),smoothstep(.15,.95,sun*.6+slide*.5));
        c*=.86+.28*hash21(floor(vec2(q.x*900.,q.y*260.+clock*60.)));
        float smoke=smoothstep(.5,.95,slide*.7+.62*smoothstep(.55,1.,q.y)+.35*(1.-smoothstep(0.,.2,q.y)));
        c=mix(c,vec3(.760,.560,.330),smoke*.8);
        vec4 g=splinters(vec2(q.x*24.,q.y*9.+clock*1.3),eye,clock*2.);
        c=mix(c,g.rgb*1.15,g.a*(1.-.5*smoke));
        c+=flash*vec3(.62,.52,.40)*(.3+.4*sun);
        gl_FragColor=vec4(c,1.-.35*smoothstep(.9,1.,q.y)*step(.45,slide));
      }` : noise + /* glsl */ `
      uniform float clock,flash,silt;
      varying vec2 q;
      varying vec3 world,normalAt;
      void main(){
        float streak=value(vec2(q.x*26.,q.y*5.-clock*3.2))*.6+value(vec2(q.x*70.,q.y*14.-clock*6.))*.4;
        vec3 eye=normalize(cameraPosition-world);
        vec3 n=normalize(normalAt);
        float fres=pow(1.-abs(dot(n,eye)),2.);
        vec3 c=mix(vec3(.02,.066,.072),vec3(.085,.21,.19),smoothstep(.1,.9,q.y)*.8+.2*streak);
        c=mix(c,mix(vec3(.21,.13,.055),vec3(.46,.31,.15),streak),silt);
        c+=vec3(.16,.21,.24)*fres;
        float foam=smoothstep(.52,.8,streak+.42*smoothstep(.55,1.,q.y)+.3*(1.-smoothstep(0.,.16,q.y)));
        c=mix(c,mix(vec3(.80,.88,.88),vec3(.80,.66,.43),silt),foam);
        c+=flash*vec3(.45,.55,.75)*(.3+foam);
        gl_FragColor=vec4(c,.93);
      }`,
  }))
  mesh.frustumCulled = false
  mesh.visible = false
  parent.add(mesh)
  return mesh
}

// Forked lightning, three of them, ready before the storm: only one is shown.
export function bolts(parent, luck) {
  const paint = new T.MeshBasicMaterial({ color: new T.Color(4.2, 4.8, 6.5), side: T.DoubleSide, transparent: true, depthWrite: false })
  const list = Array.from({ length: 3 }, () => {
    const position = []
    const branch = (x, y, z, height, width, depth) => {
      let px = x, pz = z
      const n = 5 + Math.round(height / 5)
      for (let i = 0; i < n; i++) {
        const nx = px + luck.range(-1, 1) * (height / n) * 0.62, nz = pz + luck.range(-1, 1) * (height / n) * 0.4
        const y0 = y - (i * height) / n, y1 = y - ((i + 1) * height) / n, w0 = width * (1 - (0.7 * i) / n), w1 = width * (1 - (0.7 * (i + 1)) / n)
        position.push(px - w0, y0, pz, px + w0, y0, pz, nx + w1, y1, nz, px - w0, y0, pz, nx + w1, y1, nz, nx - w1, y1, nz)
        if (depth && luck.chance(0.45)) branch(nx, y1, nz, height * 0.36, width * 0.5, depth - 1)
        px = nx
        pz = nz
      }
    }
    branch(0, 62, 0, 62, 0.42, 2)
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    const mesh = new T.Mesh(g, paint)
    mesh.visible = false
    mesh.frustumCulled = false
    parent.add(mesh)
    return mesh
  })
  return { list, paint }
}
