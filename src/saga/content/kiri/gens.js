// Les gens du port de brume. Les conversations de rue sont dans rues.js.
import { porter, talks as oubli } from './oubli.js'

const lieu = (ward, ahead, side, name, more) => ({ site: 'kiri', ward, ahead, side, name, ...more })
const inconnu = (nom) => (oubli['kiri.oubli.' + nom] ? [{ if: porter, talk: 'kiri.oubli.' + nom }] : [])
const rue = (nom, sujets) => [...inconnu(nom), ...sujets.map(([sujet, si]) => ({ ...(si && { if: si }), talk: 'kiri.rue.' + nom + '.' + sujet }))]
const muette = { flag: 'cloche.kiri' }, fini = { done: 'kiri.debarquer' }

// Le navire dérive pendant la nuit du phare, puis il part jusqu'à samedi si on l'a rendu à l'équipage.
export const enMer = { any: [
  ...[4, 5, 6, 7].map((n) => ({ step: ['kiri.phare', n] })),
  ...[9, 10, 11, 12, 13, 14, 15].map((n) => ({ all: [{ is: ['kiri.choix', 'large'] }, { step: ['kiri.debarquer', n] }] })),
] }
export const people = {
  'nao-kiri': {
    as: 'nao', at: lieu('crane', -8, 3.4, 'Bout du quai neuf'), if: { done: 'kiri.quai' },
    chat: rue('nao', [['fini', fini], ['muette', muette], ['bord']]),
  },
  passeur: {
    name: 'Le Passeur', role: 'Rameur sans nom', at: lieu('light', -8, -3.4, 'Ponton du phare'), body: { look: 'passeur' }, if: { all: [{ not: 'cloche.kiri' }, { not: { step: ['kiri.passeur', 8] } }] }, // à la dernière étape, il est parti rendre une monnaie
    self: 'kiri.eikichi', // Le même homme : un seul corps, qui parle sous ses deux noms.
    voice: 'Très doux, précis comme un registre. Ne dit jamais « je m’appelle ». Note tout, rend toujours la monnaie.',
    chat: rue('passeur', [['compte', { done: 'kiri.passeur' }], ['ponton']]),
  },
  'kiri.eikichi': {
    name: 'Eikichi', role: 'Ancien greffier du port', at: lieu('shrine', 3, 4.6, 'Seuil de Tamae'), body: { look: 'passeur' }, if: { flag: 'cloche.kiri' },
    voice: 'Cherche ses mots, dit son nom trop souvent, s’en excuse.',
    chat: rue('eikichi', [['seuil']]),
  },
  'kiri.osen': {
    name: 'Osen', role: 'Crieuse de brume', at: lieu('center', -62, -3.6, 'Estrade de la crieuse'), body: { kind: 4, seed: 214 },
    voice: 'Voix énorme, très fière, chuchote mal. Annonce même ses pensées.',
    chat: rue('osen', [['fini', fini], ['annonce']]),
  },
  'kiri.tamae': {
    name: 'Tamae', role: 'Allumeuse de lanternes', at: lieu('shrine', 3, -4.6, 'Escabeau aux lanternes'), body: { kind: 5, seed: 215 },
    voice: 'Calme, pratique. S’annonce par « Ici Tamae, et » puis s’arrête.',
    chat: rue('tamae', [['fini', muette], ['et']]),
  },
  'kiri.gennai': {
    name: 'Gennai', role: 'Capitaine du port', at: lieu('crane', 3, -4.6, 'Guérite du capitaine'), body: { kind: 2, seed: 216 },
    voice: 'Règlement, mâchoire serrée. Se frotte les mains les nuits de tempête.',
    chat: rue('gennai', [['fini', fini], ['mains', { done: 'kiri.chaine' }], ['reglement']]),
  },
  'kiri.compas': {
    name: 'Compas', role: 'Navigatrice du navire sans plaque', at: lieu('crane', -4, -3.6, 'Pied de la passerelle'), body: { kind: 8, seed: 217 }, if: { not: enMer },
    voice: 'Mesure tout en brasses et en vagues. Autorité tranquille, jure avec des noms de poissons.',
    chat: rue('compas', [['fini', fini], ['nom', { done: 'kiri.noms' }], ['brasses']]),
  },
  'kiri.cuisine': {
    name: 'Cuisine', role: 'Cuisinier du navire sans plaque', at: lieu('crane', -13, -3.5, 'Marmite du bord'), body: { kind: 3, seed: 218 }, if: { not: enMer },
    voice: 'Tendre, pleure en épluchant même les radis. A oublié son nom, aucune recette.',
    chat: rue('cuisine', [['fini', fini], ['radis']]),
  },
  'kiri.mousse': {
    name: 'Mousse', role: 'Onze ans, née sur l’eau', at: lieu('crane', -13, 3.5, 'Bitte d’amarrage'), body: { kind: 9, seed: 219 }, if: { not: enMer },
    voice: 'Franche. Collectionne les mots de la terre ferme et les essaie tout de suite, souvent de travers.',
    chat: rue('mousse', [['mikan', { flag: 'kiri.mikan' }], ['fini', fini], ['mots']]),
  },
  'kiri.voile': {
    name: 'La Voile', role: 'Gauchère du grand mât', at: lieu('crane', 3, 4.6, 'Ombre du grand mât'), body: { look: 'tsugumi' }, if: { all: [{ not: 'cloche.kumo' }, { not: enMer }] },
    voice: 'Rit fort, siffle trois notes. Dit « nous » pour elle seule.',
    chat: rue('voile', [['mat']]),
  },
  'kiri.tsugumi': {
    name: 'Tsugumi', role: 'Gauchère du grand mât', at: lieu('crane', 3, 4.6, 'Ombre du grand mât'), body: { look: 'tsugumi' }, if: { all: [{ flag: 'cloche.kumo' }, { not: { done: 'kiri.grive' } }, { not: enMer }] },
    voice: 'Rit fort, siffle trois notes. Réapprend à dire « je » et se trompe une fois sur deux.',
    chat: rue('tsugumi', [['prenom']]),
  },
  'kiri.kansuke': {
    name: 'Kansuke', role: 'Garde du treuil', at: lieu('school', 3, -4.6, 'Porte du treuil'), body: { kind: 2, seed: 221 },
    voice: 'Costaud, consciencieux. Lit mal et change de sujet dès qu’on lui tend un papier.',
    chat: rue('kansuke', [['fini', muette], ['porte']]),
  },
  'kiri.mankichi': {
    name: 'Mankichi', role: 'Poissonnier', at: lieu('fish', -4, -3.6, 'Étal de Mankichi'), body: { kind: 1, seed: 222 },
    voice: 'Crie ses prix, chuchote ses sentiments.',
    chat: rue('mankichi', [['fini', fini], ['prix']]),
  },
  'kiri.orin': {
    name: 'Orin', role: 'Boulangère', at: lieu('fish', 3, 4.6, 'Four d’Oyone'), body: { kind: 4, seed: 223 },
    voice: 'Débit rapide, farine partout. Finit les phrases des clients.',
    chat: rue('orin', [['fini', fini], ['four']]),
  },
  'kiri.nobue': {
    name: 'Nobué', role: 'Gardienne du phare', at: lieu('light', 3, 4.6, 'Porte du phare'), body: { kind: 6, seed: 224 },
    voice: 'Dort le jour, romantique de nuit. Parle en éclats : une longue, une courte.',
    chat: rue('nobue', [['fini', muette], ['nuit', { hour: 2 }], ['jour']]),
  },
  'kiri.tasuke': {
    name: 'Tasuké', role: 'Bottier', at: lieu('forge', 3, -4.6, 'Échoppe aux bottes'), body: { kind: 7, seed: 225 },
    voice: 'Juge les gens à leurs semelles. N’a jamais regardé un visage plus de deux secondes.',
    chat: rue('tasuke', [['fini', fini], ['semelles']]),
  },
  'kiri.ofuji': {
    name: 'Ofuji', role: 'Couturière', at: lieu('forge', -5, 3.6, 'Atelier d’Ofuji'), body: { kind: 5, seed: 226 },
    voice: 'Des épingles entre les lèvres : phrases serrées, sans respirer.',
    chat: rue('ofuji', [['fini', fini], ['epingles']]),
  },
  'kiri.ichibei': {
    name: 'Ichibei', role: 'Batelier, l’aîné', at: lieu('center', -82, 3.8, 'Barque d’Ichibei'), body: { kind: 0, seed: 227 },
    voice: 'Coupe la parole à son frère, même absent.',
    chat: rue('ichibei', [['fini', { done: 'kiri.freres' }], ['barque']]),
  },
  'kiri.nihei': {
    name: 'Nihei', role: 'Batelier, le cadet', at: lieu('school', -8, -3.5, 'Barque de Nihei'), body: { kind: 0, seed: 228 },
    voice: 'Répond à ce que son frère a dit hier, de l’autre côté de la ville.',
    chat: rue('nihei', [['fini', { done: 'kiri.freres' }], ['barque']]),
  },
  'kiri.umeko': {
    name: 'Uméko', role: 'Professeure de brume', at: lieu('school', 3, 4.6, 'Classe des brouillards'), body: { kind: 6, seed: 229 },
    voice: 'Nomme les brouillards comme des élèves, et les gronde.',
    chat: rue('umeko', [['fini', muette], ['brouillards']]),
  },
  'kiri.oshima': {
    name: 'Oshima', role: 'Doyenne du marché', at: lieu('fish', -12, 3.5, 'Tabouret de la doyenne'), body: { kind: 8, seed: 230 },
    voice: 'Annonce son nom, son âge et sa hanche.',
    chat: rue('oshima', [['fini', muette], ['hanche']]),
  },
  'rino-kiri': {
    as: 'rino', at: lieu('center', -71, 3.8, 'Quai des soigneurs'), if: { flag: 'feuille.routes' },
    chat: rue('rino', [['fini', fini], ['quai']]),
  },
}
