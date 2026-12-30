// Les gens des cimes. Les conversations de rue sont dans rues.js.
import { porter, talks as oubli } from './oubli.js'

const lieu = (ward, ahead, side, name, more) => ({ site: 'kumo', ward, ahead, side, name, ...more })
const inconnu = (nom) => (oubli['kumo.oubli.' + nom] ? [{ if: porter, talk: 'kumo.oubli.' + nom }] : [])
const rue = (nom, sujets) => [...inconnu(nom), ...sujets.map(([sujet, si]) => ({ ...(si && { if: si }), talk: 'kumo.rue.' + nom + '.' + sujet }))]
const fini = { done: 'kumo.cloche' }
// Le héros s'est tu jusqu'au dernier bol, et Tsubame ne l'a pas encore revu pour autre chose que du travail.
const froid = { all: [fini, { is: ['kumo.choix', 'apres'] }, { not: { done: 'kumo.revanche' } }, { not: { done: 'kiri.grive' } }] }

export const people = {
  sena: {
    name: 'Sena', role: 'Fille de l’intendante, souffle court', at: lieu('arena', -5, -3.6, 'Banc de la gagnante'), body: { look: 'sena' },
    voice: 'Phrases courtes, elle économise l’air. Drôle, précise. A classé tous les bancs de la ville et compte ses respirations sans s’en plaindre.',
    chat: rue('sena', [['fini', fini], ['nacelle', { done: 'kumo.nacelle' }], ['carnets', { done: 'kumo.deuxieme' }], ['banc']]),
  },
  tsubame: {
    name: 'Tsubame', role: 'Championne invaincue', at: lieu('arena', 3, -4.6, 'Bord de la piste'), body: { look: 'tsubame' },
    voice: 'Dit « on » pour « je ». Sèche, polie, décrit ses gestes comme une recette. Drôle sans le vouloir.',
    chat: rue('tsubame', [['froid', froid], ['fini', fini], ['gant', { done: 'kumo.gant' }], ['toits', { done: 'kumo.gauche' }], ['piste']]),
  },
  'tsugumi-kumo': {
    as: 'kiri.tsugumi', at: lieu('arena', 0, -4.4, 'À la gauche de Tsubame'), if: { done: 'kiri.grive' },
    chat: [...inconnu('tsugumi'), { talk: 'kumo.rue.tsugumi' }],
  },
  'kumo.masae': {
    name: 'Fumie', role: 'Intendante de la ville', at: lieu('court', 3, -4.6, 'Perron de l’intendance'), body: { kind: 6, seed: 114 },
    voice: 'Courtoise, administrative. Dit « il a été décidé » au lieu de « j’ai décidé ». Roule une cordelette dans sa manche.',
    chat: rue('masae', [['fini', fini], ['nacelle', { done: 'kumo.nacelle' }], ['renvoi', { done: 'kumo.gant' }], ['accueil']]),
  },
  'kumo.bunzo': {
    name: 'Bunzo', role: 'Troisième soupe de la ville', at: lieu('center', -66, -4.6, 'Marmite de Bunzo'), body: { kind: 3, seed: 121 },
    voice: 'Vantard, sucré, vexé. Compare tout à du bouillon.',
    chat: rue('bunzo', [['fini', fini], ['louche']]),
  },
  'kumo.mume': {
    name: 'Mumé', role: 'Première soupe de la ville', at: lieu('center', -76, 4.6, 'Comptoir de Mumé'), body: { kind: 5, seed: 122 },
    voice: 'Lapidaire. Répond avec sa louche.',
    chat: rue('mume', [['fini', fini], ['louche']]),
  },
  'kumo.kiku': {
    name: 'Kiku', role: 'Craieuse du Tableau', at: lieu('court', -5, 3.6, 'Pied du grand Tableau'), body: { kind: 4, seed: 123 },
    voice: 'Bavarde, tatillonne sur l’orthographe, de la craie jusque dans les cils.',
    chat: rue('kiku', [['fini', fini], ['craie']]),
  },
  'kumo.okinu': {
    name: 'Okinu', role: 'Gantière', at: lieu('school', 3, 4.6, 'Atelier des gants'), body: { kind: 8, seed: 124 },
    voice: 'Vieille dame rapide, recoud les gens du regard. Tutoie tout le monde sauf ses gants.',
    chat: rue('okinu', [['fini', fini], ['points']]),
  },
  'kumo.gin': {
    name: 'Gin', role: 'Chevrier', at: lieu('shrine', -8, -4, 'Enclos des chèvres'), body: { kind: 7, seed: 125 },
    voice: 'Parle à ses chèvres pour répondre aux humains.',
    chat: rue('gin', [['fini', fini], ['chevres']]),
  },
  'kumo.yasuke': {
    name: 'Yasuke', role: 'Cordier', at: lieu('shrine', 3, 4.6, 'Hangar aux cordes'), body: { kind: 2, seed: 126 },
    voice: 'Massif, lent, pudique. Parle en gestes de corde : tendre, lâcher, épisser.',
    chat: rue('yasuke', [['fini', fini], ['nom', { done: 'kumo.cordee' }], ['boucles']]),
  },
  'kumo.riku': {
    name: 'Riku', role: 'Dix ans, compte les orages', at: lieu('sky', -4, 3.6, 'Rambarde du belvédère'), body: { kind: 9, seed: 127 },
    voice: 'Questions en rafale. Compte tout haut et s’arrête toujours à trente et un.',
    chat: rue('riku', [['fini', fini], ['compte']]),
  },
  'kumo.densuke': {
    name: 'Densuke', role: 'Première moustache de la ville', at: lieu('court', -12, -3.5, 'Vitrine du barbier'), body: { kind: 1, seed: 128 },
    voice: 'Solennel. Parle de sa moustache à la troisième personne.',
    chat: rue('densuke', [['fini', fini], ['nue', { done: 'kumo.moustache' }], ['moustache']]),
  },
  'kumo.omatsu': {
    name: 'Omatsu', role: 'Blanchisseuse', at: lieu('sky', 3, -4.6, 'Terrasse au linge'), body: { kind: 5, seed: 129 },
    voice: 'Moqueuse. Sait tout par le linge.',
    chat: rue('omatsu', [['fini', fini], ['chemises', { flag: 'kumo.chemises' }], ['linge']]),
  },
  'kumo.kinji': {
    name: 'Kinji', role: 'Gardien des pointes', at: lieu('sky', -5, 3.6, 'Guérite des pointes', { n: 1 }), body: { kind: 2, seed: 130 },
    voice: 'A pris la foudre sept fois, en est assez fier. Saute du coq à l’âne.',
    chat: rue('kinji', [['fini', fini], ['foudre']]),
  },
  'kumo.tokuji': {
    name: 'Tokuji', role: 'Perdant du combat 47', at: lieu('arena', -12, 3.5, 'Sac de sable'), body: { kind: 0, seed: 131 },
    voice: 'Bégaie d’orgueil, commence ses phrases deux fois. S’entraîne pour une revanche qu’il n’ose pas demander.',
    chat: rue('tokuji', [['fini', fini], ['sac']]),
  },
  'kumo.nobu': {
    name: 'Nobu', role: 'Fiancé en colère, côté belvédère', at: lieu('sky', -12, -3.5, 'Bout du pont'), body: { kind: 0, seed: 132 },
    voice: 'Trop poète. Compare Asa au temps qu’il fait.',
    chat: rue('nobu', [['fini', { done: 'kumo.passerelle' }], ['pont']]),
  },
  'kumo.asa': {
    name: 'Asa', role: 'Fiancée en colère, côté échelles', at: lieu('school', -8, -3.5, 'Échelle du bas'), body: { kind: 4, seed: 133 },
    voice: 'Trop exacte. Corrige les dates, les distances et les sentiments.',
    chat: rue('asa', [['fini', { done: 'kumo.passerelle' }], ['pont']]),
  },
  'kumo.tetsuji': {
    name: 'Tetsuji', role: 'Greffier de l’arène', at: lieu('arena', 3, 4.6, 'Guichet des inscriptions'), body: { kind: 1, seed: 134 },
    voice: 'Récite le règlement par numéro d’article. Triche mal, transpire.',
    chat: rue('tetsuji', [['fini', fini], ['article']]),
  },
  'rino-kumo': {
    as: 'rino', at: lieu('center', -36, 4.6, 'Auberge du Palier'), if: { flag: 'feuille.routes' },
    chat: rue('rino', [['fini', fini], ['auberge']]),
  },
}
