// The same person at home, in a quest and in the player's hands. The shape
// of the mouth and eyelids is already in the model. These are acting ranges,
// independent of the character's place in the cast or the current costume.
import { poise } from './poise.js'

const people = new Map()
// Arm amplitude, pace, warmth at rest, brow mobility, jaw range, direction
// of a questioning tilt, and how much the eyes follow the cheeks in a laugh.
function set(style, names, energy, tempo, warmth, brow, jaw, tilt, laugh) {
  for (const key of names.split(' ')) {
    const pose = poise(key)
    const turn = pose?.turn ?? 0, stride = (pose?.forward ?? .118) - .118
    const lead = pose?.lead ?? (key === 'sakura' ? -1 : 1)
    people.set(key, {
      style, lead, energy, tempo: tempo + .25 * stride, warmth, brow, jaw,
      tilt: tilt + .036 * turn, laugh,
      // How far the speaker turns back out of their usual resting stance.
      settle: .34 + .41 * Math.abs(turn) + .28 * stride,
      lid: style === 'dry' ? .106 : style === 'sly' ? .065 : style === 'quiet' ? .032 : .012,
    })
  }
}

// The tendency to move is separate from the speed of a response.
// A brief, small nod can be faster than a broad, generous gesture.
set('bright','naruto',     1.09,1.17,.28,1.02,.92, .051,1)
set('direct','sakura',      .83,1.08,.16,1.11,.79,-.062,.94)
set('quiet','sasuke',       .29,.96,-.04,.56,.58,-.019,.14)
set('dry','kakashi',        .44,.84,.05,.97,.48, .097,1)
set('guide','iruka',        .82,.96,.20,1.02,.78,-.046,.92)
set('shy','hinata',         .37,.88,.17,.82,.59, .061,.83)
set('bold','kiba',         1.01,1.16,.27,.95,.93,-.068,.94)
set('dry','shikamaru',      .42,.71,-.05,.94,.64,-.105,.32)
set('direct','ino',         .89,1.11,.21,1.14,.78, .076,.85)
set('gentle','choji',       .68,.89,.24,.89,.85, .041,1)
set('bright','lee',        1.07,1.23,.23,1.12,.92,-.031,1)
set('direct','tenten',      .73,1.09,.12,.95,.76,-.044,.88)
set('precise','neji',       .43,1.03,-.03,.69,.62, .022,.21)
set('still','sai',          .48,.98,.15,.46,.59, .075,.32)
set('guide','yamato',       .56,.93,.01,.98,.72,-.028,.45)
set('command','tsunade',    .87,1.02,.02,1.08,.82, .057,.81)
set('still','shino',        .29,.82,.00,.43,.50,-.012,.11)
set('quiet','gaara',        .25,.79,.02,.56,.54, .018,.22)
set('command','temari',     .78,1.08,.07,1.04,.77,-.085,.57)
set('craft','kankuro',      .74,1.07,.15,.85,.77, .063,.58)
set('command','onoki',      .66,.86,-.05,1.05,.72,-.041,.46)
set('direct','kurotsuchi',  .82,1.03,.09,.96,.77, .039,.71)
set('rhythm','bee',        1.13,1.15,.25,1.08,.91,-.085,1)
set('dry','darui',          .56,.79,.01,.68,.67, .058,.29)
set('gentle','mei',         .73,.94,.28,1.05,.74, .068,.86)
set('shy','chojuro',        .47,.92,.07,.87,.61,-.064,.66)
set('precise','konan',      .41,.84,.01,.63,.54,-.036,.27)
set('solemn','nagato',      .33,.73,-.08,.72,.56, .023,.22)
set('gentle','ayame',       .83,1.09,.32,1.07,.78,-.054,1)
set('guide','teuchi',       .81,.91,.32,.96,.87, .044,1)
set('bright','guy',        1.14,1.09,.35,1.14,.94, .071,1)
set('bold','jiraiya',      1.02,.97,.28,1.12,.91,-.089,1)
set('quiet','itachi',       .28,.77,.03,.69,.51,-.034,.39)
set('guide','minato',       .57,.99,.14,.80,.71, .028,.83)
set('solemn','pain',        .39,.83,-.06,.53,.63,-.009,.12)
set('solemn','obito',       .48,.92,-.02,.66,.68, .067,.21)
set('sly','orochimaru',     .53,.77,.24,.84,.61,-.091,.23)
set('bright','kushina',     .98,1.12,.26,1.09,.86,-.071,1)
set('bright','hashirama',  1.05,.93,.26,1.02,.94, .083,1)
set('proud','madara',       .42,.87,.04,.78,.64, .035,.19)

// Other residents keep their own shoulder turn, dominant hand and timing.
set('bright','fuu himawari konohamaru dai yahiko',1.04,1.15,.27,1.08,.90,.055,1)
set('bold','anko boruto iwabee shisui chocho',.92,1.13,.21,.97,.87,-.065,.89)
set('bold','hidan ginkaku kinkaku jirobo shizuma zaku garo',1.06,1.09,.13,.92,.93,.058,.64)
set('bold','deidara tayuya ameyuri',1.01,1.20,.20,1.10,.86,-.077,.75)
set('direct','karin sarada mirai hana moegi atsui sora pakura',.79,1.10,.11,.99,.76,-.049,.77)
set('direct','delta kin shigure izuna yagura kinshiki',.76,1.06,-.04,.92,.76,.045,.36)
set('direct','shizune shiseru yugito toroi choza',.68,.98,.12,.96,.77,.047,.80)
set('craft','sasori kidomaru jinin jinpachi',.62,1.04,.03,.69,.71,-.047,.33)
set('sly','kabuto amado gengetsu code momoshiki',.56,.91,.17,.94,.67,-.073,.29)
set('sly','suigetsu kisame mangetsu',.83,1.04,.26,.88,.74,.065,.63)
set('sly','daemon ada zetsu sakon misumi mizuki deepa',.73,1.06,.18,.97,.72,.068,.37)
set('proud','kawaki shinuchiha victor isshiki jigen',.47,.97,-.03,.74,.65,-.048,.19)
set('proud','kakuzu hanzo rasa mu fuguki zabuza boro gozu kakko meizu zori',.59,.88,-.08,.71,.75,.035,.23)
set('command','raikage4 raikage2 tobirama danzo baki reto ishikawa',.79,.96,-.07,.86,.81,-.028,.38)
set('command','koharu mifune han shikaku inoichi',.61,.87,-.01,.90,.71,.031,.41)
set('dry','shikadai hayate ebizo genma yurui',.45,.82,.01,.92,.68,-.076,.36)
set('gentle','haku rin kurenai hanare mito nono yashamaru tsunami',.55,.88,.19,.84,.68,.052,.87)
set('gentle','hiruzen sakumo kagami motoi bunpuku natsuhi',.60,.84,.15,.92,.73,-.044,.84)
set('shy','metal denki sumire inari yukimaru omoi isaribi',.48,.99,.13,.98,.66,-.064,.76)
set('guide','asuma shinku sabu hagoromo bluebee cee aoba udon',.64,.92,.14,.86,.72,.039,.71)
set('precise','shibi torune tatsuma hizashi foo raido iwashi yugao kagura',.46,.98,.00,.71,.65,-.031,.29)
set('precise','inojin mitsuki',.51,.97,.14,.68,.60,.083,.46)
set('quiet','jugo kimimaro utakata koji hamura toneri',.36,.81,.00,.61,.58,.028,.23)
set('solemn','kaguya mamushi jura hidari shin',.34,.83,-.05,.59,.63,.044,.18)
set('still','chiriku gakido jigokudo shurado kushimaru oboro mubi yoroi',.39,.88,-.03,.56,.58,-.012,.18)

set('still','ryu matsuri sumashi zo samui',.34,.86,.00,.60,.59,.024,.24)
set('gentle','miina princesschiyo dokku',.53,.92,.16,.87,.67,-.042,.83)
set('guide','ugai tonbo torifu',.61,.91,.08,.91,.72,-.03,.72)
set('shy','komugi tomaru',.45,1.04,.14,.95,.66,.054,.78)
set('proud','guren kurozuka ichirouta roshi',.66,.96,-.02,.81,.76,.045,.36)
set('precise','chukichi midare',.47,.96,.04,.74,.66,-.033,.32)
set('bold','doki',1.02,1.05,-.05,.86,.91,.032,.38)

export function temperament(character) {
  return people.get(character)
}

// Free-roam conversations have two lines. Use the speaker's intended
// reading when the punctuation alone misses the tone. Quest cues remain
// independent, so the same actor can be grieving in a different scene.
const readings = {
  naruto:['rire','joie'], sakura:['calme','doute'], sasuke:['calme','calme'],
  kakashi:['rire','calme'], iruka:['calme','ruse'], hinata:['doute','calme'],
  kiba:['calme','rire'], shikamaru:['épuisé','ruse'], ino:['ruse','joie'],
  choji:['doute','joie'], lee:['joie','rire'], tenten:['calme','calme'],
  neji:['calme','calme'], sai:['calme','doute'], yamato:['doute','joie'],
  tsunade:['ruse','doute'], shino:['calme','doute'], gaara:['calme','peine'],
  temari:['calme','ruse'], kankuro:['doute','ruse'], onoki:['épuisé','ruse'],
  kurotsuchi:['doute','joie'], bee:['joie','ruse'], darui:['épuisé','calme'],
  mei:['calme','ruse'], chojuro:['doute','calme'], konan:['calme','calme'],
  nagato:['peine','peine'], ayame:['joie','calme'], teuchi:['joie','rire'],
  guy:['rire','joie'], jiraiya:['ruse','doute'], itachi:['calme','peine'],
  minato:['calme','calme'], pain:['calme','colère'], obito:['joie','ruse'],
  orochimaru:['ruse','ruse'], kushina:['doute','joie'], hashirama:['calme','rire'],
  madara:['calme','peine'],
}
export function reading(key, line) {
  return readings[key]?.[line]
}
