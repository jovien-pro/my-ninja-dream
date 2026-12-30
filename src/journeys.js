import { sites } from './geography.js'
import { smallJourneys } from './smallJourneys.js'

export const goals = {
  race: [
    'Course contre Takeru',
    'Franchis les quatre portiques dorés dans l’ordre avant Takeru. Le premier pas lance la course. Sprinte avec Maj ou la gâchette gauche.',
  ],
  escort: [
    'La marche des lanternes',
    'Garde la lanterne dans ta bulle en accompagnant ses embardées. Si sa flamme faiblit, rapproche-toi pour la raviver.',
  ],
  hunt: [
    'Courrier des airs',
    'Poursuis l’oiseau de papier. Approche-toi pour dénouer le premier fil, puis saute sous lui pour attraper le message.',
  ],
  defend: [
    'Rempart humain',
    'Interpose-toi entre les tirs et la caisse. Intercepte quatre projectiles en courant sur leur trajectoire. Deux impacts briseraient le bois.',
  ],
  stealth: [
    'Sous surveillance',
    'Récupère les trois pièces dorées dans l’ordre. Saute au-dessus des cercles rouges ou contourne-les. Deux alertes et la piste est perdue.',
  ],
}
const series = {
  suna: [
    [
      'La marée de verre',
      'Neri, apprentie verrière, te montre une ampoule vide. « Le sable a bouché nos puits. Mon frère a envoyé le plan d’une galerie sur un oiseau de papier. La tempête l’a dévié. »',
      'hunt',
      'Sur le papier, aucun puits. Juste trois croix et le dessin d’une bouche cousue. Kaede reconnaît la marque des porteurs d’eau.',
    ],
    [
      'Les langues coupées',
      'Les porteurs ont caché trois becs de pompe sous les yeux du contremaître. Il les force à vendre les réserves du quartier au prix du verre.',
      'stealth',
      'Le dernier bec porte la signature de Neri. Elle a fondu ses propres moules pour que les enfants puissent boire.',
    ],
    [
      'Une pluie sous terre',
      'L’air vicié peut éteindre la lanterne qui guide les porteurs vers le canal. Rinô tient la valve. À toi de conduire les familles.',
      'escort',
      'Au lever du jour, les gouttières chantent. Neri te donne un grain de verre bleu. La première goutte du nouveau puits est prisonnière à l’intérieur.',
    ],
  ],
  iwa: [
    [
      'Le poids du silence',
      'Un tailleur de pierre sourd pose tes mains sur le sol. Trois coups, une pause, trois coups. Dans la mine condamnée, quelqu’un répond encore. Sauve le caisson de forage des éboulis.',
      'defend',
      'Le caisson s’ouvre. À l’intérieur, deux petits marteaux et un plan fait de bosses que le tailleur lit du bout du doigt.',
    ],
    [
      'Le pari du mineur',
      'Le prochain coup de mine doit partir à midi. Takeru choisit le boyau des charrettes. Sois le premier à atteindre la mèche en passant par les quatre postes.',
      'race',
      'La poudre est trempée. Ceux qui sont dessous ont noyé leur seule sortie pour empêcher la détonation. Il reste une cheminée.',
    ],
    [
      'Le jour à tâtons',
      'Le tailleur connaît le code des coups sourds. Amène son unique lanterne au bord du conduit pour que ses enfants voient où grimper.',
      'escort',
      'Deux petites mains jaillissent. Tout le quartier frappe trois coups sur les pavés. Takeru pose ta main par terre pour que tu les sentes aussi.',
    ],
  ],
  kumo: [
    [
      'Les paratonnerres',
      'À chaque orage, le dortoir des apprentis prend feu. L’intendante accuse la montagne. Takeru parie qu’il arrivera au relais avant toi pour vérifier.',
      'race',
      'Un éclat de cuivre vibre dans le bois. Le fil de terre a été détourné vers le banc des élèves.',
    ],
    [
      'Les voleurs de tonnerre',
      'Trois éclisses manquent au réseau. Des récupérateurs les ont attachées à des pièges d’alarme. Rinô dessine leur ronde dans la poussière.',
      'stealth',
      'Les éclisses ont servi à recharger un respirateur de fortune. Dans la remise, la fille de l’intendante reprend son souffle.',
    ],
    [
      'Deux courants',
      'Kaede a tendu un fil d’or du dortoir à la remise. Intercepte les décharges qui menacent la batterie pendant que les apprentis raccordent les deux lignes.',
      'defend',
      'La petite s’endort au bruit régulier du soufflet. Les apprentis donnent son nom au premier atelier d’électricité du village.',
    ],
  ],
  kiri: [
    [
      'Les voix du brouillard',
      'Sur le quai, une femme allume une lanterne pour chaque barque. Elle attend son mari depuis sept ans. Porte le dernier feu au bout de la jetée.',
      'escort',
      'Un reflet répond au large. Quatre éclats, deux courts, deux longs. La femme éclate de rire. « Il a toujours eu du mal à compter. »',
    ],
    [
      'Un pli de sel',
      'Un oiseau au ventre de papier tourne au-dessus des toits. La femme reconnaît la manière de plier les ailes, les deux bouts vers le ciel.',
      'hunt',
      'Sept familles vivent derrière un banc de brume. Elles ne peuvent rentrer. La douane les croit mortes et a vendu leurs maisons.',
    ],
    [
      'Revenir au monde',
      'Le registre des passagers va être brûlé. Trois feuillets suffisent à rendre leur identité aux disparus. Contourne les sentinelles.',
      'stealth',
      'La douanière restitue les clés une à une. Nao aurait aimé voir ça. Sur le quai, la femme éteint enfin la dernière lanterne.',
    ],
  ],
  ame: [
    [
      'La pluie à rebours',
      'Des enfants lâchent des oiseaux en papier pour savoir quel toit fuit. Ce matin, l’un d’eux a remonté la pluie. Rapporte-le à leur grande sœur.',
      'hunt',
      'Une flèche, puis une date. Sous l’encre, Rinô distingue le plan des conduites qui alimentent l’hospice.',
    ],
    [
      'Le cœur des pompes',
      'Le clapet aspire la pluie au lieu de la rejeter. Protège la caisse de joints des éclats de métal pendant que les enfants coupent les vannes.',
      'defend',
      'Le joint neuf a la taille d’un bracelet. La grande sœur te montre ses mains. C’est elle qui fabrique les pièces depuis des années.',
    ],
    [
      'Le toit qui chante',
      'Deux leviers doivent être baissés dans la foulée. Takeru se charge du second. Passe les quatre travées avant lui pour ouvrir le premier.',
      'race',
      'L’hospice respire. Sur son toit, les enfants ont accordé des boîtes en fer aux notes des gouttes. La pluie joue la mélodie de Mio.',
    ],
  ],
}
export const towns = sites.filter((s) => s.kind === 'town')
export const arcs = Object.fromEntries(
  towns.map(({ id, name }) => [
    id,
    (series[id] || [smallJourneys[id]]).map(([title, intro, mode, end], leg) => ({
      id,
      name,
      title,
      intro,
      mode,
      end,
      leg,
      goal: goals[mode][0],
      tip: goals[mode][1],
    })),
  ]),
)
export const seals = {
  suna: 'Verre bleu',
  iwa: 'Pierre sonore',
  kumo: 'Fil de cuivre',
  kiri: 'Clé du quai',
  ame: 'Clapet d’argent',
}
export function relics(s) {
  return Object.keys(seals).filter((id) => s.journeys[id] === 3)
}
export function destination(s, id) {
  const arc = arcs[id]
  return arc[(s.journeys[id] || 0) % arc.length]
}
export const roadStories = {
  hunt: [
    'Un courrier en détresse',
    'Le billet allait prévenir un convoi du glissement de terrain. Rinô a fait modifier son trajet.',
  ],
  defend: [
    'Une embuscade sur la route',
    'Les fioles du guérisseur sont intactes. Takeru l’accompagne jusqu’au virage.',
  ],
  escort: ['Un feu dans le vent', 'La flamme rallume les balises du sentier. Les voyageurs retrouvent leur route.'],
}
