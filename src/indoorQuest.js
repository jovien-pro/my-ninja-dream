import { t } from './i18n.js'
import { roomRoute } from './questRooms.js'
import { roomRelics } from './roomRelics.js'

// The map loads the same address for a mission and an ordinary walk-in visit.
const locations = {
  mudra: ['academy', 'Académie ninja'],
  scrolls: ['academy', 'Académie ninja'],
  master: ['dojo', 'Stade des épreuves'],
  code: ['garden', 'Sanctuaire du sentier'],
  dispatch: ['clinic', 'Hôpital de Konoha'],
  council: ['office', 'Bureau du Hokage'],
  oath: ['office', 'Bureau du Hokage'],
}
const positions = {
  clinic: { kaede: [-1.17, -1.15], rino: [-2.02, 2.4], takeru: [2.04, 1.11] },
  office: { kaede: [1.73, -3.72], rino: [-2.38, 1.52], takeru: [2.86, 1.08] },
  dojo: { kaede: [-1.89, -1.7], rino: [-2.63, 1.38], takeru: [2.52, 1.46] },
}
const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z, p.y - q.y)
const setText = (node, text) => {
  if (node.textContent !== t(text)) node.textContent = text
}

// Replace the everyday copy on readable props just for this visit.
const notes = {
  mudra: [
    [
      'Cahier',
      'Cahier de Nao',
      'Si je manque l’appel, frappe trois fois sous le pupitre. La clochette est coincée dans le bois.',
    ],
    [
      'Leçon',
      'Dans la marge du registre',
      'À chaque rentrée on recopie les noms. Cette année, entre la sixième et la septième ligne, quelqu’un a gratté le papier.',
    ],
  ],
  scrolls: [
    [
      'Cahier',
      'Brouillon de Rinô',
      'J’ai fait une colonne par équipe. À la deuxième contradiction, je raye la colonne entière. Ça va bien plus vite.',
    ],
    [
      'Carnet',
      'Note d’Isao',
      'J’ai mis deux dépositions dans chaque rouleau. Sur les quatre, il y a un mensonge. Une seule équipe s’en tire avec une seule contradiction.',
    ],
  ],
  dispatch: [
    [
      'Registre',
      'Le dernier bac',
      'La corde du bac a lâché. Héron vient de demander quatre gilets de sauvetage et deux trousses de soins pour la rive.',
    ],
    [
      'Manuscrit',
      'Relève de nuit',
      'Loutre a suivi la trace d’une petite sandale vers le bois. La boue était fraîche au premier virage.',
    ],
  ],
  council: [
    [
      'Rapport',
      'Le vote des capitaines',
      'Deux unités attendent devant la tour. Une troisième vient de nous rendre ses brassards pour aller chercher les habitants de la vallée.',
    ],
  ],
  oath: [
    [
      'Rapport',
      'Le registre de demain',
      'La première page porte un seul nom, de la main d’Isao. Nao, chargé de l’appel à l’Académie.',
    ],
  ],
}
function missionNotes(visit, type) {
  for (const [name, title, text] of notes[type] || []) {
    const item = visit.items.find((o) => o.type === 'read' && o.name === name)
    if (item) Object.assign(item, { title, text })
  }
}

function guidance(book) {
  const panel = document.createElement('button')
  panel.id = 'questCompass'
  panel.type = 'button'
  panel.innerHTML = '<i aria-hidden="true">↑</i><div><b></b><small></small></div>'
  panel.title = 'Ouvrir le journal'
  panel.onclick = book
  document.getElementById('roomHud').append(panel)
  const [arrow, text] = panel.children
  const map = document.querySelector('#roomPlan svg')
  const gold = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  gold.setAttribute('d', 'M0 -1.23L.95 0L0 1.23L-.95 0Z')
  gold.setAttribute('fill', '#ffc252')
  gold.setAttribute('stroke', '#571e10')
  gold.setAttribute('stroke-width', '.26')
  return {
    show(visit, point, goal, step, count) {
      const p = visit.sim.p
      const angle = Math.atan2(point.x - p.x, p.z - point.z) + visit.yaw
      arrow.style.transform = 'rotate(' + angle + 'rad)'
      const number = count > 1 ? step + 1 + '/' + count + '   ' : ''
      setText(text.firstChild, number + goal.label)
      setText(text.lastChild, point.tip)
      if (!gold.parentNode) map.append(gold)
      gold.setAttribute('transform', 'translate(' + point.x + ' ' + point.z + ')')
    },
    clear() {
      panel.remove()
      gold.remove()
    },
  }
}

function waypoints(goal, type) {
  const tips = [
    'Reviens dans le hall par la grande ouverture.',
    'Rejoins l’escalier au bout du hall.',
    'Monte au premier étage.',
    'Continue jusqu’au palier.',
    type === 'dispatch' ? 'Sur le palier, cherche les archives.' : 'Sur le palier, cherche le cabinet.',
  ]
  const path = (goal.via || []).map(([x, y, z], i) => ({ x, y, z, tip: tips[i] }))
  path.push(
    goal.via
      ? { ...goal, tip: type === 'dispatch' ? 'Entre dans les archives.' : 'Entre dans le cabinet de travail.' }
      : goal,
  )
  return path
}

// Retain the evidence when the player steps outside. Everything graphical belongs
// to this visit and must be detached before the indoor scene is disposed.
export function buildingQuest(game, party, type, book, finish) {
  const address = locations[type]
  if (!address) return
  const [kind, name] = address
  const door = game.env.doors.find((d) => d.name === name && d.kind === kind)
  if (!door) throw Error('Porte de mission introuvable · ' + name)
  const target = { name, x: door.x + game.env.origin.x, z: door.z + game.env.origin.z }
  let step = 0,
    session
  function leave() {
    if (!session) return
    session.guide?.clear()
    session.props?.clear()
    session.friends?.clear()
    session = null
  }
  function enter(visit) {
    if (!visit || visit.door.seed !== door.seed || visit.door.kind !== kind || visit.door.name !== name) return
    const route = roomRoute(type, visit.plan)
    missionNotes(visit, type)
    const props = roomRelics(visit.scene, route)
    const guide = guidance(book)
    const friends = positions[kind] && party.meeting(visit, positions[kind])
    if (visit.host) {
      visit.host.lines =
        type === 'dispatch'
          ? [
              'La première vague a balayé le bas du marché. On manque de bras, pas de lits.',
              'Les équipes de garde sont inscrites dans le registre des archives au premier étage.',
            ]
          : type === 'master'
            ? [
                'Le public ne voit que la piste. Le maître t’attend sous les lanternes.',
                'Entre dans le cercle. Alterne tes coups, Isao repère les répétitions.',
              ]
            : type === 'scrolls'
              ? [
                  'Chaque rouleau porte deux dépositions. Tu trouveras le second au cabinet de travail.',
                  'Prends l’escalier dans le hall et compare les deux versions.',
                ]
              : [
                  'Une cloche par élève. J’en compte une de trop, chaque matin.',
                  'Le dernier pupitre est vide depuis des années.',
                ]
    }
    session = { visit, route, props, guide, friends, path: waypoints(route[step], type) }
    guide.show(visit, session.path[0], route[step], step, route.length)
    props.update(step, visit.time, visit.sim.p)
    friends?.update(0.016, visit.time)
  }
  function update(dt) {
    if (!session?.guide) return
    const { visit, route, props, guide, friends } = session
    const {
      time,
      sim: { p },
    } = visit
    friends?.update(dt, time)
    if (visit.actions?.busy || visit.line >= 0) {
      props.update(step, time, p)
      return
    }
    if (distance(p, route[step]) <= 1.12) {
      game.bell(step ? 784 : 659)
      if (++step === route.length) {
        guide.clear()
        props.clear()
        // Keep the team in the room while reading a report or giving orders.
        session.guide = session.props = null
        return finish()
      }
      session.path = waypoints(route[step], type)
    }
    const path = session.path
    // A long stride can skip a waypoint on the stairs. Allow either landing.
    while (path.length > 1 && (distance(p, path[0]) < 0.92 || (p.y >= 4.94 && path[0].y < 4.94))) path.shift()
    props.update(step, time, p)
    guide.show(visit, path[0], route[step], step, route.length)
  }
  return {
    door,
    target,
    enter,
    leave,
    update,
    get active() {
      return !!session
    },
  }
}
