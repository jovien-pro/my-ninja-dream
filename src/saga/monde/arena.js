import { copyProgress } from '../copyProgress.js'
import * as T from 'three'
import { playTrial } from '../epreuves/cadre.js'
import { find } from '../epreuves/index.js'
import { chapterTrials, keptKey, storyKey } from '../epreuves/liste.js'
import { nameOf } from './names.js'
import { outings, puzzles, crafts } from '../rules.js'
import { mountPuzzle } from '../../adventurePuzzles.js'
import { journeyField } from '../../journeyField.js'
import { preys } from './betes.js'
import { older, lessons, heading } from './sorties.js'

export { lessons }

export const duels = { 3: ['genjiro', 'Genjirô'], 8: ['isao', 'Isao'], 15: ['kuzuri', 'Kuzuri'] }

// Adds walls to the street's own, again whenever the world reloads its list.
export function barrier(w, walls) {
  let base = null, mine = null, x, z
  return {
    dirty: false,
    update() {
      const { sim } = w.game
      const moved = x !== w.origin.x || z !== w.origin.z
      if (!walls.size && !mine) return
      if (sim.solids !== mine) base = sim.solids
      else if (!this.dirty && !moved) return
      x = w.origin.x
      z = w.origin.z
      this.dirty = false
      mine = [...base, ...[...walls].flat().map((o) => ({ ...o, x: o.x - x, z: o.z - z }))]
      sim.index(mine)
    },
    clear() {
      if (mine && w.game.sim.solids === mine) w.game.sim.index(base)
      mine = null
      walls.clear()
    },
  }
}

// Runs one trial at a time, in the street, without moving the hero there.
//   w: { game, screen, book, save, actors, origin, hero(), floor(x, z, y), place(x, z, yaw),
//        converse(id, done), subtitle(line), fight(foe, done), decide(question, options, need, done), passers,
//        keep() a stage was reached: write the save soon }
export function arena(w) {
  let run = null
  const seedOf = (text) => [...String(text)].reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, 5)

  function close(result) {
    const { done, clean } = run
    run = null
    clean?.()
    w.screen.trial(null)
    w.subtitle(null)
    done(result)
  }
  function big(trial, name, options, at, done, retry, step) {
    const long = keptKey(name, options), key = long ?? storyKey(w.book, name, step), slot = long ? 'trial' : 'bout'
    const kept = key && w.save[slot]?.key === key ? w.save[slot] : null
    // The stages of a trial may have changed since: its name counts, not its number.
    const place = kept?.stage ? trial.phases.findIndex((p) => p.id === kept.stage) : kept?.phase
    const last = place >= 0 ? { ...kept, phase: place } : null
    const root = new T.Group(), cast = [], walls = new Set(), day = () => w.game.hour?.() ?? w.save.hour ?? 0
    let lit = null
    root.name = name
    w.game.scene.add(root)
    const ctx = {
      at, options, root, book: w.book, save: w.save, game: w.game,
      hero: w.hero, floor: w.floor, place: w.place,
      actor(who, spot) {
        const a = w.actors.borrow(who, spot)
        cast.push(a)
        return a
      },
      say: (who, text, extra = {}) => w.subtitle({ who, name: who === 'hero' ? w.save.name : w.book.people[who]?.name || who, text: text.replaceAll('{nom}', w.save.name), ...extra }),
      talk: (id, then) => w.converse(id, then),
      fight(foes, then, { hp, terms } = {}) {
        const list = [].concat(foes).map((f) => (typeof f === 'string' ? { id: f, ...w.book.foes[f] } : f))
        const ring = terms?.ring && { ...terms.ring, x: terms.ring.x - w.origin.x, z: terms.ring.z - w.origin.z }
        w.fight(list, then, { hp, terms: ring ? { ...terms, ring } : terms })
      },
      conclude: (end) => w.game.conclude?.(end),
      hour(h) {
        if (h !== lit) w.game.light?.hour?.(h)
        lit = h
      },
      passers: (on) => w.passers?.show(on),
      solids(list) {
        walls.add(list)
        fence.dirty = true
        return () => { fence.dirty = walls.delete(list) || fence.dirty }
      },
    }
    const fence = barrier(w, walls)
    const clean = () => {
      w.passers?.show(true)
      if (lit !== null && lit !== day()) w.game.light?.hour?.(day())
      for (const a of cast) a.clear()
      fence.clear()
      root.traverse((o) => {
        if (!o.isMesh && !o.isPoints && !o.isLine) return
        if (o.isInstancedMesh) o.dispose()
        o.geometry?.dispose()
        for (const m of [].concat(o.material || [])) if (m !== w.game.celMat && !m.userData?.shared) m.dispose()
      })
      root.removeFromParent()
    }
    const state = (ctx.run = last ? copyProgress(last.run) : { score: 0, seconds: 0, failures: 0, skipped: 0 })
    let phase = (ctx.from = last?.phase ?? 0)
    // What has been done in the middle of a stage counts too: the stage starts again
    // from there, exactly as after a failure.
    const keep = () => {
      if (key) try { w.save[slot] = { key, phase, stage: trial.phases[phase]?.id, run: copyProgress(state) } } catch (error) { console.error('Reprise de ' + name, error) }
    }
    ctx.reached = (n) => {
      phase = n
      keep()
      w.keep?.()
    }
    const play = playTrial(trial, ctx)
    // The street reloads and the origin of the world moves in the middle of a duel or of
    // a conversation too: whoever stands on a floor of the trial must keep it.
    const stand = () => {
      root.position.set(-w.origin.x, 0, -w.origin.z)
      fence.update()
    }
    run = {
      done, keep, clean: () => { play.clear(); clean() },
      skip: () => play.skip(),
      stand,
      watch: (dt, time) => play.watch(dt, time),
      update(dt, time, input) {
        stand()
        let s
        try {
          s = play.update(Math.min(dt, 0.05), time, input)
        } catch (error) {
          // A broken trial must never lock the story: play the short one.
          console.error('Épreuve ' + name, error)
          run = null
          if (key) w.save[slot] = null
          try { play.clear() } catch {}
          clean()
          retry()
          return null
        }
        if (s.done) {
          if (key) w.save[slot] = null
          close({ done: true, medal: s.medal, facts: s.run?.faits })
          return null
        }
        w.screen.trial(s)
        return { target: s.target, hold: !!s.hold, view: s.view || null }
      },
    }
  }

  function puzzle(id, title, seed, done) {
    const host = document.createElement('div')
    host.className = 'sagaPuzzle'
    w.screen.root.append(host)
    const stop = mountPuzzle(host, id, { win: () => setTimeout(() => run?.host === host && close({ done: true, medal: 2 }), 700), bell: w.game.bell, seed })
    run = {
      host, done, clean() { stop?.(); host.remove() },
      update: () => (w.screen.trial({ name: title }), { hold: true, view: null }),
    }
  }
  function outing(mode, title, goal, at, done, options = {}) {
    let field = null, rest = 0, tries = 0, words = '', turning = 0
    const { sim } = w.game, asked = at?.yaw ?? w.hero().yaw
    const quest = { mode, title, goal, yaw: asked, id: 'saga.' + mode, end: '', prey: preys[options.proie] }
    const open = () => {
      // Ahead of the hero, or on the first side where nothing stands in the way. The
      // view turns there first: the beginning would be behind it, on the camera itself.
      if (!options.proie) Object.assign(quest, heading(sim, sim.p, asked))
      field = journeyField(w.game, quest, { won: 0, lost: tries }, 4)
      turning = 0.8
    }
    open()
    run = {
      done, clean: () => field?.clear(),
      skip: () => tries >= 3 && (close({ done: true, medal: 1 }), true),
      update(dt) {
        if (rest > 0) {
          rest -= dt
          if (rest <= 0) open()
          w.screen.trial({ name: title, goal, text: words, resting: true, mercy: tries >= 3 })
          return { hold: false }
        }
        if (turning > 0) {
          turning -= dt
          w.game.turn?.(quest.yaw, 1 - Math.exp(-7 * dt))
        }
        const s = field.update(dt)
        if (s.abandoned) return close(null), null
        if (s.done) return close({ done: true, medal: tries ? 2 : 3 }), null
        if (s.failed) {
          tries++
          rest = 1.8
          words = s.failed
          field.clear()
          field = null
          return { hold: false }
        }
        w.screen.trial({ name: title, goal, text: s.progress, mercy: tries >= 3 })
        return { target: s.target, hold: false }
      },
    }
  }
  function small(game, title, goal, at, done, options) {
    if (puzzles.includes(game)) return puzzle(game, title, seedOf(title + w.save.seconds), done)
    if (outings.includes(game)) return outing(game, title, goal, at, done, options)
    if (crafts.includes(game) && w.game.craft) {
      run = { done, update: () => ({ hold: true }) }
      return w.game.craft(game, seedOf(title), (won) => run && close(won ? { done: true, medal: 2 } : null))
    }
    // Nothing can play it here: the story goes on.
    run = { done, update: () => (close({ done: true, medal: 1 }), null) }
  }

  function start(game, options, at, done, step = {}) {
    const trial = find(game, options), title = nameOf({ ...step, game, with: options }) || step.goal || ''
    // Until an exam is ready, or if it breaks, what stands for it: Genjirô's duel, the night
    // at the tower, and for the second part of that exam, at the stadium, its two duels.
    const { exam, act = 1 } = options, stand = { genin: 3, chunin: [7, ['coeur.tomoe', 'coeur.yorie.forfait', 'coeur.isao']][act - 1] }[exam], kept = w.save.trial
    const simple = () => (stand?.length ? evening(stand, kept, done) : stand > 0 ? chapter(stand, {}, at, done, step) : small(older[game] || game, title, step.goal || '', at, done, options))
    trial ? big(trial, game, options, at || w.hero(), done, simple, step) : simple()
  }
  // Duels of the story one after the other, with their own words and the talks between
  // them, as when each is a step of a quest. Who leaves, loses or closes the page comes
  // back to the same one: what is already won stays won.
  function evening(list, before, done) {
    const key = 'soir.' + list.at(-1), all = list.filter((id) => w.book.foes[id] || w.book.talks[id])
    const kept = [w.save.trial, before].find((t) => t?.key === key)
    const mark = (i, won = false) => (w.save.trial = { key, phase: i, stage: all[i], run: { won } })
    const say = (talk, then) => (w.book.talks[talk] ? w.converse(talk, then) : then())
    function play(i, won = false) {
      const next = () => {
        if (i < all.length - 1) {
          mark(i + 1)
          w.keep?.()
          return play(i + 1)
        }
        w.save.trial = null
        done({ done: true, medal: 2 })
      }
      const foe = w.book.foes[all[i]]
      if (!foe) return say(all[i], next)
      if (won) return say(foe.win, next)
      const start = [].concat(w.book.talks[foe.intro]?.start)[0]
      say(w.save.seen[foe.intro + '.' + start] ? null : foe.intro, () => w.fight(foe, (won, d) => {
        if (d?.left || d?.refused) return done(null)
        if (won) mark(i, true)
        say(won ? foe.win : foe.lose, won ? next : () => done(null))
      }))
    }
    const from = Math.max(0, all.indexOf(kept?.stage))
    mark(from, !!kept?.run.won)
    play(from, !!kept?.run.won)
  }
  function chapter(n, options, at, done, step = {}) {
    if (chapterTrials[n]) return start(chapterTrials[n], options, at, done, step)
    if (lessons[n]) return small(lessons[n], nameOf({ ...step, kind: 'chapter', n }) || step.goal || '', step.goal || '', at, done)
    if (duels[n]) {
      const [id, name] = duels[n]
      return w.fight(w.book.foes[id] || { id, name, person: id, level: [0, 0, 0, 3, 0, 0, 0, 0, 12, 0, 0, 0, 0, 0, 0, 30][n] }, (won) => done(won ? { done: true, medal: 2 } : null))
    }
    if (n === 13)
      return w.decide('Il y a trois besoins, et de quoi en couvrir deux.', [
        { value: 'bank', text: 'Consolider la berge.' }, { value: 'armor', text: 'Équiper ceux qui tiendront la porte.' }, { value: 'spy', text: 'Envoyer quelqu’un voir l’amont.' },
      ], 2, (value) => done({ done: true, value }))
    return w.decide('Que promets-tu au village ?', [
      { value: 'school', text: 'Une place en classe pour chaque enfant, avec ou sans nom.' }, { value: 'watch', text: 'Une veilleuse à chaque porte, toute la nuit.' }, { value: 'council', text: 'Un conseil qui siège fenêtres ouvertes.' },
    ], 1, (value) => done({ done: true, value: value[0] }))
  }
  return {
    start,
    chapter,
    get active() { return !!run },
    update: (dt, time, input) => run?.update(dt, time, input) ?? null,
    // Every frame while a trial is on, whatever is played: its floors and walls hold.
    stand: () => run?.stand?.(),
    // During a duel of the trial, which has its own controls and its own screen.
    watch: (dt, time) => run?.watch?.(dt, time),
    skip: () => run?.skip?.() ?? false,
    // Before a save is written: where the trial under way has got to.
    keep: () => run?.keep?.(),
    leave: () => run && close(null),
    // Ends it from outside with the result given: for the guided runs of the story.
    finish: (result) => run && (close(result), true),
  }
}
