// Le conseil ne s'ouvre pas quand la dernière cloche se tait, mais quand les cinq villes ont fini leur histoire.
// Une cloche se tait parfois plusieurs scènes, ou une quête entière, avant la fin de sa ville.
const fins = { suna: 'suna.eau', iwa: 'iwa.montagne', kumo: 'kumo.cloche', kiri: 'kiri.debarquer', ame: 'ame.trois-sacs' }
export const villesFinies = { all: Object.values(fins).map((done) => ({ done })) }
// Le dernier examen de maître est passé, la chaise du conseil est prête, et il reste quelqu'un à voir ailleurs.
export const enTournee = { all: [{ done: 'coeur.trois' }, { not: villesFinies }] }

const sonne = (ville) => ({ not: 'cloche.' + ville })
const reste = (ville) => ({ all: [{ flag: 'cloche.' + ville }, { not: { done: fins[ville] } }] })
// Une ligne par ville inachevée : la cloche sonne encore, ou quelqu'un attend le héros pour finir.
export const tournee = [
  ['kaede', 'Une cloche sonne encore, dans la ville de verre. Voyage à l’ombre, et bois avant d’avoir soif.', { if: sonne('suna') }],
  ['kaede', 'Une cloche sonne encore, dans la ville de pierre. Prends tes grosses chaussettes. Pas les trouées.', { if: sonne('iwa') }],
  ['kaede', 'Une cloche sonne encore, tout en haut, dans la ville des cimes. Respire avant de monter. Pas après.', { if: sonne('kumo') }],
  ['kaede', 'Une cloche sonne encore, au port de brume. Là-bas, on se perd en regardant ses pieds. Regarde les lanternes.', { if: sonne('kiri') }],
  ['kaede', 'Une cloche sonne encore, dans la ville de pluie. Prends un parapluie. Et prends ton temps.', { if: sonne('ame') }],
  ['kaede', 'La ville de verre a écrit. Neri n’a pas fini avec toi. Elle a souligné « fini » deux fois.', { mood: 'ruse', if: reste('suna') }],
  ['kaede', 'La ville de pierre a écrit. Leur conseil s’est assis dehors, et il t’attend pour décider. Dehors, à leur âge.', { mood: 'doute', if: reste('iwa') }],
  ['kaede', 'La ville des cimes a écrit. Tsubame te demande devant le grand Tableau. Elle dit que ce sera court. Sena a barré « court ».', { mood: 'ruse', if: reste('kumo') }],
  ['kaede', 'Le port de brume a écrit. La passerelle est ouverte et personne n’ose descendre. C’est signé Nao. J’ai relu la signature quatre fois.', { mood: 'peine', if: reste('kiri') }],
  ['kaede', 'La ville de pluie a écrit. Daigen te garde une place au sec, à la grande halle. Il dit que tu n’as pas fini, là-bas.', { mood: 'peine', if: reste('ame') }],
]
