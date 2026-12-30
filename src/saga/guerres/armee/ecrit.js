import { BufferAttribute, CanvasTexture, Mesh, SRGBColorSpace, ShaderMaterial } from 'three'
import { Batch, WOOD } from '../../../geo.js'

// Words that can be read on a thing: a menu on a table, a label on a basket.
// `rows` is a grid of points, first row at the top of the page, left to right.
// `draw(c, w, h)` paints a canvas that multiplies the colour of the material.
const programs = new WeakMap()
function program(celMat) {
  if (programs.has(celMat)) return programs.get(celMat)
  const needle = 'vec3 base=clr;', main = 'void main(){'
  if (!celMat.fragmentShader.includes(needle) || !celMat.vertexShader.includes(main)) throw new Error('La peinture des personnages a changé de forme : ecrit.js est à revoir.')
  const p = {
    vertexShader: 'attribute vec2 feuille;varying vec2 cote;\n' + celMat.vertexShader.replace(main, main + 'cote=feuille;'),
    fragmentShader: 'varying vec2 cote;uniform sampler2D toile;\n' + celMat.fragmentShader.replace(needle, 'vec4 lu=texture2D(toile,vec2(cote.x,1.-cote.y));if(lu.a<.5)discard;vec3 base=clr*lu.rgb;'),
  }
  programs.set(celMat, p)
  return p
}
export function ecrit(parent, celMat, rows, { w = 512, h = 256, kind = WOOD, colour = 0xffffff, draw }) {
  if (typeof document === 'undefined') return null
  const b = new Batch()
  b.skin(rows, colour, kind, true, false)
  const g = b.mesh(parent, celMat).geometry, flat = rows.flat(), nu = rows[0].length - 1, nv = rows.length - 1
  parent.children.at(-1).removeFromParent()
  const P = g.attributes.position, uv = new Float32Array(P.count * 2)
  for (let i = 0; i < P.count; i++) {
    let best = 0, d = Infinity
    flat.forEach((p, k) => { const e = (p.x - P.getX(i)) ** 2 + (p.y - P.getY(i)) ** 2 + (p.z - P.getZ(i)) ** 2; if (e < d) (d = e), (best = k) })
    uv[i * 2] = (best % (nu + 1)) / nu
    uv[i * 2 + 1] = Math.floor(best / (nu + 1)) / nv
  }
  g.setAttribute('feuille', new BufferAttribute(uv, 2))
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d')
  canvas.width = w
  canvas.height = h
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  const paint = () => { c.clearRect(0, 0, w, h), draw(c, w, h), (texture.needsUpdate = true) }
  paint()
  document.fonts?.ready?.then?.(paint)
  const m = new Mesh(g, new ShaderMaterial({ ...program(celMat), uniforms: { ...celMat.uniforms, toile: { value: texture } }, defines: { ...celMat.defines }, side: celMat.side }))
  parent.add(m)
  // Called by whoever takes the thing away.
  m.userData.jette = () => { texture.dispose(), m.material.dispose(), g.dispose() }
  m.userData.repeint = paint
  return m
}
// Hand lettering: never quite on a straight line.
export function pinceau(c, text, x, y, size, colour, seed = 1, align = 'left') {
  c.save()
  c.font = `700 ${size}px LeafText, Georgia, serif`
  c.textAlign = align
  c.textBaseline = 'middle'
  c.translate(x, y)
  c.rotate(0.012 * Math.sin(seed * 7.1))
  c.fillStyle = colour
  c.globalAlpha = 0.9
  c.fillText(text, 0, 0)
  c.restore()
}
