// Drawings of the satchel, on a 64 grid. `a` is the main colour, `b` the light
// one, `k` the ink. Shapes are filled first, then lined, like a printed stamp.
const f = (d, fill = 'a', more = '') => `<path class="${fill}" d="${d}" ${more}/>`
const l = (d, w = 2.4) => `<path class="l" d="${d}" stroke-width="${w}"/>`
const o = (x, y, r, fill = 'a') => `<circle class="${fill}" cx="${x}" cy="${y}" r="${r}"/>`
const turn = (deg, body) => `<g transform="rotate(${deg} 32 32)">${body}</g>`

const drawings = {
  // Armes
  lame: turn(45, f('M29 4h6l1 36h-8z', 'b') + l('M32 8v31') + f('M22 40h20v5H22z') + f('M29 45h6v14h-6z', 'k') + l('M29 49l6 3M29 54l6 3', 1.6)),
  couteau: turn(38, f('M26 6c10 6 12 18 11 30H27z', 'b') + l('M31 14c3 6 3 13 3 20') + f('M27 36h10l-1 21a4 4 0 0 1-8 0z') + o(32, 53, 2, 'k')),
  baton: turn(42, f('M29.5 2h5v60h-5z') + l('M29 12h6M29 16h6M29 47h6M29 51h6', 1.8) + f('M28 24h8v14h-8z', 'k') + l('M28 28l8 3M28 33l8 3', 1.6)),
  canne: turn(40, f('M30 14h4v46h-4z', 'k') + o(32, 11, 9, 'b') + l('M27 8c2-3 5-3 7-2') + f('M28 44h8v9h-8z')),
  masse: turn(40, f('M29 22h6v39h-6z', 'k') + f('M15 5h34l3 9-3 9H15l-3-9z') + l('M22 5v18M42 5v18') + f('M22 5h20v5H22z', 'b')),
  aile: turn(45, f('M31 3c9 9 9 25 5 37h-8c4-12 5-24 3-37z', 'b') + l('M34 12c2 9 1 18-1 26') + f('M20 40c8-4 16-4 24 0l-3 5H23z') + f('M29 45h6v13h-6z', 'k') + l('M35 57c5 1 6 4 4 6')),
  gaffe: turn(36, f('M30 12h5v49h-5z', 'k') + f('M31 3l5 11h-9z', 'b') + l('M35 16c9-1 11 9 4 12', 4)),
  cle: turn(42, f('M29 24h6v36h-6z') + f('M20 4h7v11h10V4h7v14c0 5-6 8-12 8s-12-3-12-8z', 'b') + l('M29 40h6M29 46h6M29 52h6', 1.8)),
  battant: turn(24, f('M30 3h5v33h-5z', 'k') + f('M23 36h19l3 12c0 8-6 12-12.500 12S20 56 20 48z') + l('M25 43h15') + o(27, 50, 2.600, 'b')),
  // Tête
  ruban: f('M6 24c17-8 35-8 52 0v9c-17-7-35-7-52 0z') + f('M44 30l12 22-8-3-4 7-8-23z', 'b') + l('M12 27c13-5 27-5 40 0', 1.7),
  bandeau: f('M5 24c18-7 36-7 54 0v13c-18-6-36-6-54 0z') + f('M19 21c9-2 17-2 26 0v14c-9-2-17-2-26 0z', 'b') + l('M27 28a5 5 0 1 0 10 0 5 5 0 1 0-10 0M32 23v10') + o(22, 25, 1.200, 'k') + o(42, 25, 1.200, 'k'),
  chapeau: f('M32 10c5 0 27 30 27 34 0 5-54 5-54 0 0-4 22-34 27-34z') + l('M32 11c-6 11-10 22-11 36M32 11c6 11 10 22 11 36M32 11v37') + f('M19 47h26v4H19z', 'k'),
  cheche: f('M12 32c0-15 9-23 20-23s20 8 20 23c-11 6-29 6-40 0z') + l('M14 27c13 2 25-2 34-12M13 33c15 3 29-2 38-10') + f('M44 34c4 8 3 16-3 23l-9-2c4-6 5-13 2-19z', 'b'),
  casque: f('M11 40c0-19 9-29 21-29s21 10 21 29z') + f('M7 40h50v6H7z', 'k') + o(32, 27, 7, 'b') + l('M17 22l5 5', 3) + l('M28 27a4 4 0 0 1 4-4'),
  lunettes: f('M4 27h56v9H4z', 'k') + o(20, 32, 13) + o(44, 32, 13) + o(20, 32, 8.500, 'b') + o(44, 32, 8.500, 'b') + l('M41 26l7 12', 1.6) + l('M15 30a6 6 0 0 1 5-4'),
  bonnet: f('M13 40c0-18 8-26 19-26s19 8 19 26z') + l('M22 19l-3 20M32 15v24M42 19l3 20', 1.8) + f('M10 38h44v11H10z', 'b') + o(32, 11, 5.500, 'b') + l('M18 39v9M26 39v9M34 39v9M42 39v9', 1.6),
  casquette: f('M11 38c0-14 8-23 20-23s20 7 21 21z') + f('M30 35c13-3 23-1 29 6-10 3-20 3-31 1z', 'k') + l('M31 16c-5 6-7 13-7 21') + f('M56 45c3 4 4 7 2 9s-5 0-5-3 2-4 3-6z', 'b'),
  // Tenue
  tunique: f('M22 9l-16 9 6 15 6-3-2 27h32l-2-27 6 3 6-15-16-9c-4 5-16 5-20 0z') + l('M32 14l-9 43M27 9l5 6 5-6') + f('M17 39h30v6H17z', 'k'),
  veste: f('M22 9L7 17l3 33h8V32l-1 25h30l-1-25v18h8l3-33-15-8c-4 4-16 4-20 0z') + l('M32 13v44') + f('M20 24h8v7h-8zM36 24h8v7h-8zM20 40h8v8h-8zM36 40h8v8h-8z', 'b') + l('M20 27h8M36 27h8M20 43h8M36 43h8', 1.5),
  manteau: f('M23 7L8 15l2 26h7L12 60h40l-5-19h7l2-26-15-8c-4 6-14 6-18 0z') + l('M32 13v47') + f('M23 7l9 13 9-13 4 4-13 18L19 11z', 'b') + l('M26 33h2M36 33h2M26 42h2M36 42h2', 2.6),
  charge: f('M22 7L6 16l3 21h8L10 60h44l-7-23h8l3-21-16-9c-4 5-16 5-20 0z', 'b') + f('M27 11h10l4 49H23z') + l('M27 11l-4 49M37 11l4 49') + o(32, 27, 5, 'b') + l('M32 22v10M27 27h10', 1.7),
  gilet: f('M23 8l-9 6v43h36V14l-9-6c-3 9-15 9-18 0z') + l('M14 23h36M14 32h36M14 41h36M14 50h36M32 17v40', 1.8) + f('M29 26h6v4h-6zM29 44h6v4h-6z', 'b'),
  tablier: f('M23 8h18l2 16h7v35H14V24h7z') + l('M23 8c2 6 16 6 18 0M14 30L6 27M50 30l8-3') + f('M23 38h18v12H23z', 'b') + l('M32 38v12', 1.6),
  plastron: f('M17 11l9-3c2 5 10 5 12 0l9 3 4 15-4 30H17l-4-30z') + l('M14 27h36M15 42h34M32 13v43') + l('M20 34l3-3 3 4M39 48l5-2', 1.7) + f('M17 11l9-3 1 6-9 6zM47 11l-9-3-1 6 9 6z', 'b'),
  combinaison: f('M23 7l-15 9 5 15 6-3v11l-3 19h12l4-16 4 16h12l-3-19V28l6 3 5-15-15-9c-4 5-14 5-18 0z') + l('M32 12v28M24 21l16 12M40 21L24 33') + f('M20 36h24v5H20z', 'k'),
  cire: f('M32 5c-7 0-10 5-10 10L8 22l5 16 5-2-6 24h40l-6-24 5 2 5-16-14-7c0-5-3-10-10-10z') + f('M27 13a5 6 0 0 1 10 0c0 4-10 4-10 0z', 'k') + l('M32 18v42') + o(35, 28, 1.900, 'k') + o(35, 38, 1.900, 'k') + o(35, 48, 1.900, 'k') + l('M16 52h8M41 52h8', 1.7),
  // Mains
  bandes: turn(-8, f('M20 22c0-6 5-6 5 0V9c0-5 6-5 6 0v11c0-5 6-5 6 0v3c0-5 6-5 6 1v18c0 9-4 11-5 18H24c-1-9-8-13-10-21-2-6 4-7 6-2z', 'b') + f('M20 35l23-5v6l-22 6zM22 46l21-5-2 7-18 4zM24 56l15-3v7H24z')),
  gants: turn(-8, f('M19 24c0-7 6-7 6 0V10c0-6 7-6 7 0v10c0-5 6-5 6 0v3c0-5 6-5 6 1v17c0 9-3 10-4 16H24c-1-8-8-12-10-20-2-6 4-7 5-2z') + f('M22 51h20v9H22z', 'k') + l('M25 24v8M32 20v11M38 23v8', 1.700) + f('M26 38h13v6H26z', 'b')),
  moufle: turn(-10, f('M19 30c0-14 3-22 13-22s14 8 14 20-3 16-5 25H23c-1-9-4-14-4-23z') + f('M19 33c-7-6-13 0-7 6l11 11z') + f('M21 50h22v10H21z', 'b') + l('M26 51v8M32 51v8M38 51v8', 1.700)),
  // Dos
  sacoche: f('M10 25h44l-3 32H13z') + f('M8 20h48l-5 21c-13 5-25 5-38 0z', 'b') + l('M15 21C16 4 48 4 49 21', 3.4) + f('M28 38h8v9h-8z', 'k') + l('M15 45h9M40 45h9', 1.7),
  rouleau: f('M7 22h50v21H7z') + o(10, 32.500, 10.500, 'b') + o(54, 32.500, 10.500) + l('M10 27a6 6 0 1 1-4 9') + f('M20 21h5v23h-5zM39 21h5v23h-5z', 'k') + l('M22 21C24 8 40 8 42 21', 2.6),
  gourde: f('M32 60c-12 0-17-8-17-16s6-10 9-14c2-3 1-7 0-9h16c-1 2-2 6 0 9 3 4 9 6 9 14s-5 16-17 16z') + f('M22 8l7 3-2 10h-5zM42 8l-7 3 2 10h5z', 'k') + l('M20 43c0 6 3 10 7 12') + f('M17 37h30v5H17z', 'b'),
  cape: f('M24 8h16l14 47c-5 5-9 1-13 4-4 2-14 2-18 0-4-3-8 1-13-4z') + l('M27 12l-7 43M37 12l7 43M32 13v45', 1.900) + f('M24 6h16v8H24z', 'b') + o(32, 10, 2.200, 'k'),
  tambour: f('M10 22h44v23H10z') + f('M8 19c0-10 48-10 48 0s-48 10-48 0z', 'b') + f('M10 43c8 9 36 9 44 0v5c-8 9-36 9-44 0z', 'k') + l('M12 25l10 20 10-18 10 18 10-20', 1.900) + l('M30 17l5-1', 2.600),
  parapluie: turn(20, f('M32 6c14 0 26 10 26 25-5-5-9-4-13 0-4-5-9-5-13 0-4-5-9-5-13 0-4-4-8-5-13 0C6 16 18 6 32 6z') + l('M32 7c-6 7-8 14-8 24M32 7c6 7 8 14 8 24M32 3v51c0 7-9 7-9 1', 2.6)),
  // Pieds
  sandales: f('M14 9c9-3 13 5 12 17s2 30-7 31S7 45 8 30 8 11 14 9z') + f('M50 9c-9-3-13 5-12 17s-2 30 7 31 12-12 11-27 0-19-6-21z') + l('M9 34l8-11 8 11M39 34l8-11 8 11', 3.200) + o(17, 22, 2, 'b') + o(47, 22, 2, 'b'),
  bottes: f('M20 6h19v27c4 6 17 5 17 15v5H18c-3-12 3-17 2-30z') + f('M16 51h41v7H16z', 'k') + f('M18 6h23v8H18z', 'b') + l('M31 23h8M31 29h9M34 35l8-1', 2),
  chausson: f('M18 14h15c0 15 25 16 25 30 0 5-3 6-7 6H15c-5-13 4-19 3-36z') + f('M12 50h46v4H12z', 'k') + l('M31 24l-8 4M34 30l-8 5M40 35l-6 6', 2) + f('M16 12h19v7H16z', 'b'),
  // Charmes
  osselet: turn(28, f('M20 14c-8-1-9 9-3 11-3 6 5 11 9 6h12c4 5 12 0 9-6 6-2 5-12-3-11-3-6-10-4-11 1h-2c-1-5-8-7-11-1z', 'b', 'transform="translate(0 9)"') + l('M26 33h12', 1.800)) + l('M32 3v12', 2.200) + f('M29 2h6v6h-6z'),
  perle: l('M32 2c-5 6-3 12 0 15', 2.600) + o(32, 38, 19) + o(29, 35, 12, 'b') + l('M24 31c2-5 6-7 11-6M37 45c3-1 5-3 6-6', 2.200),
  caillou: f('M13 41c-3-13 7-25 20-25s22 9 19 22-12 15-21 15-16-3-18-12z') + l('M20 34c2-7 8-11 14-10M38 44l6-4', 2.200) + l('M14 38c13 5 27 5 38-2', 1.600) + l('M32 16V3', 2.200),
  bout: l('M32 3v9', 2.200) + f('M22 11h20v8H22z', 'k') + f('M23 19h7l-6 41-9-6zM34 19h7l9 35-9 6z') + l('M26 22l-5 30M38 22l5 30', 1.700),
  ecaille: l('M32 2v10', 2.200) + f('M32 11c16 8 21 23 15 36-3 7-10 11-15 14-5-3-12-7-15-14-6-13-1-28 15-36z') + l('M32 18c10 7 13 16 10 26M32 18c-10 7-13 16-10 26M32 20v36', 1.800) + f('M27 24c3-2 7-2 10 0l-5 8z', 'b'),
  vis: turn(24, f('M20 7h24v11H20z', 'b') + l('M26 12h12', 2.800) + f('M27 18h10v32l-5 10-5-10z') + l('M26 24l12 5M26 31l12 5M26 38l12 5M27 45l9 4', 2.200)),
  couture: f('M12 14l40-3 2 39-40 4z', 'b') + l('M12 14l40-3 2 39-40 4z', 1.600) + `<path class="s" d="M25 25l15 15M40 24L25 41" stroke-width="4"/>` + l('M17 19l3 0M44 46l4 0', 1.500),
  grelot: l('M32 2v8', 2.400) + f('M32 9c14 0 20 11 20 23S44 55 32 55 12 44 12 32 18 9 32 9z') + f('M10 30h44v6H10z', 'b') + f('M30 36h4v12h-4z', 'k') + o(32, 48, 4.500, 'k') + l('M20 22c2-4 5-6 9-7', 2),
  // Provisions
  riz: f('M32 9c9 0 25 27 25 37 0 7-8 9-25 9S7 53 7 46C7 36 23 9 32 9z', 'b') + f('M23 38h18v17H23z', 'k') + l('M32 9c9 0 25 27 25 37 0 7-8 9-25 9S7 53 7 46C7 36 23 9 32 9z', 1.700),
  the: f('M13 25h32v20c0 9-6 12-16 12s-16-3-16-12z') + l('M45 30c13-3 13 15 0 15', 3.400) + f('M13 23c0-6 32-6 32 0s-32 6-32 0z', 'b') + l('M22 14c-4-5 4-6 0-11M34 14c-4-5 4-6 0-11', 2.400),
  brioche: f('M7 40c0-15 11-25 25-25s25 10 25 25c0 8-6 12-25 12S7 48 7 40z') + l('M20 22c4 4 4 8 2 12M33 18c3 5 3 9 0 14M45 23c1 5 0 8-4 11', 2.200) + f('M14 27c3-5 7-7 11-7-1 4-5 8-11 7z', 'b'),
  datte: f('M9 34c4-13 17-14 21-6s-2 21-11 21S6 42 9 34z') + f('M33 40c1-13 12-19 19-13s5 20-4 24-16-1-15-11z') + l('M13 36c3-6 8-7 12-5M38 40c1-6 6-9 10-8', 2) + l('M29 27C31 17 35 10 43 6', 2.600) + f('M42 6c8-3 12-1 15 4-6 3-12 1-15-4z', 'b'),
  pain: f('M6 40c2-15 13-22 26-22s24 7 26 22c0 6-5 9-26 9S6 46 6 40z') + l('M18 25l6 10M30 21l5 12M43 23l3 11', 3) + f('M9 43c12 5 34 5 46 0-3 5-10 6-23 6S12 48 9 43z', 'k'),
  bonbon: o(32, 32, 14) + f('M18 26L5 17l3 14-4 13 14-6zM46 26l13-9-3 14 4 13-14-6z', 'b') + l('M34 21l-7 12h9l-5 11', 2.800),
  soupe: f('M6 30h52c0 17-10 26-26 26S6 47 6 30z') + f('M4 28c0-6 56-6 56 0s-56 6-56 0z', 'b') + l('M22 17c-4-5 4-6 0-12M32 15c-4-5 4-6 0-12M42 17c-4-5 4-6 0-12', 2.400) + f('M22 55h20v4H22z', 'k'),
  gateau: f('M10 25h44v25H10z') + f('M10 25l8-9h28l8 9z', 'b') + l('M10 33h44M10 42h44', 1.800) + o(25, 20.500, 1.500, 'k') + o(33, 19.500, 1.500, 'k') + o(40, 21, 1.500, 'k'),
  panier: f('M8 29h48l-5 27H13z') + l('M13 29C15 6 49 6 51 29', 3.400) + l('M20 29l3 27M32 29v27M44 29l-3 27M11 38h42M12 47h40', 1.700) + o(23, 26, 6.500, 'b') + o(35, 24, 7.500, 'b') + o(45, 27, 5, 'b'),
}
const byItem = {
  'lame-exercice': 'lame', 'couteau-relais': 'couteau', 'baton-porteur': 'baton', 'canne-verrier': 'canne', 'masse-carriere': 'masse', 'lame-perchoir': 'aile', 'gaffe-quai': 'gaffe', 'cle-accordeur': 'cle', 'battant-bronze': 'battant',
  'bandeau-academie': 'ruban', 'bandeau-genin': 'bandeau', 'chapeau-paille': 'chapeau', 'cheche-dunes': 'cheche', 'casque-mineur': 'casque', 'lunettes-vent': 'lunettes', 'bonnet-equipage': 'bonnet', 'casquette-fontainier': 'casquette',
  'tenue-academie': 'tunique', 'tenue-relais': 'veste', 'tenue-chef': 'veste', 'tenue-conseil': 'manteau', 'tenue-charge': 'charge', 'gilet-courrier': 'gilet', 'tablier-souffleur': 'tablier', 'plastron-ardoise': 'plastron', 'combinaison-cimes': 'combinaison', 'cire-brume': 'cire', 'manteau-gouttiere': 'manteau',
  'bandes-lin': 'bandes', 'mitaines-tri': 'gants', 'gants-poterie': 'gants', 'gants-grimpe': 'gants', 'gants-neri': 'gants', 'moufles-filet': 'moufle',
  'sac-tournee': 'sacoche', 'couverture-roulee': 'rouleau', 'gourde-double': 'gourde', 'cape-altitude': 'cape', 'tambour-pluie': 'tambour', 'parapluie-dix': 'parapluie',
  'sandales-paille': 'sandales', 'sandales-relais': 'sandales', 'bottes-dune': 'bottes', 'bottes-galerie': 'bottes', 'chaussons-toits': 'chausson', 'bottes-ponton': 'bottes',
  'charme-osselet': 'osselet', 'charme-perle': 'perle', 'charme-caillou': 'caillou', 'charme-ruban': 'bout', 'charme-ecaille': 'ecaille', 'charme-vis': 'vis', 'charme-couture': 'couture', 'charme-grelot': 'grelot',
  'boulette-riz': 'riz', 'the-relais': 'the', 'brioche-porte': 'brioche', 'datte-suna': 'datte', 'pain-pierre': 'pain', 'bonbon-foudre': 'bonbon', 'soupe-quai': 'soupe', 'soupe-masae': 'soupe', 'gateau-gris': 'gateau', 'repas-festin': 'panier', 'pomme-dogo': 'caillou',
}
const bySlot = { arme: 'lame', tete: 'bandeau', tenue: 'tunique', mains: 'gants', dos: 'sacoche', pieds: 'sandales', charme: 'perle' }
// Main and light colour, by city: a glance tells where a thing was made.
const dyes = {
  konoha: ['#c8512f', '#f0c88a'], suna: ['#cf8f3c', '#9fdcd6'], iwa: ['#8b7160', '#d9b98c'], kumo: ['#5a78b8', '#e9e6f5'], kiri: ['#2f7d83', '#f1c84f'], ame: ['#66708f', '#c5d6e4'], ruin: ['#a87b2c', '#f3d896'],
}
const own = {
  'tenue-academie': ['#4f7f6a', '#e8dcb8'], 'tenue-relais': ['#7b5a3c', '#e2b765'], 'tenue-chef': ['#4c6b4a', '#d6c48d'], 'tenue-conseil': ['#2f3f63', '#e4cf9a'], 'tenue-charge': ['#c23f2a', '#fbf1da'],
  'boulette-riz': ['#c8512f', '#fbf4e4'], 'brioche-porte': ['#d3893f', '#f6d9a2'], 'charme-perle': ['#3b7fc4', '#a9e0f2'], 'bonbon-foudre': ['#e0a92e', '#fbe9b4'], 'charme-couture': ['#b8352a', '#f3e9d4'], 'cire-brume': ['#e0b02c', '#f7e3a0'],
}
const wrap = (body, [a, b], label = '') => `<svg class="sIcon" viewBox="0 0 64 64" style="--a:${a};--b:${b}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`
export const itemIcon = (item, slot) => wrap(drawings[byItem[item?.id]] || drawings[bySlot[slot]] || drawings.sacoche, own[item?.id] || dyes[item?.site] || dyes.konoha)
export const slotIcon = (slot) => wrap(drawings[bySlot[slot]], ['#17203333', '#17203318'])
export const iconNames = Object.keys(drawings)
export const drawn = (id) => !!byItem[id]

// One mark for each kind of technique, for the stamps of the tree.
const marks = {
  shot: 'M8 24h22M22 13l16 11-16 11', volley: 'M8 11l24 6M8 24h29M8 37l24-6M27 12l7 5-8 4M31 19l8 5-8 5M26 27l8 4-7 5', beam: 'M6 18h34M6 24h38M6 30h34', burst: 'M24 4v9M24 35v9M4 24h9M35 24h9M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6M19 24a5 5 0 1 0 10 0 5 5 0 1 0-10 0',
  field: 'M5 31c0-9 38-9 38 0s-38 9-38 0M14 31c0-4 20-4 20 0s-20 4-20 0M24 5v20M18 18l6 8 6-8', strike: 'M9 39C20 34 34 22 39 8M10 28C18 25 25 18 29 9M20 41c9-3 17-10 21-18', rush: 'M4 17h15M4 24h22M4 31h15M25 11l15 13-15 13', bind: 'M12 9v30M24 5v38M36 9v30M6 17c12 6 24 6 36 0M6 31c12-6 24-6 36 0',
  blink: 'M14 40c0-9 0-17 5-24M31 40c0-9 0-17 5-24M19 11a4 4 0 1 0 .1 0M36 11a4 4 0 1 0 .1 0M10 26h28', wall: 'M6 11h36v28H6zM6 20h36M6 30h36M18 11v9M31 11v9M12 20v10M25 20v10M36 20v10M18 30v9M31 30v9', guard: 'M24 5l16 6v12c0 10-7 17-16 21C15 40 8 33 8 23V11z', heal: 'M24 9v30M9 24h30M24 9c-5 0-5 8 0 8M24 31c5 0 5 8 0 8',
  mode: 'M24 4c10 9 14 17 14 25 0 9-6 15-14 15S10 38 10 29c0-5 3-9 6-12 1 5 3 7 5 7 1-7 1-13 3-20z', sense: 'M4 24c11-15 29-15 40 0-11 15-29 15-40 0zM18 24a6 6 0 1 0 12 0 6 6 0 1 0-12 0', clone: 'M17 14a5 5 0 1 0 .1 0M8 41c0-12 4-17 9-17s9 5 9 17M33 9a5 5 0 1 0 .1 0M29 22c8-6 13 3 13 16', summon: 'M24 5l19 34H5zM24 17v13M24 34v1', habit: 'M24 6c-9 0-9 13 0 13s9-13 0-13M12 42c0-13 4-20 12-20s12 7 12 20M16 32h16',
}
export const mark = (kind) => `<svg class="sMark" viewBox="0 0 48 48" aria-hidden="true"><path d="${marks[kind] || marks.habit}"/></svg>`
export const coin = '<svg class="sCoin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500"/><path d="M8.500 8.500h7v7h-7z"/></svg>'
