import { Vector4 } from 'three'

// A named face that loses its colours, or finds them again. The crowd has its own
// ash (see armee/nuancier.js); this one is for the bodies of the workshop, each of
// which has a paint of its own. The colour comes back from the face outwards, like
// something one remembers: first who is speaking, then the hands, then the shoes.
const FIN = 'gl_FragColor=vec4(mix(c,fogColor(-v),haze(d,p.y)),0.);'
const CENDRE = `{
 float r=distance(p,foyer.xyz),k=1.-smoothstep(foyer.w-.34,foyer.w,r+.05*sin(p.y*31.+p.x*17.));
 vec3 g=vec3(1.03,.995,.93)*(.05+.86*dot(c,vec3(.3,.56,.14)));
 c=mix(mix(c,g,.88),c,k);
 c+=vec3(.34,.26,.12)*k*(1.-k)*step(foyer.w,2.6);
 }
 `
export const PLEIN = 3
// `d` is a double. `plein`: whether they still know who they are.
export function terne(t, d, plein = false) {
  const foyer = new Vector4(0, 1.5, 0, plein ? PLEIN : 0), vus = new Set()
  let but = foyer.w
  const habille = () => d.root?.traverse((o) => {
    const m = o.material
    if (!m?.uniforms?.facePaint || vus.has(m)) return
    vus.add(m)
    if (!m.fragmentShader.includes(FIN)) return console.warn('terne: ce visage ne peut pas perdre ses couleurs')
    m.uniforms.foyer = { value: foyer }
    m.fragmentShader = m.fragmentShader.replace(FIN, () => CENDRE + FIN).replace('void main(){', 'uniform vec4 foyer;\nvoid main(){')
    m.needsUpdate = true
  })
  habille()
  const me = {
    foyer,
    get gris() { return but === 0 },
    // Straight away, for the first picture of a phase; otherwise in about a second.
    met(on, vite = false) { but = on ? PLEIN : 0; if (vite) foyer.w = but; return me },
    update(dt) {
      const p = d.root?.position
      if (p) foyer.x = p.x, foyer.y = p.y + 1.5 * (d.scale ?? 1), foyer.z = p.z
      if (foyer.w !== but) foyer.w = but > foyer.w ? Math.min(but, foyer.w + dt * (0.5 + 1.5 * foyer.w)) : Math.max(but, foyer.w - dt * 7)
    },
  }
  t.props.add(me)
  return me
}
