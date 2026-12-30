// Where the thirty-nine rounds of ten are tied, and ours. The white rings are laid
// on the grass while the names are being run after; people come and take them
// at night. The middle alley stays free: something has to be seen coming down it.
export const RAYON = 2.1
export const NOTRE = { x: 0, z: 45.6 }
const parvis = [73, 66.5, 60, 53.6].flatMap((z) => [-4.7, 4.7, -11.2, 10.9].map((x) => ({ x, z })))
const pre = [94, 87, 80].flatMap((z) => [-4.7, 4.7, -11.4, 11.4, -18.2, 18.2, -25, 25].map((x) => ({ x, z })))
// From the road up to the stairs: that is the order in which they are laid. One is
// missing, out there on the east side. Nobody will say so, except Kaede.
// Three more would climb the foot of a cliff: they are tied a little further out.
const AILLEURS = { '25,80': [31.8, 88.4], '18.2,80': [17.3, 81], '-11.2,60': [-10.5, 60.1] }
export const RONDES = [...pre, ...parvis].filter((r) => !(r.x === 25 && r.z === 94)).map((r) => { const q = AILLEURS[r.x + ',' + r.z]; return q ? { x: q[0], z: q[1] } : r })
