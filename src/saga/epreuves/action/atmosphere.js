import * as T from 'three'

// Air, water, fire and light that no geometry can draw: each of them is a shader
// with soft edges, so that nothing ever looks cut out of paper.
const noise = /* glsl */ `
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float cloud(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}`
// The alpha of the frame marks the characters: leave it alone.
const soft = {
  transparent: true, depthWrite: false,
  blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
}
const light = { ...soft, blendDst: T.OneFactor }
const seconds = () => (globalThis.performance?.now() ?? 0) / 1000
// Keeps its own clock: whoever lays it has nothing to update.
const alive = (mesh, clock) => {
  mesh.frustumCulled = false
  mesh.onBeforeRender = () => { clock.value = seconds() % 3600 }
  return mesh
}

// Banks of fog that lie on the ground and drift. spots: [{ x, y, z, w, h }], half
// width and half height in metres. thick: how much of the street a bank hides.
export function mist(parent, spots, { color = 0xdfe6ea, thick = 0.12 } = {}) {
  const g = new T.PlaneGeometry(2, 2), clock = { value: 0 }, n = spots.length
  g.setAttribute('seed', new T.InstancedBufferAttribute(Float32Array.from(spots, (_, i) => (i * 0.618) % 1), 1))
  const mesh = new T.InstancedMesh(g, new T.ShaderMaterial({
    ...soft, uniforms: { clock, tone: { value: new T.Color(color) }, thick: { value: thick } },
    vertexShader: /* glsl */ `
      uniform float clock;
      attribute float seed;
      varying vec2 q; varying float s,near;
      void main(){
        q=position.xy; s=seed;
        vec4 at=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
        at.x+=1.5*sin(clock*.11+seed*6.3); at.z+=1.5*cos(clock*.09+seed*9.1);
        // Upright, whatever the slope of the camera: a bank of fog does not lean.
        vec4 v=viewMatrix*at;
        vec3 side=vec3(1.,0.,0.),up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
        near=smoothstep(3.,9.,-v.z)*(1.-smoothstep(46.,64.,-v.z));
        v.xyz+=side*position.x*length(instanceMatrix[0].xyz)+up*position.y*length(instanceMatrix[1].xyz);
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader: noise + /* glsl */ `
      uniform float clock,thick; uniform vec3 tone;
      varying vec2 q; varying float s,near;
      void main(){
        vec2 p=q*vec2(2.1,1.1)+s*37.+vec2(clock*.05,0.);
        float n=cloud(p)*.55+cloud(p*2.3-clock*.03)*.3+cloud(p*4.9)*.15;
        float r=length(q*vec2(1.,.94));
        float k=(1.-smoothstep(.12,.98,r+.42*(.5-n)))*smoothstep(-1.,-.45,q.y);
        k*=near*thick*(.55+.9*n);
        if(k<.003)discard;
        gl_FragColor=vec4(tone*(.86+.2*n+.06*q.y),k);
      }`,
  }), n)
  const m = new T.Matrix4()
  spots.forEach((p, i) => mesh.setMatrixAt(i, m.makeScale(p.w, p.h, 1).setPosition(p.x, p.y + p.h * 0.72, p.z)))
  parent.add(alive(mesh, clock))
  return { mesh, clear() { mesh.removeFromParent(); mesh.dispose(); g.dispose(); mesh.material.dispose() } }
}

// A fire: tongues that rise, split and go out, in flat bands of colour like the
// rest of the picture, and a few sparks. p: where the coals are. size: metres high.
export function fire(parent, { x = 0, y = 0, z = 0 } = {}, size = 0.9) {
  const clock = { value: 0 }, g = new T.PlaneGeometry(1.5, 2).translate(0, 1, 0)
  const mesh = new T.Mesh(g, new T.ShaderMaterial({
    ...soft, side: T.DoubleSide, uniforms: { clock, seed: { value: (Math.abs(x * 7.3 + z * 3.1) % 10) } },
    vertexShader: /* glsl */ `
      varying vec2 q;
      void main(){
        q=vec2(position.x/.75,position.y*.5);
        vec4 at=modelMatrix*vec4(0.,0.,0.,1.);
        float size=length(modelMatrix[1].xyz);
        vec3 side=normalize(cross(vec3(0.,1.,0.),cameraPosition-at.xyz));
        gl_Position=projectionMatrix*viewMatrix*vec4(at.xyz+(side*position.x+vec3(0.,position.y,0.))*size,1.);
      }`,
    fragmentShader: noise + /* glsl */ `
      uniform float clock,seed;
      varying vec2 q;
      void main(){
        float t=clock*1.7+seed*5.;
        vec2 p=vec2(q.x*2.2+seed*9.,q.y*3.1-t*1.25);
        float a=cloud(p),b=cloud(p*vec2(2.1,1.9)+vec2(4.,-t*.9)),n=a*.64+b*.36;
        float x=q.x+(n-.5)*1.15*q.y+.10*sin(t*2.3+q.y*4.)*q.y;
        float wide=.60*pow(max(0.,1.-q.y),.62)*(.72+.42*cloud(vec2(t*.8,seed)));
        float heat=1.-abs(x)/max(.02,wide)-q.y*.52+(n-.5)*1.05;
        heat*=smoothstep(0.,.07,q.y)*.6+.4;
        // Three flat tones with a thin edge: a drawn fire, not a photograph.
        float body=smoothstep(.02,.07,heat),mid=smoothstep(.26,.31,heat),core=smoothstep(.56,.62,heat);
        vec3 c=mix(vec3(1.55,.30,.05),vec3(2.10,.78,.10),mid);
        c=mix(c,vec3(2.70,1.90,.70),core);
        // Sparks
        vec2 cell=vec2(q.x*5.,q.y*5.-t*1.6),home=floor(cell);
        float h=hash(home+seed);
        float dot1=(1.-smoothstep(.05,.13,length(fract(cell)-.5-.3*(vec2(h,fract(h*9.))-.5))))*step(.86,h)*step(.3,q.y)*(1.-smoothstep(.75,1.,q.y))*(1.-smoothstep(.45,.8,abs(q.x)));
        c=mix(c,vec3(2.6,1.3,.35),dot1*(1.-body));
        float k=max(body,dot1);
        if(k<.02)discard;
        gl_FragColor=vec4(c,k);
      }`,
  }))
  mesh.position.set(x, y, z)
  mesh.scale.setScalar(size * 0.62)
  parent.add(alive(mesh, clock))
  return { mesh, show(v) { mesh.visible = v } }
}

// Shallow water left in the street. spots: [{ x, y, z, r }]
export function pools(parent, spots, { color = 0x24505a } = {}) {
  const g = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), clock = { value: 0 }
  g.setAttribute('seed', new T.InstancedBufferAttribute(Float32Array.from(spots, (_, i) => (i * 0.618) % 1), 1))
  const mesh = new T.InstancedMesh(g, new T.ShaderMaterial({
    ...soft, uniforms: { clock, tone: { value: new T.Color(color) } },
    vertexShader: /* glsl */ `
      attribute float seed;
      varying vec2 q,g; varying vec3 world; varying float s;
      void main(){
        q=position.xz; s=seed;
        vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);
        world=w.xyz; g=position.xz*length(instanceMatrix[0].xyz)+seed*40.;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader: noise + /* glsl */ `
      uniform float clock; uniform vec3 tone;
      varying vec2 q,g; varying vec3 world; varying float s;
      void main(){
        float edge=length(q)+.34*(cloud(g*.8)-.5)+.14*(cloud(g*2.4)-.5);
        float k=1.-smoothstep(.70,.80,edge);
        if(k<.01)discard;
        vec2 r=g*2.4+vec2(clock*.5,-clock*.35);
        vec3 n=normalize(vec3(cloud(r+vec2(.3,0.))-cloud(r-vec2(.3,0.)),3.4,cloud(r+vec2(0.,.3))-cloud(r-vec2(0.,.3))));
        vec3 eye=normalize(cameraPosition-world),back=reflect(-eye,n);
        float f=.08+.92*pow(1.-clamp(dot(n,eye),0.,1.),4.);
        vec3 sky=mix(vec3(.16,.20,.22),vec3(.44,.52,.56),smoothstep(.02,.7,abs(back.y)));
        sky+=vec3(.55,.32,.12)*smoothstep(.68,.9,cloud(vec2(atan(back.x,back.z)*9.,3.)))*smoothstep(.5,.1,abs(back.y));
        vec3 c=mix(tone*.55,sky,clamp(f*1.3,0.,.85));
        c+=vec3(.26,.32,.33)*smoothstep(.60,.68,edge)*(1.-smoothstep(.70,.76,edge));
        gl_FragColor=vec4(c,k*.86);
      }`,
  }), spots.length)
  const m = new T.Matrix4()
  spots.forEach((p, i) => mesh.setMatrixAt(i, m.makeScale(p.r, 1, p.r).setPosition(p.x, p.y, p.z)))
  parent.add(alive(mesh, clock))
  return { mesh, clear() { mesh.removeFromParent(); mesh.dispose(); g.dispose(); mesh.material.dispose() } }
}

// A beam from high up and the spot it makes on the ground. place(p, from): the
// middle of the spot, and where the lamp is. The rim of the beam melts away.
export function shaft(parent, r, { color = 0xffe9b0 } = {}) {
  const clock = { value: 0 }, tone = { value: new T.Color(color) }, shape = new T.CylinderGeometry(0.35, r, 1, 40, 1, true).translate(0, 0.5, 0)
  const cone = new T.Mesh(shape, new T.ShaderMaterial({
    ...light, side: T.DoubleSide, uniforms: { clock, tone },
    vertexShader: /* glsl */ `
      varying vec3 n,eye; varying float up; varying vec3 at;
      void main(){
        vec4 w=modelMatrix*vec4(position,1.);
        n=normalize(mat3(modelMatrix)*vec3(normal.x,0.,normal.z)); eye=cameraPosition-w.xyz; up=position.y; at=position;
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader: noise + /* glsl */ `
      uniform float clock; uniform vec3 tone;
      varying vec3 n,eye; varying float up; varying vec3 at;
      void main(){
        float rim=pow(abs(dot(normalize(n),normalize(eye))),2.6);
        float dust=.72+.5*cloud(vec2(atan(at.x,at.z)*3.,up*16.-clock*.35));
        float k=rim*dust*(.055+.05*up)*smoothstep(0.,.10,up);
        gl_FragColor=vec4(tone*1.15,k);
      }`,
  }))
  const disc = new T.Mesh(new T.CircleGeometry(r * 1.12, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    ...light, side: T.DoubleSide, uniforms: { tone },
    vertexShader: 'varying vec2 q; void main(){ q=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 tone; varying vec2 q; void main(){ float d=length(q)/${r.toFixed(3)}; float k=(1.-smoothstep(.80,1.06,d))*(.17+.13*smoothstep(.55,.98,d)); gl_FragColor=vec4(tone,k); }`,
  }))
  disc.frustumCulled = false
  parent.add(disc, alive(cone, clock))
  const up = new T.Vector3(0, 1, 0), way = new T.Vector3()
  return {
    cone, disc,
    place(p, from) {
      disc.position.set(p.x, p.y + 0.1, p.z)
      cone.position.set(p.x, p.y + 0.05, p.z)
      way.set(from.x - p.x, from.y - p.y, from.z - p.z)
      cone.scale.set(1, way.length(), 1)
      cone.quaternion.setFromUnitVectors(up, way.normalize())
    },
  }
}
