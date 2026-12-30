// The same height maps drive shade, normals and short-range parallax.
// Keep gradients from the undeformed coordinates so the receding edge of
// each stone keeps its mip level when a neighbouring texel hits a joint.
export const finishes = `
vec4 mineral(vec2 q,float layer){
 return texture(minerals,vec3(q,layer));
}
vec4 reliefSample(vec2 q, float layer, vec2 ray, float reach){
 vec2 gx=dFdx(q),gy=dFdy(q);
 vec4 rockFace=textureGrad(minerals,vec3(q,layer),gx,gy);
 if(reach>.001){
   vec2 offset=ray*reach;
   vec2 top=q+offset*.32;
   vec2 bottom=q-offset*.68;
   float t0=0.,t1=1.;
   for(int i=1;i<=5;i++){
     float t=float(i)*.2;
     float height=textureGrad(minerals,vec3(mix(top,bottom,t),layer),gx,gy).a;
     if(height>=1.-t){t1=t;break;}
     t0=t;
   }
   for(int i=0;i<2;i++){
     float t=.5*(t0+t1);
     float height=textureGrad(minerals,vec3(mix(top,bottom,t),layer),gx,gy).a;
     if(height>=1.-t)t1=t;
     else t0=t;
   }
   rockFace=textureGrad(minerals,vec3(mix(top,bottom,.5*(t0+t1)),layer),gx,gy);
 }
 return rockFace;
}
void footprints(vec2 pos,float grain,float soft,inout float shade, inout vec2 bump){
 if(soft<.03)return;
 for(int i=0;i<16;i++){
   vec4 foot=treads[i];
   float age=time-foot.w;
   vec2 t=pos-foot.xy;
   if(age>13. || dot(t,t)>.088)continue;
   float c=cos(foot.z),s=sin(foot.z);
   vec2 f=t*mat2(c,-s,s,c)+vec2(0.,.037);
   float pad=min(length((f+vec2(.0,.049))*vec2(1.38,.83)),length((f-vec2(.0,.068))*vec2(1.73,1.56)));
   float imprint=(1.-smoothstep(.067,.113,pad+.039*(grain-.5)))*(1.-smoothstep(4.,13.,age))*soft;
   float groove=smoothstep(.11,.47,abs(fract(f.y*29.)-.5));
   shade*=1.-imprint*(.44+.196*groove);
   bump-=imprint*2.7*f*mat2(c,s,-s,c);
 }
}
// Fine surface finish for tile, plaster, quarry rock, lacquer and timber.
// Wall streaks fall vertically even on the curved drums of the capitals.
void finishSurface(vec3 world,vec3 n,vec2 uv,float type,float dist,float salt,vec4 grain,
   inout vec3 colour,inout vec2 normal,inout float gloss,inout float rough,inout float shade){
  float k=1.-smoothstep(37.,107.,dist);
  float near=1.-smoothstep(10.,48.,dist);
  float up=abs(n.y);
  if(type==0. || type==12. || type==26.){
    vec4 flakes=mineral(uv*.315+vec2(.0,.067),3.);
    float bare=1.-smoothstep(.32,.578,flakes.a);
    float dry=step(.5,streetKind)*(1.-step(1.5,streetKind))+step(4.5,streetKind);
    if(type==0.){
      // Mineral deposits follow leaks along the eaves. Pigment wears down
      // to the warmer plaster beneath it in small discontinuous islands.
      vec2 axis=vec2(dot(world.xz,vec2(.73,.844)),world.y);
      vec4 rain=swatch(2.,axis*vec2(.293,.063)+.025*flakes.ra);
      float wash=smoothstep(.34,.63,.63*rain.a+.37*rain.r+.052*grain.r);
      float low=1.-smoothstep(.06,1.82,world.y+.64*(salt-.5));
      float crust=smoothstep(.34,.67,grain.r*.54+salt*.41+.217*wash);
      colour*=1.+k*(.575*(flakes.r-.537)+.083*(rain.r-.46)-.189*wash*(1.-up)*crust);
      vec3 mortar=mix(vec3(.593,.483,.362),vec3(.817,.636,.392),dry);
      colour=mix(colour,mortar*(.52+.71*grain.r),k*bare*(.18+.25*low)*crust);
      shade*=1.-k*(.108*low+.114*bare+.036*wash);
      rough=clamp(rough+.118*(flakes.a-.44)+.093*bare,.13,.98);
      normal+=.58*k*(flakes.gb-.5);
    }else{
      vec4 veins=mineral(uv*vec2(.046,.089)+.037*salt,1.);
      float shard=smoothstep(.09,.56,.67*veins.a+.38*grain.r);
      colour*=1.+k*(.48*(flakes.r-.538)+.63*(veins.r-.531));
      colour=mix(colour,colour*vec3(1.21,1.12,.968),k*.54*bare*shard);
      normal+=k*((flakes.gb-.5)*.51+(veins.gb-.5)*.76);
      shade*=1.-.286*(1.-shard)*k;
    }
  }else if(type==6.||type==17.){
    // Grain parallel to the planks of the quay. A finer, differently
    // oriented pass avoids a repeating knot at every plank joint.
    vec2 lumberUV=uv;
    bool horizontal=up>.77;
    bool across=horizontal&&((streetKind==4.&&abs(world.x)<5.4)||streetKind!=4.);
    if(across)lumberUV=uv.yx;
    vec4 grain2=mineral(lumberUV*vec2(.504,.273)+.007*salt,4.);
    float wear=1.-smoothstep(.18,.48,grain2.a);
    float wood=1.-step(7.,type);
    float weight=k*(.47+.53*wood);
    colour*=1.+weight*(.776*(grain2.r-.544)-.113*wear);
    vec3 split=vec3(.524,.321,.184)*(.31+grain2.r);
    colour=mix(colour,split,.336*weight*wear*wood);
    vec2 ridge=(grain2.gb-.5);
    if(across)ridge=ridge.yx;
    normal+=ridge*.485*weight;
    rough=clamp(rough+weight*(.203*wear-.13*grain2.a),.24,.975);
    shade*=1.-.166*wear*weight;
  }else if(type==1. || type==7. || type==9. || type==13. || type==14.){
    vec4 chip=mineral(uv*vec2(.544,.467)+grain.r*.013,3.);
    float loss=(1.-smoothstep(.27,.53,chip.a))*smoothstep(.296,.605,salt)*k;
    vec3 oxide=type==1.?vec3(.456,.237,.128):vec3(.642,.483,.32);
    colour=mix(colour,oxide*(.45+chip.r),loss*(type==1.?.43:.248));
    colour*=1.+near*(.44*(chip.r-.546));
    shade*=1.-.164*loss;
    normal+=k*(chip.gb-.5)*.387;
    rough=clamp(rough+.284*loss,.174,.954);
    gloss*=1.-.322*loss;
  }
}
`
