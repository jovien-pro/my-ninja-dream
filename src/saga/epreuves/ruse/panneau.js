import { commands } from './commandes.js'
import { style } from './panneauStyle.js'
import { hint, simplePad } from '../../../padHints.js'

// What a trial shows on top of the street: a rule, gauges, a notebook, a
// question. Without a page (tests), it keeps the same state and draws nothing.
//   show({ title, rows, gauges, versus, prompt, clock })
//     rows    [{ text, tone }]        tone: ok, bad, now, dim
//     gauges  [{ name, value, tone, from, to }]   from/to: the good zone
//     versus  [{ name, score }, { name, score }]
//     prompt  { act: 'Frappe', move: 'Vise' }
//   ask({ who, text, options: [{ text, note, off }], cancel }, (index) => …)
const page = () => (typeof document === 'undefined' ? null : document)
const escape = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

export const reading = (text) => 0.9 + String(text).trim().split(/\s+/).length / 3

export function panel() {
  const doc = page(), keys = commands()
  const state = { title: '', rows: [], gauges: [], versus: null, prompt: null, clock: null, banner: null, speech: null, question: null, focus: 0 }
  const log = []
  let root, parts, drawn = {}, answer = null, age = 0, dirty = true, over = false
  if (doc) {
    if (!doc.getElementById('ruseStyle')) {
      const sheet = doc.createElement('style')
      sheet.id = 'ruseStyle'
      sheet.textContent = style
      doc.head.append(sheet)
    }
    root = doc.createElement('section')
    root.className = 'ruse'
    root.innerHTML = '<div class="ruTop"></div><div class="ruBanner" role="status"></div><aside class="ruBoard"></aside><div class="ruSpeech" aria-live="polite"></div><div class="ruAsk"></div><div class="ruKeys"></div><button type="button" class="ruAct"></button><i class="ruVeil"></i>'
    doc.body.append(root)
    doc.body.classList.add('inRuse')
    parts = Object.fromEntries(['Top', 'Banner', 'Board', 'Speech', 'Ask', 'Keys', 'Act'].map((k) => [k, root.querySelector('.ru' + k)]))
    parts.Act.onpointerdown = (e) => {
      e.preventDefault()
      parts.Act.setPointerCapture(e.pointerId)
      keys.press(true)
    }
    parts.Act.onlostpointercapture = parts.Act.onpointerup = parts.Act.onpointercancel = () => keys.press(false)
    parts.Ask.onclick = (e) => {
      const b = e.target.closest('button')
      if (b) choose(Number(b.dataset.i))
    }
  }
  function choose(i) {
    const q = state.question
    if (!q || age < 0.22 || !q.options[i] || q.options[i].off) return false
    const reply = answer
    state.question = answer = null
    dirty = true
    log.push({ kind: 'pick', text: q.options[i].text })
    reply?.(i)
    return true
  }
  function move(step) {
    const q = state.question, n = q.options.length
    for (let k = 1; k <= n; k++) {
      const i = (state.focus + step * k + n * k) % n
      if (!q.options[i].off) {
        state.focus = i
        dirty = true
        return
      }
    }
  }
  const put = (name, html) => {
    if (drawn[name] === html) return
    drawn[name] = html
    parts[name].innerHTML = html
    parts[name].hidden = !html
  }
  function draw() {
    if (!root) return
    const { title, rows, gauges, versus, prompt, clock, banner, speech, question, focus } = state
    const bar = (g) => `<li class="${g.tone || ''}"><span>${escape(g.name)}</span><i>${g.from !== undefined ? `<u style="left:${100 * g.from}%;right:${100 - 100 * g.to}%"></u>` : ''}<b style="width:${Math.round(1000 * Math.min(1, Math.max(0, g.value))) / 10}%"></b></i></li>`
    put('Top', (versus ? `<div class="ruVs">${versus.map((v) => `<span><small>${escape(v.name)}</small><strong>${escape(v.score)}</strong></span>`).join('<em>·</em>')}</div>` : '')
      + (clock === null ? '' : `<div class="ruClock">${escape(clock)}</div>`) + (gauges.length ? `<ul>${gauges.map(bar).join('')}</ul>` : ''))
    put('Banner', banner ? `<div class="${banner.tone}"><small>${escape(banner.label)}</small><strong>${escape(banner.text)}</strong></div>` : '')
    put('Board', rows.length ? `<h3>${escape(title)}</h3><ol>${rows.map((r) => `<li class="${r.tone || ''}">${escape(r.text)}</li>`).join('')}</ol>` : '')
    put('Speech', speech && !question ? `<p><b>${escape(speech.name)}</b>${escape(speech.text)}</p>` : '')
    put('Ask', question ? `<div>${question.text ? `<p>${question.who ? `<b>${escape(question.who)}</b>` : ''}${escape(question.text)}</p>` : ''}${question.options.map((o, i) =>
      `<button type="button" data-i="${i}" class="${i === focus ? 'on' : ''}" ${o.off ? 'disabled' : ''}>${escape(o.text)}${o.note ? `<small>${escape(o.note)}</small>` : ''}</button>`).join('')}</div>` : '')
    put('Keys', prompt && !question ? [prompt.move && `<span><kbd class="mv"></kbd>${escape(prompt.move)}</span>`, prompt.act && `<span><kbd class="ac"></kbd>${escape(prompt.act)}</span>`].filter(Boolean).join('') : '')
    const act = question ? 'Choisir' : prompt?.act || ''
    if (drawn.act !== act) {
      drawn.act = parts.Act.textContent = act
      parts.Act.hidden = !act
    }
    root.classList.toggle('asking', !!question)
    // The rule goes under the gauges, and a line still being said above the question.
    root.style.setProperty('--ruTop', parts.Top.hidden ? '0px' : parts.Top.offsetTop + parts.Top.offsetHeight + 10 + 'px')
    doc.body.classList.toggle('ruseAsk', !!question)
    if (question) doc.body.style.setProperty('--ruAsk', parts.Ask.offsetHeight + 'px')
  }
  return {
    state, log,
    get asking() { return !!state.question },
    show(next) {
      for (const [k, v] of Object.entries(next)) state[k] = v
      dirty = true
    },
    // A new rule, a reversal, a verdict. The log lets a test measure the pace.
    banner(text, label = 'Nouvelle règle', tone = 'rule', seconds = reading(text) + 1.2) {
      state.banner = { text, label, tone, left: seconds }
      log.push({ kind: tone, text })
      dirty = true
    },
    speak(name, text, seconds = reading(text) + 0.6) {
      state.speech = { name, text, left: seconds }
      dirty = true
    },
    get shown() { return !!root },
    // A cut: the set has moved, or the hero has. hold: dark until the next call.
    veil(hold = false) {
      const v = root?.querySelector('.ruVeil')
      if (!v) return
      v.classList.toggle('held', hold)
      v.classList.remove('on')
      void v.offsetWidth
      if (!hold) v.classList.add('on')
    },
    hush() {
      state.speech = null
      dirty = true
    },
    ask(question, reply) {
      state.question = { ...question, options: question.options.map((o) => (typeof o === 'string' ? { text: o } : o)) }
      state.focus = Math.max(0, state.question.options.findIndex((o) => !o.off))
      answer = reply
      age = 0
      dirty = true
    },
    dismiss() {
      state.question = answer = null
      dirty = true
    },
    choose,
    // Reads the commands of this frame. A question takes them all.
    read(input, dt) {
      const c = keys.read(input, dt)
      if (root && simplePad()) {
        const key = hint('U')
        if (key !== drawn.simpleAction) {
          drawn.simpleAction = key
          root.style.setProperty('--ruButton', JSON.stringify(key))
        }
      }
      age += dt
      if (state.banner && (state.banner.left -= dt) <= 0) {
        state.banner = null
        dirty = true
      }
      if (state.speech && (state.speech.left -= dt) <= 0) {
        state.speech = null
        dirty = true
      }
      const asked = !!state.question
      if (asked) {
        if (c.pulse === 'up' || c.pulse === 'left') move(-1)
        else if (c.pulse === 'down' || c.pulse === 'right') move(1)
        if (Number.isInteger(input?.pick)) choose(input.pick)
        else if (c.pressed) choose(state.focus)
        c.x = c.y = 0
        c.pulse = null
        c.pressed = c.held = c.released = false
      }
      if (dirty && !over) {
        dirty = false
        draw()
      }
      return { ...c, asking: asked }
    },
    clear() {
      over = true
      state.question = answer = null
      root?.remove()
      if (doc && !doc.querySelector('.ruse')) doc.body.classList.remove('inRuse', 'ruseAsk')
    },
  }
}
