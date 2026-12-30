// Le lendemain : la chambre de Nao, ce que le village a entendu, ce qu'il a perdu.
import { tour } from './tour.js'

const village = (x, z, more) => ({ site: 'konoha', x, z, ...more })

export const people = {
  mio: {
    name: 'Mio', role: 'Neuf ans, deux bols', at: village(-3.6, 84, { name: 'Cour du relais' }), body: { look: 'mio' },
    voice: 'Pose des questions simples et attend vraiment la réponse. Ne pleure pas, range.',
    chat: [
      { if: { bells: 1 }, talk: 'coeur.mio.cour' },
      { if: { done: 'feuille.chambre' }, talk: 'feuille.mio.attente' },
      { talk: 'feuille.mio.balai' },
    ],
  },
  gorobei: {
    name: 'Gorobei', role: 'Cuisinier du pont', at: village(4.2, 18, { name: 'Comptoir du pont' }), body: { kind: 3, seed: 41 },
    voice: 'Parle aux casseroles autant qu’aux clients. Se vexe vite, pardonne avec du bouillon.',
    chat: [
      { if: { flag: 'coeur.fin' }, talk: 'coeur.gorobei.trop' },
      { if: { done: 'feuille.chambre' }, talk: 'feuille.gorobei.compte' },
      { talk: 'feuille.gorobei.bouillon' },
    ],
  },
  otsuru: {
    name: 'Otsuru', role: 'Couturière au rideau bleu', at: village(-2.9, 15.4, { name: 'Rideau bleu' }), body: { kind: 4, seed: 12 },
    voice: 'Mesure les gens du regard. Dit des choses graves avec des épingles entre les dents.',
    chat: [{ if: { is: ['coeur.fin', 'porter'] }, talk: 'coeur.otsuru.facture' }, { talk: 'feuille.otsuru.ourlet' }],
  },
}

export const talks = {
  'feuille.mio.balai': tour('feuille.tour.balai', 'mio',
    ['Je balaie la cour. Il y a toujours des miettes du même côté du banc, et je ne mange jamais là.', 'doute'],
    ['Quand je balaie, je gagne contre les feuilles. Elles reviennent, mais moins fières.', 'joie'],
    ['Ce banc est trop long pour une personne. Je m’assieds tout au bout. Au cas où.', 'doute']),
  'feuille.mio.attente': tour('feuille.tour.attente', 'mio',
    ['J’ai laissé le deuxième bol sur la table. Kaede dit que ça prend la poussière. Je le lave tous les soirs, alors non.'],
    ['J’ai appris à siffler. Kaede dit que non. Kaede n’écoute jamais jusqu’au bout.', 'ruse'],
    ['Je marche fort dans le couloir, maintenant. Comme ça, si quelqu’un m’attend, il peut dormir.', 'peine']),
  'feuille.gorobei.bouillon': tour('feuille.tour.bouillon', 'gorobei',
    ['Goûte. Non, ne dis rien. Ta tête a parlé, et elle a été blessante.', 'ruse'],
    ['Cette casserole-là me boude. Je l’ai appelée « la petite » devant un client.', 'joie'],
    ['Assieds-toi. Debout, tu avales trop vite, et après tu vas raconter partout que c’était chaud.']),
  'feuille.gorobei.compte': tour('feuille.tour.compte', 'gorobei',
    ['Je coupe encore une portion de trop chaque midi. C’est mon poignet qui se souvient. Moi, il ne me dit rien.', 'peine'],
    ['J’ai essayé d’en couper une de moins. Le couteau s’est arrêté tout seul. On s’est regardés, lui et moi.', 'doute'],
    ['Un client a demandé à qui étaient ces baguettes. J’ai répondu que c’était pour décorer. Depuis, il en veut aussi.', 'joie']),
  'feuille.otsuru.ourlet': tour('feuille.tour.otsuru', 'otsuru',
    ['Tes manches sont trop courtes de deux doigts. Tu grandis, ou tu tends trop les bras vers les gens.', 'ruse'],
    ['Ne bouge pas. Voilà. Tu avais un fil qui dépassait. Maintenant c’est moi qui l’ai, et je ne sais pas d’où il vient.', 'doute'],
    ['On dit que j’ai la main froide. C’est l’aiguille. La main, elle est glaciale.', 'joie']),
  'feuille.kaede.cle': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'J’ai treize clés au mur et douze courriers. Hier soir, je trouvais ça normal.', { mood: 'doute' }],
        ['kaede', 'La treizième ouvre la chambre du fond. Je dis à tout le monde que c’est un débarras.'],
      ],
      pick: [
        { text: 'Venez voir avec moi.', to: 'avec' },
        { text: 'Donnez-la-moi. Je vous dirai.', to: 'seul' },
      ],
    },
    avec: { say: [['kaede', 'Non. Si je reconnais quelque chose, je ne saurai plus tenir ce comptoir. Et si je ne reconnais rien, ce sera pire.', { mood: 'peur' }]], to: 'fin' },
    seul: { say: [['kaede', 'Tu me diras tout. Même ce qui me donne tort. Surtout ça.']], to: 'fin', do: { bond: ['kaede', 1] } },
    fin: { say: [['kaede', 'Ne range rien. Une chambre rangée ne raconte plus que celui qui a rangé.']] },
  } },
  'feuille.mio.bols': { who: 'mio', start: 'a', nodes: {
    a: {
      say: [
        ['mio', 'Attention, j’ai fait un tas. Si tu marches dedans, tu recommences.'],
        ['mio', 'Tu sors de la chambre du débarras. Il y a quoi, dedans ?'],
        ['hero', 'Un lit. Des chaussettes dépareillées. Et sous le banc, un dessin de toi, avec un trop grand chapeau.'],
        ['mio', 'Fais voir.'],
        ['mio', 'Ce n’est pas un chapeau. C’est quelqu’un qui me porte sur ses épaules. Je ne sais pas qui j’ai dessiné.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Ton frère. Il s’appelle Nao.', to: 'dire' },
        { text: 'Et toi, tu as une idée ?', to: 'demander' },
        { text: '[Prendre l’autre balai]', to: 'balai' },
      ],
    },
    balai: {
      say: [
        ['mio', 'Tu balaies mal. Tu pousses, il faut tirer.'],
        ['mio', 'On m’a appris ça. Quelqu’un derrière moi, avec ses mains sur mes mains. Il se trompait aussi.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Il s’appelle Nao. C’est ton frère.', to: 'dire' },
        { text: 'Elles étaient comment, ses mains ?', to: 'demander' },
      ],
    },
    dire: {
      say: [
        ['mio', 'Je n’ai pas de frère. J’ai deux bols, c’est tout.'],
        ['hero', 'Pourquoi deux ?'],
        ['mio', 'Parce qu’un, ça fait du bruit quand on le pose.'],
        ['mio', 'Il est gentil ?', { mood: 'peur' }],
        ['hero', 'Il te laisse gagner aux osselets et il jure que non.'],
        ['mio', 'Alors c’est pour ça que je gagne contre le mur.', { mood: 'peine' }],
      ],
      to: 'question', do: [{ set: ['mio.sait', 'nom'] }, { bond: ['mio', 1] }],
    },
    demander: {
      say: [
        ['mio', 'Quelqu’un de grand qui sent la pluie. Et qui marche fort exprès pour que je l’entende rentrer.'],
        ['hero', 'Pourquoi exprès ?'],
        ['mio', 'Parce que je ne dors pas tant que je n’ai pas entendu. Cette nuit, j’ai dormi quand même. Je suis fâchée contre moi.', { mood: 'peine' }],
        ['mio', 'Je n’ai pas inventé, hein ? On n’invente pas une odeur.', { mood: 'peur' }],
        ['hero', 'Non. On n’invente pas une odeur.'],
      ],
      to: 'question', do: [{ set: ['mio.sait', 'odeur'] }, { bond: ['mio', 1] }],
    },
    question: {
      say: [
        ['mio', 'Et moi, s’il revient et que je ne le reconnais pas, il fera quoi ?', { shot: 'close' }],
      ],
      pick: [
        { text: 'Il fera l’idiot jusqu’à ce que tu ries.', to: 'idiot' },
        { text: 'Je ne sais pas. Je serai là aussi.', to: 'la' },
      ],
    },
    idiot: { say: [['mio', 'Ça marche sur moi, ça. Ne lui dis pas.', { mood: 'joie' }]], to: 'fin', do: { set: ['mio.promesse', 'rire'] } },
    la: { say: [['mio', 'D’accord. Tu te mettras entre nous deux, au début. Après tu te pousseras.']], to: 'fin', do: { set: ['mio.promesse', 'place'] } },
    fin: { say: [['mio', 'Je vais laisser la lampe de la cour allumée. Ça coûte de l’huile. Tu diras à Kaede que c’est toi.', { mood: 'ruse' }]] },
  } },
}

export const quests = {
  'feuille.chambre': {
    kind: 'main', title: 'La treizième clé', auto: true, if: { done: 'feuille.place' },
    steps: [
      { kind: 'talk', who: 'kaede', talk: 'feuille.kaede.cle', goal: 'Au relais, Kaede ne quitte plus des yeux le tableau des clés. Va la voir.', do: [{ give: 'cle-treize' }] },
      {
        kind: 'find', goal: 'Ouvre la chambre du fond avec la treizième clé, puis fais le tour de la cour.',
        spots: [
          { at: village(-3.2, 101, { name: 'Chambre du fond' }), name: 'Porte de la chambre', note: 'La clé tourne sans forcer. Le lit est au carré, tiré par quelqu’un qui a appris hier. Nao dort en travers et accuse l’oreiller.' },
          { at: village(3.6, 104, { name: 'Remise du relais' }), name: 'Vieilles sandales', note: 'Sur le seuil de la remise. La gauche est usée au talon, la droite à la pointe. Il freine d’un pied et repart de l’autre.' },
          { at: village(-4, 90, { name: 'Banc de la cour' }), name: 'Dessin sous le banc', note: 'Une petite fille très haute, très contente. Dessous, deux jambes que personne n’a pris la peine d’expliquer.' },
        ],
      },
      { kind: 'talk', who: 'mio', talk: 'feuille.mio.bols', goal: 'Montre le dessin à Mio, qui balaie la cour.' },
      {
        kind: 'trial', game: 'fantome', at: village(-3.2, 101, { name: 'Chambre du fond', r: 5 }), goal: 'Remets la chambre de Nao comme il l’a laissée.',
        with: {
          name: 'Nao',
          objects: [
            { name: 'Oreiller', hint: 'Mio entend souvent quelqu’un accuser son oreiller à travers la cloison.', spot: 'par terre, côté porte' },
            { name: 'Sac de courrier', hint: 'Otsuru a remarqué une épaule gauche plus basse que l’autre.', spot: 'au clou de gauche' },
            { name: 'Bol à graines', hint: 'Kaede balaie des écorces de courge sous la fenêtre sans savoir d’où elles tombent.', spot: 'sur le rebord de la fenêtre' },
            { name: 'Osselets', hint: 'Mio joue contre le mur, et le mur répond toujours du même endroit.', spot: 'au pied de la cloison' },
          ],
          echo: [
            ['nao', 'Si je lui dis ce soir, je gâche sa nuit. Si je lui dis demain, je gâche la mienne.', { mood: 'doute' }],
            ['nao', 'Je vérifie d’abord. Une heure, deux au plus. Je laisse la lampe.'],
            ['nao', 'C’est drôle. J’ai oublié pourquoi j’ai mis mes sandales.', { mood: 'peur' }],
          ],
        },
      },
    ],
    reward: [{ xp: 120 }, { money: 30 }],
  },
}

export const items = {
  'cle-treize': { name: 'Treizième clé', kind: 'key', text: 'L’étiquette est vierge. Le trou de la ficelle, lui, a servi des années.' },
}
