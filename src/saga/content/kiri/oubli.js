// La fin « porter », au port de brume : chacun se souvient de tout et de tous, sauf du héros, qui n'a rien oublié.
// Une scène par personne, avant toute autre ambiance. Ce qui reste : un clou, une voix, un pouls, une place dans la soupe.
import { rue } from '../kumo/voix.js'

export const porter = { is: ['coeur.fin', 'porter'] }
const joie = { mood: 'joie' }, peine = { mood: 'peine' }, doute = { mood: 'doute' }, peur = { mood: 'peur' }, ruse = { mood: 'ruse' }, colere = { mood: 'colère' }
const pres = (mood) => ({ mood, shot: 'close' })
const si = (cond, plus) => ({ if: cond, ...plus })
const est = (fait, valeur) => ({ is: ['kiri.' + fait, valeur] })
const fait = (quete) => ({ done: 'kiri.' + quete }), pas = (quete) => ({ not: { done: 'kiri.' + quete } })
const mikan = { flag: 'kiri.mikan' }
const mot = (valeur) => est('mousse.mot', valeur)
const sansMot = { not: { any: [mot('escalier'), mot('voisin'), mot('grenier')] } }

export const talks = {
  ...rue('kiri.oubli.nao', 'nao', [
    [
      ['nao', 'Ici Nao, et'],
      ['nao', 'Tiens. Ça s’arrête là. J’ai dû attraper la toux de Tamae.', doute],
      ['hero', 'Ça se soigne ?', peine],
      ['nao', 'Elle, il lui a fallu beaucoup d’huile. Moi, je n’ai pas la patience. Je crie « et compagnie ».', joie],
      ['nao', 'Tu tintes. Refais voir ? Elle rate son deuxième coup. J’en avais une qui faisait exactement la même faute.', si({ item: 'clochette-nao' }, doute)],
      ['hero', 'Je la nettoie tous les soirs. Avec ma manche.', si({ item: 'clochette-nao' }, peine)],
      ['nao', 'C’est dégoûtant.', si({ item: 'clochette-nao' }, joie)],
      ['nao', 'Tu fais quoi, là, maintenant ? Marche avec moi jusqu’au coin. Je voudrais vérifier un truc.', ruse],
      ['nao', 'Ici Nao, et toi.', pres('doute')],
      ['nao', 'Voilà. Ça tombe juste.', joie],
    ],
  ]),
  ...rue('kiri.oubli.eikichi', 'kiri.eikichi', [
    [
      ['kiri.eikichi', 'Nous sommes deux, à la maison. Ce matin, j’ai sorti trois tasses. La troisième, sans sucre. Je ne sais pas qui boit ça.', doute],
      ['hero', 'Quelqu’un qui fait semblant d’aimer.', ruse],
      ['kiri.eikichi', 'J’ai sucré.', joie],
      ['kiri.eikichi', 'Un soir, j’étais assis dans l’eau, en bas de l’escalier. Quelqu’un s’est assis à côté, tout habillé. Trois respirations. J’ai noté l’heure. Pour le nom, j’ai laissé un blanc.', si(est('eau', 'assis'), peine)],
      ['kiri.eikichi', 'Un soir, j’étais assis dans l’eau, et on m’a dit : « Levez-vous. Elle est à un escalier d’ici. » J’ai noté la phrase. Devant, pour le nom, j’ai laissé un blanc.', si(est('eau', 'leve'), peine)],
      ['kiri.eikichi', 'J’avais vingt-six blancs dans mon registre, et je les ai tous rendus. Celui-là, je ne sais pas à quelle porte le porter.', pres('peine')],
      ['hero', 'Mettez un point au bout. Que ça ne coule pas.', peine],
      ['kiri.eikichi', 'Tamae me le dit tout le temps. J’oublie mes points.', joie],
      ['kiri.eikichi', 'Entrez, je vous prie. C’est la tasse du milieu.', joie],
    ],
  ]),
  ...rue('kiri.oubli.osen', 'kiri.osen', [
    [
      ['kiri.osen', 'On s’annonce ! Nom ! Côté ! Et du volume !', colere],
      ['hero', 'Ici {nom}, je passe à gauche !', joie],
      ['kiri.osen', 'Cette voix !', peur],
      ['kiri.osen', 'J’ai tout le port dans les oreilles ! Je reconnais le poissonnier quand il éternue ! Et celle-là, je l’ai, et il n’y a personne autour !', doute],
      ['kiri.osen', 'Le jour des vingt-cinq noms, il y en avait une deuxième, sous la mienne. On me dit que c’était l’écho. Un écho, ça ne reprend pas son souffle.', si({ all: [fait('debarquer'), est('cri', 'ensemble')] }, pres('peine'))],
      ['kiri.osen', 'Le jour des vingt-cinq noms, il y en a un qui ne sortait pas. On m’a soufflé : « Il vous fait une grimace. » J’ai ri, et j’ai crié. Qui souffle, à une crieuse ? Qui ose ?', si({ all: [fait('debarquer'), est('cri', 'grimace')] }, pres('peine'))],
      ['hero', 'Quelqu’un qui tenait à vous entendre.', si(fait('debarquer'), peine)],
      ['kiri.osen', '{nom} ! C’est joli ! Ça porte loin, avec du vent derrière ! Je te garde pour demain matin, juste avant les huîtres !', joie],
      ['kiri.osen', '(Un conseil, entre nous. Tu as annoncé à gauche. Tu es à droite.)', ruse],
      ['hero', 'Tout le marché vient de se retourner.', joie],
    ],
  ]),
  ...rue('kiri.oubli.tamae', 'kiri.tamae', [
    [
      ['kiri.tamae', 'Tenez-moi l’escabeau, vous. Le pied gauche danse.'],
      ['kiri.tamae', 'Vous avez mis le genou contre le deuxième barreau. Personne ne pense au genou.', doute],
      ['kiri.tamae', 'Celle-là, c’est la lanterne du petit du relais. Elle repenche. Il y a une trace de doigt dans la suie, à l’endroit où on l’a redressée. Ce n’est pas le mien.', si(est('lampe', 'droite'), doute)],
      ['kiri.tamae', 'Celle-là, c’est la lanterne du petit du relais. Elle fume. On m’a dit de la laisser faire, qu’on le verrait de plus loin. Je ne sais plus qui. C’était bien vu.', si(est('lampe', 'fume'), doute)],
      ['kiri.tamae', 'Et il m’en reste une. J’ai compté les portes, j’ai compté Eikichi. Elle ne va à personne, et ce matin je me suis surprise à en changer la mèche.', peine],
      ['hero', 'Vous pourriez l’éteindre.', peine],
      ['kiri.tamae', 'J’ai allumé longtemps pour quelqu’un que je ne connaissais pas. On prend le pli.', peine],
      ['hero', 'Elle est où ?'],
      ['kiri.tamae', 'Tu es dessous. Ne bouge pas, tu as bonne mine.', pres('joie')],
    ],
  ]),
  ...rue('kiri.oubli.gennai', 'kiri.gennai', [
    [
      ['kiri.gennai', 'Nom. Côté.'],
      ['hero', '{nom}. À droite. Inspection des pavés.', ruse],
      ['kiri.gennai', 'Ce motif n’existe pas. Je l’ai inventé moi-même, une fois, pour laisser passer quelqu’un.', doute],
      ['hero', 'Qui ça ?', peine],
      ['kiri.gennai', 'Le registre dit : « personne ». C’est mon écriture. J’ai appris à me méfier de ce mot-là.', peine],
      ['kiri.gennai', 'Certaines nuits, elles tournent encore. J’arrive à trente-quatre, et quelqu’un compte trente-cinq à ma place. Alors j’arrête. Je me réveille au sec.', si(est('tours', 'compte'), pres('peine'))],
      ['kiri.gennai', 'Certaines nuits, elles tournent encore. Et puis on me prend les poignets, sans serrer. Alors j’arrête. Je me réveille au sec.', si(est('tours', 'mains'), pres('peine'))],
      ['hero', 'Les pavés sont en ordre, capitaine.'],
      ['kiri.gennai', 'Il y en a un qui bouge, devant la guérite.', doute],
      ['kiri.gennai', 'Repassez demain. Pour le pavé.', joie],
    ],
  ]),
  ...rue('kiri.oubli.compas', 'kiri.compas', [
    [
      ['kiri.compas', 'Les gens du port s’arrêtent à trois brasses. Les miens viennent à une. Toi, tu t’arrêtes à deux, pile. Qui t’a appris ça ?', doute],
      ['hero', 'À deux, on me donne un seau.', joie],
      ['kiri.compas', 'Par les arêtes du hareng.', peur],
      ['kiri.compas', 'Quelqu’un avait promis de dire mon nom avec moi, matin et soir. Je le dis. Après, je laisse un temps, comme quand on passe une corde. Personne ne prend le bout.', si(est('otake', 'promis'), peine)],
      ['kiri.compas', 'La première fois que j’ai dit mon nom tout haut, il y avait quelqu’un en face. Je me rappelle le vent, la marée, la distance. Je connais tout de ce jour-là, sauf la tête.', si(est('otake', 'dit'), peine)],
      ['hero', 'Otaké.', pres('peine')],
      ['kiri.compas', 'Bien tendu. Pas trop fort.', joie],
      ['kiri.compas', 'Tiens, ton seau. Les poissons d’abord, le pont après. Et ne fais pas cette tête, morue, on dirait que je t’offre des fleurs.', ruse],
    ],
  ]),
  ...rue('kiri.oubli.cuisine', 'kiri.cuisine', [
    [
      ['kiri.cuisine', 'Ne t’inquiète pas. C’est les radis.', peine],
      ['hero', 'Ils ont une petite racine toute seule.', peine],
      ['kiri.cuisine', 'Toi aussi, tu la regardes ?', joie],
      ['kiri.cuisine', 'Le soir du rideau, au marché, je cuisinais et quelqu’un portait les bols. Je n’ai vu que les mains. Pas une goutte à côté. Je mets encore deux tabliers au clou.', si({ is: ['epreuve.kiri.noms', 3] }, peine)],
      ['kiri.cuisine', 'Le soir du rideau, au marché, je cuisinais et quelqu’un portait les bols. Je n’ai vu que les mains. Et l’éponge. Je mets encore deux tabliers au clou.', si({ not: { is: ['epreuve.kiri.noms', 3] } }, peine)],
      ['kiri.cuisine', 'Goûte. Il manque quelque chose. J’ai mis le citron.', doute],
      ['hero', 'Elle est trop salée.', joie],
      ['kiri.cuisine', 'Ah !', joie],
      ['kiri.cuisine', 'Reviens me le dire demain. Même si c’est faux.', pres('peine')],
    ],
  ]),
  ...rue('kiri.oubli.mousse', 'kiri.mousse', [
    [
      ['kiri.mousse', 'Ici Mikan ! C’est un fruit, et c’est moi !', si(mikan, joie)],
      ['kiri.mousse', 'Moi, c’est Mousse. En attendant mieux.', si({ not: mikan }, ruse)],
      ['kiri.mousse', 'Et toi, ton nom, on te l’a donné quand ? Dès le début ? Direct ?', doute],
      ['hero', 'Direct. Ces jours-ci, il ne sert plus beaucoup.', peine],
      ['kiri.mousse', 'Faut l’écrire en débordant. Si on l’efface, il reste les bords. C’est moi qui ai trouvé le truc.', ruse],
      ['kiri.mousse', 'J’ai un cahier, pour les mots de la terre. À côté, je mets qui me l’a donné. En face de « voisin », il y a un trou. Très propre.', si(mot('voisin'), doute)],
      ['hero', 'Un voisin, c’est quelqu’un qu’on n’a pas choisi.', si(mot('voisin'), peine)],
      ['kiri.mousse', 'J’ai un cahier, pour les mots de la terre. À côté, je mets qui me l’a donné. En face d’« escalier », il y a un trou. Très propre.', si(mot('escalier'), doute)],
      ['hero', 'C’est une échelle qui a peur.', si(mot('escalier'), joie)],
      ['kiri.mousse', 'J’ai un cahier, pour les mots de la terre. À côté, je mets qui me l’a donné. En face de « grenier », il y a un trou. Très propre.', si(mot('grenier'), doute)],
      ['hero', 'C’est là qu’on met ce qu’on ne veut ni garder ni jeter.', si(mot('grenier'), peine)],
      ['kiri.mousse', 'J’ai un cahier, pour les mots de la terre. À côté, je mets qui me l’a donné. Il me reste une ligne. Donne un mot.', si(sansMot, joie)],
      ['hero', 'Bonjour.', si(sansMot, peine)],
      ['kiri.mousse', 'Je l’ai déjà. Mais celui-là, on peut l’avoir plusieurs fois.', si(sansMot, ruse)],
      ['kiri.mousse', 'Bon. Je te mets dans le trou. Bouge pas, il faut que je tire la langue pour écrire.', si({ not: sansMot }, joie)],
      ['kiri.mousse', 'Voilà. Je t’ai mis deux lettres dans la marge. Bon courage à celui qui efface.', pres('ruse')],
    ],
  ]),
  ...rue('kiri.oubli.tsugumi', 'kiri.tsugumi', [
    [
      ['kiri.tsugumi', 'Mon sac est prêt. Il l’est depuis longtemps. À force de m’asseoir dessus, il a pris ma forme.', ruse],
      ['hero', 'Là-haut, elle sort deux bols tous les matins.', peine],
      ['kiri.tsugumi', 'Qui t’a dit ça ?', peur],
      ['hero', 'Je porte le courrier. On voit les tables.'],
      ['kiri.tsugumi', 'Et le deuxième, il est de quel côté ?', doute],
      ['hero', 'À gauche.', pres('peine')],
      ['kiri.tsugumi', 'Demain. Je monte demain.', peine],
      ['kiri.tsugumi', 'Ne souris pas, je le dis à tout le monde. Mais toi, ça m’embête de te mentir. C’est nouveau, et on ne se connaît même pas.', doute],
    ],
  ]),
  ...rue('kiri.oubli.kansuke', 'kiri.kansuke', [
    [
      ['kiri.kansuke', 'On ne passe pas. C’est écrit. Et maintenant, je sais que c’est écrit.', joie],
      ['hero', 'Il fait doux, non, pour la saison ?', ruse],
      ['kiri.kansuke', 'Ça, c’est ce que je disais, moi, quand on me tendait un papier.', doute],
      ['kiri.kansuke', 'Celui du treuil, quelqu’un me l’a lu à voix haute. Jusqu’au bout. J’ai gardé la voix. Quand je lis tout seul, le soir, c’est elle qui lit.', si(est('kansuke', 'lu'), pres('peine'))],
      ['kiri.kansuke', 'Celui du treuil, quelqu’un m’a dit qu’il était long et ennuyeux. C’était pour m’épargner. J’ai appris à lire à cause de cette personne. Je lui dirais bien merci. Et : pas deux fois.', si(est('kansuke', 'tu'), peine)],
      ['hero', 'Pas deux fois.', si(est('kansuke', 'tu'), peine)],
      ['hero', 'Et elle lit bien ?', si(est('kansuke', 'lu'), peine)],
      ['kiri.kansuke', 'Elle bute sur les mêmes mots que moi. C’est gentil de sa part.', si(est('kansuke', 'lu'), joie)],
      ['kiri.kansuke', 'Allez, passe. C’est écrit aussi, en plus petit. Je l’ai ajouté.', ruse],
    ],
  ]),
  ...rue('kiri.oubli.mankichi', 'kiri.mankichi', [
    [
      ['kiri.mankichi', 'Maquereau, deux ! Cabillaud, quatre !', joie],
      ['hero', '(Vous dormez mieux ?)', peine],
      ['kiri.mankichi', '(Neuf heures. Comment vous savez que je dormais mal ?)', pres('peur')],
      ['hero', '(Vous me l’avez dit. Entre le maquereau et les crevettes.)', ruse],
      ['kiri.mankichi', '(C’est bien là que je le range.)', doute],
      ['kiri.mankichi', 'Crevettes, trois la poignée !', joie],
      ['kiri.mankichi', '(Un jour, on m’a dit qu’il était vivant. Je sais le jour, je sais l’heure, je sais le prix du bar. Je ne sais plus qui me l’a dit.)', si(est('mankichi', 'dit'), peine)],
      ['kiri.mankichi', '(Un jour, quelqu’un a regardé le bout de la halle avec moi. Sans rien dire et sans rien acheter. Je cherche encore qui c’était.)', si(est('mankichi', 'regarde'), peine)],
      ['kiri.mankichi', 'Sardines ! Six pour le prix de… Non ! Offertes ! À la personne du milieu ! Qu’on ne me demande pas pourquoi !', colere],
      ['kiri.mankichi', '(Il y en a sept.)', joie],
    ],
  ]),
  ...rue('kiri.oubli.orin', 'kiri.orin', [
    [
      ['kiri.orin', 'Un pain rond, bien cuit mais pas trop, ça fera deux, et vous alliez dire…', joie],
      ['kiri.orin', 'Vous alliez dire…', doute],
      ['kiri.orin', 'Rien. Rien ne vient. Ça ne m’arrive jamais.', pres('peur')],
      ['hero', 'Que ça sent bon.', peine],
      ['kiri.orin', 'Bon ! Voilà ! C’était là, sur le bout de votre langue, et moi je cherchais sur la mienne !', joie],
      ['kiri.orin', 'J’ai fait des encoches, dans la planche, comme ma mère. Une par habitué. Il y en a une toute fraîche. Je la vois, je l’ai creusée, et je ne sais pas qui a faim dedans.', doute],
      ['hero', 'Quelqu’un qui revient.', peine],
      ['kiri.orin', 'Alors je vous sers dessus. Vous me direz si c’est votre taille.', joie],
    ],
  ]),
  ...rue('kiri.oubli.nobue', 'kiri.nobue', [
    [
      ['kiri.nobue', 'Hier soir, j’ai fait une longue, une courte. Et quelqu’un m’a répondu, depuis la rampe. Une courte, une longue.', joie],
      ['hero', '« Tant mieux. »'],
      ['kiri.nobue', 'Chut ! Ça ne se dit pas en plein jour !', peur],
      ['kiri.nobue', 'Cette réponse, elle n’est dans aucun manuel. Je l’ai inventée toute seule, une nuit, et je ne l’ai confiée qu’à…', doute],
      ['kiri.nobue', 'Je l’ai confiée à quelqu’un. Forcément. On n’invente pas une réponse pour la garder.', pres('peine')],
      ['hero', 'C’était peut-être un marin qui fermait sa lanterne.', ruse],
      ['kiri.nobue', 'C’est exactement ce que je me dis pour m’endormir ! Mot pour mot !', joie],
      ['kiri.nobue', 'Ce soir, je ferai trois longues. Ça ne veut rien dire du tout. On verra bien qui répond.', ruse],
    ],
  ]),
  ...rue('kiri.oubli.tasuke', 'kiri.tasuke', [
    [
      ['kiri.tasuke', 'Bord intérieur usé. Tu reviens souvent sur tes pas.'],
      ['kiri.tasuke', 'Ce clou, au talon, c’est un des miens. Tête plate, deux coups, un peu de travers.', doute],
      ['hero', 'Il tient toujours.', joie],
      ['kiri.tasuke', 'Je ne cloue pas les pieds d’un inconnu. Donc je te connais. Par en dessous.', doute],
      ['hero', 'C’est déjà un bout.', peine],
      ['kiri.tasuke', 'Attends. Je monte.'],
      ['kiri.tasuke', 'Genoux. Ceinture. Un bouton qui n’est pas d’origine. Menton.', doute],
      ['kiri.tasuke', 'Ah. Il y a des yeux. Eux aussi, ils reviennent sur leurs pas.', pres('peine')],
      ['kiri.tasuke', 'Je redescends. Je te mets un deuxième clou. Comme ça, demain, j’aurai deux raisons.', joie],
    ],
  ]),
  ...rue('kiri.oubli.ofuji', 'kiri.ofuji', [
    [
      ['kiri.ofuji', 'Ne bouge pas j’ai sept épingles et une seule patience et cet ourlet est de moi.', colere],
      ['kiri.ofuji', 'Et pourquoi tu lèves le bras je n’ai pas encore dit de lever le bras.', doute],
      ['hero', 'J’ai pris de l’avance.', ruse],
      ['kiri.ofuji', 'L’ourlet est de moi et le fil est de moi et la personne dedans je ne la connais pas et je n’ai jamais cousu pour un courant d’air.', peine],
      ['hero', 'Vous respirez, des fois ?', joie],
      ['kiri.ofuji', 'Quand je suis tranquille.', doute],
      ['kiri.ofuji', 'Voilà. J’ai respiré.', pres('joie')],
      ['kiri.ofuji', 'Ne va pas le raconter j’ai une réputation et l’autre bras s’il te plaît.', ruse],
    ],
  ]),
  ...rue('kiri.oubli.ichibei', 'kiri.ichibei', [
    [
      ['kiri.ichibei', 'Nihei va encore dire que je ne connais pas… Si ! Je connais ! Non. Je ne te connais pas.', doute],
      ['hero', 'Il allait dire qu’il va pleuvoir.', ruse],
      ['kiri.ichibei', 'Il est insupportable ! Et toi, comment tu sais ce qu’il allait dire ? C’est moi qui sais ce qu’il va dire !', colere],
      ['kiri.ichibei', 'Entre nos deux barques, il y a un nœud. Très laid. Ce n’est pas le mien, il jure que ce n’est pas le sien. On ne l’a jamais défait, pour ne pas se fâcher avec celui qui l’a fait.', si({ all: [fait('freres'), est('freres.fin', 'noeud')] }, pres('peine'))],
      ['kiri.ichibei', 'Un jour, on nous a dit en face ce qu’on ne se disait plus. En trois phrases. Neuf ans de travail, fichus par terre ! On cherche le coupable pour lui payer à boire.', si({ all: [fait('freres'), est('freres.fin', 'dire')] }, pres('peine'))],
      ['kiri.ichibei', 'Quelqu’un devrait lui porter un mot de ma part. Quelqu’un avec des jambes. Tu en as. Non. On ne confie pas une dispute de famille à la première personne venue.', si(pas('freres'), pres('peine'))],
      ['hero', 'Il pleut.', peine],
      ['kiri.ichibei', 'Il va être content. Monte, tu vas prendre l’eau.', joie],
    ],
  ]),
  ...rue('kiri.oubli.nihei', 'kiri.nihei', [
    [
      ['kiri.nihei', 'Oui, Ichibei. Je vois bien qu’il y a quelqu’un.', doute],
      ['hero', 'Il n’est pas là.', ruse],
      ['kiri.nihei', 'Il l’a dit hier. « Il y avait quelqu’un avec nous, et on l’a perdu en route. » J’y ai réfléchi toute la nuit.', doute],
      ['hero', 'Et vous répondez quoi ?', peine],
      ['kiri.nihei', 'Que je n’ai rien entendu tomber.', pres('peine')],
      ['kiri.nihei', 'Alors ça doit être encore à bord. Assieds-toi. Pas sur le banc de droite, il est pris par mon frère. Il n’est pas là, mais il est très susceptible.', joie],
    ],
  ]),
  ...rue('kiri.oubli.umeko', 'kiri.umeko', [
    [
      ['kiri.umeko', 'Silence, Coton ! Nous avons de la visite.', colere],
      ['kiri.umeko', 'Vous venez de contourner Buée. Personne ne contourne Buée. Personne ne la voit.', pres('doute')],
      ['hero', 'Elle boude, quand on marche dedans.', joie],
      ['kiri.umeko', 'Première leçon : un brouillard n’a aucune mémoire. Je l’enseigne depuis toujours.', doute],
      ['kiri.umeko', 'Et la voilà qui vous suit comme un chiot. Je vais avoir l’air de quoi, moi, demain matin ?', peine],
      ['hero', 'Elle doit se moucher.', ruse],
      ['kiri.umeko', 'C’est mon appréciation. Elle est réservée à mes élèves.', doute],
      ['kiri.umeko', 'Troisième rang, près du poêle. Et on lève le doigt.', joie],
    ],
  ]),
  ...rue('kiri.oubli.oshima', 'kiri.oshima', [
    [
      ['kiri.oshima', 'Oshima, quatre-vingt-deux ans, hanche gauche. Et toi ?'],
      ['hero', '{nom}, seize ans, épaule droite.', joie],
      ['kiri.oshima', 'Elle annonce quoi, ton épaule ?', ruse],
      ['hero', 'Le courrier.'],
      ['kiri.oshima', 'La mienne tire pour la pluie, les percepteurs et les gens que je ne connais pas. Tu es là depuis un moment, et elle ne dit rien.', doute],
      ['hero', 'Vous cherchez votre chemin, ou vous me faites la cour ?', ruse],
      ['kiri.oshima', 'Oh ! Qu’elle est bonne ! Je te la vole. Je la ressortirai comme si elle était de moi.', joie],
      ['hero', 'Elle vous ira très bien.', pres('peine')],
    ],
  ]),
  ...rue('kiri.oubli.rino', 'rino', [
    [
      ['rino', 'Ton poignet. Je prends le pouls de tout le quai. C’est plus rapide que de leur demander s’ils vont bien.', ruse],
      ['rino', 'Soixante-huit. Non, soixante-quinze. Il monte. Il monte quand je parle.', doute],
      ['hero', 'C’est l’escalier.', peine],
      ['rino', 'Il n’y a pas d’escalier.', doute],
      ['rino', 'Au port, j’ai compris une chose. Je tiens une main, il faut que quelqu’un tienne l’autre. Le reste, c’est de la tisane. Et toi, ton autre main ?', peine],
      ['hero', 'Elle porte le sac.'],
      ['rino', 'Pose le sac.', pres('peine')],
      ['rino', 'Bon. Je prends les deux. Je n’ai plus de main pour écrire, alors c’est toi qui comptes.', joie],
    ],
  ]),
}
