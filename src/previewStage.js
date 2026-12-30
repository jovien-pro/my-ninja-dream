import { compactGraphics } from './graphicsProfile.js'
import * as T from 'three'
import { V, group, rand } from './geo.js'
import { aether, spellUniforms } from './spellcraft/aether.js'
import { spellHead, spellPost } from './spellcraft/scene.js'

// Painted scenery stays beyond the edge of the sparring circle. The actors,
// target, light on the paving and every technique are in the 3D scene.
function landscape() {
  const tile = document.createElement('canvas')
  tile.width = 1280
  tile.height = 520
  const c = tile.getContext('2d')
  const sky = c.createLinearGradient(0, 0, 0, 395)
  sky.addColorStop(0, '#182443')
  sky.addColorStop(0.38, '#536684')
  sky.addColorStop(0.65, '#d08b75')
  sky.addColorStop(1, '#21314a')
  c.fillStyle = sky
  c.fillRect(0, 0, tile.width, tile.height)
  function light(x, y, radius, color) {
    const glow = c.createRadialGradient(x, y, 0, x, y, radius)
    glow.addColorStop(0, color)
    glow.addColorStop(1, 'transparent')
    c.fillStyle = glow
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }
  light(908, 137, 177, '#ffe29b99')
  c.fillStyle = '#ffeac3'
  c.beginPath()
  c.arc(908, 137, 56, 0, Math.PI * 2)
  c.fill()
  for (let i = 0; i < 220; i++) {
    c.fillStyle = rand() > 0.5 ? '#e8b99a24' : '#f4e3bf19'
    c.fillRect(rand(-140, 1280), rand(70, 235), rand(3, 210), rand(0.6, 5))
  }
  for (let i = 0; i < 3; i++) {
    c.fillStyle = ['#505574', '#304662', '#1d304b'][i]
    c.beginPath()
    c.moveTo(-5, 520)
    for (let x = -5; x < 1300; x += 5) {
      const h =
        167 + i * 49 + 21 * Math.sin(0.014 * x + 7.5 * i) + 32 * Math.sin(0.031 * x + i * 4) + rand(-6, 6)
      c.lineTo(x, h)
    }
    c.lineTo(1300, 520)
    c.fill()
  }
  for (let i = 0; i < 95; i++) {
    const x = rand(0, 1280),
      y = rand(212, 254) - 117 * Math.abs(x / 640 - 1) ** 2
    c.fillStyle = i < 50 ? '#223451' : '#142540'
    c.fillRect(x - 2, y, 4, 195)
    for (let j = 0; j < 13; j++) {
      const span = (j + 1) * rand(2, 4)
      c.beginPath()
      c.moveTo(x, y + j * 7 - 14)
      c.lineTo(x + span, y + j * 8 + 12)
      c.lineTo(x, y + j * 8 + 5)
      c.lineTo(x - span, y + j * 8 + 12)
      c.fill()
    }
  }
  c.save()
  c.translate(347, 127)
  c.fillStyle = '#602936'
  for (const x of [-76, 76]) c.fillRect(x - 9, 6, 18, 220)
  c.fillRect(-107, 41, 214, 11)
  c.fillRect(-9, 6, 18, 40)
  c.beginPath()
  c.moveTo(-132, -11)
  c.quadraticCurveTo(0, 19, 132, -11)
  c.lineTo(122, 8)
  c.quadraticCurveTo(0, 32, -122, 8)
  c.fill()
  c.beginPath()
  c.moveTo(-138, -14)
  c.quadraticCurveTo(0, 16, 138, -14)
  c.lineWidth = 10
  c.strokeStyle = '#131e32'
  c.stroke()
  c.restore()
  for (const [x, y] of [
    [271, 201],
    [423, 201],
    [1078, 193],
    [1186, 166],
    [84, 172],
  ]) {
    c.fillStyle = '#181c2a'
    c.fillRect(x - 6, y, 12, 193)
    c.fillRect(x - 18, y - 4, 36, 7)
    light(x, y + 15, 54, '#ff6313')
    c.fillStyle = '#ffc575'
    c.fillRect(x - 10, y + 4, 20, 21)
  }
  const fog = c.createLinearGradient(0, 135, 0, 340)
  fog.addColorStop(0, 'transparent')
  fog.addColorStop(1, '#3c5066')
  c.fillStyle = fog
  c.fillRect(0, 0, 1280, 520)
  const texture = new T.CanvasTexture(tile)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

function practicePost(parent) {
  const foot = group(parent)
  function cylinder(top, base, height, color, y) {
    const mesh = new T.Mesh(
      new T.CylinderGeometry(top, base, height, 24),
      new T.MeshStandardMaterial({ color }),
    )
    foot.add(mesh)
    mesh.position.y = y
    return mesh
  }
  cylinder(0.18, 0.24, 1.77, 0x78472c, 0.9)
  cylinder(0.29, 0.38, 0.23, 0x292d3e, 0.115)
  for (const y of [0.44, 0.53, 0.62, 1.56, 1.66]) cylinder(0.23, 0.23, 0.075, 0xdfab67, y)
  for (let i = 0; i < 5; i++) {
    const r = 0.487 - 0.093 * i
    const disk = cylinder(r, r, 0.078, i === 0 ? 0x542a20 : i % 2 ? 0xffe2a2 : 0xbd2918, 1.1)
    disk.rotation.set(0, -0.74, Math.PI / 2, 'YXZ')
    disk.translateY(-0.21 - i * 0.048)
  }
  return foot
}

const varyings = `
varying vec3 world, n, dye;
uniform vec4 flare;
uniform vec3 flareTint;
`
const lighting = spellHead + `
vec3 reflectedLight(vec3 facing){
  vec3 d=flare.xyz-world;
  return flare.w*flareTint/(.8+dot(d,d))+spellGlow(world,facing)*.7;
}`
function figure(uniforms) {
  return new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader:
      varyings +
      `
    attribute vec4 pigment;
    void main(){
      dye=pow(pigment.rgb/255.,vec3(2.1));
      world=(modelMatrix*vec4(position,1.)).xyz;
      n=normalMatrix*normal;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader:
      varyings +
      lighting +
      `
    void main(){
      vec3 norm=normalize(n);
      vec3 facing=normalize(norm*mat3(viewMatrix));
      if(norm.z<0.)norm=-norm;
      float rim=pow(1.-clamp(norm.z,0.,1.),2.6);
      float key=dot(norm,normalize(vec3(-.66,.57,.56)));
      float roll=.72*clamp(.24+.76*key,0.,1.)+.28*smoothstep(-.09,.28,key);
      vec3 ink=dye*mix(vec3(.41,.34,.43),vec3(1.63,1.52,1.4),roll);
      ink+=vec3(.072,.13,.24)*rim+vec3(.51,.28,.14)*rim*max(0.,norm.x+.45*norm.y);
      ink+=vec3(.044,.045,.052)*pow(max(0.,dot(norm,normalize(vec3(-.66,.57,1.56)))),16.);
      ink+=reflectedLight(facing)*(dye+.12)*(.24+.67*rim);
      gl_FragColor=vec4(ink,1.);
    }`,
  })
}
function courtyard(scene, uniforms) {
  const floor = new T.Mesh(
    new T.PlaneGeometry(90, 90),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: true,
      vertexShader:
        varyings +
        `
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
      fragmentShader:
        varyings +
        lighting +
        `
    uniform vec3 hero, targetPos;
    uniform float span, footprint;
    float ring(float d,float r) { return 1.-smoothstep(.007,.007+fwidth(d),abs(d-r)); }
    void main(){
      vec2 p=world.xz;
      float d=length(p)/span;
      vec2 tile=p*vec2(1.,.58);
      tile.y+=.5*mod(floor(tile.x),2.);
      vec2 grid=abs(fract(tile-.5)-.5)/fwidth(tile);
      float seam=1.-smoothstep(.0,1.1,min(grid.x,grid.y));
      float seed=fract(sin(dot(floor(tile),vec2(7.21,17.13)))*345.71);
      vec3 c=mix(vec3(.045,.065,.1),vec3(.105,.175,.245),seed*.3+.65*d);
      c*=1.-.39*seam;
      float r=length(p-hero.xz);
      float target=length(p-targetPos.xz);
      float shade=exp(-r*r/(.24*footprint*footprint))+exp(-target*target*4.);
      c*=1.-.81*min(shade,1.);
      c+=vec3(.31,.18,.065)*(ring(d,.42)+.45*ring(d,.445))*.56;
      c+=vec3(.08,.36,.53)*ring(r,.81*footprint)*.58;
      c+=vec3(.83,.19,.04)*ring(target,.72)*.71;
      c+=.46*reflectedLight(vec3(0.,1.,0.))*(.63+.35*seed);
      gl_FragColor=vec4(c,1.-smoothstep(.52,.94,d));
    }`,
    }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.renderOrder = -20
  scene.add(floor)
}

// Retain linear HDR values for the same chakra shaders as the world. The
// preview uses a smaller, shadow-free pass with a highlight roll-off.
export function previewStage(canvas, rock) {
  const compact = compactGraphics()
  const renderer = new T.WebGLRenderer({ canvas, antialias: false })
  const camera = new T.PerspectiveCamera(29, 1, 0.075, 120)
  camera.layers.enable(2)
  const scene = new T.Scene()
  const actors = group(scene)
  scene.background = landscape()
  scene.add(new T.HemisphereLight(0xffecdf, 0x657cff, 1.89))
  const sun = new T.DirectionalLight(0xffe9bb, 2.45)
  sun.position.set(6, 8, 4)
  scene.add(sun)
  const target = practicePost(actors)
  const u = {}
  for (const [k, value] of Object.entries({
    rock,
    waterY: -10,
    night: 0.46,
    dusk: 0,
    sun: sun.position.clone().normalize(),
    time: 0,
    flare: new T.Vector4(0, 0, 0, 0),
    flareTint: V(),
    eye: camera.position,
    hero: V(),
    targetPos: target.position,
    span: 10,
    footprint: 1,
    spiritLight: [new T.Vector4(), new T.Vector4()],
    spiritColor: [V(), V()],
    ...spellUniforms(),
  }))
    u[k] = { value }
  courtyard(scene, u)
  const light = { u, actors, staticWorld: new T.Group(), celMat: figure(u) }
  const hdr = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float')
  const frame = new T.WebGLRenderTarget(1, 1, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  u.depthTex = { value: frame.depthTexture }
  u.invVP = { value: new T.Matrix4() }
  const spells = aether(renderer, camera, u, { frame, mobile: true })
  light.aether = spells
  const screen = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { ...u, frame: { value: frame.texture }, pixel: { value: new T.Vector2() } },
      vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `
      varying vec2 v;
      uniform sampler2D frame,depthTex;
      uniform vec2 pixel;
      uniform vec3 eye;
      uniform mat4 invVP;
      ${spellHead}
      ${spellPost}
      vec3 seen(vec2 uv){
        vec4 p=invVP*vec4(vec3(uv,texture2D(depthTex,uv).r)*2.-1.,1.);
        return p.xyz/p.w;
      }
      void main(){
        vec2 at=v;
        vec3 ray=vec3(0.);
        float reach=0.;
        if(craftOn>.5){
          ray=seen(v)-eye;reach=length(ray);ray/=reach;
          if(waveCount>0)at=spellWarp(v,eye,ray,reach,pixel.y/pixel.x);
        }
        vec3 c=texture2D(frame,at).rgb;
        vec2 tap=vec2(0.,1.);
        for(int i=1;i<=16;i++){
          tap=mat2(-.737,.676,-.676,-.737)*tap;
          vec3 b=texture2D(frame,v+tap*pixel*float(i)).rgb;
          c+=.026*min(max(b-.84,0.),4.);
        }
        if(craftOn>.5)c=spellOver(spellDim(c,step(.99999,texture2D(depthTex,at).r))+spellAir(eye,ray,min(reach,40.)),at);
        vec2 vignette=(v-.5)*vec2(1.,1.2);
        c*=.81-.72*dot(vignette,vignette);
        c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
        gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),1.);
      }`,
      depthTest: false,
      depthWrite: false,
    }),
  )
  screen.frustumCulled = false
  function resize() {
    const ratio = Math.min(compact ? 1 : 2, (compact ? 640 : 1040) / Math.max(1, canvas.clientWidth))
    const w = Math.max(1, Math.round(canvas.clientWidth * ratio))
    const h = Math.max(1, Math.round(canvas.clientHeight * ratio))
    if (w === frame.width && h === frame.height) return false
    frame.setSize(w, h)
    renderer.setSize(w, h, false)
    screen.material.uniforms.pixel.value.set(1 / w, 1 / h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    return true
  }
  function draw(width, height, angle, elevation, center) {
    const distance = Math.max(width / camera.aspect, height) / (2 * Math.tan((camera.fov * Math.PI) / 360))
    camera.position
      .set(Math.cos(angle), elevation, Math.sin(angle))
      .normalize()
      .multiplyScalar(distance)
      .add(center)
    camera.lookAt(center)
    u.span.value = distance * Math.max(0.69, 0.34 * camera.aspect)
    renderer.setRenderTarget(frame)
    renderer.render(scene, camera)
    if (u.craftOn.value) {
      spells.render()
      u.invVP.value.copy(u.seenVP.value).invert()
    }
    renderer.setRenderTarget(null)
    renderer.render(screen, camera)
  }
  return { scene, camera, target, light, resize, draw }
}
