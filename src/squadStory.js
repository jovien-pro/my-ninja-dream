export const members = {
  kaede: {
    name: 'Kaede',
    role: 'Sensei',
    art: 'Fil d’or',
    effect: (n) => 'Dégâts +' + (20 + 10 * n) + ' % pendant 7 s',
    field: 'Ralentit le temps sur le parcours',
  },
  rino: {
    name: 'Rinô',
    role: 'Éclaireuse',
    art: 'Sève vive',
    effect: (n) => '+' + (10 + n * 8) + ' PV et 30 chakra',
    field: 'Étend la portée des interceptions',
  },
  takeru: {
    name: 'Takeru',
    role: 'Protecteur',
    art: 'Rempart',
    effect: (n) => 'Garde de 80 % pendant ' + (2 + n) + ' s',
    field: 'Absorbe une erreur de défense ou de furtivité',
  },
}
export const formations = { wing: 'En aile', line: 'File indienne', guard: 'Rapprochée' }
const count = (n) => (Number.isSafeInteger(n) && n >= 0 ? Math.min(n, 99999) : 0)
export function teamState(data = {}) {
  const bonds = {}
  for (const id of Object.keys(members)) bonds[id] = count(data?.bonds?.[id])
  return {
    name: (typeof data?.name === 'string' && data.name.trim().slice(0, 18)) || 'Équipe du Carillon',
    formation: Object.hasOwn(formations, data?.formation) ? data.formation : 'wing',
    leader: Object.hasOwn(members, data?.leader) ? data.leader : 'rino',
    bonds,
    won: count(data?.won),
    lost: count(data?.lost),
    nao: count(data?.nao),
    defeats: count(data?.defeats),
    incidents: count(data?.incidents),
    met: data?.met === true,
  }
}
export function levels(save) {
  const out = {}
  for (const [id, bond] of Object.entries(save.team.bonds)) {
    const points = save.index - 3 + bond
    out[id] = points >= 10 ? 3 : points >= 5 ? 2 : 1
  }
  return out
}
export function rivalry(team) {
  if (!team.won && !team.lost)
    return '« Tu prends la rue de gauche, moi celle de droite. Le dernier arrivé paie les bols. »'
  if (team.won === team.lost) return '« Égalité. Au fait, j’ai appris ton départ en appui sur le talon. »'
  return team.won > team.lost
    ? '« Je t’ai vu courir depuis le premier jour. Cette fois je sais où accélérer. »'
    : '« Tu me regardes trop. Vise la dernière bannière, je serai sur ton chemin. »'
}
export function remark(save) {
  const lines = {
    4: [
      'takeru',
      'J’avais deux rues d’avance. Je suis revenu quand j’ai vu la cire couler. Tu l’as vu aussi, le bout de carte ?',
    ],
    5: [
      'rino',
      save.trail === 'listen'
        ? 'J’ai caché ses traces avec mes sandales. On a dix minutes pour l’entendre.'
        : 'Takeru lui coupe la route du pont. Moi je te couvre. Ramène-le vivant.',
    ],
    6: [
      'kaede',
      'Le hameau rayé sur ta carte, c’est là que je suis née. On me demande de vous juger demain. Je vais me récuser.',
    ],
    7: ['rino', 'Les trois entrées du sanctuaire étaient gardées. Quelqu’un nous a ouvert une quatrième porte.'],
    9: [
      'takeru',
      'Mon père déchargeait ce bateau. Toutes ces années, je lui en ai voulu de ne rien dire. Regarde sa signature, en bas.',
    ],
    10: ['rino', 'J’ai du fil, deux aiguilles et une veste propre. Trouve-moi ceux qui ne peuvent plus marcher.'],
    11: [
      'rino',
      'J’ai recousu sa manche. Elle m’a demandé si on pouvait lui apprendre à faire les points elle-même.',
    ],
    13: [
      'kaede',
      save.orders?.includes('bank')
        ? 'Ma mère est dans le dernier convoi. Elle refuse de partir sans les graines pour l’an prochain.'
        : 'Je connais un sentier vers le hameau. Avec ceux qui me restent, je vais tenter le passage.',
    ],
    14: [
      'takeru',
      'Passe devant. J’ai toujours rêvé de tenir cette porte. Je pensais juste que ce serait de l’autre côté.',
    ],
    15: ['kaede', 'J’ai défait le dernier nœud. Mon fil ne monte pas plus haut. À toi de jouer.'],
    16: ['rino', 'Tu les entends ? Chaque cloche, c’est une maison où on a rallumé le feu.'],
  }
  return lines[save.index]
}

// Dialogue is staged on the road with the actual party rigs and current outfits.
export function reunion(game, save, party, settings, rank = 1) {
  const match = save.team.won - save.team.lost
  const lines = [
    null,
    [
      [
        'kaede',
        save.name +
          ', ton bandeau est de travers. Garde-le comme ça. Le mien aussi, le jour où j’ai rencontré mon équipe. Je suis Kaede, votre sensei.',
      ],
      [
        'rino',
        'Rinô. Je lis les traces et je recouds les casse-cou. Je t’ai vu chercher un nom sur le registre. Il manque aussi sur le mien.',
      ],
      [
        'takeru',
        'Takeru. Je prends les coups pour vous, d’accord. Mais pour le pli du Hokage, le premier à la tour a gagné.',
      ],
      [
        'kaede',
        'Quatre clochettes, une par personne. Si vous entendez la vôtre seule, faites demi-tour. Maintenant, choisissez votre formation.',
      ],
    ],
    [
      [
        'kaede',
        'Pose cette veste une seconde. Sous le col, il y a une couture blanche. Chaque chef de groupe y brode le nom des siens.',
      ],
      [
        'takeru',
        match > 0
          ? 'J’ai beau partir avant toi, je finis toujours par regarder ton dos. Sur cette veste, ça fera une ligne de plus à lire.'
          : 'Le premier à la tour, ça compte encore, hein ? Chef ou pas, je ne te laisserai pas gagner.',
      ],
      [
        'rino',
        save.trail === 'listen'
          ? 'Tu as pris le temps d’écouter Nao quand tout le monde criait au voleur. Je veux suivre quelqu’un qui sait faire ça.'
          : 'La prochaine fois que tu fonces sur quelqu’un comme sur Nao, laisse-moi au moins le temps de faire mes lacets.',
      ],
      ['kaede', 'On attend tes ordres, Chûnin. Quelqu’un vient d’éteindre le phare de Kiri.'],
    ],
    [
      [
        'rino',
        'Les deux pisteurs ont demandé qui les avait ramenés. J’ai dit « ' +
          save.team.name +
          ' ». Ils ont voulu apprendre le nom par cœur.',
      ],
      [
        'takeru',
        'Mon brassard s’est pris dans la vanne. Je l’ai coupé pour tirer le dernier gars. Maintenant j’ai un bras tout léger.',
      ],
      ['kaede', 'Il était trop petit, de toute façon. Rinô, je te confie le poste de secours. Takeru, le rempart.'],
      [
        'rino',
        'Ton siège est au conseil maintenant. Garde la radio ouverte. Si tu as besoin de nous, un coup de cloche suffit.',
      ],
    ],
    [
      [
        'takeru',
        match > 0
          ? 'La garde m’a demandé si je t’avais déjà battu à la course. Je leur ai dit que les archives étaient sous l’eau.'
          : 'J’ai gardé le reçu des bols de notre première course. Tu paies la prochaine tournée, Hokage.',
      ],
      [
        'rino',
        save.friends.includes('ramen')
          ? 'Sumi a descendu une table dans la rue. Un couvert de plus, comme toujours. Nao arrive avec sa sœur.'
          : 'Les élèves de ma première classe de secours ont insisté pour recoudre ta cape. Ne regarde pas trop les ourlets.',
      ],
      [
        'kaede',
        'J’ai revu vos noms sur le registre ce matin. Sous les vôtres, les trois noms de mes nouveaux élèves.',
      ],
      ['kaede', save.name + ', ton bandeau est toujours de travers. Laisse-le. On nous attend sur le toit.'],
    ],
  ][rank]
  let i = 0,
    t = 0,
    pan = 0,
    close = 0
  const p = game.sim.p,
    camera = game.camera
  return {
    update(dt, time, input) {
      if (input.pressed) {
        if (++i === lines.length) return { done: true }
        game.bell([440, 523, 659, 784][i])
      }
      t += dt
      const [id, goal] = lines[i]
      const side = !i ? 0 : id === 'rino' ? -1 : id === 'takeru' ? 1 : 0
      pan += (side - pan) * (1 - Math.exp(-dt * 5))
      const narrow = Math.max(0, 1.34 - camera.aspect)
      close += ((i === 0 ? 0 : 1) - close) * (1 - Math.exp(-dt * 5))
      camera.position.set(
        p.x + pan * 0.64,
        p.y + 1.39 + 0.022 * Math.sin(t),
        p.z + 1.01 + narrow * 2 - 0.42 * close,
      )
      camera.lookAt(p.x - 0.075 * (1 - close) + pan * 1.35, p.y + 0.91 + 0.37 * close, p.z - 3)
      camera.fov = 43 + narrow * 36 - 14 * close
      camera.updateProjectionMatrix()
      party.update(dt, time, { ...settings, mode: 'gather', speaker: id })
      return {
        goal,
        name: members[id].name + '  /  ' + members[id].role,
        action: i === 3 ? ['', 'Équipe', 'Kiri', 'Conseil', 'Cérémonie'][rank] : 'Suite',
        progress: i + 1 + ' / 4',
      }
    },
    clear() {},
  }
}

// Keep the party in the current world and leave the hero's position untouched.
export function showcase(game, party, settings) {
  const { camera, sim, env } = game
  const ids = Object.keys(members)
  const focus = sim.p.clone()
  if (env.leaf) focus.set(0, 0, 114)
  let yaw = 0
  if (!env.leaf) {
    // Look down the most open side of the street when viewing the team abroad.
    let best = -1
    for (let i = 0; i < 12; ++i) {
      const a = game.yaw() + (i * Math.PI) / 6
      let d = 0.4
      for (; d < 4; d += 0.23) {
        const h = sim.floor(focus.x + Math.sin(a) * d, focus.z + Math.cos(a) * d, 0.26, focus.y, false, 1.84)
        if (h > focus.y + 0.67) break
      }
      if (d > best) {
        best = d
        yaw = a
      }
      if (best >= 4) break
    }
  }
  const model = { id: settings.leader, angle: Math.PI + yaw, focus, floor: () => focus.y }
  let zoom = 0
  const move = (dx, dy) => {
    model.angle -= dx
    zoom = Math.max(0, Math.min(1, zoom + dy))
  }
  return {
    focus,
    move,
    update(dt, time, input) {
      if (input.pressed) {
        model.id = ids[(ids.indexOf(model.id) + 1) % ids.length]
        game.bell(523)
      }
      move(input.x * dt * 2.45, input.y * dt * 1.22)
      party.update(dt, time, { ...settings, mode: 'model', model })
      const m = members[model.id]
      const narrow = Math.max(0, 1 - camera.aspect)
      const scale = model.scale
      const d = scale * (3.3 - zoom * 2.12) * (1 + narrow * 0.64)
      const h = focus.y + scale * (1.01 + zoom * 0.602)
      camera.position.set(
        focus.x + Math.sin(yaw) * d,
        h + scale * (0.19 - 0.14 * zoom),
        focus.z + Math.cos(yaw) * d,
      )
      camera.lookAt(focus.x, h, focus.z)
      camera.fov = 40 - 5 * zoom
      camera.updateProjectionMatrix()
      return {
        name: m.name + '  /  ' + m.role,
        goal: m.art + '   ' + '★'.repeat(settings.levels[model.id]),
        progress: '← →  Tourner    ↑ ↓  Zoom',
        action: 'Suivant',
      }
    },
    clear() {
      party.update(0.01, 0, { mode: 'hidden' })
    },
  }
}
