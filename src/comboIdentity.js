// The same cues are used on the loadout card and by the combat clock.
// Values describe the first, second, linking and final blow. A three-beat
// sequence skips the link, keeping its characteristic finish.
const forms = {}
function form(id, name, tip, timing, power, arc, bonus) {
  forms[id] = { name, tip, timing, power, arc, bonus }
}
form('burst', 'Rafale', 'Ouvre avec deux frappes rapides puis lance ton adversaire.',
  [0.83, 0.81, 1.09, 1.08], [0.88, 0.92, 1.08, 1.05], 0.08, 'launch')
form('flank', 'Pas croisé', 'Vise le flanc avec la deuxième frappe puis balaie autour de toi.',
  [1.01, 0.79, 1.12, 0.95], [0.95, 1.14, 0.92, 1.02], -0.17, 'whirl')
form('thrust', 'Pointe', 'Attaque de loin en ligne droite et profite de ton allonge.',
  [0.89, 1.13, 0.98, 1.02], [1.11, 0.87, 1.08, 0.95], 0.17, 'charge')
form('riposte', 'Contretemps', 'Pare puis riposte. La deuxième frappe surprend par sa vitesse.',
  [1.17, 0.76, 0.89, 1.06], [0.96, 1.15, 0.99, 0.98], 0.05, 'counter')
form('rush', 'Percée', 'Prends de la vitesse pour renforcer ta première frappe.',
  [0.94, 1.08, 0.85, 1.03], [1.2, 0.89, 0.93, 0.98], 0.04, 'charge')
form('hammer', 'Marteau', 'Frappe fort en fin de série ou charge un coup lourd.',
  [0.97, 1.06, 0.88, 1.17], [0.89, 0.92, 1.01, 1.16], -0.03, 'heavy')
form('circle', 'Grand cercle', 'Entoure-toi de cibles avant de déclencher le tourbillon.',
  [1.03, 1.07, 0.98, 0.99], [0.87, 1.02, 0.91, 1.08], -0.31, 'whirl')
form('crush', 'Bélier', 'Entre au contact. Les deux premiers coups sont renforcés.',
  [1.12, 0.99, 1.04, 0.9], [1.26, 1.13, 0.91, 0.84], -0.1, 'heavy')
form('rise', 'Ascension', 'Projette après deux frappes et poursuis dans les airs.',
  [1.01, 0.87, 0.88, 1.14], [0.97, 0.94, 1.24, 0.94], 0, 'launch')
form('snare', 'Piège', 'Garde tes distances. Balaie dès la première ouverture.',
  [1.14, 0.93, 1.04, 0.94], [0.86, 1.15, 1.04, 0.95], -0.12, 'sweep')
form('dance', 'Danse', 'Alterne frappes et balayage. Le coup final part très vite.',
  [1.04, 1.08, 1.03, 0.8], [0.94, 1.08, 1.08, 0.91], -0.2, 'sweep')
form('steady', 'Enchaînement', 'Enchaîne trois frappes avant de lancer le tourbillon.',
  [1, 1, 1, 1], [1, 1, 1, 1], 0, 'whirl')

const profiles = Object.create(null)
export function comboStyle(key, drawn = true) {
  const who = profiles[key === 'armor' ? 'naruto' : key]
  return forms[(drawn && who?.weapon) || who?.hands] || forms.steady
}

// Rhythm at rest (% of a normal beat), extra reach in centimetres, and
// the optional rhythm adopted when the fighter takes up their own weapon.
// The same fighter keeps their wingspan across both sets of gestures.
function train(key, hands, beat, reach, weapon) {
  profiles[key] = { hands, weapon, beat: beat / 100, reach: reach / 100 }
}

// The village and the younger generation
train('naruto', 'rush', 100, 0, 'steady')
train('kid', 'burst', 94, -9)
train('teen', 'rise', 96, 2)
train('leaf', 'steady', 100, 0)
train('sasuke', 'flank', 96, 8, 'thrust')
train('sakura', 'hammer', 105, 6)
train('kakashi', 'riposte', 98, 4, 'flank')
train('sai', 'snare', 101, 9, 'thrust')
train('yamato', 'snare', 106, 13)
train('anko', 'flank', 99, 12, 'snare')
train('iruka', 'steady', 103, 3, 'riposte')
train('shikamaru', 'snare', 105, 7, 'snare')
train('ino', 'riposte', 100, 6)
train('choji', 'crush', 107, 12)
train('asuma', 'riposte', 101, 11, 'burst')
train('lee', 'rise', 91, 4)
train('guy', 'rush', 94, 10)
train('dai', 'rush', 99, 8)
train('tenten', 'dance', 96, 2, 'circle')
train('neji', 'circle', 94, 9)
train('hinata', 'burst', 100, 3)
train('hizashi', 'thrust', 102, 9)
train('kiba', 'rush', 95, 4)
train('shino', 'snare', 108, 11)
train('kurenai', 'riposte', 104, 7)
train('boruto', 'flank', 93, -3, 'rise')
train('sarada', 'hammer', 98, 0, 'burst')
train('mitsuki', 'thrust', 97, 21)
train('kawaki', 'crush', 98, 4, 'thrust')
train('himawari', 'rise', 96, -8)
train('inojin', 'dance', 98, -1, 'flank')
train('shikadai', 'riposte', 102, 4)
train('chocho', 'hammer', 100, 8)
train('metal', 'burst', 92, 0)
train('iwabee', 'crush', 102, 7, 'hammer')
train('denki', 'steady', 98, -4)
train('sumire', 'snare', 100, 2)
train('konohamaru', 'rise', 95, 6)
train('udon', 'snare', 102, 5)
train('moegi', 'circle', 101, 8)
train('mirai', 'flank', 97, 3, 'riposte')

// Hokage, their teams and the clans
train('hashirama', 'circle', 103, 18)
train('tobirama', 'thrust', 98, 12, 'riposte')
train('hiruzen', 'riposte', 107, 6, 'circle')
train('minato', 'rush', 91, 6, 'burst')
train('tsunade', 'crush', 102, 9)
train('jiraiya', 'circle', 105, 14)
train('orochimaru', 'thrust', 104, 19, 'thrust')
train('shizune', 'thrust', 99, 4)
train('kabuto', 'thrust', 96, 9)
train('kushina', 'hammer', 96, 8)
train('mito', 'snare', 106, 11)
train('rin', 'steady', 100, -1)
train('sakumo', 'flank', 94, 8, 'rush')
train('obito', 'flank', 98, 9, 'riposte')
train('madara', 'crush', 103, 14, 'circle')
train('izuna', 'rise', 95, 8, 'flank')
train('kagami', 'riposte', 100, 8, 'dance')
train('shisui', 'rush', 92, 3, 'flank')
train('danzo', 'snare', 108, 7, 'riposte')
train('torune', 'snare', 104, 3)
train('foo', 'riposte', 103, 6, 'thrust')
train('choza', 'crush', 109, 16)
train('shikaku', 'riposte', 106, 8)
train('inoichi', 'snare', 105, 11)
train('shibi', 'circle', 107, 14)
train('hana', 'flank', 96, 4)
train('shinku', 'snare', 103, 11, 'riposte')
train('raido', 'steady', 102, 9, 'thrust')
train('aoba', 'flank', 101, 5)
train('genma', 'riposte', 96, 6, 'thrust')
train('iwashi', 'rush', 97, 7)
train('hayate', 'dance', 103, 4, 'flank')
train('yugao', 'dance', 96, 6, 'rise')
train('torifu', 'crush', 106, 12)
train('koharu', 'riposte', 110, 0)
train('nono', 'steady', 104, 2)
train('mizuki', 'rush', 97, 10, 'flank')

// Sand, mist, lightning, stone
train('gaara', 'snare', 110, 17, 'circle')
train('temari', 'flank', 99, 9, 'circle')
train('kankuro', 'snare', 104, 14, 'snare')
train('princesschiyo', 'riposte', 106, 4, 'snare')
train('ebizo', 'snare', 109, 5)
train('rasa', 'crush', 109, 13)
train('reto', 'steady', 107, 11)
train('bunpuku', 'circle', 112, 6)
train('yashamaru', 'dance', 101, 6, 'thrust')
train('matsuri', 'snare', 98, 9)
train('baki', 'thrust', 100, 14)
train('zabuza', 'hammer', 102, 12, 'crush')
train('haku', 'burst', 95, 1, 'thrust')
train('mei', 'circle', 105, 10)
train('chojuro', 'rise', 103, 7, 'hammer')
train('yagura', 'circle', 98, 2, 'flank')
train('gengetsu', 'riposte', 104, 14)
train('kagura', 'thrust', 97, 6, 'rise')
train('suigetsu', 'dance', 99, 13, 'flank')
train('mangetsu', 'circle', 100, 13)
train('fuguki', 'crush', 108, 19, 'hammer')
train('shizuma', 'rush', 102, 10, 'crush')
train('ameyuri', 'flank', 92, 1, 'burst')
train('kushimaru', 'thrust', 95, 17, 'thrust')
train('jinin', 'hammer', 104, 13, 'hammer')
train('jinpachi', 'crush', 105, 16, 'circle')
train('meizu', 'flank', 96, 9, 'rush')
train('gozu', 'rush', 99, 11, 'snare')
train('chukichi', 'riposte', 108, 9)
train('utakata', 'snare', 102, 16, 'circle')
train('raikage4', 'rush', 91, 13)
train('raikage2', 'crush', 105, 14)
train('bee', 'dance', 92, 11, 'dance')
train('bluebee', 'rush', 95, 10)
train('yugito', 'dance', 95, 7)
train('darui', 'riposte', 103, 13, 'riposte')
train('cee', 'snare', 101, 10)
train('samui', 'riposte', 104, 9, 'thrust')
train('atsui', 'rush', 94, 9, 'rush')
train('omoi', 'flank', 100, 5, 'dance')
train('motoi', 'steady', 103, 8)
train('toroi', 'snare', 103, 9, 'circle')
train('yurui', 'dance', 101, 1, 'flank')
train('ginkaku', 'rush', 102, 16, 'hammer')
train('kinkaku', 'crush', 110, 18, 'circle')
train('sabu', 'hammer', 108, 15, 'rush')
train('onoki', 'rise', 111, 1)
train('ishikawa', 'hammer', 109, 9)
train('mu', 'flank', 104, 12)
train('kurotsuchi', 'rise', 97, 10)
train('roshi', 'rush', 102, 7)
train('han', 'crush', 103, 17)
train('kakko', 'flank', 104, 14, 'burst')
train('mifune', 'riposte', 101, 10, 'thrust')

// Akatsuki, the Sound and the other villages
train('itachi', 'riposte', 101, 5, 'riposte')
train('kisame', 'crush', 104, 18, 'hammer')
train('pain', 'circle', 101, 17, 'thrust')
train('nagato', 'snare', 112, 18)
train('gakido', 'snare', 103, 13)
train('shurado', 'hammer', 105, 17)
train('jigokudo', 'riposte', 108, 13)
train('konan', 'dance', 102, 14)
train('yahiko', 'rush', 95, 9, 'rise')
train('deidara', 'rise', 97, 9)
train('sasori', 'snare', 109, 16, 'thrust')
train('kakuzu', 'crush', 106, 19)
train('hidan', 'circle', 96, 13, 'circle')
train('zetsu', 'flank', 105, 9)
train('hanzo', 'thrust', 103, 14, 'snare')
train('fuu', 'rise', 92, 3)
train('karin', 'snare', 98, 11)
train('jugo', 'crush', 101, 16)
train('guren', 'thrust', 99, 14)
train('kimimaro', 'dance', 94, 12, 'thrust')
train('kidomaru', 'snare', 96, 20)
train('sakon', 'flank', 93, 8)
train('tayuya', 'riposte', 99, 5, 'snare')
train('jirobo', 'hammer', 108, 12)
train('kin', 'thrust', 94, 3, 'flank')
train('zaku', 'rush', 96, 16)
train('misumi', 'snare', 102, 21, 'flank')
train('yoroi', 'crush', 103, 9)
train('doki', 'hammer', 110, 17)
train('pakura', 'circle', 99, 12)
train('sora', 'rush', 96, 5, 'burst')
train('chiriku', 'circle', 104, 8)
train('ichirouta', 'thrust', 101, 6)
train('shigure', 'circle', 100, 12, 'thrust')
train('oboro', 'flank', 101, 12, 'flank')
train('mubi', 'snare', 103, 4)
train('tatsuma', 'snare', 105, 9)
train('midare', 'flank', 102, 7)
train('natsuhi', 'rise', 100, 15)
train('shin', 'riposte', 97, 5, 'rush')
train('shinuchiha', 'snare', 99, 13, 'circle')
train('kurozuka', 'rush', 101, 6, 'hammer')
train('shiseru', 'steady', 99, 4, 'dance')
train('zo', 'thrust', 101, 12, 'thrust')
train('zori', 'steady', 105, 9, 'hammer')
train('sumashi', 'riposte', 107, 9)
train('hanare', 'flank', 103, 3)
train('isaribi', 'rush', 98, 11)
train('teuchi', 'hammer', 110, 8)
train('ayame', 'dance', 100, -2)
train('tsunami', 'steady', 106, -2)
train('inari', 'rush', 96, -8)
train('dokku', 'steady', 102, 7)
train('komugi', 'steady', 98, 3)
train('miina', 'burst', 97, -6)
train('tomaru', 'rush', 98, 1)
train('tonbo', 'snare', 100, 4)
train('ugai', 'riposte', 102, 5)
train('yukimaru', 'circle', 104, -6)

// Ancient clans and the new threats
train('hagoromo', 'circle', 109, 16, 'circle')
train('hamura', 'riposte', 100, 12, 'rise')
train('kaguya', 'snare', 107, 19)
train('toneri', 'thrust', 103, 16)
train('isshiki', 'riposte', 95, 15)
train('momoshiki', 'flank', 98, 13, 'riposte')
train('kinshiki', 'crush', 109, 22, 'hammer')
train('jigen', 'thrust', 97, 15, 'rush')
train('delta', 'rise', 93, 13)
train('code', 'flank', 96, 11)
train('daemon', 'riposte', 89, -4)
train('ada', 'dance', 105, 5)
train('amado', 'snare', 111, 3)
train('koji', 'rush', 97, 12)
train('boro', 'crush', 112, 15)
train('garo', 'rush', 103, 18)
train('deepa', 'hammer', 104, 10)
train('victor', 'snare', 107, 17)
train('hidari', 'thrust', 94, 12)
train('jura', 'crush', 105, 21)
train('mamushi', 'flank', 99, 16)
train('ryu', 'circle', 99, 16)

// Creature attacks keep their own rig and size class.
train('akamaru', 'rush', 92, 8)
train('aoda', 'thrust', 95, 25)
train('baku', 'crush', 110, 18)
train('chomei', 'rise', 94, 17)
train('enma', 'hammer', 101, 13)
train('fukasaku', 'riposte', 97, -5)
train('gama', 'steady', 99, 6)
train('gamabunta', 'hammer', 107, 19, 'crush')
train('gamahiro', 'dance', 99, 16, 'flank')
train('gamaken', 'riposte', 108, 12, 'thrust')
train('gamamaru', 'snare', 113, 19)
train('gamatatsu', 'rush', 102, 4)
train('genbu', 'crush', 114, 21)
train('gyuki', 'circle', 103, 22)
train('hakuja', 'snare', 110, 24)
train('ibuse', 'snare', 108, 17)
train('isobu', 'crush', 109, 19)
train('jubi', 'hammer', 111, 26)
train('kamatari', 'flank', 94, 5, 'dance')
train('katsuyu', 'snare', 107, 13)
train('kokuo', 'rush', 97, 18)
train('kosuke', 'burst', 94, -4)
train('kurama', 'rush', 95, 22)
train('kyodaigumo', 'snare', 103, 18)
train('manda', 'thrust', 99, 26)
train('matatabi', 'flank', 93, 17)
train('ninkame', 'riposte', 109, 5)
train('pakkun', 'flank', 98, -6)
train('pochi', 'rise', 99, -3)
train('saiken', 'snare', 108, 16)
train('shima', 'burst', 97, -5)
train('shu', 'thrust', 99, 0)
train('shukaku', 'circle', 107, 20)
train('songoku', 'hammer', 105, 19)
train('tonton', 'rush', 99, -6)
train('tora', 'burst', 91, -3)

// An accented stroke has a different contact window, not simply a higher
// number in the move list. Keep the three airborne beats inside the common
// pursuit window. Airborne momentum and the landing are owned by physics.
export function phrase(key, move) {
  const who = profiles[key === 'armor' ? 'naruto' : key]
  if (!who) return move
  const form = forms[move.armed ? who.weapon : who.hands]
  if (!form) return move
  const last = move.step === move.total
  const beat = last ? 3 : move.step - 1
  const length = who.beat * form.timing[beat]
  const straight = form === forms.thrust, around = form === forms.circle
  const driving = move.run && form === forms.rush
  const opening = move.step === 1
  const precision = straight && opening
  const long = precision || (opening && form === forms.snare)
  const interval = move.air ? 1 + .21 * (length - 1) : length
  // A high kick needs enough time to chamber the knee before extension.
  const minimum = !move.air && move.action === 'kick' ? .25 : .19
  move.duration = Math.max(minimum, move.duration * interval * (driving ? .93 : 1))
  const emphasis = driving ? 1.15 : move.air && form === forms.rise ? 1.12 : 1
  move.damage = Math.max(1, Math.round(move.damage * form.power[beat] * emphasis))
  move.range += who.reach + (long ? .24 : driving ? .22 : last && around ? .18 : 0)
  if (move.arc > -1) {
    const sweep = form === forms.flank && move.step === 2
    move.arc = Math.max(-1, Math.min(.89, move.arc + form.arc - (sweep ? .46 : 0)))
    if (sweep || around) move.wide = true
  }
  move.bonus = form.bonus
  return move
}
