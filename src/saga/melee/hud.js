import { t } from '../../i18n.js'
import { simplePad } from '../../padHints.js'
import { V, clamp } from '../../geo.js'
import { portraits } from '../../castGallery.js'
import { portraitOf } from '../cast/portraits.js'
import { control, device } from './keys.js'
import { threats } from './strikes.js'
import { answerSign, sign, signNames } from './signs.js'
import { schools } from './coach.js'
import { turns } from './turns.js'
import { signatures } from './signatures.js'
import { style } from './hudStyle.js'
import { battleLimit } from './battle.js'

// The screen during a fight. The two plates keep the place and the face they had
// and gain what the new rules need: how shaken each side is, the élan, what the
// two buttons do right now. Whatever belongs to a fighter is drawn on that
// fighter: danger signs, the opponent in sight, the call for a decisive blow.
const make = (tag, name, html = '') => {
  const el = document.createElement(tag)
  if (name) el[name[0] === '#' ? 'id' : 'className'] = name.replace(/^#/, '')
  el.innerHTML = html
  return el
}

// A round button holds seven letters that can still be read.
const short = { Balayette: 'Fauche', Fauchage: 'Fauche', Projeter: 'Envol', Tourbillon: 'Vrille', 'Coup décisif': 'Achève', 'Grand arc': 'Vrille' }

export function fightHud({ duel, camera, charge, hands = () => null, coach = null }) {
  const $ = (id) => document.getElementById(id)
  if (!$('meleeStyle')) {
    const sheet = make('style', '#meleeStyle')
    sheet.textContent = style
    document.head.append(sheet)
  }
  const panel = $('duel')
  const simpleControls = $('simplePadHUD')
  const ui = Object.fromEntries([
    'hpPlayer', 'hpEnemy', 'lifePlayer', 'lifeEnemy', 'lossPlayer', 'lossEnemy', 'pickFighter', 'duelPlayerName', 'duelPlayerFace', 'duelEnemyFace',
    'duelName', 'duelWeapon', 'playerChakra', 'duelCharge', 'enemyChakra', 'duelTell', 'duelAction', 'duelCue', 'duelWindup', 'duelState', 'duelVS',
    'duelResult', 'leaveDuel', 'duelChain', 'hitCombo', 'comboTitle', 'comboCount', 'comboUnit', 'comboDamage', 'comboMove', 'comboTime', 'launch', 'hit', 'jump', 'guard', 'aim',
  ].map((id) => [id, $(id)]))

  // ------------------------------------------------------- pieces of the plates
  const shaken = (side) => {
    const el = make('div', 'shaken', '<i></i><b></b>')
    el.setAttribute('role', 'meter')
    el.setAttribute('aria-label', side === 'mine' ? 'Fatigue de ta garde' : 'Équilibre adverse ébranlé')
    el.setAttribute('aria-valuemin', '0')
    el.setAttribute('aria-valuemax', '100')
    panel.querySelector(side === 'mine' ? '.duelSide:not(.opponent) .duelLife' : '.opponent .duelLife').after(el)
    return { el, fill: el.firstChild, value: -1 }
  }
  const mine = shaken('mine'), theirs = shaken('theirs')
  // The logs each of the two still has. One goes out with its smoke, the next one
  // grows back slowly: a glance says who can still get out of a string.
  const bundle = (bar, side) => {
    const el = make('div', 'logs')
    el.setAttribute('role', 'img')
    bar.el.after(el)
    return { el, side, many: -1, full: -1, part: -1 }
  }
  const myLogs = bundle(mine, 'mine'), theirLogs = bundle(theirs, 'theirs')
  function pile(b, logs = 0, quiver = 0) {
    show(b.el, quiver > 0)
    if (!quiver) return
    if (b.many !== quiver) {
      b.many = quiver
      b.full = -1
      b.el.innerHTML = '<svg viewBox="0 0 26 12"><path d="M4 1h17q4 1 4 5t-4 5H4Q1 10 1 6t3-5Z"/><path class="bark" d="M7 4h9M9 8h8"/><ellipse cx="21.4" cy="6" rx="2.6" ry="4"/></svg>'.repeat(quiver)
    }
    const full = Math.floor(logs + 1e-6), part = Math.round((logs - full) * 20) / 20
    if (full === b.full && part === b.part) return
    const lost = b.full > full
    b.part = part
    b.full = full
    b.el.setAttribute('aria-label', t(b.side === 'mine' ? 'Tes permutations' : 'Permutations adverses') + ' : ' + full)
    ;[...b.el.children].forEach((log, i) => {
      flag(log, 'spent', i >= full)
      log.style.setProperty('--grown', i === full ? part : 0)
      if (lost && i === full) pop(log, [{ transform: 'scale(1.9) rotate(-24deg)', opacity: 1 }, { transform: 'translateY(9px) scale(.7) rotate(14deg)', opacity: 0.2 }, { transform: 'none' }], 420)
    })
  }
  const elan = make('div', '#elan', '<svg viewBox="0 0 220 34" preserveAspectRatio="none" aria-hidden="true"><path d="M2 21 30 9 214 4l-9 8 13 1-22 9 6 2-34 5L22 32l9-6-26 1 12-4Z"/></svg><i></i><span></span><kbd></kbd>')
  const elanFill = elan.querySelector('i'), elanWord = elan.querySelector('span'), elanKey = elan.querySelector('kbd')
  const moves = make('div', '#fightMoves', '<span><kbd></kbd> <b></b></span><span><kbd></kbd> <b></b></span><span><kbd></kbd> <b></b></span><i></i>')
  const slots = [...moves.querySelectorAll('span')].map((el) => ({ el, key: el.firstElementChild, name: el.lastElementChild }))
  const terms = make('div', '#fightTerms', '<b></b><span></span><strong></strong>')
  const score = panel.querySelector('.duelScore')
  score.after(terms)
  terms.after(moves)
  panel.append(elan)
  // The plates grow with the length of a name and the width of the screen. What
  // hangs below them starts where they really end.
  const hud = $('hud')
  // Reading innerHeight after changing the meters forces a synchronous
  // layout on mobile. Camera framing and markers share one viewport.
  let screenW = innerWidth, screenH = Math.max(1, innerHeight)
  addEventListener('resize', () => {
    screenW = innerWidth
    screenH = Math.max(1, innerHeight)
    column.at = taken.at = -1e9
  })
  let bottom = 0
  const settle = () => {
    const { height, bottom: at } = score.getBoundingClientRect()
    const row = height ? Math.round(at - hud.getBoundingClientRect().top + (device() === 'touch' ? 4 : 10)) : 0
    if (row === bottom) return
    bottom = row
    row ? hud.style.setProperty('--row', row + 'px') : hud.style.removeProperty('--row')
  }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(settle).observe(score)
  ui.duelChain.hidden = true

  // ------------------------------------------------------------ on the fighters
  const world = make('div', '#fightWorld')
  world.setAttribute('aria-hidden', 'true')
  $('hud').prepend(world)
  const marks = Array.from({ length: battleLimit }, () => {
    const el = make('div', 'foeMark', `<div class="foeSign"><u></u><s></s>${signNames.map((n) => `<em class="${n}">${sign(n)}</em>`).join('')}</div>
      <div class="foeWatch">${sign('wary')}${sign('air')}<i></i><b></b></div>
      <div class="foeBars"><i class="life"></i><i class="poise"></i></div><svg class="foeAim" viewBox="0 0 28 18"><path d="M14 18 0 2l9 2 5 6 5-6 9-2Z"/></svg>`)
    el.hidden = true
    el.dataset.sign = ''
    world.append(el)
    return { el, ring: el.querySelector('u'), arrow: el.querySelector('s'), watch: el.querySelector('.foeWatch'), wary: '', room: 0, life: el.querySelector('.life'), poise: el.querySelector('.poise'), shown: '', aside: 0 }
  })
  const call = make('div', '#fightCall', '<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35"/><circle class="left" cx="40" cy="40" r="35" pathLength="1"/></svg><kbd></kbd><b></b>')
  call.hidden = true
  world.append(call)
  const callRing = call.querySelector('.left'), callKey = call.querySelector('kbd'), callName = call.querySelector('b')
  // Whoever helps: a name and a few words, over their head while they come in.
  const help = make('div', 'allyMark', '<p><img alt="" hidden><b></b><span></span></p><s></s>')
  help.hidden = true
  world.append(help)
  const helpBox = help.firstElementChild, helpName = help.querySelector('b'), helpLine = help.querySelector('span'), helpArrow = help.lastElementChild
  const slid = { x: 0, y: 0 }
  const helpFace = help.querySelector('img')
  let spoken = '', side = 0, speaker = null, boost = 0
  duel.watch((event, data) => {
    if (event === 'ally') boost = 0
    if (event === 'assist') boost = Math.round(data.healed || 0)
  })
  // How far to the right the left side is taken, between two heights.
  const taken = { at: -1e9, list: [], buttons: [] }
  function beside(now, top, end) {
    if (now - taken.at > 240) {
      taken.at = now
      const rects = (list) => list.filter((el) => el && !el.hidden).map((el) => el.getBoundingClientRect()).filter((r) => r.width)
      taken.list = rects([$('unseal'), elan, $('fightLesson')]).filter((r) => r.left < screenW * 0.25)
      taken.buttons = rects([$('centerView'), ui.leaveDuel, $('help')]).filter((r) => r.left > screenW * 0.5)
    }
    return taken.list.reduce((far, r) => (r.top < end + 6 && r.bottom > top - 6 ? Math.max(far, r.right + 8) : far), 0)
  }
  function helper() {
    // One callout at a time, keeping room for the foe's attack signs.
    const ally = duel.squad.find((a) => a.line) || duel.ally
    const line = ally && !duel.paused ? ally.line : ''
    show(help, !!line)
    if (!line) return void (spoken = '')
    const changed = speaker !== ally || spoken !== line
    if (changed) {
      speaker = ally
      side = 0
      flag(help, 'support', !!ally.style)
      if (ally.style) help.style.setProperty('--technique', '#' + ally.color.toString(16).padStart(6, '0'))
      portrait(helpFace, ally.style && ally.person.character)
      text(helpLine, t(line))
      pop(helpBox, [{ transform: 'translateY(9px) scale(.86)', opacity: 0 }, { transform: 'translateY(-2px) scale(1.03)', opacity: 1 }, { transform: 'none' }], 200)
    }
    text(helpName, ally.name + (ally.style === 'heal' && boost ? '  +' + boost + ' ' + t('PV') : ''))
    const at = project(ally.pos, ally.height + 0.3, 70), half = helpBox.offsetWidth / 2 + 8
    // The names of the buttons would cut the sentence: beside them, or else below.
    const { left, right, bottom: end } = middle(performance.now()), high = helpBox.offsetHeight + 14
    at.y = Math.max(at.y, bottom + high)
    at.x = clamp(at.x, half, Math.max(half, screenW - half))
    let x = 0, y = 0
    if (right > left && at.x + half > left && at.x - half < right && at.y - high < end) {
      side ||= at.x < (left + right) / 2 ? -1 : 1
      x = (side < 0 ? left - half : right + half) - at.x
      if (Math.abs(x) > 150 || at.x + x < half * 1.6 || at.x + x > screenW - half * 1.6) {
        x = 0
        y = end + high - at.y
      }
    } else side = 0
    // Nor over the plates of the left side, where the seal and the élan are.
    // Either side may be occupied on a phone. Drop below the top row
    // when clamping beside a button would put the label over a warning.
    const now = performance.now()
    const fit = () => {
      const edge = beside(now, at.y + y - high, at.y + y)
      const stop = taken.buttons.reduce((far, r) => r.top < at.y + y && r.bottom > at.y + y - high ? Math.min(far, r.left) : far, screenW)
      const middle = clamp(at.x + x, edge + half, stop - half)
      x = middle - at.x
      return stop - edge >= 2 * half && (right <= left || middle + half <= left || middle - half >= right || at.y + y - high >= end)
    }
    if (!fit()) {
      y = Math.max(y, Math.max(end, bottom + 43) + high - at.y)
      x = 0
      if (!fit()) x = screenW / 2 - at.x
    }
    // On a short landscape phone the sky ends just below the gauges.
    // Keep the call between the thumbs and above the technique buttons.
    const compact = ally.style && screenH <= 480 && screenW > screenH && device() === 'touch'
    if (compact) {
      x = screenW / 2 - at.x
      y = screenH - 102 - at.y
    }
    const k = changed || compact || y > slid.y ? 1 : 0.22
    at.x += slid.x += (x - slid.x) * k
    at.y += slid.y += (y - slid.y) * k
    help.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px)`
    flag(help, 'off', at.out)
    flag(help, 'coming', ally.coming)
    if (at.out) helpArrow.style.transform = 'rotate(' + at.angle.toFixed(3) + 'rad) translateX(26px)'
    spoken = line
  }
  const q = V()
  // Where a point of the world falls on the screen, kept inside its edges.
  function project(p, up, edge = 0) {
    q.set(p.x, p.y + up, p.z).project(camera)
    const behind = q.z > 1
    let x = behind ? -q.x : q.x, y = behind ? -Math.abs(q.y) - 0.4 : q.y
    const out = behind || Math.abs(x) > 1 || Math.abs(y) > 1
    if (out && edge) {
      const k = Math.max(Math.abs(x), Math.abs(y), 0.001)
      if (behind || k > 1) {
        x /= k
        y /= k
      }
    }
    const w = screenW, h = screenH
    return { out, angle: Math.atan2(-y * h, x * w), x: clamp((x * 0.5 + 0.5) * w, edge, w - edge), y: clamp((0.5 - y * 0.5) * h, edge * 1.7, h - edge * 1.5) }
  }

  // ------------------------------------------------------------- small writers
  const text = (el, value) => {
    // The prompts of the pad rewrite every key of the interface when the device changes.
    if (el.dataset.said === value && (el.textContent || !value)) return
    el.dataset.said = value
    el.textContent = value
  }
  const show = (el, on) => {
    if (el.hidden === !!on) el.hidden = !on
  }
  const flag = (el, name, on) => {
    if (el.classList.contains(name) !== !!on) el.classList.toggle(name, !!on)
  }
  function meter(el, value, loss) {
    const n = Math.ceil(clamp(value, 0, 100))
    if (el.value !== n) {
      if (loss) {
        loss.style.transition = n < el.value ? '' : 'none'
        loss.style.transform = 'scaleX(' + n / 100 + ')'
      }
      el.value = n
    }
    return n
  }
  // Fills up as the stance gives way. Full, it breaks.
  function shake(bar, part, broken) {
    const n = Math.round(clamp(part) * 100)
    flag(bar.el, 'broken', broken)
    if (bar.value === n) return
    bar.value = n
    bar.fill.style.transform = 'scaleX(' + n / 100 + ')'
    bar.el.style.setProperty('--strain', n / 100)
    bar.el.setAttribute('aria-valuenow', n)
    flag(bar.el, 'near', n >= 70)
    flag(bar.el, 'calm', n < 2)
  }
  // The drawn portrait of a known character, else the face painted from the model.
  // Asked at every picture: nothing is done unless the address changes.
  const shown = new Map()
  const enemyIcon = ui.duelEnemyFace.previousElementSibling.querySelector('use')
  function portrait(el, key, own) {
    const src = portraits[key] || own || ''
    if (shown.get(el) === src) return
    shown.set(el, src)
    if (src) el.src = src
    el.hidden = !src
  }
  const timer = (title, seconds) => title + ' · ' + Math.ceil(seconds) + ' s'
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const pop = (el, frames, duration) => {
    if (!still.matches) el.animate(frames, { duration, easing: 'cubic-bezier(.2,.9,.3,1)' })
  }

  // ----------------------------------------------------------- the combo counter
  let serial, pulse, swept = 0, sweepAt = -1
  duel.watch((name, data) => {
    if (name === 'start') enemyIcon.setAttribute('href', duel.battle ? '#battleMask' : '#person')
    if (name === 'wave' || name === 'armyHit') {
      swept = data.chain && duel.tally.time - sweepAt < 0.32 ? swept + data.hits : data.hits
      sweepAt = duel.tally.time
    } else if (name === 'clear') swept = 0
  })
  let preciseUntil = 0
  duel.watch((event, data) => {
    if (event === 'clear') preciseUntil = 0
    if (event === 'hit' && data.strike?.precise && !data.strike.secondary && data.damage > 0)
      preciseUntil = duel.tally.time + .48
  })
  function showCombo(combo) {
    if (!combo) {
      show(ui.hitCombo, false)
      serial = undefined
      return
    }
    const { hits, damage, name, kind, ended, best } = combo
    show(ui.hitCombo, true)
    flag(ui.hitCombo, 'ended', ended)
    const multi = swept > 1 && duel.tally.time - sweepAt < 0.72
    const precise = !ended && !multi && preciseUntil > duel.tally.time
    text(ui.comboTitle, ended ? (hits > 1 && hits === best ? 'Record du duel' : 'Fin du combo') : multi ? swept + ' cibles' : precise ? 'Coupe parfaite' : 'Combo')
    flag(ui.hitCombo, 'precise', precise)
    flag(ui.hitCombo, 'swept', multi && !ended)
    text(ui.comboMove, name)
    const lost = Math.max(1, Math.round(damage))
    text(ui.comboDamage, lost + (lost === 1 ? ' dégât' : ' dégâts'))
    ui.comboTime.style.transform = 'scaleX(' + combo.fraction + ')'
    if (serial === combo.serial) return
    serial = combo.serial
    text(ui.comboCount, String(hits))
    text(ui.comboUnit, hits === 1 ? 'coup' : 'coups')
    flag(ui.comboCount, 'double', hits >= 10)
    flag(ui.hitCombo, 'intense', hits >= 4 || kind === 'slam' || kind === 'ground' || kind === 'heavy')
    pulse?.cancel()
    if (!still.matches) pulse = ui.comboCount.animate([{ transform: 'scale(1.34) rotate(-8deg)' }, { transform: 'scale(0.94)' }, { transform: 'none' }], { duration: 200, easing: 'ease-out' })
  }

  // ------------------------------------------------------------------ the plates
  function playerState() {
    if (duel.down) return 'À terre'
    if (duel.riposte) return 'Ouverture'
    if (duel.guardBreak) return 'Garde brisée'
    if (duel.guarding) return 'Garde'
    if (duel.rooted) return timer('Entrave', duel.rooted)
    if (duel.shieldTime) return timer('Protection', duel.shieldTime)
    return ''
  }
  function plates() {
    const { person, enemyShield, boundTime, warning, target } = duel
    const player = ui.pickFighter.dataset.fighter
    portrait(ui.duelPlayerFace, player === 'teen' || player === 'kid' ? 'naruto' : player, player === 'leaf' ? portraitOf() : '')
    flag(ui.duelEnemyFace, 'shadow', !person)
    const form = duel.transformation?.key
    portrait(ui.duelEnemyFace, person ? form || person.character : 'naruto', person && !form && !person.character ? portraitOf(person) : '')
    text(ui.duelPlayerName, duel.playerName)
    text(ui.duelName, duel.transformation?.name || person?.name || 'Ombre')
    text(ui.duelWeapon, duel.transformation ? person.name : duel.weapon || (person?.beast ? 'Griffes et crocs' : person ? 'Mains nues' : 'Sabre'))
    show(ui.enemyChakra, !!person)
    if (person) meter(ui.enemyChakra, duel.chakra ?? 100)
    flag(panel, 'rooted', duel.rooted || duel.guardBreak || duel.down)
    flag(panel, 'counter', duel.riposte)
    text(ui.duelState, playerState())
    flag(simpleControls, 'covered', duel.guarding)
    const { balance } = duel
    if (balance) shake(theirs, balance.broken ? 1 : 1 - balance.value / balance.max, balance.broken)
    shake(mine, duel.guardBreak ? 1 : 1 - duel.stamina / 100, !!duel.guardBreak)
    pile(myLogs, duel.logs, duel.quiver)
    flag(myLogs.el, 'held', duel.swapWait > 1 || charge() < duel.swapPrice)
    pile(theirLogs, target?.logs, target?.quiver)

    // The name of what is coming, and how to answer it.
    const threat = warning && !duel.riposte ? target?.threat : ''
    const danger = !!threat && threat !== 'help'
    const action = duel.airStage ? '' : duel.action || (boundTime ? timer('Adversaire immobilisé', boundTime) : enemyShield ? timer('Protection adverse', enemyShield) : '')
    show(ui.duelTell, !!action)
    text(ui.duelAction, action)
    flag(panel, 'danger', danger)
    if (panel.dataset.threat !== threat) panel.dataset.threat = threat || ''
    let cue = danger && !duel.rooted ? threats[threat].cue : ''
    if (simplePad() && cue === 'Pare') cue = duel.guarding ? '' : 'Relâche tout'
    show(ui.duelCue, !!cue)
    if (cue) {
      const button = { Pare: 'C', Esquive: 'X', Saute: simplePad() ? 'X' : 'Espace', Frappe: 'U' }[cue]
      const key = button ? control(button) : ''
      const said = cue + '|' + key
      if (ui.duelCue.dataset.cue !== said) {
        ui.duelCue.dataset.cue = said
        ui.duelCue.textContent = t(cue)
        if (key) {
          const badge = document.createElement('kbd')
          badge.textContent = key
          ui.duelCue.append(' ', badge)
        }
      }
    }
    ui.duelWindup.style.transform = 'scaleX(' + (danger ? clamp(duel.progress || 0) : 0).toFixed(3) + ')'
  }

  // -------------------------------------------------------- élan and the buttons
  let rank = -1
  function flowBar() {
    const { elan: flow } = duel
    const { value, full } = flow
    show(elan, value > 1)
    // On a touch screen the button that spends it fills up instead.
    ui.launch?.style.setProperty('--elan', (value / 100).toFixed(2))
    if (ui.launch) flag(ui.launch, 'full', full)
    const i = flow.rank
    elanFill.style.transform = 'scaleX(' + (value / 100).toFixed(3) + ')'
    flag(elan, 'full', full)
    if (i !== rank) {
      text(elanWord, full ? 'Ultime' : flow.word)
      elan.dataset.rank = i
      if (i > rank && i) pop(elanWord, [{ transform: 'scale(1.5) rotate(-6deg)', opacity: 0.2 }, { transform: 'scale(.95)' }, { transform: 'none' }], 260)
      rank = i
    }
    show(elanKey, full)
    if (full) text(elanKey, control('Y'))
  }
  let lasting = 0
  function buttons(dt) {
    const input = hands()
    const offer = input?.offer
    const stage = duel.airStage
    let list = []
    // Followed once too often, they wait up there: the advice changes with them.
    const wait = stage === 'launch' && !!duel.target?.airwise
    if (stage === 'launch') list = wait ? [['Y', 'À la retombée']] : [['Espace', 'Poursuivre']]
    else if (duel.pursuing) list = [['U', 'Enchaîner'], ['Y', 'Écraser']]
    else if (offer?.y === 'Ultime') list = [['Y', device() === 'touch' ? 'Ultime' : t(input.ultimate.name)]]
    else if (duel.canSwap && charge() >= duel.swapPrice) list = [['C', 'Permutation']]
    else if (offer && (input.sign || offer.hot) && !duel.finishable) {
      list = [['U', offer.u], ['Y', offer.y]]
      lasting = 0.5
    } else if (offer && lasting > 0 && !duel.finishable && !duel.stun) list = [['U', offer.u], ['Y', offer.y]]
    lasting = Math.max(0, lasting - dt)
    // Under the thumbs the buttons change their own names: nothing to repeat.
    show(moves, !simplePad() && list.length > 0 && device() !== 'touch')
    slots.forEach(({ el, key, name }, i) => {
      show(el, i < list.length)
      if (i >= list.length) return
      text(key, control(list[i][0]))
      if (name.dataset.said !== list[i][1]) {
        text(name, list[i][1])
        if (i || list.length === 1) pop(el, [{ transform: 'translateY(5px)', opacity: 0.35 }, { transform: 'none', opacity: 1 }], 130)
      }
    })
    flag(moves, 'hot', offer?.hot || stage === 'launch' || duel.canSwap)
    const relay = offer?.u === 'Relance'
    const beat = input?.beat || 0
    const window = stage === 'launch' ? duel.airWindow : duel.riposte ? duel.guard.window :
      relay ? duel.relayWindow : input?.charging ? input.charge : beat
    moves.lastElementChild.style.transform = 'scaleX(' + window.toFixed(3) + ')'
    flag(moves, 'charging', input?.charging)
    flag(moves, 'edgeBeat', beat > 0 && !relay)
    // The touch buttons say the same thing.
    if (ui.hit) {
      text(ui.hit, relay ? 'Relance' : offer?.blade ? short[offer.u] || offer.u : 'Frappe')
      flag(ui.hit, 'hot', relay || !!offer?.blade || beat > 0)
      if (relay || offer?.blade || beat > 0) ui.hit.style.setProperty('--relay', String(window))
    }
    if (ui.launch) text(ui.launch, stage === 'launch' || !offer ? 'Lourd' : short[offer.y] || offer.y)
    if (ui.jump) {
      text(ui.jump, stage === 'launch' && !wait ? 'Suis' : 'Saut')
      flag(ui.jump, 'hot', stage === 'launch' && !wait)
    }
    if (ui.guard) {
      const swap = duel.canSwap && charge() >= duel.swapPrice
      text(ui.guard, swap ? 'Bûche' : 'Garde')
      flag(ui.guard, 'hot', swap)
    }
    if (ui.aim) show(ui.aim, duel.foes.length > 1)
  }

  // When a technique met somebody who expected it: the eye above them answers.
  const firm = new WeakMap()
  duel.watch((name, { foe, kind } = {}) => foe && (name === 'unmoved' || (kind === 'launch' && foe.airwise)) && firm.set(foe, performance.now()))

  // The buttons of the moment and the name of the attack hold the middle of the top.
  // A sign that would end behind them steps aside instead.
  const column = { left: 0, right: 0, bottom: 0, at: -1e9 }
  function middle(now) {
    if (now - column.at < 120) return column
    column.at = now
    column.left = screenW
    column.right = column.bottom = 0
    for (const el of [terms, simplePad() ? simpleControls : moves, ui.duelTell]) {
      if (el.hidden) continue
      const r = el.getBoundingClientRect()
      if (!r.width) continue
      column.left = Math.min(column.left, r.left)
      column.right = Math.max(column.right, r.right)
      column.bottom = Math.max(column.bottom, r.bottom)
    }
    return column
  }
  // How far a sign has to move, sideways, from where its owner puts it.
  function aside(at, danger, room) {
    const { left, right, bottom: end } = middle(performance.now())
    const mine = danger ? 32 : Math.max(50, room / 2), theirs = danger && room ? 34 + room : mine
    if (right <= left || at.y - (danger ? 62 : 38) > end || at.x + theirs < left || at.x - mine > right) return 0
    // On the side of the fighter, unless the screen ends there.
    const out = right + mine + 6 - at.x, back = left - theirs - 6 - at.x
    return (at.x >= (left + right) / 2 && right + mine + theirs < screenW) || at.x + back < mine ? out : back
  }

  // ----------------------------------------------------------- over the fighters
  function overlay() {
    const foes = duel.active && !duel.paused ? duel.fighters.filter((f) => f.standing) : []
    const many = foes.length > 1
    marks.forEach((m, i) => {
      const f = foes[i]
      const tall = f ? f.height + (f.broken ? -0.2 : 0.34) : 0
      const threat = f && f.eta < 3 ? threats[f.threat] : null
      // An ordinary blow is read on the arm that throws it. From outside the picture
      // there is no arm to read: a sign on the edge says where it comes from.
      const hidden = !!threat && project(f.pos, 1).out
      const danger = threat?.sign || ((hidden || (many && f && f !== duel.target && f.eta < 0.65)) && threat?.cue ? 'blow' : '')
      // During the gesture of a school, what answers it. In words until it is known.
      const learnt = !!f?.gesture && !!coach?.known.has('geste-' + f.gesture)
      const gesture = f && !danger ? f.hint || (learnt ? f.gesture : '') : ''
      const wary = !f ? '' : gesture ? 'flaw ' + gesture : (f.halfAge < 2.6 && !danger ? 'half ' + f.half : (f.wariness > 0 ? 'wary ' : '') + (f.airwise ? 'air' : ''))
      const visible = !!f && (many || danger || wary)
      show(m.el, visible)
      if (!visible) {
        // Taken off for good: the mark may come back for something else.
        if (m.shown) m.shown = m.el.dataset.sign = ''
        m.wary = ''
        flag(m.el, 'wary', false)
        return
      }
      const at = project(f.pos, tall, danger ? 58 : 0)
      // Never behind the plates: a sign cut in half says nothing.
      const roof = bottom + (danger ? 66 : wary ? 40 : 0)
      if ((danger || wary) && !at.out) at.y = Math.max(at.y, roof)
      show(m.el, !at.out || !!danger)
      const push = (danger || wary) && !at.out ? aside(at, danger, wary ? m.room : 0) : 0
      m.aside = m.wary !== wary || m.shown !== danger ? push : m.aside + (push - m.aside) * 0.3
      at.x += m.aside
      m.el.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px)`
      flag(m.el, 'off', at.out)
      flag(m.el, 'aimed', many && f === duel.target)
      if (m.wary !== wary) {
        m.wary = wary
        flag(m.el, 'wary', !!wary)
        m.watch.dataset.why = wary
        if (gesture) m.watch.querySelector('i').innerHTML = answerSign(signatures[gesture].flaw)
        flag(m.watch, 'mute', !!gesture && learnt)
        if (wary) text(m.watch.lastElementChild, t(gesture ? schools[gesture].word : f.halfAge < 2.6 ? turns[f.half].name : f.airwise ? 'Prêt en l’air' : 'Méfiance'))
        m.room = wary ? m.watch.offsetWidth : 0
        if (wary) pop(m.watch, [{ scale: 1.7, opacity: 0 }, { scale: 0.94, opacity: 1 }, { scale: 1 }], 240)
      }
      if (wary) {
        m.watch.style.setProperty('--left', f.wariness.toFixed(3))
        flag(m.el, 'flip', at.x > screenW - 170)
      }
      const since = performance.now() - (firm.get(f) ?? -9999)
      flag(m.watch, 'firm', since < 420)
      flag(m.el, 'others', many && f !== duel.target)
      if (many) {
        m.life.style.transform = 'scaleX(' + clamp(f.hp / 100).toFixed(3) + ')'
        m.poise.style.transform = 'scaleX(' + (f.broken ? 1 : 1 - f.balance.part).toFixed(3) + ')'
      }
      if (m.shown !== danger) {
        m.shown = danger
        m.el.dataset.sign = danger
        if (danger) pop(m.el.firstElementChild, [{ transform: 'scale(2.1) rotate(-14deg)', opacity: 0 }, { transform: 'scale(.9)', opacity: 1 }, { transform: 'none' }], 210)
      }
      // The outer ring meets the sign at the instant of the contact.
      if (danger && at.out) m.arrow.style.transform = 'rotate(' + at.angle.toFixed(3) + 'rad) translateX(37px)'
      if (danger) m.ring.style.transform = 'scale(' + (1 + 1.15 * clamp(f.eta / 0.85)).toFixed(3) + ')'
    })
    const down = !duel.paused && duel.active ? duel.finishable : null
    show(call, !!down)
    if (down) {
      const at = project(down.pos, 0.95, 60)
      call.style.transform = `translate(${at.x.toFixed(1)}px,${at.y.toFixed(1)}px)`
      callRing.style.strokeDashoffset = (1 - clamp(down.kneeling)).toFixed(3)
      text(callKey, control('U'))
      text(callName, 'Coup décisif')
    }
    flag(world, 'slow', duel.slowed)
    flag(world, 'low', duel.active && duel.hp > 0 && duel.hp < 22)
  }
  function contest() {
    const { title, left } = duel.terms || {}
    const { battle } = duel
    flag(terms, 'battle', battle)
    if (battle) {
      show(terms, true)
      flag(terms, 'late', false)
      text(terms.firstElementChild, 'Vague ' + battle.wave + ' / ' + battle.waves)
      text(terms.children[1], 'Chefs ' + duel.tally.fallen + ' / ' + battle.total)
      text(terms.lastElementChild, (battle.army.kills + duel.tally.fallen) + ' K.-O.')
      return
    }
    const n = duel.foes.length
    const line = [title, left !== null && left !== undefined ? Math.ceil(left) + ' s' : ''].filter(Boolean)
    show(terms, line.length > 0 || n > 1)
    text(terms.firstElementChild, line.length ? line.join(' · ') : n > 1 ? n + ' adversaires' : '')
    text(terms.children[1], n > 1 ? control('R') + ' · changer d’adversaire' : '')
    flag(terms, 'late', left !== null && left < 8)
  }

  let last = 0
  function update(now = performance.now()) {
    const dt = clamp((now - last) / 1000, 0, 0.1)
    last = now
    const result = duel.result
    const visible = duel.active || !!result
    // Keep the controls usable on browsers without the CSS :has() selector.
    flag(hud, 'fighting', visible)
    flag(hud, 'knockout', !!result)
    show(panel, visible)
    show(world, visible)
    showCombo(duel.combo)
    if (!visible) {
      if (ui.hit && ui.hit.classList.contains('hot')) {
        text(ui.hit, 'Frappe')
        flag(ui.hit, 'hot', false)
      }
      rank = -1
      coach?.show(null)
      return
    }
    text(ui.lifePlayer, String(meter(ui.hpPlayer, duel.hp, ui.lossPlayer)))
    text(ui.lifeEnemy, String(meter(ui.hpEnemy, duel.enemy, ui.lossEnemy)))
    const n = meter(ui.playerChakra, Math.round(charge()))
    text(ui.duelCharge, String(n))
    // Keep both portraits and the last life totals while the finishing blow
    // plays out, even after the opponent has released its combat rig.
    if (ui.duelResult.hidden === !!result) {
      ui.duelResult.hidden = !result
      text(ui.leaveDuel.lastElementChild, result ? 'Revanche' : 'Quitter')
      ui.leaveDuel.setAttribute('aria-label', result ? 'Prendre sa revanche' : 'Quitter le duel')
      flag(panel, 'knockout', !!result)
      text(ui.duelVS, result ? 'K.-O.' : 'VS')
    }
    overlay()
    if (result) {
      helper()
      flag(ui.duelResult, 'loss', result === 'loss')
      text(ui.duelResult, result === 'win' ? 'Victoire' : 'Défaite')
      text(ui.duelState, '')
      show(ui.duelTell, false)
      show(moves, false)
      show(elan, false)
      if (duel.battle) contest()
      else show(terms, false)
      coach?.show(null)
      return
    }
    plates()
    flowBar()
    buttons(dt)
    contest()
    coach?.show(simplePad() ? null : duel)
    helper()
  }
  // The share of the height the plates and the buttons keep, from 0 to 1.
  Object.defineProperty(update, 'top', { get: () => (bottom ? (bottom + 36 + (duel.foes.length > 1 ? 36 : 0)) / screenH : 0) })
  return update
}
