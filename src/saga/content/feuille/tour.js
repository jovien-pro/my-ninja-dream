// Quelqu'un à qui on parle plusieurs fois : une réplique différente à chaque fois, puis on recommence.
//   tour('feuille.tour.gorobei', 'gorobei', ['Texte.', 'ruse'], ['Texte.'], …)
export const tour = (fait, who, ...lignes) => ({
  who,
  start: [...lignes.slice(1).map((_, i) => ({ if: { is: [fait, i + 1] }, to: 'l' + (i + 1) })), 'l0'],
  nodes: Object.fromEntries(lignes.map(([texte, mood = 'calme'], i) => ['l' + i, { say: [[who, texte, { mood }]], do: { set: [fait, (i + 1) % lignes.length] } }])),
})
