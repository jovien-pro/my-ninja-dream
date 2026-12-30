// An ink landscape behind the live rigs. Painted only on resize.
export function landscape(canvas, w, h) {
  const c = canvas.getContext('2d')
  const ratio = Math.min(2, window.devicePixelRatio)
  canvas.width = w * ratio
  canvas.height = h * ratio
  c.scale(ratio, ratio)
  let seed = 942
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const { sin, cos, PI } = Math
  const size = Math.min(w * 0.59, h)
  function shape(pts, colour) {
    c.fillStyle = colour
    c.beginPath()
    for (const [x, y] of pts) c.lineTo(x, y)
    c.closePath()
    c.fill()
  }
  function grad(y0, y1, stops) {
    const g = c.createLinearGradient(0, y0, 0, y1)
    for (const [y, color] of stops) g.addColorStop(y, color)
    return g
  }
  c.fillStyle = grad(0, h, [
    [0, '#e29859'],
    [0.32, '#f8cb89'],
    [0.58, '#ffe7ae'],
    [0.86, '#da7146'],
    [1, '#752f2b'],
  ])
  c.fillRect(0, 0, w, h)
  const halo = c.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, w * 0.6)
  halo.addColorStop(0, '#fff4cdb0')
  halo.addColorStop(1, '#fff9c900')
  c.fillStyle = halo
  c.fillRect(0, 0, w, h)
  c.beginPath()
  c.arc(0.5 * w, 0.422 * h, 0.306 * size, 0, PI * 2)
  c.fillStyle = grad(0, 0.65 * h, [
    [0, '#db512b'],
    [0.6, '#eb7033'],
    [1, '#ffb259'],
  ])
  c.fill()
  for (let i = 0; i < 42; i++) {
    const x = w * rand(),
      y = h * (0.12 + rand() * 0.45)
    const length = (0.02 + 0.18 * rand()) * w
    c.fillStyle = '#ffefd046'
    c.beginPath()
    c.ellipse(x, y, length, size * (0.001 + 0.006 * rand()), 0, 0, PI * 2)
    c.fill()
  }
  function ridge(y, amp, phase, colour) {
    const line = []
    for (let i = 0; i <= 480; i++) {
      const x = i / 480
      const a =
        sin(9 * x + phase) * 0.24 +
        cos(19 * x + 3 * phase) * 0.26 +
        sin(28 * x - 2 * phase) * 0.13 +
        sin(60 * x + phase) * 0.112 +
        sin(138 * x) * 0.036 +
        0.055 * rand()
      line.push([w * x, h * (y + amp * (a - 0.6 * Math.abs(2 * x - 1) ** 2))])
    }
    shape([...line, [w, h], [0, h]], colour)
    return line
  }
  ridge(0.55, 0.35, 1, '#a8553654')
  ridge(0.62, 0.27, 2, '#ac593977')
  ridge(0.66, 0.27, 4, '#8447387c')
  c.fillStyle = grad(h * 0.46, h * 0.76, [
    [0, '#ffd68800'],
    [1, '#ffd18ddd'],
  ])
  c.fillRect(0, h * 0.46, w, 0.3 * h)
  function tower(x, y, k) {
    c.save()
    c.translate(x, y)
    c.scale(k, k)
    const ink = '#774437'
    c.fillStyle = ink
    c.fillRect(-0.013, -1.23, 0.026, 0.29)
    for (let i = 0; i < 5; i++) {
      const r = 0.285 - i * 0.029,
        b = -i * 0.188
      c.fillRect(-r * 0.64, b - 0.16, 1.28 * r, 0.27)
      c.beginPath()
      c.moveTo(-r, b - 0.154)
      c.quadraticCurveTo(-r * 0.7, b - 0.119, 0, b - 0.296)
      c.quadraticCurveTo(r * 0.7, b - 0.119, r, b - 0.154)
      c.lineTo(0.79 * r, b - 0.104)
      c.lineTo(-0.79 * r, b - 0.104)
      c.fill()
      c.fillStyle = '#efac67'
      for (let j = -1; j < 2; j++) c.fillRect(j * r * 0.34 - 0.012, b - 0.081, 0.024, 0.044)
      c.fillStyle = ink
    }
    c.restore()
  }
  tower(w * 0.875, h * 0.65, size * 0.213)
  tower(w * 0.076, h * 0.61, size * 0.128)
  const crest = ridge(0.712, 0.171, 5, '#743f35de')
  function pine(x, y, k, color) {
    c.save()
    c.translate(x, y)
    c.scale(k, k)
    c.fillStyle = color
    c.fillRect(-0.012, -1, 0.024, 1.03)
    for (let s of [-1, 1])
      for (let i = 1; i <= 9; i++) {
        const yy = -1 + i * 0.091
        const width = s * (0.084 + rand() * 0.12) * i ** 0.42 * 0.49
        shape(
          [
            [0, yy - 0.125],
            [width * 0.52, yy - 0.042],
            [width, yy],
            [width * 0.6, yy - 0.006],
            [width * 0.8, yy + 0.034],
            [0, yy + 0.026],
          ],
          color,
        )
      }
    c.restore()
  }
  for (const [x, y] of crest) if (rand() > 0.16) pine(x, y + 3, size * (0.015 + 0.05 * rand()), '#733f3580')
  for (let s of [0, 1])
    for (let i = 0; i < 42; i++) {
      const p = rand()
      pine(
        w * (s ? 1 - 0.13 * p : 0.13 * p),
        h * 0.773,
        (1 - p * 0.9) * size * (0.14 + 0.27 * rand()),
        '#422d2aaa',
      )
    }
  // Flocks recede across the sun.
  for (let i = 0; i < 12; i++) {
    const x = w * 0.33 + rand() * w * 0.3,
      y = h * (0.12 + rand() * 0.2)
    const l = size * (0.006 + 0.012 * rand())
    shape(
      [
        [x - l, y - l * 0.47],
        [x - 0.4 * l, y - l * 0.41],
        [x, y],
        [x + l * 0.42, y - l * 0.35],
        [x + l, y - l * 0.28],
        [x, y + l * 0.23],
      ],
      '#6c3329ac',
    )
  }
  c.fillStyle = grad(h * 0.63, h * 0.81, [
    [0, '#ffbf7600'],
    [1, '#fbb46ec7'],
  ])
  c.fillRect(0, h * 0.63, w, h * 0.2)
  c.fillStyle = grad(h * 0.754, h, [
    [0, '#5a3b2e'],
    [0.1, '#945031'],
    [0.44, '#432729'],
    [1, '#151c1d'],
  ])
  c.fillRect(0, h * 0.754, w, h * 0.246)
  for (let i = 0; i < 1150; i++) {
    const y = h * (0.754 + rand() ** 1.5 * 0.202)
    c.fillStyle = i % 2 ? '#ffcb7433' : '#27192344'
    c.fillRect(w * rand(), y, w * (0.005 + rand() * 0.13), rand() * 1.8)
  }
  const pixels = c.getImageData(0, 0, canvas.width, canvas.height)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const grain = (rand() - 0.5) * 17
    for (let j = 0; j < 3; j++) pixels.data[i + j] += grain
  }
  c.putImageData(pixels, 0, 0)
}
