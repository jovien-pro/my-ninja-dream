import { arcs } from './journeys.js'
import { teamState } from './squadStory.js'
import { selection } from './saga/monde/squad.js'
import { prepare } from './discipline.js'

export const ranks = ['Académie', 'Genin', 'Chûnin', 'Jônin', 'Hokage']
export const affinities = {
  wind: { name: 'Vent', skill: 'Une ruée pour fondre sur ta cible', moves: ['Plume du vent', 'Pas de la bourrasque', 'Ouragan des cimes'], kind: 'rush' },
  water: { name: 'Eau', skill: 'Une prison d’eau pour immobiliser', moves: ['Perle de pluie', 'Prison des marées', 'Vague des mille sources'], kind: 'bind' },
  fire: { name: 'Feu', skill: 'Un éventail de braises à distance', moves: ['Braise vive', 'Salve de braises', 'Incendie des sommets'], kind: 'volley' },
}

// Distinctions are optional. A replay may award a missed one, never a second salary.
export const honors = {
  guard: ['Main légère', 'Gagne sans subir de dégâts.', (run) => !run.wounded],
  relay: ['Courrier express', 'Franchis les six portiques en 10 s.', (run) => run.seconds <= 10],
  stealth: ['Pas de velours', 'Récupère les trois pages sans alerte.', (run) => run.clean],
  master: ['Deux écoles', 'Alterne quatre fois entre frappes et techniques.', (run) => run.switches >= 4],
  rescue: ['Premiers secours', 'Stabilise les trois blessés en 20 s.', (run) => run.seconds <= 20],
  siege: ['Rempart intact', 'Intercepte les neuf orbes.', (run) => run.clean],
  kuzuri: ['Paratonnerre', 'Évite tous les éclairs au sol.', (run) => run.final && !run.storm.struck],
  summit: ['À mains nues', 'Atteins le sommet sans super saut.', (run) => !run.lifted],
}
export const distinction = (part) => honors[part.enemy || part.type]

export const talents = [
  { id: 'breath', name: 'Souffle long', cost: 160, text: 'Ton chakra revient 35 % plus vite.' },
  { id: 'guard', name: 'Doublure de soie', cost: 230, text: 'Tu encaisses 15 % de dégâts en moins en duel.' },
  { id: 'steps', name: 'Sandales souples', cost: 180, text: 'Esquive et super saut coûtent 40 % de chakra en moins.' },
  { id: 'spark', name: 'Sceau de l’aube', cost: 340, text: 'Tes techniques se rechargent 25 % plus vite.' },
  { id: 'light', name: 'Dernière lueur', cost: 440, text: 'Une fois par duel, tu récupères 30 PV après un coup qui devrait te mettre K.-O.' },
]

// Each entry is one checkpoint. A choice is committed with its reward to keep
// the story, the learned techniques and the player's purse on the same page.
export const story = [
  {
    id: 'bell', type: 'mudra', title: 'Une place vide', place: 'Académie ninja',
    intro: 'À l’appel, la clochette du pupitre vide sonne toute seule. Naruto s’accroupit. « Hé, la craie bouge ! » Trois signes se dessinent sur le bois.',
    goal: 'Entre dans la classe, retrouve le pupitre vide et reproduis les signes.',
    tip: 'Avance vers la clochette avec ZQSD ou WASD, ou pousse le stick de gauche.',
    end: 'Sous les signes, un nom apparaît. « Nao », lit Iruka. Isao referme le registre. Naruto glisse le bout de craie dans sa poche.',
  },
  {
    type: 'targets', title: 'Le fil du souffle', place: 'Dojo des cerisiers',
    intro: 'Isao lance trois feuilles en l’air. « Un bol de nouilles par cible ratée. » Sasuke suit des yeux la première. « Regarde. Quelqu’un a écrit dessus. »',
    goal: 'Brise trois des cinq cibles du dojo.',
    tip: 'Tourne la caméra vers une cible et lance ta première technique (1 ou son icône). Tu peux aussi frapper de près en maintenant U ou Frappe.',
    end: 'Isao ramasse une feuille. Elle porte le même nom. « Nao a passé cet examen avant toi. Il n’est jamais rentré de sa première mission. »',
  },
  {
    first: {
      type: 'twins', title: 'Le bal des doubles', place: 'Chemin de la Grande porte',
      intro: 'Deux yeux de verre barrent le passage. Naruto envoie un clone de chaque côté. « À toi ! » Isao déplie le parchemin qui va enregistrer tes pas.',
    },
    type: 'fight', enemy: 'guard', title: 'Le prix du bandeau', place: 'Grande porte',
    intro: 'Tu tends la main. Le bandeau part en fumée. « Moi aussi, j’ai appris à faire des doubles. » Genjirô tapote le vrai bandeau à sa ceinture et abaisse sa lance.',
    goal: 'Remporte ton examen contre Genjirô.',
    tip: 'Avance et appuie sur U ou Frappe pour enchaîner. Pare avec C ou Garde. Esquive avec X ou l’éclair bleu.',
    end: 'Genjirô noue ton bandeau. Il grave une nouvelle entaille sur sa lance. « Je la refermerai le soir où tu rentreras. »',
    promotion: 1,
  },
  {
    type: 'relay', title: 'Un pli pour la tour', place: 'Avenue du Hokage', rank: 'D',
    intro: 'Ta solde tient dans une enveloppe. Le messager Keita t’en confie une seconde. « Si le papier commence à chanter, surtout, ne t’arrête pas. » Il chante déjà.',
    end: 'La cire fond. Sur la carte détrempée, un hameau de la vallée a été rayé. Shikamaru suit du doigt le tracé des canaux. « Pourquoi envoyer toute l’eau là ? »',
  },
  {
    type: 'clues', title: 'Le pas de trop', place: 'Grand pont', rank: 'C',
    intro: 'Daichi a bouclé le pont. Dans la boue, une seule piste. Akamaru renifle la rambarde et aboie deux fois. Kiba fronce les sourcils. « Deux odeurs. »',
    goal: 'Examine les trois traces et identifie le porteur du pli.',
    tip: 'Approche chaque éclat doré, dans l’ordre que tu veux. Tu pourras relire tes indices avant de répondre.',
    end: 'Acculé, le musicien te tend sa clochette. C’est Nao. Il prend la fuite au moment où les gardes arrivent.',
    choice: {
      key: 'trail', prompt: 'Genjirô te laisse choisir la suite.',
      options: [
        ['chase', 'Le rattraper', 'Affronte Nao sur les hauteurs. Tu apprendras sa parade.'],
        ['listen', 'Écouter sa clochette', 'Déchiffre un message secret. Tu apprendras à soigner.'],
      ],
    },
  },
  {
    type: 'code', title: 'Le langage des cloches', place: 'Sentier de la forêt', rank: 'C',
    intro: 'Trois notes montent du bois. Naruto sort le bout de craie et tape le même rythme sur la rambarde. Une quatrième note lui répond, du côté du sanctuaire.',
    goal: 'Suis le tintement jusqu’au sanctuaire. Retrouve la lanterne et déchiffre les trois notes du mot de passe.',
    tip: 'Chaque tentative indique combien de notes sont justes et combien sont mal placées. Un symbole ne sert qu’une fois.',
    end: '« Le conseil a effacé les noms des habitants de la vallée. On veut détourner la crue vers eux. » Au dos du pli, Nao a copié un geste de soin.',
    alternate: {
      type: 'fight', enemy: 'nao', title: 'Le fugitif', place: 'Hauteurs du village', rank: 'C',
      intro: 'Sasuke te hisse sur le toit. Nao pivote. « Si je m’arrête, ils ouvriront les vannes. » Son premier coup vise l’enveloppe, le deuxième ton poignet.',
      goal: 'Désarme Nao avant qu’il détruise la carte.',
      tip: 'Sa rafale frappe à distance. Esquive de côté, puis avance avec une esquive pour le rejoindre.',
      end: 'Tu apprends sa garde. Nao te montre la vallée sur la carte. « La crue qu’on détourne pour sauver le village va engloutir ces maisons. »',
    },
  },
  {
    first: {
      type: 'scrolls', title: 'L’encre du traître', place: 'Salle des examens', rank: 'B',
      intro: 'Kakashi renverse un encrier. Sur une copie, l’encre glisse sans laisser de trace. « On a échangé un rapport. Trouvez le porteur du sceau avant son départ. »',
      goal: 'Récupère les dépositions en classe et à l’étage. Identifie le porteur du sceau et démasque le menteur.',
      tip: 'Le bon itinéraire contredit une seule déposition. Compare les traces des quatre équipes.',
    },
    type: 'stealth', title: 'Les yeux du sanctuaire', place: 'Forêt du Sud', rank: 'B', hour: 2,
    intro: 'Hinata scrute les branches avec son Byakugan. « Trois pages du registre. Les yeux de chakra sont reliés au papier. À la deuxième alerte, tout brûle. »',
    end: 'La pluie roule sur les pages sans les mouiller. Sous la signature du conseil, tu reconnais le cachet du maître des écluses, Kuzuri.',
  },
  {
    type: 'fight', enemy: 'master', title: 'Le défi du maître', place: 'Arène couverte des examens', rank: 'B',
    intro: 'L’arène scande ton nom. Ton adversaire retire son masque. Isao ! « Ce que tu portes pourrait déclencher une guerre. Montre-moi que tu sauras le défendre. »',
    goal: 'Bats Isao dans l’arène couverte pour authentifier le registre.',
    tip: 'Active le sceau du dojo. Face à Isao, alterne entre coups et techniques pour percer sa garde.',
    end: 'Kakashi verse une goutte d’encre sur le registre. Elle roule. « Encore un faux. » Isao te passe sa veste. « Prends la tête de l’équipe. Trouve l’original. »',
    promotion: 2,
  },
  {
    type: 'echo', title: 'Un phare sans lumière', place: 'Kiri · Phare de la Brume', rank: 'B', hour: 2,
    intro: 'Suigetsu émerge au pied du phare. « J’ai vu le registre dans la soute. Kuzuri a éteint le feu. Si tu ne guides pas le navire, il finira sur les rochers. »',
    goal: 'Rejoins la balise du phare et accorde ses trois fréquences.',
    tip: 'Les ondes te guident même si le son est coupé.',
    end: 'La coque racle le quai. Dans la soute, le registre donne les vrais ordres. Les écluses doivent partager la crue entre les quatre canaux.',
  },
  {
    type: 'seal', title: 'La ville sous la pluie', place: 'Ame · Stations de pompage', rank: 'A',
    intro: 'Les oiseaux de papier de Konan se posent sur trois pompes. « Kuzuri a inversé les sceaux. » Sous la pluie, une plaque commence à se soulever.',
    goal: 'Atteins les pompes et rétablis le circuit de chakra.',
    tip: 'Pars des connexions en bordure, elles ont moins de directions possibles.',
    end: 'Les pompes repartent. Une première vague a déjà franchi la digue de Konoha. Sur ta radio, trois appels se superposent.',
  },
  {
    type: 'rescue', title: 'Trois voix sur la rive', place: 'Grand pont', rank: 'A', hour: 1,
    intro: 'Sakura soulève une poutre du marché. « Je tiens le toit ! Occupe-toi des trois blessés. » Sur les berges et le pont, des fusées vertes percent la brume.',
    end: 'Une fille ouvre les yeux. Sakura fait tinter ta clochette. La petite fredonne la suite. « C’est la chanson de mon frère. Vous avez retrouvé Nao ? »',
  },
  {
    first: {
      type: 'dispatch', title: 'La carte aux quatre épingles', place: 'Hôpital de Konoha · Poste de secours', rank: 'A',
      intro: 'Tsunade pose quatre épingles sur ta carte. « La crue coupe les routes derrière nos équipes. Chacune ne pourra atteindre qu’un quartier. À toi de les répartir. »',
      goal: 'Complète la carte aux archives du premier étage, puis répartis les secours.',
      tip: 'Croise les spécialités et les contraintes de chaque lieu.',
    },
    type: 'escort', title: 'On rentre ensemble', place: 'Refuge de la porte Sud', rank: 'A', hour: 1,
    intro: 'Les familles du bois sont à l’abri. Neji scrute les vannes. « Les deux pisteurs de Loutre sont coincés derrière. L’un d’eux tient à peine debout. »',
    end: 'À l’aube, les deux pisteurs nouent une tresse à ton poignet. Isao y glisse l’insigne de Jônin. « Le jour où tu as pris la tête de cette équipe, j’ai commencé à compter. Tout le monde est là. »',
    promotion: 3,
  },
  {
    type: 'council', title: 'Le poids d’un ordre', place: 'Conseil de Konoha', rank: 'S',
    intro: 'Shikamaru déplie la carte du hameau rayé. « Si Kuzuri brise la porte, le torrent atteindra la tour. Trois missions, deux unités. Laquelle on laisse tomber ? »',
    goal: 'Rejoins la carte au bureau du Hokage et choisis les deux quartiers à protéger.',
    tip: 'Tes ordres changeront le dernier duel et le sort de la vallée.',
    end: 'Les capitaines se dispersent. À l’horizon, une rangée d’orbes s’allume. Kuzuri a armé les mécanismes de la digue.',
  },
  {
    type: 'siege', title: 'Tenir la porte', place: 'Grande porte', rank: 'S', hour: 2,
    intro: 'Gaara étend un pont de sable sous les derniers réfugiés. Genjirô cale la porte avec sa lance. « Les orbes ! Dès qu’ils virent au rouge, interpose-toi ! »',
    end: 'La porte tient. Une lourde clé tombe sur les pavés. Kuzuri est passé par les souterrains. Tu reconnais le tintement de sa ceinture dans ton dos.',
  },
  {
    type: 'fight', enemy: 'kuzuri', title: 'Le maître des écluses', place: 'Parvis de la tour', rank: 'S', hour: 2,
    intro: '« Je protégerai Konoha, même si je dois effacer toute la vallée. » Kuzuri brise la clé en deux. La dernière vanne répond encore à son chakra.',
    goal: 'Arrête Kuzuri. À mi-vie, il déchaîne la foudre.',
    tip: 'Quand le cercle rouge apparaît, quitte la zone avant que la foudre tombe. Sa protection faiblit après chaque éclair.',
    end: 'Kuzuri lâche prise. Du bout de sa lame, Sasuke suit un fil de chakra. « La vanne est encore bloquée. » Sur le toit, une clochette répond à celle de Nao.',
  },
  {
    type: 'summit', title: 'Plus haut que la crue', place: 'Tour du Hokage', rank: 'S', hour: 1,
    intro: 'À chaque étage, un clone de Naruto passe la tête par la fenêtre. « Le sceau est sur le toit ! » Tout en haut, le vrai Naruto agite une clochette.',
    end: 'Tu poses la clochette dans le sceau. Les quatre canaux s’ouvrent ensemble. En bas, la vallée répond par une centaine de petites cloches.',
  },
  {
    type: 'oath', title: 'La dernière entaille', place: 'Bureau du Hokage',
    intro: 'Des années plus tard, Isao revient pour ton investiture. Nao s’assoit à côté de lui. Genjirô, désormais à la retraite, referme enfin la dernière entaille. Le village attend tes premiers mots.',
    goal: 'Reprends la clochette de Nao au bureau du Hokage et prononce ton serment.',
    tip: 'Ce serment restera inscrit dans ton journal.',
    end: 'À la rentrée, Naruto tend son vieux bout de craie à Nao. « À toi de faire l’appel. » Au pupitre autrefois vide, un enfant de la vallée lève la main.',
    promotion: 4,
    choice: {
      key: 'oath', prompt: 'Quel sera ton premier décret de Hokage ?',
      options: [
        ['school', 'Ouvrir les portes de l’Académie', 'Les enfants de la vallée étudieront avec ceux du village.'],
        ['watch', 'Fonder la garde des rivières', 'Toutes les rives auront leurs propres équipes de secours.'],
        ['council', 'Partager le conseil', 'Chaque hameau aura une voix au conseil de Konoha.'],
      ],
    },
  },
]

export const patrols = [
  { type: 'fight', title: 'Le duel sans chakra', place: 'Stade des épreuves', enemy: 'fist', rule: 'bare',
    intro: 'Le maître du stade veut une démonstration de taijutsu pour ses élèves.', goal: 'Gagne sans technique. Les esquives et les sauts restent permis.',
    tip: 'Appuie sur C ou Garde juste avant le contact pour ouvrir une riposte.', end: 'Toute la tribune imite ta garde.' },
  { type: 'fight', title: 'La relève de nuit', place: 'Grande porte', hour: 2, enemy: 'watch', rule: 'hold',
    intro: 'La garde répète une évacuation de nuit. Une éclaireuse doit tenter de te déloger.', goal: 'Tiens 30 secondes ou remporte le duel.',
    tip: 'Utilise les soins ou les parades pour gagner du temps.', end: 'Le dernier chariot est en sécurité.' },
  { type: 'fight', title: 'La course à la foudre', place: 'Hauteurs du village', enemy: 'storm', rule: 'rush',
    intro: 'Nao a perfectionné sa maîtrise de la foudre et veut mesurer tes progrès.', goal: 'Remporte le duel en moins de 35 secondes.',
    tip: 'Tes nouvelles techniques de Hokage frappent fort. Enchaîne-les avec tes attaques aériennes.', end: 'Nao te salue. « On remet ça quand tu veux. »' },
]
// Two rounds can share a chapter. Existing saves without a round start at its first trial.
export function chapter(save, index = save.index, round = index === save.index ? save.round : 0) {
  const part = story[index] ?? patrols[index - story.length]
  if (part?.first && !round) return part.first
  return part?.alternate && save.trail === 'chase' ? part.alternate : part
}

const exams = [
  { rank: 1, title: 'Le bandeau', rounds: [story[1], story[2].first, story[2]] },
  { rank: 2, title: 'Le tournoi', rounds: [story[6].first, story[6], story[7]] },
  { rank: 3, title: 'La grande crue', rounds: [story[10], story[11].first, story[11]] },
]
export function examination(m) {
  const exam = exams.find(({ rounds }) => rounds.includes(m))
  return exam && { ...exam, step: exam.rounds.indexOf(m), rounds: exam.rounds.map(round => round.title) }
}

export function grade(index) {
  return story.slice(0, index).reduce((r, row) => row.promotion ?? r, 0)
}
export function pay(index) {
  return [40, 65, 110, 150, 200][grade(index)]
}

export function school(save) {
  const a = save.affinity
  const { kind, moves } = affinities[a]
  const role = grade(save.index)
  const arts = []
  function add(name, style, form, rank, id) {
    arts.push(prepare({ name, style, kind: form, rank, original: true }, 'voyage', id))
  }
  add(moves[0], a, 'shot', 'D', 0)
  if (save.index >= 1) add('Écho des mains', 'chakra', 'burst', 'D', 1)
  if (role >= 1) add(moves[1], a, kind, 'C', 2)
  if (save.index >= 6) {
    if (save.trail === 'chase') add('Garde du fugitif', 'chakra', 'guard', 'B', 3)
    else add('Baume de Nao', 'heal', 'heal', 'B', 4)
  }
  if (role >= 2) add('Double de papier', 'paper', 'clone', 'B', 5)
  if (save.index >= 10) add('Faille de la digue', 'earth', 'field', 'A', 6)
  if (role >= 3) add(moves[2], a, a === 'wind' ? 'shot' : a === 'water' ? 'beam' : 'field', 'A', 7)
  if (save.index >= 14) add('Onde du rempart', 'chakra', 'burst', 'S', 8)
  if (role >= 4) add('Serment des quatre rives', 'heal', 'mode', 'S', 9)
  return { arts, defaults: arts.map((art) => art.id), groups: ['Tirs', 'Salves et jets', 'Zone', 'Combat', 'Soutien', 'Alliés'] }
}

export function fresh(name, affinity) {
  return { version: 1, name: name.trim().slice(0, 18) || 'Aki', affinity, index: 0, money: 0, talents: [],
    team: teamState(), journeys: {}, records: {}, medals: [], seed: Math.floor(Math.random() * 1e6), failures: 0, round: 0, friends: [] }
}
export const saveKey = 'konoha.adventure.v1'
export function restore(raw) {
  try {
    const s = JSON.parse(raw)
    if (s?.version !== 1 || !Object.hasOwn(affinities, s.affinity) || typeof s.name !== 'string' ||
      !s.name.length || s.name.length > 18 || !Number.isInteger(s.index) || s.index < 0 || s.index > story.length ||
      !Number.isSafeInteger(s.money) || s.money < 0 || !Number.isInteger(s.seed) ||
      !Array.isArray(s.talents) || !s.talents.every((id) => talents.some((t) => t.id === id)) ||
      !Number.isInteger(s.failures) || s.failures < 0 || !s.records || typeof s.records !== 'object') return null
    s.team = teamState(s.team)
    if ('squad' in s) s.squad = grade(s.index) ? selection(s.squad) : []
    s.journeys = Object.fromEntries(Object.entries(s.journeys || {}).filter(([key,value]) =>
      Object.hasOwn(arcs,key) && Number.isInteger(value) && value>=1 && value<=arcs[key].length))
    s.round = s.round === 1 && story[s.index]?.first ? 1 : 0
    s.friends = Array.isArray(s.friends) ? [...new Set(s.friends.filter((key) => ['music','ramen','fishing'].includes(key)))] : []
    if (s.friends.length !== 3 || !['read','send'].includes(s.letter)) delete s.letter
    s.medals = Array.isArray(s.medals) ? [...new Set(s.medals.filter((key) => Object.hasOwn(honors, key)))] : []
    if (s.index >= 5 && !['listen', 'chase'].includes(s.trail)) return null
    if (s.index >= 13 && (!Array.isArray(s.orders) || s.orders.length !== 2 ||
      new Set(s.orders).size !== 2 || !s.orders.every((x) => ['bank', 'armor', 'spy'].includes(x)))) return null
    if (s.index === story.length && !story.at(-1).choice.options.some(([id]) => id === s.oath)) return null
    return s
  } catch { return null }
}
