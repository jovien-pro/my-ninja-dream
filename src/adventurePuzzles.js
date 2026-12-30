// Untimed trials played inside the adventure journal. Only optional sound
// playback uses timers. Every trial is also playable in silence.
export function mountPuzzle(host, id, { win, bell = () => {}, seed = 0 }) {
  const panel = document.createElement('div')
  panel.className = 'advPuzzle'
  panel.dataset.puzzle = id
  host.append(panel)
  let done = false
  let state = seed | 0
  function random(n) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return Math.floor((state / 4294967296) * n)
  }
  function shuffle(items) {
    const copy = items.slice()
    for (let i = copy.length - 1; i; i--) {
      const j = random(i + 1)
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy
  }
  const trial = { mudra, seal, dispatch, echo, code, scrolls }[id]
  const stop = trial({
    panel, random, shuffle, bell,
    find: (selector) => panel.querySelector(selector),
    all: (selector) => [...panel.querySelectorAll(selector)],
    win() {
      if (done) return
      done = true
      panel.inert = true
      win()
    },
  })
  return () => {
    done = true
    stop?.()
    panel.remove()
  }
}

const hint = `<button type="button" class="apHint">${badge('<path d="M7 25L34 5L43 17L16 38ZM7 25Q0 37 16 38L34 24M35 6L34 13L41 17M19 21L29 14M21 25L27 21" fill="#ffb445"/><path d="M14 18L25 33L26 42L30 37L35 39L32 32L19 15Z" fill="#db4826"/>')}Indice</button>`
const listenIcon = badge('<path d="M5 18H13L24 9V39L13 30H5Z" fill="currentColor"/><path d="M31 17Q39 24 31 31M37 11Q51 24 37 37" stroke-width="4"/>')
const status = '<div class="apStatus" role="status"></div>'

function badge(mark) {
  return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.8"
    stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${mark}</svg>`
}

// Cel shadows and highlights are baked into the four signs so the same
// silhouettes remain legible on the dark call and on the light answer keys.
const signs = [
  ['Feu', 262, `<path fill="#f3411b" d="M20 2Q35 10 32 21L39 13C50 31 35 47 21 45C7 43 1 31 10 17L14 23Q22 15 20 2Z"/>
    <path stroke="none" fill="#ffbb31" d="M21 43Q9 38 14 29L18 32Q24 24 24 13Q32 23 29 32L35 26Q36 42 21 43"/>
    <path stroke="none" fill="#fff6ba" d="M19 41Q19 37 25 31L26 40L23 43Z"/>`],
  ['Eau', 330, `<path fill="#329cf7" d="M1 34Q8 31 17 16C25 3 42 3 45 15Q37 10 34 17C49 17 40 33 34 25Q27 29 44 35Q26 47 3 39L11 35Z"/>
    <path fill="#8feaff" stroke="none" d="M10 33Q11 32 22 14Q32 3 41 12C26 9 28 30 10 33"/>
    <path fill="#fffdf3" stroke="none" d="M9 39Q20 38 27 27Q27 33 34 36L26 35Q18 41 9 39"/>`],
  ['Vent', 392, `<path fill="#71dfc6" d="M4 14H22C30 14 22 3 17 12Q18 1 27 4C35 7 32 19 23 19Z"/>
    <path fill="#9cf9d5" d="M1 22H34C42 22 36 12 32 18Q34 7 43 13C51 20 41 30 34 29Z"/>
    <path fill="#61c9cb" d="M7 30L23 31C40 31 33 50 22 42L20 37C27 43 31 35 23 35Z"/>`],
  ['Roc', 494, `<path fill="#e69a40" d="M2 39L11 18L16 21L22 8L32 6L46 37Z"/>
    <path fill="#ffc76c" d="M5 36L12 20L16 22L10 36ZM12 37L23 9L32 7L28 21L32 26L27 37"/>
    <path fill="#ffedbd" stroke="none" d="M16 33L24 10L30 9L23 16Z"/><path d="M37 38L34 32L37 24"/>`],
]

function mudra({ panel, find, all, bell, win, random, shuffle }) {
  const second = shuffle([0, 1, 2, 3])
  second.push(second[random(3)])
  const rounds = [shuffle([0, 1, 2, 3]).slice(0, 3), second]
  let round = 0, pos = 0, study = true, errors = 0
  panel.innerHTML = `<div class="apRead"><strong></strong><span></span></div>
    <div class="apSequence"></div>
    <div class="apSigns">${signs.map(([name, , path]) =>
      `<button type="button">${badge(path)}${name}</button>`).join('')}</div>
    <div class="apTools"><button type="button" class="apPrimary"></button>
      <button type="button" class="apListen">${listenIcon}Écouter</button>${hint}</div>${status}`
  const keys = all('.apSigns button')
  const tips = find('.apStatus')
  const toggle = find('.apPrimary')
  const listen = find('.apListen')
  let timer
  function sing(i) {
    clearTimeout(timer)
    find('.apSinging')?.classList.remove('apSinging')
    if (i === rounds[round].length) return
    find('.apSequence').children[i].classList.add('apSinging')
    bell(signs[rounds[round][i]][1])
    timer = setTimeout(() => sing(i + 1), 650)
  }
  listen.onclick = () => sing(0)
  function render() {
    clearTimeout(timer)
    const target = rounds[round]
    find('strong').textContent = 'Série ' + (round + 1) + ' / 2'
    find('.apRead span').textContent = study ? 'Mémorise de gauche à droite.' : 'Reproduis les signes dans le même ordre.'
    find('.apSequence').innerHTML = target.map((id, i) => {
      const shown = study || i < pos
      return `<div class="${i < pos ? 'apGood' : !study && i === pos ? 'apNext' : ''}">
        ${shown ? badge(signs[id][2]) + signs[id][0] : i + 1}</div>`
    }).join('')
    keys.forEach((key) => {
      key.disabled = study
      key.classList.remove('apClue')
    })
    toggle.textContent = study ? 'À moi de jouer' : 'Revoir la série'
    listen.hidden = !study
    find('.apHint').hidden = study
    tips.textContent = ''
  }
  function suggest() {
    const next = rounds[round][pos]
    keys[next].classList.add('apClue')
    keys[next].focus({ preventScroll: true })
    tips.textContent = 'Signe ' + (pos + 1) + ' · ' + signs[next][0]
    bell(signs[next][1])
  }
  find('.apHint').onclick = suggest
  toggle.onclick = () => {
    study = !study
    render()
    if (!study) keys[0].focus({ preventScroll: true })
  }
  keys.forEach((key, id) => {
    key.onclick = () => {
      if (study) return
      if (id !== rounds[round][pos]) {
        tips.textContent = 'Essaie un autre signe. Tu gardes les précédents.'
        if (++errors >= 2) suggest()
        else bell(131)
        return
      }
      bell(signs[id][1])
      errors = 0
      if (++pos === rounds[round].length) {
        if (++round === rounds.length) return win()
        study = true
        pos = 0
        toggle.focus({ preventScroll: true })
      }
      render()
    }
  })
  render()
  return () => clearTimeout(timer)
}

// Directions are bits clockwise from north. Every board starts as a spanning
// tree. On this grid, lighting all nine tiles consumes all sixteen open ends.
function seal({ panel, find, all, random, shuffle, bell, win }) {
  const rotate = (mask) => ((mask << 1) & 15) | (mask >> 3)
  function neighbors(i) {
    return [i >= 3 ? i - 3 : -1, i % 3 < 2 ? i + 1 : -1, i < 6 ? i + 3 : -1, i % 3 ? i - 1 : -1]
  }
  const goal = Array(9).fill(0)
  const tree = new Set([4])
  while (tree.size < 9) {
    const edges = []
    for (const i of tree) neighbors(i).forEach((j, d) => {
      if (j >= 0 && !tree.has(j)) edges.push([i, j, d])
    })
    const [i, j, d] = edges[random(edges.length)]
    goal[i] |= 1 << d
    goal[j] |= 1 << ((d + 2) % 4)
    tree.add(j)
  }
  const candidates = shuffle(goal.map((m, i) => i).filter((i) => goal[i] !== 15))
  const start = goal.slice()
  for (const i of candidates.slice(0, 6)) {
    const orientations = []
    for (let m = rotate(goal[i]); m !== goal[i]; m = rotate(m)) orientations.push(m)
    start[i] = orientations[random(orientations.length)]
  }
  let tiles = start.slice()
  panel.innerHTML = `<div class="apNetwork">
    <div class="apBoard">${tiles.map((mask, i) =>
      `<button type="button" data-cell="${i}" ${mask === 15 ? 'disabled' : ''}></button>`).join('')}</div>
    <div class="apBrief"><strong></strong>
      <div class="apSeals" aria-hidden="true">${'<i></i>'.repeat(9)}</div>
      <span>Tourne les tuiles d’un quart de tour pour relier les neuf sceaux à la source centrale.</span>
      <div class="apTools">${hint}<button type="button" class="apReset">Rétablir</button></div>${status}
    </div></div>`
  const cells = all('.apBoard button')
  const countMarks = all('.apSeals i')
  const tips = find('.apStatus')
  function render() {
    const lit = new Set([4])
    for (const i of lit) neighbors(i).forEach((j, d) => {
      if (tiles[i] & (1 << d) && tiles[j] & (1 << ((d + 2) % 4))) lit.add(j)
    })
    find('strong').textContent = lit.size + ' / 9 sceaux reliés'
    countMarks.forEach((mark, i) => mark.classList.toggle('apPowered', i < lit.size))
    tips.textContent = ''
    cells.forEach((cell, i) => {
      const paths = ['M24 24V0', 'M24 24H48', 'M24 24V48', 'M24 24H0']
      const labels = ['haut', 'droite', 'bas', 'gauche']
      const connected = (_, d) => tiles[i] & (1 << d)
      const channels = paths.filter(connected).join('')
      const name = i === 4 ? 'Source' : 'Sceau ' + (i + 1)
      cell.setAttribute('aria-label', name + (lit.has(i) ? ' actif, ' : ' éteint, ') + labels.filter(connected).join(', '))
      cell.classList.toggle('apLit', lit.has(i))
      cell.classList.remove('apClue')
      cell.innerHTML = badge(`
        <path d="M4 10V4H10M38 4H44V10M44 38V44H38M10 44H4V38" stroke-width="1" opacity=".35"/>
        <path d="${channels}" stroke-width="9" opacity=".28"/><path d="${channels}" stroke-width="3.5"/>
        <path d="${channels}" stroke-width=".8" stroke="#fff" opacity=".8"/>
        <circle cx="24" cy="24" r="${i === 4 ? 13 : 10}" stroke-dasharray="6 3 2 3" stroke-width="1"/>
        <circle cx="24" cy="24" r="${i === 4 ? 10 : 7}" stroke-width="2" fill="#151d36"/>
        ${i === 4
          ? '<path d="M24 16L30 24L24 32L18 24Z" fill="#ff922b" stroke="#ffe98b" stroke-width="1"/><path d="M24 20L27 24L24 28L21 24Z" fill="#fff" stroke="none"/>'
          : '<path d="M24 20L28 24L24 28L20 24Z" fill="currentColor" stroke="none"/>'}`)
    })
    if (lit.size === 9) win()
    return lit.size
  }
  cells.forEach((cell, i) => {
    cell.onclick = () => {
      tiles[i] = rotate(tiles[i])
      const count = render()
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        cell.firstElementChild.animate([{transform:'rotate(-90deg)'}, {transform:'rotate(0)'}], {duration:155, easing:'ease-out'})
      bell(164 + count * 29)
    }
  })
  find('.apReset').onclick = () => {
    tiles = start.slice()
    render()
  }
  find('.apHint').onclick = () => {
    const i = tiles.findIndex((mask, j) => mask !== goal[j])
    if (i < 0) return
    let turns = 0
    for (let m = tiles[i]; m !== goal[i]; m = rotate(m)) turns++
    cells[i].classList.add('apClue')
    tips.textContent = 'Tourne la tuile ' + (i + 1) + ' de ' + turns + (turns === 1 ? ' cran.' : ' crans.')
    cells[i].focus({ preventScroll: true })
  }
  render()
}

// Small animal crests identify the four teams by shape as well as by name.
const crests = {
  Faucon: '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M2 5Q15 16 24 11L45 4L42 15L33 18L41 19L27 28L24 44L18 30L7 22L17 23L6 16ZM16 15L25 20L32 16L24 25Z"/>',
  Lynx: '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M4 3L19 12L30 12L44 3L40 19L44 27L37 26L39 35L24 45L9 35L11 26L4 27L8 19ZM10 18L21 23L17 25L14 24ZM38 18L27 23L31 25L34 24ZM19 31H29L24 36Z"/>',
  Loutre: '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M8 16C-1 14 4 2 14 9Q24 4 34 9C44 2 49 14 40 16Q46 27 38 33L33 30L37 35Q25 47 11 35L15 30L10 33Q2 28 8 16ZM12 19L17 20L16 23L12 23ZM36 19L31 20L32 23L36 23ZM18 26Q24 21 30 26L24 31Z"/><path d="M13 29L1 26M11 33L3 36M35 29L47 26M37 33L45 36" stroke-width="2.1"/>',
  Héron: '<path fill="currentColor" stroke="none" d="M46 9L34 14C23 13 44 31 27 39L4 43L18 35L2 25L13 28L3 17L16 22L6 5L27 26L23 34C39 29 13 5 32 7ZM14 43L34 39L42 43Z"/>',
}
// A unique assignment follows by elimination, starting with the two skills
// required at the tower. Sites and teams move between runs, not after errors.
function dispatch({ panel, find, all, shuffle, bell, win }) {
  const squads = shuffle([
    ['Faucon', 'Escalade', 'Soins'],
    ['Lynx', 'Pistage', 'Escalade'],
    ['Loutre', 'Nage', 'Pistage'],
    ['Héron', 'Soins', 'Nage'],
  ])
  const posts = shuffle([
    ['Tour', 'Il faut grimper pour soigner un guetteur.', 'Faucon'],
    ['Digue', 'La vanne à fermer est en haut d’une paroi.', 'Lynx'],
    ['Bois', 'Une piste d’empreintes mène aux disparus.', 'Loutre'],
    ['Rive', 'Le bac a coulé. Seuls les nageurs passent.', 'Héron'],
  ])
  let selected = 0
  const orders = Array(4).fill(-1)
  panel.innerHTML = `<div class="apRead"><strong>Plan de secours</strong><span>Choisis une équipe, puis sa destination.</span></div>
    <div class="apTeams">${squads.map(([name, a, b]) =>
      `<button type="button">${badge(crests[name])}<b>${name}</b><span>${a} · ${b}</span></button>`).join('')}</div>
    <div class="apPosts">${posts.map(([name, detail]) =>
      `<button type="button"><span><b>${name}</b> ${detail}</span><em></em></button>`).join('')}</div>
    <div class="apTools"><button type="button" class="apPrimary">Envoyer les équipes</button>${hint}</div>${status}`
  const teams = all('.apTeams button')
  const rows = all('.apPosts button')
  const tips = find('.apStatus')
  const submit = find('.apPrimary')
  function render() {
    tips.textContent = ''
    teams.forEach((team, i) => {
      team.setAttribute('aria-pressed', String(i === selected))
      team.classList.toggle('apUsed', orders.includes(i))
      team.classList.remove('apClue')
    })
    rows.forEach((row, i) => {
      const team = squads[orders[i]]
      row.lastElementChild.textContent = team ? team[0] : 'Affecter'
      row.classList.toggle('apSent', !!team)
      row.classList.remove('apClue')
    })
    submit.disabled = orders.includes(-1)
  }
  teams.forEach((team, i) => {
    team.onclick = () => {
      selected = i
      render()
    }
  })
  rows.forEach((row, i) => {
    row.onclick = () => {
      const prev = orders.indexOf(selected)
      if (prev === i) orders[i] = -1
      else {
        if (prev !== -1) orders[prev] = orders[i]
        orders[i] = selected
        const next = teams.findIndex((t, j) => !orders.includes(j))
        if (next !== -1) selected = next
      }
      bell(220 + 38 * orders.filter((i) => i >= 0).length)
      render()
    }
  })
  const plan = [
    ['Tour', 'Une seule équipe peut à la fois grimper et soigner.'],
    ['Digue', 'Garde le Faucon à la tour. Qui d’autre peut grimper ?'],
    ['Bois', 'Le Lynx est sur la digue. Envoie les autres pisteurs.'],
    ['Rive', 'Le Héron peut traverser à la nage.'],
  ]
  function incorrect() {
    return plan.find(([name]) => {
      const i = posts.findIndex((p) => p[0] === name)
      return squads[orders[i]]?.[0] !== posts[i][2]
    })
  }
  submit.onclick = () => {
    const wrong = incorrect()
    if (!wrong) return win()
    bell(147)
    tips.textContent = wrong[0] + ' · ' + wrong[1]
  }
  find('.apHint').onclick = () => {
    const wrong = incorrect()
    if (!wrong) {
      tips.textContent = 'Les quatre équipes sont prêtes. Donne le signal !'
      return
    }
    const i = posts.findIndex(([name]) => name === wrong[0])
    const j = squads.findIndex(([name]) => name === posts[i][2])
    selected = j
    render()
    rows[i].classList.add('apClue')
    tips.textContent = wrong[0] + ' · ' + wrong[1]
    rows[i].focus({ preventScroll: true })
  }
  render()
}

const frequencies = [196, 220, 247, 262, 294, 330, 370, 392, 440, 494, 523, 587, 659, 740, 784, 880, 988]
function wave(note) {
  const points = []
  for (let x = 0; x <= 240; x += 2) {
    const y = Math.sin((x * Math.PI * 2 * (note + 2)) / 240)
    points.push(x + ',' + (24 - y * 18).toFixed(2))
  }
  return points.join(' ')
}

function echo({ panel, find, all, random, bell, win }) {
  const voices = ['Grave', 'Médium', 'Aigu']
  const target = voices.map(() => random(7))
  const notes = target.map((n) => (n + 1 + random(6)) % 7)
  panel.innerHTML = `<div class="apRead"><strong>Accord</strong>
    <span>Superpose le trait plein aux pointillés. Chaque réglage décale aussi la ligne juste en dessous.</span></div>
    <div class="apWaves">${voices.map((voice, i) => `<div class="apWave">
      <b>${voice}</b>
      <svg viewBox="0 0 240 48" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path d="M0 24H240" stroke="#fff2ca44"/>
        <polyline stroke="#ffca64" stroke-dasharray="4 4" stroke-width="2.8" points="${wave(target[i])}"/>
        <polyline stroke="currentColor" stroke-width="2.6"/>
      </svg>
      <button type="button" aria-label="Baisser · ${voice}">−</button><span></span>
      <button type="button" aria-label="Monter · ${voice}">+</button>
    </div>`).join('')}</div>
    <div class="apTools"><button type="button" class="apPlay">${listenIcon}Signal</button>
    <button type="button" class="apPlay">${listenIcon}Mon accord</button>${hint}</div>${status}`
  const rows = all('.apWave')
  const tips = find('.apStatus')
  let timer
  function stop() {
    clearTimeout(timer)
    rows.forEach((row) => row.classList.remove('apPlaying'))
  }
  function play(chord, i = 0) {
    stop()
    if (i === 3) return
    rows[i].classList.add('apPlaying')
    bell(frequencies[chord[i] + i * 5])
    timer = setTimeout(() => play(chord, i + 1), 650)
  }
  function render() {
    let count = 0
    tips.textContent = ''
    rows.forEach((row, i) => {
      const match = notes[i] === target[i]
      if (match) count++
      row.classList.toggle('apGood', match)
      row.querySelector('span').textContent = String(notes[i] + 1)
      row.querySelector('polyline:last-child').setAttribute('points', wave(notes[i]))
      row.querySelector('b').textContent = voices[i] + (match ? ' ✓' : '')
    })
    find('strong').textContent = 'Accord ' + count + ' / 3'
    if (count === 3) win()
  }
  rows.forEach((row, i) => {
    row.querySelectorAll('button').forEach((button, d) => {
      button.onclick = () => {
        stop()
        for (const j of [i, i + 1]) if (j < 3) notes[j] = (notes[j] + (d ? 1 : 6)) % 7
        bell(frequencies[notes[i] + i * 5])
        render()
      }
    })
  })
  const [signal, listen] = all('.apPlay')
  signal.onclick = () => play(target)
  listen.onclick = () => play(notes)
  find('.apHint').onclick = () => {
    const i = notes.findIndex((n, j) => n !== target[j])
    if (i < 0) return
    tips.textContent = voices[i] + ' · règle la note sur ' + (target[i] + 1) + '.'
    const stepsUp = (target[i] - notes[i] + 7) % 7
    rows[i].querySelectorAll('button')[stepsUp <= 3 ? 1 : 0].focus({ preventScroll: true })
  }
  render()
  return stop
}

const bellMarks = ['M19 23H29', 'M24 18L29 23L24 28L19 23Z', 'M19 21H29M19 25H29',
  'M24 18V28M19 23H29', 'M24 18L29 27H19Z']
const chime = `<path d="M21 7A3 3 0 1 1 27 7V10H21Z" fill="#ffb63d"/>
  <circle cx="24" cy="39" r="4" fill="#f35d29"/>
  <path d="M24 9C8 9 15 26 7 32L8 37Q24 40 40 37L41 32C33 26 40 9 24 9Z" fill="#ffb43a"/>
  <path d="M28 11Q29 28 20 33L39 33Q34 29 34 22Q34 15 28 11" fill="#e47927" stroke="none"/>
  <path d="M8 32Q24 35 40 32M16 14Q24 12 32 14" stroke-width="2"/>
  <path d="M17 18L15 26" stroke="#fff5a2" stroke-width="2.5"/>`

function code({ panel, find, all, shuffle, bell, win }) {
  const tones = [196, 220, 262, 330, 392]
  const secret = shuffle([0, 1, 2, 3, 4]).slice(0, 3)
  const guess = []
  panel.innerHTML = `<div class="apRead"><strong>Mot de passe</strong>
    <span>Trouve trois cloches différentes dans le bon ordre. Appuie à nouveau sur une cloche pour la retirer.</span></div>
    <div class="apCipher"><div>
      <div class="apSlots"></div>
      <div class="apBells">${bellMarks.map((path, i) =>
        `<button type="button" aria-label="Cloche ${i + 1}">${badge(chime + '<path d="' + path + '"/>')}${i + 1}</button>`
      ).join('')}</div>
      <div class="apTools"><button type="button" class="apPrimary">Faire sonner</button>${hint}</div>
      ${status}
    </div>
    <div class="apSheet">
      <div class="apEntry"><b>Essais</b><span>Bien placées</span><span>Mal placées</span></div>
      <div class="apLog" role="log"></div>
      <div class="apLegend">Après chaque essai, compte les cloches à la bonne place et celles qui devraient sonner ailleurs dans la suite.</div>
    </div></div>`
  const keys = all('.apBells button')
  const tips = find('.apStatus')
  const submit = find('.apPrimary')
  const log = find('.apLog')
  function render() {
    tips.textContent = ''
    keys.forEach((key, i) => {
      key.setAttribute('aria-pressed', String(guess.includes(i)))
      key.classList.remove('apClue')
    })
    find('.apSlots').innerHTML = [0, 1, 2].map((i) =>
      `<span class="${i < guess.length ? 'apChosen' : ''}">${i < guess.length ? guess[i] + 1 : '·'}</span>`).join('')
    submit.disabled = guess.length !== 3
  }
  keys.forEach((key, i) => {
    key.onclick = () => {
      const pos = guess.indexOf(i)
      if (pos >= 0) guess.splice(pos, 1)
      else if (guess.length < 3) guess.push(i)
      else {
        tips.textContent = 'Retire d’abord une cloche de ta série.'
        return
      }
      bell(tones[i])
      render()
      if (guess.length === 3) submit.focus({ preventScroll: true })
    }
  })
  submit.onclick = () => {
    const exact = guess.filter((id, i) => secret[i] === id).length
    if (exact === 3) return win()
    const other = guess.filter((id) => secret.includes(id)).length - exact
    const row = document.createElement('div')
    row.className = 'apEntry'
    row.innerHTML = `<b>${guess.map((n) => n + 1).join(' · ')}</b><span>${exact}</span><span>${other}</span>`
    find('.apLegend').hidden = true
    log.prepend(row)
    log.scrollTop = 0
    bell(147 + exact * 73)
    guess.length = 0
    render()
    tips.textContent = exact === 2 ? 'Deux cloches en place. Laquelle faut-il remplacer ?' :
      exact + other === 3 ? 'Tu as les trois cloches. Change leur ordre.' : 'Essaie une autre combinaison.'
    keys[0].focus({ preventScroll: true })
  }
  find('.apHint').onclick = () => {
    const next = secret.findIndex((n, i) => n !== guess[i])
    if (next === -1) {
      tips.textContent = 'C’est le bon ordre. Fais sonner les cloches !'
      return
    }
    guess.length = next
    render()
    const key = keys[secret[next]]
    key.classList.add('apClue')
    key.focus({ preventScroll: true })
    tips.textContent = 'Note ' + (next + 1) + ' · cloche ' + (secret[next] + 1)
  }
  render()
}

// Each pair of teams shares one of three balanced partitions. The fourth
// observation duplicates one partition under a different guise (e.g. everyone
// going north left at dawn). Falsifying either of those two observations gives
// exactly 3, 2, 2 and 1 agreements across the four teams, in some order.
const tracks = [
  [
    ['Nord', 'Ses traces mènent à la porte nord.', 'M24 3L39 42L24 33L9 42ZM24 3V33'],
    ['Sud', 'Ses traces mènent à la porte sud.', 'M24 45L39 6L24 15L9 6ZM24 45V15'],
  ], [
    ['Aube', 'Le porteur est parti au lever du jour.', 'M4 35H44M9 42H39M11 35A13 13 0 0 1 37 35M24 6V14M6 15L12 21M42 15L36 21'],
    ['Nuit', 'Il faisait nuit quand il est parti.', 'M35 41A20 20 0 0 1 18 5Q15 34 44 31ZM34 8V20M28 14H40'],
  ], [
    ['Pont', 'Le porteur a traversé par le pont.', 'M2 32H46M8 41V14M40 41V14M3 25Q24 6 45 25M17 18V32M31 18V32'],
    ['Gué', 'Il a traversé la rivière à gué.', 'M2 21Q8 14 15 21T28 21T41 21M2 32Q8 25 15 32T28 32T41 32M15 10L32 10'],
  ], [
    ['Rouge', 'Il portait un fanion rouge.', 'M10 44V5L42 15L10 28Z'],
    ['Bleu', 'Son fanion était bleu.', 'M10 44V5L42 15L10 28Z'],
  ],
]

function scrolls({ panel, find, all, shuffle, random, bell, win }) {
  const splits = [[0, 0, 1, 1], [0, 1, 0, 1], [0, 1, 1, 0]]
  const duplicate = splits[random(3)]
  const routes = shuffle([...splits, duplicate])
  const forged = random(2) ? routes.indexOf(duplicate) : routes.lastIndexOf(duplicate)
  const carrier = random(4)
  const observations = routes.map((split, field) => {
    const flip = random(2)
    const values = split.map((bit) => bit ^ flip)
    const claim = values[carrier] ^ Number(forged === field)
    return { field, values, claim, text: tracks[field][claim][1] }
  })
  const reports = shuffle(observations)
  const teams = shuffle(signs)
  const lies = (team) => reports.filter((report) => report.values[team] !== report.claim)
  let pick = -1, crossed = -1
  panel.innerHTML = `<div class="apRead"><strong>Un seul faux</strong><span>Sur quatre rapports, trois disent vrai. Choisis son équipe et barre le faux rapport.</span></div>
    <div class="apRecon">
      <div class="apRoutes">${teams.map(([name, , path], i) => `<button type="button" aria-label="Équipe ${name}, ${observations.map(({field, values}) => tracks[field][values[i]][0]).join(', ')}">
        <b>${badge(path)}${name}</b>
        ${observations.map(({field, values}) => {
          const [label, , icon] = tracks[field][values[i]]
          return `<span class="${field === 3 && !values[i] ? 'apRedFlag' : ''}">${badge('<path d="' + icon + '" stroke-width="4"/>')}${label}</span>`
        }).join('')}
      </button>`).join('')}</div>
      <div class="apReports">${reports.map((report, i) => `<button type="button"><b>${i + 1}</b><span>${report.text}</span></button>`).join('')}</div>
    </div>
    <div class="apTools"><button type="button" class="apPrimary" disabled>Rendre ma copie</button>${hint}</div>${status}`
  const roster = all('.apRoutes button')
  const rows = all('.apReports button')
  const tips = find('.apStatus')
  const submit = find('.apPrimary')
  function render() {
    tips.textContent = ''
    roster.forEach((key, i) => key.setAttribute('aria-pressed', String(i === pick)))
    rows.forEach((key, i) => key.setAttribute('aria-pressed', String(i === crossed)))
    find('.apClue')?.classList.remove('apClue')
    submit.disabled = pick < 0 || crossed < 0
  }
  roster.forEach((key, i) => {
    key.onclick = () => {
      pick = i
      bell(teams[i][1])
      render()
    }
  })
  rows.forEach((key, i) => {
    key.onclick = () => {
      crossed = i
      bell(175)
      render()
    }
  })
  submit.onclick = () => {
    const contradictions = lies(pick)
    if (contradictions.length === 1 && contradictions[0] === reports[crossed]) return win()
    bell(147)
    tips.textContent = contradictions.length > 1 ?
      'L’équipe ' + teams[pick][0] + ' contredit ' + contradictions.length + ' rapports. Cherche celle qui n’en contredit qu’un.' :
      'Bonne équipe ! Le rapport barré décrit son trajet. Garde-le et barre un autre rapport.'
  }
  find('.apHint').onclick = () => {
    const falseIndex = reports.indexOf(observations[forged])
    const guide = pick !== carrier ? roster[carrier] : crossed !== falseIndex ? rows[falseIndex] : submit
    find('.apClue')?.classList.remove('apClue')
    guide.classList.add('apClue')
    guide.focus({ preventScroll: true })
    const real = tracks[forged][observations[forged].values[carrier]][0]
    tips.textContent = pick !== carrier ? 'Compare les quatre rapports avec le trajet de l’équipe ' + teams[carrier][0] + '.' :
      crossed !== falseIndex ? 'Le rapport ' + (falseIndex + 1) + ' contredit la mention « ' + real + ' ».' :
      'Ton raisonnement tient. Tu peux rendre ta copie.'
  }
  render()
}
