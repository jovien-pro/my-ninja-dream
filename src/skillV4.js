// Extra playable characters selected from the supplied V4 sheets.
// Keep the original numbering in Techniques ninja par personnage. Its visible
// entries omit Fû #2, Kidômaru #2, Momoshiki #1 and Shizuma #4.
// Ônoki uses his documented entry T0617. Gôzu is the Demon Brother (T0825),
// separate from the mud specialist. T0761 is Sora with the chakra blades.
// Empty or short entries get original gameplay adaptations explicitly flagged
// in the scroll and combat guide, including techniques of the Paths of Pain.
export function registerV4(add) {
  add('roshi', 'T0652', [
    ["Éruption de Fleurs", "Flower–Fruit Mountain · Kakazan", "lava", "field", 160, 1],
    ["Mode Chakra Yôton", "Lava Release Chakra Mode · Yōton Chakura Mōdo", "lava", "mode", 160, 2],
    ["Yôton - Poing Blindé Brûlant", "Lava Release: Scorching Armoured Fist · Yōton: Shakugaikōken", "lava", "strike", 161, 3],
    ["Yôton - Boules de Feu Flamboyantes", "Lava Release: Scorching Stream Rock Technique · Yōton: Shakugaryūgan no Jutsu", "lava", "volley", 161, 4],
    ["Singe Pyromane", "Monkey Flame Arson · En'en Hōka", "fire", "rush", 161, 5],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 161, 6, "S"],
  ])
  add('bunpuku', 'T0076', [
    ["Pouvoir du Sceau Sacré", "Dharma Power Seal · Hōriki Fūin", "chakra", "bind", 30, 1],
    ["Pouvoir du Sceau Sacré - Sen no Rikyû", "Dharma Power Sealing Technique: Sen no Rikyū · Hōriki Fūinjutsu: Sen no Rikyū", "chakra", "guard", 30, 2],
    ["Souffle de la dune", "", "sand", "beam", 30, null, "", "original"],
    ["Sceau de la paume", "", "sand", "strike", 30, null, "", "original"],
  ])
  add('ada', 'T0002', [
    ["Omnipotence", "Zennō", "eye", "bind", 16, 1],
    ["Œil de veille", "", "eye", "sense", 16, null, "", "original"],
    ["Fascination lunaire", "", "mind", "bind", 16, null, "", "original"],
    ["Voile du Senrigan", "", "eye", "guard", 16, null, "", "original"],
  ])
  add('aoba', 'T0034', [
    ["Technique de Dispersion des Mille Corbeaux", "Scattering Thousand Crows Technique · Sanzengarasu no Jutsu", "shadow", "field", 21, 3, "C"],
    ["Katon - Souffle du Dragon de Feu", "Fire Release: Fire Dragon Bullet · Katon: Karyūdan", "fire", "beam", 21, 1],
    ["Technique Secrète - Aiguilles de Pierres", "Secret Technique Stone Needles · Hijutsu Ishibari", "steel", "volley", 21, 4],
    ["Lecture de l'Esprit", "Psycho Mind Transmission · Saiko Denshin", "mind", "sense", 21, 2],
  ])
  add('aoda', 'T0035', [
    ["Constriction", "Coiling Around · Makitsuki", "beast", "bind", 21, 1],
    ["Percée du serpent bleu", "", "beast", "rush", 21, null, "", "original"],
    ["Claquement d’écailles", "", "beast", "burst", 21, null, "", "original"],
    ["Glissade souterraine", "", "earth", "blink", 21, null, "", "original"],
  ])
  add('atsui', 'T0045', [
    ["Entaille de Flammes", "Cloud-Style Flame Beheading · Kumo-Ryū Kaengiri", "fire", "rush", 23, 1],
    ["Étincelle de la lame", "", "fire", "shot", 23, null, "", "original"],
    ["Moulinet incandescent", "", "steel", "burst", 23, null, "", "original"],
    ["Parade du brasier", "", "fire", "guard", 23, null, "", "original"],
  ])
  add('raikage4', 'T0047', [
    ["Raiton - Lariat", "Lightning Release: Lariat · Raiton: Rariatto", "lightning", "rush", 24, 11, "A"],
    ["Mode Chakra Raiton", "Lightning Release Chakra Mode · Raiton Chakura Mōdo", "lightning", "mode", 24, 9, "B"],
    ["Déflagration Fulgurante", "Liger Bomb · Raigā Bomu", "lightning", "burst", 24, 6, "B"],
    ["Elbow", "Erubō", "taijutsu", "strike", 23, 3],
    ["Guillotine Drop", "Girochin Doroppu", "taijutsu", "rush", 23, 4],
    ["Raiton - Double Lariat", "Lightning Release: Double Lariat · Raiton: Daburu Rariatto", "lightning", "rush", 24, 10, "A", "joint"],
    ["Déplacement Instantané", "Body Flicker Technique · Shunshin no Jutsu", "chakra", "blink", 23, 1, "D"],
    ["Dragon Aqueux Électrique", "Lightning Water Dragon Bullet · Raisuiryūdan", "lightning", "beam", 24, 13, "", "joint"],
    ["Multi Clonage", "Shadow Clone Technique · Kage Bunshin no Jutsu", "chakra", "clone", 24, 14, "B"],
    ["Coup de Pied Plongeant", "Drop Kick · Doroppu Kikku", "taijutsu", "strike", 23, 2],
    ["Griffes de Fer", "Iron Claw · Aian Kurō", "taijutsu", "strike", 24, 5],
    ["Horizon de Tortures", "Lightning Oppression Horizontal · Raigyaku Suihei", "lightning", "rush", 24, 7],
    ["Horizon de Tortures - Danse Millénaire", "Lightning Oppression Horizontal Chop · Raigyaku Suihei Choppu", "lightning", "strike", 24, 8, "C"],
    ["Éclair Perçant", "Lightning Straight · Raitoningu Sutorēto", "lightning", "shot", 24, 12],
  ])
  add('raikage2', 'T0048', [
    ["Poing de la seconde foudre", "", "lightning", "rush", 24, null, "", "original"],
    ["Tonnerre des sommets", "", "lightning", "burst", 24, null, "", "original"],
    ["Paume de l’ambassade", "", "lightning", "guard", 24, null, "", "original"],
    ["Coude du col d’orage", "", "lightning", "strike", 24, null, "", "original"],
  ])
  add('baki', 'T0053', [
    ["Épée du Vent", "Blade of Wind · Kaze no Yaiba", "wind", "strike", 25, 1, "A"],
    ["Crocs de la bourrasque", "", "wind", "volley", 25, null, "", "original"],
    ["Tourmente de la frontière", "", "wind", "field", 25, null, "", "original"],
    ["Écran de vent sec", "", "wind", "guard", 25, null, "", "original"],
  ])
  add('baku', 'T0054', [
    ["Vortex de la trompe", "", "wind", "field", 25, null, "", "original"],
    ["Défenses du cauchemar", "", "beast", "rush", 25, null, "", "original"],
    ["Sommeil dévorant", "", "mind", "bind", 25, null, "", "original"],
    ["Piétinement du tapir", "", "beast", "burst", 25, null, "", "original"],
  ])
  add('bluebee', 'T0069', [
    ["Lariat du Démon à Queues", "Tailed Beast Lariat · Bijū no Rariatto", "beast", "rush", 28, 6],
    ["Raiton - Lariat", "Lightning Release: Lariat · Raiton: Rariatto", "lightning", "rush", 28, 2, "A"],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 28, 4, "S"],
    ["Technique de Perception", "Sensing Technique · Kanchi no Jutsu", "mind", "sense", 28, 3],
    ["Salve d'Orbes Démoniaques", "Continuous Tailed Beast Balls · Renzoku Bijūdama", "beast", "volley", 28, 1, "S"],
    ["Bras de Chakra de Bijû", "Tailed Beast Chakra Arms", "beast", "strike", 28, 5],
  ])
  add('cee', 'T0081', [
    ["Raiton - Flamboyance de la Foudre Illusoire", "Lightning Release: Lightning Illusion Flash of Lightning Pillar · Raiton: Raigen Raikōchū", "lightning", "bind", 32, 1],
    ["Paume Mystique", "Mystical Palm Technique · Shōsen Jutsu", "heal", "heal", 32, 2, "A"],
    ["Technique de Perception", "Sensing Technique · Kanchi no Jutsu", "mind", "sense", 32, 3],
    ["Aiguille de l’orage", "", "lightning", "shot", 32, null, "", "original"],
  ])
  add('chojuro', 'T0096', [
    ["Technique du Brouillard de Sang - Désossement", "Bloody Mist Sword Art: Bone Mutilation · Chigiri Tōhō: Honenuki", "steel", "rush", 35, 1],
    ["Suiton - Grande Cataracte", "Water Release: Great Waterfall Technique · Suiton: Daibakufu no Jutsu", "water", "field", 35, 4, "A"],
    ["Suiton - Barrière d'Eau", "Water Release: Water Formation Wall · Suiton: Suijinheki", "water", "wall", 35, 6, "B"],
    ["Suiton - Balle de Croc d'Eau", "Water Release: Water Fang Bullet · Suiton: Suigadan", "water", "volley", 35, 5, "B"],
    ["Camouflage dans la Brume", "Hiding in Mist Technique · Kirigakure no Jutsu", "water", "guard", 35, 2, "D"],
    ["Mort Silencieuse", "Silent Killing · Sairento Kiringu", "taijutsu", "rush", 35, 3],
    ["Suiton - Pointes Aqueuses", "Water Release: Water Spikes", "water", "volley", 35, 7],
  ])
  add('chomei', 'T0097', [
    ["Attaque de Lance de Corne", "Spear Attack Shining Horn · Gekitō Yōkaku", "beast", "rush", 36, 5],
    ["Cocon", "Cocoon · Kokūn", "insect", "bind", 35, 3],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 36, 6, "S"],
    ["Piqûre d'Insecte", "Bug Bite · Mushikui", "insect", "strike", 35, 1],
    ["Télépathie des Démons à Queues", "Tailed Beast Telepathy", "mind", "sense", 36, 8],
    ["Transfert de Chakra", "Chakra Transfer Technique", "heal", "heal", 35, 2],
    ["Orbe des Démons à Queues en Coopération", "Cooperation Tailed Beast Ball · Kyōryoku Bijūdama", "beast", "shot", 35, 4, "", "joint"],
    ["Pleine Charge de Démon à Queues", "Tailed Beast Full Charge · Bijū Sōshingeki", "beast", "rush", 36, 7, "", "joint"],
  ])
  add('choza', 'T0099', [
    ["Boulet Humain", "Human Bullet Tank · Nikudan Sensha", "taijutsu", "rush", 36, 4, "C"],
    ["Technique de Décuplement", "Multi-Size Technique · Baika no Jutsu", "taijutsu", "mode", 36, 5],
    ["Décuplement Partiel", "Partial Multi-Size Technique · Bubun Baika no Jutsu", "taijutsu", "strike", 36, 6],
    ["Formation Ino-Shika-Chô", "Formation Ino–Shika–Chō · Fōmēshon Ino–Shika–Chō", "shadow", "field", 36, 3, "", "joint"],
    ["Jumbo Décuplement", "Super Multi-Size Technique · Chō Baika no Jutsu", "taijutsu", "mode", 36, 7],
    ["Contrôle des Calories", "Calorie Control · Karorī Kontorōru", "chakra", "sense", 36, 1],
    ["Double Boulet Humain", "Double Human Bullet Tank · Daburu Nikudan Sensha", "taijutsu", "rush", 36, 2, "", "joint"],
  ])
  add('darui', 'T0117', [
    ["Ranton - Laser Circus", "Storm Release: Laser Circus · Ranton: Reizā Sākasu", "lightning", "volley", 39, 6],
    ["Raiton - Panthère Noire", "Lightning Release: Black Panther · Raiton: Kuropansa", "lightning", "shot", 39, 3, "B"],
    ["Foudre Noire", "Black Lightning · Kuroi Kaminari", "lightning", "beam", 39, 1],
    ["Suiton - Barrière d'Eau", "Water Release: Water Formation Wall · Suiton: Suijinheki", "water", "wall", 39, 7, "B"],
    ["Raiton - Vague d'Émotions", "Lightning Release: Wave of Inspiration · Raiton: Kangekiha", "lightning", "burst", 39, 4],
    ["Double Panthère Noire", "Double Black Panther · Daburu Kuropansa", "lightning", "volley", 39, 2],
    ["Multi Clonage", "Shadow Clone Technique · Kage Bunshin no Jutsu", "chakra", "clone", 39, 5, "B"],
  ])
  add('dokku', 'T0129', [
    ["Paume du professeur", "", "taijutsu", "strike", 42, null, "", "original"],
    ["Rempart du village", "", "earth", "guard", 42, null, "", "original"],
    ["Courage retrouvé", "", "taijutsu", "rush", 42, null, "", "original"],
    ["Halte de la caravane", "", "heal", "heal", 42, null, "", "original"],
  ])
  add('ebizo', 'T0136', [
    ["Fil du conseiller", "", "steel", "bind", 43, null, "", "original"],
    ["Salve empoisonnée", "", "poison", "volley", 43, null, "", "original"],
    ["Paravent plié", "", "paper", "guard", 43, null, "", "original"],
    ["Œil du stratège", "", "mind", "sense", 43, null, "", "original"],
  ])
  add('foo', 'T0155', [
    ["Geôle de Paille", "Mind Puppet Switch Cursed Seal Technique · Shinten Kugutsu Juin no Jutsu", "wood", "bind", 45, 3],
    ["Transposition", "Mind Body Switch Technique · Shintenshin no Jutsu", "mind", "bind", 45, 2, "C"],
    ["Technique de Perception", "Sensing Technique · Kanchi no Jutsu", "mind", "sense", 45, 4],
    ["Technique d'Assassinat", "Assassination Technique · Ansatsu Jutsu", "steel", "rush", 45, 1],
  ])
  add('fuguki', 'T0163', [
    ["Mille Aiguilles", "Hair Needle Senbon · Kebari Senbon", "steel", "volley", 48, 1],
    ["Lance Pointue de Cheveux - Puissance", "Sharp Hair Spear: Might · Eikesō: I", "steel", "volley", 48, 2],
    ["Mort Silencieuse", "Silent Killing · Sairento Kiringu", "taijutsu", "rush", 48, 3],
    ["Morsure de Samehada", "", "steel", "strike", 48, null, "", "original"],
  ])
  add('fukasaku', 'T0166', [
    ["Senpô - Goemon", "Sage Art: Goemon · Senpō: Goemon", "fire", "field", 49, 7, "", "joint"],
    ["Illusion Démoniaque - Chant de Confrontation du Crapaud", "Demonic Illusion: Toad Confrontation Chant · Magen: Gama Rinshō", "mind", "bind", 49, 1, "", "joint"],
    ["Entaille de Langue de Combat", "Fighting Tongue Slash · Zessenzan", "taijutsu", "strike", 49, 2],
    ["Mode Ermite", "Sage Mode · Sennin Mōdo", "chakra", "mode", 49, 8],
    ["Invocation Inversée", "Reverse Summoning Technique · Gyaku Kuchiyose no Jutsu", "beast", "blink", 49, 4],
    ["Invocation", "Summoning Technique · Kuchiyose no Jutsu", "beast", "summon", 49, 9, "C"],
    ["Kata des Crapauds", "Frog Kata · Kawazu Kumite", "taijutsu", "mode", 49, 3, "C"],
    ["Senpô - Amphibien", "Sage Art: Amphibian Technique · Senpō: Ryōsei no Jutsu", "chakra", "mode", 49, 5],
    ["Senpô - Chant des Grenouilles", "Sage Art: Frog Call · Senpō: Kawazu Naki", "mind", "field", 49, 6],
  ])
  add('fuu', 'T0156', [
    ["Technique Secrète - Brouillard Étincelant", "Hiden: Hiding in Scale Powder Technique · Hiden: Rinpungakure no Jutsu", "insect", "field", 46, 3],
    ["Araignée Céruléenne", "Net-Shaped Prison · Mōjōrō", "insect", "bind", 46, 4],
    ["Tourbillon de Taki", "Takigakure Whirlwind · Takigakure no Senpū", "wind", "burst", 46, 6],
    ["Piqûre d'Insecte", "Bug Bite · Mushikui", "insect", "strike", 45, 1],
    ["Poudre d'Écaille", "Scale Powder · Rinpun", "insect", "burst", 46, 5],
    ["Vague de Transmission", "Wave Transmission Technique", "chakra", "sense", 46, 7],
  ])
  add('gakido', 'T0179', [
    ["Sceau dévoreur de chakra", "", "eye", "guard", 52, null, "", "original"],
    ["Saisie du Gakidô", "", "chakra", "bind", 52, null, "", "original"],
    ["Retour d’énergie", "", "heal", "heal", 52, null, "", "original"],
    ["Onde de restitution", "", "chakra", "burst", 52, null, "", "original"],
  ])
  add('gama', 'T0181', [
    ["Fouet d'Amour", "Whip of Love · Ai no Muchi", "taijutsu", "strike", 52, 1],
    ["Chute du rouleau", "", "beast", "burst", 52, null, "", "original"],
    ["Jet du gardien", "", "water", "beam", 52, null, "", "original"],
    ["Ventre de montagne", "", "beast", "guard", 52, null, "", "original"],
  ])
  add('genbu', 'T0204', [
    ["Secousse insulaire", "", "earth", "burst", 55, null, "", "original"],
    ["Falaise de carapace", "", "earth", "wall", 55, null, "", "original"],
    ["Souffle des profondeurs", "", "water", "beam", 55, null, "", "original"],
    ["Houle de renversement", "", "water", "field", 55, null, "", "original"],
  ])
  add('gengetsu', 'T0205', [
    ["Brumes du Tyran", "Steaming Danger Tyranny · Jōki Bōi", "water", "field", 56, 3],
    ["Pistolet à Eau", "Water Gun Technique · Mizudeppō no Jutsu", "water", "shot", 56, 8, "B"],
    ["Genjutsu Mirage", "Demonic Illusion: Steaming Multistoried Building · Magen: Kijō no Rōkaku", "mind", "clone", 55, 1, "B", "joint"],
    ["Technique de Liquéfaction", "Hydrification Technique · Suika no Jutsu", "water", "mode", 56, 2],
    ["Clonage Aqueux", "Water Clone Technique · Mizu Bunshin no Jutsu", "water", "clone", 56, 7, "C"],
    ["Invocation", "Summoning Technique · Kuchiyose no Jutsu", "beast", "summon", 56, 5, "C"],
    ["Brumes du Tyran - Coupeur de Manche", "Steaming Danger Tyranny: Sleeve Cutter · Jōki Bōi: Sodekiri", "water", "strike", 56, 4],
    ["Suiton - Technique des Bulles d'Eau", "Water Balloon Technique · Mizufūsen no Jutsu", "water", "volley", 56, 6],
  ])
  add('genma', 'T0208', [
    ["Formation du Dieu du Tonnerre Volant", "Flying Thunder Formation Technique · Hiraijin no Jutsu", "lightning", "blink", 56, 1, "", "joint"],
    ["Senbon des lèvres", "", "steel", "shot", 56, null, "", "original"],
    ["Rebond des aiguilles", "", "steel", "volley", 56, null, "", "original"],
    ["Estoc de l’examinateur", "", "steel", "rush", 56, null, "", "original"],
  ])
  add('ginkaku', 'T0223', [
    ["Aspiration de la gourde", "", "shadow", "field", 58, null, "", "original"],
    ["Corde des mots interdits", "", "steel", "bind", 58, null, "", "original"],
    ["Taille du sabre étoilé", "", "steel", "strike", 58, null, "", "original"],
    ["Manteau d’argent", "", "beast", "mode", 58, null, "", "original"],
  ])
  add('gozu', 'T0825', [
    ["Étau de la chaîne gauche", "", "steel", "bind", 196, null, "", "original"],
    ["Morsure du gantelet", "", "steel", "rush", 196, null, "", "original"],
    ["Repli sous la flaque", "", "water", "blink", 196, null, "", "original"],
    ["Tranchant empoisonné", "", "poison", "field", 196, null, "", "original"],
  ])
  add('hagoromo', 'T0237', [
    ["Sphère de Vérité", "Truth-Seeking Ball · Gudōdama", "eye", "shot", 62, 21],
    ["Chibaku Tensei", "", "earth", "field", 61, 4],
    ["Senjutsu de Rikudô", "Six Paths Senjutsu · Rikudō Senjutsu", "chakra", "mode", 62, 15],
    ["Foudre Perçante de la Main de l'Ermite", "Drilling Hand of Sage Lightning · Senrai no Sente", "lightning", "beam", 61, 7],
    ["Susanô", "Susanoo", "eye", "mode", 62, 20],
    ["Astre de Rikudô", "Six Paths — Chibaku Tensei · Rikudō — Chibaku Tensei", "eye", "bind", 62, 14, "", "joint"],
    ["Gakidô", "Preta Path · Gakidō", "eye", "guard", 62, 12],
    ["Banbutsu Sôzô", "Creation of All Things Technique · Banbutsu Sōzō no Jutsu", "chakra", "summon", 61, 5],
    ["Ningendô", "Human Path · Ningendō", "eye", "bind", 61, 8],
    ["Chikushôdô", "Animal Path · Chikushōdō", "eye", "summon", 61, 1],
    ["Shuradô", "Asura Path · Shuradō", "eye", "mode", 61, 2],
    ["Transfert de Chakra", "Chakra Transfer Technique", "heal", "heal", 61, 3],
    ["Tendô", "Deva Path · Tendō", "eye", "mode", 61, 6],
    ["Paume Mystique", "Mystical Palm Technique · Shōsen Jutsu", "heal", "heal", 61, 9, "A"],
    ["Jigokudô", "Naraka Path · Jigokudō", "eye", "summon", 61, 10],
    ["Gedô", "Outer Path · Gedō", "eye", "mode", 61, 11],
    ["Technique de Perception", "Sensing Technique · Kanchi no Jutsu", "mind", "sense", 62, 13],
    ["Technique de Rikudô", "Six Paths Technique · Rikudō no Jutsu", "chakra", "mode", 62, 16],
    ["Pouvoir Yang de Rikudô", "Six Paths Yang Power · Rikudō no Yō no Chikara", "heal", "heal", 62, 17],
    ["Pouvoir Yin de Rikudô", "Six Paths Yin Power · Rikudō no In no Chikara", "eye", "mode", 62, 18],
    ["Invocation", "Summoning Technique · Kuchiyose no Jutsu", "beast", "summon", 62, 19, "C"],
  ])
  add('hamura', 'T0246', [
    ["Astre de Rikudô", "Six Paths — Chibaku Tensei · Rikudō — Chibaku Tensei", "eye", "bind", 63, 2, "", "joint"],
    ["Sphère de Vérité", "Truth-Seeking Ball · Gudōdama", "eye", "shot", 63, 7],
    ["Sceau de Téléportation", "Teleportation Seal", "eye", "blink", 63, 6],
    ["Senjutsu de Rikudô", "Six Paths Senjutsu · Rikudō Senjutsu", "chakra", "mode", 63, 3],
    ["Transfert de Chakra", "Chakra Transfer Technique", "heal", "heal", 63, 1],
    ["Pouvoir Yin de Rikudô", "Six Paths Yin Power · Rikudō no In no Chikara", "eye", "mode", 63, 4],
    ["Invocation", "Summoning Technique · Kuchiyose no Jutsu", "beast", "summon", 63, 5, "C"],
  ])
  add('han', 'T0247', [
    ["Coup de Pied Éruptif", "Erupting Strong Foot · Fungōkyaku", "taijutsu", "rush", 64, 3],
    ["Futton - Force Inégalée", "Boil Release: Unrivalled Strength · Futton: Kairiki Musō", "taijutsu", "mode", 63, 1],
    ["Absorption de Vapeur", "Erupting Propulsion Fist · Funsuiken", "heal", "heal", 63, 2],
    ["Estocade des Cornes", "Horn Breaking · Tsunoori", "beast", "rush", 64, 4],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 64, 5, "S"],
    ["Bras de Chakra de Bijû", "Tailed Beast Chakra Arms", "beast", "strike", 64, 6],
  ])
  add('hana', 'T0248', [
    ["Crocs Scieurs", "Fang Rotating Fang · Gatenga", "beast", "burst", 64, 1, "", "joint"],
    ["Danse du Chien", "Four Legs Technique · Shikyaku no Jutsu", "beast", "strike", 64, 2, "D"],
    ["Bond des trois compagnons", "", "beast", "rush", 64, null, "", "original"],
    ["Piste des frères Haimaru", "", "beast", "sense", 64, null, "", "original"],
  ])
  add('hanare', 'T0251', [
    ["Œil de Lecture d'Esprit", "Eye Mind Reading", "mind", "sense", 64, 1],
    ["Souvenir dérobé", "", "mind", "bind", 64, null, "", "original"],
    ["Reflet de la frontière", "", "mind", "clone", 64, null, "", "original"],
    ["Pas de l’espionne", "", "mind", "blink", 64, null, "", "original"],
  ])
  add('hanzo', 'T0253', [
    ["Danse de Faucille - Chute", "Dance of the Sickle Blade: Falling Descent Blade · Hagama no Mai: Rakukō no Yaiba", "steel", "rush", 65, 1],
    ["Katon - Formation de Flamme Explosive", "Fire Release: Exploding Flame Formation · Katon: Kibaku Enjin", "fire", "field", 65, 2],
    ["Invocation - Empoisonnement d'Ibuse", "Summoning: Ibuse Poisoning · Kuchiyose: Ibuse Dokukami", "poison", "summon", 65, 3, "", "joint"],
    ["Invocation", "Summoning Technique · Kuchiyose no Jutsu", "beast", "summon", 65, 4, "C"],
  ])
  add('hayate', 'T0262', [
    ["Danse sous la Nouvelle Lune", "Dance of the Crescent Moon · Mikazuki no Mai", "steel", "rush", 67, 1, "A"],
    ["Sabre Secret - Ombre Lunaire", "Secret Sword: Moonlight · Hiken: Tsukikage", "steel", "strike", 67, 2],
    ["Multi Clonage", "Shadow Clone Technique · Kage Bunshin no Jutsu", "chakra", "clone", 67, 3, "B"],
    ["Technique d'Évasion Transparente", "Transparent Escape Technique · Tōton Jutsu", "chakra", "blink", 67, 4],
  ])
  add('hizashi', 'T0282', [
    ["Tourbillon Divin du Hakke", "Eight Trigrams Palms Revolving Heaven · Hakkeshō Kaiten", "chakra", "burst", 71, 1],
    ["Jûken", "Gentle Fist · Jūken", "taijutsu", "strike", 71, 2],
    ["Double frappe du méridien", "", "chakra", "strike", 71, null, "", "original"],
    ["Vision des tenketsu", "", "eye", "sense", 71, null, "", "original"],
  ])
  add('inari', 'T0307', [
    ["Ricochet du pont", "", "water", "shot", 75, null, "", "original"],
    ["Abri de pêcheur", "", "water", "guard", 75, null, "", "original"],
    ["Course de la jetée", "", "taijutsu", "rush", 75, null, "", "original"],
    ["Courage du pays des Vagues", "", "taijutsu", "burst", 75, null, "", "original"],
  ])
  add('inoichi', 'T0310', [
    ["Transposition", "Mind Body Switch Technique · Shintenshin no Jutsu", "mind", "bind", 76, 3, "C"],
    ["Danse de la Transposition", "Mind Disturbance Dance Performance Technique · Shinran Enbu no Jutsu", "mind", "field", 76, 5],
    ["Grande Confusion", "Mind Body Disturbance Technique · Shinranshin no Jutsu", "mind", "field", 76, 2, "B"],
    ["Sphère d'Eau Sensorielle", "Sensing Water Sphere · Kanchi Suikyū", "water", "sense", 76, 8],
    ["Formation Ino-Shika-Chô", "Formation Ino–Shika–Chō · Fōmēshon Ino–Shika–Chō", "shadow", "field", 76, 1, "", "joint"],
    ["Télépathie", "Mind Body Transmission Technique · Shindenshin no Jutsu", "mind", "sense", 76, 4],
    ["Lecture de l'Esprit", "Psycho Mind Transmission · Saiko Denshin", "mind", "sense", 76, 6],
    ["Technique de Perception", "Sensing Technique · Kanchi no Jutsu", "mind", "sense", 76, 7],
  ])
  add('isaribi', 'T0320', [
    ["Suiton - Large Projectile", "Water Release: Large Projectile · Suiton: Taihōdan", "water", "shot", 78, 2],
    ["Transformation en Kaima", "Kaima Form", "water", "mode", 78, 1],
    ["Immersion du Kaima", "", "water", "blink", 78, null, "", "original"],
    ["Lacération des nageoires", "", "taijutsu", "strike", 78, null, "", "original"],
  ])
  add('iwashi', 'T0333', [
    ["Formation du Dieu du Tonnerre Volant", "Flying Thunder Formation Technique · Hiraijin no Jutsu", "lightning", "blink", 82, 1, "", "joint"],
    ["Épaulement de l’escorte", "", "taijutsu", "rush", 82, null, "", "original"],
    ["Parade de l’escouade", "", "chakra", "guard", 82, null, "", "original"],
    ["Contre de la garde", "", "steel", "strike", 82, null, "", "original"],
  ])
  add('izuna', 'T0337', [
    ["Katon - Boule de Feu Suprême", "Fire Release: Great Fireball Technique · Katon: Gōkakyū no Jutsu", "fire", "shot", 83, 1, "C"],
    ["Genjutsu - Sharingan", "Genjutsu: Sharingan", "eye", "bind", 83, 2],
    ["Taille du deuxième frère", "", "steel", "rush", 83, null, "", "original"],
    ["Cendres de l’éventail", "", "fire", "volley", 83, null, "", "original"],
  ])
  add('jigokudo', 'T0345', [
    ["Appel du juge infernal", "", "eye", "summon", 84, null, "", "original"],
    ["Interrogatoire des âmes", "", "eye", "bind", 84, null, "", "original"],
    ["Restauration des corps", "", "heal", "heal", 84, null, "", "original"],
    ["Sentence du juge", "", "shadow", "shot", 84, null, "", "original"],
  ])
  add('jinin', 'T0350', [
    ["Mort Silencieuse", "Silent Killing · Sairento Kiringu", "taijutsu", "rush", 84, 1],
    ["Fracture de Kabutowari", "", "steel", "burst", 84, null, "", "original"],
    ["Hache en avant", "", "steel", "rush", 84, null, "", "original"],
    ["Percussion du marteau", "", "earth", "strike", 84, null, "", "original"],
  ])
  add('jinpachi', 'T0351', [
    ["Épée Explosive - Explosion Multi-Létale", "Blastsword Technique: Blasting Bridle Repeating Death · Bakutō Jutsu: Happa Rokujūshi", "fire", "field", 85, 1],
    ["Mort Silencieuse", "Silent Killing · Sairento Kiringu", "taijutsu", "rush", 85, 2],
    ["Détente du rouleau", "", "steel", "burst", 85, null, "", "original"],
    ["Pluie de parchemins piégés", "", "paper", "volley", 85, null, "", "original"],
  ])
  add('jirobo', 'T0353', [
    ["Doton - Geôle de Terre", "Earth Release Barrier: Earth Prison Dome of Magnificent Nothingness · Doton Kekkai: Dorō Dōmu", "earth", "bind", 86, 4, "B"],
    ["Poing d'Arhat", "Arhat Fist · Rakanken", "taijutsu", "strike", 86, 1, "C"],
    ["Doton - Motte de Terre", "Earth Release: Earth Mausoleum Dumpling · Doton: Doryō Dango", "earth", "shot", 86, 5, "B"],
    ["Doton - Rempart de Terre", "Earth Release: Earth Shore Return · Doton: Doroku Gaeshi", "earth", "wall", 86, 6, "C"],
    ["Marques Maudites du Quartet du Son", "Sound Four's Cursed Seals", "shadow", "mode", 86, 10],
    ["Invocation", "Summoning Technique · Kuchiyose no Jutsu", "beast", "summon", 87, 13, "C"],
    ["Formation de la Barrière", "Barrier Method Formation · Kekkai Hōjin", "chakra", "wall", 86, 2, "B"],
    ["Métamorphose Combinée", "Combination Transformation · Konbi Henge", "beast", "mode", 86, 3, "B", "joint"],
    ["Doton - Technique de la Taupe Furtive", "Earth Release: Hiding Like a Mole Technique · Doton: Moguragakure no Jutsu", "earth", "blink", 86, 7, "C"],
    ["Quatre Brouillards Noirs", "Four Black Fogs Formation · Shikokumujin", "shadow", "wall", 86, 8, "B", "joint"],
    ["Cube de Flammes Pourpres", "Four Violet Flames Formation · Shishienjin", "fire", "wall", 86, 9, "B", "joint"],
    ["Quartet du Son - Invocation - Encerclement des Quatre Monstres", "Sound Four: Summoning: Four Beasts Encirclement Formation · Otogakure Yoninshū: Kuchiyose: Shijū Hōi no Jin", "beast", "summon", 87, 11, "", "joint"],
    ["Rituel d'Espace-Temps - Voyage pour l'Enfer", "Space–Time Technique Formula: Underworld Turnover · Jikūjutsu Shiki: Yomi Tenshin", "shadow", "blink", 87, 12, "", "joint"],
  ])
  add('kagami', 'T0362', [
    ["Regard du miroir", "", "eye", "bind", 90, null, "", "original"],
    ["Pas du reflet", "", "eye", "blink", 90, null, "", "original"],
    ["Lame du guetteur", "", "steel", "rush", 90, null, "", "original"],
    ["Étincelles de l’éventail", "", "fire", "volley", 90, null, "", "original"],
  ])
  add('kagura', 'T0366', [
    ["Suiton - Pureté Immaculée", "Water Release: Clear Mirror Still Water · Suiton: Meikyō Shisui", "water", "beam", 90, 2],
    ["Sceau Maudit du Prisonnier", "Prisoner Cursed Seal", "shadow", "mode", 90, 1],
    ["Frappe jumelle de Hiramekarei", "", "steel", "strike", 90, null, "", "original"],
    ["Parade des courants", "", "water", "guard", 90, null, "", "original"],
  ])
  add('kakko', 'T0375', [
    ["Doton - Frappe Sismique", "Earth Release: Rock Lodging Destruction · Doton: Iwayado Kuzushi", "earth", "burst", 94, 1, "B"],
    ["Genjutsu d'Interrogatoire", "Interrogation Genjutsu", "mind", "bind", 94, 2],
    ["Croisement des pointes", "", "steel", "strike", 94, null, "", "original"],
    ["Garde du tunnel", "", "earth", "guard", 94, null, "", "original"],
  ])
  add('katsuyu', 'T0401', [
    ["Mucus Acide", "Tongue Tooth Sticky Acid · Zesshi Nensan", "poison", "beam", 100, 4],
    ["Katsuyu - Immense Réseau de Guérison", "Katsuyu: Immense Network Healing · Katsuyu: Mōryōjika", "heal", "heal", 100, 2, "A", "joint"],
    ["Grande Division de la Limace", "Slug Great Division · Katsuyu Daibunretsu", "heal", "clone", 100, 3],
    ["Transfert de Chakra", "Chakra Transfer Technique", "heal", "heal", 100, 1],
  ])
  add('kidomaru', 'T0413', [
    ["Arc de Guerre de l'Araignée - Scission Terrible", "Spider War Bow: Terrible Split · Kumo Senkyū: Suzaku", "steel", "shot", 103, 14],
    ["Toile d'Araignée", "Spider Bind · Kumo Shibari", "insect", "bind", 103, 10],
    ["Pluie d'Araignées", "Rain of Spiders · Amagumo", "insect", "volley", 103, 6, "B", "joint"],
    ["Carapace Dorée", "Armour of Sticky Gold · Nenkin no Yoroi", "steel", "guard", 102, 1],
    ["Sécrétion Arachnéenne Dorée", "Spider Sticky Gold · Kumo Nenkin", "steel", "guard", 103, 13],
    ["Cocon d'Araignée", "Spider Cocoon · Kumo Mayu", "insect", "bind", 103, 11],
    ["Zone de Fils d'Araignée", "Spider Web Area · Kumo Sōkei", "insect", "field", 103, 15],
    ["Marques Maudites du Quartet du Son", "Sound Four's Cursed Seals", "shadow", "mode", 103, 7],
    ["Floraison de Toile d'Araignée", "Spider Web Flower · Kumo Sōka", "insect", "volley", 103, 16],
    ["Métamorphose Combinée", "Combination Transformation · Konbi Henge", "beast", "mode", 103, 3, "B", "joint"],
    ["Quatre Brouillards Noirs", "Four Black Fogs Formation · Shikokumujin", "shadow", "wall", 103, 4, "B", "joint"],
    ["Cube de Flammes Pourpres", "Four Violet Flames Formation · Shishienjin", "fire", "wall", 103, 5, "B", "joint"],
    ["Quartet du Son - Invocation - Encerclement des Quatre Monstres", "Sound Four: Summoning: Four Beasts Encirclement Formation · Otogakure Yoninshū: Kuchiyose: Shijū Hōi no Jin", "beast", "summon", 103, 8, "", "joint"],
    ["Rituel d'Espace-Temps - Voyage pour l'Enfer", "Space–Time Technique Formula: Underworld Turnover · Jikūjutsu Shiki: Yomi Tenshin", "shadow", "blink", 103, 9, "", "joint"],
    ["Salive Coulante de l'Araignée", "Spider Sticking Spit · Kumonendo", "insect", "shot", 103, 12],
    ["Déploiement de la Toile", "Spider Web Unrolling · Kumosōkai", "insect", "bind", 103, 17],
    ["Invocation", "Summoning Technique · Kuchiyose no Jutsu", "beast", "summon", 103, 18, "C"],
  ])
  add('kimimaro', 'T0420', [
    ["Danse du Camélia", "Dance of the Camellia · Tsubaki no Mai", "steel", "rush", 105, 2],
    ["10 Phalanges Perforantes", "Ten-Finger Drilling Bullets · Teshi Sendan", "steel", "volley", 105, 8],
    ["Marque Maudite de la Terre", "Cursed Seal of Earth · Chi no Juin", "shadow", "mode", 105, 1],
    ["Danse du Mélèze", "Dance of the Larch · Karamatsu no Mai", "steel", "burst", 105, 5],
    ["Danse des Jeunes Fougères Arborescentes", "Dance of the Seedling Fern · Sawarabi no Mai", "earth", "field", 105, 6],
    ["Danse du Saule", "Dance of the Willow · Yanagi no Mai", "steel", "strike", 105, 7],
    ["Éclosion", "Dance of the Clematis: Flower · Tessenka no Mai: Hana", "steel", "burst", 105, 3],
    ["Danse de la Clématite à Grandes Fleurs", "Dance of the Clematis: Vine · Tessenka no Mai: Tsuru", "steel", "strike", 105, 4],
  ])
  add('kin', 'T0421', [
    ["Genjutsu - Clone du Son de Cloche", "Genjutsu: Bell Sound Clone · Genjutsu: Suzune Bunshin", "mind", "clone", 105, 1],
    ["Aiguille Silencieuse", "Shadow Senbon · Kage Senbon", "steel", "shot", 105, 2],
    ["Carillon des aiguilles", "", "steel", "volley", 105, null, "", "original"],
    ["Écho du grelot", "", "mind", "bind", 105, null, "", "original"],
  ])
  add('kinkaku', 'T0423', [
    ["Bashôsen - Rouleau de Feu", "Bashōsen: Coil of Fire · Bashōsen: Hi no Maki", "fire", "beam", 106, 1],
    ["Frappe Furieuse de Queue", "Furious Tail Strike", "beast", "strike", 106, 2],
    ["Balayage de Queue", "Tail Sweep", "beast", "burst", 106, 3],
    ["Revers de la corne d’or", "", "beast", "burst", 106, null, "", "original"],
  ])
  add('kokuo', 'T0445', [
    ["Estocade des Cornes", "Horn Breaking · Tsunoori", "beast", "rush", 110, 4],
    ["Futton - Force Inégalée", "Boil Release: Unrivalled Strength · Futton: Kairiki Musō", "taijutsu", "mode", 109, 1],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 110, 5, "S"],
    ["Transfert de Chakra", "Chakra Transfer Technique", "heal", "heal", 109, 2],
    ["Pleine Charge de Démon à Queues", "Tailed Beast Full Charge · Bijū Sōshingeki", "beast", "rush", 110, 7, "", "joint"],
    ["Orbe des Démons à Queues en Coopération", "Cooperation Tailed Beast Ball · Kyōryoku Bijūdama", "beast", "shot", 109, 3, "", "joint"],
    ["Bras de Chakra de Bijû", "Tailed Beast Chakra Arms", "beast", "strike", 110, 6],
    ["Télépathie des Démons à Queues", "Tailed Beast Telepathy", "mind", "sense", 110, 8],
  ])
  add('kosuke', 'T0454', [
    ["Gouttes du messager", "", "water", "volley", 112, null, "", "original"],
    ["Bond du guetteur", "", "taijutsu", "blink", 112, null, "", "original"],
    ["Alerte du mont Myôboku", "", "mind", "sense", 112, null, "", "original"],
    ["Patte du petit crapaud", "", "beast", "strike", 112, null, "", "original"],
  ])
  add('kurotsuchi', 'T0473', [
    ["Yôton - Chaux Pétrifiante", "Lava Release: Quicklime Congealing Technique · Yōton: Sekkaigyō no Jutsu", "lava", "bind", 116, 8],
    ["Doton - Poing de Granite", "Earth Release: Fist Rock Technique · Doton: Kengan no Jutsu", "earth", "strike", 116, 2],
    ["Suiton - Trompette d'Eau", "Water Release: Water Trumpet · Suiton: Mizurappa", "water", "beam", 116, 9],
    ["Doton - Pieux de Roche", "Earth Release: Earth Flow Spears · Doton: Doryūsō", "earth", "volley", 116, 1],
    ["Doton - Éruption Volcanique", "Earth Release: Opening Earth Rising Excavation · Doton: Kaido Shōkutsu", "earth", "field", 116, 5, "B"],
    ["Doton - Golem de Pierre", "Earth Release: Golem Technique · Doton: Gōremu no Jutsu", "earth", "summon", 116, 3],
    ["Yôton - Scellement en Pierre de Cendres", "Lava Release: Ash Stone Seal Technique · Yōton: Kaisekifū no Jutsu", "lava", "bind", 116, 7],
    ["Doton - Technique de la Taupe Furtive", "Earth Release: Hiding Like a Mole Technique · Doton: Moguragakure no Jutsu", "earth", "blink", 116, 4, "C"],
    ["Doton - Abri sous la Roche", "Earth Release: Rock Shelter", "earth", "guard", 116, 6],
    ["Spiralling Tower Technique", "Rasenrō no Jutsu", "wood", "field", 116, 1, "", "novel joint"],
  ])
  add('kushimaru', 'T0476', [
    ["Suture de l'Araignée", "Longsword Ninja Art — Earth Spider Sewing · Chōtō Ninpō Jigumo Nui", "steel", "bind", 116, 1],
    ["Art de l'Épée Ninja - Crucifixion Filaire", "Longsword Ninja Art: Massacre Method Formation · Chōtō Ninpō: Gyakusatsu Hōjin", "steel", "bind", 116, 2],
    ["Mort Silencieuse", "Silent Killing · Sairento Kiringu", "taijutsu", "rush", 116, 3],
    ["Fil de Nuibari", "", "steel", "shot", 116, null, "", "original"],
  ])
  add('mamushi', 'T0499', [
    ["Technique de Suppression de Chakra", "Chakra Suppression Technique", "chakra", "guard", 121, 1],
    ["Marque de Griffe", "Claw Mark · Tsumeato", "shadow", "blink", 121, 2],
    ["Division", "", "shadow", "clone", 121, 3],
    ["Crocs du rejeton", "", "shadow", "strike", 121, null, "", "original"],
  ])
  add('mangetsu', 'T0505', [
    ["Technique de Liquéfaction", "Hydrification Technique · Suika no Jutsu", "water", "mode", 122, 1],
    ["Mort Silencieuse", "Silent Killing · Sairento Kiringu", "taijutsu", "rush", 122, 2],
    ["Pistolet à Eau", "Water Gun Technique · Mizudeppō no Jutsu", "water", "shot", 122, 3, "B"],
    ["Arsenal des sept lames", "", "steel", "volley", 122, null, "", "original"],
  ])
  add('matatabi', 'T0509', [
    ["Flamme Rugissante du Chat de Feu", "Cat Flame Roaring Fire · Byōen Hōka", "fire", "beam", 123, 2],
    ["Griffes du Félin", "Cat Claw · Nekozume", "taijutsu", "strike", 123, 1],
    ["Attaque de Grande Griffe de Chat", "Great Cat Claw Attack · Daibyō Sōgeki", "beast", "rush", 123, 5],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 123, 6, "S"],
    ["Transfert de Chakra", "Chakra Transfer Technique", "heal", "heal", 123, 3],
    ["Orbe des Démons à Queues en Coopération", "Cooperation Tailed Beast Ball · Kyōryoku Bijūdama", "beast", "shot", 123, 4, "", "joint"],
    ["Pleine Charge de Démon à Queues", "Tailed Beast Full Charge · Bijū Sōshingeki", "beast", "rush", 123, 7, "", "joint"],
    ["Télépathie des Démons à Queues", "Tailed Beast Telepathy", "mind", "sense", 123, 8],
  ])
  add('mei', 'T0520', [
    ["Yôton - Dissolution Monstrueuse", "Lava Release: Melting Apparition Technique · Yōton: Yōkai no Jutsu", "lava", "beam", 124, 3],
    ["Futton - Brume Acide", "Boil Release: Skilled Mist Technique · Futton: Kōmu no Jutsu", "poison", "field", 124, 1],
    ["Suiton - Dragon Aqueux", "Water Release: Water Dragon Bullet Technique · Suiton: Suiryūdan no Jutsu", "water", "shot", 124, 6, "B"],
    ["Camouflage dans la Brume", "Hiding in Mist Technique · Kirigakure no Jutsu", "water", "guard", 124, 2, "D"],
    ["Suiton - Cônes du Déluge", "Water Release: Water Bullet Technique · Suiton: Suidan no Jutsu", "water", "volley", 124, 5],
    ["Suiton - Piliers d'Eau", "Water Release: Water Formation Pillar · Suiton: Suijinchū", "water", "wall", 124, 7],
    ["Dragon Aqueux Électrique", "Lightning Water Dragon Bullet · Raisuiryūdan", "lightning", "beam", 124, 4, "", "joint"],
  ])
  add('meizu', 'T0521', [
    ["Suiton - Camouflage dans l'Eau", "Water Release: Hiding in Water Technique", "water", "blink", 125, 1],
    ["Entrave de la chaîne droite", "", "steel", "bind", 125, null, "", "original"],
    ["Gantelet dentelé", "", "steel", "strike", 125, null, "", "original"],
    ["Ruée de la flaque", "", "water", "rush", 125, null, "", "original"],
  ])
  add('midare', 'T0527', [
    ["Suiton - Camouflage dans la Pluie", "Water Release: Hiding in Rain Technique", "water", "blink", 126, 1],
    ["Déluge des averses", "", "water", "volley", 126, null, "", "original"],
    ["Pointe sous la pluie", "", "water", "strike", 126, null, "", "original"],
    ["Mirage de pluie", "", "water", "clone", 126, null, "", "original"],
  ])
  add('mifune', 'T0529', [
    ["Iaidô", "Iaidō", "steel", "rush", 126, 5],
    ["Onde de Choc de Chakra Coupant", "Chakra Shockwave Slash", "steel", "shot", 126, 1],
    ["Danger des Lames Dansantes", "Dancing Blade Risk · Yōjinbō", "steel", "burst", 126, 2],
    ["Technique de Sabre du Samouraï", "Samurai Sabre Technique", "steel", "mode", 126, 6],
    ["Flash", "Issen", "steel", "rush", 126, 3],
    ["Coup de Sabre Expéditif", "Iai Beheading · Iaigiri", "steel", "strike", 126, 4],
  ])
  add('dai', 'T0531', [
    ["Ouverture des huit portes", "", "taijutsu", "mode", 126, null, "", "original"],
    ["Percée du père", "", "taijutsu", "rush", 126, null, "", "original"],
    ["Tourbillon de la persévérance", "", "taijutsu", "burst", 126, null, "", "original"],
    ["Talon du printemps", "", "taijutsu", "strike", 126, null, "", "original"],
  ])
  add('miina', 'T0534', [
    ["Pressentiment du danger", "", "mind", "sense", 128, null, "", "original"],
    ["Résonance du chant", "", "mind", "bind", 128, null, "", "original"],
    ["Refuge de la mélodie", "", "mind", "guard", 128, null, "", "original"],
    ["Cri de la petite sœur", "", "mind", "burst", 128, null, "", "original"],
  ])
  add('mirai', 'T0538', [
    ["Hirondelle Volante", "Flying Swallow · Hien", "steel", "strike", 129, 3, "B"],
    ["Genjutsu - Fantôme de Feu", "Genjutsu: Ghost Fire · Genjutsu: Rinka", "mind", "bind", 129, 4],
    ["Fûton - Poing Tourbillon", "Wind Release: Whirlwind Fist · Fūton: Senpūken", "wind", "strike", 129, 6],
    ["Katon - Silex du Yagura", "Fire Release: Flint Yagura Technique · Katon: Hiuchi Yagura no Jutsu", "fire", "shot", 129, 2],
    ["Illusion Démoniaque - Puissante Illusion Distordante", "Demonic Illusion: Tree Binding Death · Magen: Jubaku Satsu", "mind", "bind", 129, 1, "B"],
    ["Shuriken Furtif", "Shadow Shuriken Technique · Kage Shuriken no Jutsu", "steel", "shot", 129, 5, "D"],
  ])
  add('gamaken', 'T0541', [
    ["Explosion du Sasumata", "Exploding Sasumata Attack", "steel", "burst", 130, 1],
    ["Percée de la fourche", "", "steel", "rush", 130, null, "", "original"],
    ["Garde du bouclier", "", "steel", "guard", 130, null, "", "original"],
    ["Atterrissage maladroit", "", "taijutsu", "burst", 130, null, "", "original"],
  ])
  add('misumi', 'T0542', [
    ["Modification Physique Souple", "Soft Physique Modification · Nan no Kaizō", "taijutsu", "mode", 130, 1],
    ["Clonage Aqueux", "Water Clone Technique · Mizu Bunshin no Jutsu", "water", "clone", 130, 2, "C"],
    ["Nœud des bras souples", "", "taijutsu", "bind", 130, null, "", "original"],
    ["Fouet des articulations", "", "taijutsu", "strike", 130, null, "", "original"],
  ])
  add('mito', 'T0544', [
    ["Détection d'Émotions Négatives", "Negative Emotions Sensing", "beast", "sense", 130, 1],
    ["Chaînes de la spirale", "", "chakra", "bind", 130, null, "", "original"],
    ["Verrou de l’hôte", "", "chakra", "guard", 130, null, "", "original"],
    ["Sceau du tourbillon rouge", "", "chakra", "field", 130, null, "", "original"],
  ])
  add('moegi', 'T0548', [
    ["Pouding Pouding Jutsu", "Bouncy Bouncy Technique · Purin Purin no Jutsu", "mind", "field", 132, 1, "", "joint"],
    ["Germe de bois vif", "", "wood", "shot", 132, null, "", "original"],
    ["Lien des jeunes pousses", "", "wood", "bind", 132, null, "", "original"],
    ["Rempart de terre meuble", "", "earth", "wall", 132, null, "", "original"],
  ])
  add('momoshiki', 'T0553', [
    ["Orbe Pourpre", "Deep Crimson Spiral · Shinku Rasen", "rasengan", "shot", 133, 5],
    ["Takamimusubinokami", "", "eye", "guard", 133, 22],
    ["Faisan Chasseur", "Pheasant Hunter · Kijigari", "fire", "shot", 133, 16],
    ["Inukaitakerunomikoto", "", "earth", "summon", 133, 11],
    ["Yomotsu Hirasaka", "", "eye", "blink", 134, 29],
    ["Orbe Tourbillonnant Météorite", "Meteorite Rasengan · Insei Rasengan", "rasengan", "field", 133, 13],
    ["Cartouche Katon - Lance-Flamme", "Fire Release Bullet: \"Blaze\" · Katon Dan: \"Homura\"", "fire", "beam", 133, 6],
    ["Tranchage Éclair", "Flash Slice · Haya Ugachi", "lightning", "strike", 133, 7],
    ["Création de Chakra Comestible", "Chakra Edible Creation", "heal", "heal", 133, 4],
    ["Récepteur de Chakra", "Black Receiver · Kuroki Jushinki", "steel", "shot", 133, 2],
    ["Caged Heat Arson Prison", "", "fire", "bind", 133, 3],
    ["Fonte Furieuse", "Furious Smelting · Arataketōshi", "lava", "beam", 133, 8],
    ["Jûken", "Gentle Fist · Jūken", "taijutsu", "strike", 133, 9],
    ["Étreinte de Cheveux", "Hair Binding Technique", "chakra", "bind", 133, 10],
    ["Cartouche Raiton - Grand Souffle", "Lightning Release Bullet: Powerful Breath · Raiton Dan: Ibuki", "lightning", "beam", 133, 12],
    ["Rocher du Singe", "Monkey Rock · Saruiwa", "earth", "field", 133, 14],
    ["Téléportation d'Ôtsutsuki", "Ōtsutsuki Teleportation", "eye", "blink", 133, 15],
    ["Orbe Tourbillonnant", "Rasengan", "rasengan", "shot", 133, 17, "A"],
    ["Multi Clonage", "Shadow Clone Technique · Kage Bunshin no Jutsu", "chakra", "clone", 133, 18, "B"],
    ["Manipulation des Ombres", "Shadow Imitation Technique · Kagemane no Jutsu", "shadow", "bind", 133, 19],
    ["Balle Tourbillonnante", "Spiralling Bullet · Rasendan", "rasengan", "shot", 133, 20],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 133, 21, "S"],
    ["Méga Orbe Tourbillonnant", "Ultra-Big Ball Rasengan · Chōōdama Rasengan", "rasengan", "shot", 133, 23],
    ["Orbe Tourbillonnant Invisible", "Vanishing Rasengan · Kieru Rasengan", "rasengan", "shot", 133, 24],
    ["Cartouche Suiton - Orque", "Water Release Bullet: Orca · Suiton Dan: Oruka", "water", "shot", 133, 25],
    ["Suiton - Rafale d'Eau", "Water Release: Torrent Bullet · Suiton: Gekiryūdan", "water", "volley", 133, 26],
    ["Suiton - Cônes du Déluge", "Water Release: Water Bullet Technique · Suiton: Suidan no Jutsu", "water", "volley", 133, 27],
    ["Suiton - Dragon Aqueux", "Water Release: Water Dragon Bullet Technique · Suiton: Suiryūdan no Jutsu", "water", "shot", 134, 28, "B"],
  ])
  add('enma', 'T0557', [
    ["Cage aux Murs Indestructibles", "Adamantine Prison Wall · Kongō Rōheki", "steel", "wall", 134, 1],
    ["Multi Clonage", "Shadow Clone Technique · Kage Bunshin no Jutsu", "chakra", "clone", 134, 2, "B"],
    ["Transformation - Bâton de la Vérité Bouddhique Indestructible", "Transformation: Adamantine Staff · Henge: Kongōnyoi", "steel", "mode", 134, 3],
    ["Ruée du bâton adamantin", "", "steel", "rush", 134, null, "", "original"],
  ])
  add('mu', 'T0564', [
    ["Jinton - Détachement du Monde Primitif", "Dust Release: Detachment of the Primitive World Technique · Jinton: Genkai Hakuri no Jutsu", "chakra", "beam", 136, 1],
    ["Technique d'Invisibilité", "Dustless Bewildering Cover · Mujin Meisai", "shadow", "blink", 136, 2, "B"],
    ["Doton - Roches Lourdes et Roches Légères", "Earth Release: Light-Weight Rock Technique · Doton: Keijūgan no Jutsu", "earth", "mode", 136, 3, "B"],
    ["Technique de Division", "Fission Technique · Bunretsu no Jutsu", "earth", "clone", 136, 4, "A"],
    ["Technique de Perception", "Sensing Technique · Kanchi no Jutsu", "mind", "sense", 136, 5],
  ])
  add('mubi', 'T0565', [
    ["Serviteur de Brume", "Mist Servant Technique · Kasumi Jūsha no Jutsu", "mind", "summon", 136, 3, "D"],
    ["Doton - Projection Souterraine de Poissons", "Earth Release: Underground Projection Fish Technique · Doton: Dochū Eigyo no Jutsu", "earth", "blink", 136, 1, "C"],
    ["Clone de Brume", "Haze Clone Technique · Oboro Bunshin no Jutsu", "water", "clone", 136, 2, "D"],
    ["Affect Sournois de l'Esprit", "Sly Mind Affect Technique · Kori Shinchū no Jutsu", "mind", "sense", 136, 4, "C"],
    ["Clonage Aqueux", "Water Clone Technique · Mizu Bunshin no Jutsu", "water", "clone", 136, 5, "C"],
  ])
  add('natsuhi', 'T0587', [
    ["Adresse du Paon", "Mysterious Peacock Method · Kujaku Myōhō", "chakra", "mode", 146, 1],
    ["Technique de Perception", "Sensing Technique · Kanchi no Jutsu", "mind", "sense", 146, 2],
    ["Plumes de l’étoile", "", "chakra", "volley", 146, null, "", "original"],
    ["Rayon du paon", "", "chakra", "beam", 146, null, "", "original"],
  ])
  add('nono', 'T0603', [
    ["Paume Mystique", "Mystical Palm Technique · Shōsen Jutsu", "heal", "heal", 148, 1, "A"],
    ["Sommeil de l’orphelinat", "", "mind", "bind", 148, null, "", "original"],
    ["Esquive de l’espionne", "", "heal", "blink", 148, null, "", "original"],
    ["Frappe anesthésiante", "", "heal", "strike", 148, null, "", "original"],
  ])
  add('oboro', 'T0609', [
    ["Illusion Démoniaque - Double Environnement Trompeur", "Demonic Illusion: Double False Surroundings Technique · Magen: Nijū Kokoni Arazu no Jutsu", "mind", "field", 151, 1],
    ["Illusion Démoniaque - Environnement Trompeur", "Demonic Illusion: False Surroundings Technique · Magen: Kokoni Arazu no Jutsu", "mind", "bind", 151, 2, "C"],
    ["Doton - Projection Souterraine de Poissons", "Earth Release: Underground Projection Fish Technique · Doton: Dochū Eigyo no Jutsu", "earth", "blink", 151, 3, "C"],
    ["Clone de Brume", "Haze Clone Technique · Oboro Bunshin no Jutsu", "water", "clone", 151, 4, "D"],
    ["Affect Sournois de l'Esprit", "Sly Mind Affect Technique · Kori Shinchū no Jutsu", "mind", "sense", 151, 5, "C"],
    ["Clonage Aqueux", "Water Clone Technique · Mizu Bunshin no Jutsu", "water", "clone", 152, 6, "C"],
  ])
  add('onoki', 'T0617', [
    ["Jinton - Détachement du Monde Primitif", "Dust Release: Detachment of the Primitive World Technique · Jinton: Genkai Hakuri no Jutsu", "chakra", "beam", 153, 2],
    ["Doton - Poing de Granite", "Earth Release: Fist Rock Technique · Doton: Kengan no Jutsu", "earth", "strike", 153, 4],
    ["Doton - Golem de Pierre", "Earth Release: Golem Technique · Doton: Gōremu no Jutsu", "earth", "summon", 153, 5],
    ["Doton - Hyper-Décroissance Minérale", "Earth Release: Ultralight-Weight Rock Technique · Doton: Chōkeijūgan no Jutsu", "earth", "blink", 153, 9],
    ["Doton - Roches Lourdes et Roches Légères", "Earth Release: Light-Weight Rock Technique · Doton: Keijūgan no Jutsu", "earth", "mode", 153, 6, "B"],
    ["Doton - Hyper-Croissance Minérale", "Earth Release: Ultra-Added-Weight Rock Technique · Doton: Chōkajūgan no Jutsu", "earth", "mode", 153, 8],
    ["Doton - Noyau de Rotation Terrestre", "Earth Release: Moving Earth Core · Doton: Chidōkaku", "earth", "field", 153, 7],
    ["Akuta", "", "earth", "summon", 153, 1],
    ["Doton - Garde de Pierre", "Earth Release: Added-Weight Rock Technique · Doton: Kajūgan no Jutsu", "earth", "guard", 153, 3, "B"],
    ["Clone de Pierre", "Rock Clone Technique · Iwa Bunshin no Jutsu", "earth", "clone", 153, 10],
  ])
  add('omoi', 'T0616', [
    ["Croissant de Lune Pourfendeur de l'École de Kumo", "Cloud-Style Crescent Moon Beheading · Kumo-Ryū Mikazukigiri", "steel", "strike", 152, 1],
    ["Raiton - Foudre", "Lightning Release: Thunderbolt · Raiton: Sandāboruto", "lightning", "beam", 153, 6],
    ["Raiton - Multi Clonage", "Lightning Release: Shadow Clone Technique · Raiton: Kage Bunshin no Jutsu", "lightning", "clone", 153, 5, "A"],
    ["Coup de Sabre Arrière de l'École de Kumo", "Cloud-Style Reverse Beheading · Kumo-Ryū Uragiri", "steel", "strike", 152, 3],
    ["Raiton Mode Coopération - Bombe de Foudre", "Lightning Release Co-Operation: Thunder Bomb · Raiton Renkei: Sandābomu", "lightning", "shot", 153, 4, "", "joint"],
    ["Décapitation Mystifiante de l'École de Kumo", "Cloud-Style Deception Beheading · Kumo-Ryū Damashigiri", "steel", "rush", 152, 2],
    ["Décapitation de la Brume Inversée", "Reverse Mist Beheading · Ura Kasumigiri", "steel", "rush", 153, 7],
    ["Multi Clonage", "Shadow Clone Technique · Kage Bunshin no Jutsu", "chakra", "clone", 153, 8, "B"],
  ])
  add('pain', 'T0623', [
    ["Répulsion céleste du Tendô", "", "eye", "burst", 156, null, "", "original"],
    ["Attraction du Tendô", "", "eye", "bind", 156, null, "", "original"],
    ["Satellite de la pluie noire", "", "earth", "field", 156, null, "", "original"],
    ["Récepteur du corps céleste", "", "steel", "shot", 156, null, "", "original"],
  ])
  add('pakura', 'T0625', [
    ["Shakuton - Mort par Étuvage", "Scorch Release: Extremely Steaming Murder · Shakuton: Kajōsatsu", "fire", "field", 156, 1],
    ["Shakuton - Grand Souffle de Fumée Explosive", "Scorch Release: Great Steaming Explosive Blast · Shakuton: Daijōhappa", "fire", "beam", 156, 2],
    ["Soleil du désert", "", "fire", "shot", 156, null, "", "original"],
    ["Halo incandescent", "", "fire", "burst", 156, null, "", "original"],
  ])
  add('pochi', 'T0626', [
    ["Ruée du chien de garde", "", "beast", "rush", 156, null, "", "original"],
    ["Morsure des mollets", "", "beast", "strike", 156, null, "", "original"],
    ["Flair des ruelles", "", "beast", "sense", 156, null, "", "original"],
    ["Aboiement de recul", "", "taijutsu", "burst", 156, null, "", "original"],
  ])
  add('raido', 'T0632', [
    ["Formation du Dieu du Tonnerre Volant", "Flying Thunder Formation Technique · Hiraijin no Jutsu", "lightning", "blink", 157, 1, "", "joint"],
    ["Lame noire de la garde", "", "steel", "rush", 157, null, "", "original"],
    ["Entaille au poison", "", "poison", "strike", 157, null, "", "original"],
    ["Parade du convoi", "", "steel", "guard", 157, null, "", "original"],
  ])
  add('rasa', 'T0637', [
    ["Jiton - Funérailles Impériales de Poussière d'Or", "Magnet Release: Gold Dust Imperial Funeral · Jiton: Sakin Taisō", "sand", "field", 158, 2],
    ["Bouclier de Poussière d'Or", "Air Gold Dust Protective Wall", "sand", "guard", 158, 1],
    ["Troisième Œil", "Third Eye · Daisan no Me", "eye", "sense", 158, 3],
    ["Suiton - Lame d'Eau", "Water Release: Water Blade Technique", "water", "strike", 158, 1, "", "novel"],
  ])
  add('reto', 'T0643', [
    ["Vent des fondations", "", "wind", "field", 159, null, "", "original"],
    ["Muraille du premier village", "", "earth", "wall", 159, null, "", "original"],
    ["Éclats des dunes", "", "sand", "volley", 159, null, "", "original"],
    ["Charge du fondateur", "", "taijutsu", "rush", 159, null, "", "original"],
  ])
  add('saiken', 'T0668', [
    ["Intervalle de la Sangsue", "Leech Gap · Hiruma", "poison", "beam", 163, 3],
    ["Suiton - Mare de Mucus", "Water Release: Starch Syrup Capturing Field · Suiton: Mizuame Nabara", "water", "bind", 163, 8, "C"],
    ["Ninjutsu des Bulles de Savon", "Soap Bubble Ninjutsu · Shabondama no Ninjutsu", "water", "volley", 163, 4],
    ["Gaz Corrosif", "Wisdom Wolf Decay · Chirōkyū", "poison", "burst", 163, 9],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 163, 5, "S"],
    ["Transfert de Chakra", "Chakra Transfer Technique", "heal", "heal", 163, 1],
    ["Orbe des Démons à Queues en Coopération", "Cooperation Tailed Beast Ball · Kyōryoku Bijūdama", "beast", "shot", 163, 2, "", "joint"],
    ["Pleine Charge de Démon à Queues", "Tailed Beast Full Charge · Bijū Sōshingeki", "beast", "rush", 163, 6, "", "joint"],
    ["Télépathie des Démons à Queues", "Tailed Beast Telepathy", "mind", "sense", 163, 7],
  ])
  add('sakon', 'T0673', [
    ["Parasite Démoniaque", "Parasite Demon Demolition Technique · Kisei Kikai no Jutsu", "poison", "bind", 164, 10],
    ["Attaque des Démons Jumeaux", "Attack of the Twin Demons · Sōma no Kō", "poison", "summon", 164, 1],
    ["Grêle de Poings", "Multiple Connected Fists · Tarenken", "taijutsu", "strike", 164, 8, "", "joint"],
    ["Invocation - Triple Rempart", "Summoning: Triple Rashōmon · Kuchiyose: Sanjū Rashōmon", "earth", "wall", 165, 16, "A"],
    ["Tornade de Pieds", "Multiple Connected Whirlwinds · Tarensenpū", "taijutsu", "burst", 164, 9, "", "joint"],
    ["Apposition des Sceaux Maléfiques", "Dark Sealing Method · Fūkoku Hōin", "shadow", "bind", 164, 4, "B"],
    ["Marques Maudites du Quartet du Son", "Sound Four's Cursed Seals", "shadow", "mode", 164, 11],
    ["Formation de la Barrière", "Barrier Method Formation · Kekkai Hōjin", "chakra", "wall", 164, 2, "B"],
    ["Métamorphose Combinée", "Combination Transformation · Konbi Henge", "beast", "mode", 164, 3, "B", "joint"],
    ["Quatre Brouillards Noirs", "Four Black Fogs Formation · Shikokumujin", "shadow", "wall", 164, 5, "B", "joint"],
    ["Cube de Flammes Pourpres", "Four Violet Flames Formation · Shishienjin", "fire", "wall", 164, 6, "B", "joint"],
    ["Grêle de Coups de Pied", "Multiple Connected Feet · Tarenkyaku", "taijutsu", "strike", 164, 7, "", "joint"],
    ["Quartet du Son - Invocation - Encerclement des Quatre Monstres", "Sound Four: Summoning: Four Beasts Encirclement Formation · Otogakure Yoninshū: Kuchiyose: Shijū Hōi no Jin", "beast", "summon", 164, 12, "", "joint"],
    ["Rituel d'Espace-Temps - Voyage pour l'Enfer", "Space–Time Technique Formula: Underworld Turnover · Jikūjutsu Shiki: Yomi Tenshin", "shadow", "blink", 165, 13, "", "joint"],
    ["Invocation - Rempart", "Summoning: Rashōmon · Kuchiyose: Rashōmon", "earth", "wall", 165, 14, "B"],
    ["Invocation", "Summoning Technique · Kuchiyose no Jutsu", "beast", "summon", 165, 15, "C"],
  ])
  add('sakumo', 'T0674', [
    ["Croc blanc de Konoha", "", "steel", "rush", 165, null, "", "original"],
    ["Traînée de lumière blanche", "", "steel", "shot", 165, null, "", "original"],
    ["Retrait de la lame courte", "", "steel", "blink", 165, null, "", "original"],
    ["Demi-lune d’argent", "", "steel", "burst", 165, null, "", "original"],
  ])
  add('samui', 'T0678', [
    ["Taille de sang-froid", "", "steel", "strike", 166, null, "", "original"],
    ["Pas du sabre court", "", "steel", "rush", 166, null, "", "original"],
    ["Garde impassible", "", "steel", "guard", 166, null, "", "original"],
    ["Riposte des lames", "", "steel", "volley", 166, null, "", "original"],
  ])
  add('shibi', 'T0713', [
    ["Technique Secrète - Sphère d'Insectes", "Secret Technique: Insect Sphere · Hijutsu: Mushidama", "insect", "shot", 175, 3],
    ["Technique d'Insecte Parasite Destructeur", "Parasitic Destruction Insect Technique · Kikaichū no Jutsu", "insect", "volley", 175, 2],
    ["Technique Secrète - Mur d'Insectes", "Secret Technique: Insect Wall · Hijutsu: Mushiheki", "insect", "wall", 175, 4],
    ["Insect Deception Technique", "Mushi Damashi no Jutsu", "insect", "clone", 175, 1],
  ])
  add('shigure', 'T0718', [
    ["Pluie des Mille Aiguilles", "Senbon Shower · Jouro Senbon", "steel", "volley", 176, 1, "C"],
    ["Dôme du parapluie", "", "steel", "guard", 176, null, "", "original"],
    ["Cercle de senbon", "", "steel", "field", 176, null, "", "original"],
    ["Goutte perforante", "", "water", "shot", 176, null, "", "original"],
  ])
  add('shikaku', 'T0723', [
    ["Lycoris Noir", "Black Spider Lily · Kuro Higanbana", "shadow", "bind", 177, 1],
    ["Formation Ino-Shika-Chô", "Formation Ino–Shika–Chō · Fōmēshon Ino–Shika–Chō", "shadow", "field", 177, 2, "", "joint"],
    ["Manipulation des Ombres", "Shadow Imitation Technique · Kagemane no Jutsu", "shadow", "bind", 177, 3],
    ["Entrelacement des Ombres", "Shadow Sewing Technique · Kage Nui no Jutsu", "shadow", "bind", 177, 4],
    ["Étreinte Mortelle de l'Ombre", "Shadow–Neck Binding Technique · Kage–Kubishibari no Jutsu", "shadow", "bind", 177, 5],
  ])
  add('shima', 'T0726', [
    ["Senpô - Vent du Désert", "Sage Art: Wind Release Dust Cloud · Senpō: Fūton Sunabokori", "wind", "beam", 178, 8],
    ["Étreinte de Langue de Combat", "Fighting Tongue Bind · Zessenbaku", "beast", "bind", 178, 2],
    ["Illusion Démoniaque - Chant de Confrontation du Crapaud", "Demonic Illusion: Toad Confrontation Chant · Magen: Gama Rinshō", "mind", "bind", 178, 1, "", "joint"],
    ["Senpô - Goemon", "Sage Art: Goemon · Senpō: Goemon", "fire", "field", 178, 7, "", "joint"],
    ["Mode Ermite", "Sage Mode · Sennin Mōdo", "chakra", "mode", 178, 9],
    ["Senpô - Chant des Grenouilles", "Sage Art: Frog Call · Senpō: Kawazu Naki", "mind", "field", 178, 6],
    ["Kata des Crapauds", "Frog Kata · Kawazu Kumite", "taijutsu", "mode", 178, 3, "C"],
    ["Invocation Inversée", "Reverse Summoning Technique · Gyaku Kuchiyose no Jutsu", "beast", "blink", 178, 4],
    ["Senpô - Amphibien", "Sage Art: Amphibian Technique · Senpō: Ryōsei no Jutsu", "chakra", "mode", 178, 5],
    ["Invocation", "Summoning Technique · Kuchiyose no Jutsu", "beast", "summon", 178, 10, "C"],
  ])
  add('shin', 'T0729', [
    ["Technique d'Assassinat", "Assassination Technique · Ansatsu Jutsu", "steel", "rush", 179, 1],
    ["Pointe de la Racine", "", "steel", "shot", 179, null, "", "original"],
    ["Pas de l’orphelin", "", "steel", "blink", 179, null, "", "original"],
    ["Taille de protection", "", "steel", "strike", 179, null, "", "original"],
  ])
  add('shinuchiha', 'T0730', [
    ["Technique de Manipulation d'Objet", "Object Manipulation Technique", "steel", "volley", 179, 1],
    ["Dôjutsu d'Espace-Temps de Shin Uchiwa", "Shin Uchiha's Space–Time Dōjutsu", "eye", "blink", 179, 2],
    ["Ordre aux lames marquées", "", "eye", "bind", 179, null, "", "original"],
    ["Tranchant du bras greffé", "", "steel", "strike", 179, null, "", "original"],
  ])
  add('shinku', 'T0733', [
    ["Regard du crépuscule", "", "mind", "bind", 180, null, "", "original"],
    ["Double illusoire de la garde", "", "mind", "clone", 180, null, "", "original"],
    ["Brume du protecteur", "", "mind", "guard", 180, null, "", "original"],
    ["Prison du dernier jour", "", "mind", "field", 180, null, "", "original"],
  ])
  add('shiseru', 'T0741', [
    ["Percée de la garde civile", "", "taijutsu", "rush", 182, null, "", "original"],
    ["Protection des enfants", "", "taijutsu", "guard", 182, null, "", "original"],
    ["Talon de la patrouille", "", "taijutsu", "strike", 182, null, "", "original"],
    ["Repli de l’escorte", "", "steel", "blink", 182, null, "", "original"],
  ])
  add('shizuma', 'T0748', [
    ["Suiton - Pointes Aqueuses", "Water Release: Water Spikes", "water", "volley", 184, 7],
    ["Absorption de la Brume Sanglante", "Bloody Mist Absorption Technique", "heal", "heal", 183, 1],
    ["Muraille de Brume Rouge", "Crimson Mist Barrier Technique · Kōmu Kekkaijutsu", "water", "wall", 183, 2],
    ["Clonage Aqueux", "Water Clone Technique · Mizu Bunshin no Jutsu", "water", "clone", 183, 3, "C"],
    ["Suiton - Forge Aqueuse", "Water Release: Water Forge Technique · Suiton: Suiren no Jutsu", "water", "shot", 184, 5],
    ["Suiton - Barrière d'Eau", "Water Release: Water Formation Wall · Suiton: Suijinheki", "water", "wall", 184, 6, "B"],
  ])
  add('shu', 'T0751', [
    ["Patte de velours", "", "beast", "strike", 184, null, "", "original"],
    ["Bond du chat blanc", "", "taijutsu", "blink", 184, null, "", "original"],
    ["Feulement défensif", "", "taijutsu", "burst", 184, null, "", "original"],
    ["Guet du félin", "", "beast", "sense", 184, null, "", "original"],
  ])
  add('shukaku', 'T0752', [
    ["Fûton - Distorsion de l'Air", "Wind Release: Drilling Air Bullet · Fūton: Renkūdan", "wind", "shot", 185, 7],
    ["Sceau du Grand Mausolée de Sable", "Desert Layered Imperial Funeral Seal · Sabaku Sōtaisō Fūin", "sand", "bind", 184, 2, "A", "joint"],
    ["Fûton - Nuée de Dards de Sable", "Wind Release: Sand Buckshot · Fūton: Sasandan", "sand", "volley", 185, 8, "", "joint"],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 185, 4, "S"],
    ["Grand Rugissement", "Great Roar · Daihokō", "beast", "burst", 184, 3],
    ["Transfert de Chakra", "Chakra Transfer Technique", "heal", "heal", 184, 1],
    ["Pleine Charge de Démon à Queues", "Tailed Beast Full Charge · Bijū Sōshingeki", "beast", "rush", 185, 5, "", "joint"],
    ["Télépathie des Démons à Queues", "Tailed Beast Telepathy", "mind", "sense", 185, 6],
  ])
  add('shurado', 'T0754', [
    ["Salve de l’arsenal d’Asura", "", "steel", "volley", 185, null, "", "original"],
    ["Canon du front", "", "chakra", "beam", 185, null, "", "original"],
    ["Déploiement mécanique", "", "steel", "burst", 185, null, "", "original"],
    ["Propulsion des six bras", "", "steel", "rush", 185, null, "", "original"],
  ])
  add('songoku', 'T0757', [
    ["Éruption de Fleurs", "Flower–Fruit Mountain · Kakazan", "lava", "field", 185, 2],
    ["Transfert de Chakra", "Chakra Transfer Technique", "heal", "heal", 185, 1],
    ["Singe Pyromane", "Monkey Flame Arson · En'en Hōka", "lava", "rush", 185, 3],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 185, 4, "S"],
    ["Pleine Charge de Démon à Queues", "Tailed Beast Full Charge · Bijū Sōshingeki", "beast", "rush", 185, 5, "", "joint"],
    ["Télépathie des Démons à Queues", "Tailed Beast Telepathy", "mind", "sense", 185, 6],
  ])
  add('sora', 'T0761', [
    ["Onde Violente Bestiale", "Beast Tearing Gale Palm · Jūha Reppū Shō", "wind", "beam", 186, 1],
    ["Onde Bestiale", "Beast Tearing Palm · Jūha Shō", "wind", "shot", 186, 2],
    ["Lame de Chakra - Ligne Droite", "Chakra Blade: Straight Line · Chakura-tō: Maichimonji", "steel", "beam", 186, 3],
    ["Hirondelle Volante", "Flying Swallow · Hien", "steel", "strike", 186, 4, "B"],
    ["Grand Rugissement", "Great Roar · Daihokō", "beast", "burst", 186, 5],
    ["Bras de Chakra de Bijû", "Tailed Beast Chakra Arms", "beast", "strike", 186, 6],
  ])
  add('sumashi', 'T0772', [
    ["Doton - Étreinte Tectonique", "Earth Release: Tearing Earth Turning Palm · Doton: Retsudo Tenshō", "earth", "bind", 188, 1, "C"],
    ["Éclat de la faille", "", "earth", "shot", 188, null, "", "original"],
    ["Rideau de roche", "", "earth", "wall", 188, null, "", "original"],
    ["Fracture sous les pieds", "", "earth", "burst", 188, null, "", "original"],
  ])
  add('tatsuma', 'T0802', [
    ["Technique d'Insecte Parasite Destructeur", "Parasitic Destruction Insect Technique · Kikaichū no Jutsu", "insect", "volley", 192, 1],
    ["Éclaireurs de l’essaim", "", "insect", "sense", 192, null, "", "original"],
    ["Nuage de capture", "", "insect", "bind", 192, null, "", "original"],
    ["Manteau des coléoptères", "", "insect", "guard", 192, null, "", "original"],
  ])
  add('tayuya', 'T0804', [
    ["Flûte Démoniaque - Mélodie de Manipulation des Guerriers Illusoires", "Demonic Flute: Illusionary Warriors Manipulating Melody · Mateki: Genbu Sōkyoku", "mind", "bind", 192, 3, "B"],
    ["Bataille des Enfers", "Revolt of the Demon World · Makyō no Ran", "shadow", "summon", 192, 7, "B"],
    ["Flûte Démoniaque - Dissonance Hallucinatoire", "Demonic Flute: Phantom Sound Chains · Mateki: Mugen Onsa", "mind", "bind", 192, 4, "B"],
    ["Marques Maudites du Quartet du Son", "Sound Four's Cursed Seals", "shadow", "mode", 192, 8],
    ["Quartet du Son - Invocation - Encerclement des Quatre Monstres", "Sound Four: Summoning: Four Beasts Encirclement Formation · Otogakure Yoninshū: Kuchiyose: Shijū Hōi no Jin", "beast", "summon", 192, 9, "", "joint"],
    ["Formation de la Barrière", "Barrier Method Formation · Kekkai Hōjin", "chakra", "wall", 192, 1, "B"],
    ["Métamorphose Combinée", "Combination Transformation · Konbi Henge", "beast", "mode", 192, 2, "B", "joint"],
    ["Quatre Brouillards Noirs", "Four Black Fogs Formation · Shikokumujin", "shadow", "wall", 192, 5, "B", "joint"],
    ["Cube de Flammes Pourpres", "Four Violet Flames Formation · Shishienjin", "fire", "wall", 192, 6, "B", "joint"],
    ["Rituel d'Espace-Temps - Voyage pour l'Enfer", "Space–Time Technique Formula: Underworld Turnover · Jikūjutsu Shiki: Yomi Tenshin", "shadow", "blink", 192, 10, "", "joint"],
    ["Invocation", "Summoning Technique · Kuchiyose no Jutsu", "beast", "summon", 192, 11, "C"],
  ])
  add('jubi', 'T0811', [
    ["Canon Lourd des Démons à Queues", "Tailed Beast Heavy Cannon · Bijū Jūhō", "beast", "beam", 194, 5],
    ["Tenpenchii", "", "beast", "field", 194, 7],
    ["Fission de Jûbi", "Ten-Tails Fission", "beast", "clone", 194, 6],
    ["Sphère de Vérité", "Truth-Seeking Ball · Gudōdama", "eye", "shot", 194, 8],
    ["Senjutsu de Rikudô", "Six Paths Senjutsu · Rikudō Senjutsu", "chakra", "mode", 194, 2],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 194, 3, "S"],
    ["Grand Rugissement", "Great Roar · Daihokō", "beast", "burst", 194, 1],
    ["Bras de Chakra de Bijû", "Tailed Beast Chakra Arms", "beast", "strike", 194, 4],
    ["Mokuton - Technique de la Lance Rhizomique", "Wood Release: Cutting Technique · Mokuton: Sashiki no Jutsu", "wood", "shot", 194, 9],
  ])
  add('toroi', 'T0849', [
    ["Jiton - Shuriken Magnétique", "Magnet Release: Conserving Bee Twin Blades · Jiton: Jakuhō no Sōjin", "steel", "volley", 200, 1],
    ["Technique de Descellement", "Unsealing Technique · Kaifū no Jutsu", "steel", "summon", 200, 2],
    ["Lien du métal aimanté", "", "steel", "bind", 200, null, "", "original"],
    ["Marque de polarité", "", "steel", "strike", 200, null, "", "original"],
  ])
  add('ninkame', 'T0851', [
    ["Glissade de carapace", "", "beast", "rush", 200, null, "", "original"],
    ["Retrait de la tortue", "", "beast", "guard", 200, null, "", "original"],
    ["Toupie de la Feuille", "", "taijutsu", "burst", 200, null, "", "original"],
    ["Heurt du front", "", "beast", "strike", 200, null, "", "original"],
  ])
  add('torune', 'T0852', [
    ["Poussière Toxique", "Poison Cloud Technique · Dokujin no Jutsu", "poison", "burst", 201, 5],
    ["Clone d'Insectes", "Insect Clone Technique · Mushi Bunshin no Jutsu", "insect", "clone", 200, 2],
    ["Jarre de Poison", "Jar of Poison Technique · Kodoku no Jutsu", "poison", "field", 200, 3],
    ["Technique d'Insecte Parasite Destructeur", "Parasitic Destruction Insect Technique · Kikaichū no Jutsu", "insect", "volley", 201, 4],
    ["Technique d'Assassinat", "Assassination Technique · Ansatsu Jutsu", "steel", "rush", 200, 1],
  ])
  add('udon', 'T0867', [
    ["Pouding Pouding Jutsu", "Bouncy Bouncy Technique · Purin Purin no Jutsu", "mind", "field", 203, 1, "", "joint"],
    ["Filet translucide", "", "water", "bind", 203, null, "", "original"],
    ["Rideau visqueux", "", "water", "wall", 203, null, "", "original"],
    ["Perles collantes", "", "water", "volley", 203, null, "", "original"],
  ])
  add('utakata', 'T0883', [
    ["Bulle Explosive", "Explosive Bubble · Kibakuhō", "water", "shot", 207, 5],
    ["Technique de la Bulle de Noyade", "Drowning Bubble Technique", "water", "bind", 207, 4],
    ["Technique du Clone de Bulle", "Bubble Clone Technique", "water", "clone", 207, 3],
    ["Suiton - Technique de Bulles — Large Défense", "Water Release: Bubbles Technique — Broad Defence · Suiton: Hōmatsu no Jutsu — Kōshu", "water", "guard", 207, 11],
    ["Ninjutsu des Bulles de Savon", "Soap Bubble Ninjutsu · Shabondama no Ninjutsu", "water", "volley", 207, 8],
    ["Suiton - Bulles Explosives - Dérive", "Water Release: Bubbles Technique — Drift · Suiton: Hōmatsu no Jutsu — Hyō", "water", "volley", 207, 12],
    ["Glycines Acides", "Acid Permeation · Santōka", "poison", "beam", 207, 1],
    ["Gaz Corrosif", "Wisdom Wolf Decay · Chirōkyū", "poison", "burst", 207, 15],
    ["Suiton - Vague du Chaos", "Water Release: Wild Water Wave · Suiton: Mizurappa", "water", "beam", 207, 14, "C"],
    ["Techniques des Bulles Aveuglantes", "Blinding Bubbles Technique", "water", "bind", 207, 2],
    ["Intervalle de la Sangsue", "Leech Gap · Hiruma", "poison", "beam", 207, 6],
    ["Technique de Perception", "Sensing Technique · Kanchi no Jutsu", "mind", "sense", 207, 7],
    ["Bulle de Savon Visqueuse", "Soap Bubble Slime", "water", "bind", 207, 9],
    ["Suiton - Évanescence Explosive", "Water Release: Bubbles Technique · Suiton: Hōmatsu no Jutsu", "water", "burst", 207, 10],
    ["Explosion de Bulle d'Encre", "Water Release: Bubbles Technique — Ink", "shadow", "burst", 207, 13],
  ])
  add('hakuja', 'T0887', [
    ["Mode Ermite", "Sage Mode · Sennin Mōdo", "chakra", "mode", 208, 1],
    ["Épreuve des écailles", "", "beast", "bind", 208, null, "", "original"],
    ["Vapeur de la grotte Ryûchi", "", "poison", "field", 208, null, "", "original"],
    ["Croc d’énergie blanche", "", "beast", "shot", 208, null, "", "original"],
  ])
  add('yagura', 'T0890', [
    ["Poing de Corail", "Coral Palm · Sangoshō", "taijutsu", "strike", 209, 1],
    ["Suiton - Miroir d'Eau", "Water Release: Water Mirror Technique · Suiton: Mizukagami no Jutsu", "water", "guard", 209, 5],
    ["Lance de Coquillage", "Leaping Bullet Shell Tower · Chōdan Kōro", "steel", "shot", 209, 2],
    ["Fûton - Typhon Suprême", "Wind Release: Passing Typhoon · Fūton: Taifūikka", "wind", "burst", 209, 6],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 209, 4, "S"],
    ["Course d'Ombre", "Shadow Stroke · Kagenade", "shadow", "rush", 209, 3],
  ])
  add('yahiko', 'T0891', [
    ["Suiton - Encerclement des Piliers d'Eau", "Water Release: Pillar Encirclement · Suiton: Suichū", "water", "bind", 209, 1],
    ["Suiton - Vague du Chaos", "Water Release: Wild Water Wave · Suiton: Mizurappa", "water", "beam", 209, 2, "C"],
    ["Aiguilles du ciel gris", "", "water", "volley", 209, null, "", "original"],
    ["Garde des orphelins", "", "water", "guard", 209, null, "", "original"],
  ])
  add('yashamaru', 'T0900', [
    ["Châtiment Divin", "Heavenly Punishment · Tenchū", "paper", "burst", 212, 1],
    ["Manipulation de Lames d'Attaque", "Manipulating Attack Blades · Sōshūjin", "steel", "volley", 212, 2, "C"],
    ["Soin du sable fin", "", "heal", "heal", 212, null, "", "original"],
    ["Taille de la lune blanche", "", "steel", "rush", 212, null, "", "original"],
  ])
  add('yoroi', 'T0909', [
    ["Illusion Démoniaque - Descente aux Enfers", "Demonic Illusion: Descending Hell Technique · Magen: Jigoku Kōka no Jutsu", "mind", "field", 213, 1],
    ["Champ de Chakra Paralysant", "Paralyzing Chakra Field", "chakra", "bind", 213, 2],
    ["Clonage Aqueux", "Water Clone Technique · Mizu Bunshin no Jutsu", "water", "clone", 213, 3, "C"],
    ["Suiton - Grand Siphon", "Water Release: Great Waterfall Flow Technique · Suiton: Daibakuryū no Jutsu", "water", "field", 213, 4],
  ])
  add('yugao', 'T0918', [
    ["Danse sous la Nouvelle Lune", "Dance of the Crescent Moon · Mikazuki no Mai", "steel", "rush", 214, 1, "A"],
    ["Technique d'Incorporation", "Enclosing Technique · Fūnyū no Jutsu", "steel", "guard", 214, 2],
    ["Nuit de Lune Voilée", "Hazy Moon Night · Oborozukiyo", "steel", "rush", 214, 3],
    ["Technique de Perception", "Sensing Technique · Kanchi no Jutsu", "mind", "sense", 214, 4],
    ["Multi Clonage", "Shadow Clone Technique · Kage Bunshin no Jutsu", "chakra", "clone", 214, 5, "B"],
  ])
  add('yugito', 'T0919', [
    ["Flamme Rugissante du Chat de Feu", "Cat Flame Roaring Fire · Byōen Hōka", "fire", "beam", 214, 2],
    ["Sphère de Pelage", "Mouse Hairball · Nezumi Kedama", "fire", "shot", 214, 6],
    ["Création de Griffe", "Claw Creation Technique", "steel", "strike", 214, 3],
    ["Attaque de Grande Griffe de Chat", "Great Cat Claw Attack · Daibyō Sōgeki", "beast", "rush", 214, 5],
    ["Griffes du Félin", "Cat Claw · Nekozume", "taijutsu", "strike", 214, 1],
    ["Double Griffe Céleste", "Flying Claw · Hisō", "steel", "strike", 214, 4],
  ])
  add('yurui', 'T0926', [
    ["Ninjutsu de Chewing-Gum", "Bubblegum Ninjutsu", "water", "bind", 215, 1],
    ["Taijutsu de Kumo - Anneau du Loup", "Kumogakure Taijutsu: Wolf Ring · Kumogakure Taijutsu: Ōkami Ringu", "taijutsu", "strike", 215, 2],
    ["Sphère collante à retardement", "", "water", "field", 215, null, "", "original"],
    ["Double taille des nuages", "", "steel", "rush", 215, null, "", "original"],
  ])
  add('yukimaru', 'T0922', [
    ["Camouflage dans la Brume", "Hiding in Mist Technique · Kirigakure no Jutsu", "water", "guard", 215, 1, "D"],
    ["Libération du Pouvoir de Sanbi", "Three-Tails Chakra: Release", "beast", "mode", 215, 2],
    ["Appel des profondeurs", "", "beast", "beam", 215, null, "", "original"],
    ["Refuge du lac", "", "water", "wall", 215, null, "", "original"],
  ])
  add('zabuza', 'T0927', [
    ["Suiton - Dragon Aqueux", "Water Release: Water Dragon Bullet Technique · Suiton: Suiryūdan no Jutsu", "water", "shot", 215, 8, "B"],
    ["Camouflage dans la Brume", "Hiding in Mist Technique · Kirigakure no Jutsu", "water", "guard", 215, 2, "D"],
    ["Mort Silencieuse", "Silent Killing · Sairento Kiringu", "taijutsu", "rush", 215, 3],
    ["Prison Aqueuse", "Water Prison Technique · Suirō no Jutsu", "water", "bind", 215, 5, "C"],
    ["Clonage Aqueux", "Water Clone Technique · Mizu Bunshin no Jutsu", "water", "clone", 215, 4, "C"],
    ["Suiton - Grande Cataracte", "Water Release: Great Waterfall Technique · Suiton: Daibakufu no Jutsu", "water", "field", 215, 6, "A"],
    ["Épée Volante Tournoyante", "Flying Revolving Sword · Hisenken", "steel", "volley", 215, 1],
    ["Suiton - Cônes du Déluge", "Water Release: Water Bullet Technique · Suiton: Suidan no Jutsu", "water", "volley", 215, 7],
  ])
  add('zaku', 'T0929', [
    ["Ondes Cinglantes", "Decapitating Airwaves · Zankūha", "wind", "beam", 216, 1, "D"],
    ["Ondes Cinglantes Puissance Ultime", "Extreme Decapitating Airwaves · Zankūkyokuha", "wind", "burst", 216, 2, "C"],
    ["Salve des tubes creux", "", "wind", "volley", 216, null, "", "original"],
    ["Déviation par pression", "", "wind", "guard", 216, null, "", "original"],
  ])
  add('zo', 'T0935', [
    ["Katon - Grande Fournaise", "Fire Release: Fired Pottery Technique · Katon: Suyaki no Jutsu", "fire", "beam", 216, 1],
    ["Raiton - Étreinte des Quatre Piliers", "Lightning Release: Four Pillar Bind · Raiton: Shichū Shibari", "lightning", "bind", 216, 2],
    ["Raiton - Étreinte des Seize Piliers", "Lightning Release: Sixteen Pillar Bind · Raiton: Jūrokuchū Shibari", "lightning", "field", 216, 3],
    ["Lecture du Temps", "Time Reversal Technique · Jigyaku no Jutsu", "mind", "sense", 217, 4],
  ])
  add('zori', 'T0936', [
    ["Iaidô", "Iaidō", "steel", "rush", 217, 1],
    ["Revers du mercenaire", "", "steel", "strike", 217, null, "", "original"],
    ["Moulinet du pont", "", "steel", "burst", 217, null, "", "original"],
    ["Parade du garde", "", "steel", "guard", 217, null, "", "original"],
  ])
  add('garo', 'T0195', [
    ["Canon du bras mécanique", "", "chakra", "beam", 54, null, "", "original"],
    ["Salve du bras gauche", "", "chakra", "volley", 54, null, "", "original"],
    ["Onde de surcharge", "", "chakra", "burst", 54, null, "", "original"],
    ["Charge du colosse", "", "taijutsu", "rush", 54, null, "", "original"],
  ])
  add('guren', 'T0234', [
    ["Shôton - Dragon de Cristal", "Crystal Release: Tearing Crystal Falling Dragon · Shōton: Hashō Kōryū", "ice", "shot", 60, 20],
    ["Shôton - Prison de Cristal", "Crystal Release: Jade Crystal Prison Technique · Shōton: Suishōrō no Jutsu", "ice", "bind", 60, 16],
    ["Shôton - Danse des Shuriken à Six Lames", "Crystal: Hexagonal Shuriken: Wild Dance · Kesshō: Rokkaku Shuriken: Ranbu", "ice", "volley", 59, 3],
    ["Armure de Cristal", "Crystal Armour · Kesshō no Yoroi", "ice", "guard", 59, 1],
    ["Shôton - Clone de Cristal", "Jade Crystal Clone Technique · Suishō Bunshin no Jutsu", "ice", "clone", 60, 22],
    ["Shôton - Épines de Croissance de Cristaux", "Crystal Release: Growing Crystal Thorns", "ice", "field", 60, 11],
    ["Shôton - Flèche de Lumière", "Crystal Release: String of Glory · Shōton: Isshi Kōmyō", "chakra", "beam", 60, 19],
    ["Shôton - Roue de Cristal", "Crystal Release: Crystal Wheel", "ice", "rush", 60, 10],
    ["Shôton - Labyrinthe de Cristal", "Crystal Release: Jade Crystal Labyrinth Technique · Shōton: Suishō Meikyū no Jutsu", "ice", "wall", 60, 14],
    ["Shôton - Shuriken Géant de Cristal", "Crystal: Giant Hexagonal Shuriken · Kesshō: Kyodai Rokkaku Shuriken", "ice", "shot", 59, 2],
    ["Shôton - Fruit Pourpre", "Crystal Release: Crimson Fruit · Shōton: Kurenai no Kajitsu", "ice", "guard", 59, 4],
    ["Shôton - Mur de Campement de Cristal", "Crystal Release: Crystal Encampment Wall", "ice", "wall", 60, 5],
    ["Shôton - Vague d'Emprisonnement de Cristal", "Crystal Release: Crystal Imprisonment Wave", "ice", "bind", 60, 6],
    ["Shôton - Lance de Cristal", "Crystal Release: Crystal Lance", "ice", "shot", 60, 7],
    ["Shôton - Aiguilles de Cristal", "Crystal Release: Crystal Needles", "ice", "volley", 60, 8],
    ["Shôton - Geôle de Cristal aux Cinq Parois", "Crystal Release: Crystal Pentagonal Prison · Shōton: Kesshō Gokakurō", "ice", "bind", 60, 9],
    ["Shôton - Lame de Cristal", "Crystal Release: Jade Crystal Blade · Shōton: Suishōtō", "ice", "strike", 60, 12],
    ["Shôton - Pilier de Cristal à Six Faces", "Crystal Release: Jade Crystal Hexagonal Pillars · Shōton: Suishō Rokkakuchū", "ice", "field", 60, 13],
    ["Shôton - Miroir de Cristal", "Crystal Release: Jade Crystal Mirror · Shōton: Suishō Kyō", "ice", "guard", 60, 15],
    ["Shôton - Mur de Huitième Formation", "Crystal Release: Jade Crystal Wall Eighth Formation · Shōton: Suishōheki Hachi no Jin", "ice", "wall", 60, 17],
    ["Shôton - Danse Sauvage des Shuriken de Cristal", "Crystal Release: Shuriken Wild Dance · Shōton: Shuriken Ranbu", "ice", "volley", 60, 18],
    ["Shôton - Pont de Cristal", "Crystal Release: The Gods' Crossings Technique · Shōton: Omiwatari no Jutsu", "ice", "wall", 60, 21],
    ["Contrôle du Chakra - Vie et Mort", "Pressure Points of Harm and Death · Shishō Tenketsu", "heal", "mode", 60, 23],
  ])
  add('ryu', 'T0657', [
    ["Scellement des Grains de Magnétite", "Magnet Iron Grain Seal Palm · Jitetsu Ryūfūshō", "sand", "bind", 161, 4],
    ["Corps de Limaille de Fer", "Iron Sand Body", "sand", "mode", 161, 3],
    ["Vague de Sable", "Desert Wave · Sabakuha", "sand", "beam", 161, 2],
    ["Marque de Griffe", "Claw Mark · Tsumeato", "shadow", "blink", 161, 1],
    ["Jiton - Contrôle de Corps", "Magnet Release: Body Control", "sand", "bind", 162, 5],
  ])
  add('gyuki', 'T0236', [
    ["Huit Tourbillons du Démon", "Tailed Beast Eight Twists · Bijū Hachimaki", "beast", "burst", 61, 7],
    ["Salve d'Orbes Démoniaques", "Continuous Tailed Beast Balls · Renzoku Bijūdama", "beast", "volley", 61, 2, "S"],
    ["Création d'Encre", "Ink Creation", "shadow", "shot", 61, 4],
    ["Pleine Charge de Démon à Queues", "Tailed Beast Full Charge · Bijū Sōshingeki", "beast", "rush", 61, 8, "", "joint"],
    ["Canon Lourd des Démons à Queues", "Tailed Beast Heavy Cannon · Bijū Jūhō", "beast", "beam", 61, 9],
    ["Transfert de Chakra", "Chakra Transfer Technique", "heal", "heal", 61, 1],
    ["Orbe des Démons à Queues en Coopération", "Cooperation Tailed Beast Ball · Kyōryoku Bijūdama", "beast", "shot", 61, 3, "", "joint"],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 61, 5, "S"],
    ["Bras de Chakra de Bijû", "Tailed Beast Chakra Arms", "beast", "strike", 61, 6],
    ["Télépathie des Démons à Queues", "Tailed Beast Telepathy", "mind", "sense", 61, 10],
  ])
  add('isobu', 'T0323', [
    ["Suiton - Grande Masse d'Eau", "Water Release: Great Water Mass Bullet · Suiton: Daikaisuidan", "water", "shot", 79, 13],
    ["Brume Illusoire", "Illusionary Mist", "mind", "bind", 79, 5],
    ["Mini Clone de Sanbi", "Three-Tails Mini Clone", "water", "clone", 79, 12],
    ["Poing de Corail", "Coral Palm · Sangoshō", "taijutsu", "strike", 79, 3],
    ["Rough Sea Barrier", "", "water", "wall", 79, 7],
    ["Transfert de Chakra", "Chakra Transfer Technique", "heal", "heal", 79, 1],
    ["Orbe des Démons à Queues en Coopération", "Cooperation Tailed Beast Ball · Kyōryoku Bijūdama", "beast", "shot", 79, 2, "", "joint"],
    ["Grand Rugissement", "Great Roar · Daihokō", "beast", "burst", 79, 4],
    ["Lance de Coquillage", "Leaping Bullet Shell Tower · Chōdan Kōro", "steel", "shot", 79, 6],
    ["Course d'Ombre", "Shadow Stroke · Kagenade", "shadow", "rush", 79, 8],
    ["Orbe des Démons à Queues", "Tailed Beast Ball · Bijūdama", "beast", "shot", 79, 9, "S"],
    ["Pleine Charge de Démon à Queues", "Tailed Beast Full Charge · Bijū Sōshingeki", "beast", "rush", 79, 10, "", "joint"],
    ["Télépathie des Démons à Queues", "Tailed Beast Telepathy", "mind", "sense", 79, 11],
  ])
  add('gamabunta', 'T0182', [
    ["Lame Meurtrière du Crapaud", "Toad Sword Beheading · Gamadosuzan", "steel", "rush", 52, 4],
    ["Suiton - Bombe Aqueuse", "Water Release: Gunshot · Suiton: Teppōdama", "water", "shot", 53, 5, "C"],
    ["Katon - Embrasement de l'Huile", "Fire Release: Toad Oil Flame Bullet · Katon: Gamayu Endan", "fire", "beam", 52, 2, "B", "joint"],
    ["Huile de Crapaud", "Toad Oil Bullet · Gamayudan", "poison", "shot", 52, 3, "C"],
    ["Métamorphose Combinée", "Combination Transformation · Konbi Henge", "beast", "mode", 52, 1, "B", "joint"],
  ])
  add('gamahiro', 'T0184', [
    ["Cisaille des deux sabres", "", "steel", "rush", 53, null, "", "original"],
    ["Onde des lotus", "", "water", "burst", 53, null, "", "original"],
    ["Taille du sauvetage", "", "steel", "strike", 53, null, "", "original"],
    ["Garde des lames croisées", "", "steel", "guard", 53, null, "", "original"],
  ])
  add('gamamaru', 'T0186', [
    ["Mode Ermite", "Sage Mode · Sennin Mōdo", "chakra", "mode", 53, 1],
    ["Suiton - Canon Aqueux", "Water Release: Water Gun · Suiton: Mizudeppō", "water", "beam", 53, 3, "", "joint"],
    ["Technique du Télescope", "Telescope Technique · Tōmegane no Jutsu", "eye", "sense", 53, 2, "A"],
    ["Présage du Grand Sage", "", "mind", "bind", 53, null, "", "original"],
  ])
  add('gamatatsu', 'T0189', [
    ["Fûton - Canon du Crapaud", "Wind Release: Toad Gun · Fūton: Gama Teppō", "wind", "beam", 54, 3, "", "joint"],
    ["Huile de Crapaud", "Toad Oil Bullet · Gamayudan", "poison", "shot", 54, 1, "C"],
    ["Fûton - Embrasement de l'Huile", "Wind Release: Toad Oil Flame Bullet · Fūton: Gamayu Endan", "fire", "beam", 54, 5, "", "joint"],
    ["Suiton - Canon Aqueux", "Water Release: Water Gun · Suiton: Mizudeppō", "water", "beam", 54, 2, "", "joint"],
    ["Fûton - Huile de Crapaud", "Wind Release: Toad Oil Bullet", "wind", "shot", 54, 4, "", "joint"],
  ])
  add('ibuse', 'T0299', [
    ["Nuage de Poison", "Poison Mist · Dokugiri", "poison", "field", 74, 1, "B"],
    ["Invocation - Empoisonnement d'Ibuse", "Summoning: Ibuse Poisoning · Kuchiyose: Ibuse Dokukami", "poison", "burst", 74, 2, "", "joint"],
    ["Plongée de la salamandre", "", "earth", "blink", 74, null, "", "original"],
    ["Morsure des marais", "", "poison", "strike", 74, null, "", "original"],
  ])
  add('manda', 'T0502', [
    ["Constriction", "Coiling Around · Makitsuki", "beast", "bind", 122, 1],
    ["Crochets de Manda", "", "poison", "rush", 122, null, "", "original"],
    ["Mue du grand serpent", "", "beast", "blink", 122, null, "", "original"],
    ["Balayage des anneaux", "", "beast", "burst", 122, null, "", "original"],
  ])
  add('tora', 'T0847', [
    ["Bond du fugitif", "", "taijutsu", "rush", 200, null, "", "original"],
    ["Coups de griffe de Tora", "", "taijutsu", "strike", 200, null, "", "original"],
    ["Esquive des toits", "", "taijutsu", "blink", 200, null, "", "original"],
    ["Dos rond", "", "taijutsu", "guard", 200, null, "", "original"],
  ])
  // The Giant Spider of V4 p. 163 uses Kyodaigumo's named sheet. The generic T0220 notice is blank.
  add('kyodaigumo', 'T0483', [
    ["Pluie d'Araignées", "Rain of Spiders · Amagumo", "insect", "volley", 118, 1, "B", "joint"],
    ["Toile de la matriarche", "", "insect", "bind", 118, null, "", "original"],
    ["Morsure de la couvée", "", "poison", "rush", 118, null, "", "original"],
    ["Toile à huit branches", "", "insect", "field", 118, null, "", "original"],
  ])
  add('motoi', 'T0561', [
    ["Raiton - Toile d'Araignée", "Lightning Release: Spider Web · Raiton: Amigumo", "lightning", "bind", 136, 1],
    ["Invocation", "Summoning Technique · Kuchiyose no Jutsu", "beast", "summon", 136, 2, "C"],
    ["Ailes de foudre", "", "lightning", "volley", 136, null, "", "original"],
    ["Guet de la chouette", "", "mind", "sense", 136, null, "", "original"],
  ])
  add('kurozuka', 'T0474', [
    ["Taille du masque blanc", "", "steel", "rush", 116, null, "", "original"],
    ["Crocs du démon masqué", "", "steel", "strike", 116, null, "", "original"],
    ["Parade du garde", "", "steel", "guard", 116, null, "", "original"],
    ["Pas de la corne", "", "shadow", "blink", 116, null, "", "original"],
  ])
  add('princesschiyo', 'T0629', [
    ["Taille du croissant", "", "steel", "strike", 156, null, "", "original"],
    ["Charge de la princesse", "", "steel", "rush", 156, null, "", "original"],
    ["Cercle du naginata", "", "steel", "burst", 156, null, "", "original"],
    ["Traverse de la hampe", "", "steel", "guard", 156, null, "", "original"],
  ])
  add('ugai', 'T0869', [
    ["Soin de l’hôpital", "", "heal", "heal", 204, null, "", "original"],
    ["Pression du médecin", "", "heal", "strike", 204, null, "", "original"],
    ["Engourdissement des nerfs", "", "heal", "bind", 204, null, "", "original"],
    ["Garde du chirurgien", "", "heal", "guard", 204, null, "", "original"],
  ])
  add('ameyuri', 'T0026', [
    ["Raiton - Crocs de la Foudre", "Lightning Release: Lightning Fang · Raiton: Raiga", "lightning", "volley", 20, 3],
    ["Assaut de Croc", "Fang's Rush", "steel", "rush", 20, 1],
    ["Raiton - Épées du Tonnerre - Éclair Foudroyant", "Thunderswords Technique: Thunderbolt · Raitō Jutsu: Rakurai", "lightning", "beam", 20, 6],
    ["Raiton - Foudre Explosive", "Lightning Release: Depth Charge · Raiton: Bakurai", "lightning", "burst", 20, 2],
    ["Raiton - Porte du Tonnerre", "Lightning Release: Thunder Gate · Raiton: Sandāgēto", "lightning", "field", 20, 4],
    ["Mort Silencieuse", "Silent Killing · Sairento Kiringu", "taijutsu", "rush", 20, 5],
  ])
  add('chukichi', 'T0101', [
    ["Camouflage dans le Gel", "Hiding in Frost Technique · Shimogakure no Jutsu", "ice", "guard", 36, 1],
    ["Mort Silencieuse", "Silent Killing · Sairento Kiringu", "taijutsu", "rush", 36, 3],
    ["Technique de Perception", "Sensing Technique · Kanchi no Jutsu", "mind", "sense", 36, 2],
    ["Piège de givre", "", "ice", "bind", 36, null, "", "original"],
  ])
  add('doki', 'T0128', [
    ["Bataille des Enfers", "Revolt of the Demon World · Makyō no Ran", "shadow", "burst", 42, 1, "B", "joint"],
    ["Poing de la flûte", "", "taijutsu", "strike", 42, null, "", "original"],
    ["Ruée sans regard", "", "beast", "rush", 42, null, "", "original"],
    ["Entrave du spectre", "", "shadow", "bind", 42, null, "", "original"],
  ])
  add('ichirouta', 'T0302', [
    ["Charge du bandeau rouge", "", "taijutsu", "rush", 74, null, "", "original"],
    ["Balayage de l’équipe", "", "taijutsu", "burst", 74, null, "", "original"],
    ["Poing du novice", "", "chakra", "strike", 74, null, "", "original"],
    ["Garde du cadet", "", "taijutsu", "guard", 74, null, "", "original"],
  ])
  add('ishikawa', 'T0322', [
    ["Doton - Roches Lourdes et Roches Légères", "Earth Release: Light-Weight Rock Technique · Doton: Keijūgan no Jutsu", "earth", "mode", 79, 1, "B"],
    ["Éboulement du premier Kage", "", "earth", "field", 79, null, "", "original"],
    ["Porte du roc", "", "earth", "wall", 79, null, "", "original"],
    ["Paume des fondations", "", "earth", "strike", 79, null, "", "original"],
  ])
  add('kinshiki', 'T0424', [
    ["Faucheuse Ôdachi", "Ōdachi Mow Down · Ōdachinagi", "steel", "rush", 106, 3],
    ["Amanohabaya", "", "steel", "volley", 106, 1],
    ["Fonte Furieuse", "Furious Smelting · Arataketōshi", "lava", "beam", 106, 2],
    ["Téléportation d'Ôtsutsuki", "Ōtsutsuki Teleportation", "eye", "blink", 106, 4],
    ["Technique de Perception", "Sensing Technique · Kanchi no Jutsu", "mind", "sense", 106, 5],
  ])
  add('koharu', 'T0441', [
    ["Technique d'Extraction d'Objet", "Object Extraction Technique", "chakra", "sense", 109, 1],
    ["Entrave du conseil", "", "mind", "bind", 109, null, "", "original"],
    ["Paume de la doyenne", "", "taijutsu", "strike", 109, null, "", "original"],
    ["Sceau de vigilance", "", "chakra", "guard", 109, null, "", "original"],
  ])
  add('komugi', 'T0447', [
    ["Pas du candidat", "", "taijutsu", "rush", 110, null, "", "original"],
    ["Frappe du bandeau", "", "taijutsu", "strike", 110, null, "", "original"],
    ["Garde des épreuves", "", "taijutsu", "guard", 110, null, "", "original"],
    ["Feinte de l’examen", "", "chakra", "blink", 110, null, "", "original"],
  ])
  add('mizuki', 'T0547', [
    ["Marque Maudite du Félin", "Animal Cursed Seal", "beast", "mode", 131, 1],
    ["Mort Silencieuse", "Silent Killing · Sairento Kiringu", "taijutsu", "rush", 132, 7],
    ["Genjutsu Flou", "Hazy Genjutsu", "mind", "bind", 132, 4],
    ["Marionnettisme", "Puppet Technique · Kugutsu no Jutsu", "steel", "summon", 132, 5, "C"],
    ["Technique de Suppression de Chakra", "Chakra Suppression Technique", "chakra", "guard", 131, 2],
    ["Doton - Projection Souterraine de Poissons", "Earth Release: Underground Projection Fish Technique · Doton: Dochū Eigyo no Jutsu", "earth", "blink", 131, 3, "C"],
    ["Technique de Perception", "Sensing Technique · Kanchi no Jutsu", "mind", "sense", 132, 6],
    ["Modification Physique Souple", "Soft Physique Modification · Nan no Kaizō", "taijutsu", "mode", 132, 8],
  ])
  add('sabu', 'T0664', [
    ["Coup de Tranchoir de Yosaku", "Yosaku Cut · Yosakugiri", "steel", "strike", 162, 1],
    ["Percée du bûcheron", "", "steel", "rush", 162, null, "", "original"],
    ["Cercle de la hache", "", "steel", "burst", 162, null, "", "original"],
    ["Chant du maître", "", "mind", "burst", 162, null, "", "original"],
  ])
  add('tomaru', 'T0842', [
    ["Élan de Minakura", "", "taijutsu", "rush", 199, null, "", "original"],
    ["Revers du coude", "", "taijutsu", "strike", 199, null, "", "original"],
    ["Pas de côté du novice", "", "chakra", "blink", 199, null, "", "original"],
    ["Garde de la rentrée", "", "chakra", "guard", 199, null, "", "original"],
  ])
  add('tonbo', 'T0844', [
    ["Lecture de l'Esprit", "Psycho Mind Transmission · Saiko Denshin", "mind", "sense", 199, 1],
    ["Interrogatoire des songes", "", "mind", "bind", 199, null, "", "original"],
    ["Choc de la pensée", "", "mind", "strike", 199, null, "", "original"],
    ["Rideau de silence", "", "mind", "guard", 199, null, "", "original"],
  ])
  add('torifu', 'T0848', [
    ["Contrôle des Calories", "Calorie Control · Karorī Kontorōru", "chakra", "sense", 200, 1],
    ["Bélier Akimichi", "", "taijutsu", "rush", 200, null, "", "original"],
    ["Roulement de l’escorte", "", "taijutsu", "burst", 200, null, "", "original"],
    ["Poing du deuxième détachement", "", "taijutsu", "strike", 200, null, "", "original"],
  ])
  add('tsunami', 'T0862', [
    ["Revers du pont", "", "taijutsu", "strike", 203, null, "", "original"],
    ["Protection d’Inari", "", "taijutsu", "guard", 203, null, "", "original"],
    ["Esquive du quai", "", "taijutsu", "blink", 203, null, "", "original"],
    ["Réconfort de la maison", "", "heal", "heal", 203, null, "", "original"],
  ])
}
