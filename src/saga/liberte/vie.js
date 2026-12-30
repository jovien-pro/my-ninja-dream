// Seuls des faits simples entrent dans la sauvegarde v1. Le temps est celui
// de la partie, y compris pour le retour des équipes et les visites.
export const arts = {
  vitesse: ['Pas de l’éclair', 'Vitesse de course'],
  precision: ['Œil du faucon', 'Précision en duel'],
  economie: ['Souffle du lac', 'Économie de chakra'],
}
export const furniture = {
  lampion: ['Lanterne de papier', 12],
  cabinet: ['Commode en noyer', 36],
  iris: ['Plante en pot', 18],
  tapis: ['Tapis indigo', 28],
}
export const medals = {
  duel: 'Coupe de Kôri',
  cloche: 'Clochette de jade',
  camp: 'Fanion des déserteurs',
  fete: 'Soleil de la fête',
  sceau: 'Sceau du conseil',
}
export const level = (s, id) => Math.min(5, Math.max(0, Math.floor(s.flags['liberte.'+id]) || 0))
export function training(id, n, hits, still = false) {
  const centre = [0.5, 0.73, 0.32][hits] ?? 0.5
  const speed = { vitesse: 1.16, precision: .86, economie: .69 }[id]
  const width = (id === 'precision' ? .138 : .17) - .013*n
  const duration = (still ? 2 : 1) * (1.45 - .1*n) / speed
  return { centre, width, duration, pos: seconds => 1 - Math.abs(1 - (seconds / duration) % 2) }
}
export function earn(s, id, n) {
  if (!Object.hasOwn(arts,id) || level(s,id) !== n || n >= 5) return false
  s.flags['liberte.'+id] = n+1
  return true
}
export function furnishing(s,id) {
  if (!Object.hasOwn(furniture,id)) return false
  const key = 'liberte.meuble.'+id
  if (s.flags[key]) s.flags[key] = s.flags[key] === 1 ? 2 : 1
  else {
    if (s.money < furniture[id][1]) return false
    s.money -= furniture[id][1]
    s.flags[key] = 1
  }
  return true
}
export function display(s,id) {
  if (!Object.hasOwn(medals,id) || !s.flags['liberte.trophee.'+id]) return false
  s.flags['liberte.vitrine'] = s.flags['liberte.vitrine'] === id ? '' : id
  return true
}
export function invite(s,id) {
  if (!id) { s.flags['liberte.invite'] = ''; return true }
  if (!s.squad.includes(id)) return false
  s.flags['liberte.invite'] = id
  return true
}
export function visit(s,id) {
  if (!id || s.flags['liberte.invite'] !== id || s.flags['liberte.the.'+id] > s.seconds) return false
  s.flags['liberte.the.'+id] = s.seconds+240
  const key = 'shinobi.'+id
  s.bonds[key] = (s.bonds[key] || 0)+1
  return true
}

export const policies = {
  remparts: ['Renforcer les portes', 'La garde double ses rondes. Les patrouilles trouvent davantage de prises.', 'garde'],
  secours: ['Financer les dispensaires', 'Du matériel médical arrive aux postes avancés. Les secours reviennent plus vite.', 'soins'],
  pacte: ['Signer un accord avec Suna', 'Les deux villages partagent les taxes. Les escortes rapportent davantage.', 'commerce'],
}
export const missions = {
  garde: ['Patrouille du col', 'Patrouilleurs', 80, 46, 'Le guet a intercepté trois charrettes de contrebande.'],
  soins: ['Secours à la vallée', 'Secouristes', 65, 36, 'Les familles du hameau ont rejoint le dispensaire.'],
  commerce: ['Escorte vers Suna', 'Éclaireurs', 105, 62, 'Les marchands de Suna ont rouvert la piste.'],
}
export function order(s,mission) {
  const [, , seconds, pay] = missions[mission]
  const favoured = policies[s.flags['liberte.decret']]?.[2] === mission
  return { seconds: favoured && mission === 'soins' ? 32 : seconds, pay: pay + (favoured && mission !== 'soins' ? 25 : 0) }
}
export function council(s, action, id) {
  const f = s.flags
  if (s.rank < 4) return false
  const active = f['liberte.mission']
  if (action === 'decret' && Object.hasOwn(policies,id) && !active) {
    f['liberte.decret'] = id
    return policies[id][1]
  }
  if (action === 'envoyer' && !active && Object.hasOwn(missions,id)) {
    const {seconds, pay} = order(s,id)
    f['liberte.mission'] = id
    f['liberte.solde'] = pay
    f['liberte.retour'] = s.seconds + seconds
    return missions[id][1]+' en route. Retour dans '+seconds+' s de jeu.'
  }
  if (action === 'rapport' && active && Object.hasOwn(missions,active) && s.seconds >= f['liberte.retour']) {
    f['liberte.mission'] = ''
    f['liberte.trophee.sceau'] = true
    f['liberte.rapports'] = (f['liberte.rapports'] || 0)+1
    s.money += f['liberte.solde']
    return missions[active][4]+'  +'+f['liberte.solde']+' ryôs.'
  }
  return false
}
