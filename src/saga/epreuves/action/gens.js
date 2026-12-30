import { make, passerby } from '../../cast/fabrique.js'
import { registerLooks } from '../../monde/bodies.js'
import { adversary } from '../../cast/adversaires.js'

// Faces for the people invented by the trials, made in the common workshop like
// everybody in the story. A trial asks for one of them with { as: 'convoi.tante' },
// or for anybody with { seed, trade, tones, age, sex }: same words, same person.
// Whoever has a page in the book keeps their own body and never comes through here.
const f = (age, trade, more) => ({ sex: 'f', age, trade, ...more }), h = (age, trade, more) => ({ sex: 'h', age, trade, ...more })
const hair = (cut, color, fringe, beard) => ({ cut, color, ...(fringe && { fringe }), ...(beard && { beard }) })

const people = {
  // The rooftop race: the lady of the gong, who has seen forty finishes.
  'toits.gong': f(61, 'hôte', { bulk: 'rond', tones: 'grenat', hair: hair('chignon', 'gris', 'balayee'), motif: 'arc' }),

  // The night of the guards: one blue for the watch, red for the captain.
  'gardes.hatsuyo': f(49, 'soldat', { bulk: 'sportif', tones: 'grenat', skin: 2, eyes: 'gris', hair: hair('natte', 'cendre', 'aucune'), scar: [36, 60, 1, 28], tall: 1.04, motif: null }),
  'gardes.nobuzo': h(52, 'garde', { bulk: 'rond', tones: 'indigo', hair: hair('court', 'gris', 'balayee', 'moustache'), look: { age: 0.6 } }),
  'gardes.shobei': h(63, 'garde', { bulk: 'mince', tones: 'iris', hair: hair('couronne', 'blanc', null, 'bouc'), extras: ['écharpe'], tall: 1.03 }),
  'gardes.bunkichi': h(29, 'garde', { bulk: 'normal', tones: 'indigo', hair: hair('boucles', 'roux'), freckles: true }),
  'gardes.kyusaku': h(24, 'garde', { bulk: 'mince', tones: 'indigo', hair: hair('epis', 'châtain', 'epis') }),
  'gardes.otokichi': h(44, 'garde', { bulk: 'costaud', tones: 'indigo', hair: hair('ras', 'noir', null, 'barbe') }),
  // The same night in Suna: sand, copper, and a second in command who believes the sheet.
  'gardes.oriha': f(41, 'soldat', { bulk: 'mince', tones: { main: 0xb9793a, band: 0x5a2f22, under: 0xf6ead0, sash: 0x3f8f96, legs: 0x4a352a }, skin: 3, hair: hair('queue', 'noir', 'aucune'), glasses: true, tall: 1.03, motif: null }),
  'gardes.denpachi': h(58, 'garde', { bulk: 'rond', tones: 'ocre', skin: 3, hair: hair('couronne', 'gris', null, 'moustache') }),
  'gardes.mosaku': h(49, 'garde', { bulk: 'mince', tones: 'châtaigne', skin: 3, hair: hair('court', 'cendre', 'balayee', 'bouc'), extras: ['sacoche'], glasses: true }),
  'gardes.torakichi': h(33, 'garde', { bulk: 'costaud', tones: 'ocre', skin: 4, hair: hair('boucles', 'noir'), hat: 'bandeau' }),
  'gardes.chokichi': h(21, 'garde', { bulk: 'mince', tones: 'ocre', skin: 3, hair: hair('epis', 'miel', 'epis'), freckles: true }),
  'gardes.kanpei': h(46, 'garde', { bulk: 'costaud', tones: 'châtaigne', skin: 4, hair: hair('ras', 'noir', null, 'barbe'), tall: 1.06 }),
  // In Ame: oilcloth, wet hair, and something to chew.
  'gardes.sumiko': f(52, 'soldat', { bulk: 'normal', tones: { main: 0x3f6670, band: 0x1f343c, under: 0xf2f0e4, sash: 0xd8b23c, legs: 0x2a3c44 }, skin: 1, hair: hair('carre', 'gris', 'droite'), motif: null }),
  'gardes.zensuke': h(47, 'garde', { bulk: 'rond', tones: 'pétrole', skin: 1, hair: hair('ras', 'châtain', null, 'moustache') }),
  'gardes.fumiyo': f(68, 'garde', { bulk: 'frêle', tones: 'ardoise', skin: 1, hair: hair('chignon', 'blanc', 'rideau'), extras: ['écharpe'], tall: 0.95 }),
  'gardes.matsuzo': h(39, 'garde', { bulk: 'rond', tones: 'pétrole', skin: 2, hair: hair('court', 'roux', 'balayee', 'barbe'), hat: 'calot' }),
  'gardes.umejiro': h(23, 'garde', { bulk: 'mince', tones: 'lagune', skin: 1, hair: hair('long', 'encre', 'rideau') }),
  'gardes.otoha': f(36, 'garde', { bulk: 'sportif', tones: 'pétrole', skin: 2, hair: hair('natte', 'prune', 'epis') }),
  // In Kumo: scarves, wind, and nobody who has decided anything.
  'gardes.naoe': f(57, 'soldat', { bulk: 'mince', tones: { main: 0x5b4a86, band: 0x2a2244, under: 0xf4eee0, sash: 0xd6a13a, legs: 0x332b4a }, skin: 4, hair: hair('haut', 'blanc', 'aucune'), scar: [62, 58, 1, 22], tall: 1.07, motif: null }),
  'gardes.gensaku': h(54, 'garde', { bulk: 'costaud', tones: 'iris', skin: 3, hair: hair('court', 'gris', 'balayee', 'barbe'), extras: ['écharpe'] }),
  'gardes.kinzaburo': h(61, 'garde', { bulk: 'mince', tones: 'nuit', skin: 4, hair: hair('couronne', 'cendre', null, 'longue'), tall: 1.02 }),
  'gardes.iemon': h(43, 'garde', { bulk: 'normal', tones: 'iris', skin: 3, hair: hair('queue', 'brun', 'rideau', 'moustache'), extras: ['châle'] }),
  'gardes.junkichi': h(20, 'garde', { bulk: 'mince', tones: 'iris', skin: 4, hair: hair('epis', 'encre', 'epis'), extras: ['écharpe'] }),
  'gardes.mitsuko': f(48, 'garde', { bulk: 'costaud', tones: 'nuit', skin: 3, hair: hair('bas', 'châtain', 'droite'), glasses: true }),

  // The tail.
  'filature.guide': f(24, 'voyageur', { bulk: 'mince', tones: 'pétrole', hair: hair('carre', 'encre', 'epis') }),
  'filature.rival': h(26, 'candidat', { bulk: 'sportif', tones: 'grenat', hair: hair('epis', 'brun', 'epis') }),
  // Clean-shaven: the moustache is part of the disguise.
  'filature.fin': h(38, 'voyageur', { bulk: 'mince', tones: 'ocre', hair: hair('court', 'noir', 'balayee', null), stubble: false, extras: ['écharpe'] }),
  'filature.galettes': h(54, 'cuisinier', { bulk: 'rond', tones: 'lin', hair: hair('court', 'gris', 'balayee', 'moustache') }),
  'filature.chapeaux': f(43, 'élégante', { bulk: 'mince', tones: 'iris', hair: hair('bas', 'prune', 'rideau') }),
  'filature.mamie': f(79, 'ancien', { bulk: 'frêle', tones: 'châtaigne', hair: hair('chignon', 'blanc', 'aucune'), extras: ['châle'], glasses: true }),
  'filature.comedien': h(35, 'musicien', { bulk: 'normal', tones: 'mousse', hair: hair('long', 'brun', 'rideau') }),
  'filature.egare': h(31, 'lettré', { bulk: 'mince', tones: 'châtaigne', hair: hair('queue', 'châtain', 'rideau'), glasses: true }),
  'filature.melons': h(22, 'porteur', { bulk: 'costaud', tones: 'mousse', hair: hair('ras', 'noir') }),

  // The convoy, the wedding, and the thieves who end up helping.
  'convoi.conducteur': h(56, 'voyageur', { bulk: 'costaud', tones: 'châtaigne', hair: hair('court', 'cendre', 'balayee', 'barbe'), hat: 'paille' }),
  'convoi.eclaireuse': f(24, 'voyageur', { bulk: 'mince', tones: 'mousse', hair: hair('carre', 'encre', 'epis') }),
  'convoi.marie': h(27, 'maître', { bulk: 'mince', tones: 'nuit', hair: hair('haut', 'noir', null, null), extras: ['noeud'] }),
  'convoi.mariee': f(26, 'élégante', { bulk: 'normal', tones: { main: 0xf6f0e4, band: 0xb8433c, under: 0xfffaf0, sash: 0xdcae52, legs: 0xeadfcc }, hair: hair('haut', 'noir', 'droite'), motif: 'blossom' }),
  'convoi.tante': f(64, 'élégante', { bulk: 'rond', tones: 'grenat', hair: hair('chignon', 'gris', 'balayee'), extras: ['châle'], motif: 'arc' }),
  'convoi.garde': h(33, 'garde', { bulk: 'sportif', tones: 'indigo', hair: hair('court', 'châtain', 'droite') }),
  'convoi.umeko': f(83, 'ancien', { bulk: 'frêle', tones: 'iris', hair: hair('bas', 'blanc', 'rideau'), extras: ['châle'], tall: 0.93 }),
  'convoi.zenta': h(37, 'charpentier', { bulk: 'costaud', tones: 'ardoise', hair: hair('court', 'noir', 'epis', 'moustache') }),
  'convoi.sota': h(19, 'charpentier', { bulk: 'mince', tones: 'lin', hair: hair('epis', 'miel', 'epis') }),
  'convoi.salueur': h(47, 'marchand', { bulk: 'rond', tones: 'ocre', hair: hair('couronne', 'brun') }),
  'convoi.tatsue': f(41, 'voyageur', { bulk: 'sportif', tones: 'nuit', hair: hair('natte', 'prune', 'aucune'), scar: [34, 62, 1, 26], extras: ['écharpe'] }),
  'convoi.raku': h(34, 'batelier', { bulk: 'mince', tones: 'pétrole', hair: hair('queue', 'noir', 'rideau', 'bouc') }),
  'convoi.kanta': h(28, 'porteur', { bulk: 'costaud', tones: 'châtaigne', hair: hair('ras', 'brun'), tall: 1.1 }),
  'convoi.otohiko': h(48, 'lettré', { bulk: 'mince', tones: 'ardoise', hair: hair('haut', 'cendre'), glasses: true }),
  'convoi.espion': h(30, 'voyageur', { bulk: 'mince', tones: 'nuit', hair: hair('court', 'noir', 'rideau') }),

  // The siege: the kitchen, the crier, the neighbour with the leeks, three stand-ins.
  'siege.kaede': f(45, 'garde', { tones: 'ardoise', hair: hair('natte', 'cendre', 'aucune') }),
  'siege.takeru': h(29, 'garde', { bulk: 'costaud', tones: 'indigo', hair: hair('court', 'brun', 'epis') }),
  'siege.rino': f(24, 'voyageur', { bulk: 'mince', tones: 'mousse', hair: hair('carre', 'encre', 'epis') }),
  'siege.hatsu': f(66, 'cuisinier', { bulk: 'rond', tones: 'lin', hair: hair('chignon', 'gris', 'balayee'), hat: 'fichu' }),
  'siege.boki': h(20, 'soldat', { bulk: 'mince', tones: 'mousse', hair: hair('epis', 'roux', 'epis'), freckles: true }),
  'siege.kihachi': h(58, 'paysan', { bulk: 'mince', tones: 'mousse', hair: hair('court', 'gris', 'balayee', 'moustache'), extras: ['hotte'] }),
  'siege.banzo': h(43, 'forgeron', { bulk: 'costaud', tones: 'nuit', hair: hair('chauve', 'noir', null, 'barbe') }),
  'siege.fuki': f(33, 'charpentier', { bulk: 'sportif', tones: 'pétrole', hair: hair('queue', 'châtain', 'epis') }),
  'siege.denroku': h(61, 'lettré', { bulk: 'normal', tones: 'châtaigne', hair: hair('couronne', 'gris', null, 'bouc') }),
  'siege.capitaine': h(46, 'soldat', { bulk: 'costaud', tones: 'grenat', hair: hair('queue', 'noir', 'aucune', 'barbe'), scar: true, tall: 1.1 }),

  // The storm.
  'tempete.kaede': f(45, 'garde', { tones: 'ardoise', hair: hair('natte', 'cendre', 'aucune') }),
  'tempete.rino': f(24, 'voyageur', { bulk: 'mince', tones: 'mousse', hair: hair('carre', 'encre', 'epis') }),
  'tempete.gohachi': h(51, 'batelier', { bulk: 'normal', tones: 'pétrole', hair: hair('court', 'brun', 'balayee', 'moustache'), stubble: true }),
  'tempete.hamano': h(44, 'marchand', { bulk: 'mince', tones: 'ocre', hair: hair('queue', 'châtain', 'rideau', 'bouc') }),
  'tempete.tomeko': f(67, 'paysan', { bulk: 'costaud', tones: 'indigo', hair: hair('bas', 'gris', 'rideau'), hat: 'fichu' }),
  'tempete.kanroku': h(36, 'cuisinier', { bulk: 'rond', tones: 'rose', hair: hair('court', 'miel', 'droite'), hat: 'calot' }),
  'tempete.sokabe': h(57, 'lettré', { bulk: 'mince', tones: 'nuit', hair: hair('haut', 'cendre'), glasses: true, extras: ['sacoche'] }),
  'tempete.kyuta': h(39, 'pêcheur', { bulk: 'rond', tones: 'lagune', hair: hair('ras', 'noir'), hat: 'bandeau' }),
  'tempete.ryosaku': h(70, 'lettré', { bulk: 'frêle', tones: 'châtaigne', hair: hair('couronne', 'blanc', null, 'longue') }),
}
export const known = Object.keys(people)

const ready = new Set()
function register(key, build) {
  if (ready.has(key)) return
  ready.add(key)
  registerLooks({ [key]: build() })
}
// The body to give to the world: what comes in when it already has a face there.
export function dressed(who) {
  if (!who || typeof who !== 'object' || who.look || who.squad) return who
  const { as, duel, kind = 0, seed = 1, trade, tones, age, sex } = who
  if (duel) {
    // Somebody one fights elsewhere: the same face here. The workshop keeps every
    // person it has made under this name, and adversary() has just made this one.
    const key = 'epreuve.duel.' + duel
    register(key, () => adversary(duel) && make({ id: 'duel.' + duel }))
    return { ...who, look: key }
  }
  if (as) {
    if (!people[as]) throw new Error('personnage inconnu : ' + as)
    const key = 'epreuve.' + as
    register(key, () => make({ id: key, ...people[as] }))
    return { ...who, look: key }
  }
  // Forty faces for all the others, as in the crowds of the workshop.
  const n = ((seed * 7 + kind * 13) % 40 + 40) % 40, key = ['epreuve', trade, tones, age, sex, n].join('.')
  register(key, () => (tones ? make({ id: key, seed: n * 131 + 17, trade, tones, age: age ?? 22 + ((n * 17) % 36), sex: sex ?? (n % 2 ? 'f' : 'h') }) : passerby(n, { trade, age, sex })))
  return { ...who, look: key }
}
