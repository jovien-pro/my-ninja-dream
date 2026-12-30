// Une conversation de rue. `fois` : des réactions dites une seule fois, dès que leur condition passe.
// `tours` : des répliques qui se relaient, pour qu'on n'entende jamais deux fois la même de suite.
// Une entrée est une liste de répliques, ou un nœud complet ({ say, pick }) avec ses `suites`.
export function rue(id, who, tours, fois = []) {
  const fait = 'rue.' + id, nodes = {}, start = []
  const poser = (key, entree, effet) => {
    const { suites = {}, ...node } = Array.isArray(entree) ? { say: entree } : entree
    nodes[key] = { ...node, do: [effet, ...[].concat(node.do || [])] }
    Object.assign(nodes, suites)
  }
  fois.forEach(([si, entree], i) => {
    start.push({ if: { all: [si, { not: fait + '.' + i }] }, to: 'fois' + i })
    poser('fois' + i, entree, { set: fait + '.' + i })
  })
  tours.forEach((entree, i) => {
    if (i) start.push({ if: { is: [fait, i] }, to: 'tour' + i })
    poser('tour' + i, entree, { set: [fait, (i + 1) % tours.length] })
  })
  return { [id]: { who, start: [...start, 'tour0'], nodes } }
}
