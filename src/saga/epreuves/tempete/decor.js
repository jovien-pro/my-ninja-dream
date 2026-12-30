import { shapes } from '../action/props.js'
import { yacht, boat } from '../action/mounts.js'
import { carpets, cauldron, demijohn, archives, tissues, parasol, rack, copper, bowls, kerchiefs } from '../action/regional.js'
import { forms, washing } from './formes.js'
import { stall, tank, horn, boots, scales, coffee, deckhouse, pot, gull, shirts, skiff, reef, buoy, pontoon } from './port.js'

// What is tied down, sailed on and hung across the street, in each town. Only
// looks and sounds: no rule reads anything here.
//   sits   how a moored thing behaves when the ground moves: 'pose' stays put,
//          'flotte' rides on it, 'roule' slides about and leans
//   sings  what the wind gets out of it: see sing()
const models = {
  raft: { draw(b) { shapes.raft(b); forms.deck(b) } }, yacht: { draw: yacht }, boat: { draw: boat },
  stall: { draw: forms.stall }, carpets: { draw: carpets }, tissues: { draw: tissues },
  tub: { draw: forms.tub, sits: 'flotte' }, cauldron: { draw: cauldron, sits: 'roule' }, parasol: { draw: parasol, sits: 'flotte', spins: 0.5 },
  bell: { draw: shapes.bell }, demijohn: { draw: demijohn, sings: 'flute' }, rack: { draw: rack, sings: 'grelots' },
  wardrobe: { draw: forms.wardrobe }, archives: { draw: archives }, copper: { draw: copper },
  washing: { across: washing }, kerchiefs: { across: kerchiefs },
  bowls: { draw: bowls }, jars: { draw: forms.jars }, bundles: { draw: forms.bundles },
  roof: { draw: forms.roof }, hat: { draw: forms.hat }, mynah: { draw: forms.bird, size: 1.7 },
  // The port of Kiri
  skiff: { draw: skiff }, fish: { draw: stall }, tank: { draw: tank, sits: 'flotte' }, horn: { draw: horn, sings: 'flute' }, boots: { draw: boots }, shirts: { across: shirts },
  scales: { draw: scales }, coffee: { draw: coffee }, deckhouse: { draw: deckhouse }, pot: { draw: pot }, gull: { draw: gull, size: 1.25 },
}
// What blocks the flooded street: half width, how deep it sits, how it lies.
const wrecks = {
  rue: {
    poutre: { w: 1.7, y: 0.02, form: forms.beam }, toit: { w: 1.5, y: 0.05, form: forms.roof }, charrette: { w: 0.8, y: -0.5, form: shapes.cartBody },
    tonneau: { w: 0.5, y: -0.45, form: shapes.barrel }, etal: { w: 1.5, y: -0.7, form: forms.stall }, porte: { w: 0.6, y: 0.06, form: forms.door },
  },
  port: {
    recif: { w: 1.15, y: -0.1, form: reef }, balise: { w: 0.65, y: 0, form: buoy }, ponton: { w: 1.55, y: 0.05, form: pontoon },
    tonneau: { w: 0.5, y: -0.45, form: shapes.barrel }, poutre: { w: 1.7, y: 0.02, form: forms.beam }, porte: { w: 0.6, y: 0.06, form: forms.door },
  },
}
// Slot → model. `pont`: what the owner has put on deck. `flot`: what comes down
// the street, water or sand. `bagage`: what tomeko climbs aboard with. `toit`: what
// the lost ones drift on, `chapeau`: what they lose on the way, `oiseau`: the polite voice.
const own = { radeau: 'raft', etal: 'stall', baignoire: 'tub', cloche: 'bell', armoire: 'wardrobe', linge: 'washing', bagage: 'jars', pont: null, toit: 'roof', chapeau: 'hat', oiseau: 'mynah', epaves: 'rue', flot: 'eau' }
export const presets = {
  suna: { radeau: 'yacht', etal: 'carpets', baignoire: 'cauldron', cloche: 'demijohn', armoire: 'archives', flot: 'sable' },
  ame: { radeau: 'boat', etal: 'tissues', baignoire: 'parasol', cloche: 'rack', armoire: 'copper', linge: 'kerchiefs', bagage: 'bundles', pont: 'bowls' },
  kiri: { radeau: 'skiff', etal: 'fish', baignoire: 'tank', cloche: 'horn', armoire: 'boots', linge: 'shirts', bagage: 'scales', pont: 'coffee', toit: 'deckhouse', chapeau: 'pot', oiseau: 'gull', epaves: 'port' },
}
// Where the owner's furniture stands on deck: amidships, its back to the rail, next
// to the owner. At the stern it stood between the camera and whoever steers.
export const berth = { x: 1.45, y: 0.43, z: 1.25, yaw: Math.PI / 2 }
export const slots = Object.keys(own), known = Object.keys(models)

// props: a preset, or { slot: model }. What nobody knows keeps the usual look.
export function decor(props) {
  const asked = { ...own, ...(typeof props === 'string' ? presets[props] : props) }, out = {}
  for (const slot of slots) {
    if (slot === 'flot') out.sand = asked.flot === 'sable'
    else if (slot === 'epaves') out.epaves = wrecks[asked.epaves] ?? wrecks.rue
    else out[slot] = models[asked[slot]] ?? models[own[slot]] ?? null
  }
  return out
}

// The wind in an object, once per gust. A demijohn is a flute with one low
// note: overlapping strings of it, since the game has no breath. Never a bell.
export function sing(st, model, luck) {
  const { music } = st.ctx.game ?? {}
  if (model.sings === 'flute') for (let i = 0; i < 5; i++) music?.string?.(73.4, i * 0.42)
  if (model.sings === 'grelots') for (let i = 0; i < 6; i++) st.after(0.1 + i * 0.17 + luck.range(0, 0.1), () => st.bell(luck.pick([1174.7, 1318.5, 1568, 1760, 2093])))
}
