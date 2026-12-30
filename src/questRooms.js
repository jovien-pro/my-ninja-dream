// Floor positions in the continuous interior. The desk and table themselves
// are solid, so the player approaches from the clear side of each aisle.
function upstairs(plan, style, item, label, tip) {
  // The study and archives swap sides with the neighbouring room by address.
  const room = plan.zones.find((r) => r.floor === 1 && r.style === style)
  const stairs = plan.zones.find((r) => r.id === 'east')
  const x = stairs.x
  const z = -3.55 // between the doors and the benches on the landing
  return {
    x: room.x,
    y: room.y,
    z: room.z,
    item,
    label,
    tip,
    via: [
      [0, 0, 8.7],
      [x, 0, 8.7],
      [x, plan.ground(x, stairs.z, 0), stairs.z],
      [x, room.y, z],
      [room.x, room.y, z],
    ],
  }
}

export function roomRoute(type, plan) {
  switch (type) {
    case 'code':
      return [
        {
          x: 0,
          y: 0,
          z: -0.32,
          item: 'lantern',
          label: 'Écouter la lanterne',
          tip: 'Au bord du bassin, sous les branches.',
        },
      ]
    case 'mudra':
      return [
        {
          x: 0.62,
          y: 0,
          z: 3.09,
          item: 'bell',
          label: 'Sonner la clochette',
          tip: 'Tout droit, près du pupitre vide.',
        },
      ]
    case 'scrolls':
      return [
        {
          x: 0,
          y: 0,
          z: -1.86,
          item: 'scroll',
          label: 'Prendre le premier rouleau',
          tip: 'Au fond, devant le tableau.',
        },
        upstairs(plan, 'study', 'scroll', 'Comparer les rapports', 'Entrée, puis cabinet au 1er.'),
      ]
    case 'dispatch':
      return [
        {
          x: 0,
          y: 0,
          z: 1.66,
          item: 'map',
          label: 'Prendre la carte',
          tip: 'Au milieu de l’allée entre les lits.',
        },
        upstairs(plan, 'archive', 'scroll', 'Consulter les effectifs', 'Entrée, puis archives au 1er.'),
      ]
    case 'council':
      return [{ x: 0, y: 0, z: 0, item: 'map', label: 'Déployer la carte', tip: 'Au centre de la salle.' }]
    case 'oath':
      return [
        {
          x: 0,
          y: 0,
          z: -0.96,
          item: 'bell',
          label: 'Sonner la clochette de Nao',
          tip: 'Devant la table du Hokage.',
        },
      ]
    case 'master':
      return [{ x: 0, y: 0, z: 2.1, item: 'seal', label: 'Activer le sceau', tip: 'Au bord du cercle doré.' }]
    default:
      return []
  }
}
