// Some avenues are built from real steps, bridge timbers or bridge plates.
// The course widths below match stoneWorkshop, elementMist and elementRain.
// Preserve the modelled joints, including their shadows in the mirror pass.
export const civicFinish = `
void deckFinish(vec3 point,float type,float dist,vec4 cloud,
  inout vec3 colour,inout vec2 bump,inout float gloss,inout float rough,
  inout float occlusion,inout float film){
  vec2 q=point.xz;
  float x=abs(q.x);
  float aa=clamp(.54*length(fwidth(q)),.003,.12);
  float k=1.-smoothstep(45.,101.,dist);
  float near=1.-smoothstep(12.,32.,dist);
  vec4 wear=mineral(q*.262+.043*cloud.ra,3.);
  vec4 stains=texture2D(rock,q*.094+.062*cloud.ar);
  float chip=1.-smoothstep(.275,.527,wear.a);
  float age=smoothstep(.35,.68,.52*stains.r+.28*cloud.r+.2*wear.r);
  if(type==5.){
    vec4 bed=mineral(q*.145+.042*stains.ra,1.);
    float crack=1.-smoothstep(.14,.55,bed.a);
    colour*=1.+k*(.59*(wear.r-.55)+.71*(bed.r-.535)-.081*crack);
    bump+=k*(.54*(bed.gb-.5)+.46*(wear.gb-.5));
    occlusion*=1.-.19*k*chip;
    if(paving.w==2.){
      // Polished pale rock cut with blue-grey mineral veins. Pair the
      // copper fillets on either side of the ramp with the bridge rails.
      float line=abs(.31*stains.a+.41*stains.r+.28*cloud.r+.074*(wear.r-.5)-.508);
      float vein=(1.-smoothstep(.002,.021,line))*near;
      colour=mix(colour,vec3(.243,.318,.347),vein*(.128+.174*age));
      float side=x-3.54;
      if(abs(side)<.525&&q.y> -15.&&q.y<187.){
        float f=fract((q.y+15.)/1.2)-.5;
        float band=1.-smoothstep(.289,.296+aa,abs(side));
        float angle=abs(side+.51*abs(f)-.119);
        float mark=min(abs(abs(side)-.253),min(angle,abs(angle-.073)));
        float brass=(1.-smoothstep(.014,.019+aa,mark))*band;
        vec3 glaze=mix(vec3(.145,.293,.334),vec3(.927,.681,.359),brass);
        colour=mix(colour,glaze*(.55+.81*wear.r),k*band*(.918-.63*chip-.31*age));
      }
      gloss+=.047*k*(1.-chip);
      rough=mix(rough,.439+.24*age,k);
    }else{
      // Footpaths in the Leaf, including the forest entrance.
      float verge=point.z>143.?smoothstep(.67,2.,abs(q.x+.57+.65*sin(q.y*.31))):smoothstep(3.96,6.2,x);
      vec4 leaf=texture2D(sward,q*.29+stains.ra*.13);
      vec4 shingle=texture2D(gravel,q*.361+.054*cloud.ar);
      float loam=clamp(verge*.93+.27*age,0.,1.);
      float exposed=k*smoothstep(.18,.58,shingle.a)*(.14+.72*loam);
      colour*=1.+loam*k*((leaf.r-.45)*.94+.34*(leaf.a-.32));
      colour=mix(colour,mix(vec3(.394,.352,.268),vec3(.756,.619,.425),shingle.r),exposed);
      bump+=k*mix(shingle.gb-.5,leaf.gb-.5,loam)*.52;
      if(dist<18.)footprints(q,wear.r,point.z>143.?1.-.72*verge:verge,occlusion,bump);
    }
    return;
  }
  float pool=0.;
  if(type==1.){
    // Steel joints and bolt heads follow the 1.939 m cast sections.
    float row=floor(q.y/1.939+.5);
    float v=q.y-row*1.939;
    float shift=mod(row,2.)*.784;
    float u=fract((q.x+shift)/1.632+.5)*1.632-.816;
    vec2 inset=vec2(.816,.939)-abs(vec2(u,v));
    float edge=min(inset.x,inset.y);
    float seam=1.-smoothstep(.005,.011+aa,edge);
    float rivet=length(inset-.098);
    float collar=1.-smoothstep(.047,.054+aa,rivet);
    float bolt=1.-smoothstep(.028,.033+aa,rivet);
    float plate=hash(vec2(floor((q.x+shift)/1.632+.5),row));
    float oxide=clamp(.36*chip+.49*age+.46*(1.-smoothstep(.0,.13,edge))-.17,0.,1.);
    colour*=1.+k*(.221*(plate-.49)+.39*(wear.r-.54)-.34*seam-.36*collar+.85*bolt);
    colour=mix(colour,vec3(.464,.261,.165)*(.31+wear.r),oxide*age*k*.693);
    occlusion*=1.-k*(.244*seam+.22*collar*(1.-bolt));
    vec2 dimples=abs(fract(mat2(6.,-6.,6.,6.)*q)-.5);
    float tread=(1.-smoothstep(.072,.129+aa,dimples.x+.32*dimples.y))*smoothstep(.073,.136,edge);
    colour*=1.+near*(.186*tread-.079);
    bump+=near*(vec2(-.155,.155)*tread-.23*sign(vec2(u,v))*seam);
    float lateral=abs(x-2.52);
    float stripe=step(.51,fract((q.y+.81*x)*1.12));
    float band=(1.-smoothstep(.124,.131+aa,lateral))*stripe;
    colour=mix(colour,vec3(.901,.558,.154)*(.54+.81*wear.r),band*k*(.87-.75*chip-.31*age));
    pool=smoothstep(.454,.595,.64*stains.r+.32*cloud.r+.081*wear.r+.061*plate-.041*edge);
    gloss=.112;
    rough=.487+.28*oxide;
  }else{
    // Irregular joints in transverse planks. The nail holes catch brine.
    float row=floor(q.y/.617+.5);
    float seed=hash(vec2(row,.471));
    float v=q.y-.617*row;
    float u=fract((q.x+3.161*seed)/3.17+.5)*3.17-1.585;
    float gap=min(.301-abs(v),1.585-abs(u));
    float joint=1.-smoothstep(.004,.012+aa,gap);
    vec4 fibre=mineral(vec2(v*1.027+seed,q.x*.253+.69*seed),4.);
    float damp=smoothstep(.31,.67,stains.r+.31*(seed-.5)+.058*fibre.r);
    float nail=length(vec2(abs(u)-1.48,abs(v)-.159));
    float rim=1.-smoothstep(.042,.065+aa,nail);
    float bronze=1.-smoothstep(.021,.031+aa,nail);
    float salt=smoothstep(.37,.88,.62*wear.r+.47*stains.r+.16*age)*damp;
    colour*=1.+k*(.22+.203*(seed-.5)+.88*(fibre.r-.54)-.13*damp-.46*joint-.51*rim);
    colour=mix(colour,vec3(.586,.563,.452),.413*salt*k);
    colour=mix(colour,vec3(.853,.623,.329),near*.86*bronze);
    occlusion*=1.-k*(.43*joint+.38*rim*(1.-bronze));
    bump+=k*((fibre.bg-.5)*.51+vec2(.0,.16)*sign(v)*joint);
    pool=.86*damp*smoothstep(.418,.569,cloud.r+.046*fibre.r-.104*joint);
    gloss=.053;
    rough=.683;
  }
  film=pool*k;
  colour*=1.-.23*film;
  vec2 ripple=texture2D(rock,q*.516+vec2(time*.061,.0)).gb-.5;
  bump=mix(bump,.062*ripple,film*.96);
  gloss=mix(gloss,.182,film);
  rough=mix(rough,.165,film);
}
`
