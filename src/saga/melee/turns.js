import { tempers } from './tempers.js'

// The turning point. At half life an ordinary opponent stops fighting the way the
// player has just learnt, and shows the other side of their school. Each one takes
// something away and gives something back: whoever sees which one keeps the upper hand.
// Guardians have the phases of their story instead, and beasts have no school.
//
//   name     said over their head when it happens
//   gesture  what they keep for the second half, in signatures.js: it opens it, then the
//            two gestures take turns
//   change   what is different from then on, from the numbers they already had. Alone it is hardly
//            felt, since the player sets the distance and the pace
const top = (habits) => Object.entries(habits).sort((a, b) => b[1] - a[1])[0]
// A master answers the player's favourite defence with the school it fears most.
const against = { guard: 'brute', parry: 'ruse', dodge: 'fauve', jump: 'duelliste' }

export const turns = {
  // The guard falls: nothing protects them any more, and they come forward.
  mur: { gesture: 'charge', name: 'Garde jetée', change: (t) => ({ guard: 0.16, parry: 0.06, drive: t.drive * 1.6, space: 2.1, chain: [2, 4], tempo: 1, breath: 0.86, circle: t.circle * 1.6 }) },
  // The other hand, the other foot in front, and blows that stop halfway.
  duelliste: { gesture: 'trait', name: 'L’autre main', change: (t) => ({ parry: 0.3, feint: 0.36, drive: t.drive * 1.2, chain: [3, 4], delay: 0.32, circle: -t.circle * 1.4 }) },
  // Hurt, they no longer stay within reach: they prowl, and pounce.
  fauve: { gesture: 'guet', name: 'Aux aguets', change: (t) => ({ space: 4.8, drive: t.drive * 0.82, shy: 3, retreat: 4.4, circle: t.circle * 1.7, chain: [2, 3], grit: 0, rare: 0.6, breath: 0.8 }) },
  // They have stopped running: planted in front of the player, long strings.
  vent: { gesture: 'rafale', name: 'Pied à terre', change: (t) => ({ space: 2.4, shy: 0, retreat: 2.4, slip: 0.24, guard: 0.3, drive: t.drive * 0.88, chain: [2, 4], circle: t.circle * 0.5, breath: 0.82, rare: 1.6 }) },
  // Light blows stop them again, but there is no pause between theirs.
  brute: { gesture: 'etreinte', name: 'Fureur', change: (t) => ({ hide: 0, armour: 1, grit: 0, drive: t.drive * 1.45, chain: [3, 4], tempo: 0.94, breath: 0.74, might: 1.1 }) },
  // Out of thread: the one who stayed away comes to grips.
  tisseur: { gesture: 'sceau', name: 'Corps à corps', change: (t) => ({ space: 2.5, shy: 0, retreat: 2.6, slip: 0.2, escape: 'backstep', chain: [2, 4], drive: t.drive * 1.15, rare: 2.2, deck: { ...t.deck, string: 6, lunge: 2.4, sweep: 1.6, throw: 0, art: 1.6 } }) },
  // No more lies: what they show is what comes, and it comes fast.
  ruse: { gesture: 'dos', name: 'Bas les masques', change: (t) => ({ feint: 0, delay: 0.05, drive: t.drive * 1.35, tempo: 0.92, chain: [3, 4], parry: 0.4, slip: 0.16, escape: 'backstep', rare: 2 }) },
  maitre: { name: 'Autre école', change: (t, habits) => {
    const [kind, n] = top(habits), id = n > 0.12 ? against[kind] : 'vent'
    return { ...tempers[id], id, skill: t.skill, pace: t.pace, drive: tempers[id].drive * 1.1 }
  } },
}

// The profile of the second half, or null for whoever keeps the old one.
export function turned(profile, habits) {
  const turn = turns[profile.id]
  return turn ? { ...profile, ...turn.change(profile, habits), turn: profile.id } : null
}
