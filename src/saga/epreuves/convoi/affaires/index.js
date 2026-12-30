import archives from './archives.js'
import loutre from './loutre.js'
import marins from './marins.js'
import meubles from './meubles.js'
import verre from './verre.js'
import vivres from './vivres.js'

// One story per quest, chosen by what the cart carries. Any other cargo gets
// the usual one.
export const affaires = {
  'vingt-cinq marins': marins,
  'les vivres du large': vivres,
  'les archives du relais': archives,
  'les meubles du Quartier Neuf, une grand-mère et six poules': meubles,
  'Les familles du bois et l’équipe Loutre': loutre,
  'neuf creusets, douze cannes et un four qui fume': verre,
}
