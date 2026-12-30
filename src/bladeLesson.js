import { control, device } from './saga/melee/keys.js'
import { t } from './i18n.js'

// Each line is confirmed by the contact events, never by key presses.
export function bladeLesson(duel, hud) {
  const panel = document.createElement('div')
  panel.id = 'bladeLesson'
  panel.hidden = true
  hud.append(panel)
  let chain = '', layout, expires = 0
  const rows = [['Brise-lame', 'UYY'], ['Grand arc', 'UYUU'], ['Envol', 'UYUY']].map(([label, code]) => {
    const row = document.createElement('div')
    const title = document.createElement('b')
    row.append(title)
    const keys = Array.from(code, key => {
      const el = document.createElement('kbd')
      el.className = key
      row.append(el)
      return el
    })
    panel.append(row)
    return { row, title, label, keys, code }
  })
  function show() {
    const touch = device() === 'touch'
    layout = device()
    for (const { code, keys, title, label } of rows) {
      title.textContent = t(label)
      keys.forEach((key, i) => {
        key.textContent = touch ? code[i] === 'U' ? '●' : '◆' : control(code[i])
      })
    }
  }
  function progress(value) {
    chain = value
    expires = duel.tally.time + 1.1
    for (const { row, keys, code } of rows) {
      const follows = code.startsWith(chain)
      if (chain === code) row.classList.add('done')
      row.classList.toggle('dim', !!chain && !follows)
      keys.forEach((key, i) => key.classList.toggle('lit', follows && i < chain.length))
    }
  }
  duel.watch((event, data) => {
    if (event === 'clear' || event === 'start') {
      panel.hidden = !(event === 'start' && duel.called[1].terms?.blades)
      hud.classList.toggle('bladePractice', !panel.hidden)
      if (!panel.hidden) {
        rows.forEach(({ row }) => row.classList.remove('done'))
        show()
        progress('')
      }
    } else if (!panel.hidden) {
      if (event === 'hit' && !data.strike?.secondary) {
        const m = data.strike
        if (m?.edgeChain && m.step === 1) progress('U')
        else if (m?.edgeLink === 1 && chain === 'U') progress('UY')
        else if (m?.route && m.route.slice(0, -1) === chain) progress(m.route)
        else progress('')
      }
      if (['blocked', 'slipped', 'taken', 'surge'].includes(event)) progress('')
    }
  })
  return () => {
    if (panel.hidden) return
    if (layout !== device()) show()
    if (chain && (!duel.active || duel.tally.time > expires)) progress('')
  }
}
