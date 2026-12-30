import * as T from 'three'
import { group, clamp } from '../../../geo.js'

// The bubble at the nose of somebody who sleeps. It is the gauge of the silent
// duel: small and slow when nobody makes a noise, then larger, redder and more
// restless, like anything that is about to burst. The origin is the nostril; it swells towards -z.
const vertex = `
uniform float frisson; uniform float t;
varying vec3 n; varying vec3 v;
void main(){
  vec3 p = position * (1. + frisson * (.05 * sin(position.y * 9. + t * 31.) + .04 * sin(position.x * 11. - t * 27.)));
  vec4 m = modelViewMatrix * vec4(p, 1.);
  n = normalize(normalMatrix * normal); v = -normalize(m.xyz);
  gl_Position = projectionMatrix * m;
}`
const fragment = `
uniform float t; uniform float rouge;
varying vec3 n; varying vec3 v;
void main(){
  float f = 1. - max(0., dot(normalize(n), normalize(v)));
  float bord = smoothstep(.45, .97, f);
  vec3 eau = mix(vec3(.62,.86,.98), vec3(.98,.72,.86), .5 + .5 * sin(f * 7. + n.y * 3. + t * .7));
  eau = mix(eau, vec3(1.,.62,.42), rouge * .7);
  float eclat = smoothstep(.93,.965, dot(normalize(n), normalize(vec3(-.45,.62,.64)))) + .6 * smoothstep(.975,.99, dot(normalize(n), normalize(vec3(.5,-.45,.72))));
  gl_FragColor = vec4(mix(eau, vec3(1.), max(eclat, bord * .45)), clamp(.16 + .62 * bord + eclat, 0., .95));
}`
export function bulle(parent) {
  const root = group(parent), uniforms = { t: { value: 0 }, frisson: { value: 0 }, rouge: { value: 0 } }
  const geometry = new T.SphereGeometry(1, 30, 22), material = new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, fog: false }), ronde = new T.Mesh(geometry, material)
  ronde.renderOrder = 4
  root.add(ronde)
  root.visible = false
  let r = 0, veut = 0, souffle = 0, repos = 0
  return {
    root,
    get r() { return r },
    get souffle() { return 0.5 - 0.5 * Math.cos(souffle) },
    // Above zero while it swells: that is when one hears nothing but the snore.
    get gonfle() { return repos ? -1 : Math.sin(souffle) },
    // The mouth of the bubble for whoever bursts it: a point of the world.
    milieu(out) { return ronde.getWorldPosition(out) },
    // n: noise, 0 to 1. Returns 1 at the instant a breath begins, for the snore.
    update(dt, time, n, dort = true) {
      uniforms.t.value = time
      uniforms.frisson.value = clamp((n - 0.35) * 1.6)
      uniforms.rouge.value = clamp((n - 0.55) * 2.2)
      repos = Math.max(0, repos - dt)
      const avant = souffle, vite = 1.75 + 2.4 * clamp(n)
      souffle += dt * vite
      const k = 0.5 - 0.5 * Math.cos(souffle), large = 0.092 + 0.12 * clamp(n)
      veut = dort && !repos ? large * (0.42 + 0.58 * k) : 0
      r += (veut - r) * (1 - Math.exp(-dt * 7))
      root.visible = r > 0.006
      ronde.scale.setScalar(Math.max(0.001, r))
      ronde.position.set(0, -0.32 * r, -0.92 * r)
      return dort && !repos && Math.floor(avant / (2 * Math.PI)) !== Math.floor(souffle / (2 * Math.PI))
    },
    // It is gone at once, and takes a while to come back.
    eclate(pause = 2.4) { r = 0; repos = pause; souffle = 0; root.visible = false },
    clear() { root.removeFromParent(); geometry.dispose(); material.dispose() },
  }
}
