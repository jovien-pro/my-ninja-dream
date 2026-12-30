// Only player-controlled blades use these links. The opponent's telegraphed
// attacks, aerial pursuit and ultimates have their own clocks.
const paths = {
  sun:   ['return', 'draw', 'wheel', 'drop'],
  sword: ['draw', 'drill', 'return', 'wheel'],
  heavy: ['draw', 'wheel', 'drop'],
  twins: ['draw', 'left', 'drill', 'cross', 'wheel'],
  hook:  ['return', 'hook', 'wheel'],
  sand:  ['drill', 'return', 'drop'],
  morph: ['drill', 'draw', 'return', 'drop'],
  claws: ['left', 'drill', 'cross', 'wheel'],
  knife: ['drill', 'draw', 'return', 'drop'],
}
const signatures = {
  sasuke: ['drill', 'return', 'draw', 'drill', 'drop'],
  shisui: ['draw', 'drill', 'draw', 'wheel'],
  tobirama: ['draw', 'return', 'drill', 'drop'],
  orochimaru: ['hook', 'return', 'draw', 'drill'],
  mifune: ['draw', 'return', 'draw'],
  boruto: ['return', 'drill', 'draw', 'wheel'],
  kisame: ['hook', 'draw', 'return', 'drop'],
  suigetsu: ['draw', 'return', 'wheel'],
  zabuza: ['drill', 'draw', 'drop'],
  bee: ['left', 'draw', 'cross', 'left', 'wheel'],
  asuma: ['draw', 'left', 'drill', 'cross'],
  minato: ['draw', 'return', 'drill'],
}
const cuts = {
  // Label, action, beat in seconds, sideways travel in metres.
  draw:   ['Taille éclair', 'cut', .305, .62],
  return: ['Revers oblique', 'rise', .291, -.48],
  drill:  ['Estoc profond', 'jab', .275, 0],
  wheel:  ['Roue tranchante', 'circle', .51, .87],
  drop:   ['Frappe du ciel', 'split', .47, 0],
  left:   ['Lame gauche', 'left', .265, -.49],
  cross:  ['Taille croisée', 'cross', .35, 0],
  hook:   ['Crochet au corps', 'hook', .36, -.56],
}
export const bladeWeapon = weapon => !!weapon && Object.hasOwn(paths, weapon.kind)
export const isBlade = move => !!move?.armed && bladeWeapon(move)
const edgeOf = { cut: 'draw', rise: 'return', jab: 'drill', circle: 'wheel', split: 'drop' }
const mass = kind => kind === 'heavy' ? 1.28 : kind === 'hook' ? 1.14 : kind === 'twins' || kind === 'knife' ? .92 : 1
const paced = (move, seconds) => Math.max(.25, seconds * mass(move.kind) * .76 + move.duration * .24)

// Keep the initial string specific to the fighter. A continuation after its
// knockback sweeps in on another line, even with just the attack button held.
export function bladeString(key, source, index, returning) {
  if (!isBlade(source) || source.air) return source
  const m = { ...source, edgeChain: returning ? 2 : 1 }
  if (returning) {
    const route = signatures[key] || paths[m.kind]
    const cut = route[index]
    const [name, action, beat, travel] = cuts[cut]
    const last = index === route.length - 1
    Object.assign(m, {
      name, action, step: index + 1, total: route.length, swing: last ? 2 : index % 2,
      turn: cut === 'wheel' ? -1 : 0, wide: cut === 'wheel' || cut === 'cross',
      arc: cut === 'wheel' ? -1 : cut === 'drill' ? .66 : .17,
      run: false, duration: paced(m, beat + (last && beat < .4 ? .105 : 0)),
      damage: Math.round((last ? 29 : 15) * mass(m.kind) * .74 + m.damage * .26),
      sidestep: travel, edgeEnd: last,
    })
  } else {
    const end = m.step === m.total
    // Quick opening, quicker answer, full commitment on the final beat.
    m.duration = Math.max(.25, m.duration * (end ? 1 : m.step === 2 ? .82 : .9))
    m.sidestep = m.run || m.step === 1 ? 0 : m.turn ? -.66 : m.step === 2 ? .44 : -.32
    m.edgeEnd = end
  }
  m.edge = edgeOf[m.action]
  return m
}

// The sweep opens a fork. A second heavy button cashes it in immediately.
// The light button passes the guard and opens the launch / spinning exit.
export function bladeFork(base, version, heavy, launch) {
  if (version === 2 && heavy && launch)
    return { ...launch, edge: 'vault', sidestep: -.38, edgeEnd: true, route: 'UYUY' }
  const wide = version === 2
  const end = wide || heavy
  const edge = wide ? 'wheel' : heavy ? 'drop' : 'return'
  const [, action, beat] = cuts[edge]
  return {
    ...base, edge, action, edgeEnd: end, edgeLink: end ? 0 : 2,
    route: wide ? (heavy ? undefined : 'UYUU') : heavy ? 'UYY' : 'UYU',
    name: wide ? 'Grand arc' : heavy ? 'Brise-lame' : 'Revers glissé',
    branch: wide ? 'whirl' : heavy ? 'cleave' : 'pass',
    duration: paced(base, beat + (heavy ? .09 : 0)), sidestep: wide ? .85 : heavy ? .08 : 1.43,
    damage: Math.round((wide ? 29 : heavy ? 38 : 17) * mass(base.kind)),
    swing: end ? 2 : 0, heavy: end, step: 1, total: 1, run: false, air: false,
    range: base.range + (wide ? 1.12 : heavy ? .52 : .34),
    arc: wide ? -1 : heavy ? .27 : -.04, wide: !heavy, turn: wide ? 1 : 0,
  }
}

export function bladeBranch(m) {
  if (!isBlade(m)) return m
  if (m.branch === 'sweep') {
    m.edgeLink = 1
    m.duration *= .82
    m.sidestep = -.69
  } else {
    m.edge = m.launcher ? 'vault' : edgeOf[m.action]
    m.edgeEnd = true
    if (m.turn) m.sidestep = .82
  }
  return m
}
