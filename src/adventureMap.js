import * as T from 'three'
import { byId } from './geography.js'
import { cityPlan } from './cityPlans.js'
import { prepare } from './discipline.js'
import { courses } from './adventureField.js'
import { residents } from './encounters.js'

export const clues = [
  [-2.7, 32, 'La sentinelle', 'Le porteur ne laissait aucune empreinte. Seule son escorte a marqué la boue.'],
  [2.4, 23.8, 'Le fil', 'Du fil de cuivre est resté coincé dans la rambarde. Il vient de la semelle du porteur.'],
  [-2.6, 13, 'Le reçu', 'Le cordonnier a vendu des sandales en cuivre au messager et au musicien. Seul le musicien sait marcher sans traces.'],
]

function ward(site, kind) {
  const town = byId.get(site)
  const d = cityPlan(town).districts.find((row) => row.kind === kind)
  const point = (r) => [town.x + d.x - Math.sin(d.yaw) * r, town.z + d.z - Math.cos(d.yaw) * r]
  return { start: [...point(0), d.yaw, -0.07], mark: [...point(10), d.name] }
}

export function locationFor(m) {
  if (courses[m.type]) return courses[m.type]
  switch (m.type) {
    case 'scrolls':
    case 'mudra': return ward('konoha', 'school')
    case 'weighIn': return ward('konoha', 'arena')
    case 'echo': return ward('kiri', 'light')
    case 'seal': return ward('ame', 'cistern')
    case 'code': return { start: [0, 159, Math.PI, 0.06], mark: [0, 177, 'Clochette de Nao'] }
    case 'targets': return { start: [-56, -19.2, 0, -0.02] }
    case 'clues': return { start: [0, 42, 0, 0.08] }
    case 'dispatch': return ward('konoha', 'hospital')
    case 'council':
    case 'oath': return { start: [0, -29, 0, 0.12] }
    case 'fight':
      if (m.enemy === 'fist') return { start: ward('konoha', 'arena').start }
      if (m.enemy === 'master') {
        const arena = byId.get('arena')
        return { start: [arena.x, arena.z + 2.05, 0, -0.07] }
      }
      if (m.enemy === 'guard') return { start: [3.3, 125, Math.PI, 0.08] }
      if (m.enemy === 'watch') return { start: [0, 116, Math.PI, 0.08] }
      if (m.enemy === 'kuzuri') return { start: [0, -17, 0, 0.08] }
      return { start: [0, 71, 0, 0.08] }
    default: return { start: [0, -24, 0, -0.14] }
  }
}

const rivals = {
  nao: [30, 'Nao', 'Éclaireur'],
  kuzuri: [10, 'Kuzuri', 'Calligraphe', [
    ['Écluse des ombres', 'shadow', 'bind'], ['Torrent de schiste', 'water', 'beam'], ['Remous', 'water', 'burst'],
  ]],
  storm: [30, 'Nao', 'Éclaireur', [
    ['Salve de foudre', 'lightning', 'volley'], ['Arc électrique', 'lightning', 'rush'], ['Orage', 'lightning', 'field'],
  ]],
  fist: [20, 'Genzô', 'Instructeur', [['Rafale des paumes', 'taijutsu', 'strike']]],
  watch: [21, 'Hotaru', 'Éclaireuse'],
}
export function opponent(m, sim, yaw) {
  if (m.enemy === 'guard') return residents.find((r) => r.id === 4)
  const x = sim.p.x - 4.1 * Math.sin(yaw), z = sim.p.z - 4.1 * Math.cos(yaw)
  if (m.enemy === 'master') return { ...residents.find((r) => r.id === 2), x, z, y: sim.floor(x, z) }
  const [id, name, role, moves] = rivals[m.enemy]
  const arts = (list) => list.map(([name, style, kind], i) => prepare({ name, style, kind, rank: 'A', original: true }, 'mission', i))
  return { id, name, role, x, z, y: sim.floor(x, z), walker: true,
    techniques: moves && arts(moves), finale: m.enemy === 'kuzuri' ? arts(rivals.storm[3]) : null }
}

// Brass chimes can be approached from any direction. The gold diamond remains
// visible above the player's shoulders even in the close camera.
export function trailMarkers({ scene, sim, env, bell, burst }) {
  const root = new T.Group()
  let markers = []
  function add([x, z, name, note]) {
    const obj = new T.Group()
    const u = x - env.origin.x, v = z - env.origin.z
    obj.position.set(u, sim.floor(u, v, 0.18, -Infinity) + 0.1, v)
    root.add(obj)
    const bright = new T.MeshBasicMaterial({ color: new T.Color(3, 1.65, 0.27), side: T.DoubleSide })
    const ink = new T.MeshBasicMaterial({ color: 0x4c3021 })
    const brass = new T.MeshBasicMaterial({ color: 0xffb03d })
    const mesh = (geometry, material, y) => {
      const o = new T.Mesh(geometry, material)
      obj.add(o)
      o.position.y = y
      return o
    }
    mesh(new T.RingGeometry(1.37, 1.43, 48), bright, 0).rotation.x = -Math.PI / 2
    mesh(new T.RingGeometry(1.2, 1.23, 48), bright, 0).rotation.x = -Math.PI / 2
    mesh(new T.SphereGeometry(0.255, 18, 12), brass, 1.05)
    mesh(new T.CylinderGeometry(0.245, 0.36, 0.34, 20), brass, 0.84)
    mesh(new T.CylinderGeometry(0.36, 0.37, 0.06, 20), ink, 0.68)
    mesh(new T.TorusGeometry(0.1, 0.03, 8, 24), ink, 1.36)
    mesh(new T.SphereGeometry(0.095, 12, 8), bright, 0.58)
    if (!note) {
      // Carry the bell to one side of the player's silhouette.
      const offset = Math.atan2(x - env.origin.x - sim.p.x, z - env.origin.z - sim.p.z)
      for (const part of obj.children.slice(2)) {
        part.position.x -= 1.36 * Math.cos(offset)
        part.position.z += 1.36 * Math.sin(offset)
        part.position.y += 0.38
      }
    }
    const diamond = mesh(new T.OctahedronGeometry(0.29), bright, 2.32)
    diamond.scale.y = 1.6
    return { obj, diamond, x, z, name, note }
  }
  function start(points) {
    scene.add(root)
    markers = points.map(add)
  }
  function clear() {
    root.removeFromParent()
    const materials = new Set()
    root.traverse((node) => {
      if (!node.isMesh) return
      node.geometry.dispose()
      materials.add(node.material)
    })
    materials.forEach((m) => m.dispose())
    root.clear()
    markers = []
  }
  function update(t) {
    let target, nearest = Infinity
    for (const mark of markers) {
      if (!mark.obj.visible) continue
      mark.diamond.position.y = 3.48 + 0.15 * Math.sin(t * 3)
      mark.diamond.rotation.y = t * 1.8
      const d = Math.hypot(mark.obj.position.x - sim.p.x, mark.obj.position.z - sim.p.z)
      if (d < nearest) {
        nearest = d
        target = mark
      }
    }
    if (nearest < 1.88 && Math.abs(target.obj.position.y - sim.p.y) < 2.8) {
      target.obj.visible = false
      bell(440)
      burst(sim.p)
      return { hit: target, done: markers.every((m) => !m.obj.visible) }
    }
    return { target }
  }
  return { start, clear, update }
}
