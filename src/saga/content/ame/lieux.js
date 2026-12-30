// Les lieux du paquet, vérifiés un par un : hors des murs, hors des canaux, et à plus
// de 3 m des rencontres déjà placées dans la ville.
const at = (ward, ahead, side, name, more) => ({ site: 'ame', ward, ahead, side, name, ...more })

export const L = {
  // Les docks : on arrive par là, et Kôsei et Sanae y habitent.
  arrivee: at('crane', -21, 0, 'Passerelle d’arrivée', { r: 5 }),
  mouchoirs: at('crane', -13, 4, 'Étal aux mouchoirs'),
  barques: at('crane', -2, 34, 'Ponton des barques'),
  // À l'écart de Nagi, qui vit au ponton : ce qui se dit là ne la regarde pas.
  large: at('crane', -2, 40, 'Bout du ponton'),
  quai: at('crane', -2, -28, 'Quai des Baleines'),
  atelier: at('crane', -2, -33, 'Atelier des parapluies'),
  seuil: at('crane', -3, -39, 'Maison au quatrième crochet'),
  chambre: at('crane', 1, -36, 'Chambre du fond'),
  table: at('crane', -5, -34, 'Table de la cuisine'),
  grue: at('crane', 2, -3, 'Pied de la grue'),
  // Les halles : la vie du jour.
  halles: at('bazaar', -4, 0, 'Grande halle'),
  casiers: at('bazaar', -2, 19, 'Mur des casiers'),
  cantine: at('bazaar', -2, -24, 'Cantine des équipes'),
  ecole: at('bazaar', -2, 34, 'Préau de l’école'),
  ecritoire: at('bazaar', -17, 4, 'Table de l’écrivaine'),
  panneau: at('bazaar', -11, -4, 'Panneau des horaires'),
  fontaine: at('bazaar', -2, -36, 'Fontaine à trois becs'),
  // Le même bassin, hors de portée d'oreille de Hibari.
  bassin: at('bazaar', -2, -29.5, 'Fontaine à trois becs'),
  // Le réservoir : la cloche est dessous.
  parapet: at('center', -24, 0, 'Parapet du réservoir', { r: 4 }),
  margelle: at('center', -20, 14, 'Margelle est'),
  echelle: at('center', -16, -10, 'Échelle des plongeurs'),
  escalier: at('center', -14, -6, 'Escalier noyé'),
  fond: at('center', -12, 2, 'Fond du réservoir'),
  cloche: at('center', -7, 5, 'Sous la cloche', { r: 5 }),
  // Les duels demandent six mètres de sol libre tout autour, sinon les murs cachent les zones rouges.
  duelCloche: at('center', -8.4, 0, 'Sous la cloche', { r: 5 }),
  // Les pompes : le domaine de Hisa.
  pompes: at('cistern', -7, 0, 'Banc des diapasons'),
  manometre: at('cistern', -2, 16, 'Grand manomètre'),
  collecteur: at('cistern', -2, -26, 'Collecteur sud'),
  cabane: at('cistern', -2, 32, 'Cabane de Hisa'),
  sceaux: at('cistern', -13, 3, 'Plaque des pompes'),
  // Les cheminées : le métal et la chaleur.
  forge: at('forge', -7, 1, 'Forge aux clochettes'),
  clochettes: at('forge', -2, 18, 'Mur des clochettes'),
  chaudiere: at('forge', -2, -25, 'Chaudière tiède'),
  ferraille: at('forge', -2, 35, 'Cour à ferraille'),
  duelFerraille: at('forge', 2, 33, 'Cour à ferraille', { r: 5 }),
  kiosque: at('forge', -13, 2, 'Kiosque de tôle'),
  // La tour : les papiers et les objets perdus.
  guet: at('spire', -8, 0, 'Pied de la tour'),
  archives: at('spire', -2, 22, 'Porte des archives'),
  duelArchives: at('spire', 0, 30, 'Sortie des archives'),
  copies: at('spire', 2, -4, 'Salle des copies'),
  trouves: at('spire', -2, -24, 'Grenier des objets trouvés'),
  gouttiere: at('spire', -2, -36, 'Longue gouttière'),
  // Les écluses : l’eau et l’autorité.
  ecluses: at('shrine', -8, 0, 'Bureau des écluses'),
  ronde: at('shrine', -2, 24, 'Chemin de ronde'),
  vanne: at('shrine', -2, -24, 'Grande vanne'),
  duelVanne: at('shrine', -3.5, -24.3, 'Grande vanne'),
  digue: at('shrine', -2, 36, 'Bout de la digue'),
  puisard: at('shrine', -18, 1, 'Marches du puisard'),
}
