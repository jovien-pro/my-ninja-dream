// The three dangers a guard does not stop. A shape, a colour and a sound each,
// so that no one has to rely on a single sense. Drawn like strokes of a brush.
const shapes = {
  // A shield split in two.
  breaker: '<path d="M30 9 14 14.5C13 31 17 43 29 53l-3-13 5-7-6-9 6-6Z"/><path d="M35.5 9.5 50 15c1 16-3 28-15 38l-1.5-11.5L39 33l-6-9 5-6.5Z"/>',
  // A blow along the ground, and the way out of it.
  sweep: '<path d="M7 45c14 10 36 10 50 0-6 13-17 15.5-25 15.5S13 58 7 45Z"/><path d="m32 5 14.5 17.5-8-2.5c-.5 7 .2 12 2 18-5-2.6-12-2.6-17 0 1.8-6 2.5-11 2-18l-8 2.5Z"/>',
  // Fingers closing.
  grab: '<path d="M12 12c-4 15 0 27 13 33-6-10-8-21-5-32-3 3-6 2-8-1Z"/><path d="M28 7c-3 13-1 25 6 36 3-12 3-25-1-36-1.5 2.6-3.5 2.6-5 0Z"/><path d="M52 11c5 15 0 28-13 35 5-11 7-21 5-32 3 2 6 1 8-3Z"/><path d="M15 50c10 9 25 9 35-1-7 11-28 14-35 1Z"/>',
  // Any other blow, only shown when it comes from outside the picture: three claws of light.
  blow: '<path d="M13 50C17 34 27 19 45 9 34 23 26 37 20 54Z"/><path d="M27 55c3-14 11-27 25-36-9 13-15 25-18 39Z"/><path d="M8 38c3-10 9-19 20-27-7 10-12 19-15 30Z"/>',
}
// Not a danger: an eye under a frown. The opponent has seen the technique once and
// watches for the next one.
const watch = '<path d="M5 35C14 21 23 17 33 17c11 0 19 6 26 17-8 11-16 16-27 16C21 50 13 45 5 35Zm9 0c6 6 12 8.5 18 8.5 7 0 13-3 18-9.5-5-7-11-10.5-18-10.5-6 0-12 3.5-18 11.5Z" fill-rule="evenodd"/><circle cx="32" cy="33" r="6.5"/><path d="M8 20C19 8 36 5 55 13c-14-2-31 0-47 7Z"/>'
// Somebody curled up in the air, turning over: they are waiting to be followed.
const aloft = '<path d="M53 21A25 25 0 1 0 57 37l-7-1.5A18 18 0 1 1 46.5 25L41 29l17 3 2-17Z"/><circle cx="37" cy="25" r="4.6"/><path d="M24 29c4-5 9-4 12 1l5 4-4 3-5-3 1 5 6 1-1 4-11-1c-5-2-6-9-3-14Z"/>'
// What answers the gesture of a school. Gestures of the player, never dangers.
const answers = {
  // A low crescent that goes through.
  sweep: '<path d="M5 37c13 9 29 11 42 4l-4-8 17 4-8 17-3-7c-17 9-36 4-44-10Z"/><path d="M12 53c12 5 27 6 38 2-11 7-29 7-38-2Z"/>',
  // Not now.
  wait: '<path d="M17 11c4-2 8-2 11 0l-2 41c-2 2-5 2-7 0Z"/><path d="M36 11c4-2 8-2 11 0l-2 41c-2 2-5 2-7 0Z"/>',
  dodge: '<path d="M12 54C6 32 18 17 38 17l-3-10 22 16-23 14 2-10C24 27 18 37 22 53Z"/>',
  cut: '<path d="M57 6 53 19 27 43l-6-6L46 11Z"/><path d="m13 34 17 17-4 3-6-4-8 8-6-6 8-8-4-6Z"/>',
  jump: '<path d="m32 5 17 21-10-3-2 20H27l-2-20-10 3Z"/><path d="M8 52c15-5 33-5 48 0-15 7-33 7-48 0Z"/>',
  close: '<path d="m7 13 21 19L7 51l6-19Z"/><path d="m27 13 21 19-21 19 6-19Z"/><path d="M51 12h7l-1 40h-5Z"/>',
  vary: '<path d="M6 16c19 0 22 25 38 26l-2-8 17 11-16 12 1-8C23 48 21 24 6 24Z"/><path d="M6 42c5-1 9-3 12-7l5 6c-4 5-10 8-17 9Z"/><path d="M30 24c4-5 8-8 14-8l-2-8 17 11-16 12 1-8c-4 0-6 2-9 6Z"/>',
}
const watches = { wary: watch, air: aloft }
export const answerSign = (flaw) => `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor">${answers[flaw] || ''}</g></svg>`
export const sign = (name) => `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor">${watches[name] || shapes[name] || ''}</g></svg>`
export const signNames = Object.keys(shapes)
