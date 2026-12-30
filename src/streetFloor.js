import * as T from 'three'
import { clamp, mix } from './geo.js'

const { min, max, abs, sin, cos, sqrt, floor, ceil } = Math

// x is the stone bond, y the cut size, z the clay/ash content.
// w selects a finish for the mesh streets built separately in the capitals.
const cuts = {
  garden: [1, 1.08, 0.12],
  field: [1, 0.87, 0.27],
  falls: [2, 0.96, -0.24],
  bath: [2, 1.19, 0.06],
  peak: [0, 1.18, -0.21],
  mesa: [1, 0.97, 0.78],
  mill: [2, 1.12, -0.61],
  metro: [0, 1.27, -0.77],
  port: [2, 0.94, -0.39],
  island: [1, 0.94, -0.26],
  dock: [2, 0.86, -0.38],
  snow: [1, 0.82, -0.16],
  oasis: [0, 1, 0.56],
  ruin: [1, 1.28, 0.72],
  festival: [3, 0.83, 0.57],
  palace: [3, 1.16, 0.19],
  keep: [0, 0.84, -0.43],
}
const capitals = { iwa: 1, kumo: 2, ame: 3, kiri: 4, suna: 5, konoha: 6 }
export function streetPalette(palette, seed, uniform) {
  const [cut, scale, clay] = cuts[palette?.profile] ?? [0, 1, 0]
  uniform.set(cut, scale * (0.86 + 0.28 * seed), clay + 0.23 * (seed - 0.5), capitals[palette?.id] ?? 0)
}

// Signed distances to the ground-level footprints in the same frame as the
// collision mesh. RGBA = planted soil, occlusion, worn paths, gravel edges.
// Generate on arrival, never per frame. Half-metre samples with a 10m apron.
export function townFloor(solids) {
  const size = 800,
    bytes = new Uint8Array(size * size * 4)
  function stamp({ x, z, w, d, a = 0, round }, band, reach, power = 1) {
    const s = sin(a),
      c = cos(a)
    const rx = abs(c) * w + abs(s) * d + reach,
      rz = abs(c) * d + abs(s) * w + reach
    const l = max(0, floor((x - rx) * 2 + 400)),
      r = min(size, ceil((x + rx) * 2 + 400))
    const b = max(0, floor((z - rz) * 2 + 400)),
      t = min(size, ceil((z + rz) * 2 + 400))
    for (let j = b; j < t; j++) {
      const dz = (j + 0.5) * 0.5 - 200 - z
      for (let i = l; i < r; i++) {
        const dx = (i + 0.5) * 0.5 - 200 - x
        const u = max(0, abs(dx * c - dz * s) - w),
          v = max(0, abs(dx * s + dz * c) - d)
        const dist = round ? max(0, sqrt(dx * dx + dz * dz) - w) : sqrt(u * u + v * v)
        if (dist >= reach) continue
        const k = 4 * (j * size + i) + band
        const t = 1 - dist / reach
        bytes[k] = max(bytes[k], 255 * power * (band === 1 ? t * t : t))
      }
    }
  }
  for (const o of solids) {
    if (o.deck || o.surface || o.h < 0.08 || max(o.w, o.d) > 50) continue
    stamp(o, 1, min(4.8, 1.3 + min(o.w, o.d) * 0.51), min(1, 0.32 + o.h * 0.29))
    if (min(o.w, o.d) > 2) stamp(o, 3, 3.8, 0.89)
    if (o.garden) stamp(o, 0, 2.1)
  }
  for (const o of solids.foliage ?? []) {
    stamp(o, 0, min(5, 1.8 + o.h * 0.21))
    stamp(o, 1, 2.6, 0.89)
  }
  for (const p of solids.walks ?? []) stamp(p, 2, 1.6)
  const map = new T.DataTexture(bytes, size, size)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

// A coursed bond with stone-specific lengths, a saw-cut bevel, chipped
// corners, cracks, spalling and mineral grain. Periodic in both directions.
// Bake height derivatives as well as albedo so these features antialias
// together instead of flickering as the runner crosses the joints.
export function flagstones() {
  const N = 1024,
    mask = N - 1,
    n = N * N,
    bytes = new Uint8ClampedArray(n * 4)
  const h = new Float32Array(n)
  let seed = 91027
  function rnd() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const strata = new Float32Array(n),
    grain = new Float32Array(n)
  for (let k = 4; k <= 512; k *= 2) {
    const grid = Float32Array.from({ length: k * k }, () => rnd() - 0.5)
    const band = k <= 32 ? strata : grain
    const strength = k <= 32 ? 0.52 : 0.48
    for (let i = 0; i < N; i++) {
      const u = (i * k) / N,
        a = floor(u),
        b = (a + 1) % k,
        t = u - a
      for (let j = 0; j < N; j++) {
        const v = (j * k) / N,
          l = floor(v),
          m = (l + 1) % k
        band[i * N + j] +=
          strength *
          mix(mix(grid[a * k + l], grid[a * k + m], v - l), mix(grid[b * k + l], grid[b * k + m], v - l), t)
      }
    }
  }
  // 6.4 m x 6.4 m. Staggered split headers, with two slimmer courses.
  let start = 0
  for (const depth of [81, 94, 58, 106, 82, 89, 97, 76, 58, 98, 93, 92]) {
    let x = floor(rnd() * 172),
      left = N
    while (left > 0) {
      const width = left < 255 ? left : floor(97 + rnd() * 99)
      const tone = rnd() - 0.5,
        rise = 0.6 + 0.19 * tone,
        tilt = (rnd() - 0.5) * 0.11
      const broken = rnd() < 0.42,
        crack = rnd() * 0.72 + 0.14,
        slant = 0.9 * rnd() - 0.45
      const chips = Array.from({ length: 4 }, () => 3 + 16 * rnd() ** 2)
      for (let v = 0; v < depth; v++)
        for (let u = 0; u < width; u++) {
          const i = (start + v) * N + ((x + u) & mask),
            fine = rnd() - 0.5
          const a = min(u, width - u - 1),
            b = min(v, depth - v - 1),
            stone = strata[i],
            dust = grain[i]
          const corner = chips[+(u > width / 2) + 2 * (v > depth / 2)]
          const cut = max(0, -stone * 6 - 1)
          const edge =
            min(a, b, (a + b - corner) * 0.719) + 0.45 + 1.23 * dust + 0.71 * stone + fine * 0.45 - cut
          const joint = clamp((edge - 0.38) * 0.7),
            rim = clamp((edge - 0.4) * 0.223)
          const line = abs(u - crack * width + slant * v + 23 * stone + 3 * dust)
          const split = broken ? clamp(1.05 - line * 0.79) * clamp(1.7 - (v * 2) / depth) : 0
          const pits = clamp((-dust - 0.23) * 6 - 0.13 + fine) * 0.84
          const grit = 0.087 * dust + 0.113 * stone + 0.039 * fine
          const lift = tilt * (u / width - 0.5) + 0.058 * stone
          h[i] = 0.46 * rise * rim + 0.081 * joint + lift + grit * 0.43 - 0.092 * split - 0.042 * pits
          bytes[i * 4] =
            (mix(0.137, 0.581 + 0.233 * tone + 0.085 * stone - 0.076 * pits, joint) +
              grit +
              0.111 * (joint - rim) -
              0.281 * split) *
            255
          bytes[i * 4 + 3] = 255 * clamp(0.489 + tone * 0.61 + 0.37 * stone - 0.32 * (1 - joint))
        }
      left -= width
      x += width
    }
    start += depth
  }
  for (let i = 0; i < n; i++) {
    const x = i & mask
    bytes[4 * i + 1] = 127 + 266 * (h[x ? i - 1 : i + mask] - h[x === mask ? i - mask : i + 1])
    bytes[4 * i + 2] = 127 + 266 * (h[(i + n - N) % n] - h[(i + N) % n])
  }
  const map = new T.DataTexture(new Uint8Array(bytes.buffer), N, N)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 8
  map.needsUpdate = true
  return map
}

// Called on the world terrain only. Packed tile normals remain stable even
// at glancing camera angles. Street width is measured in world metres.
export const streetLight = `
uniform sampler2D bonds,courtyard;
uniform float mappedTown,polar;
uniform vec4 marketAxis;
void roadBed(vec2 pos, vec2 street, float dist, vec4 soil, vec4 detail, vec4 dust,
  inout vec3 albedo, inout vec2 bump, inout float specular, inout float roughness, inout float shade){
  float radius=length(pos);
  float near=1.-smoothstep(27.,96.,dist);
  float south=abs(pos.x);
  float sand=1.-step(.25,abs(streetKind-1.));
  float garden=1.-step(.25,abs(streetKind-2.));
  float wet=1.-step(.25,abs(streetKind-3.));
  float blue=1.-step(.25,abs(streetKind-4.));
  float quarry=step(4.5,streetKind);
  float mainStreet=smoothstep(-32.,-9.,pos.y)*(1.-smoothstep(79.,113.,pos.y))*step(.5,avenue);
  float core=mappedTown*(1.-smoothstep(160.,197.,radius));
  vec4 lot=texture2D(courtyard,pos/400.+.5)*core;
  vec4 cloud=texture2D(rock,pos*.027+vec2(.11,.65));
  vec4 patches=texture2D(rock,pos*.093+.085*cloud.a);
  vec4 small=texture2D(rock,pos*.48+.048*patches.a);
  float rubble=(.34*cloud.r+.39*patches.r+.19*small.r+.08*dust.r-.5);
  float scale=(.57*patches.r+.23*soil.r+.2*small.r-.5);
  float broken=rubble+.31*(detail.r-.5)+.22*(dust.r-.54);
  float width=mix(3.43,4.32,sand)+quarry*.97;
  mainStreet=max(mainStreet,quarry*(1.-smoothstep(74.,99.,radius)));
  float corridor=mainStreet*(1.-smoothstep(width-.09,width+.09,south+.054*broken));
  float net=(1.-smoothstep(2.26,4.18,street.x+broken*1.9))*(1.-core);
  float lane=clamp(max(corridor,max(net,lot.b*(1.-lot.r))),0.,1.);
  float yard=max(lot.r,lot.a*.573);
  float wear=smoothstep(-.082,.081,broken+.24*yard-.34*lane);
  float verge=smoothstep(.22,.49,.33+1.68*broken+.96*yard+.28*garden-.82*lane-.45*wet);
  float path=clamp(.65+.38*lane-.77*verge+scale-.26*garden,0.,1.);
  float paved=smoothstep(.24,.737,path+.33*wet+.17*blue);
  // Narrow grass, gravel and compacted earth strips beneath the eaves.
  float bank=clamp(1.46*yard+.33*scale+.057,0.,1.)*(1.-lane);
  paved*=1.-bank*.93;
  float debris=smoothstep(-.121,.123,broken+.61*lot.a-.34*lane);
  // Longitudinal wheel ruts in the compacted strips beside the stone.
  float rut=abs(south-width-.822+.18*sin(pos.y*.52)+.22*soil.r);
  float print=(1.-smoothstep(.0,.159,rut))*smoothstep(-.11,.063,scale)*mainStreet;
  mat2 turn=mat2(.895,.446,-.446,.895);
  vec2 ground=turn*pos;
  vec4 chips=texture2D(gravel,ground*.35);
  vec4 sedge=texture2D(sward,pos*.268+vec2(.19,.62));
  float grit=.69+.42*chips.r+.14*detail.r+.092*dust.r;
  float pebbles=smoothstep(.081,.53,chips.a)*near;
  vec3 earth=mix(vec3(.352,.273,.186),vec3(.692,.562,.397),smoothstep(-.153,.214,scale));
  earth=mix(earth,vec3(.312,.289,.227),blue*.293);
  vec3 grass=mix(vec3(.163,.233,.119),vec3(.486,.532,.232),smoothstep(-.12,.112,scale+.26*soil.r-.138));
  grass*=.502+.933*sedge.r+.66*sedge.a;
  grass=mix(grass,vec3(.665,.76,.798)*(.77+.43*dust.r),polar);
  float cover=smoothstep(.16,.71,verge-.33*wear+.35*lot.r-.22*wet+.27*(sedge.r-.38))*(1.-quarry);
  cover=max(cover,smoothstep(.24,.76,bank+.43*broken)*(1.-wet)*.91);
  vec3 base=mix(earth*grit,grass,cover);
  base=mix(base,vec3(.481,.429,.353)*(.51+chips.r),pebbles*(.38+.53*debris));
  float drift=dot(pos,vec2(.783,.621))*17.2+6.6*cloud.a+patches.a*2.7+.23*small.r;
  float sandWaves=.51*sin(drift)+.35*sin(drift*2.+1.72)+.14*sin(drift*3.+2.8);
  if(sand>.5){
    float swept=smoothstep(-.19,.123,scale+lot.g*.24);
    base=mix(vec3(.677,.403,.208),vec3(.967,.757,.484),.28+.47*swept+.21*soil.r);
    base*=.884+.119*detail.r+.095*dust.r+.092*near*swept*sandWaves;
    base=mix(base,vec3(.732,.469,.32)*(.35+chips.r),pebbles*(.17+.77*debris));
    paved=smoothstep(.05,.35,lane*.43+.12*(1.-wear)-.16*lot.r);
    bump=vec2(.083,.047)*cos(drift)*swept*near;
  }else bump=.286*(sedge.gb-.5)*cover;
  base*=1.-.172*print;
  bump+=.264*(detail.gb-.5)+.291*(chips.gb-.5)*(.64+.62*debris);
  // Cross-laid residential streets, larger blocks in the centre and a
  // separate soldier course running along the edge of the main avenue.
  vec4 flake=mineral(ground*.39+.065*cloud.a,3.);
  vec4 clay=mineral(pos*.237+.11*cloud.a,1.);
  float hardpan=(1.-cover)*(.46+.35*quarry+.12*sand);
  base*=1.+near*(.66*(flake.r-.544)+hardpan*.89*(clay.r-.522));
  bump+=near*(.38*(flake.gb-.5)+hardpan*.56*(clay.gb-.5));
  float frame=south-width+.347;
  float kerb=step(0.,frame)*mainStreet*step(south,width+.04);
  // Keep the kerb, side streets and axial paving on separate projections.
  // Interpolating two unrelated UVs would stretch the stones at the seam.
  bool axial=corridor>.5;
  float style=axial?paving.x:(paving.x==0.?1.:(paving.x==3.?2.:0.));
  if(kerb>.5)style=0.;
  float size=paving.y;
  mat2 projection=axial?mat2(1.):turn;
  if(style==3.)projection=mat2(.7071,-.7071,.7071,.7071);
  vec2 uv=projection*pos/size;
  vec4 stone;
  if(style==1.||style==2.){
    vec2 ray=projection*(eye.xz-pos)/max(.37*dist,abs(eye.y-p.y));
    vec2 bond=uv*vec2(.137,.164)+.023*cloud.ra+.008*patches.ra;
    stone=reliefSample(bond,style==1.?0.:2.,ray,(1.-smoothstep(8.,21.,dist))*.0067);
    stone.r=.069+stone.r*.989;
    stone.a=mix(.5,stone.a,.68);
  }else{
    vec2 bond=uv*(axial?vec2(.15625):vec2(.233,.276));
    if(style==3.)bond=uv*vec2(.235,.462);
    if(kerb>.5)bond=vec2(pos.y*.177,frame*.403);
    stone=texture2D(bonds,bond+vec2(patches.r,soil.a)*.0022);
  }
  float salt=stone.a-.5;
  float face=stone.r;
  float fracture=max(0.,.48-face)*near;
  vec3 tile=mix(vec3(.609,.539,.445),vec3(.425,.49,.493),blue*.951+wet*.91);
  tile=mix(tile,vec3(.701,.624,.516),garden);
  tile=mix(tile,vec3(.792,.556,.362),sand);
  tile=mix(tile,vec3(.625,.413,.264),quarry);
  tile+=vec3(.09,.039,-.04)*salt;
  tile*=vec3(1.,.992,.98)+paving.z*vec3(.123,-.034,-.154);
  float oxidised=smoothstep(.22,.74,.38*salt+.33*cloud.a+.31*patches.r+.36*flake.r);
  tile=mix(tile,provinceInk*(.44+.63*face),(.043+.102*oxidised)*(1.-sand));
  tile*=1.+.47*(flake.r-.541)*near-.15*fracture;
  tile=mix(tile,provinceInk*.78+.067,kerb*.64);
  tile*=(.307+1.14*face+.35*scale+.086*small.r-.187*lot.g);
  float etch=smoothstep(.038,.248,broken+fracture*.23);
  float flecks=near*pebbles*(.11+.65*etch)*(1.-wet*.91);
  tile=mix(tile,earth*(.31+chips.r),flecks);
  tile*=1.-.091*etch*(.38+.62*wear);
  // Inlaid glazed borders with brass pins, worn through in patches.
  if(mainStreet>.01&&abs(frame)<.55){
    float u=frame+.15, f=fract(pos.y/.735)-.5;
    float band=abs(abs(u)-.121);
    float line=min(band,abs(frame-.015));
    float edge=1.-smoothstep(.011,.026,line);
    float enamel=1.-smoothstep(.095,.111,abs(u));
    float mark=abs(abs(u)+abs(.334*f)-.085);
    if(avenue==1.)mark=abs(length(vec2(u,.358*f))-.073);
    if(avenue==3.)mark=abs(abs(u)-.06);
    if(avenue==4.)mark=min(abs(length(vec2(u,.408*f))-.064),abs(u)+.072*step(.14,abs(f)));
    float motif=max(1.-smoothstep(.011,.022,mark),edge);
    float clear=mainStreet*near*(1.-.92*smoothstep(.04,.25,broken+.26*fracture));
    vec3 inlay=mix(provinceInk*.72+.04,vec3(.125,.397,.38),sand);
    tile=mix(tile,inlay*(.27+face),enamel*.96*clear);
    tile=mix(tile,vec3(.958,.747,.428)*(.43+face),motif*clear);
  }
  float bury=broken+.143*(chips.r-.52)+.16*fracture+.36*lot.r-.15*corridor+.09*sand+.216*lot.g;
  float tendril=smoothstep(.053,.21,bury);
  paved*=1.-tendril*.929;
  float rain=wet*smoothstep(-.13,.074,rubble);
  float rim=clamp(.24+3.46*fracture+.91*lot.g+.72*yard,0.,1.);
  float bloom=smoothstep(.25,.68,.38*cloud.a+.54*patches.r+.17*sedge.a+.38*(flake.r-.52))*rim;
  tile=mix(tile,grass*(.67+.55*sedge.r),bloom*(.48*garden+.19*wet+.063*blue));
  tile=mix(tile,vec3(.692,.773,.84)*(.804+.38*dust.r),polar*smoothstep(.17,.61,bloom+.94*broken-.19*lane));
  tile=mix(tile,base,(sand*.463+quarry*.346)*rim*oxidised);

  // Brass and bluestone keyhole in the paving of the locksmiths' court.
  if(marketAxis.w>0. && distance(pos,marketAxis.xy)<21.){
    float c=cos(marketAxis.z),s=sin(marketAxis.z);
    vec2 k=(pos-marketAxis.xy)*mat2(c,-s,s,c);
    float r=length(k);
    float edge=abs(k.x)-4.21;
    float tail=1.-smoothstep(marketAxis.w-1.,marketAxis.w+3.,abs(k.y));
    float inset=tail*(1.-smoothstep(.21,.341,edge));
    float crest=abs(r-2.57);
    float aa=clamp(length(fwidth(pos))*.62,.015,.22);
    float rim=1.-smoothstep(.22,.22+aa,min(abs(edge),crest));
    float fillet=min(abs(abs(edge)-.174),abs(crest-.163));
    float port=min(length(k-vec2(0.,-.58))-.724,max(abs(k.x)-(.26+.18*k.y),max(-k.y,k.y-1.487)));
    float mark=1.-smoothstep(.048,.048+aa,min(abs(port),fillet));
    float bluestone=max(rim,max(1.-smoothstep(2.42,2.52,r),1.-smoothstep(-.86,-.56,edge)));
    float brass=max(mark,.59*(1.-smoothstep(.0,.09,port)));
    vec3 inlay=mix(vec3(.101,.177,.212),vec3(.959,.68,.283),brass*(.94-.4*wear));
    tile=mix(tile,inlay*(.19+1.29*face+.24*scale),max(mark,bluestone)*inset*.93);
    paved=max(paved,inset*.92);
  }
  vec3 streetColour=mix(base,tile,paved);
  float strength=smoothstep(.0,.44,street.y)*(1.-quarry*.13);
  if(sand>.5)strength=smoothstep(.012,.253,street.y);
  albedo=mix(albedo,streetColour*(1.-.395*rain),strength);
  shade*=1.-strength*(.63*lot.g+.48*fracture*paved);
  vec2 bevel=stone.gb-.5;
  bevel=bevel*projection;
  if(kerb>.5)bevel=bevel.yx;
  bump=mix(bump,bevel*.933+.342*(flake.gb-.5)+.208*(dust.gb-.5)+.16*(soil.gb-.5)+.25*flecks*(chips.gb-.5),paved*strength)*(1.-.72*rain);
  // The soft margins record a few seconds of sandal marks. There is no
  // imprint on dry stone, only on loose sand or the snow between pavers.
  if(dist<18.)footprints(pos,detail.r,1.-paved,shade,bump);
  specular=mix(specular,.036+.042*paved+.18*rain,strength);
  roughness=mix(roughness,.895-.248*paved-.348*rain+.068*wear,strength);
}
`
