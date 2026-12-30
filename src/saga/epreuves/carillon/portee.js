import { outline } from './decor.js'

// The score: a strip of paper that runs towards the stone. A hollow sign is a
// wanted note, a full one is a sound really in flight, the pennant is the place
// where a sound appears when its rope is pulled now. Everything heard is here.
const css = `
.portee{position:fixed;z-index:6;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(640px,calc(100vw - 704px));min-width:470px;pointer-events:none;filter:drop-shadow(0 6px 14px #070d2199)}
.portee[hidden]{display:none}
.voile{position:fixed;z-index:5;inset:0;width:100vw;height:100dvh;pointer-events:none}
.voile[hidden]{display:none}
body.carillon .ruse .ruBanner{top:max(26%,186px)}body.carillon .ruse .ruSpeech{bottom:66px;width:min(860px,74vw)}
@media (max-width:1100px),(max-height:480px){.portee{left:auto;right:max(10px,env(safe-area-inset-right));transform:none;width:min(520px,58vw);min-width:0}body.carillon .ruse .ruBanner{top:44%}body.carillon .ruse .ruSpeech{bottom:46px}}
`
const paper = '#fff3d6', inkBlue = '#1b2138', sun = '#ff8a24', jade = '#14806a', verm = '#c1331c', head = 30, line = 27, foot = 6
const hex = (c) => '#' + c.toString(16).padStart(6, '0')
export const second = (x) => Math.abs(x).toFixed(1).replace('.', ',') + ' s'

export function score() {
  const page = typeof document === 'undefined' ? null : document
  if (!page) return { show() {}, draw() {}, veil() {}, clear() {} }
  if (!page.getElementById('porteeStyle')) {
    const sheet = page.createElement('style')
    sheet.id = 'porteeStyle'
    sheet.textContent = css
    page.head.append(sheet)
  }
  const strip = page.createElement('canvas'), lids = page.createElement('canvas'), pen = strip.getContext('2d'), dark = lids.getContext('2d')
  strip.className = 'portee'
  lids.className = 'voile'
  strip.hidden = lids.hidden = true
  page.body.append(lids, strip)
  page.body.classList.add('carillon')
  let wide = 0, high = 0

  const sign = (g, id, x, y, r) => {
    g.beginPath()
    outline(id, r).forEach(([a, b], i) => (i ? g.lineTo(x + a, y - b) : g.moveTo(x + a, y - b)))
    g.closePath()
  }
  const leaf = (g, x, y, r) => {
    g.beginPath()
    g.moveTo(x - r, y + r * 0.7)
    g.quadraticCurveTo(x - r * 0.7, y - r, x + r, y - r * 0.8)
    g.quadraticCurveTo(x + r * 0.6, y + r * 0.9, x - r, y + r * 0.7)
  }
  const slipper = (x, y, on) => {
    pen.beginPath()
    pen.ellipse(x, y, 8, 4, -0.35, 0, 7)
    pen.fillStyle = on ? verm : '#fff6db30'
    pen.fill()
    if (!on) return
    pen.beginPath()
    pen.ellipse(x + 3, y - 1.6, 4.4, 3.4, -0.35, 3, 6.4)
    pen.fillStyle = '#ffd9a0'
    pen.fill()
  }
  const text = (t, x, y, size, color, align = 'left', weight = 700, max) => {
    pen.font = `${weight} ${size}px LeafText, system-ui, sans-serif`
    pen.fillStyle = color
    pen.textAlign = align
    pen.fillText(t, x, y, max)
  }
  function fit(canvas, g, w, h) {
    const k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k)
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W
      canvas.height = H
    }
    g.setTransform(k, 0, 0, k, 0, 0)
    g.clearRect(0, 0, w, h)
  }
  return {
    show(on) { strip.hidden = !on },
    // rows    [{ sign, color, name, note, on, help: [seconds…] }]
    // marks   [{ row, at, state, gap, leaf }]    sounds [{ row, at, leaf, hidden, by }]
    // window  half width of the good zone        horizon seconds shown after now
    // beat    somebody beats time: when, within a second, the blows fall
    draw({ now, rows, marks = [], sounds = [], window: slack, horizon, title, slips, limit, mood, beat = null }) {
      const w = strip.clientWidth, small = w < 480, label = small ? 82 : 124, pitch = small ? 25 : line, h = head + rows.length * pitch + foot + (mood ? 24 : 0)
      if (!w) return
      if (w !== wide || h !== high) {
        strip.style.height = h + 'px'
        wide = w
        high = h
      }
      fit(strip, pen, w, h)
      pen.textBaseline = 'middle'
      // Paper, with a slight slant like the other panels of the game.
      pen.beginPath()
      pen.moveTo(3, 2)
      pen.lineTo(w - 1, 5)
      pen.lineTo(w - 4, h - 2)
      pen.lineTo(1, h - 5)
      pen.closePath()
      pen.fillStyle = paper
      pen.fill()
      pen.fillStyle = inkBlue
      pen.beginPath()
      pen.moveTo(3, 2)
      pen.lineTo(w - 1, 5)
      pen.lineTo(w - 2, head - 5)
      pen.lineTo(3, head - 5)
      pen.fill()
      text(title, 14, head / 2 - 1, small ? 13 : 15, '#fff6db', 'left', 700, w - 40 - limit * 19)
      for (let i = 0; i < limit; i++) slipper(w - 18 - i * 19, head / 2 - 1, i < slips)
      const x0 = label + 16, scale = (w - x0 - 16) / horizon, x = (at) => x0 + (at - now) * scale, y = (row) => head + pitch * (row + 0.5), r = small ? 7 : 8.6
      pen.save()
      pen.beginPath()
      pen.rect(0, head - 4, w - 5, h - head)
      pen.clip()
      rows.forEach((row, i) => {
        const Y = y(i)
        if (row.on) {
          pen.fillStyle = '#ff8a2433'
          pen.fillRect(4, Y - pitch / 2 + 1, w - 10, pitch - 2)
          pen.fillStyle = sun
          pen.fillRect(4, Y - pitch / 2 + 1, 5, pitch - 2)
        }
        pen.strokeStyle = '#1b213844'
        pen.lineWidth = 1
        pen.beginPath()
        pen.moveTo(x0, Y)
        pen.lineTo(w - 8, Y)
        pen.stroke()
        if (row.sign) {
          sign(pen, row.sign, 22, Y, r * 0.9)
          pen.fillStyle = hex(row.color)
          pen.fill()
        }
        text(row.name, 38, Y + (row.note ? -4 : 1), small ? 11 : 13, inkBlue, 'left', 700, label - 34)
        if (row.note) text(row.note, 38, Y + 7.5, small ? 9 : 10, '#8a4a1a', 'left', 600, label - 34)
      })
      // One faint line per second: what the chalk circles say on the ground.
      pen.strokeStyle = beat === null ? '#1b21381f' : '#b0552e66'
      pen.lineWidth = beat === null ? 1 : 2
      for (let k = Math.ceil(now - (beat ?? 0)) + (beat ?? 0); k < now + horizon; k++) {
        pen.beginPath()
        pen.moveTo(x(k), head)
        pen.lineTo(x(k), head + rows.length * pitch)
        pen.stroke()
      }
      rows.forEach((row, i) => (row.help || []).forEach((lead) => {
        const X = x0 + lead * scale, Y = y(i), hot = marks.some((m) => m.row === i && m.state === 'wait' && !m.leaf && Math.abs(m.at - now - lead) < 0.16)
        pen.strokeStyle = pen.fillStyle = hot ? sun : '#1b2138'
        pen.lineWidth = hot ? 3 : 1.6
        pen.beginPath()
        pen.moveTo(X, Y - pitch / 2 + 3)
        pen.lineTo(X, Y + pitch / 2 - 3)
        pen.stroke()
        pen.beginPath()
        pen.moveTo(X, Y - pitch / 2 + 2)
        pen.lineTo(X + (hot ? 15 : 11), Y - pitch / 2 + 6)
        pen.lineTo(X, Y - pitch / 2 + 11)
        pen.fill()
      }))
      for (const m of marks) {
        const X = x(m.at), Y = y(m.row)
        if (X < x0 - 70 || X > w + 20) continue
        const { sign: id, color } = rows[m.row]
        if (m.state === 'wait' || m.state === 'gone') {
          pen.globalAlpha = m.state === 'gone' ? 0.3 : 1
          if (!m.leaf) {
            pen.fillStyle = '#1b213814'
            pen.fillRect(X - slack * scale, Y - pitch / 2 + 4, 2 * slack * scale, pitch - 8)
          }
          pen.lineWidth = 2.4
          pen.strokeStyle = m.leaf ? '#8a6a2c' : hex(color)
          pen.setLineDash(m.leaf ? [3, 3] : [])
          m.leaf ? leaf(pen, X, Y, r * 1.1) : id ? sign(pen, id, X, Y, r * 1.1) : pen.beginPath()
          if (!id && !m.leaf) pen.ellipse(X, Y, r * 1.3, r * 0.95, 0, 0, 7)
          pen.fillStyle = paper
          pen.fill()
          pen.stroke()
          pen.setLineDash([])
          pen.globalAlpha = 1
        } else {
          const ok = m.state === 'ok', X1 = Math.max(X, x0 + 4)
          pen.strokeStyle = ok ? jade : verm
          pen.lineWidth = 3.4
          pen.beginPath()
          if (ok) {
            pen.moveTo(X1 - 7, Y)
            pen.lineTo(X1 - 2, Y + 6)
            pen.lineTo(X1 + 8, Y - 7)
          } else {
            pen.moveTo(X1 - 6, Y - 6)
            pen.lineTo(X1 + 6, Y + 6)
            pen.moveTo(X1 + 6, Y - 6)
            pen.lineTo(X1 - 6, Y + 6)
          }
          pen.stroke()
          if (m.gap && Math.abs(m.gap) > 0.05) text((m.gap < 0 ? 'trop tôt ' : 'trop tard ') + second(m.gap), X1 + 13, Y + 1, 11, ok ? jade : verm)
        }
      }
      for (const o of sounds) {
        const X = x(o.at), Y = y(o.row)
        if (o.hidden || X < x0 - 4 || X > w + 20) continue
        const { sign: id, color } = rows[o.row], tail = pen.createLinearGradient(X, 0, X + 46, 0)
        tail.addColorStop(0, hex(color) + 'aa')
        tail.addColorStop(1, hex(color) + '00')
        pen.fillStyle = tail
        if (!o.leaf) pen.fillRect(X, Y - 3.5, 46, 7)
        o.leaf ? leaf(pen, X, Y, r) : sign(pen, id ?? 'rond', X, Y, r)
        pen.fillStyle = o.leaf ? '#b8873a' : hex(color)
        pen.fill()
        pen.lineWidth = 2
        pen.strokeStyle = '#fff'
        pen.stroke()
      }
      // The stone: where every sound must land.
      pen.fillStyle = '#7d766b'
      pen.fillRect(x0 - 3, head - 3, 6, rows.length * pitch + 4)
      pen.fillStyle = '#ffffff66'
      pen.fillRect(x0 - 3, head - 3, 2, rows.length * pitch + 4)
      pen.restore()
      if (mood) {
        const Y = h - 18, a = label + 16, b = w - (small ? 96 : 132)
        text(mood.name, 14, Y, small ? 11 : 13, inkBlue, 'left', 700, label - 6)
        pen.fillStyle = '#1b21381f'
        pen.fillRect(a, Y - 4, b - a, 8)
        const mid = (a + b) / 2, tip = mid + (mood.value * (b - a)) / 2
        pen.fillStyle = mood.value < -0.5 ? '#3d5a8c' : mood.value > 0.65 ? verm : jade
        pen.fillRect(Math.min(mid, tip), Y - 4, Math.abs(tip - mid), 8)
        pen.fillRect(tip - 2, Y - 8, 4, 16)
        text(mood.text, w - 14, Y, small ? 11 : 12.5, inkBlue, 'right', 700, small ? 88 : 124)
      }
    },
    // Closed eyelids. Drops fall in the stone, one per second: that is all there is.
    veil(k, { sign: id, color, name, drops = 0, part = 0, word } = {}) {
      lids.hidden = k <= 0
      if (k <= 0) return
      const w = innerWidth, h = innerHeight, g = dark
      fit(lids, g, w, h)
      for (const s of [-1, 1]) {
        const edge = h / 2 - s * (h / 2) * (1 - k), swell = h * 0.16 * (1 - k)
        g.beginPath()
        g.moveTo(0, s < 0 ? h : 0)
        g.lineTo(0, edge)
        g.quadraticCurveTo(w / 2, edge - s * swell, w, edge)
        g.lineTo(w, s < 0 ? h : 0)
        g.fillStyle = '#0c0f1f'
        g.fill()
      }
      if (k < 0.98) return
      // Lashes, drawn from inside.
      g.strokeStyle = '#2a3358'
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(w * 0.12, h * 0.47)
      g.quadraticCurveTo(w / 2, h * 0.545, w * 0.88, h * 0.47)
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, X = w * (0.12 + 0.76 * t), Y = h * (0.47 + 0.075 * 2 * t * (1 - t))
        g.moveTo(X, Y)
        g.lineTo(X + (t - 0.5) * 46, Y + 20)
      }
      g.stroke()
      g.textBaseline = 'middle'
      g.textAlign = 'center'
      if (id) {
        sign(g, id, w / 2, h * 0.27, 30)
        g.fillStyle = hex(color)
        g.fill()
        g.font = '700 20px LeafText, system-ui, sans-serif'
        g.fillStyle = '#fff6db'
        g.fillText(name, w / 2, h * 0.27 + 54)
      }
      for (let i = 0; i < drops; i++) {
        const X = w / 2 + (i - 3) * 44, last = i === drops - 1
        g.beginPath()
        g.arc(X, h * 0.64, 8, 0, 7)
        g.fillStyle = '#8fd8e6'
        g.fill()
        if (!last) continue
        g.beginPath()
        g.ellipse(X, h * 0.64, 8 + 30 * part, 4 + 15 * part, 0, 0, 7)
        g.strokeStyle = `rgba(143,216,230,${1 - part})`
        g.lineWidth = 2
        g.stroke()
      }
      if (word) {
        g.font = '700 24px LeafText, system-ui, sans-serif'
        g.fillStyle = '#ffce8b'
        g.fillText(word, w / 2, h * 0.76)
      }
    },
    clear() {
      strip.remove()
      lids.remove()
      page.body.classList.remove('carillon')
    },
  }
}
