import { bindings } from './gamepad.js'
import { t } from './i18n.js'
import { preference, remember } from './preferences.js'

let labels
let simple = false
export const simplePad = () => simple && !!labels

export function setupSimplePad() {
  // The practice link overrides the preference for this visit only.
  simple = new URLSearchParams(location.hash.slice(1)).has('manette') || preference('padSimple') !== '0'
  const toggle = document.getElementById('padSimpleToggle')
  toggle.setAttribute('aria-pressed', String(simple))
  toggle.onclick = () => {
    simple = !simple
    remember('padSimple', simple ? '1' : '0')
    toggle.setAttribute('aria-pressed', String(simple))
    padHints(labels)
  }
}
const keys = {}
const keyName = (code) => ({ Space: 'Espace', Escape: 'Échap' })[code] || code.replace(/^(Key|Digit)/, '')
for (const [i, base, modified] of bindings) {
  keys[keyName(base)] = [i]
  if (modified) keys[keyName(modified)] = [4, i]
}
keys.C = keys.Y
const touchKeys = {
  U: 'Frappe',
  H: 'Duel',
  J: 'Carnet',
  K: 'Techniques',
  E: 'Technique',
  O: 'Sceau',
  B: 'Menu',
}

export function hint(key) {
  if (document.body.classList.contains('touch')) return touchKeys[key] || key
  if (!labels || !keys[key]) return key
  if (simplePad()) {
    if (key === 'C') return labels[2]
    if (key === 'Espace') return labels[1]
  }
  return keys[key].map((i) => labels[i]).join('+')
}
export const zoomHint = () =>
  document.body.classList.contains('touch')
    ? 'Pince l’écran'
    : labels
      ? labels[4] + ' + stick droit'
      : 'Molette'

export function padHints(layout) {
  labels = layout
  document.body.classList.toggle('padSimple', simplePad())
  if (labels) document.getElementById('simplePadSetting').hidden = false
  document.body.classList.toggle('usingPad', !!labels)
  document.getElementById('menuLabel').textContent = labels ? 'Pause' : 'Menu'
  for (const el of document.querySelectorAll('#hud kbd, .skillBar b')) {
    el.dataset.key ??= el.textContent
    el.textContent = hint(el.dataset.key)
  }
  if (!labels) return
  const [a, b, x, y, lb, rb, lt, rt, view, start] = labels
  const guide = [
    [
      ['Se déplacer', 'Stick gauche'],
      ['Sprinter · gravir un mur', lt + ' + direction'],
      ['Sauter · double saut', a + ' · deux fois'],
      ['Planer en descente', 'Maintenir ' + a],
      ['Caméra · recentrer', 'Stick droit · R3'],
      ['Zoom', lb + ' + stick droit ↕'],
      ['Parler · lire la suite', y],
      ['Entrer dans un bâtiment · sortir', lt + ' + ' + y],
      ['Utiliser un objet · manger ou boire', x + ' · ' + rt],
      ['Choisir un objet à proximité', '← ou →'],
      ['Carnet des shinobis', view],
      ['Monde · carte locale', hint('G') + ' · ' + hint('M')],
      ['Portrait · tenue', hint('P') + ' · ' + hint('N')],
      ['Vue aérienne · interface', hint('B') + ' · ' + hint('I')],
      ['Pause · reprendre', start],
    ],
    [
      ['Frapper · enchaîner', 'Maintenir ' + x],
      ['Dégainer · ranger', 'L3'],
      ['Esquive · super saut', b + ' · ' + rb],
      ['Super saut en duel', rb + ' + ' + a],
      ['Défier · quitter le duel', '↓'],
      ['Frappe lourde · charger', y + ' · <span>maintenir</span> ' + y],
      ['Garde en duel', 'Maintenir ' + rb],
      ['Parade · riposte', rb + ' <span>juste avant le coup, puis</span> ' + x],
      ['Projeter · poursuivre', x + ' ' + x + ' ' + y + ' <span>puis</span> ' + a],
      ['Tourbillon de zone', [x, x, x, y].join(' ')],
      ['Relance après un gros choc', x + ' <span>à nouveau</span>'],
      ['Permutation · changer d’adversaire', rb + ' <span>en encaissant</span> · R3'],
      ['Écraser en plein vol', y],
      ['Transformation · retour', hint('O')],
      ['Répertoire de techniques', '↑'],
      ['Changer de technique', '← ou →'],
      ['Lancer la technique', rt],
      ['Raccourcis 1 à 4', lb + ' + ' + [a, b, x, y].join(' / ')],
      ['Raccourci 5', hint('5')],
    ],
  ]
  if (simplePad()) {
    guide[0] = [
      ['Se déplacer · choisir', 'Stick gauche'], ['Sprinter · gravir un mur', 'Stick à fond'],
      ['Agir · valider', x], ['Menu', 'Maintenir ' + x],
      ['Sauter · retour', b], ['Planer en descente', 'Maintenir ' + b],
    ]
    guide[1] = [
      ['Avancer et frapper', 'Maintenir ' + x], ['Esquiver ou sauter un balayage', b],
      ['Se protéger', 'Tout relâcher'], ['Menu du combat', 'Maintenir ' + b],
    ]
  }
  document.querySelectorAll('.padGuide dl').forEach((list, i) => {
    list.innerHTML = guide[i].map(([name, value]) => '<dt>' + name + '</dt><dd>' + value + '</dd>').join('')
  })
  const hints = {
    padNav:
      lb +
      ' / ' +
      rb +
      '   Onglets     ·     ' +
      a +
      '   Valider     ·     ' +
      b +
      '   Retour     ·     Stick droit   Défiler',
    padPeople:
      a +
      '   Portrait     ·     ' +
      x +
      '   Incarner     ·     ' +
      y +
      '   Défier     ·     ' +
      lt +
      ' / ' +
      rt +
      '   Page',
    padPortrait: '← →   Portraits     ·     ' + b + '   Retour',
    padArts: lb + ' / ' + rb + '   Familles     ·     ' + x + '   Raccourcis     ·     ' + b + '   Retour',
    padSlots: '← →   Choisir la case   ·   ' + a + '   Attribuer',
    padAtlas:
      a +
      '   Choisir     ·     ' +
      b +
      '   Retour     ·     ' +
      x +
      '   Viser au centre     ·     ' +
      lt +
      ' / ' +
      rt +
      '   Zoom',
  }
  if (simplePad()) {
    const confirm = x + ' ' + t('Valider') + '   ·   ' + b + ' ' + t('Retour')
    const common = t('Stick gauche') + '   ' + t('Choisir') + '    ·    ' + confirm
    for (const key of Object.keys(hints)) hints[key] = common
    hints.padPeople = x + '   Portrait    ·    ' + b + '   ' + t('Retour')
    hints.padPortrait = '← → ' + t('Portraits') + '   ·   ↑ ↓ ' + t('Action') + '   ·   ' + confirm
    hints.padSlots = ''
  }
  for (const [id, value] of Object.entries(hints)) document.getElementById(id).textContent = value
  for (const [id, value] of Object.entries({
    portraitPlay: a,
    portraitMeet: x,
    portraitDuel: y,
    portraitUlt: rt,
    exitArts: b,
    equipArt: a,
  }))
    document.getElementById(id).dataset.pad = simplePad() ? (id === 'exitArts' ? b : x) : value
}
