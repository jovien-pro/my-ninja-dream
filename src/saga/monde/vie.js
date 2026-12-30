import { V, clamp } from '../../geo.js'
import { language } from '../../i18n.js'
import { streetActivity } from '../../streetActivity.js'
import { phrasing } from './voice.js'
import { activity, courtyards, streetScene } from './scenesRue.js'
import { courtyardPrompt } from './quartier.js'
import keepers, { counters } from './keepers.js'
import { isOpen } from '../combat/shops.js'
import { handheld } from '../cast/figure.js'

const seller = new Map(Object.entries(keepers.people).map(([id, p]) => [p.name, id]))
const { hypot, abs, sin, cos } = Math
const gap = (p, q) => hypot(p.x - q.x, p.z - q.z)
const pair = (fr, en) => (language() === 'en' ? en : fr)
const lines = {
  balle: [
    ['À toi !', 'Catch!'],
    ['Encore plus haut !', 'Higher!'],
    ['Sans les mains, tu disais ?', 'No hands, you said?'],
  ],
  abri: [
    ['Vite, sous le toit !', 'Quick, under the eaves!'],
    ['On reprend après la pluie ?', 'Play again after the rain?'],
  ],
  dango: [
    ['Dango tout chauds !', 'Hot dango!'],
    ['Garde-m’en un !', 'Save one for me!'],
    ['Trois couleurs, trois parfums !', 'Three colours, three flavours!'],
  ],
  kata: [
    ['Plus haut, ta garde !', 'Keep your guard up!'],
    ['Encore une série !', 'One more set!'],
  ],
  pause: [
    ['Et la suite ?', 'And then?'],
    ['Elle a raté le dernier bateau !', 'She missed the last boat!'],
  ],
  veille: [
    ['La relève à la porte sud.', 'Relief at the south gate.'],
    ['Je prends le premier tour.', 'I’ll take first watch.'],
  ],
  table: [
    ['Une pause avant la route ?', 'A bite before you go?'],
    ['Le premier bol est servi !', 'First bowl is ready!'],
  ],
  atelier: [
    ['Une couture à refaire ?', 'Need a stitch?'],
    ['On répare sur place !', 'Repairs while you wait!'],
  ],
  marché: [
    ['La dernière livraison vient d’arriver !', 'Fresh delivery just in!'],
    ['Par ici, tout est frais !', 'This way, all fresh!'],
  ],
}
// A local reputation follows victories and acquaintances here. A rank travels.
export function reputation(save, site) {
  let known = 0,
    victories = 0
  for (const entry of Object.values(save.met))
    if (entry.site === site) {
      known++
      victories += +(entry.won > 0)
    }
  return { known, victories, grade: save.rank }
}
export function greeting(profile, weather, hour) {
  if (weather === 'rain') return pair('Abrite-toi, ça va tomber dru !', 'Get inside, it’s pouring!')
  if (weather === 'snow') return pair('Attention au verglas !', 'Watch for ice!')
  if (profile.grade === 4) return pair('Hokage ! Bonne route !', 'Safe travels, Hokage!')
  if (profile.victories >= 3) return pair('Quel duel, la dernière fois !', 'What a duel last time!')
  if (profile.known >= 5) return pair('Tout le quartier te connaît !', 'Everyone here knows you!')
  if (profile.grade >= 2)
    return profile.grade === 3
      ? pair('Mes respects, Jônin !', 'My respects, Jōnin!')
      : pair('Bonne mission, Chûnin !', 'Good luck, Chūnin!')
  if (hour === 2) return pair('Chut, les petits dorment.', 'Shh, the children are asleep.')
  if (hour === 1) return pair('Tu rentres avant la nuit ?', 'Back before dark?')
  return profile.grade === 1
    ? pair('Joli bandeau, Genin !', 'Nice headband, Genin!')
    : pair('Bon courage à l’Académie !', 'Good luck at the Academy!')
}

// Only neighbours moving towards one another can exchange a greeting. Both
// remain in their lane. The pose fades as they pass, even if the hero stops.
const lookAt = (a, b) => Math.atan2(a.x - b.x, a.z - b.z) - a.yaw
const wrap = (x) => Math.atan2(sin(x), cos(x))
export function crossing(people, hero) {
  const close = people.filter((a) => a.walker && !a.vendor && !a.character && a.available && !a.dueling && gap(a, hero) < 13)
  for (const [i, a] of close.entries())
    for (let j = i + 1; j < close.length; j++) {
      const b = close[j],
        d = gap(a, b)
      if (d < 2.8 || d > 4.3 || abs(a.y - b.y) > 1 || cos(a.yaw - b.yaw) > -0.45) continue
      if (abs(wrap(lookAt(a, b))) < 1.1 && abs(wrap(lookAt(b, a))) < 1.1) return [a, b]
    }
}

export function villageLife({ game, save, cast, height, filmed, root, subtitle, note, decide, keep, train }) {
  const conversations = { game, save, subtitle, note, decide, keep, train }
  const { env, celMat, camera } = game
  const streets = new Map(),
    actors = new WeakMap()
  const signals = { actors, pace: 1, wet: false }
  streetActivity.set(celMat, signals)
  const hud = document.getElementById('hud')
  const marker = root.querySelector('.sagaMark')
  const bubble = document.createElement('div')
  bubble.className = 'sagaVoix'
  bubble.hidden = true
  root.prepend(bubble)
  const point = V(),
    history = new Map(),
    profile = { known: 0, victories: 0, grade: 0 }
  let friends = null,
    nextCrossing = 3
  let clock = 0,
    line = null,
    until = 0,
    scan = 0,
    nextProfile = 0,
    site,
    wet = false
  const anchor = (who) => who.p ?? who
  function visible(who) {
    if (who?.body?.root) return !!who.body.root.visible && who.body.root.parent?.visible && !who.unseen && !who.aside
    return !!who?.available && !who.dueling
  }
  function project(who) {
    const p = anchor(who)
    point.set(p.x, p.y + (who.body?.eye ?? (who.scale ?? 1) * 1.6) + 0.46, p.z).project(camera)
    // Keep the frame clear for the objective, controls and interaction prompts.
    if (point.z < 0 || point.z > 1 || abs(point.x) > (camera.aspect < 1 ? 0.52 : 0.73) || point.y > 0.59 || point.y < -0.36)
      return false
    const px = ((point.x + 1) * innerWidth) / 2,
      py = ((1 - point.y) * innerHeight) / 2
    const width = Math.min(132, innerWidth * 0.19)
    if (px < width + 8 || px > innerWidth - width - 8 || py < 92) return false
    if (px - width < Math.min(370, innerWidth * 0.42) && py < Math.min(244, innerHeight * 0.44)) return false
    if (px + width > innerWidth - 192 && py < 127) return false
    // Do not lay a remark over the orange objective or its distance.
    if (marker && !marker.hidden) {
      const xy = marker.style.transform.match(/[-\d.]+(?=px)/g)
      if (xy && abs(px - Number(xy[0])) < width + 24 && abs(py - Number(xy[1])) < 66) return false
    }
    return true
  }
  // One short line at a time. Neither taps, interaction targets, the dialogue
  // cursor nor the quest subtitle are touched by a passing remark.
  function candidate(hero, weather) {
    let pick = null,
      cost = Infinity
    const offer = (who, topic, key, bonus = 0) => {
      const p = anchor(who)
      if (!visible(who) || abs(p.y - hero.y) > 2 || !project(who)) return
      const d = gap(hero, p),
        old = history.get(key)
      if (d < 1.6 || d > 10 || d - bonus >= cost || (old && clock - old.at < 19) || !filmed(p)) return
      pick = { who, topic, key, index: old ? old.index + 1 : 0 }
      cost = d - bonus
    }
    for (const c of counters)
      if (c.site === site && isOpen(save, c.shop) && hypot(hero.x + env.origin.x - c.x, hero.z + env.origin.z - c.z) < 10) {
        const a = seller.has(c.shop.keeper) && cast.get(seller.get(c.shop.keeper))
        if (a) offer(a, c.shop.craft ? 'atelier' : 'table', c.shop.id, 5)
      }
    for (const [yard, s] of streets)
      if (s.root.visible) {
        const index = (history.get(yard)?.index ?? -1) + 1
        offer(s.players[index % 2], s.act, yard, s.act === 'dango' ? 3.4 : 2.4)
      }
    for (const who of env.people ?? []) {
      if ((!who.walker && !who.vendor) || who.character || !who.available || who.dueling || gap(who, hero) > 6) continue
      const ahead = (who.x - hero.x) * sin(who.yaw) + (who.z - hero.z) * cos(who.yaw)
      if (ahead < 0.43) continue
      offer(
        who,
        who.vendor ? 'marché' : 'salut',
        who.vendor ? 'stand' + who.id : 'salut',
        who.vendor ? 5 : profile.grade >= 2 || profile.known >= 5 ? 3 : 0,
      )
    }
    if (!pick) return null
    const { topic, index, key } = pick,
      text = topic === 'salut' ? greeting(profile, weather, save.hour) : pair(...lines[topic][index % lines[topic].length])
    history.set(key, { at: clock, index })
    const words = phrasing(text, 1.05)
    return {
      ...pick,
      text,
      words,
      start: clock,
      hero: ['salut', 'dango', 'marché', 'atelier', 'table'].includes(topic),
      duration: clamp(words.duration + 0.53, 1.7, 3.15),
    }
  }
  function passBy(hero, muted) {
    if (friends) {
      const { people, at } = friends,
        age = clock - at
      if (muted || age > 1.92 || people.some((p) => !visible(p) || gap(p, hero) > 17)) {
        for (const who of people) actors.delete(who)
        friends = null
        return
      }
      for (const [i, who] of people.entries()) {
        const elapsed = age - i * 0.32,
          look = wrap(lookAt(who, people[1 - i]))
        const glance = clamp(look, -1, 1) * clamp((1.91 - age) * 2.1)
        actors.set(who, { glance, mood: 'joie', gesture: elapsed >= 0 ? { name: 'salut', age: elapsed } : null })
      }
    } else if (!muted && clock >= nextCrossing) {
      const people = crossing(env.people ?? [], hero)
      if (people) friends = { people, at: clock }
      nextCrossing = clock + (people ? 6.2 : 0.49)
    }
  }
  function silence() {
    if (line) actors.delete(line.who)
    line = null
    bubble.hidden = true
  }
  return {
    prompt() {
      const offer = courtyardPrompt(streets, conversations)
      return offer && { ...offer, run: () => {
        silence()
        until = clock + 4
        offer.run()
      } }
    },
    update(dt, time, { hidden, quiet }) {
      clock += dt
      const hero = game.hero().p,
        weather = env.sky ?? env.region?.biome
      const town = env.leaf ? 'konoha' : env.place?.id
      wet = weather === 'rain' || weather === 'snow'
      if (town !== site || clock >= nextProfile) {
        if (town !== site) {
          silence()
          history.clear()
        }
        site = town
        nextProfile = clock + 2
        Object.assign(profile, reputation(save, site))
      }
      signals.wet = !hidden && wet
      const pace = hidden ? 1 : wet ? (env.thunder ? 1.67 : 1.36) : save.hour === 2 ? 0.86 : save.hour === 1 ? 1.09 : 1
      signals.pace += (pace - signals.pace) * (1 - Math.exp(-dt * 2))
      const playing = streets.get(courtyards[0])?.playing
      const muted = hidden || quiet || hud?.hidden || !town || playing
      passBy(hero, muted || wet || !!line)
      if (muted || (line && (!visible(line.who) || clock - line.start > line.duration || gap(anchor(line.who), hero) > 12)))
        silence()
      if (line) {
        const age = clock - line.start
        line.voice = line.words.at(age)
        line.mood = wet ? 'doute' : 'joie'
        line.gesture = { name: line.hero ? 'salut' : 'parle', age }
        actors.set(line.who, line)
      }
      const limit = handheld() ? 16 : 23
      for (const yard of courtyards) {
        const d = !env.leaf ? Infinity : gap(yard.pair[0], hero)
        let s = streets.get(yard)
        if (d > limit + 6) {
          if (s) {
            s.clear()
            streets.delete(yard)
          }
          continue
        }
        const act = activity(yard.kind, save.hour, wet)
        if (!s && !hidden && d < limit && act !== 'home') {
          s = streetScene(yard, game, height)
          streets.set(yard, s)
        }
        if (!s) continue
        s.act = act
        if (hidden || d > limit + 1) {
          s.leave()
          s.root.visible = false
        } else s.update(time, d, act, hero, line)
      }
      if (!muted && !line && !friends && clock >= until && clock >= scan) {
        scan = clock + 0.38
        line = candidate(hero, weather)
        if (line) {
          bubble.textContent = line.text
          until = clock + line.duration + 4.4
        }
      }
      if (line) {
        bubble.hidden = !project(line.who) || !visible(line.who)
        if (!bubble.hidden) {
          bubble.style.left = 50 + 50 * point.x + '%'
          bubble.style.top = 50 - 50 * point.y + '%'
          bubble.style.opacity = clamp(Math.min(clock - line.start, line.duration + line.start - clock) * 5)
        }
      }
    },
    clear() {
      silence()
      streetActivity.delete(celMat)
      bubble.remove()
      for (const s of streets.values()) s.clear()
      streets.clear()
    },
  }
}
