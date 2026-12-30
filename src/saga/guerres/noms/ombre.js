import { AddEquation, CustomBlending, Mesh, OneFactor, PlaneGeometry, ShaderMaterial, SrcColorFactor, Vector3, ZeroFactor } from 'three'

// The sun goes behind the rocks. The town only knows three hours and jumps from one
// to the next, so what is lost between two of them is taken off the finished picture:
// `va(k)`, from 0 (nothing) to 1 (cold). Same trick as `armee/ciel.js`, which only
// knows how to add light.
const FROID = [0.52, 0.6, 0.8]
export function ombre(t, ctx) {
  let k = 0, but = 0, pas = 1, m = null
  if (t.vu && ctx.root && ctx.game?.light && typeof document !== 'undefined') {
    m = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
      uniforms: { gain: { value: new Vector3(1, 1, 1) } }, transparent: true, depthWrite: false, depthTest: false, side: 2,
      vertexShader: 'void main(){gl_Position=vec4(position.xy*2.,0.,1.);}', fragmentShader: 'uniform vec3 gain;void main(){gl_FragColor=vec4(gain,0.);}',
      // It multiplies what is there. The alpha of the picture says who is a person: it stays.
      blending: CustomBlending, blendEquation: AddEquation, blendSrc: ZeroFactor, blendDst: SrcColorFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    }))
    m.frustumCulled = false
    m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false
    m.layers.set(2)
    m.renderOrder = -20
    m.visible = false
    ctx.root.add(m)
  }
  const me = {
    get k() { return k },
    va(v, sec = 4) { but = v; pas = Math.abs(v - k) / Math.max(0.01, sec); return me },
    update(dt) {
      k += Math.sign(but - k) * Math.min(Math.abs(but - k), pas * dt)
      if (!m) return
      m.visible = k > 0.002
      const e = k * k * (3 - 2 * k)
      m.material.uniforms.gain.value.set(...FROID.map((c) => 1 + (c - 1) * e))
    },
    clear() { m?.removeFromParent(); m?.geometry.dispose(); m?.material.dispose() },
  }
  t.props.add(me)
  return me
}
