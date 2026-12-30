// Autour du troisième et du quatrième examen : le calme d'avant, le silence d'après.
// Ce qui se joue pendant les examens est dans src/saga/examens/ (chantier 14).
// Faits que l'examen des huit enfants laisse, et où on en reparle :
//   jonin.gue    koma, takeru           qui tenait la main de Koma au gué (coeur.takeru.neuf, ici)
//   jonin.lui    couvrir, rappeler      ce que le héros crie à Takeru dans la crue (coeur.kaede.troisieme, crue.js)
//   jonin.sucre  isao, koma, takeru     à qui va le dernier sucre (coeur.isao.appel, quotidien.js)
// Et celui de la passation :
//   passation.porte  lever, demander    comment Azu est sortie avec ses huit lanternes (coeur.yorie.oui, ici ; coeur.genjiro.entaille, conseil.js)
const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })
const quartier = (ward, ahead, side, name, more) => ({ site: 'konoha', ward, ahead, side, name, ...more })
const oubli = { not: 'liens.takeru.retour' }
const retour = { flag: 'liens.takeru.retour' }
const si = (fait, valeur) => ({ is: [fait, valeur] })

export const talks = {
  // Troisième examen : rendre tout le monde
  'coeur.yorie.report': { who: 'yorie', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'On ne fait pas passer un examen dans une école où des gens dorment. J’ai une grand-mère dans ma salle de calcul. Elle ronfle, et je n’ose pas la corriger.', { mood: 'colère' }],
        ['yorie', 'Bonjour. Enlève tes chaussures. Il y a quelqu’un sous chaque table.', { mood: 'ruse' }],
        ['hero', 'Isao a raison. Reportez-le. Ces gens n’ont plus de maison depuis avant-hier.'],
        ['yorie', 'On reporte beaucoup, au conseil. C’est comme ça qu’il y a un pont à réparer depuis onze ans.', { mood: 'doute' }],
        ['isao', 'Et les petits ne ferment pas l’œil. Dès qu’il pleut, ils comptent les gouttes. À voix haute. Dans l’ordre.', { mood: 'peine' }],
        ['yorie', 'Justement. J’ai huit enfants qui ont peur de l’eau, et un examen sur les bras. Je n’aime pas avoir deux problèmes. Je les mets ensemble, ils se tiennent compagnie.', { mood: 'ruse' }],
        ['hero', 'Ce sont les enfants qui passent l’examen ?', { mood: 'doute' }],
        ['yorie', 'Non, toi. Eux, ils jouent. Arrange-toi pour qu’ils ne voient jamais la différence.', { shot: 'close' }],
        ['shinobi.tsunade', 'J’ai posté deux médecins à la berge. Si un enfant veut arrêter, tu me le ramènes. Même s’il sourit en le disant.'],
        ['isao', 'Et l’examen ?'],
        ['shinobi.tsunade', 'Il y aura d’autres examens, Isao.', { shot: 'close' }],
      ],
      pick: [
        { text: 'Non. Pas avec eux.', to: 'refus' },
        { text: 'Et si ça tourne mal ?', to: 'mal' },
        { text: 'Qu’est-ce que je dois réussir ?', to: 'reussir' },
      ],
    },
    refus: {
      say: [
        ['yorie', 'Bien. Si tu avais dit oui tout de suite, je rangeais mon tricot et je rentrais chez moi.', { mood: 'joie' }],
        ['yorie', 'Maintenant, viens quand même. Il me fallait quelqu’un que ça dérange.'],
      ],
      to: 'fin', do: { set: ['trois.yorie', 'refus'] },
    },
    mal: {
      say: [
        ['yorie', 'Ça tournera mal. Il y a huit enfants, une rivière et Takeru.', { mood: 'ruse' }],
        ['isao', 'Vous voyez pourquoi je crie.', { mood: 'colère' }],
        ['yorie', 'Je ne regarderai pas si ça tourne mal. Je regarderai où tu seras à ce moment-là.', { shot: 'close' }],
      ],
      to: 'fin', do: { set: ['trois.yorie', 'mal'] },
    },
    reussir: {
      say: [
        ['yorie', 'À les rendre. J’en prête huit, j’en veux huit.'],
        ['hero', 'C’est tout ?'],
        ['yorie', 'Demande à Isao si c’est tout.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['trois.yorie', 'reussir'] },
    },
    fin: {
      say: [
        ['yorie', 'Et avec leurs deux chaussures chacun. J’ai signé un papier pour les chaussures.', { mood: 'ruse' }],
        ['isao', 'Je serai au bord. Avec une liste, une lampe et du sucre.', { mood: 'peur' }],
        ['hero', 'Vous ne dormez pas non plus.'],
        ['isao', 'J’ai une grand-mère dans ma salle de calcul.', { mood: 'épuisé' }],
      ],
    },
  } },

  'coeur.takeru.banc': { who: 'takeru', start: [{ if: retour, to: 'r' }, 'a'], nodes: {
    a: {
      say: [
        ['takeru', 'C’est l’heure. Vas-y, dis-le.'],
        ['hero', '{nom}.'],
        ['takeru', 'Toujours rien derrière. Mais je commence à l’attendre, vers cette heure-ci. C’est déjà quelque chose, non ?', { mood: 'doute' }],
        ['takeru', 'Isao dit qu’on a déjà passé un examen ensemble. Il dit que j’étais insupportable. J’étais comment ?', { mood: 'ruse' }],
        ['hero', 'Tu avais froid. En plein soleil. Et tu m’as dit quelque chose, juste avant d’y aller.'],
        ['takeru', 'Quoi ?', { mood: 'doute' }],
        ['hero', '« Là-dedans, je ne te connais pas. »', { mood: 'peine', shot: 'close' }],
        ['takeru', 'Eh bien. Je tiens mes promesses, dis donc.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Tu mentais.', to: 'mentais' },
        { text: 'Et dehors, je te devais une revanche.', to: 'revanche' },
        { text: '[Sautiller sur place]', to: 'sauter' },
      ],
    },
    mentais: {
      say: [
        ['takeru', 'Je mentais bien ?', { mood: 'doute' }],
        ['hero', 'Très mal.'],
        ['takeru', 'Bon. Il y a au moins une chose qui n’a pas bougé.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['trois.banc', 'mentais'] },
    },
    revanche: {
      say: [
        ['takeru', 'J’avais perdu ?', { mood: 'colère' }],
        ['hero', 'Le pont était humide.'],
        ['takeru', 'Je ne me souviens de rien, et je suis quand même vexé. C’est très mal rangé, une tête.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['trois.banc', 'revanche'] },
    },
    sauter: {
      say: [
        ['takeru', 'Qu’est-ce que tu fais ?', { mood: 'doute' }],
        ['hero', 'Ça soigne le froid de l’intérieur. C’est toi qui me l’as appris.'],
        ['takeru', 'C’est complètement idiot.', { mood: 'doute' }],
        ['takeru', 'Attends. Ça marche.', { mood: 'joie' }],
      ],
      to: 'fin', do: [{ set: ['trois.banc', 'sauter'] }, { bond: ['takeru', 1] }],
    },
    fin: {
      say: [
        ['takeru', 'Ce soir, il y a des petits. Si je m’embrouille, si je ne sais plus qui tu es, là, au milieu. Tu fais quoi ?', { mood: 'peur' }],
        ['hero', 'Je te redis mon nom.'],
        ['takeru', 'Et si on n’a pas le temps ?', { mood: 'peur' }],
        ['hero', 'Je crie le tien.', { shot: 'close' }],
        ['takeru', 'D’accord. Le mien, je tourne la tête.', { mood: 'calme' }],
      ],
    },
    r: {
      say: [
        ['takeru', 'Je ne m’échauffe pas. J’ai froid.', { mood: 'ruse' }],
        ['hero', 'Arrête.'],
        ['takeru', 'C’est une tradition. Là, normalement, je te regarde très sérieusement, et je dis : « Là-dedans, je ne te… »', { mood: 'joie' }],
        ['hero', 'Ne redis jamais ça.', { mood: 'colère', shot: 'close' }],
        ['takeru', 'Pardon. C’était drôle, dans ma tête.', { mood: 'peine' }],
        ['takeru', 'Il y a encore un peu d’écho, dans ma tête. Alors je meuble.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Redis-la à l’endroit.', to: 'endroit' },
        { text: 'Tu me dois toujours une revanche.', to: 'dette' },
        { text: '[S’asseoir contre lui]', to: 'asseoir' },
      ],
    },
    endroit: { say: [['takeru', 'Là-dedans, je te connais. Par cœur. C’est même pénible, il n’y a plus de surprise.', { mood: 'joie' }]], to: 'ordre', do: { set: ['trois.banc', 'endroit'] } },
    dette: {
      say: [
        ['takeru', 'C’est toi qui m’en dois une ! Le pont était humide !', { mood: 'colère' }],
        ['hero', 'Je vérifiais.', { mood: 'ruse' }],
        ['takeru', 'C’est petit. Refais-le demain.', { mood: 'joie' }],
      ],
      to: 'ordre', do: { set: ['trois.banc', 'dette'] },
    },
    asseoir: { say: [['takeru', 'Voilà. Maintenant, on est deux à avoir froid. C’est mieux réparti.', { mood: 'calme' }]], to: 'ordre', do: [{ set: ['trois.banc', 'asseoir'] }, { bond: ['takeru', 1] }] },
    ordre: {
      say: [
        ['takeru', 'Ce soir, il y a des petits. Si l’un de nous deux tombe, l’autre continue avec les huit. C’est un ordre.', { mood: 'peur' }],
        ['hero', 'Tu continuerais, toi ?'],
        ['takeru', 'Non.', { shot: 'close' }],
      ],
    },
  } },

  'coeur.takeru.neuf': { who: 'takeru', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Chut. J’en ai un sur le bras. Il s’est endormi au milieu d’une question.', { mood: 'épuisé' }],
        ['hero', 'Quelle question ?'],
        ['takeru', '« Est-ce que l’eau, elle… » J’attends la suite depuis tout à l’heure. J’ai une crampe.', { mood: 'joie' }],
        ['isao', 'Huit enfants. Quinze chaussures.', { mood: 'doute' }],
        ['hero', 'Au gué, je tenais Koma par la main. J’ai senti son pied nu, et je n’ai rien dit.', { mood: 'peine', if: si('jonin.gue', 'koma') }],
        ['isao', 'Moi non plus, un jour, je n’ai rien dit. Toi, tu as fait demi-tour.', { mood: 'peine', shot: 'close', if: si('jonin.gue', 'koma') }],
        ['takeru', 'Celle qui manque, c’est pour moi. Je tenais Koma par la main, au gué. J’ai vu son pied, et je n’ai rien dit.', { mood: 'peine', if: si('jonin.gue', 'takeru') }],
        ['isao', 'Tu me raconteras ça demain, sans personne sur le bras. Ce soir, ils sont tous là. J’ai vérifié à la main.', { mood: 'calme', if: si('jonin.gue', 'takeru') }],
        ['isao', 'Je dirai seize. C’est la première fois que je triche sur une copie. Bonne nuit.', { mood: 'joie' }],
        ['takeru', 'Attends, toi. Tout à l’heure, quand tu les as comptés à voix haute.', { mood: 'doute' }],
        ['takeru', 'Tu as compté jusqu’à huit. Et après, tout bas, tu as dit : neuf.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Je t’ai compté.', to: 'compte' },
        { text: 'Je compte mal quand j’ai peur.', to: 'peur' },
        { text: '[Le montrer du doigt]', to: 'doigt' },
      ],
    },
    compte: {
      say: [
        ['takeru', 'Ah.', { mood: 'peine', shot: 'close' }],
        ['takeru', 'Préviens, la prochaine fois. J’ai un enfant sur le bras, je ne peux pas me moucher.', { mood: 'peine' }],
      ],
      to: 'fin', do: [{ set: ['trois.neuf', 'compte'] }, { bond: ['takeru', 1] }],
    },
    peur: {
      say: [
        ['takeru', 'Kaede jure que tu comptes très bien. Elle dit même que c’est à cause d’elle, et qu’elle s’excuse.', { mood: 'doute' }],
        ['takeru', 'Mais d’accord. Tu comptes mal. Je suis trop fatigué pour te contredire, et je préfère l’autre réponse.', { mood: 'peine' }],
      ],
      to: 'fin', do: { set: ['trois.neuf', 'peur'] },
    },
    doigt: {
      say: [
        ['takeru', 'Moi ? Je ne suis pas un enfant.', { mood: 'colère' }],
        ['hero', 'Non.'],
        ['takeru', 'Je n’ai pas dit que ça me déplaisait. J’ai dit que je n’étais pas un enfant.', { mood: 'joie' }],
      ],
      to: 'fin', do: [{ set: ['trois.neuf', 'doigt'] }, { bond: ['takeru', 1] }],
    },
    fin: {
      say: [
        ['takeru', 'Il n’y a toujours rien derrière ton nom. Mais il y a le mien, dans ton compte. Je vais dormir là-dessus.', { mood: 'calme', shot: 'close', if: oubli }],
        ['takeru', 'Tu fais ça depuis le début, tu sais. Une assiette, une plaque, une chaise. Il t’en faut toujours une de plus.', { mood: 'joie', shot: 'close', if: retour }],
        ['takeru', 'Aide-moi à me lever. Doucement. S’il se réveille, il va vouloir la réponse.', { mood: 'épuisé' }],
      ],
    },
  } },

  // Quatrième examen : le village répond
  'coeur.yorie.table': { who: 'yorie', start: 'a', nodes: {
    a: {
      say: [
        ['yorie', 'Cinq capitaines, une table, dix thés. Les cinq premiers ont refroidi pendant qu’ils se regardaient.', { mood: 'ruse' }],
        ['hero', 'Qu’est-ce qu’ils veulent ?'],
        ['yorie', 'La personne qui a fondu les cloches. Chacun veut arriver le premier. Chacun a une très bonne raison, avec un prénom dessus.', { mood: 'peine' }],
        ['kiyose', 'Moi, j’ai dit que j’irais avec mon hachoir. On m’a demandé de reposer mon hachoir.', { mood: 'colère' }],
        ['hero', 'On ne sait même pas où aller.'],
        ['yorie', 'Non. Mais le jour où on saura, quelqu’un descendra au nom de tout le monde. Ceux d’ici, ceux d’en face, et le monsieur qui dort dans ma baignoire.'],
        ['yorie', 'Et ce que cette personne décidera, on vivra dedans.', { mood: 'peur', shot: 'close' }],
        ['kiyose', 'Ils ont dit ton nom. Tous les cinq. Ils ne sont d’accord sur rien d’autre, même pas sur le sucre.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Je n’ai rien demandé.', to: 'demande' },
        { text: 'Et si je décide mal ?', to: 'mal' },
        { text: 'Pourquoi pas vous, Yorie ?', to: 'vous' },
      ],
    },
    demande: { say: [['yorie', 'C’est le meilleur argument en ta faveur. J’ai connu des gens qui demandaient. J’étais assise avec eux.', { mood: 'peine', shot: 'close' }]], to: 'fin', do: { set: ['passation.table', 'demande'] } },
    mal: {
      say: [
        ['kiyose', 'Pour moi, tu décideras mal. Tu n’as pas connu Kenta.', { mood: 'peine' }],
        ['kiyose', 'Je veux juste quelqu’un que ça empêche de dormir.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['passation.table', 'mal'] },
    },
    vous: { say: [['yorie', 'Parce que j’ai déjà signé une fois. On m’avait assuré que tout le monde était d’accord. Personne n’avait posé la question à tout le monde.', { mood: 'peine', shot: 'close' }]], to: 'fin', do: { set: ['passation.table', 'vous'] } },
    fin: {
      say: [
        ['hero', 'Alors c’est décidé ?'],
        ['yorie', 'Par cinq capitaines et une vieille dame. Autant dire par personne. Il manque les gens.'],
        ['kiyose', 'Vous votez comment, chez vous ? À main levée ?', { mood: 'doute' }],
        ['yorie', 'On a essayé. Une main, ça se lève très bien sans la tête. Pour ce soir, j’ai trouvé autre chose.', { mood: 'ruse' }],
        ['hero', 'Votre écharpe.'],
        ['yorie', 'Garde-la. J’ai dit : quand ils auront tous répondu. Ce soir, ils répondent. Au bas de la tour, quand les lampes s’allument.', { shot: 'close' }],
        ['yorie', 'Et d’ici là, rends ce que tu dois. On ne se présente pas devant les gens avec leur bol sous le bras.', { mood: 'ruse' }],
      ],
    },
  } },

  'coeur.kaede.veille': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Pose-toi là. Non, pas derrière le comptoir. De l’autre côté.'],
        ['hero', 'C’est le côté des clients.', { mood: 'doute' }],
        ['kaede', 'Je sais bien.', { mood: 'peine', shot: 'close' }],
        ['kaede', 'Je prends la route demain, avant le jour. Elle a attendu dix ans, elle me passera une soirée. Je voulais être là.', { mood: 'calme' }],
        ['hero', 'Il y a un trou dans le tableau des tournées. Vous avez effacé mon nom.', { mood: 'peur' }],
        ['kaede', 'Il me faut quelqu’un de libre le mardi. Demain, tu ne seras peut-être plus libre le mardi.', { mood: 'peine' }],
        ['hero', 'Vous me renvoyez ?', { mood: 'peur' }],
        ['kaede', 'Je te fais de la place. C’est ce qu’on dit quand l’autre mot reste coincé.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Remettez-le.', to: 'remettre' },
        { text: 'Et qui fera le moulin ?', to: 'moulin' },
        { text: '[Prendre la craie]', to: 'craie' },
      ],
    },
    remettre: {
      say: [
        ['kaede', 'Tu donnes des ordres, maintenant ?', { mood: 'doute' }],
        ['hero', 'Seulement celui-là.'],
        ['kaede', 'Passe-moi la craie, alors. Avant que je réfléchisse.', { mood: 'joie' }],
      ],
      to: 'fin', do: [{ set: ['passation.craie', 'remettre'] }, { bond: ['kaede', 1] }],
    },
    moulin: {
      say: [
        ['kaede', 'Nao a déjà le canal et les bains. Mio s’est proposée. J’ai dit non. Elle a déjà ciré les chaussures.', { mood: 'peur' }],
        ['hero', 'Les siennes ?'],
        ['kaede', 'Les tiennes. Elle a mis du papier au bout.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Alors gardez-moi le mardi.'],
      ],
      to: 'fin', do: [{ set: ['passation.craie', 'moulin'] }, { bond: ['kaede', 1] }],
    },
    craie: {
      say: [
        ['kaede', 'Plus haut. Là, le poêle te cache.', { mood: 'peine' }],
        ['kaede', 'Tu écris toujours aussi mal. Je l’avais oublié. Non, je ne l’avais pas oublié. Je dis ça pour parler.', { mood: 'peine' }],
      ],
      to: 'fin', do: [{ set: ['passation.craie', 'craie'] }, { bond: ['kaede', 1] }],
    },
    fin: {
      say: [
        ['kaede', 'À la craie, donc. Je l’effacerai le soir et je le remettrai le matin. Comme ça, je serai obligée d’y penser.', { mood: 'calme' }],
        ['hero', 'Vous y pensez déjà tous les matins.'],
        ['kaede', 'Ne réponds pas à ta patronne.', { mood: 'joie' }],
        ['kaede', 'File. Ils t’attendent. S’ils disent non, la soupe est à huit heures. S’ils disent oui, la soupe est à huit heures.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },

  'coeur.yorie.oui': { who: 'yorie', start: 'a', nodes: {
    a: {
      say: [
        ['yorie', 'J’avais préparé une phrase. Elle était très bien. Je la garde, elle ferait du bruit.', { mood: 'peine', shot: 'close' }],
        ['kiyose', 'Nous, on n’a pas de portes. On a des tentes. On s’est regardés comme des idiots, et puis une vieille a relevé la toile de la sienne.', { mood: 'peine', if: { not: { flag: 'passation.porte' } } }],
        ['hero', 'Combien l’ont fait ?', { if: { not: { flag: 'passation.porte' } } }],
        ['kiyose', 'La petite m’a mis une lanterne dans les mains, sans un mot. Huit, vous en aviez, à vous deux. Et nous, on est des centaines.', { mood: 'peine', if: { flag: 'passation.porte' } }],
        ['kiyose', 'On s’est regardés comme des idiots. Et puis une vieille a relevé la toile de sa tente, pour qu’on voie son feu du dehors. Et la voisine a fait pareil.', { mood: 'peine', if: { flag: 'passation.porte' } }],
        ['hero', 'Je n’ai pas fini de compter.', { if: { flag: 'passation.porte' } }],
        ['kiyose', 'Tourne la tête. C’est là-bas, la lumière, derrière le mur.', { mood: 'calme', shot: 'wide' }],
        ['kiyose', 'La petite raconte que tu as levé la lance sans qu’elle le demande. Elle le raconte à chaque tente. À la dixième, tu la levais d’une seule main.', { mood: 'joie', if: si('passation.porte', 'lever') }],
        ['kiyose', 'La petite raconte que tu as été long à lever la lance. Et que tu l’as levée. Elle insiste beaucoup sur la fin.', { mood: 'joie', if: si('passation.porte', 'demander') }],
      ],
      pick: [
        { text: '[Compter les lumières]', to: 'compter' },
        { text: 'Et ceux qui sont restés fermés ?', to: 'fermes' },
        { text: 'Et la vôtre, Yorie ?', to: 'yorie' },
      ],
    },
    compter: { say: [['yorie', 'Ne compte pas. Pour une fois, dans ce village, laisse quelque chose déborder.', { mood: 'joie', shot: 'close' }]], to: 'fin', do: { set: ['passation.oui', 'compter'] } },
    fermes: { say: [['kiyose', 'Il y en a. Tu descendras aussi pour eux. Ils ne te diront pas merci. J’en connais deux, ils ne disent même pas bonjour.', { mood: 'doute' }]], to: 'fin', do: { set: ['passation.oui', 'fermes'] } },
    yorie: { say: [['yorie', 'La mienne grince. Toute la rue a su que j’étais d’accord. C’est très humiliant, je recommande.', { mood: 'joie' }]], to: 'fin', do: { set: ['passation.oui', 'yorie'] } },
    fin: {
      say: [
        ['kiyose', 'Moi, je te laisse deux jours. Après, je reprends mon hachoir. Les autres, je ne réponds pas d’eux.', { mood: 'colère' }],
        ['yorie', 'Ce n’est pas un titre, ce qu’on vient de te donner. C’est une course à faire. Tu descends, tu décides, tu remontes.', { mood: 'calme' }],
        ['hero', 'Dans cet ordre ?'],
        ['yorie', 'Je tiens surtout au dernier.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
}

export const quests = {
  'coeur.trois': {
    kind: 'main', rank: 'A', title: 'Rendre tout le monde', auto: true, if: { done: 'coeur.convoi' },
    steps: [
      { kind: 'talk', who: 'yorie', talk: 'coeur.yorie.report', at: quartier('school', -5, 3, 'Portail de l’école'), goal: 'L’école loge les familles de la vallée. Yorie t’y attend, et Isao crie déjà.' },
      {
        kind: 'find', goal: 'Fais un tour de l’école avant la nuit.',
        spots: [
          { at: quartier('school', -7, 14, 'Tableau des lits'), name: 'Un nom par lit', note: 'Isao a tout écrit à la craie, lit par lit. En bas, il reste une question : « Qui ronfle ? » Trois personnes ont signé.' },
          { at: quartier('school', -7, -7, 'Cloche de l’école'), name: 'Cloche emmitouflée', note: 'On lui a mis deux pulls et une écharpe. Ici, plus personne n’aime attendre la fin d’un coup de cloche. La récréation se crie.' },
          { at: quartier('school', -7, 7, 'Rang des chaussures'), name: 'Huit petites paires', note: 'Rangées du un au huit, bourrées de paille. La dernière paire est bien trop grande pour la petite qui la porte. Dedans, un mot plié : « Je reviens vite. » Il est adressé à la chaussure.' },
        ],
      },
      { kind: 'wait', hour: 1, at: quartier('arena', -7, 7, 'Banc du stade', { r: 5 }), goal: 'Rejoins le stade à la tombée du jour.' },
      { kind: 'talk', who: 'takeru', talk: 'coeur.takeru.banc', at: quartier('arena', -7, 9, 'Bout du banc'), goal: 'Takeru est assis tout seul au bout du banc. Va le voir.' },
      { kind: 'trial', game: 'examen', at: quartier('arena', -7, 14, 'Barrière du stade', { r: 5 }), goal: 'Huit enfants t’attendent. Pars avec huit, reviens avec huit.', with: { exam: 'jonin' } },
      { kind: 'talk', who: 'takeru', talk: 'coeur.takeru.neuf', at: quartier('arena', -7, 9, 'Bout du banc'), goal: 'Takeru n’ose plus bouger. Va voir pourquoi.' },
      { kind: 'wait', hour: 0, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Rentre dormir au relais.' },
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.troisieme', goal: 'Kaede a sorti son fil. Apporte-lui ta sacoche.' },
    ],
    reward: [{ rank: 3 }, { xp: 220 }, { money: 60 }],
  },
  'coeur.passation': {
    kind: 'main', rank: 'S', title: 'À tout le monde', auto: true, if: { done: 'coeur.sommet' },
    steps: [
      { kind: 'talk', who: 'yorie', talk: 'coeur.yorie.table', goal: 'Cinq capitaines boivent du thé froid au pied de la tour. Va sauver Yorie.' },
      {
        kind: 'find', goal: 'Tu dois un bol, une lampe et une couverture. Rends-les avant ce soir.',
        spots: [
          { at: village(3.4, -7, 'Comptoir de Gorobei'), name: 'Un bol', note: 'Tu rends le bol du premier soir. Gorobei l’avait compté. Il le remplit et te le redonne. Il va falloir revenir.' },
          { at: village(2.8, 8, 'Atelier aux copeaux'), name: 'Une lampe', note: 'Tu rends la lampe de la nuit de l’eau. Il ne t’en réclame pas d’autre. Il te demande seulement si, chez toi, il en reste une pour ce soir.' },
          { at: village(-4.1, 52, 'Fenêtre basse'), name: 'Une couverture', note: 'Un bras sort, prend la couverture, tâte si elle est sèche. Une voix demande : « C’est bien ce soir ? » Et la fenêtre se referme.' },
        ],
      },
      { kind: 'wait', hour: 1, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Passe au relais avant que les lampes s’allument.' },
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.veille', goal: 'Kaede efface le tableau des tournées. Va lui parler.' },
      { kind: 'trial', game: 'examen', at: village(2, -27, 'Bas de la tour', { r: 5 }), goal: 'Le village va répondre. Présente-toi au bas de la tour.', with: { exam: 'hokage' } },
      { kind: 'talk', who: 'yorie', talk: 'coeur.yorie.oui', at: village(-0.6, 121, 'Pied de la grande porte'), goal: 'Personne ne parle. Rejoins Yorie près de la porte.' },
      { kind: 'wait', hour: 0, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'La soupe est à huit heures. Rentre au relais.' },
      { kind: 'talk', who: 'kuzuri', talk: 'coeur.kuzuri.charbon', goal: 'Kuzuri veut te rendre ses comptes, à la table des écluses.' },
      { kind: 'talk', who: 'genjiro', talk: 'coeur.genjiro.entaille', goal: 'Genjirô t’attend à la porte, avec ce qui reste de sa lance.' },
    ],
    reward: [{ set: 'coeur.refuge' }, { xp: 240 }, { money: 60 }],
  },
}
