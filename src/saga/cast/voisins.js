// The neighbours: those who eat, read and sleep in the houses, those who open
// the door, those who sell, and the three who teach a craft. Words for `make`
// in fabrique.js. The names are the keys of src/dailyLife.js, src/room.js,
// src/shopkeepers.js and src/adventureStalls.js: keep them as they are written.
// No freckles, glasses, pattern or beard by chance: only what is written here.
// Lines round the mouth start late.
// An 'epis' fringe falls as it likes: the `seed` given with one was picked so
// that no lock crosses a pupil.
const person = (sex) => (age, trade, { hair, look, ...more }) => ({ sex, age, trade, freckles: false, stubble: false, glasses: false, motif: null, hat: null, hair: { beard: null, ...hair }, look: { ...(age < 38 && { age: 0 }), ...look }, ...more })
const f = person('f'), h = person('h')
const hair = (cut, color, fringe, more) => ({ cut, color, ...(fringe && { fringe }), ...more })
const cloth = (main, band, sash, legs, under = 0xf8eed8) => ({ main, band, under, sash, legs })
const named = (prefix, seed, people) => Object.fromEntries(Object.entries(people).map(([name, words], i) => [name, { id: prefix + '-' + name, seed: seed + i * 97, ...words }]))

// Eyes the workshop has no word for.
const HAZEL = [0x251a0c, 0x7d6430, 0xc8ac60, 0xfff3bc], OLIVE = [0x1a2110, 0x667a38, 0xb6c474, 0xf9ffca], ROSEWOOD = [0x34131c, 0x9c5466, 0xde9ca6, 0xffeae6]
const COPPER = [0x3a140a, 0xb65e28, 0xf0a05a, 0xfff0c2], MIST = [0x17222f, 0x587d96, 0xa6cbda, 0xf2ffff], JADE = [0x0b2c2c, 0x2d9282, 0x90e2c4, 0xf2fff0]

// A touch of colour under the outer corner of the eye.
const touch = (color) => (g, { both, stroke, C }) => both(() => stroke((t) => [C.xo - 9 + 13 * t, 70.5 + 5.5 * t ** 1.5], (t) => 2.1 * Math.sin(Math.PI * t) ** 0.7, color, 0.85, 14))
// The thumb of somebody who draws all day.
const graphite = (g, { glow }) => { for (const [x, y, a] of [[36, 47, 0.3], [41, 50, 0.5], [46, 52, 0.42]]) glow(x, y, 7, 4, 0x3c3a4c, a) }

// At table, at the library, on the way home. They sit, kneel and lie down in
// these clothes: no gown and no apron, which stay stiff over bent knees, and
// nothing bulky in the back.
export const foyer = named('foyer', 5446, {
  // Embroiders in the evening, counts her stitches at the counter.
  Sae: f(26, 'passant', { bulk: 'mince', skin: 1, eyes: ROSEWOOD, tones: cloth(0x3f5f92, 0x2a2348, 0xe2ad4e, 0x4d3a5e), hair: hair('chignon', 0x702f3a, 'droite'), motif: 'blossom', wear: { legs: 'ample', extras: ['bourse'] }, face: { brow: { tilt: -0.6, arch: 6.6 }, mouth: { curl: 3.8 }, eye: { up: 14.8, tilt: 3 } } }),
  // Roofs and beams. The other Tôma, the one of the bridge, fishes.
  Tôma: h(54, 'charpentier', { bulk: 'costaud', skin: 3, eyes: OLIVE, tones: cloth(0xc4733a, 0x2b3c5c, 0x35537c, 0xa08a68), hair: hair('haut', 0x4a3a36, null, { recede: 0.3 }), stubble: true, wear: { top: 'veste', extras: ['outils'] }, face: { jaw: 1.22, chin: 1.18, nose: { wide: 1.28, out: 14 }, brow: { thick: 7, tilt: -0.4 }, mouth: { w: 20, curl: 4 } } }),
  // Dries herbs under her roof and reads until late.
  Natsu: f(45, 'herboriste', { bulk: 'normal', build: { waist: 1.1, hips: 1.06, bust: 0.7 }, skin: 2, eyes: COPPER, tones: cloth(0x43836c, 0x24413c, 0xcf8f40, 0x5c4638), hair: hair('natte', 0x7a683e, 'rideau'), glasses: true, motif: 'leaf', wear: { feet: 'sandales', extras: ['châle'] }, face: { width: 1.05, jaw: 1.12, cheek: 4, mouth: { curl: 3.8 }, brow: { tilt: -0.8 } } }),
  // Unloads the barges at dawn, falls asleep first.
  Yori: h(37, 'porteur', { bulk: 'costaud', skin: 3, eyes: HAZEL, tones: cloth(0x4f6d9a, 0xd6c8a4, 0xc86b3c, 0x2c3654), hair: hair('queue', 0x74392a, 'aucune', { beard: 'barbe', with: { len: 120, w: 34 } }), wear: { top: 'veste', extras: ['poignets'] }, tall: 1.05, face: { brow: { thick: 6.4 }, eye: { up: 11 } } }),
  // Carries the letters that cannot wait, over the roofs.
  Kaoru: f(29, 'passant', { bulk: 'sportif', skin: 2, eyes: OLIVE, tones: cloth(0xb84a3a, 0x3a2140, 0xe8cf96, 0x3a2f4c), hair: hair('queue', 0x2c2632, 'rideau', { with: { len: 300, w: 44, knot: [0, 192, -88] } }), wear: { sleeve: 'courte', extras: ['poignets'] }, look: { paint: touch(0xd98a2e) }, face: { eye: { tilt: 6.4, up: 13 }, brow: { tilt: 2.4 }, chin: 0.98 } }),
  // Taught three generations to read; hears what he wants to.
  Gen: h(80, 'ancien', { bulk: 'frêle', skin: 1, eyes: MIST, tones: cloth(0x6b5590, 0x38304f, 0xc0a76e, 0x3a3448), hair: hair('chignon', 0xb9ab9c, 'aucune', { recede: 0.75, beard: 'moustache' }), glasses: true, tall: 0.94, wear: { top: 'veste', sleeve: 'mi', legs: 'hakama', extras: ['châle'] }, face: { cheek: 0.4, brow: { thick: 7.6, tilt: -2.6, y: 105 }, nose: { out: 15.5, wide: 1.1 } } }),
  // Copies the maps of the library, one corner a day.
  Fumi: f(16, 'passant', { bulk: 'mince', skin: 2, eyes: MIST, tones: cloth(0xb24c74, 0xf0dcdc, 0x74a294, 0x3f3a5c), hair: hair('carre', 0x9a6a44, 'balayee', { with: { y: 36 } }), freckles: true, glasses: true, motif: 'dot', wear: { legs: 'hakama', extras: ['pinceaux'] }, face: { eye: { up: 15.4, low: 8, w: 39 }, nose: { out: 8.8 }, brow: { tilt: -0.4 } } }),
  // First oven lit in the street.
  Asahi: h(41, 'cuisinier', { bulk: 'mince', skin: 1, eyes: 'ambre', tones: cloth(0x468683, 0x244450, 0xd68d4a, 0x3a4650), hair: hair('boucles', 0x744734), stubble: true, wear: { extras: ['serviette'] }, face: { mouth: { curl: 3.8, w: 18.4 }, brow: { tilt: -1.2 }, eye: { up: 12 } } }),
  // Serves at tables all day, wants to be served in the evening.
  Miyo: f(23, 'hôte', { bulk: 'normal', skin: 3, eyes: JADE, tones: cloth(0xae523a, 0x3e2338, 0x3f8482, 0x3e2338), hair: hair('natte', 0x4c2e26, 'epis', { seed: 59, with: { knot: [0, 190, -86], len: 360 } }), motif: 'dot', wear: { top: 'veste', sleeve: 'mi', legs: 'ample', extras: ['noeud'] }, face: { mouth: { w: 15.4, curl: 3.4 }, brow: { tilt: 0 }, eye: { tilt: 4.8 } } }),
  // Blows glass. The mark on the cheek is a piece that burst.
  Sô: h(33, 'passant', { bulk: 'sportif', skin: 2, eyes: HAZEL, tones: cloth(0x737c42, 0xd9c791, 0xcb6632, 0x3c3a34, 0xeadfc0), hair: hair('haut', 0x84412a, 'balayee'), scar: [38, 55, 1.3, 30], stubble: true, wear: { top: 'gilet', sleeve: 'courte', legs: 'bouffant', extras: ['poignets', 'bourse'] }, face: { jaw: 1.16, chin: 1.12, brow: { tilt: 1.4, thick: 6.4 }, eye: { tilt: 3, up: 11 } } }),
  // Cut her hair herself and kept it that way.
  Yuna: f(27, 'passant', { bulk: 'mince', skin: 0, eyes: 'ambre', tones: cloth(0x6e5e9c, 0x2e2848, 0xdfbf80, 0x34304e, 0xf6e4e2), hair: hair('court', 0x983e32, 'balayee', { with: { wild: 0.7 } }), wear: { sleeve: 'longue', extras: ['écharpe'] }, look: { mark: [25, 58] }, face: { eye: { tilt: 5.6 }, brow: { tilt: 1.4, thick: 3.6 }, chin: 0.96 } }),
  // Mends nets on the doorstep, talks to the cats.
  Eiji: h(66, 'pêcheur', { bulk: 'rond', skin: 3, eyes: 'brun', tones: cloth(0xb07e40, 0x4c3a2c, 0x4f6c7a, 0x54473a), hair: hair('ras', 0x8c8272, null, { recede: 0.6, beard: 'moustache' }), stubble: true, face: { jaw: 1.24, chin: 1.16, nose: { wide: 1.3, out: 14.5 }, brow: { thick: 6.6, tilt: -2.2 }, mouth: { w: 19.5, curl: 3.6 } } }),
  // Poles the ferry, knows the river by its smell.
  Rio: f(19, 'batelier', { bulk: 'mince', skin: 3, eyes: 'sarcelle', tones: cloth(0x3a8096, 0x20364c, 0xe6c67e, 0x2b3a4e), hair: hair('haut', 0x2c4a60, 'epis', { seed: 57 }), wear: { sleeve: 'courte', extras: ['poignets'] }, look: { lashes: 1.35, shadow: 0x2f8088 }, face: { eye: { tilt: 5.8, up: 14.4 }, brow: { tilt: 1.6 }, mouth: { curl: 3.2 } } }),
  // Writes letters for those who cannot, forgets his own.
  Minoru: h(37, 'lettré', { bulk: 'normal', skin: 1, eyes: MIST, tones: cloth(0x5c5176, 0xa9b6c8, 0xc05c42, 0x363a52), hair: hair('long', 0x2a2839, 'rideau', { beard: 'bouc', with: { y: -50 } }), scar: [30, 60, 0.35, 32], wear: { sleeve: 'mi' }, tall: 1.03, face: { cheek: 1.4, brow: { tilt: -0.8 }, eye: { up: 11 } } }),
  // Sells flowers at the gate and brings home what is left.
  Kiyo: f(28, 'fleuriste', { bulk: 'mince', skin: 0, eyes: HAZEL, tones: cloth(0x4c9680, 0x234a48, 0xd97f8c, 0x4a5562), hair: hair('queue', 0x2e2232, 'balayee', { with: { knot: [48, 92, -82], len: 250, w: 44 } }), motif: 'leaf', wear: { extras: ['noeud'] }, face: { brow: { tilt: -1, arch: 6.8 }, eye: { tilt: 3.4, up: 14.8 }, mouth: { w: 13.8, curl: 3.4 } } }),
  // Keeps the bathhouse, never raises his voice.
  Zen: h(44, 'passant', { bulk: 'mince', skin: 4, eyes: 'ambre', tones: cloth(0x7e3650, 0x2b2a3c, 0xcfa95c, 0x2f384a, 0xcfd6da), hair: hair('ras', 0x2e2226, null, { beard: 'bouc' }), scar: [34, 107, 1.25, 28], tall: 1.05, wear: { sleeve: 'longue' }, face: { jaw: 1.05, chin: 1.16, brow: { tilt: 0.2, thick: 5.2 }, nose: { wide: 1.16 }, mouth: { upper: 1.8, lower: 2.4 } } }),
})

// They keep a house and may welcome at the inn, the dojo or the tea room: neat
// clothes, sleeves out of the way, nothing of one trade only.
export const hotes = named('hote', 4437, {
  Hana: f(25, 'hôte', { bulk: 'mince', skin: 1, eyes: JADE, tones: cloth(0x86a05c, 0xf2e2b8, 0xd8694c, 0x3c4a3c), hair: hair('natte', 0x4a2d24, 'rideau', { with: { knot: [40, 56, -70], len: 230 } }), hat: 'fichu', freckles: true, motif: 'dot', face: { mouth: { curl: 4, w: 15.2 }, brow: { tilt: -0.8 } } }),
  Masao: h(58, 'marchand', { bulk: 'rond', skin: 2, eyes: OLIVE, tones: cloth(0x435a84, 0x2a2c3e, 0xc9923f, 0x4a4148), hair: hair('haut', 0x5e5250, null, { recede: 0.8, beard: 'barbe' }), motif: 'arc', face: { mouth: { curl: 3.6 }, brow: { tilt: -1.8, thick: 6.6 }, nose: { wide: 1.26 } } }),
  Yui: f(22, 'passant', { bulk: 'mince', skin: 0, eyes: 'ambre', tones: cloth(0xdcaa4a, 0x6a3c30, 0x4d8078, 0x55425c), hair: hair('queue', 0xb98545, 'epis', { seed: 23, with: { knot: [44, 190, -76], len: 210, w: 46 } }), motif: 'blossom', look: { mark: [18, 20] }, wear: { legs: 'ample', extras: ['tablier'] }, face: { eye: { up: 15, w: 38.5 }, brow: { tilt: -0.2 }, mouth: { curl: 4 } } }),
  Jirô: h(67, 'passant', { bulk: 'normal', skin: 3, eyes: OLIVE, tones: cloth(0x7d5a40, 0x33403c, 0x93a66c, 0x4e5a66, 0xb4c2c4), hair: hair('bas', 0x9a9388, 'rideau', { recede: 0.2, beard: 'barbe', with: { r: 24, long: 0.12 } }), motif: 'check', wear: { sleeve: 'longue', extras: ['tablier'] }, face: { cheek: 1, brow: { thick: 6.6, tilt: -1.8 }, nose: { out: 15 } } }),
  Chiyo: f(82, 'ancien', { bulk: 'frêle', skin: 1, eyes: 'bleu', tones: cloth(0x8a5470, 0x41283c, 0xd4bd84, 0x41283c), hair: hair('macarons', 0xe4ddd2, 'rideau'), glasses: true, motif: 'arc', tall: 0.92, wear: { extras: ['châle'] }, face: { mouth: { curl: 3.4 }, brow: { tilt: -2.6 }, cheek: 2 } }),
  Goro: h(46, 'passant', { bulk: 'costaud', skin: 2, eyes: 'ambre', tones: cloth(0xa35e36, 0x2f2c36, 0xe4ca90, 0x363a44), hair: hair('court', 0x6a3a28, 'balayee', { recede: 0.2, beard: 'moustache', with: { wild: 0.6 } }), stubble: true, tall: 1.05, wear: { top: 'veste', sleeve: 'courte', legs: 'bouffant', extras: ['serviette'] }, face: { jaw: 1.24, chin: 1.2, brow: { thick: 7, tilt: 0.4 }, mouth: { w: 19.4, curl: 3.2 }, nose: { wide: 1.24 } } }),
})

// Seen above their goods: the face, the collar and the sleeves say the most.
export const etals = named('etal', 4477, {
  Maki: f(33, 'passant', { bulk: 'mince', skin: 1, eyes: JADE, tones: cloth(0x844864, 0x3a2036, 0xe9b456, 0x3a2036), hair: hair('nattes', 0x64303c, 'rideau'), motif: 'leaf', wear: { legs: 'ample', extras: ['châle'] }, face: { eye: { tilt: 3.6 }, brow: { tilt: -0.6 }, mouth: { curl: 3.6 } } }),
  Hiro: h(41, 'forgeron', { bulk: 'costaud', skin: 3, eyes: COPPER, tones: cloth(0x2f7f8c, 0x23343e, 0xd8703c, 0x34363e), hair: hair('epis', 0x422a24, 'epis', { seed: 16 }), stubble: true, tall: 1.04, wear: { sleeve: 'courte' }, face: { jaw: 1.2, brow: { thick: 6.8 }, mouth: { w: 19.6, curl: 3.8 }, nose: { wide: 1.22 } } }),
  Masao: h(84, 'ancien', { bulk: 'frêle', skin: 0, eyes: 'sarcelle', tones: cloth(0xa0543a, 0x3c2c30, 0xdcb86c, 0x3c2c30), hair: hair('chauve', 0xddd5c2, null, { beard: 'bouc', with: { long: 0.45 } }), glasses: true, tall: 0.93, wear: { top: 'veste', sleeve: 'mi', legs: 'ample', extras: ['tablier'] }, face: { cheek: 0.4, brow: { thick: 6.6, tilt: -2.8 }, nose: { out: 15 } } }),
  Rinako: f(20, 'fleuriste', { bulk: 'mince', skin: 1, eyes: COPPER, tones: cloth(0x437262, 0x1f3e3a, 0xe8764e, 0x4c4456), hair: hair('couettes', 0x30365a, 'droite'), freckles: true, motif: 'dot', face: { eye: { up: 15, tilt: 3.6 }, mouth: { curl: 4.2, w: 15.4 } } }),
  Sachio: h(38, 'charpentier', { bulk: 'sportif', skin: 2, eyes: 'vert', tones: cloth(0xb9905c, 0x43342c, 0xa3452f, 0x5c4a38, 0xe8efe6), hair: hair('queue', 0x3c4a42, 'balayee', { with: { knot: [0, 112, -100], len: 130, w: 38 } }), scar: [-36, 50, -1.1, 34], stubble: true, wear: { extras: ['serviette', 'poignets'] }, face: { jaw: 1.18, chin: 1.14, cheek: 1.8, brow: { tilt: 0.2, thick: 6.6 }, eye: { up: 10.8 }, mouth: { w: 19, curl: 3 } } }),
  Yoshi: h(70, 'paysan', { bulk: 'rond', skin: 2, eyes: 'brun', tones: cloth(0x58648a, 0x2c3146, 0xb98d5c, 0x4a4a50), hair: hair('court', 0xaaa59c, 'rideau', { recede: 0.5, beard: 'moustache', with: { long: 0.4, wild: 0.5 } }), motif: 'cross', wear: { extras: ['tablier', 'bourse'] }, face: { brow: { thick: 8, tilt: -2.6 }, nose: { wide: 1.34, out: 14.6 } } }),
  Misaki: f(35, 'élégante', { bulk: 'normal', skin: 3, eyes: 'violet', tones: cloth(0xbf5238, 0x4c2340, 0xe9b95e, 0x4c2340), hair: hair('boucles', 0x522c4c), motif: 'blossom', wear: { sleeve: 'courte', extras: ['tablier', 'noeud'] }, look: { mark: [23, 23] }, face: { eye: { tilt: 5.8, w: 39 }, mouth: { w: 15.6, upper: 2.3, lower: 3.1 }, brow: { arch: 7.4 } } }),
  Koya: h(27, 'marchand', { bulk: 'mince', skin: 0, eyes: MIST, tones: cloth(0x98623e, 0xdccaa2, 0x54868c, 0x3e4048), hair: hair('court', 0x40324a, 'droite', { with: { wild: 1.3 } }), motif: 'cross', wear: { legs: 'droit', extras: ['tablier'] }, look: { lashes: 0.9 }, face: { jaw: 1.07, eye: { up: 12.4, w: 36.6 }, brow: { thick: 4.8, tilt: 0 }, mouth: { curl: 3.2 } } }),
  Yukari: f(47, 'hôte', { bulk: 'rond', skin: 0, eyes: OLIVE, tones: cloth(0x3a6e84, 0x1e3346, 0xd8bc78, 0x1e3346), hair: hair('chignon', 0x3a2a2a, 'balayee'), glasses: true, motif: 'leaf', wear: { extras: ['noeud', 'écharpe'] }, face: { width: 1.04, jaw: 1.1, cheek: 3.6, mouth: { curl: 3.8 }, brow: { tilt: -1 } } }),
  Akito: h(55, 'marchand', { bulk: 'rond', skin: 1, eyes: 'sarcelle', tones: cloth(0xa85e54, 0x40303c, 0x4f7490, 0x3f4658), hair: hair('court', 0x927850, 'balayee', { recede: 0.3, beard: 'barbe', with: { wild: 0.7, long: 0.15 } }), face: { mouth: { curl: 3.4 }, brow: { thick: 6.2, tilt: -1.4 } } }),
})

// The three crafts of Konoha: a ladle, a rod and a bell in the right hand.
export const ateliers = named('atelier', 7464, {
  // Sumi, of the ramen counter: always one bowl more than people.
  ramen: f(36, 'hôte', { bulk: 'normal', skin: 1, eyes: COPPER, tones: cloth(0xbc422f, 0x3c2030, 0xf0c468, 0x3c2030), hair: hair('chignon', 0x7d3420, 'epis', { seed: 16, with: { knot: [0, 214, -48], r: 30 } }), hat: 'bandeau', freckles: true, wear: { sleeve: 'courte', extras: ['tablier', 'noeud'] }, face: { mouth: { w: 15.8, curl: 4.2 }, brow: { tilt: -1 }, eye: { up: 14.4, tilt: 3.4 } } }),
  // Tôma, sixty years on the same bridge.
  fishing: h(74, 'pêcheur', { bulk: 'normal', skin: 4, eyes: 'sarcelle', tones: cloth(0x3a5f7a, 0x7c3f2a, 0xd8c69c, 0x54483c), hair: hair('court', 0xbfb4a4, 'aucune', { recede: 0.6, beard: 'longue', with: { wild: 0.6 } }), hat: 'paille', wear: { extras: ['serviette', 'bourse'] }, face: { cheek: 1, brow: { thick: 7.4, tilt: -2.2 }, nose: { out: 15.4, wide: 1.24 } } }),
  // Mio cast the bells of the academy, and the brass pins of her bun with what
  // was left. Not the child of the same name.
  music: f(26, 'musicien', { bulk: 'mince', skin: 0, eyes: 'sarcelle', tones: cloth(0xe9d9b8, 0x5b3f82, 0x7a5098, 0x352450, 0xb79ccb), hair: hair('chignon', 0x5a3326, 'balayee', { with: { knot: [48, 104, -84], r: 31 } }), motif: 'arc', wear: { extras: ['noeud'] }, face: { eye: { up: 14.8, tilt: 4 }, brow: { tilt: -0.8, arch: 6.6 }, mouth: { w: 14, curl: 3.4 } } }),
})

// Watchman of the sanctuary: one bead for each of those who keep Konoha.
export const tokuha = { id: 'tokuha', seed: 6007, ...h(47, 'garde', { bulk: 'sportif', skin: 3, eyes: HAZEL, tones: cloth(0x84452f, 0x2f2b30, 0xdcae64, 0x35322f, 0xd9ccb0), hair: hair('queue', 0xa8854e, 'balayee', { with: { len: 210 } }), stubble: true, wear: { sleeve: 'longue', extras: ['perles', 'poignets'] }, tall: 1.03, face: { cheek: 1.4, brow: { tilt: -0.8, thick: 6 }, eye: { up: 10.8 } } }) }
// Surveyor of Iwa, twenty: counts aloud, sees badly, never rounds.
export const tsuji = { id: 'tsuji', seed: 612, ...f(20, 'voyageur', { bulk: 'mince', skin: 2, eyes: ROSEWOOD, tones: cloth(0xc89440, 0x4a3434, 0x8c4436, 0x4e4a56), hair: hair('chignon', 0x4c2c2c, 'epis', { seed: 4 }), glasses: true, wear: { sleeve: 'mi', extras: ['sacoche', 'outils', 'poignets'] }, look: { paint: graphite }, face: { brow: { tilt: 1.8, thick: 3.8 }, eye: { up: 14.6, w: 39 }, nose: { out: 9 } } }) }

export const voisins = [...Object.values(foyer), ...Object.values(hotes), ...Object.values(etals), ...Object.values(ateliers), tokuha, tsuji]
