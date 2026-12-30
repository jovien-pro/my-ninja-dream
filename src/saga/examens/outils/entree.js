import { ready, handheld } from '../../cast/figure.js'
import { gensDeLExamen, looks } from '../modeles/candidats.js'
import { say } from '../../monde/typo.js'
import { heroTenu, duelEnVue } from './ecran.js'
import { essai } from './plateau.js'

// The door of an exam. A face of the workshop takes time to make, eight of them
// stop the game for a second. So an exam opens like a film: the screen goes
// black, its name is painted in one stroke while everybody gets ready behind,
// then the black parts in two on the first picture. The faces of the next round
// are cast a little at a time while this one is played.
//   entree(trial, { sur, titre, sous, gens: [[ids of round one], …] })
// An id may be a function of the flags, for somebody who only comes sometimes.
const css = `
#examenEntree { position: fixed; inset: 0; z-index: 60; pointer-events: none; overflow: hidden; color: #fff4dc; font: 500 17px/1.4 var(--adv-text, system-ui) }
#examenEntree > i { position: absolute; left: 0; right: 0; height: 50.2%; background: #07080f }
#examenEntree > i:first-child { top: 0 }
#examenEntree > i:nth-child(2) { bottom: 0 }
#examenEntree > div { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; text-align: center; padding: 0 6vw; box-sizing: border-box }
#examenEntree small { font: inherit; font-size: clamp(15px, 1.35vw, 22px); color: #ffc861; margin: 0 0 clamp(8px, 1.4vh, 16px) }
#examenEntree strong { font: clamp(40px, 7.4vw, 118px)/.98 var(--adv-display, Impact); text-transform: uppercase; letter-spacing: .01em; font-weight: normal; text-wrap: balance }
#examenEntree svg { width: min(74vw, 1000px); height: clamp(16px, 3.2vh, 34px); margin: clamp(4px, .8vh, 10px) 0 clamp(12px, 2.2vh, 26px); overflow: visible }
#examenEntree p { margin: 0; font-size: clamp(18px, 1.7vw, 27px); line-height: 1.35; max-width: 34em; text-wrap: balance }`

// One stroke of a wide brush, loaded on the left and dry on the right.
function trait() {
  let seed = 7
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), poils = []
  for (let k = 0; k < 13; k++) {
    const y = 3 + k * 2.1, debut = 2 + 9 * r() + (k < 2 || k > 10 ? 8 : 0), fin = 560 + 420 * r() * (1 - Math.abs(k - 5) / 14), e = 0.9 + 1.5 * r(), courbe = -3 + 2 * r()
    poils.push(`M${debut.toFixed(1)} ${(y + 1).toFixed(1)}Q500 ${(y + courbe - e).toFixed(1)} ${fin.toFixed(1)} ${(y - 1).toFixed(1)}L${(fin - 14 - 30 * r()).toFixed(1)} ${(y + e).toFixed(1)}Q500 ${(y + courbe + e + 0.7).toFixed(1)} ${debut.toFixed(1)} ${(y + 1.6).toFixed(1)}Z`)
  }
  return poils.join('')
}
const doux = (k) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x) }

function carte({ sur, titre, sous } = {}) {
  const box = document.createElement('div')
  box.id = 'examenEntree'
  box.setAttribute('translate', 'no')
  const style = document.createElement('style')
  style.textContent = css
  const mot = (tag, text, parent) => { const el = document.createElement(tag); if (text) el.textContent = say(text); parent.append(el); return el }
  const haut = mot('i', '', box), bas = mot('i', '', box), page = mot('div', '', box)
  let coupe = null, lignes = []
  if (titre) {
    page.setAttribute('role', 'status')
    const a = mot('small', sur, page), b = mot('strong', titre, page)
    page.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 1000 32" preserveAspectRatio="none" aria-hidden="true"><clipPath id="examenTrait"><rect x="-4" y="-6" width="0" height="46"/></clipPath><path clip-path="url(#examenTrait)" fill="#d03917" d="${trait()}"/></svg>`)
    coupe = page.querySelector('rect')
    lignes = [a, b, mot('p', sous, page)]
  }
  box.append(style)
  document.body.append(box)
  const calme = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  let parti = false
  return {
    // The black parts on a clock of its own. A round may open a conversation or a
    // duel on its very first picture: the world then stops calling the trial, and
    // a black opened by update() stayed there until the last line was said.
    ouvre(fin) {
      let k = 0, avant = null
      const pas = (t) => {
        if (parti) return
        k = Math.min(1, k + Math.min(0.05, avant === null ? 0 : (t - avant) / 1000) / 0.85)
        avant = t
        this.peint(1, 9, 1, k)
        if (k < 1) return void requestAnimationFrame(pas)
        this.remove()
        fin?.()
      }
      requestAnimationFrame(pas)
    },
    // noir: 0 to 1, the black arrives. age: seconds since it is there. part: how
    // much of the stroke is painted. ouvre: 0 to 1, the black leaves.
    peint(noir, age, part, ouvre) {
      box.style.opacity = calme ? noir * (1 - ouvre) : noir
      const k = calme ? 0 : doux(ouvre)
      haut.style.transform = `translateY(${-101 * k}%)`
      bas.style.transform = `translateY(${101 * k}%)`
      page.style.opacity = 1 - doux(ouvre * 2.6)
      lignes.forEach((el, i) => {
        const a = doux((age - [0.1, 0.25, 0.95][i]) / 0.5)
        el.style.opacity = a
        el.style.transform = calme ? '' : `translateY(${(14 * (1 - a)).toFixed(1)}px)`
      })
      coupe?.setAttribute('width', String(1008 * part))
    },
    remove() { parti = true; box.remove() },
  }
}

export function entree(trial, { gens, ...titre }) {
  const tier = () => (handheld() ? 'phone' : 'close')
  // The nearest are cast first: those of this round before those of the next.
  const pret = (id, rang) => ready(gensDeLExamen[id], tier(), rang)
  function ouvre(phase, i, ctx) {
    const light = ctx.game?.light, qui = (n) => (gens[n] || []).flatMap((q) => (typeof q === 'function' ? q(ctx.save?.flags || {}) || [] : q)), liste = qui(i), suite = [...qui(i + 1), ...qui(i + 2)]
    if (!light?.actors || typeof document === 'undefined') return phase.start(ctx)
    // The title comes once. A game taken up again in the middle, or after a
    // fault, only gets the black it needs.
    // Held from the first picture: from one round to the next, nothing blinks.
    heroTenu(true)
    const nomme = !i && !ctx.run.entree
    ctx.run.entree = true
    let vrai = null, voile = null, noir = 0, age = 0, part = 0, fait = 0, images = 0, corps = []
    const demarre = () => {
      for (const c of corps) c.dispose()
      corps = []
      vrai = phase.start(ctx)
      voile?.ouvre(() => (voile = null))
    }
    // A round may break anywhere, even while it opens: what it has already put in
    // the street goes away with it, and the world plays the short one instead.
    const range = () => {
      heroTenu(false)
      duelEnVue(false)
      voile?.remove()
      voile = null
      for (const c of corps.splice(0)) c.dispose()
      try { vrai?.clear?.() } catch (error) { console.error('Examen, fin de ' + phase.id, error) }
      vrai = null
      essai.plateau?.clear()
    }
    let panne = null
    if (!nomme && liste.every((id) => pret(id, 0))) try { demarre() } catch (error) { range(); panne = error }
    else voile = carte(nomme ? titre : {})
    voile?.peint(0, 0, 0, 0)
    // In front of the lens, behind the black: the card receives them now.
    function pose(id) {
      const { camera } = ctx.game, e = camera.matrixWorld.elements, c = looks[id](light.actors, light.celMat, { id, person: gensDeLExamen[id], grade: 1, level: 1 }), k = (corps.length - liste.length / 2) * 0.7
      const x = e[12] - 6 * e[8] + k * e[0], y = e[13] - 6 * e[9] - 1.1, z = e[14] - 6 * e[10] + k * e[2]
      c.root.position.set(x, y, z)
      c.pose({ t: 0, dt: 1 / 60, yaw: 0, stride: 0, speed: 0, vertical: 0, floor: () => y, gaze: 0, tilt: 0, voice: null, mood: 'calme', gesture: null })
      c.figure?.suit(true)
      corps.push(c)
    }
    return {
      update(dt, time, input = {}) {
        if (panne) throw panne
        if (vrai) {
          // The next ones, a few milliseconds at a time.
          while (suite.length && pret(suite[0], 40)) suite.shift()
          const vu = vrai.update(dt, time, input)
          heroTenu(vu?.hold)
          return vu
        }
        noir = Math.min(1, noir + dt / (nomme ? 0.32 : 0.16))
        if (noir >= 1) {
          age += dt
          if (nomme && age - dt <= 0.25 && age > 0.25) ctx.game.bell?.(196)
          if (fait < liste.length) {
            // Under a title, shapes first, a slice per picture: the stroke is painted
            // without a jolt. Under a bare black, or once the title has been read,
            // one whole face per picture: nobody waits in the dark.
            if (pret(liste[fait], 0) || !nomme || age > 3) { pose(liste[fait]); fait++ }
          } else images++
        }
        const but = noir < 1 ? 0 : (fait + 1) / (liste.length + 1)
        part += (Math.min(but, nomme ? doux((age - 0.55) / 1.5) : 1) - part) * (1 - Math.exp(-dt * 7))
        voile.peint(noir, age, part, 0)
        if (images > 2 && (age > (nomme ? 3 : 0) || (nomme && age > 1 && input.pressed))) {
          demarre()
          return vrai.update(dt, time, {})
        }
        return { hold: true, text: '' }
      },
      watch(dt, time) {
        heroTenu(false)
        return vrai?.watch?.(dt, time)
      },
      clear: range,
    }
  }
  return { ...trial, phases: trial.phases.map((phase, i) => ({ ...phase, start: (ctx) => ouvre(phase, i, ctx) })) }
}
