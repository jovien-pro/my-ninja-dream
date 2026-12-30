import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three'
import { LENS } from '../cast/matiere.js'

// Three folded letters tied together with a cord and a wax seal. The packet
// follows the open palms. No quest state is written by the prop.
export function packet() {
  const parcel = new Group(), paper = new BoxGeometry(), wax = new CylinderGeometry(.027,.027,.009,14)
  parcel.name = 'Les trois plis'
  const materials = new Map()
  function piece(x,y,z,w,h,d,colour,angle=0,geometry=paper) {
    if (!materials.has(colour)) materials.set(colour,new MeshBasicMaterial({color:colour}))
    const mesh = new Mesh(geometry,materials.get(colour))
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    mesh.rotation.y=angle
    mesh.layers.set(LENS)
    parcel.add(mesh)
  }
  for(const [i,tone] of [0xe3aa64,0xf5c587,0xffe6bc].entries()) {
    piece(0,i*.012,0,.276,.011,.197,tone,(i-2)*.116)
    piece(.002,i*.012+.003,0,.28,.002,.2,0xa55337,(i-2)*.116)
  }
  piece(0,.031,0,.008,.005,.205,0xad281a)
  piece(0,.033,0,.285,.005,.008,0xad281a)
  piece(0,.039,0,1,1,1,0xb52115,0,wax)
  piece(0,.046,0,.018,.002,.018,0xfcc530,.79)
  for(const x of [-.093,-.072,-.051]) piece(x,.031,-.04,.005,.001,.044,0x42322c)
  const left = new Vector3(), right = new Vector3(), a = new Vector3(), b = new Vector3()
  function hold(f, point) {
    // The local -Y axis runs along each hand, from the cuff to the fingers.
    f.limbs[0].wrist.localToWorld(left.set(.023, -.072, 0))
    f.limbs[1].wrist.localToWorld(right.set(-.023, -.072, 0))
    point.addVectors(left,right).multiplyScalar(.5)
    point.y+=.012
  }
  return {
    update(source, target, age) {
      if(!source?.limbs || !target?.limbs || !source.root.parent || age<.34 || age>2.19) {
        parcel.visible=false
        return
      }
      const root=source.root.parent
      if(parcel.parent!==root) root.add(parcel)
      hold(source,a)
      hold(target,b)
      const u=Math.min(1,Math.max(0,(age-.77)/.41)), k=u*u*(3-2*u)
      parcel.visible=true
      root.worldToLocal(parcel.position.lerpVectors(a,b,k))
      // The packet slides into the satchel instead of vanishing at arms’ length.
      const tuck = Math.max(0,Math.min(1,(age-1.92)/.27))
      parcel.position.y -= tuck*.044
      parcel.position.x += tuck*.17*Math.sin(target.root.rotation.y)
      parcel.position.z += tuck*.17*Math.cos(target.root.rotation.y)
      const q = Math.min(1,(age-.34)/.14,1-tuck*tuck)
      parcel.scale.setScalar(Math.max(.01,q))
      parcel.rotation.set(.04-.120*k,source.root.rotation.y,.018*Math.sin(3*age),'YXZ')
    },
    dispose() {
      parcel.removeFromParent()
      paper.dispose()
      wax.dispose()
      for(const m of materials.values()) m.dispose()
    },
  }
}
