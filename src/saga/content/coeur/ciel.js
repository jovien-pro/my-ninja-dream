// Le temps qu'il fait quand l'histoire le dit. La première condition vraie l'emporte, sur tout le pays.
const pendant = (quete, ...etapes) => ({ any: etapes.map((n) => ({ step: [quete, n] })) })

export const skies = {
  // Le siège est sec. La pluie de la montagne arrive pendant que le héros est sous terre, et s'arrête au lever du jour.
  // Elle devient un orage pendant le duel du parvis, et se calme dès que la roue s'arrête.
  'coeur.orage': { site: 'konoha', sky: 'storm', if: pendant('coeur.kuzuri', 5) },
  'coeur.pluie': { site: 'konoha', sky: 'rain', if: { any: [pendant('coeur.kuzuri', 3, 4, 6), pendant('coeur.sommet', 0)] } },
}
