import { recast } from '../action/roles.js'

// Every line of the default story, and who plays it. Rinô never says a name on
// duty: she says « le Chapeau », which also spares us from guessing whether the
// suspect is a man or a woman. The hero has no gender either. A quest that has
// its own story brings its own lines, see affaires/.
const upper = (s) => s.charAt(0).toUpperCase() + s.slice(1)

// The company. An id of the book takes the place of any of them.
export const troupe = {
  guide: { name: 'Rinô', body: { as: 'filature.guide' } },
  rival: { name: 'Takeru', body: { as: 'filature.rival' } },
  fin: { name: 'Hikae', body: { as: 'filature.fin' } },
  galettes: { name: 'Kamekichi', body: { as: 'filature.galettes' } },
  chapeaux: { name: 'Tsuya', body: { as: 'filature.chapeaux' } },
  mamie: { name: 'Otake', body: { as: 'filature.mamie' } },
  comedien: { name: 'Gonsuke', body: { as: 'filature.comedien' } },
  egare: { name: 'Fudeki', body: { as: 'filature.egare' } },
  melons: { name: 'Un livreur', body: { as: 'filature.melons' } },
  porteur: { name: 'Un porteur' }, dame: { name: 'Une passante' }, monsieur: { name: 'Un passant' },
}
export const names = Object.fromEntries(Object.entries(troupe).map(([role, { name }]) => [role, name]))

// Who is who here. `own`: the story of the quest, if it has one.
// Each: { who: what ctx.say wants, name, short, body }
export function company(ctx, own = null) {
  const people = ctx.book?.people ?? {}, raw = String(ctx.options?.suspect ?? 'quelqu’un').trim() || 'quelqu’un', known = !!people[raw]
  const [guide, rival] = ['rino', 'takeru', 'kaede', 'isao'].filter((id) => id !== raw)
  const cast = { ...troupe }, asked = { guide, rival }
  for (const [role, part] of Object.entries(own?.roles ?? {})) {
    if (typeof part === 'string') asked[role] = part
    else {
      cast[role] = part
      delete asked[role]
    }
  }
  const out = recast(cast, { roles: { ...asked, ...ctx.options?.roles } }, ctx.book)
  // Nobody in the book under that name: the line is signed with the name itself.
  for (const part of Object.values(out)) {
    if (part.name) part.who = part.name
    else part.name = people[part.who].name.split(',')[0]
  }
  const label = own?.suspect ?? people[raw]?.name ?? raw, seed = [...raw].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 60, 7)
  out.suspect = { who: known && !own?.suspect ? raw : upper(label), name: upper(label), label, short: upper(label), known, body: known ? raw : { kind: 5 + (seed % 5), seed: 11 + seed } }
  return out
}

// What the lines need to know: names, and the three habits that give him away.
export function facts(ctx, who = company(ctx), habits = null) {
  const pied = habits?.pied ?? 'gauche', short = Object.fromEntries(Object.entries(who).map(([role, p]) => [role, p.short]))
  return {
    nom: ctx.save?.name ?? 'toi', suspect: who.suspect, noms: short, pied, autre: pied === 'gauche' ? 'droit' : 'gauche',
    pluie: ctx.options?.twist === 'pluie', miettes: habits?.miettes ?? 'galette', manie: habits?.manie ?? 'air',
    // For a list, and for a sentence.
    tic: { lanternes: 'salue les lanternes', caillou: 'pousse un caillou', air: 'siffle trois notes' }[habits?.manie ?? 'air'],
  }
}

export function words(t = facts({})) {
  const { suspect, noms, pied, nom } = t
  const you = suspect.known ? nom : 'le courrier de Konoha'
  return {
    titres: { foule: 'La foule', pistes: 'La piste se divise', retour: 'Le retournement' },
    goals: {
      foule: 'Suis le Chapeau dans le marché. Ni trop près, ni trop loin.',
      pistes: 'Trois Chapeaux, un seul vrai. Suis le bon.',
      retour: 'Quelqu’un te suit. Débrouille-toi, puis va écouter le rendez-vous.',
    },
    // What the compass calls things.
    cibles: { suspect: 'Le Chapeau', trio: 'Les trois Chapeaux', doute: 'Le Chapeau ?', chaises: 'Les chaises', piste: 'La piste', etal: 'Les galettes', cachette: 'Une cachette', autre: 'Une autre cachette' },

    // ---- 1. The crowd. [who, line, what the camera looks at]
    ouverture: [
      ['guide', `${suspect.name}, là, devant les galettes. Moi, je suis le tonneau.`, 'suspect'],
      ['hero', 'Tu vas suivre quelqu’un dans un tonneau ?', 'guide'],
      ['guide', 'Non. Toi, tu suis. Moi, je fermente.', 'guide'],
      ['guide', 'Et en filature, pas de nom. On dit « le Chapeau ». Jamais à moins de six mètres, jamais à plus de trente.', 'rue'],
    ],
    // While he buys: the very first thing to do.
    debut: 'Il fait ses achats. Approche un peu, et attends qu’il reparte.',
    premierSigne: 'Il se gratte la nuque. Il va se retourner. Mets-toi dans un groupe, vite, et hoche la tête !',
    twist: {
      brume: 'Avec cette brume, il ne voit pas à dix pas. Toi non plus. Colle un peu plus, et tends l’oreille.',
      pluie: 'Courir, ça éclabousse, et ça s’entend. Mais sous les parapluies, personne n’a de visage. Profites-en.',
      vent: 'Quand la rafale arrive, il tient son chapeau et ne regarde plus rien. Les groupes, eux, se dispersent. Avance à ce moment-là.',
      sable: 'Le sable garde ses pas. Laisse-lui de l’avance. Mais il se retourne deux fois plus, il doit voir les tiens.',
      feuilles: 'Les tas de feuilles croquent. Contourne-les, saute-les, ou alors présente-toi.',
      eboulement: 'La moitié du marché est rentrée. Il reste les gravats. Un gravat, ça cache bien et ça ne pose pas de questions.',
      crue: 'Dans l’eau, c’est le mouvement qu’on voit. S’il regarde, ne bouge plus. Tu es un poteau. Un bon poteau.',
      tour: 'Le veilleur promène sa lampe, et le Chapeau regarde aussi les toits. Reste dans la rue, hors du rond de lumière.',
    },
    achat: [['suspect', 'Une galette. La moins vieille.'], ['galettes', 'Elles ont toutes le même âge. C’est une famille.'], ['galettes', 'Une vente ! La première depuis mardi. Je garde la pièce, je vais l’encadrer.']],
    indiceMiettes: t.miettes === 'courge' ? 'Des graines de courge. Une tous les dix pas. C’est presque une signature.' : 'Il sème des miettes. Les moineaux l’ont déjà embauché.',
    indiceManie: {
      lanternes: 'Il salue les lanternes. Une par une. Elles ne répondent pas, il insiste.',
      caillou: 'Il pousse un caillou. Le même depuis tout à l’heure. À ce stade, c’est une relation.',
      air: 'Il siffle trois notes. Toujours les mêmes. La quatrième doit lui faire peur.',
    }[t.manie],
    indicePied: `Un melon sur le pied ${pied}. Retiens : pied ${pied}. On ne triche pas avec un melon.`,
    demiTour: ['Ma bourse.', 'Il revient ! Il revient sur nous ! Sois une dame, sois un poireau, sois n’importe qui !'],
    demiTourTexte: 'Il revient sur ses pas ! Cache-toi dans un groupe.',
    demiTourFin: 'Elle était dans son autre main. C’est soit un génie, soit un lundi.',
    frole: ['Pardon. Pardon. Joli panier.', 'Excusez-moi. On se connaît ? Non. Tant mieux.', 'Pardon, je repasse. Continuez, pour le prix du riz.'],
    melons: 'Attention aux melons ! Ils sont mûrs et ils le savent !',
    melonsTexte: 'Des melons ! Saute, ou sors du milieu.',
    toc: ['Toc. C’était toi ou le melon ?', 'Tu sens le melon. Pour la discrétion, c’est un choix.', 'Le melon va bien. Toi, il faudra voir.'],
    melonsEvites: ['Tous évités. Le livreur pleure, mais pas à cause de toi.', 'Joli. Un melon a même changé d’avis en te voyant.', 'Pas un bleu. Les melons vont se poser des questions.'],
    chapeau: ['Celui à plume ? Il vous va. Il va à tout le monde, c’est bien le problème.', 'Le Chapeau a changé de chapeau. On garde le nom, sinon je m’y perds.'],
    sansBoussole: `La boussole ne sait pas lire les chapeaux. Suis le pied ${pied}.`,
    tortue: ['Je suis dans la tortue. Patte arrière gauche. Pas de questions, viens dessous.', 'Tout le quartier est derrière elle, plus personne pour te cacher. Reste sous la carapace.'],
    tortueTexte: 'Reste sous la tortue. Avance quand elle avance.',
    pattes: [
      'Avance avec la patte. Pas avant la patte.', 'Quelqu’un a mangé de l’ail dans cette carapace. C’est peut-être moi.',
      'La tête ne voit rien, la queue ne sait rien. On se croirait au conseil.', 'Ne pousse pas. La patte avant droite est très susceptible.',
    ],
    finFoule: 'Il coupe par la petite rue. Sors de là, la tortue continue sans toi. Elle est au courant.',

    cache: [
      'Il a regardé la foule. La foule a très bien joué.', 'Parfait. Même moi, j’ai cru que tu achetais un poireau.',
      'Rien vu. Il a souri à la dame devant toi. Elle est flattée.', 'Tu hochais la tête pile au bon moment. On apprend ça où ?',
      'La dame au panier croit que tu es de la famille. Ne la déçois pas.', 'Attends encore un peu, ils arrivent au prix du riz.',
      'Très bien. Si un jour ça tourne mal, tu feras un excellent figurant.',
    ],
    vu: [
      'Il a plissé les yeux. C’est mauvais, les yeux plissés.', 'Vos regards se sont croisés. Un peu longtemps, pour un mardi.',
      'Choisis un chou ! N’importe lequel ! Regarde-le avec envie !', 'Il compte les gens qu’il a déjà croisés. Tu es dans le compte.',
      'Souris. Non. Arrête. C’était pire.', 'Ne fais pas semblant de lire. C’est un mur.',
    ],
    pres: ['Trop près. Ton ombre lui marche dessus.', 'Recule, tu respires dans son col.', 'À cette distance, ça s’appelle une conversation.', 'Six mètres ! Deux charrettes et un chien !'],
    devant: ['Tu es devant lui. On ne suit pas les gens par devant, ça s’appelle un guide.', 'Passe derrière. C’est tout le principe.', 'Laisse-le te doubler. Admire un mur.'],
    loin: ['Tu le perds. C’est déjà un point.', 'Plus vite, le Chapeau rapetisse !', 'À cette distance, tu suis surtout la rue.', 'Il a tourné. Moi je suis un tonneau, je ne tourne pas.'],
    bien: [
      'Voilà. On dirait deux personnes qui n’ont rien à se dire.', 'Belle distance. Au relais, on appelle ça la politesse armée.', 'Regarde ses pieds, pas son dos. Le dos ment.',
      'Semelles neuves. Il savait qu’il marcherait.', 'Il a les mains dans les manches. Soit il a froid, soit il a un plan.', `Tu marches bien. Ne le répète pas, ${noms.rival} voudrait qu’on compare.`,
    ],
    toits: ['De là-haut, tu as l’air d’un drap oublié.', 'Un chat te regarde. Il trouve que tu manques de technique.', 'Les tuiles parlent. Marche sur les bords.'],
    bruit: {
      feuilles: ['Cette feuille avait beaucoup à dire.', 'Croc. Le tas de feuilles t’a trahi. On ne peut compter sur personne.', 'Contourne les feuilles. Elles travaillent pour lui.'],
      eclaboussure: ['Splash. Même les grenouilles se sont retournées.', 'Tu cours dans l’eau. On dirait un canard en retard.', 'Marche dans les flaques. Oui, dedans. Mais marche.'],
      tuiles: ['Doucement ! On t’entend jusque dans la soupe des gens.', 'Une tuile vient de tomber. Elle, au moins, elle descend.', 'Là-haut, marche. En dessous, il y a quelqu’un qui dort.'],
      moineaux: ['Les moineaux ! Ils ont tout raconté pour trois miettes.', 'Tu as fait lever tout le conseil des moineaux.', 'Ne cours pas dans les oiseaux. Ils préviennent toujours quelqu’un.'],
    },
    lumiere: ['Sors de la lumière. Tu as une très belle ombre et tout le monde la voit.', 'Le veilleur croit que tu es un chat. Il fait « minou ».', 'La lampe t’aime bien. Quitte-la.'],
    echecs: {
      vu: ['Le Chapeau t’a fait un petit signe de la main. Ce n’est jamais bon signe.', 'Il t’a demandé l’heure. On ne demande pas l’heure à son ombre.', 'Il s’est arrêté, il a attendu, il t’a offert une galette. C’est fini.'],
      pres: ['Tu lui as marché sur le talon. Il a dit pardon.', 'À deux mètres, ce n’est plus une filature, c’est une promenade.', 'Il a senti ton souffle. Il t’a proposé un bonbon à la menthe.'],
      devant: ['Il a fini par te suivre, lui. C’est très mauvais, pour une filature.', 'Vous êtes tombés nez à nez. Le tien a rougi.', 'Tu marchais devant. Il t’a demandé son chemin.'],
      loin: ['Disparu. Tu suivais une dame avec un panier depuis deux rues.', 'Le Chapeau s’est évaporé. La rue, elle, est toujours là.', 'Plus de Chapeau. Il te reste une plume, et elle est à un pigeon.'],
      bruit: ['Toute la rue s’est retournée. Lui compris. Un chien aussi.', 'On t’a entendu venir. On t’a même applaudi.', 'Tu as fait un bruit que personne n’oubliera. Lui non plus.'],
      melon: ['Ça a fait toc. Il est venu voir si le melon allait bien.', 'Trois melons, trois cris. Il a compté les cris.', 'Il t’a vu couvert de melon. Il t’a tendu un mouchoir.'],
      lumiere: ['Le veilleur a éclairé ton visage de face, puis de profil. Il ne manquait que le cadre.', 'Tu étais en pleine lumière. Quelqu’un a réclamé une chanson.', 'La lampe t’a suivi. Le Chapeau a suivi la lampe.'],
      chaises: ['Les chaises ont filé. Il te reste la poussière, très ressemblante.', 'Trois chaises, zéro chaise. Tu as cligné des yeux trop longtemps.', 'Les porteurs ont tourné au coin. Ils ne t’ont pas attendu, c’est leur métier.'],
      piste: t.pluie ? ['La pluie a tout effacé. Elle travaille vite, quand on ne lui demande rien.', 'Plus une trace. Il reste une flaque, et elle refuse de parler.', 'La piste a coulé. Au sens propre.'] : ['Les moineaux ont mangé la piste. Ils ne parleront pas.', 'Plus une miette. Le plus gros moineau fait la sieste sur la preuve.', 'La piste est finie. Elle s’est envolée en gazouillant.'],
      file: ['Le rendez-vous est terminé. La file, elle, compte maintenant trente et un membres.', 'Trop tard. La réunion est finie, et ta file réclame une buvette.', 'Tout le monde est parti. Sauf ta file. Elle te trouve très bien.'],
      sourd: ['Tu as entendu « thé », « chèvre » et « mardi ». Avec ça, on n’arrête personne.', 'De si loin, tu as surtout écouté le vent. Il n’a rien avoué.', 'Tu n’as presque rien entendu. Il faudra revenir avec de plus grandes oreilles, ou de plus près.'],
      guet: ['Le guetteur t’a tendu une tasse de thé. Personne n’espionne avec une tasse de thé.', 'On t’a demandé si tu venais pour la chèvre. Tu as dit oui. C’était un piège.', 'Le guetteur a soulevé la caisse. Dessous, il y avait toi.'],
    },
    encore: ['On recommence. Je lui ai demandé de repasser, il a l’air d’accord.', 'On reprend. Je desserre un peu, tu as plus de marge.', 'Même rue, même Chapeau. Dis-toi que c’est une répétition.', 'Encore une fois. Le tonneau et moi, on y croit.'],

    // The screen itself: short, and never a colour alone.
    etat: {
      bien: (d) => `${d} m. Bonne distance.`, pres: (d) => `${d} m. Trop près !`, loin: (d) => `${d} m. Tu le perds !`, devant: () => 'Tu es devant lui. Passe derrière.',
      signe: 'Il va se retourner !', regard: 'Il regarde ! Dans un groupe, vite !', regardCrue: 'Il regarde ! Ne bouge plus !', cache: 'Tu fais partie du décor.', rafale: 'Rafale ! Il ne voit rien, avance.', annonce: 'Le vent se lève…', aveugle: 'Tu ne le vois plus ! Rapproche-toi.',
    },

    // ---- 2. The trail splits
    trois: [
      ['guide', 'Trois. J’en vois trois. Même cape, même plume, même air de ne rien faire.', 'trio'],
      ['hero', 'Lequel est le bon ?', 'pieds'],
      ['guide', `Celui qui boite du pied ${pied}, ${t.pluie ? '' : `qui sème ${t.miettes === 'courge' ? 'des graines' : 'des miettes'} `}et qui ${t.tic}. Une cape, ça s’achète. Une manie, non.`, 'trio2'],
    ],
    rivalChoisit: [['rival', 'C’est celui-là. Je le sens.'], ['guide', `${noms.rival} en a choisi un. Donc ce n’est pas celui-là.`]],
    observe: `Le vrai boite du pied ${pied} et ${t.tic}. Suis-le.`,
    choix: ['Celui-là ? D’accord. Je ne dis rien. Je respire fort, c’est tout.', 'Tu prends celui-là. Très bien. C’est ton nom qu’on mettra sur le rapport.', 'Celui-là. Bon. Si c’est le bon, je n’ai jamais douté.'],
    suivi: 'Suis-le jusqu’au bout.',
    bonChoix: 'Il boite, il sème, il a sa manie. C’est notre Chapeau. Ne le félicite pas.',
    sosies: {
      comedien: ['Alors, j’étais comment ? On m’a dit : marche comme quelqu’un qui cache quelque chose. J’ai pensé à ma belle-sœur.', 'Deux pièces la cape, une pièce la jambe. L’autre jambe, c’était en supplément.', `C’était l’autre pied. Ton autre ${pied === 'gauche' ? 'droite' : 'gauche'}.`],
      egare: ['Vous me suivez ? Moi, je suivais le chapeau devant. Et puis il n’y a plus eu de chapeau devant.', 'Je crois que le chapeau devant, c’était moi.', 'On a perdu une minute, mais lui, il s’est trouvé.'],
    },
    detour: 'Le vrai file vers les chaises à porteurs. Cours, ils vont partir !',
    detourTexte: 'Rejoins les chaises à porteurs avant le départ.',
    chaises: [['suspect', 'Une chaise. Au tarif simple.'], ['porteur', 'En route ! Le client veut qu’on mélange !']],
    chaisesTard: [['guide', 'Trop tard, il est déjà monté. Laquelle ? Excellente question.'], ['porteur', 'En route ! Le client veut qu’on mélange !']],
    porteuse: 'Je porte la chaise de devant. Ne me demande pas qui est dedans, je ne vois que des mollets.',
    pieds: 'Compte les pieds. Quatre porteurs, huit pieds. S’il y en a dix, quelqu’un triche.',
    chaisesTexte: 'Ne perds pas la bonne chaise des yeux.',
    chaisesLoin: 'Plus vite, les chaises s’en vont !',
    rideau: 'Choisis une chaise et reste devant le rideau.',
    rideauLent: ['Regarde dessous. Il y en a une qui a des semelles.', 'Prends ton temps. La chèvre, elle, commence à manger la chaise.', 'Un rideau, ça se tire. Je dis ça, je suis un mollet.'],
    chevre: [['rival', 'Halte ! Au nom du relais, plus un geste !'], ['hero', 'C’est une chèvre.'], ['rival', 'C’est exactement ce qu’elle veut qu’on croie.']],
    mamieChaise: [['mamie', 'C’est à cette heure-ci qu’on vient me chercher ? J’ai eu le temps de tricoter le rideau.'], ['mamie', 'Posez-moi où il y a du monde. J’adore quand il y a du monde.']],
    vide: [['guide', 'Vide. Et pas de plancher. Il marchait dedans depuis le début.'], ['hero', 'Il a payé une chaise pour marcher ?']],
    videFin: 'Et après, c’est nous qui avons l’air louche.',
    piste: t.miettes === 'courge' ? 'Il a laissé des graines ! Remonte-les avant les moineaux !' : 'Il a laissé des miettes ! Remonte-les avant les moineaux !',
    pistePluie: 'Plus de miettes, la pluie a tout pris. Remonte ses traces, elles s’effacent aussi !',
    pisteTexte: (n, pluie) => (pluie ? `Remonte les traces avant qu’elles s’effacent. Encore ${n}.` : `Remonte la piste. Encore ${n}, et les moineaux ont faim.`),
    fausse: ['C’était du riz. Ce pigeon ne regrette rien.', 'Une piste de riz. Quelqu’un se marie, mais pas lui.', 'Du riz. Regarde la couleur, avant de courir.'],
    moineaux: t.pluie ? ['La pluie efface la preuve !', 'Encore une goutte, encore un pas de moins !', 'Plus vite. Les traces se remplissent.'] : ['Ils mangent la preuve !', 'Un moineau, c’est dix grammes de destruction.', 'Plus vite. Le gros te rattrape.'],
    finPistes: ['La piste s’arrête là.', `Chut. Quelqu’un vient d’éternuer. Ce n’est ni toi, ni moi, ni ${t.pluie ? 'la pluie' : 'les moineaux'}.`],

    // ---- 3. The tail of the tail
    suivis: [
      ['guide', 'Ne te retourne pas. Un monsieur refait ses lacets derrière toi depuis le marché. Il porte des sandales.', 'guide'],
      ['fin', '« S’arrête. Regarde un mur. Mur suspect. »', 'fin'],
      ['guide', 'On suivait quelqu’un, et quelqu’un nous suit. Marche un peu, puis arrête-toi net. Qu’on voie sa tête.', 'hero'],
    ],
    // Walk, then stop dead: the screen says which of the two, all the time.
    marche: 'Marche, l’air de rien.', arret: 'Maintenant, arrête-toi net !',
    verifieAide: ['Marche encore un peu. Il faut qu’il prenne confiance.', 'Quelques pas, puis plus rien. Comme si tu avais oublié ta casserole.', 'Avance. À l’arrêt, il a le temps de devenir un mur.'],
    statues: [['fin', 'Ne faites pas attention. Je suis une affiche.'], ['fin', 'Je compte les nuages. Quatre. Cinq avec celui-là.'], ['fin', 'Moi ? Je tiens ce mur. On me l’a confié.']],
    file: [
      [['mamie', 'Pardon, c’est la file pour quoi ?'], ['fin', 'Chut, madame. Je suis en filature.'], ['mamie', 'Et c’est bon, ça ?']],
      [['dame', 'Je ne sais pas ce qu’on donne, mais vu la file, ça doit être bien.'], ['guide', 'Fais comme si de rien n’était. Je suis dans la file. Quatrième. Ne me fais pas perdre ma place.']],
    ],
    choisir: [['guide', 'On n’écoute pas un rendez-vous secret à quatorze. Sème-les, ou trouve-leur quelque chose à acheter.'], ['hero', `Les galettes de ${noms.galettes} ?`], ['guide', 'J’ai dit acheter. Personne n’est obligé d’avaler.']],
    choisirTexte: (s) => `Mène la file aux galettes, ou cache-toi pour la semer. ${s} s`,
    filePool: ['Ça avance ! Avancez, derrière !', 'On double par la droite, maintenant ? Bravo.', 'Mon beau-frère a eu le dernier, la dernière fois. Je ne sais plus de quoi.', 'Poussez pas, il y en aura pour tout le monde. Enfin, je crois.'],
    fileCourt: ['Ça court devant ! C’est qu’il n’y en aura pas pour tout le monde !', 'Plus vite ! Ils ferment !', 'Ça se bouscule ! C’est que c’est gratuit !'],
    finCourt: ['Vous pourriez prévenir. J’ai un carnet dans une main et des sandales aux pieds.', 'Pas si vite, je n’arrive plus à écrire droit !', 'Je ne cours pas après vous. Je fais de l’exercice. Loin derrière.'],
    finToit: ['Je note : « Monte. » Je note aussi : « Moi, non. »', 'Vous comptez redescendre ? C’est pour ma page.', 'Je vous attends en bas. Discrètement.'],
    fileRecule: ['On ne remonte pas la file, s’il vous plaît.', 'La sortie, c’est par là. L’entrée aussi, d’ailleurs.', 'Vous perdez votre place. Une si bonne place !'],
    fileToit: ['Ça monte. C’est une file à étages.', 'C’est au premier ? On aurait pu le dire.', 'Moi, à mon âge, j’attends l’escalier.'],
    fileImmobile: ['Elle ne partira pas toute seule. Une file, ça se nourrit ou ça se perd.', 'Ne t’arrête pas. Derrière toi, on commence à parler d’adhésion.', 'Bouge. Une file à l’arrêt, ça grossit.'],
    piege: [['galettes', 'Des clients ! Une file de clients ! Il me reste quatre galettes. Et une demie.'], ['fin', 'Je garde ma place. Pour l’enquête.'], ['mamie', 'Deux. Et vous m’emballez la demie.']],
    seme: [['dame', 'Par là ! J’ai vu un chapeau !'], ['monsieur', 'Moi aussi ! On est au marché !'], ['guide', 'Quatorze personnes lâchées d’un coup. Ce soir, ils feront la queue devant un mur.']],
    presque: ['La réunion va commencer. Fais quelque chose de tous ces gens !', 'Dépêche-toi, ou on n’aura que le compte rendu !'],
    approche: 'Ils sont dans la cour. Les deux sosies font le guet. Approche par les caisses, et marche. Ne cours pas.',
    approcheTexte: 'Rejoins une cachette près du rendez-vous.',
    ecouteTexte: 'Ne bouge plus. Écoute.',
    sourdTexte: 'Trop loin pour comprendre. Trouve une cachette.',
    guetTexte: 'Le guetteur regarde ! Derrière la cachette !',
    rondeTexte: 'Le guetteur vient par ici. Change de cachette !',
    pasVu: ['Derrière les caisses ! Le comédien a de bons yeux et de longs bras.', 'Il regarde vers toi. Il répète sa tirade, tu as deux secondes.', 'Accroupis-toi. Pense à une caisse. Sois la caisse.'],
    cacheReunion: ['Il a regardé la caisse. La caisse n’a rien dit.', 'Bien. Même la caisse ne sait pas que tu es là.', 'Passé. Tu fais une excellente planche.'],
    ronde: ['Je vais faire quelques pas. C’est écrit dans mon rôle.', 'Scène deux : le guetteur s’approche des caisses.', 'Il me semble qu’une caisse a bougé. Je vais improviser.'],
    pasCourir: ['On t’entend courir jusque dans la théière.', 'Marche. Un secret, ça ne s’envole pas.', 'Doucement. Ils ont levé la tête, et ce n’était pas pour te saluer.'],
    loinEcoute: ['Je n’entends que des bouts. Approche.', 'D’ici, on dirait une recette.', 'Un mot sur trois. On va finir par arrêter le thé.'],
    rendezvous: [
      ['chapeaux', 'Trois capes, trois plumes, trois chaises. Et la chèvre. Vous me devez la chèvre.'],
      ['suspect', 'La chèvre était une improvisation.'],
      ['chapeaux', 'Tout ça pour semer un courrier ?'],
      ['suspect', `${suspect.known ? nom : 'Le courrier'} ? Non. L’autre. Le monsieur au carnet, qui ${suspect.known ? `suit ${nom}` : 'le suit'} depuis ce matin.`],
      ['chapeaux', 'Donc vous vous faites suivre exprès.'],
      ['suspect', `Tant qu’il note mon chapeau, il ne note pas ${you}.`],
    ],
    demenage: [['suspect', 'Baissez la voix. Ce tonneau vient de respirer.'], ['guide', 'C’était moi. Il fallait bien que je respire. Suis-les, vite, et doucement.']],
    demenageTexte: 'Ils changent de cour. Suis-les, sans courir.',
    suite: (m, failures) => [
      ['chapeaux', `Et ${you}, dans votre plan, ça fait quoi ?`],
      ['suspect', m.seen + failures * 3 <= 1 ? 'Rien. Je n’ai vu personne de la journée. C’est ce qui m’inquiète.'
        : m.seen + failures * 3 <= 5 ? 'Ça me suit. Pas mal, même. J’ai fait semblant de ne rien voir deux ou trois fois.'
          : 'Ça me suit. J’ai tout essayé pour ne pas rire. Le coup du melon, c’était dur.'],
      ['chapeaux', 'Alors pourquoi ne pas aller lui parler ?'],
      ['suspect', 'Parce qu’on me demanderait pourquoi. Et que je n’ai pas encore trouvé comment le dire.'],
      ['chapeaux', 'Vous savez ce que je vois, moi ? Six pièces et une chèvre, pour qu’on laisse quelqu’un tranquille.'],
      ['suspect', 'Ne le répétez pas. J’ai une réputation de suspect à tenir.'],
    ],

    // ---- The end
    adieu: [['guide', 'Il secoue la tête, et il court. On suivait quelqu’un qui nous protégeait. Je le note, mais petit.']],
    rapport: [['fin', 'Un instant ! Mon rapport est prêt. « Page 1 : le suspect suit quelqu’un. Page 2 : moi aussi. »']],
    rapportTexte: 'Action : réplique suivante.',
    // One page only is read, the most telling. See report() in regles.js.
    pages: {
      echecs: (n) => `« Page 3. Perd sa cible, revient, recommence. ${n} fois. On finit par s’attacher. »`,
      melon: (n) => (n > 1 ? `« Page 3. Reçoit ${n} melons. N’a pas riposté. »` : '« Page 3. Reçoit un melon. Le melon a porté plainte. »'),
      toits: () => '« Page 3. Monte sur les toits. Un chat l’accompagne. Complice ? »',
      erreur: () => '« Page 3. Suit la mauvaise personne avec beaucoup de conviction. »',
      vu: (n) => `« Page 3. Croise le regard de sa cible ${n} fois. Je soupçonne une amitié. »`,
      groupes: () => '« Page 3. Se mêle aux conversations. Les dames du marché demandent des nouvelles. »',
      esquive: (n) => `« Page 3. Évite ${n} melons. Ce n’est pas naturel. »`,
      pres: () => '« Page 3. Colle sa cible de près. Au début, j’ai cru à une danse. »',
      fantome: () => '« Page 3. Rien. Je n’ai rien vu. J’ai dessiné un poireau. »',
      poireau: () => '« Page 3. Se tient près d’un poireau. Très bien, ce poireau. »',
    },
    conclusion: {
      3: '« Conclusion : à embaucher. Ou à enfermer. Je laisse l’Amicale choisir. »',
      2: '« Conclusion : suit très bien les gens, surtout ceux qui sont devant. »',
      1: '« Conclusion : repérable de loin, mais d’une politesse remarquable. »',
    },
    enquete: [
      ['hero', 'Quelle amicale ?'],
      ['fin', 'Des commerçants. Quelqu’un rôde derrière les étals avec un carnet. Je le cherche depuis trois semaines.'],
      ['guide', 'Et vous, vous rôdez où ?'],
      ['fin', 'Derrière les étals. Avec un carnet.'],
    ],
    mamieFin: { piege: 'C’est sec, c’est dur, ça n’a aucun goût. Je me remets dans la file.', seme: 'On a fait la queue une heure devant un mur. Très beau mur. Je le recommande.' },
    chute: [['rival', 'Elle n’a toujours rien avoué.'], ['hero', 'C’est toujours une chèvre.'], ['rival', 'Elle a mangé mon bandeau. Ça, c’est un aveu.']],
  }
}

// What is left of a sentence heard from too far: two or three words, never the
// ones that matter.
export function bribes(text) {
  const list = text.split(/[\s,.?!«»:]+/).filter((w) => w.length > 3 && !/^(cette|dans|pour|avec|tout|vous|même|donc|quoi)$/i.test(w))
  const kept = list.filter((_, i) => i % 3 === 1).slice(0, 3)
  return '… ' + (kept.length ? kept : ['thé']).join(' … ').toLowerCase() + ' …'
}

// Every sentence of a set of words, for the proofreading test.
export function every(w) {
  const out = []
  const walk = (v) => {
    if (typeof v === 'string') out.push(v)
    else if (Array.isArray(v)) v.forEach(walk)
    else if (typeof v === 'object' && v) Object.values(v).forEach(walk)
  }
  walk(w)
  for (const f of [...Object.values(w.pages), ...Object.values(w.etat).filter((v) => typeof v === 'function'), w.choisirTexte]) if (f) out.push(f(1), f(3))
  out.push(w.pisteTexte(4, true), w.pisteTexte(4, false))
  for (const grade of [3, 2, 1]) for (const seen of [0, 3, 9]) for (const failures of [0, 2]) walk(w.suite({ seen, bumps: 1, hides: 3 }, failures, grade))
  return [...new Set(out)].filter((s) => s.length > 8 || /\s/.test(s))
}
