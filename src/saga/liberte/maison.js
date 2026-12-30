import { V, WOOD, GOLD, METAL, CLOTH, LIGHT, cylinder } from '../../geo.js'
import { guest } from '../monde/bodies.js'
import { recruits } from '../monde/squad.js'
import { visit } from './vie.js'

// Un seuil privé conserve le point exact où le joueur a ouvert le journal.
// Le mobilier suit les coordonnées de la pièce principale de roomPlan.
export function privateHouse(save, keep) {
  const f = save.flags
  return {
    kind: 'home', seed: 16301, name: 'Chez '+save.name,
    decorate({ b, block, lamp, rug, plant }) {
      const shown = id => f['liberte.meuble.'+id] === 1
      const wood = 0x7f4530, iron = 0x323340, gold = 0xe9b657
      if (shown('tapis')) rug(.1, 3.84, 3.6, 2.45, 0x354269)
      if (shown('lampion')) {
        const x = 3.94, z = 4.65
        block(x,z,.65,.65,1.8)
        for (const s of [-1,1]) for (const t of [-1,1])
          b.box(x+s*.18,.41,z+t*.18,.06,.82,.06,iron,.01,WOOD)
        b.box(x,.83,z,.66,.08,.66,wood,.025,WOOD)
        lamp(x,1.34,z,.44,0xff9459)
        for (let k=0;k<8;k++) {
          const a=k*Math.PI/4
          b.pipe([V(x+.24*Math.cos(a),.84,z+.24*Math.sin(a)),V(x+.39*Math.cos(a),1.34,z+.39*Math.sin(a)),V(x+.24*Math.cos(a),1.86,z+.24*Math.sin(a))],.012,iron,WOOD)
        }
        cylinder(b,x,1.86,z,.26,.055,iron,METAL)
      }
      if (shown('iris')) plant(-2.28,4.87,1.53)
      if (shown('cabinet')) {
        block(-5,1.55,1.12,2.1,1.2)
        b.place(-5,0,1.55,Math.PI/2,()=>{
          b.box(0,.64,0,1.94,1.14,.92,iron,.036,WOOD)
          for(const y of [.08,1.2]) b.box(0,y,0,2.05,.13,1.02,wood,.03,WOOD)
          for (let j=0;j<3;j++) {
            const y = .31+j*.33
            b.box(0,y,.477,1.83,.303,.1,wood,.017,WOOD)
            for(const x of [-.54,.54]) {
              b.ball(x,y,.55,.084,.084,.023,gold,METAL)
              b.ring(x,y-.04,.58,.066,.059,.014,iron,METAL,12)
            }
          }
        })
      }
      const id = f['liberte.vitrine']
      if (!id || !f['liberte.trophee.'+id]) return
      const x = 2.73, z = .08
      block(x,z,1.38,.96,1.65)
      b.place(x,0,z,0,()=>{
        for (const side of [-.49,.49]) b.box(side,.44,0,.14,.88,.68,wood,.025,WOOD)
        for (const y of [.12,.87]) b.box(0,y,0,1.34,.105,.86,iron,.016,WOOD)
        b.box(0,.94,0,1.38,.04,.89,gold,.01,GOLD)
        b.box(0,.99,0,1.27,.065,.8,0x972d32,.01,CLOTH)
        if(id==='duel'){
          b.lathe(0,1.02,0,[[0,.26],[.07,.26],[.15,.095],[.28,.074],[.33,.16],[.52,.32],[.7,.35],[.7,.31],[.53,.28],[.38,.12],[.36,0]],gold,GOLD,24)
          for(const side of [-1,1])b.ring(side*.335,1.54,0,.124,.111,.025,gold,GOLD)
        } else if(id==='cloche'){
          b.lathe(0,1.02,0,[[0,.36],[.05,.36],[.13,.29],[.43,.27],[.53,.21],[.59,.05],[.6,0]],0x55c4a0,METAL,18)
          b.ring(0,1.68,0,.1,.1,.025,gold,GOLD)
        } else if(id==='camp'){
          b.pipe([V(-.38,1.01,0),V(-.38,1.96,0)],.034,gold,GOLD)
          b.tri(V(-.38,1.89,0),V(-.38,1.4,0),V(.45,1.68,.04),0xd34435,CLOTH)
          b.tri(V(-.38,1.4,0),V(-.38,1.89,0),V(.45,1.68,.04),0xd34435,CLOTH)
        } else if(id==='fete'){
          b.ball(0,1.39,0,.35,.35,.1,0xff9838,LIGHT)
          b.ring(0,1.39,0,.38,.38,.026,gold,GOLD)
        } else {
          b.box(0,1.17,0,.45,.3,.45,0x982e16,.042,WOOD)
          b.ball(0,1.44,0,.17,.16,.17,gold,GOLD)
        }
      })
    },
    guests(room,mat) {
      const id = f['liberte.invite'], member = recruits.get(id)
      if (!member) return { update(){}, dispose(){} }
      const model = guest(room.scene,mat,member.person)
      const x = 1.89, z = 2.39
      model.root.position.set(x,0,z)
      let spoke = false, age = 0
      const speaker = {name:member.person.name, lines:[
        'Je peux rester pour le thé ? Je pose mes affaires ici.',
        'Demain, à l’entraînement, essaie de suivre mon rythme. Je suivrai le tien.'
      ]}
      return {
        update(dt,p) {
          const near = Math.hypot(p.x-x,p.z-z) < 3.15 && p.y < 2
          const talk = room.speaker === speaker && room.line >= 0
          if (talk && !spoke) {
            spoke = true
            if (visit(save,id)) {
              speaker.lines[1] += '   ·   Lien +1'
              keep()
            }
          }
          age += dt
          model.pose({t:room.time, dt, yaw:near ? Math.atan2(x-p.x,z-p.z) : Math.PI, speed:0, stride:0, vertical:0, floor:()=>0, focus:near, gaze:0, tilt:0, mood:'joie',
            voice:talk ? {open:Math.abs(Math.sin(age*12))*.52,round:0} : null, gesture:age<1.6 ? {name:'salut',age} : null})
          return near ? speaker : null
        },
        dispose(){ model.dispose() }
      }
    }
  }
}
