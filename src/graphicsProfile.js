// Pick a rendering budget independently of the controls. A phone may have a
// mouse attached and a small laptop may have neither a touchscreen nor CrOS.
export function isChromeOS(nav = globalThis.navigator) {
  return /^Chrom(?:e|ium)\s*OS$/i.test(nav?.userAgentData?.platform) || /\bCrOS\b/i.test(nav?.userAgent)
}

export const chromeOS = isChromeOS()
export function compactGraphics(nav = globalThis.navigator, coarse = globalThis.matchMedia?.('(pointer: coarse)').matches) {
  const small = (n) => n > 0 && n <= 4
  return !!coarse || isChromeOS(nav) || !!nav?.userAgentData?.mobile ||
    /Android|iPhone|iPad|iPod/i.test(nav?.userAgent) ||
    (/Macintosh/.test(nav?.userAgent) && nav.maxTouchPoints > 1) ||
    small(nav?.deviceMemory) || small(nav?.hardwareConcurrency)
}

// Browsers that withhold memory figures still get a conservative budget
// on entry-level CPUs. A 2 GB hint is a ceiling, never a request to
// allocate that much RAM.
export function limitedMemory(nav = globalThis.navigator) {
  return (nav?.deviceMemory > 0 && nav.deviceMemory <= 2) ||
    (nav?.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 2)
}

// Draw close to native CSS resolution on small laptops and oversample
// smaller screens. Text, controls and portraits in the HUD stay native.
export function renderSize(width, height, dpr, mobile, scale, maxSide, limited = false) {
  const w = Math.max(1, width), h = Math.max(1, height)
  const budget = limited ? 1050000 : mobile ? 1240000 : 2400000
  const ratio = Math.min(Math.max(limited ? 1 : 1.15, dpr || 1), mobile ? 1.55 : 1.65, Math.sqrt(budget / (w * h)))
  const factor = Math.min(ratio * scale, maxSide / Math.max(w, h))
  return [Math.max(1, Math.round(w * factor)), Math.max(1, Math.round(h * factor))]
}

export function adaptiveResolution(mobile) {
  // The first step reduces only the sample counts of expensive effects.
  // Never oscillate between two sizes near a display's refresh limit.
  const scales = mobile ? [1, 1, 0.9, 0.8, 0.72] : [1, 1, 0.9, 0.8, 0.72, 0.64]
  let level = 0, duration = 0, samples = 0, smooth = 0
  return {
    get reducedEffects() { return level > 0 },
    get scale() { return scales[level] },
    reset() { samples = duration = smooth = 0 },
    sample(seconds) {
      if (!Number.isFinite(seconds) || seconds <= 0) return false
      duration += Math.min(seconds, 0.1)
      samples++
      if (duration < 1.25) return false
      const fps = samples / duration
      samples = duration = 0
      smooth = fps > 52 ? smooth + 1 : 0
      if (fps < 40 && level < scales.length - 1) level++
      else if (smooth >= 5 && level > 0) level--
      else return false
      smooth = 0
      return true
    },
  }
}
