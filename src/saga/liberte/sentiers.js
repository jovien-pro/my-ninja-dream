import { locate, gap } from '../places.js'
import { rival, rivalInfo } from '../combat/liberte.js'
import { Batch, V, WOOD, CLOTH, METAL, LIGHT, GOLD, cylinder } from '../../geo.js'
import { wayside } from '../../wayfarer.js'
import * as T from 'three'

const at = (site,x,z) => locate({site,x,z})
const leaf = (x,z) => at('konoha',x,z)
const events = {
  fete: {title:'La fête des lucioles',verb:'Allumer', name:'Lampion', steps:[
    [leaf(3.3,84),'Rallume le premier lampion près du relais.'],
    [leaf(-3.1,58),'Rejoins le lampion sous les cerisiers.'],
    [leaf(3,43),'Allume la dernière lanterne au bord du pont.'],
  ], end:'Les lanternes de la grand-rue brillent à nouveau.', pay:28},
  disparu: {title:'Le coursier disparu',verb:'Inspecter',name:'Piste du coursier',steps:[
    [leaf(-3,113),'Cherche la sacoche oubliée près de la porte.'],
    [leaf(3,55),'Des grains de riz mènent vers le pont. Trouve le deuxième paquet.'],
    [leaf(1.7,13),'Le messager se cache de l’autre côté du pont.'],
  ], end:'Il cachait un cadeau pour sa sœur. Tu as promis de garder le secret.',pay:34},
  raid: {title:'Alerte au relais',verb:'Défendre',name:'Messagers',steps:[
    [leaf(2.6,116),'Intercepte le pillard avant qu’il atteigne les courriers.'],
  ], end:'Le relais est sauf. Les plis repartent ce soir.',pay:40},
}
export const brigand = (i=0) => ({
  id:'liberte.piste.'+i, name:['Sente','Itsu','Rokki'][i], role:'Déserteur',
  body:{kind:[3,7,2][i],seed:129+i*23},school:['voltige','contrebande','doublures'][i],fate:'laisse tomber son bandeau',
})
const points = {
  duel:{ ...leaf(-2.3,85), title:'Le défi de Kôri',verb:'Défier',name:'Kôri',text:'Retrouve ton rival sur la grand-rue, au nord du relais.'},
  camp:{ ...at('death',.6,-47), title:'Le camp des déserteurs',verb:'Investir',name:'Camp des déserteurs',text:'Entre dans la Forêt de la Mort par le nord. Attends près des braises.'},
  renfort:{ ...at('training',15,30), title:'La contre-attaque',verb:'Surprendre',name:'Avant-poste',text:'Les derniers déserteurs ont planté leur tente au sud-est des poteaux d’entraînement. Affronte leur chef et ses deux gardes.'},
  jade:{ ...at('training',-27,1.55), title:'La grotte de jade',verb:'Déverrouiller',name:'Coffre de jade',text:'Au Terrain des clochettes, cherche les cristaux verts à l’ouest. Compte les anneaux sur le fronton.'},
  ambre:{ ...at('training',27,1.55), title:'La grotte d’ambre',verb:'Déverrouiller',name:'Coffre d’ambre',text:'Au Terrain des clochettes, cherche l’éclat orange à l’est. Compte les anneaux sur le fronton.'},
}
export function eventAt(s) {
  const f=s.flags, id=f['liberte.evenement'], evt=events[id]
  if (!evt?.steps) return null
  const i=f['liberte.etape'] || 0, [pos,text]=evt.steps[i] || evt.steps[0]
  return {id,...pos,text,verb:evt.verb,name:id==='disparu' && i===2?'Courrier égaré':evt.name,title:evt.title,step:i}
}
export function locations(s) {
  const e=eventAt(s)
  return [...(e?[e]:[]), ...Object.entries(points).filter(([id])=>id!=='renfort'||s.flags['liberte.fini.camp']).map(([id,p])=>({id,...p,
    locked:id!=='duel' && s.rank<1, done:!!s.flags['liberte.fini.'+id],
    text:id==='duel'?p.text+' '+rivalInfo(s):p.text}))]
}
export function advanceEvent(s) {
  const f=s.flags, p=eventAt(s)
  if (!p) return
  const evt=events[p.id]
  if (p.step+1<evt.steps.length) {
    f['liberte.etape']=p.step+1
    return eventAt(s).text
  }
  if(p.id==='fete') {
    f['liberte.trophee.fete']=true
    f['liberte.illumination']=s.seconds+110
  }
  f['liberte.evenement']=''
  f['liberte.dernier']=p.id
  f['liberte.suivant']=s.seconds+120
  f['liberte.etape']=0
  if(f['liberte.suivi']===p.id)f['liberte.suivi']=''
  s.money+=evt.pay
  return evt.end+'  +'+evt.pay+' ryôs.'
}
export function nextEvent(s) {
  const f=s.flags
  const current=eventAt(s)
  // An accepted errand stays. Only untouched notices are replaced after
  // three minutes, so ignoring the festival never suppresses a later raid.
  if (current) {
    if (current.step || f['liberte.suivi']===current.id || s.seconds < (f['liberte.rotation']??Infinity)) return false
    f['liberte.dernier']=current.id
  }
  if(s.seconds<(f['liberte.suivant']??42))return false
  f['liberte.rotation']=s.seconds+180
  const list=s.rank>0 ? ['fete','raid','disparu'] : ['fete','disparu']
  f['liberte.evenement']=list[(list.indexOf(f['liberte.dernier'])+1)%list.length]
  return eventAt(s)
}
export function openChest(s,id,n) {
  if(s.rank<1 || !['jade','ambre'].includes(id) || n!==(id==='jade'?2:3) || s.flags['liberte.fini.'+id])return false
  s.flags['liberte.fini.'+id]=true
  s.money+=60
  if (s.flags['liberte.fini.jade'] && s.flags['liberte.fini.ambre'])s.flags['liberte.trophee.cloche']=true
  return true
}
function prop(id,root,mat,lit=false) {
  const b = new Batch()
  if (id==='fete') {
    cylinder(b,0,0,0,.24,.14,0x32232e,WOOD)
    cylinder(b,0,.14,0,.065,2.08,0x7d432b,WOOD)
    b.box(0,2.21,0,1.06,.1,.09,0x44332a,.02,WOOD)
    for (const side of [-1,1]) {
      const x=side*.39
      cylinder(b,x,1.94,0,.014,.29,0xe5b25d,CLOTH)
      b.ball(x,1.62,0,.235,.355,.235,lit?0xffb835:0xa83928,lit?LIGHT:CLOTH,14)
      for (let i=0;i<7;i++)cylinder(b,x,1.37+i*.08,0,.24*Math.sqrt(1-((i-3)/4.3)**2),.014,0x962d26,CLOTH)
      for(const y of [1.29,1.93])cylinder(b,x,y,0,.135,.05,0x312633,METAL)
      cylinder(b,x,1.11,0,.039,.18,0xedc53c,GOLD)
    }
    if (lit) for(let j=0;j<21;j++) {
      const t=j*2.39, r=1.6+.7*Math.sin(t*5)
      b.ball(Math.sin(t)*r,.45+j*.143,Math.cos(t)*r,.026,.043,.026,0xffdb63,LIGHT,6)
    }
  } else if(id==='camp'||id==='renfort'){
    const tent = new T.Mesh(wayside('tent', mat),mat)
    tent.position.set(-3.85,0,1.68)
    tent.rotation.y=1.84
    root.add(tent)
    for (let i=0;i<7;i++)b.place(0,.1,0,[1.22,i*2.4,0],()=>b.box(0,.18,0,.102,.74,.1,0x683728,.017,WOOD))
    for (let i=0;i<3;i++)b.ball(.12*(i-1),.31,0,.14,.45-.1*Math.abs(i-1),.18,i===1?0xffdc57:0xff682a,LIGHT,8)
  } else if (id==='disparu') {
    b.box(0,.26,0,.76,.49,.35,0x9f4f2b,.07,WOOD)
    b.box(0,.41,.19,.7,.21,.03,0x663223,.015,CLOTH)
    b.box(0,.29,.21,.09,.19,.05,0xe8c36c,.012,GOLD)
    b.pipe([V(-.31,.45,0),V(-.23,.65,0),V(.23,.65,0),V(.31,.45,0)],.046,0x733727,CLOTH)
  }
  if (b.idx.length)b.mesh(root,mat)
}

export function expeditions({save, root, game, cast, floor, duel, decide, keep, show, lights}) {
  const f=save.flags, nodes=new Map(), lit=new Map()
  let prompt=null, announced=false, cooldown=0
  function notify(title,text) { show.note('side',title,text); game.bell?.(659); keep() }
  function finish(p) {
    if(p.id==='renfort'){
      f['liberte.fini.renfort']=true
      if (f['liberte.suivi']==='renfort') f['liberte.suivi']=''
      save.money+=80
      return notify(p.title,'Le terrain est à nouveau libre. Les instructeurs te remettent 80 ryôs.')
    }
    if(p.id==='camp') f['liberte.fini.camp']=true
    if(p.id==='camp' || p.id==='duel') {
      f['liberte.trophee.'+p.id]=true
      if(f['liberte.suivi']===p.id)f['liberte.suivi']=''
      notify(p.title,p.id==='camp'?'Fanion récupéré. Une carte révèle un deuxième camp au Terrain des clochettes.':rivalInfo(save))
    } else {
      const text=advanceEvent(save)
      if (p.id==='fete' && !game.still) game.burst?.(V(p.x-game.env.origin.x,1.8,p.z-game.env.origin.z))
      notify(p.title,text)
    }
  }
  function run(p) {
    if (p.id==='ambre' || p.id==='jade') {
      decide('La serrure a quatre crans. Combien d’anneaux brillent au-dessus de l’entrée ?', ['Un','Deux','Trois','Quatre','Regarder encore'].map((text,i)=>({text,value:i+1})),1,([n])=>{
        if(n===5)return
        if (!openChest(save,p.id,n))return notify(p.title,'Le verrou résiste. Regarde au-dessus de la voûte, dehors.')
        if(f['liberte.suivi']===p.id)f['liberte.suivi']=''
        notify(p.title,'+60 ryôs · '+(f['liberte.trophee.cloche']?'La clochette est complète. Expose-la chez toi.':'Une demi-clochette. L’autre moitié est dans la grotte d’en face.'))
      })
    } else if (['duel','camp','renfort','raid'].includes(p.id)) {
      const foes=p.id==='duel'?rival(save):p.id==='renfort'?[brigand(0),brigand(1),brigand(2)]:p.id==='camp'?[brigand(1),brigand(2)]:brigand()
      duel(foes, won=>{
        if(won)finish(p)
        else notify(p.title,p.id==='duel'?rivalInfo(save):'Reviens quand tu seras prêt. Le défi reste ouvert.')
      })
    } else finish(p)
  }
  function remove(id) {
    const n=nodes.get(id)
    n.actor?.clear()
    n.group.traverse(o=>o.geometry?.dispose())
    n.group.removeFromParent()
    nodes.delete(id)
  }
  function spawn(p,y) {
    const group=new T.Group()
    group.position.set(p.x,y,p.z)
    root.add(group)
    prop(p.id,group,game.celMat)
    const body = p.id==='duel'?rival(save).body : p.id==='raid'?brigand().body : p.id==='renfort'?brigand(0).body:p.id==='camp'?brigand(1).body : p.id==='disparu' && p.step===2 ? {kind:1,seed:77}:null
    const actor=body && cast.borrow(body,{x:p.x+(['camp','renfort'].includes(p.id)?-1.35:0),z:p.z-(p.id==='disparu'?1:0),y,yaw:Math.PI})
    nodes.set(p.id,{group,actor,step:p.step,p})
  }
  // The lights already kindled stay on for the rest of the festival.
  function festival(h,free){
    const count=f['liberte.evenement']==='fete' ? f['liberte.etape']||0 : f['liberte.illumination']>save.seconds?3:0
    if (!count && !lit.size)return
    for(let i=0;i<3;i++){
      const p=events.fete.steps[i][0], group=lit.get(i)
      const visible=i<count && free && gap(p,h)<54
      if(group && !visible) {
        group.traverse(o=>o.geometry?.dispose())
        group.removeFromParent()
        lit.delete(i)
      } else if (!group && visible) {
        const node=new T.Group(), y=floor(p.x,p.z,1)
        if (!Number.isFinite(y)) continue
        node.position.set(p.x,y,p.z)
        root.add(node)
        prop('fete',node,game.celMat,true)
        lit.set(i,node)
      }
    }
  }
  let spots=[], available=false, stateKey=''
  return {
    update(dt,h,free,quiet) {
      available=free
      prompt=null
      cooldown-=dt
      if(free && !quiet && cooldown<=0) {
        const e=nextEvent(save)
        if(e)notify(e.title,'Journal · Liberté · '+e.text)
        if(!announced && f['liberte.mission'] && save.seconds>=f['liberte.retour']){
          announced=true
          notify('Conseil de Konoha','Ton équipe est rentrée. Lis son rapport dans le journal.')
        } else if (!f['liberte.mission'] || save.seconds<f['liberte.retour']) announced=false
        cooldown=1
      }
      festival(h,free)
      const key=[save.rank,f['liberte.evenement'],f['liberte.etape'],f['liberte.fini.jade'],f['liberte.fini.ambre'],f['liberte.fini.camp'],f['liberte.fini.renfort'],f['liberte.kori']?.won,f['liberte.kori']?.lost].join('/')
      if (stateKey!==key) {
        stateKey=key
        spots=locations(save).filter(p=>!p.locked && !p.done)
      }
      for (const [id,n] of nodes) {
        if (!spots.some(p=>p.id===id && p.step===n.step) || gap(n.p,h)>60 || !free)remove(id)
      }
      if (!free) return
      for (const p of spots) {
        const range=gap(p,h)
        if (range>48)continue
        const y=floor(p.x,p.z,1)
        if (!Number.isFinite(y)) continue
        if (!nodes.has(p.id))spawn(p,y)
        const n=nodes.get(p.id)
        n.actor?.look(h)
        if (!h.grounded || Math.abs(h.y-y)>1.65 || range>2.65 || (prompt && prompt.range<range))continue
        prompt={expedition:p.id,verb:p.verb,name:p.name,range,firm:true,run:()=>run(p)}
      }
    },
    get prompt(){return prompt},
    goal(){return spots.find(p=>p.id===f['liberte.suivi'])},
    draw(time,h){
      if(!available)return
      for(const {group,p} of nodes.values()){
        const d=gap(p,h), y=group.position.y
        if (d>=45)continue
        lights.glint(p,y+(p.id==='jade'||p.id==='ambre'?1.55:2.55),'side',time,d,1.12)
        if (d<17)lights.ring(p,y,.91,'side',time)
      }
    },
    dispose(){festival(null,false); for(const id of nodes.keys())remove(id)}
  }
}


// Decisions at a real overnight stop. A single offer per halt and no forced
// battle while the coach, the camp and the quest actors are on loan.
export function waysideStory(save, decide, note) {
  const f=save.flags
  const scene=(f['liberte.haltes']||0)%3
  const [intro,a,b,thanks,reward] = [
    ['Un enfant de la caravane n’a plus de sandales. Il reste trois cols à franchir.','Lui donner ma paire de rechange.','Lui apprendre à tresser des semelles.','Il court tester ses sandales. Il revient avec des mûres pour toi.','Au matin, il a équipé son petit frère.'],
    ['Un colporteur cherche la piste des déserteurs. Son sac tinte à chaque pas.','Lui dessiner un détour sûr.','Feutrer ses grelots avec de la laine.','Il roule la carte avec soin et repart par les vergers.','Sans un bruit, sa mule a traversé le col.'],
    ['Le courrier de garde dort à côté du feu. La pluie commence à tomber.','Prendre son tour de garde.','Mettre les lettres à l’abri.','À son réveil, il te remercie et prend la relève.','Les trois plis sont arrivés au sec.']
  ][scene]
  f['liberte.haltes']=(f['liberte.haltes']||0)+1
  decide(intro,[{text:a,value:0},{text:b,value:1},{text:'Revenir près du feu.',value:2}],1,([v])=>{
    if(v===2)return
    if(v===0)save.xp+=18
    else save.money+=12
    note('side','Sur la route',(v?reward:thanks)+(v?'  +12 ryôs.':'  +18 XP.'))
  })
}
