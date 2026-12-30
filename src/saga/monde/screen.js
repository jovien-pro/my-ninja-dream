import { say as t } from './typo.js'
import { beacon } from './beacon.js'
import { hint, simplePad } from '../../padHints.js'

// Everything the saga writes on screen, in one element. The text of the story
// is translated here, whole, because it is then revealed letter by letter.
const make = (tag, name, parent, text) => {
  const el = document.createElement(tag)
  el.className = name
  if (text !== undefined) el.textContent = text
  parent?.append(el)
  return el
}
const set = (el, text) => el.textContent !== text && (el.textContent = text)
const speed = 52

export function screen({ press, choose, skip, bag, action }) {
  const root = make('div', 'saga', document.body)
  root.id = 'saga'
  root.setAttribute('translate', 'no')
  const bars = make('div', 'sagaBars', root)
  const aim = beacon(root)
  // Conversation
  const talk = make('section', 'sagaTalk', root)
  talk.hidden = true
  const choices = make('ol', 'sagaChoices', talk)
  const box = make('div', 'sagaBox', talk)
  const name = make('strong', 'sagaName', box)
  const text = make('p', 'sagaText', box)
  text.setAttribute('aria-live', 'polite')
  const shown = make('span', '', text), rest = make('span', 'sagaRest', text)
  const more = make('i', 'sagaMore', text)
  more.setAttribute('aria-hidden', 'true')
  const leave = make('button', 'sagaSkip', talk, t('Passer'))
  leave.type = 'button'
  const skipKey = make('kbd','',null,'X')
  leave.prepend(skipKey)
  leave.setAttribute('aria-keyshortcuts','X')
  const next = make('span', 'sagaContinue', talk)
  const nextKey = make('kbd', '', next), nextLabel = make('span', '', next)
  const advance = t('Continuer'), answer = t('Valider') + '   ·   ↕ ' + t('Choisir')
  box.tabIndex = 0
  box.setAttribute('role','button')
  box.setAttribute('aria-keyshortcuts','C Enter Space')
  // Walking lines, prompt, goal, news
  const caption = make('p', 'sagaCaption', root)
  const prompt = make('button', 'sagaPrompt', root)
  prompt.type = 'button'
  // The satchel, for a mouse or a finger. On a keyboard it is Tab.
  const satchel = make('button', 'sagaBag', root)
  satchel.type = 'button'
  satchel.append(make('kbd', '', null, 'Tab'), make('span', '', null, t('Sacoche')))
  satchel.onclick = () => bag()
  const journal = make('button', 'sagaBag sagaBook', root)
  journal.type = 'button'
  journal.append(make('kbd', '', null, 'J'), make('span', '', null, t('Journal')))
  const squad = make('button', 'sagaBag sagaTeam', root)
  squad.type = 'button'
  // Under the thumb during a trial. The blow and the jump keep the game's buttons.
  const act = make('button', 'sagaAct', root, t('Agir'))
  act.type = 'button'
  act.onpointerdown = (e) => {
    e.preventDefault()
    act.setPointerCapture(e.pointerId)
    act.classList.add('held')
    action(true)
  }
  act.onpointerup = act.onpointercancel = act.onlostpointercapture = () => {
    if (!act.classList.contains('held')) return
    act.classList.remove('held')
    action(false)
  }
  const goal = make('div', 'sagaGoal', root)
  const goalTitle = make('strong', '', goal), goalText = make('span', '', goal), goalFar = make('small', '', goal)
  const trial = make('div', 'sagaTrial', root)
  const trialName = make('strong', '', trial), trialGoal = make('span', '', trial), trialText = make('em', '', trial)
  const meter = make('meter', '', trial), give = make('button', 'sagaSkip', trial, t('Continuer l’histoire'))
  give.type = 'button'
  const news = make('div', 'sagaNews', root)
  news.setAttribute('role', 'status')
  const title = make('div', 'sagaTitle', root)
  for (const el of [caption, prompt, goal, trial, title]) el.hidden = true

  let full = '', count = 0, options = [], picked = 0, titleLeft = 0, later = null
  const queue = []
  box.onclick = () => press()
  prompt.onclick = () => press()
  leave.onclick = () => skip()
  function mark(i) {
    picked = (i + options.length) % options.length
    ;[...choices.children].forEach((li, j) => li.firstChild.classList.toggle('here', j === picked))
    const row = choices.children[picked]
    if (row && choices.scrollHeight > choices.clientHeight) row.scrollIntoView({ block: 'nearest' })
  }
  const rows = (list) => list.map((c, j) => {
    const li = make('li', '', choices), b = make('button', c.read ? 'read' : '', li)
    b.type = 'button'
    make('kbd', '', b, String(j + 1))
    make('span', '', b, t(c.text))
    b.onclick = () => choose(c.i)
    b.onpointerenter = () => mark(j)
    return b
  })
  return {
    root,
    give,
    journal,
    squad,
    team(members) {
      squad.replaceChildren()
      const portraits = make('span', 'sagaAllies', squad)
      for (const { image, name } of members) {
        const img = make('img', '', portraits)
        img.alt = name
        img.src = image
      }
      if (!members.length) portraits.textContent = '+'
      make('span', '', squad, t('Équipe'))
    },
    // Where the goal is, in the street.
    aim: (...at) => aim.show(...at),
    // Conversation
    line(line) {
      // A title over the street never stays on the faces.
      if (talk.hidden && titleLeft > 0.6) titleLeft = 0.6
      talk.hidden = false
      root.classList.add('talking')
      document.body.classList.add('inScene')
      root.dataset.mood = line.mood
      box.classList.toggle('mine', line.who === 'hero')
      set(name, t(line.name))
      full = t(line.text)
      count = 0
      shown.textContent = ''
      rest.textContent = full
      choices.replaceChildren()
      options = []
      more.hidden = true
    },
    reveal(dt) {
      if (count >= full.length) return true
      const before = Math.floor(count)
      // Punctuation takes a breath, as the voice does.
      count += dt * (/[.!?…:;]/.test(full[before - 1] || '') ? speed * 0.16 : speed)
      const n = Math.min(full.length, Math.floor(count))
      if (n !== before) {
        shown.textContent = full.slice(0, n)
        rest.textContent = full.slice(n)
      }
      return n >= full.length
    },
    finish() {
      count = full.length
      shown.textContent = full
      rest.textContent = ''
    },
    get revealed() { return count >= full.length },
    // What nothing written will cover while this line is said, its answers
    // included: 0 at the top of the picture, 1 at the bottom.
    room(list) {
      const early = list.length > 0 && !options.length
      if (early) rows(list)
      const tall = root.clientHeight || innerHeight, under = list.length ? choices : box
      const free = { top: (parseFloat(getComputedStyle(bars, '::before').height) || 0) / tall, bottom: under.getBoundingClientRect().top / tall }
      if (early) choices.replaceChildren()
      return free
    },
    ready(list) {
      more.hidden = list.length > 0
      if (options.length || !list.length) return
      options = list
      rows(list)
      mark(0)
    },
    move(step) { if (options.length) mark(picked + step) },
    get choice() { return options[picked]?.i },
    pickAt(n) { return options[n]?.i },
    closeTalk() {
      talk.hidden = true
      root.classList.remove('talking')
      document.body.classList.remove('inScene')
      options = []
    },
    // Street
    caption(line) {
      caption.hidden = !line
      if (!line) return
      caption.replaceChildren()
      make('b', '', caption, t(line.name))
      caption.append(' ' + t(line.text))
    },
    prompt(p, key = 'C') {
      prompt.hidden = !p
      if (!p) return
      const label = key + '|' + p.verb + '|' + p.name
      if (prompt.dataset.label === label) return
      prompt.dataset.label = label
      prompt.replaceChildren()
      make('kbd', '', prompt, key)
      make('b', '', prompt, t(p.verb))
      make('span', '', prompt, t(p.name))
    },
    goal(g) {
      goal.hidden = !g
      if (!g) return
      if (goal.dataset.text !== g.text) {
        goal.dataset.text = g.text
        goal.classList.remove('fresh')
        void goal.offsetWidth
        goal.classList.add('fresh')
      }
      set(goalTitle, t(g.title))
      set(goalText, t(g.text))
      set(goalFar, g.far || '')
    },
    trial(s) {
      trial.hidden = !s
      if (!s) return
      set(trialName, t(s.name))
      set(trialGoal, t(s.goal || ''))
      set(trialText, s.text ? t(s.text) : '')
      trial.classList.toggle('resting', !!s.resting)
      meter.hidden = !Number.isFinite(s.meter)
      if (!meter.hidden) meter.value = s.meter
      give.hidden = !s.mercy
    },
    note(kind, head, body) {
      const card = make('div', 'sagaCard ' + kind, news)
      make('b', '', card, t(head))
      if (body) make('span', '', card, t(body))
      queue.push({ card, left: 3.4 + (body?.length || 0) / 22 })
      while (queue.length > 3) queue.shift().card.remove()
    },
    // Somebody met for the first time.
    face({ image, name, role, count, total, letter, place, met, all }) {
      const card = make('div', 'sagaCard met visage', news)
      if (image) {
        const img = make('img', '', card)
        img.src = image
        img.alt = ''
      }
      const text = make('div', '', card)
      make('small', '', text, t('Rencontre') + ' ' + count + ' / ' + total)
      make('b', '', text, t(name))
      make('span', '', text, t(role))
      make('em', '', text, t(place) + ' ' + met + ' / ' + all)
      const mark = make('i', 'rank' + letter, card, letter)
      mark.title = t('Difficulté du duel')
      queue.push({ card, left: 6.5 })
      while (queue.length > 3) queue.shift().card.remove()
    },
    // Full width: a new grade, a town, a chapter.
    // kind 'phase': in the middle of a duel, small and above the heads.
    // In the middle of a conversation it waits for the last word.
    get titled() { return !title.hidden || !!later },
    endOpening() {
      titleLeft = 0
      title.hidden = true
      root.classList.remove('titled')
    },
    title(over, name, under = '', seconds = 4.5, kind = '') {
      if (!talk.hidden && kind !== 'phase') return void (later = [over, name, under, seconds])
      title.replaceChildren()
      title.classList.toggle('phase', kind === 'phase')
      make('small', '', title, t(over))
      make('strong', '', title, t(name))
      if (under) make('span', '', title, t(under))
      title.hidden = false
      root.classList.add('titled')
      titleLeft = seconds
    },
    bars: (on) => bars.classList.toggle('on', on),
    // What the player is in: the signs that do not serve there leave.
    state(trial, duel) {
      document.body.classList.toggle('inTrial', trial)
      document.body.classList.toggle('inDuel', duel)
    },
    tick(dt) {
      if (!talk.hidden) {
        set(skipKey, simplePad() ? hint('X') : 'X')
        if (simplePad()) {
          set(nextKey, hint('U'))
          set(nextLabel, options.length ? answer : advance)
        }
      }
      // The cards wait behind a title, and lose no time there.
      // On a phone they come one after the other: there is no room for three.
      if (titleLeft < 0.6) for (const n of document.body.classList.contains('touch') ? queue.slice(0, 1) : [...queue]) {
        n.left -= dt
        if (n.left < 0.4) n.card.classList.add('leaving')
        if (n.left > 0) continue
        n.card.remove()
        queue.splice(queue.indexOf(n), 1)
      }
      if (titleLeft > 0 && (titleLeft -= dt) <= 0) title.hidden = true
      if (later && talk.hidden && titleLeft <= 0) {
        const words = later
        later = null
        this.title(...words)
      }
      if (titleLeft < 0.6) root.classList.remove('titled')
      title.classList.toggle('leaving', titleLeft < 0.6)
    },
    dispose: () => root.remove(),
  }
}
