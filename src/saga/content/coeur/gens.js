// Personnes communes aux fichiers de « coeur ». Kaede, Rinô, Takeru, Isao, Genjirô,
// Kuzuri et Mio sont définis dans « feuille ».
import { enTournee } from './villes.js'

const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })

export const people = {
  yorie: {
    name: 'Yorie', role: 'Doyenne du conseil', at: village(3.8, -20, 'Banc du conseil'), body: { kind: 8, seed: 71 },
    if: { rank: 1 },
    voice: 'Très âgée, très droite. Coupe la parole pour gagner du temps, pas par mépris. Tricote pendant les séances.',
    chat: [
      { if: { all: [{ is: ['coeur.fin', 'porter'] }, { done: 'coeur.investiture' }] }, talk: 'coeur.yorie.laine' },
      { if: { done: 'coeur.conseil' }, talk: 'coeur.yorie.apres' },
      { if: enTournee, talk: 'coeur.yorie.attend' },
      { talk: 'coeur.yorie.tricot' },
    ],
  },
  ikue: {
    name: 'Ikue Tamori', role: 'La fondeuse', at: { site: 'ruin', x: 0, z: -18, name: 'Fonderie sous le Refuge' }, body: { look: 'ikue' },
    // Elle ne reste en bas que si la cloche est gardée.
    if: { all: [{ flag: 'coeur.refuge' }, { any: [{ not: { done: 'coeur.cloche' } }, { is: ['coeur.fin', 'garder'] }] }] },
    chat: [{ if: { is: ['coeur.fin', 'garder'] }, talk: 'coeur.ikue.dort' }],
    voice: 'Douce, exacte. Ne ment jamais, et prévient avant de faire mal.',
  },
}
export const talks = {
  'coeur.ikue.dort': { who: 'ikue', start: 'a', nodes: {
    a: { say: [
      ['ikue', 'Quatorze onces, soupe comprise. Merci.', { mood: 'épuisé' }],
      ['ikue', 'J’ai rêvé qu’elle chantait. C’était faux. Je n’ai pas corrigé.', { mood: 'joie', shot: 'close' }],
      ['hero', 'Rendormez-vous.', { mood: 'peine' }],
    ] },
  } },
  'coeur.yorie.tricot': { who: 'yorie', start: 'a', nodes: {
    a: { say: [['yorie', 'Un rang par discours. À la fin de l’hiver, le conseil m’aura fait une écharpe. C’est ce qu’il aura produit de plus chaud.', { mood: 'ruse' }]] },
  } },
}
