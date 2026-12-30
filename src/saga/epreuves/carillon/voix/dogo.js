// Dôgo, stonecutter. Deaf for ten years: reads lips, feels bells through his teeth.
// Few words, exact ones. Wants the sound to go down where thirty-eight people are.
// Will not say he has not felt a bell since. The hero says « vous » to him.
export default {
  arrive: 'Je ne l’entends pas. Je le vois venir.',
  veut: 'Votre accord. Il m’en faut un qui descende.',
  cuilleres: 'Deux cuillères.',
  toc: [['mate', 'Votre œuf tape.', 'calme'], ['mamie', 'C’est la pierre.', 'peur'], ['mate', 'Je connais la pierre.', 'ruse']],
  echange: 'La plus lourde à gauche. Une corde, ça se range au poids. Comme les gens.',
  deux: 'Les deux lentes, c’est moi. Crie leur nom. Je n’entendrai rien. La corde me le dira.',
  voix: 'D’ici, je ne lis plus ta bouche. Je mords la corde. Crie plus tôt.',
  net: { flatter: 'Il entend mieux que nous tous.', juste: 'Il tire juste. Regardez ses mains.', gronder: 'Il attend qu’on lui écrive.' },
  effets: { flatter: ['J’ai lu « mieux que nous tous ». Tu articules bien, quand tu exagères.', 'joie'], juste: ['J’ai lu « juste ». Bon mot. Il ne force pas la bouche.', 'calme'], gronder: ['Écris, alors. Et n’oublie pas le timbre.', 'colère'] },
  secret: {
    avant: [['mate', 'Trente-huit.', 'peine'], ['mamie', 'Trente-huit quoi ?'], ['mate', 'Ceux qui sont en bas.', 'peine']],
    ask: 'Une cloche. Ça descend jusqu’où ?',
    net: { flatter: 'Jusqu’en bas. Sans faute.', juste: 'Jusqu’à vos dents. Après, je ne sais pas.', gronder: 'Tirez. On le saura.' },
    effets: { flatter: ['Tu mens. Fais-le de face, que je lise bien.', 'joie'], juste: ['« Je ne sais pas. » Merci. Personne ne me le dit jamais.', 'calme'], gronder: ['Voilà quelqu’un qui parle comme une pioche.', 'ruse'] },
    halte: [['mamie', 'Mon Célestin tirait les cordes. On m’applaudissait, moi.', 'peine'], ['mate', 'Je n’ai pas tout lu.', 'doute'], ['mamie', 'Tant mieux.', 'peine'], ['mate', 'Si. J’ai lu.', 'peine']],
  },
  suivre: 'À moi. Regarde ma main. Ta cloche tombe avec la mienne.',
  hop: ['Là.', 'Celle-ci.', 'Regarde.', 'Hop.'],
  feinte: ['Je m’étirais. Tu as l’œil trop pressé.', 'ruse'],
  feinteBon: ['Tu regardes avant de tirer. À la mine, on t’aurait gardé la gamelle au chaud.', 'joie'],
  fin: { bon: ['J’ai eu la bouche pleine de cloches. C’était bon.', 'joie', 'rire'], froid: ['Tu cries trop. Même moi, j’ai mal.', 'colère', 'non'] },
  retour: {
    flatter: ['« Mieux que nous tous. » Alors j’en mets une de plus. Pour en bas.', 'joie'],
    juste: ['Regarde mes doigts. Trois, deux, un. Après, tu tapes.', 'calme'],
    gronder: ['Je tirerai quand le courrier arrivera. Compte long.', 'ruse'],
  },
  eclos: [['mate', 'Il crie ?', 'doute'], ['hero', 'De toutes ses forces.'], ['mate', 'Je le sens dans la pierre. Bien. Qu’il continue.', 'joie']],
  salut: ['Ils tapent dans leurs mains. Ça fait des années que je n’avais pas lu ça.', 'joie'],
  oui: ['Reçu.', 'Je tire.', 'Oui.', 'Ça vient.', 'Bon.'],
  cri: ['Ça m’a secoué une dent !', 'Une fois, ça suffit !', 'J’ai la bouche pleine !'],
  boude: ['Je n’ai pas lu.', 'Tu me tournes le dos.', 'La corde ne dit rien.'],
  emballe: ['Une pour en bas !', 'Encore. J’aime ça.', 'Celle-là, je l’ai sentie !'],
  part: 'Dôgo ferme les yeux. Impossible de lui dire quoi que ce soit. On attend qu’il les rouvre, et on reprend.',
}
