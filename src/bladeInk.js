// Stroke pigments in the linear buffer, before the game's exposure pass.
export const bladeInk = {
  sword: [.09, 1.18, 2.45], twins: [2.1, 1.2, .19], sun: [2.4, .63, .04],
  heavy: [1.32, .62, 2.2], hook: [2.18, .19, .12], sand: [2.33, 1.26, .21],
  morph: [2.35, .29, .11],
}

// The impact plane's local Y points down. Keep the *direction* of a
// reversal as well as the angle of the edge, including the left sword.
export function shearAngle(move) {
  if (move?.turn) return move.turn > 0 ? Math.PI - .08 : .08
  switch (move?.edge || move?.action) {
    case 'draw': return bladeInk[move.kind] ? -.075 : Math.PI - .53
    case 'return':
    case 'rise':
    case 'back': return -.62
    case 'vault': return -1.32
    case 'drop':
    case 'split': return 1.49
    case 'left': return .52
    case 'low': return Math.PI - .09
    default: return move?.launcher ? -1.22 : Math.PI - .53
  }
}
