import { hint } from '../../padHints.js'

// What a war writes on the screen: the wheel of orders, the beat of a drum, the
// signs to make, how the troop holds, a name read aloud. Without a page
// (tests), the same state is kept and nothing is drawn.
const style = `
.guerre{position:fixed;inset:0;z-index:24;pointer-events:none;font:600 15px/1.35 LeafText,sans-serif;color:#fff4d8;--ink:#141a26;--or:#ffcf73;--sang:#e2583c}
.guerre [hidden]{display:none!important}
.guerre .gVoile{position:absolute;inset:0;background:#0b0d12;opacity:0;transition:opacity .7s}
.guerre .gCarte{position:absolute;left:6vw;top:calc(9vh + 26px);text-align:left;opacity:0;transform:translateY(8px);transition:opacity .8s,transform 1.1s;text-shadow:0 2px 18px #000c}
.guerre .gCarte.la{opacity:1;transform:none}
.guerre .gCarte:before{content:'';position:absolute;inset:-70px -170px -80px -12vw;background:radial-gradient(closest-side,#07080bc4,#07080b7a 55%,#07080b00);z-index:-1}
body:not(.guerreFilm) .guerre .gCarte{opacity:0;transition:opacity .2s}
body:not(.guerreFilm) .guerre .gCarte.la{opacity:1;top:30vh}
.guerre .gCarte small{display:block;font-size:15px;letter-spacing:.24em;text-transform:uppercase;color:var(--or)}
.guerre .gCarte strong{display:block;font:400 clamp(34px,5vw,66px)/1.02 LeafDisplay,LeafText,sans-serif;margin-top:6px}
.guerre .gCarte i{display:block;width:120px;height:3px;margin:14px 0 0;background:var(--or)}
.guerre .gRoue{position:absolute;left:50%;top:39%;width:min(400px,62vh);aspect-ratio:1;transform:translate(-50%,-50%) scale(.9);opacity:0;transition:opacity .12s,transform .16s}
.guerre .gRoue.la{opacity:1;transform:translate(-50%,-50%)}
.guerre .gRoue:before{content:'';position:absolute;inset:18%;border:2px solid #fff4d855;border-radius:50%;background:#141a2633}
.guerre .gRoue b{position:absolute;min-width:128px;padding:9px 14px;text-align:center;background:var(--ink);border-bottom:3px solid #fff4d840;transform:translate(-50%,-50%);font-weight:700}
.guerre .gRoue b small{display:block;font-weight:500;font-size:12.5px;color:#d9d2bd}
.guerre .gRoue b.ici{background:var(--or);color:#241a08;border-color:#fff}
.guerre .gRoue b.ici small{color:#4a3812}
.guerre .gRoue b.non{opacity:.36}
.guerre .gRoue b:nth-child(1){left:50%;top:8%}.guerre .gRoue b:nth-child(2){left:94%;top:50%}.guerre .gRoue b:nth-child(3){left:50%;top:92%}.guerre .gRoue b:nth-child(4){left:6%;top:50%}
.guerre .gTroupe{position:absolute;right:24px;top:84px;display:grid;gap:7px;min-width:200px}
.guerre .gTroupe div{padding:7px 12px 9px;background:#141a26c9}
.guerre .gTroupe span{display:flex;justify-content:space-between;gap:16px;font-size:14px}
.guerre .gTroupe u{display:block;height:6px;margin-top:6px;background:#fff4d826;text-decoration:none}
.guerre .gTroupe u i{display:block;height:100%;background:var(--or);transition:width .18s}
.guerre .gTroupe .bas u i{background:var(--sang)}
.guerre .gTroupe .gFront{border-left:3px solid var(--or);background:linear-gradient(105deg,#141a26ed,#141a26b8)}
.guerre .gFront span{align-items:center;font-size:13px;font-weight:600;gap:8px}
.guerre .gFront b{color:var(--or)}
.guerre .gFront kbd{font:bold 13px LeafText,sans-serif;background:var(--or);color:#141a26;padding:2px 6px}
.guerre .gFront strong{color:var(--or);font:400 25px/1 LeafDisplay,LeafText,sans-serif;letter-spacing:.02em}
.guerre .gFront.enVue{border-color:#fff1cd;background:#602912e6}
.guerre .gTouche{position:absolute;left:50%;bottom:104px;transform:translateX(-50%);display:flex;gap:10px;align-items:center;padding:8px 16px 8px 9px;background:#141a26dd;white-space:nowrap}
.guerre .gTouche kbd{min-width:28px;padding:3px 8px;text-align:center;background:var(--or);color:#241a08;font:700 15px/1.3 LeafText,sans-serif}
.guerre .gTouche.garde kbd{animation:gGarde .7s infinite}
@keyframes gGarde{50%{background:#fff}}
.guerre .gPeau{position:absolute;left:50%;bottom:206px;width:132px;height:132px;transform:translateX(-50%)}
.guerre .gPeau svg{width:100%;height:100%;overflow:visible}
.guerre .gSignes{position:absolute;left:50%;top:19%;transform:translateX(-50%);display:flex;gap:12px}
.guerre .gSignes span{width:74px;padding:8px 0 7px;text-align:center;background:#141a26d9;border-bottom:4px solid #fff4d833;font-size:13px}
.guerre .gSignes span svg{display:block;width:42px;height:42px;margin:0 auto 3px}
.guerre .gSignes .fait{border-color:var(--or);color:var(--or)}
.guerre .gSignes .ici{background:#fff4d8;color:#141a26;border-color:var(--or);transform:translateY(-6px)}
.guerre .gSignes .faux{background:var(--sang)}
.guerre .gPrenom{position:absolute;left:0;right:0;top:15%;text-align:center;font:400 clamp(44px,7vw,92px)/1 LeafDisplay,LeafText,sans-serif;text-shadow:0 3px 26px #000d;opacity:0;transition:opacity 1s;letter-spacing:.03em}
.guerre .gPrenom.la{opacity:1;transition-duration:.35s}
.guerre .gPrenom small{display:block;margin-top:10px;font:500 18px/1.4 LeafText,sans-serif;letter-spacing:0;color:#f2e4c2}
.guerre .gBord{position:absolute;inset:0;box-shadow:inset 0 0 140px 30px #7c1d10;opacity:0}
body.guerreIci #hud>*:not(#loading),body.guerreIci #saga .sagaTrial,body.guerreIci .gTouche,body.guerreIci .gTroupe{transition:opacity .3s .42s}
body.guerreIci:not(.touch,.inDuel) #mobility,body.guerreIci:not(.inDuel) :is(#location,#artStatus,#bladeKeys,#chakra,#slots,#hotbar,#skills,#activeArt,#openAtlas,#openMap,#sight){opacity:0!important;pointer-events:none!important}
body.guerreIci #saga .sagaTrial:before{content:'';position:absolute;inset:-46px -110px -48px -70px;background:radial-gradient(closest-side,#07080ba8,#07080b66 58%,#07080b00);z-index:-1;pointer-events:none}
body.guerreFilm #hud>*:not(#loading),body.guerreFilm #saga .sagaTrial,body.guerreFilm #saga .sagaTitle,body.guerreFilm #saga .sagaNews,body.guerreFilm .gTouche,body.guerreFilm .gTroupe{opacity:0!important;transition:opacity .25s}
.guerre:before,.guerre:after{content:'';position:absolute;left:0;right:0;height:0;background:#07080b;transition:height .5s}
.guerre:before{top:0}.guerre:after{bottom:0}
body.guerreFilm #saga .sagaCaption{bottom:calc(9vh + 14px)}
body.guerreFilm .guerre:before,body.guerreFilm .guerre:after{height:9vh}
@media (max-width:900px){.guerre .gTroupe{right:12px;top:74px;min-width:140px}.guerre .gTouche{bottom:74px}.guerre .gPeau{width:104px;height:104px;bottom:158px}.guerre .gRoue b{min-width:104px;padding:7px 9px;font-size:14px}.guerre .gSignes span{width:58px}}
/* Under two thumbs: the words at the bottom, between the stick and the button; what is
   counted along the top; nothing over the hero. A free melee adds a second action. */
body.touch.guerreIci:not(.inDuel,.guerreFront) #hud #hit,
body.touch.guerreIci:not(.inDuel) #hud :is(#launch,#mobility){display:none!important}
body.touch.guerreFront:not(.inDuel) #hud #hit{translate:none;right:calc(var(--safe-right) + 2.4*var(--button));bottom:calc(var(--safe-bottom) + .16*var(--button))}
body.touch.guerreFront .gFront strong{font-size:20px}
@media (orientation:landscape) {
body.touch.guerreIci.guerreFront:not(.inDuel) #saga .sagaCaption{left:calc(var(--safe-left) + var(--stick) + 22px);right:calc(var(--safe-right) + 3.8*var(--button));transform:none;width:auto;max-width:none;font-size:14px}
}
/* The duel of the two generals has all its own buttons: the words stand just above them. */
body.touch.guerreIci.inDuel #saga .sagaTrial{visibility:hidden}
body.touch.guerreIci.inDuel #saga .sagaCaption{bottom:calc(var(--safe-bottom) + 100px);max-width:calc(100vw - 2*(var(--stick) + 70px));font-size:15px;padding:6px 12px}
body.touch.guerreIci:not(.inDuel) #saga .sagaAct{right:calc(var(--safe-right) + .9*var(--button));bottom:calc(var(--safe-bottom) + .1*var(--button));width:calc(1.3*var(--button));height:calc(1.3*var(--button))}
body.touch.guerreIci:not(.inDuel):has(.gTouche:not([hidden])) #saga .sagaAct:not(.held){animation:gAppel 1.1s infinite}
@keyframes gAppel{50%{box-shadow:0 0 0 3px #171d2dcc,0 0 0 8px #ffcf7399}}
body.touch.guerreIci:not(.inDuel) #saga .sagaTrial{top:var(--safe-top);left:var(--safe-left);max-width:min(300px,38vw)}
body.touch.guerreIci:not(.inDuel) #saga .sagaTrial strong{font-size:17px}
body.touch.guerreIci:not(.inDuel) #saga .sagaTrial :is(span,em){font-size:13.5px;line-height:1.25}
body.touch.guerreIci:not(.inDuel):has(.gRoue.la) #saga .sagaTrial{opacity:0}
body.touch.guerreIci .guerre .gTroupe{top:var(--safe-top);right:calc(var(--safe-right) + 76px);min-width:132px;gap:4px}
body.touch.guerreIci .guerre .gTroupe div{padding:4px 9px 6px}
body.touch.guerreIci .guerre .gTroupe span{font-size:12.5px;gap:12px}
body.touch.guerreIci .guerre .gTroupe u{height:4px;margin-top:4px}
body.touch.guerreIci:not(.inDuel) #saga .sagaCaption{bottom:var(--safe-bottom);max-width:calc(100vw - 2*(var(--stick) + var(--safe-left) + 26px));font-size:16px;padding:7px 13px}
body.touch.guerreFilm:not(.inDuel) #saga .sagaCaption{bottom:calc(9vh + 6px)}
body.touch.guerreIci .guerre .gTouche{left:auto;right:var(--safe-right);bottom:calc(var(--safe-bottom) + 2.2*var(--button) + 8px);transform:none;max-width:44vw;padding:7px 13px;font-size:14px;white-space:normal;text-align:right}
body.touch.guerreIci .guerre .gTouche kbd{display:none}
body.touch.guerreIci .guerre .gPeau{bottom:92px}
body.touch.guerreIci .guerre .gSignes{top:31%;gap:8px}body.touch.guerreIci .guerre .gSignes span{width:54px;padding:5px 0 4px}body.touch.guerreIci .guerre .gSignes svg{width:34px;height:34px}
body.touch.guerreIci .guerre .gRoue{top:44%;width:min(540px,64vw);height:64vh;aspect-ratio:auto}
body.touch.guerreIci .guerre .gRoue b{box-sizing:border-box;width:max-content;min-width:110px;max-width:min(200px,24vw);padding:6px 11px;font-size:13.5px;line-height:1.25}
@media (orientation:portrait){
body.touch.guerreIci.inDuel #saga .sagaCaption{bottom:calc(var(--safe-bottom) + var(--stick) + 240px);max-width:calc(100vw - 20px)}
body.touch.guerreIci:not(.inDuel) #hud :is(#stick,#jump){translate:none}
body.touch.guerreIci:not(.inDuel) #saga .sagaTrial{top:calc(var(--safe-top) + 46px);max-width:56vw}
body.touch.guerreIci .guerre .gTroupe{top:calc(var(--safe-top) + 90px);right:var(--safe-right)}
body.touch.guerreIci:not(.inDuel) #saga .sagaCaption{bottom:calc(var(--safe-bottom) + var(--stick) + 66px);max-width:calc(100vw - 20px)}
body.touch.guerreFilm:not(.inDuel) #saga .sagaCaption{bottom:calc(9vh + 6px)}
body.touch.guerreIci .guerre .gTouche{max-width:86vw}
body.touch.guerreIci .guerre .gPrenom{top:max(26%,calc(var(--safe-top) + 190px))}
body.touch.guerreIci .guerre .gPeau{bottom:calc(var(--safe-bottom) + var(--stick) + 150px)}
body.touch.guerreIci .guerre .gRoue{top:40%;width:94vw;height:44vh}
body.touch.guerreIci .guerre .gRoue b{max-width:44vw}
body.touch.guerreIci .guerre .gRoue b:nth-child(2){left:77%}body.touch.guerreIci .guerre .gRoue b:nth-child(4){left:23%}
}
/* A film before or after that duel: nothing to press, the words back on the black band. */
body.touch.guerreFilm.inDuel #hud :is(#mobility,#fightLesson){display:none!important}
body.touch.guerreFilm.inDuel #saga .sagaCaption{bottom:calc(9vh + 6px)}
@media (prefers-reduced-motion:reduce){.guerre *,body.guerreIci #saga .sagaAct{transition-duration:.01s!important;animation:none!important}}
`
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
// Four signs drawn for this game: a mountain, a river, a wind, a flame.
const traits = {
  cache: '<circle cx="21" cy="21" r="2.4"/>',
  mont: '<path d="M5 34 18 12l7 11 5-7 9 18z"/>', riviere: '<path d="M5 14q8-7 16 0t17 0M5 24q8-7 16 0t17 0M5 34q8-7 16 0t17 0"/>',
  vent: '<path d="M5 17h22a5.500 5.500 0 1 0-5-8M5 25h29a5.500 5.500 0 1 1-5 8M5 33h14"/>', feu: '<path d="M21 5q3 9 9 14t4 12q-4 8-13 8T8 31q-2-7 5-12 1 5 4 6 0-11 4-20z"/>',
}
export const glyphe = (name) => `<svg viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${traits[name]}</svg>`

export function affiche({ touche = () => 'C' } = {}) {
  const doc = typeof document === 'undefined' ? null : document, etat = { front: null, roue: null, touche: null, troupe: [], signes: null, peau: null, prenom: null, carte: null, choc: 0, noir: 0 }
  let root, part = {}, vu = {}
  if (doc) {
    if (!doc.getElementById('guerreStyle')) {
      const s = doc.createElement('style')
      s.id = 'guerreStyle'
      s.textContent = style
      doc.head.append(s)
    }
    root = doc.createElement('section')
    root.className = 'guerre'
    root.innerHTML = '<div class="gBord"></div><div class="gVoile"></div><div class="gCarte" role="status"></div><div class="gSignes"></div><div class="gPrenom" aria-live="polite"></div><div class="gPeau"></div><div class="gTroupe"></div><div class="gTouche"></div><div class="gRoue"><b></b><b></b><b></b><b></b></div>'
    doc.body.append(root)
    for (const k of ['Bord', 'Voile', 'Carte', 'Signes', 'Prenom', 'Peau', 'Troupe', 'Touche', 'Roue']) part[k] = root.querySelector('.g' + k)
  }
  const put = (k, html) => {
    if (vu[k] === html) return
    vu[k] = html
    part[k].innerHTML = html
    part[k].hidden = !html
  }
  function dessine() {
    if (!root) return
    const { roue, touche: t, troupe, signes, peau, prenom, carte, choc, noir, front } = etat
    // Another stage may have let go of it: look at the page, not at our memory.
    if (!doc.body.classList.contains('guerreIci')) doc.body.classList.add('guerreIci')
    if (doc.body.classList.contains('guerreFilm') !== !!etat.film) doc.body.classList.toggle('guerreFilm', !!etat.film)
    doc.body.classList.toggle('guerreFront', !!front)
    part.Bord.style.opacity = Math.min(0.85, choc)
    part.Voile.style.opacity = noir
    part.Roue.classList.toggle('la', !!roue)
    if (roue) [...part.Roue.children].forEach((b, i) => {
      const o = roue.choix[i], html = o ? esc(o.nom) + (o.note ? `<small>${esc(o.note)}</small>` : '') : ''
      if (b.dataset.h !== html) b.innerHTML = b.dataset.h = html
      b.hidden = !o
      b.className = (roue.ici === i ? 'ici' : '') + (o?.non ? ' non' : '')
    })
    put('Touche', t && !roue ? `<kbd>${esc(touche())}</kbd><span>${esc(doc.body.classList.contains('touch') ? t.text.replace('Garde la touche', 'Garde appuyé') : t.text)}</span>` : '')
    part.Touche.classList.toggle('garde', !!t?.garde)
    const coups = front && (front.serie
      ? `<span><b>${esc(front.action)}</b><strong>${front.serie} ${front.serie > 1 ? 'coups' : 'coup'}</strong></span>`
      : `<span><kbd>${esc(hint('U'))}</kbd>${front.cible ? 'Maintiens pour balayer' : 'Vise les assaillants'}</span>`)
    put('Troupe', (troupe ?? []).map((g) => `<div class="${g.bas ? 'bas' : ''}"><span><b>${esc(g.nom)}</b>${g.nombre === undefined ? '' : esc(g.nombre)}</span>${g.valeur === undefined ? '' : `<u><i style="width:${Math.round(100 * Math.min(1, Math.max(0, g.valeur)))}%"></i></u>`}</div>`).join('') +
      (coups ? `<div class="gFront${front.cible && !front.serie ? ' enVue' : ''}">${coups}</div>` : ''))
    put('Signes', signes ? signes.map((s) => `<span class="${s.etat || ''}">${glyphe(s.nom)}${esc(s.touche) || '&nbsp;'}</span>`).join('') : '')
    // A drumhead: the ring falls on the skin at the beat.
    if (peau) {
      const r = 20 + 44 * (1 - peau.avance), on = peau.bon > 0
      put('Peau', `<svg viewBox="-70 -70 140 140"><circle r="22" fill="${on ? '#ffcf73' : peau.rate > 0 ? '#e2583c' : '#141a26dd'}" stroke="#fff4d8" stroke-width="3"/><circle r="${r.toFixed(1)}" fill="none" stroke="#ffcf73" stroke-width="${(2 + 4 * peau.avance).toFixed(1)}" opacity="${(0.25 + 0.75 * peau.avance).toFixed(2)}"/></svg>`)
    } else put('Peau', '')
    part.Prenom.classList.toggle('la', !!prenom)
    if (prenom && vu.Prenom !== prenom.text + prenom.note) {
      vu.Prenom = prenom.text + prenom.note
      part.Prenom.innerHTML = esc(prenom.text) + (prenom.note ? `<small>${esc(prenom.note)}</small>` : '')
    }
    part.Carte.classList.toggle('la', !!carte)
    if (carte && vu.Carte !== carte.nom) {
      vu.Carte = carte.nom
      part.Carte.innerHTML = `<small>${esc(carte.sur)}</small><strong>${esc(carte.nom)}</strong><i></i>`
    }
  }
  return {
    etat,
    update(dt) {
      etat.choc = Math.max(0, etat.choc - dt * 1.7)
      if (etat.peau) {
        etat.peau.bon = Math.max(0, (etat.peau.bon ?? 0) - dt * 4)
        etat.peau.rate = Math.max(0, (etat.peau.rate ?? 0) - dt * 4)
      }
      if (etat.carte && (etat.carte.reste -= dt) <= 0) etat.carte = null
      if (etat.prenom && (etat.prenom.reste -= dt) <= 0) etat.prenom = null
      dessine()
    },
    vide() { Object.assign(etat, { front: null, roue: null, touche: null, troupe: [], signes: null, peau: null, prenom: null, choc: 0, noir: 0, film: false }), dessine() },
    clear() { root?.remove(), doc?.body.classList.remove('guerreFilm', 'guerreIci', 'guerreFront') },
  }
}
