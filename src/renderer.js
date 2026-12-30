import { canopy, filmLight, rainSurface, windField } from './atmosphere.js'
import { adaptiveResolution, renderSize } from './graphicsProfile.js'
import { aether, spellUniforms } from './spellcraft/aether.js'
import { spellHead, spellPost, mangaPanel } from './spellcraft/scene.js'
import { materials } from './minerals.js'
import { civicFinish } from './civicFinish.js'
import { finishes } from './finishes.js'
import { flagstones, streetLight } from './streetFloor.js'
import { waterLight } from './water.js'
import { panes } from './panes.js'
import { cel, outline } from './cel.js'
import { surfaces } from './surfaces.js'
import { forestFloor, woodland } from './woodland.js'
import { fallShader, fractureShader, fractureUniforms } from './fractureShaders.js'
import * as T from 'three'
import { V, rand, clamp, mix, FACE_SKIN } from './geo.js'

// Periodic fractal noise, height gradients and fine grit packed into one generated texture.
function quarry() {
  const N = 512,
    len = N * N,
    data = new Uint8Array(len * 4),
    f = new Float32Array(len)
  for (let n = 4; n <= N; n *= 2) {
    let grid = Float32Array.from({ length: n * n }, () => rand(-1, 1)),
      a = 0.25 * Math.pow(n / 4, -0.54)
    for (let y = 0; y < N; y++) {
      let v = (y * n) / N,
        l = Math.floor(v),
        t = v - l
      t = t * t * (3 - 2 * t)
      for (let x = 0; x < N; x++) {
        let u = (x * n) / N,
          k = Math.floor(u),
          s = u - k
        s = s * s * (3 - 2 * s)
        let h = mix(
          mix(grid[l * n + k], grid[l * n + ((k + 1) % n)], s),
          mix(grid[((l + 1) % n) * n + k], grid[((l + 1) % n) * n + ((k + 1) % n)], s),
          t,
        )
        let i = y * N + x
        f[i] += h * a
        if (n === 4) data[i * 4 + 3] = clamp(h * 0.5 + 0.5) * 255
      }
    }
  }
  for (let i = 0; i < len; i++) {
    data[i * 4] = clamp(f[i] + 0.5) * 255
    data[i * 4 + 1] = clamp(0.5 + (f[i] - f[(i + 1) % len]) * 10) * 255
    data[i * 4 + 2] = clamp(0.5 + (f[i] - f[(i + N) % len]) * 10) * 255
  }
  const tex = new T.DataTexture(data, N, N)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipMapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}

const common = `
uniform sampler2D rock;
uniform sampler2DShadow solar,localDepth,actorDepth;
uniform mat4 sunVP,localVP,actorVP;
uniform vec3 sun,eye,hero,subjectPoint;
uniform float speaking,abroad,mist,staged,spanPerMetre;
uniform vec2 passage;
uniform vec3 climate;
uniform float time,night,dusk,overcast,wetMirror;
uniform vec4 breeze;
// The weather of the story: x a covered sky and wet ground, y a flash of lightning.
uniform vec2 storm;
uniform bool indoors,fastLight,lowPower;
uniform vec4 flare;
uniform vec3 flareTint;
${spellHead}
float field(vec2 p){return texture2D(rock,p).r;}
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
${canopy}
vec3 stormAir(){return (night>.5?vec3(.021,.034,.064):dusk>.5?vec3(.145,.142,.185):vec3(.27,.325,.385))+vec3(.34,.41,.56)*storm.y;}
vec3 clearAir(vec3 ray){
 float g=max(dot(ray,sun),0.);
 if(night>.5)return vec3(.038,.073,.151)+vec3(.11,.2,.39)*pow(g,13.);
 if(dusk>.5)return mix(vec3(.612,.395,.421),vec3(2.07,.69,.198),pow(g,4.))+vec3(1.,.51,.19)*pow(g,44.)*2.;
 vec3 air=mix(vec3(.508,.682,.91),vec3(1.34,.97,.54),pow(g,4.)) + vec3(1.,.72,.38)*pow(g,23.)*1.35;
 return mix(air,climate,abroad*(.26+.54*mist));
}
vec3 fogColor(vec3 ray){
 vec3 clear=clearAir(ray);
 if(indoors)return clear;
 vec3 cloud=mix(stormAir(),vec3(.62,.71,.83)*(1.-.88*night),.54);
 return mix(mix(clear,cloud,overcast*.74),stormAir(),.94*storm.x);
}
float haze(float d,float y){
 if(abroad>.5)return 1.-exp(-max(0.,d-7.)*(.00139+.0041*mist+smoothstep(205.,760.,d)*.006));
 float low=exp(-max(0.,y)*.064);
 low*=1.+1.06*dusk+.8*storm.x+3.1*max(0.,mist-.17);
 return 1.-exp(-max(0.,d-7.)*(.000988+.00243*low+smoothstep(185.,630.,d)*.0028));
}
float sampleDepth(vec3 p){
 vec3 l=(localVP*vec4(p,1.)).xyz*.5+.5;
 if(max(abs(l.x-.5),abs(l.y-.5))<.496)return texture(localDepth,l);
 vec3 a=(sunVP*vec4(p,1.)).xyz*.5+.5;
 if(max(abs(a.x-.5),abs(a.y-.5))>.498)return 1.;
 return texture(solar,a);
}
`
const worldVert = `
attribute vec4 pigment,trailFrame,soilKind;
varying vec4 roadFrame,habitat;
varying vec3 p,N,clr;
#ifndef SHARE_COORDS
varying vec3 localP,localN;
#endif
varying vec2 coord;
flat varying float kind;
uniform float time;
uniform vec4 breeze;
uniform vec3 hero;
uniform float abroad;
${fallShader}
void main(){
 mat4 frameM=modelMatrix;
 #ifdef USE_INSTANCING
 frameM=frameM*instanceMatrix;
 #endif
 vec4 w=frameM*vec4(position,1.);
 kind=pigment.w;
 #ifndef DRAW_INK
 // The standard material uses a single skin shader for the whole body.
 if(kind==${FACE_SKIN}.)kind=22.;
 #endif
 // Terrain and fractures use the road data. Cloth and metal use
 // local coordinates. Only one pair is needed by any given surface.
 #ifdef SHARE_COORDS
 bool ground=kind==19.||kind==29.;
 roadFrame=ground?trailFrame:vec4(position,0.);
 habitat=ground?soilKind:vec4(normal,0.);
 #else
 localP=position;localN=normal;
 roadFrame=trailFrame;habitat=soilKind;
 #endif
 if(kind==18.){
  float flex=.08*smoothstep(.04,.64,position.y);
  vec2 stepAway=w.xz-hero.xz;
  float push=(1.-smoothstep(.0,.63,length(stepAway)))*(1.-smoothstep(.14,.67,hero.y));
  w.xz+=stepAway*push*flex*9.;
  w.y-=push*flex*7.5*position.y;
  float roll=.58+.42*sin(w.x*.94-w.z*.73+time*3.1);
  w.xz+=flex*(breeze.xy*roll*.78+vec2(.34*sin(w.z*2.+time*2.7),.26*sin(w.x*3.+time*4.2)));
 }
 if(kind==3.){
  float t=sin(time*1.65+w.x*.86+w.z*1.8);
  float lift=.033*(1.+.61*sin(time*2.1+w.x*.62-w.z*.46));
  w.xz+=breeze.xy*lift+vec2((.028+.036*t)*sin(w.y*4.+time+w.z),.028*t);
  w.y+=.012*t*length(breeze.xy);
 }
 if(kind==25.){
   float t=time*2.65+w.x*.87+w.z*.69;
   w.z+=.073*sin(t+position.y*4.)+.025*sin(2.31*t+w.y*3.);
   w.xz+=.028*sin(2.*t+position.y)*breeze.xy;
   kind=2.;
 }
 if(kind==11.&&uv.y>1.5){
   float chop=sin(.61*w.x+.957*w.z+time*1.51)+.38*sin(w.x*1.368-.945*w.z-time*2.23);
   w.y+=.046*chop*smoothstep(.04,.55,uv.x);
 }
 coord=uv;
 #ifndef DRAW_INK
 w.xyz=subside(w.xyz,kind,frameM);
 #endif
 p=w.xyz;
 // A corner whose faces cancel out has no direction: it looks up, or its pixels hold no value.
 N=mat3(frameM)*normal;
 N=dot(N,N)>0.?normalize(N):vec3(0.,1.,0.);
 clr=pigment.rgb/255.;
 #ifdef USE_INSTANCING_COLOR
 clr*=instanceColor;
 #endif
 // Compress distant perspective beyond the southern pass. Keep lighting
 // and orthographic shadow coordinates in the original mountain space.
 if(abroad<.5&&w.z< -87.&&projectionMatrix[2][3]<-.5){
   float farView=smoothstep(121.,169.,hero.z)*smoothstep(-2.,18.,w.y)*smoothstep(87.,96.,-w.z);
   w.y+=farView*(82.+.531*w.y);
   w.x*=1.+.49*farView;
 }
 gl_Position=projectionMatrix*viewMatrix*w;
}`
const worldFrag =
  common +
  `
uniform sampler2D atlas,leaves,mirror;
uniform highp sampler2DArray swatches;
vec4 swatch(float layer,vec2 coordUV){return texture(swatches, vec3(coordUV,layer));}
varying vec4 roadFrame,habitat;
uniform highp sampler2DArray minerals;
uniform vec4 treads[16];
uniform mat4 mirrorVP;
uniform float reflecting,reflection,streetKind;
uniform vec4 bazaar[24];
uniform int lampCount;
uniform vec3 provinceInk;
uniform float avenue;
uniform vec4 paving;
varying vec3 p,N,clr;
#ifndef SHARE_COORDS
varying vec3 localP,localN;
#endif
flat varying float kind;
varying vec2 coord;
// Four bilinear depth comparisons cover each shadow kernel.
float softShadow(highp sampler2DShadow sm,vec3 coord,float k){
 // The depth texture already compares and interpolates four texels.
 if(fastLight)return texture(sm,coord);
 // The kernel follows the shadow map budget and softens in diffuse light.
 vec2 a=vec2(.88,.37)*k*(1.46+.76*overcast+.48*storm.x),b=vec2(-a.y,a.x);
 return .25*(texture(sm,coord+vec3(a,0.))+texture(sm,coord-vec3(a,0.))
      +texture(sm,coord+vec3(b,0.))+texture(sm,coord-vec3(b,0.)));
}
float shade(vec3 origin,vec3 n,float d){
 if(indoors)return 1.;
 vec3 l=(localVP*vec4(origin+n*.038+sun*.046,1.)).xyz*.5+.5;
 if(max(abs(l.x-.5),abs(l.y-.5))<.496)return softShadow(localDepth,l,.92/3072.);
 vec3 a=(sunVP*vec4(origin+n*.123+sun*.107,1.)).xyz*.5+.5;
 if(max(abs(a.x-.5),abs(a.y-.5))>.498)return 1.;
 return softShadow(solar,a,.87/4096.);
}
vec4 tri(vec3 a,vec3 w){
 return texture2D(rock,a.yz)*w.x+texture2D(rock,a.xz)*w.y+texture2D(rock,a.xy)*w.z;
}
vec2 mapped(vec3 a,vec3 n){
 vec3 w=abs(n);
 return w.y>max(w.x,w.z)?a.xz : (w.x>w.z?a.zy:a.xy);
}
vec3 microNormal(vec3 n,vec2 dv){
 vec3 w=abs(n);
 vec3 delta=w.y>max(w.x,w.z)?vec3(dv.x,0.,dv.y):(w.x>w.z?vec3(0.,dv.y,dv.x):vec3(dv,0.));
 return normalize(n+delta-dot(n,delta)*n);
}
float tile(vec2 q){
 vec2 f=fract(q);
 float ridge=.5+.5*cos(q.x*6.28318);
 float cap=smoothstep(.71,.95,ridge);
 return .62+.24*ridge+.26*cap+.18*f.y-.25*smoothstep(.92,.995,f.y)+.11*hash(floor(q))-.14*smoothstep(.55,.79,ridge)*(1.-cap);
}
${rainSurface}
${waterLight}
${panes}
${finishes}
${woodland}
${streetLight}
${civicFinish}
${fractureShader}
#ifdef DRAW_INK
${cel}
#endif
void main(){
 if(reflecting>1.5 && p.y<.09)discard;
 if(reflecting>.5&&(paving.w==3.||paving.w==4.)&&p.y<.14&&(kind==1.||kind==6.))discard;
 if(reflecting>.5&&(p.y<waterY-.04||kind==11.||(kind==19.&&coord.y<-.45)))discard;
 #ifdef DRAW_INK
 paint();return;
 #else
 #ifdef SHARE_COORDS
 vec3 localP=roadFrame.xyz,localN=habitat.xyz;
 #endif
 float scar=fractureEdge(p,kind,coord);
 #endif
 vec3 n=normalize(N),v=normalize(cameraPosition-p);
 float d=distance(eye,p);
 vec3 color=clr;
 bool leaf=kind==3.;
 if(leaf||kind==17.||kind==18.){
  // Fade branches in the corridor between the third-person camera and the player.
  // passage: height it aims at and radius, wider for a giant.
  // Soft plants are also the grass underfoot: only what stands above the knee fades.
  float tall=kind==18.?smoothstep(.4,.8,p.y-hero.y):1.;
  vec3 ray=eye-hero-vec3(0.,passage.x,0.);
  vec3 a0=hero+vec3(0.,passage.x,0.);
  float hide=length(p-a0-ray*clamp(dot(p-a0,ray)/max(.01,dot(ray,ray)),0.,1.));
  if(d<1.38*tall||hide<(passage.y+.55*hash(gl_FragCoord.xy))*tall)discard;
 }
 if(leaf){
  vec4 a=texture2D(leaves,coord);
  vec3 face=normalize(cross(dFdx(p),dFdy(p)));
  float edge=smoothstep(.04,.31,abs(dot(face,v)));
  if(a.a*edge<.28+.108*hash(gl_FragCoord.xy))discard;
  color*=mix(a.rgb,sqrt(a.rgb),.52);
  color*=mix(.9,1.08,smoothstep(.36,.93,a.r));
  // Gold on the high, sun-facing tips and cooler midtones underneath.
  float tips=smoothstep(.22,.91,a.g+.18*face.y);
  vec3 newGrowth=mix(vec3(.84,.966,1.08),vec3(1.146,1.085,.836),tips);
  color*=mix(vec3(1.),newGrowth,smoothstep(.0,.13,color.g-color.r));
  n=normalize(n+vec3(a.g-.55,a.r-.42,.6-a.r)*.45);
 }else if(kind==10.){
  vec4 a=texture2D(atlas,coord);
  if(a.a<.42) discard;
  color=a.rgb;
 }
 if(dot(n,v)<0.&&!leaf&&kind!=18.)n=-n;
 vec3 surfaceN=n;
 vec3 w=n*n;w*=w;w/=dot(w,vec3(1.));
 float angle=1.-abs(n.y);
 vec3 q=p;
 float rough=.82,spec=.035,film=0.;
 float ao=1.;
 vec2 slope=vec2(0.);
 if(kind==18.&&coord.y>.0){
    float u=abs(coord.x-.5);
    float rib=abs(fract(coord.y*13.8-2.6*u)-.5);
    float light=1.-smoothstep(.0,.034,u);
    float stripe=.74+.48*field(coord*vec2(1.7,.45)+p.xz*.19);
    color*=stripe*(.982-.137*smoothstep(.35,.47,rib)+.29*light);
    n=normalize(n+vec3(.46*(coord.x-.5),light*.36,0.));
 }
 // Skip shared triplanar samples on wild terrain. Only town outskirts
 // need the two materials simultaneously for the paving transition.
 bool wildLand=kind==19.&&coord.y>=-.45;
 if(!leaf&&kind!=18.&&(!wildLand||coord.y>.0)){
  if(kind==6.||kind==17.)q*=abs(n.y)>.75?vec3(.22,1.,2.8):vec3(2.4,.33,2.4);
  if(kind==12.)q*=vec3(.32,.44,.32);
  vec4 base=tri(q*.162,w),grit=tri(q*.875,w);
  float patches=.52*base.r+.34*grit.r+.14*tri(q*3.1,w).r;
  float grain=grit.g-.5;
  float stain=field(vec2(p.x+p.z,p.y*.16)*.69+base.rr*.065);
  slope=(grit.gb-.5)*.49+(base.gb-.5)*.35;
  vec2 st=mapped(p,n);
  float near=1.-smoothstep(20.,50.,d);
  if(kind>=28.){
   // Fresh broken earth, crushed stone and timbers. The coarser rock
   // strata catch directional light, even on a steep crater wall.
   float strata=abs(fract(p.y*1.27+patches*2.35+.134*p.z)-.5);
   float gritEdge=smoothstep(.03,.176,strata);
   color*=.46+.47*patches+.45*grit.r+.18*gritEdge;
   slope*=1.24;
   rough=.92;
   spec=.024;
  }else if((kind==0.||kind==12.)&&streetKind==5.){
   // Iwa is dry. Iron and pale calcite follow the sediment beds, while
   // finer cracks expose the darker underside of each weathered ledge.
   float cliff=step(11.,kind);
   vec4 ochre=swatch(1.,st*.316);
   float horizontal=smoothstep(.71,.95,abs(n.y));
   float weather=field(p.xz*.014+p.y*.008);
   float r=p.y+.209*base.r+.047*grit.r+1.828*weather+.059*p.x-.036*p.z;
   vec2 layers=vec2(.019*(p.x+p.z),r*.147);
   float bedding=field(layers);
   float sandstone=field(layers*vec2(1.48,7.23));
   float seam=smoothstep(.122,.474,sandstone)*smoothstep(.21,.56,bedding);
   float lip=cliff*(1.-horizontal)*(1.-seam);
   float pit=1.-smoothstep(.19,.397,ochre.r);
   float line=abs(field(st*.137+.12*ochre.ar)+.19*base.r-.609);
   float fracture=(1.-smoothstep(.004,.024,line))*.86*smoothstep(.448,.733,weather+.206*base.r);
   float rust=smoothstep(.213,.659,.661*bedding+.27*weather+.116*grit.r);
   vec3 ironstone=vec3(.554,.287,.167);
   vec3 dry=mix(clr,ironstone,.108+.61*smoothstep(-.082,.031,clr.g-clr.r));
   vec3 tintStone=mix(vec3(.979,.842,.773),vec3(1.062,1.116,1.18),rust);
   color=dry*mix(vec3(1.),tintStone,cliff*(1.-horizontal));
   color=mix(color,vec3(.884,.644,.435),horizontal*cliff*(.089+.203*weather));
   color*=.818+.211*base.r+.129*grit.r+.27*(ochre.r-.542)+.079*grain;
   color*=1.-.311*lip-.177*pit-.331*fracture+.061*ochre.a;
   color+=vec3(.048,.038,.023)*cliff*smoothstep(.544,.735,sandstone)*(1.-horizontal);
   slope=slope*.61+.445*(ochre.gb-.5)+vec2(.015,.176)*lip;
   ao*=1.-.159*lip-.104*fracture;
   rough=.934;
   spec=.021;
  }else if(kind==0.||kind==12.){
   float vein=abs(grit.r-.42+(base.r-.5)*.72+.12*grain);
   float runoff=smoothstep(.5,.79,stain*.8+base.r*.2);
   float fissure=(1.-smoothstep(.0,.018,vein))*smoothstep(.44,.67,stain);
   color*=clamp(.65+.74*patches+.09*grain-.23*runoff*angle-.35*fissure,.26,1.3);
   if(kind==12.){
    float strata=field(vec2(p.x*.034+p.z*.019,p.y*.108)+.32*base.rr);
    color*=.84+.256*strata+.081*stain;
    float sediment=field(p.xy*vec2(.004,.084)+.105*base.r);
    color=mix(color,color*vec3(.72,.79,.78),smoothstep(.59,.82,sediment)*.73);
    vec4 fracture=swatch(1.,st*.195);
    float cavity=field(vec2(p.x-p.z,p.y)*.083+fracture.gb*.28);
    float lip=smoothstep(.29,.66,cavity+.062*grain);
    color*=.49+.39*lip+.44*fracture.a+.21*base.r;
    float growth=smoothstep(.56,.724,cavity+.24*n.y+.071*grain+.095*fracture.r);
    float humid=1.-smoothstep(.06,.22,climate.r-climate.b);
    if(abroad>.5&&p.y>-.6)color=mix(color,vec3(.226,.358,.136)*(.71+.56*grit.r),humid*growth*.72);
    slope=slope*.61+.48*(fracture.gb-.5);
   }else{
    color=mix(color,streetKind==1.?vec3(.654,.357,.182):vec3(.26,.32,.115),.68*(1.-smoothstep(.0,1.4,p.y))*smoothstep(.46,.71,stain));
    if(d<52.){
     vec4 plaster=swatch(1.,st*.457);
     float water=field(vec2((p.x+p.z)*.727,p.y*.065)+base.rr*.116);
     float wear=smoothstep(.39,.92,water+.19*patches-.12)*plaster.a;
     float soot=1.-smoothstep(-.05,.78,p.y-.32*stain);
     color*=mix(1.,.84+.27*plaster.r-.25*wear-.135*soot,near);
     slope+=.22*(plaster.gb-.5)*near;
    }
    slope*=.407;
   }
  }else if(kind==6.||kind==17.){
   bool wood=kind==6.;
   vec2 woodST=abs(n.y)>.75?st.yx:st;
   vec2 scale=wood?vec2(1.13,.345):vec2(.79,.315);
   vec4 bark=wood?swatch(0.,woodST*scale):swatch(2.,woodST*scale);
   color*=(.73+.54*patches)*(.59+.822*bark.r);
   if(!wood){
    color=mix(color,vec3(.341,.389,.166)*(.52+patches),smoothstep(.625,.877,bark.a+.17*(1.-smoothstep(0.,3.1,p.y))));
   }else{
    color=mix(color,color*vec3(1.22,1.31,1.49),bark.a*grit.r*.53);
    color=mix(color,vec3(dot(color,vec3(.29,.647,.063))),.104);
   }
   rough=wood?.62:.87;
   slope=slope*.32+(bark.gb-.5)*(wood?.38:.86);
  }else if(kind==24.){
    vec2 f=vec2((p.x+.2*p.z)*1.32,p.y*.19+time*2.7);
    float foam=field(f)+.53*field(f*vec2(.367,.529)+time*.62);
    color=mix(color*.64,vec3(.86,.99,1.),smoothstep(.54,.971,foam));
    slope=vec2(.12*foam,.073*field(f*2.7));
    rough=.25;spec=.13;
  }else if(kind==19.){
    // Ground colour comes from the same triangulation used for locomotion.
    if(coord.y<-.45){
      vec2 uv=p.xz*vec2(.042,.083);
      vec2 waves=texture2D(rock,uv+time*.036).gb+texture2D(rock,uv*2.17-time*.051).gb-1.;
      vec2 ripples=p.xz-hero.xz;
      float ring=length(ripples);
      slope=waves*.24+vec2(.058,.0)*sin(p.x*.716+p.z*2.3+time*2.);
      if(ring<2.8)slope+=.119*(ripples/(ring+.03))*sin(ring*23.-time*6.)*exp(-1.04*ring);
      color=vec3(.104,.382,.523)*(.84+.43*field(uv));spec=.34;rough=.163;
    }else{
      float trail=1.-smoothstep(2.07,3.8,coord.x+.68*base.r+grain*.39);
      vec3 path=mix(vec3(.688,.518,.316),color,.318+.28*coord.y);
      color=mix(color,path,trail*.968);
      color*=.535+.65*patches+.28*field(p.xz*.011)+.205*grain+.119*grit.r;
      slope*=.642;
      if(coord.y>.005){
        vec4 dust=swatch(1.,p.xz*.912);
        roadBed(p.xz,coord,d,base,grit,dust,color,slope,spec,rough,ao);
      }
      color=mix(color,vec3(.42,.367,.304)*(.49+patches),smoothstep(.072,.283,angle)*.83);
    }
  }else if(kind==5.){
   if(abroad>.5){color*=.655+.67*patches+.1*grain;slope*=.54;}
   else{
   float path=min(abs(p.x),abs(p.z-1.));
   float verge=smoothstep(3.,6.,path+base.r*3.);
   float weeds=smoothstep(.42,.64,field(p.xz*.052)*.58+patches*.47+.06*grain);
   float wheel=abs(abs(p.x)-1.2+.22*base.r);
   if(p.z>143.) {
    float trail=abs(p.x+.57+.65*sin(p.z*.31));
    float pathEdge=smoothstep(.72,2.4,trail+patches*1.14+.62*base.r+.41*field(p.xz*.87));
    color=mix(vec3(.636,.491,.324),mix(vec3(.336,.424,.168),vec3(.531,.602,.273),weeds),pathEdge);
    color*=.84+.32*field(p.xz*1.74)+.24*field(p.xz*5.9);
   }else color=mix(color,vec3(.44,.473,.228),verge*weeds);
   color*=.67+.55*patches+.14*grain+.14*grit.r-.116*(1.-smoothstep(.0,.15,wheel));
   slope*=.51;
   if(abs(p.x)<4.4 && p.z<133. && p.z> -34.){
    vec4 stone=texture2D(bonds,p.xz*vec2(.195,.183)+.0017*base.ra);
    vec4 sand=texture2D(gravel,p.xz*.323);
    float block=stone.a-.5;
    float joints=smoothstep(.0,.27,.54-stone.r);
    float age=smoothstep(.43,.64,.78*patches+.145*base.r+.098*grit.r);
    vec3 surface=vec3(.69,.606,.488)+block*vec3(.072,.048,.021);
    surface*=.244+1.173*stone.r+.26*patches+.08*grit.r;
    color=mix(color,surface,.94-.23*age);
    color=mix(color,vec3(.497,.393,.251)*(.42+sand.r),.56*age*smoothstep(.18,.67,sand.a));
    slope+=.91*(stone.gb-.5)+.214*(sand.gb-.5);
    ao*=1.-joints*.32;
    rough=.54+.29*base.r;
   }
  }}else if(kind==27.){
    // Bundles of rushes follow the roof fall. Overlapping courses vary
    // with eave height and end in a broken fringe of individual stalks.
    vec2 fiber=vec2(mix(p.x,p.z,smoothstep(.22,.62,abs(n.x))),p.y);
    vec4 bundles=mineral(fiber*vec2(.258,.314)+.032*base.ar,4.);
    vec4 reed=swatch(2.,fiber*vec2(1.43,.492)+.024*bundles.ra);
    float course=p.y*1.71+.28*base.a+.116*(bundles.r-.5)+.22*(reed.a-.5);
    float overlap=1.-smoothstep(.0,.234,fract(course));
    float lichen=smoothstep(.331,.646,.46*base.r+.34*bundles.r+.20*reed.a);
    float green=smoothstep(.014,.194,clr.g-clr.r);
    vec3 husk=mix(vec3(.683,.501,.263),vec3(.417,.494,.174),green);
    color=mix(husk,color,.37)*(.823+.246*lichen+.19*base.r);
    color*=.521+.46*bundles.r+.388*reed.r+.21*patches-.269*overlap;
    color=mix(color,vec3(.296,.316,.153),.19*lichen);
    slope+=.46*(bundles.gb-.5)+.521*(reed.gb-.5);
    ao*=.97-.162*overlap;
    rough=.927;spec=.016;
  }else if(kind==9.||kind==13.){
   vec2 st=(kind==9.?p.xz:p.zx)*vec2(3.9,2.65);
   float k=1.-smoothstep(.36,1.4,length(fwidth(st)));
   vec4 patina=texture2D(rock,st*vec2(.028,.057)+.08*base.ar);
   float stain=smoothstep(.397,.637,.45*patina.r+.31*base.r+.24*grit.r);
   float randomGlaze=hash(floor(st));
   color*=(.591+.72*patches+.121*(patina.r-.41))*mix(.96,tile(st)*(.915+.17*randomGlaze),k);
   color=mix(color,color*vec3(.743,.917,.866),stain*.72);
   ao*=1.-stain*.134;
   slope*=.35;
   float t=-.48*sin(st.x*6.283)*k;
   n=normalize(n+(kind==9.?vec3(t,0.,0.):vec3(0.,0.,t)));
   spec=.065;rough=.49;
  }else if(kind==14.){
   vec4 glaze=swatch(1.,st*.866);
   vec4 grit2=swatch(1.,st*3.71);
   float erosion=glaze.a*smoothstep(.32,.68,field(p.xz*.355)+.166*grit2.r);
   color*=(.68+.54*patches)*(.646+.708*glaze.r)*(.89+.214*grit2.r);
   color=mix(color,vec3(.524,.461,.353)*(.29+glaze.r),erosion*.34);
   slope=slope*.21+.244*(glaze.gb-.5)+.113*(grit2.gb-.5);
   rough=.372+.238*erosion+.1*grit2.r;spec=.089;
  }else if(kind==1.||kind==7.){
   vec2 local=coord.x>.29?coord:mapped(localP,localN);
   vec4 scratch=swatch(0.,local*vec2(7.7,.74));
   spec=.32;rough=.287+.118*base.r+.098*scratch.r;
   slope*=.097;color*=.78+.249*patches+.153*scratch.r;
  }else if(kind==2.||kind==21.||kind==22.||kind==23.){
   vec2 local=coord.x>.29?coord:mapped(localP,localN);
   if(kind==2.){
    vec4 thread=swatch(3.,local*3.28);
    vec4 fleck=texture2D(rock,local*2.8);
    float folds=field(local*vec2(4.2,9.)+fleck.g*.037);
    color*=.703+.37*thread.r+.149*fleck.r+.079*(fleck.g-.5)+.113*folds;
    slope=.211*(thread.gb-.5)+.098*(fleck.gb-.5);
    rough=.884;spec=.031;
   }else if(kind==23.){
    vec4 hide=swatch(1.,local*3.7);
    slope=.194*(hide.gb-.5);
    color*=.78+.336*hide.r+.129*hide.a;
    rough=.443+.242*hide.r;spec=.069;
   }else if(kind==21.){
    vec4 fibre=swatch(0.,local*vec2(3.9,.51));
    color*=.62+.7*fibre.r;
    slope=.071*(fibre.gb-.5);
    rough=.5;spec=.013;
   }else{
    color*=.95+.106*field(local*6.);
    slope*=.045;rough=.618;spec=.035;
   }
  }else if(kind==8.){
   rough=.23;spec=.14;slope*=.045;
  }else if(kind==11.){
   vec2 uv=p.xz*vec2(.083,.32)-time*.014;
   vec2 waves=texture2D(rock,uv).gb+texture2D(rock,uv*1.45+time*.05).gb-1.;
   slope=waves*.13+vec2(field(uv*1.35),field(uv*.74))*.047-.023;
   vec2 delta=p.xz-hero.xz;
   float l=length(delta);
   if(hero.y<.03&&l<2.)slope+=.069*(delta/(l+.03))*sin(l*22.-time*6.)*exp(-1.28*l);
   color*=.71+.64*field(uv);spec=.25;rough=.19;
  }else slope*=.152;
  if(d<107. && (kind==0.||kind==1.||kind==6.||kind==7.||kind==9.||kind==12.||kind==13.||kind==14.||kind==17.||kind==26.))
    finishSurface(p,n,st,kind,d,patches,grit,color,slope,spec,rough,ao);
  if(d<101.&&n.y>.95&&((kind==5.&&p.y>-.11)||
    (p.y>.024&&p.y<.136&&((kind==6.&&paving.w==4.)||(kind==1.&&paving.w==3.)))))
    deckFinish(p,kind,d,base,color,slope,spec,rough,ao,film);
 }
 if(wildLand&&coord.y<.234){
   vec3 wild=color;
   vec2 relief=slope;
   float wildSpec=spec,wildRough=rough,wildAO=ao;
   forestTrack(p,coord.x,n,d,clr,wild,relief,wildSpec,wildRough,wildAO);
   float verge=1.-smoothstep(.0,.234,coord.y);
   color=mix(color,wild,verge);
   slope=mix(slope,relief,verge);
   spec=mix(spec,wildSpec,verge);
   rough=mix(rough,wildRough,verge);
   ao=mix(ao,wildAO,verge);
 }
 if(!leaf&&kind!=18.)n=microNormal(n,slope);
 #ifndef DRAW_INK
 color=mix(vec3(.116,.073,.052)+color*.15,color,scar);
 #endif
 vec3 albedo=pow(max(color,vec3(.0001)),vec3(2.15));
 float basin=0.;
 vec3 drip=vec3(0.);
 #ifndef DRAW_INK
 if(storm.x>0.&&!leaf&&!indoors){
  // Rain darkens and polishes whatever faces up, more in the hollows.
  float wet=storm.x*smoothstep(.5,.93,surfaceN.y)*(1.-.45*smoothstep(.36,.62,field(p.xz*.21)));
  if(surfaceN.y>.84&&d<42.&&kind!=11.&&p.y<.24&&p.y>-.11){
   float pool=.73*field(p.xz*.081+.29)+.27*field(p.xz*.416);
   basin=smoothstep(.376,.586,pool)*wet*(1.-smoothstep(27.,42.,d));
   drip=drops(p.xz,d);
   n=normalize(mix(n,vec3(.13*drip.x,1.,.13*drip.y),.85*basin));
  }
  albedo*=1.-.42*wet;
  rough=mix(rough,.2,.72*wet);
  spec=mix(spec,.36,.6*wet);
 }
 #endif
 float ndl=dot(n,sun);
 float lit=shade(p,surfaceN,d)*cloudLight(p);
 vec3 uv=(actorVP*vec4(p+surfaceN*.012+sun*.011,1.)).xyz*.5+.5;
 if(max(abs(uv.x-.5),abs(uv.y-.5))<.498&&abs(uv.z-.5)<.5)lit*=softShadow(actorDepth,uv,.91/1536.);
 float nearHero=length(p-hero);
 ao*=.38+.62*smoothstep(.04,.67,nearHero);
 if(abroad<.5)ao*=.69+.31*smoothstep(.0,.55,p.y+.065);
 vec3 h=normalize(sun+v);
 float fres=pow(1.-clamp(dot(n,v),0.,1.),4.);
 // GGX microfacets and a height-correlated visibility term.
 float ndh=max(dot(n,h),.0), ndv=max(dot(n,v),.001), nl=max(ndl,.001);
 float a2=rough*rough*rough*rough;
 float den=ndh*ndh*(a2-1.)+1.;
 float distribution=a2/max(.000001,3.14159*den*den);
 float visibility=.5/(nl*sqrt(ndv*ndv*(1.-a2)+a2)+ndv*sqrt(nl*nl*(1.-a2)+a2));
 float shine=distribution*visibility*nl;
 float reflectance=spec+(1.-spec)*pow(1.-clamp(dot(h,v),.0,1.),5.);
 vec3 ambient=mix(vec3(.324,.23,.162),vec3(.322,.465,.692),n.y*.5+.5);
 vec3 r=reflect(-v,n);
 vec3 sky=mix(vec3(.153,.113,.098),vec3(.54,.72,.92),smoothstep(-.05,.39,r.y));
 sky+=pow(max(0.,dot(r,sun)),16.)*vec3(2.7,1.75,.87);
 vec3 lighting=vec3(2.43,1.993,1.412)*lit;
 if(dusk>.5){
   ambient=ambient*vec3(.77,.64,.85)+vec3(.057,.014,.025)*(.5+.5*n.y);
   lighting=vec3(3.47,1.53,.61)*lit;
   sky*=vec3(1.13,.68,.39);
 }
 if(night>.5){
   ambient*=vec3(.25,.36,.513);
   lighting=vec3(.282,.474,.891)*lit;
   sky*=vec3(.076,.124,.23);
 }
 if(storm.x>0.&&!indoors){
  // The moon still gives some shape to the night.
  lighting*=1.-(.9-.35*night)*storm.x;
  ambient=mix(ambient,dot(ambient,vec3(.34,.42,.24))*vec3(1.02,1.2,1.42),.86*storm.x)+vec3(.52,.64,.9)*storm.y*(.55+.45*n.y);
  sky=mix(sky,stormAir()*1.5,.88*storm.x);
 }
 if(!indoors) {
   lighting*=1.-.57*overcast;
   ambient+=vec3(.094,.134,.206)*overcast*(1.-.82*night);
   float bounce=(1.-max(0.,n.y))*(1.-.84*lit);
   ambient+=bounce*mix(vec3(.103,.061,.041),vec3(.035,.045,.089),max(storm.x,night));
 }
 vec3 c=albedo*(ambient+lighting*max(ndl,0.));
 if(leaf||kind==18.){
  float translucent=pow(max(0.,dot(-v,sun)),4.);
  c+=albedo*lighting*(.49*max(-ndl,0.)+.17+.39*translucent)+albedo*vec3(.196,.212,.133)*(1.-.86*night);
  if(abroad<.5&&p.z>140.)c+=albedo*vec3(.254,.42,.244)*(1.-.86*night-.55*dusk);
  if(kind==18.)c+=albedo*vec3(.091,.165,.029)*(1.-.83*night);
  float sparkle=pow(max(0.,dot(h,n)),25.);
  c+=lighting*.032*sparkle;
 }else{
  if(abroad<.5&&kind==5.&&p.z>143.)c+=albedo*vec3(.257,.248,.18)*(1.-.86*night-.55*dusk);
  c+=sky*(spec*(1.-rough)*.74+fres*(.055+.42*spec));
  c+=lighting*min(shine,8.)*reflectance*1.16*smoothstep(-.05,.15,ndl);
  if(kind==2.||kind==21.||kind==22.||kind==23.){
    float rim=pow(max(0.,dot(n,normalize(vec3(-.82,.51,-.17)))),2.8);
    vec3 fill=vec3(1.)-night*vec3(.55,.35,.17);
    if(kind==2.)c+=(albedo*.251+vec3(.007,.011,.016)+fres*vec3(.061,.099,.149)+rim*vec3(.124,.093,.074))*fill;
    if(kind==21.){
     vec3 along=normalize(vec3(-.206,.96,.237)-n*dot(n,vec3(-.206,.96,.237)));
     float dotHair=dot(h,along);
     float line=pow(max(.0,1.-dotHair*dotHair),27.);
     c+=fill*(vec3(.072,.093,.132)*line*(.18+.82*lit)+vec3(.092,.127,.18)*fres+.139*rim*vec3(1.,.663,.437));
    }
    if(kind==22.)c+=albedo*vec3(.36,.232,.203)*fill*(.86+.44*fres);
    if(kind==23.)c+=fill*(albedo*.132+fres*.047);
    if(kind==2.||kind==21.||kind==23.){
      // Soft backlight from the open sky, also visible on the shaded side of the street.
      float back=pow(1.-clamp(dot(n,v),0.,1.),2.24);
      float crown=smoothstep(-.4,.69,n.y-.22*n.x);
      c+=fill*vec3(.107,.158,.176)*back*crown*(.15+.85*ambient.g);
    }
   }
  if(basin>.001){
    vec3 gleam=mix(stormAir(),fogColor(r),.57);
    if(wetMirror>.001 && reflection>0.){
      vec4 proj=mirrorVP*vec4(p.x,0.,p.z,1.);
      vec2 uv=proj.xy/proj.w*.5+.5;
      float fade=1.-smoothstep(.413,.49,max(abs(uv.x-.5),abs(uv.y-.5)));
      vec2 offset=clamp(slope*.036+drip.xy*.037,vec2(-.04),vec2(.04));
      vec2 tap=uv+offset;
      vec3 image=.5*texture2D(mirror,tap).rgb+.25*texture2D(mirror,tap+vec2(.002,.006)).rgb+.25*texture2D(mirror,tap-vec2(.002,.006)).rgb;
      gleam=mix(gleam,min(vec3(3.),image),fade*wetMirror);
    }
    c=mix(c,gleam,basin*(.36+.56*fres));
    c+=basin*drip.z*vec3(.195,.244,.28)*(1.-.62*night);
  }
  if(film>.01&&reflection>0.&&wetMirror==0.){
    vec4 proj=mirrorVP*vec4(p.x,waterY,p.z,1.);
    vec2 uv=proj.xy/proj.w*.5+.5+slope*.093;
    float fade=1.-smoothstep(.435,.496,max(abs(uv.x-.5),abs(uv.y-.5)));
    vec3 image=.5*texture2D(mirror,uv).rgb+.25*texture2D(mirror,uv+.0018).rgb+.25*texture2D(mirror,uv-.0018).rgb;
    c=mix(c,image,film*fade*reflection*(.31+.46*fres));
  }
  if(kind==4.)c+=albedo*(2.7+night*5.+dusk*2.+storm.x*1.8*(1.-night));
  if(kind==8.){
    bool warm=color.r>color.b;
    c+=albedo*(warm?1.32+night: .095);
    if(!warm&&color.r>.23)c+=vec3(.89,.377,.078)*(.33*dusk+night+.5*storm.x*(1.-night));
    c=windowInterior(c,surfaceN,v,d);
   }
   if(kind==10.&&night>.5)c+=albedo*.34;
 }
 // One local light per pair of lanterns, attached to the same world
 // transforms as their stalls. Fade out at the edge of the lit street.
 if(lampCount>0 && d<38. && (night>.01||dusk>.01||storm.x>0.||streetKind==5.)){
   float glow=0.;
   for(int i=0;i<24;i++){
     if(i>=lampCount)break;
     vec4 lamp=bazaar[i];
     vec3 l=lamp.xyz-p;
     float r2=dot(l,l);
     if(r2<116.){
       float flicker=.959+.041*sin(3.21*time+lamp.z);
       if(basin>.0) c+=basin*lamp.w*vec3(1.,.39,.103)*lamplightOnWater(l,v,n.xz);
       glow+=lamp.w*flicker*(1.-smoothstep(27.,116.,r2))*(.321+.679*max(0.,dot(n,l*inversesqrt(r2+.01))))/(.57+r2);
     }
   }
   c+=glow*(.17+dusk*1.83+night*5.39+storm.x*1.6*(1.-night))*(albedo+.108)*vec3(1.,.382,.072)*(1.-smoothstep(23.,38.,d));
 }
 if(abroad<.5&&p.z>140.&&p.y<9.){
  vec3 lamp=vec3(sign(p.x)*4.2,1.42,147.+8.82*floor((p.z-147.)/8.82+.5))-p;
  float attenuation=smoothstep(140.,145.,p.z)/(.23+dot(lamp,lamp)*.81);
  c+=vec3(1.14,.418,.109)*attenuation*(.18+max(dot(n,normalize(lamp)),0.))*(.123+albedo)*(1.26+night*1.47);
 }
 if(abroad<.5&&abs(p.x)<9.&&p.y<8.){
   vec3 l=vec3(sign(p.x)*2.65,2.4,floor((p.z-4.4)/16.+.5)*16.+4.4)-p;
   float f=(1.-smoothstep(5.5,9.,abs(p.x)))*(1.-smoothstep(5.,8.,p.y))/(1.+dot(l,l)*.29);
   if(basin>.0)c+=basin*vec3(1.,.27,.048)*lamplightOnWater(l,v,n.xz)*(1.-smoothstep(5.5,9.,abs(p.x)));
   c+=vec3(1.,.36,.092)*(.46+dusk*1.35+3.35*night)*f*(albedo+.053)*(.62+max(dot(n,normalize(l)),0.));
 }
 if(night>.5){
   if(kind==12.) c+=albedo*(.14+.52*max(0.,dot(n,normalize(vec3(-.84,-.61,.66)))))*vec3(.56,.74,1.);
   if(length(p.xz-vec2(0.,-55.))<22.)c+=albedo*vec3(1.,.51,.19)*(.057+.84*exp(-length(p-vec3(0.,21.,-36.5))*.12));
   c+=vec3(.012,.017,.024);
 }
 if(kind==24.)c+=vec3(.061,.191,.212)*albedo;
 if(kind==19.&&coord.y<-.45)c+=vec3(.064,.154,.237)*(.4+.56*fres)*(1.-night*.89);
 if(abroad>.5)c=mix(c,c*climate*1.24,.15+.12*mist);
 c*=ao;
 #ifndef DRAW_INK
 if(kind==29.)fractureLight(c,p,coord,roadFrame,time,rock);
 #endif
 vec3 to=flare.xyz-p;
 c+=flareTint*flare.w*(albedo+.16)*(.34+max(0.,dot(n,normalize(to))))/(.49+dot(to,to));
 if(spellCount>0)c+=spellGlow(p,n)*(albedo+.05);
 if(kind==11.||(kind==19.&&coord.y<-.45)){
    float depth=kind==19.?smoothstep(.45,1.,-coord.y):coord.y>1.5?coord.x:.8;
    c=lake(p,v,kind==19.?vec3(.182,.437,.55):clr,d,depth,lit,max(.67,ao));
 }
 float vista=(1.-abroad)*smoothstep(119.,165.,hero.z)*smoothstep(24.,36.,p.y)*smoothstep(87.,98.,-p.z);
 if(kind==12.) c*=mix(vec3(1.),vec3(1.37,1.55,1.72),vista*(1.-night));
 c=mix(c,fogColor(-v),haze(d,p.y)*(1.-.77*vista));
 gl_FragColor=vec4(c,1.);
}`
const skyVert = `varying vec3 dir;
void main(){dir=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`
const skyFrag =
  common +
  `
uniform float polar;
varying vec3 dir;
float density(vec2 a,float h){
 vec2 p=a+vec2(.041,.032)*h;
 float n=field(p*.52)*.63+field(p*1.5)*.24+field(p*3.8)*.10+field(p*11.)*.03;
 return smoothstep(.47,.662,n-.145*h*h);
}
void main(){
 vec3 d=normalize(dir);float s=clamp(dot(d,sun),0.,1.);
 float y=max(.001,d.y);
 vec3 c=mix(vec3(.19,.523,.93),vec3(.012,.148,.434),smoothstep(.09,.59,y));
 if(night>.5){
  vec2 q=d.xz/(y+.85)*283.;
  float star=smoothstep(.988,1.,hash(floor(q)))*pow(max(0.,1.-length(fract(q)-.5)*2.),4.);
  c=vec3(.005,.017,.063)+vec3(star*1.35);
  // A veil of light behind the clouds, only on the northern ice fields.
  if(polar>.5){
   vec2 w=d.xz/(y+.32);
   float across=dot(w,vec2(.913,.41));
   float along=dot(w,vec2(-.41,.913));
   float arc=abs(along)+.19*sin(4.3*across+time*.068)+.31*field(w*1.5+time*.019);
   float shafts=field(vec2(across*17.+.16*time,along*.7));
   float band=smoothstep(.71,1.56,arc)*(1.-smoothstep(1.562,1.653,arc));
   vec3 tint=mix(vec3(.134,.073,.545),vec3(.014,.806,.384),smoothstep(.88,1.61,arc));
   c+=tint*band*(.32+.41*shafts)*(.26+.75*field(w*.95+time*.023));
  }
 }else if(dusk>.5){
   float glow=pow(s,3.);
   vec3 rim=mix(vec3(.865,.286,.274),vec3(2.46,.86,.206),glow);
   vec3 rose=mix(vec3(.29,.156,.356),vec3(1.13,.37,.226),glow);
   c=mix(mix(rim,rose,smoothstep(.02,.31,y)),vec3(.051,.092,.259),smoothstep(.16,.76,y));
 }
 vec2 uv=d.xz/(y+.076)*.187+vec2(time*.00074+.11,.335);
 for(int i=6;i>=0;i-=CLOUD_STEP){
  float h=(float(i)-3.)*.31;
  vec2 p=uv*(1.+h*.119);
  float den=density(p,h);
  float l=density(p+sun.xz*.026,h+.37);
  vec3 cl=mix(vec3(2.44,2.24,2.09),vec3(.48,.574,.79),smoothstep(.0,.9,l-.23*h));
  if(dusk>.5)cl=mix(vec3(2.1,1.021,.441),vec3(.284,.161,.276),smoothstep(.0,.83,l-.28*h));
  if(night>.5)cl*=vec3(.018,.034,.079);
  float lining=(1.-smoothstep(.03,.46,l))*(1.-smoothstep(.2,.8,den));
  cl+=lining*pow(s,4.)*mix(vec3(1.,.79,.52),vec3(2.63,1.34,.46),dusk)*(1.-night);
  c=mix(c,cl,den);
 }
 if(storm.x>0.||overcast>0.){
  // One low ceiling that moves, darker in its folds, lit from inside by a flash.
  vec2 q=d.xz/(y+.16)*.31+vec2(time*.0052,time*.0023);
  float fold=field(q)*.58+field(q*2.7+.31)*.29+field(q*7.1)*.13;
  vec3 roof=stormAir()*mix(.5,1.62,smoothstep(.3,.72,fold))+vec3(.5,.56,.74)*storm.y*smoothstep(.36,.7,fold);
  float cover=storm.x+overcast*smoothstep(.13,.75,fold);
  c=mix(c,roof,clamp(cover,0.,1.));
 }
 c+=mix(vec3(1.,.72,.46),vec3(.033,.077,.139),night)*(pow(s,9.)*.58+pow(s,55.)*2.)*(1.-storm.x);
 if(abroad>.5&&night<.5&&dusk<.5)c=mix(c,climate,(.051+.58*mist));
 c=mix(fogColor(d),c,smoothstep(.01,.27,y));
 float disc=1.-smoothstep(.033+.013*dusk,.034+.013*dusk,length(d-sun));
 vec3 amber=mix(vec3(1.,.86,.64),vec3(1.,.552,.215),dusk);
 c+=mix(amber,vec3(.15,.26,.4),night)*(pow(s,330.)*1.64+disc*16.)*(1.-storm.x)*(1.-.88*overcast);
 gl_FragColor=vec4(c,1.);
}`
const postVert = `
varying vec2 uv0;
void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const postFrag =
  common +
  `
varying vec2 uv0;
uniform sampler2D frame,depthTex;

uniform mat4 invVP;
uniform mat4 invEye;
uniform vec2 pixel;
${spellPost}
${mangaPanel}
// Seen from the lens instead of the world: a kilometre from the origin, 32 bits
// no longer tell two dots of a face apart, and the contact shadow drew lines on it.
vec3 seen(vec2 uv){
 vec4 q=invEye*vec4(uv*2.-1.,texture2D(depthTex,uv).r*2.-1.,1.);
 return q.xyz/q.w;
}
vec3 pos(vec2 uv){
 float z=texture2D(depthTex,uv).r;
 vec4 q=invVP*vec4(uv*2.-1.,z*2.-1.,1.);
 return q.xyz/q.w;
}
${outline}
${filmLight}
vec3 grade(vec3 c){
 c*=.645;
 c=max(c-vec3(.009,.004,.002),0.);
 c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
 return pow(c,vec3(.523));
}
// One pixel without a value would spread over its whole neighbourhood.
bool sound(vec3 c){return all(greaterThan(c,vec3(-1.)))&&all(lessThan(c,vec3(1e3)));}
void main(){
 vec2 uv=uv0;
 vec3 p=pos(uv),v=p-eye;
 float d=length(v);v/=d;
 float sky=0.;
 if(craftOn>.5){
   if(waveCount>0){
     uv=spellWarp(uv,eye,v,d,pixel.y/pixel.x);
     p=pos(uv);v=p-eye;d=length(v);v/=d;
   }
   sky=step(.99999,texture2D(depthTex,uv).r);
 }
 vec4 raw=texture2D(frame,uv);
 if(craftOn>.5&&fringe>.0001){
   vec2 o=(uv-.5)*fringe*4.;
   raw.r=texture2D(frame,uv+o).r;raw.b=texture2D(frame,uv-o).b;
 }
 if(!sound(raw.rgb))raw=vec4(0.,0.,0.,1.);
 float actor=1.-raw.a;
 vec3 c=raw.rgb;
 float noise=hash(gl_FragCoord.xy);
 // When the player zooms in, focus on the face. The near-side rejection
 // keeps foreground hair, ribbons and the sword from bleeding into the sky.
 float focus=distance(hero+vec3(0.,1.475,0.),eye);
 // Against a wall the lens passes in front of the hero: nothing to focus on.
 float aperture=(1.-smoothstep(1.17,3.27,focus))*smoothstep(.62,.95,focus);
 focus=mix(focus,distance(subjectPoint+vec3(0.,1.515,0.),eye),speaking);
 aperture=mix(aperture,1.,speaking);
 if(indoors)aperture=0.;
 float coc=aperture*smoothstep(.57,3.3,d-focus);
 if(coc>.01){
   vec3 sum=c;
   float total=1.;
   vec2 tap=vec2(cos(noise*6.283),sin(noise*6.283));
   int focusTaps=lowPower?4:FOCUS_TAPS;
   for(int i=0;i<focusTaps;i++){
     tap=mat2(-.737,.676,-.676,-.737)*tap;
     vec2 offset=tap*vec2(pixel.x/pixel.y,1.)*.007*coc*sqrt((float(i)+1.)/float(focusTaps));
     float nearer=smoothstep(.52,1.77,distance(pos(uv+offset),eye)-focus);
     vec3 seat=texture2D(frame,uv+offset).rgb;
     if(!sound(seat))continue;
     sum+=seat*nearer;
     total+=nearer;
   }
   c=sum/total;
 }
 vec3 near=seen(uv);
 vec3 norm=normalize(cross(dFdx(near),dFdy(near)));
 float occlusion=0.;
 vec3 bloom=vec3(0.);
 float closeup=1.-smoothstep(.85,2.1,distance(p,hero+vec3(0.,1.24,0.)));
 // One contact kernel for the whole body. At walking distance it
 // spans a belt, a cuff or the lip of a collar. Keep the smaller
 // portrait radius to avoid shadowing the eyes with the entire head.
 float body=actor*smoothstep(1.62,4.62,d*spanPerMetre);
 float radius=mix(mix(.48,.189,closeup),.061,actor);
 float scale=clamp(mix(radius,.107/spanPerMetre,body)/d,.003,.11);
 // Keep contact shading on small folds coherent at portrait scale.
 float angle=noise*mix(6.28,lowPower?3.14:1.55,actor);
 vec2 spin=vec2(cos(angle),sin(angle));
 // Lower sample counts under sustained load, without compiling another
 // program mid-fight. Keep the kernel radius and integrated light unchanged.
 int lightTaps=lowPower?3:LIGHT_TAPS;
 for(int i=0;i<lightTaps;i++){
   spin=mat2(-.737,.676,-.676,-.737)*spin;
   float r=(float(i)+.55)/float(lightTaps);
   vec2 offset=spin*r*vec2(pixel.x/pixel.y,1.);
   // Match depth to the sampled texel centre on a distant limb.
   // Fractional offsets would give flat surfaces a stippled shadow.
   vec2 tap=offset*scale;
   if(body>.0)tap=mix(tap,floor(tap/pixel+.5)*pixel,body);
   vec3 diff=seen(uv+tap)-near;
   float l=length(diff);
   float range=mix(mix(.81,.248,closeup),.087,actor)+body*.072;
   float horizon=max(0.,dot(diff,norm)/(.001+l)-.101);
   float cover=1.-smoothstep(mix(.021,.009,actor)+body*.012,range,l);
   // Sky-facing contacts are darker on the underside of an overlap.
   occlusion+=horizon*cover*(1.+body*(.26+.54*clamp(diff.y/(.001+l),0.,1.)));
   vec4 highlight=texture2D(frame,uv+offset*.025);
   if(sound(highlight.rgb))bloom+=max(highlight.rgb-.96,0.)*highlight.a;
 }
 occlusion*=12./float(lightTaps);
 bloom*=12./float(lightTaps);
 // Fine cast shadows are already drawn on the characters. Keep the larger
 // contact shadow, without stippling the ink on the eyes and mouth.
 c*=1.-(1.-(lowPower?.55:.35)*actor)*(.72-.026*closeup)*(1.-coc)*clamp(occlusion*.224,0.,1.)*(1.-smoothstep(42.,141.,d));
 c+=bloom*.017;
 float len=min(80.,d);
 vec3 air=vec3(0.);
 float g=max(0.,dot(v,sun));
 int fogTaps=lowPower?3:FOG_TAPS;
 if(!indoors)for(int i=0;i<fogTaps;i++){
   float t=(float(i)+noise)/float(fogTaps);
   vec3 q=eye+v*len*t;
   float low=exp(-max(.0,q.y-.29)*.69);
   float mist=exp(-abs(q.y-.59)*1.3)*smoothstep(3.,16.,len*t);
   float drift=smoothstep(.24,.73,field(q.xz*.027+vec2(time*.004,q.y*.043)));
   float light=sampleDepth(q);
   vec3 shafts=mix(vec3(1.,.82,.54),vec3(1.,.487,.207),dusk);
   float path=(.00134+.028*pow(g,9.)+.0021*dusk)*(1.-storm.x)*(1.-.62*overcast);
   vec3 shaft=shafts*light*path;
   air+=(shaft*(.42+drift)+((.001+.002*light)*low+.005*mist*drift)*drift*vec3(.51,.79,.92))*exp(-len*t*.038);
 }
 c+=air*(1.-.58*body*(1.-smoothstep(17.,48.,d)))*len/float(fogTaps)*mix(vec3(1.,.87,.77),vec3(.024,.079,.157),night);
 c+=bloom*(night*.015+dusk*.012);
 c=printLight(c,actor,d);
 float spellMask=0.;
 if(craftOn>.5){
   c=spellDim(c,sky)+spellAir(eye,v,d);
   spellMask=clamp(texture2D(veil,uv).a,0.,1.);
   c=spellOver(c,uv);
 }
 vec2 edge=(uv-.5)*vec2(1.22,1.);
 float vg=dot(edge,edge);
 c*=1.-.56*vg;
 c=grade(c); c=mix(vec3(dot(c,vec3(.24,.62,.14))),c,1.068);
 c+=(noise-.5)*.015*(1.-actor);
 float inkLine=drawInk(uv,actor,d,focus,aperture)*(1.-spellMask);
 c=mix(c,vec3(.065,.037,.057),inkLine*.71);
 if(manga.x>.001)c=mangaPage(c,uv0,pixel.y/pixel.x,rock);
 // Carry the current projected body size through the existing colour
 // target. The last pass can distinguish a thin belt from stray foliage.
 gl_FragColor=vec4(c,1.-body*(1.-coc)*(1.-spellMask));
}`

// Resolve fine, high-contrast stone and foliage silhouettes along the local edge.
const edgeFrag = `
uniform sampler2D imageTex;
uniform vec2 pixel;
varying vec2 uv0;
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
 vec2 uv=uv0;
 vec4 film=texture2D(imageTex,uv);
 float actor=1.-film.a;
 vec3 mid=film.rgb;
 float l=lum(mid);
 vec3 tl=texture2D(imageTex,uv+pixel*vec2(-1.,1.)).rgb;
 vec3 tr=texture2D(imageTex,uv+pixel*vec2(1.,1.)).rgb;
 vec3 bl=texture2D(imageTex,uv+pixel*vec2(-1.,-1.)).rgb;
 vec3 br=texture2D(imageTex,uv+pixel*vec2(1.,-1.)).rgb;
 float a=lum(tl), b=lum(tr), c=lum(bl), d=lum(br);
 // Suppress subpixel speckles on distant surfaces while preserving actual edges.
 float lowest=min(min(a,b),min(c,d)),highest=max(max(a,b),max(c,d));
 float rogue=smoothstep(.084,.27,lowest-l)*(1.-smoothstep(.019,.12,highest-lowest));
 vec3 average=(tl+tr+bl+br)*.25;
 mid=mix(mid,average,rogue*(.84-.27*actor));
 // Recover subtle local contrast using the four taps already needed for
 // antialiasing. Do not sharpen high-contrast ink outlines or outliers.
 float detail=clamp(l-lum(average),-.055,.055);
 mid+=detail*(.42+.37*actor)*(1.-smoothstep(.085,.24+.12*actor,highest-lowest))*(1.-rogue);
 l=lum(mid);
 float lo=min(l,min(min(a,b),min(c,d))),hi=max(l,max(max(a,b),max(c,d)));
 if(hi-lo<.036){gl_FragColor=vec4(mid,1.);return;}
 vec2 dir=vec2(c+d-a-b,a+c-b-d);
 float rcp=1./(min(abs(dir.x),abs(dir.y))+max(.009,(a+b+c+d)*.033));
 dir=clamp(dir*rcp,vec2(-6.),vec2(6.))*pixel;
 vec3 inner=(texture2D(imageTex,uv+dir/6.).rgb+texture2D(imageTex,uv-dir/6.).rgb)*.5;
 vec3 outer=inner*.5+(texture2D(imageTex,uv+dir*.5).rgb+texture2D(imageTex,uv-dir*.5).rgb)*.25;
 float k=lum(outer);
 vec3 result=mix((k<lo||k>hi)?inner:outer,mid,rogue);
 gl_FragColor=vec4(mix(mid,result,smoothstep(.036,.16,hi-lo)*(.87-.19*actor)),1.);
}`

// Bake the first mip level directly for small-memory devices. The
// underlying pattern stays in world units. Never scale UI or face art.
function halfMap(texture) {
  const { data, width, height } = texture.image
  const pixels = new Uint8Array(data.length / 4)
  const stride = 4 * width
  let k = 0
  for (let y = 0; y < height; y += 2)
    for (let x = 0; x < width; x += 2)
      for (let c = 0; c < 4; c++) {
        const i = y * stride + x * 4 + c
        pixels[k++] = (data[i] + data[i + 4] + data[i + stride] + data[i + stride + 4] + 2) >> 2
      }
  texture.image = { data: pixels, width: width / 2, height: height / 2 }
}

function depth(size) {
  size = Math.floor(size)
  const tex = new T.DepthTexture(size, size, T.UnsignedIntType)
  tex.magFilter = tex.minFilter = T.LinearFilter
  tex.compareFunction = T.LessEqualCompare
  // Only depth is sampled. Use a single byte for the unused colour attachment.
  return new T.WebGLRenderTarget(size, size, { format: T.RedFormat, depthTexture: tex })
}
export function lighting(renderer, scene, camera, atlas, leaves, mobile = false, limited = false) {
  const sun = V(-0.952, 0.827, 0.6).normalize()
  const gl = renderer.getContext()
  const maxSide = Math.min(renderer.capabilities.maxTextureSize, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
    ...gl.getParameter(gl.MAX_VIEWPORT_DIMS))
  const size = Math.min(limited ? 0.3125 : mobile ? 0.375 : 0.625, maxSide / 4096)
  const shadow = depth(4096 * size),
    subject = depth(1024 * size),
    skylight = depth(768 * size),
    close = depth(3072 * size),
    actor = depth(1536 * size)
  const type = !limited && (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'))
    ? T.HalfFloatType : T.UnsignedByteType
  const frame = new T.WebGLRenderTarget(1, 1, {
    type,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  const film = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const mirror = new T.WebGLRenderTarget(1, 1, { type })
  const reflected = new T.PerspectiveCamera()
  const staticWorld = new T.Scene(),
    actors = new T.Scene()
  scene.add(staticWorld, actors)
  camera.layers.enable(2)
  const wind = windField(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const u = {}
  for (const [k, value] of Object.entries({
    ...fractureUniforms(),
    mirror: null,
    mirrorVP: new T.Matrix4(),
    waterY: -0.63,
    lakeView: 0,
    paving: new T.Vector4(),
    streetKind: 0,
    lampCount: 0,
    provinceInk: V(),
    avenue: 0,
    minerals: materials(mobile ? 384 : 768),
    bonds: flagstones(),
    courtyard: null,
    mappedTown: 0,
    marketAxis: new T.Vector4(),
    treads: Array.from({ length: 16 }, () => new T.Vector4(0, 0, 0, -100)),
    polar: 0,
    bazaar: Array.from({ length: 24 }, () => new T.Vector4(0, 0, 0, 0)),
    terrainOffset: new T.Vector2(),
    reflecting: 0,
    speaking: 0,
    staged: 0,
    indoors: false,
    fastLight: false,
    lowPower: false,
    abroad: 0,
    climate: V(0.508, 0.682, 0.91),
    mist: 0,
    storm: new T.Vector2(),
    overcast: 0,
    wetMirror: 0,
    breeze: new T.Vector4(),
    reflection: 0,
    rock: quarry(),
    ...surfaces(),
    ...forestFloor(),
    time: 0,
    night: 0,
    dusk: 0,
    sun,
    eye: camera.position,
    hero: V(),
    passage: new T.Vector2(1.24, 1.06),
    atlas,
    leaves,
    ...spellUniforms(),
    flareTint: V(1, 0.26, 0.046),
    flare: new T.Vector4(0, 0, 0, 0),
    solar: shadow.depthTexture,
    localDepth: close.depthTexture,
    actorDepth: actor.depthTexture,
    fineShadows: true,
    subjectDepth: subject.depthTexture,
    skyDepth: skylight.depthTexture,
    subjectVP: new T.Matrix4(),
    skyVP: new T.Matrix4(),
    portraitKey: V(),
    portraitZoom: 1,
    spanPerMetre: 1,
    bladeStart: new T.Vector4(0, 0, 0, 0),
    bladeEnd: V(),
    spiritLight: [new T.Vector4(0, 0, 0, 0), new T.Vector4(0, 0, 0, 0)],
    spiritColor: [V(), V()],
    subjectPoint: V(),
    sunVP: new T.Matrix4(),
    localVP: new T.Matrix4(),
    actorVP: new T.Matrix4(),
    depthTex: frame.depthTexture,
    frame: frame.texture,
    invVP: new T.Matrix4(),
    invEye: new T.Matrix4(),
    imageTex: film.texture,
    pixel: new T.Vector2(),
  }))
    u[k] = { value }
  if (limited) for (const map of [u.gravel, u.sward, u.bonds]) halfMap(map.value)
  const make = (vertexShader, fragmentShader, extra = {}) =>
    new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: u, side: T.DoubleSide, ...extra })
  const mat = make(worldVert, worldFrag, { defines: { SHARE_COORDS: 1 } })
  mat.defaultAttributeValues.anchor = [0, 0, 0]
  mat.defaultAttributeValues.soilKind = [0, 0, 0, 0]
  mat.defaultAttributeValues.trailFrame = [0, 0, 0, 0]
  const celMat = make(worldVert, worldFrag, { defines: { DRAW_INK: 1 } })
  celMat.userData.compactShadows = true
  celMat.userData.compactActors = mobile
  const sky = new T.Mesh(
    new T.BoxGeometry(2, 2, 2),
    make(skyVert, skyFrag, { depthWrite: false, side: T.BackSide, defines: { CLOUD_STEP: mobile ? 3 : 1 } }),
  )
  sky.frustumCulled = false
  sky.renderOrder = 10
  scene.add(sky)
  const spells = aether(renderer, camera, u, { frame, mobile })
  const lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  function pass(src, defines = {}) {
    let s = new T.Scene()
    s.add(new T.Mesh(new T.PlaneGeometry(2, 2), make(postVert, src, { defines, depthTest: false, depthWrite: false })))
    return s
  }
  const post = pass(postFrag, {
      FOCUS_TAPS: mobile ? 8 : 22,
      LIGHT_TAPS: mobile ? 5 : 12,
      FOG_TAPS: mobile ? 5 : 14,
    }),
    finish = pass(edgeFrag)
  const castMaterial = (defines) =>
    make(
      worldVert,
      `varying vec2 coord;flat varying float kind;varying vec3 p;uniform sampler2D leaves;
 ${fractureShader}
 void main(){
   #ifndef DRAW_INK
   fractureEdge(p,kind,coord);
   #endif
   if(kind==3.&&texture2D(leaves,coord).a<.45)discard;
   gl_FragColor=vec4(0.);
 }`,
      { colorWrite: false, defines },
    )
  const caster = castMaterial({}),
    actorCaster = castMaterial({ DRAW_INK: 1 })
  // Let the GPU compile the first outdoor passes while the CPU generates
  // the village. No draws, polling or wait for completion. Compile against
  // the right target so the screen pass gets its own colour space.
  if (renderer.extensions.has('KHR_parallel_shader_compile')) {
    const back = renderer.getRenderTarget()
    const preview = new T.Mesh(sky.geometry, [mat, celMat, caster, actorCaster, sky.material])
    const instances = new T.InstancedMesh(sky.geometry, [mat, caster], 1)
    try {
      renderer.setRenderTarget(film)
      renderer.compile(preview, camera, scene)
      renderer.compile(instances, camera, scene)
      instances.setColorAt(0, new T.Color())
      renderer.compile(instances, camera, scene)
      renderer.compile(post, lens)
      renderer.setRenderTarget(null)
      renderer.compile(finish, lens)
    } finally {
      instances.dispose()
      renderer.setRenderTarget(back)
    }
  }

  function bake(world, target, vp, size, dist, direction = sun) {
    const cam = new T.OrthographicCamera(-size, size, size, -size, 0.1, dist * 2)
    cam.userData.actorShadow = target === actor
    return (center, subjects = world, zoom = 1) => {
      if (cam.zoom !== zoom) {
        cam.zoom = zoom
        cam.updateProjectionMatrix()
      }
      cam.position.copy(direction).multiplyScalar(dist).add(center)
      cam.lookAt(center)
      cam.updateMatrixWorld()
      vp.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
      subjects.overrideMaterial = world === actors ? actorCaster : caster
      renderer.setRenderTarget(target)
      renderer.render(subjects, cam)
      subjects.overrideMaterial = null
    }
  }
  const far = bake(staticWorld, shadow, u.sunVP, 219, 355)
  const near = bake(staticWorld, close, u.localVP, 48, 154)
  const movable = bake(actors, actor, u.actorVP, 13, 35)
  // The wide map covers the streets. A small second cascade resolves
  // the millimetre-scale shadows of bangs, fingers and zips on our subject.
  const portraitShadow = bake(actors, subject, u.subjectVP, 1.22, 5)
  // Use the existing second close-up map for the broad light on the face.
  // Its direction is shared by the two character shaders at every distance.
  const openSky = bake(actors, skylight, u.skyVP, 1.27, 4, u.portraitKey.value)
  const center = V(), forward = V(), aim = V()
  const cached = V(0, -100, 0)
  const resolution = adaptiveResolution(mobile)
  let dirty = true
  const sunOrigin = V()
  function invalidate() {
    dirty = true
  }
  function resize() {
    resolution.reset()
    if (!innerWidth || !innerHeight) return
    const [w, h] = renderSize(innerWidth, innerHeight, devicePixelRatio, mobile, resolution.scale, maxSide, limited)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    if (frame.width === w && frame.height === h && renderer.domElement.width === w && renderer.domElement.height === h) return
    renderer.setSize(w, h, false)
    frame.setSize(w, h)
    film.setSize(w, h)
    mirror.setSize(Math.ceil(w * 0.61), Math.ceil(h * 0.61))
    u.pixel.value.set(1 / w, 1 / h)
  }
  function adapt(seconds) {
    if (resolution.sample(seconds)) resize()
  }
  // In the Leaf the river alone reads the mirror: a flat band between two quays.
  // What the lens can see of it, as a rectangle of the mirror. Null when it sees
  // none, whatever stands in front. Anywhere else water may lie at any place.
  const whole = [0, 0, 1, 1]
  const planes = [[1, 0, 0, 1.06], [-1, 0, 0, 1.06], [0, 1, 0, 1.06], [0, -1, 0, 1.06], [0, 0, 1, 1]]
  const lensVP = new T.Matrix4()
  function visibleWater() {
    const { x, y, z } = camera.position
    if (u.abroad.value || Math.abs(x) > 96 || y < 0.12) return whole
    // The edge of the quay hides the water at its feet, and all of it from far enough.
    let low = 16.5, high = 31.5
    if (z > 31) high = Math.min(high, 31 - (0.5 * (z - 31)) / y)
    if (z < 17) low = Math.max(low, 17 + (0.5 * (17 - z)) / y)
    if (low >= high) return null
    const a = lensVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements,
      b = u.mirrorVP.value.elements, level = u.waterY.value
    // Each corner in the clip space of the lens, then its place in the mirror.
    const corner = (x, z) => {
      const row = (m, i) => m[i] * x + m[i + 4] * level + m[i + 8] * z + m[i + 12]
      return [row(a, 0), row(a, 1), row(a, 2), row(a, 3), row(b, 0), row(b, 1), row(b, 3)]
    }
    let shape = [corner(-900, low), corner(900, low), corner(900, high), corner(-900, high)]
    for (const [px, py, pz, pw] of planes) {
      const side = shape.map((c) => c[0] * px + c[1] * py + c[2] * pz + c[3] * pw), kept = []
      shape.forEach((c, i) => {
        const j = (i + 1) % shape.length
        if (side[i] >= 0) kept.push(c)
        if (side[i] >= 0 !== side[j] >= 0) {
          const t = side[i] / (side[i] - side[j])
          kept.push(c.map((v, k) => v + (shape[j][k] - v) * t))
        }
      })
      shape = kept
      if (!shape.length) return null
    }
    // The waves look for their reflection beside the point, at most this far.
    const us = shape.map((c) => 0.5 + (0.5 * c[4]) / c[6]), vs = shape.map((c) => 0.5 + (0.5 * c[5]) / c[6])
    return [clamp(Math.min(...us) - 0.08), clamp(Math.min(...vs) - 0.2), clamp(Math.max(...us) + 0.08), clamp(Math.max(...vs) + 0.2)]
  }
  // Same picture, but only that rectangle is drawn: the rest of the town is culled.
  function crop([l, b, r, t]) {
    const w = mirror.width, h = mirror.height
    const x0 = Math.floor(l * w), y0 = Math.floor(b * h), x1 = Math.ceil(r * w), y1 = Math.ceil(t * h)
    mirror.viewport.set(x0, y0, x1 - x0, y1 - y0)
    mirror.scissor.copy(mirror.viewport)
    mirror.scissorTest = x1 - x0 < w || y1 - y0 < h
    if (!mirror.scissorTest) return
    const e = reflected.projectionMatrix.elements, cx = (x0 + x1) / w - 1, cy = (y0 + y1) / h - 1
    for (let i = 0; i < 16; i += 4) {
      e[i] = ((e[i] - cx * e[i + 3]) * w) / (x1 - x0)
      e[i + 1] = ((e[i + 1] - cy * e[i + 3]) * h) / (y1 - y0)
    }
    reflected.projectionMatrixInverse.copy(reflected.projectionMatrix).invert()
  }
  let village = null
  function setVillageView(view) { village = view }
  function draw(time, player, room = null) {
    const fast = mobile || resolution.reducedEffects
    u.fastLight.value = fast
    u.lowPower.value = resolution.reducedEffects
    const views = !room && village?.home.visible ? village : null
    if (views) views.select(camera.position, fast)
    try {
      drawScene(time, player, room, views, fast)
    } finally {
      views?.restore()
    }
  }
  function drawScene(time, player, room, views, fast) {
    u.time.value = time
    wind(u.breeze.value, time, u.storm.value.x, u.night.value, !!room)
    u.spanPerMetre.value = 2 / camera.projectionMatrix.elements[5]
    u.hero.value.copy(player)
    // The spell clock stops indoors: the blast stays out in the street.
    if (room && !u.indoors.value) u.craftOn.value = u.spellCount.value = u.manga.value.x = u.flare.value.w = 0
    u.indoors.value = !!room
    u.solar.value = room ? actor.depthTexture : shadow.depthTexture
    u.localDepth.value = room ? actor.depthTexture : close.depthTexture
    // The room shares the actor shadow pass. Its ceiling and translucent
    // paper screens only render on layer 2, outside the shadow camera.
    if (room) {
      movable(center.set(player.x, player.y + 1.8, player.z), room)
    } else {
      if (dirty || (u.abroad.value && sunOrigin.distanceTo(player) > 76)) {
        far(u.abroad.value ? sunOrigin.copy(player) : sunOrigin.set(0, 26, 0))
      }
      if (dirty || cached.distanceTo(player) > 18) near(cached.copy(player))
      dirty = false
      movable(player)
    }
    const key = u.portraitKey.value.set(-0.66, 0.38, 0.56).applyQuaternion(camera.quaternion)
    key.y += 0.19
    key.normalize()
    center.copy(u.subjectPoint.value)
    center.y += 0.928
    // Keep the two close-up shadow maps for portraits and conversations.
    const closeup = !room && (u.speaking.value > 0 ||
      camera.position.distanceToSquared(center) < (fast ? 6.25 : 14.44))
    // Keep fine geometry on close-ups. The 8 mm cells of the smaller
    // mesh must project to less than one pixel, accounting for zoom.
    camera.userData.actorDetail = fast && !closeup ? frame.height * camera.projectionMatrix.elements[5] * 0.004 : 0
    // WebGL requires a complete depth texture even when the sampler is branched out.
    u.fineShadows.value = closeup
    u.subjectDepth.value = closeup ? subject.depthTexture : actor.depthTexture
    u.skyDepth.value = closeup ? skylight.depthTexture : actor.depthTexture
    if (closeup) {
      // Concentrate the same texels on the part actually in shot.
      // Keep space for ears and moving locks either side of the face.
      camera.getWorldDirection(forward)
      const depth = aim.subVectors(center, camera.position).dot(forward)
      const height = Math.abs(depth / camera.projectionMatrix.elements[5])
      const zoom = clamp(1.06 / (0.18 + height), 1, 2.45)
      aim.copy(camera.position).addScaledVector(forward, depth).sub(center).clampLength(0, 0.83)
      center.addScaledVector(aim, Math.min(1, (zoom - 1) * 1.65))
      u.portraitZoom.value = zoom
      portraitShadow(center, actors, zoom)
      openSky(center, actors, zoom)
    }
    camera.updateMatrixWorld()
    u.invVP.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse)
    u.invEye.value.copy(camera.matrixWorld).setPosition(0, 0, 0).multiply(camera.projectionMatrixInverse)
    u.reflection.value =
      room || fast
        ? 0
        : u.abroad.value
          ? u.lakeView.value
          : clamp((34 - Math.abs(camera.position.z - 24)) / 12)
    // A flooded street and the river share a single planar reflection pass.
    // Always give the river priority in sight of the quays.
    const rain = u.storm.value.x
    u.wetMirror.value = !fast && !room && rain > .04 && !u.abroad.value && !u.speaking.value && camera.position.y > .14
      ? clamp((Math.abs(camera.position.z - 24)-34)/10)*clamp((rain-.04)*3) : 0
    if (u.wetMirror.value > 0) u.reflection.value = 1
    if (u.reflection.value > 0) {
      reflected.copy(camera)
      reflected.position.y = (u.wetMirror.value > 0 ? 0 : 2 * u.waterY.value) - camera.position.y
      const dir = camera.getWorldDirection(V())
      dir.y *= -1
      reflected.lookAt(dir.add(reflected.position))
      reflected.updateMatrixWorld()
      u.mirrorVP.value.multiplyMatrices(reflected.projectionMatrix, reflected.matrixWorldInverse)
      const part = u.wetMirror.value > 0 ? whole : visibleWater()
      if (part) {
        crop(part)
        u.mirror.value = null
        u.reflecting.value = u.wetMirror.value > 0 ? 2 : 1
        u.reflection.value *= -1
        renderer.setRenderTarget(mirror)
        renderer.render(scene, reflected)
        u.mirror.value = mirror.texture
        u.reflecting.value = 0
        u.reflection.value *= -1
      }
    }
    renderer.setRenderTarget(frame)
    // A breach may reveal a whole street. Never use intact walls as
    // occluders for damage, the river reflection or either shadow map.
    if (views && !u.cutCount.value && !u.ruinCount.value && !u.fallCount.value) views.occlude(camera.position)
    renderer.render(room || scene, camera)
    if (u.craftOn.value) spells.render()
    renderer.setRenderTarget(film)
    renderer.render(post, lens)
    renderer.setRenderTarget(null)
    renderer.render(finish, lens)
  }
  function hour(mode) {
    u.night.value = +(mode === 2)
    u.dusk.value = +(mode === 1)
    sun.copy([V(-0.952, 0.827, 0.6), V(-0.91, 0.37, 0.45), V(-0.432, 0.338, -1)][mode]).normalize()
    invalidate()
  }
  return { staticWorld, actors, mat, celMat, u, resize, adapt, draw, setVillageView,
    get village() { return village }, hour, invalidate, mobile, limited, aether: spells }
}
