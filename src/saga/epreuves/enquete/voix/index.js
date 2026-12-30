import * as t from '../textes.js'
import robe from './robe.js'
import tapis from './tapis.js'
import bille from './bille.js'
import moustache from './moustache.js'
import chaine from './chaine.js'
import main from './main.js'

// The people of each investigation of the story, with their own way of not
// answering. The witnesses named by the quest are enough to find the file. Anybody
// else speaks with the pools of textes.js.
//
//   temper    how to make them talk: craintif (tea), fier (a slap), bavard (silence)
//   title     what the notebook keeps of their talk     gist   the same, as told by somebody else
//   look      what the notebook sees before you choose  gives  how they let something go
//   quote     something they did say, true enough, that also wobbles
//   lies      { clue: [before, [the word at each reading], after] }
//   torn      what they say when you fold, read or throw their statement
//   testimony what the sweeper kept to himself until the last minute
export const cases = [robe, tapis, bille, moustache, chaine, main]

export function voiceOf(own = {}) {
  return {
    ...own,
    tea: { ...t.tea, ...own.tea }, slap: { ...t.slap, ...own.slap }, facts: { ...t.facts, ...own.facts }, quiz: { ...t.quiz, ...own.quiz }, torn: { ...t.torn, ...own.torn },
    gives: own.gives ?? t.gives, bored: own.bored ?? t.bored, interrupts: own.interrupts ?? t.interrupts, broken: own.broken ?? t.hush.broken,
    hurt: own.hurt ?? t.hurt, confession: own.confession ?? t.reactions, wrong: own.wrong ?? t.verdicts.wrong, over: own.over ?? t.verdicts.over, eaten: own.eaten ?? t.verdicts.eaten, water: own.water ?? t.water,
  }
}
export function castOf(options) {
  const found = cases.find((c) => options.witnesses.some((w) => c.people[w.who])) ?? { id: 'defaut', piece: 'defaut', testimony: t.testimony, people: {} }
  const known = new Map()
  return {
    ...found,
    voice(who) {
      if (!known.has(who)) known.set(who, voiceOf(found.people[who]))
      return known.get(who)
    },
  }
}
