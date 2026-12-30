// Gameplay variations are applied before deriving range, volley and guard
// descriptions. The rival and the active character share these exact casts.
export function tuneV4(a) {
  const { key, label, style, kind } = a
  switch (key) {
    case 'darui':
      if (label.includes('laser circus')) {
        a.count = 5
        a.pattern = 'arc'
        a.color = 0x5bcfff
      } else if (label.includes('noire')) {
        a.color = 0x7562c4
        a.panther = a.totem = label.includes('panthere')
        if (kind === 'volley') {
          a.count = 2
          a.pattern = 'pair'
        }
      }
      break
    case 'kimimaro':
      if (style === 'steel' || style === 'earth') a.color = 0xffedd7
      if (label.includes('phalanges')) {
        a.count = 10
        a.pattern = 'drill'
        a.power *= 0.54
        a.radius *= 0.64
        a.size *= 0.68
      }
      break
    case 'onoki':
    case 'mu':
      if (label.includes('jinton')) {
        a.dust = true
        a.color = 0xd4faff
      }
      break
    case 'motoi':
      if (kind === 'bind') a.silk = true
      break
    case 'ameyuri':
      if (kind === 'volley') {
        a.count = 2
        a.pattern = 'pair'
      }
      break
    case 'kinshiki':
      if (style === 'steel') {
        a.color = 0xff375b
        if (kind === 'volley') {
          a.count = 5
          a.pattern = 'arc'
        }
      }
      break
    case 'sabu':
      if (style === 'mind') a.sound = true
      break
    case 'gyuki':
      if (label.includes('encre')) a.color = 0x382646
      if (label.includes('tourbillons')) {
        a.color = 0xa653ce
        a.sound = true
      }
      break
    case 'isobu':
      if (label.includes('corail')) a.color = 0xff7861
      if (label.includes('brume')) a.color = 0x82d9e3
      if (kind === 'clone') a.copies = 3
      break
    case 'gamatatsu':
      if (label.includes('huile')) a.color = 0xfda934
      break
    case 'ibuse':
      if (style === 'poison') a.color = 0xae50d3
      break
    case 'kyodaigumo':
      if (style === 'insect' && (kind === 'field' || kind === 'bind')) a.silk = true
      break
    case 'kidomaru':
      if (style === 'steel') {
        a.color = 0xffbc2c
        if (kind === 'shot') {
          a.speed = 76
          a.arrow = true
        }
      }
      if (style === 'insect' && (kind === 'field' || kind === 'bind')) a.silk = true
      break
    case 'kushimaru':
      if (kind === 'bind') a.silk = true
      break
    case 'utakata':
      if (label.includes('bulle')) {
        a.color = 0x73ecff
        a.soap = true
        if (a.speed) a.speed = 29
      }
      break
    case 'yurui':
      if (style === 'water') {
        a.soap = true
        a.color = 0xff93ad
      }
      break
    case 'guren':
      if (style === 'ice' || label.includes('shoton')) {
        a.color = 0xff549e
        a.crystal = true
        a.reflect = kind === 'guard' && label.includes('miroir')
      }
      break
    case 'yagura':
      if (kind === 'guard' && label.includes('miroir')) a.reflect = true
      break
    case 'momoshiki':
      if (label.includes('pourpre')) a.color = 0xea4aff
      if (label.includes('takamimusubinokami')) a.reflect = true
      if (label.includes('faisan') || label.includes('orque')) a.totem = true
      break
    case 'ada':
      a.color = 0x95e5f9
      break
    case 'tayuya':
      if (label.includes('flute')) {
        a.color = 0xfb7fcf
        a.sound = true
      }
      break
    case 'zaku':
      if (label.includes('ondes')) {
        a.color = 0xc4e4ff
        a.sound = true
      }
      break
    case 'pain':
      if (style === 'eye') a.color = 0xba9dff
      if (style === 'earth') a.pull = true
      break
    case 'rasa':
      if (style === 'sand') a.color = 0xffc530
      break
    case 'ryu':
      if (style === 'sand') a.color = 0x555375
      break
    case 'shigure':
    case 'fuguki':
      if (label.includes('mille aiguilles')) {
        a.pattern = 'arc'
        a.count = 7
        a.power *= 0.84
      }
      break
    case 'matatabi':
    case 'yugito':
      if (style === 'fire') a.color = 0x34a7ff
      break
    case 'shizuma':
      if (label.includes('brume rouge')) a.color = 0xdd353c
      break
    case 'aoda':
      if (kind === 'rush') a.totem = true
      break
  }
}
