import * as T from 'three'

// Two seamless 4 m swatches. R stores reflectance, GB store the normal
// perturbation and A identifies the material. Baking the silhouettes once
// keeps distant detail mipmapped, including at a low camera angle.
export function forestFloor() {
  let seed = 71161
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const tau = Math.PI * 2
  const size = 1024,
    mask = size - 1,
    count = size * size
  const bumps = new Float32Array(count)
  const pixels = new Uint8ClampedArray(count * 4)
  function reset() {
    for (let i = 0; i < count; i++) {
      const n = rand() - 0.5
      bumps[i] = n * 0.145
      pixels[i * 4] = 116 + n * 46
      pixels[i * 4 + 3] = 0
    }
  }
  function finish(strength) {
    for (let y = 0; y < size; y++) {
      const prev = ((y - 1) & mask) * size,
        next = ((y + 1) & mask) * size
      for (let x = 0; x < size; x++) {
        const i = y * size + x
        const l = bumps[y * size + ((x - 1) & mask)],
          r = bumps[y * size + ((x + 1) & mask)]
        const u = bumps[prev + x],
          d = bumps[next + x]
        pixels[i * 4 + 1] = 128 + strength * (l - r)
        pixels[i * 4 + 2] = 128 + strength * (u - d)
        pixels[i * 4] -= Math.max(0, l + r + u + d - 4 * bumps[i]) * 21
      }
    }
    const tex = new T.DataTexture(new Uint8Array(pixels), size, size)
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.generateMipmaps = true
    tex.minFilter = T.LinearMipmapLinearFilter
    tex.magFilter = T.LinearFilter
    tex.anisotropy = 4
    tex.needsUpdate = true
    return tex
  }
  reset()
  // Irregular convex pebbles, from tiny gravel to embedded cobbles.
  for (let j = 0; j < 17500; j++) {
    const x = Math.floor(rand() * size),
      y = Math.floor(rand() * size),
      a = rand() * tau,
      c = Math.cos(a),
      s = Math.sin(a)
    const r = 1.21 + rand() ** 3 * (j < 145 ? 23 : j < 1420 ? 9.8 : 3.71)
    const short = r * (0.477 + rand() * 0.484)
    const skew = rand() - 0.5,
      albedo = 84 + rand() * 123,
      height = 0.29 + 0.122 * r
    const radius = Math.ceil(1.34 * r)
    const mat = (rand() * 0.41 + 0.59) * 255
    for (let dy = -radius; dy <= radius; dy++)
      for (let dx = -radius; dx <= radius; dx++) {
        const u = (dx * c + dy * s) / r,
          v = (-dx * s + dy * c) / short
        const k = u * u + v * v + 0.49 * skew * (v * v - u * u) * u + 0.17 * u * v * v + 0.13 * (rand() - 0.5)
        if (k > 1.49) continue
        const i = ((x + dx) & mask) + ((y + dy) & mask) * size
        if (k >= 1) {
          pixels[i * 4] *= 0.51 + 0.85 * (k - 1)
          continue
        }
        const lift = Math.sqrt(1 - k)
        bumps[i] = lift * height + 0.08 * rand()
        pixels[i * 4] = albedo * (0.62 + 0.49 * lift) + 26 * (rand() - 0.5) + u * skew * 29
        pixels[i * 4 + 3] = mat
      }
  }
  const gravel = finish(130)
  reset()
  // Curving strokes taper from dark root to bright tip. Wider strokes
  // have serrated edges, a central vein and two folded halves.
  function blade(x, y, angle, length, width, hue, leaf = false) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const bend = (rand() - 0.5) * length * (leaf ? 0.21 : 0.65),
      tone = rand() * 61
    const stride = 0.73 / length
    for (let t = 0; t < 1; t += stride) {
      const offset = bend * t * t
      const X = x + c * length * t - s * offset,
        Y = y + s * length * t + c * offset
      const w =
        width *
        (leaf ? Math.sin(t * 3.141593) * (0.976 + 0.091 * Math.sin(t * 47)) : 0.177 + 0.823 * (1 - t * t))
      for (let j = -w - 1.42; j <= w + 1.42; j += 0.723) {
        const i = (Math.floor(X - s * j) & mask) + (Math.floor(Y + c * j) & mask) * size
        const edge = Math.abs(j)
        if (edge > w) {
          pixels[i * 4] *= 0.807
          continue
        }
        const ridged = 1 - edge / (w + 0.16)
        bumps[i] = (leaf ? 0.39 : 0.154) + 0.378 * ridged + 0.085 * t
        pixels[i * 4] = leaf
          ? 87 + tone + 34 * ridged + (j < 0 ? 23 : -15) + (edge < 0.58 ? 37 : 0)
          : 65 + tone + 94 * t + 26 * ridged
        pixels[i * 4 + 3] = hue
      }
    }
  }
  for (let i = 0; i < 3450; i++) {
    const x = rand() * size,
      y = rand() * size,
      a = tau * rand()
    const length = 11 + rand() * 34
    const hue = 28 + rand() * 138
    for (let j = 0; j < 7; j++) {
      blade(
        x + 9 * rand(),
        y + 9 * rand(),
        a + (rand() - 0.5) * 2.13,
        length * (0.388 + rand() * 0.716),
        0.919 + 1.521 * rand(),
        hue,
      )
    }
  }
  for (let i = 0; i < 206; i++) {
    const x = rand() * size,
      y = rand() * size,
      a = tau * rand()
    const len = 13 + rand() * 31
    blade(x, y, a, len, len * (0.099 + rand() * 0.128), 201 + rand() * 54, true)
  }
  return { gravel, sward: finish(158) }
}

export const woodland = `
uniform vec2 terrainOffset;
uniform sampler2D gravel,sward;
// Coordinates stay within two terrain tiles and every frequency is an
// integer per 512 m, so resetting the world origin never slides the detail.
void forestTrack(vec3 ground, float distanceToPath, vec3 normal, float dist, vec3 pigment,
                 inout vec3 colour, inout vec2 bump, inout float gloss, inout float micro, inout float occlusion){
  vec2 u=(ground.xz+mod(terrainOffset,512.))/512.;
  // Four non-aligned lattices. The smooth alpha channels of the two
  // broadest octaves displace the finer ones, preserving the mip chain.
  vec4 grove=texture2D(rock,mat2(4.,-3.,3.,4.)*u);
  vec4 low=texture2D(rock,mat2(17.,8.,-8.,17.)*u+.131+vec2(.194,-.127)*grove.a);
  vec2 bend=vec2(grove.a,low.a)-.5;
  vec4 moss=texture2D(rock,mat2(68.,-39.,39.,68.)*u+mat2(1.63,-1.31,.478,.264)*bend);
  vec4 litter=texture2D(rock,mat2(203.,247.,-247.,203.)*u+mat2(-2.17,3.8,1.28,.88)*bend+.31*moss.a);
  // Distant hills retain the larger deposits instead of resolving the
  // same metre-sized stratum on every bend of the hillside.
  float radius=smoothstep(16.,161.,dist);
  float basin=.56*grove.r+.44*low.r;
  float moisture=.74*basin+.26*moss.r;
  float floorLight=smoothstep(.284,.732,.49*grove.a+.31*low.r+.2*moss.r);
  float stratum=mix(moss.r,.36*low.a+.64*basin,.73*radius);
  float grain=mix(litter.r,.5,.63*radius);
  float grassland=smoothstep(-.037,.034,pigment.g-pigment.r)*(1.-smoothstep(.72,.846,pigment.b));
  float frost=smoothstep(.756,.917,pigment.b);
  float hot=smoothstep(.132,.223,pigment.r-pigment.g)*smoothstep(.701,.836,pigment.r);
  float slope=smoothstep(.069,.292,1.-abs(normal.y));
  // The average track is five metres wide. At its edge, tufts grow into
  // patches of gravel while compaction darkens narrow wheel tracks.
  float drift=(low.r-.5)*1.17+(moss.r-.5)*.695+(litter.r-.5)*.332;
  float crossRoad=distanceToPath+.31*drift;
  float skid=abs(crossRoad-1.287);
  float rut=(1.-smoothstep(.065,.317,skid))*(.28+.72*smoothstep(.29,.689,low.r));
  float wear=smoothstep(.12,.67,.67*low.r+.33*grove.r);
  float path=1.-smoothstep(1.96,2.966,distanceToPath+drift*1.67);
  float fringe=1.-smoothstep(.144,1.091,abs(distanceToPath+drift-2.388));
  float mid=(1.-smoothstep(.071,.873,crossRoad))*smoothstep(.382,.681,moisture+.19*(moss.r-.5));
  float cover=.47*low.r+.159*grove.a+.34*stratum+.27*grain+.074*(litter.g-.5);
  float grass=grassland*(1.-slope)*smoothstep(.329,.535,cover+.13*grove.r-.082)
               *(1.-path*(1.-.91*mid));
  float dry=smoothstep(.224,.712,.39*grove.a+.34*grove.r+.27*low.r);
  vec3 dark=mix(vec3(.185,.273,.183),vec3(.247,.34,.189),dry);
  vec3 tips=mix(vec3(.294,.396,.251),vec3(.372,.452,.226),dry);
  vec3 lawn=mix(dark,tips,smoothstep(.291,.743,.61*stratum+.39*low.r));
  lawn=mix(lawn,pigment,.14+.081*dry);
  vec3 earth=mix(vec3(.345,.289,.221),vec3(.519,.424,.316),smoothstep(.166,.641,.51*low.r+.49*stratum));
  earth=mix(earth,pigment*.829,(1.-grassland)*.865);
  vec3 road=mix(vec3(.452,.35,.258),vec3(.619,.502,.396),smoothstep(.273,.732,.47*stratum+.32*grain+.21*basin));
  road=mix(road,pigment*.807,.53*hot+.69*frost);
  road*=1.-rut*.126-.12*mid-.104*fringe;
  vec3 soil=mix(earth,road,path);
  float bedrock=smoothstep(.58,.742,stratum*.441+low.a*.261+grain*.213+.085*grove.a);
  float vein=abs(.62*low.r+.31*moss.a+.07*grain-.496);
  float seam=(1.-smoothstep(.003,.029,vein))*(1.-radius);
  vec3 shale=mix(vec3(.267,.262,.248),vec3(.515,.461,.366),dry);
  vec3 outcrop=shale*(.791+.372*stratum+.17*(grain-.373)-.144*seam);
  outcrop=mix(outcrop,pigment*.773,.23*hot+.43*frost);
  soil=mix(soil,outcrop,max(slope,.462*bedrock)*(1.-.86*path));
  // Map local texture gradients back through the two rotations.
  vec2 relief=mat2(.46,.264,-.264,.46)*(moss.gb-.5)+mat2(.46,-.562,.562,.46)*(litter.gb-.5);
  relief*=1.-.612*radius;
  float close=1.-smoothstep(18.,62.,dist);
  float shade=.929+.098*floorLight-.053*seam*slope;
  if(hot>.05){
    float ripple=sin(dot(u,vec2(1193.,579.))*6.283185+8.29*low.r+14.493*grove.r+2.251*moss.r);
    float grains=hot*close*(1.-path*.82)*smoothstep(.28,.679,moisture);
    relief+=vec2(.124,.06)*ripple*grains;
    soil=mix(soil,pigment*(.951+.057*ripple*grains),hot*.464*(1.-path));
  }
  if(dist<62.){
    vec2 shift=mat2(1.36,-1.73,.638,.493)*bend+vec2(.067,-.085)*moss.a;
    vec4 chip=texture2D(gravel,u*128.+shift);
    vec4 leaf=texture2D(sward,u*mat2(73.,-104.,104.,73.)-shift.yx);
    float crumb=clamp(.19+.648*(1.-path)+fringe*.423+bedrock*.983+.453*mid+.61*(litter.r-.5),.087,1.)*(1.-.812*hot-.796*frost);
    float stone=close*crumb*smoothstep(.034,.719,chip.a);
    vec3 scree=mix(vec3(.238,.213,.186),vec3(.642,.608,.536),smoothstep(.153,.882,chip.r));
    soil=mix(soil,scree,stone*(1.-frost*.71));
    soil*=1.+close*(.613+crumb*.754)*(chip.r-.472);
    float blades=close*mix(.157,1.,grass);
    lawn*=1.+close*(leaf.r-.414)*1.027;
    lawn=mix(lawn,lawn*vec3(1.19,1.076,.759),close*smoothstep(.213,.551,leaf.a)*.76);
    grass=clamp(grass+grassland*fringe*(leaf.r-.411)*close+grassland*mid*close*(leaf.a-.31)*.862,0.,1.);
    float fallen=smoothstep(.659,.848,leaf.a)*close*grassland;
    vec3 autumn=mix(vec3(.441,.227,.098),vec3(.723,.541,.176),leaf.r);
    lawn=mix(lawn,autumn,fallen*.821);
    soil=mix(soil,autumn,fallen*(.41+.38*fringe));
    vec2 tuft=mat2(.575,.818,-.818,.575)*(leaf.gb-.5);
    relief+=close*mix((chip.gb-.5)*(.414+.915*crumb),tuft*.921,grass);
    shade*=1.-.144*blades*(1.-smoothstep(.19,.364,leaf.r));
  }
  colour=mix(soil,lawn,grass);
  colour*=mix(.781+.183*floorLight+.17*stratum+.209*(grain-.386),.936+.085*grain+.08*grove.r,.49*hot+.662*frost);
  // Signed cross-section and chainage come from the road spline itself.
  // Keep the earth in the gaps. A continuous road surface would hide the
  // junctions and the distinction between the trail and the hillsides.
  float damp=habitat.x,rockiness=habitat.y,driftSand=habitat.z,snow=habitat.w;
  float volcanic=smoothstep(.71,.922,rockiness)*smoothstep(.285,.52,driftSand);
  float sands=smoothstep(.54,.91,driftSand);
  float shore=smoothstep(.62,.81,driftSand)*(1.-smoothstep(.834,.966,driftSand));
  float marsh=smoothstep(.781,.991,damp)*(1.-smoothstep(.081,.29,rockiness));
  float roadNorth=roadFrame.w;
  float roadEast=roadFrame.z;
  float lane=length(roadFrame.zw)*(1.-smoothstep(4.,7.,distanceToPath));
  float offset=mix(distanceToPath,abs(roadFrame.x),lane);

  float coarse=1.-smoothstep(73.,204.,dist);

  // A low-frequency layer remains visible above the canopy. Dry ridges,
  // deposits in streambeds, and the second growth near the shade line.
  float strataMask=smoothstep(.348,.664,grove.a*.411+low.r*.264+.325*moss.r);
  vec3 clay=mix(vec3(.44,.286,.185),vec3(.692,.483,.315),strataMask);
  vec3 ash=mix(vec3(.194,.166,.143),vec3(.431,.321,.248),strataMask);
  vec3 dune=mix(vec3(.752,.468,.268),vec3(.983,.783,.493),strataMask);
  vec3 ice=mix(vec3(.636,.723,.821),vec3(.951,.976,.998),strataMask);
  colour*=mix(vec3(.924,.895,.795),vec3(1.09,1.077,1.067),strataMask);
  colour=mix(colour,mix(ash,clay,.42*path),volcanic*.81);
  colour=mix(colour,dune*(1.-.139*path),sands*.651);
  colour=mix(colour,ice*(.967-.128*path),snow*.64);
  float loose=1.;
  float spec=.027+.029*rut;
  float rough=.88-.079*wear;
  vec3 eyeRay=normalize(eye-ground);
  vec2 slopeRay=eyeRay.xz/max(.39,abs(eyeRay.y));
  float detail=1.-smoothstep(8.,23.,dist);
  float gritShadow=0.;
  float hydraulic=0.;
  if(dist<204.){
    vec2 shift=(vec2(low.a,grove.a)-.5)*.45+(moss.ra-.5)*.123;
    vec2 uv=mat2(73.,-48.,48.,73.)*u;
    vec2 uv2=mat2(119.,97.,-97.,119.)*u;
    vec4 crust=mineral(uv2+shift,1.);
    vec4 powder=mineral(mat2(51.,-45.,45.,51.)*u+.12*low.a+.21*shift,3.);
    // The projected UVs have integer periods over 512 m. Do not apply a
    // non-integer scale after folding the terrain offset.
    float fissure=1.-smoothstep(.217,.558,crust.a);
    float cracked=clamp(.23+volcanic*.612+.277*rockiness+.45*sands+.122*fringe,0.,1.)*(1.-snow*.76);
    float granular=clamp((powder.r-.53)*.79+(crust.r-.54)*.82,-.531,.409);
    colour*=1.+coarse*(granular*(.31+.51*cracked)+.154*(powder.a-.53));
    vec4 grit=texture2D(gravel,mat2(123.,79.,-79.,123.)*u+.27*shift);
    vec4 shadow=texture2D(rock,mat2(58.,-31.,31.,58.)*u);
    float exposed=smoothstep(.249,.661,.37*shadow.r+.281*moss.r+.349*low.a+.19*slope+.18*fringe-.041*path);
    float chip=smoothstep(.16,.486,grit.a)*(.32+.626*exposed);
    float line=abs(offset-1.144+.35*(low.a-.5)+.22*(moss.r-.5)+.113*(shadow.r-.5));
    float track=(1.-smoothstep(.072,.18,line))*(.48+.38*wear);
    track*=.25+.75*smoothstep(.32,.62,.56*moss.r+.44*shadow.r);
    float inside=1.-smoothstep(1.97,2.77,offset+.38*drift+.236*(shadow.r-.51));
    vec3 chips=mix(vec3(.208,.174,.144),vec3(.785,.701,.571),grit.r);
    chips=mix(chips,chips*vec3(.845,.948,1.123),rockiness);
    colour=mix(colour,chips,chip*close*clamp(.238+.711*rockiness+.43*fringe,.0,1.)*(1.-snow*.931));
    colour*=1.-coarse*(.145*track+.231*fissure*cracked*exposed);
    relief+=coarse*((crust.gb-.5)*.443*cracked+(powder.gb-.5)*.313+vec2(.014,.028)*track);
    shade*=1.-.103*coarse*track;
    // The cobbled sections are intermittent. Thin soil and leaves collect
    // inside individual joints, exposing the higher and more polished faces.
    float stones=clamp(.68*rockiness+.487*damp+.267-.737*sands-.25*volcanic-.32*marsh-.55*snow,0.,1.);
    float edge=offset+.36*drift+.38*(powder.r-.5);
    float threshold=stones*1.061+.428*(low.a-.491)+.691*(shadow.r-.52)+.28*(moss.r-.51)+.129*(grain-.5);
    float course=inside*(1.-smoothstep(1.818,2.536,edge))*(1.-smoothstep(.0,.56,slope));
    course*=.18+.82*smoothstep(.78,.97,lane);
    float stony=clamp(.12+.68*rockiness+.51*volcanic+.51*slope,.0,1.);
    float bed=smoothstep(.44,.75,exposed*(1.-inside)*stony+slope*.67+.23*(shadow.r-.5));
    // Outcrops use fractured strata rather than the road bond.
    if(bed>.01){
      vec4 crag=mineral(mat2(37.,-19.,16.,53.)*u+.24*shift+.08*moss.a,1.);
      float exposedRock=bed*coarse*(1.-.86*snow)*(1.-.56*sands);
      float cleft=1.-smoothstep(.21,.56,crag.a);
      vec3 shelf=mix(outcrop,ash,.62*volcanic)*(.39+crag.r+.29*crust.r+.18*(shadow.r-.5));
      shelf=mix(shelf,lawn,cleft*grassland*.64*damp);
      colour=mix(colour,shelf,exposedRock);
      relief=mix(relief,(crag.gb-.5)*.81+.48*(crust.gb-.5),exposedRock);
      shade*=1.-cleft*exposedRock*.27;
      loose*=1.-exposedRock;
    }
    if(course>.001&&threshold>.025){
      vec2 stoneUV=uv+.13*shift;
      vec2 under=mat2(.838,-.545,.545,.838)*slopeRay;
      float frame=smoothstep(.93,.99,lane)*(1.-smoothstep(5.,12.,abs(roadFrame.x)));
      vec2 pathUV=roadFrame.xy*vec2(.125,.15625);
      // Independent projections at intersections avoid stretched stones.
      bool aligned=frame>.98&&inside>.0;
      if(aligned)stoneUV=pathUV+.041*shift;
      if(aligned)under=vec2(dot(slopeRay,vec2(roadEast,roadNorth)),dot(slopeRay,vec2(-roadNorth,roadEast)));
      float level=step(.413,damp)*step(.312,rockiness)*(1.-step(.729,rockiness))*2.;
      vec4 flag=reliefSample(stoneUV,level,under,.0081*detail);
      float shoulder=smoothstep(.24,.73,flag.a);
      float showing=smoothstep(.322,.573,threshold+.47*(flag.a-.551)-.39*track-.12*fringe);
      float buried=1.-smoothstep(.121,.466,flag.a);
      float spread=course*showing*coarse;
      vec3 limestone=mix(vec3(.402,.323,.241),vec3(.677,.578,.416),.27*low.r+.73*shadow.r);
      vec3 basalt=mix(vec3(.186,.196,.231),vec3(.542,.544,.528),.36*low.r+.64*shadow.a);
      vec3 stone=mix(limestone,basalt,clamp(.748*rockiness+.526*damp+volcanic,0.,1.));
      stone=mix(stone,vec3(.548,.621,.628),.39*snow);
      stone*=.249+1.231*flag.r+.137*powder.r+.093*granular;
      stone=mix(stone,mix(earth,lawn,.49*grassland),buried*.674);
      colour=mix(colour,stone,spread);
      vec2 local=flag.gb-.5;
      vec2 dv=aligned?mat2(roadEast,roadNorth,-roadNorth,roadEast)*local:mat2(.838,.545,-.545,.838)*local;
      relief=mix(relief,dv*.953+.28*(powder.gb-.5),spread);
      gritShadow+=spread*buried*.31;
      loose*=1.-spread;
      spec+=.051*spread*shoulder;
      rough-=.297*spread*shoulder;
    }
    // Corduroy causeways cross bogs. Width and exposure drift at the pace
    // of the peat banks and the sleepers disappear under water and silt.
    float plank=0.;
    if(marsh>.041&&lane>.12&&offset<3.){
      float t=roadFrame.y*2.875;
      float seed=hash(vec2(mod(floor(t),92.),.79));
      float side=abs(roadFrame.x+(seed-.5)*.264);
      float ends=1.-smoothstep(1.43+.75*seed,1.51+.75*seed,side+.105*granular);
      float wear=smoothstep(.283,.578,low.a*.46+shadow.r*.54+.26*(powder.r-.5)+.15*(seed-.5));
      plank=marsh*ends*(.21+.79*wear)*coarse*lane;
      vec4 bark=mineral(vec2(t*(16./92.),roadFrame.x*.345)+seed*.173,4.);
      float join=abs(fract(t+.047*granular)-.5);
      float opening=smoothstep(.368,.495,join);
      vec3 wood=mix(vec3(.287,.193,.139),vec3(.584,.436,.272),seed);
      colour=mix(colour,wood*(.329+1.18*bark.r-.35*opening),plank);
      relief=mix(relief,(bark.gb-.5)*.429+vec2(roadEast,roadNorth)*.32*opening,plank);
      shade*=1.-plank*opening*.51;
      loose*=1.-plank;
    }
    // Humidity and pooling respond to slope and tyre ruts. Reflect the
    // cool sky only in low pockets, leaving elevated cobbles dry.
    if(damp>.27){
      float dirt=clamp(.393*shadow.r+.157*litter.r+.45*low.r+.092*track+.032*granular,.0,1.);
      float humidity=smoothstep(.212,.972,damp);
      float mud=smoothstep(.311,.634,dirt)*humidity;
      hydraulic=smoothstep(.632,.677,dirt+.119*humidity+.026*fringe-.28*slope)*humidity*coarse;
      hydraulic*=1.-.91*plank;
      colour=mix(colour,lawn*(.51+.82*moss.r),marsh*grassland*.47*(1.-inside));
      colour*=1.-.303*mud*(1.-.57*plank);
      colour=mix(colour,vec3(.202,.249,.257)*(.46+.729*shadow.a),hydraulic*.824);
      vec2 ring=vec2(.0);
      if(hydraulic>.012&&dist<32.){
        vec2 wet=u*321.;
        float phase=fract(time*.79+hash(floor(wet)));
        vec2 wave=fract(wet)-.5;
        float len=length(wave);
        float crest=1.-smoothstep(.0,.034,abs(len-.47*phase));
        ring=wave*crest*(1.-phase)*.521;
      }
      relief=mix(relief,.083*(shadow.gb-.5)+ring,hydraulic*.946);
      spec=mix(spec+.068*mud,.29,hydraulic);
      rough=mix(rough*(1.-.329*mud),.154,hydraulic);
    }
    // Fine sand and snow drift across the same tyre tracks but accumulate
    // along different contours. Attenuate the ripples before they alias.
    float wind=max(sands,snow);
    if(wind>.05){
      float angle=6.283185*dot(u,vec2(1195.,-867.))+11.7*grove.r+19.23*low.a+8.21*moss.a+1.91*shadow.r;
      float curls=sin(angle)+.412*sin(2.*angle+.821)+.127*sin(3.*angle+.12);
      float rake=cos(angle)+.824*cos(2.*angle+.821);
      float fine=(1.-smoothstep(.52,3.8,fwidth(angle)))*close;
      float ridges=.59*wind*(1.-.923*snow)*fine*(1.-.68*inside)*smoothstep(.16,.56,moisture);
      float packed=clamp(track*.54+.332*inside+.136*fringe,.0,1.);
      vec3 tinted=mix(dune,vec3(.831,.737,.524)*(.76+.52*shadow.r),shore);
      vec3 frozen=mix(ice,vec3(.396,.529,.703),.48*packed);
      colour=mix(colour,mix(tinted,frozen,snow),wind*loose*.557);
      colour*=1.+ridges*.089*curls-.133*wind*packed+.171*wind*(powder.r-.51);
      relief+=ridges*vec2(.15,-.105)*rake;
      rough-=snow*(.18+.213*packed);
      spec+=.096*snow*packed+.043*shore;
    }
    if(dist<18.)footprints(ground.xz,powder.r,loose*(.68+.32*wind)*(1.-hydraulic),shade,relief);
  }
  bump=relief*(1.-.28*snow);
  gloss=spec;
  micro=clamp(rough,.128,.974);
  occlusion*=shade*(1.-gritShadow-.071*rut);

}
`
