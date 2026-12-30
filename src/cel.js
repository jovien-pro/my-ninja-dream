import { FACE_INK, FACE_SKIN } from './geo.js'
import { portrait } from './saga/cast/lumiere.js'

// Character colors are authored on a printed palette. Undo the film curve here,
// so the luminous reds and dark blues survive the common exposure pass.
export const cel = `
vec3 sceneColor(vec3 rgb){
 vec3 u=pow(clamp(rgb,.01,.974),vec3(1./.523));
 vec3 a=2.51-2.43*u,b=.03-.59*u;
 return (vec3(.009,.004,.002)+(sqrt(b*b+.56*a*u)-b)/max(vec3(.002),2.*a))/.645;
}
uniform sampler2DShadow subjectDepth,skyDepth;
uniform bool fineShadows;
uniform float portraitZoom;
uniform mat4 subjectVP,skyVP;
uniform vec3 bladeEnd;
uniform vec4 spiritLight[2];
uniform vec3 spiritColor[2];
uniform vec4 bladeStart;

${portrait}
// Read each tap on the tangent plane of the receiver. Comparing all
// neighbours at the centre depth leaves stripes on cheeks and sleeves.
// span is the width in metres of the orthographic shadow projection.
float actorShadow(highp sampler2DShadow sm,mat4 vp,vec3 L,vec3 n,float span,float outside){
 float texel=1./float(textureSize(sm,0).x);
 span/=portraitZoom;
 float nl=dot(n,L);
 float bias=span*texel;
 vec3 q=(vp*vec4(p+bias*(1.12*n+.52*L),1.)).xyz*.5+.5;
 float edge=smoothstep(.42,.489,max(abs(q.x-.5),abs(q.y-.5)));
 if(edge>=1.)return outside;
 // xy is in map space, z is in units of the shadow camera's depth.
 vec2 gradient=(mat3(vp)*n).xy*span*.5;
 gradient*=(-.5*span*(mat3(vp)*L).z)/max(.26,nl);
 vec2 a=vec2(.89,.37)*texel,b=vec2(-a.y,a.x);
 vec3 x=vec3(a,dot(a,gradient)),y=vec3(b,dot(b,gradient));
 if(fastLight)return mix(.5*(texture(sm,q+x)+texture(sm,q-x)),outside,edge);
 float vis=.25*(texture(sm,q+x)+texture(sm,q-x)+texture(sm,q+y)+texture(sm,q-y));
 vec3 u=(x+y)*1.56,w=(y-x)*1.56;
 float outer=.25*(texture(sm,q+u)+texture(sm,q-u)+texture(sm,q+w)+texture(sm,q-w));
 return mix(mix(vis,outer,.41),outside,edge);
}
float shadeSubject(vec3 n,float wide){
 return actorShadow(subjectDepth,subjectVP,sun,n,2.44,wide);
}
float canopy(vec3 n){
 return actorShadow(skyDepth,skyVP,portraitKey,n,2.54,1.);
}
vec4 twill(vec3 local,vec3 norm){
 vec3 w=norm*norm;
 w*=w; w/=max(.001,w.x+w.y+w.z);
 local*=3.1;
 vec4 weft=swatch(3.,local.xy)*w.z+swatch(3.,local.zy)*w.x+swatch(3.,local.xz)*w.y;
 return weft;
}
void paint(){
 if(kind==26.){gl_FragColor=vec4(8.,3.16,.565,1.);return;}
 if(kind==24.||kind==25.){
    vec3 heat=clr*clr;
    float pulse=1.+.17*sin(time*8.-localP.x*39.);
    gl_FragColor=vec4((kind==25.?vec3(7.,4.7,2.1):vec3(2.,1.4,.74))*heat*pulse,.32);
    return;
 }
 vec3 v=normalize(cameraPosition-p);
 float d=distance(eye,p);
 vec3 n=normalize(N);
 if(dot(v,n)<0.)n=-n;
 float env=shade(p,n,d);
 vec3 q=(actorVP*vec4(p+n*.014+sun*.013,1.)).xyz*.5+.5;
 float wide=1.;
 if(max(abs(q.x-.5),abs(q.y-.5))<.493&&abs(q.z-.5)<.5)wide=softShadow(actorDepth,q,1./1536.);
 bool subject=fineShadows && distance(p,subjectPoint+vec3(0.,.93,0.))<1.38;
 float key=env*(subject?shadeSubject(n,wide):wide);
 float sky=subject?canopy(n):1.;
 // Painted eyes, lashes and ink follow the light of the scene as a unit.
 // Lighting each narrow tube individually puts white highlights on the
 // underside of the eyelids and turns black pupils grey in oblique views.
 if(kind==${FACE_INK}.){
   vec3 paper=mix(vec3(1.),vec3(.85,.89,1.),night);
   paper*=1.-dusk*vec3(.0,.075,.13);
   vec3 c=sceneColor(clr*paper)*(.85+.10*sky+.05*key-.38*night*(1.-(subject?.7*staged:0.)));
   gl_FragColor=vec4(mix(c,fogColor(-v),actorHaze(d,p.y)),0.);
   return;
 }
 bool portraitFace=kind==${FACE_SKIN}.;
 bool skin=kind==22.||portraitFace;
 bool hair=kind==21.;
 bool hide=kind==23.;
 bool hard=kind==1.||kind==7.;
 float near=1.-smoothstep(3.,16.,d);
 vec3 base=clr;
 float ndv=clamp(dot(n,v),0.,1.);
 float nl=dot(n,sun);
 float up=n.y;
 vec3 h=normalize(sun+v);

 float edge=pow(1.-ndv,2.3);
 vec2 slope=vec2(0.);
 float silk=0.;
 float fibre=0.;
 // Across/along a lock in the bind pose. Fade the brush work before
 // minification to keep the smaller crowd models stable in motion.
 vec2 lockPixel=fwidth(coord);
 float brush=0.;
 float glint=0.;
 float nap=0.;
 // Resolve the weave only when a thread spans enough of a pixel. Both
 // coordinates are fixed in the bind pose, including on the batched NPCs.
 vec2 rest=coord.x>.24?coord:mapped(localP,localN);
 vec2 weaveUV=mat2(.894,.447,-.447,.894)*rest;
 vec2 footprint=fwidth(weaveUV);
 float filtered=1.-smoothstep(.0012,.0038,max(footprint.x,footprint.y));
 if(kind==2.&&near>.0){
    // Skinning is rigid per bone on the hero. The crowd stores the same
    // coordinates in its rest pose before combining limbs in one mesh.
    bool crowd=coord.x>.24;
    vec4 a=crowd?swatch(3.,coord*3.1):twill(localP,localN);
    vec4 yarn=crowd?texture2D(rock,coord*4.56):tri(localP*4.56,localN*localN);
    base*=1.+near*(.154*(a.r-.5)+.104*(yarn.r-.5)+.066*(a.a-.5));
    slope=near*(.243*(a.gb-.5)+.112*(yarn.gb-.5));
    vec2 weave=sin(weaveUV*vec2(1230.,1560.));
    float thread=weave.x*weave.y*filtered;
    nap=clamp(.53+.9*(a.r-.5)+.19*thread,.06,1.);
    float dye=field(rest*vec2(1.7,2.4))-.5;
    base*=1.+near*(.12*dye+.049*thread);
    slope+=filtered*.056*weave;
    silk=.028;
 }else if(hide||hard){
    vec2 st=coord.x>.24?coord:mapped(localP,localN);
    vec4 a=swatch(1.,st*(hide?4.7:8.));
    vec4 hideGrain=swatch(0.,st*vec2(8.,1.3));
    base*=1.+near*(.223*(a.r-.52)+.15*(hideGrain.r-.48));
    // Twin-frequency worn grain for lacquer, leather straps and scabbards.
    vec4 pores=texture2D(rock,st*vec2(14.,21.));
    float scuff=smoothstep(.57,.74,hideGrain.r)*smoothstep(.40,.63,pores.r);
    base*=1.+near*(.147*(pores.r-.5)+.071*scuff);
    slope=near*(.12*(a.gb-.5)+.142*(pores.gb-.5));
    nap=clamp(.54+hideGrain.r-.5+.26*(pores.r-.5),0.,1.);
 }else if(hair){
    vec2 st=coord.x<-.33?vec2(1.38*coord.x,.215*coord.y):mapped(localP,localN)*vec2(5.,.97);
    vec4 streak=swatch(0.,st);
    float strand=streak.r-.49;
    float phase=st.x*97.+.39*sin(st.y*13.+st.x*7.)+.6*strand;
    float falloff=1.-smoothstep(.55,2.9,fwidth(phase));
    fibre=(.62*sin(phase)+.29*sin(phase*1.63+.8)+.22*sin(phase*.47))*falloff;
    base*=1.+.048*fibre;
    base*=1.+near*strand*.17;
    if(coord.x<-.33){
      float a=coord.x+2., f=coord.y;
      float aa=max(.001,lockPixel.x);
      float arc=max(0.,4.*f*(1.-f));
      float taper=.022*arc*(1.-.6*f);
      float sweep=a-.046*(f-.5);
      float line=min(abs(sweep-.115),abs(sweep-.534)*.69);
      brush=(1.-smoothstep(taper*.2,taper+aa,line))*(1.-smoothstep(.032,.118,aa))*arc;
      float broken=abs(a-.31)+.032*sin(51.*a+2.*f);
      float shine=abs(f-.42+.49*broken);
      glint=(1.-smoothstep(.023,.055+lockPixel.y,shine))*(1.-smoothstep(.035,.18,broken));
      glint*=1.-smoothstep(.03,.16,max(aa,lockPixel.y));
      base*=mix(vec3(.69,.61,.72),vec3(1.088,1.067,1.09),smoothstep(.03,.61,f));
    }
    slope=(.163*(streak.gb-.5)+vec2(.044*fibre,0.))*near;
 }
 vec3 fine=microNormal(n,slope);
 float ndh=max(dot(fine,h),0.);
 float detail=dot(fine,sun)-nl;
 // A narrow band on the terminator retains the graphic light/shadow
 // boundary. A broad second lobe gives the curved planes their volume.
 float wrap=skin?.275:hair?.086:.037;
 float diffuse=clamp((nl+wrap)/(1.+wrap),0.,1.);
 float plane=.74*nl+.18*up+.15*ndv+.111*detail;
 float band=smoothstep(-.135-wrap,.13-wrap,plane);
 float warm=(.28*band+.72*diffuse)*key;
 float bounce=.5+.5*up;
 vec3 pigment=pow(max(base,vec3(.001)),vec3(2.07));
 vec3 tintDay=mix(vec3(.386,.241,.205),vec3(.398,.552,.83),bounce);
 vec3 ambient=tintDay*mix(.49,1.,sky);
 vec3 light=vec3(1.67,1.316,.926);
 vec3 rimLight=vec3(1.,.877,.687);
 if(dusk>.5){
   ambient*=vec3(.818,.67,.794);
   light=vec3(2.12,1.035,.49);
   rimLight=vec3(1.21,.64,.34);
 }else if(night>.5){
   ambient*=vec3(.258,.378,.538);
   light=vec3(.393,.592,1.012);
   rimLight=vec3(.349,.63,1.04);
 }
 vec3 fill=mix(vec3(1.),vec3(.376,.516,.696),night);
 float facing=.68+.32*ndv;
 float skyAmount=.38+.62*sky;
 // Diffuse bounce from the ground, cool from the open side. Keep the
 // planes readable in a shaded alley even without a direct solar highlight.
 float softKey=clamp(dot(n,normalize(vec3(.59,.51,-.71)))*.5+.5,0.,1.);
 float cavity=mix(.74,1.,sky);
 vec3 c=pigment*(ambient*cavity+light*warm);
 c+=fill*pigment*(.105*softKey+.056*max(-up,0.)*vec3(1.,.48,.28));
 float talk=subject?staged:0.;
 float studio=rollLight(dot(n,portraitKey));
 float soft=studio*(.35+.65*sky);
 vec3 halfLamp=normalize(portraitKey+v);
 float polish=max(0.,dot(fine,halfLamp));
 if(skin){
   c=skinLight(base,n,v,key,sky,1.,talk,portraitFace);
 }else if(hair){
   // Direction of growth is obtained from the tangent of the strand UV.
   vec3 across=dFdx(p)*dFdy(coord.x)-dFdy(p)*dFdx(coord.x);
   vec3 along=across*inversesqrt(max(1.e-19,dot(across,across)));
   float bend=dot(halfLamp,along);
   float ribbon=pow(max(0.,1.-bend*bend),19.);
   float threadTint=clamp(.70+.31*fibre+2.35*(base.r-clr.r),.18,1.12);
   // The lit side of a lock and the reflection across its fibres are
   // independent: the latter breaks into strands even on dark hair.
   float gloss=threadTint*mix(.035,.98,soft)*mix(.26,1.,ndv);
   vec3 sheen=mix(vec3(.096,.126,.184),vec3(.323,.219,.095),base.r);
   c+=fill*sheen*gloss*(.078+.67*ribbon+.61*pow(polish,13.));
   c+=pigment*fill*vec3(.47,.37,.31)*(.16+.84*soft);
   c+=fill*vec3(.014,.019,.035)*edge*skyAmount;
   // Painted locks: a broad indigo return and a broken band of light
   // just below the crown. Catch the crest even on near-black hair.
   float facet=smoothstep(.21,.32,dot(n,portraitKey)+.19*up+.05*fibre);
   c*=mix(vec3(.63,.56,.74),vec3(1.16,1.13,1.1),facet);
   vec3 stroke=mix(vec3(.078,.104,.184),vec3(.47,.36,.19),base.r);
   c+=stroke*fill*(.18+.82*soft)*(.39*glint+.23*smoothstep(.33,.63,ribbon));
   c*=1.-brush*.61;
 }else if(hard){
   vec3 r=reflect(-v,fine);
   vec3 glint=mix(vec3(.207,.151,.117),vec3(.479,.622,.799),smoothstep(-.25,.25,r.y));
   float sharp=smoothstep(.84,.966,ndh);
   c+=fill*(.69+.67*edge)*glint*(.05+.77*base)*skyAmount;
   c+=rimLight*key*(1.3*pow(ndh,81.)+.44*sharp)*(.15+.85*base);
   vec3 metalTint=mix(vec3(1.),base,.48);
   float strip=smoothstep(.57,.84,dot(r,portraitKey));
   c+=metalTint*fill*sky*(.52*strip+.91*pow(polish,58.));
 }else{
   // Cotton at grazing angles catches a broad cool sheen from the sky.
   c+=fill*pigment*(.039+.064*facing+.043*sky+.615*soft);
   c+=fill*(.38+.62*base)*sky*(hide?.13*pow(polish,21.):.026*pow(polish,7.));
   c+=fill*vec3(.069,.106,.157)*edge*(hide?.713:1.)*skyAmount;
   if(hide){
     vec3 reflectDir=reflect(-v,fine);
     float horizon=smoothstep(-.43,.44,reflectDir.y);
     float rough=mix(13.,42.,nap);
     float grazing=.028+.175*pow(1.-ndv,4.);
     c+=mix(vec3(.17,.101,.079),vec3(.34,.48,.69),horizon)*fill*grazing*skyAmount;
     c+=key*rimLight*(.145+.176*nap)*pow(ndh,rough);
   }else{
     float sheen=pow(max(0.,1.-ndv*ndv),3.)*nap;
     c+=key*rimLight*(.027*pow(ndh,9.)+silk*edge);
     c+=.047*sheen*fill*(.38+.62*sky)*(.45+.55*base);
   }
   c+=fill*mix(vec3(.003,.004,.006),vec3(.009,.014,.025),bounce)*skyAmount;
 }
 if(!skin){
   float rim=smoothstep(.39,.92,(1.-ndv)*.68+.46*nl);
   c+=key*rimLight*rim*(hair?.054:.16);
   c+=separation(base,n,v,ndv)*fill*(hair?.87:.90);
   // Keep bright pigments (especially blond hair and orange coats) from
   // saturating to the same yellow across the entire illuminated side.
   float tintLight=clamp(.16+.76*soft+.38*warm+.08*up,0.,1.);
   vec3 shadow=hair?vec3(.58,.465,.52):vec3(.62,.60,.69);
   vec3 dye=base*mix(shadow,vec3(1.045,1.02,.977),tintLight);
   dye*=1.-dusk*vec3(.0,.084,.173);
   dye*=1.-night*(1.-.53*talk)*vec3(.41,.325,.167);
   float retain=hair?.30:hard?.11:.29;
   c=mix(c,sceneColor(dye),retain+.16*talk);
 }
 if(!skin&&!hair)c=tailorLight(c,base,n,v,key,sky,1.,bodyView(d),hide,hard);
 // Read the same emissive points as the terrain. Camera-relative light
 // counts are bounded even in the middle of a crowded market.
 // Inside Konoha they only start past the great gate, on the same slope as the ground.
 float lampField=abroad>.5?1.:smoothstep(140.,145.,p.z);
 if(lampField>0.&&lampCount>0&&d<26.&&dusk+night>.01){
   float glow=0.;
   for(int i=0;i<12;i++){
     if(i>=lampCount) break;
     vec4 lamp=bazaar[i];
     vec3 L=lamp.xyz-p;
     float r2=dot(L,L);
     float wrap=.39+.61*max(0.,dot(n,L*inversesqrt(.019+r2)));
     glow+=lamp.w*wrap*(1.-smoothstep(41.,135.,r2))/(1.65+r2);
   }
   c+=lampField*min(1.37,glow*(night*4.8+dusk*1.35))*(pigment+.037)*vec3(1.,.452,.161)
         *(1.-smoothstep(14.,26.,d));
 }
 // The stone lanterns of the path, six pairs from z = 147. The two rows around
 // the body fade into each other, so that no edge ever crosses it.
 if(abroad<.5&&p.z>140.&&p.y<9.&&dusk+night>.01){
   float glow=0.,row=clamp(floor((p.z-147.)/8.82),0.,4.);
   for(int i=0;i<4;i++){
     vec3 l=vec3(i<2?-4.2:4.2,1.42,147.+8.82*(row+float(i%2)))-p;
     glow+=(1.-smoothstep(4.,8.8,abs(l.z)))*(.37+.63*max(dot(n,normalize(l)),0.))/(1.+dot(l,l)*.29);
   }
   c+=vec3(1.,.392,.108)*glow*smoothstep(140.,145.,p.z)*(.61*dusk+2.18*night)*(.089+pigment);
 }
 if(abroad<.5&&abs(p.x)<9.&&p.y<8.) {
   vec3 l=vec3(sign(p.x)*2.65,2.4,floor((p.z-4.4)/16.+.5)*16.+4.4)-p;
   c+=vec3(1.,.357,.106)*(.11+.61*dusk+2.18*night)*(.37+.63*max(dot(n,normalize(l)),0.))*(.089+pigment)*(1.-smoothstep(5.5,9.,abs(p.x)))*(1.-smoothstep(5.,8.,p.y))/(1.+dot(l,l)*.29);
 }
 if(subject&&bladeStart.w>0.){
   vec3 axis=bladeEnd-bladeStart.xyz;
   vec3 dir=bladeStart.xyz-p;
   dir+=axis*clamp(-dot(dir,axis)/max(.0001,dot(axis,axis)),0.,1.);
   float gloss=(skin?.51:.79)*(.13+.87*max(0.,dot(n,normalize(dir))));
   c+=vec3(1.,.232,.057)*(.16+pigment)*gloss*(.094+.008*sin(time*8.))/(.036+dot(dir,dir));
 }
 for(int i=0;i<2;i++){
   vec4 lamp=spiritLight[i];
   if(lamp.w>.0){
     vec3 L=lamp.xyz-p;
     float f=lamp.w/(.82+dot(L,L));
     float k=clamp(dot(n,normalize(L)),.0,1.);
     c+=spiritColor[i]*f*(.083+pigment*.76)*(.29+.92*k+edge*1.8);
   }
 }
 vec3 to=flare.xyz-p;
 c+=flareTint*flare.w*(pigment+.11)*(.18+max(0.,dot(n,normalize(to))))/(.57+dot(to,to));
 // Spells wrap around the figure, with a hot rim on the side they face.
 if(spellCount>0)c+=spellGlow(p,n)*(pigment*.9+.03)+spellGlow(p,normalize(n-v*.55))*edge*.16;
 // Lift the costume in night conversations without washing out the folds.
 if(subject&&speaking>.0&&!skin){
    float facingSky=clamp(.24+.43*ndv+.28*n.y+.09*n.x,0.,1.);
    c+=night*vec3(.389,.346,.283)*facingSky*.61*(pigment+.019);
    float softbox=(1.-.78*warm)*(.54+.46*sky)*(.55+.45*fill.r);
    c+=softbox*(facingSky*pigment*(hair?.085:.165)*vec3(.91,.966,1.08)+
              edge*vec3(.045,.052,.066)*(.19+.58*base));
 }

 // Alpha is a stencil for outlines, including the internal depth breaks.
 gl_FragColor=vec4(mix(c,fogColor(-v),actorHaze(d,p.y)),0.);
}

`
export const outline = `
float pen(vec2 st,float ink,float distanceHere,float focus,float aperture){
 float other=1.-texture2D(frame,st).a;
 if(ink+other<.1)return 0.;
 float there=distance(eye,pos(st));
 float dz=distanceHere-there;
 if(ink<other&&distanceHere<there)return 0.;
 float contour=max(other-ink,.44*(ink-other));
 float crease=.86*ink*other*smoothstep(.009+.0027*distanceHere,.024+.004*distanceHere,dz);
 float depth=min(distanceHere,there);
 return max(crease,contour)*(1.-smoothstep(8.,39.,depth))*(1.-aperture*smoothstep(.57,3.3,depth-focus));
}
float drawInk(vec2 uv,float ink,float d,float focus,float aperture){
 // Use the nearest visible layer so the outline never bleeds through a wall.
 vec2 width=pixel*clamp(.00128/pixel.y,.86,2.35);
 float i=0.;
 for(int j=0;j<4;j++){
   vec2 axis=j<2?vec2(1.,0.):vec2(0.,1.);
   if(j==1||j==3)axis*=-1.;
   i=max(i,pen(uv+axis*width,ink,d,focus,aperture));
   i=max(i,.93*pen(uv+(axis+vec2(-axis.y,axis.x))*width*.716,ink,d,focus,aperture));
 }
 return clamp(i,0.,1.);
}
`
