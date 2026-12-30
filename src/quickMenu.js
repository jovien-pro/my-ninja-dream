import { hint } from './padHints.js'
import { t } from './i18n.js'

// A short list, navigated like every other menu. Selecting a game action
// dismisses the overlay first so normal action and pause checks still apply.
export function quickMenu(run) {
  const panel = document.getElementById('quickMenu')
  const list = panel.querySelector('nav')
  const heading = panel.querySelector('h2')
  const labels = panel.querySelectorAll('kbd')
  const stack = []
  function close() {
    stack.length = 0
    panel.hidden = true
    list.replaceChildren()
  }
  function focus(index) {
    const n = list.children.length
    const page = stack.at(-1)
    if (!page || !n) return
    page.selected = (index + n) % n
    const button = list.children[page.selected]
    button.focus({ preventScroll: true })
    button.scrollIntoView({ block: 'nearest' })
  }
  function choose(i) {
    const page = stack.at(-1)
    const [label, action] = page.entries[i]
    if (Array.isArray(action)) return show(label, action)
    close()
    run(action)
  }
  function render() {
    const { title, entries, selected } = stack.at(-1)
    heading.textContent = t(title)
    list.replaceChildren()
    entries.forEach(([label, action], i) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = t(label)
      button.classList.toggle('more', Array.isArray(action))
      button.onclick = () => choose(i)
      list.append(button)
    })
    focus(selected)
  }
  function show(title, entries) {
    stack.push({ title, entries: entries.filter(Boolean), selected: 0 })
    panel.hidden = false
    labels[0].textContent = hint('U')
    labels[1].textContent = hint('X')
    render()
  }
  function back() {
    stack.pop()
    stack.length ? render() : close()
  }
  function update(pressed, direction) {
    const page = stack.at(-1)
    if (!page) return
    if (pressed(1) || pressed(9)) return back()
    if (direction) focus(page.selected + (direction === 12 || direction === 14 ? -1 : 1))
    if (pressed(0)) choose(page.selected)
  }
  function key(event) {
    event.preventDefault()
    if (event.repeat) return
    const dir = { ArrowUp: 12, ArrowDown: 13, ArrowLeft: 14, ArrowRight: 15 }[event.code]
    if (dir || event.code === 'Escape') update(i => i === 1 && !dir, dir)
    else if (['Enter', 'Space'].includes(event.code)) document.activeElement?.click()
  }
  panel.onclick = e => { if (e.target === panel) close() }
  panel.querySelector('footer button').onclick = back
  return { show, close, update, key, get open() { return !panel.hidden } }
}
