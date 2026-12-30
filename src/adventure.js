import { language, t } from './i18n.js'
import { hint, simplePad } from './padHints.js'
import { buildingQuest } from './indoorQuest.js'
import { adventureParty } from './adventureParty.js'
import { reinforcements, toggleMember } from './saga/monde/squad.js'
import { teamPage as partnerPage } from './saga/monde/teamPage.js'
import { menuHints } from './saga/monde/commandes.js'
import { workshops } from './workshops.js'
import { members, formations, remark, levels } from './squadStory.js'
import { arcs, goals, roadStories, destination, seals, towns } from './journeys.js'
import { journeySpot } from './journeySpots.js'
import { journeyField } from './journeyField.js'
import { tales } from './adventureVillage.js'
import { stalls, villageStalls } from './adventureStalls.js'
import { arena } from './adventureArena.js'
import { twins, twinsRoute } from './adventureTwins.js'
import { escort, escortRoute } from './adventureEscort.js'
import { flood } from './adventureFlood.js'
import { storm } from './adventureSky.js'
import { createField, courses } from './adventureField.js'
import { clues, locationFor, opponent, trailMarkers } from './adventureMap.js'
import { mountPuzzle } from './adventurePuzzles.js'
import { chapter, examination, distinction, grade, ranks, fresh, restore, saveKey, school, story, talents, patrols, pay } from './adventureStory.js'
import { tripBrief, tripGoal, line, dinner, localStory, examBrief, emblem, signup, effect, pane, button, primary, goal, journal, option, foot, lead, rankBar, orders, epilogue } from './adventureBook.js'

const $ = (id) => document.getElementById(id)
const endIndex = story.length + patrols.length
const controls = 'Sprinte avec Maj + direction, avec la gâchette gauche ou en poussant le stick tactile à fond.'
function instructions(m) {
  const route = m.type === 'twins' ? twinsRoute : m.type === 'escort' ? escortRoute : courses[m.type]
  const goal = route?.brief ?? m.goal
  let tip = route?.tip ?? m.tip
  const sprint = ['summit', 'relay'].includes(m.type)
  if (!simplePad()) return { goal, tip: tip + (sprint ? ' ' + controls : '') }
  const en = language() === 'en', action = hint('U')
  if (sprint) tip = t(tip) + (en ? ' Push the stick all the way to sprint.' : ' Pousse le stick à fond pour sprinter.')
  if (m.type === 'mudra') tip = en ? 'Use the stick to reach the bell.' : 'Avance vers la clochette avec le stick.'
  if (m.type === 'targets') tip = en ? `Face a target and press ${action} to use your technique.` :
    `Place-toi face à une cible et appuie sur ${action} pour lancer ta technique.`
  if (m.enemy === 'master') tip = en ? `Activate the seal. After landing a strike, press ${action} again for a technique.` :
    `Active le sceau du dojo. Après une frappe réussie, appuie de nouveau sur ${action} pour lancer ta technique.`
  if (m.enemy === 'guard' || m.rule) tip = en
    ? `Hold ${action} to chain attacks. Let go of all controls to guard. Tap ${hint('X')} to dodge.`
    : `Maintiens ${action} pour enchaîner les frappes. Relâche tout pour te protéger. Appuie sur ${hint('X')} pour esquiver.`
  return { goal, tip }
}
export function createAdventure(game) {
  const { sim, env, duel, notify, bell } = game
  const field = createField(game), markers = trailMarkers(game)
  const book = $('adventure')
  const guide = menuHints()
  const launch = $('adventureButton')
  const trail = $('advTrail')
  let saved, playing = false, storage = true, selection = 'wind', view, cleanup, index
  let returnHome
  let run = null, placing = false, round = 0
  let market, visiting, lastSite, worldPage=0
  const workshop = workshops(game)
  const party = adventureParty(game,workshop)
  const partyFrame = (dt,time) => party.frame(dt,time,run)
  let distanceWalked=0, nextEvent=48, lastPlace=null
  const previous = sim.p.clone()
  try { saved = restore(localStorage.getItem(saveKey)) } catch { storage = false }

  function store() {
    try {
      localStorage.setItem(saveKey, JSON.stringify(saved))
      storage = true
    } catch { storage = false }
  }
  function headline() {
    document.body.classList.toggle('onQuest', playing)
    launch.querySelector('b').textContent = playing ? 'Journal' : 'Aventure'
    launch.querySelector('small').textContent = running() ? run.part.title :
      saved ? ranks[grade(saved.index)] + ' · ' + (saved.index === story.length ? 'Mandats' : 'Chapitre ' + (saved.index + 1)) : 'De l’Académie à Hokage'
    $('advMenu').textContent = playing ? 'Journal de l’aventure' : 'Mode Aventure'
  }
  function running() { return run !== null }
  function padButtons() {
    return [...book.querySelectorAll('button:enabled:not([aria-disabled="true"])')].filter(el => el.getClientRects().length)
  }
  function focusFirst() {
    if (simplePad()) {
      const heading = book.querySelector('.advHead > div, .advEntry, .advExam .advBody, .advNight .advBody')
      if (heading) guide.place(heading)
      const buttons = padButtons()
      // Start on a choice. Replacing a previous save always needs a deliberate move.
      const first = buttons.find(el => el.matches('.advAffinities [aria-pressed="true"], .apPrimary, .advBody .advRed, [data-do="resume"]')) ||
        buttons.find(el => el.closest('.advBody')) || buttons[0]
      return first?.focus()
    }
    const child = book.querySelector('.advBody button.advRed, .advBody .apPrimary:not([hidden]), .advBody button[data-do="resume"]') ||
      book.querySelector('.advBody button:not([disabled])')
    child?.focus({ preventScroll: true })
  }
  function paint(page, markup) {
    game.pause()
    cleanup?.()
    cleanup = null
    view = page
    book.dataset.view = page
    book.innerHTML = markup
    if (!storage) book.insertAdjacentHTML('beforeend', '<div class="advCaution">Sauvegarde indisponible sur cet appareil.</div>')
    if (!book.open) book.showModal()
    book.scrollTop = 0
    focusFirst()
  }
  function hide() {
    cleanup?.()
    cleanup = null
    view = null
    book.close()
    book.replaceChildren()
    document.activeElement?.blur()
    headline()
  }
  function currentIndex() {
    return saved.index < story.length ? saved.index : endIndex
  }
  function showJournal(tab = 'journal', at = run?.index ?? currentIndex()) {
    index = at
    round = run?.round ?? (index === saved.index ? saved.round : 0)
    const m = chapter(saved, index, round)
    paint('book', journal(saved, tab, playing, running(), index, m && instructions(m), storage, m, { outing:run?.outing && run.part, page:worldPage, local:env.place?.id }))
  }
  function open() {
    if (book.open) return back()
    if (saved && !run && playing && arcs[env.place?.id] && grade(saved.index)) showJournal('world')
    else if (saved) showJournal()
    else paint('signup', signup(false, selection))
  }
  function newGame(onCancel) {
    returnHome = onCancel
    paint(saved ? 'replace' : 'signup', signup(!!saved, selection, true))
  }
  function continueGame() {
    if (!saved || playing) return
    if (saved.index === story.length) return showJournal()
    launchPart(saved.index)
  }
  function back() {
    if (view === 'partners') return returnToTeam()
    if (returnHome) {
      const cancel = returnHome
      returnHome = null
      hide()
      return cancel()
    }
    if (view === 'replace') return showJournal('history')
    if (view === 'dinner') return showJournal('district')
    if (view === 'trip') return showJournal('world')
    if (view === 'book' || view === 'signup' || view === 'meet') return hide()
    if (run) {
      // Keep timed puzzles and pending decisions suspended in their own panel.
      if (view === 'confirm') return resumeTrial()
      run.scroll = book.scrollTop
      if (simplePad()) run.focus = document.activeElement
      run.page = [...book.childNodes]
      view = book.dataset.view = 'confirm'
      book.innerHTML = pane('Journal de mission', 'Interrompre cette épreuve ?',
        '<p>Ton grade et les chapitres terminés sont sauvegardés. Tu reprendras au début de cette épreuve.</p>' +
        foot(button('stop', 'Interrompre'), primary('resume', 'Continuer')))
      focusFirst()
      return
    }
    showJournal()
  }
  function resumeTrial() {
    view = book.dataset.view = 'trial'
    book.replaceChildren(...run.page)
    run.page = null
    focusFirst()
    book.scrollTop = run.scroll
    if (simplePad() && book.contains(run.focus)) run.focus.focus()
    run.focus = null
  }
  function release() {
    const optional = run?.outing && !run.outing.active
    clearVillage()
    delete document.body.dataset.rival
    if (run?.building) game.leaveRoom()
    party.reset()
    run?.outing?.clear()
    run?.arena?.clear()
    run?.team?.clear()
    run?.flood?.clear()
    run?.storm?.clear()
    field.clear()
    markers.clear()
    trail.hidden = true
    $('advClock').hidden = true
    run = null
    if (playing && !optional) game.stop()
    headline()
  }
  function interrupt() {
    if (placing) return
    clearVillage()
    distanceWalked = 0
    if (!run) return
    release()
    notify('Épreuve interrompue · Reprends-la dans le journal')
  }
  function leave() {
    if (playing) restoreFreeMode()
    hide()
  }
  function equip() {
    playing = true
    game.equip(saved, grade(saved.index), school(saved))
    party.equip(saved)
    game.sandals(has('steps'))
  }
  function launchPart(i, leg = i === saved.index ? saved.round : 0, brief = true, passedGate = false) {
    if (!saved.team.met && i===3 && saved.index===3) return introduce()
    release()
    index = i
    round = leg
    const m = chapter(saved, i, leg)
    const exam = examination(m)
    if (exam && brief) {
      game.music.ceremony('exam')
      return paint('exam', examBrief(exam, m, instructions(m)))
    }
    placing = true
    const gate = m.enemy === 'master' && !passedGate && view !== 'failed'
    const place = gate ? locationFor({ type: 'weighIn' }) : m.type === 'twins' ? twinsRoute : m.type === 'escort' ? escortRoute : locationFor(m)
    try {
      equip()
      game.travel(place.start, m.hour ?? 0, m.type === 'targets')
    } finally { placing = false }
    run = { index: i, part: m, round, seconds: 0, phase: 'world', clues: [], orders: [], switches: 0, used: false, final: false }
    hide()
    run.building = buildingQuest(game, party, gate ? 'master' : m.type, open, () => {
      if (gate) return launchPart(i, leg, false, true)
      run.phase = m.type
      panel()
    })
    if (run.building && m.type==='code') {
      run.approach = true
      markers.start([place.mark])
      return aim(run.building.target, 'Suis la clochette jusqu’au sanctuaire')
    }
    if (run.building) {
      placing = true
      try {
        if (!game.enterQuest(run.building.door)) aim(run.building.target, 'Entre par la porte dorée')
      } finally { placing = false }
      return
    }
    if (m.type === 'rescue') run.flood = flood(game.scene, sim)
    if (m.type === 'escort') run.team = escort(game)
    else if (m.type === 'twins') run.team = twins(game)
    else if (courses[m.type]) field.start(m.type)
    else if (place.mark) markers.start([place.mark])
    else if (m.type === 'clues') markers.start(clues)
    else if (m.type === 'fight') {
      const enemy = opponent(m, sim, place.start[2])
      document.body.dataset.rival = m.enemy
      const squad = reinforcements(saved.squad, [enemy])
      game.challenge(enemy, squad.length ? { terms: { squad } } : undefined)
      if (m.enemy === 'master') {
        run.arena = arena(game, place.start[2])
        game.music.ceremony('arena')
      }
      if (!duel.active) return fail('La voie est encombrée. Reprends ta position de départ.')
    } else if (m.type !== 'targets') {
      run.phase = m.type
      return panel()
    }
    const { goal: objective } = instructions(m)
    if (m.type !== 'mudra') notify(objective)
    if (m.type !== 'fight') aim(null, objective)
  }

  function panel() {
    const m = run.part, phase = run.phase
    const draw = (title, body) => paint('trial', pane(lead(m, run.index), title, body))
    if (phase === 'clue') {
      const clue = run.clues.at(-1)
      draw(clue.name, `<p>${clue.note}</p>` + foot(primary('continue', 'Poursuivre l’enquête')))
    } else if (phase === 'guess') {
      draw('Qui portait le pli ?', run.clues.map((c) => goal(c.name, c.note)).join('') +
        '<p id="advFeedback" role="status">Une seule personne réunit les deux indices.</p>' +
        foot(...['La sentinelle', 'Le musicien', 'Le messager'].map((name, i) => button('guess-' + i, name))))
    } else if (phase === 'choice' || phase === 'oath') {
      draw(m.choice.prompt, '<p>' + (phase === 'oath' ? m.intro : m.end) + '</p>' +
        m.choice.options.map(([key, title, text]) => option('choose-' + key, title, text)).join(''))
    } else if (phase === 'council') {
      draw(m.title, '<p>' + m.intro + '</p>' +
        orders.map(([key, title, text]) => option('order-' + key, title, text, 'aria-pressed="' + run.orders.includes(key) + '"')).join('') +
        foot('<span id="advUnits"></span>', primary('send', 'Donner les ordres')))
      updateOrders()
      if (simplePad()) focusFirst()
    } else {
      const opening = phase === 'mudra' ? '<p class="advSmall">' + m.intro + '</p>' : ''
      draw(m.title, opening + '<div id="advTask"></div>')
      cleanup = mountPuzzle($('advTask'), phase, { seed: saved.seed + run.index, bell, win: () => complete() })
      focusFirst()
    }
  }
  function updateOrders() {
    for (const el of book.querySelectorAll('.advOption')) {
      const selected = run.orders.includes(el.dataset.do.slice(6))
      el.setAttribute('aria-pressed', selected)
      el.disabled = run.orders.length === 2 && !selected
    }
    $('advUnits').textContent = run.orders.length + ' / 2 unités'
    book.querySelector('[data-do="send"]').disabled = run.orders.length !== 2
  }
  function fail(reason) {
    const m = run.part
    if (['nao','storm'].includes(m.enemy)) {
      saved.team.defeats++
      store()
    }
    if (index === saved.index && index < story.length) {
      saved.failures++
      store()
    }
    release()
    paint('failed', pane(lead(m, index), 'Nouvelle tentative', '<p>' + reason + '</p>' +
      goal(instructions(m).goal, instructions(m).tip) +
      (m.type === 'fight' && index === saved.index ? '<p class="advSmall">Isao renforcera ta garde pour le prochain essai.</p>' : '') +
      foot(button('journal', 'Journal'), primary('launch', 'Réessayer'))))
  }
  function complete(decision = {}) {
    const { part: m, seconds } = run
    const next = index === saved.index && saved.index < story.length
    if (story[index]?.first === m) {
      if (next) {
        saved.round = 1
        saved.failures = 0
        store()
      }
      bell(740)
      return launchPart(index, 1)
    }
    const before = school(saved).arts.length
    const oldLevels = levels(saved)
    if (['nao','storm'].includes(m.enemy)) saved.team.nao++
    const elapsed = Math.round(seconds * 10)
    const timed = seconds > 0 && run.phase === 'world'
    const honor = distinction(m)
    const key = m.enemy || m.type
    const earned = honor && !saved.medals.includes(key) && honor[2](run)
    if (earned) saved.medals.push(key)
    if (timed) saved.records[index] = Math.min(saved.records[index] ?? Infinity, elapsed)
    if (next) {
      Object.assign(saved, decision)
      saved.money += pay(index)
      saved.index++
      saved.round = 0
      saved.failures = 0
    }
    store()
    release()
    if (next) equip()
    const promotion = next && m.promotion
    const learned = school(saved).arts.slice(before)
    if (promotion) game.music.ceremony('promotion')
    else bell(523)
    const title = promotion ? 'Promotion · ' + ranks[m.promotion] : next ? 'Mission accomplie' : 'Épreuve réussie'
    const finale = promotion === 4
    const upcoming = next && chapter(saved)
    const voice = next && !promotion && remark(saved)
    const award = [
      ...Object.entries(levels(saved)).filter(([id,n])=>n>oldLevels[id]).map(([id,n])=>members[id].name+' · Niveau '+n),
      earned ? '★ ' + honor[0] : '',
      next ? '+' + pay(index) + ' ryôs' : '',
      ...learned.map((art) => 'Technique · ' + art.name),
      timed ? (elapsed / 10).toLocaleString('fr-FR') + ' s' : '',
    ].filter(Boolean).map((text) => '<span>' + text + '</span>').join('')
    const trial = upcoming && examination(upcoming)
    const nextPart = promotion===1 ? '<div class="advNext"><small>Grande porte</small><h3>Ta première équipe</h3><p>Une femme en manteau clair attend avec deux Genin. Trois clochettes tintent. La quatrième est dans ta paume.</p></div>' : trial ? `<div class="advNext"><small>Examen ${ranks[trial.rank]} · Épreuve ${trial.step + 1} sur 3</small><h3>${upcoming.title}</h3></div>` :
      upcoming && !finale ? `<div class="advNext"><small>${lead(upcoming, saved.index)}</small><h3>${upcoming.title}</h3>
      <p>${upcoming.intro}</p>${goal(instructions(upcoming).goal, instructions(upcoming).tip, upcoming)}</div>` : ''
    paint('reward', pane(m.title, title,
      (promotion ? rankBar(saved) : '') +
      `<p>${m.end}</p>${finale ? '<p>' + epilogue(saved) + '</p>' : ''}<div class="advAward">${award}</div>` + (voice ? line(...voice) : '') + nextPart +
      foot(button('journal', 'Journal'), next ? button('district', 'Village') : '',
        next ? (finale ? primary('explore', 'Voir la cérémonie') : primary('next', promotion===1 ? 'Rencontrer l’équipe' : promotion ? 'Réunir l’équipe' : 'Continuer')) : primary('launch', 'Rejouer')), finale))
  }

  // The actual workshops remain in the village between missions. The journal
  // offers a shortcut to the street, then the player walks up to the resident.
  function clearVillage() {
    market?.clear()
    market = null
    lastSite = visiting = null
    if (!run) trail.hidden = true
  }
  function roam(id) {
    release()
    equip()
    game.travel(id ? stalls[id].start : [0, 40, 0, .1], 0)
    visiting = id
    hide()
    notify(id ? 'Approche-toi de ' + stalls[id].name : 'Rejoins les losanges du village. Le journal te ramène à ta mission.')
  }
  function visit(dt, time) {
    if (!playing || !env.leaf) {
      if (market) clearVillage()
      return
    }
    if (!market) market = villageStalls(game)
    market.update(dt, time)
    if (!game.canMeet()) { trail.hidden = true; return }
    const distance = (id) => Math.hypot(stalls[id].x - sim.p.x - env.origin.x, stalls[id].z - sim.p.z - env.origin.z)
    if (lastSite && distance(lastSite) > 4) lastSite = null
    let nearest, range = Infinity
    for (const id of Object.keys(stalls)) {
      const d = distance(id)
      if (d < range && lastSite !== id) { nearest = id; range = d }
    }
    const target = visiting || (range < 55 && nearest)
    if (target) aim(stalls[target], tales[target].action + ' · ' + stalls[target].place)
    else trail.hidden = true
    if (range > 2.45 || Math.abs(sim.p.y - sim.floor(sim.p.x, sim.p.z, .18, -Infinity)) > 2) return
    lastSite = nearest
    visiting = null
    bell(494)
    paint('meet', localStory(saved, nearest))
  }
  function playLocal() {
    const id = lastSite
    const resident = { music:'kaede', ramen:'takeru', fishing:'rino' }[id]
    hide()
    game.stop()
    trail.hidden = true
    party.hide()
    market.signs(false)
    workshop.play(id, saved.seed + saved.index, won => {
      market.signs(true)
      const first = won && !saved.friends.includes(id)
      if (first) {
        saved.friends.push(id)
        saved.team.bonds[resident]++
        saved.money += 60
        store()
        party.equip(saved)
      }
      if (won) bell(784)
      paint('meet', localStory(saved, id, won, first))
    }, (dt,time)=>market.update(dt,time))
  }

  function introduce(rank=1) {
    release()
    equip()
    const road = rank===2 ? 40 : rank===3 ? 96 : 117
    game.travel([0,road,0,.1],[0,0,1,2,1][rank])
    hide()
    party.gather(saved, rank, () => {
      if(rank===4) return ceremony()
      if(rank>1) return launchPart(saved.index)
      saved.team.met=true
      store()
      showJournal('team')
    })
  }
  function ceremony() {
    release()
    equip()
    game.travel([0, -48.52, Math.PI, 0.18], 1)
    hide()
    game.ceremony()
  }
  function depart(q) {
    release()
    equip()
    const town=towns.find(site=>site.id===q.id)
    game.travel(journeySpot(town,q.leg), q.mode==='stealth' ? 2 : q.mode==='escort' ? 1 : 0)
    run={phase:'world',part:q,seconds:0,outing:journeyField(game,q,saved.team)}
    hide()
    notify(q.goal)
  }
  function finishTrip({done,failed}) {
    const q=run.part, t=saved.team
    if (q.mode==='race') t[done?'won':'lost']++
    const prior=levels(saved)[t.leader]
    const first = done && (!q.id || (saved.journeys[q.id]||0)<=q.leg)
    const reward = !q.id ? 20 : q.leg===2 ? 110 : 45
    if (first) {
      if (q.id) saved.journeys[q.id]=q.leg+1
      else t.incidents++
      saved.money+=reward
      t.bonds[t.leader]++
    }
    store()
    release()
    party.equip(saved)
    if (!q.id) {
      notify(done ? q.end+' · +20 ryôs' : failed)
      return
    }
    const awards = first ? '<div class="advAward"><span>+'+reward+' ryôs</span><span>'+members[t.leader].name+' · Lien +1</span>'+
      (levels(saved)[t.leader]>prior ? '<span>Niveau '+levels(saved)[t.leader]+'</span>' : '')+
      (q.leg===2 ? '<span>'+seals[q.id]+' · Appel −1 s</span>' : '')+'</div>' : ''
    const more = done && arcs[q.id][q.leg+1]
    bell(done?740:147)
    paint('trip',pane(q.name+' · '+q.title,done?'Mission accomplie':'Nouvelle tentative',
      '<p>'+(done?q.end:failed)+'</p>'+awards+
      (q.mode==='race' ? '<p>Toi '+t.won+' · Takeru '+t.lost+'</p>' : '')+
      (more ? '<h3>'+more.title+'</h3><p>'+more.intro+'</p>'+tripGoal(more) : '')+
      foot(button('world','Voyages'),button('wander','Sur place'),more?
        primary('depart-'+q.id+'-'+more.leg,'Continuer') : primary('depart-'+q.id+'-'+q.leg,done?'Rejouer':'Réessayer'))))
  }
  // Imprévus facultatifs. On n'interrompt ni un trajet guidé, ni une conversation.
  function checkRoad() {
    const p=sim.p, d=previous.distanceTo(p)
    previous.copy(p)
    if (!game.canMeet() || !sim.grounded || lastSite || d>2.5) return
    const town=env.place?.id
    if (town!==lastPlace) {
      lastPlace=town
      if (arcs[town]) notify(destination(saved,town).title+' · Journal → Voyages')
    }
    distanceWalked+=d
    if (distanceWalked<nextEvent) return
    const yaw=game.yaw(), sn=Math.sin(yaw), cs=Math.cos(yaw)
    for (let f=4; f<=44; f+=2) for(const side of [-2,0,2]) {
      const h=sim.floor(p.x-f*sn+side*cs,p.z-f*cs-side*sn,.29,-Infinity)
      if(Math.abs(h-p.y)>2.35) { nextEvent+=4; return }
    }
    distanceWalked=0
    nextEvent=75+Math.random()*90
    const modes=Object.keys(roadStories), mode=modes[(saved.seed+saved.team.incidents)%modes.length]
    const [title,end]=roadStories[mode], [objective,tip]=goals[mode]
    const part={title,mode,name:'Sur la route',end,goal:objective,tip,intro:'Un signal de détresse sur le chemin. Rapproche-toi pour intervenir.'}
    clearVillage()
    run={phase:'world',part,seconds:0,outing:journeyField(game,part,saved.team,8)}
    headline()
    bell(659)
  }

  // The guest fighters join the next duel. The active bout keeps its actors
  // until the last frame, even when the journal is opened in the middle.
  let partnerFilter
  function showPartners(filter, from) {
    const scroll = book.querySelector('.teamGrid')?.scrollTop ?? 0
    partnerFilter = filter
    const choices = partnerPage(saved.squad ?? [], filter, {
      back: 'Retour à l’équipe',
      help: 'Choisis jusqu’à deux alliés. Ils combattront automatiquement à tes côtés dès le prochain duel.',
    })
    paint('partners', `<div class="teamHost"><h2 id="advTitle" hidden>Renforts en duel</h2>${choices}</div>`)
    const grid = book.querySelector('.teamGrid')
    if (from?.dataset.act === 'recruit') grid.scrollTop = scroll
    const target = from?.classList.contains('teamChoice')
      ? grid.querySelector(`[data-arg="${from.dataset.arg}"]`)
      : null
    const focus = target || book.querySelector(`[data-act="filter"][data-arg="${filter}"]`)
    focus?.focus({ preventScroll: true })
  }
  function returnToTeam() {
    showJournal('team')
    const picker = book.querySelector('[data-do="partners"]')
    picker?.focus({ preventScroll: true })
    picker?.scrollIntoView({ block: 'nearest' })
  }
  function handle(action) {
    game.audio()
    const [cmd, value, leg] = action.split('-')
    const name = $('teamName')?.value.trim().slice(0,18)
    if (name && name!==saved.team.name) {
      saved.team.name=name
      store()
    }
    switch (cmd) {
      case 'back': return back()
      case 'free': return leave()
      case 'dinner':
        game.music.ceremony('dinner')
        return paint('dinner', dinner(saved, 0))
      case 'night': return paint('dinner', dinner(saved, Number(value)))
      case 'promise':
        if (!saved.letter && saved.friends.length === 3) {
          saved.letter = value
          store()
          bell(392)
        }
        return paint('dinner', dinner(saved, 2))
      case 'roam': return roam()
      case 'visit': return roam(value)
      case 'wander': return hide()
      case 'play': return playLocal()
      case 'team':
      case 'rename': return showJournal('team')
      case 'partners': return grade(saved.index) && showPartners('all')
      case 'reunion': return introduce()
      case 'models':
        if (running() || !grade(saved.index)) return
        hide()
        party.inspect(saved, () => {
          if (!playing) party.clear()
          showJournal('team')
        })
        return
      case 'formation':
      case 'ally': {
        if (cmd==='ally' && Object.hasOwn(members,value)) saved.team.leader=value
        if (cmd==='formation' && Object.hasOwn(formations,value)) saved.team.formation=value
        if (playing) party.equip(saved)
        store()
        bell(587)
        const y=book.scrollTop
        showJournal('team')
        book.scrollTop=y
        book.querySelector('[data-do="'+action+'"]')?.focus({preventScroll:true})
        return
      }
      case 'trip': return paint('trip',tripBrief(saved,destination(saved,value),running()))
      case 'depart': return depart(arcs[value][Number(leg)])
      case 'page': worldPage=Number(value); return showJournal('world')
      case 'world': return showJournal('world')
      case 'district': return showJournal('district')
      case 'reset': return paint('replace', signup(true, selection))
      case 'affinity':
        selection = value
        $('advEffect').textContent = effect(value)
        bell({ wind: 587, water: 440, fire: 659 }[value])
        for (const el of book.querySelectorAll('.advAffinities button')) el.setAttribute('aria-pressed', el.dataset.do === action)
        if (simplePad()) book.querySelector('[data-do="start"]').focus()
        return
      case 'start':
        returnHome = null
        if (playing) restoreFreeMode()
        saved = fresh($('advName').value, selection)
        store()
        return launchPart(0)
      case 'journal':
      case 'talents':
      case 'history': return showJournal(cmd)
      case 'buy': {
        const talent = talents.find((x) => x.id === value)
        if (!talent || saved.money < talent.cost || saved.talents.includes(value)) return
        saved.money -= talent.cost
        saved.talents.push(value)
        if (playing && value === 'steps') game.sandals(true)
        store()
        bell(587)
        const y = book.scrollTop
        showJournal('talents')
        book.scrollTop = y
        return
      }
      case 'replay':
        if (run) release()
        return showJournal('journal', Number(value))
      case 'resume': return run.phase === 'world' ? hide() : resumeTrial()
      case 'stop':
        release()
        return showJournal()
      case 'begin': return launchPart(index, round, false)
      case 'launch': return launchPart(index, round, view !== 'failed')
      case 'next': {
        const rank=story[saved.index-1]?.promotion
        return rank ? introduce(rank) : launchPart(saved.index)
      }
      case 'village':
        equip()
        game.travel([0, -24, Math.PI, 0.1], 0)
        return hide()
      case 'explore': return view==='reward' ? introduce(4) : ceremony()
      case 'continue':
        run.phase = 'world'
        return hide()
      case 'guess':
        if (value !== '1') {
          $('advFeedback').textContent = 'Relis le reçu. Qui porte du cuivre sans laisser d’empreintes ?'
          return
        }
        run.phase = 'choice'
        return panel()
      case 'choose': return complete({ [run.part.choice.key]: value })
      case 'order':
        if (run.orders.includes(value)) run.orders.splice(run.orders.indexOf(value), 1)
        else if (run.orders.length < 2) run.orders.push(value)
        return updateOrders()
      case 'send': if (run.orders.length === 2) complete({ orders: [...run.orders] })
    }
  }
  function restoreFreeMode() {
    release()
    party.clear()
    game.sandals(false)
    playing = false
    game.restore()
  }

  function aim(target, progress) {
    trail.hidden = false
    const [arrow, label, detail] = trail.children
    let name = run?.part.title
    arrow.hidden = !target
    if (target) {
      const dx = target.x - sim.p.x - env.origin.x, dz = target.z - sim.p.z - env.origin.z
      name = target.name + ' · ' + Math.round(Math.hypot(dx, dz)) + ' m'
      arrow.style.transform = 'rotate(' + (Math.atan2(dx, -dz) + game.yaw()) + 'rad)'
    }
    if (label.textContent !== t(name)) label.textContent = name
    if (detail.textContent !== t(progress)) detail.textContent = progress
  }
  function update(dt, time) {
    if (book.open) return
    if (!run) {
      visit(dt, time)
      if (!book.open && playing && grade(saved.index) && !visiting) checkRoad()
      return
    }
    if (run.approach) {
      const {hit,target}=markers.update(time)
      if (!hit) return aim(target,'Suis la clochette jusqu’au sanctuaire')
      run.approach=false
      markers.clear()
      placing=true
      try { game.enterQuest(run.building.door) } finally { placing=false }
      return
    }
    if (run.building) return aim(run.building.target, 'Entre pour poursuivre ta mission')
    run.seconds += dt
    if (run.outing) {
      const status = run.outing.update(dt)
      if (status.abandoned) return release()
      if (status.done || status.failed) return finishTrip(status)
      return aim(status.target, status.progress)
    }
    const m = run.part
    if (m.type === 'fight') {
      if (!duel.active && !duel.result) return interrupt()
      run.arena?.update(dt, time)
      if (m.enemy === 'kuzuri' && duel.enemy <= 50 && !run.final) {
        run.final = true
        run.storm = storm(game, saved.friends.includes('fishing'))
        run.at = run.seconds
        notify('Foudre · Quitte le cercle rouge !')
        bell(155)
      }
      run.storm?.update(dt)
      if (m.enemy === 'master' && run.lastHit) {
        $('advClock').hidden = false
        const next = run.lastHit === 'art' ? 'Enchaîne au corps à corps' : 'Lance une technique'
        $('advClock').textContent = simplePad() ? hint('U') + ' · ' + t(next) : next
      }
      if (m.rule) {
        const left = (m.rule === 'rush' ? 35 : 30) - run.seconds
        $('advClock').hidden = false
        $('advClock').textContent = m.rule === 'bare' ? 'Taijutsu uniquement' :
          (m.rule === 'rush' ? 'Victoire avant' : 'Tenir encore') + ' · ' + Math.max(0, Math.ceil(left)) + ' s'
        if (m.rule !== 'bare' && left <= 0) return m.rule === 'hold' ? complete() : fail('Le temps est écoulé.')
      }
      return
    }
    if (courses[m.type] || run.team) {
      run.flood?.update(dt, time)
      const status = (run.team || field).update(dt, time)
      if (status.failed) return fail(status.failed)
      if (status.done) {
        run.seconds = status.elapsed ?? run.seconds
        run.clean = status.clean
        return complete()
      }
      return aim(status.target, status.progress)
    }
    if (m.type === 'targets') {
      if (game.score() >= 3) return complete()
      if (simplePad()) return aim(null, language() === 'en'
        ? `${game.score()} / 3 targets · ${hint('U')} Use technique`
        : `${game.score()} / 3 cibles · ${hint('U')} Lancer la technique`)
      return aim(null, game.score() + ' / 3 cibles · Vise et lance ta technique')
    }
    const { target, hit, done } = markers.update(time)
    if (hit) {
      if (m.type === 'clues') {
        run.clues.push(hit)
        run.phase = done ? 'guess' : 'clue'
      } else run.phase = m.type
      return panel()
    }
    const short = m.type === 'clues' ? run.clues.length + ' / 3 indices' :
      m.type === 'mudra' ? (document.body.matches('.touch,.usingPad') ? 'Avance avec le stick gauche' : 'Avance vers la clochette · Z ou W') :
        'Rejoins la clochette dorée'
    aim(target, short)
  }
  function outcome(result) {
    if (run?.part.type !== 'fight') return
    if (result === 'win') complete()
    else fail('Ton adversaire a pris le dessus. Ta progression est intacte.')
  }

  launch.insertAdjacentHTML('afterbegin', emblem('bell'))
  $('advMenu').onclick = () => { game.pause(); open() }
  launch.onclick = trail.onclick = open
  book.oncancel = (e) => { e.preventDefault(); back() }
  book.onclick = (e) => {
    if (view === 'partners') {
      const option = e.target.closest('[data-act]')
      if (!option || option.getAttribute('aria-disabled') === 'true') return
      game.audio()
      const { act, arg } = option.dataset
      if (act === 'close') return returnToTeam()
      if (act === 'filter') return showPartners(arg, option)
      if (act === 'recruit') {
        saved.squad = toggleMember(saved.squad ?? [], arg)
        store()
        bell(587)
        return showPartners(partnerFilter, option)
      }
      return
    }
    const op = e.target.closest('[data-do]')
    if (op && book.contains(op)) handle(op.dataset.do)
  }
  function move(direction, simple = false) {
    const list = simple ? padButtons() :
      [...book.querySelectorAll('button:not(:disabled,[aria-disabled="true"]),input')].filter((el) => el.getClientRects().length)
    const current = document.activeElement
    if (simple && !list.includes(current)) return focusFirst()
    let step = direction === 12 || direction === 14 ? -1 : 1
    // Keep the stick aligned with the three columns of the seal puzzle.
    if (simple && direction < 14 && current.matches('.apBoard button')) {
      const cells = current.parentElement.children
      for (let i = Number(current.dataset.cell) + step * 3; cells[i]; i += step * 3) {
        if (!cells[i].disabled) return cells[i].focus()
      }
    }
    if (view === 'partners' && direction < 14 && current.classList.contains('teamChoice')) {
      const row = list.filter(b => b.classList.contains('teamChoice') && b.offsetTop === current.offsetTop)
      step *= row.length
    }
    const next = list[(list.indexOf(current) + step + list.length) % list.length]
    next?.focus({ preventScroll: true })
    next?.scrollIntoView({ block: 'nearest' })
  }
  function key(e) {
    if (e.code === 'Escape') { e.preventDefault(); return back() }
    if (e.target.tagName === 'INPUT') {
      if (e.code === 'Enter') { e.preventDefault(); handle(e.target.id==='teamName' ? 'rename' : 'start') }
      return
    }
    if (e.code.startsWith('Arrow')) { e.preventDefault(); move(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.code) + 12) }
  }
  function pad(pressed, dir, ry, dt) {
    guide.update()
    if (pressed(1) || pressed(9)) return back()
    if (dir) move(dir, simplePad())
    if (ry) book.scrollTop += ry * dt * 500
    if (pressed(0)) {
      if (simplePad() && !document.activeElement?.matches('#adventure button:enabled:not([aria-disabled="true"])')) return focusFirst()
      if (book.contains(document.activeElement)) document.activeElement.click()
      else focusFirst()
      if (simplePad() && book.open && !book.contains(document.activeElement)) focusFirst()
    }
  }
  const has = (id) => playing && saved.talents.includes(id)
  function defense(loss, hp) {
    if (!run || run.part.type !== 'fight') return loss
    let ratio = has('guard') ? 0.85 : 1
    if (['nao','storm'].includes(run.part.enemy)) ratio *= Math.max(.72,1-Math.max(0,saved.team.defeats-saved.team.nao)*.07)
    if (!run.wounded && saved.friends.includes('ramen')) ratio *= .5
    run.wounded = true
    if (run.part.enemy === 'kuzuri') ratio *= (saved.orders.includes('armor') ? 1 : 1.35)
    if (index === saved.index) ratio *= Math.max(0.4, 1 - saved.failures * 0.2)
    const final = Math.max(1, Math.round(loss * ratio))
    if (final >= hp && has('light') && !run.used) {
      run.used = true
      notify('Dernière lueur · 30 PV')
      return hp - 30
    }
    return final
  }
  function attack(damage, kind) {
    // Partner hits must not advance Isao’s distinction or change Nao’s
    // adaptation to the player. Kuzuri still benefits from the sluice seal.
    if (kind === 'ally' && run?.part.type === 'fight') return run.part.enemy === 'kuzuri' ? sealedDamage(damage) : damage
    damage = Math.round(damage*party.boost())
    if (['nao','storm'].includes(run?.part.enemy)) {
      const t = saved.team
      if (run.combo===kind) damage = Math.round(damage*Math.max(.68,1-Math.max(0,t.nao-t.defeats)*.08))
      run.combo=kind
    }
    if (run?.part.type === 'fight' && kind === 'technique' && saved.friends.includes('music')) damage += Math.max(1, Math.round(damage * .1))
    if (run?.part.enemy === 'master') {
      const current = kind === 'technique' ? 'art' : 'hit'
      const repeated = current === run.lastHit
      if (run.lastHit && !repeated) run.switches++
      run.lastHit = current
      return Math.max(1, Math.round(damage * (repeated ? 0.16 : 0.96)))
    }
    if (run?.part.enemy !== 'kuzuri') return damage
    return sealedDamage(damage)
  }
  function sealedDamage(damage) {
    const open = run.final && (run.seconds - run.at) % 3.52 > 1.65
    const power = saved.orders.includes('spy') ? 0.46 : 0.32
    const multiplier = !run.final ? power : open ? 1 : 0.08
    return Math.max(1, Math.round(damage * multiplier))
  }
  headline()
  return { workshop, partyFrame, support: party.support, open, interrupt, update, outcome, has, defense, attack, key, pad, focusFirst,
    lifted() { if (run) run.lifted = true },
    newGame, continueGame, free: leave,
    get checkpoint() {
      return saved && { name: saved.name, chapter: saved.index < story.length ? saved.index + 1 : null }
    },
    get openBook() { return book.open },
    get active() { return playing },
    get running() { return running() },
    get meleeOnly() { return run?.part.rule === 'bare' },
    get wantsTechnique() {
      return run?.part.type === 'targets' || (run?.part.enemy === 'master' && run.lastHit === 'hit')
    },
    get inBuilding() { return !!run?.building?.active },
    enterBuilding(visit) {
      run?.building?.enter(visit)
      if (run?.building?.active && run.approach) {
        run.approach=false
        markers.clear()
      }
    },
    exitBuilding() { run?.building?.leave() },
    inside(dt) { if (run?.phase === 'world') run.building?.update(dt) },
    get fighting() { return run?.part.type === 'fight' && !run.building },
  }
}
