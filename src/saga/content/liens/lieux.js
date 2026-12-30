// Points vérifiés : hors des murs et à plus de 3 m des rencontres déjà placées.
const at = (site, ward, ahead, side, name, more) => ({ site, ward, ahead, side, name, ...more })
const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })

export const V = {
  relais: village(3.4, 96, 'Relais des courriers'),
  comptoir: village(-3.6, 100, 'Comptoir du relais'),
  cour: village(-3.6, 88, 'Cour du relais'),
  table: village(3.6, 88, 'Grande table du relais'),
  reserve: village(3.8, 104, 'Réserve aux sacs'),
  porte: village(-3.5, 127, 'Porte du village'),
  // Sous l'arche, loin de l'attelage de Rokuro.
  arche: village(0, 136, 'Porte du village'),
  route: village(0, 150, 'Route du sud', { r: 5 }),
  borne: village(3, 166, 'Vieille borne'),
  abri: village(-4, 118, 'Abri des bâches'),
  pont: village(0, 44, 'Grand pont', { r: 5 }),
  rambarde: village(-3.8, 50, 'Rambarde du pont'),
  // Au milieu du pont, au-dessus de l'eau. La première est dans la rue, contre la guérite de Heita.
  milieu: village(-2.4, 24, 'Rambarde du pont'),
  rue: village(3.9, 24, 'Rue commerçante'),
  ruelle: village(-4, 4, 'Ruelle des seaux'),
  tour: village(6.5, -19, 'Place de la tour'),
  bains: at('konoha', 'bath', -9, 0, 'Bains publics'),
  banc: at('konoha', 'bath', -2, 24, 'Banc des bains'),
  cordonnerie: at('konoha', 'bath', -2, -24, 'Cordonnerie de Wakana'),
  infirmerie: at('konoha', 'hospital', -6, 3, 'Entrée des soins'),
  lingerie: at('konoha', 'hospital', -2, 25, 'Lingerie des soigneurs'),
  jardin: at('konoha', 'hospital', -2, -25, 'Jardin des simples'),
  preau: at('konoha', 'school', -6, 3, 'Préau de l’école'),
  mur: at('konoha', 'school', -2, -25, 'Mur aux graffitis'),
  gradins: at('konoha', 'arena', -2, 24, 'Derniers gradins'),
  piste: at('konoha', 'arena', -2, -25, 'Piste d’échauffement'),
  bosquet: at('konoha', 'shrine', -2, 25, 'Bosquet aux lanternes'),
}
export const S = {
  atelier: at('suna', 'bazaar', -5, 0, 'Four de Neri'),
  rebut: at('suna', 'bazaar', -2, 28, 'Tas de verre cassé'),
  sable: at('suna', 'cistern', -8, 3, 'Banc de sable blanc'),
  vent: at('suna', 'mill', -6, 0, 'Terrasse au vent'),
  etal: at('suna', 'bazaar', -2, -26, 'Étal des verriers'),
}
export const I = {
  atelier: at('iwa', 'artisan', -6, 0, 'Atelier de Dôgo'),
  file: at('iwa', 'artisan', -2, 20, 'File d’attente'),
  paroi: at('iwa', 'gate', -6, 1, 'Paroi des essais'),
  source: at('iwa', 'bazaar', -6, 5, 'Source froide'),
  banc: at('iwa', 'artisan', -2, -25, 'Banc de granit'),
}
export const K = {
  bas: at('kumo', 'sky', -20, 0, 'Pied de la tour', { n: 1 }),
  palier1: at('kumo', 'sky', -10, 0, 'Premier palier', { n: 1 }),
  palier2: at('kumo', 'sky', -6, 0, 'Deuxième palier', { n: 1 }),
  palier3: at('kumo', 'sky', -2, 0, 'Troisième palier', { n: 1 }),
  haut: at('kumo', 'sky', 2, 1, 'Dernière marche', { n: 1 }),
  balcon: at('kumo', 'sky', -6, 1, 'Balcon des nuages', { n: 0 }),
  ecole: at('kumo', 'school', -6, 0, 'Cour des petits'),
}
