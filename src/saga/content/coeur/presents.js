// Qui se tient où pendant les scènes à plusieurs. Sans ces fiches, seule la personne que l'étape
// appelle est là : les autres parleraient depuis chez elles, à l'autre bout du village.
// L'étape se retrouve par sa conversation, jamais par son numéro : on peut en ajouter d'autres.
import * as retours from './retours.js'
import * as guerres from './guerres.js'
import * as crue from './crue.js'
import * as examens from './examens.js'
import * as conseil from './conseil.js'
import { PISTE } from './stade.js'

const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })
const quartier = (ward, ahead, side, name, more) => ({ site: 'konoha', ward, ahead, side, name, ...more })
const quests = Object.assign({}, ...[retours, guerres, crue, examens, conseil].map((f) => f.quests))
// Pendant la scène `talk`, et pendant les étapes voisines si `autour` le demande : [-1, 0], [0, 1].
function pendant(quete, talk, autour = [0]) {
  const n = quests[quete].steps.findIndex((s) => s.talk === talk || s.foe === talk)
  if (n < 0) throw new Error('coeur/presents : « ' + talk + ' » n’est plus une étape de ' + quete)
  return { any: autour.map((d) => ({ step: [quete, n + d] })) }
}
// Au bord de la piste, chacun tourné vers le milieu. 4,357 : le sens du quartier du stade.
const bord = (ahead, side, name = 'Bord de la piste') => quartier('arena', ahead, side, name, { yaw: 4.357 - Math.atan2(side - PISTE.side, ahead - PISTE.ahead) })
const auStade = (...autour) => pendant('coeur.maitre', 'coeur.isao.veste', autour)
// Autour d'un point du village, chacun tourné vers le milieu.
const autourDe = (x, z, px, pz, name) => village(px, pz, name, { yaw: Math.atan2(px - x, pz - z) })
const banc = (px, pz) => autourDe(3.8, -19, px, pz, 'Banc du conseil')
const table = (px, pz) => autourDe(0.2, -21, px, pz, 'Table des capitaines')

export const people = {
  // Au treuil de la grande porte : Takeru est descendu avec le héros.
  'coeur.takeru-treuil': { as: 'takeru', at: autourDe(-1.8, 127, 1.2, 125.2, 'Trappe du treuil'), if: pendant('coeur.siege', 'coeur.capitaine') },
  // Le banc de Yorie : la convocation, puis le verdict.
  'coeur.takeru-banc': { as: 'takeru', at: banc(1.6, -18.6), if: { any: [pendant('coeur.examen', 'coeur.yorie.regle', [-1, 0]), pendant('coeur.encrier', 'coeur.yorie.verdict', [-1, 0])] } },
  'coeur.rino-banc': { as: 'rino', at: banc(5.8, -18.4), if: { any: [pendant('coeur.examen', 'coeur.yorie.regle', [-1, 0]), pendant('coeur.encrier', 'coeur.yorie.verdict', [-1, 0])] } },
  // Au pied de la tour, une fois les larcins faits.
  'coeur.takeru-larcin': { as: 'takeru', at: autourDe(0.4, -24.4, -1, -23.4, 'Pied de la tour'), if: pendant('coeur.examen', 'coeur.rino.larcin') },
  // Cette nuit-là, personne du conseil ne doit voir ce qu'on descend : Yorie se promène exprès,
  // Kuzuri mesure sa rivière, et les juges sont déjà partis au col.
  'coeur.yorie-nuit': { as: 'yorie', at: quartier('school', -5, 3, 'Portail de l’école'), if: pendant('coeur.examen', 'coeur.rino.larcin', [-2, -1, 0, 1]), chat: [{ talk: 'coeur.yorie.promenade' }] },
  'coeur.kuzuri-nuit': { as: 'kuzuri', at: quartier('bath', 4, 4, 'Bord de l’eau'), if: pendant('coeur.examen', 'coeur.rino.larcin', [-2, -1, 0, 1]), chat: [{ talk: 'coeur.kuzuri.mesure' }] },
  'coeur.isao-nuit': { as: 'isao', at: village(-1212, -1086, 'Abri des juges, au col'), if: pendant('coeur.examen', 'coeur.rino.larcin', [-2, -1, 0]) },
  // Le cor sonne au col. Les deux autres ont couru aussi.
  'coeur.takeru-cor': { as: 'takeru', at: village(-1209.6, -1085, 'Abri des juges, au col'), if: pendant('coeur.examen', 'coeur.isao.cor') },
  'coeur.rino-cor': { as: 'rino', at: village(-1214.6, -1085, 'Abri des juges, au col'), if: pendant('coeur.examen', 'coeur.isao.cor') },
  // La cuisine de l'école, la nuit de la crue, puis les bols comptés.
  'coeur.gorobei-ecole': { as: 'gorobei', at: quartier('school', -4, -13, 'Cuisine de l’école'), if: pendant('coeur.crue', 'coeur.kaede.bols', [-2, -1]) },
  'coeur.gorobei-bols': { as: 'gorobei', at: quartier('school', -3, 9, 'Préau de l’école'), if: pendant('coeur.crue', 'coeur.kaede.bols') },
  'coeur.rino-bols': { as: 'rino', at: quartier('school', -7.5, 12.5, 'Préau de l’école'), if: pendant('coeur.crue', 'coeur.kaede.bols') },
  // Les gens du bois sont rentrés : on attend le jour sous la porte, puis chacun va aux bains.
  'coeur.benkichi-porte': { as: 'coeur.benkichi', at: village(-0.4, 117.4, 'Allée de la porte'), if: pendant('coeur.convoi', 'coeur.takeru.droite', [-1, 0, 1, 2]) },
  // Asagi laisse le héros à la porte : ce que Takeru dit au talus ne regarde que lui.
  'coeur.asagi-porte': { as: 'coeur.asagi', at: village(-2, 118.6, 'Allée de la porte'), if: pendant('coeur.convoi', 'coeur.takeru.droite', [-1, 0, 1, 2]) },
  'coeur.asagi-eaux': { as: 'coeur.asagi', at: quartier('bath', -5, 6.4, 'Marche des bains'), if: pendant('coeur.convoi', 'coeur.tomoyo.nom') },
  'coeur.takeru-porte': { as: 'takeru', at: village(3.6, 114, 'Talus de la porte'), if: pendant('coeur.convoi', 'coeur.takeru.droite', [1, 2]) },
  'coeur.takeru-bains': { as: 'takeru', at: quartier('bath', -7, 5, 'Marche des bains'), if: pendant('coeur.convoi', 'coeur.tomoyo.nom') },
  // Le stade, un soir de reprise : la poire d'Isao, l'examen (il a ses propres acteurs), la signature.
  'coeur.yorie-stade': { as: 'yorie', at: bord(-2, 7, 'Place de l’arbitre'), if: auStade(-2, -1) },
  'coeur.takeru-stade': { as: 'takeru', at: bord(4.6, -4), if: auStade(-2, -1, 0), chat: [{ if: { all: [auStade(0), { flag: 'chunin.dort' }] }, talk: 'coeur.stade.mouchoir' }, { if: auStade(0), talk: 'coeur.stade.assis' }, { talk: 'coeur.stade.takeru' }] },
  'coeur.rino-stade': { as: 'rino', at: bord(5.4, -2.2), if: auStade(-2, -1, 0), chat: [{ if: { all: [auStade(0), { flag: 'chunin.dort' }] }, talk: 'coeur.stade.pouls' }, { talk: 'coeur.stade.rino' }] },
  'coeur.ryota-stade': { as: 'coeur.ryota', at: bord(5.8, 0), if: auStade(-2, -1, 0), chat: [{ if: { all: [auStade(0), { any: [{ flag: 'chunin.dort' }, { flag: 'chunin.ryota' }] }] }, talk: 'coeur.stade.lit' }, { if: auStade(0), talk: 'coeur.stade.beignet' }, { talk: 'coeur.stade.phrase' }] },
  'coeur.isao-stade': { as: 'isao', at: bord(-6.4, 6), if: auStade(-1) },
  'coeur.kuzuri-stade': { as: 'kuzuri', at: bord(-9, -5, 'Troisième rang'), if: { all: [auStade(-2, -1), { is: ['coeur.encrier', 'montrer'] }] }, chat: [{ talk: 'coeur.stade.kuzuri' }] },
  // Les autres candidats, une fois tout fini. Shinta n'est pas là : on l'a laissé dormir.
  'coeur.tomoe-stade': { as: 'coeur.tomoe', at: bord(4, 4.6), if: auStade(0), chat: [{ talk: 'coeur.stade.main' }] },
  'coeur.yuzu-stade': { as: 'examen.yuzu', at: bord(-4.4, 6.4), if: auStade(0), chat: [{ talk: 'coeur.stade.regle' }] },
  'coeur.ginji-stade': { as: 'examen.ginji', at: bord(2.4, 6.2), if: auStade(0), chat: [{ talk: 'coeur.stade.ginji' }] },
  'coeur.kenta-stade': { as: 'examen.kenta', at: bord(5.6, 2.2), if: auStade(0), chat: [{ if: { is: ['chunin.camp', 'indigo'] }, talk: 'coeur.stade.prenom' }, { talk: 'coeur.stade.bardane' }] },
  'coeur.kenta2-stade': { as: 'examen.kenta2', at: bord(5, 3.6), if: auStade(0), chat: [{ if: { is: ['chunin.camp', 'indigo'] }, talk: 'coeur.stade.bardane2' }, { talk: 'coeur.stade.prenom2' }] },
  // L'examen des huit enfants : Isao crie avant, compte après, et passe la nuit entre les deux.
  'coeur.isao-ecole': { as: 'isao', at: quartier('school', -5, 6, 'Portail de l’école'), if: pendant('coeur.trois', 'coeur.yorie.report') },
  'coeur.isao-berge': { as: 'isao', at: quartier('arena', -9, 11, 'Barrière du stade'), if: pendant('coeur.trois', 'coeur.takeru.neuf', [-1, 0]) },
  'coeur.yorie-relais': { as: 'yorie', at: village(0.8, 95.4, 'Relais des courriers'), if: pendant('coeur.trois', 'coeur.kaede.troisieme') },
  // En haut de la tour. Takeru est arrivé en même temps, à un orteil près.
  'coeur.takeru-sceau': { as: 'takeru', at: village(-1.6, -29, 'Terrasse du sceau'), if: pendant('coeur.sommet', 'coeur.kaede.cloches') },
  // Cinq capitaines, une table, dix thés.
  'coeur.kiyose-table': { as: 'kiyose', at: banc(5.8, -18.4), if: pendant('coeur.passation', 'coeur.yorie.table') },
  'coeur.kiyose-porte': { as: 'kiyose', at: autourDe(-2.6, 120, -4.8, 121.8, 'Pied de la grande porte'), if: pendant('coeur.passation', 'coeur.yorie.oui') },
  'coeur.gonza-table': { as: 'gonza', at: table(0.2, -22.9), if: pendant('coeur.passation', 'coeur.yorie.table'), chat: [{ talk: 'coeur.capitaines.gonza' }] },
  'coeur.hachiro-table': { as: 'hachiro', at: table(2, -21.6), if: pendant('coeur.passation', 'coeur.yorie.table'), chat: [{ talk: 'coeur.capitaines.hachiro' }] },
  'coeur.kinji-table': { as: 'kumo.kinji', at: table(1.3, -19.5), if: pendant('coeur.passation', 'coeur.yorie.table'), chat: [{ talk: 'coeur.capitaines.kinji' }] },
  'coeur.gennai-table': { as: 'kiri.gennai', at: table(-0.9, -19.5), if: pendant('coeur.passation', 'coeur.yorie.table'), chat: [{ talk: 'coeur.capitaines.gennai' }] },
  'coeur.daigen-table': { as: 'ame.daigen', at: table(-1.6, -21.6), if: pendant('coeur.passation', 'coeur.yorie.table'), chat: [{ talk: 'coeur.capitaines.daigen' }] },
}

const seul = (who, text, mood) => ({ who, start: 'a', nodes: { a: { say: [[who, text, { mood }]] } } })
export const talks = {
  'coeur.yorie.promenade': seul('yorie', 'Vous ne m’avez pas vue. Je promène mon tricot, loin de la tour. Allez, ne me faites pas rentrer trop tôt.', 'ruse'),
  'coeur.kuzuri.mesure': seul('kuzuri', 'Merci de ne pas marcher dans l’eau, je la mesure. Elle monte d’un doigt chaque nuit. J’écris tout. Enfin, je noterai en rentrant.', 'calme'),
  'coeur.capitaines.gonza': seul('gonza', 'Thé servi à onze heures quatre. Froid à onze heures vingt. J’ai noté qui n’avait pas bu. Tout le monde.', 'calme'),
  'coeur.capitaines.hachiro': seul('hachiro', 'Mon caporal n’a pas été invité. Il l’a très mal pris. Il a mangé l’invitation.', 'colère'),
  'coeur.capitaines.kinji': seul('kumo.kinji', 'Personne ne voulait passer le sucre en premier. Alors je l’ai mangé. C’est comme ça que ça commence, une guerre, tu crois ?', 'doute'),
  'coeur.capitaines.gennai': seul('kiri.gennai', 'Article douze : un capitaine ne quitte pas la table avant les autres. Nous sommes cinq. Nous avons tous lu l’article douze.', 'épuisé'),
  'coeur.capitaines.daigen': seul('ame.daigen', 'J’ai voulu resservir. Il n’y avait qu’une théière, et elle était fine. Depuis, personne n’ose me regarder.', 'peine'),
}
