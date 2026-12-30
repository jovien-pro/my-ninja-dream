// Alternate combat forms, separate from the independent beasts in the world.
// Multiple generations share a pact. The playable form is a game adaptation,
// including for hosts who never had complete control in their own era.
export const bindings = [
  ['shukaku', 'Shukaku', 0xffc15e, ['gaara', 'bunpuku']],
  ['matatabi', 'Matatabi', 0x50caff, ['yugito']],
  ['isobu', 'Isobu', 0x73efd3, ['yagura', 'rin']],
  ['songoku', 'Son Gokû', 0xff6435, ['roshi']],
  ['kokuo', 'Kokuô', 0xffe6bc, ['han']],
  ['saiken', 'Saiken', 0xd6acff, ['utakata']],
  ['chomei', 'Chômei', 0xa2ef66, ['fuu']],
  ['gyuki', 'Gyûki', 0xff889c, ['bee', 'bluebee']],
  ['kurama', 'Kurama', 0xff9137, ['naruto', 'mito', 'kushina', 'minato', 'himawari']],
  ['jubi', 'Jûbi', 0xde8bfe, ['hagoromo', 'obito', 'madara']],
].map(([key, name, color, hosts], i) => ({ key, name, color, hosts, tails: i + 1 }))
const hosts = new Map(bindings.flatMap((b) => b.hosts.map((h) => [h, b])))
export function bondOf(key) {
  return hosts.get(key)
}
export const sealCost = 25,
  sealDuration = 22,
  sealRecovery = 10
export const isBomb = (a) => a.name === 'Orbe des Démons à Queues'
export const bijuArts = (arts) => [...arts.filter(isBomb), ...arts.filter((a) => !isBomb(a))]

// Keep sculpt and joint coordinates in their original local space. Only the
// in-world instance grows. Flat-backed Isobu and upright Gyûki have very
// different proportions, even though their body lengths are comparable.
const sizes = {
  shukaku: 3.25,
  matatabi: 3.45,
  isobu: 3.65,
  songoku: 3.5,
  kokuo: 3.4,
  saiken: 3.15,
  chomei: 3.14,
  gyuki: 3.14,
  kurama: 3.2,
  jubi: 4.15,
}
export function worldBeast(person) {
  const b = person?.beast,
    factor = sizes[person?.character]
  if (!b || !factor) return b
  return {
    ...b,
    large: true,
    factor,
    eye: b.eye * factor,
    z: b.z * factor,
    radius: Math.max(b.radius * 0.87, -b.z) * factor,
    distance: b.distance * factor,
    dialogue: (b.dialogue ?? 3.62) * factor,
    chase: Math.max(6.6, b.distance + 3.46) * factor * 0.89,
  }
}

// A seal can open under an awning. Use the same clearance as a shinobi
// for navigation there so the roof never becomes a new floor mid-fight.
// Melee, camera, aim and blast contacts use the full world dimensions.
export function travelHeight(beast, scale = 1) {
  if (beast?.factor) return 1.86
  return beast ? Math.max(0.59, beast.eye * 1.27) : 1.86 * scale
}
