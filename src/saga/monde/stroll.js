// Paces the lines of a walking conversation along the way. They follow the
// distance covered, so a sprint does not swallow the story, and a player who
// stops to look around still hears the next line after a while.
export const readingTime = (text) => 1.3 + text.trim().split(/\s+/).length / 2.7

export function stroll(lines, total) {
  let index = 0, showing = 0, quiet = 0
  const share = (i) => (i / Math.max(1, lines.length)) * 0.8
  return {
    get over() { return index >= lines.length && showing <= 0 },
    get rest() { return lines.slice(index) },
    // Returns a new line, null when the previous one ends, undefined otherwise.
    update(dt, remaining) {
      if (showing > 0) {
        showing -= dt
        if (showing > 0) return undefined
        quiet = 0
        return null
      }
      if (index >= lines.length) return undefined
      quiet += dt
      const progress = 1 - remaining / Math.max(1, total)
      if (quiet < 0.7 || (progress < share(index) && quiet < 9)) return undefined
      const line = lines[index++]
      showing = readingTime(line[1])
      return line
    },
  }
}
