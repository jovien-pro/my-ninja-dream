// Nobué, keeper of the light. One long wave, then one short word.
// Wants the unknown man of the shore to hear. Will not admit she is afraid of an answer.
export default (save) => {
  const wait = save?.flags?.['kiri.nobue.espoir'] === 'elan' ? 'de mes deux tasses' : 'de la robe verte'
  return {
    arrive: 'Un son qui hésite, et qui vient quand même, avec peut-être une écharpe. Enfin !',
    veut: 'Il faudrait que cela s’entende jusqu’à l’autre rive, madame, et même un peu après. Fort.',
    cuilleres: 'Deux cuillères pour un seul œuf, c’est toute une histoire assise à table. Qui ?',
    toc: [['mate', 'Deux coups et une pause, comme les lettres que l’on n’ose pas signer. Tiens.', 'joie'], ['mamie', 'C’est une pierre. Elle ne sait pas écrire.', 'peur']],
    echange: 'Je les ai rangées de la plus triste à la plus heureuse, en les écoutant une par une. Voilà.',
    deux: 'Les deux lentes sont à moi, vous criez leur nom et j’y réponds de toute mon âme. Un peu tard.',
    voix: 'Je m’éloigne, une voix est toujours plus belle quand elle a traversé quelque chose. Criez tôt.',
    net: { flatter: 'Elle a la mer au bout du bras.', juste: 'Réglée comme son phare.', gronder: 'Elle rêve, et la cloche attend.' },
    effets: { flatter: ['La mer au bout du bras, on ne m’avait rien dit d’aussi beau depuis le calendrier des marées. Encore.', 'joie'], juste: ['C’est ce qu’il dirait de moi, s’il parlait, et s’il savait que j’existe. Merci.', 'joie'], gronder: ['Je rêvais, oui, mais je rêvais en mesure, et c’est tout de même du travail. Bon.', 'colère'] },
    secret: {
      avant: [['mate', 'Depuis tout à l’heure, je n’ai pas regardé la mer une seule fois. Peur.', 'peur']],
      ask: `Et si personne ne répond, après tout ce vacarme, qu’est-ce que je fais ${wait} ? Dites.`,
      net: { flatter: 'Il répondra. Qui ne vous répondrait pas ?', juste: 'Vous rallumerez demain. Comme hier.', gronder: 'On sonne d’abord. On soupire après.' },
      effets: { flatter: ['Dites-le encore une fois, lentement, comme si vous parliez de quelqu’un d’autre. Encore.', 'joie'], juste: ['Comme hier, et comme les quatre années d’avant, cela finit par porter un nom. Métier.', 'peine'], gronder: ['On me parle ainsi au marché, jamais au pied de mon phare, et je ne suis pas certaine de détester. Sec.', 'colère'] },
      halte: [['mamie', 'La deuxième cuillère, c’est Célestin.', 'peine'], ['mate', 'Il rentre tard, votre Célestin ?', 'doute'], ['mamie', 'Il tirait les cordes. On m’applaudissait, moi.', 'peine'], ['mate', 'Oh.', 'peine']],
    },
    suivre: 'Cette fois j’appelle et vous répondez, au même instant, comme deux fenêtres. Suivez.',
    hop: ['Là !', 'Répondez !', 'Maintenant !', 'Vite !'],
    feinte: ['J’ai seulement soupiré, et vous avez tiré, c’est le plus beau malentendu de ma semaine. Deux.', 'joie'],
    feinteBon: ['Vous savez distinguer un soupir d’un signal, bien des marins n’y arrivent pas. Bien.', 'joie'],
    fin: { bon: ['À nous deux, on nous aurait lus depuis l’autre côté de la baie. Presque.', 'joie', 'rire'], froid: ['Je retourne à ma lampe dès que ceci est fini, elle au moins ne me fait pas de remarques. Jamais.', 'colère', 'non'] },
    retour: {
      flatter: ['Avec la mer au bout du bras, il est possible que je sonne aussi un peu pour lui. Pardon.', 'joie'],
      juste: ['Je compte les trois derniers temps, comme pour une barque qui rentre. Après « un », tapez.', 'calme'],
      gronder: ['Je tirerai quand j’aurai fini de rêver, puisque c’est ce que je fais. Comptez.', 'colère'],
    },
    eclos: [['mate', 'On sonne toute une nuit pour un grand marin, et c’est un tout petit qui répond. Bon.', 'doute']],
    salut: ['On m’applaudit, moi, et je n’ai même pas mis la bonne chemise. Continuez.', 'joie'],
    oui: ['J’arrive !', 'Oui !', 'Pour lui !', 'Je sonne !', 'Voilà !'],
    cri: ['Je ne suis pas en mer !', 'Une seule fois !', 'On réveille le phare !'],
    boude: ['Dites-le avec du cœur.', 'Je regarde la mer.', 'Non.'],
    emballe: ['Celle-ci est pour lui !', 'Encore une, au cas où !', 'Il a peut-être mal entendu !'],
    part: 'Nobué remonte se recoucher, volets fermés. On frappe trois coups, on s’excuse, et on reprend.',
  }
}
