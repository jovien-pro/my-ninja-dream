import { Mesh, MeshBasicMaterial, PlaneGeometry, CanvasTexture, SRGBColorSpace } from 'three'
import { air, neuvieme, couleurs } from '../modeles/enfants.js'
import { gosiers } from './voix.js'

// « Comptez-vous ! » What is heard is also seen: eight heads in a row at the top
// of the picture, and over each child the number it calls. Whoever plays without
// sound reads the hole as well as the others hear it.
// A state for each head:
//   la      there, behind you          boude   sits, and waits for an apology
//   pris    has had their sugar        trou    did not answer
//   loin    somewhere, not here
const hex = (c) => '#' + c.toString(16).padStart(6, '0')
const teint = ['#f0c39c', '#d99f70', '#f6d3b3', '#b97c4f', '#f6d3b3', '#f6d3b3', '#8f5c3a', '#f0c39c']
// Eight heads one knows by their outline. Drawn on 48 by 48, chin at the bottom.
const tete = (i) => {
  const c = hex(couleurs[i]), p = teint[i], f = (d, q) => `<path d="${d}" fill="${q}"/>`, face = `<ellipse cx="24" cy="29" rx="11.5" ry="12" fill="${p}"/>`, yeux = '<circle cx="19.6" cy="30" r="1.7" fill="#1c1420"/><circle cx="28.4" cy="30" r="1.7" fill="#1c1420"/>', cou = f('M12 48q1-8 12-8t12 8z', c)
  const poil = ['#3b2430', '#2b2126', '#7a4526', '#2a1b16', '#c2562a', '#20242e', '#1f1517', '#5a3222'][i]
  return cou + [
    () => f('M11 30Q8 12 24 11T37 30L38 40Q33 38 34 27 27 25 23 19 20 25 14 27 15 38 10 40z', poil) + face + f('M12 27Q14 13 24 13T36 27Q28 25 23 18 19 25 12 27z', poil),
    () => face + f('M11 25Q12 12 24 12T37 25z', '#8d97a3') + f('M10 23.5h28v3H10z', '#5d6671') + f('M36 21l10-4v3.4l-10 4z', '#7a4a2c'),
    () => `<circle cx="13" cy="15" r="6" fill="${poil}"/><circle cx="35" cy="15" r="6" fill="${poil}"/>` + face + f('M12 28Q12 14 24 14T36 28Q30 21 24 21T12 28z', poil) + '<g fill="none" stroke="#3a2a22" stroke-width="1.7"><circle cx="19.4" cy="30" r="4.3"/><circle cx="28.6" cy="30" r="4.3"/></g>',
    () => face + f('M12 25Q12 11 24 10T36 25Q24 20 12 25z', c) + f('M23 7h3v4h-3z', c),
    () => f('M10 25L9 12 17 16 20 6 26 14 34 7 34 16 40 14 37 27z', poil) + face + f('M12 24q12-5 24 0v3.4q-12-5-24 0z', '#d8402c'),
    () => f('M10 40V24Q11 11 24 11T38 24V40z', poil) + face + f('M12 27V22Q13 13 24 13T36 22V27z', poil) + f('M24 10l-7-4v8zM24 10l7-4v8z', '#eef2f4'),
    () => [[14, 18, 6], [20, 13, 6.5], [28, 13, 6.5], [34, 18, 6], [36, 25, 4.6], [12, 25, 4.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${poil}"/>`).join('') + face + f('M13 25Q16 17 24 17T35 25Q24 21 13 25z', poil),
    () => f('M24 12q-6-9-9-3 5 0 6 5zM24 12q6-9 9-3-5 0-6 5z', c) + face + f('M12 28Q12 14 24 13T36 28Q34 21 24 22T12 28z', poil),
  ][i]() + yeux
}
const css = `
#examenCompte{position:fixed;left:50%;top:18px;transform:translate(-50%,-90px);display:flex;gap:7px;padding:7px 14px 5px;pointer-events:none;z-index:4;opacity:0;transition:transform .45s cubic-bezier(.2,1.3,.4,1),opacity .3s}
#examenCompte.la{opacity:1;transform:translate(-50%,0)}
#examenCompte>i{position:relative;width:46px;height:46px;border-radius:50%;background:#17202bcc;box-shadow:0 0 0 2.5px var(--c),0 3px 10px #0006;transition:filter .35s,opacity .35s,box-shadow .2s,transform .35s cubic-bezier(.2,1.6,.4,1)}
#examenCompte>i svg{width:100%;height:100%;display:block;border-radius:50%;overflow:hidden}
#examenCompte>i b{position:absolute;right:-5px;bottom:-5px;min-width:19px;height:19px;border-radius:10px;background:var(--c);color:#fff;font:700 14px/19px var(--adv-text,system-ui);text-align:center;font-style:normal;text-shadow:0 1px 2px #0008}
#examenCompte>i[data-e=loin]{filter:grayscale(1) brightness(.5);opacity:.75}
#examenCompte>i[data-e=boude]{filter:grayscale(.85) brightness(.72);transform:translateY(7px)}
#examenCompte>i[data-e=pris]::after{content:"";position:absolute;left:-5px;top:-5px;width:15px;height:15px;border-radius:4px;background:linear-gradient(135deg,#fff,#e4ddd0);transform:rotate(14deg);box-shadow:0 1px 4px #0007}
#examenCompte>i[data-e=trou]{box-shadow:0 0 0 2.5px #ff5a3c,0 0 20px #ff5a3c}
#examenCompte>i[data-e=trou] svg{opacity:.12}
#examenCompte>i[data-e=suit]{transform:scale(1.18);box-shadow:0 0 0 3.5px #fff3d2,0 0 18px #ffc861}
#examenCompte>i[data-e=trou] b{background:#ff5a3c}
#examenCompte>i.crie{transform:scale(1.34) translateY(5px);box-shadow:0 0 0 3.5px #fff3d2,0 0 26px var(--c);transition-duration:.05s}
#examenCompte>i.neuf{width:0;margin-left:-7px;opacity:0;background:none;box-shadow:none;transition:width .8s,margin .8s,opacity 1.2s .3s}
#examenCompte.neuf>i.neuf{width:46px;margin-left:0;opacity:1;box-shadow:0 0 0 2.5px #3f73b5,0 0 24px #3f73b5}
body:not(.touch) #hud:has(#examenCompte.la) #mobility{visibility:hidden}
body.inDuel #examenCompte{left:auto;right:20px;top:50%;flex-direction:column;gap:6px;padding:0;transform:translate(90px,-50%)}
body.inDuel #examenCompte.la{transform:translate(0,-50%)}
body.inDuel #examenCompte>i{width:38px;height:38px}
body.inDuel.touch #examenCompte{display:none}
@media (max-width:1100px){#examenCompte{top:58px;gap:5px}#examenCompte>i{width:36px;height:36px}}
@media (max-height:460px){#examenCompte{top:6px;gap:4px}#examenCompte>i{width:32px;height:32px}}
@media (prefers-reduced-motion:reduce){#examenCompte,#examenCompte>i{transition:opacity .2s}#examenCompte>i.crie{transform:none}}
`
let feuille = null
function rangee() {
  const page = globalThis.document
  if (!page?.head?.append || !page.body?.append) return null
  if (!feuille) { feuille = page.createElement('style'); feuille.textContent = css; page.head.append(feuille) }
  const el = page.createElement('div')
  el.id = 'examenCompte'
  el.setAttribute('aria-hidden', 'true')
  el.setAttribute('translate', 'no')
  el.innerHTML = air.map((_, i) => `<i data-e="la" style="--c:${hex(couleurs[i])}"><svg viewBox="0 0 48 48">${tete(i)}</svg><b>${i + 1}</b></i>`).join('')
    + '<i class="neuf"><svg viewBox="0 0 48 48"><path d="M12 48q1-8 12-8t12 8z" fill="#3f73b5"/><ellipse cx="24" cy="29" rx="11.5" ry="12" fill="#e8b98f"/><path d="M11 26L10 14 17 17 19 8 26 14 33 8 34 17 39 15 37 27Q30 20 24 21T11 26z" fill="#28324e"/><circle cx="19.6" cy="30" r="1.7" fill="#1c1420"/><circle cx="28.4" cy="30" r="1.7" fill="#1c1420"/></svg></i>'
  ;(page.getElementById('hud') || page.body).append(el)
  return el
}

// A number that jumps out of a head. Painted once, eight of them.
let chiffres = null
function peints() {
  if (chiffres) return chiffres
  if (typeof document === 'undefined') return null
  return (chiffres = air.map((_, i) => {
    const c = document.createElement('canvas'), g = c.getContext('2d')
    c.width = c.height = 160
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    g.font = 'italic 138px LeafDisplay, "Barlow Condensed", "Avenir Next Condensed", "Arial Narrow", system-ui, sans-serif'
    g.lineWidth = 22
    g.strokeStyle = 'rgba(28,12,16,.88)'
    g.strokeText(i + 1, 78, 86)
    g.fillStyle = hex(couleurs[i])
    g.fillText(i + 1, 78, 86)
    g.globalCompositeOperation = 'source-atop'
    g.fillStyle = 'rgba(255,245,220,.55)'
    g.fillRect(0, 0, 160, 74)
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    return t
  }))
}

// tete(i): where the head of the child i is, in the world, or null.
//   appelle({ sauf, faux, pas, fin, quand })
//     sauf   numbers nobody answers              faux  { 7: 0 }: eight, said by the first
//     pas    seconds between two voices          quand(i, qui) at each voice, or hole
export function compte(st, { ou, leve = () => {}, muette = () => true } = {}) {
  const voix = gosiers(st, air), el = rangee(), etats = Array(8).fill('la'), tex = peints(), bulles = []
  if (tex) for (let i = 0; i < 8; i++) {
    const m = new Mesh(new PlaneGeometry(0.62, 0.62), new MeshBasicMaterial({ map: tex[i], transparent: true, depthWrite: false, depthTest: false, fog: false }))
    m.visible = false
    m.renderOrder = 40
    m.layers.set(2)
    st.root.add(m)
    bulles.push({ m, t: 9, qui: i })
  }
  const minuteurs = []
  let suite = null, vu = false
  const calme = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  function saute(i) {
    const e = el?.children[i]
    if (!e) return
    e.classList.add('crie')
    minuteurs.push([0.2, () => e.classList.remove('crie')])
  }
  const me = st.add({
    voix, etats,
    get compte() { return !!suite },
    get rang() { return suite?.i ?? -1 },
    montre(on = true) { vu = on; el?.classList.toggle('la', on) },
    etat(i, e) { if (etats[i] === e) return; etats[i] = e; el?.children[i]?.setAttribute('data-e', e) },
    tous(e) { for (let i = 0; i < 8; i++) me.etat(i, e) },
    // One child calls its number, from where it stands. qui: whose throat it is.
    crie(i, { qui = i, force } = {}) {
      const p = ou(qui)
      if (i === 5 && muette()) voix.tape(p, force)
      else voix.crie(i, p, { force })
      const b = bulles[i]
      if (b) { b.t = 0; b.qui = qui }
      saute(i)
      leve(qui)
    },
    appelle({ sauf = [], faux = {}, pas = 0.36, fin = null, quand = null, de = 0, a = 7 } = {}) {
      suite = { i: de, a, t: 0, sauf: new Set(sauf), faux, pas, fin, quand }
      if (!vu) me.montre()
    },
    tais() { suite = null },
    neuf(p) { el?.classList.add('neuf'); voix.chante(neuvieme, p) },
    update(dt) {
      for (const m of [...minuteurs]) if ((m[0] -= dt) <= 0) { minuteurs.splice(minuteurs.indexOf(m), 1); m[1]() }
      if (suite && (suite.t -= dt) <= 0) {
        const s = suite, { i } = s
        s.t += s.pas
        s.i++
        if (i > s.a) { suite = null; s.fin?.() }
        else if (s.sauf.has(i)) { me.etat(i, 'trou'); s.t += 0.18; s.quand?.(i, null) }
        else { if (etats[i] === 'trou') me.etat(i, 'la'); me.crie(i, { qui: s.faux[i] ?? i }); s.quand?.(i, s.faux[i] ?? i) }
      }
      const cam = st.game.camera
      for (const b of bulles) {
        if (b.t > 0.95) { b.m.visible = false; continue }
        const p = ou(b.qui)
        b.t += dt
        if (!p || !cam?.quaternion) continue
        const a = Math.min(1, b.t / 0.08), o = st.root.position, d = Math.hypot(p.x + o.x - cam.position.x, p.y + o.y - cam.position.y, p.z + o.z - cam.position.z)
        b.m.visible = true
        b.m.quaternion.copy(cam.quaternion)
        // Far away it keeps a size one can read.
        b.m.position.set(p.x, p.y + 0.42 + (calme ? 0.1 : 0.34 * (1 - Math.exp(-b.t * 7))), p.z)
        b.m.scale.setScalar((0.5 + 0.5 * a + (calme ? 0 : 0.4 * Math.exp(-b.t * 14))) * Math.max(0.55, d / 7.5))
        b.m.material.opacity = a * Math.min(1, (0.95 - b.t) / 0.25)
      }
    },
    clear() {
      voix.clear()
      el?.remove()
      for (const { m } of bulles) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose() }
    },
  })
  return me
}
