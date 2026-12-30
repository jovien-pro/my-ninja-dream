// Le port de brume, seconde moitié : la chaîne, celui qui rame, la grande marée, la passerelle.
const port = (ward, ahead, side, name, more) => ({ site: 'kiri', ward, ahead, side, name, ...more })
const joie = { mood: 'joie' }, peine = { mood: 'peine' }, doute = { mood: 'doute' }, peur = { mood: 'peur' }, ruse = { mood: 'ruse' }, colere = { mood: 'colère' }, epuise = { mood: 'épuisé' }
const pres = (mood) => ({ mood, shot: 'close' }), loin = (mood) => ({ mood, shot: 'wide' })
const si = (fait, valeur, extra) => ({ ...extra, if: { is: [fait, valeur] } })
const quai = { is: ['kiri.choix', 'quai'] }, large = { is: ['kiri.choix', 'large'] }
const m = 'kiri.mousse', c = 'kiri.compas', k = 'kiri.kansuke', g = 'kiri.gennai', t = 'kiri.tamae', p = 'passeur', e = 'kiri.eikichi', n = 'kiri.nobue', o = 'kiri.osen', cu = 'kiri.cuisine', mk = 'kiri.mankichi'

export const talks = {
  // Qui a levé la chaîne ?
  'kiri.mousse.rainure': { who: m, start: 'a', nodes: {
    a: {
      say: [
        [m, 'Donne ta main. Non, l’autre. Celle qui a le droit d’être mouillée.', ruse],
        ['hero', 'Elles ont toutes les deux le droit.'],
        [m, 'Tu as de la chance. Là, sous l’eau, contre la coque. Suis avec le doigt.'],
        ['hero', 'Une rainure.'],
        [m, 'Elle fait tout l’avant. Comme si on avait mis une ceinture au navire et qu’on avait serré.', doute],
        [m, 'Compas dit que c’est l’âge. J’ai un âge, moi aussi. Je n’ai pas de rayure.', ruse],
        [m, 'Cuisine a dit : va voir dans la réserve si j’y suis. J’y suis allée. Il n’y était pas.', joie],
        ['hero', 'Et tu as cherché toute seule.'],
        [m, 'Je cherche ce qui rentre dedans. Pas une corde. Pas un rocher. J’ai essayé le chat, il n’est pas d’accord.', joie],
      ],
      to: 'bras',
    },
    bras: {
      say: [
        [m, 'Hier, j’ai suivi le mur, du côté de l’école. Au bout il y a une porte, et devant la porte, un monsieur. C’est écrit au-dessus de lui : Défense d’Entrer.'],
        ['hero', 'Ce n’est pas son nom.', ruse],
        [m, 'Ah bon ? J’ai dit : bonjour, Défense. Il a été très gentil.', joie],
        [m, 'Derrière lui il y a une grille, et derrière la grille, une chaîne. J’ai passé le bras. Un maillon, c’est du coude au bout des doigts.', doute],
        [m, 'La rayure aussi, c’est du coude au bout des doigts.', peur],
        [m, 'C’est le même bras.', pres('peur')],
        ['hero', 'Tu l’as dit à Compas ?'],
        [m, 'J’ai dit : j’ai vu une chaîne. Elle a posé ses outils. Elle a dit « grondin ».'],
        ['hero', 'C’est un poisson.'],
        [m, 'Elle jure avec tous les autres. Celui-là, elle ne l’a sorti qu’une fois, pour Hachi.', peine],
        ['hero', 'Qui est-ce ?', { if: { not: { done: 'kiri.bottes' } } }],
        [m, 'Il est passé par-dessus bord quand j’avais sept ans. Le soir, on lui dit bonne nuit quand même. Cuisine laisse un trou, après, pour la réponse.', { if: { not: { done: 'kiri.bottes' } }, mood: 'peine' }],
      ],
      pick: [
        { text: 'Je lui demande. Et toi, je te raconte tout.', to: 'tout', do: [{ set: ['kiri.promesse', 'tout'] }, { start: 'kiri.chaine' }] },
        { text: 'Je lui demande. Toi, laisse cette grille tranquille.', to: 'grille', do: [{ set: ['kiri.promesse', 'grille'] }, { start: 'kiri.chaine' }] },
        { text: 'Je repasse.', to: 'refus' },
      ],
    },
    tout: {
      say: [
        [m, 'Tout ? Même si c’est moche ?', doute],
        ['hero', 'Même.'],
        [m, 'Alors avec des mots courts. Les longs, les gens se cachent derrière.', peine],
      ],
      to: 'fin',
    },
    grille: {
      say: [
        [m, 'Elle est très tranquille, la grille. C’est moi qui bouge.', ruse],
        ['hero', 'Mousse.', { if: { not: 'kiri.mikan' } }],
        ['hero', 'Mikan.', { if: { flag: 'kiri.mikan' } }],
        [m, 'J’y passerai juste un bras. Le petit.', joie],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        [m, 'Demande-lui quand elle a les mains prises. Sinon elle regarde la mer, et c’est fichu pour la journée.'],
        [m, 'Et si elle redit « grondin », ne la laisse pas avec.', doute],
      ],
    },
    refus: { say: [[m, '« Je repasse. » Celui-là, je l’ai dans ma collection. Ça veut dire non, avec des chaussures.', ruse]] },
  } },

  'kiri.compas.retour': { who: c, start: 'a', nodes: {
    a: {
      say: [
        [c, 'Le pied sur ma corde. Le tien, oui. Appuie.', colere],
        ['hero', 'Vous mesurez quoi ?'],
        [c, 'Rien. J’occupe mes mains. Si je les laisse, elles font des nœuds, et après il faut couper.'],
        ['hero', 'Il y a une rainure sous la coque.'],
        [c, 'Un rocher.'],
        ['hero', 'Elle fait le tour de l’avant.'],
        [c, 'Un rocher rond.', ruse],
        ['hero', 'Avec des maillons.'],
        [c, 'Grondin.', peine],
        [c, 'C’est la petite. Elle a mesuré avec son bras, hein ? Elle mesure tout avec son bras. Il a poussé de deux pouces cette année, ça me fausse les cartes.', peine],
      ],
      to: 'epave',
    },
    epave: {
      say: [
        ['hero', 'L’équipage est au courant ?'],
        [c, 'J’avais la barre. Eux, ils écopaient, le nez dans les seaux. J’ai crié : une épave, en travers de la passe. Ils m’ont crue. On croit toujours la barre.', doute],
      ],
      pick: [
        { text: 'Et vous leur mentez depuis ce temps-là ?', to: 'reproche', do: { set: ['kiri.corde', 'reproche'] } },
        { text: '[Ramasser l’autre bout de la corde et le tendre]', to: 'corde', do: { set: ['kiri.corde', 'tendue'] } },
      ],
    },
    reproche: {
      say: [
        [c, 'Vingt-quatre personnes qui regardent les lampes de ce port tous les soirs, et qui disent « chez nous ». Vas-y. Dis-leur, toi. Je te tiens la lanterne.', colere],
        ['hero', 'Je leur aurais dit la vérité.'],
        [c, 'Alors tu n’as jamais tenu une barre, maquereau.', peine],
      ],
      to: 'recit',
    },
    corde: {
      say: [
        [c, 'Tiens. Tu tends bien. Hachi tendait comme ça, un peu trop haut. Je ne le lui ai jamais dit.', joie],
        [c, 'Reste. C’est plus facile quand il y a quelque chose de droit.', peine],
      ],
      to: 'recit',
    },
    recit: {
      say: [
        [c, 'On est partis à vingt-cinq, contre l’ordre. Sur la côte d’en face, des gens attendaient sur les cailloux. On en a chargé quatorze. Des ennemis hauts comme ça.'],
        [c, 'Et un panier de linge. Une femme me l’a passé par-dessus bord, et elle est repartie chercher le deuxième, avec la mer qui montait.', peine],
        [c, 'On a attendu ce qu’on a pu. Au large, le linge a éternué.', peine],
        ['hero', 'Mousse.', { if: { not: 'kiri.mikan' }, mood: 'peine' }],
        ['hero', 'Mikan.', { if: { flag: 'kiri.mikan' }, mood: 'peine' }],
        [c, 'Tous les ans, à la même date, elle me demande ce qu’il y avait dans le deuxième panier. Je dis : des draps.', doute],
        [c, 'Vingt-cinq, quatorze, et le linge. Quarante. Je tenais le compte, c’est moi qui réponds du compte.'],
      ],
      to: 'chaine',
    },
    chaine: {
      say: [
        ['hero', 'Et au retour ?'],
        [c, 'Six brasses de creux. Je voyais le phare. Je me disais : dans une heure, je dors dans un lit qui ne bouge pas.', joie],
        [c, 'On s’est annoncés. On nous apprend ça avant de marcher. J’ai crié : « Ici Otaké, je rentre à droite. »'],
        [c, 'Et la chaîne est sortie de l’eau. Juste devant. Elle dégoulinait. Elle montait doucement, comme quelqu’un qui se lève de table.', loin('peur')],
        ['hero', 'Quelqu’un tournait le treuil.'],
        [c, 'À une encablure, on voit bien les visages. Un jeune. Des gants. Il avait la figure trempée.', doute],
        ['hero', 'Il pleurait ?'],
        [c, 'Il pleuvait. Je me suis dit : il pleut.', pres('peine')],
      ],
      to: 'qui',
    },
    qui: {
      say: [
        ['hero', 'Vous savez qui c’était ?'],
        [c, 'Non. Tous les jours, sur ce quai, il passe des hommes qui ont l’âge d’avoir été jeunes. Je regarde leurs chapeaux.', doute],
        ['hero', 'Et les quatorze ?'],
        [c, 'Posés au printemps, trois criques plus haut, chez une tante. Elle les a comptés deux fois. Quatorze. Elle a dit : il n’en manque pas, vous êtes sûre ?', peine],
        [c, 'Le linge, personne ne l’a réclamé. J’ai attendu deux marées. J’aurais pu attendre la troisième.', peine],
        [c, 'Le treuil est du côté de l’école. Derrière un brave garçon qui fait peur aux mouettes.'],
        [c, 'Quand tu sauras, c’est à moi d’abord. Pas à Cuisine. Il est tendre, mais il a des couteaux.', ruse],
        [c, 'Rends-moi ma corde. Regarde-moi ça. Trop haut.', si('kiri.corde', 'tendue', peine)],
        [c, 'Et enlève ton pied. Tu appuies comme quelqu’un qui a raison.', si('kiri.corde', 'reproche', doute)],
      ],
    },
  } },

  'kiri.kansuke.defense': { who: k, start: 'a', nodes: {
    a: {
      say: [
        [k, 'Halte !', loin('colère')],
        ['hero', 'Je viens voir le treuil.'],
        [k, 'Halte. J’avais prévu une phrase, après « halte ». Je la prépare depuis mon premier jour. Attends.', doute],
        ['hero', 'Prenez votre temps.'],
        [k, 'C’est que personne n’a jamais demandé à entrer. Jamais. Une petite m’a dit bonjour, hier. Elle s’est trompée de nom, je n’ai pas osé.', joie],
        [k, 'Voilà. « Nul ne touche au treuil, et que celui qui avance… » C’était beaucoup plus long dans ma tête.', colere],
        ['hero', 'Le papier, au-dessus de la porte. Il dit quoi ?'],
        [k, 'C’est l’ordre.'],
        ['hero', 'Oui. Il dit quoi ?'],
        [k, 'Il dit… Belle lumière, hein, pour se battre ? On commence.', pres('peur')],
      ],
    },
  } },
  'kiri.kansuke.assis': { who: k, start: 'a', assis: { [k]: 'sol' }, nodes: {
    a: {
      say: [
        [k, 'Attends, ne m’aide pas. Je regarde la porte d’en bas.', epuise],
        [k, 'Depuis le temps que je la garde, je ne l’avais jamais vue assis. Elle est grande, dis donc.', joie],
        [k, 'Tiens. On a graissé les gonds.', doute],
        ['hero', 'Ce n’est pas vous ?'],
        [k, 'On m’a dit de ne toucher à rien. Je suis très fort pour ne toucher à rien.', peur],
        [k, 'Entre. Je dirai que c’était le vent. Un vent avec des sandales.', joie],
      ],
    },
  } },
  'kiri.kansuke.releve': { who: k, start: 'a', nodes: {
    a: {
      say: [
        [k, 'Pardon ! Je t’ai fait mal ? Pose-toi sur la pancarte, elle est propre.', peur],
        [k, 'J’ai demandé au capitaine, une fois, si on a le droit d’être gentil en gardant. Il a cherché l’article toute une soirée.', doute],
        [k, 'Il ne m’a jamais répondu. En attendant, je le suis. Reviens quand tu veux, ça me fait de la visite.', joie],
      ],
    },
  } },

  'kiri.temoin.kansuke': { who: k, start: 'a', nodes: {
    a: {
      say: [
        [k, 'La clé, on me l’a donnée un matin, juste après une grosse tempête. J’avais vingt ans, je venais déboucher l’évier.', joie],
        [k, 'Un monsieur du bureau. Très doux. De l’encre jusqu’aux coudes. Il m’a dit : ne laissez entrer personne.', doute],
        [k, 'J’ai dit : même le capitaine ? Il a dit : surtout.', pres('peur')],
        [k, 'Je n’ai jamais retrouvé qui c’était. Il m’a rendu la monnaie, et je ne lui avais rien donné.', doute],
      ],
    },
  } },
  'kiri.temoin.nobue': { who: n, start: 'a', nodes: {
    a: {
      say: [
        [n, 'Il fait jour, tout le monde peut voir qu’il fait jour, et on vient me demander ce que j’ai fait une nuit. C’est cruel.', { ...epuise, if: { hour: 0 } }],
        [n, 'Je viens à peine de me lever, tout le monde peut voir que je viens de me lever, et on me demande ce que j’ai fait une nuit. C’est cruel.', { ...epuise, if: { hour: [1, 2] } }],
        [n, 'J’étais apprentie. Cette nuit-là, le vieux gardien m’a envoyée au lit. Lui, il a fait les signaux tout seul, jusqu’à l’aube. Une longue, une courte.', doute],
        [n, 'Une longue, une courte, ça veut dire : je vous vois.', pres('peine')],
        [n, 'Au matin, il m’a demandé à qui il avait parlé.', peine],
      ],
    },
  } },
  'kiri.temoin.oshima': { who: 'kiri.oshima', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.oshima', 'Oshima, quatre-vingt-un ans, hanche gauche. La chaîne, on ne l’a jamais levée de mon vivant. Et il est long, mon vivant.'],
        ['kiri.oshima', 'C’est de la ferraille pour faire tenir les enfants tranquilles. Comme le capitaine.', ruse],
        ['kiri.oshima', 'Je vends au poids juste depuis soixante ans, moi, je n’ai pas le temps de regarder la mer !', colere],
        ['kiri.oshima', 'Et ne tripote pas ma balance.', peur],
      ],
    },
  } },
  'kiri.temoin.tamae': { who: t, start: 'a', nodes: {
    a: {
      say: [
        [t, 'Ici Tamae, et. Pardon. J’ai mon carnet d’huile, si ça peut servir.'],
        [t, 'Cette nuit-là, j’ai tout allumé. Les deux rives, et même les lanternes de fête. À la ligne « motif », il y a un blanc.', doute],
        [t, 'Au matin, il y avait deux tasses sales dans l’évier. Je vis seule. J’ai lavé les deux.', pres('peine')],
        [t, 'On n’allume pas tout ça pour regarder monter une chaîne.', doute],
      ],
    },
  } },

  'kiri.kansuke.ordre': { who: k, start: 'a', nodes: {
    a: {
      say: [
        [k, 'Tu as trouvé, et mon thé fume encore. J’avais préparé une tête d’innocent. Je n’ai même pas pu la mettre.', si('epreuve.kiri.chaine', 3, joie)],
        [k, 'Tu as accusé tout le monde. Même la brouette. Elle est restée très digne.', si('epreuve.kiri.chaine', 1, ruse)],
        ['hero', 'C’est le capitaine qui a tourné le treuil.'],
        [k, 'Oh. Une mouette.', peur],
        ['hero', 'Vous le saviez ?'],
        [k, 'Elle boite. Tu as vu ? Elle fait semblant de rien, mais elle boite.', doute],
        ['hero', 'Kansuke. L’ordre, au-dessus de la porte. C’est son écriture.'],
        [k, 'Si tu le dis.', peur],
        ['hero', 'Vous passez devant tous les jours.'],
        [k, 'Je ne sais pas lire.', pres('peine')],
        [k, 'Voilà. Ça fait moins de bruit que je croyais.', doute],
      ],
      to: 'papier',
    },
    papier: {
      say: [
        [k, 'Je reconnais mon nom. Le K, on dirait quelqu’un qui donne un coup de pied. Le reste, je fais la tête de quelqu’un qui lit. J’ai une très bonne tête.', joie],
        [k, 'Ce papier, je lui dis bonjour tous les matins. Il est là avant moi. Je me suis dit : au moins, lui, il sait pourquoi.', peine],
        [k, 'Tu me le lis ?', doute],
      ],
      pick: [
        { text: '[Le lire à voix haute, jusqu’au bout]', to: 'lu', do: { set: ['kiri.kansuke', 'lu'] } },
        { text: 'C’est long et ennuyeux. Ça dit de ne toucher à rien.', to: 'tu', do: { set: ['kiri.kansuke', 'tu'] } },
      ],
    },
    lu: {
      say: [
        ['hero', '« Moi, Gennai, officier de garde, j’ai levé la chaîne devant le bac. Il était à une encablure. »'],
        [k, 'Ça, c’est écrit gros ?', peur],
        ['hero', '« J’avais un ordre. J’avais aussi des yeux. Ils ont crié leur nom et leur côté, et j’ai reconnu les voix. »'],
        ['hero', 'Après, il y a des blancs. Vingt-cinq.', peine],
        [k, 'Je croyais que c’était pour respirer.', peine],
        ['hero', '« Que celui qui gardera cette porte sache ce qu’il garde. »'],
        [k, 'C’est à moi, ça. C’est à moi qu’il écrivait.', pres('peine')],
        [k, 'Et moi, le premier hiver, je lui ai cloué une petite planche au-dessus. Pour qu’il ne prenne pas la pluie.', peine],
      ],
      to: 'nuit',
    },
    tu: {
      say: [
        [k, 'C’est tout ?', doute],
        ['hero', 'C’est tout.'],
        [k, 'Je ne sais pas lire, mais je sais compter. Il y a quatorze lignes.', doute],
        [k, 'À la troisième, tu as arrêté de respirer.', peine],
        [k, 'Merci. C’est gentil. De ne toucher à rien, donc. Je sais faire.', peine],
      ],
      to: 'nuit',
    },
    nuit: {
      say: [
        [k, 'Les soirs de gros temps, il vient. Le capitaine. Il a les yeux ouverts, mais il n’est pas derrière. Il apporte son huile, il graisse les gonds, et il tourne.', peur],
        ['hero', 'Il tourne quoi ?'],
        [k, 'Rien. Il tourne dans le vide. Avec les deux mains.', doute],
        ['hero', 'Et vous, vous faites quoi ?'],
        [k, 'On ne réveille pas un capitaine. Je lui tiens le parapluie.', peine],
        [k, 'Le vent monte. Si tu attends la nuit tombante, sur le banc, tu verras. Prends une couverture. La mouette mord.', ruse],
      ],
    },
  } },

  'kiri.gennai.quarante': { who: g, start: 'a', nodes: {
    a: {
      say: [
        [g, 'Trente et un. Trente-deux.', loin('épuisé')],
        [k, 'Chut. Il va jusqu’à quarante. Le dernier, il le fait toujours deux fois.', peur],
        [g, 'Trente-trois. Ça force. Trente-quatre.', epuise],
        ['hero', 'Il pleut dans ses manches.'],
        [k, 'Je sais. J’ai essayé un deuxième parapluie. Je n’ai que deux bras.', peine],
      ],
      pick: [
        { text: '[Compter avec lui]', to: 'compte', do: { set: ['kiri.tours', 'compte'] } },
        { text: '[Lui prendre les poignets]', to: 'mains', do: { set: ['kiri.tours', 'mains'] } },
      ],
    },
    compte: {
      say: [
        ['hero', 'Trente-cinq. Trente-six.'],
        [g, 'Trente-sept. Trente-huit.', doute],
        ['hero', 'Trente-neuf.'],
        [g, 'Quarante.', pres('peur')],
        [g, 'Quarante. On croit que c’est fini, et il y a un cran dur. Il faut y mettre les deux mains.', peine],
        [g, 'Pourquoi est-ce que je suis mouillé ?', doute],
      ],
      to: 'reveil',
    },
    mains: {
      say: [
        [g, 'Lâchez. Lâchez, ça va redescendre ! Si je ne tiens pas, ça redescend !', peur],
        ['hero', 'Il n’y a rien dans vos mains.'],
        [g, 'Non.', doute],
        [g, 'Alors pourquoi est-ce que c’est si lourd ?', peine],
      ],
      to: 'reveil',
    },
    reveil: {
      say: [
        [g, 'Article douze : nul n’approche du treuil. Je vais devoir me verbaliser.', epuise],
        [k, 'Je ne vous ai pas vu, capitaine.', ruse],
        [g, 'C’est une faute, Kansuke.', colere],
        [k, 'Oui, capitaine.', joie],
        ['hero', 'Ces gants étaient dans le casier des officiers. Numéro quatre.'],
        [g, 'Cuir fin, pointure étroite, usure anormale des paumes. Rien n’indique que.', doute],
        [g, 'Il me va.', peur],
        [g, 'J’ai une marque en travers des deux mains. Je dis aux gens que c’est un hameçon.'],
        ['hero', 'Un seul hameçon, pour les deux mains ?'],
        [g, 'Personne n’avait relevé.', peine],
      ],
      to: 'papier',
    },
    papier: {
      say: [
        [k, 'Il y a un papier, capitaine, au-dessus de la porte. C’est à moi que vous l’avez écrit. On me l’a lu.', si('kiri.kansuke', 'lu', peine)],
        [k, 'Il y a un papier, capitaine, au-dessus de la porte. Il dit de ne toucher à rien. Il met quatorze lignes à le dire.', si('kiri.kansuke', 'tu', doute)],
        [g, 'C’est ma signature. C’est ma façon de couper les mots en fin de ligne.', doute],
        [g, 'Je ne me souviens pas d’avoir eu cette phrase dans la main.', peur],
        ['hero', 'On vous l’a reprise.'],
        [g, 'Un officier qui ne se souvient pas reste responsable. Article trois. C’est moi qui l’ai proposé, il a été voté à l’unanimité.', epuise],
        [g, 'Alors dites-moi ce que j’ai fait.', pres('peine')],
      ],
      pick: [
        { text: 'Vingt-cinq personnes d’ici rentraient chez elles. Vous avez vu leurs visages, et vous avez tourné.', to: 'dit', do: { set: ['kiri.aveu', 'dit'] } },
        { text: 'C’est à la navigatrice de vous le dire. Elle tenait la barre.', to: 'envoye', do: { set: ['kiri.aveu', 'envoye'] } },
      ],
    },
    dit: {
      say: [
        [g, 'Ils se sont annoncés ?', doute],
        ['hero', '« Ici Otaké, je rentre à droite. »'],
        [g, '« Ici. » « À droite. » Entre les deux, vos lèvres ont bougé, et je n’ai rien entendu.', peur],
        ['hero', 'Entre les deux, il y avait quelqu’un.'],
        [g, 'À droite, en venant du large.', doute],
        ['hero', 'Oui.'],
        [g, 'Alors c’était à nous d’attendre.', pres('peine')],
      ],
      to: 'fin',
    },
    envoye: {
      say: [
        [g, 'La vieille dame du neuf.', peur],
        [g, 'Le jour où ils ont accosté, je lui ai demandé un nom, une adresse et la taxe de quai.', peine],
        [g, 'Elle n’avait que la taxe. Je lui ai fait un reçu.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        [g, 'Cette chaîne a deux bouts. L’autre treuil est au pied du phare. Je le sais parce que c’est dans l’inventaire. Tout est dans l’inventaire.', epuise],
        [g, 'Je rentre à pied. Éveillé. Ça va être long.', doute],
        [k, 'Je prends le parapluie, capitaine.', loin('peine')],
      ],
    },
  } },

  'kiri.compas.lequel': { who: c, start: 'a', nodes: {
    a: {
      say: [
        [c, 'Ne dis rien. Avance. Tu as trouvé, tu portes tes épaules à la hauteur des oreilles.', doute],
        ['hero', 'Vous vouliez le savoir en premier.'],
        [c, 'Je voulais. J’ai eu tout l’après-midi pour vouloir autre chose.'],
        [c, 'Le capitaine est rentré avant toi. Il a fait trois fois le tour de la bitte. Il m’a remboursé la taxe de quai, en petites pièces. Il ne les tenait pas bien.', si('kiri.aveu', 'envoye', doute)],
        [c, 'Le capitaine est rentré avant toi. Il a regardé nos amarres, il a dit « bonsoir », et il a oublié de me coller une amende.', si('kiri.aveu', 'dit', doute)],
        ['hero', 'C’est…'],
        [c, 'Tais-toi, merlan !', colere],
        [c, 'Dis-moi une seule chose. Il a mal aux mains ?', pres('peur')],
        ['hero', 'Toutes les nuits de gros temps.'],
        [c, 'Bien fait.', colere],
        [c, 'Non. Grondin.', peine],
        [c, 'Dix ans que je le déteste de loin. Il était grand, il ricanait, il avait bien chaud. J’avais fait du bon travail.', peine],
      ],
      to: 'petite',
    },
    petite: {
      say: [
        [c, 'La petite t’attend sur sa bitte. Elle m’a dit : quelqu’un va me raconter avec des mots courts. Elle a fait de la place.', si('kiri.promesse', 'tout', peine)],
        [c, 'La petite est retournée à la grille. Elle a appris deux mots au garde. « Bâbord », et un autre que je ne répéterai pas.', si('kiri.promesse', 'grille', ruse)],
        [c, 'Aux miens, je dirai moi-même. Pas ce soir. Laisse-leur leur épave encore une nuit, ils y sont habitués.', doute],
      ],
    },
  } },

  // Celui qui rame
  'kiri.tamae.huile': { who: t, start: 'a', nodes: {
    a: {
      say: [
        [t, 'Ici Tamae, et. Te voilà. Tiens l’escabeau.'],
        [t, 'Pas comme ça. Comme si tu m’aimais bien.', ruse],
        [t, 'Celle-ci n’est pas payée par la ville. Celle du milieu non plus, ni celle du bout. Je le signale tous les ans. On me répond : estimez-vous heureuse.', doute],
        ['hero', 'Alors qui paie ?'],
        [t, 'Le premier du mois, il y a des pièces sous le socle. Le compte juste. Une fois, j’ai laissé un mot : « C’est trop. » Le mois d’après, il en manquait une.', joie],
        [t, 'L’an dernier, l’huile a augmenté un mardi. Je ne l’ai dit à personne, j’ai pesté toute seule, sur cette marche. Le mercredi, il avait mis la différence.', doute],
        ['hero', 'Il vous écoute.'],
        [t, 'De tout près.', peur],
        [t, 'Le boucher dit que j’ai un admirateur. Un admirateur laisse des fleurs. Lui, il me laisse des reçus.', joie],
      ],
      pick: [
        { text: 'Je peux lui porter un merci.', to: 'merci', do: [{ set: ['kiri.huile.message', 'merci'] }, { start: 'kiri.passeur' }] },
        { text: 'Je peux lui demander pourquoi il ne signe pas.', to: 'signe', do: [{ set: ['kiri.huile.message', 'signe'] }, { start: 'kiri.passeur' }] },
        { text: 'Je dois filer. Je vous lâche doucement.', to: 'refus' },
      ],
    },
    merci: { say: [[t, 'Un merci, oui. Un petit. Si tu lui en portes un gros, il me rendra la monnaie.', joie]], to: 'fin' },
    signe: { say: [[t, 'Il signe. Regarde. Le bas de la feuille est vide, mais il a laissé la place, et la place est très soignée.', doute]], to: 'fin' },
    fin: {
      say: [
        [t, 'Va voir sous les trois socles. Et cette nuit, attends au bout de la passe, là où l’eau tourne.'],
        ['hero', 'Pourquoi cette nuit ?'],
        [t, 'Parce que ce soir, je vais en oublier une. S’il est comme je crois, il ne le supportera pas.', ruse],
        [t, 'Tous les soirs, je dis bonne nuit à trois lanternes. J’aimerais savoir à qui.', pres('peine')],
      ],
    },
    refus: { say: [[t, 'Doucement, j’ai dit. Voilà. Reviens, il n’y a que les gens qui tremblent, ici, le sol est très bien.', joie]] },
  } },

  'kiri.passeur.lanternes': { who: p, start: 'a', nodes: {
    a: {
      say: [
        [p, 'Vous tombez bien, il me manque une main. Le verre, je vous prie. Par le bas.'],
        [p, 'Elle a oublié celle-ci. Elle n’oublie jamais. J’ai compté trois fois avant de quitter la barque.', doute],
        ['hero', 'Elle ne l’a pas oubliée.'],
        [p, 'Non ?', doute],
        [p, 'Ah.', peur],
        [p, 'Elle est très forte.', joie],
        ['hero', 'Elle voudrait vous dire merci. Un petit.', si('kiri.huile.message', 'merci')],
        [p, 'Un petit. Oui. Elle sait que je n’ai pas de quoi rendre sur un gros.', si('kiri.huile.message', 'merci', joie)],
        ['hero', 'Elle demande pourquoi vous ne signez pas.', si('kiri.huile.message', 'signe')],
        [p, 'J’essaie. Tous les mois. Je trempe la plume, j’arrive en bas, et la plume attend que je lui dise.', si('kiri.huile.message', 'signe', peine)],
      ],
      to: 'pile',
    },
    pile: {
      say: [
        [p, 'La plus petite pièce se pose au-dessus. Le mois dernier, j’en ai mis vingt-huit au lieu de vingt-sept. Je n’ai pas dormi.', epuise],
        ['hero', 'Vous la connaissez.'],
        [p, 'Elle met son manteau avant ses bottes. Après, elle ne peut plus se baisser, et elle s’en prend aux bottes. C’est à six heures dix.', joie],
        ['hero', 'Elle est à deux pas. Pourquoi vous n’allez pas la voir ?'],
        [p, 'Parce qu’elle s’annoncerait. Il faudrait répondre. Elle demanderait : c’est de la part de qui ?', pres('peine')],
      ],
      pick: [
        { text: 'Dites-lui, pour l’huile. Le reste viendra.', to: 'dire', do: { set: ['kiri.huile', 'dire'] } },
        { text: '[Poser la plus petite pièce au-dessus de la pile]', to: 'piece', do: { set: ['kiri.huile', 'piece'] } },
      ],
    },
    dire: {
      say: [
        [p, 'J’ai frappé chez elle, la première année. Elle a été charmante. Elle m’a prêté un parapluie.', pres('peine')],
        [p, 'Je l’ai rapporté le lendemain, à l’heure dite. Il était sec.', peine],
      ],
      to: 'fin',
    },
    piece: {
      say: [
        [p, 'Un peu à gauche. Encore. Là.', doute],
        [p, 'C’est curieux. Elle est plus droite à deux.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        [p, 'Je vous attendais mardi. J’avais fait du café pour deux. J’ai bu les deux, je l’ai noté.', epuise],
        ['hero', 'Vous savez qui je suis ?'],
        [p, 'Vous avez retrouvé le courrier. Vous avez fait asseoir le garde du treuil. Et votre bouton de gauche va tomber, je n’osais pas vous le dire.', ruse],
        ['hero', 'Où est-ce que vous emmenez les gens qu’on oublie ?'],
        [p, 'Au sec. Venez voir, l’eau doit bouillir. Suivez ma lanterne, par le quai.'],
        ['hero', 'Il y a de la place, dans votre barque.'],
        [p, 'Ceux qui s’assoient là n’ont plus personne à terre. Vous, on vous garde un bol quelque part. Je ne voudrais pas d’erreur.', doute],
        [p, 'Les balises vont demander un nom. D’habitude, je réponds « personne ». Répondez donc à ma place, ça leur fera une distraction.', ruse],
      ],
    },
  } },

  'kiri.passeur.cafe': { who: p, start: 'a', nodes: {
    a: {
      say: [
        [p, 'Prenez ce tabouret. L’autre boite, il est à moi. Sans sucre ?'],
        ['hero', 'Sans sucre.'],
        [p, 'Très bien.', ruse],
        ['hero', 'Il est excellent.', doute],
        [p, 'N’est-ce pas.', joie],
        ['hero', 'Qu’est-ce qu’il y a, derrière cette porte ?'],
        [p, 'Elle.', loin('calme')],
        [p, 'On l’imagine plus grande. Elle sonne à la marée haute. La fêlure lui a pris la moitié de la voix. J’ai mis un chiffon au battant, la gardienne a le sommeil léger.'],
      ],
      to: 'palier',
    },
    palier: {
      say: [
        ['hero', 'Et ce bruit, au-dessus ?'],
        [p, 'Ce n’est pas elle. C’est le palier. Il ronfle.', doute],
        ['hero', 'Qui ça ?'],
        [p, 'Un jeune homme du sable. Il est arrivé la semaine de votre courrier, avec une demoiselle de la pierre. Le navire était plein. Je leur ai donné l’escalier.'],
        ['hero', 'Je peux les voir ?'],
        [p, 'Lui, il dort. Elle, elle compte les marches à voix haute. Elle en est à quatre-vingt-sept. Si on l’interrompt, elle repart du bas.', ruse],
        ['hero', 'J’ai un message pour un ronfleur. Sa tasse est propre.', { if: { done: 'suna.tasses' } }],
        [p, 'Je le glisserai sous son oreille. Il me rendra le papier avec une correction.', { if: { done: 'suna.tasses' }, mood: 'joie' }],
        ['hero', 'Elle, elle peut compter plus fort. Chez elle, quelqu’un a cessé de s’en plaindre.', { if: { done: 'iwa.montagne' } }],
        [p, 'Plus fort. La gardienne va croire à une tempête.', { if: { done: 'iwa.montagne' }, mood: 'joie' }],
      ],
      to: 'dame',
    },
    dame: {
      say: [
        ['hero', 'Qui l’a fondue ?', { if: { not: { bells: 1 } } }],
        [p, 'Une dame douce. Les mains brûlées, un carnet. Ikue Tamori. En partant, elle remet toujours le tabouret à sa place.', { if: { not: { bells: 1 } } }],
        ['hero', 'C’est Ikue Tamori qui vous l’a confiée.', { if: { bells: 1 } }],
        [p, 'On vous a déjà dit son nom. On ne vous a pas dit qu’en partant, elle remet toujours le tabouret à sa place.', { if: { bells: 1 } }],
        [p, 'Elle vient la veille. Jamais le jour même. Elle me lit la liste, pour que je prépare les couvertures. C’est sa façon d’être honnête.', doute],
        ['hero', 'Et vous les préparez.', colere],
        [p, 'Il fait froid, dans une barque.', peine],
      ],
      to: 'liste',
    },
    liste: {
      say: [
        [p, 'J’étais au greffe. J’avais une belle main. Je ne me vante pas, c’était une chose connue, on me donnait les mariages.', joie],
        [p, 'Une nuit, on m’a tendu vingt-cinq noms à mettre au propre, pour la fonderie. On m’a dit : soignez.'],
        ['hero', 'Vous saviez pour quoi faire.'],
        [p, 'J’ai soigné.', pres('peine')],
        [p, 'Je savais leurs loyers, leurs barques, l’âge de leurs mères. J’ai fait les marges au cordeau. J’étais content des marges.', peine],
        [p, 'Ensuite on relit, c’est le métier, on cherche la faute. J’ai relu quatre fois. Je n’en ai pas trouvé.', epuise],
        ['hero', 'Au journal du port, il y a vingt-six blancs. Pas vingt-cinq.', doute],
        [p, 'Il restait de la place en bas.', peine],
      ],
      pick: [
        { text: 'Le vingt-sixième, c’est vous.', to: 'vous', do: { set: ['kiri.greffe', 'vous'] } },
        { text: '[Regarder ses mains]', to: 'mains', do: { set: ['kiri.greffe', 'mains'] } },
      ],
    },
    vous: {
      say: [
        [p, 'C’était une question de mise en page.', peine],
        ['hero', 'Une question de quoi ?', colere],
        [p, 'La colonne tombait mal, avec vingt-cinq.', peine],
      ],
      to: 'retours',
    },
    mains: {
      say: [
        [p, 'Elles sont propres. C’est ce qui m’a surpris, le lendemain. Vingt ans de greffe, et plus une tache.', peine],
        [p, 'J’ai frotté quand même.', peine],
      ],
      to: 'retours',
    },
    retours: {
      say: [
        [p, 'Vous reprendrez du café.', loin('calme')],
        [p, 'Ils sont revenus trois fois. La première, j’ai couru sur le quai avec une banderole. Il pleuvait, l’encre me coulait dans les manches.', joie],
        [p, 'Un de ces garçons a acheté six sardines à sa mère. Elle lui en a mis sept : « Vous avez une bonne tête. » Il a laissé la monnaie. Elle a couru derrière lui pour la rendre.', peine],
        ['hero', 'Et vous ? Vous êtes descendu ?'],
        [p, 'Une fois. J’avais préparé : « Bonsoir, je suis ton mari. » Je l’avais écrit, pour l’ordre des mots.', peine],
        [p, 'Elle a ouvert avec deux tasses à la main. Elle m’a demandé si je cherchais quelqu’un. J’ai dit : la sortie.', pres('peine')],
        ['hero', 'Et elle ?'],
        [p, 'Elle me l’a indiquée. Avec un parapluie.', si('kiri.huile', 'piece', peine)],
        [p, 'Le parapluie, c’était ce soir-là.', si('kiri.huile', 'dire', peine)],
        [p, 'La troisième, c’était la sixième année. Hachi est resté à bord. Il m’a dit : « Je les regarde d’ici, ça ira. »', peine],
        [p, 'Au large, il regardait encore derrière quand un seau est passé par-dessus bord. Il a voulu le rattraper.', peine],
        [p, 'En ce moment, ils ont une passerelle fermée et de la soupe. Personne ne leur demande rien. Vous voulez que je les regarde descendre une quatrième fois ?', doute],
      ],
      pick: [
        { text: 'Oui. Et cette fois, je serai en bas.', to: 'oui', do: { set: ['kiri.quatrieme', 'oui'] } },
        { text: 'Demandez-leur, à eux.', to: 'eux', do: { set: ['kiri.quatrieme', 'eux'] } },
        { text: '[Finir le café sans répondre]', to: 'cafe', do: { set: ['kiri.quatrieme', 'cafe'] } },
      ],
    },
    oui: {
      say: [
        [p, 'Vous avez dit ça sans regarder la porte. D’habitude, on regarde la porte.', doute],
        [p, 'Je le note. Je n’y crois pas. Je le note quand même.', peine],
      ],
      to: 'couverture',
    },
    eux: {
      say: [
        [p, 'Ils diront oui. Ils disent toujours oui, ils se coiffent, ils cirent leurs chaussures.', peine],
        [p, 'C’est au retour que je n’ai plus assez de couvertures.', peine],
      ],
      to: 'couverture',
    },
    cafe: {
      say: [
        [p, 'Vous buvez comme quelqu’un qui n’est pas d’accord.', doute],
        [p, 'C’est courtois. Le sucre était au fond.', ruse],
      ],
      to: 'couverture',
    },
    couverture: {
      say: [
        [p, 'Avant de partir, voyez l’étagère du bas. Il y a une chose qui ne va à personne. Une couverture d’enfant, bleue.', doute],
        [p, 'La première année, la dame m’a lu une liste plus courte que les autres. J’ai attendu près d’un pont, à l’intérieur des terres. Quelqu’un de six ans.', pres('doute')],
        ['hero', 'Combien de temps ?', peur],
        [p, 'Un hiver. Il pleuvait. Je la remettais à sécher tous les soirs, au cas où ce serait pour le lendemain.', peine],
        [p, 'Personne n’est venu. J’ai pensé que je m’étais trompé de pont. Je ne me trompe pas, d’ordinaire.', peine],
        ['hero', 'C’était qui ?', { if: { not: 'ame.sait' }, mood: 'peur' }],
        [p, 'Demandez à votre clochette.', { if: { not: 'ame.sait' }, mood: 'peine', shot: 'close' }],
        ['hero', 'Vous étiez au bon pont.', { if: { flag: 'ame.sait' }, mood: 'peine' }],
        [p, 'Ah.', { if: { flag: 'ame.sait' }, mood: 'doute' }],
        [p, 'Elle était bien sèche, vous savez. Tous les soirs.', { if: { flag: 'ame.sait' }, mood: 'peine', shot: 'close' }],
        [p, 'Prenez-la. Et regardez le reste, si vous voulez. Ne remettez rien à la bonne place, il n’y en a pas.'],
        [p, 'Tenez, votre bouton. Il est tombé à « Hachi ».', ruse],
      ],
    },
  } },

  'kiri.nao.pointure': { who: 'nao-kiri', start: 'a', nodes: {
    a: {
      say: [
        ['nao', 'Ici Nao, je passais. J’ai marché une heure pour passer.', loin('ruse')],
        ['nao', 'Tu as la tête de quelqu’un qui a bu son café.', doute],
        ['hero', 'Il est bon.'],
        ['nao', 'C’est ça le pire ! Tu t’installes pour le détester, et il te demande si le tabouret va.', joie],
      ],
      pick: [
        { text: 'Il a recopié la liste, Nao. De sa main. Il me l’a dit en me servant.', to: 'liste', do: { set: ['kiri.vu', 'liste'] } },
        { text: '[Déplier la petite couverture bleue]', to: 'couverture', do: { set: ['kiri.vu', 'couverture'] } },
      ],
    },
    liste: {
      say: [
        ['nao', 'Je sais.', doute],
        ['hero', 'Tu le savais ?', colere],
        ['nao', 'Il le dit à tout le monde, le premier soir. « C’est moi qui ai écrit votre nom au propre. Voici une serviette. »', peine],
        ['nao', 'Cuisine l’a jeté à l’eau. Après il l’a repêché, il lui a fait une soupe, et il a pleuré dedans. Depuis, ils ne se parlent que de sel.', joie],
      ],
      to: 'gue',
    },
    couverture: {
      say: [
        ['nao', 'C’est pour qui ? Pour le chat ?', joie],
        ['hero', 'Pour quelqu’un de six ans. Il a attendu tout un hiver, près d’un pont.'],
        ['nao', 'Six ans.', doute],
        ['nao', 'Mais elle est minuscule.', peine],
        ['nao', 'Je t’imaginais comme maintenant, avec moins de dents et plus de mauvaise foi. Personne ne m’avait dit que c’était cette taille-là.', peine],
      ],
      to: 'gue',
    },
    gue: {
      say: [
        ['hero', 'Il garde la cloche qui t’a effacé.', colere],
        ['nao', 'Oui.'],
        ['nao', 'Il court après quelqu’un qui a oublié sa monnaie. J’en profite, je n’arrive pas à dire ça devant lui.', doute],
        ['nao', 'La nuit du gué, j’ai couru sans mes chaussures. C’est ça, la longue histoire qui gratte. J’avais de l’eau jusque-là. Je voyais sa lanterne et je me disais : il va me demander qui je suis.', peine],
        ['nao', 'Et je n’avais plus rien à lui répondre.', peur],
        ['hero', 'Et il a demandé quoi ?'],
        ['nao', 'Ma pointure.', peine],
        ['nao', 'Il a deux paires de chaussettes. Deux. Il m’a donné la bonne.', pres('peine')],
        ['nao', 'L’autre, regarde-la, un jour. C’est un filet de pêche avec un talon.', joie],
      ],
      to: 'tasses',
    },
    tasses: {
      say: [
        ['hero', 'Il a gravé leurs prénoms sur des tasses. Il les essuie tous les jours, et il ne les leur a pas donnés.'],
        ['nao', 'Il dit qu’un nom, ça demande tout de suite à rentrer.', doute],
        ['nao', 'Je lui en veux pour ça. Je le lui ai dit. Il a répondu « c’est noté », et il l’a noté, l’animal, avec la date.', colere],
        ['hero', 'Alors, on fait quoi ?'],
        ['nao', 'Je lui en veux, et je garde les chaussettes. Je n’ai rien trouvé de mieux.', peine],
        ['nao', 'Il a sorti toutes ses couvertures. Toutes. Il les a étalées sur la rampe. Il dit que la grande marée arrive, et que ça va sonner fort.', peur],
        ['nao', 'Allez, rentre avec moi. Cuisine a fait des radis farcis. C’est déjà salé, il a pleuré dans la farce.', joie],
      ],
    },
  } },

  // Un phare sans lumière
  'kiri.nobue.meche': { who: n, start: 'a', nodes: {
    a: {
      say: [
        [n, 'Je suis debout. Il fait jour, et je suis debout. Regardez ce qu’on me fait faire.', { ...epuise, if: { hour: 0 } }],
        [n, 'Je suis debout. Depuis midi, je suis debout. Regardez ce qu’on me fait faire.', { ...epuise, if: { hour: [1, 2] } }],
        ['hero', 'Vous avez mis votre manteau à l’envers.'],
        [n, 'Il est à l’endroit, c’est la journée qui est à l’envers ! On a coupé quelque chose, là-haut, ça m’a réveillée. Un tout petit bruit. Cent douze marches en chemise.', colere],
        [n, 'La mèche.', pres('peur')],
        [n, 'La grande marée arrive, la plus haute depuis la tempête, avec le vent de face et de la purée jusqu’à la lanterne. Et moi je suis éteinte.', peur],
        ['hero', 'Vous en avez une autre ?'],
        [n, 'Une neuve. Elle doit boire toute une nuit avant d’éclairer, et si on la presse, elle fume et elle fait la tête. Je la comprends.', joie],
        [n, 'Il me faut de la lumière, n’importe laquelle, des bougies, des lampions, un petit incendie raisonnable. Et il me faut le nom de celui qui a fait ça.', colere],
      ],
      pick: [
        { text: 'Remettez-vous au chaud. Je regarde en bas de l’escalier.', to: 'oui', do: { start: 'kiri.phare' } },
        { text: 'Je préviens d’abord quelqu’un au port.', to: 'refus' },
      ],
    },
    oui: {
      say: [
        [n, 'Il a frotté ses semelles avant de monter. Sur mon paillasson. On n’entre pas chez les gens pour les éteindre avec les pieds propres.', colere],
        [n, 'C’est dégoûtant.', peur],
      ],
    },
    refus: { say: [[n, 'Alors vite, parce que la mer ne vous attendra pas et que moi, sans sommeil, debout, je tiens encore un quart d’heure.', epuise], [n, 'Vingt minutes.', ruse]] },
  } },

  'kiri.tamae.lumiere': { who: t, start: 'a', nodes: {
    a: {
      say: [
        [t, 'Ici Tamae, et. Écartez-vous, c’est chaud.'],
        [n, 'Qu’est-ce que c’est que cette charrette ?', doute],
        [t, 'Quarante et une lanternes. J’ai décroché la ville.', joie],
        [n, 'Et les gens ? Ils vont se rentrer dedans jusqu’à demain matin !', peur],
        [t, 'Ils s’excuseront. Ça les occupera.', ruse],
        [n, 'Quarante et une petites lumières de tailles différentes, avec des pompons, sur mon phare. On dirait une fête. C’est affreux.', doute],
        [n, 'Mettez les pompons devant.', joie],
        ['shinobi.chojuro', 'Excusez-moi. Du large, dans cette brume, on ne voit qu’une tache jaune. J’ai vérifié en barque.', doute],
        [t, 'Tu proposes quoi ?'],
        ['shinobi.chojuro', 'Je monte les grandes tout en haut. Gardez-en une à part, tout en bas. Une lumière qu’ils connaissent.'],
        [t, 'La petite qui penche va côté mer. Elle a repenché en route. Ton ami la reconnaîtra.', si('kiri.lampe', 'droite', peine)],
        [t, 'La petite qui fume va côté mer. On la voit avant de voir le phare. Ton ami la reconnaîtra.', si('kiri.lampe', 'fume', peine)],
        ['hero', 'Vous avez tout décroché ?'],
        [t, 'Sauf celle du milieu. Quelqu’un la paie, je n’ai pas le droit d’y toucher.', doute],
        [t, 'Tu l’as vu, mon payeur. Tu me regardes comme on regarde une marche avant de rater la suivante.', doute],
      ],
      pick: [
        { text: 'Il rame. Il empile ses pièces de la plus grande à la plus petite.', to: 'dit', do: { set: ['kiri.payeur', 'dit'] } },
        { text: 'Ce n’est pas à moi de le dire.', to: 'tait', do: { set: ['kiri.payeur', 'tait'] } },
      ],
    },
    dit: {
      say: [
        [t, 'Il rame.', doute],
        [t, 'Alors il a froid aux doigts. C’est pour ça que la dernière est toujours de travers.', peine],
        ['hero', 'Il dit que vous mettez votre manteau avant vos bottes.'],
        [t, 'Tout le monde met son manteau avant ses bottes !', colere],
        [t, 'Non ?', doute],
      ],
      to: 'suite',
    },
    tait: {
      say: [
        [t, 'J’en étais à un veuf. Ou à un prêtre qui a perdu un pari. Tu ne bouges pas un sourcil. C’est donc plus près.', ruse],
        [t, 'Il mange, au moins ?', doute],
        ['hero', 'Il boit surtout du café.'],
        [t, 'L’imbécile.', peine],
        [t, 'Je ne sais pas pourquoi j’ai dit ça.', peur],
      ],
      to: 'suite',
    },
    suite: {
      say: [
        [n, 'Et mon coupeur de mèche ? Je vous avais demandé un nom.', colere],
        ['hero', 'Des gants, de la cire blanche. Et un ordre avec un tampon de chez moi.', peine],
        [n, 'De chez vous.', doute],
        [t, 'Tu en as déjà monté combien, des lanternes ?'],
        ['hero', 'Onze.'],
        [t, 'Monte la douzième.'],
        [n, 'Dites. Je veille, moi, la nuit, tout s’entend sur l’eau. « Ici Tamae, et. » Et moi, chaque soir, j’attends la suite, un pied en l’air, comme dans un escalier où il manque une marche.', doute],
        [t, 'Moi aussi. Il m’arrive d’aller voir à la porte.', pres('peine')],
        [n, 'Et ?'],
        [t, 'Et rien. Il pleut.', peine],
        [n, 'Et qui compte mes marches à voix haute, avec mes pompons dans les bras ?', doute],
        [t, 'Deux jeunes gens qui dormaient sur ton palier. Elle en a déjà monté neuf. Lui, il en a réparé trois et il a trouvé ça mal conçu.', joie],
        [n, 'Alors ce n’est pas la marée qui ronfle.', doute],
        [t, 'Non, ma pauvre.', ruse],
        [t, 'Allez. Les rondes en haut, les longues sur la rampe. Toi, la corde. Tu la tiens comme tu tiens l’escabeau.', joie],
      ],
    },
  } },

  'kiri.nobue.derive': { who: n, start: 'a', nodes: {
    a: {
      say: [
        [n, 'Qu’est-ce que c’est que cette masse noire, au milieu de la passe, qui tourne sur elle-même comme quelqu’un qui a perdu ses clés ?', peur],
        [t, 'Un navire à quai, ça ne tourne pas.'],
        [n, 'Il n’est plus à quai.', peur],
        ['hero', 'C’est le leur. On a coupé les amarres.', peur],
        [n, 'Il va droit sur les Dents. Vous n’entendez pas ? Ils crient. Taisez-vous, tous. Écoutez.', peur],
        [c, 'Ici Otaké ! Je rentre à droite !', loin('peur')],
        [cu, 'Ici, la cuisine ! La marmite est attachée ! Moi, non !', loin('peur')],
        [m, 'Ici Mikan ! On va très vite ! C’est normal ?', { if: { flag: 'kiri.mikan' }, mood: 'peur', shot: 'wide' }],
        [m, 'Ici, la petite ! On va très vite ! C’est normal ?', { if: { not: 'kiri.mikan' }, mood: 'peur', shot: 'wide' }],
        ['nao', 'Ici Nao ! C’est pour une réclamation !', loin('peur')],
        ['hero', 'Il me faut une barque.'],
        [n, 'Il y a celle du rameur, juste en dessous. Il est devant la porte du bas. Il a sorti ses couvertures, il les tient, et il ne rame pas.', doute],
        [t, 'Prends-la-lui. Tu la lui rendras. Il a l’air de quelqu’un à qui on rend tout.', doute],
        [t, 'Je compte. Une lanterne toutes les minutes. À la quarante et unième, si je ne t’ai pas en face de moi, je descends. Et je ne sais pas nager.', pres('peur')],
      ],
    },
  } },

  'kiri.passeur.porte': { who: p, start: 'a', nodes: {
    a: {
      say: [
        [p, 'Pas une rayure. Vous avez même rentré la rame du bon côté. J’avais préparé une remarque.', si('epreuve.kiri.phare', 3, joie)],
        [p, 'Trois récifs, deux balises et le ponton de la douane. J’ai compté. La douane aussi.', si('epreuve.kiri.phare', 1, epuise)],
        [p, 'Excusez le bruit. J’avais mis un chiffon au battant. Il vient de partir vers le nord.', epuise],
        ['hero', 'Ils sont vivants. Ils attendent devant la chaîne. Laissez-moi passer.'],
        [p, 'Elle est très bien tendue. Le capitaine a fait du beau travail. Tout le monde a toujours fait du beau travail.', doute],
        [p, 'Vous avez dit que vous seriez en bas. Vous y êtes. C’est noté, j’en suis heureux. Vous pouvez rentrer, maintenant.', si('kiri.quatrieme', 'oui', peine)],
        [p, 'Vous m’avez dit de leur demander. Je leur ai demandé, hier soir. Ils se sont coiffés.', si('kiri.quatrieme', 'eux', peine)],
        [p, 'Vous n’avez pas répondu, l’autre soir. J’ai laissé une ligne. Il est encore temps, elle est très propre.', si('kiri.quatrieme', 'cafe', peine)],
        ['hero', 'Écartez-vous.', colere],
        [p, 'Ils vont descendre cette nuit, trempés. On sera gentil. On leur donnera des serviettes. Et on leur demandera à quel nom, pour les serviettes.', peine],
        ['hero', 'Il y a quelqu’un, là-haut, qui s’arrête tous les soirs au milieu de son nom.'],
        [p, 'Ne me dites pas ça.', pres('peur')],
        [p, 'S’il vous plaît. J’ai une rame, et je m’en sers très bien.', colere],
      ],
    },
  } },
  'kiri.passeur.comment': { who: p, start: 'a', nodes: {
    a: {
      say: [
        [n, 'Hé, en bas ! Il y a une dame dans mon escalier, avec des lampions ! Vous la connaissez ?', loin('peur')],
        ['hero', 'C’est Tamae !', peur],
        [n, 'Enchantée !', loin('joie')],
        [p, 'Non.', peur],
        [p, 'Elle n’est pas sur la liste. J’ai relu la liste. On ne peut pas prendre quelqu’un qui n’est pas sur la liste !', colere],
        ['hero', 'Elle est fêlée, votre cloche. Elle ne sait plus lire.'],
        [p, 'Attendez. Moi, je l’ai encore. Tamae. Tamae, rue des Cordiers, deuxième marche glissante. Je l’ai. Je le tiens.', peur],
        [p, 'Et elle, qui la tient ? Elle va s’annoncer, là-haut. « Ici »…', peur],
        [p, 'Comment je m’appelle ?', pres('peur')],
        ['hero', 'Vous ne savez pas ?'],
        [p, 'Je l’avais tout à l’heure. Il y avait des i. Je faisais tout le mot, et les points à la fin, d’un seul coup, comme on sale.', peine],
      ],
      pick: [
        { text: 'Vous êtes le greffier du port. Vous avez une belle main.', to: 'greffier', do: { set: ['kiri.comment', 'greffier'] } },
        { text: 'Elle vous garde la place, au bout de sa phrase.', to: 'place', do: { set: ['kiri.comment', 'place'] } },
      ],
    },
    greffier: { say: [[p, 'Ça, c’est ce que je faisais.', doute], [p, 'Regardez ce que j’en ai fait.', peine]], to: 'fin' },
    place: { say: [[p, 'Elle laisse la place ?', doute], ['hero', 'Un petit silence. De la bonne longueur.'], [p, 'Sept lettres.', pres('peur')]], to: 'fin' },
    fin: { say: [[p, 'Relevez votre garde, je vous prie. Si je m’arrête, je vais réfléchir.', colere]] },
  } },
  'kiri.passeur.rame': { who: p, start: 'a', assis: { [p]: 'sol' }, nodes: {
    a: {
      say: [
        [p, 'J’ai de l’eau dans les chaussures.', epuise],
        ['hero', 'Elle vous arrive au genou. Vous avez pied.'],
        [p, 'Ah. Oui. On oublie de vérifier.', peine],
        [p, 'La nuit de la chaîne, ils ont crié leurs noms. Du bureau, on entendait tout. Je me suis levé, et j’ai fermé la fenêtre.', peine],
        [p, 'À cause des papiers. Ils s’envolaient.', peine],
        [p, 'C’est avec celle-ci que je l’ai fermée. La belle.', si('kiri.comment', 'greffier', peine)],
        [p, 'Sept lettres. Je n’en ai pas une. Mais je sais que c’est sept, c’est déjà un renseignement.', si('kiri.comment', 'place', peine)],
        ['hero', 'Donnez-moi la rame.'],
        [p, 'En travers du battant, le côté usé vers vous. Il faudra pousser. Elle a toujours été polie, mais elle est lourde.'],
        [p, 'Faites ouvrir, d’abord. Le second treuil est derrière ce mur. Ils sont devant la chaîne. Encore.', peine],
      ],
      pick: [
        { text: 'Levez-vous. Elle est à un escalier d’ici.', to: 'leve', do: { set: ['kiri.eau', 'leve'] } },
        { text: '[S’asseoir dans l’eau à côté de lui, trois respirations]', to: 'assis', do: { set: ['kiri.eau', 'assis'] } },
      ],
    },
    leve: {
      say: [
        [p, 'Cent douze marches. J’habite dessous. Je n’ai jamais dépassé la quatrième.', { ...peine, assis: { [p]: 'debout' } }],
      ],
      to: 'pied',
    },
    assis: {
      say: [
        [p, 'C’est froid.', { ...doute, assis: 'sol' }],
        ['hero', 'Oui.'],
        [p, 'D’habitude, c’est moi qui m’assois à côté des gens.', pres('peine')],
      ],
      to: 'pied',
    },
    pied: {
      say: [
        [p, 'Allez-y, on vous attend. Moi, je reste là un petit moment. J’ai pied.', loin('épuisé')],
      ],
    },
  } },
  'kiri.passeur.monnaie': { who: p, start: 'a', nodes: {
    a: {
      say: [
        [p, 'Je vous ai fait mal, pardon. J’avais visé l’épaule, et vous avez bougé.', peine],
        [p, 'Vous avez perdu deux boutons et une pièce. La pièce avait roulé sous la bitte. Voilà, le compte y est.'],
        [p, 'Reprenez votre souffle. Je ne vais nulle part. Je n’ai jamais su aller ailleurs.', pres('peine')],
      ],
    },
  } },

  'kiri.gennai.ouvre': { who: g, start: 'a', nodes: {
    a: {
      say: [
        [g, 'Article premier : par gros temps, la passe est fermée. Je l’ai fermée moi-même. Éveillé. J’ai relu l’article avant, et après.', colere],
        ['hero', 'Regardez devant vous, capitaine.'],
        [g, 'Je regarde.', pres('peur')],
        [c, 'Ici Otaké ! Je rentre à droite !', loin('colère')],
        [g, 'Par la droite. Elle a la priorité. Elle l’avait déjà.', si('kiri.aveu', 'dit', peine)],
        [g, 'Elle a payé sa taxe de quai. De nous deux, c’est elle qui est en règle.', si('kiri.aveu', 'envoye', peine)],
        [g, 'À une encablure, on voit les visages. Le gros a ôté son bonnet. Qui ôte son bonnet dans une tempête ?', peine],
        ['hero', 'Quelqu’un de poli. Tournez.'],
        [g, 'Mes mains ne savent le faire que dans un sens.', peur],
      ],
      pick: [
        { text: '[Poser les mains sur la manivelle, à côté des siennes]', to: 'tourne' },
      ],
    },
    tourne: {
      say: [
        ['hero', 'À l’envers. Quarante.', si('kiri.tours', 'compte')],
        [g, 'C’était vous, la voix. Le soir où j’ai compté.', si('kiri.tours', 'compte', doute)],
        ['hero', 'Cette fois, il y a quelque chose dedans.', si('kiri.tours', 'mains')],
        [g, 'Oui. C’est froid. C’est lourd. C’est bien ça.', si('kiri.tours', 'mains', peine)],
        [g, 'Quarante.', pres('peine')],
        [g, 'Elle bloque. À quarante, elle bloque toujours.', peur],
        ['hero', 'Ensemble.'],
        [g, 'Trente-neuf !', colere],
        [g, 'Trois. Deux. Un.', epuise],
        [g, 'Elle est au fond.', peine],
        [c, 'Ici Otaké ! On passe !', loin('joie')],
        [cu, 'Merci, monsieur !', loin('joie')],
        [g, 'Il m’a dit merci. Il ne sait pas qui je suis.', peine],
        ['hero', 'Vos mains.'],
        [g, 'Elles saignent.', doute],
        [g, 'Tiens. Elles ne me font plus mal.', pres('doute')],
        [g, 'Allez-y, elle sonne toujours. Je viens de demander à la gardienne qui tient ces lampions. C’est du bon travail. Je voudrais écrire son nom au rapport, et personne ne le sait.', peur],
      ],
    },
  } },

  'kiri.tamae.rampe': { who: t, start: 'a', nodes: {
    a: {
      say: [
        [n, 'Asseyez-vous, madame. Je ne sais pas qui vous êtes, mais vous tenez ma rampe depuis des heures, et vous avez très mauvaise mine.', loin('doute')],
        [t, 'Ici Tamae, et.', epuise],
        [n, 'Tamae ! Évidemment, Tamae ! Qu’est-ce que je raconte, je vous ai prêté une échelle en mars !', joie],
        [t, 'J’en étais à quarante. J’avais déjà enlevé mes bottes.', joie],
        ['hero', 'Avant votre manteau ?'],
        [t, 'Je n’arrive plus à me baisser.', ruse],
      ],
    },
  } },
  // Il monte la rampe entre les deux conversations : on se retourne, et il est là.
  'kiri.tamae.prenom': { who: t, start: 'a', nodes: {
    a: {
      say: [
        [p, 'Bonsoir.', loin('peur')],
        [p, 'D’habitude, je m’arrête à la quatrième marche. J’en ai monté une de plus. Je ne sais pas ce qui m’a pris.', si('kiri.eau', 'leve', doute)],
        [p, 'Je ne m’attarde pas. Je rapportais une pièce. Il y a eu un trop-perçu, le mois dernier.', peur],
        [t, 'C’est donc vous.', si('kiri.payeur', 'dit', doute)],
        [t, 'C’est vous, l’huile ? Je vous voyais prêtre.', si('kiri.payeur', 'tait', doute)],
        [t, 'Vous avez de l’eau jusqu’à la même hauteur, tous les deux. On dirait que vous l’avez mesurée.', si('kiri.eau', 'assis', ruse)],
        [t, 'Vous êtes trempé. Vous cherchez quelqu’un ?', doute],
        [p, 'La sortie.', pres('peine')],
      ],
      pick: [
        { text: 'Eikichi.', to: 'nom', do: { set: ['kiri.prenom', 'nom'] } },
        { text: '« N’oublie pas tes points. » C’est signé d’un T.', to: 'points', do: { set: ['kiri.prenom', 'points'] } },
      ],
    },
    nom: {
      say: [
        [t, 'Quoi, Eikichi ?', doute],
        ['hero', 'C’est son nom.'],
        [t, 'Je sais bien comment il s’appelle !', colere],
        [t, 'Je sais comment il s’appelle.', pres('peur')],
      ],
      to: 'tasses',
    },
    points: {
      say: [
        [t, 'Quels points ?', doute],
        ['hero', 'Sur les i. Il fait tout le mot, et il les met à la fin.'],
        [t, 'D’un seul coup. Comme on sale.', peur],
        [t, 'Pourquoi est-ce que je sais ça ?', peur],
        ['hero', 'Eikichi.', peine],
      ],
      to: 'tasses',
    },
    tasses: {
      say: [
        [t, 'Deux tasses.', peine],
        [t, 'J’avais deux tasses dans les mains. Tu étais sur le palier, tu avais appris ta phrase, je voyais tes lèvres bouger. Et je t’ai prêté un parapluie.', peine],
        [e, 'Il pleuvait. C’était gentil.', peine],
        [t, 'Tu l’as rapporté !', colere],
        [e, 'Il était à toi.', peine],
        [t, 'Dix ans d’huile. Tu m’écoutais râler, tu étais à trois mètres, dans le noir, et tu refaisais tes comptes !', colere],
        [e, 'Tu râlais très bien.', peine],
        [t, 'Montre tes pieds.', colere],
        [e, 'Non.', peur],
        [t, 'Qu’est-ce que c’est que ces chaussettes ?', colere],
        [e, 'J’ai donné les bonnes.', doute],
        [t, 'Évidemment.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        [n, 'Excusez-moi, je sais bien que ce n’est pas le moment, mais vous aviez commencé quelque chose, il y a longtemps, et moi, je suis restée un pied en l’air.', doute],
        [t, 'Ici Tamae, et Eikichi.', pres('joie')],
        [n, 'Ah.', joie],
        [n, 'Merci. Je peux reposer le pied.', peine],
        [e, 'Eikichi. Pardon, je vérifie. Eikichi. Il marche.', joie],
        [t, 'Rentre. Tu gouttes dans l’huile.', loin('joie')],
      ],
    },
  } },

  // La passerelle
  'kiri.nao.matin': { who: 'nao-kiri', start: 'a', nodes: {
    a: {
      say: [
        ['nao', 'La cloche est muette, la chaîne est au fond, la passerelle est ouverte. Et tu sais combien sont allés en ville ?', doute],
        ['hero', 'Combien ?'],
        ['nao', 'Le chat.', ruse],
        ['nao', 'Une dame a apporté des gâteaux. Elle les a posés au milieu de la passerelle, et elle est repartie en courant. Compas a mesuré la distance.', joie],
        ['hero', 'Ils attendent quoi ?'],
        ['nao', 'Qu’on les appelle. Et en bas, ils attendent qu’on leur dise qui appeler. Ça fait deux foules très bien élevées.', peine],
        ['nao', 'Moi, j’y suis allé. J’ai fait douze pas, j’ai dit mon nom à une bitte d’amarrage, et je suis revenu. J’avais oublié mon sac.', ruse],
        ['hero', 'Tu l’as sur le dos.'],
        ['nao', 'Oui.', peine],
        ['nao', 'J’ai promis de rentrer en dernier. À ce train-là, je serai aussi vieux que les biscuits.', joie],
        ['nao', 'Il faudrait les vingt-cinq. D’un coup, dans toute la ville, à la même seconde. Sinon le premier descend tout seul, et les autres regardent ce que ça lui fait.', doute],
        ['hero', 'Je connais quelqu’un qui chuchote très mal.', ruse],
        ['nao', 'Oh non.', joie],
        ['nao', 'Oh si.', joie],
      ],
      pick: [
        { text: 'Je vais chercher la liste chez celui qui l’a écrite.', to: 'oui', do: { start: 'kiri.debarquer' } },
        { text: 'Laissons-les finir les gâteaux.', to: 'refus' },
      ],
    },
    oui: { say: [['nao', 'Il est au bout du quai, derrière les tonneaux. Il se cache très bien. Il dit « pardon » à chaque personne qui passe.', joie]] },
    refus: { say: [['nao', 'D’accord. Je remonte, alors. J’ai oublié mon sac.', ruse]] },
  } },

  'kiri.eikichi.liste': { who: e, start: 'a', nodes: {
    a: {
      say: [
        [e, 'Eikichi. Bonjour. Je vous l’ai dit hier soir, et deux fois ce matin par la fenêtre. Pardon. Eikichi.', joie],
        [e, 'Je ne vais pas plus loin. D’ici, on voit la passerelle. C’est déjà une bonne place.', peur],
        ['hero', 'Il me faut la liste.'],
        [e, 'Elle est faite. Je me suis levé à trois heures. Le même papier. La même plume, je l’ai retrouvée, elle calait la fenêtre.', doute],
        [e, 'J’ai soigné l’écriture.', peine],
        ['hero', 'L’encre tient ?'],
        [e, 'Je les ai regardés sécher, l’un après l’autre. Ils ne sont pas partis. J’avais oublié à quoi ça ressemble, de l’encre sèche. C’est mat.', joie],
        ['hero', 'En bas, il y a un blanc.'],
        [e, 'Il restait de la place. Cette fois, je l’ai laissée.', pres('peine')],
        ['hero', 'Pour la mise en page ?', si('kiri.greffe', 'vous', ruse)],
        [e, 'Elle tombe beaucoup mieux, avec vingt-cinq. Je ne sais pas où j’avais la tête.', si('kiri.greffe', 'vous', joie)],
        [e, 'Et regardez mes mains. J’en ai jusqu’au coude. J’ai frotté, pour voir, et elle ne part pas.', si('kiri.greffe', 'mains', joie)],
        ['hero', 'Et Tamae ?'],
        [e, 'Quand je me le répète, votre nom à moi, enfin, le mien, c’est votre voix que j’entends. J’essaie de mettre celle de Tamae, ça vient doucement.', si('kiri.prenom', 'nom', joie)],
        [e, 'Tamae est restée derrière moi pendant que j’écrivais. Elle disait : tes points. Alors je les mets au fur et à mesure, et c’est beaucoup plus long.', si('kiri.prenom', 'points', joie)],
        [e, 'Vous m’aviez dit : dites-lui, pour l’huile. Elle a fait le total. Je lui dois quatre-vingts merci. Je ne sais pas dans quel sens.', si('kiri.huile', 'dire', joie)],
        [e, 'Elle a trouvé la pile, sous le socle. Elle a dit : la dernière, ce n’est pas toi qui l’as posée. Elle est droite.', si('kiri.huile', 'piece', joie)],
        [e, 'Elle avait gardé mes manches de bureau. Pour les vitres. Le greffier a une trace de savon au coude, vous voyez.', si('kiri.comment', 'greffier', joie)],
        [e, 'Sept lettres. J’ai recompté ce matin, sur la porte. Elle l’a gravé cette nuit. Avec le couteau à pain.', si('kiri.comment', 'place', joie)],
      ],
      pick: [
        { text: 'Venez sur le quai avec moi.', to: 'vient', do: { set: ['kiri.rameur', 'vient'] } },
        { text: 'Restez ici. Je leur dirai que c’est de votre main.', to: 'reste', do: { set: ['kiri.rameur', 'reste'] } },
      ],
    },
    vient: {
      say: [
        [e, 'Ils vont me reconnaître.', peur],
        ['hero', 'Oui.'],
        [e, 'C’est ce que je voulais dire.', peur],
      ],
      to: 'fin',
    },
    reste: {
      say: [
        [e, 'Dites-leur que les accents sont vérifiés.', peine],
        [e, 'Non. Ne dites rien. Donnez le papier dans le bon sens, c’est tout.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        [e, 'Au neuvième, dites à la crieuse de souffler avant. « Hachi. » Ça commence par rien. Si elle n’a pas d’air, on n’entendra que la fin.', pres('peine')],
      ],
      do: { give: 'kiri-liste' },
    },
  } },

  'kiri.osen.passerelle': { who: o, start: 'a', nodes: {
    a: {
      say: [
        [o, 'Je suis venue en toute discrétion ! Est-ce qu’on m’a vue ?', loin('ruse')],
        ['nao', 'On t’a entendue mettre tes chaussures.', joie],
        [o, 'Vingt-cinq noms ! Vent dans le dos ! Donne-moi ça, je les fais en une minute, et ils tombent tous de leur chaise !', joie],
        [c, 'Personne ne crie mon nom sans me demander.', colere],
        [o, 'Mais il est magnifique ! Il y a un accent au bout, on peut s’appuyer dessus !', joie],
        [c, 'Appuie-toi ailleurs, congre.', colere],
        [cu, 'Moi, je voudrais bien. J’ai déjà le G. Compas me l’a donné un soir, après le service. Depuis, je tourne autour.', peine],
        [c, 'Toi, tu voudrais bien de tout.'],
        [cu, 'Il est là-bas, Compas. Derrière les cageots. Il crie le prix du rouget depuis ce matin, et il n’a pas de rouget.', peine],
      ],
      to: 'dispute',
    },
    dispute: {
      say: [
        [c, 'Trois fois ! Trois fois je suis descendue de cette planche avec mes cheveux propres ! « Vous cherchez quelqu’un ? » La quatrième, je la passe assise.', colere],
        [cu, 'Ils ne savaient pas.', peine],
        [c, 'Et moi, je savais, et c’est moi qui disais pardon !', colere],
      ],
      pick: [
        { text: '[Prendre un gâteau sur la passerelle et le lui tendre]', to: 'gateau', do: { set: ['kiri.gateau', 'anis'] } },
        { text: 'Si vous ne descendez pas, qui leur dira qu’il leur manque quelqu’un ?', to: 'ahbon', do: { set: ['kiri.gateau', 'ahbon'] } },
      ],
    },
    gateau: {
      say: [
        [c, 'Je n’ai pas faim.', colere],
        [cu, 'C’est à l’anis.', doute],
        [c, 'Beaucoup ?', doute],
        [cu, 'Beaucoup trop.', peine],
        [c, 'Une petite forte, avec des sabots ? Qui court mal ?', peur],
        ['hero', 'Oui.'],
        [c, 'C’est ma voisine. Je lui dis depuis trente ans qu’elle met trop d’anis.', peine],
      ],
      to: 'liste',
    },
    ahbon: {
      say: [
        [c, 'On leur dit qu’il leur manque quelqu’un, et ils répondent quoi ? « Ah bon ? »', colere],
        [cu, 'J’aime mieux « ah bon » que rien.', peine],
        [c, 'Toi, tu as toujours été facile à nourrir.', peine],
      ],
      to: 'liste',
    },
    liste: {
      say: [
        ['kiri.voile', 'Nous, on porte les sacs, on n’a pas d’avis ! Dans un sens ou dans l’autre ! Nous, on est payées à l’épaule !', { if: { not: 'cloche.kumo' }, mood: 'joie' }],
        ['kiri.tsugumi', 'Moi, je n’ai pas d’avis, je ne suis pas d’ici ! Je. Vous avez entendu ? Du premier coup !', { if: { all: [{ flag: 'cloche.kumo' }, { not: { done: 'kiri.grive' } }] }, mood: 'joie' }],
        [m, 'Et moi, je suis dessus ?', { if: { not: 'kiri.mikan' }, mood: 'doute' }],
        [o, 'Toi, tu me dis ce que tu veux, et je le crie en plus !', { if: { not: 'kiri.mikan' }, mood: 'joie' }],
        [m, 'Je ne sais pas ce que je veux. Je peux avoir deux jours ?', { if: { not: 'kiri.mikan' }, mood: 'peur', shot: 'close' }],
        [m, 'Moi, elle peut me crier tout de suite ! Mikan ! Même sans liste !', { if: { flag: 'kiri.mikan' }, mood: 'joie' }],
        [o, 'Cadeau de la maison !', { if: { flag: 'kiri.mikan' }, mood: 'joie' }],
        [c, 'Et le rameur ? Il envoie son papier, et il se cache.', si('kiri.rameur', 'reste', colere)],
        ['hero', 'Il est derrière les tonneaux. Il n’ose pas.', si('kiri.rameur', 'reste')],
        [c, 'Merlan.', si('kiri.rameur', 'reste', peine)],
        [e, 'Bonjour. Eikichi. C’est moi qui. Enfin, vous savez ce que c’est moi qui.', si('kiri.rameur', 'vient', loin('peur'))],
        [c, 'Toi, tais-toi, et va t’asseoir à côté de Cuisine.', si('kiri.rameur', 'vient', colere)],
        [e, 'Oui.', si('kiri.rameur', 'vient', peine)],
      ],
      to: 'papier',
    },
    papier: {
      say: [
        [o, 'Bon ! Je lis dans ma tête ! Je ne crie pas ! Je lis !', doute],
        ['hero', 'Au neuvième, il faut souffler avant.'],
        [o, 'Je connais mon métier ! Ha…', colere],
        [o, 'Hachi.', pres('peur')],
        [o, 'Il me faisait des grimaces. Sous l’estrade, pendant l’heure des prix. Pour que je rate.', peine],
        [o, 'Je n’ai jamais raté.', peine],
        [c, 'Il est mort, crieuse.', peine],
        [o, 'Alors celui-là, je le crierai plus fort.', colere],
        ['nao', 'Tu viens de parler normalement.', doute],
        [o, 'C’est faux !', loin('colère')],
        [c, 'Donne-nous une heure. Il faut qu’on se dispute entre nous.', epuise],
        [m, 'Viens marcher. Quand ils crient tous, moi je vais voir si la terre est toujours là.', peine],
      ],
      do: { take: 'kiri-liste' },
    },
  } },

  'kiri.nao.choix': { who: 'nao-kiri', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Mousse dit qu’elle dort bien partout. Qu’il ne faut pas choisir à cause d’elle.', { if: { not: 'kiri.mikan' } }],
        ['hero', 'Mikan dit qu’elle dort bien partout. Qu’il ne faut pas choisir à cause d’elle.', { if: { flag: 'kiri.mikan' } }],
        [c, 'Elle dort les poings fermés, et elle compte les pieux.', peine],
        [c, 'Tu lui as raconté la chaîne. Ce matin, pendant que je la coiffais, elle m’a dit : « La Mâchoire a tourné. Il a eu mal. C’est fini. » Moi, tous les ans, je cherche plus long.', si('kiri.promesse', 'tout', peine)],
        [c, 'Le garde du treuil lui a ouvert la grille. Elle s’est assise sur la chaîne. Elle est revenue, elle a dit : « Elle est froide, c’est tout. »', si('kiri.promesse', 'grille', peine)],
        [c, 'Alors je leur ai dit, à eux. Que ce n’était pas une épave. Tu m’avais assez regardée de travers.', si('kiri.corde', 'reproche', doute)],
        [c, 'Alors je leur ai dit, à eux. Que ce n’était pas une épave. J’ai demandé à Cuisine de me tendre une corde pendant que je parlais.', si('kiri.corde', 'tendue', doute)],
        ['nao', 'Ils le savaient, Compas.', joie],
        ['nao', 'Tous. Depuis le premier soir. On sent bien des maillons, sous les pieds. Personne n’osait te dire que tu mentais mal.', joie],
        [c, 'Vingt-quatre menteurs.', colere],
        [c, 'J’ai le meilleur équipage de la côte.', pres('peine')],
        [c, 'Et j’ai fini l’assiette. Elle n’a rien changé à la recette. Elle ne sait plus pour qui, et elle met toujours trop d’anis.', si('kiri.gateau', 'anis', peine)],
        [c, 'Et j’ai repensé à « ah bon ». Il y a une porte, derrière. Elle n’est pas grande, mais elle n’est pas fermée.', si('kiri.gateau', 'ahbon', doute)],
      ],
      to: 'vote',
    },
    vote: {
      say: [
        ['nao', 'Bon. On a voté. Onze pour descendre. Onze pour partir.', doute],
        ['hero', 'Et toi ?'],
        ['nao', 'J’ai voté des deux mains. On m’a retiré le droit.', ruse],
        [c, 'Alors c’est toi qui tranches. Tu n’as personne, sur ce quai.'],
        [c, 'Pardon. Turbot. Ce n’est pas sorti par le bon bout.', peine],
        ['hero', 'Ça va. C’est vrai.', peine],
        ['nao', 'Si Osen crie maintenant, dans cinq minutes ils sont trois cents au pied de la planche. Il y en a qui se sont remariés. Il y en a qui ont loué la chambre.', doute],
        ['nao', 'Et eux, il faudra qu’ils passent au milieu. Avec leurs cheveux propres.', peine],
        [c, 'Si elle crie quand on est dehors, personne ne nous retient. Et il y aura des vieux sur un quai vide, avec un prénom dans la bouche et une voile qui rapetisse.', peine],
        ['nao', 'J’ai cherché une troisième solution toute la nuit. J’ai trouvé un calembour.', peine],
        [c, 'Il était mauvais.'],
      ],
      pick: [
        { text: 'Vous restez. Osen crie maintenant, et on double les amarres.', to: 'quai', do: { set: ['kiri.choix', 'quai'] } },
        { text: 'Le navire est à vous. Osen criera quand vous serez dehors.', to: 'large', do: { set: ['kiri.choix', 'large'] } },
      ],
    },
    quai: {
      say: [
        [c, 'Maintenant ?', peur],
        [c, 'Alors doublez-les devant. Et serrez. Que celui qui veut se sauver soit obligé de demander un couteau.', ruse],
        ['nao', 'Compas. Tes mains.', doute],
        [c, 'C’est le clapot.'],
        ['nao', 'On est sur la pierre.', peine],
        [c, 'On descend les coffres, les vivres et Cuisine. Lui en dernier, il va vouloir prendre la marmite dans ses bras. Et toi, morue, tu ouvres le passage jusqu’aux portes.', colere],
        [c, 'Vingt-cinq portes. Hachi en a une aussi.', peine],
        ['shinobi.chojuro', 'Je peux prendre la marmite ?'],
        [c, 'Tu tiens à tes doigts ?'],
        ['shinobi.chojuro', 'Une anse chacun, alors. Je préfère qu’il ait une main libre en arrivant chez lui.'],
      ],
    },
    large: {
      say: [
        [c, 'À nous ? Le navire ? Avec un papier ?', doute],
        ['nao', 'Le capitaine l’a signé cette nuit. Il attendait que quelqu’un dise la phrase. Il en a trois copies dans la manche.', joie],
        [c, 'On reviendra samedi.', peur],
        ['nao', 'Tu n’es pas obligée.', doute],
        [c, 'Je sais, hareng. C’est pour ça. On reviendra samedi. Exprès.', pres('peine')],
        [c, 'Il me faut de l’eau, du sel, de la toile. Et une plaque. Gravée, pas peinte. « L’Aigrette. » Tu tapes jusqu’à ce que le bois demande grâce.', colere],
        ['shinobi.chojuro', 'Je te tiens la planche, {nom}.'],
        ['nao', 'Écarte les pouces. J’ai déjà vu {nom} avec un marteau.', ruse],
        ['shinobi.chojuro', 'Je tiens le bois par en dessous. Fais les lettres assez grandes pour qu’on les lise depuis le phare.'],
      ],
    },
  } },

  'kiri.osen.rappel': { who: o, start: 'a', nodes: {
    a: {
      say: [
        [o, 'Ici Osen !', loin('calme')],
        [o, 'Ce n’est pas une annonce ! C’est un rappel !', loin('colère')],
        [o, 'Otaké !', loin('colère')],
        ['kiri.umeko', 'Otaké ! Dix-neuf ! Dix ans d’absence, et pas un mot d’excuse !', loin('colère')],
        [c, 'J’étais malade.', peine],
        [o, 'Gohei !', loin('colère')],
        [mk, 'Plus fort !', loin('peur')],
        [o, 'Gohei !', loin('colère')],
        [mk, '(C’est lui. C’est les bras croisés.)', peine],
        [cu, 'Bonjour, Murmure.', pres('peine')],
        [mk, '(Il faut écrire à Suzu. Qu’est-ce que je lui mets ? « On a retrouvé le poisson » ?)', joie],
      ],
      to: 'suite',
    },
    suite: {
      say: [
        ['kiri.tasuke', 'Trente-sept et quart ! C’était Otaké, trente-sept et quart ! Et moi, je lui ai demandé si elle était de passage !', loin('peine')],
        [c, 'Tu avais raison pour le quart.', joie],
        ['kiri.tasuke', 'Les gauches sont derrière ma porte ! Elle n’est pas fermée ! Il n’y a qu’à pousser !', { if: { done: 'kiri.bottes' }, mood: 'joie', shot: 'wide' }],
        ['nao', 'Il y a une dame qui court. Elle a trois pièces dans la main. Elle crie quelque chose, je n’entends pas.', doute],
        ['hero', '« Votre monnaie. »', peine],
        [o, 'Ha…', peur],
        [o, 'Il ne sort pas. Je n’ai jamais raté un nom. Il ne sort pas.', pres('peur')],
      ],
      pick: [
        { text: '[Prendre de l’air avec elle, et crier]', to: 'ensemble', do: { set: ['kiri.cri', 'ensemble'] } },
        { text: 'Il est sous l’estrade. Il vous fait une grimace.', to: 'grimace', do: { set: ['kiri.cri', 'grimace'] } },
      ],
    },
    ensemble: { say: [['hero', 'Hachi !', loin('colère')], [o, 'Hachi !', loin('colère')]], to: 'present' },
    grimace: { say: [[o, 'Arrête. Arrête, je vais rire.', peine], [o, 'Hachi !', loin('joie')]], to: 'present' },
    present: {
      say: [
        ['nao', 'Personne ne bouge.', loin('peine')],
        [c, 'Présent !', loin('colère')],
        [m, 'Et son seau aussi !', loin('peine')],
        [c, 'Il est présent, crieuse. Continue.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['nao', 'Vingt-trois. Vingt-quatre. Sa voix accroche.', peur],
        ['nao', 'Vingt-cinq.', pres('joie')],
        [o, 'Voilà.', epuise],
        ['nao', 'Tu as entendu ?', doute],
        ['nao', 'Elle a chuchoté.', peine],
        [c, 'Bon. Ils sont trois cents, et ils pleurent tous au milieu du chemin. Qui m’ouvre ça ?', peur],
      ],
    },
  } },

  'kiri.osen.large': { who: o, start: 'a', nodes: {
    a: {
      say: [
        [o, 'Ils sont à combien ?', doute],
        ['nao', 'Deux encablures. On lit encore la plaque. {nom}, tu as tapé fort.', joie],
        [o, 'J’ai promis d’attendre. Je déteste attendre. C’est la première fois que j’ai quelque chose à dire et que je me tais.', peine],
        ['nao', 'Trois. On voit la voile. On ne voit plus les visages.', loin('peine')],
        [o, 'Ici Osen !', loin('calme')],
        [o, 'Ce n’est pas une annonce ! C’est un rappel !', loin('colère')],
        [o, 'Otaké !', loin('colère')],
        ['kiri.umeko', 'Otaké ! Dix-neuf ! Revenez ici tout de suite, je vous dois un point !', loin('peur')],
        ['nao', 'Avec ce vent, elle n’entendra que la fin.', doute],
        [c, 'Samedi ! Gardez-moi de la soupe !', loin('joie')],
        [o, 'Gohei !', loin('colère')],
        [mk, '(C’est lequel ?)', peur],
        ['nao', 'Le plus gros des points. À l’arrière.'],
        [mk, '(Il a les bras croisés.)', pres('peine')],
        [mk, 'Rouget !', loin('colère')],
        [mk, 'Rouget, six !', loin('peine')],
        [cu, 'Plus fort !', loin('joie')],
        [mk, '(J’ai jusqu’à samedi pour ramener Suzu. Elle va me tuer. Après, elle va courir.)', joie],
      ],
      to: 'suite',
    },
    suite: {
      say: [
        ['nao', 'Il y a une dame, au bout du quai. Elle a trois pièces dans la main. Elle les tend. Il n’y a que de l’eau devant elle, et elle les tend.', peine],
        ['hero', 'Madame ! Ils reviennent samedi !', loin('peur')],
        ['nao', 'Elle ne baisse pas la main.', peine],
        ['nao', 'Huit. Le prochain, c’est le neuvième.', doute],
        [o, 'Celui-là n’est pas sur le bateau.', pres('peur')],
        [o, 'Je le crie vers où ?', peur],
      ],
      pick: [
        { text: '[Prendre de l’air avec elle, et crier vers l’eau]', to: 'ensemble', do: { set: ['kiri.cri', 'ensemble'] } },
        { text: 'Vers l’estrade. Il est dessous, il vous fait une grimace.', to: 'grimace', do: { set: ['kiri.cri', 'grimace'] } },
      ],
    },
    ensemble: { say: [['hero', 'Hachi !', loin('colère')], [o, 'Hachi !', loin('colère')]], to: 'present' },
    grimace: {
      say: [
        [o, 'Il va me faire rater. Il tire la langue.', peine],
        ['hero', 'Vous n’avez jamais raté.'],
        [o, 'Hachi !', loin('joie')],
        ['nao', 'Elle a ri au milieu. Tu as entendu ?', peine],
      ],
      to: 'present',
    },
    present: {
      say: [
        ['nao', 'Rien. Ils sont trop loin.', doute],
        [o, 'Tais-toi. Sur l’eau, une voix, ça met le temps.', peur],
        [c, 'Présent !', loin('colère')],
        [cu, 'Présent !', loin('peine')],
        [m, 'Présent ! Et son seau aussi !', loin('joie')],
        ['nao', 'Ils s’y sont mis à vingt-quatre.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['nao', 'Vingt-trois. Vingt-quatre. La voile passe les Dents.', loin('doute')],
        ['nao', 'Vingt-cinq.', peine],
        [o, 'Le dernier, je l’ai chuchoté.', pres('épuisé')],
        ['nao', 'Je l’ai entendu, moi.', doute],
        [o, 'Toi, tu étais à côté.', peine],
        [o, 'Je vais chercher une chaise à la dame.', peine],
      ],
    },
  } },

  'kiri.gennai.juge': { who: g, start: 'a', nodes: {
    a: {
      say: [
        [g, 'Tout est arrivé entier, et dans l’ordre. J’ai mis « irréprochable ». Je n’avais jamais écrit ce mot, il a fallu que je le cherche.', si('epreuve.kiri.debarquer', 3, joie)],
        [g, 'Vous avez livré un marin à la mauvaise dame. Elle l’a gardé à dîner. J’ai classé.', { if: { all: [{ is: ['epreuve.kiri.debarquer', 1] }, quai] }, mood: 'épuisé' }],
        [g, 'Une caisse, un tonneau et la moitié du sel sont restés dans le port. J’ai noté : marée.', { if: { all: [{ is: ['epreuve.kiri.debarquer', 1] }, large] }, mood: 'épuisé' }],
        [g, 'J’ai préparé une chaise, trois dates et de quoi écrire. Il ne manque que le juge.'],
        ['hero', 'Pour juger qui ?'],
        [g, 'L’officier de garde.', peur],
        [g, 'Je suis allé voir la navigatrice. J’ai dit : c’était moi. Elle a dit : je sais, mets-toi à l’abri, tu gouttes.', si('kiri.aveu', 'envoye', peine)],
        [g, 'Vous me l’avez dit en une phrase. Je l’ai recopiée dans le registre. J’avais prévu dix lignes. Il en reste neuf.', si('kiri.aveu', 'dit', peine)],
        ['hero', 'Et Kansuke ?'],
        [g, 'Kansuke connaît mon ordre par cœur, maintenant. Il me l’a récité, la main sur le treuil. Puis il a demandé si on pouvait garder la petite planche.', si('kiri.kansuke', 'lu', peine)],
        [g, 'Kansuke m’a demandé pourquoi vous aviez lu quatorze lignes en une seule. J’ai répondu : par gentillesse. Il a dit : alors c’est grave.', si('kiri.kansuke', 'tu', peine)],
        ['hero', 'Il y a toute une ville pour ça.'],
        [g, 'J’ai demandé au poissonnier de me juger. Il a dit qu’il n’avait pas le temps, que son beau-frère mangeait.', { if: quai, mood: 'doute' }],
        [g, 'J’ai signé leur départ. Ma main a fait une boucle au G. Elle ne m’avait pas demandé.', { if: large, mood: 'doute' }],
        ['shinobi.mei', 'Capitaine, j’ai apporté mes ordres de travaux. Le quai neuf sera creusé cet hiver.'],
        [g, 'Même s’ils décident de rester à terre ?', { if: quai }],
        [g, 'Même s’ils ne reviennent pas samedi ?', { if: large }],
        ['shinobi.mei', 'Oui. Et cette fois j’ai pu remplir la dernière case. « Port d’attache de l’Aigrette. »', peine],
      ],
      pick: [
        { text: 'Ce n’est pas à moi de vous juger.', to: 'non', do: { set: ['kiri.juge', 'non'] } },
        { text: 'Vous voudriez qu’on vous donne combien ?', to: 'combien', do: { set: ['kiri.juge', 'combien'] } },
      ],
    },
    non: {
      say: [
        [g, 'C’est ce qu’a dit la boulangère. Et la doyenne. Et un enfant à qui je n’avais rien demandé.', epuise],
        [g, 'On ne peut pas me laisser comme ça, avec une chaise vide. Ce n’est pas réglementaire.', pres('peine')],
      ],
      to: 'fin',
    },
    combien: {
      say: [
        [g, 'Quarante.', pres('peine')],
        ['hero', 'Quarante quoi ?'],
        [g, 'J’ai compté quarante tours. La navigatrice a compté quarante personnes. Je n’avais jamais posé les deux l’un à côté de l’autre.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        [g, 'Épelez-moi encore votre ami, tant que vous êtes là.', si('kiri.gennai', 'ami')],
        ['hero', 'N, A, O.', si('kiri.gennai', 'ami')],
        [g, 'Il reste sur la page. Regardez. Il est là.', si('kiri.gennai', 'ami', joie)],
        ['nao', 'Capitaine ! On décharge à tâtons, ici ! Il y a quelqu’un pour nous éclairer ?', { if: quai, mood: 'joie', shot: 'wide' }],
        ['nao', 'Capitaine ! Il reste trente caisses à rentrer et on n’y voit rien ! Il y a quelqu’un pour nous éclairer ?', { if: large, mood: 'joie', shot: 'wide' }],
        ['hero', 'Allez tenir la lanterne.'],
        [g, 'C’est la peine ?', doute],
        ['hero', 'C’est la lanterne.'],
        [g, 'Jusqu’à quand ?'],
        ['hero', 'Jusqu’à ce qu’on y voie.'],
        [g, 'Bien. Article… Non. Bien.', pres('peine')],
      ],
    },
  } },

  'kiri.nao.chambre': { who: 'nao-kiri', start: 'a', nodes: {
    a: {
      say: [
        ['nao', 'Attention. Tu as le pied sur un anniversaire.', joie],
        ['hero', 'C’est quoi, tout ça ?'],
        ['nao', 'Le courrier qui n’avait plus personne au bout. Le bureau gardait tout. J’ai une demande en mariage, trois lacets et une facture de parapluie.', joie],
        ['nao', 'Je trie, je distribue. Et puis je rentre au relais.', doute],
        ['nao', 'Hier soir, j’ai recompté ma tournée. Vingt-six personnes savent qui je suis. Tu es en haut de la page, avec deux croix. Une par tour.', si('kiri.tournee', 'portes', joie)],
        ['nao', 'Hier soir, j’ai recompté ma tournée. Vingt-six personnes savent qui je suis. Ça fait beaucoup d’escaliers. Je commence par celui qui grince.', si('kiri.tournee', 'une', joie)],
        ['hero', 'Tu as préparé une phrase ?'],
        ['nao', '« Bonjour. »', pres('peur')],
        ['nao', 'J’ai des versions plus longues. Elles se cassent la figure au deuxième mot.', ruse],
        ['nao', 'Je monterai l’escalier en tapant des pieds. Je resterai sur la marche qui grince. Si Mio me dit « monsieur », je redescends, et je recommence. J’ai toute la semaine.', peine],
        ['nao', 'Garde la clochette encore un peu. Comme ça, il y en a un des deux qui est obligé de rejoindre l’autre.', si('kiri.nao', 'clochette', joie)],
        ['nao', 'Et la clochette ? C’est pour aujourd’hui ?', si('kiri.nao', 'colere', doute)],
        ['hero', 'Au relais. Pas avant.', si('kiri.nao', 'colere')],
        ['nao', 'Donc tu ne m’en veux plus que sur la longueur du trajet.', si('kiri.nao', 'colere', joie)],
        ['nao', 'Le rameur m’aide pour les adresses. Il écrit, je lèche. Je ne lui ai rien pardonné. On fait juste le courrier.', si('kiri.vu', 'liste', peine)],
        ['nao', 'La petite couverture, tu ne la poses pas près des sacs. Je serais capable de la livrer.', si('kiri.vu', 'couverture', joie)],
      ],
      to: 'enface',
    },
    enface: {
      say: [
        ['nao', 'Osen n’a plus de voix. Elle fait des gestes. On la comprend de l’autre bout de l’avenue.', { if: quai, mood: 'joie' }],
        ['nao', 'Osen n’a plus de voix. Elle a porté de la soupe à la dame aux trois pièces, et elle s’est assise à côté. Elles attendent samedi. On n’a jamais entendu un silence pareil.', { if: large, mood: 'peine' }],
        ['nao', 'Et ta voix à toi, pour « Hachi », elle est montée jusqu’au marché. Un monsieur a cru que c’était le prix des huîtres.', si('kiri.cri', 'ensemble', joie)],
        ['nao', 'Elle raconte à tout le monde qu’elle a ri au milieu d’un nom. Par gestes, ça prend la matinée.', si('kiri.cri', 'grimace', joie)],
        ['hero', 'Et le capitaine ?'],
        ['nao', 'Le capitaine est debout depuis hier, avec sa lanterne. J’ai voulu la lui reprendre. Il m’a dit : trente-huit, trente-neuf, encore une. Je ne sais pas ce qu’il compte.', si('kiri.juge', 'combien', peine)],
        ['nao', 'Le capitaine est debout depuis hier, avec sa lanterne. Une dame a vu la chaise vide, elle s’est assise dessus pour le regarder. Elle n’a rien dit. Elle est restée jusqu’au matin.', si('kiri.juge', 'non', peine)],
        ['nao', 'Tiens, c’est bizarre. Celle-là est d’hier. « À ceux d’en face. » Pas de rue, pas de nom.', doute],
        ['hero', 'Elle dit quoi ?'],
        ['nao', 'Je n’ouvre plus le courrier des autres. Jamais. Mais ils ont écrit au dos : « Et vous, cette nuit-là, vous faisiez quoi ? »', peur],
        ['nao', 'C’est la quatrième depuis ce matin.', peur],
      ],
      to: 'phrase',
    },
    phrase: {
      say: [
        ['nao', 'D’habitude, je dis ça en marchant. Mais si je lâche le tas, les factures partent à l’eau.', doute],
        ['nao', 'Ma phrase, celle de la lettre. Je l’ai toujours. Je me la dis le soir, et maintenant elle est encore là le matin.', peine],
        ['hero', '« Cet enfant n’est pas orphelin. »', peine],
      ],
      to: 'sait',
    },
    laisse: {
      say: [
        ['hero', 'Laisse, Nao.', peine],
        ['nao', 'Je laisse. Tu vois, je laisse.', joie],
        ['nao', 'Non, je n’y arrive pas.', peine],
        ['nao', 'Parce que ça veut dire une porte. Un paillasson. Quelqu’un qui crie « tes chaussures ». Quelque part où la pluie sent la colle.', doute],
        ['hero', 'Arrête.', peur],
        ['nao', 'Cet enfant n’est pas orphelin. Alors qui dort dans ta chambre, là-bas ?', pres('doute')],
      ],
    },
    sait: {
      if: { flag: 'ame.sait' }, else: 'laisse',
      say: [
        ['hero', 'J’ai revu la maison.', peine],
        ['nao', 'Et ta chambre, là-bas ? Qui dort dedans, quand tu n’y es pas ?', doute],
        ['hero', 'Personne. Ils l’ont louée un mois, une fois, à un marchand de sel. Il est parti en demandant pardon.'],
        ['nao', 'Pardon à qui ?', joie],
        ['hero', 'Il n’a pas su dire.'],
        ['hero', 'Sur la porte, il y a des traits de crayon. Le dernier m’arrive au coude.', pres('peine')],
        ['nao', 'Et au-dessus ?', doute],
        ['hero', 'Rien. Du bois.'],
        ['nao', 'Il faudra y retourner avec un crayon.', joie],
      ],
    },
  } },
}

const V = {
  treuil: port('school', -4, 0, 'Banc du treuil', { r: 5 }), volant: port('school', 0, 0.5, 'Volant du treuil'),
  passe: port('shrine', -12, 0, 'Bout de la passe', { r: 5 }), bord: port('shrine', -9, 0, 'Bord de la passe'),
  phare: port('light', -4, 0, 'Pied du phare', { r: 5 }), rampe: port('light', 1, 0.5, 'Rampe du phare'), manivelle: port('light', -2, -4, 'Second treuil'), eau: port('light', -12, 1, 'Ponton du phare', { r: 5 }),
  quai: port('crane', 0, 0, 'Quai neuf', { r: 5 }), planche: port('crane', -1, 0, 'Bas de la passerelle'), tonneaux: port('crane', 13, 6, 'Tonneaux du quai neuf'),
}
const promenade = { kind: 'walk', who: m, to: port('crane', 0, 108, 'Bout des chantiers', { r: 5 }), goal: 'Marche avec Mousse jusqu’au bout des chantiers.' }
const paniers = [
  [m, 'Compas croit que je dors, la nuit. Elle a dit à Cuisine : dans le deuxième panier, il y avait des draps.', doute],
  ['hero', 'C’est ce qu’elle dit.'],
  [m, 'Une dame court sur des cailloux, la mer monte, et elle retourne chercher des draps.', peine],
  [m, 'Compas ment très mal. Mais ça lui fait du bien, alors je la laisse.', ruse],
  ['hero', 'Et toi, tu crois qu’il y avait quoi ?'],
  [m, 'Quelque chose de lourd. Puisqu’elle était en retard.', peine],
  [m, 'S’ils partent, je n’aurai plus de terre. S’ils restent, je n’aurai plus de mer. Dis-leur que je dors bien partout. Je ne veux pas que ce soit ma faute.', peine],
]
const plaque = { at: port('crane', 13, 6, 'Tonneaux du quai neuf'), name: 'Vieille plaque', note: 'Le nom du bac a été raboté jusqu’au blanc. Au dos, onze tailles au couteau, une par anniversaire. La plus haute est de ce matin.' }

// Le soir ou la nuit : une attente du matin ne se montre que dans ce cas.
const tard = { hour: [1, 2] }
export const quests = {
  'kiri.chaine': {
    kind: 'main', rank: 'B', title: 'Qui a levé la chaîne ?', hook: 'La petite du bord a passé la main sous la coque. Elle a trouvé quelque chose à la taille de son bras.', if: { done: 'kiri.noms' }, from: { who: m, talk: 'kiri.mousse.rainure' },
    steps: [
      { kind: 'wait', hour: 0, if: tard, at: port('crane', -1, 0, 'Quai neuf', { r: 5 }), goal: 'Le jour, Compas a toujours les mains prises. Attends le matin au quai neuf.' },
      { kind: 'talk', who: c, talk: 'kiri.compas.retour', goal: 'Demande à Compas d’où vient la rainure. Attends qu’elle ait les mains prises.' },
      { kind: 'fight', foe: 'kiri.treuil', at: port('school', -1, -1, 'Porte du treuil', { r: 5 }), goal: 'Kansuke défend une porte que personne n’a jamais attaquée. Donne-lui enfin l’occasion.' },
      {
        kind: 'trial', game: 'enquete', at: V.treuil, goal: 'Trouve qui a tourné le treuil, la nuit de la tempête.',
        with: {
          question: 'Qui a levé la chaîne devant le bac ?',
          witnesses: [
            { who: k, talk: 'kiri.temoin.kansuke' },
            { who: n, talk: 'kiri.temoin.nobue' },
            { who: 'kiri.oshima', talk: 'kiri.temoin.oshima' },
            { who: t, talk: 'kiri.temoin.tamae' },
          ],
          clues: [
            { id: 'maillon', at: port('school', 13, -6, 'Chaîne au bord du canal'), name: 'Maillon clair', note: 'Quatre cents maillons roux, et un gris. On l’a changé. L’ancien a cédé d’un coup, du côté de la mer.' },
            { id: 'journal', at: port('school', -4, 0, 'Pupitre du bureau'), name: 'Journal du port', note: '« Passe fermée sur ordre. » Puis vingt-cinq blancs, de longueurs différentes. Et tout en bas, là où signe le greffier, un vingt-sixième.' },
            { id: 'gants', at: port('school', -12, 2, 'Casier des officiers'), name: 'Gants du casier quatre', note: 'Cuir d’officier, pointure étroite. Les paumes sont usées jusqu’à la doublure, les doigts presque neufs. Kansuke n’y passerait pas le pouce.' },
            { id: 'gonds', at: port('school', 5, -1.5, 'Grille du treuil'), name: 'Gonds graissés', note: 'L’huile est de cette semaine. Devant le volant, la pierre est creusée en demi-cercle par des bottes étroites. Quelqu’un tourne encore, ici, et pour rien.' },
          ],
          lies: [{ who: 'kiri.oshima', clue: 'maillon', reply: 'L’ancien ? Il traînait sur le quai, un matin. Il me sert de poids. Trois livres. Bon. Deux et demie. Dix ans que je vole la halle avec ton indice.' }],
          culprits: [
            { who: g, text: 'Il cite tous les articles, sauf celui qui dit à quoi sert le treuil.' },
            { who: k, text: 'Il a la clé, il a les épaules, et il parle du temps qu’il fait.' },
            { who: n, text: 'Elle éclairait la passe. On n’a rien pu faire sans qu’elle le voie.' },
          ],
          truth: g,
        },
      },
      { kind: 'talk', who: k, talk: 'kiri.kansuke.ordre', goal: 'L’ordre est cloué au-dessus de la porte. Demande à Kansuke ce qu’il dit.' },
      { kind: 'wait', hour: 1, at: V.treuil, goal: 'Attends le crépuscule sur le banc, près du treuil.' },
      { kind: 'talk', who: g, talk: 'kiri.gennai.quarante', at: V.volant, goal: 'Le capitaine est là. Il a les yeux ouverts et il ne te voit pas.' },
      { kind: 'talk', who: c, talk: 'kiri.compas.lequel', goal: 'Compas voulait savoir la première. Retourne la voir au quai neuf.' },
    ],
    reward: [{ xp: 180 }, { money: 45 }, { give: 'kiri-maillon' }, { bond: [c, 1] }],
  },
  'kiri.passeur': {
    kind: 'main', rank: 'B', title: 'Celui qui rame', hook: 'Quelqu’un paie l’huile de trois lanternes, en secret. Tamae a décidé d’en oublier une.', if: { done: 'kiri.chaine' }, from: { who: t, talk: 'kiri.tamae.huile' },
    steps: [
      {
        kind: 'find', goal: 'Regarde sous le socle des trois lanternes payées.',
        spots: [
          { at: port('shrine', -6, 3, 'Première lanterne'), name: 'Neuf pièces', note: 'Empilées de la plus grande à la plus petite. Dessous, un reçu : « Huile, un mois. De la part de », et un blanc de sept lettres.' },
          { at: port('shrine', 5, 0, 'Lanterne du milieu'), name: 'Reçu sous une coquille', note: 'Une huître tient le papier contre le vent. La ficelle fait un nœud de batelier, serré par des doigts de bureau : les deux bouts ont la même longueur.' },
          { at: port('shrine', -13, 4, 'Lanterne du bout'), name: 'Pièces mouillées', note: 'Le compte y est. Dans les algues du quai, une barque a laissé sa marque, toujours au même endroit. Aucun pas n’en descend.' },
        ],
      },
      { kind: 'wait', hour: 2, at: V.passe, goal: 'Attends la nuit au bout de la passe, là où l’eau tourne.' },
      { kind: 'talk', who: p, talk: 'kiri.passeur.lanternes', at: V.bord, goal: 'Quelqu’un remplit la lanterne que Tamae a oubliée exprès.' },
      { kind: 'trial', game: 'echo', at: V.passe, goal: 'Suis sa lanterne et réponds aux balises à sa place.' },
      { kind: 'go', at: V.phare, goal: 'Suis la barque par le quai, jusqu’au pied du phare.' },
      { kind: 'talk', who: p, talk: 'kiri.passeur.cafe', goal: 'Le Passeur a mis de l’eau à chauffer. Rejoins-le sur son ponton.' },
      {
        kind: 'find', goal: 'Regarde ce qu’il a rangé sur ses étagères.', do: { give: 'kiri-couverture' },
        spots: [
          { at: port('light', -12.5, 2, 'Étagère du haut'), name: 'Choses sans personne', note: 'Un sifflet, une truelle, un chausson de danse, une dent de lait dans du coton. Sous chaque chose, une étiquette refaite de la semaine. Toutes blanches.' },
          { at: port('light', -6, 3.5, 'Rangée de tasses'), name: 'Vingt-cinq tasses', note: 'Un prénom gravé au clou sur chacune. Elles n’ont jamais servi. Il les essuie pourtant : le chiffon est encore humide.' },
          { at: port('light', 1, -1, 'Porte-linge'), name: 'Deux clous', note: '« Chaussettes, deux paires », gravé dans la planche. Il en reste une, reprisée par-dessus la reprise.' },
          { at: port('light', -12, -5, 'Étagère du bas'), name: 'Petite couverture bleue', note: 'Pliée en huit, de quoi couvrir quelqu’un de six ans. Au-dessus, la corde à linge a fini par creuser le mur.' },
        ],
      },
      { kind: 'wait', hour: 0, if: tard, at: V.eau, goal: 'Attends le jour sur le ponton du phare.' },
      { kind: 'talk', who: 'nao-kiri', talk: 'kiri.nao.pointure', at: port('light', -3, 1, 'Pied du phare'), goal: 'Nao est venu jusqu’au phare par hasard. Dis-lui ce que tu as vu.' },
    ],
    reward: [{ xp: 190 }, { money: 45 }, { give: 'kiri-bouton-rendu' }, { bond: ['nao', 1] }],
  },
  'kiri.phare': {
    kind: 'main', rank: 'A', title: 'Un phare sans lumière', hook: 'Il est midi, et la gardienne du phare est debout. Rien que ça, c’est mauvais signe.', if: { done: 'kiri.passeur' }, from: { who: n, talk: 'kiri.nobue.meche' },
    steps: [
      { kind: 'wait', hour: 0, if: tard, at: V.phare, goal: 'Sans lumière, tu ne trouveras rien ici. Attends le jour au pied du phare.' },
      {
        kind: 'find', goal: 'Cherche qui a éteint le phare.',
        spots: [
          { at: port('light', 4, -1, 'Bas de l’escalier'), name: 'Mèche tranchée', note: 'Coupée net, en biais, par quelqu’un qui taille ses plumes. Il a mis un mouchoir dessous pour ne pas tacher la marche.' },
          { at: port('light', -4, 0, 'Seuil du phare'), name: 'Goutte de cire', note: 'Blanche, sans odeur, lisse comme un ongle. Elle a gardé le pli d’un doigt de gant.' },
          { at: port('light', -12, 2, 'Brasero éteint'), name: 'Ordre à moitié brûlé', note: '« …le navire avec son journal de bord, avant que le bureau du port ne le lise. La lumière d’abord. La marée fera le reste. » Le tampon est une écluse. Il vient de chez toi.' },
        ],
      },
      { kind: 'talk', who: t, talk: 'kiri.tamae.lumiere', at: V.rampe, goal: 'Une charrette de lanternes arrive au phare. Aide Tamae à la vider.' },
      { kind: 'wait', hour: 2, at: V.phare, goal: 'Attends la grande marée au pied du phare.' },
      { kind: 'talk', who: n, talk: 'kiri.nobue.derive', goal: 'Nobué a vu quelque chose dans la passe.' },
      { kind: 'chapter', n: 9, at: V.eau, goal: 'Prends la barque et rattrape le navire avant les Dents.', with: { lost: 'l’équipage sans nom', twist: 'brume' } },
      { kind: 'fight', foe: 'kiri.passeur', at: V.phare, goal: 'Le Passeur barre la porte de la cloche. Passe.' },
      { kind: 'talk', who: g, talk: 'kiri.gennai.ouvre', at: V.manivelle, goal: 'Le navire attend devant la chaîne. Trouve Gennai au second treuil.' },
      {
        kind: 'find', goal: 'Fais taire la cloche avec la rame du Passeur.', do: { bell: 'kiri' },
        spots: [
          { at: port('light', -12.5, 2, 'Battant de la cloche'), name: 'Rame du Passeur', note: 'Elle entre en travers, le côté usé vers toi. La cloche pousse une fois, deux fois. Puis on entend la pluie, et une mouette qui n’osait pas.' },
          { at: port('light', -6, 3.5, 'Flanc de la cloche'), name: 'Vingt-six objets', note: 'Pris dans le bronze : une aiguille à voile, un couteau à huîtres, un hochet, vingt-deux autres. Et un plumier de cuivre, gravé : « N’oublie pas tes points. T. »' },
          { at: port('light', -12, -5, 'Bord de la cloche'), name: 'Creux vide', note: 'Un petit rond, à la taille d’une clochette de courrier. Celle qui devait y fondre est dans ta poche.' },
        ],
      },
      { kind: 'talk', who: t, talk: 'kiri.tamae.rampe', at: V.rampe, goal: 'La cloche ne sonne plus. Va retrouver Tamae sur la rampe.' },
      { kind: 'talk', who: t, talk: 'kiri.tamae.prenom', at: V.rampe, goal: 'Quelqu’un a monté une marche de trop. Retourne-toi.' },
      { kind: 'wait', hour: 0, if: tard, at: V.phare, goal: 'Quarante lanternes à éteindre, une par une. Quand tu auras fini, il fera jour.' },
    ],
    reward: [{ xp: 300 }, { money: 60 }, { give: 'kiri-lampion' }, { bond: [t, 1] }],
  },
  'kiri.debarquer': {
    kind: 'main', rank: 'A', title: 'La passerelle', hook: 'La passerelle est ouverte. Pour l’instant, seul le chat est allé en ville.', if: { done: 'kiri.phare' }, from: { who: 'nao-kiri', talk: 'kiri.nao.matin' },
    steps: [
      { kind: 'wait', hour: 0, if: tard, at: V.quai, goal: 'À cette heure, il n’y a que le chat. Attends le jour au quai neuf.' },
      { kind: 'talk', who: e, talk: 'kiri.eikichi.liste', at: V.tonneaux, goal: 'Eikichi se cache derrière les tonneaux du quai. Demande-lui la liste.' },
      { kind: 'talk', who: o, talk: 'kiri.osen.passerelle', at: V.planche, goal: 'La crieuse est venue en secret, tout le quai est au courant. Porte-lui la liste.' },
      {
        ...promenade, if: { not: 'kiri.mikan' },
        lines: [
          [m, 'Ça, c’est du sol. Ça aussi. Ça ne s’arrête pas, votre truc ?', joie],
          ['hero', 'Ça fait le tour. On finit par revenir.'],
          [m, 'Nous aussi, on faisait le tour. Mais vous, quand vous revenez, on vous dit bonjour.', peine],
          [m, 'Ce soir, ils auront tous un nom, et ils vont me regarder avec des têtes gentilles. « Mousse », c’est quoi ? Une chose qui pousse sur les choses.', colere],
          ['hero', 'Sans racines. Et on n’arrive jamais à l’enlever.'],
          [m, 'Jamais ?', doute],
          ['hero', 'On gratte, elle revient.'],
          [m, 'Bon. Alors je le garde encore un peu.', joie],
          ...paniers,
        ],
      },
      {
        ...promenade, goal: 'Marche avec Mikan jusqu’au bout des chantiers.', if: { flag: 'kiri.mikan' },
        lines: [
          [m, 'Ici Mikan, je passe à gauche ! Tu as vu ? La dame s’est poussée ! Elle s’est poussée pour Mikan !', joie],
          ['hero', 'Elle a dit bonjour, aussi.'],
          [m, 'Oui, mais ça, ici, ils le disent aux seaux.', ruse],
          [m, 'Ça, c’est du sol. Ça aussi. Ça ne s’arrête pas, votre truc ?', doute],
          ['hero', 'Ça fait le tour. On finit par revenir.'],
          [m, 'Nous aussi, on faisait le tour. Mais vous, quand vous revenez, on vous reconnaît.', peine],
          ...paniers,
        ],
      },
      { kind: 'talk', who: 'nao-kiri', talk: 'kiri.nao.choix', goal: 'L’équipage a fini de se disputer. Rejoins Nao et Compas.', leave: true },
      { kind: 'talk', if: quai, who: o, talk: 'kiri.osen.rappel', at: V.planche, goal: 'Osen a pris son souffle. Va à côté d’elle.' },
      { kind: 'trial', if: quai, game: 'convoi', at: V.quai, goal: 'Ouvre un passage à l’équipage, de la passerelle jusqu’aux portes.', with: { cargo: 'vingt-cinq marins', twist: 'brume' } },
      { kind: 'trial', if: large, game: 'convoi', at: V.quai, goal: 'Amène les vivres au navire avant que la marée tourne.', with: { cargo: 'les vivres du large', twist: 'brume' } },
      { kind: 'talk', if: large, who: o, talk: 'kiri.osen.large', at: V.planche, goal: 'Le navire est sorti. Osen attend qu’on lui dise quand.' },
      { kind: 'wait', hour: 2, at: V.quai, goal: 'Laisse le quai se vider. La nuit tombe, et quelqu’un traîne une chaise.' },
      { kind: 'talk', who: g, talk: 'kiri.gennai.juge', goal: 'Le capitaine a installé une chaise au milieu du quai. Demande-lui pour qui.' },
      { kind: 'wait', hour: 0, if: tard, at: port('crane', -9, 0, 'Quai neuf', { r: 5 }), goal: 'Laisse passer la nuit et reviens au quai avec le jour.' },
      {
        kind: 'find', if: quai, goal: 'Regarde ce qui est resté sur le quai.',
        spots: [
          { at: port('crane', -9, 0, 'Milieu de la passerelle'), name: 'Assiette de gâteaux', note: 'Il en reste un. Sous l’assiette, un billet d’avant les noms : « J’ai mis trop d’anis. Quelqu’un s’en plaignait toujours, je ne sais plus qui. »' },
          { at: port('crane', 5, 0, 'Bitte d’amarrage'), name: 'Trois pièces', note: 'La monnaie de six sardines, posée là par quelqu’un qui avait besoin de ses deux bras. Personne n’y touche. Le quai entier fait le tour.' },
          plaque,
        ],
      },
      {
        kind: 'find', if: large, goal: 'Regarde ce qui est resté sur le quai.',
        spots: [
          { at: port('crane', -9, 0, 'Milieu de la passerelle'), name: 'Assiette vide', note: 'Les gâteaux sont partis en mer. L’assiette est lavée, nouée dans un torchon par un marin. Sur le torchon, au charbon : « À rendre samedi. »' },
          { at: port('crane', 5, 0, 'Bitte d’amarrage'), name: 'Trois pièces et une chaise', note: 'La monnaie de six sardines, sous un caillou, à cause du vent. La chaise est tournée vers la passe. On a posé un châle dessus pour la nuit.' },
          plaque,
        ],
      },
      { kind: 'talk', who: 'nao-kiri', talk: 'kiri.nao.chambre', goal: 'Nao trie dix ans de courrier par terre. Regarde où tu mets les pieds.' },
    ],
    reward: [{ xp: 200 }, { money: 60 }, { bond: ['nao', 2] }],
  },
}

export const items = {
  'kiri-maillon': { name: 'Maillon d’Oshima', kind: 'gear', slot: 'charme', stats: { garde: 3, vie: 8 }, text: 'Vendu pour trois livres à tout le marché. Il en pèse deux et demie. Oshima te le laisse au poids juste.' },
  'kiri-couverture': { name: 'Petite couverture bleue', kind: 'key', text: 'Mise à sécher tous les soirs d’un hiver, près d’un pont, au cas où ce serait pour le lendemain. Elle te couvre un genou.' },
  'kiri-bouton-rendu': { name: 'Bouton de gauche', kind: 'gear', slot: 'charme', stats: { souffle: 2, vie: 8 }, text: 'Quatre trous, fil bleu. Le Passeur l’a recousu pendant que tu buvais. Tu n’as rien senti.' },
  'kiri-lampion': { name: 'Quarante et unième lanterne', kind: 'gear', slot: 'dos', stats: { souffle: 3, garde: 1, vie: 12 }, text: 'Petite, cabossée, avec un pompon. Tamae en était à quarante, elle ne l’a jamais comptée.' },
  'kiri-liste': { name: 'Liste au propre', kind: 'key', text: 'Vingt-cinq noms, les marges au cordeau, les accents vérifiés. En bas, il reste de la place.' },
}

export const foes = {
  'kiri.treuil': { name: 'Kansuke', school: 'porter', level: 7, person: k, intro: 'kiri.kansuke.defense', win: 'kiri.kansuke.assis', lose: 'kiri.kansuke.releve', fate: 'pose sa masse sur un chiffon, pour ne pas rayer le quai' },
  'kiri.passeur': { name: 'Le Passeur', school: 'fisher', level: 10, boss: true, guardian: p, person: p, intro: 'kiri.passeur.porte', half: 'kiri.passeur.comment', win: 'kiri.passeur.rame', lose: 'kiri.passeur.monnaie' },
}
