import * as T from 'three'

// Draws what hazards.js announces. Two surfaces per attack: a sheet laid on the
// ground, which follows steps and slopes, and a wall that rises at the strike.
// The rule for the player never changes: the edge is the limit, the colour that
// fills it is the time left. The element only changes the matter.
//
//   const view = hazardView({ scene, floor, ports })
//   view.update(dt, field.list, sim.p.y)     every frame, after battles.update
// Puddles, scorches and shadows of the techniques are drawn later, over the whole
// picture, wherever its alpha is above 0.96 (spellcraft/ground.js). A sheet lowers
// that alpha a little under itself: nothing ever hides the limit of an attack.
const kept = 0.9
const looks = {
  steel: { mid: [0.62, 0.86, 1.3], hot: [2.6, 3.1, 3.8], grain: 0 }, chakra: { mid: [0.1, 0.52, 1.9], hot: [1.1, 2.7, 4.6], grain: 1 },
  water: { mid: [0.03, 0.4, 0.86], hot: [1.2, 2.6, 3.2], grain: 2 }, earth: { mid: [0.66, 0.26, 0.07], hot: [2.5, 1.3, 0.45], grain: 3 },
  wind: { mid: [0.12, 0.86, 0.66], hot: [1.7, 3.3, 2.9], grain: 4 }, shadow: { mid: [0.13, 0.05, 0.42], hot: [1.1, 0.6, 3], grain: 1 },
  lava: { mid: [2.2, 0.24, 0.02], hot: [4.6, 1.5, 0.2], grain: 3 },
}
// What flies off at the strike: fall (metres per second squared, negative rises),
// lift and push of the start, size in metres, seconds, light (1) or matter (0).
const flecks = {
  steel: { fall: 9, lift: 4.6, push: 4.2, size: 0.055, life: 0.5, light: 1 }, chakra: { fall: 1.2, lift: 3, push: 2.4, size: 0.085, life: 0.75, light: 1 },
  water: { fall: 11, lift: 5.4, push: 2, size: 0.1, life: 0.85, light: 0.35 }, earth: { fall: 14, lift: 5.6, push: 2.4, size: 0.15, life: 0.9, light: 0 },
  wind: { fall: -1.5, lift: 2.6, push: 4.8, size: 0.07, life: 0.7, light: 0.8 }, shadow: { fall: -1.2, lift: 1.5, push: 1.1, size: 0.17, life: 1.1, light: 0.15 },
  lava: { fall: 6, lift: 5.2, push: 2.2, size: 0.09, life: 1.1, light: 1 },
}
const shapes = { circle: 0, ring: 1, lane: 2, flood: 3, pool: 4 }
const common = `
uniform float shape,r,w,len,warn,since,reach,width,now,seed,grain,leave;
uniform vec4 isles[4];
uniform vec3 mid,hot;
varying vec2 vP;varying float vH,vA;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float cloud(vec2 p){return soft(p)*.55+soft(p*2.3+7.1)*.3+soft(p*5.1+3.7)*.15;}
float sat(float x){return clamp(x,0.,1.);}
`
const sheetVert = `
varying vec2 vP;varying float vH,vA;
void main(){vP=position.xz;vH=0.;vA=0.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const sheetFrag = common + `
const vec3 alarm=vec3(2.7,.2,.035);
void main(){
  vec2 p=vP;float d=length(p),e,fill;
  // e: metres to the edge, negative inside. fill: how much of it is counted down.
  if(shape>1.5&&shape<2.5){e=max(abs(p.x)-w*.5,max(-p.y,p.y-len));fill=p.y/len;}
  else{e=d-r;fill=d/r;}
  float isle=9.;
  if(shape>2.5&&shape<3.5){for(int i=0;i<4;i++)if(isles[i].z>.1)isle=min(isle,length(p-isles[i].xy)-isles[i].z);e=max(e,-isle);fill=d/r;}
  float n=cloud(p*1.3+seed*9.),px=max(fwidth(e),.004);
  vec3 c=vec3(0.);float a=0.;
  bool run=since>=0.;
  if(shape>.5&&shape<1.5){
    // The ring to come is drawn at its birth, with arrows that point outwards.
    float q=d-(run?reach:.6+.25*sin(now*9.));
    float line=1.-smoothstep(width*.5-.06,width*.5+.03,abs(q));
    float trail=run?smoothstep(-2.6,0.,q)*step(q,0.)*(.35+.65*n):0.;
    float k=atan(p.x,p.y)/6.2832*18.,arrow=smoothstep(.13,.07,abs(abs(fract(k)-.5)-(.5-fract(d*.9-now*1.6))*.42))*smoothstep(r,r*.3,d)*step(.9,d);
    c=run?hot*line*.55+mid*(line+trail*.7):alarm*(line*.9+arrow*.4*warn);
    a=run?sat(line*.9+trail*.5):sat(line*.8+arrow*.45*warn);
    a*=smoothstep(r+.1,r-1.2,d);
    if(a<.015)discard;
  }else if(!run){
    if(e>.12)discard;
    float edge=1.-smoothstep(.05,.05+px*1.5,abs(e+.05));
    float inner=(1.-smoothstep(.012,.012+px,abs(e+.21)))*.6;
    float done=step(fill,warn),front=exp(-abs(fill-warn)*26.)*step(e,0.);
    float hatch=smoothstep(.42,.5,abs(fract((p.x+p.y)*1.15-now*.35)-.5)*(.86+.3*n));
    float beat=.8+.2*sin(now*(9.+16.*warn));
    c=alarm*(edge*beat+inner*.7+front*.42+hatch*.13)+mid*done*(.12+.35*n);
    a=sat(edge+inner*.7+done*.3+.12+front*.5+hatch*.14);
    if(e>0.)a*=edge;
  }else{
    float edge=smoothstep(.1,-.12,e+(n-.5)*.4);
    if(edge<.01)discard;
    if(shape>3.5){
      // Embers that go on burning, with the same edge as the warning.
      float coal=smoothstep(.45,.8,cloud(p*2.1+vec2(now*.22,-now*.13)+seed)),rim=1.-smoothstep(.05,.05+px*1.5,abs(e+.05));
      c=mid*(coal*1.2+.16)+hot*coal*coal*.5+alarm*rim*.6;a=(.42+.5*coal+rim*.4)*edge*leave;c*=leave;
    }else if(grain>1.5&&grain<2.5){
      float foam=smoothstep(.52,.74,cloud(p*1.6+vec2(now*.9,now*.5)))+smoothstep(.35,.0,-e)*.7;
      c=mid*(.35+.5*n)+hot*foam*.3;a=(.72+.25*foam)*edge*leave;
    }else{
      float vein=abs(fract(atan(p.x,p.y)/6.2832*9.+n*1.5+seed)-.5)*2.,crack=smoothstep(.16,.02,vein*(shape<1.5?d:abs(p.x)+.4));
      float flash=exp(-since*9.);
      c=mid*(crack+.25*n+flash)+hot*(crack*.35+flash*.6);a=(crack*.8+.35+flash*.4)*edge*leave;c*=leave;
    }
  }
  gl_FragColor=vec4(c,sat(a));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
const wallVert = `
attribute vec2 rim;
uniform float rise,spread;
varying vec2 vP;varying float vH,vA;
void main(){vH=rim.y;vA=rim.x;vP=position.xz;vec3 q=position;q.y+=rim.y*rise;q.xz*=1.+spread*rim.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`
const wallFrag = common + `
void main(){
  vec2 q=vec2(vA*(grain>3.5?2.2:3.4),vH*1.5-now*(grain>2.5&&grain<3.5?1.6:3.2)+seed*5.);
  if(grain>3.5)q.x+=vH*1.7+now*2.;
  float n=cloud(q),tip=n*1.15+.12-vH;
  float body=smoothstep(0.,.2,tip),core=smoothstep(.28,.7,tip);
  float crest=grain>1.5&&grain<2.5?smoothstep(.2,.02,abs(tip-.08)):0.;
  float a=(body*(grain<1.5?.55:.8)+crest*.5)*leave;
  if(a<.012)discard;
  gl_FragColor=vec4((mid*body*(.5+.7*n)+hot*(core*.5+crest*.4))*leave,sat(a));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

const fleckVert = `
attribute vec3 speed;attribute vec4 trait;attribute vec3 tint;
uniform float now,high;
varying vec3 vC;varying vec2 vK;
void main(){
  float age=now-trait.x,k=age/trait.y;
  vec4 v=modelViewMatrix*vec4(position+speed*age-vec3(0.,.5*trait.z*age*age,0.),1.);
  gl_Position=age<0.||k>1.?vec4(2.,2.,2.,1.):projectionMatrix*v;
  gl_PointSize=min(64.,abs(trait.w)*(1.-.55*k)*high*projectionMatrix[1][1]/max(.3,-v.z));
  vC=tint;vK=vec2(clamp(k,0.,1.),fract(trait.w*977.));
}`
const fleckFrag = `
uniform float light;
varying vec3 vC;varying vec2 vK;
void main(){
  vec2 q=gl_PointCoord-.5;float turn=vK.y*6.28+vK.x*5.;q=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*q;
  // Light is a soft grain with a bright heart, matter a small chip with an edge.
  float d=mix(max(abs(q.x)*1.3,abs(q.y)+abs(q.x)*.4),length(q),light),a=smoothstep(.5,mix(.4,.08,light),d)*(1.-vK.x*vK.x);
  if(a<.02)discard;
  gl_FragColor=vec4(vC*(1.+light*smoothstep(.2,.0,d)*1.5),a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
const spokes = 56
function sheet(h) {
  const at = [], index = []
  let rows, columns
  if (h.shape === 'lane') {
    columns = 4
    rows = Math.max(6, Math.ceil(h.length / 0.9))
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) at.push((i / columns - 0.5) * (h.width + 0.24), 0, (j / rows) * (h.length + 0.24) - 0.12)
  } else {
    const r = (h.shape === 'ring' ? h.to : h.r) + 0.14
    columns = spokes
    rows = Math.max(3, Math.ceil(r / 0.8))
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) {
      const a = (i / columns) * Math.PI * 2, d = (j / rows) * r
      at.push(Math.sin(a) * d, 0, Math.cos(a) * d)
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
    const a = j * (columns + 1) + i, b = a + columns + 1
    index.push(a, b, a + 1, b, b + 1, a + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  g.setIndex(index)
  return g
}
// The wall follows the edge: round, or down both sides of a lane.
function wall(h) {
  const at = [], rim = [], index = [], levels = 5
  const path = []
  if (h.shape === 'lane') {
    const n = Math.max(5, Math.ceil(h.length / 1.2))
    for (const side of [-0.28, 0.28]) for (let i = 0; i <= n; i++) path.push([side * h.width, (i / n) * h.length, (i / n) * h.length + side * 9, i === n])
  } else {
    const r = h.shape === 'ring' ? 1 : h.shape === 'flood' ? h.r * 0.98 : h.r * 0.8
    for (let i = 0; i <= spokes; i++) {
      const a = (i / spokes) * Math.PI * 2
      // The noise is read on a circle of whole turns, so the seam stays closed.
      path.push([Math.sin(a) * r, Math.cos(a) * r, Math.abs(((i / spokes) * 2) - 1) * 9, i === spokes])
    }
  }
  path.forEach(([x, z, along, end], i) => {
    for (let k = 0; k <= levels; k++) {
      at.push(x, 0, z)
      rim.push(along, k / levels)
      if (end || k === levels) continue
      const a = i * (levels + 1) + k, b = a + levels + 1
      index.push(a, b, a + 1, b, b + 1, a + 1)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
  g.setAttribute('rim', new T.Float32BufferAttribute(rim, 2))
  g.setIndex(index)
  return g
}
const heights = { circle: 2.6, ring: 0.62, lane: 1.9, flood: 0.8, pool: 0.75 }
const samples = 140 // points of the ground read per frame, for all the sheets

export function hazardView({ scene, floor = () => 0, ports = {} }) {
  const shown = new Map(), root = new T.Group()
  root.name = 'saga/hazards'
  scene.add(root)
  let now = 0
  const materials = []
  // Materials are lent and returned: a storm of circles compiles nothing.
  function material(kind) {
    const free = materials.find((m) => m.kind === kind && !m.busy)
    if (free) {
      free.busy = true
      return free
    }
    const uniforms = { isles: { value: Array.from({ length: 4 }, () => new T.Vector4()) }, mid: { value: new T.Vector3() }, hot: { value: new T.Vector3() } }
    for (const k of ['shape', 'r', 'w', 'len', 'warn', 'since', 'reach', 'width', 'now', 'seed', 'grain', 'leave', 'rise', 'spread']) uniforms[k] = { value: 0 }
    const sheetLike = kind === 'sheet'
    const mat = new T.ShaderMaterial({
      name: 'saga/' + kind, uniforms, vertexShader: sheetLike ? sheetVert : wallVert, fragmentShader: sheetLike ? sheetFrag : wallFrag,
      transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: sheetLike, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
      ...(sheetLike && { blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.ConstantAlphaFactor, blendAlpha: kept }),
    })
    const m = { kind, mat, u: uniforms, busy: true }
    materials.push(m)
    return m
  }
  // One cloud for all the strikes: the shader moves it, nothing is read per frame.
  const crowd = 320, dust = new T.BufferGeometry(), put = {}
  for (const [name, n] of [['position', 3], ['speed', 3], ['trait', 4], ['tint', 3]]) dust.setAttribute(name, (put[name] = new T.Float32BufferAttribute(new Float32Array(crowd * n).fill(name === 'trait' ? 0.001 : 0), n)))
  const motes = [0, 1].map((light) => {
    const mesh = new T.Points(light ? dust.clone() : dust, new T.ShaderMaterial({
      name: 'saga/fleck', uniforms: { now: { value: 0 }, high: { value: 720 }, light: { value: light } }, vertexShader: fleckVert, fragmentShader: fleckFrag, transparent: true, depthWrite: false,
    }))
    mesh.frustumCulled = false
    mesh.renderOrder = 7
    mesh.visible = false
    mesh.onBeforeRender = (renderer) => (mesh.material.uniforms.high.value = (renderer.getRenderTarget() || renderer.domElement).height * 0.5)
    root.add(mesh)
    return { mesh, at: 0, until: 0 }
  })
  function scatter(h, y) {
    const f = flecks[h.style] || flecks.chakra, look = looks[h.style] || looks.chakra, m = motes[f.light > 0.5 ? 1 : 0], { position, speed, trait, tint } = m.mesh.geometry.attributes
    const wide = h.shape === 'lane' ? h.length * h.width : (h.r || 1.4) ** 2 * 3, n = Math.round(Math.min(90, Math.max(26, wide * 4)))
    for (let i = 0; i < n; i++) {
      const k = (m.at = (m.at + 1) % crowd), a = Math.random() * Math.PI * 2, near = Math.random()
      let x = h.x, z = h.z, out = a
      if (h.shape === 'lane') {
        const along = Math.random() * h.length, side = (Math.random() - 0.5) * h.width
        x += -Math.sin(h.yaw) * along + Math.cos(h.yaw) * side
        z += -Math.cos(h.yaw) * along - Math.sin(h.yaw) * side
      } else {
        const d = h.shape === 'ring' ? 0.7 : h.r * Math.sqrt(0.25 + 0.75 * near)
        x += Math.sin(a) * d
        z += Math.cos(a) * d
      }
      const push = f.push * (0.35 + 0.65 * Math.random()), heat = Math.random() ** 2 * 0.55
      position.setXYZ(k, x, y + 0.08, z)
      speed.setXYZ(k, Math.sin(out) * push, f.lift * (0.35 + 0.65 * Math.random()), Math.cos(out) * push)
      trait.setXYZW(k, now, f.life * (0.6 + 0.4 * Math.random()), f.fall, f.size * (0.6 + 0.8 * Math.random()))
      tint.setXYZ(k, ...look.mid.map((c, j) => c + (look.hot[j] - c) * heat))
    }
    m.until = now + f.life
    for (const a of [position, speed, trait, tint]) a.needsUpdate = true
  }
  function build(h, y) {
    const look = looks[h.style] || looks.chakra, group = new T.Group()
    const parts = ['sheet', 'wall'].map((kind) => {
      const m = material(kind), mesh = new T.Mesh(kind === 'sheet' ? sheet(h) : wall(h), m.mat)
      Object.assign(m.u.shape, { value: shapes[h.shape] })
      m.u.r.value = h.shape === 'ring' ? h.to : h.r || 0
      m.u.w.value = m.u.width.value = h.width
      m.u.len.value = h.length || 0
      m.u.seed.value = (h.id * 0.618) % 1
      m.u.grain.value = look.grain
      m.u.mid.value.fromArray(look.mid)
      m.u.hot.value.fromArray(look.hot)
      m.u.isles.value.forEach((v, i) => {
        const s = h.islands?.[i]
        v.set(s ? s.x - h.x : 0, s ? s.z - h.z : 0, s ? s.r : 0, 0)
      })
      m.u.leave.value = 1
      mesh.frustumCulled = false
      mesh.renderOrder = kind === 'sheet' ? 4 : 6
      group.add(mesh)
      return { ...m, m, mesh, read: 0 }
    })
    parts[1].mesh.visible = false
    // A lane is written along +z and thrown along the look, -z.
    group.rotation.y = h.shape === 'lane' ? h.yaw + Math.PI : 0
    group.position.set(h.x, y, h.z)
    root.add(group)
    return { h, group, parts, y, since: -1, gone: 0 }
  }
  // Lays the sheet on steps and slopes, from the centre, a few points a frame.
  function drape(s, budget) {
    const c = Math.cos(s.group.rotation.y), n = Math.sin(s.group.rotation.y)
    for (const part of s.parts) {
      const at = part.mesh.geometry.attributes.position, step = part.kind === 'wall' ? 6 : 1
      while (part.read < at.count && budget > 0) {
        const x = at.getX(part.read), z = at.getZ(part.read)
        const px = s.group.position.x + x * c + z * n, pz = s.group.position.z - x * n + z * c
        // The higher of two readings, so the edge of a step never cuts through.
        const far = Math.hypot(px - s.h.x, pz - s.h.z) || 1, ux = (0.34 * (px - s.h.x)) / far, uz = (0.34 * (pz - s.h.z)) / far
        const y = part.kind === 'wall' && s.h.shape === 'ring' ? s.y : Math.max(floor(px + ux, pz + uz, s.y + 1.1), floor(px - ux, pz - uz, s.y + 1.1))
        const lift = Number.isFinite(y) && Math.abs(y - s.y) < 2.4 ? y - s.y + 0.05 : 0.05
        for (let k = 0; k < step; k++) at.setY(part.read + k, lift)
        part.read += step
        budget--
        at.needsUpdate = true
      }
    }
    return budget
  }
  function drop(id) {
    const s = shown.get(id)
    root.remove(s.group)
    for (const p of s.parts) {
      p.m.busy = false
      p.mesh.geometry.dispose()
    }
    shown.delete(id)
  }
  // The first attack of a save must not wait for its shaders.
  if (ports.compile) {
    for (const { mesh } of motes) mesh.visible = true
    const first = build({ id: 0, shape: 'circle', x: 0, z: 0, r: 1, width: 1, style: 'chakra' }, 0)
    ports.compile(root)
    shown.set(0, first)
    drop(0)
  }
  return {
    root,
    update(dt, list, y = 0) {
      now += dt
      let budget = samples
      const alive = new Set()
      for (const h of list) {
        if (h.age < 0) continue
        alive.add(h.id)
        if (shown.has(h.id)) continue
        // A centre on a roof or past a ledge says nothing of the ground in play.
        const own = floor(h.x, h.z, y + 1.1)
        shown.set(h.id, build(h, Math.abs(own - y) < 2.4 ? own : y))
      }
      for (const [id, s] of shown) {
        const { h } = s, [ground, tall] = s.parts
        budget = drape(s, budget)
        s.group.position.set(h.x, s.y, h.z)
        const since = h.age - h.warn, live = alive.has(id)
        if (!live) s.gone += dt
        if (since >= 0 && s.since < 0) {
          tall.mesh.visible = true
          scatter(h, s.y)
        }
        // A cleared attack that never struck simply goes out.
        const t = live ? since : s.since + dt
        if (live || s.since >= 0) s.since = t
        const fade = live ? 1 : 1 - s.gone / (s.since >= 0 ? 0.45 : 0.18)
        if (fade <= 0) {
          drop(id)
          continue
        }
        // Once it goes out, the marks of the techniques come back under it.
        ground.mat.blendAlpha = live ? kept : 1
        for (const { u } of s.parts) {
          u.now.value = now
          u.warn.value = Math.min(1, h.age / h.warn)
          u.since.value = s.since
          u.reach.value = h.reach
          u.leave.value = fade
        }
        const up = Math.min(1, Math.max(0, s.since) / 0.11), peak = heights[h.shape]
        tall.u.rise.value = peak * (h.shape === 'pool' || h.shape === 'ring' ? up : up * (0.35 + 0.65 * fade))
        tall.u.spread.value = h.shape === 'circle' ? 0.16 * up : h.shape === 'ring' ? 0.05 : 0
        if (h.shape === 'ring') tall.mesh.scale.set(h.reach, 1, h.reach)
        else if (h.shape === 'flood') tall.mesh.visible = false
      }
      for (const { mesh, until } of motes) {
        mesh.visible = now < until
        mesh.material.uniforms.now.value = now
      }
    },
    clear() {
      for (const id of [...shown.keys()]) drop(id)
      for (const m of motes) m.until = 0
    },
    dispose() {
      this.clear()
      root.removeFromParent()
      for (const { mat } of materials) mat.dispose()
      for (const { mesh } of motes) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
    },
    get count() { return shown.size },
  }
}
