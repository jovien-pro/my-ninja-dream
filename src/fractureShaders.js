import { Vector4 } from 'three'

import { damageTexture, gridShader } from './damageGrid.js'

export const FALLS = 6
export function fractureUniforms() {
  const rows = (n) => Array.from({ length: n }, () => new Vector4())
  return {
    cutCount: 0,
    damageMap: damageTexture(),
    cutBounds: new Vector4(1, 1, -1, -1),
    ruinCount: 0,
    ruinCenter: rows(FALLS),
    ruinAxes: rows(FALLS),
    fallCount: 0,
    fallTravel: rows(FALLS),
  }
}

const shared = `
#ifndef DRAW_INK
varying vec3 beforeFall;
flat varying vec3 basePoint;
varying float fallingPiece;
uniform int fallCount;
uniform vec4 ruinCenter[${FALLS}],ruinAxes[${FALLS}];
bool inBuilding(vec3 v,vec4 center,vec4 axes){
 if(v.y<=center.z||v.y>center.w)return false;
 vec2 d=v.xz-center.xy;
 vec2 local=abs(vec2(dot(d,vec2(axes.z,-axes.w)),dot(d,axes.wz)));
 return all(lessThanEqual(local,axes.xy));
}
#endif
`

export const fallShader =
  shared +
  `
#ifndef DRAW_INK
attribute vec3 anchor;
uniform vec4 fallTravel[${FALLS}];
vec3 subside(vec3 v,float type,mat4 transform){
 beforeFall=v;
 fallingPiece=0.;
 basePoint=vec3(0.);
 if(type==3.||type==17.){
   if(any(notEqual(anchor,vec3(0.))))basePoint=vec3((transform*vec4(anchor,1.)).xz,1.);
   #ifdef USE_INSTANCING
   else basePoint=vec3(transform[3].xz,1.);
   #endif
   return v;
 }
 if(type>=28.||type==5.||type==11.||type==19.)return v;
 for(int i=0;i<fallCount;i++){
   vec4 center=ruinCenter[i];
   if(!inBuilding(v,center,ruinAxes[i]))continue;
   fallingPiece=1.;
   vec4 travel=fallTravel[i];
   // Rotate into the weakened side. Let the individual courses slide
   // against each other as the roof and upper floors hit the street.
   float h=v.y-center.z;
   float floorNo=floor(.32*h);
   vec2 shear=sin(vec2(floorNo*7.4,floorNo*2.7)+center.xy);
   v.y-=travel.x+dot(v.xz-center.xy,travel.yz);
   v.xz+=h*travel.yz+travel.w*shear;
   break;
 }
 return v;
}
#endif
`

export const fractureShader =
  shared +
  `
#ifndef DRAW_INK
${gridShader}
// Charred veins remain after the heat drains out. Time is baked into the
// floor vertices and survives a sector reload, without a per-hit timer.
void fractureLight(inout vec3 color,vec3 point,vec2 cooling,vec4 dye,float clock,sampler2D grain){
 vec2 p=point.xz+point.y*vec2(.31,-.42);
 float coarse=texture2D(grain,p*.107).r;
 float fine=texture2D(grain,p*.32+coarse*.053).r;
 float ridge=abs(.69*coarse+.31*fine-.47);
 float crack=1.-smoothstep(.004,.027,ridge);
 float bank=1.-smoothstep(.59,1.08,dye.w+.31*(fine-.5));
 color*=1.-.7*bank*crack;
 float age=max(0.,clock-cooling.x);
 float heat=1.-smoothstep(0.,cooling.y,age+.33*dye.w);
 float shimmer=.79+.21*sin(age*12.+fine*27.+point.z);
 color+=dye.rgb*bank*heat*(crack*shimmer+.22*exp(-ridge*15.));
}
float fractureEdge(vec3 v,float type,vec2 st){
 if((cutCount==0&&ruinCount==0)||type>=29.||type==11.||(type==19.&&st.y<-.45))return 1.;
 if(fallingPiece>.001&&fallingPiece<.999)discard;
 if(basePoint.z>0.&&severed(basePoint.xy))discard;
 ivec4 page=sector(beforeFall.xz);
 if(type!=5.&&type!=19.&&type!=3.&&type!=17.&&type!=28.){
   for(int i=0;i<page.y;i++){
     vec4 center=recordAt(page.x+2*i);
     if(!inBuilding(beforeFall,center,recordAt(page.x+2*i+1)))continue;
     if(i>=page.w||v.y<=center.z)discard;
   }
 }
 float edge=1.;
 int start=page.x+2*page.y;
 for(int i=0;i<page.z;i++){
   vec4 sphere=recordAt(start+2*i);
   vec3 d=beforeFall-sphere.xyz;
   float r2=dot(d.xz,d.xz);
   if(r2>(sphere.w+1.)*(sphere.w+1.))continue;
   vec4 bowl=recordAt(start+2*i+1);
   if(type==28.&&bowl.z<=st.x)continue;
   if((type==3.||type==17.)&&basePoint.z==0.&&r2<bowl.y&&v.y<bowl.x+18.)discard;
   if(r2<bowl.y&&v.y<bowl.x+1.2+.65*sphere.w&&v.y>bowl.x-2.-sphere.w)discard;
   if(bowl.y==0.&&(type==19.||(type==5.&&v.y<bowl.x+.07)))continue;
   if(bowl.y>.0&&abs(v.y-bowl.x)<.22&&r2>=bowl.y){
     float jitter=sin(dot(d.xz,vec2(4.,3.)))+.54*sin(11.*d.x);
     float veins=sin(8.*atan(d.z,d.x)+.41*jitter+bowl.z);
     float band=smoothstep(bowl.y,bowl.y+2.*sphere.w,r2);
     edge=min(edge,mix(.13+.87*band,1.,smoothstep(.0,.19,abs(veins))));
   }
   float dist=length(d)-sphere.w;
   if(dist>1.)continue;
   if(dist<-.16)discard;
   float chip=sin(dot(beforeFall,vec3(7.,19.,8.)))+sin(dot(beforeFall,vec3(23.,4.,-14.)));
   float lip=dist+.057*chip;
   if(lip<0.)discard;
   edge=min(edge,smoothstep(.02,.22+min(.52,.052*sphere.w),lip));
   if(type!=5.&&type!=19.&&type!=3.&&lip<.86){
     float split=abs(sin(dot(d,vec3(3.,7.,4.))+.48*chip+.16*sin(17.*d.y)));
     edge=min(edge,.14+.86*smoothstep(.0,.165,split+.15*lip));
   }
 }
 return edge;
}
#endif
`
