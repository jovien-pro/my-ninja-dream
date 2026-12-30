// Le temps qu'il fait quand l'histoire le dit. La première condition vraie l'emporte, sur tout le pays.
const pendant = (quete, ...etapes) => ({ any: etapes.map((n) => ({ step: [quete, n] })) })
// « Il ne pleut pas », dit-on sous l'auvent rouge.
const sec = { not: pendant('kumo.passerelle', 4) }
// Une annexe commencée avant l'orage garde son ciel : Nobu attend son averse, la noce attend sa foudre.
const accalmie = { not: { any: [pendant('kumo.passerelle', 5, 6, 7, 8), pendant('kumo.pointes', 5, 6, 7)] } }
const ciel = (sky, condition) => ({ site: 'kumo', sky, if: { all: [condition, sec] } })

export const skies = {
  // Le combat 214 : la pluie du matin où il est retardé, puis l'orage sur la piste, jusqu'à la cloche muette.
  'kumo.orage': ciel('storm', pendant('kumo.cloche', 2, 3, 4, 5, 6, 7)),
  // La noce : une ondée sur le chemin, puis l'averse qui arrive avec la foudre.
  'kumo.noce': ciel('storm', pendant('kumo.pointes', 8, 9)),
  'kumo.ondee': ciel('rain', pendant('kumo.pointes', 4)),
  'kumo.attente': ciel('rain', { any: [
    { all: [{ done: 'kumo.diner' }, { not: { active: 'kumo.cloche' } }, { not: { done: 'kumo.cloche' } }, accalmie] },
    pendant('kumo.cloche', 0, 1),
  ] }),
  // « Il pleut ! » : elle tombe pendant la conversation, et elle dure toute la nuit.
  'kumo.averse': ciel('rain', { all: [{ flag: 'kumo.averse' }, { active: 'kumo.passerelle' }] }),
}
