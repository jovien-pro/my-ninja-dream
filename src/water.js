// Adapt the layered waves, dielectric response and foam bands of the user's
// Phaser water to the local material, without its terrain or texture assets.
export const waterLight = /* glsl */ `
uniform float waterY;
float boundaryFresnel(float c) {
 c=clamp(c,.001,1.);
 float t=sqrt(1.-(1.-c*c)/1.776889);
 vec2 a=vec2(c,1.333*c),b=vec2(1.333*t,t);
 vec2 f=(a-b)/(a+b);
 return dot(f,f)*.5;
}
vec3 lake(vec3 world,vec3 v,vec3 tint,float d,float depth,float light,float occlusion){
 vec2 x=world.xz;
 float t=time;
 vec2 uv=x*.05;
 vec2 current=texture2D(rock,uv*.137+t*.002).gb-.5;
 vec2 longWave=.64*(texture2D(rock,uv*vec2(.51,1.02)+.08*current+t*vec2(.004,.009)).gb-.5);
 vec2 detail=.67*(texture2D(rock,uv*vec2(1.1,2.4)-t*vec2(.014,.028)+longWave*.055).gb-.5);
 detail+=.36*(texture2D(rock,uv.yx*vec2(5.41,2.7)+t*vec2(-.048,.033)).gb-.5);
 vec2 lift=vec2(.025,.046)*cos(dot(x,vec2(.84,1.87))+t*1.59+field(.42*uv)*4.2)
          +vec2(-.014,.019)*cos(dot(x,vec2(-2.51,3.8))+t*2.83);
 vec3 rings=drops(x,d);
 vec2 slope=(longWave+.8*detail)*.41+lift;
 slope+=rings.xy*.166+.012*breeze.xy*sin(dot(x,vec2(1.55,3.1))+t*1.84);
 slope*=mix(1.,.36,smoothstep(18.,190.,d));
 vec2 delta=x-hero.xz;
 float radius=length(delta);
 float wake=exp(-radius*.95)*(1.-smoothstep(.2,.62,abs(hero.y-world.y)));
 slope+=.32*delta/(.09+radius)*sin(radius*15.-time*6.5)*wake;
 vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
 n=normalize(n+v*max(.025-dot(v,n),0.));
 vec3 ray=reflect(-v,n);
 float shine=pow(max(0.,dot(ray,sun)),190.);
 float ndv=max(.001,dot(v,n));
 float fr=boundaryFresnel(ndv);
 float flow=field(uv*.37+t*.002);
 float deep=smoothstep(.03,1.,depth*.93+.17*flow);
 float shallows=1.-deep;
 vec3 bed=mix(vec3(.067,.41,.327),vec3(.004,.071,.103),deep);
 bed*=mix(vec3(1.),tint*2.29,.43);
 float lens=field(x*.23+.48*slope-t*.018);
 float rays=pow(1.-abs(2.*lens-1.),8.);
 bed+=vec3(.132,.178,.128)*rays*shallows;
 vec3 sunTint=mix(vec3(1.,.99,.92),vec3(1.,.61,.326),dusk);
 bed*=mix(vec3(.097,.205,.384),sunTint,1.-night)*(.52+.79*light)*(.67+.66*flow);
 vec3 image=mix(fogColor(ray),vec3(.11,.29,.51)*(1.-night*.8),smoothstep(.02,.6,ray.y));
 if(reflection>.0&&wetMirror==0.&&abs(world.y-waterY)<.51){
  vec4 q=mirrorVP*vec4(world.x,waterY,world.z,1.);
  vec2 st=q.xy/q.w*.5+.5;
  float fade=1.-smoothstep(.458,.499,max(abs(st.x-.5),abs(st.y-.5)));
  vec2 jitter=vec2(.061,.154)*(slope+.21*detail)*(.79+min(.77,d*.016));
  vec2 uvM=clamp(st+jitter,.002,.998);
  vec3 reflected=.59*texture2D(mirror,uvM).rgb+.205*texture2D(mirror,uvM+.0016).rgb+.205*texture2D(mirror,uvM-.0016).rgb;
  image=mix(image,reflected,fade*reflection);
 }
 vec3 water=mix(bed,image,min(.9,.117+.77*fr+.14*deep));
 // Flecks of reflected sunset stretch into a broken path on long waves.
 float glint=pow(max(0.,dot(ray,sun)),27.)*smoothstep(.54,.75,lens+.38*slope.x);
 water+=sunTint*(.21+1.18*dusk)*glint*light*(1.-storm.x)*(1.-night);
 water+=vec3(.24,.32,.38)*rings.z*(1.-.66*night);
 float fizz=field(x*.39+current*.42+vec2(-.075,.063)*time);
 float edge=depth-.13*flow-.064*fizz-.024*sin(time*1.64+flow*15.);
 float foam=(1.-smoothstep(.002,.086,abs(edge)))*smoothstep(.28,.65,fizz+.17*detail.x);
 foam+=wake*.93*smoothstep(.42,.89,fizz);
 float lace=abs(edge-.157+.064*sin(t+current.y*4.+world.x*2.7));
 foam+=.38*(1.-smoothstep(.0,.045,lace))*smoothstep(.44,.67,fizz);
 water+=sunTint*(shine*2.15+pow(shine,5.)*6.)*light*(1.-night*.995)*(indoors?1.:1.-storm.x);
 water=mix(water,vec3(.68,.92,.94)*(.43+.79*light)*(1.-.88*night),min(1.,foam));
 return water*occlusion;
}
`
