// What an exam draws over the picture, besides the panel of the trials.
//   invite   one key and one word, low in the middle, for a gesture that will
//            not wait: nobody reads the corner of a screen while somebody falls.
//   bulleVue the bubble at the nose of somebody who sleeps, as seen from a duel:
//            it sits on him, or on the edge of the screen when he is out of it,
//            and steps aside from the counter of blows.
// Nothing here ever takes a click. Both live in the game's own layer when there
// is one, so that a menu covers them.
const css = `
#examenInvite{position:fixed;left:50%;bottom:21%;transform:translate(-50%,8px);display:flex;align-items:center;gap:14px;padding:10px 22px 11px 12px;color:#fff5dc;background:#0b131be0;border-radius:999px;font:800 clamp(20px,1.75vw,29px)/1.1 var(--adv-text,system-ui);opacity:0;transition:opacity .12s,transform .12s;pointer-events:none;z-index:5;white-space:nowrap}
body:has(#saga .sagaCaption:not([hidden])) #examenInvite{bottom:33%}
body #examenInvite.haut.haut{bottom:auto!important;top:41%}
body.examen :is(#toast,#saga .sagaNews){visibility:hidden}
#examenInvite.la{opacity:1;transform:translate(-50%,0)}
#examenInvite kbd{display:inline-grid;place-items:center;min-width:1.9em;height:1.9em;padding:0 .5em;box-sizing:border-box;color:#16202a;background:linear-gradient(#fffdf2,#ecd9ad);border-radius:6px;box-shadow:0 3px 0 #8d6b36;font:800 .95em/1 system-ui,sans-serif}
#examenInvite.tient kbd{transform:translateY(3px);box-shadow:none;background:#ffc861}
#examenBulle{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .25s}
#examenBulle.la{opacity:1}
#examenBulle i{position:absolute;left:0;top:0;width:100px;height:100px;margin:-50px 0 0 -50px;border-radius:50%;box-sizing:border-box;border:5px solid var(--teinte);background:radial-gradient(circle at 34% 28%,#fff 0 7%,transparent 8%),radial-gradient(circle at 68% 74%,#ffffffb0 0 4%,transparent 5%),radial-gradient(circle,transparent 48%,color-mix(in srgb,var(--teinte) 62%,transparent) 100%);box-shadow:0 0 0 3px #0b131b8c,inset 0 0 0 2px #ffffff70}
#examenBulle u{position:absolute;left:0;top:0;width:0;height:0;border:9px solid transparent;border-left:15px solid var(--teinte);margin:-9px 0 0 -7px;filter:drop-shadow(0 0 2px #0b131b)}
#examenBulle b{position:absolute;left:0;top:0;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:6px dashed #ffe9c4;opacity:0}
#examenBulle.pop b{animation:examenPop .45s ease-out}
@keyframes examenPop{from{opacity:1;transform:scale(.5)}to{opacity:0;transform:scale(1.7)}}
`
let feuille = null
export function habille() {
  const page = globalThis.document
  if (feuille || !page?.head?.append) return
  feuille = page.createElement('style')
  feuille.textContent = css
  page.head.append(feuille)
}
function pose(id, html) {
  const page = globalThis.document
  if (!page?.head?.append || !page.body?.append) return null
  habille()
  const el = page.createElement('div')
  el.id = id
  el.setAttribute('aria-hidden', 'true')
  el.setAttribute('translate', 'no')
  el.innerHTML = html
  ;(page.getElementById('hud') || page.body).append(el)
  return el
}

// montre(key, words, held) at every picture that wants it; tic() once a picture,
// before: an invitation nobody repeats goes away by itself.
export function invite() {
  let el = null, demande = false, quoi = ''
  return {
    get dit() { return quoi },
    // haut: over the middle of the picture, when what matters is lower down.
    montre(touche, mot, tient = false, haut = false) {
      demande = true
      const neuf = touche + '|' + mot
      el ??= pose('examenInvite', '<kbd></kbd><span></span>')
      if (el && neuf !== quoi) { el.children[0].textContent = touche; el.children[1].textContent = mot }
      quoi = neuf
      el?.classList.add('la')
      el?.classList.toggle('tient', !!tient)
      el?.classList.toggle('haut', !!haut)
    },
    tic() { if (!demande && quoi) { quoi = ''; el?.classList.remove('la') } demande = false },
    clear() { el?.remove(); el = null; quoi = '' },
  }
}

// n: noise, 0 to 1. souffle: his breath, 0 to 1. point: a Vector3 of the world,
// spent here. The nearer to waking, the larger, redder and more restless.
// How far a disc has to move to leave a box: the shortest way that stays in the picture.
export function ecart(x, y, r, b, { haut, bas, gauche, droite }) {
  const g = b.left - r, d = b.right + r, h = b.top - r, s = b.bottom + r
  if (x <= g || x >= d || y <= h || y >= s) return [0, 0]
  const voies = [[g - x, 0, g >= gauche], [d - x, 0, d <= droite], [0, h - y, h >= haut], [0, s - y, s <= bas]].filter((v) => v[2])
  if (!voies.length) return [d - x, 0]
  return voies.reduce((a, v) => (Math.abs(v[0] + v[1]) < Math.abs(a[0] + a[1]) ? v : a)).slice(0, 2)
}
export function bulleVue(camera) {
  let el = null, pop = 0, compteur = null, revoir = 0, avant = null, cote = [0, 0]
  const calme = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return {
    montre(point, n, souffle, time) {
      if (!camera?.projectionMatrix) return
      el ??= pose('examenBulle', '<i></i><u></u><b></b>')
      if (!el) return
      const w = innerWidth, h = innerHeight
      point.applyMatrix4(camera.matrixWorldInverse)
      const derriere = point.z > -0.1
      point.applyMatrix4(camera.projectionMatrix)
      let x = (derriere ? -point.x : point.x), y = (derriere ? -point.y : point.y)
      // Out of the picture: on its edge, clear of the bars and of the advice.
      const bx = 1 - 170 / w, haut = 1 - 330 / h, bas = 1 - 420 / h, dehors = derriere || Math.abs(x) > bx || y > haut || y < -bas
      if (dehors) { const k = Math.max(Math.abs(x) / bx, Math.abs(y) / (y > 0 ? haut : bas), derriere ? 0.001 : 1); x /= k; y /= k }
      const taille = (0.3 + 0.12 * souffle + 0.62 * n) * (dehors ? 0.9 : 1), t = calme ? 0 : Math.max(0, n - 0.4) * 5
      const px = ((x + 1) / 2) * w, py = ((1 - y) / 2) * h
      // The counter only has a size while it is shown. Its place is kept free after
      // that, so that the bubble does not jump at every string.
      if (time >= revoir || time < revoir - 1) {
        const page = globalThis.document, c = page.getElementById('hitCombo'), q = (c?.querySelector?.('.comboInk') ?? c)?.getBoundingClientRect()
        if (q?.width > 0) compteur = q
        revoir = time + (compteur ? 1 : 0.1)
      }
      const but = compteur ? ecart(px, py, 50 * taille + 30, compteur, { haut: 100, bas: h - 150, gauche: 60, droite: w - 60 }) : [0, 0]
      const k = avant === null ? 1 : 1 - Math.exp(-12 * Math.min(0.1, Math.max(0, time - avant)))
      cote = cote.map((v, i) => v + (but[i] - v) * k)
      avant = time
      const loin = Math.hypot(...cote) > 30 * taille, fleche = dehors || loin
      el.style.transform = `translate(${(px + cote[0] + t * Math.sin(time * 41)).toFixed(1)}px,${(py + cote[1] + t * Math.cos(time * 37)).toFixed(1)}px)`
      el.children[0].style.transform = `scale(${taille.toFixed(3)})`
      el.children[1].hidden = !fleche
      // Out of the picture, the way to turn. Behind the counter, the way to him.
      if (fleche) el.children[1].style.transform = `rotate(${(dehors ? Math.atan2(-y * h, x * w) : Math.atan2(-cote[1], -cote[0])).toFixed(2)}rad) translateX(${(50 * taille + 13).toFixed(0)}px)`
      el.style.setProperty('--teinte', n < 0.4 ? '#9fdcf5' : n < 0.7 ? '#ffc861' : '#ff7a4d')
      el.classList.add('la')
      if (pop && time > pop) { pop = 0; el.classList.remove('pop') }
    },
    eclate(time) { if (!el) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); pop = time + 0.5 },
    cache() { el?.classList.remove('la'); avant = null },
    clear() { el?.remove(); el = compteur = avant = null; revoir = 0 },
  }
}
