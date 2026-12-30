import { DataTexture, RGBAFormat, FloatType } from 'three'

// One shared spatial index for physical contacts and fragment discards.
// A texel per occupied square points to the exact same lists the CPU uses.
// Size grows with local damage, so another strike cannot rebuild an old wall.
const size = 16,
  width = 512
const cell = (x) => Math.floor(x / size)
const key = (x, z) => x * 65536 + z
export function damageTexture(rows = 1) {
  const t = new DataTexture(new Float32Array(width * rows * 4), width, rows, RGBAFormat, FloatType)
  t.needsUpdate = true
  return t
}
export function damageGrid(u) {
  const cells = new Map()
  function get(x, z) {
    return cells.get(key(cell(x), cell(z)))
  }
  function publish(holes, ruins, falling) {
    cells.clear()
    let x0 = Infinity,
      z0 = Infinity,
      x1 = -Infinity,
      z1 = -Infinity,
      records = 0
    function add(o, r, kind) {
      const ax = cell(o.x - r),
        bx = cell(o.x + r),
        az = cell(o.z - r),
        bz = cell(o.z + r)
      x0 = Math.min(x0, ax)
      z0 = Math.min(z0, az)
      x1 = Math.max(x1, bx)
      z1 = Math.max(z1, bz)
      for (let x = ax; x <= bx; x++)
        for (let z = az; z <= bz; z++) {
          const id = key(x, z)
          let entry = cells.get(id)
          if (!entry) cells.set(id, (entry = { x, z, holes: [], ruins: [], moving: 0 }))
          entry[kind].push(o)
          if (kind === 'ruins' && !o.fallen) entry.moving++
          records++
        }
    }
    for (const o of ruins) add(o, o.w + o.d + 1.1, 'ruins')
    for (const h of holes) add(h, 1 + h.radius * 1.24, 'holes')
    u.cutCount.value = holes.length
    u.ruinCount.value = ruins.length
    u.fallCount.value = falling.length
    if (!cells.size) {
      u.cutBounds.value.set(1, 1, -1, -1)
      return
    }
    const cols = x1 - x0 + 1,
      rows = z1 - z0 + 1
    u.cutBounds.value.set(x0, z0, cols, rows)
    let cursor = cols * rows
    const needed = cursor + 2 * records
    let texture = u.damageMap.value
    if (needed > texture.image.width * texture.image.height) {
      texture.dispose()
      texture = u.damageMap.value = damageTexture(2 ** Math.ceil(Math.log2(needed / width)))
    }
    const a = texture.image.data
    a.fill(0, 0, cursor * 4)
    function put(x, y, z, w) {
      const i = cursor++ * 4
      a[i] = x
      a[i + 1] = y
      a[i + 2] = z
      a[i + 3] = w
    }
    for (const c of cells.values()) {
      const i = (c.x - x0 + (c.z - z0) * cols) * 4
      a[i] = cursor
      a[i + 1] = c.ruins.length
      a[i + 2] = c.holes.length
      a[i + 3] = c.moving
      for (const o of c.ruins) {
        put(o.x, o.z, o.base + o.lintel + 0.022, o.top)
        put(o.w, o.d, o.c, o.s)
      }
      for (const h of c.holes) {
        put(h.x, h.y, h.z, h.radius)
        put(h.ground, h.r * h.r, h.seed, h.rootRadius * h.rootRadius)
      }
    }
    texture.needsUpdate = true
    falling.forEach((o, i) => {
      u.ruinCenter.value[i].set(o.x, o.z, o.base + o.lintel + 0.022, o.top)
      u.ruinAxes.value[i].set(o.w, o.d, o.c, o.s)
    })
  }
  return { get, publish }
}
export const gridShader = `
uniform highp sampler2D damageMap;
uniform vec4 cutBounds;
uniform int cutCount,ruinCount;
vec4 recordAt(int index){
 return texelFetch(damageMap,ivec2(index%${width},index/${width}),0);
}
ivec4 sector(vec2 pos){
 vec2 c=floor(pos/${size}.)-cutBounds.xy;
 if(any(lessThan(c,vec2(0.)))||any(greaterThanEqual(c,cutBounds.zw)))return ivec4(0);
 return ivec4(recordAt(int(c.x+c.y*cutBounds.z)));
}
bool severed(vec2 root){
 ivec4 page=sector(root);
 int start=page.x+2*page.y;
 for(int i=0;i<page.z;i++){
   vec2 d=root-recordAt(start+2*i).xz;
   if(dot(d,d)<recordAt(start+2*i+1).w)return true;
 }
 return false;
}
`
