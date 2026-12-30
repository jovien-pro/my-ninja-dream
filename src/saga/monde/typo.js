import { t } from '../../i18n.js'

// French puts a space before ! ? : ; » and after «. It must never let the sign
// fall alone on the next line, so it becomes unbreakable. Always applied after
// the translation, which looks sentences up as they are written.
export const tidy = (text) => (typeof text === 'string' ? text.replace(/[ \u202f](?=[!?:;»])/g, '\u00a0').replace(/« /g, '«\u00a0') : text)
export const say = (text) => tidy(t(text))
