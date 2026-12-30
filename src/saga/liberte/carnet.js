import { arts, furniture, medals, level, training, earn, furnishing, display, invite, policies, missions, order, council } from './vie.js'
import { locations } from './sentiers.js'
import { recruits } from '../monde/squad.js'
import { portraits } from '../../castGallery.js'
import { byId } from '../../geography.js'

const sections = {
  piste: ['Expéditions', 'Rival et événements', 'M3 19 8 5l8 3 6-4-4 14-7-2z M8 5l3 11m5-8 2 10'],
  train: ['Chakra', 'Trois disciplines', 'M12 2c5 7 8 9 8 13a8 8 0 0 1-16 0c0-3 2-6 4-8l1 5z M12 14q-5 5 0 8 5-2 0-8'],
  chez: ['Maison', 'Meubles et invitations', 'M2 11 12 3l10 8M5 10v10h14V10m-9 10v-6h4v6'],
  village: ['Vie du village', 'Auprès des habitants', 'M6 4h12M6 20h12M9 4V2m6 2V2M5 8h14M5 16h14M12 20v2M7 4q-7 8 0 16M17 4q7 8 0 16M12 4v16'],
  bureau: ['Conseil', 'Bureau du Hokage', 'M4 20h16M6 17h12l-2-6 4-2V6l-4 1-4-4-4 4-4-1v3l4 2zM8 11h8'],
}
const icon = d => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn = (key,text,cl='',disabled=false) => '<button type="button" class="'+cl+'" data-act="liberte" data-arg="'+esc(key)+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
const row = (a,b,action='')=>'<div class="lbRow"><div><strong>'+esc(a)+'</strong><p>'+esc(b)+'</p></div>'+action+'</div>'
const head = text=>'<h4>'+text+'</h4>'
const mark = (n,total=5)=>'<span class="lbDots" aria-label="'+n+' sur '+total+'">'+Array.from({length:total},(_,i)=>'<i class="'+(i<n?'ok':'')+'"></i>').join('')+'</span>'
const advice = {
  vitesse:'Chaque niveau ajoute 4 % à ta vitesse de sprint. Le curseur accélère lui aussi.',
  precision:'Chaque niveau étend le rayon de tes techniques de 3 % et la portée de tes poings de 3,5 cm.',
  economie:'Laisse le souffle revenir. Chaque niveau réduit de 4 % le coût de tes techniques.',
}

export function freedom(save, ports, dialog) {
  const f=save.flags
  let section='piste', message='', practice=null, raf=0
  function leave() {
    cancelAnimationFrame(raf)
    practice=null
    message=''
  }
  function select(key){
    leave()
    section=sections[key]?key:'piste'
  }
  function pistes(){
    const spots=locations(save)
    return '<p>Choisis un repère pour remplacer temporairement la direction de ta quête. Sur place, utilise la touche d’action.</p>'+
      spots.map(p=>row(p.title+' · '+byId.get(p.site).name,p.text,p.done?'<b>Terminé</b>':p.locked?'<b>Dès Genin</b>':btn('track.'+p.id,f['liberte.suivi']===p.id?'Arrêter':'Suivre',f['liberte.suivi']===p.id?'on':''))).join('')+
      '<p class="lbAside">Les alertes arrivent en explorant. Dès le grade Genin, rejoins les relais ou emprunte les routes à pied.</p>'
  }
  function dojo(){
    if(practice) {
      const {id,n,hits}=practice, spec=training(id,n,hits,ports.still)
      return head(arts[id][0]+' · Niveau '+(n+1))+'<p>'+advice[id]+'</p><div class="lbDojo">'+mark(hits,3)+'<p>Frappe trois fois dans la zone dorée avec <span class="lbClassic">C, Entrée ou le bouton ci-dessous</span><b data-pad-key="U"></b>.</p><div class="lbLane"><i style="left:'+100*(spec.centre-spec.width)+'%;width:'+200*spec.width+'%"></i><b></b></div>'+
        btn('hit','Frapper','hot')+' '+btn('cancel','Revenir')+'</div>'
    }
    return '<p>Réussis trois frappes au bon moment pour gagner un niveau. Tu gardes tes bonus tout au long de la partie.</p>'+
      Object.entries(arts).map(([id,[label,detail]])=>{
        const n=level(save,id)
        return '<div class="lbRow"><div><strong>'+label+'</strong><p>'+detail+'</p>'+mark(n)+'</div>'+btn('start.'+id,n===5?'Maîtrisé':'Exercice', '',n===5)+'</div>'
      }).join('')+head('En duel')+'<p>Esquive au dernier instant avec <span class="lbClassic">X</span><b data-pad-key="X"></b> pour regagner du chakra. <span class="lbClassic">Lance ta technique pendant la préparation de celle de ton rival pour la contrer.</span><span class="lbSimple">Maintiens <b data-pad-key="U"></b> pour enchaîner les frappes. Relâche les deux boutons pour te protéger.</span> Deux points de lien avec un allié débloquent sa technique combinée.</p>'
  }
  function home(){
    const friend=f['liberte.invite'], ready=ports.canVisit?.()
    const won=Object.keys(medals).filter(id=>f['liberte.trophee.'+id])
    return '<div class="lbActions">'+btn('home','Entrer chez moi','hot',!ready)+'<span>'+(ready?'Utilise « Sortir » pour revenir à ton point de départ.':'Dans une rue de Konoha, au sol, en exploration libre.')+'</span></div>'+
      head('Compagnons')+'<p>Invite un membre de ton équipe et parle-lui à la maison. Le thé renforce votre lien une fois toutes les quatre minutes de jeu.</p>'+
      '<div class="lbActions">'+[...new Set([...save.squad,friend])].filter(id=>recruits.has(id)).map(id=>btn('guest.'+id,'<img alt="" src="'+portraits[id]+'">'+(friend===id?'Annuler la visite de ':'Inviter ')+esc(recruits.get(id).person.name),friend===id?'on':'')).join('')+
      (!save.squad.length?btn('team','Choisir une équipe'):'')+'</div>'+
      head('Mobilier · '+save.money+' ryôs')+'<div class="lbShop">'+Object.entries(furniture).map(([id,[name,price]])=>{
        const owned=f['liberte.meuble.'+id]
        return btn('buy.'+id,name+'<em>'+(owned===1?'Ranger':owned===2?'Installer':price+' ryôs')+'</em>',owned===1?'on':'',!owned&&save.money<price)
      }).join('')+'</div>'+head('Vitrine · '+won.length+' / '+Object.keys(medals).length)+
      (won.length?'<div class="lbShop">'+won.map(id=>btn('display.'+id,medals[id]+'<em>'+(f['liberte.vitrine']===id?'Ranger':'Exposer')+'</em>',f['liberte.vitrine']===id?'on':'')).join('')+'</div>':'<p>Remporte un duel contre Kôri ou termine la fête pour obtenir ton premier trophée.</p>')
  }
  function streets(){
    return row('La quatrième passe'+(f['liberte.quatrieme']?' · Accomplie':''),'Rejoins Akiho et Rinji à gauche du relais, de jour ou au crépuscule, par temps sec. Reviens après la nuit des cloches.')+
      row('Les brochettes d’Ita','À droite du relais, aide la marchande à préparer les commandes de dango. Écoute les deux voisines un peu plus au sud.')+
      row('Leçon de rue','Aborde les ninjas à l’entraînement sur la grand-rue, côté ouest du relais ou près du pont.')+
      head('Déplacements ninja')+'<p>Sprinte contre un mur. Au rebord, relâche la direction pour te suspendre, avance pour monter ou recule pour lâcher. Saute pendant la montée pour rebondir.</p><p>À l’est du pont, sprinte et saute vers les branches. Garde les deux commandes enfoncées pour continuer. Sur la rivière, le sprint accélère ta foulée.</p>'
  }
  function office(){
    if(save.rank<4)return '<p>Le conseil s’ouvre après ton investiture au grade de Hokage.</p>'+row('Gérer Konoha','Affecte les ressources du village aux remparts ou aux soins. Tu peux aussi proposer un accord commercial à Suna.')+row('Diriger les équipes','Choisis une mission. Les ninjas travaillent pendant que tu explores le monde et reviennent avec un rapport.')
    const active=f['liberte.mission'], remaining=Math.ceil(f['liberte.retour']-save.seconds)
    const stats='<p>Rapports reçus · '+(f['liberte.rapports']||0)+'</p>'
    if(active && missions[active])return stats+row(missions[active][0],remaining>0?'Retour dans '+remaining+' s de jeu. Ferme le journal pour continuer.':'L’équipe est rentrée.',btn('report','Lire le rapport','hot',remaining>0))
    return stats+head('Décret en vigueur')+Object.entries(policies).map(([id,[name,desc]])=>row(name,desc,btn('policy.'+id,f['liberte.decret']===id?'En vigueur':'Adopter',f['liberte.decret']===id?'on':''))).join('')+
      head('Envoyer une équipe')+Object.entries(missions).map(([id,[name,team]])=>{
        const {seconds,pay}=order(save,id)
        return row(name,team+' · '+seconds+' s · '+pay+' ryôs',btn('dispatch.'+id,'Envoyer'))
      }).join('')
  }
  const pages={piste:pistes,chez:home,train:dojo,village:streets,bureau:office}
  function html() {
    return '<div class="lb"><div class="lbNav" role="navigation" aria-label="Liberté">'+Object.entries(sections).map(([id,[title,detail,path]])=>btn('nav.'+id,icon(path)+'<span>'+title+'<small>'+detail+'</small></span>',id===section?'on':'')).join('')+'</div><div class="lbMain"><div class="lbHead"><small>Konoha &nbsp; / &nbsp; Liberté</small><h3>'+sections[section][0]+'</h3></div><div class="lbPaper">'+
      (message?'<p role="status" class="lbMessage">'+esc(message)+'</p>':'')+pages[section]()+'</div></div></div>'
  }
  function mount() {
    cancelAnimationFrame(raf)
    const line=dialog.querySelector('.lbLane b')
    if(!practice || !line)return
    const p=practice, spec=training(p.id,p.n,p.hits,ports.still)
    function tick(time) {
      if(!dialog.open || !line.isConnected || p!==practice)return
      p.start??=time
      p.pos=spec.pos((time-p.start)/1000)
      line.style.left=p.pos*100+'%'
      raf=requestAnimationFrame(tick)
    }
    raf=requestAnimationFrame(tick)
  }
  function act(key){
    const [action,id]=key.split('.')
    message=''
    if (action==='nav')select(id)
    if (action==='track') {
      const p=locations(save).find(p=>p.id===id)
      if(!p||p.locked||p.done)return
      f['liberte.suivi']=f['liberte.suivi']===id?'':id
      ports.change?.()
      dialog.close()
      return
    }
    if(action==='home' && ports.canVisit?.()){
      dialog.close()
      ports.visit()
      return
    }
    if(action==='team') return 'team'
    if(action==='start' && level(save,id)<5){
      practice={id,n:level(save,id),hits:0}
      return 'hit'
    }
    if(action==='cancel')leave()
    if(action==='hit' && practice) {
      const {id,n,hits,pos}=practice
      const {centre,width}=training(id,n,hits,ports.still)
      if (pos!==undefined && Math.abs(centre-pos)<=width) {
        if(hits===2) {
          if(earn(save,id,n))message=arts[id][0]+' · niveau '+(n+1)+' acquis !'
          practice=null
          ports.change?.()
          return 'start.'+id
        }
        practice={id,n,hits:hits+1}
        message='Bien placé ! Encore '+(2-hits)+'.'
      } else {
        practice={id,n,hits}
        message='Hors de la zone. Garde tes réussites et réessaie.'
      }
      return 'hit'
    }
    if(action==='buy')furnishing(save,id)
    if(action==='display')display(save,id)
    if(action==='guest')invite(save,f['liberte.invite']===id?'':id)
    if(action==='policy' || action==='dispatch' || action==='report')
      message=council(save,({policy:'decret',dispatch:'envoyer',report:'rapport'})[action],id)||''
    ports.change?.()
    return action==='cancel'||action==='dispatch'||action==='report'?'nav.'+section:key
  }
  return {html,act,mount,leave,select}
}
