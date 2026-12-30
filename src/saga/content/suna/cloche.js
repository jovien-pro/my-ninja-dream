// La galerie de verre, la nuit des verriers, la cloche, puis les vingt-trois noms rendus.
import { L } from './lieux.js'
import { roles, texts } from './tempete.js'

const tu = { is: ['suna.aveu', 'tu'] }
const dit = { is: ['suna.aveu', 'dit'] }
const calmer = { is: ['suna.colere', 'calmer'] }
const laisser = { is: ['suna.colere', 'laisser'] }
const dire = { is: ['suna.offre', 'dire'] }
const monter = { is: ['suna.offre', 'monter'] }
const signe = { is: ['suna.shigeto', 'signe'] }
const bras = { is: ['suna.shigeto', 'bras'] }
const foule = { is: ['suna.choix', 'foule'] }
const familles = { is: ['suna.choix', 'familles'] }
const est = (fait, valeur) => ({ is: ['suna.' + fait, valeur] })
const medaille = (quete, n) => ({ is: ['epreuve.suna.' + quete, n] })
// La seconde épreuve de la quête donne toujours la médaille du milieu : la plus basse ne peut pas être gardée.
const imparfait = (quete) => ({ all: [{ flag: 'epreuve.suna.' + quete }, { not: medaille(quete, 3) }] })

export const talks = {
  // 5. La bouche cousue
  'suna.galerie.trappe': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Non.', { mood: 'colère' }],
        ['tobio', 'J’ai rien dit.'],
        ['neri', 'Tu as respiré pour le dire. Rentre à la maison.'],
        ['tobio', 'Y a personne, à la maison. C’est même pour ça que je suis là.', { mood: 'ruse' }],
        ['neri', 'Toi, je t’avais demandé de le rentrer. Pas de me le livrer.', { mood: 'colère' }],
        ['hero', 'Je suis courrier. Et il dit qu’il connaît la galerie.'],
        ['neri', 'Il dit aussi qu’il a eu la peste. Deux fois.'],
        ['tobio', 'La deuxième, c’était une petite peste.'],
        ['neri', 'J’ai jeté une perle au fond. Deux respirations, et le bruit est remonté. Puis il est remonté encore. Comme si on me la renvoyait.', { mood: 'peur' }],
        ['shinobi.kankuro', 'Prête-m’en une. Je vais l’attacher au bout d’un de mes fils.'],
        ['tobio', 'Tu lui fais faire quoi, Kankurô ?'],
        ['shinobi.kankuro', 'Rien. Pose ton doigt sur le fil.'],
        ['hero', 'Un coup… et un autre. Elle a rebondi ?'],
        ['shinobi.kankuro', 'Ma perle pend à un mètre du fond. C’est la paroi qui bouge.', { mood: 'doute', shot: 'close' }],
        ['neri', 'Ça suffit. Remonte-la.'],
        ['tobio', 'T’as peur.'],
        ['neri', 'J’ai froid.'],
        ['tobio', 'Tu transpires.'],
        ['neri', 'J’ai froid aux mains. C’est technique.', { mood: 'colère' }],
        ['tobio', 'Du toit, on voit tout. Elle a pas dormi. Elle est restée l’oreille collée au robinet jusqu’au matin.', { mood: 'peur', if: dit }],
        ['neri', 'Il gouttait.', { mood: 'peine', if: dit }],
        ['tobio', 'Du toit, on voit tout. Elle a dormi jusqu’à sept heures. Elle fait jamais ça.', { mood: 'doute', if: tu }],
        ['neri', 'J’avais pas de raison de mal dormir. {nom} m’a dit qu’il y avait rien de sûr.', { mood: 'calme', if: tu }],
      ],
      pick: [
        { text: '[Donner la lampe à Tobio]', to: 'lampe' },
        { text: '[Nouer la corde autour de Tobio]', to: 'corde' },
        { text: 'Reste en haut et compte jusqu’à mille.', to: 'compte' },
      ],
    },
    lampe: {
      say: [
        ['tobio', 'C’est moi la lampe. Donc c’est moi qui choisis ce qu’on regarde.', { mood: 'joie' }],
        ['neri', 'Tu la casses, je te vends. Au poids.'],
      ],
      to: 'fin', do: { set: ['suna.galerie.tobio', 'lampe'] },
    },
    corde: {
      say: [
        ['tobio', 'Comme une chèvre.', { mood: 'colère' }],
        ['neri', 'Une chèvre, ça se tait.'],
        ['tobio', 'On voit que t’en as jamais eu. Moi j’en ai six.', { mood: 'ruse' }],
      ],
      to: 'fin', do: { set: ['suna.galerie.tobio', 'corde'] },
    },
    compte: {
      say: [
        ['tobio', 'Mille.'],
        ['neri', 'T’as pas compté.'],
        ['tobio', 'Si. Vite.', { mood: 'ruse' }],
      ],
      to: 'fin', do: { set: ['suna.galerie.tobio', 'compte'] },
    },
    fin: {
      say: [
        ['neri', 'Une main au mur, l’autre sur le sac de devant. Si le verre chante, on remonte. S’il s’arrête d’un coup, on court.'],
        ['hero', 'Et si on trouve quelqu’un ?'],
        ['neri', 'On trouvera personne. C’est du verre et du sable.', { mood: 'doute' }],
        ['neri', 'Je prends quand même la grande gourde.', { mood: 'peur' }],
      ],
    },
  } },
  'suna.galerie.mains': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['tobio', 'Trois salles et pas une égratignure. Je raconterai que c’était grâce à moi.', { mood: 'joie', if: medaille('galerie', 3) }],
        ['tobio', 'J’ai de l’eau plein les bottes et du sable dans une dent. La prochaine fois, c’est moi qui passe devant.', { mood: 'épuisé', if: medaille('galerie', 1) }],
        ['neri', 'Personne touche.', { mood: 'peur' }],
        ['hero', 'Qu’est-ce que tu vois ?'],
        ['neri', 'Du bon travail. Trois souffles, une seule canne. Et là, elle a cassé le poignet vers la gauche. Personne tourne à gauche.'],
        ['tobio', 'Qui ça, « elle » ?'],
        ['neri', 'La canne.', { mood: 'doute' }],
        ['tobio', 'Y en a une petite.'],
        ['neri', 'J’ai vu.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Pose ta main dessus.', to: 'pose' },
        { text: 'On peut remonter, si tu veux.', to: 'remonter' },
      ],
    },
    pose: {
      say: [
        ['neri', 'Elle rentrera pas. Regarde la taille. C’est idiot, elle peut pas rentrer.', { mood: 'peur' }],
        ['neri', 'Elle rentre pas.', { mood: 'peine' }],
      ],
      to: 'doigt',
    },
    remonter: {
      say: [
        ['tobio', 'Moi je veux bien.', { mood: 'peur' }],
        ['neri', 'Tais-toi. Lève la lampe. Plus à droite.', { mood: 'doute' }],
      ],
      to: 'doigt',
    },
    doigt: {
      say: [
        ['neri', 'Le petit doigt est plié. Il s’ouvre pas jusqu’au bout.', { mood: 'peur' }],
        ['tobio', 'Comme le tien.'],
        ['neri', 'Y a plein de gens qui ont le doigt plié.', { mood: 'colère' }],
        ['tobio', 'Qui ?'],
        ['hero', 'Essaie l’autre. La grande.'],
        ['neri', 'C’est une gauche. Je suis droitière.', { mood: 'doute' }],
        ['neri', 'Elle me va.', { mood: 'peine', shot: 'close' }],
        ['tobio', 'Tu chantes, là ?', { mood: 'doute' }],
        ['neri', 'Non.'],
        ['tobio', 'Alors c’est le mur. Il chante ton air. Il se trompe au même endroit.', { mood: 'peur', shot: 'wide' }],
        ['neri', 'Quel âge il a, ce verre ?', { mood: 'peur' }],
        ['hero', 'C’est à moi que tu demandes ?'],
        ['neri', 'À moi. Il a blanchi sur les bords. Dans du sable humide, ça met dix ans. Pas neuf. Dix.', { mood: 'doute' }],
        ['tobio', 'T’en avais sept.'],
        ['neri', 'Et toi un.'],
        ['tobio', 'Et elle est où, la mienne ?', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Baisser la lampe au ras du sol]', to: 'sol' },
        { text: 'À un an, tu aurais mangé le sable.', to: 'sable' },
      ],
    },
    sable: {
      say: [
        ['tobio', 'J’en mange encore. C’est pas une raison.', { mood: 'colère' }],
        ['neri', 'Attends. Baisse la lampe. Là, sous la petite main.', { mood: 'doute' }],
      ],
      to: 'sol',
    },
    sol: {
      say: [
        ['tobio', 'C’est tout rond.'],
        ['hero', 'Il y a une fente au milieu.'],
        ['neri', 'Elle t’a assis dans le sable mouillé pour avoir les mains libres. Et après elle a soufflé dessus.', { mood: 'doute' }],
        ['tobio', 'C’est mes fesses ?', { mood: 'joie' }],
        ['neri', 'C’est tes fesses.', { mood: 'peine' }],
        ['tobio', 'J’ai mes fesses dans un mur. Personne me croira jamais. Pour une fois que j’ai rien à ajouter.', { mood: 'joie' }],
        ['neri', 'Le tuyau continue par là. Je veux voir ce qu’il y a au bout.', { mood: 'épuisé' }],
      ],
    },
  } },
  'suna.galerie.colere': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['tobio', 'J’ai pas lâché la lampe. Elle est éteinte, elle a plus de verre et j’ai le poignet tordu, mais je l’ai pas lâchée.', { mood: 'épuisé', if: { is: ['suna.galerie.tobio', 'lampe'] } }],
        ['tobio', 'Tu m’as tiré sur quatre cents pas. J’ai plus de nombril.', { mood: 'épuisé', if: { is: ['suna.galerie.tobio', 'corde'] } }],
        ['tobio', 'Quatre-vingt-douze marches. Celles-là, je les ai comptées pour de vrai.', { mood: 'épuisé', if: { is: ['suna.galerie.tobio', 'compte'] } }],
        ['neri', '« Fermé. Kanbei. »', { mood: 'colère' }],
        ['neri', 'T’as plus d’air, t’as un diamant et la place pour deux mots. T’écris pas ton nom. T’écris le sien.', { mood: 'colère' }],
        ['hero', 'Le verre est cassé juste après. Il manque un morceau.'],
        ['neri', 'Il manque vingt-trois personnes.', { mood: 'colère' }],
      ],
      to: 'savait',
    },
    savait: {
      if: tu, else: 'gauchere',
      say: [
        ['neri', 'Tobio a crié. Moi, j’ai lâché ma canne. Et toi, devant ce nom, tu as regardé tes pieds.', { mood: 'doute' }],
        ['neri', 'Lui, je divise par dix. Toi, je divisais pas. J’ai dormi jusqu’à sept heures, moi, avec ton « rien de sûr ». Tu savais quoi ?', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Il m’a parlé d’une gauchère qui riait en travaillant.', to: 'poche' },
        { text: 'Je n’avais pas de preuve.', to: 'preuve' },
      ],
    },
    poche: {
      say: [
        ['neri', 'Quand ?'],
        ['hero', 'Avant que tu arrives avec la corde.'],
        ['neri', 'Et moi je t’ai demandé. « C’est tout ? » Tu m’as parlé du thé.', { mood: 'colère' }],
        ['neri', 'Ton Nao. Quelqu’un a un mot de lui dans la poche, et il te parle du thé. Tu lui fais quoi ?', { mood: 'colère', shot: 'close', if: est('matin', 'nao') }],
        ['neri', 'Rinô dit que tu cherches un ami. Quelqu’un a un mot de lui dans la poche, et il te parle du thé. Tu lui fais quoi ?', { mood: 'colère', shot: 'close', if: { not: est('matin', 'nao') } }],
        ['hero', 'Je lui retourne la poche.', { mood: 'peine' }],
        ['neri', 'Ben voilà.', { mood: 'peine' }],
      ],
      to: 'tasses', do: { set: ['suna.dispute', 'poche'] },
    },
    preuve: {
      say: [
        ['neri', 'Une preuve ? J’ai demandé une preuve, moi ? J’ai dit « c’est tout ? » et tu m’as répondu qu’il t’avait servi du thé !', { mood: 'colère' }],
        ['hero', 'Je voulais te le dire avec le reste.'],
        ['neri', 'Y a pas de reste ! J’ai dix-sept ans et j’ai pas une phrase sur elle. T’en avais une.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Elle était gauchère. Elle riait en travaillant. C’est tout ce qu’il m’a dit.', { mood: 'peine' }],
      ],
      to: 'tasses', do: { set: ['suna.dispute', 'preuve'] },
    },
    gauchere: {
      say: [
        ['neri', '« Elle riait en travaillant. » J’ai descendu toutes les marches avec ça. J’écoutais si ça riait encore.', { mood: 'peine' }],
        ['hero', 'Il ne m’a pas dit comment ça s’était fini.'],
        ['neri', 'Et il te le raconte à toi. Moi, il me croise tous les matins. « Bonjour, mademoiselle. L’eau est claire. »', { mood: 'colère', shot: 'close' }],
      ],
      to: 'tasses',
    },
    tasses: {
      say: [
        ['tobio', 'Chut. Il est là. Il pose ses tasses.', { mood: 'peur', shot: 'wide' }],
        ['tobio', 'Dix-neuf. Vingt.'],
        ['neri', 'Arrête d’inventer.', { mood: 'colère' }],
        ['tobio', 'J’invente pas, j’entends. Vingt et une. Vingt-deux. Vingt-trois.', { mood: 'peur' }],
        ['hero', 'Et une à l’envers.'],
        ['neri', 'Il les a noyés, et il leur sert à boire.', { mood: 'colère' }],
        ['tobio', 'Il m’a quand même payé ma bille. Neuf cents.', { mood: 'doute' }],
        ['neri', 'C’était pas pour la bille.', { mood: 'colère' }],
        ['neri', 'Il sert à boire à ma mère.', { mood: 'colère', shot: 'close' }],
        ['tobio', 'T’as dit « ma mère ».', { mood: 'doute' }],
        ['neri', 'Elle est voilée, cette canne. Qui a voilé ma canne ? On pose pas une canne debout, ça se range à plat, combien de fois faut le dire.', { mood: 'peine' }],
        ['tobio', 'Neri.', { mood: 'peur' }],
        ['neri', 'Elle ira bien pour ce que j’ai à faire.', { mood: 'colère' }],
      ],
      pick: [
        { text: '[La retenir par la manche]', to: 'calmer' },
        { text: '[S’écarter de son chemin]', to: 'laisser' },
      ],
    },
    calmer: {
      say: [
        ['neri', 'Lâche.', { mood: 'colère' }],
        ['hero', 'Non.'],
        ['neri', 'Je t’avais demandé de m’attraper. J’avais pas demandé que tu tiennes bon.', { mood: 'colère', if: est('contrat', 'vasy') }],
        ['neri', 'J’avais demandé cinq minutes avec lui. Cinq !', { mood: 'colère', if: est('contrat', 'croit') }],
        ['neri', 'Je vais pas lui faire de mal. Je vais tout casser chez lui. Les tasses d’abord.', { mood: 'colère' }],
        ['hero', 'Elles ne sont pas à lui.'],
        ['tobio', 'Elle a tapé sur la margelle. Elle a cassé sa bonne canne.', { mood: 'peur', shot: 'wide' }],
        ['neri', 'Six ans, cette canne. Elle a jamais plié.', { mood: 'peine' }],
        ['neri', 'Je te parle plus jusqu’à demain. Aide-moi à ramasser.', { mood: 'épuisé' }],
      ],
      to: 'fin', do: { set: ['suna.colere', 'calmer'] },
    },
    laisser: {
      say: [
        ['tobio', 'Tu la laisses y aller ?', { mood: 'peur' }],
        ['hero', 'Elle m’avait demandé de la retenir.', { mood: 'peine', if: est('contrat', 'vasy') }],
        ['hero', 'Elle m’a demandé cinq minutes avec lui.', { if: est('contrat', 'croit') }],
        ['tobio', 'Elle tape au carreau. Il se retourne pas. Elle retape.', { mood: 'peur', shot: 'wide' }],
        ['hero', 'Il a de la cire dans les oreilles.', { mood: 'peine' }],
        ['tobio', 'Elle lui crie tout. Lui, il essuie une tasse. Il fait bien le tour.', { mood: 'peine' }],
        ['tobio', 'Il a pris l’ébréchée. Il l’a mise sous son nez, longtemps, et il l’a reposée. Elle crie plus.', { mood: 'doute' }],
        ['neri', 'J’ai engueulé un dos.', { mood: 'épuisé' }],
        ['neri', 'En plus, j’avais tout bien dit. Dans l’ordre. Je retrouverai jamais.', { mood: 'peine' }],
      ],
      to: 'fin', do: { set: ['suna.colere', 'laisser'] },
    },
    fin: {
      say: [
        ['tobio', 'Elle s’appelait comment ?', { mood: 'peine', shot: 'close' }],
        ['neri', 'C’était signé « M ». Sur le mur, avec l’interdiction de chanter.', { mood: 'peine' }],
        ['tobio', 'C’est court.'],
        ['neri', 'Demain, je redescends mesurer la voûte. Elle chante trop haut. Un verre qui chante aussi haut, il tient pas une semaine.', { mood: 'épuisé' }],
      ],
    },
  } },

  // 6. Ce que savent les mains
  'suna.maree.tobio': { who: 'tobio', start: 'a', nodes: {
    a: {
      say: [
        ['tobio', 'Y a une galerie sous la ville ! En verre ! Elle s’émiette, et c’est ça que vous avez dans vos seaux !', { mood: 'peur' }],
        ['masae', 'Et moi je suis danseuse. Pousse-toi, j’ai quarante bols à remplir.'],
        ['tobio', 'Je le jure.'],
        ['masae', 'Le mois dernier, tu m’as juré que tu étais né dans un melon.'],
        ['tobio', 'C’était pour faire plaisir. Là c’est vrai !', { mood: 'colère' }],
        ['tobio', '{nom}, dis-leur. J’ai rien ajouté. J’ai même rien arrondi. D’habitude, ils m’écoutent jusqu’au bout.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'C’est vrai. J’y étais.', to: 'vrai' },
        { text: 'Ajoute un mensonge. Un seul.', to: 'poisson' },
      ],
    },
    vrai: {
      say: [
        ['masae', 'Toi, tu as une tête à dire vrai. C’est dommage de la promener avec lui.', { mood: 'doute' }],
        ['hero', 'Goûtez l’eau.'],
        ['masae', 'Elle croque.', { mood: 'peur' }],
        ['masae', 'Les seaux, avec moi. Les pelles aussi. S’il n’y a pas de galerie, je vous fais manger le sable, et je le sale.', { mood: 'colère' }],
        ['tobio', 'Une phrase. T’as dit une phrase. Moi ça fait une heure que je crie. C’est dégoûtant.', { mood: 'épuisé' }],
      ],
      to: 'fin', do: { set: ['suna.maree.mot', 'vrai'] },
    },
    poisson: {
      say: [
        ['tobio', 'Et au fond, y a un poisson. Aveugle.', { mood: 'ruse' }],
        ['masae', 'Un poisson ?', { mood: 'doute' }],
        ['tobio', 'Gros comme un âne. Avec des moustaches.', { mood: 'ruse' }],
        ['masae', 'Des moustaches. Et il se mange ? Les seaux, avec moi. On va le voir, ce poisson.', { mood: 'joie' }],
        ['tobio', 'Leur ville s’écroule, ils bougent pas. Un poisson, ils courent.', { mood: 'épuisé' }],
      ],
      to: 'fin', do: { set: ['suna.maree.mot', 'poisson'] },
    },
    fin: {
      say: [
        ['tobio', 'Neri dit que la voûte descend. J’ai demandé de combien.', { mood: 'peur' }],
        ['hero', 'Et ?'],
        ['tobio', 'Elle m’a dit d’aller jouer. Elle m’a jamais dit d’aller jouer.', { mood: 'peur', shot: 'close' }],
        ['tobio', 'Va voir Shigeto. L’eau, il la vend, il doit savoir par où elle passe. Et Neri veut des bras. Elle a dit : même des bras de riche.'],
      ],
    },
  } },
  'suna.maree.shigeto': { who: 'shigeto', start: 'a', nodes: {
    a: {
      say: [
        ['shigeto', 'Entrez, entrez. La gourde de sable, figurez-vous, n’a jamais eu de tarif. J’ai cherché. Mon père n’avait rien prévu.', { mood: 'joie' }],
        ['shigeto', 'Gonza m’a remis neuf pages sur votre visite aux archives. Il n’a rien vu. C’est expliqué sur neuf pages.', { mood: 'ruse', if: medaille('comptoir', 3) }],
        ['shigeto', 'Gonza m’a remis neuf pages sur votre visite aux archives. Il y a la liste de ce que vous avez renversé. C’est surtout ça, les neuf pages.', { mood: 'ruse', if: imparfait('comptoir') }],
        ['hero', 'Par où passe l’eau que vous vendez ?'],
        ['shigeto', 'Par le robinet.', { mood: 'joie' }],
        ['hero', 'Et avant le robinet ?'],
        ['shigeto', 'Avant… il y a un tuyau. Mon père en parlait très bien. Il me semble qu’il monte.', { mood: 'doute' }],
        ['hero', 'Vous avez un plan ?'],
        ['shigeto', 'De sa main. Voyez : ici la source, ici lui, avec sa pioche. Et là, dans le coin, le soleil.', { mood: 'joie' }],
        ['hero', 'Le soleil sourit.'],
        ['shigeto', 'Oui. Je n’avais jamais eu besoin de m’en servir, voyez-vous.', { mood: 'doute' }],
        ['shigeto', 'Quarante et un jours tout seul sous terre. Il me racontait ça le soir, au bord du lit. Il me laissait la lampe allumée en partant.'],
        ['hero', 'Vous aviez peur du noir ?'],
        ['shigeto', 'Moi ? Jamais.', { mood: 'calme' }],
        ['shigeto', 'Il envoyait la cuisinière chercher le vin. Il restait en haut de l’escalier, et il lui parlait sans arrêt, pour qu’elle ne s’inquiète pas.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Neri rebouche la voûte cette nuit. Il lui faut des bras. Et aux gens, de l’eau propre.'],
        ['shigeto', 'De l’eau, j’en ai. Neuf jours de réserve, sous clé. Je n’en ai parlé à personne. Des bras aussi, remarquez. Deux.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Ouvrez les réserves. Gratuitement, et par écrit.', to: 'signe' },
        { text: 'Laissez les papiers. Venez porter du sable.', to: 'bras' },
      ],
    },
    signe: {
      say: [
        ['shigeto', 'Gratuitement. Vous allez rire, je ne suis pas sûr de l’avoir déjà écrit.', { mood: 'doute' }],
        ['hero', 'Il y a une ligne rayée sur votre tableau. « Familles : gratuit. »'],
        ['shigeto', 'Elle a toujours été rayée. J’ai fait repeindre deux fois autour. Je n’ai pas demandé quelles familles.', { mood: 'peine' }],
        ['shigeto', 'Voilà. Daté, signé. Regardez ma main, elle ne tremble pas du tout.', { mood: 'peur' }],
        ['hero', 'C’est l’autre qui la tient.'],
        ['shigeto', 'Oui. Elles se débrouillent. Pour tenir une pelle, en revanche, il ne faudra pas compter sur elles.', { mood: 'épuisé' }],
      ],
      do: { set: ['suna.shigeto', 'signe'] },
    },
    bras: {
      say: [
        ['shigeto', 'Porter. Avec les bras ?', { mood: 'peur' }],
        ['hero', 'C’est l’usage.'],
        ['shigeto', 'Et mes réserves ? Sans ma signature, personne n’osera ouvrir.', { mood: 'doute' }],
        ['hero', 'On boira demain.'],
        ['shigeto', 'La soie de ces manches vaut quarante ryôs la coudée. Elle vient d’un pays où il pleut. Tenez-moi ça.', { mood: 'doute' }],
        ['shigeto', 'Mon père disait qu’un intendant ne transpire pas.'],
        ['hero', 'Il avait creusé quarante et un jours.'],
        ['shigeto', 'Quarante et un jours de pioche, et il ne transpirait pas. C’est curieux, n’est-ce pas ? Je n’avais jamais mis les deux phrases côte à côte.', { mood: 'peine', shot: 'close' }],
        ['shigeto', 'Il me faudrait une pelle. Je crois que j’en vends. Vous auriez une idée du prix ?', { mood: 'ruse' }],
      ],
      do: { set: ['suna.shigeto', 'bras'] },
    },
  } },
  'suna.maree.geste': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Non. Non. Toi non plus. Ça, une bulle ? On dirait le nez de Gonza. Refonds-moi ça, elle a honte.', { mood: 'colère' }],
        ['hokusen', 'Ils sont dix. J’en entends trois qui reniflent.'],
        ['neri', 'Je leur montre ! C’est simple ! On fait comme ça !', { mood: 'colère' }],
        ['hokusen', 'Comme ça comment ?'],
        ['neri', 'Ben, comme ça.', { mood: 'doute' }],
        ['hokusen', 'Elle a jusqu’à demain matin pour leur apprendre à reboucher une voûte sans la démonter. À ce train, il faudra les adopter.', { mood: 'ruse' }],
        ['hokusen', 'Ta canne cassée, je l’ai reprise. Sept tours de cuivre. Elle soufflera un peu de travers. Vous irez bien ensemble.', { mood: 'ruse', if: calmer }],
        ['neri', 'Le maître des eaux a fait passer un mot. « Je connais la pression. Je viens. » J’ai dit oui. J’ai rien dit aux barbus, sinon ils lâchent leurs cannes pour lui taper dessus.', { mood: 'colère' }],
        ['neri', 'Il portera les seaux. Et il se taira. Il sait très bien faire ça.', { mood: 'colère', if: laisser }],
        ['neri', 'Je sais pas comment je fais, {nom}. Je l’ai appris en dormant. Va expliquer ça à dix barbus.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: '[Prendre une canne] Montre-moi. Je n’y connais rien.', to: 'mains' },
        { text: 'Chante-leur ton air.', to: 'chanson' },
      ],
    },
    mains: {
      say: [
        ['neri', 'Tu l’étrangles. Desserre. Porte-la comme un bol trop plein.'],
        ['hero', 'Comme ça ?'],
        ['neri', 'C’est affreux.', { mood: 'joie' }],
        ['neri', 'Mais c’est affreux dans le bon ordre. Vous avez vu, vous autres ? Le bol trop plein. Et tu tournes avant de respirer, pas après. Avant.', { mood: 'joie' }],
        ['hero', 'J’ai soufflé un navet.'],
        ['neri', 'Un beau navet. Je le mets avec les miens.', { mood: 'joie' }],
        ['hokusen', 'Ils ne reniflent plus. Continue de rater, {nom}. Lentement.', { mood: 'ruse' }],
      ],
      to: 'fin', do: { set: ['suna.geste', 'mains'] },
    },
    chanson: {
      say: [
        ['neri', 'Mon air ? On apprend pas un air à des gens. C’est un tic.', { mood: 'peur' }],
        ['hokusen', 'J’ai la tête comme une enclume. Chante.'],
        ['neri', 'Ils tournent. Ils tournent tous en même temps.', { mood: 'doute', shot: 'wide' }],
        ['hokusen', 'Le grand du fond chante faux.'],
        ['neri', 'Laissez-le. C’est mieux quand y en a un qui chante faux.', { mood: 'joie' }],
        ['neri', 'Je sais pas pourquoi j’ai dit ça.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['suna.geste', 'chanson'] },
    },
    fin: {
      say: [
        ['hokusen', 'Donne ton pouce. Là, sur le bord. Tu sens ?'],
        ['neri', 'Quoi ? Y a un défaut ?', { mood: 'peur' }],
        ['hokusen', 'C’est bien.', { shot: 'close' }],
        ['neri', 'On est en plein été.', { mood: 'doute' }],
        ['hokusen', 'Je prends de l’avance. Cet hiver, tu n’auras rien.', { mood: 'ruse' }],
        ['neri', 'Bon. Neuf creusets, douze cannes, et le four numéro trois.', { mood: 'joie' }],
        ['hero', 'On emporte le four ?'],
        ['neri', 'Il a des roues. Enfin, dans une heure, il a des roues.', { mood: 'ruse' }],
      ],
    },
  } },
  'suna.ferrailleur.intro': { who: 'tobio', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Reposez cette clé.'],
        ['suna.ferrailleur', 'Mmh.', { mood: 'doute' }],
        ['tobio', 'Il peut pas répondre, il a des boulons plein la bouche. Je traduis. Il dit que la vanne est à personne. C’est écrit nulle part.', { mood: 'ruse' }],
        ['hero', 'Il y a toute l’eau de la ville derrière.'],
        ['tobio', 'Il dit que justement, l’humidité, c’est mauvais pour le cuivre. Il débarrasse.', { mood: 'ruse' }],
        ['hero', 'Il a vraiment dit ça ?'],
        ['tobio', 'Il a dit « mmh ». Mais avec la main.'],
      ],
      pick: [
        { text: 'C’est écrit. Là, sur la voûte.', to: 'ecrit' },
        { text: '[S’asseoir sur le volant]', to: 'assis' },
      ],
    },
    ecrit: {
      say: [
        ['tobio', 'Il lit. Il lit lentement. « Fermé. » Il dit que si c’est fermé, ça sert plus.', { mood: 'doute' }],
        ['tobio', 'Remarque, c’est bien raisonné. Attention, il a pris la masse.', { mood: 'peur' }],
      ],
    },
    assis: {
      say: [
        ['tobio', 'Il dit que le cuivre, c’est quatre ryôs le kilo. Et que toi, il te compte dans la tare.', { mood: 'ruse' }],
        ['tobio', 'Il crache ses boulons. Il va enfin parler. Ah non, il a pris la masse.', { mood: 'peur' }],
      ],
    },
  } },
  'suna.maree.aube': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['kanbei', 'Votre seau, mademoiselle.'],
        ['neri', 'Pas là. Là.', { mood: 'épuisé' }],
        ['kanbei', 'Bien.'],
        ['kanbei', 'Votre canne a laissé une marque sur ma margelle, l’autre soir. Je ne l’ai pas rebouchée.', { if: calmer }],
        ['neri', 'Elle est tombée. Voilà.', { mood: 'colère', if: calmer }],
        ['kanbei', 'Quelqu’un est venu à ma fenêtre, l’autre soir. Il restait de la buée sur le carreau. Dehors. À votre hauteur.', { if: laisser }],
        ['neri', 'Je demandais l’heure.', { mood: 'colère', if: laisser }],
        ['kanbei', 'Je n’ai pas entendu.', { mood: 'peine', if: laisser }],
        ['kanbei', 'Vous tenez la canne comme elle.', { mood: 'peine', shot: 'close' }],
        ['neri', 'Comme qui ?'],
        ['hero', 'Vous n’avez pas votre tasse.'],
        ['kanbei', 'Non. Je ne sais pas où poser les mains.', { mood: 'peur' }],
        ['neri', 'Comme qui ?', { mood: 'colère' }],
        ['kanbei', 'La voûte tiendra un an. Le travail est juste.', { mood: 'peur' }],
        ['neri', 'Et elle ? Vous avez attendu qu’elle ait fini, avant de tourner ?', { mood: 'colère' }],
        ['kanbei', 'Non. Je n’ai pas attendu.', { mood: 'peine', shot: 'close' }],
        ['neri', 'Alors je finis à sa place. Je vais voir le dernier pan. Si je reste, il prend le seau sur la tête.', { mood: 'colère' }],
      ],
      to: 'seuls',
    },
    seuls: {
      say: [
        ['kanbei', 'Combien de personnes sont descendues cette nuit ?', { shot: 'wide' }],
        ['hero', 'Trente. Dont dix pour le poisson.', { if: { is: ['suna.maree.mot', 'poisson'] } }],
        ['hero', 'Trente, à peu près.', { if: { is: ['suna.maree.mot', 'vrai'] } }],
        ['kanbei', 'L’intendant aussi. Il a porté jusqu’au jour. Il a demandé à boire, et il n’y avait rien de propre à lui donner.', { mood: 'doute', if: bras }],
        ['kanbei', 'Ils ont eu de l’eau claire toute la nuit. Mais sous le grand pan, il nous manquait deux bras. Mademoiselle l’a tenu avec le dos.', { mood: 'doute', if: signe }],
        ['kanbei', 'Tous ont vu les patères. Demain quelqu’un dira un chiffre. Après-demain, un prénom.', { mood: 'peur' }],
        ['hero', 'Tant mieux.'],
        ['kanbei', 'Vous n’étiez pas là quand je l’ai annoncé aux familles. L’eau coulait depuis douze jours. Personne n’en buvait. Ils avaient soif, et ils regardaient la fontaine.', { mood: 'peine' }],
        ['kanbei', 'Je sonne ce soir.'],
      ],
      pick: [
        { text: 'Neri l’oubliera une deuxième fois.', to: 'neri' },
        { text: 'Et dans un an, qui bouchera la voûte ?', to: 'voute' },
      ],
    },
    neri: { say: [['kanbei', 'Oui.', { mood: 'peine' }]], to: 'offre' },
    voute: {
      say: [
        ['kanbei', 'Moi. La nuit. Comme le reste.'],
        ['hero', 'Vous ne savez pas souffler le verre. Cette nuit, vous portiez les seaux.'],
        ['kanbei', 'C’est exact.', { mood: 'épuisé' }],
      ],
      to: 'offre',
    },
    offre: {
      say: [
        ['kanbei', 'Le camp des chameliers est derrière le défilé. On n’y entend rien. Emmenez-la ce soir. Elle gardera tout.', { mood: 'doute' }],
        ['hero', 'Et personne d’autre ne saura de quoi elle parle.'],
        ['kanbei', 'Vous y arrivez bien, vous.'],
        ['hero', 'Non.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Je vais tout lui répéter.', to: 'dire' },
        { text: 'Je serai là-haut avant vous.', to: 'monter' },
      ],
    },
    dire: { say: [['kanbei', 'Alors dites-lui aussi de dormir un peu. Elle a les yeux rouges.', { mood: 'épuisé' }]], do: { set: ['suna.offre', 'dire'] } },
    monter: { say: [['kanbei', 'L’escalier est raide. La cinquième marche tient mal. J’allais la réparer.', { mood: 'épuisé' }]], do: { set: ['suna.offre', 'monter'] } },
  } },

  // 7. La marée de verre
  'suna.cloche.shirabe': { who: 'shirabe', start: 'a', nodes: {
    a: {
      say: [
        ['shirabe', 'Deux qui montent. L’une en mi, très énervée. L’autre a une clochette, et aucun écho derrière. Ça, je n’aime pas.', { mood: 'doute' }],
        ['neri', 'Où est la cloche ?'],
        ['shirabe', 'Au fond, c’est le tuyau du fond. Il est bouché.'],
        ['shinobi.temari', 'Ah oui ? Alors je peux souffler dedans à pleine force.'],
        ['shirabe', 'Temari. Si tu ouvres cet éventail, je perds mon toit.', { mood: 'peur' }],
        ['shinobi.temari', 'Moi, je parie que ton tuyau sonne. Tu tiens à ton toit ?', { mood: 'ruse' }],
        ['shirabe', '« Il est bouché », en la bémol. Je me suis entendu. Je mens un demi-ton trop bas.', { mood: 'épuisé' }],
        ['neri', 'Et en vrai ?'],
        ['shirabe', 'Toi, tu m’as déjà trouvé un quatorzième tuyau. J’en ai assez.', { mood: 'épuisé', if: { done: 'suna.note' } }],
        ['shirabe', 'Bon. Ce n’est pas un tuyau. Je le sais depuis le premier jour. J’ai accroché mon hamac à l’autre bout.', { mood: 'peur' }],
        ['hero', 'Et vous n’avez jamais regardé ?'],
        ['shirabe', 'On me paie pour ce que j’entends. Ce que j’évite, je le fais gratuitement.', { mood: 'ruse' }],
        ['neri', 'Il va sonner ce soir.', { mood: 'peur' }],
        ['shirabe', 'Je sais. Il monte en fa. Il redescend en fa aussi, l’étage en dessous. Et il me demande si j’ai bien dormi.', { mood: 'peine' }],
        ['shirabe', 'Je dis oui. Tous les matins, je dis oui. Je n’ai pas fermé l’œil.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Et vous, il vous manque quoi ?', to: 'manque' },
        { text: 'Donnez-nous la clé. Vous n’aurez rien vu.', to: 'cle' },
      ],
    },
    manque: {
      say: [
        ['shirabe', 'Comment veux-tu que je le sache ? C’est bien le principe.', { mood: 'colère' }],
        ['shirabe', 'J’ai deux oreillers. Il y en a un que je ne touche pas. Je dis que c’est pour l’hiver.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin',
    },
    cle: {
      say: [
        ['shirabe', 'Rien vu, c’est facile, j’ai les yeux fermés. C’est rien entendu qui me coûte.', { mood: 'épuisé' }],
        ['shirabe', 'Tiens. Elle est tiède, je la garde sous l’oreiller. L’autre oreiller. Celui de personne.', { mood: 'doute' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['shirabe', 'La porte grince en ré. N’y mettez pas d’huile, c’est mon seul chien de garde.'],
        ['shirabe', 'Et méfiez-vous du verre. L’autre nuit, elle a sonné toute seule, et la ville entière a vibré. Le lendemain, il y avait des perles dans ma cruche.', { mood: 'peur' }],
        ['neri', 'C’est elle qui a fendu ma voûte.', { mood: 'peur' }],
        ['shirabe', 'Et à toi, elle te fait quoi, quand elle sonne ?'],
        ['hero', 'Rien. Je ne l’entends pas.'],
        ['hero', 'La dernière non plus, je ne l’avais pas entendue.', { if: { bells: 1 } }],
        ['shirabe', 'Un do de neuf cents kilos. Tu n’entends pas un do de neuf cents kilos.', { mood: 'peur', shot: 'close' }],
        ['neri', 'On monte. Si je m’arrête, je redescends.', { mood: 'peur' }],
      ],
    },
  } },
  'suna.cloche.pied': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['kanbei', 'Vous avez évité la cinquième marche. Et vous ne l’avez pas emmenée au camp.', { mood: 'épuisé', if: monter }],
        ['neri', 'Quel camp ?', { mood: 'doute', if: monter }],
        ['hero', 'Derrière le défilé. Pour que tu n’entendes pas.', { if: monter }],
        ['neri', 'Et tu comptais m’en parler quand ?', { mood: 'colère', if: { all: [monter, { not: 'suna.dispute' }] } }],
        ['neri', 'Ça fait deux fois que tu gardes une phrase dans ta poche.', { mood: 'colère', if: { all: [monter, { flag: 'suna.dispute' }] } }],
        ['kanbei', 'Vous n’avez pas dormi, mademoiselle.', { if: dire }],
        ['neri', 'On m’a répété. Le camp, les chameliers. J’aime pas les chameaux.', { mood: 'colère', if: dire }],
        ['kanbei', 'Vous avez mis le tablier.', { mood: 'peine' }],
        ['neri', 'Il fait froid, ici.'],
        ['kanbei', 'Elle le raccourcissait avec une épingle. À gauche.'],
        ['neri', 'Arrêtez. J’ai préparé un texte.', { mood: 'peine' }],
        ['kanbei', 'Je vous écoute.'],
        ['neri', '« Monsieur. Vous avez… » C’était mieux dans l’escalier.', { mood: 'peur' }],
        ['kanbei', 'Prenez votre temps.'],
        ['neri', 'Mais arrêtez d’être poli !', { mood: 'colère' }],
        ['neri', 'Elle a gravé votre nom. Au diamant, en grand, avec l’eau qui montait. « Fermé. Kanbei. »', { mood: 'colère' }],
        ['kanbei', 'Au-dessus du volant ? Je n’ai pas levé la tête. Je tournais. Depuis, je m’arrête toujours à la tranchée.', { mood: 'peur' }],
        ['kanbei', 'C’est exact. C’est fermé, et c’est moi.', { mood: 'épuisé' }],
        ['neri', 'Pourquoi ?', { mood: 'peine' }],
        ['kanbei', 'L’eau montait plus vite qu’eux. Volant ouvert, elle emportait la voûte, et la ville n’avait plus rien. Volant fermé, elle passait par le tuyau. Et eux restaient derrière.'],
        ['kanbei', 'J’avais vingt-six ans. Ils ont frappé trois coups. J’ai tourné. Ils ont frappé encore.', { mood: 'peine' }],
        ['neri', 'Longtemps ?', { mood: 'peur' }],
        ['kanbei', 'Je mettais déjà de la cire avant qu’on ait la cloche.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Racontez-lui les familles.', to: 'annonce' },
        { text: 'Et vous, vous n’avez pas voulu oublier ?', to: 'oubli' },
      ],
    },
    annonce: {
      say: [
        ['kanbei', 'J’y suis allé seul, porte par porte. À la sixième, la dame n’avait pas bien compris. Elle m’a servi une soupe.', { mood: 'peine' }],
        ['neri', 'Et vous l’avez mangée ?', { mood: 'doute' }],
        ['kanbei', 'Elle me regardait. Je l’ai finie.', { mood: 'peine' }],
      ],
      to: 'prix',
    },
    oubli: {
      say: [
        ['kanbei', 'Non. Il faut bien que quelqu’un sache où passe la galerie.'],
        ['hero', 'Et vous n’en avez parlé à personne.'],
        ['kanbei', 'Le soir, je remplis les tasses. Je leur donne le niveau de la citerne.', { mood: 'épuisé' }],
      ],
      to: 'prix',
    },
    prix: {
      say: [
        ['kanbei', 'Je leur ai laissé l’eau. Ce qu’elle avait coûté, je l’ai caché, et je l’ai gardé pour moi. Je n’avais rien d’autre à donner.', { mood: 'épuisé', shot: 'close' }],
        ['neri', 'Moi, vous m’avez laissé un registre. « Née sans personne. » J’ai trouvé ça normal. J’expliquais aux autres enfants que ça arrivait.', { mood: 'colère' }],
        ['kanbei', 'Vous ne dormiez plus. Le soir de la cloche, j’ai regardé par votre fenêtre. Vous dormiez.', { mood: 'peine' }],
        ['neri', 'Et demain je dors bien, la voûte s’ouvre, et personne sait que j’ai su la reboucher. Même pas moi.', { mood: 'peur' }],
        ['kanbei', 'Je porterai des sacs.'],
        ['neri', 'Des sacs !', { mood: 'colère' }],
      ],
      pick: [
        { text: '[Attraper la corde avant lui]', to: 'corde' },
        { text: 'Dites-lui comment elle s’appelait. Vous sonnerez après.', to: 'nom' },
      ],
    },
    corde: {
      say: [
        ['kanbei', 'Vous n’entendrez rien. Elle, si. Lâchez cette corde.', { mood: 'peur' }],
        ['hero', 'Et demain, il n’y aura plus que moi pour lui parler de sa mère. J’ai déjà eu un ami que personne ne connaissait. Une fois, ça suffit.', { mood: 'colère' }],
      ],
      to: 'gronde',
    },
    nom: {
      say: [
        ['kanbei', 'Non.', { mood: 'peur' }],
        ['hero', 'C’est court, un nom.'],
        ['kanbei', 'Si je le dis, je ne sonne plus.', { mood: 'peine' }],
      ],
      to: 'gronde',
    },
    gronde: {
      say: [
        ['neri', 'Taisez-vous. Tous les deux.', { mood: 'peur', shot: 'wide' }],
        ['kanbei', 'Ma manche a touché le bord. À peine.', { mood: 'peur' }],
        ['neri', 'En bas, le verre lui répond. Pas ma voûte, elle tient. Tout le reste. Ça remonte par les rues.', { mood: 'peur' }],
        ['neri', 'Tobio est au souk. Il voulait les prévenir. Il disait que cette fois, il aurait même pas besoin d’inventer.', { mood: 'peur' }],
        ['kanbei', 'Maître Hokusen a son char à voile sous l’orgue. Shirabe entend la vague, il vous guidera. La rue des Souffleurs, la pente est bonne. Ramenez Tobio.', { mood: 'peur' }],
        ['neri', 'Va. Moi, je lâche pas celui-là des yeux.', { mood: 'colère' }],
      ],
    },
  } },
  'suna.kanbei.intro': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['tobio', 'J’ai crié « courez » et ils ont couru. Personne a demandé de preuve. Et j’ai eu peur que quatorze fois.', { mood: 'joie', if: medaille('cloche', 3) }],
        ['tobio', 'J’ai crié « courez » et ils ont couru. Personne a demandé de preuve. J’ai du sable jusque dans les dents, mais ils ont couru.', { mood: 'joie', if: medaille('cloche', 1) }],
        ['tobio', 'J’ai crié « courez » et ils ont couru. Personne a demandé de preuve.', { mood: 'joie', if: { not: { any: [medaille('cloche', 3), medaille('cloche', 1)] } } }],
        ['neri', 'Assieds-toi là. Bouge plus. Respire. Par le nez.', { mood: 'peur' }],
        ['kanbei', 'Il n’a rien ?', { mood: 'peur' }],
        ['neri', 'Il a rien.'],
        ['neri', 'Il avait la corde dans la main, {nom}. Tout le temps que tu étais en bas. Il a pas tiré. Il regardait la rue.', { mood: 'doute' }],
        ['kanbei', 'Cette fois, j’ai attendu.', { mood: 'peine', shot: 'close' }],
        ['neri', 'Alors lâchez-la.', { mood: 'peur' }],
        ['kanbei', 'Il faut qu’ils dorment. S’ils se rappellent cette nuit, demain, ils creuseront. Ils trouveront les noms. Et ils ne boiront plus.', { mood: 'épuisé' }],
        ['neri', 'Vous sonnez, et le reste tombe !', { mood: 'colère' }],
        ['kanbei', 'Ce qui devait tomber est tombé. Votre voûte a tenu, mademoiselle. Il ne reste que les gens.', { mood: 'épuisé' }],
        ['hero', 'Laissez-les creuser.'],
        ['kanbei', 'Un instant, je vous prie.'],
        ['tobio', 'Il pose sa tasse. Il va se battre, et il pose sa tasse. Elle est pleine.', { mood: 'doute', shot: 'wide' }],
      ],
      pick: [
        { text: 'Enlevez votre cire, au moins.', to: 'cire' },
        { text: 'Vous tremblez.', to: 'tremble' },
      ],
    },
    cire: { say: [['kanbei', 'Si je l’enlève, je les entends. En garde, s’il vous plaît.', { mood: 'peur', shot: 'close' }]] },
    tremble: { say: [['kanbei', 'Oui. L’autre fois aussi. En garde, s’il vous plaît.', { mood: 'peine', shot: 'close' }]] },
  } },
  'suna.kanbei.moitie': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['kanbei', 'Pardonnez-moi. Je dois sonner.', { mood: 'peur' }],
        ['hero', 'Neri ! Le battant !'],
        ['neri', 'Depuis le début il est trop grand, ce tablier !', { mood: 'colère' }],
        ['tobio', 'Elle a emballé le battant dans le tablier ! La cloche a fait « pouf ». On dirait un oreiller.', { mood: 'joie', shot: 'wide' }],
        ['kanbei', 'Vous nouez à gauche.', { mood: 'peine', shot: 'close' }],
        ['neri', 'Je suis droitière.', { mood: 'peur' }],
      ],
    },
  } },
  'suna.kanbei.tombe': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['kanbei', 'Je ne peux plus lever les bras.', { mood: 'épuisé' }],
        ['neri', 'Vous saignez du nez. Penchez-vous. En avant. Pas en arrière, en avant, vous avez jamais saigné du nez ?', { mood: 'colère' }],
        ['tobio', 'Y a un truc qui est tombé de sa veste. Ça brille.'],
        ['kanbei', 'Ne touchez pas à cela.', { mood: 'peur', shot: 'close' }],
      ],
    },
  } },
  'suna.kanbei.gagne': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['kanbei', 'Restez par terre. Le dos à plat, c’est meilleur pour les côtes.'],
        ['neri', 'Debout, {nom} ! Il compte jusqu’à vingt-trois avant de sonner. Il compte tout haut, il s’entend pas.', { mood: 'peur' }],
        ['kanbei', 'Neuf. Dix.', { mood: 'épuisé' }],
        ['neri', 'Debout !', { mood: 'colère' }],
      ],
    },
  } },
  'suna.cloche.tasse': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'C’est du verre de la voûte. C’est le bout qui manque.', { mood: 'doute' }],
        ['kanbei', 'Il est sorti à la fontaine, avec la première eau. Les gens dansaient. Je l’ai pris avant qu’un enfant se coupe.'],
        ['hero', 'Il est couvert de rayures.'],
        ['kanbei', 'Ce sont leurs ongles.', { mood: 'peine' }],
        ['tobio', 'Ça raye pas le verre, les ongles.', { mood: 'doute' }],
        ['neri', 'Non. Ça raye pas.', { mood: 'doute' }],
        ['kanbei', 'Rendez-le-moi, je vous prie.', { mood: 'peur' }],
      ],
      pick: [
        { text: '[Le lui rendre]', to: 'rendre' },
        { text: '[L’approcher de la lampe]', to: 'lampe' },
      ],
    },
    rendre: {
      say: [
        ['kanbei', 'Merci.'],
        ['hero', 'Attendez. Laissez votre main là. Au-dessus de la tasse.', { mood: 'doute' }],
      ],
      to: 'lire',
    },
    lampe: {
      say: [
        ['neri', 'Attention à sa tasse.'],
        ['hero', 'Regarde dans la tasse.', { mood: 'doute' }],
      ],
      to: 'lire',
    },
    lire: {
      say: [
        ['tobio', 'Y a des lettres dans l’eau.', { mood: 'doute', shot: 'wide' }],
        ['neri', 'Elle a gravé du fond. À l’envers, pour que ça se lise du côté de la ville.', { mood: 'doute' }],
        ['tobio', 'Il le tenait du mauvais côté. Tout ce temps.', { mood: 'peine' }],
        ['hero', '« Elle est bonne. »'],
        ['tobio', 'Qui ça ?'],
        ['neri', 'L’eau. Tout le monde le dit, en reposant son verre.', { mood: 'doute' }],
        ['kanbei', 'Les puisatiers le disaient. À la première gorgée. Jusque-là, ils se taisaient.', { mood: 'peur' }],
        ['neri', '« Fermé. Kanbei. Elle est bonne. » Ça va pas ensemble.', { mood: 'doute' }],
        ['neri', 'Y a pas d’accent. Sur la voûte. L’accent, c’est moi qui l’ai mis.', { mood: 'peur' }],
        ['tobio', 'Quel accent ?', { mood: 'doute' }],
        ['neri', '« Ferme. »', { mood: 'peur', shot: 'close' }],
        ['neri', '« Ferme, Kanbei. Elle est bonne. »', { mood: 'peine' }],
        ['tobio', 'Elle l’accuse pas. Elle lui dit de le faire.', { mood: 'peine' }],
        ['hero', 'Il enlève sa cire.', { shot: 'wide' }],
        ['kanbei', 'Relisez, s’il vous plaît.', { mood: 'peur' }],
        ['neri', '« Ferme, Kanbei. Elle est bonne. »', { mood: 'peine' }],
        ['kanbei', 'Encore.', { mood: 'peine' }],
        ['neri', '« Ferme, Kanbei. »', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Trois coups, chez eux, ça voulait dire quoi ?', to: 'coups' },
        { text: '[Lui mettre la tasse dans les mains]', to: 'boire' },
      ],
    },
    coups: {
      say: [
        ['kanbei', '« Vas-y. »', { mood: 'peine' }],
        ['hero', 'Vous le saviez ?', { if: { not: 'suna.tuyau' } }],
        ['hero', 'Des enfants jouent à ça, dans la ruelle. Trois coups sur un tuyau, et ils crient « vas-y ».', { if: { flag: 'suna.tuyau' } }],
        ['kanbei', 'Tout le monde le sait, sur un chantier. C’est pour cela que j’ai tourné.', { mood: 'épuisé' }],
      ],
      to: 'encore',
    },
    boire: {
      say: [
        ['kanbei', 'Merci.', { mood: 'peine' }],
        ['kanbei', 'Trois coups, sur un chantier, cela veut dire « vas-y ». C’est pour cela que j’ai tourné.', { mood: 'peine' }],
      ],
      to: 'encore',
    },
    encore: {
      say: [
        ['neri', 'Et après ? Vous avez dit qu’ils avaient frappé encore.', { mood: 'peur' }],
        ['kanbei', 'Oui. J’ai cru qu’ils me demandaient de rouvrir.', { mood: 'peine', shot: 'close' }],
        ['neri', 'Montrez.'],
        ['kanbei', 'Comme ceci. Toujours pareil. C’est ce que j’entends, la nuit.', { mood: 'peine', shot: 'wide' }],
        ['tobio', 'Neri. C’est ton air.', { mood: 'doute' }],
        ['neri', 'On tourne, on tourne, on souffle.', { mood: 'peur' }],
        ['neri', 'C’est la cadence, pour souffler tous ensemble. Ils demandaient pas d’ouvrir. Ils continuaient à boucher.', { mood: 'peine' }],
        ['tobio', 'Ils chantaient, quoi.'],
        ['kanbei', 'Je n’ai pas reconnu l’air.', { mood: 'peine', shot: 'close' }],
        ['kanbei', 'Elle chantait très faux.', { mood: 'peine' }],
        ['neri', 'Y avait une affiche. C’était interdit.', { mood: 'joie' }],
        ['kanbei', 'C’est elle qui l’avait mise. Pour les autres.', { mood: 'joie' }],
        ['kanbei', 'Quelqu’un aurait-il une clé de seize ?', { mood: 'épuisé', shot: 'wide' }],
      ],
    },
  } },
  'suna.cloche.battant': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['kanbei', 'Prenez-le par le bas. Il est traître.', { mood: 'épuisé' }],
        ['hero', 'Et maintenant, elle fait quoi ?'],
        ['kanbei', 'Rien. Elle n’efface plus, et elle ne rend pas. Demain ils auront une chaise de trop, et ils se cogneront dedans comme hier.'],
        ['neri', 'Moi non plus, ça revient pas. J’ai sa main, son tablier, sa phrase. J’ai pas sa tête.', { mood: 'peine' }],
        ['kanbei', 'Il faut qu’on vous dise son nom.'],
        ['neri', 'Allez-y.', { mood: 'peur' }],
        ['kanbei', 'Elle s’appelait. Non. Pas sous cette cloche. Demain matin, au muret. C’est là qu’est sa tasse.', { mood: 'peur', shot: 'close' }],
        ['kanbei', 'J’en ai vingt-trois à vous dire. Je voudrais me raser avant.', { mood: 'épuisé' }],
        ['tobio', 'C’était pas « M », son nom ?', { mood: 'épuisé' }],
        ['kanbei', 'C’est un début.'],
        ['neri', 'Il dort debout, je le descends. {nom}, prête-moi le contrat. S’il y a des noms à écrire, ce sera dessus.'],
        ['neri', 'Et vous, si vous sonnez quoi que ce soit cette nuit, même à une porte, je vous fais avaler l’escabeau.', { mood: 'colère' }],
      ],
      to: 'dame',
    },
    dame: {
      if: { not: 'cloche.ame' }, else: 'pluie',
      say: [
        ['kanbei', 'Vous n’avez pas de cire. Vous me l’avez dit devant les tasses, et je vous ai demandé de partir. Je vous dois une réponse.', { mood: 'peur' }],
        ['kanbei', 'La dame qui a livré la cloche avait un carnet. Elle demandait comment s’écrivait chaque prénom. Une dame douce. Elle a repris un accent deux fois.'],
        ['hero', 'Elle avait l’air de quoi ?'],
        ['kanbei', 'De quelqu’un qui vous écoute. Je lui ai servi du thé.', { mood: 'peine' }],
        ['kanbei', 'Elle a vu ma cire. Elle m’a dit de la garder, pour le jour où l’on sonnerait. Et elle a ajouté : il y en a qui n’en ont pas besoin.', { mood: 'doute' }],
        ['hero', 'Qui ?'],
        ['kanbei', '« Un nom fondu n’entend plus sonner. »', { mood: 'peur', shot: 'close' }],
        ['hero', 'J’ai lu ça, chez moi. Dans une lettre brûlée. « Son nom a été fondu avec les autres. »', { mood: 'peur', shot: 'wide' }],
        ['kanbei', 'Alors demandez-vous dans quelle cloche est le vôtre.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'J’ai un nom. Je m’en sers tous les jours.', to: 'nom' },
        { text: '[Couvrir la clochette à ton poignet]', to: 'clochette' },
      ],
    },
    nom: { say: [['kanbei', 'Oui. Qui vous l’a donné ?', { mood: 'doute' }], ['hero', 'Je n’ai jamais demandé.', { mood: 'peur' }]], to: 'seki' },
    clochette: { say: [['kanbei', 'Je l’avais vue. Le premier jour, à la fontaine. J’ai reposé ma tasse trop vite.', { mood: 'doute' }]], to: 'seki' },
    pluie: {
      say: [
        ['kanbei', 'Vous n’avez pas de cire. Je crois que vous savez pourquoi.', { mood: 'doute' }],
        ['hero', 'La ville de pluie. J’avais six ans.'],
        ['kanbei', 'Je n’ai jamais demandé s’il y avait des enfants. La dame au carnet me l’aurait dit. Elle répondait à tout.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'seki',
    },
    seki: {
      if: { not: 'cloche.kiri' }, else: 'phare',
      say: [
        ['kanbei', 'Si la mer est sur votre route. Dites à Seki que la citerne est à quatre mètres dix.', { mood: 'peine' }],
        ['hero', 'Et s’il me demande pourquoi ?'],
        ['kanbei', 'Il ne demandera pas. Il vous dira de combien je me trompe.', { mood: 'joie' }],
      ],
    },
    // The port was freed after the tea: he does not know yet where his apprentice sleeps.
    phare: {
      if: { not: 'suna.seki' }, else: 'retour',
      say: [
        ['hero', 'Votre ronfleur, je l’ai entendu. Au port, en haut du phare. Un vieil homme y loge des gens qu’on a oubliés.'],
        ['kanbei', 'Beaucoup de gens ronflent.', { mood: 'peur' }],
        ['hero', 'Il a corrigé neuf fautes dans le registre du phare.'],
        ['kanbei', 'C’est Seki.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'retour', do: { set: 'suna.seki' },
    },
    retour: {
      say: [
        ['kanbei', 'Si vous repassez au phare. Dites à Seki que la citerne est à quatre mètres dix.', { mood: 'peine' }],
        ['hero', 'Elle ne sonnera plus. Il peut rentrer la mesurer.'],
        ['kanbei', 'Il le fera. Et il me dira de combien je me trompe.', { mood: 'joie' }],
      ],
    },
  } },

  // 8. La première eau
  'suna.eau.mayu': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['tobio', 'Il s’est rasé. Il s’est coupé trois fois.'],
        ['kanbei', 'Deux.'],
        ['kanbei', 'Vingt-deux. Vos lettres sont droites, mademoiselle.'],
        ['neri', 'J’y suis pour rien. Le papier est creusé, la plume tombe dedans toute seule. Je repasse derrière eux.', { mood: 'doute' }],
        ['tobio', 'Il en manque une. La neuvième.'],
        ['neri', 'Vous l’avez sautée.', { mood: 'peur' }],
        ['kanbei', 'Je l’ai gardée. Celui-là, je ne l’ai jamais redit tout haut. J’ai peur de mal le prononcer.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[Poser son pouce sur la neuvième ligne]', to: 'pouce' },
        { text: 'Il y a un M sur ton moule. Pars de là.', to: 'moule' },
      ],
    },
    pouce: { say: [['neri', 'Comme Hokusen. S’il me voyait. Enfin, s’il voyait.', { mood: 'doute' }]], to: 'lire' },
    moule: {
      say: [
        ['neri', 'Le moule, le mur, le papier. C’est toujours le même M. Il a une jambe plus courte.', { mood: 'doute' }],
        ['tobio', 'Il boite.'],
      ],
      to: 'lire',
    },
    lire: {
      say: [
        ['neri', 'Ça penche dans le mauvais sens. Une gauchère. M. Un a. Après ça descend, et ça remonte.', { mood: 'doute' }],
        ['neri', 'Mayu.', { mood: 'peur', shot: 'close' }],
        ['kanbei', 'Oui.', { mood: 'peine' }],
        ['tobio', 'Neri ?', { mood: 'peur', shot: 'wide' }],
        ['neri', 'La prune. Elle sentait la prune.', { mood: 'peine' }],
        ['kanbei', 'C’est celle-ci. Attention, elle coupe à gauche.'],
        ['neri', 'Deux cents lessives. Deux cents fois, j’ai remis son noyau dans sa poche.', { mood: 'peine', if: est('tablier', 'noyau') }],
        ['neri', 'Le matin, elle me collait sa tasse chaude sur l’oreille. Elle disait que la bouilloire était réveillée. La bouilloire, c’était moi.', { mood: 'joie' }],
        ['tobio', 'Elle chantait ?', { mood: 'doute' }],
        ['neri', 'On aurait dit une porte.', { mood: 'joie' }],
        ['neri', 'Elle m’a assise sur le troisième tabouret. Elle a levé trois doigts. « Trois cuissons et je remonte. »', { mood: 'peine' }],
        ['neri', 'Alors j’ai compté.', { mood: 'peine', shot: 'close' }],
        ['tobio', 'Jusqu’à combien ?', { mood: 'peur' }],
        ['neri', 'Je compte encore. Je compte tout en cuissons. Je croyais que c’était le métier.', { mood: 'peine' }],
        ['tobio', 'Quatre par jour. Dix ans. Quatorze mille six cents.'],
        ['neri', 'Arrête d’inventer.', { mood: 'peine' }],
        ['tobio', 'Je l’ai fait dans ma tête. C’est juste.', { mood: 'peine' }],
        ['tobio', 'Moi, « Mayu », ça me fait rien. J’ai essayé tout bas. Ça fait rien du tout.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Tu avais un an.', to: 'an' },
        { text: 'Ça viendra peut-être.', to: 'viendra' },
      ],
    },
    an: { say: [['tobio', 'Un an et quatre mois. J’aurais pu faire un effort.', { mood: 'peine' }]], to: 'coin' },
    viendra: {
      say: [
        ['kanbei', 'Non.', { mood: 'peine' }],
        ['tobio', 'Lui au moins, il ment pas.', { mood: 'épuisé' }],
      ],
      to: 'coin',
    },
    coin: {
      say: [
        ['neri', 'Tu mangeais le tablier. Tu tenais pas debout, alors tu t’accrochais au bas et tu mâchais.', { mood: 'peine' }],
        ['tobio', 'Y a un coin tout rongé. Je croyais que c’était les mites.', { mood: 'doute' }],
        ['neri', 'C’était toi.', { mood: 'joie' }],
        ['tobio', 'Raconte. Sans arranger.', { mood: 'peur', shot: 'close' }],
        ['neri', 'Ça me vient dans le désordre.', { mood: 'joie' }],
        ['tobio', 'C’est pas grave. Je mettrai des numéros.', { mood: 'joie' }],
        ['kanbei', 'Vingt-trois.', { mood: 'épuisé', shot: 'wide' }],
      ],
      do: { bond: ['neri', 1] },
    },
  } },
  'suna.eau.place': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Tes mains tremblent. Assieds-toi.'],
        ['neri', 'J’ai pas le temps.'],
        ['rino', 'Alors tremble debout. Et vous, le monsieur aux coupures, changez de rasoir.', { mood: 'ruse' }],
        ['kanbei', 'Le rasoir est bon.'],
        ['neri', 'J’ai vingt-trois noms à rendre, et je sais pas comment on rend ça. Moi, j’ai eu un muret, une tasse et mon frère.', { mood: 'peur' }],
        ['kanbei', 'Ici. À midi. Devant tout le monde.'],
        ['rino', 'Et vous serez où, à midi ?', { mood: 'doute' }],
        ['kanbei', 'Au milieu.'],
        ['rino', 'C’est bien ce que je me disais. Vous, c’est une pierre que vous voulez.', { mood: 'colère' }],
        ['kanbei', 'Je ne la demande pas. Je ne me baisserai pas.', { mood: 'épuisé' }],
        ['rino', 'Debout, on tombe. J’ai vu une dame tomber dans ses melons. Il y aura deux cents personnes, et j’ai deux bras. Porte par porte. On s’assoit d’abord.', { mood: 'colère' }],
        ['shigeto', 'Moi aussi, je préférerais les portes. Cela prendrait trois jours. Et comme c’est moi qui le préfère, méfiez-vous.', { mood: 'doute' }],
        ['hero', 'De quoi ?'],
        ['shigeto', 'J’ai huit commis, une cheminée et dix ans de comptes. Ce que l’eau a rapporté. Ce que les familles n’ont pas eu. En trois jours, ça brûle bien, le papier.', { mood: 'peine' }],
        ['neri', 'Mettez Gonza devant !', { mood: 'colère' }],
        ['shigeto', 'Gonza ferme à neuf heures. Et ils sont huit à avoir la clé. Mon père trouvait que c’était plus gai.', { mood: 'peine' }],
        ['neri', 'Et Masae ? Sur la place, elle l’apprend avec sa louche à la main. Chez elle, elle me voit arriver avec ma tête, et elle le sait avant que j’ouvre la bouche.', { mood: 'peur' }],
        ['neri', '{nom}. Toi, tu te souviens des gens à la place des autres. Tu as l’habitude. On fait comment ?', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Sur la place. Tous en même temps.', to: 'foule' },
        { text: 'Porte par porte. On s’assoit d’abord.', to: 'familles' },
        { text: 'Et toi, tu aurais voulu l’apprendre comment ?', to: 'comment' },
      ],
    },
    comment: {
      say: [
        ['neri', 'Par elle. En rentrant. Avec trois jours de retard et une excuse idiote.', { mood: 'peine', shot: 'close' }],
        ['neri', 'C’est plus dans la liste.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Alors sur la place. Que personne ne soit au courant avant son voisin.', to: 'foule' },
        { text: 'Alors chez eux. Avec une chaise.', to: 'familles' },
      ],
    },
    foule: {
      say: [
        ['rino', 'Alors il me faut des chaises. Toutes. Et les vieux à l’ombre.', { mood: 'colère' }],
        ['kanbei', 'Merci.'],
        ['rino', 'Ce n’est pas pour vous.', { mood: 'colère' }],
        ['shigeto', 'Je vais faire ouvrir les portes du Comptoir. Les deux battants. Qu’on voie bien la cheminée depuis la place.', { mood: 'peur' }],
        ['neri', 'Il faut parler fort ? J’ai jamais crié que sur du verre.', { mood: 'peur' }],
        ['shinobi.gaara', 'Parle comme maintenant.'],
        ['neri', 'Ils vont se taire, tu crois ?'],
        ['shinobi.gaara', 'Je vais leur demander de s’asseoir. Et je m’assiérai le premier.'],
      ],
      do: { set: ['suna.choix', 'foule'] },
    },
    familles: {
      say: [
        ['rino', 'Par deux. Un qui parle, un qui rattrape. Et on enlève ses chaussures.'],
        ['shinobi.gaara', 'Je viens avec toi, Neri.'],
        ['neri', 'Si c’est toi qui frappes, ils vont se mettre au garde-à-vous.'],
        ['shinobi.gaara', 'Alors tu frappes. Moi, je rattrape.'],
        ['kanbei', 'Je peux faire la moitié des portes.'],
        ['neri', 'Vous, non. Leurs portes, vous les avez assez réparées.', { mood: 'colère' }],
        ['kanbei', 'Bien. J’attendrai dans la rue. Si l’on m’appelle, je viendrai.', { mood: 'peine' }],
        ['shigeto', 'Moi, je m’assois devant la cheminée. Mais trois nuits, c’est long, et ils sont huit à attendre que je ferme les yeux.', { mood: 'peur' }],
      ],
      do: { set: ['suna.choix', 'familles'] },
    },
  } },
  'suna.eau.foule': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['gonza', 'Les assis à gauche ! Les debout à droite ! La réunion se termine à midi quinze !'],
        ['neri', 'Bonjour. J’ai vingt-trois noms. S’il y en a un qui vous fait quelque chose, il y a des chaises.', { mood: 'peur' }],
        ['neri', 'Genta.'],
        ['kanbei', 'Il pariait toujours sur demain.'],
        ['neri', 'Yohei.'],
        ['kanbei', 'La toute petite tasse. Il disait qu’il n’avait pas soif.'],
        ['neri', 'Isamu.'],
        ['kanbei', 'Il soufflait dessus même froide. Je n’ai jamais su pourquoi.'],
        ['okume', 'Il s’était brûlé à cinq ans. Chez moi. Avec mon thé.', { mood: 'peine' }],
        ['kanbei', 'Merci. Je me le demandais.', { mood: 'peine' }],
        ['neri', 'Umetarô. Sadakichi.'],
        ['gonza', 'Leurs deux dames se sont assises sur la même chaise. J’en avais prévu deux.', { mood: 'doute' }],
        ['neri', 'Shinpei.'],
        ['tobio', 'La dame du pain s’essuie la bouche. Elle étale tout son rouge.', { mood: 'peur' }],
        ['neri', 'Daikichi.'],
        ['tobio', 'C’est Masae. Elle a lâché sa louche.', { mood: 'peur', shot: 'wide' }],
      ],
      pick: [
        { text: '[Aller vers Masae]', to: 'louche' },
        { text: '[Rester à côté de Neri]', to: 'reste' },
      ],
    },
    louche: {
      say: [
        ['rino', 'Je l’ai ramassée. Elle est pleine de sable.', { mood: 'peine' }],
        ['masae', 'Pose ça, il y a du monde.', { mood: 'peine', shot: 'close' }],
        ['masae', 'Et qu’est-ce que vous avez tous à me regarder ? Continue, Neri. Il y en a d’autres qui attendent.', { mood: 'colère' }],
      ],
      to: 'suite',
    },
    reste: {
      say: [
        ['neri', 'Je m’arrête ?', { mood: 'peur' }],
        ['hero', 'Elle te fait signe que non.'],
        ['masae', 'Continue ! Il y en a d’autres qui attendent.', { mood: 'colère', shot: 'close' }],
      ],
      to: 'suite',
    },
    suite: {
      say: [
        ['neri', 'Risuke. Kumazô. Seihei. Matabei. Gihei. Haruji.'],
        ['gonza', 'Il me faut d’autres chaises. Prenez la mienne. Prenez celles du Comptoir.', { mood: 'peur' }],
        ['neri', 'Fujie. Tsunezô. Bunzô. Kyûbei. Toraji. Kameji. Asakichi. Tasaburô. Rihei.', { mood: 'peine' }],
        ['neri', 'Et Mayu. Celle-là, c’est la mienne.', { mood: 'peine', shot: 'close' }],
        ['heikichi', 'Présent.', { mood: 'peine', shot: 'wide' }],
        ['heikichi', 'Pardon. On ne m’a pas appelé. Pardon.', { mood: 'peine' }],
        ['kanbei', 'La vanne ne s’est pas fermée seule. C’est moi qui l’ai tournée.'],
        ['rino', 'Il n’a pas pu attendre qu’ils soient assis. Recule, Neri. {nom}, les premiers rangs.', { mood: 'colère' }],
      ],
    },
  } },
  'suna.eau.pierre': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Quatre points. Vous l’avez vue arriver, cette pierre.', { mood: 'colère' }],
        ['kanbei', 'Oui. Merci.'],
        ['rino', 'Ne me remerciez pas. Baissez-vous !', { mood: 'colère' }],
        ['rino', '{nom}. Le frère de Yohei est tombé avant d’atteindre une chaise. Il respire. Il ne parle plus. Chez lui, je l’aurais tenu.', { mood: 'peine' }],
        ['hero', 'C’est moi qui ai dit la place.', { mood: 'peine' }],
        ['rino', 'Oui. Tiens-moi la gaze.', { mood: 'épuisé' }],
        ['masae', 'C’était moi, la pierre.', { mood: 'colère' }],
        ['kanbei', 'Je sais. Je suis déjà venu vous l’annoncer, une fois. Vous m’avez servi une soupe.', { mood: 'peine' }],
        ['masae', 'Elle était comment ?', { mood: 'doute' }],
        ['kanbei', 'Trop salée.'],
        ['masae', 'J’ai dû saler deux fois. Vous parliez, et moi je salais.', { mood: 'peine', shot: 'close' }],
        ['masae', 'Tous les soirs, vous me répondez « une autre fois ». On y est. Mangez. Ça ne veut rien dire. Vous êtes tout blanc, et je n’ai pas fini d’être en colère.', { mood: 'colère' }],
        ['shigeto', 'Pardon. Attention à vos têtes, c’est du chêne.', { mood: 'épuisé' }],
        ['hero', 'C’est le tableau des tarifs.'],
        ['shigeto', 'Mon père l’avait posé avec douze vis. J’en ai laissé une. Je n’avais plus d’ongles.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[Prendre l’autre bout du tableau]', to: 'porter' },
        { text: '[Rester avec Kanbei]', to: 'rester' },
      ],
    },
    porter: {
      say: [
        ['shigeto', 'Merci. Où est-ce qu’on range une chose pareille ?', { mood: 'doute' }],
        ['masae', 'Sur deux tréteaux. J’ai deux cents personnes à nourrir et pas de table.', { mood: 'colère' }],
      ],
    },
    rester: {
      say: [
        ['kanbei', 'Ils vont me demander des comptes.'],
        ['hero', 'Oui.'],
        ['kanbei', 'La soupe est mieux salée.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  'suna.eau.masae': { who: 'masae', start: 'a', nodes: {
    a: {
      say: [
        ['masae', 'C’est fermé. Dans une heure. Posez-vous là et ne touchez à rien.'],
        ['heikichi', 'Excuse-nous, Masae. C’est plutôt toi qui devrais t’asseoir.', { mood: 'peur' }],
        ['masae', 'Je sale. On ne s’assoit pas quand on sale.'],
        ['masae', 'Qu’est-ce que tu as fait de ta tête, Heikichi ? On dirait que tu vas m’annoncer une bonne nouvelle.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Daikichi.', to: 'dire' },
        { text: '[Laisser Heikichi le dire]', to: 'laisser' },
      ],
    },
    dire: { say: [['masae', 'Trois pincées.', { shot: 'close' }]], to: 'sel' },
    laisser: {
      say: [
        ['heikichi', 'Daikichi. Pardon, Masae. Je suis désolé. Daikichi.', { mood: 'peine' }],
        ['masae', 'Trois pincées.', { shot: 'close' }],
      ],
      to: 'sel',
    },
    sel: {
      say: [
        ['masae', 'Quatre. Cinq. Non. J’en étais à combien ?', { mood: 'peur' }],
        ['heikichi', 'Elle s’assoit.', { mood: 'peine', shot: 'wide' }],
        ['masae', 'C’est donc lui, le quarante et unième bol. Et moi qui lui dis tous les soirs qu’il mange froid.', { mood: 'peine', if: { done: 'suna.piment' } }],
        ['masae', 'Il mettait du piment dans son thé. La poussière lui avait mangé la langue. Je lui disais que c’était dégoûtant. Je lui ai dit ce matin-là.', { mood: 'peine', if: { not: { done: 'suna.piment' } } }],
        ['heikichi', 'Il disait que ta soupe était la meilleure de la ville.', { mood: 'peine' }],
        ['masae', 'Il n’en sentait pas le goût, imbécile.', { mood: 'colère' }],
        ['heikichi', 'Il le disait quand même. Tous les jours. Pardon.', { mood: 'peine' }],
        ['masae', 'Servez-vous. Que quelqu’un mange. Je vous en prie, que quelqu’un mange.', { mood: 'peine', shot: 'close' }],
        ['heikichi', 'Je mange, Masae. Pardon. Je mange.', { mood: 'peine' }],
        ['hero', 'Elle est trop salée.', { if: { bond: ['masae', 1] } }],
        ['masae', 'Je sais.', { mood: 'joie', if: { bond: ['masae', 1] } }],
      ],
      to: 'qui',
    },
    qui: {
      say: [
        ['masae', 'Ça ne se ferme pas tout seul, un puits. Qui ?', { mood: 'colère' }],
        ['heikichi', 'Kanbei. Il est en bas de la rue. Il attend, devant chaque porte, qu’on l’appelle. Pardon.', { mood: 'peur' }],
        ['masae', 'Tous les soirs, je lui propose un bol.', { mood: 'peine' }],
        ['masae', 'Ce soir, il attendra.', { mood: 'colère', shot: 'wide' }],
      ],
      to: 'fumee',
    },
    fumee: {
      say: [
        ['hero', 'Il y a quelque chose qui brûle.', { mood: 'doute' }],
        ['masae', 'Je ne brûle jamais rien.', { mood: 'colère' }],
        ['heikichi', 'C’est du papier. Ça vient du Comptoir. Beaucoup de papier. Excusez-moi.', { mood: 'peur' }],
        ['hero', 'Les comptes.', { mood: 'colère' }],
        ['heikichi', 'Alors il faudra tout recompter de tête. L’eau restera payante jusqu’à la saison prochaine, au moins. Pardon.', { mood: 'peine' }],
        ['masae', 'Je la paierai. Et tous les matins, j’irai la verser devant leur porte. Le seau entier.', { mood: 'colère' }],
      ],
    },
  } },
  'suna.eau.shigeto': { who: 'shigeto', start: 'a', nodes: {
    a: {
      say: [
        ['shigeto', 'Pardonnez le désordre. Depuis que c’est gratuit, les gens rapportent les gourdes propres. Je ne sais pas où les mettre.', { mood: 'joie', if: foule }],
        ['shigeto', 'Je me suis endormi. Ils n’attendaient que cela. On a brûlé dix ans de comptes à un mètre de mes pieds, et j’ai rêvé qu’il faisait bon.', { mood: 'peine', if: familles }],
        ['shigeto', 'On a ressorti le papier que vous m’aviez fait signer. Un monsieur m’a serré la main. Après, il a recompté ses doigts.', { mood: 'joie', if: { all: [signe, foule] } }],
        ['shigeto', 'Mon papier ne parle que des réserves. Dans neuf jours elles sont vides. J’aurais dû écrire plus large.', { mood: 'peine', if: { all: [signe, familles] } }],
        ['shigeto', 'Je suis redescendu hier, avec ma pelle. Personne ne me l’avait demandé. J’ai gêné tout le monde pendant trois heures.', { mood: 'joie', if: bras }],
        ['hero', 'Votre père est face au mur.'],
        ['shigeto', 'Un matin, il y avait de l’eau, et personne à remercier. Je crois qu’on a demandé qui. Je crois qu’il a levé la main.', { mood: 'peine', shot: 'close' }],
        ['shigeto', 'Il était très bien, vous savez. Il me lisait des histoires. Je n’arrive pas à décider de quel côté l’accrocher.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Décrochez-le. Il va attraper un torticolis.', to: 'decrocher' },
        { text: 'Les vingt-trois autres n’ont pas de portrait.', to: 'cadres' },
      ],
    },
    decrocher: {
      say: [
        ['shigeto', 'C’est que je ne sais pas ce qu’il y a derrière.', { mood: 'peur' }],
        ['hero', 'Un clou.'],
        ['shigeto', 'Avec mon père, voyez-vous, je n’en jurerais plus.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    cadres: {
      say: [
        ['shigeto', 'C’est juste. Combien vaut un cadre ? Je devrais savoir cela par cœur.', { mood: 'doute' }],
        ['shigeto', 'Je m’en vendrai vingt-trois. Je vais être très dur en affaires.', { mood: 'ruse' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['shigeto', 'Mon père gardait le double du bon de la cloche, dans sa table de nuit. Les cinq gribouillis, en bas, ce sont des villes. Trois personnes sont venues les recopier ce matin.', { mood: 'peur' }],
        ['hero', 'Pour leur écrire ?'],
        ['shigeto', 'Elles ont demandé combien de jours de marche.', { mood: 'peur', shot: 'close' }],
      ],
    },
  } },
  'suna.eau.adieu': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['ririka', 'Article premier. Je l’ai réécrit. J’ai fait neuf brouillons. « On offre l’eau à qui entre et à qui sort. On en verse d’abord une gorgée par terre. »'],
        ['hero', 'Pour qui ?'],
        ['ririka', 'L’article précise.', { mood: 'joie', shot: 'close' }],
        ['neri', 'Donne ta main. Pas celle-là, elle est sale. L’autre non plus, tant pis.'],
        ['neri', 'Un seul souffle. J’ai failli m’évanouir. Hokusen a passé le pouce dessus trois fois. Il voulait plus le rendre.', { mood: 'joie' }],
        ['hero', 'Il y a de l’eau dedans.'],
        ['neri', 'La toute première. Kanbei en avait gardé un flacon. Il a jamais osé l’ouvrir. Il l’époussetait.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Et lui ?', to: 'lui' },
        { text: 'Et toi ?', to: 'toi' },
      ],
    },
    lui: {
      say: [
        ['neri', 'Il a réparé six charnières ce matin. En plein jour. Les gens savent pas où regarder.', { mood: 'doute' }],
        ['neri', 'Il a tourné le volant. C’est elle qui l’a demandé. Il a eu raison. Je lui en veux quand même.', { mood: 'colère' }],
        ['neri', 'Hier soir, j’ai bu à côté de lui, dans sa tasse à elle. On a rien dit.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'papier',
    },
    toi: {
      say: [
        ['neri', 'J’ai mis le tablier à ma taille. Avec une épingle.', { mood: 'joie' }],
        ['hero', 'À gauche.'],
        ['neri', 'Ça tire de travers toute la journée. Je comprends pas comment elle faisait.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'papier',
    },
    papier: {
      say: [
        ['neri', 'Tiens, je te rends le contrat. Les vingt-trois lignes sont pleines. Montre-le chez toi. Montre-le surtout à ceux qui ont signé l’autre papier.', { mood: 'colère' }],
        ['hero', 'Ils diront que c’est un vieux papier.'],
        ['neri', 'Le papier est vieux. L’encre, non.', { mood: 'ruse' }],
        ['neri', 'Et la prochaine fois que je te demande « c’est tout ? »', { mood: 'ruse', if: { flag: 'suna.dispute' } }],
        ['hero', 'Je retourne ma poche.', { if: est('dispute', 'poche') }],
        ['hero', 'Je dis tout. Même sans preuve.', { if: est('dispute', 'preuve') }],
        ['neri', 'Bien. En attendant, je divise par deux.', { mood: 'joie', if: { all: [{ flag: 'suna.dispute' }, dire] } }],
        ['neri', 'Bien. En attendant, je divise par trois. Le camp des chameliers, ça compte.', { mood: 'joie', if: { all: [{ flag: 'suna.dispute' }, monter] } }],
        ['neri', 'Tu m’as dit la gauchère avant la trappe. J’ai failli te taper avec ma canne. J’ai bien fait de réfléchir.', { mood: 'joie', if: dit }],
        ['neri', 'J’ai mis ton navet sur l’étagère des ratés. Six cent unième. Il est le seul qui se tienne droit.', { mood: 'joie', if: est('geste', 'mains') }],
        ['neri', 'Les dix barbus chantent, maintenant. Hokusen travaille avec un coussin sur la tête.', { mood: 'joie', if: est('geste', 'chanson') }],
        ['tobio', 'Moi, je dirai que tu mesurais trois mètres.', { mood: 'joie' }],
        ['rino', 'Il y a la queue, au bureau d’octroi. Des gens qui sortent.', { mood: 'doute' }],
        ['neri', 'Des marchands ?'],
        ['rino', 'Les marchands ont de mauvaises chaussures. Ceux-là en ont acheté des neuves. Pour marcher longtemps, et tous les mêmes.', { mood: 'peur' }],
        ['hero', 'Ils vont où ?'],
        ['ririka', 'Ils n’ont pas voulu le dire. J’ai versé quand même.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['neri', 'Tu repasses quand ? Et dis pas « trois cuissons ».', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Je ne sais pas.', to: 'sais' },
        { text: 'Quatorze mille six cents.', to: 'compte' },
      ],
    },
    sais: { say: [['neri', 'Bien. Ça, je peux le croire.', { mood: 'joie' }]], to: 'boire' },
    compte: { say: [['neri', 'Sale bête.', { mood: 'joie' }], ['neri', 'Je compterai pas. Je te préviens, je compterai pas.', { mood: 'peine' }]], to: 'boire' },
    boire: {
      say: [
        ['ririka', 'La gorgée de sortie. Pas d’un trait, article deux.'],
        ['hero', 'Elle est bonne.', { shot: 'close' }],
      ],
      do: [{ give: 'grain-bleu' }, { bond: ['neri', 1] }],
    },
  } },
}

export const quests = {
  'suna.galerie': {
    kind: 'main', title: 'La bouche cousue', rank: 'B',
    steps: [
      { kind: 'wait', hour: 0, at: L.trappe, goal: 'Neri veut descendre au soleil, pas à la lampe. Attends le jour au bord de la trappe.' },
      {
        kind: 'walk', who: 'tobio', at: { ...L.trappe, ahead: -140, side: 0, name: 'Bout du quartier' }, to: L.trappe, goal: 'Neri ne descendra pas tant que Tobio rôde sur les murs. Il est au bout du quartier. Va le décrocher et ramène-le chez lui.',
        lines: [
          ['tobio', 'J’étais pas caché. Je gardais neuf cents ryôs.', { mood: 'ruse' }],
          ['hero', 'Ta sœur veut que tu restes à la maison.'],
          ['tobio', 'La maison, c’est à gauche. Là, on va à droite. C’est toi qui conduis, moi je dis rien.', { mood: 'ruse' }],
          ['tobio', 'Et puis la galerie, j’y suis allé vingt fois. Vingt et une avec celle où je dormais.'],
          ['hero', 'C’est comment ?'],
          ['tobio', 'Long. Bleu. Et y a un bruit.'],
          ['hero', 'Quel bruit ?'],
          ['tobio', 'Un bruit de galerie. Tu verras, c’est très ressemblant.', { mood: 'joie' }],
          ['tobio', 'Hier, elle a soufflé dans rien, avec les mains. À table. Réveillée. J’ai demandé ce que c’était. Elle m’a dit de finir sa soupe. La sienne.', { mood: 'peur' }],
        ],
      },
      { kind: 'talk', who: 'suna.neri-trou', talk: 'suna.galerie.trappe', at: L.trappe, goal: 'Neri est assise au bord du trou. Explique-lui pourquoi Tobio est là.' },
      { kind: 'trial', game: 'sanctuaire', at: L.trappe, goal: 'Descends sous le sable et trouve comment on circule là-dedans.', with: { rooms: ['lumiere', 'eau', 'echo'], twist: 'sable' } },
      {
        kind: 'find', goal: 'Des gens ont travaillé ici, et ils n’ont pas rangé. Fais le tour.',
        spots: [
          { at: L.tranchee, name: 'Vingt-trois patères', note: 'Vingt-trois crochets de verre soufflés dans la paroi. Chacun a posé le sien à sa hauteur, sauf un petit malin qui l’a mis au plafond. Plus un seul casque. La poussière en garde les ronds.' },
          { at: L.tranchee2, name: 'Bâtons des jours', note: 'Quatre traits, une barre. Quatre traits, une barre. Il y en a quarante et un. Le dernier est plus grand que les autres et porte un petit chapeau.' },
          { at: L.s14, name: 'Avis affiché', note: '« Interdiction de chanter faux. Signé : M. » Dessous, une autre main a gravé : « Commence donc. »' },
          { at: L.tranchee3, name: 'Le tableau des paris', note: 'On misait sur le jour où l’eau viendrait. Quelqu’un a misé une prune sur « demain », quarante jours de suite. Il a fini par gagner quarante prunes.' },
        ],
      },
      {
        kind: 'find', goal: 'Neri ne parle plus. Approche la lampe du fond.',
        spots: [
          { at: L.fond, name: 'Deux mains', note: 'On les a posées dans le sable mouillé, puis on a soufflé le verre par-dessus. Une grande gauche. Une petite droite. Le petit pouce est passé sous le grand.' },
        ],
      },
      { kind: 'talk', who: 'neri', talk: 'suna.galerie.mains', at: L.fond, goal: 'Reste près de Neri.' },
      { kind: 'wait', hour: 1, at: L.fond, goal: 'Neri suit le tuyau à genoux, main après main. Éclaire-la. Là-haut, le soir tombe sans vous.' },
      {
        kind: 'find', goal: 'Remonte le tuyau jusqu’à ce qui l’a fermé.',
        spots: [
          { at: L.vanne, name: 'La vanne et la voûte', note: 'Un volant serré à fond, depuis la ville. Il ne coupe pas l’eau : il ferme la galerie, et l’eau passe par le tuyau. Sur le cuivre, trois gros coups, puis des centaines de petits, réguliers. Au-dessus, gravé au diamant : FERME KANBEI. Après, le verre est cassé.' },
        ],
      },
      { kind: 'trial', game: 'race', at: L.fond, goal: 'Le verre a cessé de chanter. Cours.' },
      { kind: 'talk', who: 'neri', talk: 'suna.galerie.colere', at: L.margelle, goal: 'Neri est sortie la première. Rattrape-la avant la loge.' },
    ],
    reward: [{ xp: 180 }, { money: 50 }, { start: 'suna.maree' }],
  },
  'suna.maree': {
    kind: 'main', title: 'Ce que savent les mains', rank: 'B',
    steps: [
      { kind: 'wait', hour: 0, at: L.margelle, goal: 'Neri redescend au matin, mesurer la voûte. Reste cette nuit près de la margelle, et écoute le verre.' },
      { kind: 'talk', who: 'tobio', talk: 'suna.maree.tobio', at: L.fontaine, goal: 'Les robinets crachent du sable. Quelqu’un crie sur la fontaine.' },
      { kind: 'talk', who: 'shigeto', talk: 'suna.maree.shigeto', at: L.comptoir, goal: 'Demande à l’homme qui vend l’eau par où elle passe.' },
      { kind: 'talk', who: 'neri', talk: 'suna.maree.geste', at: { ...L.etabli, ahead: 2, side: 4.5 }, goal: 'Neri donne sa première leçon. On l’entend depuis le bout de la rue.' },
      { kind: 'trial', game: 'convoi', at: L.atelier, goal: 'Conduis le four à la Grande citerne sans l’éteindre et sans le perdre.', with: { cargo: 'neuf creusets, douze cannes et un four qui fume', twist: 'sable' } },
      { kind: 'fight', foe: 'suna.ferrailleur', at: L.duelVanne, goal: 'Quelqu’un démonte la vanne. Avec beaucoup de soin.' },
      { kind: 'wait', hour: 2, at: L.tranchee, goal: 'Le four est chaud, la nuit tombe. Rejoins les verriers à la tranchée.' },
      {
        kind: 'find', goal: 'Tiens la lampe au-dessus des trois fissures pendant qu’on les bouche.',
        spots: [
          { at: L.tranchee, name: 'La fissure longue', note: 'Un barbu la rebouche du premier coup. Il regarde ses mains, les retourne, et demande si quelqu’un les reconnaît.' },
          { at: L.tranchee2, name: 'La fissure en étoile', note: 'Sept branches. On a calé des sacs mouillés dessous, tous d’équerre, tous du bon côté. Personne n’a vu qui. L’homme aux seaux est déjà reparti en chercher.' },
          { at: L.tranchee3, name: 'La fissure qui siffle', note: 'L’air y joue une note. Quand Neri la ferme, la note manque. Au bout d’un moment, un verrier la reprend entre ses dents, pour qu’on ait moins froid.' },
        ],
      },
      { kind: 'wait', hour: 0, at: L.tranchee2, goal: 'Il reste un pan de voûte et une braise. Tiens jusqu’au matin.' },
      { kind: 'talk', who: 'kanbei', talk: 'suna.maree.aube', at: L.tranchee2, goal: 'L’homme aux seaux n’est pas parti. Approche.' },
    ],
    reward: [{ xp: 190 }, { money: 50 }, { start: 'suna.cloche' }],
  },
  'suna.cloche': {
    kind: 'main', title: 'La marée de verre', rank: 'A',
    steps: [
      {
        kind: 'walk', who: 'neri', to: L.orgue, goal: 'Kanbei sonne ce soir. Va à l’orgue. Ton chemin passe devant l’atelier de Neri.',
        lines: [
          ['hero', 'Il sonne ce soir. Il voulait que je t’emmène au camp des chameliers, pour que tu n’entendes pas.', { if: dire }],
          ['neri', 'Il a pensé à tout. Il a juste oublié de me demander.', { mood: 'colère', if: dire }],
          ['hero', 'Il sonne ce soir. J’allais monter sans toi.', { if: monter }],
          ['neri', 'Ça se voyait. Tu marchais sur la pointe des pieds.', { mood: 'colère', if: monter }],
          ['hero', 'Si elle sonne, tu perds tout ce que tu as retrouvé.', { mood: 'peur' }],
          ['neri', 'Alors elle sonnera pas.', { mood: 'colère' }],
          ['hero', 'Tu as pris le tablier.'],
          ['neri', 'Il fait froid, là-haut. Et je vais me prendre les pieds dedans et mourir dans l’escalier, ça réglera la question.', { mood: 'doute' }],
          ['neri', 'Bon. Je répète. « Monsieur. Vous avez fermé une porte sur vingt-trois personnes et je voudrais savoir pourquoi. » C’est bien, « monsieur » ?'],
          ['hero', 'C’est poli.'],
          ['neri', 'J’enlève « monsieur ». « Regardez-moi. » Non, il va me regarder. « Vous avez les mains propres ? » Il les lave tout le temps. C’est pénible, un homme aussi propre.', { mood: 'colère' }],
          ['neri', '« Rendez-la-moi. » Non. Ça, je le dirai pas. C’est ce que dirait un enfant de sept ans.', { mood: 'peine' }],
          ['hero', 'Et s’il te répond ?'],
          ['neri', 'J’avais pas prévu qu’il réponde.', { mood: 'peur' }],
        ],
      },
      { kind: 'talk', who: 'shirabe', talk: 'suna.cloche.shirabe', at: L.orgue, goal: 'Rejoins Temari à l’orgue des vents. Demande à Shirabe où se cache la cloche.' },
      {
        kind: 'find', goal: 'Regarde ce qu’on a caché derrière l’orgue.',
        spots: [
          { at: L.cloche, name: 'La cloche', note: 'Du bronze, plus haut que toi. Des ronds affleurent dans la paroi, serrés comme des bols dans un évier. Des rebords de casques. Tu les comptes, et tu recomptes, par politesse.' },
          { at: L.s12, name: 'L’alcôve aux pains de cire', note: 'Neuf emballages blancs pliés en quatre, et un pain entamé. Sur le mur, l’écriture de Kanbei : « Livré par le monsieur aux gants blancs. N’a pas dit bonjour. N’a pas dit au revoir non plus. »' },
          { at: L.tuyauAigu, name: 'Trait au crayon', note: 'Sur le bois, à hauteur d’enfant, un trait et une date d’il y a dix ans. On mesure les petits comme ça, contre une porte. Le trait est repassé plusieurs fois. L’enfant n’a pas grandi.' },
        ],
      },
      { kind: 'wait', hour: 2, at: L.cloche, goal: 'Attends Kanbei au pied de la cloche.' },
      { kind: 'talk', who: 'kanbei', talk: 'suna.cloche.pied', at: L.cloche, goal: 'La porte grince en ré. Ne bouge pas.' },
      { kind: 'trial', game: 'tempete', at: L.orgue, leave: true, goal: 'Une vague de sable et de verre descend vers le souk. Prends le char à voile de Hokusen et ramène Tobio.', with: { lost: 'tobio', twist: 'sable', props: 'suna', roles, texts } },
      { kind: 'fight', foe: 'suna.kanbei', at: L.duelCloche, goal: 'Tobio est sauf. Là-haut, Kanbei tient la corde. Remonte.' },
      { kind: 'talk', who: 'kanbei', talk: 'suna.cloche.tasse', at: L.cloche, goal: 'Ramasse ce qui est tombé de sa veste.' },
      { kind: 'talk', who: 'kanbei', talk: 'suna.cloche.battant', at: L.cloche, goal: 'Aide Kanbei à démonter la cloche.' },
    ],
    reward: [{ xp: 300 }, { money: 60 }, { bell: 'suna' }, { give: 'battant-suna' }, { give: 'eclat-suna' }, { start: 'suna.eau' }],
  },
  'suna.eau': {
    kind: 'main', title: 'La première eau', rank: 'B',
    steps: [
      { kind: 'wait', hour: 0, at: L.cloche, goal: 'Kanbei a dit : demain matin, au muret. Attends le jour près de la cloche démontée.' },
      { kind: 'talk', who: 'neri', talk: 'suna.eau.mayu', at: L.tasses, goal: 'Neri écrit depuis l’aube, sur le muret aux tasses. Rejoins-la.' },
      { kind: 'talk', who: 'neri', talk: 'suna.eau.place', at: L.place, goal: 'On se dispute sur la place. C’est à propos de vingt-trois noms.' },
      { kind: 'talk', who: 'neri', talk: 'suna.eau.foule', at: L.place, if: foule, goal: 'Il est midi, les chaises sont sorties. Reste près de Neri.' },
      { kind: 'trial', game: 'defend', at: L.place, if: foule, goal: 'La place se referme sur Kanbei. Tiens-la sans blesser personne.' },
      { kind: 'talk', who: 'kanbei', talk: 'suna.eau.pierre', at: L.place, if: foule, goal: 'Rinô recoud quelqu’un au milieu des chaises. Va voir qui.' },
      { kind: 'trial', game: 'dispatch', at: L.souk, if: familles, goal: 'Vingt-trois portes, et la rumeur court déjà. Répartis les visites.' },
      {
        kind: 'walk', who: 'heikichi', at: { ...L.souk, ahead: 120, side: 0, name: 'Bout du souk' }, to: L.soupe, if: familles, goal: 'Heikichi veut venir chez Masae. Il s’en excuse. Il attend au bout du souk, pour ne pas déranger.',
        lines: [
          ['heikichi', 'Excusez-moi. Je me souviens de tout le monde. C’est une bonne nouvelle, je crois. Pardon.', { mood: 'peine' }],
          ['hero', 'Qui vous a dit les noms ?'],
          ['heikichi', 'Neri. On m’avait fait asseoir. À « Genta », je me suis levé, j’ai cassé la chaise. Je la rembourserai.', { mood: 'peur' }],
          ['heikichi', 'C’est lui qui ronflait. Toutes ces nuits à mal dormir à cause du silence. C’était Genta.', { mood: 'joie' }],
          ['hero', 'Vous boitez de l’autre pied.'],
          ['heikichi', 'Ah. Oui. La cheville, c’était la veille. Ils m’ont dit de rester au lit. J’aurais fait le vingt-quatrième.', { mood: 'peine' }],
          ['hero', 'Ils vous avaient gardé un crochet ?'],
          ['heikichi', 'Une gorgée. Et la marmite de Masae, là-bas, elle est à moi. Je l’avais prêtée à Daikichi pour deux jours. N’en parlez pas. Ce n’est pas le moment. Pardon.', { mood: 'peur' }],
        ],
      },
      { kind: 'talk', who: 'masae', talk: 'suna.eau.masae', at: L.soupe, if: familles, goal: 'Masae prépare le service. Entre avant qu’elle ait fini de saler.' },
      { kind: 'wait', hour: 2, at: L.fontaine, if: foule, goal: 'Reste trois jours de plus. Il y a des chaises à rendre et du verre à balayer.' },
      { kind: 'wait', hour: 0, at: L.fontaine, if: foule, goal: 'Troisième nuit. Toutes les chaises sont rendues, sauf une. Attends le jour à la fontaine.' },
      { kind: 'wait', hour: 2, at: L.fontaine, if: familles, leave: true, goal: 'Les visites durent trois jours. Porte les chaises, balaie le verre, tiens les mains.' },
      { kind: 'wait', hour: 0, at: L.fontaine, if: familles, goal: 'Troisième nuit. Huit maisons ne rouvrent pas. On parle plus bas devant celles-là. Attends le jour.' },
      {
        kind: 'find', if: foule, goal: 'Fais le tour de la ville avant de partir. Elle a bougé ses meubles.',
        spots: [
          { at: L.stele, name: 'La stèle', note: 'On a écrit les noms à la craie en attendant le graveur. Chaque famille est venue corriger le sien. Okume est passée derrière corriger les familles.' },
          { at: L.gourdes, name: 'Le râtelier', note: 'Vingt-trois gourdes sur vingt-trois crochets, pleines à ras bord. La plus petite tiendrait dans une poche.' },
          { at: L.fontaine, name: 'La plaque du Vingtième', note: 'On l’a dévissée, retournée et revissée. Au dos, quelqu’un a gravé au clou : « Servez-vous. » Et plus bas, une autre main : « Essuyez la margelle. »' },
          { at: L.placeEst, name: 'Une chaise', note: 'On les a toutes rentrées, sauf celle-là. L’homme qui l’occupait est parti le soir même, sans un mot, sans fermer sa maison. Les gens font le tour. Personne n’ose s’asseoir.' },
        ],
      },
      {
        kind: 'find', if: familles, goal: 'Fais le tour de la ville avant de partir. Elle parle bas.',
        spots: [
          { at: L.stele, name: 'La stèle', note: 'Toujours lisse. Mais les fleurs ne sont plus en tas. Il y en a vingt-trois, chacune à sa place, comme à table.' },
          { at: L.gourdes, name: 'Le râtelier', note: 'Quinze gourdes sur vingt-trois crochets. Huit familles n’ont pas rouvert leur porte. On a laissé leurs crochets libres, et quelqu’un les a graissés.' },
          { at: L.fontaine, name: 'La plaque du Vingtième', note: '« Deux ryôs. » Sur le rebord, vingt-trois petites piles de deux pièces, et pas une gourde remplie. Le percepteur est passé trois fois devant sans oser les prendre.' },
          { at: L.placeEst, name: 'Trousse de Rinô', note: 'Ouverte sur un banc. Pas un bandage déroulé. À l’intérieur du couvercle, au crayon : « Vingt-trois portes. Personne n’est tombé. » C’est souligné deux fois.' },
        ],
      },
      { kind: 'talk', who: 'shigeto', talk: 'suna.eau.shigeto', at: L.comptoir, goal: 'Shigeto a retourné un tableau contre le mur. Va voir comment il va.' },
      {
        kind: 'walk', who: 'tobio', at: { ...L.comptoir, ahead: 22, side: 6 }, to: L.porte, goal: 'Neri t’attend à la porte. Tobio s’est nommé porteur de bagages.',
        lines: [
          ['tobio', 'Je porte ton sac. Il pèse quatre cents kilos.'],
          ['hero', 'C’est moi qui le porte.'],
          ['tobio', 'Moi, je le surveille. C’est plus lourd.', { mood: 'ruse' }],
          ['tobio', 'Ma mère, elle a creusé un puits. Un vrai. Les gens boivent dedans.', { mood: 'doute' }],
          ['hero', 'Oui.'],
          ['tobio', 'Personne rigole, quand je le dis. J’ai essayé avec douze personnes. Ça fait bizarre, je sais pas quoi faire de mes mains après.', { mood: 'peine' }],
          ['tobio', 'Elle l’a creusé avec une cuillère. En quatre jours.', { mood: 'ruse' }],
          ['hero', 'Quarante et un.'],
          ['tobio', 'Elle aurait préféré quatre.', { mood: 'joie' }],
        ],
      },
      { kind: 'talk', who: 'neri', talk: 'suna.eau.adieu', at: L.porte, goal: 'Neri a quelque chose pour toi. Elle fait semblant de regarder la route.' },
    ],
    reward: [{ xp: 200 }, { money: 60 }],
  },
}
