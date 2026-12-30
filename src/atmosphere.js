// The same fronts move through the countryside, the streets and the air.
// Use played time, which already survives a save. Authored weather wins.
const green = new Set(['forest', 'plains', 'jungle', 'marsh'])
export function passingWeather(seconds, biome) {
  if (!green.has(biome)) return null
  const t = seconds % 349
  if (t < 109 || t >= 245) return null
  if (t < 148) return 'cloud'
  if (t < 197) return 'rain'
  return 'mist'
}

// xy is the wind in metres per second. zw is integrated displacement for
// particles: accelerating the wind must not teleport an airborne leaf.
export function windField(reduced = false) {
  let last
  return (v, t, wet, night, indoors) => {
    const dt = last == null ? 0 : Math.max(0, Math.min(.09, t - last))
    last = t
    if (indoors) { v.x = v.y = 0; return }
    const surge = Math.max(0, .66 * Math.sin(t * .81) + .43 * Math.sin(.436 * t + .87))
    const speed = (.93 + .22 * Math.sin(2.24 * t) + 1.95 * surge ** 2 + wet * 2.4) * (1 - night * .23) * (reduced ? .24 : 1)
    const a = .37 + .46 * Math.sin(.37 * t) + .16 * Math.cos(1.43 * t)
    v.x = -speed * Math.cos(a)
    v.y = speed * Math.sin(a)
    v.z += v.x * dt
    v.w += v.y * dt
  }
}

// Moving patches of light below cloud edges. The lookup is in projected
// world metres, so it travels continuously across walls, ground and water.
export const canopy = `
float cloudLight(vec3 pos) {
 if(indoors || fastLight || night>.5 || storm.x>.94) return 1.;
 vec2 projectedAir=(pos.xz-sun.xz*pos.y/max(sun.y,.18)-.35*breeze.zw)*.0033;
 return mix(1.,.72-.24*overcast,smoothstep(.43,.64,field(projectedAir)));
}
`

// A ring is born at a stationary point. Offset each new drop, stagger its
// phase and shrink the radius before it can touch the edge of its cell.
export const rainSurface = `
vec3 dropRing(vec2 pos,float t) {
 vec2 id=floor(pos);
 float epoch=hash(id+17.39)+t, phase=fract(epoch);
 vec2 center=vec2(hash(id+floor(epoch)),hash(id.yx-floor(epoch)-31.));
 vec2 delta=fract(pos)-.5-(center-.5)*.24;
 float r=length(delta);
 float front=(r-.263*sqrt(phase))/.037;
 float wave=exp(-front*front)*smoothstep(.0,.053,phase)*(1.-phase);
 return vec3(delta/(r+.003)*wave*front,wave);
}
vec3 drops(vec2 pos,float dist){
 if(storm.x<.025||fastLight||dist>21.)return vec3(0.);
 vec3 waves=dropRing(pos*2.06,time*1.85)+dropRing(pos.yx*2.49+9.7,time*1.55).yxz;
 return waves*storm.x*(1.-smoothstep(6.,16.,dist));
}
float lamplightOnWater(vec3 L,vec3 v,vec2 warp){
 vec3 R=normalize(vec3(-v.x,v.y,-v.z)+vec3(warp.x,0.,warp.y));
 float highlight=max(0.,dot(normalize(L),R));
 return pow(highlight,36.)/(1.+.042*dot(L,L));
}
`

// Separate broad coloured shadows from sunlit planes. Keep the faces in
// their own painted palette and leave the lighting of interiors alone.
export const filmLight = `
vec3 printLight(vec3 c,float actor,float distanceToLens){
 if(indoors)return c;
 float value=dot(c,vec3(.23,.66,.11));
 vec3 sky=mix(vec3(.045,.109,.148),vec3(.119,.061,.17),dusk);
 sky=mix(sky,vec3(.049,.109,.205),max(night,storm.x));
 float scene=(1.-actor*.84)*smoothstep(.45,3.,distanceToLens);
 float shade=1.-smoothstep(.04,.44,value);
 vec3 light=mix(vec3(1.04,1.016,.972),vec3(1.12,1.016,.902),dusk);
 light=mix(light,vec3(.965,1.024,1.085),max(storm.x,night));
 vec3 bounce=sky*(.042+value*.64)*shade;
 return mix(c,c*mix(light,vec3(1.096,1.086,1.185),shade)+bounce,scene);
}
`
