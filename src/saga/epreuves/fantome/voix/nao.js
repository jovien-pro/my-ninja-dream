import nihai from './nihai.js'

// Nihai again, in the room of Nao: the partition is the one Mio plays against.
export default {
  ...nihai,
  pieces: {
    ...nihai.pieces,
    partition: ['La petite Mio joue aux osselets contre ce mur. Elle perd. Contre un mur.', ['Je frappe dessus tous les matins. Pour réveiller la cloison. Elle a le sommeil lourd.', 'doute']],
  },
}
