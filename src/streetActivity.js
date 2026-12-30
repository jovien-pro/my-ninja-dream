// The saga attaches a street context to the renderer, independently of saves.
// A free game, the notebook and tests can use the same walkers without one.
export const streetActivity = new WeakMap()
