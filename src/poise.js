// Home stance. Lead side, shoulder turn, raised wrist height, foot
// stagger and distance from the centre line (millimetres for distances).
// These are anchor points for IK, not baked rotations or combat hit boxes.
const poses = {
  gaara: ['cross', 1, 0.193, 354, 75, 156],
  lee: ['palm', -1, -0.354, 363, 182, 198],
  anko: ['seal', 1, 0.16, 351, 139, 185],
  chiriku: ['salute', 1, 0.02, 335, 48, 139],
  choji: ['offer', -1, -0.12, 216, 94, 208],
  hinata: ['fingertips', 1, 0.066, 262, 68, 132],
  iruka: ['explain', 1, 0.21, 262, 127, 178],
  kabuto: ['glasses', 1, 0.131, 632, 107, 151],
  kakashi: ['chin', -1, -0.156, 512, 133, 173],
  kiba: ['rush', 1, 0.29, 319, 165, 216],
  orochimaru: ['beckon', -1, -0.218, 463, 84, 159],
  shikamaru: ['chin', 1, 0.12, 507, 89, 177],
  shino: ['cross', -1, -0.15, 327, 133, 171],
  shizune: ['explain', -1, -0.17, 263, 91, 157],
  teuchi: ['offer', 1, 0.05, 159, 96, 179],
  tsunade: ['cross', 1, 0.117, 344, 104, 181],
  amado: ['chin', -1, -0.196, 486, 83, 166],
  boro: ['cross', 1, 0.132, 317, 125, 216],
  code: ['beckon', 1, 0.201, 372, 154, 182],
  danzo: ['composed', -1, -0.095, 188, 89, 165],
  deidara: ['palm', 1, 0.276, 382, 148, 174],
  haku: ['fingertips', -1, -0.05, 239, 67, 139],
  hashirama: ['offer', 1, 0.166, 254, 121, 183],
  hidan: ['rush', -1, -0.27, 379, 155, 201],
  hidari: ['rest', -1, -0.196, 34, 101, 171],
  isshiki: ['composed', 1, 0.158, 202, 79, 165],
  jiraiya: ['offer', -1, -0.209, 294, 135, 210],
  jugo: ['rest', 1, 0.113, 36, 127, 207],
  kaguya: ['float', 1, 0.05, 313, 53, 146],
  kakuzu: ['cross', -1, -0.155, 329, 139, 197],
  kankuro: ['puppet', -1, -0.218, 277, 146, 183],
  karin: ['glasses', -1, -0.079, 646, 89, 134],
  bee: ['box', 1, 0.32, 382, 169, 215],
  kisame: ['seal', -1, -0.243, 304, 139, 202],
  konan: ['salute', -1, -0.131, 313, 86, 149],
  kushina: ['hip', -1, -0.148, 183, 121, 164],
  matsuri: ['chin', 1, 0.16, 474, 78, 143],
  minato: ['explain', 1, 0.192, 211, 149, 183],
  nagato: ['rest', -1, -0.119, 12, 84, 146],
  obito: ['box', 1, 0.244, 356, 165, 194],
  rin: ['fingertips', 1, 0.064, 189, 71, 138],
  shisui: ['seal', 1, 0.209, 337, 159, 182],
  suigetsu: ['rush', -1, -0.235, 248, 147, 189],
  temari: ['hip', 1, 0.196, 159, 137, 186],
  tobirama: ['cross', 1, 0.16, 346, 146, 193],
  toneri: ['float', -1, -0.132, 294, 74, 148],
  yamato: ['seal', 1, 0.194, 333, 138, 178],
  zetsu: ['rest', 1, 0.096, 27, 96, 175],
  asuma: ['chin', 1, 0.19, 487, 144, 191],
  ayame: ['offer', -1, -0.114, 183, 78, 151],
  boruto: ['box', 1, 0.286, 309, 151, 179],
  chocho: ['hip', 1, 0.128, 156, 103, 198],
  daemon: ['rush', -1, -0.317, 262, 149, 189],
  deepa: ['seal', -1, -0.163, 343, 133, 208],
  delta: ['cross', 1, 0.179, 312, 124, 165],
  denki: ['glasses', 1, 0.135, 646, 96, 149],
  guy: ['box', 1, 0.315, 396, 174, 208],
  himawari: ['fingertips', -1, -0.082, 171, 79, 141],
  hiruzen: ['chin', 1, 0.134, 479, 92, 177],
  ino: ['hip', -1, -0.207, 179, 128, 165],
  inojin: ['explain', 1, 0.144, 237, 126, 174],
  itachi: ['seal', 1, 0.174, 304, 108, 166],
  iwabee: ['box', -1, -0.233, 273, 154, 198],
  jigen: ['salute', -1, -0.107, 366, 95, 156],
  jura: ['beckon', 1, 0.152, 296, 106, 168],
  kawaki: ['cross', -1, -0.177, 307, 147, 182],
  koji: ['seal', 1, 0.175, 298, 128, 182],
  konohamaru: ['explain', -1, -0.244, 227, 144, 186],
  kurenai: ['composed', -1, -0.112, 193, 89, 152],
  madara: ['cross', 1, 0.156, 357, 146, 192],
  metal: ['palm', -1, -0.31, 351, 168, 196],
  mitsuki: ['composed', 1, 0.127, 174, 87, 159],
  neji: ['palm', 1, 0.341, 372, 172, 192],
  sai: ['chin', -1, -0.163, 484, 114, 165],
  sarada: ['glasses', 1, 0.169, 638, 119, 164],
  sasori: ['puppet', 1, 0.152, 234, 103, 175],
  shikadai: ['chin', 1, 0.098, 516, 92, 176],
  sumire: ['fingertips', 1, 0.082, 161, 78, 137],
  tenten: ['hip', -1, -0.169, 164, 132, 174],
  victor: ['chin', -1, -0.156, 494, 99, 174],
  // Additional motion and portrait studies follow the V4 sheet order.
  ada: ['hip', 1, 0.172, 172, 107, 141],
  aoba: ['glasses', -1, -0.162, 638, 141, 171],
  atsui: ['rush', -1, -0.316, 311, 175, 203],
  raikage4: ['box', -1, -0.203, 343, 150, 232],
  raikage2: ['cross', 1, 0.171, 329, 134, 224],
  baki: ['rest', -1, -0.181, 31, 126, 186],
  bluebee: ['rush', 1, 0.245, 301, 154, 195],
  cee: ['seal', -1, -0.091, 348, 137, 167],
  chojuro: ['glasses', 1, 0.111, 628, 144, 159],
  choza: ['rush', 1, 0.184, 351, 143, 235],
  darui: ['rest', 1, 0.14, 27, 110, 192],
  dokku: ['offer', -1, -0.127, 175, 89, 203],
  ebizo: ['beckon', 1, 0.091, 343, 53, 148],
  foo: ['seal', -1, -0.181, 346, 131, 167],
  fuguki: ['box', -1, -0.203, 366, 142, 237],
  fuu: ['float', 1, 0.165, 323, 113, 144],
  gakido: ['absorb', -1, -0.14, 351, 116, 235],
  gengetsu: ['cross', -1, -0.176, 324, 132, 183],
  genma: ['rest', -1, -0.138, 18, 123, 172],
  ginkaku: ['box', -1, -0.264, 329, 162, 226],
  gozu: ['rush', 1, 0.34, 304, 147, 188],
  hagoromo: ['float', -1, -0.083, 296, 67, 157],
  hamura: ['palm', -1, -0.237, 342, 118, 177],
  han: ['box', 1, 0.294, 404, 174, 214],
  hana: ['rush', -1, -0.282, 311, 142, 176],
  hanare: ['fingertips', 1, 0.074, 203, 73, 146],
  hanzo: ['seal', -1, -0.198, 322, 145, 216],
  hayate: ['chin', 1, 0.164, 482, 133, 165],
  hizashi: ['palm', -1, -0.29, 344, 171, 189],
  inari: ['cross', -1, -0.131, 291, 91, 146],
  inoichi: ['mind', 1, 0.116, 418, 103, 182],
  isaribi: ['fingertips', -1, -0.146, 241, 81, 143],
  iwashi: ['offer', 1, 0.176, 237, 123, 161],
  izuna: ['rest', -1, -0.22, 25, 147, 188],
  jigokudo: ['cross', 1, 0.188, 337, 119, 189],
  jinin: ['box', -1, -0.254, 369, 161, 207],
  jinpachi: ['rush', 1, 0.298, 318, 155, 206],
  jirobo: ['rush', -1, -0.182, 287, 148, 228],
  kagami: ['seal', 1, 0.147, 354, 149, 181],
  kagura: ['composed', -1, -0.126, 189, 112, 158],
  kakko: ['rush', -1, -0.294, 252, 144, 205],
  kidomaru: ['puppet', -1, -0.21, 286, 122, 199],
  kimimaro: ['beckon', 1, 0.237, 388, 122, 161],
  kin: ['hip', -1, -0.213, 152, 119, 162],
  kinkaku: ['box', 1, 0.231, 366, 153, 212],
  kurotsuchi: ['hip', 1, 0.206, 173, 121, 171],
  kushimaru: ['rest', 1, 0.245, 37, 168, 171],
  mamushi: ['beckon', -1, -0.263, 339, 151, 191],
  mangetsu: ['cross', -1, -0.186, 361, 124, 185],
  mei: ['chin', 1, 0.141, 488, 126, 156],
  meizu: ['rush', -1, -0.346, 291, 145, 187],
  midare: ['composed', 1, 0.162, 216, 122, 179],
  mifune: ['box', -1, -0.22, 303, 137, 209],
  dai: ['box', 1, 0.314, 397, 169, 214],
  miina: ['fingertips', -1, -0.043, 291, 54, 133],
  mirai: ['hip', -1, -0.182, 205, 136, 162],
  misumi: ['glasses', 1, 0.196, 636, 119, 171],
  mito: ['fingertips', 1, 0.071, 187, 89, 144],
  moegi: ['seal', -1, -0.16, 312, 103, 162],
  momoshiki: ['float', -1, -0.127, 292, 69, 168],
  mu: ['cross', 1, 0.074, 317, 98, 157],
  mubi: ['salute', -1, -0.063, 352, 72, 163],
  natsuhi: ['float', -1, -0.151, 289, 121, 171],
  nono: ['glasses', 1, 0.08, 637, 81, 153],
  oboro: ['rush', -1, -0.314, 288, 168, 203],
  onoki: ['absorb', 1, 0.119, 264, 86, 178],
  omoi: ['chin', -1, -0.146, 493, 111, 175],
  pain: ['palm', 1, 0.148, 403, 84, 162],
  pakura: ['seal', -1, -0.198, 348, 101, 157],
  raido: ['cross', -1, -0.145, 328, 146, 192],
  rasa: ['hip', 1, 0.143, 178, 121, 176],
  reto: ['rest', -1, -0.08, 15, 107, 172],
  sakon: ['rush', 1, 0.286, 269, 156, 185],
  sakumo: ['rest', -1, -0.176, 11, 133, 178],
  samui: ['hip', -1, -0.185, 152, 114, 154],
  shibi: ['composed', 1, 0.126, 192, 119, 189],
  shigure: ['explain', 1, 0.247, 371, 127, 182],
  shikaku: ['chin', -1, -0.179, 515, 109, 191],
  shin: ['rest', 1, 0.186, 34, 111, 162],
  shinuchiha: ['puppet', 1, 0.198, 305, 114, 181],
  shinku: ['seal', -1, -0.126, 339, 132, 193],
  shiseru: ['hip', 1, 0.163, 185, 128, 165],
  shizuma: ['beckon', -1, -0.223, 263, 134, 194],
  shurado: ['explain', 1, 0.188, 361, 123, 217],
  sora: ['rush', 1, 0.27, 334, 148, 169],
  sumashi: ['cross', -1, -0.146, 322, 113, 184],
  tatsuma: ['seal', 1, 0.182, 297, 133, 167],
  tayuya: ['music', -1, -0.151, 491, 123, 151],
  toroi: ['cross', 1, 0.166, 337, 144, 205],
  torune: ['box', 1, 0.21, 391, 126, 186],
  udon: ['glasses', -1, -0.058, 633, 83, 145],
  utakata: ['chin', 1, 0.181, 497, 106, 162],
  yagura: ['box', 1, 0.22, 327, 154, 169],
  yahiko: ['explain', 1, 0.145, 274, 144, 184],
  yashamaru: ['offer', -1, -0.132, 199, 118, 156],
  yoroi: ['rush', 1, 0.293, 303, 162, 188],
  yugao: ['rest', -1, -0.186, 37, 142, 154],
  yugito: ['cross', -1, -0.161, 322, 121, 177],
  yurui: ['hip', 1, 0.149, 178, 126, 171],
  yukimaru: ['fingertips', -1, -0.083, 171, 78, 146],
  zabuza: ['rest', -1, -0.251, 29, 152, 199],
  zaku: ['absorb', -1, -0.226, 287, 148, 198],
  zo: ['seal', -1, -0.153, 356, 139, 177],
  zori: ['box', -1, -0.235, 312, 153, 197],
  garo: ['rush', -1, -0.186, 319, 162, 245],
  guren: ['composed', 1, 0.101, 187, 74, 136],
  ryu: ['puppet', -1, -0.162, 268, 112, 177],
  motoi: ['seal', 1, 0.22, 327, 152, 188],
  kurozuka: ['rush', -1, -0.203, 318, 169, 196],
  princesschiyo: ['composed', -1, -0.103, 206, 81, 149],
  ugai: ['offer', 1, 0.12, 231, 102, 172],
  ameyuri: ['hip', 1, 0.219, 213, 148, 161],
  chukichi: ['mind', -1, -0.13, 363, 131, 212],
  doki: ['rush', -1, -0.269, 223, 218, 263],
  ichirouta: ['hip', 1, 0.226, 192, 137, 164],
  ishikawa: ['cross', -1, -0.132, 341, 91, 217],
  kinshiki: ['cross', -1, -0.216, 324, 124, 241],
  koharu: ['composed', 1, 0.123, 189, 67, 146],
  komugi: ['chin', -1, -0.23, 512, 116, 188],
  mizuki: ['beckon', -1, -0.213, 417, 158, 183],
  sabu: ['box', -1, -0.219, 325, 145, 207],
  tomaru: ['explain', 1, 0.19, 217, 98, 133],
  tonbo: ['mind', 1, 0.183, 344, 119, 165],
  torifu: ['box', -1, -0.252, 366, 186, 261],
  roshi: ['box', 1, 0.283, 369, 157, 226],
  bunpuku: ['seal', -1, -0.035, 329, 49, 146],
  tsunami: ['offer', -1, -0.148, 185, 78, 155],
}
export function poise(key) {
  const spec = poses[key]
  if (!spec) return
  const [form, lead, turn, height, forward, width] = spec
  return { form, lead, turn, height: height * 0.001, forward: forward * 0.001, width: width * 0.001 }
}

// Direct the eyes back towards the other person even when the shoulders
// turn aside. A small roll helps the head read as supported by the neck.
export function posture(r, v, phase, glance, lift) {
  const { turn, form, lead } = v.poise
  const key = v.character
  const folded = form === 'cross'
  const shy = form === 'fingertips'
  const ready = form === 'rush' || form === 'box' || key === 'lee'
  const study = form === 'chin' || form === 'glasses'
  const slouch = key === 'shikamaru' || key === 'kakashi'
  const listening = key === 'itachi' || key === 'gaara'
  const shift = Math.sin(phase * 0.59) * 0.024
  // The head moves first. The ribcage then follows part of the look,
  // counterbalancing the raised arm without moving either planted foot.
  const wind = lead * lift * (ready ? 0.14 : study ? -0.091 : 0.062)
  r.chest.rotation.y += turn + wind
  r.chest.rotation.z += shift - turn * 0.126 + lead * (slouch ? 0.082 : 0.034) * (1 - lift)
  r.chest.rotation.x += folded ? 0.048 : slouch ? -0.063 : ready ? -0.045 - 0.061 * lift : 0
  r.head.rotation.y += -0.83 * turn - 0.71 * wind + lead * glance * (shy ? -0.17 : study ? -0.22 : 0.23)
  r.head.rotation.z += turn * 0.19 - shift + lead * (study ? 0.084 * glance : -0.035 * lift)
  if (shy) r.head.rotation.x -= 0.115 * glance
  else if (slouch) r.head.rotation.x += 0.13 * glance + 0.039
  else if (listening) r.head.rotation.x -= 0.098 + 0.067 * glance
  else if (folded) r.head.rotation.x += 0.066 - 0.068 * glance
  else if (ready) r.head.rotation.x += 0.049 - 0.054 * glance
}

export function hands(v, s, goal, pole, dir, normal, drift, breath, lift, beat) {
  const { form, lead, height: h } = v.poise
  const front = s === lead
  const extra = v.waist - 0.15
  const loose = ['bell', 'wide', 'cloak'].includes(v.sleeves)
  const room = (loose ? 0.049 : 0) + extra
  const reach = 0.234 + extra + (loose ? 0.083 : 0)
  const r = drift * (front ? 1 : -1)
  let open = 0.06,
    curl = 0.096
  goal.set(s * (reach + 0.012 + r * 0.5), -0.048 + (front ? 0.014 : 0), -0.073 - r - (front ? 0.037 : 0))
  pole.set(s * 0.41, -0.49, 0.29)
  normal.set(-s, 0.06, 0.25)
  dir.set(s * 0.017, -1, -0.32)
  switch (form) {
    case 'cross': {
      const z = v.jacket === 'plate' ? 0.256 : 0.204 + room * 0.84
      goal.set(-s * (front ? 0.091 : 0.081), h - (front ? 0 : 0.113), -z - (front ? 0.013 : -0.012))
      pole.set(s * 0.76, -0.44, -0.177)
      dir.set(-s, front ? 0.28 : 0.49, front ? 0.46 : 0.57)
      normal.set(s * 0.18, front ? -0.52 : 0.54, 0.9)
      open = front ? 0.45 : 0.31
      curl = 0
      break
    }
    // Both hands face out to receive chakra. Zaku keeps the ports visible
    // while Ōnoki holds the space between his hands for a dust release.
    case 'absorb': {
      const collecting = v.character === 'onoki'
      goal.set(s * (collecting ? 0.139 : 0.223), h + r * 0.35, -reach - (collecting ? 0.072 : 0.189))
      pole.set(0.63 * s, -0.59, 0.08)
      dir.set(-s * 0.143, 0.92, -0.17)
      normal.set(collecting ? -s : -0.18 * s, -0.16, collecting ? -0.16 : -0.98)
      open = 0.94
      curl = 0.01
      break
    }
    case 'mind':
      goal.set(0.082 * s, h + (front ? 0.065 : -0.023), -reach - 0.046)
      pole.set(0.57 * s, -0.68, -0.08)
      dir.set(-0.33 * s, 0.87, -0.22)
      normal.set(-0.31 * s, 0.17, 0.87)
      open = 0.69
      curl = 0.06
      break
    case 'music':
      goal.set(s * (front ? 0.042 : 0.232), h + (front ? 0.036 : -0.048), -reach + 0.017)
      pole.set(0.67 * s, -0.43, 0.11)
      dir.set(-s * 0.14, 0.96, 0.08)
      normal.set(-s * 0.73, -0.19, front ? 0.36 : -0.42)
      open = 0.23
      curl = 0.34
      break
    case 'salute':
      goal.set(s * (loose ? 0.067 : 0.064), h + s * 0.009, -0.247 - room)
      pole.set(s * 0.73, -0.51, -0.14)
      normal.set(-s, 0.01, 0.054)
      dir.set(-s * 0.155, 1, -0.074)
      curl = 1
      open = 0
      break
    case 'fingertips': {
      const high = v.character === 'hinata'
      goal.set(s * (high ? 0.132 : 0.139), h + s * (high ? 0.005 : 0.019), -0.211 - room * 0.55)
      pole.set(s * 0.41, -0.61, 0.14)
      dir.set(-s, high ? 0.62 : 0.162, high ? -0.146 : 0.142)
      normal.set(-s * 0.16, -0.6, 0.68)
      open = high ? 0.33 : 0.153
      curl = high ? 0.07 : 0.2
      break
    }
    case 'palm':
      goal.set(s * (front ? 0.169 : 0.172), front ? h : 0.189, front ? -0.494 : -0.211 - room)
      pole.set(0.57 * s, -0.62, front ? 0.01 : 0.43)
      dir.set(-s * 0.083, front ? 0.897 : 0.35, front ? -0.45 : -1)
      normal.set(front ? -0.47 * s : -0.72 * s, front ? -0.43 : 0.65, front ? -0.88 : 0.14)
      open = front ? 1 : v.character === 'neji' || v.character === 'hizashi' ? 0.81 : 0
      curl = front || v.character === 'neji' || v.character === 'hizashi' ? 0 : 0.97
      break
    case 'box':
    case 'rush': {
      const low = form === 'rush'
      const draw = ['guy', 'bee', 'dai', 'raikage4', 'raikage2'].includes(v.character)
      goal.set(
        s * (front ? (low ? 0.178 : 0.119) : draw ? 0.145 : 0.201),
        front ? h : draw ? 0.265 : 0.156,
        front ? (low ? -0.456 : -0.349) : -0.248 - room,
      )
      pole.set(s * 0.52, -0.65, front ? 0.04 : 0.29)
      normal.set(-s, 0.26, 0.13)
      dir.set(-s * (front ? 0.109 : 0.434), front ? 0.694 : 0.34, front ? -0.61 : -1)
      open = 0
      curl = low ? 0.63 : 1
      break
    }
    case 'seal':
      if (front) {
        goal.set(s * 0.042, h, -0.229 - room)
        dir.set(-s * 0.105, 1, 0.05)
        normal.set(-s, 0.02, 0.28)
        pole.set(s * 0.59, -0.67, -0.05)
        curl = 1
        open = 0
      }
      break
    case 'hip':
      if (front) {
        goal.set(s * (v.waist + 0.044), h, -0.053 - room)
        pole.set(s * 0.77, -0.44, 0.36)
        dir.set(-s * 0.42, -0.57, -0.66)
        normal.set(-s, -0.05, 0.48)
        open = 0.32
        curl = 0
      }
      break
    case 'composed':
      if (front) {
        goal.set(s * 0.039, h, -0.178 - room)
        dir.set(-s, -0.481, 0.24)
        normal.set(0, -0.8, 0.66)
        open = 0.21
      }
      break
    case 'float':
    case 'puppet':
      goal.set(s * (front ? 0.248 : 0.303), h + (front ? 0.025 : -0.078) + r, -0.294 - (front ? 0.074 : 0))
      pole.set(s * 0.54, -0.58, 0.22)
      if (form === 'puppet') {
        dir.set(-0.27 * s, -0.49 + 0.18 * breath, -1)
        normal.set(0.02, -1, 0.37)
        open = 0.28
        curl = 0.14
      } else {
        dir.set(0.28 * s, 0.44, -0.72)
        normal.set(-0.42 * s, 0.92, 0.4)
        open = 0.69
        curl = 0
      }
      break
    case 'chin':
    case 'glasses':
      if (front) {
        const specs = form === 'glasses'
        const mask = v.character === 'kakashi'
        goal.set(
          s * (specs ? 0.15 : mask ? 0.104 : 0.083),
          h + (specs ? 0.022 * beat : mask ? 0.064 - 0.025 * beat : 0),
          -(specs ? 0.161 : mask ? 0.172 : 0.192) - extra * 0.44,
        )
        pole.set(s * 0.62, -0.51, -0.14)
        dir.set(-s * (specs ? 0.69 : 0.64), specs ? 0.686 : 0.798, 0.23)
        normal.set(-s, 0.05, 0.79)
        open = specs ? 0.26 : 0.03
        curl = specs ? 0.02 : mask ? 0.27 : 0.14
      } else if (v.character === 'shikamaru') {
        // Catch the thinking arm just below the elbow.
        goal.set(-0.034 + 0.157 * lift, 0.104 + 0.127 * lift, -0.216 - 0.041 * lift)
        dir.set(1, 0.29, 0.16)
        normal.set(0.02, 0.72, 0.61)
        open = 0.22
      }
      break
    case 'offer':
    case 'explain':
    case 'beckon':
      if (front) {
        goal.set(s * (form === 'beckon' ? 0.224 : 0.256) + r, h + r, -0.306 - room)
        pole.set(s * 0.49, -0.53, 0.39)
        dir.set(-s * 0.086, form === 'offer' ? 0.15 : 0.52, -1)
        normal.set(-s * 0.42, 1, 0.49)
        open = form === 'beckon' ? 0.14 : 0.516
        curl = 0
      }
      break
  }
  // Relax to a contact point on the hip, sash or opposite sleeve between
  // gestures. Keep the elbow behind the wrist when a hand swings down.
  if (form === 'cross') {
    goal.y += 0.021 * lift
    goal.x -= s * (front ? 0.024 : 0.01) * lift
    goal.z -= 0.015 * beat
    curl += front ? 0.24 * beat : 0
    return [open, curl]
  }
  if (form === 'fingertips') {
    const timid = v.character === 'hinata'
    goal.y += (timid ? 0.106 : 0.056) * lift - 0.06
    goal.x += s * ((timid ? 0.026 : 0.014) * (1 - lift) - 0.012 * beat)
    goal.z -= 0.023 * lift
    dir.y += 0.21 * lift - 0.31
    return [open + 0.18 * beat, curl]
  }
  if (form === 'hip' || form === 'rest' || form === 'composed') {
    if (front) {
      goal.y += 0.031 * lift
      goal.z -= 0.029 * beat
      curl += 0.18 * beat
    }
    return [open, curl]
  }
  if (front && v.character === 'guy') {
    goal.set(0.164, h + 0.081 + 0.037 * beat, -0.259)
    dir.set(-0.27, 0.94, -0.23)
  }
  if (!front && ['chin', 'glasses', 'offer', 'explain', 'beckon', 'seal'].includes(form))
    return [open, curl]

  const key = v.character
  const lee = key === 'lee'
  if (lee) {
    if (front) {
      goal.set(-0.177, h + 0.043 * beat, -0.469 + 0.059 * beat)
      normal.set(0.84, 0.13, 0.51)
      dir.set(0.08, 0.85, -0.53 + 0.44 * beat)
      open = 0.94 - 0.57 * beat
      curl = 0.28 * beat
    } else curl = 1
  }
  const action = front ? lift : lift * (0.85 + 0.15 * beat)
  const rest = 1 - action
  const arc = 4 * action * rest
  const hip = (key === 'guy' || lee) && !front
  const chin = form === 'chin'
  const fist = form === 'box' || form === 'rush' || lee
  const tucked = chin || (form === 'seal' && key === 'itachi')
  const sash =
    tucked || form === 'salute' || form === 'mind' || form === 'music' ||
    (!front && (form === 'palm' || form === 'absorb'))
  const x = hip ? 0.233 : tucked ? -0.032 : sash ? 0.105 : reach + (front ? 0.028 : 0.006)
  const y = hip ? 0.131 : tucked ? (chin ? 0.212 : 0.314) : sash ? 0.155 : front ? -0.025 : -0.055
  const z = hip ? -0.117 : sash ? -0.207 - room : front ? -0.146 : -0.047
  goal.x += (s * x - goal.x) * rest
  goal.y += (y + r - goal.y) * rest
  goal.z += (z - goal.z) * rest - (hip ? 0.041 : sash ? 0.093 : 0.133) * arc
  pole.x += (s * (hip ? 0.81 : 0.4) - pole.x) * rest
  pole.y += (-0.59 - pole.y) * rest
  pole.z += ((hip ? 0.47 : 0.31) - pole.z) * rest
  dir.x += (-s * (sash ? 0.94 : 0.14) - dir.x) * rest
  dir.y += ((tucked ? 0.17 : sash ? -0.25 : -0.91) - dir.y) * rest
  dir.z += ((sash ? 0.14 : -0.42) - dir.z) * rest - arc * 0.82
  normal.x += (-s * (sash ? 0.12 : 1) - normal.x) * rest
  normal.y += ((sash ? -0.39 : 0.06) - normal.y) * rest
  normal.z += ((sash ? 1 : 0.19) - normal.z) * rest
  open *= action
  curl = curl * action + (fist ? 0.67 : 0.049) * rest
  return [open, curl]
}
