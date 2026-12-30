// Le temps qu'il fait quand l'histoire le dit. La première condition vraie l'emporte, sur tout le pays.
const pendant = (quete, ...etapes) => ({ any: etapes.map((n) => ({ step: [quete, n] })) })
// « Vous avez remonté votre col. Il ne pleut pas. »
const sec = { not: pendant('kiri.robe', 5) }

export const skies = {
  // Les soirs de gros temps, le capitaine tourne un treuil qui n'est plus là.
  'kiri.gros-temps': { site: 'kiri', sky: 'rain', if: { all: [pendant('kiri.chaine', 6), sec] } },
  // La grande marée, de la nuit tombée jusqu'aux lanternes qu'on éteint une par une.
  // En mer, au milieu des Dents, c'est l'orage.
  'kiri.dents': { site: 'kiri', sky: 'storm', if: pendant('kiri.phare', 5, 6) },
  'kiri.maree': { site: 'kiri', sky: 'rain', if: { all: [pendant('kiri.phare', 4, 7, 8, 9, 10), sec] } },
}
