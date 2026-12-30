// Street conversations keep the orbit, zoom and lift chosen by the player.
// A sideways dolly and a longer lens distinguish a first line from its reply.
const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
export function streetPortrait(camera, person, player, elapsed, orbit, lift, zoom, sim) {
  const scale = person.scale || 1, horizontal = camera.aspect >= 1
  const yaw = Math.atan2(person.x-player.x,person.z-player.z) - person.yaw
  const gap = Math.atan2(Math.sin(yaw),Math.cos(yaw)), side = gap<0 ? -1 : 1
  const reply = person.lineIndex % 2, t = reduced ? 1 : 1 - Math.exp(-1.28 * person.elapsed)
  const dolly = reduced ? 0 : .11 * (1 - Math.exp(-elapsed*.73))
  const offset = (reply ? .44 - .085*t : .17 + dolly) * side
  const focus = reduced ? person.yaw + Math.min(.84,Math.max(-.84,gap))*.66 : person.focusYaw
  const angle = focus + Math.PI + orbit + offset
  const eye = person.y + (person.walker ? 1.59 : 1.625) * scale
  const height = eye + scale * (lift + (reply ? .039 : -.075))
  const radius = scale * zoom * (horizontal ? 1 : 1.21) * (reply ? 1.285 - .078*t : 1.52 - .085*t)
  const x = person.x + radius*Math.sin(angle), z = person.z + radius*Math.cos(angle)
  // The shopkeeper may be under an awning. Keep the game's original close
  // position if a counter or a wall cuts the new line of sight.
  for (let i=1;i<=5;i++) {
    const f=i/5, y=eye+(height-eye)*f
    if (sim.floor(person.x+(x-person.x)*f,person.z+(z-person.z)*f,.12,y,true)>y-.08) return
  }
  const lead = (horizontal ? .105 : .029)*scale*side
  camera.position.set(x,height,z)
  camera.lookAt(person.x+lead*Math.cos(angle),eye-.094*scale,person.z-lead*Math.sin(angle))
  camera.fov = (reply ? 31 : 34) * (horizontal ? 1 : 1.14)
  camera.updateProjectionMatrix()
}
