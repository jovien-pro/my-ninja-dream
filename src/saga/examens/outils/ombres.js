import * as T from 'three'

// A shadow theatre. One flame, one wall: everything between the two is thrown on
// the wall, larger the nearer it stands to the flame. The shapes are the real
// bodies, flattened by a projection, so they move exactly as people do.
//   feu: the flame, in the space of `root`. mur: { p, n }, a point of the wall and
//   the way it faces. couleur: the shade itself, the wall without the flame.
export function ombres(root, { feu, mur, couleur = 0x2a1410 }) {
  const mat = new T.MeshBasicMaterial({ color: couleur, side: T.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  const M = new T.Matrix4(), L = new T.Vector3(), P = new T.Vector3(), N = new T.Vector3(), un = new T.Matrix4(), tout = []
  const flamme = { x: feu.x, y: feu.y, z: feu.z }
  function range(o) {
    o.matrixAutoUpdate = o.matrixWorldAutoUpdate = false
    o.frustumCulled = false
    o.castShadow = o.receiveShadow = false
    o.renderOrder = 3
    root.add(o)
    return o
  }
  const self = {
    flamme,
    // An object made of plain shapes: a pot, a chair, a hen.
    chose(o, { seul = null } = {}) {
      const miens = []
      o.traverse((src) => {
        if (!src.isMesh || src.isSkinnedMesh || src.material?.transparent || (seul && !seul(src))) return
        const m = range(new T.Mesh(src.geometry, mat))
        m.onBeforeRender = () => m.matrixWorld.multiplyMatrices(M, src.matrixWorld)
        miens.push({ m, src })
      })
      const e = { montre: true, voit: () => true, miens, o }
      tout.push(e)
      return e
    },
    // Somebody. `corps` gives the root of a body, which may come late or change.
    quelquun(corps) {
      const e = { montre: true, corps, miens: [], de: null }
      tout.push(e)
      return e
    },
    // vent: how far the flame leans, in metres.
    update(dt, time, vent = 0.035) {
      flamme.x = feu.x + vent * Math.sin(time * 5.3)
      flamme.y = feu.y + vent * 0.8 * Math.sin(time * 7.7 + 1)
      flamme.z = feu.z + vent * 1.2 * Math.sin(time * 4.1 + 2)
      root.updateMatrixWorld()
      root.localToWorld(L.set(flamme.x, flamme.y, flamme.z))
      root.localToWorld(P.set(mur.p.x, mur.p.y, mur.p.z))
      N.set(mur.n.x, mur.n.y, mur.n.z).transformDirection(root.matrixWorld)
      const d = -N.dot(P), k = N.dot(L) + d
      M.set(
        k - L.x * N.x, -L.x * N.y, -L.x * N.z, -L.x * d,
        -L.y * N.x, k - L.y * N.y, -L.y * N.z, -L.y * d,
        -L.z * N.x, -L.z * N.y, k - L.z * N.z, -L.z * d,
        -N.x, -N.y, -N.z, k - d,
      )
      for (const e of tout) {
        if (e.corps) {
          const r = e.corps()
          if (r !== e.de) {
            for (const { m } of e.miens) m.removeFromParent()
            e.miens.length = 0
            e.de = r
            // The lightest version of the body has the same outline.
            let mieux = null
            r?.traverse((o) => { if (o.isSkinnedMesh && o.geometry.attributes.position.count > 60 && (!mieux || o.geometry.attributes.position.count < mieux.geometry.attributes.position.count)) mieux = o })
            if (mieux) {
              const m = range(new T.SkinnedMesh(mieux.geometry, mat))
              // The skeleton already gives world positions: nothing to undo.
              m.bindMode = 'detached'
              m.bind(mieux.skeleton, un)
              m.matrixWorld.copy(M)
              e.miens.push({ m })
            }
            // Whatever is held or worn follows the bones as it is.
            r?.traverse((o) => {
              if (!o.isMesh || o.isSkinnedMesh || o.material?.transparent || (mieux && !o.visible)) return
              const m = range(new T.Mesh(o.geometry, mat))
              m.onBeforeRender = () => m.matrixWorld.multiplyMatrices(M, o.matrixWorld)
              e.miens.push({ m, src: o })
            })
          }
        }
        for (const { m, src } of e.miens) {
          m.visible = e.montre && (!src || visible(src, e.o))
          if (!m.visible) continue
          if (src) m.matrixWorld.multiplyMatrices(M, src.matrixWorld)
          else m.matrixWorld.copy(M)
        }
      }
    },
    clear() {
      for (const e of tout) for (const { m } of e.miens) m.removeFromParent()
      tout.length = 0
      mat.dispose()
    },
  }
  return self
}
// Hidden pieces throw nothing.
function visible(o, haut) {
  for (let p = o; p; p = p.parent) {
    if (!p.visible) return false
    if (p === haut) return true
  }
  return true
}

// Two eyelids right in front of the lens. a(0) open, a(1) nearly shut: the picture
// stays readable, warm and red, between two dark edges.
export function paupieres(st) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const u = { k: { value: 0 }, noir: { value: 0 } }
  const m = new T.ShaderMaterial({
    uniforms: u, transparent: true, depthTest: false, depthWrite: false, fog: false,
    vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 q; uniform float k, noir;
      void main() {
        float arc = 1.0 - q.x * q.x * 0.34;
        float haut = mix(1.7, 0.64, smoothstep(0.0, 1.0, k)) * arc, bas = mix(1.7, 0.8, smoothstep(0.0, 1.0, k)) * arc;
        float lid = max(smoothstep(haut - 0.3, haut + 0.12, q.y), smoothstep(bas - 0.24, bas + 0.1, -q.y)) * smoothstep(0.0, 0.25, k);
        float voile = 0.24 * k;
        float a = max(max(voile, lid * 0.985), noir);
        vec3 c = mix(vec3(0.42, 0.075, 0.03), vec3(0.035, 0.008, 0.01), max(lid, noir));
        gl_FragColor = vec4(c, a);
      }`,
  })
  const mesh = new T.Mesh(g, m)
  mesh.frustumCulled = false
  mesh.renderOrder = 49
  mesh.visible = false
  st.root.add(mesh)
  let but = 0, vite = 3, nuit = 0
  return st.add({
    get k() { return u.k.value },
    get noir() { return u.noir.value },
    vers(q, v = 3) { but = q; vite = v },
    a(q) { but = u.k.value = q },
    // Sleep itself: nothing at all.
    sombre(q) { nuit = q },
    update(dt) {
      u.k.value += Math.max(-vite * dt, Math.min(vite * dt, but - u.k.value))
      u.noir.value += Math.max(-1.6 * dt, Math.min(1.6 * dt, nuit - u.noir.value))
      mesh.visible = u.k.value > 0.004 || u.noir.value > 0.004
    },
    clear() { mesh.removeFromParent(); g.dispose(); m.dispose() },
  })
}
