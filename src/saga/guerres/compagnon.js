// A person of the story who walks through a war: Takeru, Rinô, Kaede, Oren…
// `actor().p` is a copy and `root` is late, so the position is kept here and
// everything goes through `drive`. They all learnt to walk on water.
export function compagnon(t, who, x, z, yaw = 0) {
  const haut = (u, w, y) => Math.max(t.sol(u, w, y), t.b.eau?.surface(u, w) ?? -1e3)
  const a = t.acteur(who, { x, z, yaw }), me = {
    who, a, x, z, yaw, y: haut(x, z), but: null, pace: 1.7, sac: null, suit: null, monte: null,
    va(x_, z_, pace = 1.9, yaw_ = null) { me.but = { x: x_, z: z_, yaw: yaw_ }, (me.pace = pace) },
    regarde(p) { me.yaw = Math.atan2(me.x - p.x, me.z - p.z) },
    place(u, w, cap = me.yaw) { me.x = u, me.z = w, me.y = haut(u, w), me.yaw = me.cap = cap, me.but = null },
    geste: (n) => a.gesture?.(n),
    update(dt) {
      let v = 0
      // On a boat or a door, somebody else does the walking.
      if (me.monte) Object.assign(me, me.monte(dt))
      else if (me.but) {
        const dx = me.but.x - me.x, dz = me.but.z - me.z, d = Math.hypot(dx, dz)
        if (d > 0.08) {
          v = Math.min(me.but.pace ?? me.pace, d * 3)
          me.x += (dx / d) * v * dt
          me.z += (dz / d) * v * dt
          if (v > 0.4) me.yaw = Math.atan2(-dx, -dz)
          me.y = haut(me.x, me.z, me.y + 0.9)
        } else {
          if (Number.isFinite(me.but.yaw)) me.yaw = me.but.yaw
          me.but = null
        }
      } else if (t.b.eau) me.y = haut(me.x, me.z, me.y + 0.9)
      me.cap = (me.cap ?? me.yaw) + Math.atan2(Math.sin(me.yaw - (me.cap ?? me.yaw)), Math.cos(me.yaw - (me.cap ?? me.yaw))) * (1 - Math.exp(-dt * 8))
      a.drive?.({ x: me.x, y: me.y, z: me.z, yaw: me.cap, speed: v })
      if (me.sac) {
        // What they carry on their back nods with the walk.
        const k = 0.03 * Math.sin((me.pas = (me.pas ?? 0) + v * dt * 3.4))
        me.sac.position.set(me.x + 0.3 * Math.sin(me.cap), me.y + 0.66 + Math.abs(k), me.z + 0.3 * Math.cos(me.cap))
        me.sac.rotation.set(0.12 + k, me.cap + Math.PI, 0, 'YXZ')
      }
    },
    clear: () => a.clear?.(),
  }
  t.props.add(me)
  return me
}
