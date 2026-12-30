import { L } from './lieux.js'

const apres = { flag: 'cloche.ame' }
const ambiance = (nom) => [{ talk: 'ame.' + nom + '.ambiance' }]

export const people = {
  hisa: {
    name: 'Hisa', role: 'Accordeuse de tuyaux', at: L.pompes, body: { look: 'hisa' }, chat: ambiance('hisa'),
    voice: 'Vive, technique. Donne une note aux gens. Rate ses phrases gentilles, puis les corrige. Salue les tuyaux avant les gens.',
  },
  accordeur: {
    name: 'L’Accordeur', role: 'Gardien de l’heure', at: L.fond, body: { look: 'accordeur' }, if: { all: [apres, { is: ['ame.accordeur', 'reste'] }] },
    voice: 'Très doux, très poli. Phrases mesurées. Remercie. Ne hausse jamais le ton.', chat: [{ talk: 'ame.accordeur.ambiance' }],
  },
  'ame.accordeur-digue': { as: 'accordeur', at: L.digue, if: { all: [apres, { is: ['ame.accordeur', 'part'] }] }, chat: [{ talk: 'ame.accordeur.digue' }] },
  'ame.kosei': {
    name: 'Kôsei', role: 'Fabricant de parapluies', at: L.atelier, body: { look: 'kosei' }, chat: ambiance('kosei'),
    // La première nuit dans la chambre, il dort : Sanae parle de lui à voix basse.
    if: { not: { any: [{ step: ['ame.chambre', 4] }, { step: ['ame.chambre', 5] }, { step: ['ame.chambre', 6] }] } },
    voice: 'Lent, mots de métier : baleine, manche, toile. Plaisanteries ratées dont il rit seul. Se tait quand il est touché.',
  },
  'ame.sanae': {
    name: 'Sanae', role: 'Écrivaine publique', at: L.ecritoire, body: { look: 'sanae' }, chat: ambiance('sanae'),
    voice: 'Exacte. Corrige les fautes des autres. Écrit ce qu’elle n’arrive pas à dire.',
  },
  'ame.mugi': {
    name: 'Mugi', role: 'Six ans, parieuse', at: L.ecole, body: { look: 'mugi' }, chat: ambiance('mugi'),
    voice: 'Questions en rafale, paris, logique implacable. Veut pleurer comme les grands.',
  },
  // Le concurrent d'Otama, tel qu'on le voit de loin : la filature ne doit pas dire qui est sous le panier.
  'ame.panier': { as: 'ame.mugi', name: 'Le vendeur au panier', role: 'Concurrent d’Otama' },
  'ame.otama': {
    name: 'Otama', role: 'Marchande de mouchoirs', at: L.mouchoirs, body: { kind: 4, seed: 71 }, chat: ambiance('otama'),
    voice: 'Tout a un prix, même les conseils. Tendresse facturée.',
  },
  'ame.shizu': {
    name: 'Dame Shizu', role: 'Première éclusière', at: L.ecluses, body: { kind: 6, seed: 58 }, chat: ambiance('shizu'),
    voice: 'Ordres courts, courtoisie froide, montre en main.',
  },
  'ame.bunta': {
    name: 'Bunta', role: 'Ferblantier', at: L.forge, body: { kind: 3, seed: 66 }, chat: ambiance('bunta'),
    voice: 'À moitié sourd : comprend de travers, répond à côté, très fort. Fier de chaque clochette.',
  },
  'ame.daigen': {
    name: 'Daigen', role: 'Chef d’équipe des halles', at: L.halles, body: { kind: 7, seed: 50 }, chat: ambiance('daigen'),
    voice: 'Grand, doux, gêné par sa force. Compte les bols et trouve toujours le compte faux.',
  },
  'ame.yae': {
    name: 'Yae', role: 'Gardienne de la tour', at: L.guet, body: { kind: 1, seed: 35 }, chat: ambiance('yae'),
    voice: 'Dort le jour, chuchote, déteste qu’on range.',
  },
  'ame.tetsu': {
    name: 'Tetsu', role: 'Garde des écluses', at: L.ronde, body: { kind: 2, seed: 28 }, chat: ambiance('tetsu'),
    voice: 'Cite le règlement par article. Fait sa ronde avec deux lanternes.',
  },
  'ame.nagi': {
    name: 'Nagi', role: 'Passeuse de barque', at: L.barques, body: { kind: 5, seed: 17 }, chat: ambiance('nagi'),
    voice: 'Insolente, triche aux courses, ne supporte pas le silence.',
  },
  'ame.hibari': {
    name: 'Hibari', role: 'Institutrice', at: L.fontaine, body: { kind: 8, seed: 30 }, chat: ambiance('hibari'),
    voice: 'Explique tout en exercices. Calme de façade, craque pour des détails.',
  },
  'ame.kinta': {
    name: 'Kinta', role: 'Voleur de cuivre', at: L.ferraille, body: { kind: 0, seed: 20 }, if: { is: ['ame.pilleurs', 'laisser'] },
    voice: 'S’excuse avant de voler. Vole mal.', chat: [{ talk: 'ame.kinta.ambiance' }],
  },
}

export const foes = {
  // Le `fate` affiché est celui du dernier tombé : les trois portent le même. Les cousins restent à portée de voix, Kinta leur parle ensuite.
  'ame.pilleurs': { name: 'Kinta', school: 'tuyauterie', level: 7, person: 'ame.kinta', elite: true, fate: 'Les cousins filent se cacher derrière la ferraille. Kinta reste, les mains en l’air, et demande pardon au tuyau.' },
  'ame.cousin': { name: 'Le grand cousin', school: 'porter', level: 7, wave: true, fate: 'Les cousins filent se cacher derrière la ferraille. Kinta reste, les mains en l’air, et demande pardon au tuyau.' },
  'ame.cousin2': { name: 'Le petit cousin', school: 'tuyauterie', level: 7, wave: true, fate: 'Les cousins filent se cacher derrière la ferraille. Kinta reste, les mains en l’air, et demande pardon au tuyau.' },
  'ame.voleur': { name: 'Voleur de cuivre', school: 'tuyauterie', level: 8, intro: 'ame.tetsu.sommation', fate: 'Les deux voleurs repartent par la digue, sans leur sac. Tetsu inscrit au registre sept robinets et un casse-croûte.' },
  'ame.voleur2': { name: 'Son complice', school: 'contrebande', level: 8, fate: 'Les deux voleurs repartent par la digue, sans leur sac. Tetsu inscrit au registre sept robinets et un casse-croûte.' },
  'ame.garde': { name: 'Tetsu, en service', school: 'sentry', level: 9, person: 'ame.tetsu', elite: true, fury: 0.46, fate: 'Tetsu pose sa lance, bien droite, contre le mur. Même battu, il range.' },
  'ame.tetsu': { name: 'Tetsu, hors service', school: 'patrol', level: 9, person: 'ame.tetsu', fate: 'Tetsu lève la main et réclame une pause réglementaire.' },
  'ame.accordeur': {
    name: 'L’Accordeur', school: 'sourdine', level: 12, boss: true, guardian: 'accordeur', person: 'accordeur',
    intro: 'ame.accordeur.intro', half: 'ame.accordeur.moitie', win: 'ame.accordeur.victoire', lose: 'ame.accordeur.defaite',
  },
}

export const items = {
  'mouchoirs-otama': { name: 'Deux mouchoirs d’Otama', kind: 'gift', text: 'Brodés, amidonnés, facturés. Le second est « pour quelqu’un qui pleurera à ta place ».' },
  'fourche-hisa': { name: 'Diapason de Hisa', kind: 'key', text: 'Elle l’appelle Germaine. Il ne ment jamais, contrairement aux vannes.' },
  'page-copiste': { name: 'La page de trop', kind: 'key', text: 'Quarante et un noms au fusain, puis une ligne d’une autre main.' },
  'parapluie-dix': { name: 'Dixième parapluie', kind: 'gear', slot: 'dos', stats: { garde: 4 }, price: 0, text: 'Papier huilé, manche de frêne. Kôsei s’est encore trompé de taille, et il est tombé juste.' },
  'lettre-sanae': { name: 'Lettre sans adresse', kind: 'key', text: '« Cher toi, ». L’écriture appuie si fort qu’on pourrait la lire avec les doigts.' },
  'bottes-six-ans': { name: 'Petites bottes jaunes', kind: 'key', text: 'Taille six ans. Une étiquette dit « non réclamées », avec un point d’interrogation.' },
}
