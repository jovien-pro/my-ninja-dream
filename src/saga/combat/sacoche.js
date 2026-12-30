import { say } from '../monde/typo.js'
import { simplePad } from '../../padHints.js'
import { menuHints } from '../monde/commandes.js'
import { levelOf, ranks } from '../rules.js'
import { sheet } from './growth.js'
import { statHints, statNames, percents, foodNames } from './stats.js'
import { bench, buy, greeting, sell, sellable, shelf, shops, resale } from './shops.js'
import * as gear from './gear.js'
import * as school from './arts.js'
import { coin, itemIcon, mark, slotIcon } from './icons.js'

// The satchel (equipment, techniques, food) and the counter of a shop, in one
// dialog. The text is translated whole before it enters the page.
//
//   const bag = satchel({ save, book, ports })
//   bag.open('tenue' | 'techniques' | 'vivres')      bag.shop('suna.atelier')
//   bag.pad(pressed, dir)                            gamepad, as in the journal
// ports: changed(what), sound(kind), eat(id) → '' or a reason, closed()
const esc = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const T = (v) => esc(say(v))
const tabs = [['tenue', 'Équipement'], ['techniques', 'Techniques'], ['vivres', 'Provisions']]
const counters = { buy: 'Acheter', craft: 'Améliorer', sell: 'Vendre' }
const signed = (key, n) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n) + (percents.includes(key) ? ' %' : '')

// Columns and rows of a branch, from what each node asks for.
export function layout(branch) {
  const nodes = Object.values(school.arts).filter((n) => n.branch === branch), depth = new Map()
  const rowOf = (id) => {
    if (!depth.has(id)) depth.set(id, Math.max(-1, ...(school.arts[id].needs || []).map(rowOf)) + 1)
    return depth.get(id)
  }
  nodes.forEach((n) => rowOf(n.id))
  // The people who teach something have no order: a plain sheet of stamps.
  if (nodes.every((n) => n.gift)) return nodes.map((n, i) => ({ id: n.id, x: (i % 5) / 5 + 0.1, y: Math.floor(i / 5), n }))
  const rows = []
  for (const n of nodes) (rows[depth.get(n.id)] ??= []).push(n)
  const x = new Map()
  rows.forEach((row, y) => {
    const pull = (n) => (n.needs?.length ? n.needs.reduce((s, id) => s + (x.get(id) ?? 0.5), 0) / n.needs.length : 0.5)
    row.sort((a, b) => pull(a) - pull(b)).forEach((n, i) => x.set(n.id, (i + 0.5) / row.length))
  })
  return nodes.map((n) => ({ id: n.id, x: x.get(n.id), y: depth.get(n.id), n }))
}

export function satchel({ save, book = gear.items, ports = {}, host = document.body }) {
  const dialog = document.createElement('dialog')
  const guide = menuHints(true)
  dialog.id = 'sacoche'
  dialog.setAttribute('translate', 'no')
  dialog.setAttribute('aria-labelledby', 'sTitle')
  host.append(dialog)
  let view = 'tenue', slot = 'arme', chosen = null, branch = null, node = null, shop = null, counter = 'buy', message = '', sure = false
  const pantry = () => ({ ...gear.items, ...book })
  const changed = (what) => ports.changed?.(what)
  const sound = (kind) => ports.sound?.(kind)
  const worn = (item) => save.worn[gear.slotOf(item)] === item.id
  const items = () => gear.owned(save, pantry()).filter((i) => i.kind === 'gear')

  // ---- pieces --------------------------------------------------------------
  const btn = (act, text, { kind = '', off = '', arg = '' } = {}) => `<button type="button" class="sBtn ${kind}" data-act="${act}" data-arg="${esc(arg)}" ${off ? 'disabled' : ''}>${T(text)}${off && off !== true ? `<small>${T(off)}</small>` : ''}</button>`
  const money = (n) => `<span class="sMoney">${coin}${n}</span>`
  const stars = (q) => `<span class="sQuality" aria-label="${T('Qualité')} ${q + 1} ${T('sur')} ${gear.top + 1}">${Array.from({ length: gear.top + 1 }, (_, i) => `<i class="${i <= q ? 'on' : ''}"></i>`).join('')}</span>`
  const statLine = (stats, against) => Object.keys({ ...stats, ...against }).map((key) => {
    const n = stats[key] || 0, d = against ? n - (against[key] || 0) : 0
    return `<li title="${T(statHints[key] || '')}"><span>${T(statNames[key] || foodNames[key])}</span><b>${foodNames[key] ? n + (key === 'soin' ? ' %' : '') : signed(key, n)}</b>${against ? `<em class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d ? signed(key, d) : '='}</em>` : ''}</li>`
  }).join('')
  const effectOf = (item) => gear.statsOf(item, gear.quality(save, item))
  function card(item, { tag = '', on = false, act = 'pick' } = {}) {
    const q = item.kind === 'gear' ? stars(gear.quality(save, item)) : `<span class="sCount">× ${save.items[item.id] || 0}</span>`
    return `<button type="button" class="sCard ${on ? 'on' : ''}" data-act="${act}" data-arg="${esc(item.id)}" aria-pressed="${on}">${itemIcon(item, gear.slotOf(item))}<span><strong>${T(item.name)}</strong>${q}</span>${tag}</button>`
  }
  function detail(item, body, against) {
    const stats = item.kind === 'gear' ? effectOf(item) : gear.plate(item)
    return `<article class="sDetail"><div class="sPicture">${itemIcon(item, gear.slotOf(item))}</div>
      <h3>${T(item.name)}</h3><p class="sKind">${item.kind === 'gear' ? T(gear.slots[gear.slotOf(item)]) + ' · ' + T(gear.qualities[gear.quality(save, item)]) : T('Provision')}</p>
      <p class="sStory">${T(item.text)}</p>
      <ul class="sStats">${statLine(stats, against)}</ul>
      ${item.trait ? `<p class="sTrait">${T(gear.traits[item.trait])}</p>` : ''}
      <div class="sActs">${body}</div></article>`
  }

  // ---- pages ---------------------------------------------------------------
  function tenue() {
    const me = sheet(save, pantry())
    const list = items().filter((i) => gear.slotOf(i) === slot)
    const current = pantry()[save.worn[slot]]
    const item = list.find((i) => i.id === chosen) || (current && list.includes(current) ? current : list[0])
    const rail = Object.entries(gear.slots).map(([id, name]) => {
      const on = pantry()[save.worn[id]], n = items().filter((i) => gear.slotOf(i) === id).length
      return `<button type="button" class="sSlot ${id === slot ? 'on' : ''}" data-act="slot" data-arg="${id}" aria-pressed="${id === slot}">${on ? itemIcon(on, id) : slotIcon(id)}<span><small>${T(name)}</small><strong>${on ? T(on.name) : T(n ? 'Rien de porté' : 'Rien encore')}</strong></span></button>`
    }).join('')
    const why = item && gear.wearable(save, item)
    return `<div class="sPage sTenue"><nav class="sRail" aria-label="${T('Emplacements')}">${rail}</nav>
      <div class="sList">${list.map((i) => card(i, { on: i === item, tag: worn(i) ? `<em class="sWorn">${T('Porté')}</em>` : '' })).join('') || `<p class="sEmpty">${T('Rien ici pour l’instant. Les artisans des cinq villes ont tous quelque chose à te proposer.')}</p>`}</div>
      ${item ? detail(item, worn(item) ? btn('bare', 'Retirer', { arg: slot }) : btn('wear', 'Porter', { kind: 'red', off: why, arg: item.id }), current && current !== item ? effectOf(current) : null) : '<div></div>'}
      <ul class="sSheet">${Object.keys(statNames).map((k) => `<li title="${T(statHints[k])}"><span>${T(statNames[k])}</span><b>${percents.includes(k) ? signed(k, Math.round(me[k])) : Math.round(me[k])}</b></li>`).join('')}</ul></div>`
  }
  function techniques() {
    branch ??= { wind: 'vent', water: 'eau', fire: 'feu' }[save.affinity]
    const plan = layout(branch), rows = Math.max(...plan.map((q) => q.y)) + 1, mine = new Set(school.owned(save))
    if (!node || school.arts[node].branch !== branch) node = (plan.find((q) => !school.closed(save, q.id)) || plan[0]).id
    const at = new Map(plan.map((q) => [q.id, q]))
    const tall = 100 / rows
    const roads = plan.flatMap((q) => (q.n.needs || []).filter((id) => at.has(id)).map((id) => {
      const p = at.get(id), y1 = (p.y + 0.5) * tall, y2 = (q.y + 0.5) * tall, my = (y1 + y2) / 2
      return `<path class="${mine.has(id) && mine.has(q.id) ? 'done' : mine.has(id) ? 'near' : ''}" d="M${p.x * 100} ${y1}C${p.x * 100} ${my} ${q.x * 100} ${my} ${q.x * 100} ${y2}"/>`
    })).join('')
    const stamps = plan.map(({ id, x, y, n }) => {
      const why = school.closed(save, id), has = mine.has(id)
      return `<button type="button" class="sStamp ${has ? 'has' : why ? 'shut' : 'free'} ${id === node ? 'on' : ''} ${n.habit ? 'habit' : ''}" style="left:${x * 100}%;top:${(y + 0.5) * tall}%" data-act="node" data-arg="${id}" aria-pressed="${id === node}">
        <span class="sPaper">${mark(n.habit ? 'habit' : n.kind)}</span>${has ? '<i class="sCancel"></i>' : ''}<strong>${T(n.name)}</strong></button>`
    }).join('')
    const n = school.arts[node], why = school.closed(save, node), a = school.technique(node), cost = school.price(save, node)
    const rail = Object.entries(school.branches).map(([id, b]) => {
      const all = Object.values(school.arts).filter((m) => m.branch === id)
      return `<button type="button" class="sBranch ${id} ${id === branch ? 'on' : ''}" data-act="branch" data-arg="${id}" aria-pressed="${id === branch}"><strong>${T(b.name)}</strong><small>${all.filter((m) => mine.has(m.id)).length} / ${all.length}</small></button>`
    }).join('')
    return `<div class="sPage sTree ${branch}"><nav class="sRail" aria-label="${T('Voies')}">${rail}
        <button type="button" class="sBtn sSmall" data-act="relearn" ${school.spent(save) && save.money >= school.relearnCost(save) ? '' : 'disabled'}>${T(sure ? 'Confirmer' : 'Tout réapprendre')}<small>${school.relearnCost(save)} ${T('ryôs')}</small></button></nav>
      <div class="sMap" style="--rows:${rows}"><p>${T(school.branches[branch].text)}</p><div class="sGraph"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${roads}</svg>${stamps}</div></div>
      <article class="sDetail"><div class="sPicture sGlyph">${mark(n.habit ? 'habit' : n.kind)}</div><h3>${T(n.name)}</h3>
        <p class="sKind">${n.habit ? T('Habitude') : T('Rang') + ' ' + n.grade + ' · ' + a.cost + ' ' + T('chakra')}</p>
        <p class="sStory">${T(n.text)}</p>
        ${n.habit ? `<ul class="sStats">${statLine(n.stats)}</ul>${n.trait ? `<p class="sTrait">${T(gear.traits[n.trait])}</p>` : ''}` : `<p class="sRule">${T(a.effectText ?? a.desc.slice(n.text.length + 1))}</p>`}
        <div class="sActs">${mine.has(node) ? `<span class="sHas">${T('Apprise')}</span>` : btn('study', 'Apprendre', { kind: 'red', off: why, arg: node }) + (cost ? `<span class="sCost">${cost} ${T(cost > 1 ? 'points' : 'point')}</span>` : '')}</div></article></div>`
  }
  function vivres() {
    const list = gear.owned(save, pantry()).filter((i) => i.kind === 'food'), item = list.find((i) => i.id === chosen) || list[0]
    const ready = save.flags.repas && pantry()[save.flags.repas]
    return `<div class="sPage sFood"><div class="sList">${list.map((i) => card(i, { on: i === item })).join('') || `<p class="sEmpty">${T('Ton sac sent encore le riz, mais il est vide.')}</p>`}</div>
      ${item ? detail(item, btn('eat', 'Manger', { kind: 'red', arg: item.id }) + (ready ? `<p class="sNote">${T('Déjà mangé :')} ${T(ready.name)}</p>` : `<p class="sNote">${T('Agira dans ton prochain combat, quand ta vie passera sous la moitié.')}</p>`)) : '<div></div>'}</div>`
  }
  function shopPage() {
    const views = ['buy', ...(shop.craft ? ['craft'] : []), 'sell']
    if (!views.includes(counter)) counter = 'buy'
    let list, body, item
    if (counter === 'buy') {
      const wares = shelf(save, shop, pantry()), w = wares.find((x) => x.item.id === chosen) || wares[0]
      item = w?.item
      list = wares.map((x) => card(x.item, { on: x === w, tag: x.why === 'Déjà à toi' ? `<em class="sWorn">${T('À toi')}</em>` : money(x.price) })).join('')
      const now = item?.kind === 'gear' && pantry()[save.worn[gear.slotOf(item)]]
      body = item && detail(item, btn('buy', 'Acheter', { kind: 'red', off: w.why, arg: item.id }) + (w.why === 'Déjà à toi' ? '' : money(w.price)), now && now !== item ? effectOf(now) : null)
    } else if (counter === 'craft') {
      const all = bench(save, pantry())
      item = all.find((i) => i.id === chosen) || all.find((i) => !gear.improvable(save, i)) || all[0]
      list = all.map((i) => card(i, { on: i === item, tag: worn(i) ? `<em class="sWorn">${T('Porté')}</em>` : '' })).join('')
      const next = item && gear.improveCost(save, item)
      body = item && detail(item, next ? btn('improve', 'Améliorer', { kind: 'red', off: gear.improvable(save, item), arg: item.id }) + money(next.money) : `<span class="sHas">${T('On ne peut pas faire mieux')}</span>`, null)
      if (next) body = body.replace(/<ul class="sStats">.*?<\/ul>/s, `<ul class="sStats">${statLine(gear.statsOf(item, next.quality), effectOf(item))}</ul>`)
    } else {
      const all = gear.owned(save, pantry()).filter((i) => sellable(save, i))
      item = all.find((i) => i.id === chosen) || all[0]
      list = all.map((i) => card(i, { on: i === item, tag: money(resale(i)) })).join('')
      body = item && detail(item, btn('sell', 'Vendre', { kind: 'red', arg: item.id }) + money(resale(item)))
    }
    const empty = { buy: 'Plus rien sur l’étagère.', craft: 'Tu n’as rien que je puisse reprendre.', sell: 'Tu n’as rien à vendre. Ce que tu portes ne compte pas.' }
    return { views, page: `<div class="sPage sShop"><div class="sList">${list || `<p class="sEmpty">${T(empty[counter])}</p>`}</div>${body || '<div></div>'}</div>` }
  }

  // Every part that scrolls, down or sideways. It stays where the player left it
  // as long as it shows the same thing.
  const panes = () => dialog.querySelectorAll('.sPage,.sRail,.sList,.sMap')
  const place = (el) => [el.classList[0], shop ? shop.id + counter : view, el.matches('.sList') ? slot : el.matches('.sMap') ? branch : ''].join()
  function draw(keep = true) {
    const focus = keep && document.activeElement?.dataset, held = {}
    for (const el of keep ? panes() : []) held[el.dataset.place] = [el.scrollTop, el.scrollLeft]
    const { level, into, next } = levelOf(save.xp), spare = school.spare(save)
    const s = shop && shopPage()
    const bar = shop
      ? s.views.map((id) => `<button type="button" role="tab" aria-selected="${id === counter}" data-act="counter" data-arg="${id}">${T(counters[id])}</button>`)
      : tabs.map(([id, name]) => `<button type="button" role="tab" aria-selected="${id === view}" data-act="tab" data-arg="${id}">${T(name)}${id === 'techniques' && spare > 0 ? `<b>${spare}</b>` : ''}</button>`)
    dialog.className = shop ? 'atShop' : 'at-' + view
    dialog.innerHTML = `<header><div class="sHead"><small>${shop ? T(shop.keeper) : T(ranks[save.rank]) + ' · ' + T('Niveau') + ' ' + level}</small><h2 id="sTitle">${shop ? T(shop.name) : esc(save.name)}</h2>
        ${shop ? `<p class="sSay">${T(greeting(save, shop))}</p>` : `<div class="sXp" role="progressbar" aria-valuemin="0" aria-valuemax="${next || 1}" aria-valuenow="${into}"><i style="width:${next ? (100 * into) / next : 100}%"></i><span>${next ? into + ' / ' + next : T('Niveau maximal')}</span></div>`}</div>
        ${money(save.money)}<button type="button" class="sClose" data-act="close" aria-label="${T('Fermer')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></header>
      <div class="sTabs" role="tablist">${bar.join('')}</div>${shop ? s.page : { tenue, techniques, vivres }[view]()}
      <p class="sMessage" role="status">${message ? T(message) : `<small>${T(document.body.classList.contains('usingPad') ? 'L1 et R1 : changer de page' : 'Page suivante et page précédente : changer d’onglet')}</small>`}</p>`
    if (!message) guide.place(dialog.querySelector('.sMessage'))
    for (const el of panes()) {
      const at = held[(el.dataset.place = place(el))]
      if (at) [el.scrollTop, el.scrollLeft] = at
    }
    const back = focus?.act && [...dialog.querySelectorAll('[data-act]')].find((el) => el.dataset.act === focus.act && el.dataset.arg === focus.arg && !el.disabled)
    const tab = dialog.querySelector('[role=tab][aria-selected=true]')
    ;((!keep && simplePad() && tab) || back || (keep && dialog.querySelector('.sCard.on, .sStamp.on')) || dialog.querySelector('.sPage .on') || tab)?.focus({ preventScroll: !!back })
  }
  const find = (id) => pantry()[id]
  const acts = {
    close,
    tab(id) { view = id; chosen = null },
    counter(id) { counter = id; chosen = null },
    slot(id) { slot = id; chosen = null },
    pick(id) { chosen = id },
    branch(id) { branch = id; node = null },
    node(id) { node = id },
    wear(id) { if (gear.wear(save, find(id))) { sound('cloth'); changed('worn') } },
    bare(id) { gear.remove(save, id); sound('cloth'); changed('worn') },
    study(id) {
      if (!school.study(save, id)) return
      message = '« ' + school.arts[id].name + ' » est à toi.'
      sound('bell')
      changed('arts')
    },
    relearn() {
      if (!sure) {
        sure = true
        message = 'Tu rendras toutes tes techniques, sauf celles qu’on t’a montrées. Les points reviennent.'
        return 'stay'
      }
      if (school.relearn(save)) { message = 'La page est blanche.'; sound('paper'); changed('arts') }
    },
    eat(id) {
      const why = ports.eat ? ports.eat(id) : ''
      message = why || find(id).name + '. C’était bon.'
      if (!why) { sound('eat'); changed('items') }
    },
    buy(id) {
      const item = find(id)
      if (!buy(save, item)) return
      message = item.name + ' : c’est à toi.'
      // Something for an empty place is put on at once.
      if (item.kind === 'gear' && !save.worn[gear.slotOf(item)] && gear.wear(save, item)) { message = item.name + ' : c’est à toi, et déjà sur toi.'; changed('worn') }
      sound('coin')
      changed('items')
    },
    sell(id) { if (sell(save, find(id))) { sound('coin'); changed('items') } },
    improve(id) {
      const item = find(id)
      if (!gear.improve(save, item)) return
      message = item.name + ' : ' + gear.qualities[gear.quality(save, item)].toLowerCase() + '.'
      sound('hammer')
      changed('worn')
    },
  }
  function run(el, keys = false) {
    const { act, arg } = el.dataset
    // Pressed again without a mouse, a chosen object leads to what it can do.
    const main = keys && el.matches('.sCard.on, .sStamp.on') && dialog.querySelector('.sActs .sBtn:not(:disabled)')
    if (main) return main.focus()
    message = ''
    const stay = acts[act]?.(arg) === 'stay'
    if (!stay) sure = false
    if (dialog.open) draw()
  }
  dialog.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]')
    if (el && !el.disabled) run(el, !e.detail)
    else if (e.target === dialog) close()
  })
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault()
    close()
  })
  // Arrows go to the nearest button in that direction, like the pad.
  function move(dx, dy) {
    const all = [...dialog.querySelectorAll('button:not(:disabled)')].filter((el) => el.offsetParent), from = document.activeElement
    if (simplePad()) {
      const tab = () => dialog.querySelector('[role=tab][aria-selected=true]')
      if (!all.includes(from) || from.matches('.sClose')) return tab()?.focus()
      if (from.matches('[role=tab]')) {
        if (dx) {
          step(dx)
          tab()?.focus()
        } else if (dy > 0) dialog.querySelector('.sPage .on')?.focus()
        return
      }
      if (dy && from.matches('.sRail button, .sCard')) {
        const group = all.filter((el) => el.parentElement === from.parentElement)
        const next = group[group.indexOf(from) + dy]
        return (next || (dy < 0 ? tab() : from))?.focus()
      }
      if (dx > 0 && from.matches('.sBranch, .sSlot')) {
        if (!from.matches('.on')) run(from)
        return dialog.querySelector('.sCard.on, .sStamp.on')?.focus()
      }
      if (dx && from.matches('.sStamp')) {
        const sameRow = all.filter((el) => el.matches('.sStamp') && el.style.top === from.style.top)
        sameRow.sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left))
        const next = sameRow[sameRow.indexOf(from) + dx]
        if (next) return next.focus()
      }
      if (dx && from.matches('.sCard, .sStamp')) {
        if (dx < 0) return dialog.querySelector('.sRail .on')?.focus()
        if (!from.matches('.on')) run(from)
        return dialog.querySelector('.sActs button:not(:disabled)')?.focus()
      }
      if (dx < 0 && from.closest('.sActs')) return dialog.querySelector('.sCard.on, .sStamp.on')?.focus()
    }
    if (!all.includes(from)) return all.find((el) => el.closest('.sPage'))?.focus()
    const a = from.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2
    let best = null, least = Infinity
    for (const el of all) {
      // The cross is only reached upwards: B and Escape already close.
      if (el === from || (dx && el.matches('.sClose'))) continue
      if (simplePad() && el.matches('.sClose, [role=tab][aria-selected=false]')) continue
      const b = el.getBoundingClientRect(), x = b.left + b.width / 2 - ax, y = b.top + b.height / 2 - ay
      const along = x * dx + y * dy, across = Math.abs(x * dy) + Math.abs(y * dx)
      if (along < 4) continue
      const score = along + across * 2.2
      if (score < least) {
        least = score
        best = el
      }
    }
    best?.focus()
    best?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  function step(d) {
    const all = [...dialog.querySelectorAll('[role=tab]')], i = all.findIndex((el) => el.getAttribute('aria-selected') === 'true')
    run(all[(i + d + all.length) % all.length])
  }
  dialog.addEventListener('keydown', (e) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (way) {
      e.preventDefault()
      move(...way)
    } else if (e.key === 'PageDown' || e.key === 'PageUp') {
      e.preventDefault()
      step(e.key === 'PageDown' ? 1 : -1)
    }
    e.stopPropagation()
  })
  function show() {
    message = ''
    sure = false
    chosen = null
    if (!dialog.open) dialog.showModal()
    draw(false)
  }
  function close() {
    if (!dialog.open) return
    dialog.close()
    shop = null
    ports.closed?.()
  }
  return {
    open(page = 'tenue') {
      shop = null
      view = tabs.some(([id]) => id === page) ? page : 'tenue'
      show()
    },
    shop(id) {
      shop = shops[id]
      counter = 'buy'
      if (shop) show()
    },
    close,
    // pressed(n): buttons of a standard pad. dir: 12 to 15, up, down, left, right,
    // as src/gamepad.js sends it for the cross and the stick.
    pad(pressed, dir) {
      if (!dialog.open) return false
      guide.update()
      if (pressed(1)) close()
      else if (pressed(4)) step(-1)
      else if (pressed(5)) step(1)
      else if (pressed(0) && simplePad() && document.activeElement?.matches('[role=tab][aria-selected=true]')) move(0, 1)
      else if (pressed(0)) document.activeElement?.closest('#sacoche [data-act]')?.click()
      else if (dir) move(...{ 12: [0, -1], 13: [0, 1], 14: [-1, 0], 15: [1, 0] }[dir])
      return true
    },
    get active() { return dialog.open },
    dispose: () => dialog.remove(),
  }
}
