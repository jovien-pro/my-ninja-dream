import * as T from 'three'
import { Batch, V, TAU, PI, sin, cos, mix, array } from './geo.js'
import { hash } from './relief.js'
import { smooth, blend, spline, sweep, rings, tube, curve, onSkin } from './loft.js'

// The red koi of the fishing scene, head towards -Z, lips at (0, -0.018, -0.567).
// These numbers only select a finish in the shader at the end of this file.
const SKIN = 0,
  FIN = 1,
  EYE = 2,
  COPPER = 3,
  PLAIN = 4,
  GILL = 5
const vermilion = 0xe8381a,
  orange = 0xff8a3c,
  pearl = 0xfff1dc,
  copper = 0xc8713a,
  ink = 0x17161c

// [back z, back y, belly z, belly y, half width, widest point]
const profile = [
  [-0.586, -0.004, -0.582, -0.028, 0.012],
  [-0.574, 0.026, -0.566, -0.058, 0.05, 0.52],
  [-0.548, 0.058, -0.53, -0.087, 0.079, 0.52],
  [-0.505, 0.093, -0.482, -0.113, 0.103, 0.5],
  [-0.445, 0.126, -0.42, -0.136, 0.124, 0.48],
  [-0.365, 0.156, -0.35, -0.156, 0.142, 0.48],
  [-0.26, 0.182, -0.25, -0.173, 0.154, 0.47],
  [-0.14, 0.196, -0.14, -0.182, 0.158, 0.47],
  [-0.01, 0.192, -0.01, -0.175, 0.152, 0.46],
  [0.12, 0.171, 0.12, -0.152, 0.134, 0.46],
  [0.24, 0.14, 0.23, -0.118, 0.107, 0.46],
  [0.35, 0.108, 0.34, -0.085, 0.078, 0.47],
  [0.44, 0.087, 0.44, -0.066, 0.053, 0.48],
  [0.515, 0.082, 0.515, -0.062, 0.034, 0.48],
  [0.565, 0.086, 0.565, -0.066, 0.018, 0.48],
  [0.592, 0.08, 0.592, -0.06, 0.004, 0.48],
].map((r) => (r.length < 6 ? [...r, 0.5] : r))

export function koi(parent) {
  const b = new Batch()
  const body = rings(spline(profile, 2), 28)
  sweep(b, body, () => vermilion, SKIN)

  for (const s of [-1, 1]) {
    gill(s)
    eye(s)
    const nostril = onSkin(body, 3.3, s * 3.1)
    b.ball(nostril.x, nostril.y - 0.001, nostril.z + 0.002, 0.0075, 0.005, 0.006, 0x5a1a12, PLAIN, 6)
    // Two pairs of barbels, the lower one longer.
    for (const [points, r] of [
      [[[0.03, -0.036, -0.575], [0.064, -0.062, -0.596], [0.1, -0.105, -0.592], [0.126, -0.142, -0.562]], 0.0075],
      [[[0.032, -0.004, -0.579], [0.06, -0.002, -0.604], [0.092, -0.02, -0.614]], 0.005],
    ])
      sweep(
        b,
        tube(curve(points.map(([x, y, z]) => [s * x, y, z]), 8), array(9, (i) => r * (1 - 0.86 * (i / 8))), 6),
        (p, i, j) => blend(orange, pearl, j / 8),
        PLAIN,
      )
  }
  // Fleshy lips around a small dark mouth.
  const lips = array(17, (i) => {
    const a = (i * TAU) / 16
    return V(0.036 * cos(a), -0.018 + 0.0185 * sin(a), -0.583 + 0.012 * cos(a) ** 2 + 0.007 * sin(a))
  })
  b.pipe(lips, 0.0105, 0xffb48a, PLAIN, 7)
  b.place(0, -0.018, -0.583, 0, () => b.ball(0, 0, 0, 0.033, 0.0165, 0.006, 0x4a1410, PLAIN, 10))

  fins()
  net()
  return b.mesh(parent, scales())

  // Gill cover: a rounded plate that lifts off the flank at its rear edge.
  function gill(s) {
    const cols = 12,
      rows = array(9, (n) =>
        array(cols + 1, (k) => {
          const a = k / cols,
            i = s * (4.1 + 7.7 * a),
            round = Math.sqrt(Math.max(0, 1 - (2 * a - 1) ** 2))
          const t = Math.min(1, n / 7),
            j = mix(6.4, 7.6 + 2.3 * round, t),
            p = onSkin(body, j, i)
          const out = V().subVectors(p, V(0, 0, p.z)).normalize()
          const lift = n === 8 ? -0.012 : -0.004 + 0.018 * smooth(0, 0.75, t) * smooth(0, 0.35, round)
          return p.addScaledVector(out, lift)
        }),
      )
    if (s > 0) rows.forEach((r) => r.reverse())
    const first = b.p.length / 3
    b.skin(rows, (k, n) => blend(vermilion, orange, smooth(5, 7, n)), GILL, true, false)
    while (b.uvs.length < first * 2) b.uvs.push(0, 0)
    rows.forEach((row) =>
      row.forEach((_, k) => b.uvs.push(0.4 + (4.1 + (7.7 * (s > 0 ? cols - k : k)) / cols) / 28, 0)),
    )
  }
  function eye(s) {
    const p = onSkin(body, 6.1, s * 5.9)
    b.place(p.x - s * 0.0125, p.y, p.z, [0, s * 1.3, 0], () => {
      b.ball(0, 0, 0, 0.033, 0.032, 0.0165, vermilion, GILL, 14)
      b.ball(0, 0, 0.0055, 0.024, 0.024, 0.0155, 0xf2b63e, EYE, 14)
      b.ball(0, 0, 0.0095, 0.0165, 0.0175, 0.0133, ink, EYE, 12)
      b.ball(-0.005, 0.0075, 0.0205, 0.005, 0.005, 0.0028, 0xffffff, PLAIN, 6)
    })
  }

  // Membranes stretched over rays. Pleats give each ray its own light.
  function fin(root, edge, rays, length, tone) {
    const across = rays * 2,
      base = curve(root, across),
      rim = curve(edge, across),
      first = b.p.length / 3
    const flat = V().subVectors(base.at(-1), base[0]).cross(V().subVectors(rim[rays], base[rays])).normalize()
    const rows = array(length + 1, (j) =>
      array(across + 1, (i) => {
        const t = j / length,
          ray = i % 2 ? 0 : 1
        const reach = t * (1 - (1 - ray) * 0.022 * t)
        return base[i]
          .clone()
          .lerp(rim[i], reach)
          .addScaledVector(flat, 0.0045 * (ray - 0.5) * sin(PI * Math.min(1, t * 1.2)) + 0.02 * sin(t * 2.4 + i * 0.25) * t)
      }),
    )
    b.skin(rows, (i, j) => blend(blend(tone, orange, smooth(0, 0.5, j / length)), pearl, smooth(0.45, 1.05, j / length)), FIN, true, false)
    b.uvs ??= []
    while (b.uvs.length < first * 2) b.uvs.push(0, 0)
    for (let j = 0; j <= length; j++) for (let i = 0; i <= across; i++) b.uvs.push(i / 2, j / length)
  }
  function fins() {
    // Dorsal, with its tall leading ray.
    fin(
      [[0, 0.188, -0.19], [0, 0.187, -0.05], [0, 0.166, 0.1], [0, 0.118, 0.28]],
      [[0, 0.335, -0.075], [0, 0.318, 0.045], [0, 0.262, 0.17], [0, 0.228, 0.29], [0, 0.17, 0.375]],
      15,
      6,
      vermilion,
    )
    fin(
      [[0, -0.058, 0.545], [0, -0.03, 0.572], [0, 0.01, 0.582], [0, 0.05, 0.572], [0, 0.08, 0.545]],
      [[0, -0.292, 0.925], [0, -0.215, 0.925], [0, -0.105, 0.835], [0, 0.008, 0.765], [0, 0.125, 0.845], [0, 0.245, 0.94], [0, 0.325, 0.945]],
      17,
      8,
      vermilion,
    )
    fin([[0, -0.108, 0.24], [0, -0.092, 0.33]], [[0, -0.238, 0.335], [0, -0.225, 0.4], [0, -0.155, 0.435]], 6, 5, orange)
    for (const s of [-1, 1]) {
      const side = (points) => points.map(([x, y, z]) => [s * x, y, z])
      fin(
        side([[0.118, -0.092, -0.312], [0.126, -0.104, -0.285], [0.121, -0.116, -0.255]]),
        side([[0.335, -0.178, -0.268], [0.398, -0.19, -0.175], [0.392, -0.192, -0.085], [0.318, -0.182, -0.035], [0.218, -0.165, -0.075]]),
        11,
        6,
        orange,
      )
      fin(
        side([[0.072, -0.156, 0.0], [0.055, -0.158, 0.05]]),
        side([[0.182, -0.228, 0.055], [0.19, -0.236, 0.12], [0.135, -0.228, 0.165], [0.075, -0.208, 0.15]]),
        8,
        5,
        orange,
      )
    }
  }

  // The torn scrap of Nao's net is snagged on the wrist of the tail: a fine
  // copper mesh that follows the skin, with a few wires trailing behind.
  function net() {
    const around = 12,
      down = 5
    const knot = (i, j) => {
      const sag = 0.35 * sin(i * 1.7) + 0.25 * hash(i, 3),
        p = onSkin(body, 22.4 + j * 0.78 + sag, ((i + (j % 2) * 0.5) * 28) / around)
      const out = V(p.x, p.y - 0.012, 0).normalize()
      return p.addScaledVector(out, 0.0065 + 0.004 * hash(i, j))
    }
    const wire = (points, r = 0.0027) => b.pipe(points, r, copper, COPPER, 4)
    const bead = (p, r = 0.0052) => b.ball(p.x, p.y, p.z, r, r, r, 0xdb8a4e, COPPER, 6)
    for (let j = 0; j < down; j++)
      for (let i = 0; i < around; i++) {
        // A few broken meshes under the belly side.
        if (j > 2 && i > 4 && i < 8) continue
        const a = knot(i, j)
        bead(a)
        if (j < down - 1)
          for (const d of [0, 1]) {
            const e = knot(i + d - (j % 2 ? 0 : 1), j + 1),
              m = a.clone().lerp(e, 0.5)
            m.addScaledVector(V(m.x, m.y - 0.012, 0).normalize(), 0.0015)
            wire([a, m, e])
          }
      }
    // Drawstring that tightened when the mesh tore, and its knot.
    wire(
      array(25, (i) => knot((i * around) / 24 - ((i * around) / 24) % 1, 0).lerp(knot(Math.ceil((i * around) / 24), 0), ((i * around) / 24) % 1)),
      0.0045,
    )
    for (const [i, l, x] of [[5, 0.2, 0.03], [6, 0.27, -0.02], [7, 0.16, -0.05], [1, 0.13, 0.05], [10, 0.15, -0.06]]) {
      const a = knot(i, i > 4 && i < 8 ? 2 : 4)
      const low = a.y > 0 ? 0.3 : -0.5
      const path = curve(
        [0, 0.2, 0.45, 0.7, 0.9, 1].map((t) => [
          a.x + x * t + 0.02 * sin(t * 7 + i),
          a.y + low * l * t * t + 0.016 * sin(t * 9 + i * 2),
          a.z + l * t * (1 - 0.18 * t),
        ]),
        12,
      )
      wire(path)
      bead(path[4])
      bead(path[8], 0.0046)
    }
  }
}

const scales = () =>
  new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { beat: { value: 0 }, effort: { value: 0 } },
    vertexShader: `
      attribute vec4 pigment; varying vec3 dye,rest,N,eye; varying vec2 grain; flat varying float kind;
      uniform float beat,effort;
      void main(){
        vec3 p=position;
        kind=pigment.w;
        rest=position; grain=uv;
        float flex=smoothstep(-.36,.98,p.z);
        float wave=beat-p.z*3.;
        float reach=.018+flex*(.212+effort*.134);
        p.x+=sin(wave)*reach;
        p.y+=.023*sin(beat+p.z*2.)*flex;
        // Paired fins scull gently; the soft edge of every fin lags behind.
        if(kind==1.){
          float side=smoothstep(.1,.36,abs(position.x));
          p.y+=side*.05*sin(beat*.5+position.z*5.);
          p.x+=.018*uv.y*uv.y*sin(wave-1.1+uv.x*.35)*(1.-side);
        }
        vec3 n=normal;
        n.z+=n.x*3.*cos(wave)*reach;
        N=normalize(mat3(modelMatrix)*n);
        vec4 w=modelMatrix*vec4(p,1.);
        eye=cameraPosition-w.xyz;
        dye=pow(pigment.rgb/255.,vec3(2.));
        gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader: `
      varying vec3 dye,rest,N,eye; varying vec2 grain; flat varying float kind;
      // Nearest visible scale: the ones towards the head lie on top.
      vec3 scale(vec2 q){
        for(int k=-1;k<=1;k++){
          float row=floor(q.x)+float(k);
          float odd=.5*mod(row,2.);
          vec2 c=vec2(row,floor(q.y-odd)+.5+odd);
          vec2 d=(q-c)*vec2(.72,1.62);
          float l=length(d);
          if(l<1.&&(d.x>0.||k==1))return vec3(l,d);
        }
        return vec3(1.,1.,0.);
      }
      // Lacquer-red saddles with crisp, slightly feathered borders.
      float saddle(vec3 p,float u){
        float w=.032*sin(p.z*31.+p.x*17.)+.018*sin(p.z*67.-p.y*40.);
        float belly=u-.372-.035*sin(p.z*11.+1.)-w;
        float a=.066-length(vec2(p.z+.03,(p.x-.1)*.62+w))-w;
        float b=.06-length(vec2(p.z-.27,(p.x+.055)*.62))-w;
        float c=.044-length(vec2(p.z+.14,(p.x+.13)*.7))-w;
        float tail=.05-abs(p.z-.45)-w;
        return max(max(max(a,b),c),max(belly,tail));
      }
      void main(){
        vec3 n=normalize(N),v=normalize(eye);
        if(dot(n,v)<0.)n=-n;
        vec3 color=dye; float gloss=.35,sheen=0.;
        if(kind==0.||kind==5.){
          float u=grain.x-.4;
          float white=saddle(rest,u);
          float edge=max(fwidth(white),.004);
          float isWhite=smoothstep(-edge,edge,white);
          vec3 red=mix(vec3(.86,.045,.012),vec3(.98,.21,.03),smoothstep(.1,.36,u)*.75);
          color=mix(red,vec3(1.,.88,.72),isWhite);
          if(kind==5.)color=mix(color,vec3(1.,.5,.2),.6*smoothstep(.2,.4,dye.g));
          float head=smoothstep(-.335,-.3,rest.z);
          if(kind==0.&&head>0.){
            vec2 q=vec2((grain.y-.4)*23.,u*2.*12.);
            vec3 s=scale(q);
            float fine=1.-smoothstep(.25,.7,max(fwidth(q.x),fwidth(q.y)));
            float rim=smoothstep(.74,.9,s.x)*(1.-smoothstep(.95,1.,s.x));
            float root=smoothstep(.05,.75,s.y);
            float net=head*fine*(1.-smoothstep(.53,.58,rest.z));
            color*=1.-net*(.34*(1.-root)+.42*smoothstep(.94,1.,s.x));
            color=mix(color,mix(vec3(1.,.42,.1),vec3(1.),isWhite),net*rim*.62);
            sheen=net*root*(1.-smoothstep(.7,.95,s.x));
          }
          // Ink spots along the back.
          float spot=min(min(length(vec2(rest.z-.09,rest.x+.045)*vec2(1.,1.5))-.034,length(vec2(rest.z+.115,rest.x-.02)*vec2(1.2,1.))-.021),length(vec2(rest.z-.375,rest.x-.02))-.026);
          spot+=.007*sin(rest.z*90.)+.006*sin(rest.x*110.+rest.z*30.);
          if(rest.y>0.)color=mix(color,vec3(.018,.016,.024),(1.-smoothstep(-.003,.003,spot))*float(kind==0.));
          gloss=.75;
        }else if(kind==1.){
          float ray=abs(fract(grain.x+.5)-.5)*2.;
          float fork=mix(ray,abs(fract(grain.x*2.+.5)-.5)*2.,smoothstep(.45,.7,grain.y));
          color*=mix(1.12,.7,smoothstep(.12,.5,fork)*(1.-.5*grain.y));
          color=mix(color,vec3(1.,.9,.76),.55*smoothstep(.93,1.,grain.y));
          gloss=.2;
        }else if(kind==2.)gloss=1.6;
        else if(kind==3.)gloss=2.1;
        vec3 sun=normalize(vec3(-.5,.78,.38));
        float day=dot(n,sun),up=n.y*.5+.5,rim=pow(1.-max(0.,dot(n,v)),3.);
        float lit=smoothstep(-.28,.62,day);
        vec3 light=mix(vec3(.42,.46,.6),vec3(.78,.86,.95),up)*.62+vec3(.92,.8,.62)*lit;
        if(kind==1.)light+=vec3(.26,.2,.13);
        vec3 c=color*light;
        float h=max(0.,dot(n,normalize(sun+v)));
        c+=gloss*(.34*pow(h,42.)+.07*pow(h,7.))*vec3(1.,.95,.84)*(1.+1.6*sheen);
        if(kind==3.)c+=dye*.7*pow(h,5.);
        c+=rim*vec3(.12,.2,.25)*(.4+.6*up);
        gl_FragColor=vec4(c,0.);
      }`,
  })
