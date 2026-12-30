// De la première gorgée versée au sable jusqu'à la trappe aux trois croix :
// les perles des robinets, le tablier trop grand, le contrat sans encre, les vingt-trois tasses.
import { L } from './lieux.js'

const est = (fait, valeur) => ({ is: ['suna.' + fait, valeur] })
const medaille = (quete, n) => ({ is: ['epreuve.suna.' + quete, n] })
const muette = (ville) => ({ flag: 'cloche.' + ville })

export const talks = {
  // 1. Une gorgée pour le sable
  'suna.arrivee.ririka': { who: 'ririka', start: [{ if: { flag: 'suna.registre' }, to: 'retour' }, 'a'], nodes: {
    a: {
      say: [
        ['ririka', 'Ne buvez pas.'],
        ['hero', 'Tu viens de me tendre le bol.'],
        ['ririka', 'Pour que vous le regardiez. Article 1 : avant de servir, on donne une gorgée au sable. Voilà.'],
        ['ririka', 'Je vois votre insigne. L’article 1 est le même pour les chefs d’équipe.', { if: { rank: 2 } }],
        ['hero', 'C’est pour qui, la gorgée ?'],
        ['ririka', 'L’article ne précise pas.', { mood: 'doute' }],
        ['ririka', 'J’ai demandé, le premier jour. On m’a dit que c’était par politesse. J’ai demandé envers qui, et on m’a donné un balai.'],
        ['ririka', 'Maintenant vous pouvez. Pas d’un trait, c’est l’article 2.', { mood: 'calme' }],
      ],
      pick: [
        { text: '[Boire d’un trait]', to: 'trait', do: { set: ['suna.gorgee', 'trait'] } },
        { text: '[Donner une deuxième gorgée au sable]', to: 'sable', do: { set: ['suna.gorgee', 'sable'] } },
        { text: 'Qui les écrit, ces articles ?', to: 'articles', do: { set: ['suna.gorgee', 'articles'] } },
      ],
    },
    trait: {
      say: [
        ['ririka', 'Devant la table. Il a fallu que ce soit devant la table.', { mood: 'peur' }],
        ['hero', 'J’ai marché deux jours dans le sable.'],
        ['ririka', 'Je suis obligée de le noter. « Motif : soif. » C’est la première fois que quelqu’un a un motif.', { mood: 'doute' }],
      ],
      to: 'cloche',
    },
    sable: {
      say: [
        ['ririka', 'Deux ? Personne n’en donne deux.', { mood: 'doute' }],
        ['hero', 'Si ça se trouve, ils sont plusieurs.'],
        ['ririka', 'Je vais demander si on a le droit d’être plusieurs.'],
      ],
      to: 'cloche', do: { bond: ['ririka', 1] },
    },
    articles: {
      say: [
        ['ririka', 'Les dix premiers étaient là avant moi.'],
        ['hero', 'Et les autres ?'],
        ['ririka', 'Qui vous a dit qu’il y en avait d’autres ?', { mood: 'peur' }],
        ['ririka', 'Le douze est très utile. Il parle des chameaux.', { mood: 'ruse' }],
      ],
      to: 'cloche',
    },
    cloche: {
      say: [
        ['hero', 'L’autre nuit, une cloche a sonné. Tu l’as entendue ?'],
        ['ririka', 'Oui. J’ai dormi debout contre la table, jusqu’au matin. Très bien. C’est affreux.', { mood: 'peine' }],
        ['hero', 'Pourquoi, affreux ?'],
        ['ririka', 'J’étais de garde. Je me suis donné un blâme. J’ai fait appel, et je l’ai perdu.'],
        ['ririka', 'Depuis, il y a des choses pas normales autour de la porte. J’ai ouvert un registre. J’en suis à trois, et il me faut la signature d’un témoin de l’extérieur.', { mood: 'doute' }],
        ['hero', 'Pas normales comment ?'],
        ['ririka', 'Je ne dois pas influencer le témoin. Il y en a une qui brille. Je n’ai rien dit.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Donne ton registre, je fais le tour.', to: 'oui', do: { start: 'suna.arrivee' } },
        { text: 'Laisse-moi d’abord poser mon sac.', to: 'non' },
      ],
    },
    oui: {
      say: [
        ['ririka', 'Le témoin regarde partout et s’essuie les pieds avant de revenir. C’est l’article 26. Il est récent.', { mood: 'joie' }],
        ['ririka', 'Et votre amie vous attend à la Maison des soins. Elle a dit : quelqu’un avec une clochette. Elle a aussi dit que ma sandale gauche allait lâcher.'],
        ['ririka', 'Elle a lâché.', { mood: 'peine' }],
      ],
    },
    non: { say: [['ririka', 'Article 6, un sac se pose. Le registre reste ouvert, j’ai mis un caillou dessus.']], do: { set: 'suna.registre' } },
    retour: {
      say: [['ririka', 'Vous avez posé votre sac. Le caillou est toujours là. Moi aussi.', { mood: 'doute' }]],
      pick: [
        { text: '[Prendre le registre sous le caillou]', to: 'oui', do: { start: 'suna.arrivee' } },
        { text: 'Encore cinq minutes.', to: 'minutes' },
      ],
    },
    minutes: { say: [['ririka', 'Je les note. « Cinq. » Ne me faites pas mentir.']] },
  } },

  'suna.arrivee.tobio': { who: 'tobio', start: 'a', nodes: {
    a: {
      say: [
        ['tobio', 'Doucement ! Il est dressé. Il vaut neuf cents ryôs.', { mood: 'peur' }],
        ['hero', 'C’est une facture d’eau pliée en quatre.'],
        ['tobio', 'C’est un rapace. Il repère les clients riches. Ça lui arrive de se tromper.', { mood: 'ruse' }],
        ['tobio', 'Vingt ans que je fais ce métier, on ne m’a jamais parlé sur ce ton.'],
        ['hero', 'Tu as quel âge ?'],
        ['tobio', 'Onze. J’ai commencé avant.'],
        ['tobio', 'Regarde plutôt ça. Diamant du désert. Il pousse à trois mille deux cents mètres sous la dune. Il y en a quatre au monde, et j’ai les quatre.', { mood: 'joie' }],
        ['hero', 'Il y en a une douzaine dans l’abreuvoir.'],
        ['tobio', 'Des fausses. Sinon on les donnerait pas aux chameaux.'],
        ['hero', 'Et celle qui est collée sous ta sandale ?'],
        ['tobio', 'Celle-là, c’est la mienne. Elle est pas à vendre.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Un ryô.', to: 'ryo', do: [{ set: ['suna.facture', 'ryo'] }, { money: -1 }] },
        { text: 'Et la vraie histoire, elle coûte combien ?', to: 'vraie', do: { set: ['suna.facture', 'vraie'] } },
        { text: '[Déplier l’oiseau]', to: 'oiseau', do: { set: ['suna.facture', 'oiseau'] } },
      ],
    },
    ryo: {
      say: [
        ['tobio', 'Un. J’avais préparé vingt minutes de marchandage. J’avais une fausse sortie.', { mood: 'colère' }],
        ['hero', 'Fais-la, ta fausse sortie.'],
        ['tobio', 'Trop tard. Elle marche seulement au-dessus de cinquante.', { mood: 'peine' }],
        ['tobio', 'Donne ton ryô. Et répète le prix à personne, tu tuerais le métier.'],
      ],
      to: 'suite',
    },
    vraie: {
      say: [
        ['tobio', 'La vraie est plus chère. Elle est moins bien.', { mood: 'ruse' }],
        ['tobio', 'Ça tombe des robinets. Depuis la nuit où tout le monde a bien dormi. Cloc, dans le seau. Ma sœur en a eu une dans son thé, elle a insulté la théière.', { mood: 'calme' }],
        ['hero', 'Et personne ne cherche d’où ça vient ?'],
        ['tobio', 'Si, moi. Enfin, je cherche à combien ça se vend.'],
        ['tobio', 'Prends-la. À crédit, trente pour cent par jour. J’ai mis un numéro dessus.', { mood: 'joie' }],
      ],
      to: 'suite',
    },
    oiseau: {
      say: [
        ['hero', '« Dernier rappel. Neri, rue des Souffleurs. Trente-quatre ryôs. »'],
        ['tobio', 'C’est une autre Neri. Il y en a plein. Huit cents.', { mood: 'peur' }],
        ['hero', 'Tu la connais ?'],
        ['tobio', 'Ma sœur souffle la nuit pour payer l’eau. Si elle voit les rappels, elle dormira plus du tout. Alors je les plie. J’en suis à seize oiseaux.', { mood: 'peine', shot: 'close' }],
        ['tobio', 'Refais-lui ses plis. Après il vole de travers et c’est moi qui cours.'],
        ['tobio', 'Tiens, garde la perle. T’as rien lu.'],
      ],
      to: 'suite', do: { bond: ['tobio', 1] },
    },
    suite: {
      say: [
        ['tobio', 'Tu viens faire quoi, ici ? Les gens viennent acheter, ou alors ils se sont trompés de route.', { mood: 'calme' }],
        ['hero', 'Je cherche quelqu’un qui a mal dormi, l’autre nuit.'],
        ['tobio', 'Mal dormi ? Ça va être dur. Viens sur la place, je connais tout le monde, je te fais la visite. C’est gratuit. On paie à la fin.', { mood: 'joie' }],
      ],
      do: { give: 'perle-suna' },
    },
  } },

  'suna.arrivee.kanbei': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['tobio', 'Lui, c’est Kanbei. Tous les matins, il boit à toutes les fontaines. Les mille quatre cents.'],
        ['kanbei', 'Vingt. Bonjour, Tobio. L’anse de votre seau tient ?'],
        ['tobio', 'Elle s’est réparée toute seule.', { mood: 'doute' }],
        ['kanbei', 'Tant mieux.'],
        ['hero', 'Qu’est-ce que vous goûtez ?'],
        ['kanbei', 'Le sable. Hier il n’y en avait pas.'],
        ['shinobi.gaara', 'Tobio, repasse ta main sous le jet.'],
        ['tobio', 'Encore du sable. Gaara, t’avais dit que tu l’arrêterais.'],
        ['shinobi.gaara', 'J’ai retenu chaque grain autour de la fontaine. Regarde ta paume.'],
        ['hero', 'Alors celui-là remonte par le tuyau.'],
        ['shinobi.gaara', 'Oui. Kanbei, qu’est-ce qui a cédé, en bas ?', { shot: 'close' }],
        ['kanbei', 'Je vous le dirai quand j’aurai fini ma tournée.'],
        ['tobio', 'Et la perle que vous venez de pêcher, c’est neuf cents ryôs.', { mood: 'ruse' }],
        ['kanbei', 'Bien. Je passerai vous payer jeudi.', { mood: 'calme' }],
        ['tobio', 'Non mais ça, c’est le prix pour discuter.', { mood: 'peur' }],
        ['kanbei', 'Je ne sais pas discuter. Jeudi.'],
      ],
      pick: [
        { text: 'Pourquoi vous la pliez dans un mouchoir ?', to: 'mouchoir' },
        { text: '[Boire, une gorgée au sable d’abord]', to: 'sable' },
        { text: 'Elle vient d’où, cette eau ?', to: 'tuyaux' },
      ],
    },
    mouchoir: {
      say: [
        ['kanbei', 'Pour ne pas la perdre.'],
        ['hero', 'Vous en avez d’autres ?'],
        ['kanbei', 'Trente et une. La première tenait sur l’ongle.', { mood: 'doute' }],
        ['hero', 'Celle-là ne tiendrait pas sur le pouce.'],
      ],
      to: 'cloche',
    },
    sable: {
      say: [
        ['kanbei', 'À la porte, on m’a dit que vous aviez bu d’un trait.', { if: est('gorgee', 'trait') }],
        ['hero', 'C’était avant l’article 2.', { if: est('gorgee', 'trait') }],
        ['kanbei', 'Ririka est venue me demander si on avait le droit d’en verser deux. Elle courait. C’était pour vous ?', { if: est('gorgee', 'sable') }],
        ['hero', 'Vous avez répondu quoi ?', { if: est('gorgee', 'sable') }],
        ['kanbei', 'Que je me renseignerais.', { if: est('gorgee', 'sable'), mood: 'peine' }],
        ['kanbei', 'Vous en avez versé.', { mood: 'doute', if: { not: est('gorgee', 'sable') } }],
        ['hero', 'C’est trop peu ?'],
        ['kanbei', 'Non. Ils n’ont jamais… Non. Un peu suffit.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'cloche', do: { bond: ['kanbei', 1] },
    },
    tuyaux: {
      say: [
        ['kanbei', 'Des tuyaux.'],
        ['hero', 'Et avant les tuyaux ?'],
        ['kanbei', 'D’autres tuyaux.'],
        ['tobio', 'Moi je dis qu’il y a un dragon.', { mood: 'joie' }],
        ['kanbei', 'Je n’en ai pas vu.'],
      ],
      to: 'cloche',
    },
    cloche: {
      say: [
        ['hero', 'La cloche, l’autre nuit. Elle vous a réveillé ?'],
        ['tobio', 'Oh. Vous en avez mis partout.', { mood: 'peur' }],
        ['kanbei', 'J’ai posé trop vite. Vous avez mal dormi ?'],
        ['hero', 'Je n’ai rien entendu.'],
        ['kanbei', 'Alors nous sommes deux.', { mood: 'peur', shot: 'close' }],
        ['tobio', 'Moi j’ai dormi dix-neuf heures ! Même les chiens ont dormi. Y a que vous deux, là.', { mood: 'joie' }],
        ['kanbei', 'Vous avez de la famille ici ?', { mood: 'doute' }],
        ['hero', 'Non.'],
        ['kanbei', 'Alors ne restez pas trop. La chaleur vient. Bonne journée. Tobio, jeudi.'],
        ['tobio', 'Il a oublié sa tasse. Il oublie jamais sa tasse.', { mood: 'doute', shot: 'wide' }],
      ],
      pick: [
        { text: '[Mettre la tasse dans le sac]', to: 'garder', do: { set: ['suna.tasse', 'gardee'] } },
        { text: '[La laisser au bord, bien droite]', to: 'laisser', do: { set: ['suna.tasse', 'laissee'] } },
      ],
    },
    garder: {
      say: [
        ['tobio', 'Tu la voles ?'],
        ['hero', 'Je la transporte.'],
        ['tobio', 'Ah oui. Moi aussi, je dis ça.', { mood: 'ruse' }],
      ],
      to: 'fin',
    },
    laisser: {
      say: [
        ['tobio', 'Quelqu’un va la prendre.'],
        ['hero', 'Il reviendra la chercher.'],
        ['tobio', 'Deux ryôs que non. Attends, non, je les ai pas.', { mood: 'doute' }],
      ],
      to: 'fin',
    },
    fin: { say: [['tobio', 'Pour le verre, va voir ma sœur. Rue des Souffleurs, la porte qui crie. Moi, je m’arrête là. Elle doit être en train de compter ses tamis.', { mood: 'peur' }]] },
  } },

  'suna.arrivee.neri': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Si c’est pour rendre une bille, le seau est à gauche.', { mood: 'colère' }],
        ['hero', 'Il est plein.'],
        ['neri', 'C’est le troisième ! Toute la rue croit que j’ai une poche percée. Je fais pas de billes. J’ai jamais fait de billes.'],
        ['neri', 'Ah, non. Tu as une sacoche. Tu viens acheter. Les verres droits sont au fond, les penchés sont devant.', { mood: 'calme' }],
        ['hero', 'Je ne viens pas acheter. Je voudrais savoir qui a fait ça.'],
        ['neri', 'Pose-la. Plus loin. Encore.', { mood: 'colère' }],
        ['hero', 'Tu ne l’as même pas regardée.'],
        ['neri', 'Je sais.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Elle te fait peur ?', to: 'peur' },
        { text: 'Ton frère en demande neuf cents ryôs.', to: 'frere' },
        { text: 'Dommage. Le bleu est beau.', to: 'bleu' },
      ],
    },
    peur: {
      say: [
        ['neri', 'Une bille ? J’ai peur des courants d’air, des clients qui posent le coude, et de Tobio quand il se tait.', { mood: 'ruse' }],
        ['hero', 'Alors regarde-la.'],
        ['neri', 'Je l’ai déjà regardée. Pas celle-là. Les deux cents autres.', { mood: 'épuisé' }],
      ],
      to: 'coeur',
    },
    frere: {
      say: [
        ['neri', 'Hier, il en voulait mille. Il brade.', { mood: 'épuisé' }],
        ['hero', 'Je l’ai eue pour un. Et il loue un tamis aux enfants de la place.', { if: est('facture', 'ryo') }],
        ['hero', 'Il loue aussi un tamis, aux enfants de la place.', { if: { not: est('facture', 'ryo') } }],
        ['neri', 'Mon tamis à… Il m’a juré qu’un chameau l’avait mangé. Il m’a présenté le chameau !', { mood: 'colère' }],
      ],
      to: 'coeur', do: { set: 'suna.tamis' },
    },
    bleu: {
      say: [
        ['neri', 'Moins fort. J’ai six cents ratés sur cette étagère, et ils t’écoutent.', { mood: 'colère' }],
        ['hero', 'Ils sont verts.'],
        ['neri', 'Merci. J’avais pas remarqué.', { mood: 'épuisé' }],
      ],
      to: 'coeur', do: { bond: ['neri', 1] },
    },
    coeur: {
      say: [
        ['neri', 'Ce bleu, je le cherche depuis six cents cuissons. Le mien tourne au vert dès que j’ai le dos tourné.', { mood: 'doute' }],
        ['neri', 'Et là, il tombe d’un robinet. Gratuit. Dans mon thé.', { mood: 'colère', shot: 'close' }],
        ['neri', 'On est douze à souffler, dans cette rue. Je reconnais leurs verres les yeux fermés. Y en a pas un qui sait faire ça.', { mood: 'calme' }],
        ['hero', 'Alors il y en a un treizième.'],
        ['neri', 'Il y a surtout cent gourdes à livrer demain, et mon aide est parti ce matin vendre des billes. Montre tes mains.', { mood: 'épuisé' }],
        ['hero', 'Je suis courrier.'],
        ['neri', 'Donc tu sais porter un truc fragile sans le regarder toutes les deux secondes. Assieds-toi.', { assis: 'chaise', mood: 'joie' }],
      ],
      pick: [
        { text: '[Prendre la canne qu’elle te tend]', to: 'canne' },
        { text: 'Je ne sais pas souffler le verre.', to: 'souffler' },
        { text: 'D’accord, si tu regardes la perle.', to: 'perle' },
      ],
    },
    canne: {
      say: [
        ['neri', 'L’autre bout.', { mood: 'peur' }],
        ['hero', 'C’est chaud.'],
        ['neri', 'C’est du verre. Bon, tu as encore dix doigts. L’ancien a pas fait aussi bien le premier jour.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    souffler: {
      say: [
        ['neri', 'Personne sait, au début. Moi non plus. Enfin, je suppose. Je me rappelle pas mon début.', { mood: 'doute' }],
        ['neri', 'Souffle comme sur une soupe qui serait à quelqu’un d’autre.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    perle: {
      say: [
        ['neri', 'Un côté qui brille. L’autre qui gratte. Comme si on l’avait…', { mood: 'doute', shot: 'close' }],
        ['hero', 'Comme si quoi ?'],
        ['neri', 'Comme si tu me faisais rater une cuisson. La perle demain, la canne maintenant.', { mood: 'colère' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['neri', 'Je fredonne, tu souffles. Je respire, tu arrêtes. Et si ça rate, on l’engueule. Lui, pas toi.', { mood: 'joie' }],
      ],
    },
  } },

  // 2. Le tablier trop grand
  'suna.atelier.tablier': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Mais regarde-moi ça. On dirait un genou.', { mood: 'colère' }],
        ['hero', 'J’ai mal soufflé ?'],
        ['neri', 'Toi, non. C’est lui. Il est mou, et en plus il est fier.'],
        ['neri', 'Hokusen va passer le pouce dessus, et il dira rien. Il fait un compliment par an, l’hiver. On les note.', { mood: 'épuisé' }],
        ['hero', 'C’est quoi, l’air que tu fredonnes ?'],
        ['neri', 'L’air pour souffler. Tout le monde a le même.', { mood: 'calme' }],
        ['hero', 'J’ai passé la soirée dans cette rue. Il n’y a que toi. Et tu chantes faux, toujours au même endroit.'],
        ['neri', 'C’est pas faux, c’est là qu’on tourne la canne.'],
        ['neri', 'Tu fumes.', { mood: 'peur' }],
        ['hero', 'Pardon ?'],
        ['neri', 'Ta manche ! Bouge pas. Voilà. Elle était moche, de toute façon.', { mood: 'colère' }],
        ['neri', 'Tiens, mets ça.', { mood: 'calme' }],
        ['hero', 'Ton tablier m’arrive aux chevilles.'],
        ['neri', 'À moi aussi. Je le garde pour quand je serai finie.'],
      ],
      pick: [
        { text: 'Il est brûlé à gauche. Tu es droitière.', to: 'gauche', do: { set: ['suna.tablier', 'gauche'] } },
        { text: '[Fouiller la poche]', to: 'noyau', do: { set: ['suna.tablier', 'noyau'] } },
        { text: 'Il était à qui ?', to: 'qui', do: { set: ['suna.tablier', 'qui'] } },
      ],
    },
    gauche: {
      say: [
        ['neri', 'Et alors ?'],
        ['hero', 'La manche qui brûle, c’est celle qui tient la canne.'],
        ['neri', 'Et moi je la tiens de la droite, donc… Il est d’occasion, c’est tout. Passe-moi la pince. L’autre pince.', { mood: 'doute' }],
      ],
      to: 'fin',
    },
    noyau: {
      say: [
        ['neri', 'Pas la poche !', { mood: 'colère' }],
        ['hero', 'C’est un noyau de prune.'],
        ['neri', 'Je sais ce que c’est. Il était dedans. Remets-le.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Tu n’aimes pas les prunes ?'],
        ['neri', 'J’ai lavé ce tablier peut-être deux cents fois. Je sors le noyau, je lave, je remets le noyau. Voilà. Regarde pas comme ça, il est propre.', { mood: 'épuisé' }],
      ],
      to: 'fin',
    },
    qui: {
      say: [
        ['neri', 'À personne. Il était pendu derrière la porte, chez nous.'],
        ['hero', 'C’est grand, pour personne.'],
        ['neri', 'Tu tiens cette canne comme un balai. Donne.', { mood: 'doute' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['neri', 'Garde-le cette nuit. Tu me le rendras plié, la manche gauche par-dessus. Autrement il prend de mauvais plis.', { mood: 'calme' }],
        ['hero', 'Je peux regarder l’atelier ?'],
        ['neri', 'Tout ce que tu veux, sauf le mur du fond. Il tient par habitude.', { mood: 'ruse' }],
      ],
    },
  } },

  'suna.atelier.hokusen': { who: 'hokusen', start: 'a', nodes: {
    a: {
      say: [
        ['hokusen', 'Des pas de courrier. Ça s’excuse à chaque dalle.'],
        ['neri', 'C’est mon aide, maître.'],
        ['hokusen', 'Donne ce que tu as. Pas dans la paume. Sur le pouce.'],
        ['neri', 'C’est une bille, ça vaut rien. Ça sort d’un robinet.', { mood: 'ruse' }],
        ['hokusen', 'Tais-toi, tu es jalouse. Lisse devant. Du grain derrière.', { mood: 'doute' }],
        ['hokusen', 'Elle n’a pas été coulée. On l’a soufflée contre du sable. En dessous, avec du poids partout autour.'],
        ['hero', 'En dessous de quoi ?'],
        ['hokusen', 'De tes pieds. Et personne ne sait faire ça. On est venu me le demander, une fois. J’ai répondu que c’était une idée d’ivrogne.'],
        ['hero', 'Qui est venu ?'],
        ['hokusen', 'Ça riait. Je me rappelle le rire. Qui était autour, je ne sais plus.', { mood: 'peur', shot: 'close' }],
        ['neri', 'De toute façon on peut pas, le sable boit le verre.', { mood: 'calme' }],
        ['hokusen', 'Voilà. Personne ne sait.'],
        ['neri', 'Moi si.', { shot: 'close' }],
        ['hokusen', 'Toi si, quoi ?'],
        ['neri', 'Il faut tourner juste avant de toucher. Le sable a pas le temps. On pousse avec le ventre, et on…', { mood: 'peur' }],
        ['hokusen', 'Je ne t’ai jamais appris ça.', { mood: 'doute', shot: 'wide' }],
        ['neri', 'Non.'],
        ['hokusen', 'Personne ne te l’a appris.'],
        ['neri', 'Non.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Montre-nous.', to: 'montre' },
        { text: 'Maître, vous ne l’aviez jamais vue faire ?', to: 'vue' },
        { text: '[Reprendre la perle]', to: 'virgule' },
      ],
    },
    montre: {
      say: [
        ['neri', 'Il me faudrait du sable frais, un four plus chaud, et que tout le monde regarde le mur.', { mood: 'peur' }],
        ['hokusen', 'Moi, je regarde toujours le mur.', { mood: 'ruse' }],
        ['neri', 'J’ai dit non, maître.', { mood: 'colère' }],
      ],
      to: 'fin',
    },
    vue: {
      say: [
        ['hokusen', 'À huit ans, elle tournait sa canne avant que je le lui dise. J’ai pensé que c’était un don.', { mood: 'peine' }],
        ['hokusen', 'Ça m’arrangeait. Un don, on ne demande pas d’où il sort.'],
        ['neri', 'Vous auriez pu m’en parler !', { mood: 'colère' }],
        ['hokusen', 'J’attendais que tu aies fini ta gourde. Tu en recommençais toujours une.', { mood: 'épuisé' }],
      ],
      to: 'fin',
    },
    virgule: {
      say: [
        ['neri', 'Attends. Là, sous ton ongle, la petite virgule. C’est la mienne.', { mood: 'peur', shot: 'close' }],
        ['hero', 'La tienne ?'],
        ['neri', 'Je la fais sur toutes mes gourdes, au moment où je tourne. Neuf ans que j’essaie de m’en débarrasser.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['hokusen', 'Tes gourdes. Je les ai touchées tout à l’heure, les cent. Elles sont droites.', { mood: 'peine' }],
        ['neri', 'Vous êtes malade, maître ?', { mood: 'peur' }],
        ['hokusen', 'Va livrer. Tu réfléchis trop fort, ça me gêne pour réfléchir.'],
      ],
    },
  } },

  'suna.atelier.matin': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Qui a mis de la farine partout ?', { mood: 'colère' }],
        ['hero', 'Moi.'],
        ['neri', 'Au prix du sac ! Lève les pieds, je balaie.'],
        ['hero', 'Regarde avant.'],
        ['neri', 'Je regarde. C’est de la farine.'],
        ['hero', 'Au milieu.'],
        ['neri', 'Au milieu y en a pas.', { mood: 'doute' }],
        ['hero', 'Tu dormais. Tes mains tournaient. J’en ai lâché une poignée au-dessus, et elle est restée en l’air.'],
        ['neri', 'De la farine, ça tombe.'],
        ['hero', 'Quand tu t’es réveillée, oui.'],
      ],
      pick: [
        { text: '[Refaire son geste, de travers]', to: 'geste' },
        { text: 'Tu rêvais de quoi ?', to: 'reve' },
      ],
    },
    geste: {
      say: [
        ['neri', 'Mais non. Le coude plus bas. Et tu tournes avant, pas après.', { mood: 'calme' }],
        ['hero', 'Avant quoi ?'],
        ['neri', 'Avant que la voûte…', { mood: 'peur', shot: 'close' }],
        ['neri', 'Baisse tes mains. S’il te plaît.'],
      ],
      to: 'tobio',
    },
    reve: {
      say: [
        ['neri', 'Je rêve pas. Je dors comme un sac.', { mood: 'calme' }],
        ['neri', 'Il y a quelqu’un qui rit, des fois. Et moi je me dépêche, parce que ça va être mon tour.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Ton tour de quoi ?'],
        ['neri', 'Je me réveille avant.'],
      ],
      to: 'tobio',
    },
    tobio: {
      say: [
        ['tobio', 'Elle fait ça toutes les nuits.'],
        ['neri', 'Toi, tu dors. Et tu mens.', { mood: 'colère' }],
        ['tobio', 'Des fois je mets les pieds dessous. Il fait chaud.'],
        ['neri', 'Combien de nuits, Tobio ?', { mood: 'doute' }],
        ['tobio', 'Je sais pas.', { mood: 'peine' }],
        ['neri', 'Tu sais toujours combien.'],
        ['tobio', 'Pas ça. Ça, j’ai pas compté.', { shot: 'close' }],
        ['neri', 'La pince du deux est tordue. Il faut que je la redresse avant ce soir.', { mood: 'peine' }],
        ['hero', 'Neri.'],
        ['neri', 'À douze ans, je suis allée au registre, pour ma carte de l’atelier. « Neri et Tobio, nés sans personne. » J’ai demandé au monsieur. Il m’a dit que c’était une formule.'],
        ['neri', 'Née sans personne, c’est écrit, avec le tampon. Alors qui m’a appris ?', { mood: 'colère' }],
      ],
      pick: [
        { text: 'On te l’a pris. À moi aussi, on m’a pris quelqu’un.', to: 'nao', do: { set: ['suna.matin', 'nao'] } },
        { text: '[Poser le tablier et le gant gauche sur la table]', to: 'table', do: { set: ['suna.matin', 'table'] } },
      ],
    },
    nao: {
      say: [
        ['neri', 'Pris comment ? Pris comme une canne ?'],
        ['hero', 'Il s’appelle Nao. Le soir, il m’a dit à demain. Le matin, on m’a demandé qui c’était.', { mood: 'peine' }],
        ['tobio', 'Moi j’oublie que la table de sept.', { mood: 'peur' }],
        ['hero', 'Je l’ai retrouvé. Il me doit toujours une prune.', { if: muette('kiri'), mood: 'joie' }],
        ['neri', 'Attends. Le lit au linge. Tu penses que c’est le lit de quelqu’un ?', { mood: 'peur', shot: 'close' }],
        ['hero', 'J’ai dormi dedans. Il est creusé d’un seul côté.'],
        ['neri', 'Du côté de la porte.', { mood: 'peine' }],
      ],
      to: 'fin', do: { bond: ['neri', 1] },
    },
    table: {
      say: [
        ['neri', 'Le gant. Le tablier. Le tabouret avec le cactus.', { mood: 'doute' }],
        ['neri', 'J’ai quelqu’un en pièces détachées dans mon atelier. Et tous les soirs, je range mes pinces à côté.', { mood: 'colère', shot: 'close' }],
        ['tobio', 'Il manque la tête.', { mood: 'peur' }],
        ['neri', 'Tobio !'],
        ['tobio', 'Ben quoi. Elle manque.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['neri', 'Bon. Robinets. Ceux de la rue haute sont sur les vieux puits, et là-haut, pas une bille. Y a que le Vingtième qui en crache.', { mood: 'calme' }],
        ['hero', 'Qui l’a creusé ?'],
        ['neri', 'Le père de Shigeto, avec sa pioche. Il y a même un tableau.'],
        ['hero', 'Et les perles, il les a faites à la pioche ?'],
        ['neri', 'Le contrat est au Comptoir. Vas-y, toi. Shigeto adore qu’on l’écoute. Moi, si j’entre là-dedans, je casse quelque chose.', { mood: 'colère' }],
        ['tobio', 'Elle a déjà cassé quelque chose.'],
        ['neri', 'Deux choses. La deuxième, c’était exprès.', { mood: 'ruse' }],
      ],
    },
  } },

  // 3. L'eau a un prix
  'suna.comptoir.shigeto': { who: 'shigeto', start: 'a', nodes: {
    a: {
      say: [
        ['shigeto', 'Trois glaçons. Comptez-les avec moi. Ils descendent de la montagne la nuit, dans la paille. Sur neuf, il en arrive un.', { mood: 'joie' }],
        ['hero', 'C’est combien ?'],
        ['shigeto', 'Quatre ryôs pièce. Buvez doucement, vous auriez l’impression d’en perdre.'],
        ['shigeto', 'Pardon, une goutte pour le tapis. Mon père le faisait. Le tapis est habitué.', { mood: 'calme' }],
        ['hero', 'C’est lui, au mur ?'],
        ['shigeto', 'Avec sa pioche. Quarante jours dans le sable. Le quarante et unième, l’eau. Il me l’a raconté tous les soirs. Je pourrais vous le refaire avec les silences.', { mood: 'joie' }],
        ['hero', 'Et les perles, dans les robinets, ça vous inquiète ?'],
        ['shigeto', 'M’inquiéter ? Le Vingtième nous gâte ! J’en fais monter des colliers pour la fête. Six ryôs le rang.'],
      ],
      pick: [
        { text: 'Vous êtes descendu voir, au fond ?', to: 'fond' },
        { text: 'Et quand on n’a pas les deux ryôs ?', to: 'credit' },
      ],
    },
    fond: {
      say: [
        ['shigeto', 'Au fond ? Non. On n’entre pas en cuisine quand la soupe est bonne.', { mood: 'ruse' }],
        ['hero', 'Donc personne ne l’a vu.'],
        ['shigeto', 'Mon père l’a vu.', { mood: 'calme' }],
      ],
      to: 'lampe',
    },
    credit: {
      say: [
        ['shigeto', 'On fait crédit, évidemment. La première semaine, j’attends. La deuxième, j’envoie un rappel, sur beau papier. Les gens y sont sensibles.', { mood: 'calme' }],
        ['hero', 'Ça se plie bien.'],
        ['shigeto', 'L’oiseau ! Il est entré par la fenêtre du bureau. J’ai trouvé ça délicieux. Je l’ai gardé.', { mood: 'joie' }],
        ['hero', 'Vous l’avez ouvert ?'],
        ['shigeto', 'Ouvrir un oiseau ? Vous n’y pensez pas.'],
      ],
      to: 'lampe',
    },
    lampe: {
      say: [
        ['hero', 'Sur le tableau, il a les deux mains sur la pioche.'],
        ['shigeto', 'C’est l’original. Elle est là, sous verre.'],
        ['hero', 'Alors qui tenait la lampe ?'],
        ['shigeto', 'Quelle lampe ?', { mood: 'doute' }],
        ['hero', 'En bas. Il fait noir.'],
        ['shigeto', 'C’est drôle. Je le lui ai demandé un soir, à quatorze ans. Il m’a répondu « on s’habitue », et il est monté se coucher. Il était sept heures.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Le contrat le dit peut-être. Je peux le lire ?'],
        ['shigeto', 'Avec joie. C’est-à-dire. Il est aux archives, et mon père m’a fait promettre de ne jamais le sortir. L’encre craint la lumière.', { mood: 'calme' }],
      ],
      pick: [
        { text: 'Vous l’avez lu, vous ?', to: 'lu' },
        { text: '[Finir le thé et laisser un glaçon]', to: 'glacon' },
      ],
    },
    lu: {
      say: [
        ['shigeto', 'J’ai promis.', { mood: 'calme' }],
        ['hero', 'Donc non.'],
        ['shigeto', 'Donc non. Vous avez une façon de répéter les choses qui les rend désagréables.', { mood: 'doute' }],
      ],
      to: 'fin',
    },
    glacon: {
      say: [
        ['shigeto', 'Vous m’en laissez un ! La dernière personne qui a fait ça m’a acheté une citerne.', { mood: 'joie' }],
        ['hero', 'C’est pour votre père.'],
        ['shigeto', 'Il va fondre. Mais merci. On ne lui apporte jamais rien.', { mood: 'peine' }],
      ],
      to: 'fin', do: { bond: ['shigeto', 1] },
    },
    fin: { say: [['shigeto', 'Revenez me voir. Pas trop tard : Gonza ferme la cour des archives à neuf heures et la rouvre à six heures huit. Pour le huit, j’ai renoncé à comprendre.', { mood: 'ruse' }]] },
  } },

  'suna.gonza.intro': { who: 'gonza', start: 'a', nodes: {
    a: {
      say: [
        ['gonza', 'Halte. Il est neuf heures douze. La cour est fermée depuis douze minutes.', { mood: 'colère' }],
        ['gonza', 'Et un insigne de chef d’équipe, en plus. Il y a un formulaire à part. Je ne l’ai pas sur moi.', { if: { rank: 2 }, mood: 'épuisé' }],
        ['hero', 'Vous arrivez en retard.'],
        ['gonza', 'J’étais à l’autre porte. C’est écrit sur ma feuille.', { mood: 'doute' }],
        ['gonza', 'Trois gardes, et pas un ne sait me dire après qui il a couru. Sur la feuille, vous n’existez pas. Je vais devoir raturer.', { if: medaille('comptoir', 3), mood: 'peine' }],
        ['gonza', 'Quatre lanternes, une poule et un palais de théâtre en travers d’une impasse. J’ai dû prendre une deuxième feuille.', { if: medaille('comptoir', 1) }],
        ['hero', 'Je peux ressortir.'],
        ['gonza', 'Vous, oui. Le dossier, non. Donc je vais frapper à droite, puis à gauche, puis en haut. C’est plus correct de le dire avant.', { mood: 'calme' }],
      ],
      pick: [
        { text: 'Et si je pars par la gauche ?', to: 'gauche', do: { set: ['suna.annonce', 'gauche'] } },
        { text: 'Prévenez-moi aussi quand vous tombez.', to: 'tombe', do: { set: ['suna.annonce', 'tombe'] } },
      ],
    },
    gauche: { say: [['gonza', 'Alors j’inverse. Et je vous préviens que j’inverse.']] },
    tombe: { say: [['gonza', 'Je ne tombe pas pendant mes heures. En garde.', { mood: 'colère' }]] },
  } },

  'suna.gonza.battu': { who: 'gonza', start: 'a', nodes: {
    a: {
      say: [
        ['gonza', 'Vous vouliez que je prévienne. Je préviens. Je suis par terre.', { if: est('annonce', 'tombe'), mood: 'épuisé' }],
        ['gonza', 'J’aurais dû laisser la droite à droite.', { if: est('annonce', 'gauche'), mood: 'épuisé' }],
        ['hero', 'Neuf heures trente et une. Et après l’heure, je mets quoi ?'],
        ['gonza', '« Le capitaine Gonza a perdu dans les règles, après annonce. » Soulignez annonce.', { mood: 'calme' }],
        ['hero', 'Ça vous sert à quoi ?'],
        ['gonza', 'Je suis tombé pendant mon service. Sans papier, la veste est pour ma poche. Regardez-moi cette manche.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[Signer, et souligner annonce]', to: 'signer', do: { set: ['suna.attestation', 'signee'] } },
        { text: 'Je n’étais pas là. C’était un courant d’air.', to: 'courant', do: { set: ['suna.attestation', 'courant'] } },
      ],
    },
    signer: { say: [['gonza', 'Deux traits. Personne ne met deux traits. Je vais la faire encadrer.', { mood: 'joie' }]], to: 'fin', do: { bond: ['gonza', 1] } },
    courant: {
      say: [
        ['gonza', 'Un courant d’air. De quelle taille ?', { mood: 'doute' }],
        ['hero', 'Deux mètres.'],
        ['gonza', 'Deux mètres. Entraîné. Oui, ça, je peux l’écrire. Il signe où, le courant d’air ?'],
        ['hero', 'De travers.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['gonza', 'Vous avez un dossier sous le bras.', { mood: 'calme' }],
        ['hero', 'Oui.'],
        ['gonza', 'Le Vingtième. J’ai tenu la fiche moi-même. Je l’époussette le lundi. Cinq cent vingt lundis, zéro lecteur. Je l’aime bien.', { mood: 'doute' }],
        ['gonza', 'Il me le faut à six heures huit. Avec tous ses coins.'],
        ['hero', 'Je vous rapporte aussi votre boîte. Elle sonne.'],
        ['gonza', 'C’est mon œuf. À six heures, je me lève. Huit minutes, puis j’ouvre. Vous l’avez tenue à plat, j’espère.', { mood: 'doute' }],
      ],
    },
  } },

  'suna.comptoir.contrat': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Une cuisson et demie ! J’ai failli venir te chercher.', { mood: 'colère' }],
        ['hero', 'Je l’ai.'],
        ['neri', 'Montre. « Percement du vingtième puits. Ont signé. » Et après, rien. C’est blanc jusqu’en bas.', { mood: 'doute' }],
        ['hero', 'C’est vieux. Shigeto dit que l’encre craint la lumière.'],
        ['neri', 'L’encre, ça jaunit. Là, c’est propre. On pourrait faire la liste des courses dessus.'],
      ],
      pick: [
        { text: '[Prendre son pouce et le poser sur la page]', to: 'pouce' },
        { text: '[Pencher la feuille sous la lanterne]', to: 'lanterne' },
      ],
    },
    pouce: {
      say: [
        ['neri', 'Tu fais quoi ?', { mood: 'colère' }],
        ['hero', 'Ferme les yeux. Lis comme Hokusen.'],
        ['neri', 'C’est ridicule, c’est du pap… Là. Ça creuse. Et là aussi.', { mood: 'peur' }],
      ],
      to: 'lignes', do: { bond: ['neri', 1] },
    },
    lanterne: {
      say: [
        ['neri', 'Il y a des creux. Quelqu’un a appuyé.', { mood: 'doute' }],
        ['hero', 'Chez moi, une archiviste a trouvé les mêmes. Elle a posé le doigt dessus comme sur un bleu.', { if: { is: ['fumi.piste', 'plume'] } }],
        ['hero', 'Toutes les lignes sont creusées. Regarde le bord.', { if: { not: { is: ['fumi.piste', 'plume'] } } }],
        ['neri', 'Bouge pas la lanterne. Je compte.'],
      ],
      to: 'lignes',
    },
    lignes: {
      say: [
        ['neri', 'Vingt et une. Vingt-deux. Vingt-trois.', { mood: 'peur' }],
        ['hero', 'Sur le tableau, il est seul.'],
        ['neri', 'La neuvième penche dans l’autre sens. Elles vont toutes à droite, et celle-là s’en va à gauche.', { mood: 'doute' }],
        ['hero', 'Une main gauche.'],
        ['neri', 'Et elle a appuyé comme une brute. Un peu plus, elle signait la table.', { mood: 'joie' }],
        ['hero', 'Tu souris.'],
        ['neri', 'Non. J’arrive pas à la lire. J’ai le début, et ça glisse. Je recommence, ça glisse. C’est du savon, ce truc !', { mood: 'colère', shot: 'close' }],
        ['hero', 'Moi, je ne vois que des creux. Pas une lettre entière.'],
        ['neri', 'Ils étaient vingt-trois. Et lui, il a pendu son père au mur, tout seul, avec les ongles propres. Je vais le réveiller.'],
        ['hero', 'Shigeto ? Il est dix heures passées.'],
        ['neri', 'Je vais lui faire manger ses glaçons. Avec la paille.'],
      ],
      pick: [
        { text: 'Il ne sait pas. Il y croit, à son tableau.', to: 'croit', do: { set: ['suna.contrat', 'croit'] } },
        { text: 'Vas-y.', to: 'vasy', do: { set: ['suna.contrat', 'vasy'] } },
      ],
    },
    croit: {
      say: [
        ['neri', 'Personne est bête à ce point.'],
        ['hero', 'Je lui ai demandé qui tenait la lampe. Il a regardé la pioche comme si elle allait répondre.'],
        ['neri', 'Alors je suis en colère contre qui, moi ?', { mood: 'peine', shot: 'close' }],
        ['hero', 'Je ne sais pas encore.'],
        ['neri', 'Trouve vite. J’ai horreur de refondre.', { mood: 'colère' }],
      ],
      to: 'bon',
    },
    vasy: {
      say: [
        ['neri', 'J’y vais.', { shot: 'wide' }],
        ['neri', 'Tu devais me retenir.', { mood: 'doute' }],
        ['hero', 'Tu ne me l’as pas demandé.'],
        ['neri', 'Ça se demande pas ! On voit quelqu’un partir avec une tête pareille, on l’attrape par la manche.', { mood: 'colère' }],
        ['hero', 'La prochaine fois.'],
        ['neri', 'La prochaine fois, oui.', { mood: 'épuisé' }],
      ],
      to: 'bon',
    },
    bon: {
      say: [
        ['hero', 'Il y a une feuille collée au dos.'],
        ['neri', '« Bon de livraison. Une cloche. Reçu en échange. » Et la suite, quelqu’un l’a raturée.', { mood: 'doute' }],
        ['hero', 'Chez moi, une cloche a sonné, une nuit. Au matin, tout le monde avait très bien dormi. Et mon ami, plus personne ne savait qui c’était.', { mood: 'peine' }],
        ['neri', 'Ici aussi, on a très bien dormi.', { mood: 'peur', shot: 'close' }],
        ['hero', 'J’en ai déjà fait taire une. Elles marchent toutes pareil.', { if: { bells: 1 } }],
        ['neri', 'Et on t’a pris Nao avec un truc comme ça ? Un truc avec un bon de livraison ?', { if: est('matin', 'nao'), mood: 'colère' }],
        ['neri', 'Et on fait un reçu pour ça. On met un tampon.', { if: est('matin', 'table'), mood: 'colère' }],
        ['neri', 'Lis-le, toi. C’est ton métier, les bons. Moi, je vais redresser ma pince.', { mood: 'peur' }],
        ['hero', 'Il fait nuit.'],
        ['neri', 'Elle est toujours tordue, la nuit. Tu me diras ce qu’il y a. Même si c’est moche.', { mood: 'peine' }],
        ['hero', 'Même si c’est moche.'],
      ],
      do: [{ give: 'contrat-suna' }, { give: 'bon-suna' }],
    },
  } },

  'suna.comptoir.rino': { who: 'rino-suna', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Tes mains.'],
        ['hero', 'Moi aussi, ça me fait plaisir, Rinô.'],
        ['rino', 'Poussière d’archives, un ongle cassé, et un pouce qui a rencontré quelqu’un de très grand. Assieds-toi.'],
        ['hero', 'Le pouce, c’est le capitaine Gonza.'],
        ['rino', 'Il sort d’ici, pour son genou. Il m’a lu ton attestation. Deux fois, avec le souligné.', { if: est('attestation', 'signee'), mood: 'joie' }],
        ['rino', 'Il sort d’ici, pour son genou. Il cherche un courant d’air de deux mètres.', { if: est('attestation', 'courant'), mood: 'joie' }],
        ['hero', 'Lis ça. Sous les ratures.'],
        ['rino', '« Une cloche. Reçu en échange : vingt-trois casques. Les vivants, par bateau. » En bas, il y a cinq gribouillis. Un livreur, d’habitude, ça signe une fois.', { mood: 'doute' }],
        ['rino', 'Attends. « Les vivants. »', { mood: 'peur', shot: 'close' }],
        ['hero', 'Ils ne les tuent pas. Nao est quelque part, et il respire.', { if: { not: 'cloche.kiri' }, mood: 'joie' }],
        ['rino', 'Doucement. Ce bon a dix ans. Nao, c’était l’autre nuit.', { if: { not: 'cloche.kiri' }, mood: 'doute' }],
        ['hero', 'Les mêmes cloches. Les mêmes gants. Pourquoi ils changeraient de bateau ?', { if: { not: 'cloche.kiri' } }],
        ['rino', 'Je cherche ce qui ne va pas dans ce que tu dis. Je ne trouve pas. Attends, je cherche encore. Non.', { if: { not: 'cloche.kiri' }, mood: 'joie' }],
        ['hero', 'C’est le bateau de Nao.', { if: muette('kiri') }],
        ['rino', 'Et il faisait déjà la traversée il y a dix ans. Il a dû en user, des cordes.', { if: muette('kiri'), mood: 'peine' }],
      ],
      pick: [
        { text: 'On part pour la mer. Cette nuit.', if: { not: 'cloche.kiri' }, to: 'mer' },
        { text: 'Et l’assiette de ta mère ?', if: { not: { done: 'liens.rino' } }, to: 'assiette' },
        { text: 'Et Itsuki ?', if: { done: 'liens.rino' }, to: 'itsuki' },
        { text: 'Des casques. Pourquoi des casques ?', to: 'casques' },
      ],
    },
    mer: {
      say: [
        ['rino', 'Tu viens de t’asseoir à côté de la chaise.', { mood: 'calme' }],
        ['hero', 'J’ai une perle, un sac, et la route est fraîche la nuit.'],
        ['rino', 'Et la verrière ? Tu lui laisses un mot sous la porte ?'],
      ],
      to: 'fin',
    },
    assiette: {
      say: [
        ['rino', 'Quelle assiette ?', { mood: 'peur' }],
        ['hero', 'Celle de trop.'],
        ['rino', 'C’est écrit « les vivants ». Donc il y avait un autre tas. Je ne sais pas dans quel tas elle est, l’assiette.', { mood: 'peine', shot: 'close' }],
        ['rino', 'Serre le poing. Plus fort. Voilà, il est réparé, ton pouce.', { mood: 'calme' }],
      ],
      to: 'fin', do: { bond: ['rino', 1] },
    },
    itsuki: {
      say: [
        ['rino', 'C’est écrit « les vivants ». J’ai relu trois fois. Je sais bien que c’est un autre bon.', { mood: 'peine', shot: 'close' }],
        ['rino', 'Serre le poing. Plus fort. Voilà, il est réparé, ton pouce.', { mood: 'calme' }],
      ],
      to: 'fin', do: { bond: ['rino', 1] },
    },
    casques: {
      say: [
        ['rino', 'Du bronze, du fer, une jugulaire. Il faut bien la fondre avec quelque chose, leur cloche.', { mood: 'doute' }],
        ['hero', 'Des casques de quoi ?'],
        ['rino', 'De gens à qui il tombe des choses sur la tête.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['rino', 'Un casque, on l’enlève le soir, chacun le sien. Là, on en rend vingt-trois d’un coup, dans une caisse.', { mood: 'peine' }],
        ['hero', 'Ils n’étaient pas sur le bateau.'],
        ['rino', 'Non.', { mood: 'peine', shot: 'wide' }],
        ['hero', 'Elle m’a demandé de lui dire. Même si c’est moche.'],
        ['rino', 'Alors donne-lui le nombre, et montre-lui la rature. Le reste, tu le devines. Je n’annonce pas une fracture parce que quelqu’un a crié.', { mood: 'calme' }],
        ['rino', 'Un puits, ça s’ouvre et ça se ferme. Quelqu’un a la clé. Demande à la dame des soupes. Elle te répondra, mais elle te fera manger d’abord.'],
      ],
    },
  } },

  // 4. Vingt-trois tasses
  'suna.tasses.masae': { who: 'masae', start: 'a', nodes: {
    a: {
      say: [
        ['masae', 'Assieds-toi. Pas là.'],
        ['hero', 'La chaise est prise ?'],
        ['masae', 'Non. Pas là, c’est tout.', { mood: 'doute' }],
        ['masae', 'Mange. Tu as une tête à poser des questions. Ici, c’est une cuillère, une question.', { mood: 'calme' }],
        ['hero', 'Qui tient les vannes de la ville ?'],
        ['masae', 'Kanbei, le maître des eaux. Avale.'],
      ],
      pick: [
        { text: '[Avaler] Il vient manger, des fois ?', to: 'mange' },
        { text: '[Avaler] Il est comment ?', to: 'comment' },
      ],
    },
    mange: { say: [['masae', 'Tous les soirs, je lui propose un bol. Tous les soirs, il me répond « une autre fois, merci ». À moi, il achète des tasses.', { mood: 'colère' }]], to: 'combien' },
    comment: { say: [['masae', 'Poli. On dirait qu’il s’excuse de l’escalier avant de le monter. Et il achète des tasses.', { mood: 'ruse' }]], to: 'combien' },
    combien: {
      say: [
        ['hero', 'Combien ?'],
        ['masae', 'Cuillère.'],
        ['masae', 'Vingt-trois. En dix ans, une par une, jamais deux pareilles. J’ai cru qu’il ouvrait une auberge.', { mood: 'joie' }],
        ['hero', 'Vingt-trois.'],
        ['masae', 'C’est pas une question, ça. Mange quand même.'],
        ['masae', 'Il m’a pris ma vieille, celle qui a un éclat. J’en sors une neuve, il me la rend. « L’éclat est du bon côté. » Il l’a tenue comme un œuf.', { mood: 'doute' }],
        ['hero', 'Il va où, avec ?'],
        ['masae', 'Au coucher du soleil, je le vois passer. Une caisse à outils, les bottes cirées. Il ne va pas à la pêche.'],
        ['hero', 'Vous ne l’avez jamais suivi ?'],
        ['masae', 'Bol vide. Fini les questions. Demain tu reviens, tu es maigre.', { mood: 'colère' }],
      ],
      do: { bond: ['masae', 1] },
    },
  } },

  'suna.tasses.kanbei': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['kanbei', 'La vôtre est au bout.', { shot: 'wide' }],
        ['hero', 'Vous saviez que je vous suivais.'],
        ['kanbei', 'Depuis la dernière porte seulement. Avant, je me croyais seul. J’avais commencé à parler.', { if: medaille('tasses', 3), mood: 'doute' }],
        ['kanbei', 'Depuis le début. Vous avez renversé des melons. J’ai attendu que vous ayez fini de les ramasser.', { if: medaille('tasses', 1) }],
        ['kanbei', 'Depuis la rue des Souffleurs. J’ai marché moins vite.', { if: { not: { any: [medaille('tasses', 3), medaille('tasses', 1)] } } }],
        ['hero', 'J’ai la vôtre dans mon sac. Vous l’aviez laissée à la fontaine.', { if: est('tasse', 'gardee') }],
        ['kanbei', 'Ah. Merci. Je bois dans ma main, depuis. On en perd.', { if: est('tasse', 'gardee'), mood: 'peine' }],
        ['kanbei', 'La mienne est restée deux nuits au bord de la fontaine, bien droite. Je l’ai retrouvée avec une perle dedans.', { if: est('tasse', 'laissee') }],
        ['hero', 'Vous auriez pu prendre une de celles-là.'],
        ['kanbei', 'Elles sont prises.', { mood: 'calme' }],
      ],
      pick: [
        { text: '[S’asseoir sur le muret]', to: 'asseoir' },
        { text: 'Vous attendez du monde ?', to: 'monde' },
        { text: '[Donner la première gorgée au sable]', to: 'gorgee' },
      ],
    },
    asseoir: {
      say: [
        ['kanbei', 'Un peu plus à droite, je vous prie. Là, il y a quelqu’un.'],
        ['hero', 'Pardon.'],
        ['kanbei', 'Ce n’est rien. Il ne se plaignait jamais.', { mood: 'peine' }],
      ],
      to: 'habitudes',
    },
    monde: {
      say: [
        ['kanbei', 'Vous êtes la première personne à s’asseoir. Enfin, à vouloir s’asseoir. Je n’avais pas prévu de chaise.', { mood: 'doute' }],
        ['hero', 'Ça ira, par terre.'],
        ['kanbei', 'Non. Le sable est mouillé. C’est leur gorgée.'],
      ],
      to: 'habitudes',
    },
    gorgee: {
      say: [
        ['kanbei', 'Pas là, c’est chez lui. Là. Il partageait.', { mood: 'peur' }],
        ['hero', 'Comme ça ?'],
        ['kanbei', 'Oui. Il aurait dit que c’est trop, et il aurait tendu sa tasse.', { mood: 'peine' }],
      ],
      to: 'habitudes', do: { bond: ['kanbei', 1] },
    },
    habitudes: {
      say: [
        ['hero', 'Elles sont toutes différentes.'],
        ['kanbei', 'Celui-ci soufflait dessus même froide. J’avais vingt-six ans. Je me suis dit que je lui demanderais pourquoi le lendemain.'],
        ['kanbei', 'Ces deux-là, on ne les sépare pas. Ils étaient fâchés. Ils s’asseyaient toujours l’un contre l’autre pour ne pas se parler.', { mood: 'calme' }],
        ['kanbei', 'Celui-là laissait un fond, pour un ami en retard.'],
        ['hero', 'Comment ils s’appellent ?'],
        ['kanbei', 'Buvez pendant que c’est chaud.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Et la minuscule, là ?', to: 'petite' },
        { text: 'Celle-là pique le nez.', to: 'piment' },
        { text: 'Il y a du rouge sur ce bord.', to: 'rouge' },
      ],
    },
    petite: {
      say: [
        ['kanbei', 'Il disait qu’il n’avait pas soif. Il en prenait sept.'],
        ['hero', 'Sept petites.'],
        ['kanbei', 'Pour ne pas déranger. Je me levais sept fois.', { mood: 'joie' }],
      ],
      to: 'gauchere',
    },
    piment: {
      say: [
        ['kanbei', 'Il en mettait partout. J’en mets. Je n’ai jamais osé goûter.', { mood: 'doute' }],
        ['hero', 'Je peux ?'],
        ['kanbei', 'Je vous en prie. Alors ?'],
        ['hero', 'C’est très fort. Ça fait pleurer.'],
        ['kanbei', 'Ah. Il disait que c’était doux.', { mood: 'peine' }],
      ],
      to: 'gauchere',
    },
    rouge: {
      say: [
        ['kanbei', 'Sa femme buvait dedans avant de la lui donner. Il défendait qu’on lave le bord.'],
        ['hero', 'C’est vous qui avez mis le rouge ?'],
        ['kanbei', 'J’ai acheté un bâton à lèvres, au souk. Il a fallu choisir la teinte. On m’a félicité.', { mood: 'épuisé' }],
      ],
      to: 'gauchere',
    },
    gauchere: {
      say: [
        ['kanbei', 'Et celle-ci.', { mood: 'peine' }],
        ['hero', 'L’éclat est à gauche.'],
        ['kanbei', 'Elle était gauchère. Elle posait sa tasse comme un marteau. Elle riait en travaillant. De la loge, je l’entendais dans les tuyaux.', { mood: 'joie' }],
        ['hero', 'Je crois que je l’ai entendue aussi. Elle disait que quelqu’un lui devait une tournée.', { if: { done: 'suna.lit' } }],
        ['kanbei', 'Où cela ?', { if: { done: 'suna.lit' }, mood: 'peur' }],
        ['hero', 'Au dortoir. Et elle gardait des noyaux de prune dans sa poche.', { if: { all: [{ done: 'suna.lit' }, est('tablier', 'noyau')] } }],
        ['hero', 'Elle mangeait des prunes. Elle gardait les noyaux dans sa poche.', { if: { all: [{ not: { done: 'suna.lit' } }, est('tablier', 'noyau')] } }],
        ['kanbei', 'Qui vous a dit cela ?', { if: est('tablier', 'noyau'), mood: 'peur' }],
        ['hero', 'Un tablier. Il en reste un dedans. Neri le sort pour laver, et elle le remet.', { if: est('tablier', 'noyau') }],
        ['hero', 'Au dortoir. Et je connais un tablier brûlé à gauche. Neri le porte. Il est trop grand pour elle.', { if: { all: [{ done: 'suna.lit' }, { not: est('tablier', 'noyau') }] } }],
        ['hero', 'Je connais un tablier brûlé à gauche. Neri le porte. Il est trop grand pour elle.', { if: { all: [{ not: { done: 'suna.lit' } }, { not: est('tablier', 'noyau') }] } }],
        ['kanbei', 'Vous parlez bas.'],
        ['hero', 'Non.'],
        ['kanbei', 'Non. C’est moi. Un instant, il faut tourner.', { mood: 'doute' }],
        ['hero', 'C’est de la cire ?'],
        ['kanbei', 'Tous les matins depuis dix ans. Il faut bien que quelqu’un se rappelle à qui sont les tasses.', { mood: 'calme' }],
        ['kanbei', 'Moi, j’ai de la cire. Et vous, qu’est-ce que vous avez dans les oreilles ?', { mood: 'doute' }],
        ['hero', 'Rien.'],
        ['kanbei', 'Rien.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Votre tasse.'],
        ['kanbei', 'Je vous demande pardon ?'],
        ['hero', 'Vous l’avez posée à côté du mur. Je l’ai rattrapée.'],
        ['kanbei', 'Posez-la pour moi, s’il vous plaît. Je ne vois plus le bord.', { mood: 'peur' }],
        ['kanbei', 'Quel âge avez-vous ?', { mood: 'calme' }],
        ['hero', 'Seize ans.'],
        ['kanbei', 'Six, donc.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Seize.', { if: { not: 'cloche.ame' } }],
        ['kanbei', 'Oui. Excusez-moi. Je compte tout le temps.', { if: { not: 'cloche.ame' } }],
        ['hero', 'Oui. Six. J’ai retrouvé la maison.', { if: muette('ame') }],
        ['kanbei', 'Alors ce n’est pas à moi de vous l’apprendre. Merci.', { if: muette('ame'), mood: 'épuisé' }],
      ],
      to: 'seki',
    },
    seki: {
      if: { not: 'cloche.kiri' }, else: 'phare',
      say: [
        ['hero', 'Et la dernière, à l’envers ?'],
        ['kanbei', 'Celui-là est vivant. Il ronfle quelque part près de la mer.', { mood: 'joie' }],
        ['hero', '« Les vivants, par bateau. »'],
        ['kanbei', 'Vous avez lu le bon. Il l’avait lu aussi.', { mood: 'doute' }],
        ['kanbei', 'C’était mon apprenti. Dix-neuf ans. Il notait tout. Le carnet, c’est moi qui le lui ai offert.', { mood: 'peine' }],
        ['hero', 'On m’a pris un ami, une nuit de cloche. Nao. Il ronfle aussi.', { mood: 'peur' }],
        ['kanbei', 'Le mien, un homme en gants blancs l’a mis dans une charrette, vers la mer. J’ai couru derrière. Je cours mal.', { mood: 'peine' }],
        ['kanbei', 'Lui, je peux vous dire son nom, puisqu’il est vivant. Seki. Si vous le croisez, dites-lui que sa tasse est propre.'],
      ],
      to: 'vingttrois',
    },
    // The port is already free: the hero is the one who brings news of the apprentice.
    phare: {
      say: [
        ['hero', 'Et la dernière, à l’envers ?'],
        ['kanbei', 'Celui-là est vivant. Il ronfle quelque part près de la mer.', { mood: 'joie' }],
        ['hero', '« Les vivants, par bateau. »'],
        ['kanbei', 'Vous avez lu le bon. Il l’avait lu aussi. C’était mon apprenti. Dix-neuf ans. Il notait tout.', { mood: 'peine' }],
        ['hero', 'Au port, en haut du phare, un vieil homme loge des gens qu’on a oubliés. Il y en a un qui ronfle, sur le palier.', { mood: 'doute' }],
        ['kanbei', 'Beaucoup de gens ronflent.', { mood: 'peur' }],
        ['hero', 'Il a corrigé neuf fautes dans le registre du phare.'],
        ['kanbei', 'C’est lui.', { mood: 'peine', shot: 'close' }],
        ['kanbei', 'Il s’appelle Seki. Lui, je peux vous dire son nom, puisqu’il est vivant. Si vous y retournez, dites-lui que sa tasse est propre.', { mood: 'joie' }],
      ],
      to: 'vingttrois', do: { set: 'suna.seki' },
    },
    vingttrois: {
      say: [
        ['hero', 'Et les vingt-trois ?'],
        ['kanbei', 'Ils cherchaient l’eau. Ils l’ont trouvée.', { mood: 'calme' }],
        ['hero', 'Et ils sont remontés ?'],
        ['kanbei', 'Il y en avait trop. On a fermé.'],
        ['hero', 'Qui ça, on ?'],
        ['kanbei', 'Votre thé est froid.', { mood: 'peur', shot: 'wide' }],
      ],
      pick: [
        { text: 'Qui a fermé ?', to: 'ferme' },
        { text: '[Boire] Elle est bonne.', to: 'bonne' },
        { text: 'Et la nuit, vous réparez leurs portes.', to: 'portes' },
      ],
    },
    ferme: {
      say: [
        ['kanbei', 'Demandez-moi autre chose. Le prix du cuivre. N’importe quoi.', { mood: 'peur' }],
        ['hero', 'Qui a fermé ?'],
        ['kanbei', 'Trois ryôs la livre.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    bonne: {
      say: [
        ['kanbei', 'On vous a appris à dire cela aussi.', { mood: 'peur' }],
        ['hero', 'Tout le monde le dit, ici. Sauf vous.'],
        ['kanbei', 'Je n’ai pas creusé.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    portes: {
      say: [
        ['kanbei', 'Une charnière qui grince réveille toute une maison.', { mood: 'calme' }],
        ['hero', 'Ils ne savent pas que c’est vous.'],
        ['kanbei', 'Vous ne le leur direz pas ? On me ferait entrer. On me donnerait un gâteau.', { mood: 'peur' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kanbei', 'La jeune verrière, celle du tablier. Petite, elle ne dormait plus. Maintenant, elle dort. Laissez-la dormir.', { mood: 'peine' }],
        ['kanbei', 'Et partez demain. Par le défilé, avant six heures, la route est fraîche.', { mood: 'calme' }],
        ['hero', 'Et si je reste ?'],
        ['kanbei', 'Vous allez trouver. Et je serai obligé de faire mon travail.', { mood: 'épuisé' }],
        ['hero', 'Qu’est-ce que vous faites ?'],
        ['kanbei', 'Je range votre tasse.'],
        ['hero', 'Vous la mettez à l’envers. À côté de celle de Seki.', { mood: 'doute' }],
        ['kanbei', 'C’est à cause de la poussière.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },

  'suna.tasses.neri': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Tobio est monté sur le toit et il veut plus descendre.', { mood: 'doute' }],
        ['hero', 'Qu’est-ce qu’il a vendu ?'],
        ['neri', 'Une bille. Il y avait une enveloppe sous la porte. Neuf cents ryôs, avec un reçu. « Dû à monsieur Tobio. »', { mood: 'peur' }],
        ['hero', 'On est jeudi.'],
        ['neri', 'Quoi, jeudi ?'],
        ['hero', 'C’est Kanbei. Tobio lui a fait un prix.'],
        ['neri', 'Personne paie le prix de Tobio ! Et le maître des eaux me connaît même pas. Pourquoi il nous donnerait neuf cents ryôs ?', { mood: 'colère' }],
        ['neri', 'J’ai remonté les robinets, un par un. Plus on descend par ici, plus les billes sont grosses. Et la nuit, il est toujours là, à tourner autour. Tu étais avec lui.', { mood: 'doute' }],
        ['hero', 'Oui.'],
        ['neri', 'Depuis que tu m’as lu le bon, je vois des casques partout. Ce matin, j’ai retourné un bol, et je l’ai vite remis à l’endroit.', { mood: 'peine' }],
        ['neri', 'Alors ? Même si c’est moche.', { shot: 'close' }],
      ],
      pick: [
        { text: 'Il a connu une gauchère. Elle riait en travaillant.', to: 'dit', do: { set: ['suna.aveu', 'dit'] } },
        { text: 'Rien de sûr. Il me conseille de partir tôt, l’air est frais.', to: 'tu', do: { set: ['suna.aveu', 'tu'] } },
      ],
    },
    dit: {
      say: [
        ['neri', 'Elle riait de quoi ?', { mood: 'peur', shot: 'close' }],
        ['hero', 'Il ne sait pas. Il l’entendait par les tuyaux.'],
        ['neri', 'Tu dis « riait ».', { mood: 'doute' }],
        ['hero', 'C’est lui qui dit « riait ».'],
        ['neri', 'D’accord.', { mood: 'peine', shot: 'wide' }],
        ['neri', 'J’ai pris la lampe. La corde aussi. Et la canne de douze, celle de dix plie.', { mood: 'peine' }],
        ['hero', 'On peut rentrer, si tu veux.'],
        ['neri', 'Tu marches devant. Si je m’arrête, tu parles d’autre chose.'],
      ],
      to: 'fin', do: { bond: ['neri', 2] },
    },
    tu: {
      say: [
        ['neri', 'C’est tout ?', { mood: 'doute' }],
        ['hero', 'Il m’a servi du thé.'],
        ['neri', 'Bon.', { mood: 'calme' }],
        ['neri', 'Tobio, quand il me raconte un truc, je divise par dix. Toi, je divise pas. C’est reposant.', { mood: 'joie', shot: 'close' }],
        ['hero', 'Il y a une trappe, derrière la citerne.', { mood: 'peine' }],
        ['neri', 'Je sais. J’ai apporté la lampe, la corde et la canne de douze.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['neri', 'Trois croix sur le couvercle, comme sous le banc des arcades. J’ai tiré, j’ai poussé, je l’ai traitée de casserole.', { mood: 'colère' }],
        ['hero', 'Et alors ?'],
        ['neri', 'Elle est pas susceptible. Essaie, toi.', { mood: 'ruse' }],
        ['hero', 'Et une fois ouverte, on descend ?'],
        ['neri', 'Demain, au soleil. À la lampe, je confonds une fêlure et un reflet.', { mood: 'calme' }],
        ['neri', 'Et si je repars avec la tête de l’autre soir, tu m’attrapes par la manche. Je te le demande, cette fois.', { if: est('contrat', 'vasy'), mood: 'peur' }],
        ['neri', 'Et si en bas je trouve enfin contre qui être en colère, tu me laisses cinq minutes avec.', { if: est('contrat', 'croit'), mood: 'peur' }],
      ],
    },
  } },
}

export const quests = {
  'suna.arrivee': {
    kind: 'main', title: 'Une gorgée pour le sable', rank: 'D', if: { flag: 'feuille.routes' }, from: { who: 'ririka', talk: 'suna.arrivee.ririka' },
    hook: 'À la porte de la ville de verre, une verseuse très sérieuse jette la première gorgée par terre. Elle cherche un témoin.',
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.accueil, goal: 'La nuit, un témoin ne compte pas : il pourrait rêver. Attends le jour près de la table de Ririka.' },
      {
        kind: 'find', goal: 'Vérifie les trois lignes du registre de Ririka, autour de la porte.',
        spots: [
          { at: L.gourdes, name: 'Râtelier vide', note: 'Vingt-trois crochets sans rien dessus, polis par des gourdes qu’on a prises et rendues tous les jours. L’étiquette est de Ririka : « Libres. Ne rien accrocher quand même. »' },
          { at: L.stele, name: 'Stèle lisse', note: 'Une pierre levée, sans un mot. Les fleurs sont de ce matin. Le vase a été recollé, et quelqu’un a tourné la fêlure vers le mur.' },
          { at: L.abreuvoir, name: 'Perles dans l’abreuvoir', note: 'Du verre bleu, au fond. Les chameaux boivent autour. Une chamelle en recrache une sur ton pied et attend des excuses.' },
        ],
      },
      { kind: 'trial', game: 'hunt', at: L.defile, goal: 'Attrape l’oiseau de papier qui te suit depuis l’abreuvoir.' },
      { kind: 'talk', who: 'tobio', talk: 'suna.arrivee.tobio', at: { ...L.camp, ahead: -18, side: 0 }, goal: 'Rends l’oiseau au garçon qui court derrière.' },
      {
        kind: 'walk', who: 'tobio', at: { ...L.camp, ahead: -18, side: 0 }, to: L.place, goal: 'Suis Tobio jusqu’à la place des Gourdes. La visite est gratuite, il l’a dit deux fois.',
        lines: [
          ['tobio', 'À gauche, la ville. Ici, on a mille quatre cents fontaines.', { mood: 'joie' }],
          ['hero', 'J’en vois une.'],
          ['tobio', 'Les autres sont derrière. Cette maison penche de neuf degrés. Un géant s’est assis dessus, un dimanche. La dame a gardé le coussin.'],
          ['hero', 'Vous êtes combien, chez toi ?'],
          ['tobio', 'Deux. Ma sœur et moi. On n’a pas de mère. Ça arrive, il y en a bien qui n’ont pas de chat.', { mood: 'calme' }],
          ['hero', 'Tu as un chat ?'],
          ['tobio', 'Dix-sept. Ils sont timides.', { mood: 'ruse' }],
          ['tobio', 'Ririka a encore ajouté un article. « On ne demande pas qui écrit les articles. » Je lui vends l’encre.', { if: est('gorgee', 'articles'), mood: 'ruse' }],
          ['tobio', 'Là-bas, c’est le Comptoir de l’eau. Trois cents gardes.'],
          ['hero', 'Je n’en compte qu’un. Ah. D’accord. Il est grand.'],
        ],
      },
      {
        kind: 'find', goal: 'Regarde ce que les gens font des perles, sur la place.',
        spots: [
          { at: L.placeEst, name: 'Tamis à louer', note: 'Huit enfants passent la rigole au tamis de verrier. Une ardoise : « Location, une perle sur trois. T. » Le plus petit en a une dans chaque narine, pour garder les mains libres.' },
          { at: L.fontaine, name: 'Plaque de la fontaine', note: '« Eau du Vingtième, offerte par le Comptoir. Deux ryôs la gourde. » Le mot « offerte » est usé par les doigts de ceux qui ont voulu vérifier.' },
        ],
      },
      { kind: 'talk', who: 'kanbei', talk: 'suna.arrivee.kanbei', at: L.fontaine, goal: 'Gaara surveille la fontaine. Demande à l’homme qui goûte l’eau ce qu’il cherche.' },
      { kind: 'talk', who: 'neri', talk: 'suna.arrivee.neri', at: L.atelier, leave: true, goal: 'Montre la perle à la sœur de Tobio, derrière la porte qui crie.' },
    ],
    reward: [{ xp: 140 }, { money: 30 }, { start: 'suna.atelier' }],
  },

  'suna.atelier': {
    kind: 'main', title: 'Le tablier trop grand', rank: 'D',
    steps: [
      { kind: 'trial', game: 'echo', at: L.four, goal: 'Souffle quand Neri fredonne, arrête-toi quand elle respire.' },
      { kind: 'talk', who: 'neri', talk: 'suna.atelier.tablier', at: L.four, goal: 'Demande à Neri si la dernière gourde est ratée. Prudemment.' },
      {
        kind: 'find', goal: 'Fais le tour de l’atelier pendant que le verre refroidit.',
        spots: [
          { at: L.four, name: 'Troisième tabouret', note: 'Deux souffleurs, trois tabourets. Le troisième est le plus usé. On a posé un cactus dessus, pour que personne ne s’y assoie.' },
          { at: L.s10, name: 'Moule marqué', note: 'Un moule à gourde avec un M gravé au fond. Neri dit que c’est un W rangé à l’envers. Personne dans la rue ne commence par W.' },
          { at: L.atelier, name: 'Gants de cuir', note: 'Le gauche est usé jusqu’à la doublure, le droit est presque neuf. Neri met le gauche à la main droite, retourné. Elle croit que tous les gants sont comme ça.' },
          { at: L.s9, name: 'Bac à éclats', note: 'Des années de verre cassé, en couches, comme un gâteau. Tout au fond, du bleu. Tu y poses la perle, et tu mets un moment à la retrouver.' },
        ],
      },
      { kind: 'talk', who: 'hokusen', talk: 'suna.atelier.hokusen', at: L.etabli, goal: 'Pose la perle sur le pouce de maître Hokusen.' },
      {
        kind: 'walk', who: 'neri', to: L.jarres, goal: 'Porte les cent gourdes au souk avec Neri.',
        lines: [
          ['neri', 'Tiens la caisse à plat. Si tu trébuches, trébuche en arrière.'],
          ['neri', 'Une gourde me coûte sept ryôs. Le Comptoir me la paie six et me la revend pleine à huit.', { mood: 'épuisé' }],
          ['neri', 'Tobio m’a rendu mon tamis. Avec une lettre d’excuses du chameau.', { if: { flag: 'suna.tamis' }, mood: 'ruse' }],
          ['neri', 'Il plie les factures en oiseaux pour que je les voie pas. J’en ai accroché un au-dessus du four. Il croit que je le trouve joli.', { mood: 'joie' }],
          ['hero', 'Il en est à seize.', { if: est('facture', 'oiseau') }],
          ['neri', 'Dix-huit. Il en cache deux dans ma botte.', { if: est('facture', 'oiseau') }],
          ['hero', 'Tu ne lui as rien dit ?'],
          ['neri', 'Il est joli.'],
          ['neri', 'À la maison, on a deux grands lits. On dort à deux dans le premier, il donne des coups de pied.', { mood: 'calme' }],
          ['hero', 'Et l’autre lit ?'],
          ['neri', 'On met le linge dessus. C’est la place du linge.', { mood: 'doute' }],
        ],
      },
      {
        kind: 'find', goal: 'Livre les gourdes et regarde couler les robinets du souk.',
        spots: [
          { at: L.jarres, name: 'Robinet du souk', note: 'Il tousse, crache trois perles, puis l’eau vient. Une femme les écarte du doigt, boit, dit « elle est bonne » en reposant son verre, et s’en va. Ici, tout le monde dit ça.' },
          { at: L.soupe, name: 'Passoire de Masae', note: 'Pleine. Masae trie les perles dans trois bols : lundi, mardi, aujourd’hui. Celles de lundi passaient à travers.' },
        ],
      },
      { kind: 'wait', hour: 2, at: L.maison, leave: true, goal: 'Neri te prête le lit au linge. Attends que la rue s’éteigne.' },
      {
        kind: 'find', goal: 'Quelque chose bouge dans l’autre lit. Va voir sans allumer.',
        spots: [
          { at: L.maison, name: 'Les mains de Neri', note: 'Elle dort. Ses mains tournent une canne qui n’est pas là. Tu lâches au-dessus une poignée de farine : elle s’arrête en l’air, en forme de voûte, et elle y reste.' },
        ],
      },
      { kind: 'wait', hour: 0, at: L.maison, goal: 'Attends le jour sans faire tomber la farine.' },
      { kind: 'talk', who: 'neri', talk: 'suna.atelier.matin', at: L.maison, goal: 'Dis à Neri ce que ses mains ont fait cette nuit.' },
    ],
    reward: [{ xp: 150 }, { money: 35 }, { start: 'suna.comptoir' }],
  },

  'suna.comptoir': {
    kind: 'main', title: 'L’eau a un prix', rank: 'C',
    steps: [
      { kind: 'talk', who: 'shigeto', talk: 'suna.comptoir.shigeto', at: L.comptoir, goal: 'Laisse Shigeto te parler de son père. Il n’attend que ça.' },
      {
        kind: 'find', goal: 'Cherche ce que le Comptoir n’a pas pensé à cacher.',
        spots: [
          { at: L.comptoir, name: 'Portrait du fondateur', note: 'Il tient la pioche comme un bouquet. Le peintre a mis de la boue sur les bottes et oublié les mains : les ongles sont impeccables.' },
          { at: L.comptoirSalle, name: 'Tableau des tarifs', note: '« Gourde, deux ryôs. Jarre, neuf. Familles : gratuit. » La dernière ligne est rayée à la règle. Le commis pense à une vieille promotion.' },
          { at: L.placeOuest, name: 'Dessous du banc', note: 'Une bouche cousue de trois croix, gravée au couteau. À côté, un enfant a essayé de la copier et lui a ajouté des dents.' },
        ],
      },
      { kind: 'wait', hour: 2, at: L.placeOuest, goal: 'Attends que Gonza ferme la cour. Neuf heures, pas une minute avant.' },
      { kind: 'trial', game: 'infiltration', at: L.comptoirCour, goal: 'Entre dans les archives et sors-en avec le contrat.', with: { target: 'le contrat du vingtième puits' } },
      { kind: 'fight', foe: 'suna.gonza', at: L.comptoirCour, goal: 'Le capitaine Gonza bouche la sortie. Écoute bien ce qu’il annonce.' },
      { kind: 'talk', who: 'neri', talk: 'suna.comptoir.contrat', at: L.placeOuest, goal: 'Neri attend sous les arcades de l’ouest. Montre-lui le contrat.' },
      { kind: 'trial', game: 'code', at: L.placeOuest, goal: 'Retrouve les mots sous les ratures du bon de livraison.' },
      { kind: 'talk', who: 'rino-suna', talk: 'suna.comptoir.rino', at: L.soinsCour, goal: 'Fais lire le bon à Rinô avant d’y croire.' },
    ],
    reward: [{ xp: 170 }, { money: 45 }, { start: 'suna.tasses' }],
  },

  'suna.tasses': {
    kind: 'main', title: 'Vingt-trois tasses', rank: 'C',
    steps: [
      { kind: 'wait', hour: 0, at: L.soupe, goal: 'Rinô a raison, la dame des soupes saura. Attends le jour devant ses marmites, elle allume tôt.' },
      { kind: 'talk', who: 'masae', talk: 'suna.tasses.masae', at: L.soupe, goal: 'Demande à Masae qui ouvre et ferme l’eau de la ville. Prévois de manger.' },
      { kind: 'wait', hour: 1, at: L.margelle, goal: 'Attends le soir près de la margelle, l’air de regarder l’eau.' },
      { kind: 'trial', game: 'filature', at: L.margelle, goal: 'Suis le maître des eaux et sa caisse à outils, de porte en porte.', with: { suspect: 'kanbei', twist: 'sable' } },
      {
        kind: 'find', goal: 'Il est allé remplir sa cruche. Regarde ce qu’il a posé sur le muret.',
        spots: [
          { at: L.tasses, name: 'Vingt-trois tasses', note: 'Pleines à ras bord. Une minuscule. Une avec du rouge au bord. Une qui pique le nez. Une ébréchée à gauche, qui sent la prune. Devant chacune, le sable est mouillé.' },
          { at: L.s13, name: 'La vingt-quatrième', note: 'À l’écart, retournée. Elle est sèche, mais le torchon posé à côté est humide. Quelqu’un la lave tous les soirs et ne la remplit pas.' },
        ],
      },
      { kind: 'talk', who: 'kanbei', talk: 'suna.tasses.kanbei', at: L.tasses, goal: 'Il t’a vu venir. Il y a une tasse de plus. Assieds-toi.' },
      { kind: 'talk', who: 'neri', talk: 'suna.tasses.neri', at: L.margelle, goal: 'Neri arrive par la rue du bas avec une corde. Décide de ce que tu lui dis.' },
      { kind: 'trial', game: 'seal', at: L.trappe, goal: 'Trace les trois croix de la bouche cousue et ouvre la trappe.' },
    ],
    reward: [{ xp: 160 }, { money: 40 }, { start: 'suna.galerie' }],
  },
}
