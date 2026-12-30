// Le port de brume, première moitié : la voix sans nom, le navire, Nao, et le premier nom rendu.
const port = (ward, ahead, side, name, more) => ({ site: 'kiri', ward, ahead, side, name, ...more })
const joie = { mood: 'joie' }, peine = { mood: 'peine' }, doute = { mood: 'doute' }, peur = { mood: 'peur' }, ruse = { mood: 'ruse' }, colere = { mood: 'colère' }, epuise = { mood: 'épuisé' }
const pres = (mood) => ({ mood, shot: 'close' }), loin = (mood) => ({ mood, shot: 'wide' })
const si = (fait, valeur, extra) => ({ ...extra, if: { is: [fait, valeur] } })
const sait = (extra) => ({ ...extra, if: { flag: 'ame.sait' } }), ignore = (extra) => ({ ...extra, if: { not: 'ame.sait' } })

export const talks = {
  'kiri.osen.verbalise': { who: 'kiri.osen', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.osen', 'Quelqu’un marche sur mon avenue sans dire son nom ! Et ce quelqu’un traîne les pieds !', colere],
        ['hero', 'C’est à moi que vous parlez ?'],
        ['kiri.osen', 'Je parle à la brume. Tu es dedans. Ton nom, ton côté, ou c’est deux ryôs.', colere],
        ['hero', 'Mon côté ?'],
        ['kiri.osen', 'On n’y voit pas à trois mètres ! Alors on s’annonce, et personne ne finit dans le canal. Écoute comment on fait. Ici Osen, je reste où je suis !'],
        ['hero', 'Ici {nom}. Je passe à droite.'],
        ['kiri.osen', 'Ta droite ou la mienne ?'],
        ['hero', 'La mienne.'],
        ['kiri.osen', 'Le dernier aussi parlait de la sienne. On a repêché ses poireaux.'],
        ['kiri.osen', 'Approche. Ce que je vais te dire doit rester entre nous. La nuit, quelqu’un circule sans nom, du côté du quai neuf !', ruse],
        ['hero', 'Vous criez toujours.'],
        ['kiri.osen', 'Je chuchote ! Demande à Mankichi, au marché, il m’a parfaitement entendue !', ruse],
      ],
      to: 'voix',
    },
    voix: {
      say: [
        ['kiri.osen', 'Je dis : qui va là ? Et une voix me répond, bien élevée : ici, personne, je passe quand même. Vingt-six ans d’estrade, et on me passe quand même !', colere],
        ['hero', 'Bien élevée comment ?'],
        ['kiri.osen', 'Chaque matin, il y a un bol de bouillon chaud sous mon estrade. Il est excellent. Je suis furieuse.', doute],
        ['kiri.osen', 'Et il n’y a pas de gingembre dedans. Je ne supporte pas le gingembre. C’est la seule chose que je n’ai jamais annoncée.', pres('peur')],
      ],
      pick: [
        { text: 'Je trouve qui c’est, et on oublie l’amende.', to: 'amende', do: [{ set: ['kiri.osen', 'amende'] }, { start: 'kiri.brume' }] },
        { text: 'Vous ne dormez plus, avec tout ça.', to: 'dort', do: [{ set: ['kiri.osen', 'dort'] }, { start: 'kiri.brume' }] },
        { text: 'Je repasserai. À gauche.', to: 'refus' },
      ],
    },
    amende: { say: [['kiri.osen', 'Accordé ! Osen efface deux ryôs ! Non ! Osen les suspend ! Osen se connaît, elle est trop bonne par temps de brume !', joie]], to: 'fin' },
    dort: { say: [['kiri.osen', 'Moi ? Je dors comme une souche ! Ici Osen, et c’est un mensonge !', peur]], to: 'fin' },
    fin: {
      say: [
        ['kiri.osen', 'On l’a entendu à trois coins de rue. Va voir ce qu’il y a touché, il touche à tout. Et après, demande à Tamae, sur son escabeau. Elle entend mieux que moi, elle se tait.'],
        ['kiri.osen', 'Et surtout, pas un mot ! Personne ne doit savoir que je m’inquiète !', loin('ruse')],
      ],
    },
    refus: { say: [['kiri.osen', 'Ici Osen, je n’insiste pas ! J’insiste un peu ! Repasse !', ruse]] },
  } },

  'kiri.tamae.escabeau': { who: 'kiri.tamae', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.tamae', 'Ici Tamae, et'],
        ['hero', 'Et ?'],
        ['kiri.tamae', 'Et quoi ?'],
        ['hero', 'Vous avez dit « et ».'],
        ['kiri.tamae', 'On me le signale. Tiens l’escabeau, il boite.'],
        ['kiri.tamae', 'Le médecin m’a fait tirer la langue. Elle est en parfait état. J’ai payé pour l’apprendre.', ruse],
        ['hero', 'Quelqu’un passe ici, la nuit, sans dire son nom.'],
        ['kiri.tamae', 'Le gros. Il s’arrête sous ma troisième lanterne et il se cache derrière le poteau. Le poteau est large comme ma main.', joie],
        ['hero', 'Vous n’avez pas peur ?'],
        ['kiri.tamae', 'Il a renversé mon seau, avant-hier. Il l’a redressé, il l’a essuyé avec sa manche et il lui a demandé pardon.'],
        ['kiri.tamae', 'Il dit : merci pour la lumière, Tamae. Je dis : de rien. Et là, on attend son nom, tous les deux. Il a l’air de l’attendre encore plus que moi.', doute],
        ['hero', 'Il connaît le vôtre.'],
        ['kiri.tamae', 'Le mien, tout le monde le connaît. C’est la suite qui manque. Je dis « et », je tiens la porte ouverte un petit moment, il ne vient personne, je referme.', pres('peine')],
      ],
      pick: [
        { text: '[Tenir l’escabeau sans rien dire]', to: 'tenir', do: { set: ['kiri.tamae', 'tenir'] } },
        { text: 'Et qui, à votre avis ?', to: 'qui', do: { set: ['kiri.tamae', 'qui'] } },
      ],
    },
    tenir: { say: [['kiri.tamae', 'Tu tiens bien. D’habitude, on me propose des prénoms. Le boucher a essayé le sien, puis ceux de ses fils.', ruse]], to: 'fin' },
    qui: { say: [['kiri.tamae', 'Si je le savais, je saurais aussi à qui est le manteau, derrière ma porte. Il me tombe sur les chevilles. Je le brosse au printemps.', peine]], to: 'fin' },
    fin: {
      say: [
        ['kiri.tamae', 'Ton promeneur traverse le marché à la fermeture. Ne cherche pas à le voir. Écoute les planches.'],
        ['kiri.tamae', 'Il marche sur la pointe des pieds. Les planches, elles, disent tout.', joie],
      ],
    },
  } },

  'kiri.orin.farine': { who: 'kiri.orin', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.orin', 'Vous l’avez suivi d’un bout à l’autre du marché sans déranger un cageot. J’ai cru que c’était mon chat. Je n’ai pas de chat.', si('epreuve.kiri.brume', 3, joie)],
        ['kiri.orin', 'Les oursins, c’était vous ? On a entendu une pile, un cri, puis une deuxième pile. Oshima a applaudi.', si('epreuve.kiri.brume', 1, ruse)],
        ['hero', 'Je cherche…'],
        ['kiri.orin', 'Un pain rond.', joie],
        ['hero', 'Un homme très'],
        ['kiri.orin', 'Cuit. Pardon, l’habitude. Très quoi ?'],
        ['hero', 'Très grand.'],
        ['kiri.orin', 'Entré hier, à la fermeture. Ma poutre, tout le monde se la prend dans le front, moi la première, et je suis née dessous. Lui, il s’est baissé avant de la voir.', doute],
        ['kiri.orin', 'Il a dit : bonsoir, Oyone est là ?'],
        ['kiri.orin', 'Oyone, c’est ma mère. Elle est morte il y a huit ans. Je le lui ai dit comme je le dis à tout le monde, en rendant la monnaie.', peine],
        ['kiri.orin', 'Il a cherché où poser sa main. Il a trouvé le pétrin. Et il a pleuré dans ma farine. Un sac entier.', peine],
        ['hero', 'Vous l’avez jetée ?'],
        ['kiri.orin', 'Je l’ai pétrie. Ne me demandez pas. C’est la fournée la plus salée de ma vie, et j’en ai mangé six.', peine],
      ],
      to: 'mardi',
    },
    mardi: {
      say: [
        ['hero', 'Qu’est-ce qu’il voulait ?'],
        ['kiri.orin', 'Payer un petit pain. Il l’avait pris un matin, à crédit. Il avait dit à ma mère qu’il repasserait le soir.'],
        ['hero', 'Quel soir ?'],
        ['kiri.orin', 'J’ai demandé pareil. Il a réfléchi. Il a dit : un mardi.', doute],
        ['kiri.orin', 'Sa pièce n’a plus cours. La dernière que j’ai vue, je m’étais acheté des billes avec. Et en sortant, il a posé le pouce sur ma planche, dans la plus vieille encoche des habitués. Il rentrait pile.', doute],
        ['kiri.orin', 'Huit ans que je pleure ma mère toute seule dans cette boutique. Il arrive, il ne dit pas son nom, et il en met partout !', colere],
      ],
      pick: [
        { text: 'Je peux lui dire de revenir.', to: 'revenir', do: { set: ['kiri.orin', 'revenir'] } },
        { text: 'Il vous reste un pain de cette fournée ?', to: 'pain', do: { set: ['kiri.orin', 'pain'] } },
      ],
    },
    revenir: { say: [['kiri.orin', 'Non ! Si. Pas tout de suite. Quand j’aurai balayé.', doute]], to: 'fin' },
    pain: { say: [['kiri.orin', 'Un. Comment savez-vous que j’en ai gardé un ?', doute]], to: 'fin' },
    fin: {
      say: [
        ['kiri.orin', 'Il est reparti vers le quai neuf. Vous alliez le demander. Suivez la soupe, ça sent jusqu’ici.'],
        ['kiri.orin', 'Tenez, le dernier de la fournée. C’est pour lui. Dites-lui que c’est réglé, que ma mère n’était pas du genre à compter.'],
        ['kiri.orin', 'C’est faux, elle comptait tout. Dites-le quand même.', pres('peine')],
      ],
      do: { give: 'kiri-pain' },
    },
  } },

  'kiri.gennai.passerelle': { who: 'kiri.gennai', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.gennai', 'Halte. Ici Gennai. Je ne passe ni à droite ni à gauche. Je reste devant.'],
        ['kiri.gennai', 'Votre insigne mérite un salut. Le voilà. Il ne vous donne pas la passerelle.', { if: { rank: 2 } }],
        ['kiri.gennai', 'La crieuse a suspendu une amende à votre nom. Deux ryôs. Elle m’en a informé sans quitter son estrade, à deux mille pas d’ici.', si('kiri.osen', 'amende', epuise)],
        ['kiri.gennai', 'La crieuse annonce depuis midi qu’elle dort très bien. J’ai fait doubler les rondes.', si('kiri.osen', 'dort', epuise)],
        ['hero', 'Qui est à bord ?'],
        ['kiri.gennai', 'Personne. Article quatre : pas de nom, pas de débarquement. Article cinq : les noms se déclarent en ville, au guichet.'],
        ['hero', 'Et comment vont-ils au guichet ?'],
        ['kiri.gennai', 'Ils débarquent.'],
        ['hero', 'Sans nom.'],
        ['kiri.gennai', 'J’ai écrit au bureau. Le bureau m’a prié de relire l’article quatre.', epuise],
      ],
      to: 'neuf',
    },
    neuf: {
      say: [
        ['hero', 'D’où vient ce navire ?'],
        ['kiri.gennai', 'De la brume. Une nuit où toute la ville a trop bien dormi. Au matin, il était au neuf, amarré. Avec un nœud de chez nous.', doute],
        ['shinobi.mei', 'Ici Mei, je passe à droite. Capitaine, j’ai fait sonder le port. Le neuf a deux pieds de fond de plus que les autres.'],
        ['kiri.gennai', 'C’est moi qui le fais creuser chaque hiver.'],
        ['shinobi.mei', 'Et c’est moi qui signe la dépense. J’aimerais bien savoir pour qui.', doute],
        ['hero', 'Vous auriez pu le mettre ailleurs.'],
        ['kiri.gennai', 'J’aurais dû. Le neuf est réservé.'],
        ['hero', 'À qui ?'],
        ['kiri.gennai', 'À un navire. Je le fais laver tous les lundis. Je n’ai jamais laissé une barque s’y attacher cinq minutes.', colere],
        ['hero', 'Quel navire ?'],
        ['kiri.gennai', 'Ce n’est écrit nulle part.', pres('doute')],
        ['kiri.gennai', 'Cessez de regarder mes mains. C’est l’humidité.'],
        ['kiri.gennai', 'J’ai consigné tout le bord. Une navigatrice, qui me donne des ordres. Un cuisinier, qui pleure. Une enfant, qui mord. Et le courrier.'],
        ['hero', 'Quel courrier ?', peur],
        ['kiri.gennai', 'Ils l’appellent comme ça. Il achète des graines de courge par-dessus bord. Il paie juste.'],
      ],
      pick: [
        { text: 'C’est mon ami. Il s’appelle Nao.', to: 'ami', do: { set: ['kiri.gennai', 'ami'] } },
        { text: 'Et si je monte quand même ?', to: 'force', do: { set: ['kiri.gennai', 'force'] } },
      ],
    },
    ami: {
      say: [
        ['kiri.gennai', 'Enfin un nom. Épelez.', joie],
        ['hero', 'N, A, O.'],
        ['kiri.gennai', 'C’est noté. Regardez.'],
        ['hero', 'Il n’y a rien sur la page.', peine],
        ['kiri.gennai', 'La plume est neuve. L’encre est de ce matin.', peur],
      ],
      to: 'pas',
    },
    force: {
      say: [
        ['kiri.gennai', 'Alors j’aurai un formulaire à remplir, et je n’ai plus de place dans la guérite. Ne me faites pas ça.', epuise],
        ['kiri.gennai', 'Et vous, vous avez un nom. À votre place, je ne l’emmènerais pas là-dedans. Ils jurent tous qu’ils en avaient un en montant.', doute],
      ],
      to: 'pas',
    },
    pas: {
      say: [
        ['kiri.gennai', 'Silence. Voilà, il recommence. Talon, talon, talon. À toute heure, d’un bout à l’autre du pont, en tapant fort. J’ai cherché l’article. Il n’y en a pas.'],
        ['kiri.gennai', 'Qui marche comme ça sur un navire à quai ?', doute],
        ['hero', 'Quelqu’un qui veut qu’on l’entende rentrer.', pres('peine')],
      ],
    },
  } },

  'kiri.mousse.mots': { who: 'kiri.mousse', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.mousse', 'Ne crie pas. Je ne suis pas descendue, je suis tombée. J’ai demandé à la Mâchoire : il n’y a pas d’article pour tomber.', ruse],
        ['kiri.mousse', 'C’est toi qui as un ami à bord. La Mâchoire regarde encore sa page blanche. Il l’a retournée. Il a soufflé dessus.', si('kiri.gennai', 'ami', joie)],
        ['kiri.mousse', 'C’est toi qui voulais monter quand même. La Mâchoire compte ses formulaires. Le tien est déjà rempli. Il manque juste la date.', si('kiri.gennai', 'force', joie)],
        ['hero', 'Tu peux me faire passer ?'],
        ['kiri.mousse', 'Trois mots.'],
        ['hero', 'S’il te plaît.'],
        ['kiri.mousse', 'Ça, je l’ai déjà. Trois mots neufs, de la terre ferme. Moi, j’ai appris à marcher sur un pont, alors je fais collection.'],
      ],
      pick: [
        { text: 'D’accord. Fenêtre.', to: 'fenetre' },
        { text: 'Je n’ai pas de mots sur moi.', to: 'refus' },
      ],
    },
    fenetre: {
      say: [
        ['kiri.mousse', 'J’ai hublot. C’est pareil, en plus malin. Refusé.'],
        ['hero', 'Trottoir. Le bord de la rue, pour ne pas finir sous les charrettes.'],
        ['kiri.mousse', 'Vous avez fait une rue, et après vous marchez à côté ? Accepté !', joie],
        ['hero', 'Cousin. Quelqu’un de ta famille que tu n’as pas choisi, et qui mange plus que toi.'],
        ['kiri.mousse', 'Mais j’en ai un ! C’est Cuisine ! Accepté. Le dernier, prends-le beau. J’en ai plein d’utiles, je n’ai presque pas de beaux.', doute],
      ],
      pick: [
        { text: 'Dimanche.', to: 'dimanche', do: [{ set: ['kiri.mot', 'dimanche'] }, { start: 'kiri.quai' }] },
        { text: 'Rendez-vous.', to: 'rendezvous', do: [{ set: ['kiri.mot', 'rendezvous'] }, { start: 'kiri.quai' }] },
        { text: 'Pupitre.', to: 'pupitre', do: [{ set: ['kiri.mot', 'pupitre'] }, { start: 'kiri.quai' }] },
      ],
    },
    dimanche: {
      say: [
        ['hero', 'C’est un jour où on ne fait rien, mais à plusieurs.'],
        ['kiri.mousse', 'Et il y en a souvent ?'],
        ['hero', 'Un par semaine.'],
        ['kiri.mousse', 'Vous êtes riches.', doute],
      ],
      to: 'vendu',
    },
    rendezvous: {
      say: [
        ['hero', 'Deux personnes choisissent un endroit, et elles y vont.'],
        ['kiri.mousse', 'Et si l’autre ne vient pas ?'],
        ['hero', 'On attend encore un peu.'],
        ['kiri.mousse', 'Un peu comment ?', doute],
      ],
      to: 'vendu',
    },
    pupitre: {
      say: [
        ['hero', 'C’est une table d’école. On y tient à deux, si chacun se serre.'],
        ['kiri.mousse', 'Et quand l’autre s’en va, tu as toute la place ?'],
        ['hero', 'Tu ne t’étales pas. Au cas où.', peine],
        ['kiri.mousse', 'Il est plus grand dedans que dehors, ce mot-là.', pres('doute')],
      ],
      to: 'vendu',
    },
    vendu: { say: [['kiri.mousse', 'Vendu. Écoute bien. La Mâchoire compte les pieux jusqu’à soixante. Après, il se frotte les mains en regardant la mer, et il n’entend plus rien. Tu montes pendant les mains.', ruse]] },
    refus: { say: [['kiri.mousse', 'Ça ne pèse rien, pourtant. Reviens quand il t’en poussera.']] },
  } },

  'kiri.compas.preuves': { who: 'kiri.compas', start: 'a', assis: { 'kiri.compas': 'sol', 'kiri.cuisine': 'sol' }, nodes: {
    a: {
      say: [
        ['kiri.mousse', 'Compas ! J’ai trouvé ça sur le trottoir ! Ça donne des mots et ça ne mord pas !', joie],
        ['kiri.compas', 'Baisse la tête. Assieds-toi. Pas là, tu fais pencher le bateau.', { assis: { hero: 'sol' } }],
        ['kiri.cuisine', 'Laisse, Compas. C’est moi qui le fais pencher.', { ...joie, assis: { 'kiri.mousse': 'sol' } }],
        ['hero', 'C’est vous, la voix. « Ici, personne. »', { if: { not: { done: 'kiri.poisson' } } }],
        ['hero', 'La voix, c’était vous. J’ai mangé votre dorade, et vous n’avez rien dit.', { if: { done: 'kiri.poisson' } }],
        ['kiri.cuisine', 'Toi non plus. Pour le sel.', { ...ruse, if: { done: 'kiri.poisson' } }],
        ['kiri.cuisine', 'Il faut bien s’annoncer. C’est la règle, chez nous, je l’ai apprise avant de marcher. Alors j’annonce ce que j’ai.', peine],
        ['hero', 'Orin vous envoie ça. Le dernier de la fournée.'],
        ['kiri.cuisine', 'Le sel, c’est moi.', peine],
      ],
      to: 'pain',
    },
    pain: {
      say: [
        ['hero', 'Elle dit que c’est réglé. Que sa mère n’était pas du genre à compter.'],
        ['kiri.cuisine', 'Oyone ? Elle comptait les graines de sésame ! Elle ment bien, la petite. Je l’ai connue haute comme ça, elle mangeait la pâte crue derrière les sacs.', peine],
        ['hero', 'Elle veut bien vous revoir. Quand elle aura balayé.', si('kiri.orin', 'revenir')],
        ['kiri.cuisine', 'Avec le balai bleu ? J’attendrai qu’elle l’ait rangé. Sa mère visait juste.', si('kiri.orin', 'revenir', ruse)],
        ['hero', 'Elle en avait gardé un. Elle ne sait pas pourquoi.', si('kiri.orin', 'pain')],
        ['kiri.cuisine', 'Sa mère m’en gardait un tous les matins. À gauche, sous le torchon.', si('kiri.orin', 'pain', peine)],
        ['hero', 'Et votre pièce. Celle du panier, sur l’avenue. Elle n’a plus cours.'],
        ['kiri.cuisine', 'Je l’avais frottée pendant une heure. Je croyais que c’était la saleté qui les gênait.', pres('peine')],
        ['kiri.cuisine', 'Ne fais pas attention. C’est les radis.', peine],
        ['kiri.compas', 'Il n’y a pas de radis.'],
        ['kiri.cuisine', 'Il va y en avoir.', peine],
      ],
      to: 'preuves', do: [{ take: 'kiri-pain' }, { take: 'kiri-piece' }],
    },
    preuves: {
      say: [
        ['kiri.compas', 'Bon. Toi, tu cherches notre courrier.'],
        ['hero', 'Je n’ai rien dit.'],
        ['kiri.compas', 'Tu as regardé quatre fois par-dessus mon épaule. Hareng ! On ne me cache rien à moins de deux brasses.', colere],
        ['kiri.compas', 'Je ne montre pas les miens à quelqu’un qui nous prend pour des fantômes. On est d’ici. Tous. Sauf la petite, elle a poussé à bord.'],
        ['hero', 'En ville, personne ne vous reconnaît.'],
        ['kiri.compas', 'C’est la quatrième fois qu’on accoste. On avait remarqué.', peine],
        ['hero', 'Et les trois autres fois ?'],
        ['kiri.compas', 'Cuisine, ça brûle.'],
        ['kiri.cuisine', 'Ça ne brûle pas.'],
        ['kiri.compas', 'Ça va brûler.', doute],
        ['kiri.compas', 'Je te donne quatre choses à vérifier. Au bas de l’avenue, un saule, trois brasses de tour. Il penche à gauche.'],
        ['kiri.cuisine', 'À droite.'],
        ['kiri.compas', 'À gauche !', colere],
        ['kiri.cuisine', 'Toi, tu montais à l’école. Moi, je descendais boire.', ruse],
        ['kiri.compas', 'L’enseigne du tonnelier. Une grue bleue, avec un seul œil. Le peintre s’est fâché avant de faire l’autre.'],
        ['kiri.cuisine', 'L’anguille d’Oshima ! Quatre la pièce, gravé au couteau. Elle est trop avare pour changer de planche.', joie],
        ['kiri.compas', 'Et derrière la halle, sur le mur, un prénom de fille dans un navet.', ruse],
        ['kiri.cuisine', 'C’est un cœur.', peine],
        ['kiri.compas', 'Tu avais trente ans, Cuisine, et tu dessinais des navets.', joie],
      ],
      pick: [
        { text: 'Je vous crois déjà.', to: 'croit', do: { set: ['kiri.compas', 'croit'] } },
        { text: 'Et si tout est faux ?', to: 'doute', do: { set: ['kiri.compas', 'doute'] } },
      ],
    },
    croit: { say: [['kiri.compas', 'Non. Ça, c’est de la politesse. Va voir.', ruse]], to: 'noms' },
    doute: { say: [['kiri.compas', 'Alors on est fous tous ensemble, et la soupe est bonne quand même. Va voir.', peine]], to: 'noms' },
    noms: {
      say: [
        ['hero', 'Donnez-moi vos noms. Ça irait plus vite.'],
        ['kiri.compas', 'On les avait. Un nom, il faut que quelqu’un tire à l’autre bout, sinon il sèche. Un matin, j’ai tiré sur le mien. Il m’est resté trois fils dans la main.', peine],
        ['kiri.cuisine', 'Passe à la halle, après. Il y en a un qui crie plus fort que tous les autres. Dis-lui : bonjour, Murmure.', joie],
        ['kiri.mousse', 'Et rapporte un mot ! N’importe lequel ! Même abîmé !', { ...loin('joie'), assis: { hero: 'debout', 'kiri.mousse': 'debout' } }],
      ],
    },
  } },

  'kiri.mankichi.murmure': { who: 'kiri.mankichi', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.mankichi', 'Rouget, six ! Cabillaud, quatre ! Frais du matin, il y en a un qui m’a mordu !', joie],
        ['hero', 'Quelqu’un vous passe le bonjour, Murmure.'],
        ['kiri.mankichi', 'Rouget, six ! Cabillaud…', peur],
        ['kiri.mankichi', '(Qui t’a dit ça ?)', peur],
        ['hero', 'Un cuisinier. Très grand.', { if: { not: { done: 'kiri.poisson' } } }],
        ['hero', 'Celui du quai neuf. Celui qui rend les arêtes entières.', { if: { done: 'kiri.poisson' } }],
        ['kiri.mankichi', '(Personne ne m’appelle comme ça. Personne ne m’a jamais appelé comme ça.)', doute],
        ['kiri.mankichi', '(C’est bien moi, pourtant.)', peur],
        ['hero', 'Pourquoi Murmure ?'],
        ['kiri.mankichi', '(Mon premier jour ici, j’avais quatorze ans. Je disais mes prix comme ça. J’ai vendu zéro sardine. Une dame m’a donné un mouchoir.)', peine],
        ['hero', 'Et qui vous a appris à crier ?'],
        ['kiri.mankichi', 'Personne ! J’ai appris tout seul !', colere],
        ['kiri.mankichi', '(Non. Ça ne s’apprend pas tout seul. Il faut quelqu’un au bout de la halle, les bras croisés, qui répète : plus fort.)', doute],
        ['kiri.mankichi', '(Je revois la halle. Je revois le bout. Je revois les bras croisés. Au-dessus des bras, il n’y a rien.)', pres('peur')],
      ],
      to: 'navet',
    },
    navet: {
      say: [
        ['hero', 'Derrière, sur le mur, il y a un prénom gravé. Suzu. Dans un navet.'],
        ['kiri.mankichi', 'C’est ma sœur ! J’ai coursé un voyou avec une raie, pour ce navet !', colere],
        ['kiri.mankichi', '(Je me souviens très bien de la raie. Le voyou, non.)', doute],
        ['hero', 'Votre sœur est mariée ?'],
        ['kiri.mankichi', 'Suzu ? Jamais ! Elle a bien une alliance. Elle l’a trouvée dans un poisson !'],
        ['hero', 'Dans un poisson.'],
        ['kiri.mankichi', '(J’en ouvre cinquante par jour depuis trente ans. Je n’ai jamais osé lui en parler.)', peine],
        ['kiri.mankichi', '(Elle s’est installée plus haut sur la côte. Elle vend des oignons. Elle pleure du matin au soir, et elle dit que c’est les oignons.)', peine],
      ],
      pick: [
        { text: 'Il est vivant. Il est au quai neuf.', to: 'dit', do: { set: ['kiri.mankichi', 'dit'] }, if: { not: { done: 'kiri.poisson' } } },
        { text: 'L’homme du poisson. Vous avez mangé en face de lui.', to: 'dit', do: { set: ['kiri.mankichi', 'dit'] }, if: { done: 'kiri.poisson' } },
        { text: '[Regarder avec lui le bout de la halle]', to: 'regarde', do: { set: ['kiri.mankichi', 'regarde'] } },
      ],
    },
    dit: { say: [['kiri.mankichi', '(Ne me dis pas ça quand j’ai un couteau à la main. Il y a cinquante rougets qui écoutent.)', peur]], to: 'fin' },
    regarde: { say: [['kiri.mankichi', '(Toi aussi, tu lèves les yeux à cette hauteur-là. C’est haut, hein ?)', peine]], to: 'fin' },
    fin: {
      say: [
        ['kiri.mankichi', '(Tous les matins, je lance mon premier prix vers le fond. Il n’y a que des cageots. Je laisse passer un moment, et après seulement je vends.)', doute],
        ['kiri.mankichi', 'Rouget, six !', loin('joie')],
        ['kiri.mankichi', '(Là. Tu vois ? J’attends. J’attends quoi ?)', peine],
      ],
    },
  } },

  'kiri.nao.dos': { who: 'kiri.nao-dos', start: 'a', nodes: {
    a: {
      say: [
        ['nao', 'Si c’est pour les radis, je n’y suis pour rien. Il pleurait déjà quand je suis entré.', loin('calme')],
        ['nao', 'Mousse, je t’entends respirer. Tu respires comme quelqu’un qui a une question.', loin('ruse')],
      ],
      pick: [{ text: 'Nao.', to: 'mot' }],
    },
    mot: {
      say: [
        ['nao', 'Où tu as trouvé ce mot-là ?', pres('peur')],
        ['nao', 'Il n’est pas pour ta collection, celui-là. Il n’y en a qu’un, il est à moi, et il est fragile. Rends-le.', colere],
        ['hero', 'Tu avais fait ton lit. C’est comme ça que j’ai su.', peine],
        ['nao', 'Non.', peur],
        ['nao', 'Non, parce que si je me retourne et que c’est encore la petite qui fait des voix, je saute. Et je nage comme une enclume.', peur],
      ],
      pick: [{ text: '[Poser l’osselet rouge sur la pierre, à côté de lui]', to: 'osselet' }],
    },
    osselet: {
      say: [
        ['nao', 'Elle l’a encore limé.', doute],
        ['nao', 'Elle l’a encore limé ! Regarde-moi ça ! Il ne tient même plus debout ! Il triche couché !', joie],
        ['hero', 'Tu ris.'],
        ['nao', 'Évidemment que je ris ! C’est le pire osselet du pays, elle me le sort à chaque partie, et à chaque partie je…', joie],
        ['hero', 'Elle m’a dit : s’il rit, c’est mon frère.'],
        ['nao', 'Elle a dit ça ? « Mon frère » ?', peine],
        ['nao', 'Elle se souvient de moi ?', pres('peur')],
      ],
      pick: [
        { text: 'Non. Mais elle lave ton bol tous les soirs.', to: 'vrai', do: { set: ['kiri.mio', 'vrai'] } },
        { text: 'Ton bol est toujours sur la table.', to: 'doux', do: { set: ['kiri.mio', 'doux'] } },
      ],
    },
    vrai: {
      say: [
        ['nao', 'Non.', peine],
        ['nao', 'D’accord. Non. Elle le lave ? De mon temps, il fallait la menacer.', peine],
      ],
      to: 'tete',
    },
    doux: {
      say: [
        ['nao', 'Sur la table ? Pas dans le placard ?', doute],
        ['hero', 'Sur la table. À ta place.'],
        ['nao', 'Bon. Alors ça va. S’il est sur la table, ça va.', joie],
      ],
      to: 'tete',
    },
    tete: {
      say: [
        ['hero', 'Elle dit que son grand frère sent la pluie, et qu’il marche fort exprès.', si('mio.sait', 'odeur')],
        ['nao', 'Je sens le maquereau, maintenant. Ne lui dis pas.', si('mio.sait', 'odeur', joie)],
        ['hero', 'Elle joue aux osselets contre le mur. Elle gagne.', si('mio.sait', 'nom')],
        ['nao', 'Il la laisse gagner. C’est un brave mur.', si('mio.sait', 'nom', peine)],
        ['nao', 'Je vais me retourner. Attention. Ça y est. Je me retourne.', peur],
      ],
    },
  } },
  // Il parlait de dos : il ne se retourne qu'entre les deux conversations.
  'kiri.nao.tete': { who: 'nao-kiri', start: 'a', nodes: {
    a: {
      say: [
        ['nao', 'C’est toi. C’est ta tête. C’est exactement la tête que tu fais quand tu perds.', pres('joie')],
        ['nao', 'Attends. C’est quoi, cette couture, sur le rabat ? Tu as passé la porte ? Contre Genjirô ? Sans moi ?', { ...colere, if: { not: { rank: 2 } } }],
        ['nao', 'Attends. Deux coutures, sur le rabat ? Je tourne le dos et tu montes deux fois ? Sans moi ?', { ...colere, if: { all: [{ rank: 2 }, { not: { rank: 3 } }] } }],
        ['nao', 'Attends. C’est quoi, toutes ces coutures ? Il reste du rabat, dessous ? Je dois te saluer, maintenant ? Ne compte pas sur moi.', { ...colere, if: { rank: 3 } }],
        ['hero', 'Takeru dit qu’il lui manque douze ryôs.', ruse],
        ['nao', 'Il s’en souvient ?', doute],
        ['hero', 'Des douze ryôs. Pas de toi.'],
        ['nao', 'On m’efface et on garde ma dette. Ça, c’est du travail soigné.', joie],
        ['hero', 'Naruto a cloué ta tortue sous le comptoir d’Ichiraku.', si('shinobi.bon', 'tortue')],
        ['nao', 'Avec ses sandales ? J’avais peur qu’il oublie les sandales.', si('shinobi.bon', 'tortue', joie)],
        ['hero', 'Ta couronne est sous le comptoir d’Ichiraku. Naruto te garde une place.', si('shinobi.bon', 'couronne')],
        ['nao', 'Quatre pointes. Ça fait quatre prunes que je te dois aussi.', si('shinobi.bon', 'couronne', joie)],
        ['hero', 'Il ne sait plus qui il attend. Il attend quand même.', { if: { flag: 'shinobi.bon' } }],
        ['nao', 'Ça fait combien de gens, en tout ? Ceux qui savent encore qui je suis.', doute],
        ['hero', 'Moi.'],
        ['nao', 'Et ?'],
        ['hero', 'Moi.', peine],
        ['nao', 'C’est court, comme tournée.', peine],
      ],
      pick: [
        { text: 'J’ai fait toutes les portes. Deux fois.', to: 'portes', do: { set: ['kiri.tournee', 'portes'] } },
        { text: 'Tu as au moins une adresse.', to: 'une', do: { set: ['kiri.tournee', 'une'] } },
      ],
    },
    portes: {
      say: [
        ['nao', 'Toutes ? Même la tour ?', doute],
        ['hero', 'Vingt-deux marches.'],
        ['nao', 'Vingt-trois.', peine],
      ],
      to: 'redis',
    },
    une: {
      say: [
        ['nao', 'Il y a un escalier ?', doute],
        ['hero', 'Un étage. Avec une marche qui grince.'],
        ['nao', 'Je connais. On évite la marche, et on se cogne au mur.', peine],
      ],
      to: 'redis',
    },
    redis: {
      say: [['nao', 'Redis-le.', peur]],
      pick: [{ text: 'Nao.', to: 'encore' }],
    },
    encore: {
      say: [
        ['nao', 'Je me le disais le soir, sous la couverture. Je me l’étais écrit dans la main, aussi. Au matin, j’avais la main propre. Ça ne m’était jamais arrivé.', peine],
        ['nao', 'Encore un, et j’arrête. Promis.', doute],
        ['hero', 'Nao.'],
        ['nao', 'On dirait quelqu’un.', pres('peine')],
        ['kiri.mousse', 'Il pleure ou il rit ?', loin('doute')],
        ['nao', 'Les deux. Va te coucher.', joie],
        ['kiri.mousse', 'Vous ne faites rien, mais à deux. C’est ça, un dimanche ?', si('kiri.mot', 'dimanche', loin('doute'))],
        ['nao', 'C’est exactement ça. Garde-le, il est rare.', si('kiri.mot', 'dimanche', peine)],
        ['kiri.mousse', 'Tu as attendu encore un peu, et il est venu. C’est ça, un rendez-vous ?', si('kiri.mot', 'rendezvous', loin('doute'))],
        ['nao', 'C’est ça. C’est moi qui étais en retard.', si('kiri.mot', 'rendezvous', peine)],
        ['kiri.mousse', 'Il y avait sa place à côté de toi, et tu ne t’étalais pas. C’est ça, un pupitre ?', si('kiri.mot', 'pupitre', loin('doute'))],
        ['nao', 'C’est ça. Trois ans de coudes, et pas un devoir de fini.', si('kiri.mot', 'pupitre', peine)],
        ['nao', 'Demain, on marche. J’ai des choses à te dire, et à l’arrêt, je ne dis que des bêtises. Tu me connais.', doute],
        ['hero', 'Je te connais.', pres('peine')],
      ],
    },
  } },

  'kiri.nao.chaussettes': { who: 'nao-kiri', start: 'a', nodes: {
    a: {
      say: [
        ['nao', 'Avant toute chose : ne regarde pas mes chaussettes.', ruse],
        ['hero', 'Elles t’arrivent aux genoux.'],
        ['nao', 'Elles sont à quelqu’un d’autre. C’est une longue histoire et elle gratte.'],
        ['nao', 'Bon. J’ai répété toute la nuit. J’avais une phrase d’entrée, trois blagues et une conclusion.', joie],
        ['hero', 'Et ?'],
        ['nao', 'Et tu es là, avec ta tête. Il me reste la conclusion.', peine],
        ['hero', 'C’est quoi ?'],
        ['nao', '« Voilà. »', pres('peine')],
        ['nao', 'Marche avec moi. Tu regardes devant, je raconte à côté. Et si ma voix fait un bruit bizarre, c’est le vent.', doute],
      ],
      pick: [
        { text: 'Je regarde devant.', to: 'devant', do: [{ set: ['kiri.marche', 'devant'] }, { start: 'kiri.courrier' }] },
        { text: 'Il n’y a pas de vent.', to: 'vent', do: [{ set: ['kiri.marche', 'vent'] }, { start: 'kiri.courrier' }] },
        { text: 'Laisse-moi encore un jour de bonne humeur.', to: 'refus' },
      ],
    },
    devant: { say: [['nao', 'Merci. Tu l’as toujours bien fait, regarder devant. En classe, c’était pour copier.', joie]], to: 'accord' },
    vent: { say: [['nao', 'Il va y en avoir. J’apprends avec Cuisine.', peine]], to: 'accord' },
    accord: { say: [['nao', 'Pour Gennai, ne t’inquiète pas, on a un accord. Il fait semblant de ne pas me voir, et moi je fais semblant que ça marche.', ruse]] },
    refus: { say: [['nao', 'Prends-en deux. J’ai attendu plus longtemps que ça pour moins bien.', joie]] },
  } },

  'kiri.nao.dormir': { who: 'nao-kiri', start: 'a', nodes: {
    a: {
      say: [
        ['nao', 'Elle a grincé quand même.', ruse],
        ['hero', 'Et moi ?'],
        ['nao', 'Quoi, toi ?', doute],
        ['hero', 'Tu es monté. Il y avait ta clochette, au matin.'],
        ['nao', 'Tu dormais la bouche ouverte. Tu avais un pli d’oreiller jusqu’à l’oreille. C’était affreux.', joie],
        ['hero', 'Tu pouvais me réveiller.'],
        ['nao', 'J’ai mis la main au-dessus de ton épaule. Au-dessus. Il restait ça.', peine],
        ['nao', 'Longtemps. J’ai eu une crampe.', peine],
        ['hero', 'Pourquoi tu ne l’as pas posée ?'],
        ['nao', 'Parce que tu aurais ouvert un œil, et tu aurais dit : c’est qui ?', pres('peur')],
        ['nao', 'Genjirô, j’ai pu. Kaede, j’ai pu. Mio, j’ai tenu jusqu’au coin de la cour. Toi, tant que tu dormais, tu me connaissais encore.', peine],
        ['hero', 'J’aurais dit ton nom.'],
        ['nao', 'Je le sais depuis l’autre soir. Tu ne peux pas savoir comme ça m’énerve.', joie],
      ],
      to: 'pont',
    },
    pont: {
      say: [
        ['hero', 'Et sur le pont ? Nos yeux se sont croisés, et tu as couru.'],
        ['nao', 'Je voulais que tu me suives, et je ne voulais pas que tu me rattrapes. J’ai semé une graine tous les dix pas. À la fin, j’en mangeais une sur deux.', si('nao.fuite', 'graine', ruse)],
        ['nao', 'Tu as fait sonner ma clochette, et j’ai répondu. Avec une gamelle. Un coup. Je me suis trouvé idiot, et j’ai couru deux fois plus vite.', si('nao.fuite', 'reponse', ruse)],
        ['nao', 'Il y avait un homme, en ville. Des gants blancs qui brillaient, comme de la bougie. Il demandait aux gens, très gentiment, s’il ne leur manquait personne.', peur],
        ['nao', 'Ceux qui disaient non, il les remerciait. Un vieux a répondu : peut-être. Il a noté le vieux.', peur],
        ['nao', 'Et toi, tu allais crier mon nom au milieu du pont. Avec tes poumons.'],
        ['hero', 'J’allais le crier, oui.'],
        ['nao', 'Alors j’ai couru. Si on t’effaçait à cause de moi, il ne restait personne à qui raconter que j’avais été malin.', peine],
      ],
      pick: [
        { text: 'Chaque matin, j’ai cru que tu étais mort.', to: 'colere', do: { set: ['kiri.nao', 'colere'] } },
        { text: '[Lui tendre sa clochette]', to: 'clochette', do: [{ set: ['kiri.nao', 'clochette'] }, { bond: ['nao', 1] }] },
      ],
    },
    colere: {
      say: [
        ['nao', 'J’ai une blague, pour ça. Je l’ai préparée exprès. Je ne la fais pas.', peine],
        ['hero', 'Tu achetais des graines à minuit. Tu payais juste. Et moi, je demandais si quelqu’un t’avait vu, et on me parlait très doucement.', colere],
        ['nao', 'Oui.', peine],
        ['nao', 'Je livre des messages depuis que je sais lire. Celui-là, je l’ai posé sur ton lit et je suis parti sans attendre la réponse. C’est le pire que j’aie porté.', peine],
        ['hero', 'Alors reprends-la, ta clochette.'],
        ['nao', 'Non. Garde-la. Tu me la rends le jour où tu ne m’en veux plus. Prends ton temps. Enfin, pas trop.', pres('doute')],
      ],
      to: 'fin',
    },
    clochette: {
      say: [
        ['nao', 'Elle a toujours son petit raté, au deuxième coup.', joie],
        ['nao', 'Tu l’as nettoyée ?', doute],
        ['hero', 'Tous les soirs. Avec ma manche.'],
        ['nao', 'C’est dégoûtant.', joie],
        ['nao', 'Merci.', peine],
        ['nao', 'Garde-la encore. Ici, si elle sonne, les gens cherchent d’où vient le bruit et ils regardent le ciel. Dans ta poche, elle est à quelqu’un.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['nao', 'Bon. Ça, c’est dit. Maintenant, l’expérience.', ruse],
        ['hero', 'Quelle expérience ?'],
        ['nao', 'Cette nuit, je traverse la ville, et je m’annonce à chaque coin, comme tout le monde. « Ici Nao, je passe à gauche. » Il suffit d’une oreille. Une seule !', joie],
        ['nao', 'Si ça rate, on dira que c’était ton idée.', loin('ruse')],
      ],
    },
  } },

  'kiri.tamae.lampe': { who: 'kiri.tamae', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.tamae', 'Ici Tamae, et'],
        ['nao', 'Ici Nao, et {nom}.', epuise],
        ['kiri.tamae', 'Répète ça.', doute],
        ['nao', 'Ici Nao, et {nom}.', doute],
        ['kiri.tamae', 'J’entends « ici ». Après, il y a un trou. Après, il y a {nom}. C’est un trou bien élevé, il laisse juste la place.', doute],
        ['kiri.tamae', 'Moi, c’est l’inverse. J’ai le nom, et c’est la suite qui manque.', peine],
        ['nao', 'À nous deux, on ferait une phrase entière.', ruse],
        ['kiri.tamae', 'Courte.', joie],
        ['kiri.tamae', 'Tiens-moi l’escabeau, {nom}. Tu le fais bien, tu ne parles pas.', si('kiri.tamae', 'tenir')],
        ['kiri.tamae', 'Toi, tu m’avais demandé « et qui ? ». J’y ai pensé deux nuits, j’ai laissé filer trois mèches. Merci bien. Tiens l’escabeau.', si('kiri.tamae', 'qui', ruse)],
        ['nao', 'Vous montez pour quoi faire ? Elles sont toutes allumées.'],
        ['kiri.tamae', 'Pour la tienne.'],
        ['nao', 'Vous ne savez pas qui je suis.', peine],
        ['kiri.tamae', 'Non. J’allume depuis longtemps pour quelqu’un que je ne connais pas. On prend le pli.', peine],
        ['nao', 'Et il est déjà venu ?', doute],
        ['kiri.tamae', 'Pas encore. J’ai de l’huile.'],
        ['kiri.tamae', 'Voilà. Celle-là est à toi. Elle fume et elle penche, elle est du genre à se faire remarquer.', joie],
      ],
      pick: [
        { text: '[Redresser la lanterne d’un doigt]', to: 'droite', do: { set: ['kiri.lampe', 'droite'] } },
        { text: 'Laissez-la fumer. On le verra de plus loin.', to: 'fume', do: { set: ['kiri.lampe', 'fume'] } },
      ],
    },
    droite: {
      say: [
        ['kiri.tamae', 'Elle va repencher.'],
        ['nao', 'On est pareils. On se tient droit quand il y a du monde.', joie],
      ],
      to: 'dessous',
    },
    fume: {
      say: [
        ['kiri.tamae', 'La fumée, c’est une mèche de plus par mois. Dis-le au trou, il a l’air honnête.', ruse],
        ['nao', 'Le trou paiera. Le trou a trois ryôs et un bouton.', joie],
      ],
      to: 'dessous',
    },
    dessous: {
      say: [
        ['nao', 'Je peux rester dessous ?', doute],
        ['kiri.tamae', 'Tant qu’elle brûle. Après aussi, mais tu ne verras plus rien.'],
        ['kiri.tamae', 'Bonsoir, toi.', loin('joie')],
        ['nao', '« Toi. » Tu as entendu ? Je prends.', pres('peine')],
      ],
    },
  } },

  'kiri.nao.phrase': { who: 'nao-kiri', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Tu ne marches plus.'],
        ['nao', 'Non. Ne le dis à personne.'],
        ['hero', 'À l’arrêt, tu ne dis que des bêtises.'],
        ['nao', 'C’est pour ça que je vais aller vite. Tu peux arrêter de regarder devant.', si('kiri.marche', 'devant', peur)],
        ['nao', 'C’est pour ça que je vais aller vite. Et il n’y a toujours pas de vent, je suis au courant.', si('kiri.marche', 'vent', peur)],
        ['nao', 'La lettre. Celle que l’homme aux gants a brûlée.'],
        ['hero', 'Il m’en reste quatre lignes.'],
        ['nao', 'Moi, je l’avais apprise par cœur. Je me la récitais tous les soirs, dans le hamac. Elle s’est usée par le milieu. Un matin il manquait une ligne, le lendemain il en manquait six.', peine],
        ['nao', 'Il m’en reste une. Celle-là, je ne l’ai pas lâchée.', doute],
        ['hero', 'Dis-la.', peur],
        ['nao', '« Cet enfant n’est pas orphelin. »', pres('peine')],
        ['hero', 'Redis-la.', ignore(peur)],
        ['nao', '« Cet enfant n’est pas orphelin. » Avec un point au bout, appuyé si fort qu’il traverse le papier. Quelqu’un en avait assez qu’on lui dise le contraire.', ignore(peine)],
        ['hero', 'À l’école, il y avait une case, sur la fiche. « Parents ». J’écrivais « néant ». Je m’appliquais. Je faisais un beau N.', ignore(peine)],
        ['nao', 'Je sais. Je copiais sur toi. Fumi m’a gardé une heure pour me présenter ses condoléances.', ignore(joie)],
        ['nao', 'Et le papier sentait la pluie. Pas la nôtre. Une pluie avec un fond de colle.', ignore(doute)],
        ['hero', 'Je sais.', sait(peine)],
        ['nao', 'Comment ça, tu sais ? J’ai oublié l’anniversaire de Mio pour faire de la place à cette phrase !', sait(colere)],
        ['hero', 'Je les ai vus. J’ai dormi dans ma chambre. Le lit est trop court.', sait(peine)],
        ['nao', 'Alors c’est toi qui me l’apprends.', sait(peine)],
        ['nao', 'Je suis le plus mauvais courrier du pays. Et la pluie, là-bas ? Sur le papier, elle sentait la colle.', sait(joie)],
        ['hero', 'Toute la ville sent la colle.', sait()],
        ['nao', 'Je le savais ! Je l’ai dit à tout le bord ! Personne ne m’a cru !', sait(joie)],
      ],
      to: 'depuis',
    },
    depuis: {
      say: [
        ['hero', 'Tu l’avais depuis quand, cette lettre ?', doute],
        ['nao', 'Depuis… Tu as vu cette lanterne ? Elle a la tête de Takeru. Là. Le menton.', ruse],
        ['hero', 'Nao.'],
        ['nao', 'Le même menton, je te dis.', peur],
      ],
      pick: [
        { text: 'Depuis quand, Nao ?', to: 'insiste', do: { set: ['kiri.lettre', 'insiste'] } },
        { text: 'C’est vrai. Le menton.', to: 'laisse', do: { set: ['kiri.lettre', 'laisse'] } },
      ],
    },
    insiste: {
      say: [
        ['nao', 'Je te le dirai en marchant. Avec beaucoup de quai devant.', peur],
        ['hero', 'C’est si long que ça ?'],
        ['nao', 'Non. C’est court. C’est pour ça.', peine],
      ],
      to: 'rentre',
    },
    laisse: {
      say: [
        ['nao', 'Tu vois. Merci.', peine],
        ['hero', 'De quoi ?'],
        ['nao', 'De regarder la lanterne.', doute],
      ],
      to: 'rentre',
    },
    rentre: {
      say: [
        ['nao', 'L’autre soir, pour Mio, tu m’as dit non tout de suite. J’ai eu mal jusqu’au matin. Depuis, je te crois sur tout le reste.', si('kiri.mio', 'vrai', peine)],
        ['nao', 'L’autre soir, tu m’as dit que mon bol était sur la table. J’ai sifflé pendant deux heures. Et après, j’ai repensé à la question que j’avais posée.', si('kiri.mio', 'doux', peine)],
        ['hero', 'Je n’ai pas su le dire.', si('kiri.mio', 'doux', peine)],
        ['hero', 'Rentre avec moi.', pres('peine')],
        ['nao', 'Kaede a dit complet.'],
        ['hero', 'Elle a une clé de trop, au mur. Elle les recompte tous les soirs, et elle tombe toujours sur treize.'],
        ['nao', 'Treize.', joie],
        ['nao', 'Je ne peux pas. Pas comme ça. Quand je suis monté dans cette barque, personne ne m’a demandé qui j’étais. Cuisine m’a demandé si j’avais mangé.', peine],
        ['nao', 'Ils se sont annoncés à cette ville, eux aussi. Un par un. Ils sont revenus un par un. Si je rentre, je rentre en dernier.', peine],
        ['hero', 'Alors on ramène tout le monde.'],
        ['nao', 'Tu dis ça comme si tu allais chercher du pain.', joie],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['nao', 'Et le jour où tu me rends la clochette, il est loin ?', si('kiri.nao', 'colere', doute)],
        ['hero', 'Après le coin de la rue.', si('kiri.nao', 'colere')],
        ['nao', 'Lequel ?', si('kiri.nao', 'colere', joie)],
        ['nao', 'Dans ta poche, elle fait un tout petit bruit, quand tu marches. Sur le quai, l’autre soir, je l’ai reconnue de loin.', si('kiri.nao', 'clochette', doute)],
        ['hero', 'Tu as cru que c’était la petite.', si('kiri.nao', 'clochette')],
        ['nao', 'J’ai fait semblant. J’ai eu trop peur de me retourner.', si('kiri.nao', 'clochette', peine)],
        ['nao', 'Je rentre par les planches. Écoute bien mes pieds.', doute],
        ['hero', 'Pourquoi ?'],
        ['nao', 'Pour une fois, tu vas m’entendre partir sans courir.', loin('peine')],
      ],
    },
  } },

  'kiri.compas.sonde': { who: 'kiri.compas', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.compas', 'Vingt-deux brasses de quai, onze planches pourries, un capitaine qui me lorgne depuis l’aube. Et toi, avec ta tête de quelqu’un à qui je vais demander quelque chose.'],
        ['hero', 'Vous allez me demander quelque chose ?'],
        ['kiri.compas', 'Jamais de la vie. J’ai navigué sans carte, sans port, et tout un hiver sans gouvernail. Je n’ai besoin de personne.', colere],
        ['kiri.compas', 'J’ai besoin d’un service.', doute],
        ['kiri.compas', 'L’autre soir, tu as dit que tu me croyais avant d’avoir vérifié. C’est de la navigation de merlan. Ça m’a tenu chaud trois nuits.', si('kiri.compas', 'croit', joie)],
        ['kiri.compas', 'L’autre soir, tu m’as demandé ce que je ferais si tout était faux. Tu sondes avant d’entrer au port. Il me faut quelqu’un comme ça.', si('kiri.compas', 'doute', joie)],
        ['kiri.compas', 'Et le courrier n’a pas fait une blague depuis deux jours. Cuisine s’inquiète. Moi, je dors enfin.', si('kiri.nao', 'colere', ruse)],
        ['kiri.compas', 'Et le courrier chante en lavant le pont. Faux. Je ne sais pas ce que tu lui as dit, mais retire-le.', si('kiri.nao', 'clochette', ruse)],
        ['kiri.compas', 'Tu as trouvé le saule, la grue, l’anguille et le navet. Alors trouve le reste. À qui ils manquent, les miens. Commence par Cuisine, c’est lui qui prend le plus de place.'],
        ['hero', 'Et vous ?'],
        ['kiri.compas', 'Commence par Cuisine.', doute],
      ],
      to: 'bottier',
    },
    bottier: {
      say: [
        ['hero', 'Vous êtes déjà descendue à terre, vous ?'],
        ['kiri.compas', 'La première fois. J’avais encore mon nom. Je suis entrée chez le bottier et je le lui ai dit.', peine],
        ['kiri.compas', 'Il a regardé mes pieds. Il a annoncé ma pointure sans mesurer, au quart près. Et il m’a demandé si j’étais de passage.', peine],
        ['kiri.compas', 'Depuis, il m’a envoyé une botte. Elle me va. Dessous, il a cloué un O. Ça ne me fait pas un nom, ça me fait un rond.', { ...doute, if: { done: 'kiri.bottes' } }],
        ['hero', 'Il y a peut-être une cloche là-dessous. J’en ai déjà fait taire une.', { ...doute, if: { bells: 1 } }],
        ['kiri.compas', 'Quelle cloche ? Il n’y en a jamais eu, ici. Tu vois quelqu’un se boucher les oreilles ?', { ...doute, if: { bells: 1 } }],
        ['kiri.compas', 'L’encre n’a pas tenu. J’ai signé cent cartes, il n’en reste pas une à moi. Alors cherche ce qui est cloué, gravé ou brûlé dans le bois.'],
      ],
      pick: [
        { text: 'Je commence par les bottes.', to: 'bottes', do: [{ set: ['kiri.service', 'bottes'] }, { start: 'kiri.noms' }] },
        { text: 'Demandez-le-moi vraiment.', to: 'plait', do: [{ set: ['kiri.service', 'plait'] }, { start: 'kiri.noms' }] },
        { text: 'Il me faut un peu de temps.', to: 'refus' },
      ],
    },
    bottes: { say: [['kiri.compas', 'Bien. Et regarde dessous. Tout le monde regarde dessus.', joie]] },
    plait: {
      say: [
        ['kiri.compas', 'Morue.', colere],
        ['kiri.compas', 'S’il te plaît.', pres('peur')],
        ['kiri.compas', 'Voilà. Le mât a bougé, je l’ai senti.', ruse],
      ],
    },
    refus: { say: [['kiri.compas', 'Prends-en. J’en ai de trop, moi, du temps.']] },
  } },

  'kiri.umeko.dix_neuf': { who: 'kiri.umeko', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.umeko', 'Au fond, on se tait !', loin('colère')],
        ['hero', 'Je n’ai rien dit.'],
        ['kiri.umeko', 'Pas vous. Lui, là, contre la fenêtre.', colere],
        ['hero', 'C’est un brouillard.'],
        ['kiri.umeko', 'C’est un redoublant.', colere],
        ['kiri.umeko', 'Les petits, je les appelle Coton, Buée, comme ça vient. Les grands, il faut qu’ils le méritent. Un grand brouillard porte le nom d’un premier de classe.', joie],
        ['hero', 'Et celui de l’aube ?'],
        ['kiri.umeko', 'Ah ! Otaké. Le meilleur. Il arrive avant moi, il s’assoit au premier rang, il ne déborde jamais.', joie],
        ['hero', 'Elle était première en quelle année ?'],
        ['kiri.umeko', 'Qui ça, elle ?', doute],
        ['kiri.umeko', 'Un instant. Le vieux cahier. Kanta, dix-huit. Sae, dix-huit et demi. Et là, regardez. Un blanc. Et en face du blanc, de ma main : dix-neuf.', peur],
        ['kiri.umeko', 'On ne met pas dix-neuf à un trou !', colere],
        ['hero', 'Sur votre mur, tout en haut, il y a un O.'],
        ['kiri.umeko', 'J’ai toujours cru que c’était un zéro. J’ai puni trois générations pour ce zéro.', doute],
        ['hero', 'Pourquoi pas vingt ?', ruse],
        ['kiri.umeko', 'Je ne sais plus. Je sais que j’étais vexée.', ruse],
        ['kiri.umeko', 'Tous les matins, j’ouvre la fenêtre et je crie ce nom-là. Je n’ai jamais demandé à qui il était.', pres('peine')],
      ],
      pick: [
        { text: 'À une dame qui compte en brasses. Elle est au quai neuf.', to: 'dire', do: { set: ['kiri.umeko', 'dire'] } },
        { text: '[Refermer le cahier doucement]', to: 'fermer', do: { set: ['kiri.umeko', 'fermer'] } },
      ],
    },
    dire: {
      say: [
        ['kiri.umeko', 'Au quai neuf ? Et pourquoi n’est-elle pas en classe ?', colere],
        ['kiri.umeko', 'Je vais mettre une chaise au premier rang. Le brouillard se poussera.', peine],
      ],
      to: 'fin',
    },
    fermer: { say: [['kiri.umeko', 'Merci. Je le rouvrirai demain, à l’aube, quand je crierai. Je veux voir si le blanc bouge.', peine]], to: 'fin' },
    fin: {
      say: [
        ['kiri.umeko', 'Vous, là-haut, sur le toit ! Je vous vois ! Descendez tout de suite !', loin('colère')],
        ['hero', 'Il descend.'],
        ['kiri.umeko', 'Bien sûr qu’il descend. C’est l’heure du calcul.', joie],
      ],
    },
  } },

  'kiri.mankichi.soupe': { who: 'kiri.mankichi', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.mankichi', 'Il paraît qu’un rideau sert la meilleure soupe de la ville ! J’ai fait la queue derrière mes propres clients ! Sans doubler !', si('epreuve.kiri.noms', 3, joie)],
        ['kiri.mankichi', 'C’est ici, la soupe qui a débordé jusque chez Oshima ? Elle dit que sa hanche glisse mieux !', si('epreuve.kiri.noms', 1, ruse)],
        ['kiri.mankichi', 'La moitié de ma halle pleure dans son bol ! La dame au turbot a réclamé son argent, et après, elle a réclamé la marmite !', joie],
        ['hero', 'C’est chaud.'],
        ['kiri.mankichi', 'C’est la soupe de', doute],
        ['hero', 'De qui ?'],
        ['kiri.mankichi', '(Attends. Elle arrive.)', doute],
        ['kiri.mankichi', '(Il y a une table. Il y a un banc. Il y a Suzu qui rit et qui me donne un coup de pied dessous. Et au bout du banc, ça s’arrête.)', peine],
        ['kiri.mankichi', '(J’y suis allé, à ton quai neuf. J’ai vu un gros bonhomme éplucher un radis. Je suis rentré chez moi en courant.)', { ...peur, if: { all: [{ is: ['kiri.mankichi', 'dit'] }, { not: { done: 'kiri.poisson' } }] } }],
        ['kiri.mankichi', '(Depuis que tu as regardé avec moi, je ne vends plus rien avant midi. Je regarde le bout de la halle.)', si('kiri.mankichi', 'regarde', peine)],
        ['kiri.mankichi', 'Il y a qui, derrière ce rideau ?', colere],
        ['kiri.cuisine', 'Personne !', peur],
        ['kiri.mankichi', '(Il est large, pour personne.)', { ...doute, if: { not: { done: 'kiri.poisson' } } }],
        ['kiri.mankichi', '(Je connais cette largeur. Elle m’a passé le laurier.)', { ...doute, if: { done: 'kiri.poisson' } }],
        ['hero', 'Dites-lui « plus fort ».'],
        ['kiri.cuisine', 'Pardon ?', doute],
        ['hero', 'Deux mots. Les bras croisés.'],
        ['kiri.cuisine', 'Plus fort, Murmure.', peine],
      ],
      to: 'voix',
    },
    voix: {
      say: [
        ['kiri.mankichi', '(C’est cette voix-là.)', pres('peur')],
        ['kiri.mankichi', '(C’est celle qui manque au-dessus des bras. Et je ne sais pas qui vous êtes. Je cherche, je vous jure. Je vous demande pardon.)', { mood: 'peine', if: { not: { done: 'kiri.poisson' } } }],
        ['kiri.mankichi', '(C’est celle qui manque au-dessus des bras. J’ai mangé à votre table, et je ne sais toujours pas qui vous êtes. Je cherche, je vous jure. Je vous demande pardon.)', { mood: 'peine', if: { done: 'kiri.poisson' } }],
        ['kiri.cuisine', 'Ce n’est pas grave. Mange, ça refroidit.', peine],
        ['kiri.mankichi', 'Rouget, six ! Rouget, deux pour six ! Prenez-les ! Prenez tout, je n’y vois plus rien !', loin('peine')],
      ],
    },
  } },
  'kiri.cuisine.rideau': { who: 'kiri.cuisine', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.cuisine', 'Il regarde encore ?', peur],
      ],
      pick: [
        { text: 'Il a fini son bol.', to: 'bol', do: { set: ['kiri.soupe', 'bol'] } },
        { text: 'Il vend le rouget deux pour six.', to: 'rouget', do: { set: ['kiri.soupe', 'rouget'] } },
      ],
    },
    bol: {
      say: [
        ['kiri.cuisine', 'Jusqu’au fond ?', doute],
        ['hero', 'Il a passé le pain.'],
        ['kiri.cuisine', 'Il a passé le pain.', pres('peine')],
      ],
      to: 'suzu',
    },
    rouget: {
      say: [
        ['kiri.cuisine', 'Deux pour six ! Mais il va se ruiner, cet âne ! Arrête-le !', colere],
        ['hero', 'Il n’y voit plus rien.'],
        ['kiri.cuisine', 'Le jour de mon mariage aussi, il a bradé le rouget.', pres('peine')],
      ],
      to: 'suzu',
    },
    suzu: {
      say: [
        ['hero', 'Suzu a gardé l’alliance. Elle raconte à tout le monde qu’elle l’a trouvée dans un poisson.'],
        ['kiri.cuisine', 'Mais c’est vrai ! C’est moi qui l’avais mise dedans ! C’était ma demande !', joie],
        ['hero', 'Et qu’est-ce qu’elle a répondu ?'],
        ['kiri.cuisine', 'Elle a failli l’avaler. Elle a toussé longtemps. J’ai pris ça pour un oui.', peine],
      ],
    },
  } },

  'kiri.compas.carte': { who: 'kiri.compas', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.compas', 'Qui a dessiné ça ?', colere],
        ['hero', 'C’est la carte du chenal. Pour les élèves.'],
        ['kiri.compas', 'C’est un massacre. Là, il y a une roche, à deux brasses sous la vague. Je le sais, je l’ai trouvée avec ma coque. Donne-moi cette craie.', colere],
        ['kiri.compas', 'Il y a une chaise vide au premier rang. La maîtresse regarde la chaise, et puis elle me regarde. J’ai failli m’asseoir.', si('kiri.umeko', 'dire', peur)],
        ['kiri.compas', 'La maîtresse est à la fenêtre, avec un cahier serré contre elle. Elle me fixe comme un phare. J’ai envie de lui montrer mes ongles.', si('kiri.umeko', 'fermer', peur)],
        ['hero', 'Et cette encoche, là-haut ? Avec un O à côté ?'],
        ['kiri.compas', 'Là, je trichais. J’étais sur la pointe des pieds, avec du papier plié dans les chaussures.', joie],
        ['kiri.compas', 'Pourquoi tu me regardes comme ça ?', doute],
      ],
      pick: [{ text: 'Otaké.', to: 'nom' }],
    },
    nom: {
      say: [
        ['kiri.compas', 'Attends. J’avais le vent dans l’oreille.', pres('peur')],
        ['kiri.compas', 'Moins vite.', peur],
        ['hero', 'Otaké.'],
        ['kiri.compas', 'C’est court. Dix ans que je le cherche, j’attendais au moins quatre syllabes.', doute],
        ['hero', 'Il y en a trois.'],
        ['kiri.compas', 'O. Ta. Ké.', peine],
        ['kiri.compas', 'Morue ! C’est vrai !', joie],
        ['kiri.compas', 'Mon père le criait depuis la jetée, pour la soupe. Avec le vent, il n’arrivait que la fin. Toute mon enfance, j’ai couru pour « ké ».', joie],
        ['kiri.compas', 'C’est la première fois que je l’entends en entier.', pres('peine')],
        ['hero', 'Il y a un brouillard qui le porte. Celui de l’aube. La maîtresse l’appelle tous les matins par la fenêtre.'],
        ['kiri.compas', 'De quelle épaisseur ?', doute],
        ['hero', 'Il ne déborde jamais. Il est à l’heure.'],
        ['kiri.compas', 'Bon. J’ai eu peur que ce soit un crachin.', joie],
        ['kiri.compas', 'Un nom, ça se pompe matin et soir, comme une cale. Sinon il coule. À bord, je n’ai pas envie qu’on me regarde pomper.', doute],
      ],
      pick: [
        { text: 'Je le dirai avec vous. Matin et soir.', to: 'promis', do: { set: ['kiri.otake', 'promis'] } },
        { text: 'Annoncez-vous. Une fois. Tout bas.', to: 'dit', do: { set: ['kiri.otake', 'dit'] } },
      ],
    },
    promis: { say: [['kiri.compas', 'Pas trop fort. Il est tout neuf.', joie]], to: 'fin' },
    dit: {
      say: [
        ['kiri.compas', 'Ici Otaké.', peur],
        ['kiri.compas', 'Je passe à bâbord.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kiri.compas', 'Et Cuisine ?'],
        ['hero', 'Un G. Sous ses bottes, et brûlé dans le manche d’une louche.'],
        ['kiri.compas', 'Un G. C’est déjà large. Je le lui donne ce soir, après le service. Avant, il le mettrait dans la soupe.', joie],
        ['kiri.compas', 'Merci. Celui-là, tu remarqueras que tu n’as pas eu à me l’arracher.', si('kiri.service', 'plait', ruse)],
        ['kiri.compas', 'Merci. Note l’heure, ça ne se reproduira pas avant l’hiver.', si('kiri.service', 'bottes', ruse)],
        ['kiri.compas', 'Tiens. La brosse. Cette fois, je n’ai pas besoin d’une excuse pour être venue.', peine],
        ['kiri.compas', 'Et maintenant, qui cogne sur le mât de l’école depuis tout à l’heure ?', loin('colère')],
      ],
      do: { give: 'kiri-brosse' },
    },
  } },

  'kiri.mat.voile': { who: 'kiri.voile', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.voile', 'Quatre-vingt-dix-neuf ! Celui-là non plus ne rend jamais les coups ! C’est très vexant !', loin('joie')],
        ['kiri.compas', 'Tu devais garder le bord.', colere],
        ['kiri.voile', 'Nous le gardions ! Depuis les toits ! Vous marchez si lentement que nous avons eu le temps de goûter !', joie],
        ['kiri.voile', 'Toi, tu as une tête à rendre les coups. Prends la place du mât ! Nous tapons de la main gauche, c’est la seule qui écoute !', ruse],
      ],
    },
  } },
  'kiri.mat.voile.battue': { who: 'kiri.voile', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.voile', 'Aïe ! À droite ! Personne ne tape jamais à droite !', colere],
        ['hero', 'C’était grand ouvert.'],
        ['kiri.voile', 'Oui. Normalement, il y a quelqu’un.', pres('peine')],
      ],
    },
  } },
  'kiri.mat.voile.gagne': { who: 'kiri.voile', start: 'a', nodes: {
    a: { say: [['kiri.voile', 'Le mât tient mieux que toi ! Debout ! Et ne regarde pas notre main, elle fait l’intéressante ! Regarde le trou à côté !', joie]] },
  } },
  'kiri.voile.droite': { who: 'kiri.voile', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.voile', 'Mets-toi là. Non, à droite. Plus près. Plus près ! Nous ne mordons pas, nous avons déjà goûté !', joie],
        ['kiri.voile', 'Voilà. Et maintenant, râle un peu.', doute],
        ['hero', 'Pourquoi ?'],
        ['kiri.voile', 'Nous ne savons pas. Il manque quelqu’un qui râle.', doute],
        ['kiri.compas', 'Je peux râler, moi.', ruse],
        ['kiri.voile', 'Vous, c’est trop bas ! Il faut que ça râle à hauteur d’oreille !', joie],
      ],
      pick: [{ text: 'Il fait froid, j’ai faim, et ce mât est de travers.', to: 'encore' }],
    },
    encore: {
      say: [
        ['kiri.voile', 'Encore.', peine],
        ['hero', 'Et tu tapes trop fort. Et tu ne regardes jamais où je suis.'],
        ['kiri.voile', 'Là. Là, nous tenons debout.', pres('joie')],
        ['hero', 'Qui se tenait là ?'],
        ['kiri.voile', 'Compas a souri à une carte ! Une carte fausse ! Qu’est-ce que tu lui as fait ?', si('kiri.otake', 'promis', joie)],
        ['kiri.voile', 'Compas a dit un mot toute seule, là-bas, devant la carte ! Un petit ! Après, elle a regardé si la craie avait entendu !', si('kiri.otake', 'dit', joie)],
        ['hero', 'Qui se tenait à ta droite ?'],
        ['kiri.voile', 'Nous mettons toujours deux bols. Nous mangeons le deuxième. Cuisine a dû le remarquer, il le remplit moins.', peine],
        ['kiri.voile', 'Le soir, nous sifflons trois notes, et nous laissons la fin en l’air. Si un jour, n’importe où, quelqu’un l’attrape, tu cours et tu nous réveilles !', doute],
        ['hero', 'Et je lui dis quoi, à ce quelqu’un ?'],
        ['kiri.voile', 'Rien ! Tu cours !', loin('joie')],
        ['kiri.voile', 'Mais pas tout de suite. Reste encore une minute à droite. Il y a du vent, de ce côté-là.', peine],
      ],
      do: { set: 'kiri.voile' },
    },
  } },

  'kiri.mat.tsugumi': { who: 'kiri.tsugumi', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.tsugumi', 'Quatre-vingt-dix-neuf ! Et il ne rend jamais les coups ! C’est très vexant pour nous ! Pour moi !', loin('joie')],
        ['kiri.compas', 'Tu devais garder le bord.', colere],
        ['kiri.tsugumi', 'Je le gardais ! Depuis les toits ! Je, je, je ! Ça prend toute la bouche, ce mot-là !', joie],
        ['kiri.tsugumi', 'Toi, prends la place du mât. J’ai un nom presque neuf et personne sur qui l’essayer.', ruse],
      ],
    },
  } },
  'kiri.mat.tsugumi.battue': { who: 'kiri.tsugumi', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.tsugumi', 'À droite ! Évidemment, à droite !', colere],
        ['hero', 'Je connais quelqu’un qui s’ouvre toujours à gauche.'],
        ['kiri.tsugumi', 'Moi aussi.', pres('peine')],
      ],
    },
  } },
  'kiri.mat.tsugumi.gagne': { who: 'kiri.tsugumi', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.tsugumi', 'Debout ! Elle, elle se relève toujours ! C’est insupportable !', joie],
        ['kiri.tsugumi', 'Elle. Tu as vu ? J’ai dit « elle ».', pres('peine')],
      ],
    },
  } },
  'kiri.tsugumi.phrases': { who: 'kiri.tsugumi', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.tsugumi', 'Mets-toi à droite. Oui, je sais. C’est une habitude, je la soigne.', ruse],
        ['kiri.tsugumi', 'La nuit où mon nom est revenu, j’ai réveillé tout le bord. J’ai serré la main à chacun. Compas m’a mise de corvée.', joie],
        ['kiri.compas', 'Il était trois heures.', epuise],
        ['kiri.tsugumi', 'Oh, ça va ! Je vous ai vue, tout à l’heure, sourire à une carte fausse !', si('kiri.otake', 'promis', joie)],
        ['kiri.tsugumi', 'Oh, ça va ! Je vous ai entendue, tout à l’heure, dire un petit mot toute seule à la carte !', si('kiri.otake', 'dit', joie)],
        ['hero', 'Je sais qui l’a dit, ton nom, là-haut.'],
        ['kiri.tsugumi', 'Chut !', peur],
        ['kiri.tsugumi', 'Ne me dis pas si elle va bien. Ne me dis pas si elle râle encore. Si tu me le dis, j’y vais ce soir, pieds nus, et je n’ai rien préparé.', peur],
        ['hero', 'Préparé quoi ?'],
        ['kiri.tsugumi', 'La phrase ! On ne rentre pas au bout de dix ans sans une phrase ! J’en ai onze. Elles sont toutes nulles.', doute],
      ],
      pick: [{ text: 'Dis-m’en une.', to: 'une' }],
    },
    une: {
      say: [
        ['kiri.tsugumi', '« Salut, c’est nous. »', doute],
        ['hero', 'Elle est bien.'],
        ['kiri.tsugumi', 'C’est la pire. Il y a « nous » dedans.', pres('peine')],
        ['kiri.compas', 'Essaie « ici », et ton nom derrière.'],
        ['kiri.tsugumi', 'Tout seul ? Comme ça ? Sans rien autour ?', peur],
        ['kiri.compas', 'Ça fait froid une minute. Après, ça tient.', peine],
        ['kiri.tsugumi', 'Depuis quand vous savez ça, vous ?', doute],
        ['kiri.compas', 'Ne pose pas de questions à quelqu’un qui tient une craie.', ruse],
        ['kiri.tsugumi', 'Ça m’en fait douze. Reste là. Une minute, à droite. Je m’entraîne, et après je te rends.', joie],
      ],
      do: { set: 'kiri.voile' },
    },
  } },
}

const taille = { at: port('school', -6, 3, 'Mur de l’école'), name: 'Mur des tailles', note: 'Une encoche au couteau par élève. La plus haute est beaucoup trop haute. À côté, un O, gravé à bout de bras.' }
const louche = { at: port('fish', -7, -4, 'Étal de Mankichi'), name: 'Louche de Mankichi', note: 'Bien trop longue pour lui, il se cogne avec. Un G est brûlé dans le manche. Mankichi dit qu’elle était dans son étal avant lui.' }

// Le soir ou la nuit : une attente du matin ne se montre que dans ce cas.
const tard = { hour: [1, 2] }
export const quests = {
  'kiri.brume': {
    kind: 'main', rank: 'C', title: 'Ici, quelqu’un', hook: 'Sur l’avenue, une voix énorme te demande ton nom, ton côté et deux ryôs.', if: { flag: 'feuille.routes' }, from: { who: 'kiri.osen', talk: 'kiri.osen.verbalise' },
    steps: [
      {
        kind: 'find', goal: 'Examine les trois coins de rue où l’on a entendu la voix sans nom.', do: { give: 'kiri-piece' },
        spots: [
          { at: port('center', -90, 3.7, 'Coin des tonneaux'), name: 'Traces de pieds nus', note: 'Immenses, les orteils écartés. Elles font le tour de chaque flaque, comme chez quelqu’un qui vient de laver.' },
          { at: port('center', -50, 0, 'Panier de l’avenue'), name: 'Panier de petits pains', note: 'Un pain en moins, une pièce en plus. Elle brille comme au premier jour. Aucun marchand n’en veut plus.' },
          { at: port('shrine', -7, 3, 'Ruelle des lanternes'), name: 'Plaque de rue', note: 'La buée a gardé une main ouverte, posée longtemps. On ne touche pas un mur comme ça. On touche une joue comme ça.' },
        ],
      },
      { kind: 'talk', who: 'kiri.tamae', talk: 'kiri.tamae.escabeau', goal: 'Demande à Tamae, l’allumeuse de lanternes, qui passe la nuit.' },
      { kind: 'trial', game: 'filature', at: port('fish', -8, 0, 'Allée du marché', { r: 5 }), goal: 'Suis à l’oreille un géant qui se croit discret.', with: { suspect: 'kiri.cuisine', twist: 'brume' } },
      { kind: 'talk', who: 'kiri.orin', talk: 'kiri.orin.farine', goal: 'Il s’est arrêté devant la boulangerie, et il est reparti. Demande à Orin si elle le connaît.' },
      { kind: 'go', at: port('crane', 0, 0, 'Quai neuf', { r: 5 }), goal: 'Suis l’odeur de soupe jusqu’au quai neuf.' },
      { kind: 'talk', who: 'kiri.gennai', talk: 'kiri.gennai.passerelle', goal: 'Mei interroge le capitaine du quai neuf. Demande-lui qui est à bord du navire sans plaque.' },
    ],
    reward: [{ xp: 130 }, { money: 35 }],
  },
  'kiri.quai': {
    kind: 'main', rank: 'C', title: 'Le quai numéro neuf', hook: 'Une enfant pieds nus est assise du mauvais côté de la passerelle. Elle vend des passages.', if: { done: 'kiri.brume' }, from: { who: 'kiri.mousse', talk: 'kiri.mousse.mots' },
    steps: [
      { kind: 'wait', hour: 0, if: tard, at: port('crane', -1, 0, 'Quai neuf', { r: 5 }), goal: 'À cette heure, même la marmite dort. Attends le jour au quai neuf.' },
      { kind: 'trial', game: 'stealth', at: port('crane', -9, 0, 'Bas de la passerelle', { r: 5 }), goal: 'Grimpe à bord pendant que le capitaine se frotte les mains.' },
      { kind: 'talk', who: 'kiri.compas', at: port('crane', -10.4, -1, 'Tour de la marmite'), talk: 'kiri.compas.preuves', goal: 'Assieds-toi près de la marmite, avec la navigatrice et le cuisinier.' },
      {
        kind: 'find', goal: 'Vérifie en ville les quatre preuves de l’équipage.',
        spots: [
          { at: port('center', -95, -3.7, 'Bas de l’avenue'), name: 'Souche de saule', note: 'Trois brasses de tour, tout juste. Il penchait à gauche en montant, à droite en descendant. La mousse a presque refermé la coupe.' },
          { at: port('center', -106, 3.7, 'Tonnellerie'), name: 'Enseigne à la tortue', note: 'Une écaille de peinture verte se soulève. Dessous, une grue bleue. Elle n’a qu’un œil et il te fixe avec soulagement.' },
          { at: port('fish', -9, -0.5, 'Étal d’Oshima'), name: 'Prix de l’anguille', note: 'L’ardoise dit neuf. Derrière l’ardoise, gravé au couteau, le bois dit quatre. Oshima affirme que ce sont les vers.' },
          { at: port('fish', 13, -6, 'Mur de la halle'), name: 'Prénom dans un navet', note: 'Suzu. Le navet est un cœur, à bien y regarder. Dessous, plus petit, de la même main : « pardon Mankichi ».' },
        ],
      },
      { kind: 'talk', who: 'kiri.mankichi', talk: 'kiri.mankichi.murmure', goal: 'Trouve celui qui crie le plus fort au marché et salue-le comme on t’a dit.' },
      { kind: 'wait', hour: 1, at: port('crane', -1, 0, 'Quai neuf', { r: 5 }), goal: 'Tout était juste. Retourne au quai neuf et attends le crépuscule.' },
      { kind: 'talk', who: 'kiri.nao-dos', talk: 'kiri.nao.dos', goal: 'Quelqu’un se tient au bout du quai, de dos. Approche.' },
      { kind: 'talk', who: 'nao-kiri', talk: 'kiri.nao.tete', at: port('crane', -8, 3.4, 'Bout du quai neuf', { yaw: 3.28 }), goal: 'Il s’est retourné. Regarde-le.' },
      { kind: 'wait', hour: 0, if: tard, at: port('crane', -1, 0, 'Quai neuf', { r: 5 }), goal: 'Nao parle de tout, sauf de ça. Laisse-lui la nuit, attends le matin au quai.' },
    ],
    reward: [{ xp: 150 }, { money: 40 }, { bond: ['nao', 2] }],
  },
  'kiri.courrier': {
    kind: 'main', rank: 'B', title: 'Complet', hook: 'Nao a répété toute la nuit ce qu’il va te dire. Il a déjà tout oublié sauf la fin.', if: { done: 'kiri.quai' }, from: { who: 'nao-kiri', talk: 'kiri.nao.chaussettes' },
    steps: [
      {
        kind: 'walk', who: 'nao-kiri', to: port('crane', 0, 108, 'Bout des chantiers', { r: 5 }), goal: 'Longe les quais avec Nao et regarde devant toi.',
        lines: [
          ['nao', 'La nuit des cloches, je suis sorti une heure. Une. J’avais laissé la lampe allumée.'],
          ['hero', 'Pour aller où ?'],
          ['nao', 'Vérifier quelque chose. C’est à la fin, ça. Laisse-moi faire dans l’ordre, j’ai répété.', doute],
          ['nao', 'Quand je suis revenu, Genjirô m’a demandé mon nom. Poliment, avec la lance baissée.', doute],
          ['hero', 'Genjirô. Poliment.'],
          ['nao', 'J’ai cru qu’il avait de la fièvre. J’ai dit : le roi des grenouilles. Il a demandé comment ça s’écrivait.', joie],
          ['nao', 'Au relais, Kaede comptait ses clés. Elle a levé les yeux et elle a dit : désolée, c’est complet.', peine],
          ['nao', 'Gentiment. Elle m’a même proposé un parapluie. Kaede ! Elle m’a jeté un seau, une fois, pour moins que ça.', peine],
          ['nao', 'Et Mio balayait la cour, à cette heure-là. Elle m’a regardé bien en face. Elle a dit : bonsoir, monsieur.', peine],
          ['hero', 'Nao.'],
          ['nao', 'Regarde devant.', peine],
          ['nao', 'J’ai dit : bonsoir, mademoiselle. Et j’ai fait le tour par derrière. Le monsieur savait quelle marche grinçait.', peine],
        ],
      },
      { kind: 'talk', who: 'nao-kiri', at: port('crane', 0, 108, 'Bout des chantiers'), talk: 'kiri.nao.dormir', goal: 'Nao s’est arrêté de marcher. Demande-lui la suite.' },
      { kind: 'wait', hour: 2, at: port('center', -107, 0, 'Bas de l’avenue', { r: 5 }), goal: 'Attends la nuit au bas de l’avenue avec Nao.' },
      { kind: 'trial', game: 'escort', at: port('center', -99, 0, 'Bas de l’avenue', { r: 5 }), goal: 'Fais traverser la ville à Nao, qui s’annonce à tous les coins de rue.' },
      {
        kind: 'find', goal: 'Écoute ce que la ville répond quand Nao dit son nom.',
        spots: [
          { at: port('center', -65, -1, 'Estrade d’Osen'), name: 'Estrade d’Osen', note: 'Il s’annonce. Osen se penche dans la brume : « Ici Osen ! Il y a un courant d’air ! » Elle remonte son col. Nao aussi.' },
          { at: port('center', -44, 1, 'Fenêtre éclairée'), name: 'Fenêtre éclairée', note: 'Il s’annonce. Une dame lève le nez, retient son bonnet et ferme le volet. Nao dit pardon au volet.' },
          { at: port('shrine', -10, 2, 'Puits du quartier haut'), name: 'Puits', note: 'L’écho rend toujours tout. Il rend « ici ». Il rend « je passe à gauche ». Nao se penche et recommence quatre fois.' },
        ],
      },
      { kind: 'talk', who: 'kiri.tamae', talk: 'kiri.tamae.lampe', goal: 'Une lanterne bouge dans la brume. Emmène Nao voir Tamae.' },
      { kind: 'talk', who: 'nao-kiri', at: port('shrine', -5, -2, 'Sous la lanterne'), talk: 'kiri.nao.phrase', leave: true, goal: 'Nao s’est arrêté sous sa lanterne. Va le rejoindre.' },
      { kind: 'wait', hour: 0, if: tard, at: port('shrine', -5, -2, 'Sous la lanterne', { r: 5 }), goal: 'Reste jusqu’au matin sous la lanterne de Nao. Elle fume, mais elle tient.' },
    ],
    reward: [{ xp: 170 }, { money: 45 }, { bond: ['nao', 2] }],
  },
  'kiri.noms': {
    kind: 'main', rank: 'B', title: 'Rendre un nom', hook: 'Compas n’a besoin de personne. Elle t’attend depuis l’aube pour te le dire.', if: { done: 'kiri.courrier' }, from: { who: 'kiri.compas', talk: 'kiri.compas.sonde' },
    steps: [
      { kind: 'wait', hour: 0, if: tard, at: port('crane', -1, 0, 'Quai neuf', { r: 5 }), goal: 'Dans le noir, on ne lit pas le bois. Attends le jour au quai neuf.' },
      {
        kind: 'find', if: { not: { done: 'kiri.bottes' } }, goal: 'Cherche ce qui est cloué, gravé ou brûlé dans le bois.',
        spots: [
          { at: port('forge', -1, -4.2, 'Étagère de Tasuké'), name: 'Vingt-cinq paires de bottes', note: 'Jamais portées, graissées de ce matin. Sous la plus fine, des têtes de clous dessinent un O. Sous la plus large, un G.' },
          taille, louche,
        ],
      },
      {
        kind: 'find', if: { done: 'kiri.bottes' }, goal: 'Cherche ce qui est cloué, gravé ou brûlé dans le bois.',
        spots: [
          { at: port('forge', -1, -4.2, 'Étagère de Tasuké'), name: 'Étagère vide', note: 'Les clous ont marqué la planche. Une initiale par place. Un O, étroit, bien droit. Un G, qui déborde chez les voisins.' },
          taille, louche,
        ],
      },
      { kind: 'talk', who: 'kiri.umeko', talk: 'kiri.umeko.dix_neuf', goal: 'Montre le O du mur à Uméko, la maîtresse d’école.' },
      {
        kind: 'trial', game: 'banquet', at: port('fish', -8, 1, 'Rideau du marché', { r: 5 }), goal: 'Cuisine sert la halle, caché derrière un rideau. Aide-le.',
        with: {
          cook: 'kiri.cuisine',
          guests: [
            'Je vends du turbot depuis l’aube. Ce que vous voulez, sauf du turbot. Il me regarde encore.',
            'J’ai ouvert douze douzaines d’huîtres et deux doigts. Un bol qui se tient d’une main.',
            'Une soupe chaude. Mais pas au point que ça se remarque.',
            'Celle de ma grand-mère. En moins salée, et sans les reproches.',
            'Ici Osen, je ne veux surtout pas qu’on sache que j’ai faim ! Sans gingembre ! Je ne l’ai pas dit !',
          ],
        },
      },
      { kind: 'talk', who: 'kiri.mankichi', talk: 'kiri.mankichi.soupe', goal: 'Mankichi fait la queue avec son bol. Sers-le toi-même.' },
      { kind: 'talk', who: 'kiri.cuisine', talk: 'kiri.cuisine.rideau', at: port('fish', -8, 1, 'Derrière le rideau'), goal: 'Le rideau tremble encore. Va voir qui est derrière.' },
      {
        kind: 'walk', who: 'kiri.compas', to: port('school', -5, 1, 'Cour de l’école', { r: 5 }), goal: 'Va chercher Compas au quai neuf et emmène-la à l’école.',
        lines: [
          ['kiri.compas', 'Je marche à ta gauche. Si Gennai se retourne, je suis ta grand-mère.', ruse],
          ['hero', 'Vous avez une plume de mouette dans le chignon.'],
          ['kiri.compas', 'Alors ta grand-mère est de la côte.'],
          ['kiri.compas', 'Ici Compas, je passe à bâbord !'],
          ['hero', 'Personne n’a répondu.'],
          ['kiri.compas', 'Si. Une dame a ramassé son chien.', peine],
          ['kiri.compas', 'Ce pont est quatre brasses trop à l’ouest. Ils l’ont déplacé sans me demander.', colere],
          ['kiri.compas', 'À bord, au bout de trente pas, on salue le mât et on revient. Ici, ça continue. C’est très mal rangé.', doute],
          ['kiri.compas', 'Et rien ne bouge. Comment vous faites, pour marcher sur quelque chose qui ne vous répond pas ?', epuise],
          ['kiri.compas', 'La dernière fois que je suis descendue, j’avais préparé une phrase pour ma voisine. J’avais même préparé sa réponse.', peine],
          ['hero', 'Et qu’est-ce qu’elle a répondu ?'],
          ['kiri.compas', '« Vous cherchez quelqu’un ? » J’ai dit : une brosse. Il fallait bien que je sois venue pour quelque chose.', peine],
          ['kiri.compas', 'Elle m’en a vendu une. Elle est encore dans son papier.'],
          ['kiri.compas', 'Ça sent la craie. La craie et la soupe au chou. Ne va pas si vite.', peur],
          ['hero', 'C’est vous qui allez vite.'],
        ],
      },
      { kind: 'talk', who: 'kiri.compas', at: port('school', -6, 1.5, 'Carte du chenal'), talk: 'kiri.compas.carte', leave: true, goal: 'Compas s’est arrêtée devant la carte de l’école. Rejoins-la.' },
      { kind: 'fight', if: { not: 'cloche.kumo' }, foe: 'kiri.mat', at: port('school', -12, -1, 'Mât de l’école', { r: 5 }), goal: 'Prends la place du mât devant la gauchère du bord.' },
      { kind: 'fight', if: { flag: 'cloche.kumo' }, foe: 'kiri.mat.tsugumi', at: port('school', -12, -1, 'Mât de l’école', { r: 5 }), goal: 'Prends la place du mât devant Tsugumi.' },
      { kind: 'talk', if: { not: 'cloche.kumo' }, who: 'kiri.voile', at: port('school', -12, -1, 'Mât de l’école'), talk: 'kiri.voile.droite', goal: 'La gauchère veut que tu te mettes à sa droite. Vas-y.' },
      { kind: 'talk', if: { flag: 'cloche.kumo' }, who: 'kiri.tsugumi', at: port('school', -12, -1, 'Mât de l’école'), talk: 'kiri.tsugumi.phrases', goal: 'Tsugumi veut que tu te mettes à sa droite. Vas-y.' },
    ],
    reward: [{ xp: 190 }, { money: 50 }, { bond: ['kiri.compas', 2] }],
  },
}

export const items = {
  'kiri-piece': { name: 'Pièce retirée', kind: 'key', text: 'Les marchands la refusent. Quelqu’un en a une poche pleine et tient à payer juste.' },
  'kiri-pain': { name: 'Petit pain d’Orin', kind: 'key', text: 'Dernier de la fournée. Beaucoup trop de sel. Orin l’avait mis de côté sous un torchon, sans se l’expliquer.' },
  'kiri-brosse': { name: 'Brosse sous papier', kind: 'gear', slot: 'charme', stats: { vie: 8, garde: 2 }, text: 'Achetée pour ne pas être venue pour rien. Elle n’a jamais brossé personne. Le papier est usé aux plis.' },
}

export const foes = {
  'kiri.mat': { name: 'La Voile', school: 'voltige', level: 6, person: 'kiri.voile', intro: 'kiri.mat.voile', win: 'kiri.mat.voile.battue', lose: 'kiri.mat.voile.gagne', fate: 'tombe sur les fesses et regarde à sa droite' },
  'kiri.mat.tsugumi': { name: 'Tsugumi', school: 'voltige', level: 6, person: 'kiri.tsugumi', intro: 'kiri.mat.tsugumi', win: 'kiri.mat.tsugumi.battue', lose: 'kiri.mat.tsugumi.gagne', fate: 'tombe sur les fesses et regarde à sa droite' },
}
