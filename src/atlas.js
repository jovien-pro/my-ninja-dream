import { t, language } from './i18n.js'
import { paths } from './paths.js'
import { province } from './provinces.js'
import { sample } from './relief.js'
import { sites as locations, lands, bounds } from './geography.js'
import { printMap, lookup, hamlet } from './atlasPrint.js'

const sites = locations
  .concat(paths)
  .map((s) =>
    s.kind === 'town' && s.description.startsWith('Le village caché') ? { ...s, kind: 'leaf' } : s,
  )
const maxZoom = 960
const icons = {
  close: 'M5 5L19 19M5 19L19 5',
  plus: 'M4 12H20M12 4V20',
  minus: 'M4 12H20',
  center:
    'M12 2V6M12 18V22M2 12H6M18 12H22M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',
  fit: 'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
  pin: 'M5 21V3M5 4Q8 1 12 4T20 4V14Q16 17 12 14T5 14',
  travel: 'M3 11L21 3L13 21L11 13Z',
  search: 'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15L21 21',
  leaf: 'M2 4Q12 7 22 4M3 7H21M6 8L5 21M18 8L19 21M3 12H21M12 8V12',
  trail: 'M4 20H13C21 20 21 12 13 12H10C2 12 2 4 10 4H17M14 1L17 4L14 7',
  town: 'M3 11L12 3L21 11M5 10V20H19V10M10 20V14H14V20M2 20H22',
  landmark: 'M2 19L9 5L13 13L16 8L22 19ZM7 10L10 12L11 10',
  sea: 'M2 8Q5 5 8 8T14 8T22 8M2 13Q5 10 8 13T14 13T22 13M2 18Q5 15 8 18T14 18T22 18',
  arrow: 'M4 12H20M13 5L20 12L13 19',
  back: 'M20 12H4M11 5L4 12L11 19',
  list: 'M4 6H20M4 12H20M4 18H20',
}
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  icons[k] +
  '"/></svg>'
const btn = (id, label, k, text = '') =>
  '<button data-op="' +
  id +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  icon(k) +
  text +
  '</button>'
const clean = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
const number = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })
const km = (a, b) => {
  const d = Math.hypot(a.x - b.x, a.z - b.z) / 1000
  if (d < 1) return number.format(Math.round(d * 1000)) + ' m'
  return number.format(d < 10 ? d : Math.round(d)) + ' km'
}
const region = new Map(lands.map((l) => [l.id, l.name]))
const landName = (s) =>
  s.biome === 'ocean' ? 'Haute mer' : region.get(s.country) || s.country || 'Haute mer'
const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi))
const { west, east, north, south } = bounds
const centerX = (east + west) * 0.5,
  centerZ = (north + south) * 0.5
const rose =
  '<svg viewBox="-54 -54 108 108" aria-hidden="true"><g fill="none" stroke="currentColor"><circle r="33" stroke-width=".8"/><circle r="30" stroke-width=".5"/><circle r="22" stroke-width="3" stroke-dasharray=".6 2.85"/>' +
  Array.from(
    { length: 8 },
    (_, i) =>
      '<g transform="rotate(' +
      45 * i +
      ') scale(' +
      (i % 2 ? 0.59 : 0.91) +
      ')"><path d="M-6 0L0 -39L6 0Z" fill="#f1dab0"/><path d="M0 0L0 -39L6 0Z" fill="' +
      (i ? 'currentColor' : '#a33322') +
      '"/></g>',
  ).join('') +
  '<circle r="5" fill="#af3d29"/></g><g font-family="Georgia,serif" text-anchor="middle" fill="currentColor" font-size="12"><text y="-38">N</text><text x="43" y="4">E</text><text y="47">S</text><text x="-43" y="4">O</text></g></svg>'
const crest =
  '<svg viewBox="0 0 64 62" aria-hidden="true"><circle cx="32" cy="31" r="26" fill="#b63f2e"/><g stroke="#ffe0a2" stroke-width="2.1" fill="none"><path d="M5 49L20 34L24 36L35 20L52 43L46 42L57 50M27 33L33 31L36 33L39 30L47 39M9 52H41M29 56H51M5 24H23Q28 24 27 21H14Q10 19 14 17H23M42 13H59M48 18H62"/></g></svg>'
const labels = {
  trail: 'Itinéraire libre',
  leaf: 'Village caché',
  town: 'Localité',
  landmark: 'Site remarquable',
  sea: 'Navigation',
}
function layout() {
  return (
    '<div class="at-head">' +
    crest +
    '<h1>Atlas du monde ninja</h1><span>忍 界 地 図</span>' +
    btn('local', 'Carte locale', 'back', '<b>Carte locale</b>') +
    btn('close', 'Fermer l’atlas', 'close') +
    '</div>' +
    '<div class="at-stage"><canvas tabindex="0" aria-label="Carte du monde. Déplacez-vous avec les flèches et zoomez avec plus ou moins."></canvas><div class="at-rose">' +
    rose +
    '</div><div class="at-tip" hidden></div>' +
    '<div class="at-nav">' +
    btn('in', 'Zoom avant', 'plus') +
    btn('out', 'Zoom arrière', 'minus') +
    btn('fit', 'Vue du monde', 'fit') +
    btn('player', 'Ma position', 'center') +
    '</div>' +
    '<div class="at-mark" hidden>' +
    btn('target', 'Voir le repère', 'pin', '<span></span>') +
    btn('clear', 'Retirer le repère', 'close') +
    '</div>' +
    '<div class="at-ruler"><span></span><i></i></div><div class="at-key"><span>' +
    icon('leaf') +
    'Village caché</span><span><i></i>Localité</span><span><i></i>Site</span><span><i></i>Route</span><span>' +
    icon('travel') +
    'Vous</span></div>' +
    btn('browse', 'Parcourir les lieux', 'list', 'Lieux') +
    '</div>' +
    '<div class="at-index"><div class="at-controls"><div class="at-query">' +
    icon('search') +
    '<input type="search" autocomplete="off" placeholder="Rechercher un lieu ou un pays" aria-label="Rechercher un lieu ou un pays"></div>' +
    '<div class="at-filters"><button data-type="all">Tous</button><button data-type="leaf">Villages</button><button data-type="town">Localités</button><button data-type="landmark">Sites</button><button data-type="trail">Routes</button></div>' +
    '<div class="at-count"><span></span><select aria-label="Filtrer par pays"><option value="">Tous les pays</option></select></div></div>' +
    '<div class="at-list" role="list" aria-label="Lieux"></div><div class="at-info" hidden><div class="at-place"><div class="at-district"></div><div class="at-name"></div>' +
    btn('focus', 'Centrer sur le lieu', 'center') +
    btn('dismiss', 'Masquer la fiche', 'close') +
    '</div>' +
    '<p></p><div class="at-detail"><span></span><b></b></div><div class="at-choices">' +
    btn('mark', 'Poser un repère', 'pin', '<span>Repère</span>') +
    btn('go', 'Voyager', 'travel', 'Voyager') +
    '</div></div>' +
    '<div class="at-note"><span class="keyboardTip">Reconstitution originale · Distances estimées</span><span class="padTip" id="padAtlas"></span></div></div>'
  )
}
export function atlas({ position, travel, mark, close, local, tale }) {
  const root = document.createElement('section')
  root.id = 'atlas'
  root.hidden = true
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-modal', 'true')
  root.setAttribute('aria-label', 'Atlas du monde ninja')
  root.innerHTML = layout()
  document.body.append(root)
  const find = (s) => root.querySelector(s),
    field = (s) => find('.at-' + s),
    op = (s) => find('[data-op="' + s + '"]')
  const map = find('canvas'),
    ctx = map.getContext('2d', { alpha: false }),
    stage = field('stage'),
    tip = field('tip'),
    list = field('list')
  const query = find('input'),
    territory = find('select')
  for (const l of [...lands].sort((a, b) => a.name.localeCompare(b.name, 'fr'))) {
    if (sites.some((s) => s.country === l.id)) territory.add(new Option(l.name, l.id))
  }
  const catalogue = [...sites].sort(
    (a, b) => Number(b.major) - Number(a.major) || a.name.localeCompare(b.name, 'fr'),
  )
  const aliases = {
    konoha: 'konohagakure feuille hokage',
    suna: 'sunagakure sable kazekage',
    kumo: 'kumogakure nuages raikage',
    kiri: 'kirigakure brume mizukage',
    iwa: 'iwagakure roche tsuchikage',
    ame: 'amegakure pluie',
    taki: 'takigakure cascade',
    oto: 'otogakure son',
    kusa: 'kusagakure herbe',
    uzu: 'uzushiogakure tourbillon',
    newleaf: 'boruto',
    rail: 'train boruto',
    yuga: 'yugakure',
    narutobridge: 'pont naruto tazuna',
    ryuran: 'louran roran tour perdue',
    jomae: 'jomaegakure',
    hoshi: 'hoshigakure etoile',
    blackmarket: 'marché du silence marche noir boruto',
    death: 'terrain entrainement 44',
    myoboku: 'mont myoboku crapauds',
    ryuchi: 'ryuuchi ryuchido serpent boruto',
    genbu: 'ile tortue genbu',
    mistport: 'kirigakure boruto',
    craft: 'boruto',
  }
  const index = new Map()
  let indexedLanguage
  function indexPlaces() {
    if (indexedLanguage === language()) return
    indexedLanguage = language()
    for (const s of catalogue) {
      const country = landName(s)
      const area = province(s.id)?.name
      index.set(s, clean([s.name, t(s.name), country, t(country), aliases[s.id], area, t(area)].join(' ')))
    }
    field('rose').querySelector('text:last-child').textContent = indexedLanguage === 'en' ? 'W' : 'O'
  }
  let mapArt,
    player,
    selected,
    hover,
    focusRow,
    active = 'all',
    w,
    h,
    dpr,
    minScale,
    scale,
    x,
    z,
    frame
  let results = [],
    hits = [],
    lastFocus,
    waypoint
  const ordered = [...sites].sort(
    (a, b) => Number(b.major) - Number(a.major) || Number(b.kind === 'leaf') - Number(a.kind === 'leaf'),
  )
  const projected = (p) => ({ x: w * 0.5 + (p.x - x) * scale, y: h * 0.5 + (p.z - z) * scale })
  const world = (u, v) => ({ x: x + (u - w * 0.5) / scale, z: z + (v - h * 0.5) / scale })
  function schedule() {
    if (!frame && !root.hidden)
      frame = requestAnimationFrame(() => {
        frame = 0
        paint()
      })
  }
  function constrain() {
    x = clamp(x, west, east)
    z = clamp(z, north, south)
    scale = clamp(scale, minScale, minScale * maxZoom)
    schedule()
  }
  function fit() {
    scale = minScale
    x = centerX
    z = centerZ
    constrain()
  }
  function center(p, k = 2.2) {
    x = p.x
    z = p.z
    scale = Math.max(scale, minScale * k)
    constrain()
  }
  function focusSite(s, regional) {
    const nearest = Math.min(
      ...sites.filter((q) => q.id !== s.id).map((q) => Math.hypot(s.x - q.x, s.z - q.z)),
    )
    const local = (Math.min(w, h) * 0.123) / Math.max(nearest, 100)
    const detail = s.id && nearest < 12000 ? local / minScale : 0
    x = s.x
    z = s.z
    scale = regional
      ? minScale * Math.max(2.2, detail)
      : Math.max(scale * 2.35, minScale * 3, minScale * detail)
    constrain()
  }
  function resize(reset) {
    root.style.setProperty('--at-card', field('index').offsetHeight + 'px')
    const ratio = minScale ? scale / minScale : 1
    w = stage.clientWidth
    h = stage.clientHeight
    dpr = Math.min(2, window.devicePixelRatio || 1)
    map.width = Math.round(w * dpr)
    map.height = Math.round(h * dpr)
    minScale = 0.971 * Math.min(w / (east - west), h / (south - north))
    if (reset) fit()
    else {
      scale = minScale * ratio
      constrain()
    }
  }
  function zoom(mult, u = w * 0.5, v = h * 0.5) {
    const anchor = world(u, v)
    scale = clamp(scale * mult, minScale, minScale * maxZoom)
    x = anchor.x - (u - w * 0.5) / scale
    z = anchor.z - (v - h * 0.5) / scale
    constrain()
  }
  function terrain(p) {
    if (p.x < west || p.x > east || p.z < north || p.z > south) return null
    const { dry, region } = lookup(p.x, p.z)
    return {
      ...p,
      name: dry ? 'Point terrestre' : 'Point en mer',
      country: region?.id || (dry ? 'Terres libres' : 'Haute mer'),
      kind: dry ? 'landmark' : 'sea',
      custom: true,
      description:
        (dry
          ? number.format(Math.round(sample(p.x, p.z).height)) + ' m d’altitude · '
          : 'Position libre · ') +
        number.format(Math.abs(p.x) / 1000) +
        ' km ' +
        (p.x < 0 ? (language() === 'en' ? 'W' : 'O') : 'E') +
        ' · ' +
        number.format(Math.abs(p.z) / 1000) +
        ' km ' +
        (p.z < 0 ? 'N' : 'S') +
        ' de Konoha.',
    }
  }
  function filter() {
    const key = clean(query.value).split(' ')
    results = catalogue.filter(
      (s) =>
        (active === 'all' || s.kind === active) &&
        (!territory.value || s.country === territory.value) &&
        key.every((k) => index.get(s).includes(k)),
    )
    if (selected?.id && !results.includes(selected)) {
      selected = null
      field('info').hidden = true
      root.classList.remove('at-selected')
    }
    field('count span').textContent = results.length + ' lieu' + (results.length === 1 ? '' : 'x')
    for (const b of root.querySelectorAll('[data-type]'))
      b.setAttribute('aria-pressed', String(b.dataset.type === active))
    list.replaceChildren()
    focusRow = null
    for (const s of results) {
      const b = document.createElement('button')
      b.className = 'at-entry'
      b.type = 'button'
      b.dataset.place = s.id
      b.innerHTML = '<i>' + icon(s.kind) + '</i><span><b></b><small></small></span><em></em>'
      b.querySelector('b').textContent = s.name
      b.querySelector('small').textContent = landName(s) + (tale()?.faces.row(s.id) || '')
      b.querySelector('em').textContent = km(s, player)
      b.onclick = () => choose(s, true)
      b.onmouseenter = () => {
        hover = s
        schedule()
      }
      b.onmouseleave = () => {
        hover = null
        schedule()
      }
      list.append(b)
      if (s === selected) {
        b.classList.add('at-current')
        focusRow = b
      }
    }
    if (!results.length) {
      const empty = document.createElement('div')
      empty.className = 'at-empty'
      empty.textContent = 'Aucun lieu trouvé.'
      const clear = document.createElement('button')
      clear.textContent = 'Effacer les filtres'
      clear.onclick = showAll
      empty.append(clear)
      list.append(empty)
    }
    list.scrollTop = 0
    schedule()
  }
  function showAll() {
    query.value = ''
    territory.value = ''
    active = 'all'
    filter()
  }
  function browse(show) {
    root.classList.toggle('at-browsing', show)
    op('browse').innerHTML = show ? icon('back') + 'Carte' : icon('list') + 'Lieux'
    op('browse').setAttribute('aria-expanded', String(show))
    op('browse').setAttribute('aria-label', show ? 'Revenir à la carte' : 'Parcourir les lieux')
  }
  function choose(s, focus = false, initial = false) {
    selected = s
    focusRow?.classList.remove('at-current')
    focusRow = s?.id ? [...list.children].find((r) => r.dataset.place === String(s.id)) : null
    if (focusRow) {
      focusRow.classList.add('at-current')
      if (!initial) focusRow.scrollIntoView({ block: 'nearest' })
    }
    field('info').hidden = !s
    root.classList.toggle('at-selected', !!s)
    if (!initial) browse(false)
    if (s) {
      field('district').textContent = landName(s)
      field('name').textContent = s.name
      field('info p').textContent = s.description
      field('detail span').textContent = s.tale ? s.tale : s.custom ? 'Position libre' : province(s.id)?.name || labels[s.kind]
      if (tale()) field('detail span').textContent += tale().faces.row(s.id)
      field('detail b').textContent = km(s, player)
      const marked = player.target && Math.hypot(player.target.x - s.x, player.target.z - s.z) < 1
      op('mark').querySelector('span').textContent = marked ? 'Retirer' : 'Repère'
      op('mark').title = marked ? 'Retirer le repère' : 'Poser un repère'
      op('mark').setAttribute('aria-label', op('mark').title)
      if (focus) focusSite(s, true)
      else if (!initial) {
        const p = projected(s)
        if (p.x < 72 || p.y < 45 || p.x > w - 70 || p.y > h - 65) center(s, 1)
      }
    }
    schedule()
  }
  function pick(u, v) {
    const pin = tale()?.pick(u, v)
    if (pin) return { ...terrain(pin), ...pin }
    if (waypoint) {
      const flag = projected(waypoint)
      if (u >= flag.x - 4 && u <= flag.x + 24 && v <= flag.y + 4 && v >= flag.y - 35) return waypoint
    }
    let best = null,
      near = 16
    for (const obj of hits) {
      const d = Math.hypot(obj.x - u, obj.y - v)
      if (d < near && d < obj.r + (tale()?.faces.left(obj.s.id) ? 12 : 5)) {
        best = obj.s
        near = d
      }
    }
    if (!best)
      for (const obj of hits) {
        const r = obj.label
        if (r && u >= r[0] && u <= r[2] && v >= r[1] && v <= r[3]) return obj.s
      }
    return best
  }
  function paint() {
    if (root.hidden || !mapArt || !w || !h) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    mapArt.draw(ctx, x, z, scale, w, h)
    // The shaded surround is outside the playable sheet. Its edge is
    // visible on elongated screens and after panning to a world boundary.
    const min = projected({ x: west, z: north }),
      max = projected({ x: east, z: south })
    ctx.save()
    ctx.fillStyle = '#182a2c39'
    ctx.beginPath()
    ctx.rect(0, 0, w, h)
    ctx.rect(min.x, min.y, max.x - min.x, max.y - min.y)
    ctx.fill('evenodd')
    ctx.strokeStyle = '#efe4b6a8'
    ctx.lineWidth = 1.1
    ctx.strokeRect(min.x, min.y, max.x - min.x, max.y - min.y)
    ctx.restore()
    const zf = scale / minScale
    const ratio = Math.min(1.13, Math.max(0.82, w / 1120))
    const visible = (p, b = 20) => p.x > -b && p.y > -b && p.x < w + b && p.y < h + b
    const boxes = [
      [0, 0, Math.min(126, w * 0.13), Math.min(126, w * 0.13)],
      [w - 62, 13, w, 201],
      [w * 0.5 - 193, h - 56, w * 0.5 + 193, h],
      [0, h - 67, 152, h],
    ]
    const free = (r, t = 1) =>
      r[0] >= 6 &&
      r[1] >= 5 &&
      r[2] < w - 6 &&
      r[3] < h - 5 &&
      !boxes.some((q) => r[0] < q[2] + t && r[2] > q[0] - t && r[1] < q[3] + t && r[3] > q[1] - t)
    const hero = projected(player),
      flag = player.target && projected(player.target)
    const pins = [
      ...new Set([selected, ...ordered].filter((s) => s && (s === selected || results.includes(s)))),
    ]
    hits = []
    for (const s of pins) {
      const p = projected(s)
      if (!visible(p)) continue
      const hot = s === selected
      if (!hot && s.kind === 'trail' && active === 'all' && zf < 2.1 && !query.value) continue
      if (!hot && !s.major && w < 560 && zf < 1.46) continue
      const r = hot ? 12 : s.major ? 10 : s.kind === 'trail' ? 8 : s.kind === 'leaf' ? 7 : 4
      if (!hot && hits.some((o) => Math.hypot(p.x - o.x, p.y - o.y) < r + o.r + 2)) continue
      hits.push({ ...p, s, r, hot })
      if (hot || s.major) boxes.push([p.x - r, p.y - r, p.x + r, p.y + r], ...(tale()?.faces.room(s.id, p.x, p.y, r) || []))
    }
    if (flag) boxes.push([flag.x - 4, flag.y - 35, flag.x + 22, flag.y])
    boxes.push([hero.x - 10, hero.y - 10, hero.x + 10, hero.y + 10])
    ctx.save()
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.textBaseline = 'middle'
    if (zf > 3.32) {
      for (const o of hits) {
        if (!o.s.id || o.s.kind === 'trail' || (!o.s.major && zf < 6)) continue
        const big = zf > 9,
          hw = big ? 52 : 40,
          ymax = o.y - (o.s.kind === 'leaf' ? 17 : 8)
        const pad = [o.x - hw, ymax - (o.s.kind === 'leaf' ? 62 : 41), o.x + hw, ymax]
        if (hits.some((q) => q !== o && q.x > pad[0] && q.x < pad[2] && q.y > pad[1] && q.y < pad[3]))
          continue
        hamlet(ctx, o.s, o.x, o.y, big)
        boxes.push(pad)
      }
    }
    function letters(str, x, y, align, size, fill, halo, weight = 'bold', family = 'Georgia,serif') {
      ctx.font = weight + ' ' + size + 'px ' + family
      ctx.textAlign = align
      if (halo) {
        ctx.lineWidth = 3.7
        ctx.strokeStyle = halo
        ctx.strokeText(str, x, y)
      }
      ctx.fillStyle = fill
      ctx.fillText(str, x, y)
    }
    const typeAreas = []
    function place(o) {
      const { x, y, s, r, hot } = o
      const size = hot ? 15 : Math.round((s.major ? 15.7 : 13.6) * ratio)
      ctx.font = 'bold ' + size + 'px Georgia,serif'
      const width = ctx.measureText(t(s.name)).width
      for (const [a, b] of [
        [1, -1],
        [-1, -1],
        [1, 1],
        [-1, 1],
        [0, -1],
        [0, 1],
        [1, 0],
        [-1, 0],
      ]) {
        const gap = hot ? 24 : r + 5
        const px = x + a * (gap + width * 0.5),
          py = y + b * (a === 0 ? gap + 9 : 10)
        const rect = [px - width * 0.5 - 2, py - size * 0.59, px + width * 0.5 + 2, py + size * 0.59]
        if (!free(rect, 1)) continue
        if (hot) {
          ctx.fillStyle = '#28373a'
          ctx.fillRect(rect[0] - 4, rect[1] - 3, width + 12, size * 1.18 + 6)
        }
        letters(t(s.name), px, py + 0.5, 'center', size, hot ? '#ffebc4' : '#362e23', hot ? null : '#fff0c7ef')
        o.label = rect
        boxes.push(rect)
        typeAreas.push(rect)
        return
      }
    }
    for (const o of hits) if (o.hot || o.s.major) place(o)
    for (const l of [...lands].sort((a, b) => Number(b.major) - Number(a.major))) {
      const p = projected(l)
      if (!visible(p, 75) || (!l.major && zf < 1.75) || (w < 580 && zf < 1.65)) continue
      const size = Math.round((l.major ? 20 : 15) * Math.min(1.4, ratio * Math.pow(zf, 0.29)))
      const title = t(l.name).toUpperCase()
      ctx.font = 'bold ' + size + 'px Georgia,serif'
      ctx.letterSpacing = size * 0.078 + 'px'
      const width = ctx.measureText(title).width
      const seal = l.kanji && l.major ? size * 1.28 : 0
      for (const off of [0, -0.8, 0.8, -1.7, 1.7, -2.62, 2.62]) {
        const u = p.x,
          v = p.y + off * size
        const rect = [u - width * 0.5 - seal - 2, v - size * 0.75, u + width * 0.5 + 2, v + size * 0.75]
        if (!free(rect, 3)) continue
        letters(title, u, v, 'center', size, '#4e3729', '#f9e3b1b8')
        ctx.letterSpacing = '0px'
        if (seal) {
          ctx.fillStyle = '#ac402b'
          ctx.fillRect(rect[0], v - size * 0.51, size * 1.03, size * 1.03)
          letters(l.kanji.slice(0, 1), rect[0] + size * 0.515, v + 0.7, 'center', size * 0.84, '#ffecbc')
        }
        boxes.push(rect)
        typeAreas.push(rect)
        break
      }
      ctx.letterSpacing = '0px'
    }
    hits = hits.filter(
      (o) =>
        o.hot ||
        o.s.major ||
        !typeAreas.some(
          (r) => o.x + o.r + 2 > r[0] && o.x - o.r - 2 < r[2] && o.y + o.r + 2 > r[1] && o.y - o.r - 2 < r[3],
        ),
    )
    for (const o of hits) if (!o.hot && !o.s.major) boxes.push([o.x - o.r, o.y - o.r, o.x + o.r, o.y + o.r], ...(tale()?.faces.room(o.s.id, o.x, o.y, o.r) || []))
    for (const o of hits)
      if (!o.hot && !o.s.major && (zf > 1.57 || (o.s.kind === 'leaf' && w > 820) || results.length < 12))
        place(o)
    function dot(px, py, r, c, stroke, width = 1.5) {
      ctx.beginPath()
      ctx.arc(px, py, r, 0, Math.PI * 2)
      ctx.fillStyle = c
      ctx.fill()
      if (stroke) {
        ctx.lineWidth = width
        ctx.strokeStyle = stroke
        ctx.stroke()
      }
    }
    const red = '#a93525',
      ivory = '#fff1c8',
      ink = '#213538'
    for (const { x, y, s, r, hot } of hits.slice().reverse()) {
      const village = s.kind === 'leaf'
      ctx.save()
      ctx.translate(x, y)
      if (hot || s === hover) {
        const rim = hot ? 17 : r + 4
        dot(0, 0, rim, '#f8e3ae82', ivory, 4)
        dot(0, 0, rim, '#ffffff00', red, 2)
      }
      if (village || s.major || hot || s.kind === 'trail') {
        dot(0, 0, r + 0.5, village || hot ? red : ink, ivory, 1.9)
        ctx.scale(r / 15, r / 15)
        ctx.translate(-12, -12)
        ctx.strokeStyle = ivory
        ctx.lineWidth = 2.5
        ctx.stroke(new Path2D(icons[s.kind] || icons.pin))
      } else if (s.kind === 'landmark') {
        ctx.rotate(Math.PI * 0.25)
        ctx.fillStyle = '#966520'
        ctx.fillRect(-3, -3, 6, 6)
        ctx.strokeStyle = ivory
        ctx.lineWidth = 1.4
        ctx.strokeRect(-3, -3, 6, 6)
      } else dot(0, 0, 4.2, ink, ivory)
      ctx.restore()
      tale()?.faces.badge(ctx, s.id, x, y, r)
    }
    if (flag) {
      ctx.beginPath()
      ctx.moveTo(hero.x, hero.y)
      ctx.lineTo(flag.x, flag.y)
      ctx.strokeStyle = '#8c3424bd'
      ctx.setLineDash([6, 5])
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.setLineDash([])
      ctx.save()
      ctx.translate(flag.x, flag.y)
      const path = new Path2D('M0 0V-33L24 -26L1 -19V0Z')
      ctx.strokeStyle = ivory
      ctx.lineWidth = 5
      ctx.stroke(path)
      ctx.fillStyle = red
      ctx.fill(path)
      ctx.lineWidth = 1.8
      ctx.strokeStyle = ink
      ctx.stroke(path)
      ctx.restore()
    }
    tale()?.draw(ctx, projected, w, h)
    if (visible(hero)) {
      ctx.save()
      ctx.translate(hero.x, hero.y)
      ctx.rotate(-(player.yaw || 0))
      const arrow = new Path2D('M0 -14L9 9L0 5L-9 9Z')
      ctx.lineWidth = 6
      ctx.strokeStyle = ivory
      ctx.stroke(arrow)
      ctx.fillStyle = '#39d6d4'
      ctx.fill(arrow)
      ctx.lineWidth = 2
      ctx.strokeStyle = '#124450'
      ctx.stroke(arrow)
      ctx.restore()
    }
    ctx.restore()
    const span = (w < 570 ? 77 : 106) / scale / 1000
    const magnitude = 10 ** Math.floor(Math.log10(span))
    const len = [5, 2, 1].find((n) => n * magnitude <= span) * magnitude
    field('ruler span').textContent = len < 1 ? number.format(len * 1000) + ' m' : number.format(len) + ' km'
    field('ruler i').style.width = len * 1000 * scale + 'px'
    op('in').disabled = zf >= maxZoom - 0.001
    op('out').disabled = zf < 1.001
  }
  function payload() {
    const { x, z, name, id } = selected
    return id === undefined ? { x, z, name } : { x, z, name, id }
  }
  const actions = {
    local,
    close,
    in: () => zoom(1.48),
    out: () => zoom(1 / 1.48),
    fit,
    player: () => center(player),
    dismiss: () => choose(null),
    focus: () => focusSite(selected, false),
    browse: () => browse(!root.classList.contains('at-browsing')),
    go: () => travel(payload()),
    target: () => choose(waypoint, true),
    clear: () => mark(null),
    mark: () =>
      mark(
        player.target && Math.hypot(player.target.x - selected.x, player.target.z - selected.z) < 1
          ? null
          : payload(),
      ),
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (b?.dataset.op) actions[b.dataset.op]()
    if (b?.dataset.type) {
      active = b.dataset.type
      filter()
    }
  })
  query.oninput = territory.onchange = filter
  query.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && results.length) {
      e.preventDefault()
      choose(results[0], true)
      query.blur()
    }
  })
  const contacts = new Map()
  const coords = (e) => {
    const r = map.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const pair = () => {
    const [[a, b], [c, d]] = contacts.values()
    return [(a + c) / 2, (b + d) / 2, Math.hypot(a - c, b - d)]
  }
  const leave = () => {
    hover = null
    tip.hidden = true
    schedule()
  }
  let dragging = false,
    origin,
    previous
  map.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    map.setPointerCapture(e.pointerId)
    const pos = coords(e)
    contacts.set(e.pointerId, pos)
    if (contacts.size === 1) {
      dragging = false
      origin = pos
      previous = pos
    } else {
      dragging = true
      previous = pair()
    }
    leave()
  })
  map.addEventListener('pointermove', (e) => {
    const [u, v] = coords(e)
    if (contacts.has(e.pointerId)) {
      contacts.set(e.pointerId, [u, v])
      if (!dragging && Math.hypot(u - origin[0], v - origin[1]) < 4) return
      dragging = true
      map.classList.add('at-drag')
      const next = contacts.size > 1 ? pair() : [u, v]
      x -= (next[0] - previous[0]) / scale
      z -= (next[1] - previous[1]) / scale
      if (next[2] && previous[2]) zoom(next[2] / previous[2], next[0], next[1])
      previous = next
      constrain()
      return
    }
    if (e.pointerType === 'touch' || contacts.size) return
    const target = pick(u, v)
    if (target !== hover) {
      hover = target
      schedule()
    }
    map.style.cursor = hover ? 'pointer' : 'grab'
    if (!hover) {
      tip.hidden = true
      return
    }
    tip.hidden = false
    tip.textContent = hover.name + ' · ' + km(hover, player)
    tip.style.left = clamp(u + 17, 7, w - tip.offsetWidth - 7) + 'px'
    tip.style.top = Math.max(v - 44, 5) + 'px'
  })
  map.onpointerleave = leave
  function release(e) {
    if (!contacts.has(e.pointerId)) return
    contacts.delete(e.pointerId)
    if (!contacts.size) {
      map.classList.remove('at-drag')
      if (!dragging && e.type === 'pointerup') {
        const [u, v] = coords(e),
          s = pick(u, v) || terrain(world(u, v))
        if (s) choose(s)
      }
    } else previous = contacts.size === 1 ? [...contacts.values()][0] : pair()
  }
  map.onpointerup = map.onpointercancel = map.onlostpointercapture = release
  map.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      leave()
      zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 20 : 1), -230, 230) * 0.00255), ...coords(e))
    },
    { passive: false },
  )
  map.addEventListener('keydown', (e) => {
    if (e.key === '+' || e.key === '=') zoom(1.4)
    else if (e.key === '-') zoom(1 / 1.4)
    else if (e.key === 'Home') fit()
    else if (e.key.startsWith('Arrow')) {
      x += (((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')) * 64) / scale
      z += (((e.key === 'ArrowDown') - (e.key === 'ArrowUp')) * 64) / scale
      constrain()
    } else return
    e.preventDefault()
  })
  new ResizeObserver(() => {
    if (!root.hidden) resize(false)
  }).observe(stage)
  new ResizeObserver(() => {
    if (!root.hidden) root.style.setProperty('--at-card', field('index').offsetHeight + 'px')
  }).observe(field('index'))
  function open() {
    if (!root.hidden) return
    indexPlaces()
    lastFocus = document.activeElement
    root.hidden = false
    player = position()
    waypoint = null
    hover = null
    selected = null
    field('mark').hidden = !player.target
    if (player.target) {
      const t = player.target
      op('target').querySelector('span').textContent = t.name || 'Repère'
      waypoint = sites.find((s) => Math.hypot(s.x - t.x, s.z - t.z) < 1) || { ...terrain(t), ...t }
    }
    browse(false)
    showAll()
    const home = [...sites]
      .sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))
      .find((s) => Math.hypot(s.x - player.x, s.z - player.z) < 1300)
    choose(home || null, false, true)
    resize(true)
    map.focus({ preventScroll: true })
    mapArt = printMap()
    paint()
  }
  function hide() {
    if (root.hidden) return
    root.hidden = true
    tip.hidden = true
    contacts.clear()
    dragging = false
    map.classList.remove('at-drag')
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true })
  }
  return {
    open, hide, zoom, browse,
    pan(dx, dy) {
      x += dx / scale
      z += dy / scale
      constrain()
    },
    selectCenter() {
      choose(pick(w / 2, h / 2) || terrain({ x, z }))
    },
  }
}
