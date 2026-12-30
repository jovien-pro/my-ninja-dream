import * as T from 'three'
import { Batch, WOOD, LIGHT, sin, cos } from '../../geo.js'
import { wayside } from '../../wayfarer.js'
import { byId, lands } from '../../geography.js'
import { locate, gap } from '../places.js'
import { camp, detours, gateway, halts, known, named, route } from './routes.js'

export const station = (site) => locate(site === 'konoha' ? { site, x: -3.9, z: 121, r: 3.4, name: 'Attelage de Rokuro' } : { site, x: 3.4, z: 70, r: 3.4, name: 'Relais des voyageurs' })
export const far = 2500

// The road between two towns. The travellers stop for the night on the real
// road, talk, and leave when the player decides to, or get off on the way.
//   w: { game, save, book, actors, origin, hero(), floor(x, z, y), go(x, z, yaw, hour), screen,
//        fade(on), roadTalk(), converse(id, done), decide(question, options, need, done), companions(),
//        markers()        those of the story
//        unknown(site)    how many faces are left to meet there
//        inhabited(site)  whether somebody of the roster lives there
//        wanted()         the place of the person being followed, or null }
export function journeys(w) {
  let trip = null, stop = null, parked = null
  const wait = (s) => new Promise((done) => (trip.timer = { left: s, done }))
  // Where the carriages stop: Konoha, every town, every landmark where somebody
  // lives, and any other one the hero has been to, so that nobody stays there.
  const served = (site) => !!site && (site.kind !== 'landmark' || w.save.visited.includes(site.id) || w.inhabited(site.id))
  const strangers = (n) => (n ? ' (' + n + (n > 1 ? ' visages inconnus)' : ' visage inconnu)') : '')

  // Things set down beside the road, in world metres.
  function belongings() {
    const root = new T.Group(), mat = w.game.celMat
    w.game.scene.add(root)
    return {
      mat,
      put(mesh, p, yaw) {
        mesh.position.set(p.x, p.y, p.z)
        mesh.rotation.y = yaw
        root.add(mesh)
        return mesh
      },
      prop(type, p, yaw) { return this.put(new T.Mesh(wayside(type, mat), mat), p, yaw) },
      follow: () => root.position.set(-w.origin.x, 0, -w.origin.z),
      clear() {
        root.traverse((o) => o.isMesh && o.geometry.dispose())
        root.removeFromParent()
      },
    }
  }
  function build(at) {
    const things = belongings(), { mat, put } = things, sn = sin(at.yaw), cs = cos(at.yaw), lent = []
    const spot = (ahead, side) => {
      const x = at.x - ahead * sn + side * cs, z = at.z - ahead * cs - side * sn
      return { x, z, y: w.floor(x, z, 80) }
    }
    const fireAt = spot(4.2, 2.6), cartAt = spot(6.6, -2.4), tentAt = spot(7.6, 4.8)
    things.prop('cart', cartAt, at.yaw + 0.5)
    things.prop('tent', tentAt, at.yaw - 0.7)
    const logs = new Batch()
    for (let i = 0; i < 5; i++) logs.place(0, 0.09, 0, [1.25, i * 1.257, 0], () => logs.box(0, 0.16, 0, 0.07, 0.52, 0.07, 0x5c3524, 0.012, WOOD))
    put(logs.mesh(new T.Group(), mat), fireAt, 0)
    const flame = new Batch()
    flame.ball(0, 0.26, 0, 0.13, 0.26, 0.13, 0xff9a35, LIGHT, 8)
    flame.ball(0.05, 0.19, 0.03, 0.08, 0.16, 0.08, 0xffd56a, LIGHT, 8)
    const fire = put(flame.mesh(new T.Group(), mat), fireAt, 0)
    return {
      cartAt,
      seat(who, i) {
        const a = -0.9 + i * 0.85 + at.yaw, x = fireAt.x + 1.55 * sin(a), z = fireAt.z + 1.55 * cos(a)
        const actor = w.actors.borrow(who, { x, z, yaw: Math.atan2(x - fireAt.x, z - fireAt.z) })
        lent.push(actor)
      },
      update(time) {
        things.follow()
        fire.scale.set(1 + 0.07 * sin(time * 9), 1 + 0.16 * sin(time * 12.7) + 0.08 * sin(time * 23), 1 + 0.07 * cos(time * 10))
        fire.rotation.y = time * 1.7
      },
      clear() {
        for (const a of lent) a.clear()
        things.clear()
      },
    }
  }
  // On a landmark the carriage waits beside the relay, turned to the road, as
  // long as the hero is there. The towns have relays of their own.
  function park() {
    const site = w.game.env.place, id = site?.kind === 'landmark' && served(site) ? site.id : null
    if (id !== (parked?.id ?? null)) {
      parked?.clear()
      parked = id && { id, ...belongings() }
      if (parked) {
        const at = station(id), x = at.x + 2.5, z = at.z + 1
        parked.prop('cart', { x, z, y: w.floor(x, z, 80) }, Math.PI + 0.3)
      }
    }
    parked?.follow()
  }
  const speakers = (id) => [...new Set(Object.values(w.book.talks[id]?.nodes || {}).flatMap((n) => (n.say || []).map((l) => l[0])))].filter((p) => p !== 'hero' && w.book.people[p])

  async function travel(to) {
    const from = w.game.env.place?.id, path = route(from, to)
    if (!path) return
    const site = camp(path)
    trip = { to, path }
    w.fade(true)
    await wait(0.9)
    const sea = path.mode === 'bateau'
    if (site) {
      const evening = w.save.hour === 2 ? 2 : 1
      w.go(site.x, site.z, site.yaw, evening)
      stop = build(site)
      const talk = w.roadTalk(), company = w.companions()
      // Told once it is over: a game closed by the fire keeps it for another night.
      w.save.told = w.save.told.filter((id) => id !== talk)
      const guests = talk ? speakers(talk).filter((p) => !company.includes(p)).slice(0, 4) : []
      guests.forEach((p, i) => stop.seat(p, i))
      trip.stage = 'camp'
      await wait(0.5)
      w.fade(false)
      w.screen.title(named(to, 'En route vers'), sea ? 'Dernière halte avant la mer' : 'Halte pour la nuit', named(site.from, 'Tu laisses') + ' derrière toi', 3.4)
      // Nobody speaks under the title: it covers the faces. Without a talk, the road is open at once.
      await wait(talk ? 3.5 : 0.8)
      if (talk) {
        await new Promise((done) => w.converse(talk, done))
        w.save.told.push(talk)
      }
      trip.stage = 'ready'
      if (w.save.rank >= 1) w.layover?.()
    } else await arrive(to)
  }
  async function arrive(id, off = false) {
    trip.stage = 'moving'
    w.fade(true)
    await wait(0.9)
    stop?.clear()
    stop = null
    const place = byId.get(id), at = station(id), hour = (w.save.hour + 1) % 3
    if (!off && trip.path.mode === 'bateau') {
      w.screen.title('Traversée', 'Le vent tient jusqu’au matin', '', 2.6)
      await wait(2.6)
    }
    w.go(at.x, at.z + 3, 0, hour)
    if (!w.save.visited.includes(id)) w.save.visited.push(id)
    await wait(0.4)
    w.fade(false)
    w.screen.title(lands.find((l) => l.id === place.country).name, place.name, ['Le jour se lève', 'Le soir tombe', 'La nuit est calme'][hour], 4.2)
    trip = null
  }
  // Where the story waits, then the trail of the person being followed, then the towns
  // where a chapter begins, the places with unknown faces and the rest, the closest first.
  function destinations(goal) {
    const here = w.game.env.place, markers = w.markers(), wanted = w.wanted(), trail = wanted && (gateway(wanted, w.save, markers) ?? wanted)
    const calls = new Set(markers.filter((m) => m.offer && m.kind === 'main').map((m) => m.site))
    const others = [...byId.values()].filter((s) => known(w.save, s.id, markers)).map((s) => ({ id: s.id, called: calls.has(s.id), blank: !w.unknown(s.id), away: gap(s, here) }))
      .sort((a, b) => b.called - a.called || a.blank - b.blank || a.away - b.away)
    const why = (id) => (id === goal ? ', où l’on t’attend' : id === wanted ? ', où mène ta piste' : id === trail ? ', où commence ta piste' : calls.has(id) ? ', où l’on a besoin de toi' : '')
    return [...new Set([goal, trail, ...others.map((o) => o.id)])].filter((id) => id && id !== here.id)
      .map((id) => ({ value: id, text: byId.get(id).name + why(id) + strangers(w.unknown(id)) }))
  }
  // Six answers a page at most. The last page leads back to the first.
  function depart(goal, from = 0) {
    const list = destinations(goal), next = from + 4 < list.length ? from + 4 : 0
    const options = [...list.slice(from, from + 4), { value: 'more', text: 'Voir les autres destinations.' }, { value: null, text: 'Rester encore un peu.' }]
    w.decide('Où va-t-on ?', options, 1, ([to]) => (to === 'more' ? depart(goal, next) : to && travel(to)))
  }
  function resume() {
    const { path, to } = trip, markers = w.markers(), off = halts(path, w.unknown).slice(0, 3)
    const [aside] = detours(path, w.unknown, (id) => known(w.save, id, markers))
    const options = [{ value: to, text: 'Continuer jusqu’' + named(to, 'à') + '.' }]
      .concat(off.map((h) => ({ value: h.id, text: 'Descendre ' + named(h.id, 'à') + strangers(h.faces) + '.' })))
    if (aside) options.push({ value: aside.id, text: named(aside.id, 'Faire un détour par') + strangers(aside.faces) + '.' })
    options.push({ value: null, text: 'Rester près du feu.' })
    w.decide('L’attelage est prêt.', options, 1, ([id]) => id && arrive(id, id !== to))
  }
  return {
    get active() { return !!trip },
    // Leaves at once, from a map. False when no road leads there.
    ride(to) {
      const from = w.game.env.place?.id
      if (trip || !from || from === to || !route(from, to)) return false
      travel(to)
      return true
    },
    get moving() { return !!trip && trip.stage !== 'ready' && trip.stage !== 'camp' },
    update(dt, time) {
      stop?.update(time)
      park()
      const timer = trip?.timer
      if (timer && (timer.left -= dt) <= 0) {
        trip.timer = null
        timer.done()
      }
    },
    // The action offered here, if any. range: how far its cart or its relay is.
    // `call`: the story waits elsewhere. `firm`: the coachman's small talk gives way,
    // to the road the story asks for or to whoever stands right at the cart.
    prompt(hero, goal) {
      if (trip) {
        const range = trip.stage === 'ready' ? gap(hero, stop.cartAt) : Infinity
        return range < 4 ? { verb: 'Reprendre la route', name: byId.get(trip.to).name, range, firm: true, call: true, run: resume } : null
      }
      const site = w.game.env.place
      if (!served(site)) return null
      const range = gap(hero, station(site.id)), verb = site.kind === 'landmark' ? 'Reprendre la route' : 'Prendre la route'
      if (range > 3.6) return null
      if (w.save.rank < 1) return { verb, name: 'Réservé aux ninjas gradés', range, run: () => w.screen.note('side', 'Pas encore', 'Genjirô ne laisse pas sortir un aspirant.') }
      return { verb, name: goal ? byId.get(goal).name : 'Choisir une destination', range, firm: !!goal || range < 1.6, call: !!goal, run: () => depart(goal) }
    },
    // Sends the compass to the relay when the goal is in another country.
    redirect(target, hero) {
      if (trip) return stop && trip.stage === 'ready' ? { x: stop.cartAt.x, z: stop.cartAt.z, name: 'Attelage' } : null
      const site = w.game.env.place
      if (!target || !Number.isFinite(target.x) || gap(target, hero) < far || !served(site) || target.site === site.id) return target
      const at = station(site.id)
      return { ...at, name: at.name, text: target.text, quest: target.quest, away: target.site }
    },
    clear() {
      stop?.clear()
      parked?.clear()
      stop = trip = parked = null
    },
  }
}
