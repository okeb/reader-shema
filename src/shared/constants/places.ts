/**
 * Pages de lieux (spec 53, § 4.2). Un lieu est décrit une seule fois, puis désigné par son
 * identifiant dans chaque chapitre.
 *
 * Règles : la fiabilité de l'emplacement est toujours dite ; ce qui est établi, ce qui vient d'une
 * tradition et ce qu'on ignore sont séparés ; deux ou trois liens, le français d'abord. Rédigé avec
 * une IA à partir des liens cités : à relire par une personne.
 *
 * Les noms de personnes s'écrivent entre accolades (`{jesus}`, clé de `SPEAKERS`) : ils suivent la
 * version lue.
 */
export interface PlaceLink {
  title: string;
  /** Site et langue. */
  source: string;
  url: string;
}

export interface Place {
  name: string;
  /** Nom dans la BYM quand il diffère. */
  bym?: string;
  summary: string;
  /** Ce qu'on sait de l'emplacement. */
  certainty: string;
  /** Icône de la carte (Hugeicons). */
  icon: string;
  /** Une ligne au-dessus des moments : autres noms, fréquence. */
  mentions?: string;
  moments: readonly (readonly [text: string, bookId: string, chapter: number, verse: number])[];
  facts: readonly string[];
  links: readonly PlaceLink[];
  /** Cadre de la carte (longitude et latitude) ; absent si le lieu est inconnu. */
  map?: readonly [west: number, south: number, east: number, north: number];
  /** Points de la carte (clés de `MAP_POINTS`), le lieu lui-même en premier. */
  points?: readonly string[];
  /** Nombre de points mis en avant, au début de `points` (défaut 1) : deux sites possibles, une région. */
  sites?: number;
  /** Le lieu est une étendue d'eau : c'est elle qui est mise en couleur. */
  water?: 'lake' | 'river';
}

const wiki = (title: string, page: string): PlaceLink => ({
  title,
  source: 'Wikipédia, en français',
  url: `https://fr.wikipedia.org/wiki/${page}`,
});
const openBible = (path: string, title = 'Carte, photos et versets'): PlaceLink => ({
  title,
  source: 'OpenBible, en anglais',
  url: `https://www.openbible.info/geo/ancient/${path}`,
});

const GALILEE = [35.27, 32.67, 35.75, 32.97] as const;
const JERUSALEM = [35.222, 31.7655, 35.262, 31.7855] as const;
const AROUND_JERUSALEM = ['jerusalem', 'golgotha', 'gethsemane', 'mont-des-oliviers', 'bethanie'];
/** Le lieu en premier, puis les autres repères de Jérusalem. */
const near = (id: string) => [id, ...AROUND_JERUSALEM.filter((p) => p !== id)];

export const PLACES: Record<string, Place> = {
  capernaum: {
    name: 'Capernaüm',
    summary: 'Village de pêcheurs, sur la rive nord de la mer de Galilée',
    certainty: 'Emplacement largement accepté',
    icon: 'hugeicons:house-01',
    mentions: 'Nommé seulement dans les Évangiles',
    moments: [
      ["{jesus} quitte Nazareth et s'y installe", 'matthieu', 4, 13],
      ['Il enseigne dans la synagogue', 'marc', 1, 21],
      ['Un paralytique est descendu par le toit', 'marc', 2, 4],
      ["Il guérit le serviteur d'un centenier", 'matthieu', 8, 13],
      ['Il parle du pain de vie', 'jean', 6, 59],
      ['Il lui reproche de ne pas avoir changé', 'matthieu', 11, 23],
    ],
    facts: [
      "Son nom veut dire « village de Nahum ». Les estimations vont de 1 000 à 1 700 habitants dans l'Antiquité.",
      "La synagogue blanche qu'on visite aujourd'hui date de plusieurs siècles après {jesus}. Elle repose sur des murs plus anciens, en basalte.",
      'Une tradition ancienne y situe la maison de {pierre}, et une église a été bâtie dessus. Rien ne permet de le prouver.',
    ],
    links: [
      wiki('Capharnaüm', 'Capharna%C3%BCm'),
      openBible('af2161c/capernaum'),
      { title: 'Les fouilles', source: 'Jewish Virtual Library, en anglais', url: 'https://www.jewishvirtuallibrary.org/capernaum' },
    ],
    map: GALILEE,
    points: ['capernaum', 'magdala', 'tiberiade', 'nazareth'],
  },
  'mer-de-galilee': {
    name: 'Mer de Galilée',
    summary: "Un grand lac d'eau douce, traversé par le Jourdain",
    certainty: 'Emplacement connu',
    icon: 'hugeicons:boat',
    mentions: 'Aussi appelée lac de Génésareth, mer de Tibériade ou de Kinnéreth',
    moments: [
      ['{jesus} appelle ses premiers disciples', 'marc', 1, 16],
      ['Il calme la tempête', 'marc', 4, 39],
      ["Il marche sur l'eau", 'matthieu', 14, 25],
      ['Il se montre après sa résurrection', 'jean', 21, 1],
    ],
    facts: [
      'Environ 21 km de long et 13 km de large. Sa surface est à plus de 200 m sous le niveau de la mer.',
      'Le lac est connu pour ses tempêtes violentes, dues aux écarts de température avec les hauteurs voisines.',
      'En 1986, une barque de pêche du 1er siècle a été retrouvée sur la rive. Rien ne la relie à {jesus} ou à ses disciples.',
    ],
    links: [wiki('Lac de Tibériade', 'Lac_de_Tib%C3%A9riade'), openBible('a562fcc/sea-of-galilee')],
    map: GALILEE,
    points: ['capernaum', 'magdala', 'tiberiade', 'nazareth'],
    water: 'lake',
  },
  jourdain: {
    name: 'Le Jourdain',
    bym: 'Le Yarden (Jourdain)',
    summary: 'Le fleuve qui relie la mer de Galilée à la mer Morte',
    certainty: 'Fleuve connu, lieu du baptême discuté',
    icon: 'hugeicons:water-energy',
    mentions: 'Nommé près de 200 fois, surtout de la Genèse aux Rois',
    moments: [
      ['Israël le traverse à sec', 'josue', 3, 17],
      ['Élie et Élisée le traversent', '2rois', 2, 8],
      ["Naaman s'y plonge sept fois et guérit", '2rois', 5, 14],
      ['{jean-baptiste} y baptise {jesus}', 'marc', 1, 9],
    ],
    facts: [
      'Il descend du mont Hermon à la mer Morte, sur environ 360 km.',
      "Une tradition situe le baptême de {jesus} à Al-Maghtas, sur la rive est, classé par l'UNESCO en 2015. Une autre le place sur la rive ouest.",
    ],
    links: [
      wiki('Jourdain', 'Jourdain'),
      { title: 'Le site du baptême', source: 'UNESCO, en anglais', url: 'https://whc.unesco.org/en/list/1446/' },
      openBible('ae686c9/jordan'),
    ],
    map: [34.75, 31.55, 36.4, 33.2],
    points: ['al-maghtas', 'capernaum', 'jerusalem'],
    water: 'river',
  },
  nazareth: {
    name: 'Nazareth',
    summary: 'Le village où {jesus} a grandi',
    certainty: 'Emplacement connu',
    icon: 'hugeicons:house-01',
    mentions: "Absent de l'Ancien Testament",
    moments: [
      ["L'ange Gabriel y est envoyé", 'luc', 1, 26],
      ["{jesus} y vit avec ses parents", 'luc', 2, 51],
      ['Il lit dans la synagogue', 'luc', 4, 16],
      ['Les habitants le chassent', 'luc', 4, 29],
      ['Un prophète méprisé dans sa patrie', 'marc', 6, 4],
    ],
    facts: [
      "Au 1er siècle, c'est un petit village juif de Galilée. Une maison de cette époque y a été fouillée en 2009.",
      "En dehors du Nouveau Testament, aucun texte connu ne le nomme avant l'an 200 environ.",
      'Le sens du nom est discuté : on y a vu « rameau », « guetteur » ou « vœu ».',
    ],
    links: [
      wiki('Nazareth', 'Nazareth'),
      { title: 'La maison fouillée en 2009', source: 'NPR, en anglais', url: 'https://www.npr.org/2009/12/21/121724812/archaeologists-jesus-era-house-found-in-nazareth' },
      openBible('af5884f/nazareth'),
    ],
    map: GALILEE,
    points: ['nazareth', 'capernaum', 'magdala', 'tiberiade'],
  },
  bethsaida: {
    name: 'Bethsaïda',
    summary: 'Village de pêcheurs, près de là où le Jourdain entre dans le lac',
    certainty: 'Emplacement discuté entre deux sites',
    icon: 'hugeicons:house-01',
    moments: [
      ["C'est la ville de {pierre} et d'André", 'jean', 1, 44],
      ['{jesus} y guérit un aveugle', 'marc', 8, 25],
      ['Il lui reproche de ne pas avoir changé', 'matthieu', 11, 21],
    ],
    facts: [
      'Son nom veut dire « maison de la pêche ».',
      'Deux sites, éloignés de 2 km environ, sont proposés : et-Tell, sur une colline, et el-Araj, au bord du lac. Les archéologues ne sont pas d\'accord.',
      "Selon l'historien Flavius Josèphe, Philippe, un fils d'Hérode le Grand, a fait de ce village une ville.",
    ],
    links: [
      wiki('Bethsaïde', 'Bethsa%C3%AFde'),
      { title: 'Le débat entre les deux sites', source: 'Biblical Archaeology Society, en anglais', url: 'https://www.biblicalarchaeology.org/daily/biblical-sites-places/biblical-archaeology-places/the-great-bethsaida-debate/' },
      openBible('a91b732/bethsaida-1'),
    ],
    map: GALILEE,
    points: ['et-tell', 'el-araj', 'magdala', 'tiberiade'],
    sites: 2,
  },
  'cesaree-de-philippe': {
    name: 'Césarée de Philippe',
    bym: 'Césarée de Philippos',
    summary: "Ville du nord, au pied du mont Hermon, près d'une source du Jourdain",
    certainty: 'Emplacement connu',
    icon: 'hugeicons:city-01',
    mentions: 'Nommée deux fois, pour la même scène',
    moments: [
      ['« Qui dit-on que je suis ? »', 'marc', 8, 27],
      ['{pierre} répond', 'marc', 8, 29],
      ['La même scène, racontée par Matthieu', 'matthieu', 16, 16],
    ],
    facts: [
      "La ville s'appelait Panéas, du nom du dieu grec Pan, honoré dans une grotte près de la source.",
      "Philippe, un fils d'Hérode le Grand, en fait sa capitale et la nomme Césarée. On ajoute « de Philippe » pour la distinguer de l'autre Césarée, au bord de la mer.",
      "Le site s'appelle aujourd'hui Baniyas.",
    ],
    links: [
      wiki('Baniyas', 'Baniyas_(site_arch%C3%A9ologique)'),
      { title: 'Banias', source: 'Autorité des antiquités d\'Israël, en anglais', url: 'https://antiquities.org.il/site_Item_eng.aspx?id=38' },
      openBible('ab7bf48/caesarea-philippi'),
    ],
    map: [34.95, 32.6, 36.05, 33.4],
    points: ['cesaree-de-philippe', 'tyr', 'capernaum', 'nazareth'],
  },
  tyr: {
    name: 'Tyr',
    summary: 'Port phénicien, au nord de la Galilée',
    certainty: 'Emplacement connu',
    icon: 'hugeicons:sailboat-coastal',
    moments: [
      ['Son roi Hiram envoie du cèdre à David', '2samuel', 5, 11],
      ['Ézéchiel pleure sa chute', 'ezechiel', 27, 3],
      ['{jesus} y rencontre une femme étrangère', 'marc', 7, 26],
      ["Paul s'y arrête en route pour Jérusalem", 'actes', 21, 3],
    ],
    facts: [
      "C'était une grande cité de marins, bâtie en partie sur une île. Elle était connue pour sa teinture pourpre.",
      "Alexandre le Grand l'a prise en reliant l'île à la côte par une digue. Elle est restée une presqu'île.",
      "La ville s'appelle aujourd'hui Sour, au Liban. Ses ruines sont classées par l'UNESCO depuis 1984.",
    ],
    links: [
      wiki('Tyr', 'Tyr'),
      { title: 'Le site classé', source: 'UNESCO, en français', url: 'https://whc.unesco.org/fr/list/299/' },
      openBible('a160272/tyre'),
    ],
    map: [34.95, 32.6, 36.05, 33.65],
    points: ['tyr', 'sidon', 'cesaree-de-philippe', 'capernaum'],
  },
  decapole: {
    name: 'La Décapole',
    summary: "Un groupe de villes grecques, surtout à l'est du Jourdain",
    certainty: 'Région connue, limites variables',
    icon: 'hugeicons:city-01',
    mentions: 'Nommée trois fois, chez Matthieu et Marc',
    moments: [
      ['Une foule vient de là suivre {jesus}', 'matthieu', 4, 25],
      ["L'homme délivré y raconte son histoire", 'marc', 5, 20],
      ['Un sourd entend et parle', 'marc', 7, 35],
    ],
    facts: [
      'Son nom veut dire « dix villes ». La liste de ces villes change selon les auteurs anciens.',
      "On y vivait surtout à la grecque. Cela peut expliquer le troupeau de porcs, un animal impur pour les Juifs.",
      "Le lieu de l'homme délivré est discuté : selon les manuscrits, c'est le pays des Géraséniens, des Gadaréniens ou des Gergéséniens.",
    ],
    links: [wiki('Décapole', 'D%C3%A9capole_(Proche-Orient)'), openBible('ae733a2/decapolis')],
    map: [35.15, 32.15, 36.25, 33.0],
    points: ['gadara', 'gerasa', 'kursi', 'capernaum'],
    sites: 2,
  },
  jericho: {
    name: 'Jéricho',
    bym: 'Yeriycho (Jéricho)',
    summary: 'Ville-oasis de la vallée du Jourdain, sur la route de Jérusalem',
    certainty: 'Emplacement connu',
    icon: 'hugeicons:city-01',
    moments: [
      ['Ses murs tombent devant Israël', 'josue', 6, 20],
      ['Élisée assainit sa source', '2rois', 2, 21],
      ["{bartimee} l'aveugle appelle {jesus}", 'marc', 10, 47],
      ['Zachée descend de son arbre', 'luc', 19, 5],
      ["Le chemin du bon Samaritain", 'luc', 10, 30],
    ],
    facts: [
      "C'est une des plus anciennes villes du monde : les premières traces d'habitation remontent à environ 9 000 ans avant notre ère.",
      "C'est aussi la plus basse, à environ 240 m sous le niveau de la mer.",
      "Hérode le Grand y avait une résidence d'hiver.",
    ],
    links: [
      wiki('Jéricho', 'J%C3%A9richo'),
      { title: "L'ancienne Jéricho", source: 'UNESCO, en anglais', url: 'https://whc.unesco.org/en/list/1687' },
      openBible('aaf03fa/jericho-2'),
    ],
    map: [34.9, 31.55, 35.8, 32.05],
    points: ['jericho', 'jerusalem', 'bethanie', 'al-maghtas'],
  },
  jerusalem: {
    name: 'Jérusalem',
    bym: 'Yeroushalaim (Jérusalem)',
    summary: 'La ville de David et du temple',
    certainty: 'Emplacement connu',
    icon: 'hugeicons:castle-02',
    mentions: "Nommée des centaines de fois, dans plus de la moitié des livres",
    moments: [
      ['David en fait sa ville', '2samuel', 5, 7],
      ['Salomon y bâtit le temple', '1rois', 6, 1],
      ['Babylone la brûle', '2rois', 25, 9],
      ['La maison de YHWH y est relevée', 'aggee', 1, 14],
      ['{jesus} y entre, puis va au temple', 'marc', 11, 11],
      ['Des Juifs de tous les pays y sont réunis', 'actes', 2, 5],
    ],
    facts: [
      "Le temple que {jesus} a connu avait été agrandi par Hérode le Grand à partir de 19 avant notre ère. Les Romains l'ont détruit en 70.",
      "Le Mur occidental, où l'on prie aujourd'hui, est un reste du soutènement de son esplanade.",
    ],
    links: [
      wiki('Jérusalem', 'J%C3%A9rusalem'),
      wiki('Le second temple', 'Second_temple_de_J%C3%A9rusalem'),
      openBible('a15257a/jerusalem'),
    ],
    map: [34.6, 31.4, 35.85, 32.05],
    points: ['jerusalem', 'jericho', 'bethleem'],
  },
  bethanie: {
    name: 'Béthanie',
    summary: "Village sur le versant est du mont des Oliviers, à 3 km environ de Jérusalem",
    certainty: 'Emplacement largement accepté',
    icon: 'hugeicons:house-01',
    mentions: "À ne pas confondre avec l'autre Béthanie, près du Jourdain (Jean 1:28)",
    moments: [
      ['Lazare y vit avec ses sœurs', 'jean', 11, 1],
      ['{jesus} appelle Lazare hors du tombeau', 'jean', 11, 43],
      ['Il y passe la nuit', 'marc', 11, 11],
      ['Une femme répand un parfum sur sa tête', 'marc', 14, 3],
      ['Il y bénit ses disciples et les quitte', 'luc', 24, 50],
    ],
    facts: [
      "Le village s'appelle aujourd'hui Al-Eizariya, « le lieu de Lazare » en arabe.",
      "Le tombeau de Lazare qu'on y visite est une tradition : un sanctuaire y existait déjà au 4e siècle.",
    ],
    links: [wiki('Béthanie', 'B%C3%A9thanie'), openBible('a4f35bc/bethany-1')],
    map: JERUSALEM,
    points: near('bethanie'),
  },
  'mont-des-oliviers': {
    name: 'Le mont des Oliviers',
    summary: 'La colline en face du temple, à l\'est de Jérusalem',
    certainty: 'Emplacement connu',
    icon: 'hugeicons:mountain',
    moments: [
      ['David le monte en pleurant', '2samuel', 15, 30],
      ['Zacharie y voit venir le Seigneur', 'zacharie', 14, 4],
      ['{jesus} y parle de la fin du temple', 'marc', 13, 3],
      ['Il y va après le dernier repas', 'marc', 14, 26],
      ['Les disciples en reviennent', 'actes', 1, 12],
    ],
    facts: [
      'Une vallée étroite, celle du Cédron, le sépare de la ville. De là, on voyait le temple en face.',
      "Le chemin de Jérusalem à Béthanie et à Jéricho passait par lui.",
    ],
    links: [wiki('Mont des Oliviers', 'Mont_des_Oliviers'), openBible('ac2c4c5/mount-of-olives')],
    map: JERUSALEM,
    points: near('mont-des-oliviers'),
  },
  gethsemane: {
    name: 'Gethsémané',
    summary: 'Le lieu où {jesus} prie avant son arrestation',
    certainty: 'Lieu exact inconnu, secteur probable',
    icon: 'hugeicons:tree-06',
    mentions: 'Nommé deux fois, chez Matthieu et Marc',
    moments: [
      ['{jesus} demande de veiller avec lui', 'marc', 14, 34],
      ['Il prie son Père', 'marc', 14, 36],
      ['Il est arrêté', 'marc', 14, 46],
      ["Jean parle d'un jardin au-delà du Cédron", 'jean', 18, 1],
    ],
    facts: [
      "Son nom veut dire « pressoir à huile ». Le texte de Marc parle d'un lieu, celui de Jean d'un jardin.",
      "La tradition le place au pied du mont des Oliviers. Les troncs de certains oliviers y ont été datés du 12e siècle ; leurs racines sont peut-être plus anciennes.",
    ],
    links: [
      wiki('Gethsémani', 'Geths%C3%A9mani'),
      openBible('a42418f/gethsemane'),
    ],
    map: JERUSALEM,
    points: near('gethsemane'),
  },
  golgotha: {
    name: 'Golgotha',
    summary: 'Le lieu où {jesus} est crucifié, près de la ville',
    certainty: 'Emplacement discuté',
    icon: 'hugeicons:cross',
    mentions: 'Nommé chez Matthieu, Marc et Jean',
    moments: [
      ['{jesus} y est conduit', 'marc', 15, 22],
      ['Il porte sa croix', 'jean', 19, 17],
      ['Un jardin et un tombeau neuf sont à côté', 'jean', 19, 41],
    ],
    facts: [
      'Son nom veut dire « lieu du crâne ». Le texte ne dit pas pourquoi, et ne parle pas de colline.',
      "Depuis le 4e siècle, la tradition le place là où se trouve l'église du Saint-Sépulcre. Des historiens en doutent.",
      "Un autre lieu, la Tombe du Jardin, est proposé depuis le 19e siècle. Il n'a pas de preuve archéologique.",
    ],
    links: [
      wiki('Golgotha', 'Golgotha'),
      openBible('a631d35/golgotha'),
    ],
    map: JERUSALEM,
    points: near('golgotha'),
  },
  // Ancien Testament (Ruth, Jonas, spec 53). Les identifications de Moab, Joppé et Ninive sont
  // établies ; Tarsis reste discutée, sa page n'a donc pas de carte.
  bethleem: {
    name: 'Bethléhem',
    summary: 'Le village de Juda, à une dizaine de kilomètres au sud de Jérusalem, dit « maison du pain »',
    certainty: 'Emplacement connu',
    icon: 'hugeicons:house-01',
    mentions: 'Aussi appelée Éphrata ; en Ruth, « Éphratiens » désigne ses habitants',
    moments: [
      ['Naomi et Ruth y reviennent', 'ruth', 1, 19],
      ['Ruth y glane dans le champ de Boaz', 'ruth', 2, 4],
      ['{jesus} y naît', 'luc', 2, 4],
    ],
    facts: [
      'Son nom signifie « maison du pain » ; le nom d\'Éphrata (« fertile ») reste accolé au lieu.',
      "La basilique de la Nativité est l'un des plus anciens lieux du culte du pays, vénéré depuis le 4ᵉ siècle.",
    ],
    links: [wiki('Bethléhem', 'Bethl%C3%A9hem')],
    map: [35.15, 31.66, 35.29, 31.8],
    points: ['bethleem', 'jerusalem'],
  },
  moab: {
    name: 'Moab',
    summary: "Le plateau à l'est de la mer Morte, le pays des descendants de Loth",
    certainty: 'Région connue',
    icon: 'hugeicons:mountain',
    mentions: "Le pays d'où vient Ruth",
    moments: [
      ["Fuyant la famine, la famille d'Élimélec s'y installe", 'ruth', 1, 2],
      ['Naomi en revient avec Ruth', 'ruth', 1, 22],
    ],
    facts: [
      'Moab porte le nom du fils aîné de Loth, né après la destruction de Sodome (Genèse 19:37).',
      'Ruth est Moabite : son livre raconte son passage de Moab à Bethléhem, aux champs de Boaz.',
    ],
    links: [wiki('Moab', 'Moab')],
    map: [35.3, 30.9, 36, 31.8],
    points: ['moab'],
  },
  joppa: {
    name: 'Joppé',
    bym: 'Yapho',
    summary: 'Le port de la côte, où Jonas embarque pour Tarsis',
    certainty: 'Emplacement connu',
    icon: 'hugeicons:boat',
    mentions: "Aujourd'hui Jaffa, la vieille ville au sud de Tel-Aviv",
    moments: [
      ['Jonas y embarque pour Tarsis', 'jonas', 1, 3],
      ['Pierre y ressuscite Tabitha', 'actes', 9, 36],
    ],
    facts: [
      'Le seul bon port naturel près de Yeroushalaim, sur la côte ; les cèdres du temple y furent débarqués.',
      'Le vieux port et la colline de Tell Yaffa existent encore, au sud de Tel-Aviv.',
    ],
    links: [wiki('Jaffa', 'Jaffa')],
    map: [34.7, 31.98, 34.82, 32.1],
    points: ['joppa'],
  },
  tarsis: {
    name: 'Tarsis',
    summary: 'La destination de Jonas, au-delà de la mer, là où vont les navires les plus lointains',
    certainty: 'Emplacement discuté',
    icon: 'hugeicons:boat',
    mentions: 'Le mot a aussi désigné une pierre précieuse et des « navires de Tarsis »',
    moments: [["Jonas s'y enfuit", 'jonas', 1, 3]],
    facts: [
      'Le texte ne la situe pas : elle est « loin » de Joppé, et on y va par bateau.',
      "La proposition la plus citée est Tartessos, en Espagne du Sud ; d'autres parlent de la Sardaigne ou des mines d'étain de Cornouailles.",
    ],
    links: [wiki('Tarsis', 'Tarsis')],
  },
  nineve: {
    name: 'Ninive',
    summary: "La grande capitale de l'Assyrie, sur le Tigre",
    certainty: 'Emplacement connu',
    icon: 'hugeicons:castle-02',
    mentions: 'Ses collines de ruine sont aux portes de Mossoul, en Irak',
    moments: [
      ['Jonas y est envoyé', 'jonas', 1, 2],
      ['Du roi aux bêtes, la ville se repent', 'jonas', 3, 5],
    ],
    facts: [
      'Le livre la dit « de trois jours de marche » : ville ou province ? la taille exacte reste discutée.',
      "Les fouilles de Kouyunjik et de Nabî Younous ont rendu ses palais, dont la bibliothèque d'Assurbanipal.",
    ],
    links: [wiki('Ninive', 'Ninive')],
    map: [43.05, 36.28, 43.3, 36.45],
    points: ['nineve'],
  },
};

/** Nom d'un lieu dans la version lue. */
export function placeName(id: string, versionId: string): string {
  const p = PLACES[id];
  if (!p) return id;
  return versionId === 'bym' ? (p.bym ?? p.name) : p.name;
}
