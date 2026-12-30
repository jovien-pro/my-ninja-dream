// The workshop generator knows which goods are on each counter. Preserve that
// identity when a merchant leaves the counter to enter an exhibition match.
const trades = {
  tea: ['Marchand de thé', 'Laisse les feuilles s’ouvrir avant de verser une deuxième tasse.'],
  forge: ['Forgeron', 'J’écoute la lame quand elle refroidit. Même une petite fêlure change le son.'],
  tackle: ['Pêcheur', 'On noue les filets sur la rive et on les démêle en mer.'],
  silk: ['Tisserand', 'Tire trop fort sur un seul fil et toute la bordure se déforme.'],
  ceramic: ['Potier', 'Les bols du haut du four ont toujours la couleur la plus claire.'],
  apothecary: ['Apothicaire', 'Les plantes de montagne gardent leur parfum quand elles sèchent à l’ombre.'],
  treats: ['Confiseur', 'La pâte doit refroidir avant que je puisse la couper.'],
  gears: ['Mécanicien', 'Une roue de travers suffit à faire trembler tout le mécanisme.'],
  fruit: ['Primeur', 'Les paniers de devant arrivent du verger. Tu sens les abricots ?'],
  artisan: ['Artisan', 'Mes outils sont rangés dans l’ordre où je m’en sers.'],
}
const districts = { suna: 'ceramic', kumo: 'forge', kiri: 'tackle', ame: 'gears' }
const names = ['Maki', 'Hiro', 'Masao', 'Rinako', 'Sachio', 'Yoshi', 'Misaki', 'Koya', 'Yukari', 'Akito']
const replies = [
  'On peut faire quelques passes si tu veux. Laisse-moi le temps de sortir de là.',
  'Je m’entraîne avant d’ouvrir l’échoppe. On peut essayer ensemble.',
  'Une petite pause me ferait du bien. Tu as le temps pour un duel ?',
]
export function vendor(lot, colors, index, profile, x, z, scale) {
  const trade = lot.artisan
    ? lot.trade || districts[colors?.id] || 'artisan'
    : lot.num === 1
      ? 'fruit'
      : 'tea'
  const [role, line] = trades[trade]
  const number = (index + (colors?.accent || 0)) % names.length
  return {
    id: 2000 + index,
    walker: true,
    vendor: true,
    name: names[number],
    role,
    kind: profile.k,
    lines: [line, replies[index % replies.length]],
    x,
    y: lot.y,
    z,
    yaw: lot.a + Math.PI,
    scale,
    available: false,
  }
}
