import * as T from 'three'
import { V, clamp } from './geo.js'

// One small lightmap per address. The larger penumbra around a chest or
// screen also grounds the furniture when the sun is behind the house.
export function contactMap(blocks, w = 6, d = 6) {
  const size = 192
  const pixels = new Uint8Array(size * size)
  for (const { x, z, w, d, h } of blocks) {
    const radius = Math.min(0.84, 0.26 + 0.35 * h)
    for (let j = 0; j < size; j++) {
      const dz = Math.max(0, Math.abs(((j + 0.5) / size) * 2 * d - d - z) - d)
      if (dz > radius) continue
      for (let i = 0; i < size; i++) {
        const dx = Math.max(0, Math.abs(((i + 0.5) / size) * 2 * w - w - x) - w)
        const weight = clamp(1 - Math.hypot(dx, dz) / radius)
        const k = j * size + i
        pixels[k] = Math.max(pixels[k], weight * weight * 255)
      }
    }
  }
  const map = new T.DataTexture(pixels, size, size, T.RedFormat)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

// The common film pass expects linear colour and uses the alpha channel
// to distinguish painted characters from the surfaces around them.
export function roomMaterial(u) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      rock: u.rock,
      atlas: u.atlas,
      sun: u.sun,
      time: u.time,
      hero: u.hero,
      night: u.night,
      dusk: u.dusk,
      actorVP: u.actorVP,
      actorDepth: u.actorDepth,
      contacts: { value: null },
      print: { value: null },
      lamps: { value: Array.from({ length: 10 }, () => new T.Vector4()) },
      size: { value: new T.Vector2(6, 6) },
      fire: { value: 0 },
      roundWindows: { value: false },
    },
    vertexShader: `
      attribute vec4 pigment;
      varying vec3 worldPos, eyeDir;
      varying vec3 worldN;
      varying vec3 p,N,clr;
      varying vec2 coord;
      flat varying float kind;
      void main(){
        p=position;
        N=normal;
        kind=pigment.w;
        coord=uv;
        clr=pigment.rgb/255.;
        worldPos=(modelMatrix*vec4(p,1.)).xyz;
        eyeDir=(cameraPosition-worldPos)*mat3(modelMatrix);
        worldN=mat3(modelMatrix)*N;
        gl_Position=projectionMatrix*viewMatrix*vec4(worldPos,1.);
      }`,
    fragmentShader: `
      uniform sampler2D rock,atlas,contacts,print;
      uniform highp sampler2DShadow actorDepth;
      uniform mat4 actorVP;
      uniform vec3 hero,sun;
      uniform vec2 size;
      varying vec3 worldPos,eyeDir,worldN;
      uniform float time,night,dusk,fire;
      uniform bool roundWindows;
      uniform vec4 lamps[10];
      varying vec3 p,N,clr;
      varying vec2 coord;
      flat varying float kind;
      float field(vec2 q){return texture2D(rock,q).r-.5;}
      float shadow(){
        vec3 q=(actorVP*vec4(worldPos+normalize(worldN)*.024+sun*.012,1.)).xyz*.5+.5;
        if(max(abs(q.x-.5),abs(q.y-.5))>.498)return 1.;
        vec3 r=vec3(.0011,.00052,0.);
        return .25*(texture(actorDepth,q+r)+texture(actorDepth,q-r)
                    +texture(actorDepth,q+vec3(r.y,-r.x,0.))+texture(actorDepth,q-vec3(r.y,-r.x,0.)));
      }
      // Project the shoji along the sun direction, softening the silhouette
      // with distance from the paper. Local x of each bay spans four metres.
      float windowLight(){
        vec3 q=p+sun*((.14-size.x-p.x)/sun.x);
        vec2 st=vec2(q.z,q.y-2.15);
        float blur=.045+.024*(size.x+p.x);
        vec2 edge=abs(vec2(mod(st.x+2.,4.)-2.,st.y))-vec2(1.59,1.22);
        float mask=1.-smoothstep(-blur,blur,max(max(edge.x,edge.y),abs(q.z)-size.y+.41));
        if(fire>.5)mask*=smoothstep(.39-blur,.39+blur,st.y);
        if(roundWindows && abs(st.x)>2.)
          mask=1.-smoothstep(1.13-blur,1.13+blur,length(vec2(abs(st.x)-4.,st.y)));
        vec2 bar=abs(fract(st/vec2(.4,.4)+.5)-.5);
        float mesh=smoothstep(.03,.05+blur,min(bar.x,bar.y));
        return mask*mix(.58,1.,mesh);
      }
      void main(){
        vec3 v=normalize(eyeDir);
        vec3 n=normalize(N);
        if(dot(n,v)<0.)n=-n;
        vec3 a=abs(n);
        vec2 st=a.y>max(a.x,a.z)?p.xz:(a.x>a.z?p.zy:p.xy);
        float paper=field(st*.9);
        vec3 base=clr;
        float gloss=.025;
        if(kind==10.){
          vec4 ink=texture2D(atlas,coord);
          if(ink.a<.42)discard;
          base=ink.rgb;
        }else if(kind==8.){
          // Mountain silhouettes show through successive layers of rice paper.
          float h=p.y;
          if(size.x<2.1) h=p.y-2.85+1.25*sign(p.z);
          float t=a.x>.5 ? .5+p.z/(2.*size.y) : .5+p.x/(2.*size.x);
          vec2 uv=vec2(t,(h-.85)/2.6);
          if(p.x>0.)uv.x=1.-uv.x;
          vec3 sky=texture2D(print,uv).rgb;
          vec3 tint=mix(vec3(1.,.98,.86),vec3(1.35,.55,.24),dusk);
          tint=mix(tint,vec3(.14,.28,.59),night);
          vec3 c=tint*pow(sky,vec3(2.))*vec3(1.85,1.95,2.1);
          c*=1.+paper*.21;
          gl_FragColor=vec4(c,1.);
          return;
        }else if(kind==6.){
          vec2 grain=st*vec2(.087,1.58);
          if(a.y<.5 && abs(clr.r-.36)<.12)grain=st.yx*vec2(.082,1.35);
          grain.y+=.063*field(grain*.51);
          float lines=field(grain)+.65*field(grain*vec2(1.1,2.67));
          base*=1.+lines*.48+paper*.063;
          gloss=.065;
        }else if(kind==2.){
          float yarn=sin(st.x*312.)*sin(st.y*298.);
          base*=1.+.18*paper+.057*yarn*(1.-smoothstep(.006,.026,length(fwidth(st))));
        }else if(kind==1. || kind==7.){
          gloss=.46;
          base*=1.+.26*paper;
        }else if(kind==11.){
          vec2 wave=st+time*vec2(.11,-.06);
          n=normalize(n+vec3(field(wave),0.,field(wave.yx*1.6))*.32);
          gloss=.56;
          base+=vec3(.1,.18,.13)*pow(1.-abs(dot(v,n)),2.);
        }else base*=1.+.175*paper;
        vec3 albedo=pow(max(base,vec3(.001)),vec3(2.13));
        if(kind==4.){
          float pulse=.96+.04*sin(3.2*time+p.x+p.z);
          gl_FragColor=vec4(albedo*(2.25+1.6*max(0.,dot(v,n)))*pulse,1.);
          return;
        }
        float rim=pow(1.-max(0.,dot(n,v)),3.);
        vec3 ambient=mix(vec3(.39,.27,.25),vec3(.62,.67,.76),n.y*.5+.5);
        ambient*=1.-.53*night-.21*dusk;
        float edge=min(size.x-abs(p.x),size.y-abs(p.z));
        if(n.y>.5 && p.y<.22){
          float ao=texture2D(contacts,.5*p.xz/size+.5).r;
          vec3 foot=worldPos-hero;
          ambient*=1.-.62*max(ao,exp(-dot(foot,foot)*4.5));
          ambient*=.58+.42*smoothstep(0.,.95,edge);
        }else if(a.y<.5)ambient*=.58+.42*smoothstep(0.,.75,p.y);
        float shade=shadow();
        float sunbeam=windowLight()*shade;
        vec3 light=mix(vec3(2.6,2.06,1.28),vec3(3.7,1.29,.43),dusk);
        light=mix(light,vec3(.19,.34,.64),night);
        float direct=max(0.,dot(n,sun));
        vec3 c=albedo*(ambient+light*direct*(.20*shade+sunbeam));
        c+=light*sunbeam*gloss*pow(max(0.,dot(n,normalize(sun+v))),28.);
        vec3 side=vec3(-sign(p.x),0.,0.);
        float bounce=1./(1.+.33*edge*edge);
        c+=vec3(.39,.59,.78)*(.35+albedo)*bounce*(.13+.34*rim+max(0.,-dot(n,side)))*(.9-.47*night);
        float diffuse=0.,shine=0.;
        for(int i=0;i<10;i++){
          vec4 lamp=lamps[i];
          if(lamp.w<=0.)break;
          vec3 l=lamp.xyz-p;
          float d2=dot(l,l);
          float power=lamp.w/(.33+d2);
          l*=inversesqrt(d2+.001);
          diffuse+=power*(.15+.85*max(0.,dot(n,l)));
          shine+=power*pow(max(0.,dot(n,normalize(l+v))),38.);
        }
        c+=vec3(1.,.57,.246)*(diffuse*(.026+albedo)+gloss*shine)*(.92+.5*night+.19*dusk);
        if(fire>.5){
          vec3 l=vec3(0.,1.,-4.65)-p;
          float heat=(4.7+.31*sin(11.*time)+.45*sin(5.2*time))/(.38+dot(l,l));
          c+=vec3(1.,.21,.028)*heat*(.09+albedo)*(.24+max(0.,dot(n,normalize(l))));
        }
        c+=vec3(.21,.17,.13)*gloss*rim;
        gl_FragColor=vec4(c,1.);
      }`,
  })
}

// A few drifting motes pick out the light beside the windows.
export function motes(parent, time, rand) {
  const points = new T.BufferGeometry().setFromPoints(
    Array.from({ length: 165 }, () => V(rand(-5.3, 5.3), rand(0, 4), rand(-5.45, 5.45))),
  )
  const dust = new T.Points(
    points,
    new T.ShaderMaterial({
      uniforms: { time },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float time;
      varying float strength;
      void main(){
        vec3 q=position;
        q.y=mod(q.y+time*.057,4.);
        q.xz+=.16*vec2(sin(time*.65+q.z),cos(time*.47+q.x));
        vec4 at=viewMatrix*vec4(q,1.);
        gl_Position=projectionMatrix*at;
        gl_PointSize=clamp(7./max(.1,-at.z),1.,3.8);
        strength=(.19+.13*sin(time*1.33+position.y*7.))*(1.-abs(q.y*.5-1.));
      }`,
      fragmentShader: `
      varying float strength;
      void main(){
        gl_FragColor=vec4(1.,.82,.48,strength*(1.-smoothstep(.09,.5,length(gl_PointCoord-.5))));
      }`,
    }),
  )
  dust.layers.set(2)
  parent.add(dust)
  return dust
}
