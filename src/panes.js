// The interior lives in a unit window. Intersect the view ray with the room
// and two nearer planes, keeping the exterior's day and night lighting intact.
export const panes = `
vec3 windowInterior(vec3 glass,vec3 normal,vec3 viewDir,float dist){
 if(dist>48.||dot(coord,coord)<.000001||abs(normal.y)>.2)return glass;
 vec3 tangent=vec3(normal.z,0.,-normal.x);
 float facing=max(.045,dot(normal,viewDir));
 vec2 ray=-vec2(dot(tangent,viewDir),viewDir.y)/facing;
 float seed=hash(floor(clr.rb*255.+.5)+floor(normal.xz*9.));
 float depth=.74+.48*seed;
 vec2 bounds=mix(vec2(-.34,-.42),vec2(1.34,1.24),step(vec2(0.),ray));
 vec2 t=abs(bounds-coord)/max(abs(ray),vec2(.0001));
 float hit=min(min(t.x,t.y),depth);
 vec2 pt=coord+ray*hit;
 float back=step(depth,hit),side=(1.-back)*step(t.x,t.y);
 // Paper screens with timber lattice, architraves and a dark wainscot.
 vec2 uv=vec2(mix(hit,pt.x,back),pt.y);
 vec2 grid=abs(fract(uv*vec2(4.,3.)+vec2(seed,.17))-.5);
 float lattice=smoothstep(.416,.485,max(grid.x,grid.y));
 float room=.42+.55*back+.31*side;
 room*=1.-.56*lattice*(back+side);
 room*=.47+.53*smoothstep(.13,.16,pt.y);
 room*=1.-.49*smoothstep(1.02,1.1,pt.y);
 room*=.73+.27*smoothstep(.02,.23,min(hit,abs(pt.y-1.24)));
 // Silhouette of the low cabinet and a collection of books on its shelf.
 vec2 shelf=coord+ray*.43;
 float unit=step(.43,hit)*step(abs(shelf.x-.15-.54*seed),.341);
 float book=hash(vec2(floor(shelf.x*18.),seed));
 room*=1.-unit*(.57+.26*book)*(1.-smoothstep(.238,.251,shelf.y-.144*book));
 vec2 lamp=coord+ray*.57-vec2(.24+.54*seed,.658+.129*seed);
 float shade=1.-smoothstep(.91,1.04,length(lamp*vec2(8.7,6.2)));
 float cord=(1.-smoothstep(.005,.011,abs(lamp.x)))*step(.15,lamp.y);
 float cap=step(abs(lamp.x),.053)*step(abs(abs(lamp.y)-.149),.016);
 float fixture=step(.57,hit)*step(.26,seed);
 float glow=fixture*((.79+.087*cos(lamp.y*141.))*shade+.27/(1.+66.*dot(lamp,lamp)));
 room*=1.-.72*max(cord,cap)*fixture;
 float warm=max(step(clr.b,clr.r),step(.23,clr.r)*(.33*dusk+night));
 vec3 inside=glass*(.15+.81*room)+glow*mix(vec3(.018,.021,.025),vec3(.85,.46,.17),warm);
 vec2 edge=min(coord,1.-coord);
 inside*=.59+.41*smoothstep(.0,.052,min(edge.x,edge.y));
 float weight=(1.-smoothstep(20.,48.,dist))*smoothstep(.06,.43,facing);
 return mix(glass,inside,weight);
}
`
