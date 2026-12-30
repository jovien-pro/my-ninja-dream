import { language, t as translate } from './i18n.js'
import { simplePad } from './padHints.js'
import { levels, members, formations, rivalry } from './squadStory.js'
import { recruits } from './saga/monde/squad.js'
import { portraits } from './castGallery.js'
import { arcs, towns, seals, relics, destination } from './journeys.js'
import { tales, letter } from './adventureVillage.js'
import { affinities, chapter, distinction, honors, grade, ranks, story, talents, patrols, school } from './adventureStory.js'

const svg = (view, body) => `<svg aria-hidden="true" focusable="false" viewBox="${view}" fill="currentColor">${body}</svg>`
const path = (d) => `<path fill-rule="evenodd" d="${d}"/>`
const marks = {
  bell: svg('0 0 42 46', path('M17 8C13-2 29-2 25 8A18 18 0 0 1 39 22L3 25A18 18 0 0 1 17 8M20 7A2 2 0 1 0 22 3A2 2 0 1 0 20 7M7 21L11 20Q11 15 16 11Q10 13 7 21M2 26L40 23L41 26L1 29ZM4 31L38 28Q36 41 24 43L23 38A4 4 0 1 0 19 38L20 43Q7 42 4 31')),
  leaf: svg('12 18 72 64','<use href="#leaf"/>'),
  star: svg('0 0 40 40',path('M20 0L25 14L40 20L25 25L20 40L14 25L0 20L14 14ZM16 20A4 4 0 1 0 24 20A4 4 0 1 0 16 20')),
  blade: svg('0 0 72 26',path('M14 11H32V4L36 8L44 2L72 13L44 24L36 18L32 22V15H14A7 7 0 1 1 14 11M11 13A4 4 0 1 0 3 13A4 4 0 1 0 11 13M44 6L65 13H40Z')),
  nib: svg('0 0 32 32',path('M3 29Q6 26 6 22Q7 17 13 17L16 20Q14 29 3 29ZM13 15Q14 11 28 2Q32 0 30 4Q22 18 17 19ZM3 31L24 29L30 31Z')),
  exit: svg('0 0 32 32',path('M13 3L1 16L13 28V20H27L31 12H13Z')),
  cross: svg('0 0 34 34',path('M4 5L8 3L17 13L28 2L32 5L21 17L30 29L27 31L17 21L5 33L2 28L13 17Z')),
  check: svg('0 0 26 24',path('M1 12L4 9L10 14L24 1L25 5L10 23Z')),
}
export const emblem = (name) => marks[name]
export const html = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export const button = (action, text, kind = '') => `<button type="button" class="advBtn ${kind}" data-do="${action}">${text}</button>`
export const primary = (action, text) => button(action, text + marks.blade, 'advRed')
export const option = (action, name, text, attr = '') => `<button class="advOption" data-do="${action}" ${attr}>${marks.star}<span><strong>${name}</strong><span>${text}</span></span></button>`
export const indexText = (index) => index < story.length ? 'Chapitre ' + String(index + 1).padStart(2, '0') + ' / ' + story.length : 'Mandat de Hokage'
export const closeButton = `<button class="advX" aria-label="Retour" data-do="back">${marks.cross}</button>`
export const foot = (...actions) => `<div class="advFoot">${actions.join('')}</div>`
export const pane = (label, title, body, cover = false) => `<div class="advHead ${cover ? 'advCover' : ''}"><div><small>${marks.star} ${label}</small><h2 id="advTitle">${title}</h2></div>${closeButton}</div><div class="advBody">${body}</div>`
export const lead = (part, index) => indexText(index) + ' · ' + part.place + (part.rank ? ' · Rang ' + part.rank : '')
export const goal = (text, tip, part) => `<div class="advGoal">${marks.blade}<div><strong>${text}</strong><span>${tip}</span>${part && distinction(part) ? '<span class="advHonor">★ Défi facultatif · ' + distinction(part)[1] + '</span>' : ''}</div></div>`

const seal = (id) => `<i aria-hidden="true" class="advSeal ${id}"></i>`
export const effect = (id) => affinities[id].skill
export function signup(replace, selected, fromHome = false) {
  return `<div class="advScene" aria-hidden="true"></div>
    <div class="advBody advEntry">
      <div class="advMode">${marks.leaf} La cloche des absents</div>
      <h2 class="gameLogo" id="advTitle"><span>My Ninja Dream</span></h2>
      <p class="advHook">Suis la trace d’un élève disparu, de l’Académie jusqu’au titre de <b>Hokage</b>.</p>
      <div class="advName">
        <label for="advName">Nom de ninja</label>
        <input id="advName" autocomplete="off" spellcheck="false" maxlength="18" placeholder="Aki">
        ${marks.nib}
      </div>
      <h3 id="advAffinityTitle">Choisis ton affinité</h3>
      <div class="advAffinities" role="group" aria-labelledby="advAffinityTitle">${Object.entries(affinities).map(([id, a]) =>
        `<button data-do="affinity-${id}" aria-pressed="${id === selected}" aria-label="${a.name}, ${a.skill}">
          <span class="advRing">${seal(id)}<i>${marks.check}</i></span>
          <strong>${a.name}</strong></button>`).join('')}</div>
      <p id="advEffect" aria-live="polite">${effect(selected)}</p>
      ${replace ? '<p class="advCaution">Cette partie remplacera ta sauvegarde actuelle.</p>' : ''}
      ${primary('start', replace ? 'Remplacer la partie' : 'Entrer à l’Académie')}
    </div>
    <button class="advX advReturn" data-do="back">${marks.exit}${replace ? 'Annuler' : fromHome ? 'Accueil' : 'Mode libre'}</button>`
}

export function rankBar(s) {
  const role = grade(s.index)
  return `<ol class="advRanks">${ranks.map((rank, i) => `<li class="${i < role ? 'earned' : i === role ? 'current' : ''}"><i></i>${rank}</li>`).join('')}</ol>`
}
export function journal(s, tab, active, running, index, info, storage, mission = chapter(s, index), extras = {}) {
  const customName = (name) => '<span translate="no">' + html(name) + '</span>'
  const hero = seal(s.affinity) + customName(s.name) + ' · ' + affinities[s.affinity].name + ' · ' + s.money + ' ryôs' + (s.index >= 3 ? ' · ' + customName(s.team.name) : '')
  const tabs = [['journal', 'Mission'], ['team', 'Équipe'], ['district', 'Village'], ['world', 'Voyages'], ['talents', 'Équipement'], ['history', 'Chronique']]
  const over = s.index === story.length
  let content = ''
  if (tab === 'team') {
    content = teamPage(s, running)
  } else if (tab === 'world') {
    content = travelPage(s, extras)
  } else if (tab === 'district') {
    content = district(s, running)
  } else if (tab === 'talents') {
    content = `<h3>Atelier du village</h3><p class="advSmall">Chaque achat est permanent et s’active dès ta prochaine action.</p>`
    content += talents.map(({ id, name, cost, text }) => {
      const owned = s.talents.includes(id)
      return `<div class="advRow"><div><strong>${name}</strong><span>${text}</span></div><button class="advBtn" data-do="buy-${id}" ${owned || s.money < cost ? 'disabled' : ''}>${owned ? '✓ Acquis' : cost + ' ryôs'}</button></div>`
    }).join('')
    content += `<h3>Techniques apprises</h3><p class="advSmall">${school(s).arts.map((art) => art.name).join(' · ')}</p>`
  } else if (tab === 'history') {
    content = `<h3>${customName(s.name)} · ${s.medals.length} / ${Object.keys(honors).length} distinctions</h3><p class="advSmall">${s.index ? 'Rejoue une épreuve pour gagner une distinction ou améliorer ton temps. Tes choix et ta solde restent acquis.' : 'Tes exploits seront consignés ici.'}</p>`
    for (let n = 0; n < s.index; n++) {
      const row = chapter(s, n, 1)
      const title = row.first ? row.first.title + ' / ' + row.title : row.title
      const badge = distinction(row)
      const reward = badge ? (s.medals.includes(row.enemy || row.type) ? '★ ' + badge[0] : '☆ ' + badge[1]) : ''
      const label = row.choice?.options.find(([key]) => s[row.choice.key] === key)?.[1]
      content += `<div class="advRow"><div><strong>${String(n + 1).padStart(2, '0')} · ${title}</strong><span>${reward || label || (row.promotion ? 'Promotion · ' + ranks[row.promotion] : row.place)}</span></div>${row.choice || row.type === 'council' ? '✓' : button('replay-' + n, best(s, n) || 'Rejouer')}</div>`
    }
    content += foot(button('reset', 'Nouvelle partie'))
  } else if (extras.outing) {
    const q = extras.outing
    content = '<small>' + q.name + '</small><h3>' + q.title + '</h3><p>' + q.intro + '</p>' +
      tripGoal(q) + foot(button('stop','Interrompre'),primary('resume','Reprendre'))
  } else if (over && !running && index === story.length + patrols.length) {
    content = `<h3>Les mandats du Hokage</h3><p>${epilogue(s)}</p>` + patrols.map((row, i) =>
      option('replay-' + (story.length + i), row.title + '  ' + best(s, story.length + i), row.goal)).join('')
    content += foot(button('explore', 'Revoir la cérémonie'), primary('village', 'Parcourir le village'))
  } else {
    content = `<small>${lead(mission, index)}</small><h3>${mission.title}</h3>
    <p>${mission.intro}</p>${goal(info.goal, info.tip, mission)}`
    if (mission.type === 'fight' && s.failures && index === s.index) content += '<p class="advSmall">Isao te soutient. Après chaque défaite, tu subis moins de dégâts, jusqu’à 60 % de réduction.</p>'
    content += foot(running || index !== s.index || over ? button(running ? 'stop' : 'journal', running ? 'Interrompre' : 'Retour') : '',
      primary(running ? 'resume' : 'launch', running ? 'Reprendre' : index < s.index ? 'Rejouer' : 'Commencer'))
  }
  return pane(hero, ranks[grade(s.index)], `${rankBar(s)}
    <div class="advNav">${tabs.map(([id, name]) => button(id, name, id === tab ? 'here' : '')).join('')}</div>
    ${content}<div class="advBottom"><span>${marks.check}${storage ? 'Sauvegarde locale automatique' : 'Stockage indisponible · partie temporaire'}</span>${button('free', active ? 'Retour au mode libre' : 'Mode libre')}</div>`)
}
export function best(s, index) {
  return Number.isFinite(s.records[index]) ? (s.records[index] / 10).toLocaleString('fr-FR') + ' s' : ''
}
export const orders = [
  ['bank', 'Évacuer la vallée', 'Les maisons seront endommagées, mais les familles garderont leurs récoltes.'],
  ['armor', 'Renforcer le rempart', 'Ses talismans réduiront de 25 % les dégâts subis face à Kuzuri.'],
  ['spy', 'Infiltrer les écluses', 'Tes éclaireurs saboteront la protection de Kuzuri. Tes attaques seront plus efficaces.'],
]
export function epilogue(s) {
  const pledge = story.at(-1).choice.options.find(([id]) => id === s.oath)?.[2]
  return (s.orders?.includes('bank') ? 'Les greniers ont tenu.' : 'Les familles ont perdu leur récolte. Le village partage ses réserves.') +
    (s.trail === 'listen' ? ' Nao ouvre un dispensaire.' : ' Nao entraîne la garde.') + ' ' + pledge + (relics(s).length ? ' Au premier rang, les délégations de '+relics(s).map(id=>arcs[id][0].name).join(', ')+' brandissent leurs présents.' : '') + ' ' + s.friends.map(id => tales[id].after).join(' ') + (s.letter ? ' ' + endings[s.letter] : '')
}

export function examBrief(exam, part, info) {
  const { rank, rounds, step } = exam
  return `<div class="advExam rank${rank}">
    <div class="advPoster" aria-hidden="true"></div>
    <div class="advBody">
      <small>${marks.leaf} ${exam.title} &nbsp; / &nbsp; Épreuve ${step + 1} sur 3</small>
      <h2 id="advTitle">${language() === 'en' ? '<b>' + ranks[rank] + '</b> Exam' : 'Examen <b>' + ranks[rank] + '</b>'}</h2>
      <ol>${rounds.map((title,i) => `<li class="${step > i ? 'passed' : step === i ? 'now' : ''}"><i>${i < step ? marks.check : '0' + (i + 1)}</i> ${title}</li>`).join('')}</ol>
      <p>${part.intro}</p>
      ${goal(info.goal, info.tip, part)}
      ${foot(button('journal', 'Journal'), primary('begin', step === 2 ? 'En avant !' : 'Commencer'))}
    </div>
    ${closeButton}
  </div>`
}

const portrait = (id) => `<i class="advPortrait ${id}" aria-hidden="true"></i>`
function district(save, running) {
  const count = save.friends.length
  return `<div class="advOuting"><h3>Les amis de Nao · ${count} / 3</h3>${primary('roam','Explorer Konoha')}</div>
    <p class="advSmall">Suis les losanges à pied ou choisis un lieu pour t’en approcher. ${running ? 'Tu reprendras au début de la manche en cours.' : ''}</p>
    ${count === 3 ? option('dinner', 'Une lettre de Nao', save.letter ? 'Revoir la soirée au comptoir de Sumi' : 'Sumi t’invite à sa table ce soir. Rejoins les trois amis.') : ''}
    ${Object.entries(tales).map(([id,t]) => {
      const known = save.friends.includes(id)
      return `<div class="advRow advResident">${portrait(id)}<div><strong>${t.person} · ${t.action}</strong>
        <span>${t.place} · ${known ? 'Lien noué' : t.title}</span></div>${button('visit-' + id, 'Y aller')}</div>`
    }).join('')}
    ${count < 3 ? '<p class="advSmall">Retrouve les trois fragments de la lettre de Nao. Chaque rencontre t’apporte un avantage permanent.</p>' : ''}`
}
export function localStory(save, id, result = false, first = false) {
  const t = tales[id], met = save.friends.includes(id)
  const copy = result ? t.end : met ? t.again : t.intro
  return pane(t.place + ' · ' + (result ? 'Lien noué' : 'Rencontre'), t.title, `
    <div class="advConversation">${portrait(id)}<div><h3>${t.person}</h3><p>${copy}</p></div></div>
    ${met ? goal('Coup de pouce', t.favor) : ''}
    ${result && first ? '<div class="advAward"><span>+60 ryôs</span><span>Lettre de Nao · ' + save.friends.length + ' / 3</span></div>' : ''}
    ${result && save.friends.length === 3 && first ? option('dinner','Une lettre de Nao', 'Sumi t’attend au comptoir après le coucher du soleil.') : ''}
    ${foot(button('wander', result ? 'Poursuivre la balade' : 'Plus tard'),
      result ? primary('district','Au village') : primary('play', t.action))}`)
}


const endings = {
  read: 'Chaque année, la promotion de l’Académie ouvre la cérémonie en lisant la lettre de Nao.',
  send: 'La sœur de Nao a glissé la lettre dans la doublure de son premier bandeau.',
}
export function dinner(save, page) {
  const resolved = save.letter && page >= 2
  const lines = [
    ['Le dernier tabouret', 'Le service est fini. Sumi apporte un bol fumant. Tôma pose un bout de papier sur le comptoir. Il s’ajuste exactement aux deux morceaux de Mio et de Sumi.'],
    ['Une lettre de Nao', letter],
    ['La promesse', 'Sumi replie délicatement le papier. « C’est son histoire. Tu veux la raconter à ses camarades ou la confier à sa sœur ? »'],
  ]
  const [title,copy] = resolved ? ['La promesse', save.letter === 'read'
    ? 'Tu accroches la lettre au tableau de la classe. Dès le lendemain, un nom réapparaît à la craie sur le pupitre vide.'
    : 'Tu confies la lettre à Tôma. Sur l’autre rive, une petite fille ouvre son enveloppe et fait tinter sa clochette.'] : lines[page]
  const actions = page < 2 ? primary('night-' + (page + 1), page ? 'Continuer' : 'Lire la lettre') : resolved
    ? primary('district','Retour au village')
    : button('promise-read', 'Lire en classe') + button('promise-send','Confier à sa sœur')
  return `<div class="advNight">
    <div class="advBody">
      <small>${marks.bell} Histoire du village &nbsp; / &nbsp; Chez Sumi</small>
      <h2 id="advTitle">${title}</h2><p>${copy}</p>
      ${foot(page ? button('night-' + (page - 1), 'Retour') : '', actions)}
    </div>${closeButton}</div>`
}

export function line(id, text) {
  return `<div class="teamLine"><i class="face ${id}"></i><div><strong>${members[id].name}</strong> « ${text} »</div></div>`
}
function partnerRow(ids = []) {
  return `<div class="advRow advPartner">
    ${ids.map(id => `<img alt="" src="${portraits[id]}" width="44" height="44">`).join('')}
    <div><strong>Renforts en duel</strong>
      ${ids.length ? `<span translate="no">${ids.map(id => recruits.get(id).person.name).join(' · ')}</span>` : '<span>Ajoute jusqu’à deux ninjas à ton soutien habituel.</span>'}
    </div>
    ${button('partners', ids.length ? 'Changer' : 'Choisir')}
  </div>`
}
function teamPage(s, running) {
  if (!grade(s.index)) return '<h3>La remise du bandeau</h3><p>Après les trois épreuves de l’examen Genin, ta sensei et tes deux partenaires t’attendront à la grande porte.</p>' + foot(primary('journal','Retour à la mission'))
  const t = s.team, rank = levels(s)
  const field = members[t.leader].field
  const support = simplePad()
    ? translate(field) + (language() === 'en' ? '. On a mission, choose Other actions → Support.' : '. En mission, choisis Autres actions → Soutien.')
    : field + '. Appelle ton soutien avec N, LB + L3 ou son portrait.'
  return `<div class="teamName"><label for="teamName">Nom de l’équipe</label><input id="teamName" maxlength="18" value="${html(t.name)}">${button('rename','Valider')}</div>
    <div class="teamCast">${Object.entries(members).map(([id,m])=>`<button data-do="ally-${id}" aria-pressed="${id===t.leader}">
    <i class="face ${id}"></i><span><b>${m.name}</b> ${m.role}<br><em>${'★'.repeat(rank[id])+'☆'.repeat(3-rank[id])}</em> ${id===t.leader?'Soutien':''}</span></button>`).join('')}</div>
    ${relics(s).length===5 ? goal('Les cinq serments','Les trois soutiens se déclenchent ensemble en duel.') : ''}
    ${goal(members[t.leader].art+' · '+members[t.leader].effect(rank[t.leader]), support)}
    <p class="advSmall">Choisis un portrait. Les missions, les voyages et les services au village font progresser tes alliés.</p>
    ${partnerRow(s.squad)}
    <div class="formations">${Object.entries(formations).map(([id,title])=>button('formation-'+id,title,t.formation===id?'advRed':'')).join('')}</div>
    ${foot(running ? '' : button('reunion','Première rencontre') + button('models','Voir en 3D'), primary(running?'resume':s.index===3?'launch':'journal',running?'Reprendre':s.index===3?'Premier départ':'Mission'))}
    <h3>Carnet des rivaux</h3>
    <div class="advRow"><div><strong>Courses · Toi ${t.won} / Takeru ${t.lost}</strong><span>${rivalry(t)}</span></div>${button('trip-newleaf','Courir')}</div>
    <div class="advRow"><div><strong>Duels · Toi ${t.nao} / Nao ${t.defeats}</strong><span>${t.nao+t.defeats ? t.nao>t.defeats?'Il a adapté sa garde à tes enchaînements.':'Kaede t’aide à lire ses appuis.' : 'Vos chemins se croiseront sur la piste du registre.'}</span></div></div>`
}
export function tripGoal(q) {
  if (!simplePad() || q.mode !== 'race') return goal(q.goal, q.tip)
  return goal(q.goal, language() === 'en'
    ? 'Pass the four golden gates in order before Takeru. Your first step starts the race. Push the stick all the way to sprint.'
    : 'Franchis les quatre portiques dorés dans l’ordre avant Takeru. Le premier pas lance la course. Pousse le stick à fond pour sprinter.')
}
export function tripBrief(s, q, running) {
  const prior = q.leg ? '<p class="advSmall">'+arcs[q.id][q.leg-1].end+'</p>' : ''
  const rival = q.mode==='race' ? '<p>Takeru · '+rivalry(s.team)+'</p>' : ''
  return pane(q.name+' · Étape '+(q.leg+1)+' / '+arcs[q.id].length,q.title,prior+'<p>'+q.intro+'</p>'+rival+tripGoal(q)+
    (running?'<p class="advSmall">Partir ici interrompt l’épreuve en cours.</p>':'')+
    foot(button('world','Voyages'),primary('depart-'+q.id+'-'+q.leg,'Partir en équipe')))
}
export function travelPage(s,{page=0,local}) {
  if (!grade(s.index)) return '<h3>Par-delà les remparts</h3><p>Obtiens ton bandeau de Genin pour partir en équipe. Les trois ateliers de Konoha sont déjà ouverts.</p>' + foot(primary('district','Au village'))
  const total = Object.values(s.journeys).reduce((a,b)=>a+b,0)
  const list = page===0?towns.slice(0,5):towns.slice(5+(page-1)*7,5+page*7)
  const pages = Math.ceil((towns.length-5)/7)
  const row = ({id,name})=>{
    const q = destination(s,id)
    const n=s.journeys[id]||0, done=n>=arcs[id].length
    return option('trip-'+id, name+' · '+(done?'✓':n+' / '+arcs[id].length),
      q.title+' · '+q.goal+(done?' · Rejouer':''))
  }
  return `<h3>${page ? 'Bourgs et ports' : 'Les cinq grandes villes'} · ${total} / 68</h3>
    <p class="advSmall">${s.team.incidents} imprévus résolus en chemin · ${relics(s).length} / 5 souvenirs ${relics(s).map(id=>' · '+seals[id]).join('')}</p>
    ${!page ? '<p class="advSmall">'+(relics(s).length===5?'Les cinq serments · Ton appel mobilise désormais toute l’équipe en duel.':'Chaque souvenir réduit d’une seconde le délai entre deux appels. Réunis les cinq pour appeler tes trois alliés ensemble en duel.')+'</p>' : ''}
    ${local && arcs[local] ? '<small>Ici même</small>'+row(arcs[local][0]) : ''}
    <div class="advFoot journeyPages">${button('page-0','Grandes villes')}${button('page-'+(page<=1?pages:page-1),'‹')}<b>${page||'★'} / ${pages}</b>${button('page-'+(page===pages?1:page+1),'Bourgs ›')}</div>
    ${list.map(row).join('')}`
}
