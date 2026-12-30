import { reading, temperament } from './temperament.js'
import { deck } from './village.js'

// A resident's place points to the nearest fast-travel destination.
// label is the cartographic callout, in the same x,z coordinates as the map.
export const residents = [
  {
    id: 1,
    name: 'Sakura Haruno',
    character: 'sakura',
    role: 'Ninja médecin',
    x: 3.45,
    z: 22.8,
    yaw: 2.2,
    kind: 4,
    place: 1,
    label: [46, 38],
    lines: [
      'Tu vois les pétales sur l’eau ? Essaie d’en soulever un avec ton chakra sans faire de vagues.',
      'Pour soigner, il faut doser son chakra au millimètre. Pour briser ce pont ? Un seul coup suffit.',
    ],
  },
  {
    id: 2,
    name: 'Isao',
    role: 'Maître shinobi',
    x: 1.65,
    z: -31.25,
    yaw: 2.79,
    kind: 0,
    place: 3,
    label: [53, -42],
    lines: [
      'Mon maître frappait ces marches de son bâton. Au dernier coup, il fallait être sur le toit.',
      'Tu veux essayer ? Concentre ton chakra dans tes pieds et cours droit sur le mur.',
    ],
  },
  {
    id: 3,
    name: 'Sasuke Uchiwa',
    character: 'sasuke',
    role: 'Clan Uchiwa',
    x: -59.6,
    z: -21.5,
    yaw: 4.08,
    kind: 8,
    place: 4,
    label: [-46, -52],
    lines: [
      'Cinq cibles. Tu regardes déjà celle du milieu. Ton adversaire le saurait aussi.',
      'Essaie le Rasengan. Dès que l’orbe part, tes yeux doivent être sur la cible suivante.',
    ],
  },
  {
    id: 4,
    name: 'Genjirô',
    role: 'Garde de la porte',
    x: 4.12,
    z: 130.3,
    yaw: 0.68,
    kind: 0,
    place: 5,
    label: [53, 117],
    lines: [
      'Chaque entaille sur ma lance marque le retour d’une équipe partie en mission.',
      'Tu vois la plus profonde ? Quarante nuits à les attendre. Ils sont tous rentrés.',
    ],
  },
  {
    id: 5,
    name: 'Naruto Uzumaki',
    character: 'naruto',
    role: 'Équipe 7',
    x: -3.38,
    z: 4.25,
    yaw: 4.05,
    kind: 4,
    place: 2,
    label: [-46, 15],
    lines: [
      'Hé ! Tu sais pourquoi je viens chez Ichiraku sans mes clones ? Ils commandent tous un bol double !',
      'Un jour, ma tête sera là-haut, sur la falaise. D’ici, j’aurai la meilleure vue pour la regarder.',
    ],
  },
  {
    id: 6,
    name: 'Tokuha',
    role: 'Veilleur du sanctuaire',
    x: -2.2,
    z: 179.6,
    yaw: 5.72,
    kind: 8,
    place: 7,
    label: [-53, 173],
    lines: [
      'À chaque perle de ce chapelet, je prononce le nom de quelqu’un qui veille sur Konoha.',
      'La plus usée ? Celle du garde de la grande porte. On a commencé notre veille le même soir.',
    ],
  },
].map((person) => ({ ...person, y: deck(person.z - 24) }))

// Keep dialogue controls in the HUD so the interface toggle hides them too.
export function conversations() {
  const panel = document.getElementById('encounter')
  const challenge = document.getElementById('challenge')
  const name = document.getElementById('speaker')
  const role = document.getElementById('speakerRole')
  const text = document.getElementById('speech')
  const action = document.getElementById('talkAction')
  const hud = document.getElementById('hud')
  const menu = document.getElementById('menu')
  let nearby = null
  let line = -1,
    elapsed = 0,
    delivery = []

  function clear() {
    nearby = null
    line = -1
    if (!panel.hidden) hud.classList.remove('meeting', 'talking')
    panel.hidden = challenge.hidden = true
  }
  function show() {
    // Animate the visible line with short vowel openings and punctuation rests.
    elapsed = 0
    delivery = []
    nearby.lineIndex = line
    nearby.elapsed = 0
    // Time grouped vowels, closed-lip stops and rests from the actual
    // phrase. These are animation cues, not a prerecorded audio track.
    let cursor = 0.071,
      index = 0
    const profile = temperament(nearby.character)
    const pace = profile ? 1 / (.48 + .52 * profile.tempo) : .92 + .05 * (nearby.id % 5)
    const words = (nearby.lines[line] || '').toLowerCase().match(/[a-zà-ÿœ]+|[.,?!…]/g) || []
    for (const word of words) {
      if (/[.,?!…]/.test(word)) {
        cursor += word === ',' ? 0.15 : 0.286
        continue
      }
      const vowels = [...word.matchAll(/[aeiouyéèàâîêôùœëû]+/g)]
      for (const vowel of vowels) {
        const wide = /[aàâèê]/.test(vowel[0])
        const round = /[ouôùœû]/.test(vowel[0])
        const release = /[mbp]/.test(word[vowel.index - 1] || '')
        const stress = index % 4 === 0 || (word.length > 5 && vowel === vowels.at(-1))
        const length =
          (0.128 + 0.038 * Number(wide) + 0.024 * Number(stress) + 0.024 * (vowel[0].length - 1)) * pace
        if (release) cursor += 0.041
        delivery.push({
          start: cursor,
          length,
          round,
          stress,
          gain: (wide ? 0.91 : round ? 0.711 : 0.602) * (stress ? 1 : 0.86),
        })
        cursor += length * 0.898
        index++
      }
      cursor += 0.039
    }
    name.textContent = nearby.name
    role.textContent = line < 0 ? '' : nearby.role
    text.textContent = nearby.lines[line] || ''
    action.textContent = line < 0 ? 'Parler' : line === nearby.lines.length - 1 ? 'Fermer' : 'Suite'
    panel.classList.toggle('speaking', line >= 0)
    hud.classList.add('meeting')
    hud.classList.toggle('talking', line >= 0)
    challenge.setAttribute('aria-label', 'Défier ' + nearby.name + ' en duel')
    panel.hidden = challenge.hidden = false
  }
  function update(p, grounded = true, people = [], yaw = 0, local = true, guests = []) {
    if (!menu.hidden) return
    if (line >= 0 && grounded) return
    let next =
      grounded &&
      local &&
      residents.find((r) => !r.dueling && Math.abs(p.y - r.y) < 0.62 && (p.x - r.x) ** 2 + (p.z - r.z) ** 2 < 9)
    if (grounded && guests.length) {
      // Only compete with a resident when the visitor is closer to the player.
      let best = next ? Math.hypot(p.x - next.x, p.z - next.z) : Infinity
      for (const guest of guests) {
        if (guest.dueling || Math.abs(p.y - guest.y) > 0.82) continue
        const d = Math.hypot(p.x - guest.x, p.z - guest.z)
        if (d > Math.max(2.74, guest.distance + 0.58) || d >= best) continue
        next = guest
        best = d
      }
    }
    // Keep an individual selected while paths cross, and give the named
    // residents priority at their usual meeting places.
    if (grounded && !next) {
      let best = Infinity
      for (const npc of people) {
        if (!npc.available || Math.abs(npc.y - p.y) > (npc.vendor ? 1.3 : 0.73)) continue
        const dx = npc.x - p.x,
          dz = npc.z - p.z,
          dist = Math.hypot(dx, dz)
        const ahead = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / (dist + 0.001)
        // The player stands beyond the counter to talk to a vendor.
        if (dist > (npc.vendor ? 3.8 : 2.86) || ahead < (npc.vendor ? 0 : -0.31)) continue
        const score = dist - 0.83 * ahead - (npc === nearby ? 0.42 : 0)
        if (score < best) {
          best = score
          next = npc
        }
      }
    }
    if (!next) {
      if (nearby) clear()
    } else if (next !== nearby) {
      nearby = next
      line = -1
      show()
    }
  }
  function talk() {
    if (!nearby || (hud.hidden && line < 0) || !menu.hidden) return false
    if (++line === nearby.lines.length) line = -1
    show()
    return true
  }
  panel.onclick = () => {
    talk()
    panel.blur()
  }
  return {
    update,
    talk,
    clear,
    expression(dt) {
      if (line < 0) return null
      nearby.elapsed = elapsed += dt
      const voice = { open: 0, round: 0, beat: 0, question: nearby.lines[line].includes('?') }
      const tone = reading(nearby.character,line)
      if (tone) {
        voice.mood = tone === 'rire' ? 'joie' : tone
        // Let the last words land before the eyes close in amusement.
        const last = delivery.at(-1)
        if (tone === 'rire' && last) voice.laughAge = Math.max(0,elapsed-last.start-last.length+.19)
      }
      for (const cue of delivery) {
        const t = (elapsed - cue.start) / cue.length
        if (t < -0.54) break
        if (t > 1.82) continue
        if (cue.stress) voice.beat = Math.max(voice.beat, Math.max(0, 1 - Math.abs(t - 0.45) * 0.87) ** 2)
        if (t <= 0 || t >= 1) continue
        const openness = Math.sin(t * Math.PI) ** 0.82
        voice.open = Math.max(voice.open, openness * cue.gain)
        if (cue.round) voice.round = Math.max(voice.round, openness)
      }
      return voice
    },
    get nearby() {
      return nearby
    },
    get speaking() {
      return line >= 0 ? nearby : null
    },
  }
}
