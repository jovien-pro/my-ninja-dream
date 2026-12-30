import { tabouret } from '../modeles/tabouret.js'
import { cris } from '../textes/genin.js'

// The seat of the front row. When signing up, the hero said who would come and
// watch; Isao wrote it down, and kept the place. Flag 'porte.banc': nao, kaede or
// personne. Without it there is no stool, and nobody mentions one.
export const siege = { x: 6.5, z: 118, yaw: Math.PI / 2 + 0.25 }
const noms = { nao: 'NAO', kaede: 'KAEDE', personne: 'PERSONNE' }
// Where Kaede stands. She never sits, whatever the paper says.
const debout = { nao: { x: -7, z: 117.6 }, kaede: { x: 6.75, z: 116.75 }, personne: { x: 9, z: 115.9 } }
const mio = { x: 8.2, z: 115.3 }

export const banc = (st) => (noms[st.fait('porte.banc')] ? st.fait('porte.banc') : null)
export function place(st, but) {
  const qui = banc(st), textes = cris.duel.place[qui] || null, book = st.ctx.book?.people || {}
  const objet = qui ? tabouret(st.root, st.mat, { ...siege, y: st.floor(siege.x, siege.z, 0.6), nom: noms[qui] }) : null
  if (qui) st.ctx.solids?.([{ x: siege.x, z: siege.z, w: 0.42, d: 0.42, h: 0.45, a: 0 }])
  const pose = (id, q, attitude) => (book[id] ? st.acteur(id, { ...q, yaw: Math.atan2(q.x - but.x, q.z - but.z), attitude }).face(but) : null)
  const kaede = pose('kaede', debout[qui || 'nao'], 'bras'), petite = qui === 'personne' ? pose('mio', mio, 'leve') : null
  return { qui, textes, kaede, petite, clear() { objet?.dispose() } }
}
