import ame from './ame.js'
import kumo from './kumo.js'
import suna from './suna.js'

// One story per quest, chosen by what the player comes to fetch. Any other
// target gets the usual night.
export const affaires = {
  'le contrat du vingtième puits': suna,
  'le sous-main de la copiste': ame,
  'le dossier du col': kumo,
}
