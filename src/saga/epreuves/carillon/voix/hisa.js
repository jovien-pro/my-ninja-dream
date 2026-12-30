// Hisa. Greets the pipes before the people, spoils a kind sentence, then mends it.
// Wants one note that does not lie. Will not say she still tunes for her master.
// She may ring twice: the second time, she remembers the first.
const first = {
  arrive: 'Trois temps. Quatre. Il s’arrête en route pour saluer ?',
  veut: 'J’ai vingt-deux tuyaux qui cherchent une note. Ils sont timides. Enfin, faux.',
  cuilleres: 'Bonjour, cuillère. Bonjour, l’autre cuillère. Il n’y a qu’un œuf.',
  toc: [['mate', 'C’était un la. Une pierre, ça donne un mi. Je dis ça.', 'ruse'], ['mamie', 'Elle est enrhumée.', 'peur']],
  echange: 'Je les ai rangées par prénom. Oui, elles en ont. Non, je ne te les dirai pas.',
  deux: 'Les deux lentes, c’est moi. Tu cries, je dis bonjour à la corde, je tire. Compte le bonjour.',
  voix: 'Je me mets au bout. C’est là qu’un son dit la vérité. Crie plus tôt. Non, encore plus tôt.',
  net: { flatter: 'Même Odette n’aurait rien à dire.', juste: 'C’est juste. Au quart de ton.', gronder: 'Elle salue la corde, et après elle tire.' },
  effets: { flatter: ['Odette a toujours quelque chose à dire. Mais je rougis. C’est un fa.', 'joie'], juste: ['Au quart de ton ! Tu te rends compte de ce que tu dis à quelqu’un ?', 'joie'], gronder: ['C’est de la politesse, pas du retard. Enfin, si. C’est du retard.', 'colère'] },
  secret: {
    avant: [['mate', 'J’ai tiré un peu en avance. Exprès. Enfin, non.', 'peine']],
    ask: 'C’est l’heure où mon maître passait vérifier derrière moi.',
    net: { flatter: 'Il n’aurait rien trouvé à redire.', juste: 'Alors vérifie toi-même.', gronder: 'Il n’est pas là. Moi, si.' },
    effets: { flatter: ['Si. Il trouvait toujours. C’était même le meilleur moment.', 'peine'], juste: ['Moi ? Toute seule ? C’est juste. Zut, c’est juste.', 'doute'], gronder: ['Ça pique. C’est bien accordé, mais ça pique.', 'peine'] },
    halte: [['mamie', 'Le mien tirait les cordes. Célestin. Vingt ans.', 'peine'], ['mamie', 'On m’applaudissait, moi.', 'peine'], ['mate', 'Vous pouvez encore le dire. Même en retard. Ça voyage, un son.', 'calme']],
  },
  suivre: 'À moi ! Je tire, tu réponds. Les deux ensemble, sinon ça grince. Moi, surtout.',
  hop: ['Bonjour !', 'Celle-ci !', 'Écoute !', 'Hop !'],
  feinte: ['Je saluais la corde. Seulement salué !', 'joie'],
  feinteBon: ['Tu as attendu que ça sonne. Je t’embauche. Enfin, je te félicite.', 'joie'],
  fin: { bon: ['À deux, on fait presque un tuyau. C’est un compliment. C’en est un !', 'joie', 'rire'], froid: ['Tu cries en ré mineur. Voilà. C’est dit.', 'colère', 'non'] },
  retour: {
    flatter: ['Je suis tellement contente que je vais déborder. Prévois large.', 'joie'],
    juste: ['Je te compte les trois derniers temps. Après « un », tu tapes. Pas sur « un ». Après.', 'calme'],
    gronder: ['Je dirai bonjour à chaque corde. Longuement. Compte avec.', 'ruse'],
  },
  eclos: [['mate', 'Il donne le la ! Non. Un si. Peu importe, il donne !', 'joie']],
  salut: ['Bonjour ! Pardon. Merci. J’ai dit bonjour, je suis bête.', 'joie'],
  oui: ['Bonjour, et hop !', 'Je l’ai !', 'Ça part !', 'Oui !', 'Elle vient !'],
  cri: ['J’ai l’oreille absolue !', 'Moins fort, tu les vexes !', 'Entendu, et réentendu !'],
  boude: ['Tu as oublié bonjour.', 'Je parle à la corde.', 'Je n’accorde plus rien.'],
  emballe: ['Encore une, elle insistait !', 'Celle-là chantait toute seule !', 'Oh, et puis zut, hop !'],
  part: 'Hisa va raconter sa journée à un tuyau. Il lui donne raison. On s’excuse, et on reprend.',
}
const second = {
  veut: 'Je cherche une note à moi. Pas celle de mon maître. Une qui dorme à la maison.',
  arrive: 'Je l’avais dit que ce son était lent. La dernière fois. J’ai un relevé.',
  secret: {
    avant: [['mate', 'Mon maître, je lui ai porté de la soupe sans sel. Exprès.', 'doute']],
    ask: 'C’était mesquin ? Réponds vite, que je n’écoute pas.',
    net: { flatter: 'C’était la meilleure soupe de la ville.', juste: 'C’était de la soupe. C’est déjà beaucoup.', gronder: 'Oui. Un peu. Tire.' },
    effets: { flatter: ['Tu ne l’as pas goûtée.', 'ruse'], juste: ['Après-demain, je sale. À moitié.', 'joie'], gronder: ['Merci. Les tuyaux, eux, sont trop polis.', 'peine'] },
    halte: [['mamie', 'Célestin salait tout. Même le thé.', 'peine'], ['mate', 'Vous lui avez dit ?'], ['mamie', 'Que c’était trop salé, oui. Tous les jours. Le reste, non.', 'peine']],
  },
  fin: { bon: ['Il y a une saison, tu tirais comme un seau. Regarde-nous.', 'joie', 'rire'], froid: first.fin.froid },
}
export default (save) => ({ ...first, ...(save?.flags?.['epreuve.ame.diapason'] && second) })
