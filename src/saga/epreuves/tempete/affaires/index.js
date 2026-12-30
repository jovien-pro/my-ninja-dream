// Who tells the storm. The same three phases, but every town has its own people,
// its own things to lose, and its own idea of good manners.
//   roles   { kaede: id of the book }     props   see decor.js
//   crew    the people of the group that is missing, first the one who speaks
//   texts   same shape as `words` in texte.js, only what changes. A sentence may be
//           signed by somebody else: ['kiri.compas', '…'], see parole.js
// What the quest itself writes always comes on top.
import { reword } from '../../action/roles.js'
import * as kiri from './kiri.js'

const affairs = [[/^l[’']équipage sans nom$/i, kiri]]

export function tale(options = {}) {
  const own = affairs.find(([lost]) => lost.test(String(options?.lost ?? '')))?.[1]
  if (!own) return options ?? {}
  return { ...options, props: options.props ?? own.props, crew: options.crew ?? own.crew, roles: { ...own.roles, ...options.roles }, texts: reword(own.texts, options.texts) }
}
