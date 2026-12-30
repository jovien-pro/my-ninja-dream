import { partitions } from './roomPlan.js'
import { hint, simplePad } from './padHints.js'

const labels = {
  home: 'Maison',
  ramen: 'Restaurant',
  inn: 'Auberge',
  tea: 'Maison de thé',
  office: 'Bureau',
  clinic: 'Dispensaire',
  library: 'Bibliothèque',
  garden: 'Pavillon',
  shop: 'Échoppe',
  academy: 'Classe',
  forge: 'Forge',
  dojo: 'Dōjō',
  study: 'Bureau',
  music: 'Musique',
  herbs: 'Herbes',
  weaving: 'Tissage',
  parlour: 'Salon',
  armory: 'Armurerie',
}

// Draw from the same walls that stop the character. The plan faces the
// entrance hall at the bottom, regardless of which way the player looks.
export function roomMap(plan) {
  const button = document.getElementById('roomPlan')
  const map = button.querySelector('svg')
  const caption = button.querySelector('span')
  let current,
    marker,
    enlarged = false
  const refresh = () => {
    button.setAttribute('aria-expanded', enlarged)
    button.querySelector('kbd').textContent = hint(simplePad() ? 'X' : 'M')
    caption.textContent = enlarged ? 'Réduire' : 'Plan'
  }
  refresh()
  function draw(zone) {
    const floor = zone.floor
    let fill = '',
      walls = '',
      names = ''
    const west = floor === 0 ? -14 : plan.tall ? -10 : -6
    const east = floor === 2 ? 6 : 10
    const mid = (east + west) * 0.5
    map.setAttribute('viewBox', [mid - 13, -7, 26, 20].join(' '))
    for (const r of plan.zones) {
      const step = r.style === 'steps'
      if (r.floor !== floor && !(step && r.floor === floor - 1)) continue
      const transform = 'translate(' + r.x + ' ' + r.z + ') rotate(' + (-r.turn * 180) / Math.PI + ')'
      const w = r.w,
        d = r.d
      const c = r === zone ? '#c16a27' : step ? '#865329' : '#314453'
      fill +=
        '<rect transform="' +
        transform +
        '" x="' +
        -w +
        '" y="' +
        -d +
        '" width="' +
        w * 2 +
        '" height="' +
        d * 2 +
        '" fill="' +
        c +
        '"/>'
      let outline = ''
      partitions(r, plan.tall, (side, a, b, open) => {
        if (open) return
        if (side === 'n' || side === 's') outline += 'M' + a + ' ' + (side === 'n' ? -d : d) + 'H' + b
        else outline += 'M' + (side === 'e' ? w : -w) + ' ' + a + 'V' + b
      })
      if (step) {
        const up = r.floor === floor
        outline += 'M-2 ' + (up ? -4 : 4) + 'h4'
        walls +=
          '<path transform="' +
          transform +
          '" d="M-1.6 -3h3.2M-1.6 -2h3.2M-1.6 -1h3.2M-1.6 0h3.2M-1.6 1h3.2M-1.6 2h3.2M-1.6 3h3.2" stroke="#fdd897" stroke-width=".15"/>'
      }
      walls += '<path transform="' + transform + '" d="' + outline + '"/>'
      const name = step
        ? r.floor === floor
          ? 'Monter'
          : 'Descendre'
        : r.id === 'loft'
          ? r.label
          : labels[r.style] || r.label
      const turn = step ? ' rotate(-90)' : ''
      names += '<text transform="translate(' + r.x + ' ' + r.z + ')' + turn + '" y=".27">' + name + '</text>'
    }
    map.innerHTML =
      fill +
      '<g fill="none" stroke="#ffdea1" stroke-width=".22" stroke-linecap="round">' +
      walls +
      '</g><g class="planLabels" text-anchor="middle" fill="#fff5df" stroke="#162335" stroke-width=".18" paint-order="stroke">' +
      names +
      '</g><path fill="#fff9cd" stroke="#182338" stroke-width=".2" d="M0 -1.32L.91 .9L0 .55L-.91 .9Z"/>'
    marker = map.lastElementChild
    current = zone
  }
  return {
    refresh,
    get enlarged() {
      return enlarged
    },
    toggle() {
      enlarged = !enlarged
    },
    update(zone, p, yaw) {
      if (current !== zone) draw(zone)
      marker.setAttribute(
        'transform',
        'translate(' +
          p.x +
          ' ' +
          p.z +
          ') rotate(' +
          (-yaw * 180) / Math.PI +
          ') scale(' +
          (enlarged ? 0.56 : 1) +
          ')',
      )
    },
  }
}
