import * as T from 'three'
import { cel } from '../../cel.js'

// One material for a whole person. It borrows the shadows, the fog, the lamps
// and the film curve of the game, and paints skin, hair, cloth and eyes itself.
export const SKIN = 0, HAIR = 1, CLOTH = 2, LEATHER = 3, METAL = 4, INK = 5, EYE = 6, WET = 7

const until = (text, mark) => { const i = text.indexOf(mark); if (i < 0) throw new Error('matiere: ' + mark); return text.slice(0, i) }
const vertexShader = `
attribute vec4 pigment,more;
attribute vec3 along;
varying vec3 p,N,clr,localP,localN,strand;
varying vec2 coord;
varying vec4 extra;
varying float sort;
uniform float time;
uniform vec3 sway;
uniform vec4 trail;
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
void main(){
 vec3 transformed=position,grown=normal,run=along;
 #ifdef USE_MORPHTARGETS
 #include <morphtarget_vertex>
 #endif
 localP=position;localN=normal;
 #ifdef USE_SKINNING
 #include <skinbase_vertex>
 mat4 pull=bindMatrixInverse*(boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w)*bindMatrix;
 transformed=(pull*vec4(transformed,1.)).xyz;
 grown=mat3(pull)*grown;run=mat3(pull)*run;
 #endif
 vec4 w=modelMatrix*vec4(transformed,1.);
 w.xyz+=sway*more.x;
 // Long free ends: where the run takes them, and the beat that runs along.
 float loose=more.w;
 w.xyz+=trail.xyz*loose+loose*vec3(.05*sin(loose*6.1-trail.w*.83),.055*sin(loose*7.8-trail.w),.05*cos(loose*5.2-trail.w*.7));
 p=w.xyz;
 N=normalize(mat3(modelMatrix)*grown);
 strand=mat3(modelMatrix)*run;
 clr=pigment.rgb/255.;sort=pigment.w;
 coord=uv;extra=more;
 gl_Position=projectionMatrix*viewMatrix*w;
}`
const paint = `
uniform sampler2D facePaint,irisPaint,weave,clothPaint;
uniform vec2 gaze;
uniform vec4 eyeShape;
uniform float flush,battleWear;
// A tapered crease in the bind pose. Both halves of a torn seam stay
// registered on the cloth as the shoulder turns and the torso bends.
float frayLine(vec2 q,float slope,float scale,float width){
 float taper=1.-smoothstep(.15,1.,abs(q.x)/scale);
 float y=abs(q.y-slope*q.x+.035*width*sin(3.*q.x/width));
 return taper*(1.-smoothstep(.18*width,1.35*width,y));
}
uniform vec3 stageLight;
varying vec4 extra;
varying vec3 strand;
// Colours are authored as they show on screen, then taken through the film.
vec3 dayTint(){return night>.5?vec3(.50,.60,.86):dusk>.5?vec3(1.,.86,.80):vec3(1.);}
void main(){
 // The three corners of a triangle always agree: no flat varying, phones choke on them.
 float kind=floor(sort+.5);
 vec3 v=normalize(cameraPosition-p);
 float d=distance(eye,p);
 vec3 n=normalize(N);
 if(!gl_FrontFacing)n=-n;
 float env=shade(p,n,d);
 vec3 q=(actorVP*vec4(p+n*.014+sun*.013,1.)).xyz*.5+.5;
 float wide=1.;
 if(max(abs(q.x-.5),abs(q.y-.5))<.493&&abs(q.z-.5)<.5)wide=softShadow(actorDepth,q,1./1536.);
 bool subject=fineShadows&&distance(p,subjectPoint+vec3(0.,.93,0.))<1.38;
 float clear=env*(subject?shadeSubject(n,wide):wide);
 float sky=subject?canopy(n):1.;
 float ndv=clamp(dot(n,v),0.,1.);
 float talk=subject?staged:0.;
 vec3 base=clr;
 float ao=extra.y;
 // The same side light models the face, hair and outfit, even in shade.
 vec3 L=portraitKey;
 float nl=dot(n,L);
 float key=rollLight(nl)*(.34+.66*sky);
 float sunlit=rollLight(dot(n,sun))*clear;
 float model=clamp(.85*key+(.36-.19*talk)*sunlit*(1.-.38*key)+.105*n.y+.055*ndv,0.,1.);
 // Keep a readable light plane on the moving silhouette.
 model=mix(model,smoothstep(.35,.52,model),.18);
 vec3 tint=dayTint();
 tint=mix(tint,night>.5?vec3(.80,.82,.95):dusk>.5?vec3(1.,.93,.88):vec3(1.),talk);
 vec3 c;
 if(kind==${INK}.){
   c=sceneColor(base*mix(tint,vec3(1.),.35));
 }else if(kind==${EYE}.){
   vec2 e=coord;
   vec3 white=mix(vec3(.93,.93,.96),vec3(.99,.97,.96),smoothstep(-6.,5.,-e.y));
   // The lid throws its shadow on the ball.
   white*=mix(vec3(.66,.60,.70),vec3(1.),1.-smoothstep(eyeShape.y-6.2,eyeShape.y+.5,e.y+.022*e.x*e.x));
   white=mix(white,vec3(.90,.62,.60),.28*smoothstep(11.,17.5,abs(e.x)));
   vec2 g=e-gaze-vec2(-1.87*extra.z,.205*eyeShape.y);
   vec2 r=g/eyeShape.x;
   vec4 iris=texture2D(irisPaint,clamp(r*.5+.5,.002,.998));
   white=mix(white,iris.rgb,iris.a*step(max(abs(r.x),abs(r.y)),1.));
   // Narrow occlusion below the upper lid also reaches the iris.
   float lid=smoothstep(.35,1.,(e.y+.021*e.x*e.x)/eyeShape.y);
   white*=1.-lid*vec3(.21,.17,.12);
   white*=.91+.09*sqrt(max(0.,1.-.0024*e.x*e.x));
   // Two fixed lights: they stay while the eye turns.
   vec2 s=(r+vec2(.356,-.306)+.24*gaze/eyeShape.x)/vec2(.157,.151);
   vec2 t=(r-vec2(.414,-.424))/vec2(.078,.066);
   float light=1.-smoothstep(.72,1.08,length(s));
   light+=.92*(1.-smoothstep(.52,1.14,length(t)));
   light+=.45*(1.-smoothstep(.02,.122,length(r-vec2(.39,.406))));
   c=sceneColor(white*mix(tint,vec3(1.),.3))*(.9+.1*clear);
   c=mix(c,sceneColor(vec3(.97))*1.15,clamp(light,0.,1.));
   // Lamps light the iris that was painted, not the white under it.
   base=white;
 }else if(kind==${SKIN}.||kind==${WET}.){
   if(coord.x>-500.){vec4 k=texture2D(facePaint,vec2((coord.x+80.)/160.,(coord.y+20.)/200.));base=mix(base,k.rgb,k.a);}
   c=skinLight(base,n,v,clear,sky,ao,talk);
   if(coord.x>-500.){
     // Soft peach bounce in the half-tones, then a short ink stroke where
     // the jaw turns away. The outline softens with distance to the face.
     // A hint of warmth follows the raised cheek, fading with the smile.
     vec2 cheek=(vec2(abs(coord.x),coord.y)-vec2(40.,61.))/vec2(23.,12.);
     c*=1.+vec3(.081,-.093,-.064)*flush*max(0.,1.-dot(cheek,cheek));
     if(battleWear>.15){
       vec2 a=coord-vec2(38.,55.),b=coord-vec2(-47.,47.);
       float bruise=max(0.,1.-length(a/vec2(21.,11.)));
       float grit=max(frayLine(a,-.42,17.,1.95),frayLine(a+vec2(3.,6.),-.32,10.,1.2));
       float leftMark=frayLine(b,.28,13.,1.9);
       c*=1.-smoothstep(.15,.55,battleWear)*vec3(.14,.41,.35)*bruise;
       c=mix(c,c*vec3(.42,.17,.22),max(grit*smoothstep(.18,.4,battleWear),leftMark*smoothstep(.47,.67,battleWear)));
     }
     float halfTone=smoothstep(.04,.31,nl)*(1.-smoothstep(.48,.78,nl));
     float stroke=(1.-smoothstep(.036,.202,ndv))*(1.-.75*bodyView(d));
     c*=1.+vec3(.078,.027,.002)*halfTone;
     c=mix(c,sceneColor(base*vec3(.37,.23,.32)),.83*stroke);
   }
   if(kind==${WET}.)c+=vec3(.25)*pow(max(0.,dot(n,normalize(L+v))),40.);
 }else if(kind==${HAIR}.){
   vec3 t=normalize(strand+1e-5);
   // Negative U encodes a swept lock. Knots and pulled hair keep their own UVs.
   bool blade=coord.x>=-3.51&&coord.x<=-2.49;
   float x=(coord.x+3.)*2.,seed=floor((coord.y+.25)*.5);
   float f=coord.y-2.*seed,side=abs(x);
   float u=blade?x*.19+seed*.37:coord.x,s=blade?f:coord.y;
   float width=fwidth(x),len=fwidth(f);
   float detail=(1.-smoothstep(.14,.66,width))*(1.-smoothstep(.06,.22,len));
   float flash=0.;
   if(blade){
     float turn=fract(seed*.382);
     float split=abs(x+.33-.28*turn+.21*f*f);
     float stroke=(1.-smoothstep(.016,.054+.32*width,split))*smoothstep(.15,.55,f);
     float flare=abs(f-.41-.106*turn+.061*x*x-.047*x);
     float band=1.-smoothstep(.012,.05+.48*len,flare);
     float facet=smoothstep(-.06,.08,x+.13-.29*turn);
     flash=band*(.32+.68*facet)*(1.-smoothstep(.54,.91,side))*detail;
     base*=mix(.76,1.08,smoothstep(.03,.78,f))*(1.-.19*smoothstep(.53,1.,side)-.34*detail*stroke+.074*facet);
   }
   float fine=texture2D(weave,vec2(u*1.7,s*.06+u*.31)).r;
   float broad=texture2D(weave,vec2(u*.42+.37,s*.03)).r;
   float th=dot(t,normalize(L+v));
   float shift=.10*(fine-.5)+.05*(broad-.5);
   float a=th+shift;
   float ring=exp(-a*a*42.),halo=exp(-(a-.16)*(a-.16)*16.);
   float lit=mix(model,smoothstep(.285,.52,model),.27);
   base*=1.+.12*(fine-.5)+.084*(broad-.5);
   vec3 tone=mix(base*vec3(.51,.46,.64),base*1.085,lit)*mix(.69,1.,ao);
   c=sceneColor(tone*tint);
   vec3 gloss=mix(base*1.62+vec3(.072,.066,.10),vec3(1.,.90,.88),.157);
   c+=gloss*(ring*.108+halo*.027+flash*(.076+.124*ring))*(.09+.91*lit)*ao*(.38+.62*sky)*mix(1.,.5,night)*(.6+.8*fine);
   c+=vec3(.01,.015,.035)*pow(1.-ndv,3.)*ao*(.5+.5*sky);
   if(blade) c*=1.-.46*smoothstep(.76,.994,side)*detail;
 }else{
   bool metal=kind==${METAL}.,hide=kind==${LEATHER}.;
   if(coord.x>-500.){vec4 k=texture2D(clothPaint,coord);base=mix(base,k.rgb/max(k.a,.001),k.a);}
   if(battleWear>.04&&!metal&&localP.y<1.46){
     vec2 st=localP.xy;
     vec2 shoulder=st-vec2(.106,1.268),chest=st-vec2(-.084,1.166);
     float rough=texture2D(rock,localP.xy*3.1+localP.zz).r;
     float soot=(1.-smoothstep(.032,.21,length(shoulder)))*smoothstep(.04,.31,battleWear);
     soot+=smoothstep(.21,.57,battleWear)*(1.-smoothstep(.03,.31,length(chest)));
     soot+=smoothstep(.24,.63,battleWear)*(1.-smoothstep(.34,.85,localP.y));
     base=mix(base,base*.42+vec3(.088,.064,.043),clamp(soot*(.35+rough),0.,1.));
     shoulder.y+=.018*(rough-.5);
     float split=frayLine(shoulder,.51,.133,.012)*smoothstep(.12,.37,battleWear);
     split=max(split,frayLine(shoulder+vec2(-.037,.043),.43,.094,.007)*smoothstep(.31,.47,battleWear));
     split=max(split,frayLine(chest,-.59,.138,.015)*smoothstep(.46,.69,battleWear));
     split=max(split,frayLine(st-vec2(.087,.64),.25,.092,.012)*smoothstep(.54,.79,battleWear));
     float thread=smoothstep(.09,.33,split)*(1.-smoothstep(.34,.52,split));
     base=mix(base,vec3(.92,.74,.51),.77*thread);
     base=mix(base,vec3(.07,.041,.086),smoothstep(.32,.54,split));
   }
   // Weave lives in the bind pose and fades out before it aliases.
   // No procedural threads on metal or on the painted face.
   float nap=0.;
   if(!metal && !lowPower && d<8.){
     vec3 axis=abs(localN);
     vec2 st=axis.x>max(axis.y,axis.z)?localP.zy:axis.y>axis.z?localP.xz:localP.xy;
     vec2 warp=mat2(.894,.447,-.447,.894)*st;
     vec2 width=fwidth(warp);
     float close=1.-smoothstep(.0012,.0038,max(width.x,width.y));
     vec4 yarn=texture2D(rock,warp*(hide?6.8:4.7));
     float thread=sin(warp.x*1440.)*sin(warp.y*1700.)*close;
     nap=(.20*(yarn.r-.5)+.041*thread)*(1.-smoothstep(2.,8.,d));
     base*=1.+nap;
   }
   vec3 tone=base*mix(vec3(.48,.46,.566),vec3(1.105,1.055,.99),model)*mix(.53,1.,ao);
   tone*=mix(.875,1.,sky);
   c=sceneColor(tone*tint);
   float h=max(0.,dot(n,normalize(L+v)));
   if(metal){float r=dot(reflect(-v,n),vec3(0.,1.,0.));c*=.55+.75*smoothstep(-.3,.5,r);c+=vec3(1.,.86,.55)*(pow(h,60.)*1.4+.25*pow(h,9.))*(.3+.7*clear);}
   else if(hide)c+=vec3(.14,.126,.123)*pow(h,22.)*(.24+.76*sky);
   else c+=vec3(.032,.039,.049)*(.44+.56*base)*pow(h,8.)*(.75+2.*nap)*sky*ao;
   float edge=pow(1.-ndv,3.2);
   c+=edge*sceneColor(base*.5+.18)*.35*(.4+.6*sky);
   c=tailorLight(c,base,n,v,clear,sky,ao,bodyView(d),hide,metal);
 }
 // The near lantern casts the same light on the character as on the alley.
 if(!indoors && abroad<.5 && abs(p.x)<9. && p.y<6. && d<29. && kind!=${INK}. && kind!=${EYE}.){
   vec3 lamp=vec3(sign(p.x)*2.65,2.4,floor((p.z-4.4)/16.+.5)*16.+4.4)-p;
   float glow=(.15+.85*max(0.,dot(n,normalize(lamp))))/(1.+dot(lamp,lamp)*.46);
   c+=glow*(.21+.86*dusk+1.57*night+.59*storm.x)*(base*base+.073)*vec3(1.,.345,.072)*(1.-.67*talk);
 }
 if(!indoors && storm.x>.0 && (kind==${CLOTH}. || kind==${HAIR}. || kind==${LEATHER}.)){
   float wet=storm.x*sky*(.56+.44*n.y);
   c*=1.-wet*.16;
   c+=wet*vec3(.11,.143,.21)*pow(1.-ndv,2.3);
 }
 // More distant lamps use the light list of their street.
 float lampField=abroad>.5?1.:smoothstep(140.,145.,p.z);
 if(lampField>0.&&dusk+night>.01&&kind!=${INK}.){
   float glow=0.,stone=0.;
   if(d<26.)for(int i=0;i<12;i++){
     if(i>=lampCount)break;
     vec4 l=bazaar[i];vec3 D=l.xyz-p;float r2=dot(D,D);
     glow+=l.w*(.39+.61*max(0.,dot(n,D*inversesqrt(.019+r2))))*(1.-smoothstep(41.,135.,r2))/(1.65+r2);
   }
   // The stone lanterns of the path: the row behind and the row ahead, one fading into the other.
   if(abroad<.5&&p.y<9.){
     float row=clamp(floor((p.z-147.)/8.82),0.,4.);
     for(int i=0;i<4;i++){
       vec3 D=vec3(i<2?-4.2:4.2,1.42,147.+8.82*(row+float(i%2)))-p;
       stone+=(1.-smoothstep(4.,8.8,abs(D.z)))*(.37+.63*max(0.,dot(n,normalize(D))))/(1.+dot(D,D)*.29);
     }
   }
   c+=min(1.,glow*(night*3.4+dusk*1.)+stone*(night*2.1+dusk*.6))*lampField*(base*base+.02)*vec3(1.,.50,.22)*(1.-.45*talk);
 }
 if(kind==${CLOTH}.||kind==${LEATHER}.||kind==${METAL}.||kind==${HAIR}.)
   c+=separation(base,n,v,ndv)*ao*(kind==${HAIR}.?.46:.64);
 // A separate lantern for each participant in a dialogue. It turns with
 // the light on the cheek and catches the back-lit edges of hair and cloth.
 if(any(notEqual(stageLight,vec3(0.))) && kind!=${EYE}. && kind!=${INK}.){
   float glow=.16+.64*max(0.,dot(n,L))+.16*ndv;
   float halo=pow(1.-ndv,2.)*smoothstep(.0,.6,-nl+.46*n.y);
   c=c*(1.+stageLight*glow)+max(stageLight,vec3(0.))*halo*(.42+.45*base);
 }
 if(spellCount>0)c+=spellGlow(p,n)*(base*base*.9+.03);
 gl_FragColor=vec4(mix(c,fogColor(-v),actorHaze(d,p.y)),0.);
}`

// The shadow maps are drawn by orthographic cameras that only see layer 0. This
// light material stays there, and folds itself away from the real camera.
let shade
export function caster() {
  return (shade ||= Object.assign(new T.ShaderMaterial({
    vertexShader: `
#include <skinning_pars_vertex>
void main(){
 if(!isOrthographic){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 transformed=position;
 #include <skinbase_vertex>
 #include <skinning_vertex>
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(transformed,1.);
}`,
    fragmentShader: 'void main(){gl_FragColor=vec4(0.);}', colorWrite: false, side: T.DoubleSide,
  }), { allowOverride: false }))
}
export const LENS = 2

let fibres
function strands() {
  if (fibres) return fibres
  const w = 256, h = 64, data = new Uint8Array(w * h * 4)
  let seed = 7
  const dice = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const row = Array.from({ length: w }, dice), slow = Array.from({ length: 32 }, dice)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = x / 8, i = Math.floor(k), t = k - i, s = slow[i % 32] * (1 - t) + slow[(i + 1) % 32] * t
    const v = 0.45 * row[x] + 0.25 * row[(x + 1) % w] + 0.3 * s + 0.12 * Math.sin((y / h) * 6.283 + row[x] * 6)
    data.set([v * 235, v * 235, v * 235, 255], (y * w + x) * 4)
  }
  fibres = new T.DataTexture(data, w, h)
  fibres.wrapS = fibres.wrapT = T.RepeatWrapping
  fibres.generateMipmaps = true
  fibres.minFilter = T.LinearMipMapLinearFilter
  fibres.magFilter = T.LinearFilter
  fibres.anisotropy = 8
  fibres.needsUpdate = true
  return fibres
}
let blank
const none = () => { if (!blank) { blank = new T.DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true } return blank }

// Somebody else's ink: a ghost, a shade, a reflection. It is worn as it comes, and
// follows the body even when its shader knows nothing of bones.
const bend = `
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
vec3 bentAt,bentTo;
void bend(){
 vec3 transformed=position,grown=normal;
 #ifdef USE_MORPHTARGETS
 #include <morphtarget_vertex>
 #endif
 #ifdef USE_SKINNING
 #include <skinbase_vertex>
 mat4 pull=bindMatrixInverse*(boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w)*bindMatrix;
 transformed=(pull*vec4(transformed,1.)).xyz;
 grown=mat3(pull)*grown;
 #endif
 bentAt=transformed;bentTo=grown;
}
#define position bentAt
#define normal bentTo
`
const entry = /void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/
function borrowed(mat, own) {
  // Its owner throws it away. Without one, plain clay.
  const clay = mat?.isMaterial ? null : new T.MeshBasicMaterial({ color: 0xcfc6bb })
  const worn = { material: clay || mat, uniforms: own, wear() {}, dispose: () => clay?.dispose() }
  if (!mat?.isShaderMaterial || mat.isRawShaderMaterial || !entry.test(mat.vertexShader) || /skinning_|skinWeight/.test(mat.vertexShader)) return worn
  const m = T.Material.prototype.copy.call(new T.ShaderMaterial(), mat)
  Object.assign(m, {
    vertexShader: mat.vertexShader.replace(entry, (main) => bend + main + 'bend();'), fragmentShader: mat.fragmentShader,
    // The same uniforms, not a copy: whoever fades the ghost fades this one too.
    uniforms: mat.uniforms, defines: { ...mat.defines }, glslVersion: mat.glslVersion, extensions: { ...mat.extensions }, lights: mat.lights, fog: mat.fog,
  })
  return { ...worn, material: m, dispose: () => m.dispose() }
}

// `mat` is the character material of the game: its uniforms are shared. Any other
// one is worn as it is, see borrowed().
export function matter(mat, { face, iris, cloth, irisSize = 12.9, lidTop = 14.4 }) {
  const game = mat?.uniforms, known = game && mat.fragmentShader?.includes('vec4 tri(')
  const own = {
    battleWear: { value: 0 }, facePaint: { value: face || none() }, irisPaint: { value: iris || none() }, weave: { value: strands() }, clothPaint: { value: cloth || none() },
    gaze: { value: new T.Vector2() }, eyeShape: { value: new T.Vector4(irisSize, lidTop, 0, 0) }, flush: { value: 0 }, stageLight: { value: new T.Vector3() }, sway: { value: new T.Vector3() }, trail: { value: new T.Vector4() },
  }
  if (!known) return borrowed(mat, own)
  const head = until(mat.fragmentShader, 'vec4 tri(').replace(/flat varying float kind;/, 'varying float sort;')
  const staged = game.staged ? '' : 'uniform float staged;\n'
  const m = new T.ShaderMaterial({
    vertexShader, fragmentShader: head + staged + until(cel, 'vec4 twill(') + paint, side: T.DoubleSide,
    uniforms: { staged: { value: 0 }, ...game, ...own },
  })
  m.allowOverride = false
  m.wear = (o) => { own.facePaint.value = o.face; own.irisPaint.value = o.iris; own.clothPaint.value = o.cloth || none() }
  return m
}
