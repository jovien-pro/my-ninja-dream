import { V, I } from './lieux.js'

export const people = {
  'nao-relais': { as: 'nao', at: V.comptoir, if: { done: 'kiri.debarquer' }, chat: [{ if: { flag: 'coeur.fin' }, talk: 'coeur.nao.apres' }, { talk: 'liens.nao.ambiance' }] },
  'liens.sakuzo': {
    name: 'Sakuzô', role: 'Vieux péager', at: V.borne, body: { kind: 6, seed: 77 }, chat: [{ talk: 'liens.sakuzo.ambiance' }],
    voice: 'Compte tout ce qui passe, y compris les oies. Sourcils expressifs, mémoire rangée par roues.',
  },
  'liens.wakana': {
    name: 'Wakana', role: 'Cordonnière', at: V.cordonnerie, body: { kind: 4, seed: 39 }, chat: [{ talk: 'liens.wakana.ambiance' }],
    voice: 'Parle aux chaussures, juge les gens par le talon. Bourrue, exacte, ne jette jamais une paire.',
  },
  'liens.orie': {
    name: 'Orie', role: 'Première de la file', at: I.file, body: { kind: 1, seed: 48 }, if: { flag: 'cloche.iwa' }, chat: [{ talk: 'liens.orie.ambiance' }],
    voice: 'Polie jusqu’à l’étouffement. Revient tous les jours avec la même question et un gâteau.',
  },
}

export const items = {
  'recu-cinq': { name: 'Cinquième reçu', kind: 'gift', text: 'Kaede a barré « rien à signaler » et écrit « un enfant » à la place.' },
  'aiguille-itsuki': { name: 'Aiguille de gaucher', kind: 'gift', text: 'Tordue du mauvais côté. Rinô dit que c’est du bon.' },
  'clou-takeru': { name: 'Clou de Takeru', kind: 'gift', text: 'Il a servi à graver douze fois le même nom. La douzième fois, il a dérapé vers le tien.' },
  'bol-nao': { name: 'Troisième bol', kind: 'gift', text: 'Ébréché. Mio l’a choisi exprès, pour qu’on sache lequel est à toi.' },
  'bille-neri': { name: 'Bille à la bulle', kind: 'gift', text: 'Un défaut, dit le maître. Une respiration, dit Neri.' },
  'craie-dogo': { name: 'Craie de Dôgo', kind: 'gift', text: 'Usée en biais. Il s’en sert surtout pour écrire « non ».' },
  'coussin-sena': { name: 'Coussin de palier', kind: 'gift', text: 'Il a voyagé de chaise en chaise, toujours un étage plus haut.' },
  'diapason-neuf': { name: 'Diapason neuf', kind: 'gift', text: 'Hisa n’a gravé aucune note dessus. Elle a gravé ton nom.' },
}
