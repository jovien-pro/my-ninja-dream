// Linear HDR colours shared by the glowing cracks and the ballistic spray.
// Only the residual heat stays in the cut. Unlit attacks leave plain rubble.
const fire = [3.6, 0.39, 0.024]
const gold = [2.8, 1.07, 0.078]
const ion = [0.105, 0.93, 2.85]
const abyss = [1.32, 0.16, 2.67]
const frost = [0.24, 1.39, 1.94]
const residual = {
  fire,
  blueFire: ion,
  blackFire: abyss,
  blackBolt: abyss,
  crystal: [2.91, 0.16, 1.33],
  lava: fire,
  sun: gold,
  sunwind: gold,
  magnet: gold,
  beast: abyss,
  beastwind: abyss,
  lightning: ion,
  rasengan: ion,
  barrage: ion,
  planet: ion,
  ice: frost,
  chakra: ion,
}
export const afterglow = (style) => residual[style]
export const coolingTime = (style) =>
  style === 'lava'
    ? 8
    : ['fire', 'blackFire', 'blueFire'].includes(style)
      ? 5
      : ['ice', 'crystal'].includes(style)
        ? 3.2
        : 1.75
