// The same stamp can appear in the list, nine slots and HUD simultaneously.
// All paint is local to the SVG. No document ids, external sprites or fonts.
const palette = {
  rasengan: '#5cdcff', barrage: '#78b6ff', planet: '#76fafa', sun: '#ffb638',
  wind: '#62f7d1', lava: '#ff734d', beast: '#de8aff', beastwind: '#b18aff',
  sunwind: '#ffdb65', magnet: '#eeca95', steam: '#c4f6ff', clone: '#ffca76',
  frog: '#ff9755', taijutsu: '#ffad73', water: '#58baff', sage: '#ffd653',
  heal: '#6cf69e', fire: '#ff7854', earth: '#f0b575', lightning: '#75e9ff',
  wood: '#afe473', ice: '#b7f4ff', sand: '#ffc16a', shadow: '#c7a6eb',
  mind: '#fea2e6', poison: '#da8bff', steel: '#c8d8f6', paper: '#fff2c9',
  insect: '#80e7b5', chakra: '#80baff', eye: '#ff6b84',
}
const accents = {
  mini: '#7faaff', giant: '#8bafff', ultra: '#b5caff', twins: '#82f5ff',
  storm: '#88efff', strike: '#85ceff', cloak: '#ff9428', baryon: '#ff624e',
}
export function techniqueColor(art) {
  if (accents[art.id]) return accents[art.id]
  if (art.effect === 'blackFire') return '#d9a0ff'
  if (art.crystal) return '#ff7bbb'
  if (art.soap) return art.color === 0xff93ad ? '#ff9ebc' : '#92efff'
  if (art.dust) return '#d4faff'
  if (art.style === 'fire' && art.color === 0x34a7ff) return '#66beff'
  if (art.panther || art.color === 0x7562c4) return '#b69bff'
  if (art.style === 'eye' && art.color === 0xba9dff) return '#caabff'
  if (art.label?.includes('baryon')) return '#ff6753'
  if (art.label?.includes('kyubi')) return '#ffab3d'
  if (art.label?.includes('violet')) return '#cf9aff'
  return palette[art.style] || '#bfdeff'
}

// Stamps are drawn in a 36-unit circle, leaving space for a 48-unit rim.
const tint = 'currentColor', ink = '#0a1422', light = '#fffdf1'
const fill = (d, color = tint) => `<path fill="${color}" d="${d}"/>`
const edge = (d, width = 2, color = tint) =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none"/>`
const dot = (x, y, r, color = tint) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
const spot = (r, color) => dot(24, 24, r, color)
const place = (mark, x, y, scale, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale}) translate(-24 -24)">${mark}</g>`
const spin = (n, mark) => Array.from({ length: n }, (_, i) =>
  `<g transform="rotate(${(i * 360) / n} 24 24)">${mark}</g>`).join('')
const pair = (a, b = a) => place(a, 16, 31, .62) + place(b, 32, 17, .62)
const triple = (a) => place(a, 14, 31, .54) + place(a, 34, 31, .54) + place(a, 24, 14, .54)
const faint = (mark, opacity = .46) => `<g opacity="${opacity}">${mark}</g>`
const pearl = (x, y, r) => dot(x, y, r) + dot(x - r / 4, y - r / 4, r * .5, light)
const flash = fill('M24 4 28 20 44 24 28 28 24 44 20 28 4 24 20 20Z', light)
const rays = spin(8, fill('M24 4 27 13 22 13Z'))
const corona = spin(6, fill('M20 14 29 4 25 14Z', light))
const orbit = spin(6, dot(24, 7, 2.8))
const spire = fill('M11 33 8 15 18 23 24 6 30 23 40 15 37 33Z')
const orb = spot(14) + spin(3, fill('M7 29C0 13 24 -1 36 13 20 5 8 17 7 29M14 30Q17 15 28 16 19 18 14 30', ink)) +
  fill('M8 32C-2 14 22 -2 36 11 19 2 5 21 8 32') + spot(5, light) +
  edge('M14 22Q17 14 25 14M34 26Q32 33 24 34', 2, light)
const voidOrb = spot(15) + spot(12, ink) + fill('M15 31Q25 37 34 22Q31 39 15 31') + dot(20, 17, 3, light)
const blades = spin(4, fill('M18 22 12 17Q21 17 29 4L28 18 34 20 24 26Z'))
const star = blades + spot(7, ink) + spot(4, light)
const pinwheel = spin(4, fill('M19 24Q22 12 12 7Q28 9 28 22L24 25Z')) + spot(6, ink) + spot(3, light)
const spiral = edge('M41 24C41 2 7 2 7 24C7 43 35 44 35 25C35 11 15 12 15 24Q15 35 25 31Q29 28 24 24', 4)
const comet = fill('M6 22 25 11 18 7 40 15 34 28 13 40 19 31 5 34 21 21Z') +
  fill('M12 30 38 14 23 28Z', light)
const flame = fill('M23 42C1 39 9 22 15 17Q14 23 18 24Q26 15 22 5Q33 10 32 22L37 15Q48 37 23 42') +
  fill('M24 40Q15 36 22 26L23 31 28 22Q36 36 24 40', light)
const bolt = fill('M24 6H37L26 20H39L13 43 21 27H9Z') + fill('M29 9 18 24H30L21 30 23 26H14Z', light)
const wind = fill('M6 28Q10 1 36 10 19 9 6 28M42 20Q38 47 12 38 31 39 42 20M6 34Q14 14 42 14 24 18 6 34') +
  fill('M39 18Q29 34 11 34Q26 30 39 18', light)
const storm = fill('M5 15Q17 3 43 11Q28 10 22 14L42 15Q32 24 10 22L24 18Q12 19 5 15M9 24Q24 29 37 22Q37 27 27 29L31 31 17 36 22 30Q13 30 9 24M26 35 31 34Q24 41 17 42Z') +
  fill('M10 15Q19 11 32 12L19 15Z', light)
const water = fill('M24 5C21 12 10 20 10 28A14 14 0 0 0 38 28C38 21 28 13 24 5') +
  fill('M15 30Q13 23 23 15Q18 22 19 30Q17 34 15 30', light) + edge('M25 36Q32 35 33 27', 3, ink)
const wave = fill('M5 31C18 27 7 7 29 7Q39 8 40 20Q38 15 34 17L35 23Q29 18 26 24C21 37 35 31 42 25Q36 44 15 39L20 36Q11 36 5 31') +
  fill('M11 30C23 26 12 10 31 10C18 13 25 29 11 30', light)
const rock = fill('M5 30 18 12 31 8 43 27 31 39 12 38Z') +
  fill('M8 30 20 14 30 11 21 24Z', light) + fill('M28 14 24 24 32 29 23 28 17 38 20 25Z', ink)
const gem = fill('M7 20 15 9H33L41 20 24 42Z') +
  fill('M10 20 23 11 17 20 23 35Z', light) + edge('M7 21H40M16 21 24 10 32 21 24 40', 2.4, ink)
const crystal = fill('M23 5 32 15 26 42 15 18ZM13 21 6 23 18 37ZM33 20 41 18 39 27 30 37Z') +
  fill('M24 8 23 17 27 37 18 17Z', light)
const leaf = fill('M8 40Q10 35 10 31Q6 10 39 8Q39 19 33 22L39 21Q33 39 15 35Z') +
  fill('M12 37Q16 21 32 15Q20 23 16 34Z', ink) + edge('M14 23Q18 15 28 14', 2, light)
const tree = fill('M7 31 15 21 10 22 24 5 38 22 33 21 41 31 27 29 28 41 20 41 21 29Z') +
  edge('M17 20 24 12M14 27 24 22', 2.4, light)
const bloom = spin(5, fill('M24 26Q10 11 21 5L24 9 27 5Q39 13 24 26')) + spot(6, ink) + spot(3, light)
const butterfly = fill('M24 23C2 0 1 20 13 25C5 32 18 46 24 29C30 46 43 32 35 25C47 20 46 0 24 23') +
  edge('M24 34V22L20 13M24 22 28 13', 3, ink) + fill('M10 16 20 24Q12 24 10 16M38 16 28 24Q36 24 38 16', light)
const beetle = fill('M18 14 15 5 22 11H26L33 5 30 14C44 25 30 39 24 42 18 39 4 25 18 14') +
  edge('M13 21 7 15M35 21 41 15M13 28H5M35 28H43M17 31 11 37M31 31 37 37', 3) +
  edge('M13 21H35M24 21V39', 3, ink) + dot(19, 26, 2.5, light)
const skull = fill('M14 34C1 29 6 8 24 8C42 8 47 29 34 34V39H14Z') +
  fill('M12 20 22 24Q20 33 13 28ZM36 20 26 24Q28 33 35 28ZM20 33V40H17V34ZM28 33V40H31V34Z', ink) +
  edge('M15 16Q18 12 24 12', 3, light)
const mask = fill('M6 12 16 17 24 9 32 17 42 12 36 31 24 41 12 31Z') +
  fill('M11 19 22 24 20 29 14 26ZM37 19 26 24 28 29 34 26ZM19 36 24 30 29 36 24 38Z', ink) +
  fill('M24 12 28 17 24 22 20 17Z', light)
const paw = fill('M24 19Q28 19 36 31C40 41 29 39 24 36C19 39 8 41 12 31Q20 19 24 19') +
  dot(9, 21, 4) + dot(18, 12, 4.5, light) + dot(30, 12, 4.5) + dot(39, 21, 4)
const fang = fill('M6 16 24 9 42 16Q39 32 30 39L28 22 24 28 20 22 18 39Q8 31 6 16') +
  fill('M10 17 18 21 16 31Z M38 17 30 21 32 31Z', light)
const claw = fill('M5 27Q10 13 28 5Q13 18 5 27 M8 36Q15 15 38 10Q18 25 8 36 M17 41Q23 25 42 18Q27 31 17 41')
const dragon = fill('M6 30 16 22 12 12 25 17 34 6 32 15 42 14 34 23 41 27 31 30 31 40 21 31 14 36Z') +
  fill('M16 23 27 20 22 27Z', ink) + fill('M18 24 24 22 22 25 M12 31 24 28 16 33Z', light)
const snake = fill('M9 24C10 10 38 21 34 29C29 37 14 28 16 38C15 27 29 32 27 27C26 24 10 31 9 24 M16 40Q12 40 11 36C8 28 19 25 27 23L21 14 28 7 38 8 41 15 36 22 31 20C29 31 17 27 16 35Q16 39 23 41Z') +
  dot(35, 14, 2.6, ink)
const frog = fill('M6 29Q4 26 10 21C5 7 20 5 22 15H26C28 5 43 7 38 21Q44 26 42 29Q24 45 6 29') +
  dot(15, 17, 4, ink) + dot(33, 17, 4, ink) + dot(14, 16, 1.6, light) + dot(32, 16, 1.6, light) +
  edge('M11 27Q24 33 37 27', 2.5, ink)
const bird = fill('M5 20Q14 17 22 22L37 8 34 17 44 18 30 23 24 32 22 28 8 39 14 27Z') +
  fill('M15 21 22 24 31 17 23 28Z', light)
const fin = fill('M6 33Q17 26 12 8Q31 11 35 26L42 24Q40 34 27 36L31 32Q18 40 6 33') +
  fill('M16 13Q26 18 27 27L23 29Q23 20 16 13', light)
const eye = fill('M4 24Q24 -2 44 24Q24 50 4 24') + spot(10, ink) + spot(5) + dot(27, 21, 2, light)
const iris = spot(17) + spot(13, ink) + spot(10) + spot(7, ink) + spot(3, light)
const moon = fill('M31 7A18 18 0 1 0 41 29A14 14 0 0 1 31 7') + place(flash, 32, 16, .37)
const sun = rays + spot(11) + spot(6, light)
const starburst = fill('M17 18 19 5 25 14 36 9 32 20 44 24 32 28 36 39 24 34 17 42 16 30 5 30 12 23 7 14Z') +
  place(flash, 24, 24, .62)
const fan = fill('M5 25Q12 -4 40 16L26 29 31 38 25 41 20 30Z') +
  edge('M20 28 11 15M22 28 21 10M24 27 31 12', 2, ink)
const blade = fill('M11 40 7 36 15 28 10 23 14 19 19 24 40 7 36 19 24 29 28 33 24 37 19 32Z') +
  fill('M20 25 38 10 22 27Z', light)
const spear = fill('M7 37 23 21 21 13 38 10 35 27 27 25 11 41Z') +
  fill('M24 16 37 11 26 22Z', light)
const arrow = fill('M11 29 32 12 22 11 39 8 35 27 34 17 17 35 10 38Z') +
  edge('M11 37 33 15M15 32V24M17 34H25', 3, light)
const needles = fill('M8 26 28 7 16 24 11 25 6 31 M10 39 18 28 18 25 39 9 23 31 20 31 M19 41 25 34 25 32 43 20 30 37 27 37Z')
const fist = fill('M6 24 11 18 12 11 18 10 20 16 20 8H27L29 16 30 10 36 12 36 19 39 16 42 22 37 32 29 40 14 37Z') +
  edge('M10 18H22Q29 21 25 26H15M18 10 19 18M28 10 29 21M36 13 35 23', 2.3, ink) +
  edge('M12 21H21', 2, light)
const palm = fill('M7 23Q8 17 13 24L16 26 12 12Q12 8 16 10L20 21 18 7Q20 3 23 7L25 20 26 7Q29 4 31 9L30 21 34 12Q38 10 38 15L35 29 30 41H19L15 34Z') +
  place(flash, 24, 28, .4)
const boot = fill('M12 10 23 9 26 24 41 27 39 34 14 38 9 32 15 27Z') +
  edge('M10 32Q22 34 40 29M13 19 25 15', 2.6, ink)
const shield = fill('M24 5 40 12 37 31 24 42 11 31 8 12Z') + fill('M24 10 35 15 33 28 24 36Z', ink)
const gate = fill('M7 13Q24 16 41 13L39 18H35V22H39V26H35V38H30V26H18V38H13V26H9V22H13V18H9Z') +
  fill('M18 18H30V22H18Z', ink)
const wall = fill('M9 10H16V15H21V10H27V15H32V10H39V36H9Z') +
  edge('M9 20H39M9 28H39M24 20V28M16 28V36M32 28V36', 2.6, ink)
const pyramid = fill('M5 33 24 7 43 33 24 39Z') + fill('M24 12 24 35 38 32Z', ink)
const prison = edge('M10 35 11 15Q24 3 37 15L38 35 24 40Z M19 12V37 M29 12V37 M10 24H38', 3)
const net = spin(4, edge('M24 5V24M24 11 37 24', 2.5)) + spot(4, light)
const chain = edge('M20 20 30 10A6 6 0 0 1 38 18L28 28 M20 20 10 30A6 6 0 0 0 18 38L28 28', 5) +
  edge('M16 32 32 16', 3.8, light)
const seal = spin(4, fill('M7 21 10 12 21 7 21 13 14 16 13 21Z')) + spot(8) + spot(4, ink)
const cross = fill('M18 8H30V18H40V30H30V40H18V30H8V18H18Z')
const heart = fill('M24 17C15 0 -7 18 24 40C55 18 33 0 24 17') + edge('M11 24H19L22 19 26 29 29 24H37', 2.4, ink)
const person = dot(24, 16, 9) + fill('M8 39Q11 23 24 25Q37 23 40 39Z') +
  edge('M16 14H32', 2.5, ink)
const swap = spin(2, fill('M6 24Q9 2 31 13L35 9 40 23 24 20 27 17Q14 12 6 24'))
const sound = dot(10, 24, 5) + edge('M18 15Q28 24 18 33M25 10Q40 24 25 38M32 6Q51 24 32 42', 3.7)
const smoke = fill('M8 34Q1 23 14 19 20 -1 32 15 49 17 40 30L23 31 35 36 14 37 22 33Z') +
  edge('M16 23Q22 9 29 17', 2.5, light)
const bubble = place(voidOrb, 20, 28, .84) + pearl(34, 12, 6) + pearl(36, 34, 3)
const inkDrop = fill('M7 38Q21 34 12 23L28 7 38 17 22 32Q19 39 7 38') +
  edge('M21 14 31 24M12 23 22 32', 2.5, ink)
const note = fill('M17 28V12L38 7V29Q32 41 25 34Q20 26 34 25V16L21 20V34Q13 45 7 37Q4 28 17 28')
const scroll = fill('M12 10Q13 6 21 11H37L34 34H20Q9 42 9 32Z') +
  edge('M19 10 16 34M21 19H31M21 26H30', 2.6, ink)

const absorb = spin(4, fill('M21 5H27V10H31L24 16 17 10H21Z')) + spot(6, light)
const planet = orbit + place(orb, 24, 24, .65)
const eclipse = corona + place(voidOrb, 24, 24, .75)
const nova = rays + place(orb, 24, 24, .8)
const swirl = blades + place(orb, 24, 24, .58)
const hellfire = flame + place(voidOrb, 24, 28, .58)
const wheel = spin(4, fill('M7 25 15 10 29 6 22 13 14 15Z')) + spot(8, light)
const twins = pair(orb)
const group = faint(pair(person)) + place(person, 24, 25, .75)
const wing = spin(3, fill('M24 24Q8 23 14 8L22 15 24 6 27 15Z')) + spot(5, ink) + spot(2, light)
const bladesOfWind = fill('M22 6 21 19 5 27 21 27 27 43 29 27 43 19 27 20Z') + spot(6, ink) + spot(4, light)
const burst = (mark) => rays + place(mark, 24, 24, .75)
const rain = (mark) => fill('M10 24 22 6 16 22M21 30 33 8 28 29M32 23 41 16 39 22Z') +
  place(mark, 12, 26, .38) + place(mark, 23, 33, .5) + place(mark, 35, 25, .4)
const projectile = (mark) => fill('M5 24 21 13 19 20M8 40 22 19 28 24 M20 42 27 29 35 26') + spotAt(mark, 27, 21, .89)
const haste = (mark) => fill('M5 19 24 17 24 21ZM3 25 18 23 18 28ZM6 32 22 29 22 33Z', light) +
  place(mark, 29, 24, .81)
const supported = (mark) => fill('M5 22 14 30 26 34 39 29 33 36 22 41 12 37Z', light) +
  place(mark, 25, 18, .72)
const ward = (mark) => edge('M24 5 40 12 37 31 24 42 11 31 8 12Z', 2.8) + place(mark, 24, 22, .62)
const aura = (mark) => fill('M6 17 13 23 16 7 20 14 24 4 28 14 34 8 35 22 43 16 39 31 24 42 10 33Z') +
  spot(13, ink) + place(mark, 24, 25, .7)
const landslide = (mark) => edge('M9 29Q0 34 23 38Q48 35 39 29M11 33H37', 2.6) + place(mark, 24, 19, .8)
const linked = (mark) => spin(2, fill('M16 7 10 22 16 32 11 37 5 25 9 14Z')) + place(mark, 24, 24, .71)
const pillars = (mark) => fill('M7 17 12 13 14 35 9 34M41 17 36 13 34 35 39 34M11 34H37L34 39H14Z') +
  place(mark, 24, 20, .64)
const flourish = (mark) => place(mark, 21, 27, .84, -15) + spotAt(flash, 34, 14, .48)
const jet = (mark) => fill('M6 27 28 9 13 26M8 36 30 13 36 18 13 40Z M23 38 41 17 38 28Z') +
  fill('M11 38 33 14 35 16Z', light) + spotAt(mark, 29, 19, .76)
function spotAt(mark, x, y, scale) {
  return dot(x, y, 15 * scale, ink) + place(mark, x, y, scale)
}
const blink = (mark) => faint(fill('M6 23 13 11 17 11 10 24 16 37 11 36ZM14 23 21 10H25L19 23 23 36H19Z')) +
  place(mark, 30, 24, .78)
const divide = (mark) => faint(place(person, 14, 21, .71)) + place(mark, 30, 28, .81)
const heal = (mark) => place(mark, 20, 20, .86) + dot(34, 33, 10, ink) + place(cross, 34, 33, .56)
const summon = (mark) => fill('M6 23 10 27 10 33 20 39 28 39 38 33 38 27 42 23 42 33 31 42H17L6 33Z') +
  place(mark, 24, 20, .82)
const sensing = (mark) => edge('M6 24Q13 10 24 10Q35 10 42 24M7 31Q24 47 41 31', 2.6) +
  place(mark, 24, 24, .65)
const flurry = (mark) => place(mark, 13, 30, .56) + place(mark, 22, 21, .62) + spotAt(mark, 32, 16, .69)
const fast = (mark) => edge('M8 29 17 19M11 36 23 23M19 40 27 30', 2.6) + place(mark, 30, 18, .55)
const chakraHands = (mark) => fill('M9 13Q3 30 21 34L22 41Q3 36 9 13M39 13Q45 30 27 34L26 41Q45 36 39 13', light) +
  place(mark, 24, 20, .72)

// The original casts have their own mechanics, outside the generic kind system.
const legacy = {
  rasengan: orb, strike: supported(orb), mini: fast(orb), giant: chakraHands(orb),
  ultra: nova, twins, futon: wind + place(orb, 24, 24, .52), planet, volley: rain(orb),
  spiral: flurry(orb), pull: absorb, storm, wind: swirl, windmini: triple(star),
  grandwind: burst(bladesOfWind), lava: blades + place(flame, 24, 23, .78), magnet: seal,
  twowind: pair(star), sixwind: orbit + place(star, 24, 24, .68), beast: eclipse,
  smallbeast: fast(voidOrb), beastrain: rain(voidOrb), beastwind: blades + place(voidOrb, 24, 24, .63),
  sun: chakraHands(sun), asura: pair(star, voidOrb), stars: pinwheel,
  clone: group, mass: triple(person), recall: swap + spotAt(cross, 24, 24, .45),
  barrage: haste(fist), army: triple(orb), armygiant: linked(twins), kata: flourish(fist),
  palm: palm, steam: landslide(smoke), swap, change: mask, sage: burst(eye),
  cloak: aura(person), paths: orbit + place(person, 24, 24, .69), baryon: aura(mask),
  toad: frog, torrent: wave + spotAt(frog, 28, 17, .68), guard: ward(frog), choir: pair(frog, note),
}

const styles = {
  fire: flame, earth: rock, water, lava: hellfire, lightning: bolt, wind, ice: crystal, sand: pyramid,
  steel: blade, beast: paw, insect: beetle, poison: skull, heal: cross, taijutsu: fist, eye, mind: spiral,
  shadow: moon, paper: scroll, chakra: starburst, wood: leaf, rasengan: orb,
}
const forms = {
  shot: projectile, volley: triple, beam: jet, strike: flourish, rush: haste, field: landslide,
  burst, guard: ward, heal, mode: aura, bind: linked, wall: pillars, blink, sense: sensing, summon, clone: divide,
}

// Variants sharing both element and motion use different central symbols.
// Key by the normalized title, so a shared move travels with its stamp.
const named = new Map()
function assign(symbol, ...names) {
  for (const name of names) named.set(name, symbol)
}
assign(arrow,
  'cartouche raiton - grand souffle',
  'lance de sable',
  'mokuton - technique de la lance rhizomique',
  'daikokuten - ecroulement',
  'attaque de la catapulte',
)
assign(beetle, "technique secrete - mur d'insectes", 'doton - termitiere de boue')
assign(bird, 'crane wing formation (eight gates)', 'saut rapide accelere')
assign(blade, 'horizon de tortures - danse millenaire')
assign(spin(3, fill('M19 24 7 20 24 8 21 18 28 21Z')) + spot(5, light), "senpo - orbe shuriken d'encre")
assign(bloom,
  'danse des jeunes fougeres arborescentes',
  'ero-technique - ebats feminins',
  'nouveau sexy jutsu',
  'eclosion',
  'lycoris noir',
  'glycines acides',
)
assign(bolt, 'sand lightning needles', 'epee de kusanagi - katana du chidori', 'enton - flammes foudroyantes')
assign(boot, 'dynamic action', 'attaque du petit orteil')
assign(bubble, 'transfert de cellules de regeneration', "technique de l'homme ivre", "suiton - grelons d'eau")
assign(burst(dragon), 'katon - feu du dragon supreme')
assign(chain,
  'deploiement de la toile',
  'restreinte par le sable',
  'entrelacement des ombres',
  'mokuton - carcan',
  'piege des cheveux de chakra',
  'transfert du sceau - izanagi',
  'poigne dechainee du serpent spectral',
)
assign(claw, 'chute du faucon', 'horizon de tortures', 'scalpel de chakra')
assign(comet, 'tornade herculeenne de konoha', 'lancer du clone', 'booster de trajectoire', 'flash')
assign(corona + place(orb, 24, 24, .69), 'orbe tourbillonnant des demons a queues')
assign(crystal, "grele d'orbes", 'doton - hyper-croissance minerale')
assign(dragon, 'estocade des cornes', 'revers de la corne d’or')
assign(eclipse, 'bruine de sable', 'orbe des demons a queues', 'fulgo-sphere')
assign(eye, 'dissimulation', 'genjutsu - fantome de feu', 'techniques des bulles aveuglantes')
assign(fan, 'futon - deferlante de sable')
assign(fang,
  'suiton - attaque du megalodon supreme',
  'suiton - mille requins devoreurs',
  'creation de griffe',
  'mode baryon',
  'entrailles du serpent geant',
)
assign(fin, 'suiton - requin elementaire aqueux')
assign(fist, 'goken', 'violent arm')
assign(flame, 'epee de kagutsuchi', 'emprisonnement du feu', 'uzumaki naruto furie')
assign(frog, 'invocation - destruction des echoppes')
assign(gate, 'mokuton - maison des quatre piliers', 'doton - tunnel', 'shoton - pont de cristal')
assign(group, 'technique des pantins cadaveriques')
assign(heart, 'creation et renouveau supremes')
assign(hellfire, 'katon - balsamine pourpre')
assign(fang, 'katon - embrasement infernal du dragon')
assign(iris,
  '64 poings du hakke',
  'telepathie',
  'troisieme œil',
  'sphere de verite',
  'crocs spirales',
  'technique du telescope',
  'futon - grand filet de vent',
  'formation circulaire',
  'balle tourbillonnante',
)
assign(leaf, 'fleur de lotus recto solo')
assign(mask,
  'armure de sable',
  'morsure du loup',
  'lariat du demon a queues',
  'susano - boule de feu supreme',
  'sand castle wolf horn',
  "sceau d'effacement de memoire",
  'verrouillage de chakra',
  'quartet du son - invocation - encerclement des quatre monstres',
)
assign(moon, 'gai de la nuit', 'yomotsu hirasaka')
assign(needles, 'technique de marionnette - aiguilles du bras prothetique')
assign(net,
  'katsuyu - immense reseau de guerison',
  'marionnettisme',
  'secretion arachneenne doree',
  'fuinjutsu trap',
)
assign(orbit + spot(6, light),
  'formation des huit portes',
  '128 poings du hakke',
  'shoton - mur de huitieme formation',
)
assign(blade + place(blade, 24, 24, 1, 90), 'grande lame du vent')
assign(pair(bolt), 'raiton - double lariat', 'coup de piston - style un', 'susano - chidori')
assign(pair(claw), 'double griffe celeste')
assign(pair(fist),
  'double boulet humain',
  'gentle wind spiralling twin lion fists: snow white',
  'double irruption fracassante',
)
assign(pair(person),
  'hommes-betes enrages',
  'ero-technique - ebats masculins',
  'sexy jutsu - pole dance et corps de reve',
  'technique du harem - sexy inverse',
)
assign(pair(skull), 'double mort des serpents', 'attaque des demons jumeaux')
assign(pair(snake), 'serpents clones - technique du dragon', 'serpents clones', 'possession du serpent blanc')
assign(palm, 'kata des crapauds', 'technique de la taupe giflee', 'shotei', 'transfert du demon a queues')
assign(paw, 'attaque du poing de kurama')
assign(person,
  'akuta',
  'decuplement partiel',
  'formation ino-shika-cho',
  'sand body',
  'transformation ermite',
  'chikushodo',
  'gozu tenno',
)
assign(pinwheel, 'konoha tourbillon', 'fleur de lotus verso', 'senpo - fulgurance du grand serpent')
assign(place(star, 24, 24, .65), 'rupture du sceau - shuriken')
assign(pair(star), 'mini orbe shuriken')
assign(burst(bladesOfWind), 'futon - orbe shuriken geant')
assign(storm, 'suiton - torrent destructeur')
assign(prison, 'shoton - prison de cristal', 'barriere magique - prison-gourde du crapaud')
assign(pyramid, 'mokuton - palais aux mille piliers', 'mokuton - sepulture de bois', 'doton - montagne de terre')
assign(rays + spot(7, light),
  '32 poings du hakke',
  'sceau des cinq elements',
  'invocation - quintuple rempart',
  'tourbillon de shuriken des quatre points cardinaux',
)
assign(rock,
  'doton - souffle du dragon de terre',
  'invocation - veritable feu de la montagne enflammee',
  'briseur de roc du hakke',
)
assign(scroll, 'fuinjutsu - rupture', 'talisman malefique interdit individuel')
assign(seal,
  'barriere de scellement quadrilaterale',
  'barriere des cinq sceaux',
  'fuinjutsu - cellule tetraedrique',
  "suture de l'araignee",
)
assign(shield,
  'funerailles imperiales du desert',
  'sceau des quatre symboles',
  'doton - rempart de terre mouvant',
  'tenue majestueuse - susano',
)
assign(skull,
  'tombeau du desert',
  "technique de l'ame morte",
  "etreinte mortelle de l'ombre",
  'gaz corrosif',
  "technique d'extraction du poison",
)
assign(smoke, 'nuit de lune voilee', 'camouflage en surface', 'plongee dans les limbes')
assign(sound, 'flute demoniaque - dissonance hallucinatoire')
assign(spear,
  'shurado',
  "pantin - huit salves d'aiguilles",
  'suiton - cones du deluge',
  'aiguilles infernales',
  'suiton - cone du deluge',
  'toppu de konoha',
  'poing souple - aiguille de tenketsu',
)
assign(spiral,
  'katon - deflagrations vorticelles',
  "rafale d'orbes tourbillonnants",
  'grande tornade de konoha',
  'c4',
  'dieu du tonnerre volant - seconde etape',
  'doton - coulee de boue',
  'narutornade des 2000 poings',
)
assign(spire, 'jumbo decuplement', 'mokuton - grande foret')
assign(spot(9) + spot(6, ink), 'super mini orbe de biju')
assign(starburst,
  'sukunahikona - emergence soudaine',
  'katon - boule de feu',
  'poing rapide percutant pourpre',
  '1000 ans de souffrances',
  'suiton - bulles explosives - derive',
)
assign(storm, 'bruine de sable perpetuelle')
assign(sun, "naissance divine d'un monde d'arbres", 'futton - force inegalee')
assign(swap, 'metamorphose combinee', 'technique de croisement', 'danse de la transposition')
assign(tree, 'mokuton - technique du mur de bois')
assign(triple(person), 'transformation en loup tricephale', 'invocation expansive')
assign(voidOrb, 'futon - vague de vide', 'jiton - noir ebene tourbillonnant')
assign(water,
  "sukunahikona - pluie d'ete precoce",
  'water release: four sharks rain',
  'technique de la bulle de noyade',
  'boulet humain aqueux',
  'poing du mal de mer',
  'detection par la pluie',
)
assign(wave,
  'doton - marecage des limbes',
  'ice release: one horned white whale',
  "suiton - barriere d'eau",
  'futon - huile de crapaud',
  "futon - embrasement de l'huile",
)
assign(wheel,
  'boulet humain herisse',
  'coup de grace',
  'ouragan herculeen de konoha',
  "fragment d'ecaille",
  'formation de la barriere',
)
assign(wind, 'futon - grande lame du vent', 'futon - orbe shuriken repete')
assign(wing, 'orbe pourpre', 'toile aux divinites fantomatiques')

// The center tells the subject of the technique. Its silhouette (jet, chain,
// shield, fan, raised platform…) describes the actual cast, even across styles.
function motif(a) {
  const n = a.label
  if (named.has(n)) return named.get(n)
  if (a.reflect || a.swap) return swap
  if (a.dust) return gem
  if (a.arrow) return arrow
  if (a.panther) return mask
  if (a.vanish) return faint(orb, .55) + place(flash, 31, 14, .42)
  if (a.kind === 'heal') {
    if (/transfert/.test(n)) return swap
    if (/auto-/.test(n)) return spiral
    if (/regeneration/.test(n)) return heart
    if (/paume/.test(n)) return palm
    if (/cellule/.test(n)) return bubble
    if (/serpent/.test(n)) return snake
    if (/vapeur/.test(n)) return smoke
    if (/yang/.test(n)) return sun
    if (/reincarnation/.test(n)) return person
    return leaf
  }
  if (/baryon/.test(n)) return mask
  if (/mode chakra de kyubi/.test(n)) return flame
  if (/susano$/.test(n)) return mask
  if (/mille oiseaux$/.test(n) && a.kind === 'rush') return bird
  if (/kirin/.test(n)) return dragon
  if (/amaterasu/.test(n)) return hellfire
  if (/kamui/.test(n)) return pinwheel
  if (/tsukuyomi/.test(n)) return moon
  if (/chibaku/.test(n)) return planet
  if (/izanagi|senrigan|tenseigan|rinnegan/.test(n)) return iris
  if (/jigokudo/.test(n)) return skull
  if (/ningendo/.test(n)) return person
  if (/^tendo$/.test(n)) return sun
  if (/^gedo$/.test(n)) return skull
  if (/gakido|attraction|bansho|absorbant/.test(n)) return absorb
  if (/repulsion/.test(n)) return iris
  if (/genjutsu - sharingan/.test(n)) return wing
  if (/sceau du torii|huit portes|temple|porte /.test(n)) return gate
  if (/rikudo/.test(n)) return n.includes('yin') ? moon : n.includes('senjutsu') ? gate : orbit + spot(6, light)
  if (/mini orbe/.test(n)) return spot(8) + place(flash, 24, 24, .6)
  if (/shuriken/.test(n)) {
    if (/magm/.test(n)) return blades + place(flame, 24, 23, .72)
    if (/mega/.test(n)) return burst(star)
    if (/demoniaque/.test(n)) return spire + place(voidOrb, 24, 27, .8)
    if (/futon.*geant|six lames/.test(n)) return pinwheel
    if (/geant|triple/.test(n)) return bladesOfWind
    if (/multi|repete/.test(n)) return pair(star)
    if (/orbe/.test(n)) return swirl
    return star
  }
  if (/shion/.test(n)) return bloom
  if (/parent et enfant/.test(n)) return place(orb, 22, 25, .85) + pearl(36, 12, 6)
  if (/professeur et eleve|unisson/.test(n)) return n.includes('unisson') ? twins : supported(orb)
  if (/gelel/.test(n)) return gem
  if (/seven-/.test(n)) return wing
  if (/guts/.test(n)) return fist
  if (/planetaire/.test(n)) return planet
  if (/hyper comprime/.test(n)) return seal
  if (/comprime/.test(n)) return absorb
  if (/hyper mega/.test(n)) return nova
  if (/supreme ultimate/.test(n)) return sun
  if (/orbe.*geant/.test(n)) return corona + spot(10, light)
  if (/mega.*orbe/.test(n)) return wheel
  if (/futon.*orbe/.test(n)) return wind
  if (/orbe.*cooperation/.test(n)) return pair(voidOrb)
  if (/orbe.*demon/.test(n)) return voidOrb
  if (/meteore|meteorite/.test(n)) return comet
  if (/jiton.*orbe/.test(n)) return seal
  if (/tourbillon divin|tornad|typhon|vortex/.test(n)) return storm
  if (/ouragan/.test(n)) return wind
  if (/percee/.test(n)) return comet
  if (/lune|moon|lunaire/.test(n)) return moon
  if (/triple rempart|multiple|supra|formation du dieu/.test(n)) return group
  if (/clone|clonage/.test(n) && a.style === 'chakra') return person
  if (/cerisier|fleur|lotus|balsamine|floraison|petale/.test(n)) return bloom
  if (/eclair.*divin/.test(n)) return nova
  if (/eclair|foudre|chidori/.test(n) && a.kind === 'rush') return bolt
  if (/paume|poigne|claque|mains?|bras |etreinte/.test(n)) return palm
  if (/poing|goken/.test(n)) return fist
  if (/pied|jambe|kick|talon/.test(n)) return boot
  if (/griff|lacer|tranch/.test(n)) return claw
  if (/canin|patte|chien|loup|felin|chat |panthere|lion/.test(n)) return paw
  if (/morsure|crocs?|machoire/.test(n)) return fang
  if (/dragon/.test(n)) return dragon
  if (/serpent|yamata/.test(n)) return snake
  if (/catara|vague|deferlante|maree/.test(n)) return wave
  if (/crapaud|batracien|grenouille/.test(n)) return frog
  if (/requin|shark|whale|megalodon|orque|poisson/.test(n)) return fin
  if (/corbeau|oiseaux|faucon|paon|ailes|plume/.test(n)) return bird
  if (/aiguille|needle|senbon|dards?|pique|epine/.test(n)) return needles
  if (/sabre|lame|epee|kenjutsu|katana|iaido/.test(n)) return blade
  if (/fleche|arrow|arc de/.test(n)) return arrow
  if (/lance|pointe/.test(n)) return spear
  if (/vapeur|brume|nuage|cendre|brouillard|fumee|gaz/.test(n)) return smoke
  if (/mur |rempart|barriere/.test(n) && a.kind === 'wall') return wall
  if (/quartz|hexaedre|cube|cristal/.test(n)) return gem
  if (/chaine|lien|corde|entrave/.test(n)) return chain
  if (/filet|toile/.test(n)) return net
  if (/prison|geole|cage/.test(n)) return prison
  if (/bouclier|armure|defense absolue/.test(n)) return shield
  if (/ecriture|encre/.test(n)) return inkDrop
  if (/flute|melodie|chant|cloche/.test(n)) return note
  if (/son$|telepathie|transmission|rugissement|ondes/.test(n) || a.sound) return sound
  if (/papillon/.test(n)) return butterfly
  if (/bulle|gouttes|perles/.test(n) || a.soap) return bubble
  if (/eventail|fanned/.test(n)) return fan
  if (/sceau|scell|maudite/.test(n)) return seal
  if (/attrac|aspiration|absorp/.test(n)) return absorb
  if (/feuille|jeunes pousses/.test(n)) return leaf
  if (/foret|arbre/.test(n)) return tree
  if (/detection|perception|regard|ermite|œil/.test(n)) return eye
  if (/amour|sexy|harem/.test(n)) return heart
  if (/ombre|sommeil/.test(n)) return moon
  if (/explosi|bombe|eclat|deflagra|explod|rupture/.test(n)) return starburst
  return styles[a.style] ?? flash
}

export function techniqueIcon(art) {
  const glyph = legacy[art.id] ?? forms[art.kind](motif(art))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true" color="${techniqueColor(art)}" stroke-linejoin="round" stroke-linecap="round">` +
    spot(24, ink) + faint(spot(21), .12) +
    '<circle cx="24" cy="24" r="22.5" stroke="currentColor" opacity=".8" fill="none" stroke-width="1.5"/>' +
    faint(edge('M6 11A22 22 0 0 1 27 2', 1.5, light), .9) + glyph + '</svg>'
}
