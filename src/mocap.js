// Adapted optical captures. See capture/SOURCES.md for authors and terms.
import { Quaternion, Matrix4, Vector3 } from 'three'
import { bank } from './mocapData.js'

const V = () => new Vector3()
const Q = () => new Quaternion()
const track = () => ({upper:V(),lower:V(),end:V()})
export function emptyPose() {
  const arms = [track(),track()], legs = [track(),track()]
  const pose = {root:V(), hips:Q(), chest:Q(), head:Q(), arms, legs}
  pose.parts = [pose.root,pose.hips,pose.chest,pose.head,...[...arms,...legs].flatMap(t=>[t.upper,t.lower,t.end])]
  return pose
}
const buffers = new Map()
const tmp = Q()
const stride = 51
// Returned buffer is reused on the next sample of this take.
export function sample(name, t, out) {
  const take = bank[name]
  if (!out) {
    if (!buffers.has(name)) buffers.set(name,emptyPose())
    out=buffers.get(name)
  }
  const time=Math.max(0, Math.min(1,t)) * (take.frames-1)
  const base=Math.min(take.frames-2,Math.floor(time)), f=time-base
  const d=take.data
  let i=base*stride
  for (const part of out.parts) {
    const j=i+stride
    if (part.isQuaternion) {
      part.fromArray(d,i).normalize().slerp(tmp.fromArray(d,j).normalize(),f)
      i+=4
    } else {
      part.set(d[i]+(d[j]-d[i])*f, d[i+1]+(d[j+1]-d[i+1])*f, d[i+2]+(d[j+2]-d[i+2])*f)
      if (part===out.root) part.multiplyScalar(.0001)
      else part.normalize()
      i+=3
    }
  }
  return out
}
export function blendPose(out,other,k) {
  for (let i=0;i<out.parts.length;i++) {
    const item=out.parts[i]
    if (item.isQuaternion) item.slerp(other.parts[i],k)
    else {
      item.lerp(other.parts[i],k)
      if (item!==out.root) item.normalize()
    }
  }
  return out
}

const parent = Q(), basis=new Matrix4()
const hinge=V(), y=V(), z=V(), right=new Vector3(1,0,0)
export function applyTorso(pose,waist,chest,skull,weight) {
  waist.quaternion.slerp(pose.hips,weight)
  chest.quaternion.slerp(tmp.copy(pose.hips).invert().multiply(pose.chest),weight)
  skull.quaternion.slerp(tmp.copy(pose.chest).invert().multiply(pose.head),weight)
}

// Fit the measured hinge plane to this skeleton. Both legs and arms
// extend along local -Y. Knees bend about -X, elbows about +X.
// Close to extension the observed plane becomes ill-conditioned, so
// smoothly bias the pole toward the anatomical right axis.
export function applyLimb(track,firstBone,secondBone,parentQuaternion,weight,isLeg=false) {
  if (weight<=0) return
  const a=track.upper, b=track.lower, sign=isLeg?-1:1
  hinge.crossVectors(a,b).multiplyScalar(sign)
  const bend=Math.atan2(hinge.length(),a.dot(b))
  y.copy(a).negate()
  hinge.x+=.22*Math.max(0,1-bend/.40)**2
  z.crossVectors(hinge,y)
  if (z.lengthSq()<1e-8) return
  z.normalize()
  hinge.crossVectors(y,z).normalize()
  tmp.setFromRotationMatrix(basis.makeBasis(hinge,y,z))
  firstBone.quaternion.slerp(tmp.premultiply(parent.copy(parentQuaternion).invert()),weight)
  secondBone.quaternion.slerp(tmp.setFromAxisAngle(right,sign*bend),weight)
}
