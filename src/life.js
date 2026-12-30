import * as T from 'three'
import { V, Batch, group, clamp, sin, cos, PI, TAU, rand, array, pick, cylinder } from './geo.js'
import { walkers } from './crowd.js'
import { fallShader, fractureShader } from './fractureShaders.js'

export function life(scene, light) {
  let walk = walkers(light.actors, light.celMat)
  const petals = [],
    birds = [],
    face = V()
  const b = new Batch(),
    drift = group(scene)
  const petalCount = light.mobile ? 96 : 285
  const birdCount = light.mobile ? 12 : 26
  // A single curved petal, instanced and tinted. A storm can thin the
  // canopy without adding hundreds of draw calls to the mirror pass.
  b.skin(array(6, j => array(5, k => {
    const x=(k-2)*.5, v=j/5
    return V(x*[.17,.71,.96,1,.76,.35][j],.19*x*x+.22*v*v-.07*x, (v-.5)*2.62-.27*(j===5 && k===2))
  })),0xffffff,2,true,false)
  const shape=b.mesh(drift,light.mat)
  drift.remove(shape)
  const batch=new T.InstancedMesh(shape.geometry,light.mat,petalCount)
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  batch.frustumCulled=false
  drift.add(batch)
  const pose=new T.Object3D(), color=new T.Color()
  const pollen = glimmers(drift,light)
  for (let i = 0; i < petalCount; i++) {
    let r = rand(0.026, 0.05)
    const c = pick([0xffb5c7, 0xfdf4e7, 0xff8493, 0xe5a44a])
    petals.push({
      r, c,
      x: rand(-20, 20),
      y: rand(-9, 11),
      z: rand(-17, 17),
      a: rand(0, TAU),
      v: rand(0.5, 1.42),
    })
  }
  for (let i = 0; i < birdCount; i++) {
    const root = group(scene),
      wings = []
    for (let s of [-1, 1]) {
      let w = group(root)
      b.face(V(0, 0, -0.09), V(0.31 * s, 0.063, -0.166), V(0.56 * s, -0.013, 0.09), V(0, 0, 0.12), 0x241e1b)
      b.mesh(w, light.mat)
      wings.push(w)
    }
    birds.push({ root, wings, a: rand(-1, 1), y: rand(0, 8), speed: rand(0.85, 1.31) })
  }
  const update = (time, p, speaking, expression) => {
    walk(time, p, speaking, expression)
    // Nothing flies between the camera and the face that speaks: a long lens would
    // make a mask of one petal.
    const { eye, subjectPoint, speaking: talk } = light.u
    const near = talk.value ? eye.value.distanceTo(face.copy(subjectPoint.value).setY(subjectPoint.value.y + 1.4)) + 0.4 : 1.71
    const air=light.u.breeze?.value, wet=light.u.storm?.value.x || 0
    const limit=petalCount*(1-.88*wet)
    let n=0
    for (let i=0; i<limit; i++) {
      const {x,y,z,a,v,r,c}=petals[i]
      const t=time*v, dx=air ? air.z*v : -t*1.86, dz=air ? air.w*v : .71*t
      pose.position.set(
        p.x + cycle(x+dx-p.x,40) + sin(t*1.63+a),
        p.y + cycle(y-t*.97-p.y,20) + sin(t*2+a)*.42,
        p.z + cycle(z+dz-p.z,34) + cos(t+a)
      )
      if (pose.position.distanceToSquared(eye.value)<=near*near) continue
      pose.rotation.set(t*3+a,2*t+z,a+t)
      pose.scale.setScalar(r*1.18)
      pose.updateMatrix()
      batch.setMatrixAt(n,pose.matrix)
      batch.setColorAt(n++,color.setHex(c,T.LinearSRGBColorSpace))
    }
    batch.count=n
    batch.instanceMatrix.needsUpdate=true
    if (batch.instanceColor) batch.instanceColor.needsUpdate=true
    pollen.visible=wet<.95 && !talk.value
    for (let { root, wings, a, y, speed } of birds) {
      let t = time * 0.131 + PI * 0.5 + a * 0.21
      root.position.set(cos(t) * 62 + a * 14, 40 + y + sin(t * 2 + y) * 2, sin(t) * 32 - 79 + y * 2)
      root.rotation.y = 1.57 - t
      wings[0].rotation.z = 0.22 + sin(time * 7.38 * speed + y) * 0.43
      wings[1].rotation.z = -wings[0].rotation.z
    }
  }
  update.people = walk.people
  return update
}
// Dust in a shaft of daylight, fireflies at the water's edge after dark.
// One camera-local volume. Fade around its seam and before reaching the lens.
function glimmers(parent, light) {
  const count=light.mobile ? 92 : 288
  const samples=new Float32Array(count*3)
  for (let i=0;i<samples.length;i++) samples[i]=(Math.sin(7.21*i+.18)*43758.54)%1
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(samples,3))
  const material=new T.ShaderMaterial({
    uniforms: light.u, transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    vertexShader:`
    uniform vec3 hero;
    uniform vec4 breeze;
    uniform float time,night,dusk;
    varying float power;
    void main(){
      vec3 seed=fract(position), box=vec3(19.,7.,19.);
      float phi=time*(.75+seed.y*.7)+seed.x*38.;
      vec3 pos=seed*box+vec3(.39*sin(phi),.36*cos(phi*.82),.54*cos(phi*.56));
      pos.xz+=breeze.zw*mix(.47,.1,night);
      vec3 pivot=hero+vec3(0.,2.85,0.);
      pos=pivot+mod(pos-pivot+box*.5,box)-box*.5;
      vec4 view=viewMatrix*vec4(pos,1.);
      gl_Position=projectionMatrix*view;
      float warm=max(dusk*.63,night);
      float meadow=1.-smoothstep(8.,23.,abs(pos.z-24.));
      float pulse=smoothstep(.15,.83,sin(phi*1.8));
      power=(1.-smoothstep(6.6,9.3,distance(pos,pivot)))*smoothstep(1.7,3.8,-view.z);
      power*=mix(.18+.21*pulse,(.4+meadow)*pulse,warm);
      gl_PointSize=clamp((13.+36.*warm)*(.7+.5*seed.x)/max(.2,-view.z),1.2,15.);
    }`,
    fragmentShader:`
    uniform vec2 storm;
    uniform float night;
    varying float power;
    void main(){
      vec2 uv=gl_PointCoord-.5;
      float d=dot(uv,uv);
      float glow=.22*exp(-d*21.)+1.6*exp(-d*158.);
      gl_FragColor=vec4(mix(vec3(1.,.72,.34),vec3(.71,1.,.29),night),power*glow*(1.-storm.x));
    }`,
  })
  const specks=new T.Points(geo,material)
  specks.frustumCulled=false
  parent.add(specks)
  return specks
}
function cycle(x, l) {
  return x - l * Math.floor(x / l + 0.5)
}

// Pooled additive sparks. The intensity is stored in linear HDR, before the film pass.
export function particles(scene, light) {
  const count = 1400,
    parts = array(count, () => ({ v: V(), p: V(), life: 0 })),
    g = new T.BufferGeometry()
  let active = 0
  const attr = (name, n) => {
    let a = new T.BufferAttribute(new Float32Array(count * n), n)
    g.setAttribute(name, a)
    return a
  }
  const pos = attr('position', 3),
    colors = attr('energy', 3),
    radii = attr('size', 1)
  const mat = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    premultipliedAlpha: true, // no opacity: the outlines read that channel
    depthWrite: false,
    uniforms: { pixel: light.u.pixel },
    vertexShader: `attribute vec3 energy;attribute float size;varying vec3 c;uniform vec2 pixel;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
     gl_PointSize=clamp(size/(pixel.y*-p.z),1.,200.);c=energy;}`,
    fragmentShader: `varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;
    gl_FragColor=vec4(c*(2.5*exp(-19.*r*r)+.49*pow(max(0.,1.-r),2.)),0.);}`,
  })
  let mesh = new T.Points(g, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 12
  scene.add(mesh)
  const fire = V(2.6, 0.313, 0.018),
    sky = V(0.07, 0.88, 2.1),
    wind = V(0.16, 1.76, 1.17)
  function spawn(p, v, c, size, life, fall) {
    let a = parts[active++ % count]
    a.p.copy(p)
    a.v.copy(v)
    a.c = c
    a.size = size
    a.life = a.max = life
    a.fall = fall
  }
  function burst(p, type, n = 76, speed = 4) {
    for (let j = 0; j < n; j++) {
      let c = [fire, sky, wind][type],
        vel = V(rand(-1, 1), rand(-0.45, 1.04), rand(-1, 1)).normalize().multiplyScalar(rand(0.12, speed))
      spawn(p, vel, c, j % 3 ? rand(0.057, 0.192) : rand(0.42, 1.52), rand(0.126, 0.72), type ? 1 : 6)
    }
  }
  function update(dt) {
    let n = 0
    for (let a of parts)
      if ((a.life -= dt) > 0) {
        a.v.y -= a.fall * dt
        a.p.addScaledVector(a.v, dt)
        let k = a.life / a.max
        pos.setXYZ(n, a.p.x, a.p.y, a.p.z)
        colors.setXYZ(n, a.c.x * k, a.c.y * k, a.c.z * k)
        radii.setX(n, a.size * (0.4 + 0.68 * k))
        n++
      }
    g.setDrawRange(0, n)
    if (n) pos.needsUpdate = colors.needsUpdate = radii.needsUpdate = true
  }
  function trail(p, t, type) {
    for (let i = 0; i < 13; i++) {
      let a = t * 7 + i * 2.39,
        r = type === 2 ? 0.79 : rand(0.12, 0.48),
        q = p
          .clone()
          .add(V(r * cos(a), type ? rand(0.24, 1.69) : r * sin(a), type ? r * sin(a) : 0.18 * cos(a)))
      spawn(
        q,
        V(-sin(a), type ? rand(-1, 0.8) : rand(0.44, 2), cos(a)),
        [fire, sky, wind][type],
        type ? rand(0.076, 0.29) : rand(0.51, 1.23),
        rand(0.11, 0.35),
        0,
      )
    }
    if (!type) spawn(p, V(), V(3.43, 1.52, 0.11), 1.85, 0.13, 0)
  }
  return { update, burst, trail }
}
// The banner is sewn to a rigid crossbar. A travelling wave runs down its free edge.
export function banner(scene, light, parent = light.staticWorld) {
  let b = new Batch()
  let x = 7.31,
    z = 66.99
  b.place(x, -0.57, z, 0, () => {
    cylinder(b, 0, 25.09, 0, 0.082, 6.45, 0x56362b, 6)
    b.pipe([V(-1.83, 30.87, 0), V(0.31, 30.87, 0)], 0.058, 0x543225, 6, 12)
    cylinder(b, 0, 31.29, 0, 0.097, 0.105, 0xc3894b, 1)
    b.ball(0, 31.52, 0, 0.119, 0.162, 0.119, 0xd39844, 1, 16)
    for (let y of [25.68, 25.91, 26.16, 30.47, 30.93, 31.16]) {
      cylinder(b, 0, y, 0, 0.101, 0.079, 0x26202a, 1)
      cylinder(b, 0, y + 0.031, 0, 0.105, 0.017, 0x977448, 1)
    }
    for (let i = 0; i < 8; i++) {
      let x = -1.52 + i * 0.172
      b.pipe(
        [V(x, 30.7, 0.068), V(x, 30.941, 0.058), V(x, 30.941, -0.052), V(x, 30.71, -0.046)],
        0.026,
        0xce7d4e,
        2,
      )
    }
    b.ball(-1.856, 30.86, 0, 0.074, 0.077, 0.077, 0xd4a259, 1)
  })
  b.mesh(parent, light.mat)
  let el = document.createElement('canvas')
  el.width = 256
  el.height = 768
  let c = el.getContext('2d')
  c.fillStyle = '#bd2419'
  c.fillRect(0, 0, 256, 768)
  c.fillStyle = '#dfbc74'
  for (let i of [9, 20, 232, 245]) c.fillRect(i, 0, 3, 768)
  for (let j of [24, 36, 709, 732]) c.fillRect(0, j, 256, 5)
  c.save()
  c.translate(-30, 84)
  c.scale(3.12, 3.12)
  const path = new Path2D(
    'M75 26Q71 36 59 36C44 34 36 39 29 54L21 72L47 69C63 72 75 61 71 50C68 40 56 39 51 46C46 53 53 60 59 55M29 54L47 69',
  )
  c.lineWidth = 5.1
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.strokeStyle = '#ffedc5'
  c.stroke(path)
  c.restore()
  c.textAlign = 'center'
  c.font = 'bold 98px "Hiragino Mincho ProN",serif'
  c.fillStyle = '#ffdeb2'
  for (let i = 0; i < 3; i++) c.fillText('木ノ葉'[i], 128, 446 + 104 * i)
  for (let i = 0; i < 350; i++) {
    c.fillStyle = 'rgba(40,25,11,' + rand(0.025, 0.143) + ')'
    c.fillRect(rand(0, 255), 0, 1, 768)
  }
  const tex = new T.CanvasTexture(el)
  tex.anisotropy = 4
  const flag = new T.Mesh(
    new T.PlaneGeometry(1.33, 3.97, 22, 46),
    new T.ShaderMaterial({
      uniforms: { ...light.u, cloth: { value: tex } },
      side: T.DoubleSide,
      vertexShader: `varying vec2 st;varying vec3 p;uniform float time;
  ${fallShader}
  void main(){st=uv;float t=1.-uv.y;vec3 q=position;
    q.x+=t*(-.76+.25*sin(5.*t-time*2.)+.07*sin(13.*t-time*3.));
    q.y+=t*t*(.24+.17*cos(t*4.-time*2.3+uv.x*2.71)+.011*cos(uv.x*43.));
    q.z+=t*(.33*cos(t*8.+uv.x*2.-time*3.))+.062*sin(uv.x*14.+t*3.+time*1.6)*smoothstep(0.,.26,t);
    p=subside((modelMatrix*vec4(q,1.)).xyz,2.,modelMatrix);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec2 st;varying vec3 p;uniform vec3 sun,eye;uniform float night,dusk;uniform sampler2D cloth,rock;
  ${fractureShader}
  void main(){vec3 n=normalize(cross(dFdx(p),dFdy(p)));
   float edge=fractureEdge(p,2.,st);
   float ndl=dot(n,sun);float v=texture2D(rock,st*vec2(.72,1.64)).r;
   vec3 c=pow(texture2D(cloth,st).rgb,vec3(2.2))*mix(.18,1.,edge);
   gl_FragColor=vec4(mix(vec3(1.,1.-.33*dusk,1.-.33*dusk),vec3(.4,.6,.77),night)*(.68+.54*v)*c*(vec3(.42,.52,.67)+vec3(2.27,1.68,1.03)*max(.0,ndl)),1.);}`,
    }),
  )
  flag.material.defaultAttributeValues.anchor = [0, 0, 0]
  flag.userData.banner = true
  flag.position.set(x - 0.942, 28.185, z + 0.04)
  scene.add(flag)
}

// A ribbon of rising steam over the chimney pots, facing the viewer around the vertical axis.
export function steam(scene, light, stacks, scale = 1) {
  let planes = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1, 6, 16),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      uniforms: light.u,
      vertexShader: `varying vec2 st;varying float seed;uniform float time;
  void main(){
   vec3 base=instanceMatrix[3].xyz;
   // Keep neighbouring plumes in phase when a stack disappears.
   seed=fract(dot(base.xz,vec2(.391,.267)));
   st=uv;float t=uv.y;float y=t*(7.+seed*9.);
   vec3 right=normalize(cross(vec3(0.,1.,0.),cameraPosition-base));
   vec3 p=base+right*position.x*(1.12+9.3*t);
   p.y+=y;
   p.x-=y*(.166+t*.257+sin(y*.79-time*1.17+seed*3.)*.063);
   p.z+=y*.073*cos(y*.68-time+seed);
   p=base+(p-base)*instanceMatrix[0].x;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,
      fragmentShader: `varying vec2 st;varying float seed;uniform sampler2D rock;uniform float time,night,dusk;
  void main(){
   vec2 tx=vec2(st.x*.41+seed,st.y*.82-time*.085+seed*.8);
   float n=texture2D(rock,tx).r;
   float n2=texture2D(rock,tx*2.7+n*.18).r;
   float f=1.-smoothstep(.0,.48,abs(st.x-.5+(n2-.5)*.24));
   float a=f*(1.-st.y)*smoothstep(0.,.04,st.y)*smoothstep(.23,.72,mix(n,n2,.29));
   vec3 col=mix(vec3(.84,.84,.83),vec3(.86,.514,.328),dusk);
   gl_FragColor=vec4(mix(col,vec3(.13,.23,.47),night),a*.39);
  }`,
    }),
    stacks.length,
  )
  planes.frustumCulled = false
  scene.add(planes)
  let version = -1
  const matrix = new T.Matrix4()
  function updateSteam() {
    const damage = light.damage
    if (version === damage?.version) return
    version = damage?.version
    planes.count = 0
    for (let i = 0; i < stacks.length; i++) {
      const { x, y, z } = stacks[i]
      // Check the pot and the exposed shaft, including cuts below the rim.
      if (damage) {
        let cut = false
        for (let drop = 0; drop <= 4; drop += 0.4) {
          if (damage.excised(x, y - drop, z, 1)) {
            cut = true
            break
          }
        }
        if (cut) continue
      }
      matrix.makeScale(scale, scale, scale).setPosition(x, y, z)
      planes.setMatrixAt(planes.count++, matrix)
    }
    planes.instanceMatrix.needsUpdate = true
  }
  updateSteam()
  updateSteam.planes = planes
  return updateSteam
}

export function currents(scene) {
  const strips = array(9, (i) => {
    const g = new T.PlaneGeometry(1, 1, 39, 1)
    const material = new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      premultipliedAlpha: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { arc: { value: i < 5 ? 1 : 0 }, strength: { value: 1 } },
      vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st;uniform float arc,strength;void main(){
    float f=1.-abs(st.y*2.-1.);
    float k=pow(f,6.)+f*.08;
    vec3 c=mix(vec3(.18,1.,.876),vec3(.29,.76,2.1),arc);
    gl_FragColor=vec4((c*k+pow(f,16.)*.89)*strength*sin(st.x*3.14159),0.);
   }`,
    })
    let mesh = new T.Mesh(g, material)
    mesh.frustumCulled = false
    mesh.renderOrder = 13
    scene.add(mesh)
    return mesh
  })
  return (t, p, { dash, lift, facing, flight }) => {
    for (let i = 0; i < strips.length; i++) {
      let strip = strips[i],
        arc = i < 5
      strip.visible = arc ? dash > 0 : lift > 0.45 || flight
      if (!strip.visible) continue
      const attr = strip.geometry.attributes.position
      strip.material.uniforms.strength.value = arc ? 2.54 : flight ? 0.76 : clamp((lift - 0.45) * 2)
      for (let j = 0; j < 40; j++) {
        const u = j / 39,
          a = (i * TAU) / 4 + u * 5.91 + t * 7.9
        let x, y, z, offset
        if (arc) {
          let dx = cos(i * 1.35) * 0.48 + rand(-0.142, 0.142) + sin(i + u * 14) * 0.23
          let l = u * 3.67
          x = p.x + dx * cos(facing) + sin(facing) * l
          y = p.y + 0.96 + sin(i * 1.35) * 0.64 + rand(-0.117, 0.117) + u * 0.21
          z = p.z - dx * sin(facing) + cos(facing) * l
          offset = 0.082
        } else {
          let r = flight ? 0.95 + u * 0.44 : 0.65 + u * 1.55
          x = p.x + r * cos(a)
          y = p.y + 1.67 - u * (flight ? 1.86 : 3.85)
          z = p.z + r * sin(a)
          offset = flight ? 0.053 : 0.104
        }
        attr.setXYZ(j, x, y - offset, z)
        attr.setXYZ(j + 40, x, y + offset, z)
      }
      attr.needsUpdate = true
    }
  }
}
