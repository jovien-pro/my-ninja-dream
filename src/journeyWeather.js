import * as T from 'three'

// One instanced draw per street. Seeds stay in the local coordinate system
// of the route, so the wind keeps its bearing when the camera turns.
const districts = {
  ame: [940, `
    float t = fract(seed.y + clock * (.81 + .48 * seed.w));
    p.y = (1. - t) * 11.;
    p.x += 1.65 * t;
    alpha = .31 * smoothstep(0., .08, min(t, 1.-t));
    size = vec2(.009, .18 + .19 * seed.w);
    tint = vec3(.51,.81,1.05);
    skew = -.14;
  `],
  suna: [370, `
    float gust = clock * .245 + seed.z * 9.;
    float t = fract(seed.x + .205 * clock + .092 * sin(gust));
    p.x = (t-.5) * 31.;
    p.y = .3 + 3.7 * seed.y * seed.y + .22 * sin(7.*t + gust);
    bool ribbon = seed.w < .18;
    size = ribbon ? vec2(1.7,.092) : vec2(.038+.13*seed.w,.014);
    tint = vec3(1.16,.63,.184);
    alpha = (ribbon ? .125 : .49) * (.58+.42*cos(gust)) * smoothstep(0.,.21,min(t,1.-t));
  `],
  kiri: [48, `
    float t = fract(seed.x + clock * (.028 + .016 * seed.w));
    p.x = (t-.5) * 35.;
    p.y = .35 + 2.4 * seed.y + .32 * sin(clock*.59 + seed.w*32.);
    size = vec2(3.9 + 1.5*seed.w, .45 + .78*seed.y);
    tint = vec3(.65,.93,1.12);
    alpha = .115 * smoothstep(0.,.16,min(t,1.-t));
  `],
  iwa: [235, `
    float t = fract(seed.y + clock * (.12 + .094 * seed.w));
    p.x += 2.2*t + .4 * sin(t*5. + 13.*seed.x);
    p.y = 5.8 * (1.-t);
    bool dust = seed.w < .17;
    size = dust ? vec2(.88,.52) : vec2(.018+.028*seed.w,.021);
    tint = mix(vec3(.32,.107,.04),vec3(.99,.52,.193),seed.x);
    alpha = (dust ? .107 : .74) * smoothstep(0.,.21,min(t,1.-t));
    skew = dust ? .0 : .78*sin(clock*1.7+seed.z*31.);
  `],
  kumo: [8, `
    // Jagged ribbons above the rooftops. The shape stays still during the
    // short discharge, then changes on the next cycle without flashing the sky.
    float cycle = clock * .182 + seed.y;
    float t = fract(cycle);
    float n = floor(cycle) + seed.w;
    float zig = fract(sin(dot(vec2(uv.x,n),vec2(119.,254.)))*1495.);
    p.z = -9. - seed.z*47.;
    p.x = (seed.x-.5)*8. + position.x * (4.+seed.w*3.);
    p.y = 6.7 + 1.9*seed.w + position.x*(seed.x-.5)*3. + .72*(zig-.5);
    size = vec2(0.,.175);
    tint = vec3(.49,1.23,2.38);
    alpha = smoothstep(.0,.033,t)*(1.-smoothstep(.042,.18,t)) * (1.-abs(position.x)*.83);
  `],
}

const shapes = {
  ame: 'float strength = (1.-abs(q.x))*(1.-abs(q.y)*.65);',
  suna: `
    if (vSeed.w < .18) q.y += .48*sin(q.x*4.+wave);
    float strength = max(0.,1.-dot(q,q));
  `,
  kiri: `
    q.y += .19*sin(q.x*5.+wave) + .11*cos(9.*q.x-wave*.52);
    float strength = pow(max(0.,1.-dot(q,q)),2.);
  `,
  iwa: `
    float strength = vSeed.w < .17 ?
      pow(max(0.,1.-dot(q,q)),2.) : 1.-smoothstep(.7,1.,abs(q.y)+.61*abs(q.x));
  `,
  kumo: `
    float core = 1.-abs(q.y);
    float strength = (.26*core + .71*pow(core,6.));
  `,
}

export function journeyWeather(root, game, id, yaw) {
  if (!Object.hasOwn(districts, id)) return { update() {}, clear() {} }
  const [count, placement] = districts[id]
  const grid = new T.PlaneGeometry(2, 2, id === 'kumo' ? 24 : 1, 1)
  const geometry = new T.InstancedBufferGeometry().copy(grid)
  grid.dispose()
  const seeds = new Float32Array(count * 4)
  let state = 673129
  for (let i = 0; i < seeds.length; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    seeds[i] = state / 4294967296
  }
  if (id === 'kumo') {
    for (let i = 0; i < count; i++) {
      seeds[4 * i + 1] = (i / count + .052) % 1
      seeds[4 * i + 2] = ((i * 3) % count) / count
    }
  }
  geometry.instanceCount = count
  geometry.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 4))
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: id === 'kumo' ? T.AdditiveBlending : T.NormalBlending,
    uniforms: { clock: { value: 0 }, player: { value: game.sim.p } },
    vertexShader: `
      uniform float clock;
      uniform vec3 player;
      attribute vec4 seed;
      varying vec4 vSeed;
      varying vec2 coord;
      varying vec3 tint;
      varying float alpha;
      void main() {
        vec3 p = vec3(26.*(seed.x-.5),0.,6.-62.*seed.z);
        vec2 size;
        float skew = 0.;
        ${placement}
        vec4 world = modelMatrix * vec4(p,1.);
        vec4 eye = viewMatrix * world;
        // Leave clear space around the active character and around the camera.
        float r = length(world.xyz-player-vec3(0.,1.,0.));
        alpha *= smoothstep(2.2,5.5,r) * smoothstep(1.8,5.,-eye.z)
              * (1.-smoothstep(24.,39.,-eye.z));
        coord = position.xy;
        vSeed = seed;
        eye.xy += vec2(size.x*coord.x+skew*size.y*coord.y, size.y*coord.y);
        gl_Position = projectionMatrix * eye;
      }`,
    fragmentShader: `
      uniform float clock;
      varying vec4 vSeed;
      varying vec2 coord;
      varying vec3 tint;
      varying float alpha;
      void main() {
        vec2 q = coord;
        float wave = clock*1.3 + vSeed.z*51.;
        ${shapes[id]}
        gl_FragColor = vec4(tint, alpha*strength);
      }`,
  })
  const particles = new T.Mesh(geometry, material)
  particles.name = 'Météo · ' + id
  particles.position.copy(game.sim.p)
  particles.rotation.y = yaw
  particles.frustumCulled = false
  root.add(particles)
  return {
    update(dt) { material.uniforms.clock.value += dt },
    clear() {
      particles.removeFromParent()
      geometry.dispose()
      material.dispose()
    },
  }
}
