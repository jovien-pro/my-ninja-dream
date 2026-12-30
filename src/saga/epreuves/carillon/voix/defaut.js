// The voice of whoever pulls two of the ropes, when nobody wrote one for them.
// Wants to be noticed. Would rather let go of the rope than admit it.
// Lines: [who, text, mood, gesture]. who: mate, mamie, voisin, hero.
export default {
  // The first sound of the day takes its time.
  arrive: 'Il en met, du temps.',
  // What brings them here, said once, at the table.
  veut: 'Moi, j’ai mis mes belles manches. Il vient du monde, j’espère ?',
  cuilleres: 'Deux cuillères pour un œuf ?',
  // Something knocked while your eyes were closed, and Mamie swears it was the stone.
  toc: [['mate', 'Elle a des jointures, votre pierre.', 'ruse']],
  // Two ropes have been put away on the wrong hooks.
  echange: 'De la plus jolie à la moins jolie. J’ai mis la deuxième en premier, il fallait oser.',
  deux: 'Les deux lentes, c’est moi. Crie leur nom, je tire. Laisse-moi juste le temps d’y croire.',
  voix: 'Je recule un peu, pour m’admirer. Crie encore plus tôt.',
  // What you answer when the neighbour asks how it is going, and what it does.
  net: { flatter: 'Je n’ai jamais vu mieux tirer.', juste: 'C’est net. On garde ce rythme.', gronder: 'Ça tire, ou ça regarde tirer ?' },
  effets: { flatter: ['Jamais ? Alors j’en mets partout !', 'joie'], juste: ['Net. Je prends. C’est court, ça tient dans la poche.', 'calme'], gronder: ['Je regardais avec sérieux.', 'colère'] },
  // The heart of the scene: something said while looking elsewhere.
  secret: {
    avant: [['mate', 'On applaudit les cloches. Tu as remarqué ?', 'doute']],
    ask: 'Jamais les cordes.',
    net: { flatter: 'Moi, j’applaudis les cordes.', juste: 'Sans corde, une cloche, c’est un pot.', gronder: 'Tire. On verra pour les fleurs.' },
    effets: { flatter: ['Tu dis ça. Redis-le, pour voir.', 'joie'], juste: ['Un pot. Voilà. Il fallait que quelqu’un le dise.', 'joie'], gronder: ['Je tire. Je tire.', 'peine'] },
    halte: [['mamie', 'Célestin tirait les cordes. Mon mari.', 'peine'], ['mate', 'Et alors ?'], ['mamie', 'Et alors on m’applaudissait, moi.', 'peine']],
  },
  suivre: 'À moi. Je tire ce que je veux, et ta cloche tombe avec la mienne.',
  hop: ['Hop !', 'Celle-là !', 'Attrape !', 'Et hop !'],
  feinte: ['Je n’ai rien tiré. Je me grattais.', 'ruse'],
  feinteBon: ['Tu n’as pas bougé. Moi, j’aurais tiré.', 'doute'],
  fin: { bon: ['On s’entend bien. Même avec du retard.', 'joie', 'rire'], froid: ['Voilà. Je tire, tu cries. Restons-en là.', 'colère', 'non'] },
  // Before the last chord, your tone comes back.
  retour: {
    flatter: ['Jamais vu mieux, tu te rappelles ? Je vais en mettre un peu plus.', 'joie'],
    juste: ['Je te compte les trois derniers temps. Après « un », tu tapes.', 'calme'],
    gronder: ['Je tire. À mon rythme. Compte long.', 'colère'],
  },
  eclos: [['mate', 'Il bat des ailes. On dirait qu’il applaudit.', 'joie']],
  salut: ['Oh. Moi ? Attendez, je me recoiffe.', 'joie'],
  // Over the head, while playing.
  oui: ['J’y vais !', 'Oui !', 'Et une !', 'Je tire !', 'C’est parti !'],
  cri: ['J’avais entendu !', 'Une fois suffit !', 'Je ne suis pas une porte !'],
  boude: ['Pardon ? Redis-le gentiment.', 'Hmpf.', 'Je regarde un nuage.'],
  emballe: ['Celle-là, c’est cadeau !', 'Il en manquait une !', 'Je sens la musique !'],
  part: '{p} lâche les cordes et va bouder derrière la roulotte. On fait la paix, et on reprend.',
}
