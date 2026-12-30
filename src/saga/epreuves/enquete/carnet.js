import { T } from '../ruse/scene.js'
import { dossier, brief, visits } from './regles.js'
import { fill, notebook } from './textes.js'
import { castOf } from './voix/index.js'

// What every phase shares: the same case at the same place, a notebook kept in
// run, and lines that never come back before the others have been heard.
export function open(s, r) {
  const { run, ui } = s
  s.ground(run, r + 1.6)
  const c = dossier(s.options, s.base), cast = castOf(s.options), bags = new Map(), met = visits(s.ctx.save)
  // Somebody written for this quest has a temper of their own, not a drawn one.
  for (const w of c.witnesses) w.temper = cast.voice(w.who).temper ?? w.temper
  run.book ??= []
  run.manners ??= {}
  const o = {
    c, run, cast, voice: cast.voice,
    line(pool, words) {
      if (typeof pool === 'string') return fill(pool, words)
      let bag = bags.get(pool)
      if (!bag?.length) bags.set(pool, (bag = s.dice.shuffle(pool)))
      return fill(bag.pop(), words)
    },
    // One line for each time the hero has met the sweeper.
    nth: (list) => list[Math.min(met, list.length - 1)],
    // Rows written by a phase disappear when it starts again.
    turn(phase) { run.book = run.book.filter((r) => r.phase < phase); o.phase = phase },
    note(text, tone = '') { run.book.push({ phase: o.phase, text: brief(text, 64), tone }) },
    // A question somebody else asks. It does not wait for ever: silence is an
    // answer too, and reply() then gets the index `mute`.
    ask(question, reply, { good = 0, mute = null, patience = 15, think = 1 } = {}) {
      const { hint } = s
      const settle = (i) => {
        stop()
        s.hint = hint
        reply(i)
      }
      const stop = s.later(patience, () => {
        ui.dismiss()
        settle(mute)
      })
      s.hint = () => (ui.asking ? { pick: good, think } : null)
      ui.ask(question, settle)
    },
    rows: (extra = []) => ui.show({ title: notebook, rows: [...run.book.slice(-(8 - extra.length)), ...extra] }),
    // Runs once everybody has finished speaking.
    then(run, extra = 0) {
      const wait = () => (s.speaking ? s.later(0.1, wait) : extra ? s.later(extra, run) : run())
      s.later(0.05, wait)
    },
  }
  return o
}

// A picture painted for this phase only, thrown away with its material.
export function painted(s, w, h, px, draw, parent) {
  const mesh = s.glow(new T.PlaneGeometry(w, h), 0xffffff, 1, parent)
  if (typeof document === 'undefined') return { mesh, draw() {} }
  const canvas = document.createElement('canvas'), pen = canvas.getContext('2d'), map = new T.CanvasTexture(canvas)
  canvas.width = Math.round(w * px)
  canvas.height = Math.round(h * px)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  mesh.material.map = map
  mesh.material.addEventListener('dispose', () => map.dispose())
  const paint = (...args) => {
    draw(pen, canvas.width, canvas.height, ...args)
    map.needsUpdate = true
  }
  return { mesh, draw: paint }
}

// While the hero runs, Space jumps: the action key is C, or Y on a pad. The
// shared panel only knows the keys of a standing hero.
export function runningKeys(s) {
  if (typeof document === 'undefined') return
  const sheet = document.createElement('style')
  sheet.textContent = '.ruse:not(.asking) .ruKeys .ac::before{content:"C"}body.usingPad .ruse:not(.asking) .ruKeys .ac::before{content:"Y"}'
  document.head.append(sheet)
  const { clear } = s
  s.clear = () => {
    sheet.remove()
    clear()
  }
}

export const facingYaw = (from, to) => Math.atan2(from.x - to.x, from.z - to.z)
