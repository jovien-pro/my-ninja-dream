import { t } from './i18n.js'
import { preference, remember } from './preferences.js'
import { bondOf } from './biju.js'
import { weaponFor } from './weapons.js'
import { ultimateStyle } from './ultimateStyles.js'
import { comboStyle } from './combos.js'
import { catalogue } from './skillList.js'
import { legends } from './castPlaces.js'
import { portraits } from './castGallery.js'
import { drawBoroughs } from './cityMap.js'
import { PI, TAU, sin, cos, abs, rand } from './geo.js'
import { bridges } from './village.js'
import { residents } from './encounters.js'
import { undress } from './saga/carte/visages.js'
export const places = [
  ['Hauteurs du village', 0, 71, -0.013, 0.061],
  ['Grand pont', 0, 26, 0, 0.056],
  ['Ramen Ichiraku', -0.17, 9, PI * 0.385, -0.082],
  ['Tour du Hokage', 0, -24, 0, -0.294],
  ['Dojo des cerisiers', -56, -19.2, 0, 0.081],
  ['Grande porte', 0, 116.3, PI, -0.123],
  ['Toit du Hokage', 0, -48.52, PI, 0.178],
  ['Sentier de la forêt', 0, 172, 0, -0.199],
]
export const $ = (id) => document.getElementById(id)
function district(p) {
  if (p.z > (abs(p.x) < 17 ? 141 : 147.61)) return 'Sentier de la forêt'
  if (p.z > 116) return 'Grande porte'
  if (p.z < -78) return 'Falaise des Hokage'
  if (p.z < -22 && abs(p.x) < 27) return 'Tour du Hokage'
  if (p.z < -12 && p.z > -49 && abs(p.x + 56) < 15) return 'Dojo des cerisiers'
  if (abs(p.z - 24) < 9) return 'Rives du village'
  if (p.y > 16) return 'Hauteurs du village'
  if (abs(p.x) < 20 && p.z < 17) return 'Rue commerçante'
  if (p.z > 68) return 'Quartier sud'
  if (p.x < -21) return 'Quartier ouest'
  if (p.x > 21) return 'Quartier est'
  return 'Avenue du Hokage'
}
function drawMap(world, p, yaw) {
  let c = $('paper').getContext('2d')
  c.setTransform(4, 0, 0, 3.374, 600, 438.67)
  c.fillStyle = '#e3c696'
  c.fillRect(-150, -130, 300, 332)
  for (let i = 0; i < 32000; i++) {
    c.fillStyle = i % 2 ? '#73482212' : '#fff3c214'
    c.fillRect(rand(-150, 150), rand(-130, 202), rand(0.2, 1.3), rand(0.1, 0.77))
  }
  c.strokeStyle = '#7d4d3369'
  c.lineWidth = 0.45
  for (let j = 0; j < 20; j++) {
    c.beginPath()
    for (let x = -150; x <= 150; x += 0.5)
      c.lineTo(
        x,
        -94 - j * 2.7 + 4 * sin(x * 0.11 + j * 0.41) + 2 * cos(x * 0.59 + j * 0.2) + rand(-0.39, 0.39),
      )
    c.stroke()
  }
  c.lineWidth = 3
  c.strokeStyle = '#934f38'
  c.strokeRect(-148, -124, 296, 269)
  for (let i = 0; i < 351; i++) {
    let x = rand(-146, 146),
      z = rand(153, 196),
      r = rand(2, 7)
    if (Math.abs(x) < 12) continue
    c.fillStyle = i % 2 ? '#58634084' : '#70764680'
    c.beginPath()
    c.arc(x, z, r, 0, TAU)
    c.fill()
  }
  c.fillStyle = '#aa4c31'
  c.fillRect(-6, 182, 12, 6)
  c.fillStyle = '#759293'
  c.fillRect(-150, 17, 300, 14)
  for (let x of bridges) {
    c.fillStyle = '#a24836'
    c.fillRect(x - 4.9, 15, 9.8, 18)
    c.fillStyle = '#db9d6e'
    c.fillRect(x - 3.1, 14, 6.2, 20)
  }
  c.strokeStyle = '#704429'
  c.lineWidth = 0.61
  for (let { x, z, sx, sz, round, tiles } of world.houses) {
    c.fillStyle = tiles >> 16 > 128 ? '#b87950' : '#7a7960'
    c.beginPath()
    if (round) c.arc(x, z, sx, 0, TAU)
    else c.rect(x - sx, z - sz, sx * 2, sz * 2)
    c.fill()
    c.stroke()
  }
  c.fillStyle = '#c35937'
  c.beginPath()
  c.arc(0, -55, 19, 0, TAU)
  c.fill()
  c.stroke()
  c.fillStyle = '#754427'
  c.font = 'bold 8px Georgia'
  c.textAlign = 'center'
  c.fillText(t('Falaise des Hokage').toUpperCase().split('').join(' '), 0, -113)
  c.fillText('N', 133, -104)
  c.beginPath()
  c.moveTo(133, -101)
  c.lineTo(137, -87)
  c.lineTo(133, -91)
  c.lineTo(129, -87)
  c.closePath()
  c.fill()
  // Lead the named callouts out of the cluster of numbered travel pins.
  for (const {
    x,
    z,
    label: [lx, lz],
    atWard,
  } of residents) {
    if (atWard) continue
    c.beginPath()
    c.moveTo(x, z)
    c.lineTo(x + (lx - x) * 0.53, lz)
    c.lineTo(lx, lz)
    c.lineWidth = 2.2
    c.strokeStyle = '#ffefc0'
    c.stroke()
    c.lineWidth = 1.1
    c.strokeStyle = '#183d3b'
    c.stroke()
    c.beginPath()
    c.arc(x, z, 2.15, 0, TAU)
    c.fillStyle = '#183d3b'
    c.fill()
    c.strokeStyle = '#ffefc0'
    c.stroke()
  }
  if (!p) return
  c.translate(p.x, p.z)
  c.rotate(-yaw)
  c.fillStyle = '#152e41'
  c.strokeStyle = '#fff4bc'
  c.lineWidth = 0.84
  c.beginPath()
  c.moveTo(0, -9)
  c.lineTo(4, 4)
  c.lineTo(0, 2)
  c.lineTo(-4, 4)
  c.closePath()
  c.fill()
  c.stroke()
}
export function interfaceGame({
  world,
  light,
  audio,
  travel,
  state,
  visit,
  meet,
  playAs,
  rehearsal,
  challenge,
  onHour,
  kept,
}) {
  let current = '',
    muted = false,
    hour = 0,
    timer,
    prev = ''
  const moments = ['Jour', 'Crépuscule', 'Nuit']
  if (preference('sound') === 'off') muted = audio.mute()
  function updateOptions() {
    $('sound').textContent = 'Son · ' + (muted ? 'Coupé' : 'Activé')
  }
  updateOptions()
  const tags = []
  const heroes = []
  function buildRoster() {
    if (heroes.length) return
    for (const person of [...residents, ...legends]) {
      if (!person.character) continue
      const card = $('peopleCard').content.firstElementChild.cloneNode(true)
      const key = person.character
      card.dataset.character = key
      if (person.pageV4) {
        card.dataset.v4 = person.pageV4
        card.querySelector('h4').title = 'Planches V4 · page ' + person.pageV4
      }
      const art = card.querySelector('.shinobiArt')
      art.setAttribute('aria-label', 'Agrandir le portrait de ' + person.name)
      art.querySelector('img').src = portraits[key]
      art.onclick = () => openPortrait(card)
      card.querySelector('h4').textContent = person.name
      card.querySelector('.shinobiRole').textContent = person.role
      const button = card.querySelector('.fighterActions button')
      button.dataset.meet = key
      button.setAttribute('aria-label', 'Rejoindre ' + person.name)
      button.onclick = () => {
        menu()
        if (state().tale) return state().tale.faces.seek(person)
        meet(person)
      }
      const play = card.querySelector('.playAs')
      play.dataset.play = key
      play.setAttribute('aria-label', 'Incarner ' + person.name)
      play.onclick = () => {
        if (state().tale) return button.click()
        menu()
        playAs(person)
      }
      const duel = document.createElement('button')
      duel.className = 'challengeHere'
      duel.dataset.challenge = key
      duel.textContent = 'Défier'
      duel.setAttribute('aria-label', 'Défier ' + person.name)
      duel.onclick = () => {
        if (state().tale) return
        menu()
        meet(person)
        challenge(person)
      }
      play.after(duel)
      const item = weaponFor(key)?.name
      const bond = bondOf(key)
      const count = catalogue[key].length + (key === 'naruto' ? 45 : 0)
      const loadout = document.createElement('span')
      loadout.className = 'loadout'
      loadout.textContent =
        (bond ? bond.name + '  /  ' : '') +
        (item || (person.beast ? 'Créature' : 'Mains nues')) +
        ' · ' +
        count +
        (count > 1 ? ' arts' : ' art')
      card.querySelector('.shinobiRole').after(loadout)
      $('peopleList').append(card)
      heroes.push({ person, card, spot: card.querySelector('.shinobiSpot span') })
    }
  }
  // Browse the visible results without disturbing the register's filters or scroll position.
  const sheet = $('portraitSheet')
  let selection = [],
    currentPortrait = 0
  function openPortrait(card) {
    selection = heroes.filter((entry) => !entry.card.hidden)
    currentPortrait = selection.findIndex((entry) => entry.card === card)
    showPortrait(0)
    sheet.showModal()
  }
  function showPortrait(delta) {
    currentPortrait = (currentPortrait + selection.length + delta) % selection.length
    const { card, person, spot } = selection[currentPortrait]
    $('portraitImage').src = portraits[person.character]
    $('portraitName').textContent = person.name
    $('portraitRole').textContent = person.role
    $('portraitGear').textContent = card.querySelector('.loadout').textContent
    $('portraitSpot').textContent = spot.textContent
    $('portraitIndex').textContent = currentPortrait + 1 + ' / ' + selection.length
    $('portraitPrev').disabled = $('portraitNext').disabled = selection.length < 2
    $('portraitPlay').textContent = card.querySelector('.playAs').textContent
    const art = ultimateStyle(person.character)
    const combat = comboStyle(person.character, !!weaponFor(person.character))
    $('portraitStyle').hidden = !!state().tale
    $('portraitStyle').firstElementChild.textContent = t(combat.name)
    $('portraitStyle').lastElementChild.textContent = t(combat.tip)
    $('portraitUlt').hidden = !!state().tale || !rehearsal
    $('portraitUltName').textContent = t(art.name)
    $('portraitUlt').style.setProperty('--ink', '#' + art.color.toString(16).padStart(6, '0'))
    sheet.classList.toggle('chosen', card.classList.contains('chosen'))
    state().tale?.faces.sheet(person)
  }
  $('portraitPrev').onclick = () => showPortrait(-1)
  $('portraitNext').onclick = () => showPortrait(1)
  $('portraitClose').onclick = () => sheet.close()
  $('portraitUlt').onclick = () => {
    const { person } = selection[currentPortrait]
    sheet.close()
    menu()
    rehearsal(person)
  }
  sheet.onkeydown = (event) => {
    event.stopPropagation()
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      showPortrait(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }
  sheet.onclick = (event) => {
    if (event.target !== sheet) return
    const rect = sheet.getBoundingClientRect()
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      sheet.close()
  }
  for (const [id, action] of [
    ['portraitPlay', 'play'],
    ['portraitMeet', 'meet'],
    ['portraitDuel', 'challenge'],
  ]) {
    $(id).onclick = () => {
      const { card } = selection[currentPortrait]
      sheet.close()
      card.querySelector('[data-' + action + ']').click()
    }
  }
  const clean = (str) =>
    str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
  const sites = new Map(legends.map((person) => [person.siteId, person.location]))
  for (const [id, label] of [...sites].sort((a, b) => a[1].localeCompare(b[1], 'fr')))
    $('peopleSite').add(new Option(label, id))
  let onlyNew = false
  $('v4Only').onclick = () => {
    onlyNew = !onlyNew
    $('v4Only').setAttribute('aria-pressed', String(onlyNew))
    filterPeople(true)
  }
  function filterPeople(reset) {
    const words = $('peopleSearch').value.trim().split(/\s+/).map(clean)
    const site = $('peopleSite').value
    const { tale } = state()
    let visible = 0
    for (const { person, card, spot } of heroes) {
      const match = clean(
        tale?.faces.words(person) ?? [
          person.name,
          person.role, t(person.role),
          bondOf(person.character) ? 'jinchuriki biju ' + bondOf(person.character).name : '',
          person.pageV4 ? 'v4 ' + person.pageV4 : '',
          person.character === 'pain' ? 'tendo' : '',
          person.character,
          weaponFor(person.character)?.name, t(weaponFor(person.character)?.name),
          spot.textContent,
          person.location || 'Konoha',
        ].join(' '),
      )
      card.hidden =
        (tale ? tale.faces.hides(person, site) : onlyNew && !person.pageV4) ||
        (site === '@biju' ? !bondOf(person.character) : !!site && (person.siteId || 'konoha') !== site) ||
        !words.every((word) => match.includes(word))
      const active = state().fighter === person.character
      card.classList.toggle('chosen', active)
      card.querySelector('.playAs').textContent = active ? 'En jeu' : 'Incarner'
      if (!card.hidden) visible++
    }
    $('noPeople').hidden = !!visible
    $('peopleTotal').textContent = visible + ' / ' + heroes.length
    if (reset) $('peopleList').scrollTop = 0
  }
  $('peopleSearch').oninput = $('peopleSite').onchange = () => filterPeople(true)
  function updateResidents() {
    $('peoplePane').dataset.hour = hour
    $('peopleTime').textContent = moments[hour]
    $('peopleHour').setAttribute(
      'aria-label',
      moments[hour] + ' · Passer au moment suivant, ' + moments[(hour + 1) % 3],
    )
    for (const { person, spot } of heroes)
      spot.textContent = person.address || person.spot || places[person.place]?.[0] || 'Konoha'
    const { tale } = state()
    tale ? tale.faces.dress(heroes, tags, places) : undress()
    filterPeople(false)
    for (const { person, tag, marker } of tags) tag.hidden = marker.hidden = !!person.atWard
  }
  function notify(text) {
    clearTimeout(timer)
    $('toast').hidden = false
    $('toast').textContent = text
    timer = setTimeout(() => ($('toast').hidden = true), 2400)
  }
  function update(p, charge, location) {
    const area = location ? location[1] : district(p)
    const title = location ? location[0] : 'Konoha'
    const h = document.querySelector('#location h1')
    if (h.textContent !== t(title)) {
      h.textContent = title
      h.classList.toggle('long', title.length > 14)
    }
    if (area !== prev) $('district').textContent = prev = area
    const level = String(Math.round(charge))
    if ($('charge').textContent !== level) $('charge').textContent = level
    $('level').style.transform = 'scaleX(' + charge / 100 + ')'
  }
  function menu(which = '') {
    current = which
    $('menu').hidden = !which
    if (!which) {
      document.activeElement?.blur()
      return
    }
    const data = state()
    if (which === 'wards' && !data.plan) which = 'map'
    let map = which === 'map',
      wards = which === 'wards',
      people = which === 'people'
    $('tabWards').hidden = !data.plan
    $('tabWards').classList.toggle('active', wards)
    $('wardPane').hidden = !wards
    if (wards)
      drawBoroughs(data, (d, i, mark) => {
        menu()
        visit(d, i, mark)
      })
    $('tabMap').classList.toggle('active', map)
    $('tabPeople').classList.toggle('active', people)
    $('peoplePane').hidden = !people
    if (people) {
      buildRoster()
      data.tale?.faces.open(data.site)
    }
    if (map || people) updateResidents()
    $('tabHelp').classList.toggle('active', !map && !wards && !people)
    $('mapPane').hidden = !map
    $('helpPane').hidden = map || wards || people
    let { p, yaw, score, away } = data
    away = away || data.cityView
    if (map || wards) data.tale?.plan(which)
    if (map) {
      drawMap(world, away ? null : p, yaw)
      $('score').textContent = away
        ? 'Choisissez un lieu pour revenir à Konoha.'
        : 'Cibles du dojo · ' + score + ' / 5'
    }
  }
  for (let [i, [name, x, z]] of places.entries()) {
    let button = document.createElement('button'),
      pin = document.createElement('button')
    button.innerHTML = '<b>' + (i + 1) + '</b>' + name
    const person = residents.find((r) => r.place === i)
    if (person) {
      const [lx, lz] = person.label
      const tag = document.createElement('span')
      tag.className = 'residentName'
      tag.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#person" /></svg>' + person.name
      button.append(tag)
      const marker = document.createElement('button')
      marker.className = tag.className
      marker.innerHTML = tag.innerHTML
      marker.onclick = () => button.click()
      marker.title = person.name + ' · ' + name
      marker.style[lx < 0 ? 'right' : 'left'] = (150 + Math.abs(lx)) / 3 + '%'
      marker.style.top = (lz + 130) / 3.32 + '%'
      $('residents').append(marker)
      tags.push({ person, tag, marker })
    }
    pin.className = 'pin'
    pin.textContent = i + 1
    pin.title = name
    pin.style.left = ((i === 2 ? -18.5 : x) + 150) / 3 + '%'
    pin.style.top = (z + 130) / 3.32 + '%'
    pin.onclick = button.onclick = () => {
      menu()
      travel(i)
    }
    $('pins').append(pin)
    $('places').append(button)
  }
  $('tabPeople').onclick = () => menu('people')
  $('tabMap').onclick = () => menu('map')
  $('tabWards').onclick = () => menu('wards')
  $('openMap').onclick = () => menu(state().cityView ? 'wards' : 'map')
  $('tabHelp').onclick = $('help').onclick = () => menu('help')
  $('resume').onclick = $('back').onclick = () => menu()
  function toggleSound() {
    muted = audio.mute()
    remember('sound', muted ? 'off' : 'on')
    updateOptions()
  }
  $('sound').onclick = toggleSound
  function changeHour() {
    hour = (hour + 1) % 3
    light.hour(hour)
    onHour(hour)
    $('hour').firstElementChild.textContent = moments[hour]
    updateResidents()
    if (current === 'map') menu('map')
    if (current === 'wards' && state().plan?.site.id === 'konoha') {
      const list = $('wardList')
      const row = [...list.children].findIndex((button) => button.classList.contains('selected'))
      const scroll = list.scrollTop
      menu('wards')
      list.children[row]?.click()
      list.scrollTop = scroll
    }
  }
  $('peopleHour').onclick = $('hour').onclick = () => kept?.() || changeHour()
  $('full').hidden = !document.fullscreenEnabled
  $('full').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      $('full').textContent = 'Cliquer pour le plein écran'
    }
  }
  return {
    update,
    menu,
    notify,
    changeHour,
    toggleSound,
    get sound() { return muted ? 'Coupé' : 'Activé' },
    get hour() { return hour },
    get current() {
      return current
    },
  }
}
