import * as T from 'three'

// The Grand pont spans z = 17.3 … 30.7. Leave the existing collision floor,
// mirror and water shader in place beneath a moving, translucent flood crest.
const waves = /* glsl */ `
uniform float clock;
uniform vec3 hero;
float heightAt(vec2 q){
  float x=q.x-3.1*clock, z=q.y-24.;
  float wave=.105*sin(x*1.35+.78*z)+.064*cos(x*2.7-1.6*z+clock)+.034*sin(x*4.3+3.4*z);
  float pier=length(abs(vec2(q.x,z))-vec2(4.25,3.98));
  float chop=.095*sin(6.*pier-clock*8.)*(1.-smoothstep(.4,2.4,pier));
  return -.115+wave+chop+.083*smoothstep(5.1,6.6,abs(z));
}
`

export function flood(scene, sim) {
  const root = new T.Group()
  const uniforms = { clock: { value: 0 }, hero: { value: sim.p } }
  const water = new T.Mesh(
    new T.PlaneGeometry(124, 13.45, 416, 48).rotateX(-Math.PI / 2).translate(0, 0, 24),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: waves + /* glsl */ `
        varying vec3 p, slope;
        void main(){
          p=position;
          p.y=heightAt(p.xz);
          slope=vec3(p.y-heightAt(p.xz+vec2(.045,0.)),.045,p.y-heightAt(p.xz+vec2(0.,.045)));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader: waves + /* glsl */ `
        varying vec3 p, slope;
        float hash(vec2 p){
          vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }
        float noise(vec2 p){
          vec2 b=floor(p),f=fract(p);
          f=f*f*(3.-2.*f);
          return mix(mix(hash(b),hash(b+vec2(1,0)),f.x),
                     mix(hash(b+vec2(0,1)),hash(b+1.),f.x),f.y);
        }
        void main(){
          vec2 q=p.xz-vec2(clock*3.1,24.);
          vec2 ripple=q*vec2(.65,1.67);
          float drift=noise(ripple*.72+clock*.13);
          float bubbles=noise(ripple*2.+1.47*drift)*.7+noise(ripple*6.-clock*.5)*.3;
          float edge=abs(q.y)+.72*drift;
          vec2 pier=abs(vec2(p.x,q.y))-vec2(4.25,3.98);
          float wake=(1.-smoothstep(.25,1.45,length(pier)))*.65;
          wake+=smoothstep(5.68,7.,edge)*.45;
          float d=distance(hero.xz,p.xz);
          if(hero.y<.05) wake+=.41*(1.-smoothstep(.51,1.45,d));
          float foam=smoothstep(.71,.93,bubbles+.77*p.y+wake+.16*drift);
          vec3 n=normalize(slope);
          vec3 eye=normalize(cameraPosition-p);
          float fres=1.-clamp(dot(n,eye),0.,1.);
          vec3 body=mix(vec3(.016,.09,.112),vec3(.062,.235,.259),drift);
          body+=vec3(.21,.23,.27)*fres*fres+.05*(bubbles-.55);
          vec3 reflection=reflect(-eye,n);
          body+=vec3(1.,.61,.3)*pow(max(0.,dot(reflection,normalize(vec3(-.91,.37,-.45)))),42.);
          vec3 foamTint=mix(vec3(.44,.62,.65),vec3(.92,.97,.94),bubbles);
          float fade=1.-smoothstep(42.,62.,abs(p.x));
          gl_FragColor=vec4(mix(body,foamTint,foam),fade*(.63+.32*foam));
        }`,
    }),
  )
  water.renderOrder = -1
  root.add(water)

  // Water and floating boards sample the same height field. Each instance has
  // a different length, drift speed and spin, with a slower current at the banks.
  const boards = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: waves + /* glsl */ `
        varying vec3 local;
        varying float light,seed;
        void main(){
          seed=float(gl_InstanceID)+1.;
          float lane=fract(seed*.382);
          float x=mod(seed*29.31+clock*(3.28-abs(lane-.5)*1.3),106.)-53.;
          float z=24.+(lane-.5)*10.+.18*sin(clock*1.54+seed*3.);
          bool block=mod(seed,6.)<.1;
          vec3 size=block? vec3(.56,.42,.49):vec3(.82+.9*fract(seed*.71),.12,.18+.12*fract(seed*.32));
          float a=seed*2.4+clock*.38;
          mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
          vec2 q=vec2(x,z)+turn*(position.xz*size.xz);
          float pitch=heightAt(vec2(x+.4,z))-heightAt(vec2(x-.4,z));
          vec3 p=vec3(q.x,heightAt(vec2(x,z))+(q.x-x)*pitch+position.y*size.y,q.y);
          light=.44+.22*normal.x+.39*normal.y;
          local=position*size;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 local;
        varying float light,seed;
        void main(){
          float band=smoothstep(.43,.48,abs(fract(local.x*2.+.5)-.5));
          float grain=sin(187.*(local.z+local.y)+sin(local.x*7.+seed)*2.);
          vec3 wood=mix(vec3(.24,.082,.027),vec3(.42,.215,.085),fract(seed*.41));
          gl_FragColor=vec4(mix(wood,vec3(.07,.052,.045),band)*light*(1.+.13*grain),1.);
        }`,
    }), 27,
  )
  boards.frustumCulled = false
  root.add(boards)

  const rain = new T.BufferGeometry()
  const lines = new Float32Array(1700 * 6)
  for (let i = 0; i < lines.length; i += 6) {
    // The two vertices of a drop share a seed, so wrapping near the camera
    // can never stretch a streak across the screen.
    const n = i / 6 + 1
    lines.set([n, 0, 0, n, 1, 0], i)
  }
  rain.setAttribute('position', new T.BufferAttribute(lines, 3))
  const shower = new T.LineSegments(rain, new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform vec3 hero;
      uniform float clock;
      varying float mist;
      void main(){
        float i=position.x;
        vec3 size=vec3(26.,15.,26.);
        vec3 start=fract(vec3(.68731,.314159,.87257)*i)*size;
        vec3 velocity=vec3(5.8,-19.,1.4);
        vec3 p=mod(start+clock*velocity-hero,size)+hero-size*.5;
        p+=velocity*(.018+.012*fract(i*.618))*position.y;
        vec4 view=modelViewMatrix*vec4(p,1.);
        mist=smoothstep(1.7,4.2,-view.z)*(1.-smoothstep(9.,14.,-view.z))*
             smoothstep(-.2,.1,p.y)*(.04+.29*position.y);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader: /* glsl */ `
      varying float mist;
      void main(){ gl_FragColor=vec4(.71,.85,1.,mist); }`,
  }))
  shower.frustumCulled = false
  shower.renderOrder = 1
  root.add(shower)
  scene.add(root)
  return {
    update(dt, time) {
      uniforms.clock.value = time
    },
    clear() {
      root.removeFromParent()
      for (const mesh of root.children) {
        mesh.geometry.dispose()
        mesh.material.dispose()
        if (mesh.isInstancedMesh) mesh.dispose()
      }
      root.clear()
    },
  }
}
