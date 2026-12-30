// Who is who, how they run, and who ends up tied to whom.
export const E = (n) => 'examen.' + n
export const noms = ['takeru', 'setsu', 'yuzu', 'gonta', 'jubei', 'nene', 'ritsu']
export const sept = noms.map(E)
export const allure = {
  takeru: { pied: 8.8, bond: 12, retard: 1.1, humeur: 'ruse', repos: 'hanches' },
  setsu: { pied: 7.6, bond: 12, retard: 2, humeur: 'calme', repos: 'bras' },
  yuzu: { pied: 8.6, bond: 10.5, retard: 1.4, humeur: 'calme', repos: 'compte' },
  gonta: { pied: 5.9, bond: 9.8, retard: 1.8, humeur: 'peur', repos: 'tient' },
  jubei: { pied: 5.6, bond: 9.8, retard: 0.2, humeur: 'ruse', repos: 'essouffle' },
  nene: { pied: 8.2, bond: 11.5, retard: 1.3, humeur: 'doute', repos: 'accroupi' },
  ritsu: { pied: 7.2, bond: 10.5, retard: 1.6, humeur: 'calme', repos: null },
}
// The three other ropes, once the hero's partner is known.
const cordees = {
  takeru: [['setsu', 'gonta'], ['yuzu', 'jubei'], ['nene', 'ritsu']],
  setsu: [['takeru', 'gonta'], ['yuzu', 'jubei'], ['nene', 'ritsu']],
  yuzu: [['takeru', 'setsu'], ['gonta', 'jubei'], ['nene', 'ritsu']],
  gonta: [['takeru', 'setsu'], ['yuzu', 'jubei'], ['nene', 'ritsu']],
  jubei: [['takeru', 'setsu'], ['yuzu', 'gonta'], ['nene', 'ritsu']],
  nene: [['takeru', 'setsu'], ['yuzu', 'gonta'], ['jubei', 'ritsu']],
  ritsu: [['takeru', 'setsu'], ['yuzu', 'gonta'], ['nene', 'jubei']],
}
export const paires = (nom) => cordees[nom] || cordees.takeru
// Places at the foot of the tower, a loose half circle facing Isao.
export const depart = [
  { x: -4.2, z: -27.4 }, { x: 4.6, z: -26.2 }, { x: 0.4, z: -27.9 }, { x: -2.2, z: -24.6 }, { x: -5.6, z: -25.1 }, { x: 2.7, z: -23.9 }, { x: 5.9, z: -28.3 },
]
