import { bySite } from './castPlaces.js'
import { lookouts } from './lookouts.js'
import { residents } from './encounters.js'
import { caravan, point, edge, first, stride, random2, ward } from './cityPlans.js'
const $ = (id) => document.getElementById(id)
const { PI, sin, cos, hypot, min, max } = Math
const TAU = PI * 2
const distance = (p, q) => {
  const d = hypot(q.x - p.x, q.z - p.z)
  return d >= 1000 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(d) + ' m'
}
function sheet({ plan, lots, p, yaw }) {
  const canvas = $('boroughChart'),
    c = canvas.getContext('2d')
  const S = canvas.width,
    H = canvas.height,
    R = plan.radius * 1.14,
    k = S / 2 / R
  const { x, z } = p
  const X = (x) => S * 0.5 + x * k,
    Y = (z) => H * 0.5 + z * k
  const dot = (x, y, r, fill) => {
    c.fillStyle = fill
    c.beginPath()
    c.arc(x, y, r, 0, TAU)
    c.fill()
  }
  c.fillStyle = '#ddca99'
  c.fillRect(0, 0, S, H)
  const wash = c.createRadialGradient(S * 0.51, H * 0.55, 30, S * 0.5, H * 0.5, S * 0.64)
  wash.addColorStop(0, '#ffecb9')
  wash.addColorStop(0.79, '#e1cc9a')
  wash.addColorStop(1, '#afa071')
  c.fillStyle = wash
  c.fillRect(0, 0, S, H)
  const line = (path, tint, size = 1) => {
    c.strokeStyle = tint
    c.lineWidth = size
    c.stroke(path)
  }
  for (let i = 0; i < 11; i++) {
    const path = new Path2D()
    path.moveTo((i * S) / 10, 0)
    path.lineTo((i * S) / 10, H)
    path.moveTo(0, (i * H) / 10)
    path.lineTo(S, (i * H) / 10)
    line(path, '#81603748', 1.8)
  }
  c.save()
  const border = new Path2D()
  for (let j = 0; j <= 360; j++) {
    const a = (TAU * j) / 360
    let r = plan.radius
    if (plan.style === 'leaf') {
      let low = 0,
        hi = r
      for (let f = 0; f < 10; f++) {
        r = (low + hi) * 0.5
        const { x, z } = point(plan, r, a)
        if (edge(plan, x, z) > 0) hi = r
        else low = r
      }
    }
    const { x, z } = point(plan, r, a)
    border[j ? 'lineTo' : 'moveTo'](X(x), Y(z))
  }
  border.closePath()
  for (let i = 0; i < 3900; i++) {
    const xx = random2(i, 41) * S,
      zz = random2(i, 381) * H
    if (c.isPointInPath(border, xx, zz)) continue
    const r = random2(i, 59) * 7 + 3
    const desert = ['desert', 'suna', 'iwa'].includes(plan.style)
    dot(xx, zz, r, desert ? '#9b583019' : '#4c6b3b22')
  }
  c.fillStyle = plan.wet ? '#b7bfa5' : '#e5c992'
  c.fill(border)
  line(border, '#76573777', 8)
  line(border, '#523c29', 2)
  c.clip(border)
  for (let i = 0; i < plan.count; i++) {
    const road = new Path2D()
    for (let j = 0; j <= 320; j++) {
      const q = point(plan, first + i * stride, (TAU * j) / 320)
      road[j ? 'lineTo' : 'moveTo'](X(q.x), Y(q.z))
    }
    line(road, '#89643a65', max(4, 21 * k))
    line(road, '#fff1c7', max(2, 13 * k))
  }
  for (let j = 0; j < plan.spokes; j++) {
    const path = new Path2D()
    for (let r = 56; r < plan.radius + 24; r += 16) {
      let a = (TAU * j) / plan.spokes - plan.phase - 0.148 * sin(r * 0.005 + plan.phase)
      const q = point(plan, r, a)
      path[r === 56 ? 'moveTo' : 'lineTo'](X(q.x), Y(q.z))
    }
    line(path, '#9b7857', 6)
    line(path, '#ffebc1', 4)
  }
  if (plan.style === 'iwa') {
    const path = new Path2D()
    for (let z = 72; z <= 296; z += 3) path[z === 72 ? 'moveTo' : 'lineTo'](X(caravan(z)), Y(z))
    for (let x = -104; x <= 104; x += 4)
      path[x === -104 ? 'moveTo' : 'lineTo'](X(x), Y(151 + 8 * sin(x * 0.033)))
    line(path, '#844827', 6)
    line(path, '#ffe7ac', 3)
  }
  for (const v of lots) {
    if (v.kind === 'house') {
      c.save()
      c.translate(X(v.x), Y(v.z))
      c.rotate(-v.a)
      const r = max(1.7, v.k * k * 6.57)
      c.fillStyle = ['#7b583d', '#9c6346', '#674e44', '#b2764c'][v.num % 4]
      c.fillRect(-r, -0.86 * r, 2 * r, 1.72 * r)
      c.restore()
    } else if (v.kind === 'ridge' || v.kind === 'pine' || v.kind === 'tree')
      dot(X(v.x), Y(v.z), v.k * k * 8.42, v.kind === 'ridge' ? '#70503b' : '#667340')
  }
  dot(X(0), Y(0), k * 164, '#ad774260')
  c.restore()
  for (let i = 0; i < 28561; i++) {
    const a = random2(i, 106),
      b = random2(i, 233)
    c.fillStyle = i % 2 ? '#ffffff14' : '#51391a11'
    c.fillRect(a * S, b * H, 1 + random2(i, 5) * 2, 2)
  }
  c.strokeStyle = '#6b462d'
  c.lineWidth = 2
  c.strokeRect(17, 17, S - 34, H - 34)
  c.fillStyle = '#543727'
  c.font = 'bold 34px Georgia'
  c.fillText('N', 65, 72)
  c.fillStyle = '#962e1e'
  c.beginPath()
  c.moveTo(78, 81)
  c.lineTo(99, 144)
  c.lineTo(78, 129)
  c.lineTo(55, 144)
  c.fill()
  c.fillStyle = '#3c3724'
  const scale = plan.radius > 1100 ? 500 : 200
  c.fillRect(52, H - 62, k * scale, 5)
  c.font = 'bold 27px Georgia'
  c.fillText(scale + ' m', 52, H - 78)
  c.save()
  c.translate(X(x), Y(z))
  c.rotate(-yaw)
  c.beginPath()
  c.moveTo(0, -29)
  c.lineTo(21, 19)
  c.lineTo(0, 11)
  c.lineTo(-21, 19)
  c.closePath()
  c.strokeStyle = '#fffcde'
  c.lineWidth = 8
  c.stroke()
  c.fillStyle = '#095966'
  c.fill()
  c.restore()
  return { X: (q) => (X(q.x) / S) * 100, Y: (q) => (Y(q.z) / H) * 100 }
}
export function drawBoroughs(data, onChoice) {
  const { plan, p } = data
  const { X, Y } = sheet(data)
  const list = $('wardList'),
    pins = $('wardPins')
  list.replaceChildren()
  pins.replaceChildren()
  const current =
    hypot(p.x, p.z) < 191 && !(plan.style === 'iwa' && p.z >= 89) ? plan.districts[0] : ward(plan, p.x, p.z)
  const choices = []
  const lookout = lookouts[plan.site.id]
  const stops = lookout ? [...plan.districts, lookout] : plan.districts
  function select(i) {
    for (const [j, row] of choices.entries())
      for (const item of row) item.classList.toggle('selected', j === i)
    const target = stops[i]
    $('visitWard').onclick = () => onChoice(target, i, false)
    $('markWard').onclick = () => onChoice(target, i, true)
  }
  let index = 0
  for (const [i, d] of stops.entries()) {
    const button = document.createElement('button'),
      pin = document.createElement('button')
    pin.className = 'pin'
    if (lookout && (d.kind === 'center' || d === lookout))
      pin.classList.add(d === lookout ? 'below' : 'above')
    pin.title = d.name
    pin.textContent = i + 1
    pin.style.left = X(d) + '%'
    pin.style.top = Y(d) + '%'
    // The market entrance and the centre are only 80 m apart. Keep
    // both labels clickable while the leader tips stay at true scale.
    if (plan.style === 'iwa' && (d.kind === 'center' || d.kind === 'caravan'))
      pin.classList.add(d.kind === 'center' ? 'above' : 'below')
    button.innerHTML =
      '<b>' + (i + 1) + '</b><span>' + d.name + '</span><small>' + distance(p, d) + '</small>'
    const guest = plan.site.id === 'konoha' && i && residents.find((r) => r.atWard && r.wardKind === d.kind)
    const group = (bySite.get(plan.site.id) || []).filter((r) => r.wardKind === d.kind)
    if (guest) group.unshift(guest)
    if (data.tale) data.tale.faces.ward(plan, d, button, pin)
    else if (group.length) {
      pin.title += ' · ' + group.map((a) => a.name).join(', ')
      button.title = pin.title
      const caption = document.createElement('small')
      caption.textContent =
        group.length === 1
          ? group[0].name
          : guest
            ? guest.name + ' + ' + (group.length - 1)
            : group.length + ' rencontres'
      caption.style.cssText = 'display:block;color:#ffcb83'
      button.querySelector('span').append(caption)
    }
    pin.onclick = button.onclick = () => select(i)
    button.ondblclick = () => onChoice(d, i, false)
    choices.push([pin, button])
    pins.append(pin)
    list.append(button)
    if (d === current || (lookout && d === lookout && hypot(p.x - d.x, p.z - d.z) < 9)) index = i
  }
  $('wardTitle').textContent = plan.site.name
  $('wardScale').textContent =
    plan.districts.length +
    (lookout ? ' quartiers + 1 vue   ·   ' : ' quartiers   ·   ') +
    ((2 * plan.radius) / 1000).toFixed(1).replace('.', ',') +
    ' km environ'
  select(index)
  list.scrollTop = Math.max(
    0,
    choices[index][1].getBoundingClientRect().top -
      list.getBoundingClientRect().top +
      list.scrollTop -
      0.4 * list.clientHeight,
  )
}
