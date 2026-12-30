// Les invités gardent le nom, le titre et le modèle de leur fiche du carnet.
// Leur poste habituel reste géré par le village, hors des conversations.
import { residents } from '../../encounters.js'
import { legends } from '../../castPlaces.js'
import { talks, quests, items } from './ichiraku.js'
import * as equipe from './equipe.js'
import * as voix from './voix.js'

const voices = {
  naruto: 'Parle avant de réfléchir. Tient les promesses dont tout le monde a oublié le début.',
  sakura: 'Remonte du symptôme au geste. Tendre quand ses mains travaillent.',
  sasuke: 'Voit le détail qui manque. Ne répète rien.',
  kakashi: 'Pose une question anodine au moment où les autres croient avoir fini.',
  iruka: 'Connaît les élèves à leur écriture.',
  hinata: 'Désigne avec précision ce que les autres ne voient pas.',
  kiba: 'Discute les conclusions d’Akamaru, rarement son flair.',
  shikamaru: 'Compte les coups d’avance en râlant.',
  ino: 'Franche, particulièrement quand on parle d’entrer dans la tête des autres.',
  choji: 'Sait qui manque à table.',
  lee: 'Note ses efforts et ceux des autres avec le même enthousiasme.',
  tenten: 'Évalue un outil en le prenant en main.',
  neji: 'Décrit avec précision le trajet du chakra.',
  sai: 'Dessine d’abord et s’interroge sur le sens des mots ensuite.',
  yamato: 'Trouve du bois à travailler même dans la pierre.',
  tsunade: 'Tranche vite quand une vie est en jeu.',
  shino: 'Donne la raison avant qu’on la demande.',
  gaara: 'Pèse les conséquences de chaque ordre.',
  temari: 'Distingue les faits des excuses.',
  kankuro: 'Parle des fils comme de ses doigts.',
  onoki: 'Râle pour ne pas céder à l’émotion.',
  kurotsuchi: 'Préfère mettre la main à la pierre.',
  bee: 'Marque la cadence et refuse qu’on la lui impose.',
  darui: 'Économise ses mots, jamais ses gestes.',
  mei: 'Une voix d’hôte, même dans la tourmente.',
  chojuro: 'Doute avant de prendre la parole, tient ensuite à ce qu’il dit.',
  konan: 'Peu de mots. Le papier fait le reste.',
  nagato: 'Reconnaît la souffrance à ce qu’on tait.',
  ayame: 'Retient chaque commande, surtout les plus anciennes.',
  teuchi: 'Compte les gens au nombre de bols qu’il sort.',
  guy: 'Fait des discours à son élève et baisse la voix pour lui épargner un reproche.',
  jiraiya: 'Plaide pour la beauté de ses phrases jusque dans les pires ennuis.',
  itachi: 'Laisse à son frère le temps de voir par lui-même.',
  minato: 'Compte les secondes et sait quand il faut attendre.',
  pain: 'Parle des disparus avec la même gravité que des vivants.',
  obito: 'S’attache aux détails qu’il aimerait pouvoir ignorer.',
  orochimaru: 'S’émerveille d’un procédé au pire moment.',
  kushina: 'Protège les silences des autres et rit des siens.',
  hashirama: 'Se réjouit volontiers un peu trop tôt.',
  madara: 'Corrige Hashirama jusque dans les détails.',
}
export const guests = new Map([...residents, ...legends].filter((p) => voices[p.character]).map((p) => [p.character, p]))
export default {
  talks: { ...talks, ...equipe.talks, ...voix.talks },
  quests: { ...quests, ...equipe.quests, ...voix.quests },
  items: { ...items, ...equipe.items, ...voix.items },
  foes: { ...equipe.foes, ...voix.foes },
  people: {
    ...equipe.people,
    ...voix.people,
    ...Object.fromEntries([...guests].map(([character, { name, role }]) => [
      'shinobi.' + character, { character, name, role, voice: voices[character] },
    ])),
  },
}
