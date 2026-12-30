import { expeditions, waysideStory } from '../liberte/sentiers.js'
import { privateHouse } from '../liberte/maison.js'
import { passingWeather } from '../../atmosphere.js'
import { t } from '../../i18n.js'
import * as T from 'three'
import { book } from '../book.js'
import { fresh, apply, check } from '../state.js'
import { ranks, weathers } from '../rules.js'
import { gap, locate } from '../places.js'
import { byId } from '../../geography.js'
import { actors } from './actors.js'
import { fighter, residentOf } from './bodies.js'
import '../cast/index.js'
import { says } from '../cast/jeu.js'
import { arena } from './arena.js'
import { villageLife } from './vie.js'
import { passers } from './passers.js'
import { foreground } from './foreground.js'
import { closeness, encounters } from './encounters.js'
import { gateway } from './routes.js'
import { journal } from './journal.js'
import { faces } from '../carte/visages.js'
import { portraits } from '../../castGallery.js'
import { sagaCombat, wage, lesson, sheet } from '../combat/index.js'
import { director } from './director.js'
import { growth } from './growth.js'
import { journeys } from './journey.js'
import { maps } from './cartes.js'
import { meetings } from './meetings.js'
import { parley } from './parley.js'
import { witnesses } from './witnesses.js'
import { screen } from './screen.js'
import { shopfronts } from './shopfronts.js'
import { signs } from './signs.js'
import { autosave, saveShelf } from './slots.js'
import { clear as unhidden } from './shots.js'
import { stage } from './stage.js'
import { guests } from '../content/shinobi.js'
import { recruits, selection, reinforcements } from './squad.js'
import { teamLines } from './teamLines.js'

// The saga inside the running game. game.js gives it these ports and calls
// update() once per frame; everything else stays in this folder.
//
//   game: the fields of createAdventure, plus
//     light, fx, spell        lent to the great trials
//     mat                     material of the characters (celMat)
//     hero()                  { p, yaw, speed, grounded, eye } in scene metres
//     pose(o)                 null, or { visible, hidden, facing, voice, mood } during a scene:
//                             the mouth, the mood and the seat are given to the body here
//     go(x, z, yaw, hour)     moves the hero in the world, loads the place
//     hour()                  0 day, 1 dusk, 2 night
//     fight(people, { hp, terms }, foes)   starts a duel. The verdict comes back to outcome(won)
//     conclude(end)           ends it from outside, 'win' or 'loss'
//     duel, rules             the duel and combatRules() of melee/. Without rules, a duel of
//                             the story keeps the plain numbers of the free game
//     chakra(n), seal(on)     gives chakra back, withholds one technique
//     wear(save)              outfit and techniques of the current grade
//     leave()                 gives back the free hero, when the story closes
//     craft(id, seed, done)   optional: the ramen, fishing and music workshops
//     roster                  every character already placed in the world
//     key()                   label of the action key, or of the pad's button
//     still                   true when the player asked for less motion
// A browser that refuses its storage (a setting, a page inside a frame) throws as soon
// as the name is read. The story then opens anyway, and says that nothing is kept.
const drawer = () => { try { return globalThis.localStorage } catch { return null } }
export function bindWorld(game, storage = drawer()) {
  const shelf = saveShelf(storage), { erase } = shelf
  let live = null
  // The game still running behind the register stops with its page.
  shelf.erase = (slot) => {
    erase(slot)
    if (live?.slot === slot) close()
  }

  function open(slot, save) {
    close()
    live = play(game, slot, save, shelf)
    return live
  }
  function close() {
    if (!live) return
    live.dispose()
    live = null
    game.leave?.()
  }
  return {
    shelf,
    get active() { return !!live },
    get live() { return live },
    get page() { return !!live?.page },
    // The first delivery begins at dusk, before the night watch. A resumed
    // slot keeps its own hour, weather clock and camera.
    start: (slot, name, affinity) => open(slot, { ...fresh(name, affinity), hour: 1 }),
    // Standalone practice link. Give this run its own memory-only shelf,
    // including autosave, visibility changes and the flush on return home.
    practice() {
      close()
      const data = new Map()
      const temporary = saveShelf({
        getItem: key => data.get(key) ?? null,
        setItem: (key, value) => data.set(key, value),
        removeItem: key => data.delete(key),
      })
      const { x, z } = locate({site: 'konoha', x: -1.05, z: 86.45})
      const save = { ...fresh('Aki'), rank: 1, seconds: 10, where: {x, z, yaw: .39} }
      live = play(game, null, save, temporary)
      return live
    },
    resume(slot) {
      // The game left a moment ago may be this one: its last minute first.
      live?.flush()
      const save = shelf.load(slot)
      return save ? open(slot, save) : null
    },
    close,
  }
}

function play(game, slot, save, shelf) {
  const { env, sim } = game, { origin } = env
  const root = new T.Group()
  root.name = 'Saga'
  game.scene.add(root)
  document.body.classList.add('inSaga')
  const lights = signs(root)
  const height = (x, z, y = 0) => sim.floor(x, z, 0.24, y, false, 1.8)
  const hero = (stage = false) => {
    const h = game.hero()
    return { figure: stage === true ? h.figure : undefined, x: h.p.x, y: h.p.y, z: h.p.z, yaw: h.yaw, speed: h.speed, grounded: h.grounded, eye: h.eye, eyes: h.eyes }
  }
  const here = () => {
    const h = hero()
    return { ...h, x: h.x + origin.x, z: h.z + origin.z }
  }
  const floor = (x, z, y = 0) => sim.floor(x - origin.x, z - origin.z, 0.2, y, true)

  let speaking = null, subtitleLeft = 0, saved = 0, clock = 0, veil = 0, veilGoal = 0, fighting = null, syncIn = 0
  const show = screen({ press: () => act(), choose: (i) => scene.press(i), skip: () => scene.skip(), bag: () => api.bag(), action: (on) => { tap.held = on; if (on) tap.pressed = true } })
  show.give.onclick = () => ring.skip() || story.settle()
  const veilEl = document.createElement('div')
  veilEl.className = 'sagaVeil'
  show.root.prepend(veilEl)
  const keeper = autosave(shelf, slot, save, (why) => {
    if (why === 'moved') return shelf.text(slot)
      ? show.note('alert', 'Partie continuée ailleurs', 'Elle avance dans un autre onglet. Ici, plus rien ne s’enregistre.')
      : show.note('alert', 'Partie effacée', 'Sa place est vide. Ici, plus rien ne s’enregistre.')
    if (!shelf.barred) return show.note('alert', 'Sauvegarde impossible', 'Le navigateur refuse d’enregistrer. Libère de l’espace avant de quitter.')
    if (!shelf.told) show.note('alert', 'Partie sans sauvegarde', 'Ton navigateur bloque l’enregistrement : ta partie sera perdue quand tu fermeras cette page.')
    shelf.told = true
  }, () => {
    ring.keep()
    return story.kept
  })
  // A trouble is better known before playing than after, and the slot is now this tab’s.
  keeper.touch()
  const notebook = meetings(save, game.roster || [], book.items)
  const folk = encounters({ env, roster: game.roster || [], notebook, hero, mark: game.mark, notify: (text) => game.notify?.(text), way: (site) => gateway(site, save, story.log.markers()) })
  // chatting: when the game was last heard talking to somebody.
  // yielding: the character of the game is closer than what the story offers.
  let chatting = -1, yielding = false, praise = null

  const frame = new T.Vector3(), solid = (x, z, y) => sim.floor(x, z, 0.12, y, true)
  // Whether the camera shows somebody standing there, even half hidden.
  function filmed(p) {
    const { camera } = game, to = frame.set(p.x, p.y + 1.25, p.z).clone()
    if (to.distanceTo(camera.position) > 85) return false
    frame.project(camera)
    if (frame.z > 1 || Math.abs(frame.x) > 1.15 || Math.abs(frame.y) > 1.4) return false
    return [0, 0.35, -0.3, -0.75].some((up) => unhidden({ from: camera.position, to: { x: to.x, y: to.y + up, z: to.z } }, solid, [], 0.5))
  }
  const cast = actors({
    parent: game.actors, mat: game.celMat, origin, height, hero,
    aspect: () => game.camera.aspect,
    absolute: here, person: (id) => book.people[id] || { name: id, body: {} },
    seen: filmed, veiled: () => veil > 0.85, talking: () => scene.active, lens: () => game.camera.position,
    dueling: () => !!(fighting || game.duel?.active || game.duel?.result),
    neighbour: (x, z) => folk.around(x, z, 1)[0] ?? null,
  })
  // Follow the player without changing the director's quest markers, prompts
  // or escorts. The same id lets a cinematic borrow a teammate already here.
  const deployed = new Map()
  let greetings = [], nextGreeting = 0
  function formTeam(ids) {
    for (const { person, dueling } of deployed.values()) person.dueling = dueling
    deployed.clear()
    save.squad = selection(ids)
    for (const key of save.squad) {
      const { person } = recruits.get(key), id = 'shinobi.' + key
      const sheet = { ...person, squadMember: person }
      deployed.set(id, { person, dueling: person.dueling, entry: { id, person: sheet, mode: 'follow' } })
      person.dueling = true
      folk.found(person)
    }
    show.team(save.squad.map(id => ({ image: portraits[id], name: recruits.get(id).person.name })))
    syncIn = 0
  }
  function formation() {
    const people = story.people()
    if (!deployed.size) return people
    const group = new Map(people)
    for (const [id, member] of deployed) if (!group.has(id)) group.set(id, member.entry)
    return group
  }
  function seek(person) {
    if (!deployed.has('shinobi.' + person?.character)) return folk.seek(person)
    game.notify?.(person.name + ' est dans ton équipe. Retire cet allié du groupe pour le retrouver à son poste.')
    return true
  }
  // The visiting shinobi join the circle only for this conversation. The
  // street and the story share a roster, so hide the other copy while filming.
  const visiting = new Map()
  const onSet = () => [...new Set([...story.people().keys(), ...visiting.keys()])]
  const crew = {
    get: cast.get,
    invite(voices) {
      for (const id of voices) {
        const person = guests.get(book.people[id]?.character)
        if (!person || visiting.has(id)) continue
        const h = here(), angle = h.yaw + (visiting.size % 2 ? -0.75 : 0.75)
        const actor = cast.borrow(id, { ...h, x: h.x - 2 * Math.sin(angle), z: h.z - 2 * Math.cos(angle), yaw: angle + Math.PI })
        visiting.set(id, { actor, person, dueling: person.dueling })
        person.dueling = true
      }
    },
    dismiss(finished) {
      for (const { actor, person, dueling } of visiting.values()) {
        actor.clear()
        person.dueling = dueling
        if (finished) acquaint(notebook.greet(person))
      }
      visiting.clear()
    },
    nearby: () => onSet().filter((id) => {
      const a = cast.get(id), h = hero()
      return a && Math.hypot(a.p.x - h.x, a.p.z - h.z) < 6
    }),
  }
  const local = (r) => r && { x: r.x - (env.leaf ? 0 : origin.x), y: r.y || 0, z: r.z - (env.leaf ? 0 : origin.z), eye: 1.6 }
  const front = foreground(env)
  const watching = witnesses({
    people: () => [...story.people().keys()].map(cast.get).filter((a) => a && !fighting?.sides.some((s) => s.actor === a)),
    height, lens: () => game.camera.position,
  })
  // The hero speaks with their own mouth, wears the mood of the line, sits when the
  // scene says so, and looks at whom they talk to.
  function acting(o) {
    for (const key of Object.keys(says)) delete says[key]
    if (!o) return
    const { voice, mood, assis, look } = o, h = hero()
    Object.assign(says, { voice, mood, assis, gesture: o.gesture, focus: true })
    if (!look) return
    const aside = Math.atan2(h.x - look.x, h.z - look.z) - h.yaw, gaze = Math.atan2(Math.sin(aside), Math.cos(aside))
    says.gaze = Math.abs(gaze) > 1.7 ? 0 : gaze
    says.tilt = Math.max(-0.35, Math.min(0.4, (look.y + (look.eye ?? 1.6) - h.y - (h.eyes ?? h.eye)) / Math.max(1.2, Math.hypot(h.x - look.x, h.z - look.z))))
  }
  const scene = stage({
    screen: show, camera: game.camera, people: crew, hero: () => hero(true), height: (x, z, y) => sim.floor(x, z, 0.12, y, true),
    pose: (o) => { game.pose(o); acting(o) }, still: game.still, standing: () => !!fighting,
    clear: (...shot) => (shot.length ? front.update(...shot) : front.clear()),
    resident: (id) => fighting?.held.spot(id) || (env.leaf ? local(residentOf(book.people[id])) : null),
    aspect: () => game.camera.aspect,
    bodies: (except) => {
      // Around the hero, and around the one who is filmed: in a duel, far away.
      const h = hero(), list = [], filmed = [h, ...except.map((id) => cast.get(id)?.p).filter(Boolean)]
      for (const id of onSet()) {
        const a = !except.includes(id) && cast.get(id)
        if (a && !a.aside && filmed.some((o) => Math.hypot(a.p.x - o.x, a.p.z - o.z) < 7)) list.push({ ...(a.scene || a.p), y: a.p.y, eye: a.body?.tall ?? a.body?.eye, wide: a.body?.wide, actor: a })
      }
      for (const p of folk.around(h.x, h.z, 7)) list.push({ x: p.x, y: p.y || 0, z: p.z, eye: 1.6 * (p.scale || 1) })
      return list
    },
    free(x, z) {
      const h = hero(), y = height(x, z, h.y + 0.6)
      if (!Number.isFinite(y) || Math.abs(y - h.y) > 0.55 || folk.around(x, z, 0.95).length) return false
      for (let k = 0.25; k < 1; k += 0.25) if (!(Math.abs(height(h.x + (x - h.x) * k, h.z + (z - h.z) * k, h.y + 0.6) - h.y) < 0.6)) return false
      return true
    },
  })
  const subtitle = (line) => {
    show.caption(line)
    subtitleLeft = line ? 1.6 + line.text.length / 15 : 0
  }
  // A question of the world itself, asked with the same buttons as a dialogue.
  let question = null
  function decide(text, options, need, done) {
    const taken = []
    question = {
      get over() { return taken.length >= need },
      get line() { return this.over ? null : { who: 'hero', name: save.name, text: taken.length ? 'Et ensuite ?' : text, mood: 'doute', shot: 'wide' } },
      get choices() { return this.over ? [] : options.map((o, i) => ({ i, text: o.text })).filter((o) => !taken.includes(o.i)) },
      next: () => false,
      pick(i) {
        if (!options[i] || taken.includes(i)) return false
        taken.push(i)
        if (taken.length < need) return true
        const values = taken.map((j) => options[j].value)
        question = null
        done(values)
        return false
      },
    }
    const asked = question
    scene.open(asked, (i) => asked.pick(i), null)
  }
  // Somebody of the story who fights beside the hero, { who, lines }: they leave the
  // street like an opponent does, and come back to it with them.
  function helper({ who: id, if: _, ...ways }, sides) {
    const who = book.people[id], actor = cast.get(id)
    if (actor) actor.unseen = true
    const person = {
      id: 899, name: who.name, role: who.role || '', ...fighter(who, id), lines: [], available: true, saga: id,
      ...(actor && { x: actor.p.x, y: actor.p.y, z: actor.p.z, yaw: actor.yaw }),
    }
    sides.push({ id, actor, person })
    return { ...ways, person }
  }
  // One opponent, or up to three standing in an arc before the hero.
  function duel(foes, done, options = {}) {
    const list = [].concat(foes), h = here()
    // Inside a trial the outfit stays what it was at the start.
    if (!ring.active) grown.dress()
    const sides = []
    fighting = { done, sides, held: parley(sides, () => game.duel?.fighters, hero) }
    const people = list.map((foe, i) => {
      const who = foe.person && book.people[foe.person], actor = foe.person && cast.get(foe.person)
      const turn = h.yaw + (i - (list.length - 1) / 2) * 0.7
      const at = actor ? { x: actor.p.x, z: actor.p.z } : { x: h.x - origin.x - 3 * Math.sin(turn), z: h.z - origin.z - 3 * Math.cos(turn) }
      if (actor) actor.unseen = true
      const person = (env.leaf && residentOf(who)) || {
        id: 900 + i, name: foe.name, role: who?.role || foe.role || 'Adversaire', ...fighter(who || foe, foe.person || foe.id),
        ...at, y: height(at.x, at.z, h.y + 1), yaw: turn + Math.PI, lines: [], available: true, saga: foe.id || true,
      }
      sides.push({ id: foe.person, actor, person })
      return person
    })
    if (options.ally) options = { ...options, ally: helper(options.ally, sides) }
    const squad = reinforcements(save.squad, people.concat(options.ally?.person || []))
    if (squad.length) options = { ...options, terms: { ...options.terms, squad } }
    fighting.squad = squad
    // With the story's own rules, the end comes from there, once the reward is paid.
    const end = (won, d) => finish(won, d)
    game.rules ? combat.fight(list, { people, ...options, done: end }) : game.fight(people, options, list)
  }
  function finish(won, d) {
    if (!fighting) return
    fighting.held.close()
    watching.clear()
    const { done, sides, squad } = fighting
    fighting = null
    for (const { actor } of sides) if (actor) actor.unseen = false
    if (won) for (const { person } of squad) acquaint(notebook.greet(recruits.get(person.character).person))
    done(won, d)
  }
  function midFight(id, done) {
    const held = fighting?.held
    held?.open()
    watching.show()
    story.aside(id, () => {
      held?.close()
      done?.()
    })
  }
  // Close by, a plain step. Far away, the whole journey of the game, which
  // loads the district again and turns the camera.
  function place(x, z, yaw = hero().yaw, y = null) {
    const h = here()
    if (Math.hypot(x - h.x, z - h.z) > 120) return game.go(x, z, yaw, save.hour)
    const ground = y ?? floor(x, z, h.y + 1.2)
    sim.reset(sim.p.clone().set(x - origin.x, Number.isFinite(ground) ? ground : h.y, z - origin.z), yaw)
  }
  const street = passers(env)
  const village = villageLife({ game, save, cast, height, filmed, root: show.root, subtitle, decide,
    train: () => diary.open('train'), note: (...p) => show.note(...p), keep: () => keeper.touch() })
  const trails = expeditions({save, root, game, cast, floor, duel, decide, keep: () => keeper.touch(), show, lights})
  const ring = arena({
    passers: street,
    game, screen: show, book, save, actors: cast, origin, hero: here, floor, subtitle, decide,
    place, converse: (id, done) => story.aside(id, done), fight: duel, keep: () => keeper.touch(),
  })
  // A page that is closed or put away may never come back: nothing waits for the half minute.
  const away = () => (document.visibilityState === 'hidden' ? keeper.flush() : keeper.check())
  addEventListener('pagehide', keeper.flush)
  document.addEventListener('visibilitychange', away)
  const story = director(save, book, {
    keep: () => ring.keep(),
    where(id) {
      const a = cast.get(id)
      return a ? { x: a.p.x + origin.x, z: a.p.z + origin.z } : null
    },
    level(id) {
      const a = cast.get(id)
      return !a || Math.abs(a.p.y - game.hero().p.y) < 1.6
    },
    fight: duel,
    trial: (id, options, at, done, step) => ring.start(id, options, at, done, step),
    chapter: (n, options, at, done, step) => ring.chapter(n, options, at, done, step),
    hour: (h) => pass(h),
    news,
  })
  const road = journeys({
    game, save, book, actors: cast, origin, hero: here, floor, screen: show, decide,
    go: (x, z, yaw, hour) => {
      save.hour = hour
      game.go(x, z, yaw, hour)
      cast.clear()
      syncIn = 0
    },
    fade: (on) => (veilGoal = on ? 1 : 0),
    layover: () => waysideStory(save, decide, (...args) => { keeper.touch(); show.note(...args) }),
    roadTalk: () => story.roadTalk(), converse: (id, done) => story.converse(id, done),
    unknown: (site) => notebook.at(site).left,
    inhabited: (site) => notebook.people(site).length > 0,
    wanted: folk.wanted,
    markers: () => story.log.markers(),
    companions: () => [...story.people().values()].filter((p) => p.mode === 'follow').map((p) => p.id),
  })
  const combat = sagaCombat({
    scene: game.scene, save, book, duel: game.duel, sim, rules: game.rules, origin,
    ports: {
      yaw: game.yaw,
      scene: midFight,
      caption: (text) => subtitle({ who: '', name: '', text }),
      beat: (strong) => game.bell?.(strong ? 392 : 523),
      chakra: game.chakra, seal: game.seal, burst: game.burst, compile: game.compile,
      sound: (kind) => game.bell?.({ cloth: 330, bell: 784, paper: 440, eat: 587, coin: 988, hammer: 262 }[kind] || 440),
      changed(what) {
        if (what !== 'items') grown.refit()
        keeper.touch()
      },
      news(type, d) {
        if (type === 'phase') show.title('', d.name, '', 1.5, 'phase')
        else if (type === 'level') {
          grown.said(d.level)
          show.note('main', 'Niveau ' + d.level, d.points > 1 ? d.points + ' points de technique à dépenser dans la sacoche.' : 'Un point de technique à dépenser dans la sacoche.')
        }
        else if (type === 'warn') game.bell?.(196)
        else if (type === 'spoils') show.note('loot', [d.money && d.money + ' ryô', d.xp && d.xp + ' points d’expérience'].filter(Boolean).join(' · '), d.fate || '')
      },
    },
  })
  // The weather the story brings over a whole country: the first sky whose
  // condition passes. An unknown name leaves the usual weather.
  const skies = Object.values(book.skies || {})
  const overhead = () => skies.find((s) => weathers.includes(s.sky) && byId.get(s.site)?.country === env.region?.id && check(save, s.if))?.sky ?? null
  let passing = null
  function pass(h) {
    veilGoal = 1
    passing = { hour: h, left: 1 }
  }

  // An ending may close several stories at once: one card names them all.
  let closed = []
  function farewell() {
    if (!closed.length || scene.active) return
    const names = closed.map((id) => t(book.quests[id].title)), more = names.length - 3
    show.note('closed', closed.length > 1 ? 'Des histoires s’arrêtent ici' : 'Une histoire s’arrête ici', names.slice(0, 3).join(' · ') + (more > 0 ? ' · +' + more : ''))
    closed = []
  }
  function news(type, id) {
    keeper.touch()
    syncIn = 0
    if (type === 'closed') return closed.push(id)
    if (type === 'note') return id.text && show.note('main', id.name, id.text)
    if (type === 'secret') return show.note('secret', id.name, id.text)
    const q = book.quests[id]
    // The goal is already on the left: here, only that something begins.
    if (type === 'start') q.kind === 'main' ? show.title('Histoire principale', q.title, '', 3.4) : show.note(q.kind || 'side', q.title, q.kind === 'bond' ? 'Une histoire entre vous commence.' : 'Une nouvelle histoire commence.')
    else if (type === 'done') {
      game.bell?.(784)
      const pay = wage(save, q)
      save.money += pay
      save.xp += lesson(save, q)
      show.note('done', q.title, q.end || 'Une histoire se referme.')
    } else if (type === 'step' && save.tracked !== id && !(aim?.quest === id)) show.note(q.kind || 'side', q.title, story.log.current(id)?.goal || '')
  }
  const grown = growth(save, {
    // The name of the next quest is read first, then the new grade.
    calm: () => !show.titled && !fighting && !ring.active && !scene.active && !road.moving && !passing && !game.duel?.active && !game.duel?.result,
    wear: () => game.wear?.(save),
    rank(grade) {
      show.title('Tu es maintenant', ranks[grade], 'Une archive de plus s’ouvre à toi', 5.5)
      game.bell?.(523)
    },
    rise: (level) => show.note('level', 'Niveau ' + level, ''),
  })

  function acquaint(first) {
    if (!first) return
    const { person, count, total, here: place, goal, milestone } = first
    keeper.touch()
    folk.found(person)
    show.face({ image: portraits[person.character], name: person.name, role: person.role, count, total, letter: notebook.rating(person), place: byId.get(person.siteId || 'konoha')?.name || '', met: place.met, all: place.total })
    if (goal) praise = [goal.name, 'Page remplie', count + ' visages · ' + goal.money + ' ryôs', 4.2]
    else if (milestone) praise = ['Carnet de rencontres', count + ' visages', '', 3.5]
  }

  const act = () => {
    game.audio?.()
    if (scene.active) return scene.press()
    if (road.moving || fighting || passing) return false
    // Nobody starts a duel from the air.
    if (story.prompt?.fight && !here().grounded) return true
    return story.act()
  }
  const kindOf = (id) => ({ main: 'main', bond: 'bond' })[book.quests[id]?.kind] || 'side'
  function draw(time, h, goal) {
    root.position.set(-origin.x, 0, -origin.z)
    lights.begin()
    const inConversation = opening || scene.active || clock - chatting < 0.25
    if (!inConversation && !ring.active && !fighting && !dueling()) {
      trails.draw(time,h)
      for (const m of story.log.markers()) {
        if (!Number.isFinite(m.x)) continue
        const range = gap(m, h)
        if (range > 46) continue
        const y = floor(m.x, m.z, h.y + 1.2), person = m.who && cast.get(m.who)
        // The goal being followed has its own mark on screen: here, only the ring.
        if (person && m.tracked && !m.offer) lights.ring({ x: person.p.x + origin.x, z: person.p.z + origin.z }, person.p.y, 0.62, kindOf(m.quest), time)
        else if (person) lights.glint({ x: person.p.x + origin.x, z: person.p.z + origin.z }, person.p.y + 2.15, kindOf(m.quest), time, range)
        else if (m.spot !== undefined) lights.glint(m, y + 0.85, kindOf(m.quest), time, range)
        else if (m.offer) lights.glint(m, y + 2.15, kindOf(m.quest), time, range)
        else lights.ring(m, y, Math.max(1, m.r || 3), kindOf(m.quest), time)
      }
      for (const [id, s] of Object.entries(book.secrets)) {
        if (save.secrets.includes(id)) continue
        const at = locate(s.at), range = gap(at, h)
        if (range < 13) lights.glint(at, floor(at.x, at.z, h.y + 1.2) + 0.5, 'secret', time, range + 24)
      }
      for (const { person, range, up, size, wanted } of folk.strangers())
        lights.glint({ x: person.x + origin.x, z: person.z + origin.z }, person.y + up, 'met', time, range, wanted ? size * 1.5 : size)
    }
    lights.end()
    // The mark leaves once the hero can act there.
    const range = goal && Number.isFinite(goal.x) ? gap(goal, h) : 0
    if (range < 2.6 || inConversation || ring.active || fighting || passing || road.moving || game.duel?.active) return show.aim(null)
    const who = !goal.away && goal.who && cast.get(goal.who), y = who ? who.p.y + 2.02 : floor(goal.x, goal.z, h.y + 1.2) + 1.7
    show.aim({ x: who ? who.p.x : goal.x - origin.x, y: Number.isFinite(y) ? y : h.y + 1.7, z: who ? who.p.z : goal.z - origin.z }, game.camera, range > 6 ? distance(range) : '', goal.quest ? kindOf(goal.quest) : 'main')
  }
  const distance = (m) => (m < 1000 ? Math.round(m / 5) * 5 + ' m' : (m / 1000).toFixed(m < 10000 ? 1 : 0).replace('.', ',') + ' km')

  if (save.where) game.go(save.where.x, save.where.z, save.where.yaw, save.hour)
  else {
    const at = locate({ site: 'konoha', x: 0, z: 103 })
    game.go(at.x, at.z, 0, save.hour)
  }
  game.wear?.(save)
  story.settle()

  // A short establishing shot along the free middle lane of the relay.
  // Leave the player's camera rig in charge underneath the move. Input
  // ends the shot immediately, and loading an existing game never replays it.
  let opening = !save.where && save.seconds === 0 && !game.still
  const startView = new T.Vector3(), startGaze = new T.Vector3()
  if (opening) {
    document.body.classList.add('relayOpening')
    show.title('Konoha', book.quests['feuille.tournee'].title, '', 3.35)
  }
  function arrive(h,input) {
    if (!opening) return
    if (clock >= 3.35 || input.looking || input.x || input.y || input.held || input.strikePose ||
        !h.grounded || h.speed > .06 || !free() || clock-chatting < .25) {
      opening = false
      document.body.classList.remove('relayOpening')
      show.endOpening()
      return
    }
    const progress = clock / 3.35
    const weight = 1 - progress * progress * progress * (4 - 3*progress)
    const { camera } = game
    startView.copy(camera.position)
    startGaze.set(h.x-origin.x+.52, h.y+10.3, h.z-origin.z-9.3)
    const original = camera.quaternion.clone()
    camera.position.set(h.x-origin.x-1.12+progress*1.72,h.y+5.1-1.1*progress,h.z-origin.z+6.9)
    camera.lookAt(startGaze)
    camera.position.lerp(startView,1-weight)
    camera.quaternion.slerp(original,1-weight)
    camera.updateMatrixWorld()
  }

  // The bare ground, whatever stands on it.
  const market = shopfronts({ game, save, root, origin, ground: (x, z) => sim.floor(x - origin.x, z - origin.z, 0.2, -1e4, true) })
  const counter = (h) => {
    const shop = market.at(h)
    if (!shop) return null
    return { firm: market.faced(h), ...(shop.id === 'ruin.atelier' ? { verb: 'Regarder', name: shop.name } : { verb: 'Acheter chez', name: shop.keeper }), run: () => combat.bag.shop(shop.id) }
  }
  let aim = null, hold = false, view = null
  // Between two chapters nothing is under way: the screen says who waits for the hero in
  // this town, or which towns do, and leads to the road. The choice stays with the player.
  const onward = (h) => {
    const calls = story.log.markers().filter((m) => m.offer && m.kind === 'main')
    if (!calls.length || road.active) return null
    const [near] = calls.filter((m) => m.site === env.place?.id).sort((a, b) => gap(h, a) - gap(h, b))
    if (near) return near
    const names = [...new Set(calls.map((m) => byId.get(m.site).name))], last = names.pop(), { x, z, site } = road.redirect(calls[0], h)
    return { ...(site !== calls[0].site && { x, z }), title: names.length ? 'Choisis ta route' : 'La route t’attend', text: 'On t’attend à ' + (names.length ? names.join(', ') + ' et ' : '') + last + '.' }
  }
  const dueling = () => !!game.duel?.active || !!game.duel?.result
  const free = () => !scene.active && !ring.active && !road.active && !fighting && !passing && !dueling()
  // What the story offers here, when it may offer something.
  const offered = () => (scene.active || ring.active || fighting || road.moving || yielding || dueling() || clock - chatting < 0.25 ? null : story.prompt)
  const chart = maps({ game, save, book, story, road, free, notify: (text) => game.notify?.(text) })
  chart.faces = faces({ notebook, roster: game.roster || [], seek, sought: () => folk.sought, notify: (text) => game.notify?.(text) })
  // The story leaves the C key to a character of the game who stands closer, or
  // whom the hero faces. What a quest waits for goes first: somebody famous on
  // the same bench must not hold it up. Once it is said, they can be talked to.
  function weigh() {
    const p = story.prompt, other = p && !scene.active && !ring.active && !fighting ? folk.near() : null
    yielding = !!other && closeness(hero(), p.who && cast.get(p.who)?.p, p.range ?? 1.5, p.quest || p.call ? 1.1 : p.offer ? 0.4 : 0) > closeness(hero(), other.person, other.range) + (yielding ? -0.25 : 0.25)
  }
  const diary = journal({
    save, book, log: story.log,
    ports: {
      still: game.still,
      change: () => keeper.flush(),
      visit: () => free() && game.home?.(privateHouse(save, () => keeper.flush())),
      canVisit: () => free() && here().grounded && !!env.leaf,
      track(id) {
        save.flags['liberte.suivi'] = ''
        story.log.track(id)
        story.log.touch()
        keeper.touch()
      },
      team(ids) {
        formTeam(ids)
        greetings = teamLines(save.squad)
        nextGreeting = clock + 0.4
        keeper.flush()
      },
      people: game.people, faces: () => ({ count: notebook.count, total: notebook.total }), sound: () => game.bell?.(784),
    },
  })
  show.journal.onclick = () => api.journal()
  show.squad.onclick = () => api.journal('team')
  formTeam(save.squad)
  const tap = { pressed: false, strike: false, cancel: false, held: false }
  let wasHeld = false
  const api = {
    save,
    book,
    // The satchel and the counters: a page above the game, which waits.
    get page() { return combat.bag.active || diary.active },
    journal: (tab) => { if (!scene.active && !fighting && !road.moving && !dueling()) diary.open(tab) },
    bag: (tab = 'tenue') => { if (!scene.active && !fighting && !road.moving) combat.bag.open(tab) },
    pad: (pressed, direction) => (diary.active ? diary : combat.bag).pad(pressed, direction),
    // Before duel.update. True while a scene holds the duel still.
    round(dt) {
      combat.update(dt)
      return combat.waiting
    },
    get haste() { return 1 + (sheet(save, book.items).elan || 0) / 100 },
    story,
    notebook,
    cast,
    get still() { return scene.active || road.moving || ring.active && !!hold },
    get camera() { return scene.active || !!view },
    // The resident of the village who is speaking, for the village's own lips.
    get speaking() { return speaking },
    get aim() { return aim },
    get talking() { return scene.active },
    get trial() { return ring.active && !scene.active && !fighting && !dueling() },
    get opening() { return opening },
    // A trial, a war, an exam, a duel of the story, a dialogue or a ride has the
    // player: doors, the hour, the view from above and free duels all wait.
    get engaged() { return scene.active || ring.active || !!fighting || road.moving || !!passing },
    // The action key belongs to somebody of the story here.
    get offers() { return !!offered() },
    get practiceChallenge() { return slot === null && offered()?.expedition === 'duel' },
    // The village's own conversations wait while the story has something here.
    get busy() { return scene.active || ring.active || road.moving || !!fighting || (!!story.prompt && !yielding && clock - chatting > 0.25) },
    // Where the light and the focus go, in the scene.
    get subject() {
      if (!scene.active) return null
      if (scene.subject === 'hero') return game.hero().p
      const a = cast.get(scene.subject)
      return a ? a.p : speaking?.person ?? null
    },
    // Only the people of the story get the lamp of the conversations (cast/lumiere.js).
    get portrait() { return scene.active && (scene.subject === 'hero' || !!cast.get(scene.subject)) },
    // A blow leaves. True when the trial keeps it for itself.
    struck() {
      if (!ring.active) return scene.active
      tap.strike = true
      return hold
    },
    markers: () => story.log.markers(),
    // The story on both maps, and the moves asked from them.
    chart,
    // A quick move inside a village. True when the story forbids it now.
    get tied() {
      if (!free()) game.notify?.('Termine d’abord ce que tu as commencé.')
      return !free()
    },
    act,
    // Finish the active trial with this result.
    pass: (result = { done: true, medal: 2 }) => ring.finish(result),
    // Returns true when the saga used the key. Never called during a duel.
    key(code) {
      if (scene.active) {
        const n = /^(?:Digit|Numpad)([1-9])$/.exec(code)
        if (n) {
          const i = show.pickAt(n[1] - 1)
          if (i !== undefined && show.revealed) scene.press(i)
        } else if (['ArrowUp', 'KeyW', 'prev'].includes(code)) show.move(-1)
        else if (['ArrowDown', 'KeyS', 'next'].includes(code)) show.move(1)
        else if (['KeyC', 'Enter', 'Space', 'KeyY'].includes(code)) scene.press()
        else if (code === 'KeyX') scene.skip()
        else if (code === 'Escape' || code === 'Tab') return false
        return true
      }
      if (ring.active) {
        if (['KeyC', 'Enter', 'KeyY'].includes(code) || (hold && code === 'Space')) return (tap.pressed = true)
        if (code === 'KeyX') return (tap.cancel = true)
        if (code === 'KeyU') return hold && (tap.strike = true)
        return hold && !['Escape', 'Tab', 'KeyI', 'KeyM'].includes(code)
      }
      if ((code === 'KeyC' || code === 'Enter') && story.prompt && !yielding && clock - chatting > 0.25) return act()
      return false
    },
    update(dt, time, input = {}) {
      clock += dt
      save.seconds += dt
      show.tick(dt)
      show.state(ring.active && !fighting && !scene.active, !!game.duel?.active || !!fighting)
      veil += Math.sign(veilGoal - veil) * Math.min(Math.abs(veilGoal - veil), dt * 1.6)
      veilEl.style.opacity = veil
      if (passing && (passing.left -= dt) <= 0) {
        const { hour } = passing, h = here()
        passing = null
        save.hour = hour
        game.go(h.x, h.z, h.yaw, hour)
        veilGoal = 0
        // Everybody is in place before the light comes back.
        syncIn = 0
      }
      road.update(dt, time)
      street.update()
      const h = here()
      arrive(h, input)
      market.update(h, ring.active)
      if ((syncIn -= dt) <= 0) {
        syncIn = 0.5
        save.hour = game.hour?.() ?? save.hour
        const over = overhead() ?? passingWeather(save.seconds, env.region?.biome)
        env.thunder = over === 'storm'
        env.sky = env.thunder ? 'rain' : over
        cast.sync(formation(), { grade: save.rank, level: grown.level })
        grown.update()
        farewell()
      }
      if (story.talk && !scene.active) {
        // The picture cuts here: nobody talks from the bottom of a crater, nor on
        // a bridge full of holes. A trial and a duel keep theirs until they end.
        if (!ring.active && !fighting && !dueling()) game.mend?.()
        game.halt?.()
        scene.open(story.talk, (i) => story.say(i), story.partner)
      }
      if (!fighting && !scene.active && !road.moving && !passing && !dueling()) story.update(dt, h)
      ring.stand()
      if (ring.active && fighting) ring.watch(dt, time)
      const playing = ring.active && !scene.active && !fighting, held = playing && !!(input.held || tap.held)
      const played = playing ? ring.update(dt, time, { ...input, ...tap, held, released: wasHeld && !held, act: tap.pressed }) : null
      wasHeld = held
      tap.pressed = tap.strike = tap.cancel = false
      hold = !!played?.hold
      view = played?.view ?? null
      if (view) {
        const { camera } = game
        camera.position.set(view.from.x - origin.x, view.from.y, view.from.z - origin.z)
        camera.lookAt(view.to.x - origin.x, view.to.y, view.to.z - origin.z)
        if (view.fov && camera.fov !== view.fov) {
          camera.fov = view.fov
          camera.updateProjectionMatrix()
        }
      }
      const exploring = free() && !opening && !env.deserted && clock - chatting >= .25
      trails.update(dt,h,exploring,show.titled || !!story.caption || subtitleLeft > 0)
      const routeGoal = (free() && trails.goal()) || story.aim(h)
      const goal = road.redirect(routeGoal, h) || onward(h), away = routeGoal?.site
      if (!scene.active && !ring.active && !fighting) story.offer(road.prompt(h, away && away !== env.place?.id && byId.has(away) ? away : null))
      if (!scene.active && !ring.active && !fighting) story.offer(counter(h))
      if (exploring) {
        story.offer(village.prompt?.())
        story.offer(trails.prompt)
      }
      weigh()
      aim = ring.active ? played?.target ?? null : goal
      if (fighting && !scene.active) watching.update(dt, [hero(), ...(game.duel?.fighters ?? []).filter((f) => f.pos && f.standing).map((f) => f.pos)])
      // The melee owns its own fighters. During dialogue only speakers enter
      // the shot, and during a trial the judge keeps the field clear.
      for (const id of deployed.keys()) {
        const a = cast.get(id)
        if (a) a.unseen = !visiting.has(id) && !!(scene.active || fighting || dueling() || ring.active || road.moving)
      }
      village.update(dt, time, {
        hidden: env.deserted || ring.active || road.moving || !!fighting || dueling() || scene.active || clock - chatting < .25,
        quiet: show.titled || !!story.caption || subtitleLeft > 0 || !free(),
      })
      cast.animate(dt, time)
      const line = scene.update(dt)
      const own = line && env.leaf && !cast.get(line.speaker) ? residentOf(book.people[line.speaker]) : null
      if (own) own.focusYaw = Math.atan2(own.x - (h.x - origin.x), own.z - (h.z - origin.z))
      else if (speaking) delete speaking.person.focusYaw
      speaking = own ? { person: own, voice: line.voice } : null
      // Walking lines belong to the director, trial lines to the trial.
      // What a trial has somebody say during its duel stays the time to read it.
      if (greetings.length && free() && !show.titled && !story.caption && subtitleLeft <= 0 && clock > nextGreeting && clock - chatting > 0.5) {
        const reply = greetings.shift()
        subtitle(reply)
        nextGreeting = clock + subtitleLeft + 0.25
        const member = cast.get(reply.who)
        if (member) member.gesture = { name: 'salut', age: 0 }
      }
      if (fighting) (ring.active && subtitleLeft > 0 && (subtitleLeft -= dt) > 0) || show.caption(null)
      else if (story.caption) show.caption(story.caption)
      else if (subtitleLeft > 0 ? (subtitleLeft -= dt) <= 0 : !ring.active) show.caption(null)
      show.prompt(offered(), game.key?.() || 'C')
      const quest = goal?.quest && book.quests[goal.quest]
      show.goal((quest || goal?.title) && !scene.active && !ring.active && !fighting ? {
        title: goal.title ?? quest.title, text: goal.away ? 'Prends la route : ' + goal.name : goal.text,
        far: Number.isFinite(goal.x) && gap(goal, h) > 6 ? distance(gap(goal, h)) : '',
      } : null)
      draw(time, h, goal)
      // Never from a camp or a boat: the save would open in the middle of nowhere.
      if (!road.active && !ring.active && !fighting && h.grounded && clock - saved > 1) {
        saved = clock
        save.where = { x: h.x, z: h.z, yaw: h.yaw }
        const site = env.place
        if (site && !save.visited.includes(site.id) && gap(site, h) < 200) save.visited.push(site.id)
      }
      // Never over a face: the title waits for the end of the conversation.
      if (praise && clock - chatting > 0.6 && free()) {
        show.title(...praise)
        game.bell?.(784)
        praise = null
      }
      keeper.tick(dt)
    },
    // The game talked to, or fought, a character already in the world.
    // Called again on every frame of the conversation.
    meet(person) {
      chatting = clock
      acquaint(notebook.greet(person))
    },
    // From the notebook: go and find this person on foot, never by magic.
    seek,
    get sought() { return folk.sought },
    outcome(won, person) {
      if (!fighting) {
        const r = person?.character ? notebook.duel(person, won) : null
        if (r) acquaint(r.first)
        if (r?.gain) show.note('loot', (r.victory ? 'Première victoire contre ' : 'Victoire contre ') + person.name, r.gain.xp + ' points d’expérience · ' + r.gain.money + (r.gain.money > 1 ? ' ryôs' : ' ryô'))
        keeper.touch()
        return false
      }
      if (!combat.active) finish(won)
      return true
    },
    get fighting() { return !!fighting },
    shift(delta) {
      cast.shift(delta.x, delta.z, delta.y)
      combat.shift(delta.x, delta.z)
    },
    reward: (effects) => apply(save, effects),
    slot,
    flush: () => keeper.flush(),
    dispose() {
      keeper.flush()
      removeEventListener('pagehide', keeper.flush)
      document.removeEventListener('visibilitychange', away)
      env.sky = null
      env.thunder = false
      if (speaking) delete speaking.person.focusYaw
      ring.leave()
      road.clear()
      if (scene.active) scene.close()
      combat.dispose()
      for (const { person, dueling } of deployed.values()) person.dueling = dueling
      deployed.clear()
      diary.dispose()
      trails.dispose()
      village.clear()
      cast.clear()
      market.clear()
      lights.dispose()
      root.removeFromParent()
      show.state(false, false)
      document.body.classList.remove('inSaga', 'relayOpening')
      show.dispose()
    },
  }
  return api
}
