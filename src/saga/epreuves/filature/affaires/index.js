import nao from './nao.js'
import takeru from './takeru.js'
import panier from './panier.js'
import cuisine from './cuisine.js'
import nobu from './nobu.js'
import kanbei from './kanbei.js'

// One story per quest, chosen by the person who is followed. Each brings:
//   suspect  the name shown while nobody is supposed to know who it is (optional)
//   roles    { role: 'id of the book' } or { role: { name, body, short } }
//   habits   what he drops and what he cannot help doing, if the story needs it
//   props    what is drawn, see `usual` in plateau.js
//   texts    (facts) => the lines, on top of the default ones in texte.js
// Whatever the quest itself passes (roles, texts, props) wins over all this.
export const affaires = { nao, takeru, 'ame.panier': panier, 'kiri.cuisine': cuisine, 'kumo.nobu': nobu, kanbei }
