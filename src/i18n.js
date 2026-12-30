import english from './english.json' with { type: 'json' }
import { preference, remember } from './preferences.js'
import { catalogue } from './skillList.js'

let locale = preference('language') === 'en' ? 'en' : 'fr'
export const language = () => locale
const messages = new Map(Object.entries(english))
// The technique catalogue already includes English names alongside the original readings.
for (const arts of Object.values(catalogue)) {
  for (const { name, alias } of arts) {
    if (alias && !messages.has(name)) messages.set(name, alias.split(' · ')[0])
  }
}

// Support amounts from the running game without baking every possible value
// of a duration, distance or score into the catalogue.
function lookup(text) {
  const match = messages.get(text)
  if (match || !/\d/.test(text)) return match
  const numbers = []
  const template = text.replace(/\d+(?:[,.]\d+)?/g, (value) => {
    numbers.push(value.replace(',', '.'))
    return '#'
  })
  let i = 0
  return messages.get(template)?.replace(/#/g, () => numbers[i++])
}

function phrase(text) {
  const match = lookup(text)
  if (match) return match
  const shot = text.match(
    /^(Après|Enchaîne les signes pendant) ([\d,]+) s (?:de charge, lance|puis crache) (.+?) vers le viseur\. (.+)$/,
  )
  if (shot) {
    const [, action, seconds, shape, effect] = shot
    const charge = action === 'Après' ? 'Charge for' : 'Form hand signs for'
    return (
      charge +
      ' ' +
      seconds.replace(',', '.') +
      ' s, then fire ' +
      phrase(shape) +
      ' toward the crosshair. ' +
      phrase(effect)
    )
  }
  if (text.startsWith('· ')) return '· ' + phrase(text.slice(2))
  if (text.endsWith(' ·')) return phrase(text.slice(0, -2)) + ' ·'
  if (text.includes(' · ')) return text.split(' · ').map(phrase).join(' · ')
  if (text.includes(' → ')) return text.split(' → ').map(phrase).join(' → ')
  if (text.includes(', ')) return text.split(', ').map(phrase).join(', ')
  if (text.includes(' / ')) return text.split(' / ').map(phrase).join(' / ')
  if (text.startsWith('Chez ')) return text.slice(5) + '’s home'
  if (text.startsWith('Agrandir le portrait de '))
    return text.replace('Agrandir le portrait de ', 'Enlarge portrait of ')
  if (text.startsWith('Aperçu de ')) return 'Preview of ' + phrase(text.slice(10))
  const district = text.match(/^(.+) (des? .+|du .+)$/)
  if (district && messages.has(district[1]) && messages.has(district[2]))
    return messages.get(district[2]) + ' ' + messages.get(district[1])
  return text
    .replace(/^Chapitre /, 'Chapter ')
    .replace(/^Rang /, 'Rank ')
    .replace(/^Étape /, 'Stage ')
    .replace(/^Épreuve /, 'Trial ')
    .replace(/^Niveau /, 'Level ')
    .replace(/^Équipe /, 'Team ')
    .replace(/^Maintenir /, 'Hold ')
    .replace(/^Approche-toi de /, 'Approach ')
    .replace(/^(\d+) m d’altitude$/, '$1 m elevation')
    .replace(/ de Konoha\.$/, ' of Konoha.')
    .replace(/^(\d+) lieu(x?)$/, (_, n, many) => n + (many ? ' locations' : ' location'))
    .replace(/ pour ranger$/, ' to sheathe')
    .replace(/ pour dégainer$/, ' to draw')
    .replace(/ pour redevenir /, ' to revert to ')
    .replace(/ pour libérer /, ' to unleash ')
}

function line(source) {
  const key = source.trim().replace(/\s+/g, ' ')
  const translated = phrase(key)
  return translated === key ? source : source.replace(source.trim(), () => translated)
}

export function t(source) {
  if (locale === 'fr' || typeof source !== 'string' || !/[a-zÀ-ž]/i.test(source)) return source
  return source.includes('\n') ? source.split('\n').map(line).join('\n') : line(source)
}

// Text and accessibility labels share the same catalogue. Keep the original text
// on the node so a language change never has to reverse-translate the UI.
const originals = new WeakMap()
const attributes = ['aria-label', 'title', 'placeholder', 'alt']
function render(node, attr) {
  const raw = attr ? node.getAttribute(attr) : node.data
  if (!raw) return
  const last = originals.get(node)?.[attr]
  const source = last?.output === raw ? last.source : raw
  const output = t(source)
  if (output === raw) return
  if (!originals.has(node)) originals.set(node, {})
  originals.get(node)[attr] = { source, output }
  if (attr) node.setAttribute(attr, output)
  else node.data = output
}
function localize(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (/[a-zÀ-ž]/i.test(node.data) && !node.parentElement?.closest('script,style,[translate="no"]'))
      render(node)
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    if (node.matches('script,style,[translate="no"]')) return
    for (const attr of attributes) if (node.hasAttribute(attr)) render(node, attr)
    for (const child of node.childNodes) localize(child)
  }
}

// The journal, prompts and character panels render independently. Only watch
// text changes in English. Position and animation updates never enter this path.
let observer
export function localizeGame() {
  document.documentElement.lang = locale
  observer?.disconnect()
  if (locale === 'fr' && !observer) return
  // Controller bindings use the original key labels even after a language switch.
  for (const key of document.querySelectorAll('#hud kbd, .skillBar b')) key.dataset.key ??= key.textContent
  localize(document.body)
  if (locale === 'fr') return
  observer ??= new MutationObserver((changes) => {
    for (const { type, target, addedNodes, attributeName } of changes) {
      if (!target.isConnected) continue
      if (type === 'attributes') render(target, attributeName)
      else if (type === 'characterData') localize(target)
      else for (const node of addedNodes) localize(node)
    }
  })
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributeFilter: attributes,
  })
}

export function setLanguage(next) {
  if (next === locale || !['fr', 'en'].includes(next)) return
  locale = next
  remember('language', locale)
  localizeGame()
}
