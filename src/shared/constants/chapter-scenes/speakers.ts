/**
 * Personnages qui parlent (spec 53). `usual` : nom usuel, pour la Segond et la Darby ; `bym` : nom
 * de la Bible de Yéhoshoua ha Mashiah quand il diffère. Quand le texte ne dit pas qui parle, le nom
 * reste ouvert (« Des gens »).
 */
export interface SpeakerName {
  usual: string;
  bym?: string;
}

export const SPEAKERS: Record<string, SpeakerName> = {
  jesus: { usual: 'Jésus', bym: 'Yéhoshoua' },
  'jean-baptiste': { usual: 'Jean-Baptiste', bym: 'Yohanan le baptiseur' },
  esaie: { usual: 'Ésaïe', bym: 'Les prophètes' },
  // Luc 3:4 : la BYM nomme le prophète (en Marc 1:2, elle dit « les prophètes »).
  'esaie-nomme': { usual: 'Ésaïe', bym: 'Yesha`yah' },
  ecriture: { usual: "L'Écriture" },
  // Ancien Testament (Aggée, spec 53) : YHWH est le locuteur explicité des « déclarations ».
  yhwh: { usual: "L'Éternel", bym: 'YHWH' },
  aggee: { usual: 'Aggée', bym: 'Chaggay' },
  peuple: { usual: 'Le peuple' },
  pretres: { usual: 'Les sacrificateurs', bym: 'Les prêtres' },
  // Livre de Ruth (spec 53).
  ruth: { usual: 'Ruth', bym: 'Routh' },
  noemi: { usual: 'Naomi' },
  orpa: { usual: 'Orpa', bym: 'Orpah' },
  booz: { usual: 'Boaz' },
  moissonneurs: { usual: 'Les moissonneurs' },
  surveillant: { usual: 'Le surveillant des moissonneurs', bym: 'Le serviteur des moissonneurs' },
  racheteur: { usual: 'Le proche parent', bym: 'Le racheteur' },
  anciens: { usual: 'Les anciens' },
  voisines: { usual: 'Les voisines' },
  // Livre de Jonas (spec 53).
  jonas: { usual: 'Jonas', bym: 'Yonah' },
  mariniers: { usual: 'Les mariniers' },
  'chef-marins': { usual: 'Le pilote', bym: 'Le chef des marins' },
  'roi-ninive': { usual: 'Le roi de Ninive' },
  // Évangile de Luc (spec 53).
  ange: { usual: "L'ange" },
  mari: { usual: 'Marie', bym: 'Myriam' },
  elisabeth: { usual: 'Élisabeth', bym: 'Éliysheba' },
  zacharie: { usual: 'Zacharie', bym: 'Zekaryah' },
  bergers: { usual: 'Les bergers' },
  'armee-celeste': { usual: "L'armée céleste" },
  simeon: { usual: 'Siméon', bym: "Shim'ôn" },
  diable: { usual: 'Le diable' },
  publicains: { usual: 'Les publicains' },
  publicain: { usual: 'Le publicain' },
  pharisien: { usual: 'Le pharisien' },
  marthe: { usual: 'Marthe', bym: 'Martha' },
  'docteur-loi': { usual: "L'homme de la loi", bym: 'Le docteur de la torah' },
  // Paraboles de Luc (13-16).
  proprietaire: { usual: 'Le propriétaire' },
  vigneron: { usual: 'Le vigneron' },
  'chef-synagogue': { usual: 'Le chef de la synagogue' },
  esclave: { usual: "L'esclave" },
  'fils-cadet': { usual: 'Le fils cadet' },
  'fils-aine': { usual: 'Le fils aîné' },
  pere: { usual: 'Le père' },
  gestionnaire: { usual: "L'économe", bym: 'Le gestionnaire' },
  debiteur: { usual: 'Un débiteur' },
  riche: { usual: 'Le riche' },
  maitre: { usual: 'Le maître' },
  abraham: { usual: 'Abraham' },
  // Luc 17-20 : la veuve et le juge, le chef, l'aveugle de Yeriho, Zakkay, le noble.
  veuve: { usual: 'La veuve' },
  'juge-inique': { usual: 'Le juge injuste', bym: 'Le juge' },
  chef: { usual: 'Un chef' },
  aveugle: { usual: "L'aveugle" },
  zachee: { usual: 'Zachée', bym: 'Zakkay' },
  noble: { usual: 'Le noble' },
  concitoyens: { usual: 'Ses concitoyens' },
  vignerons: { usual: 'Les vignerons' },
  // Jean (spéc 53) : l'entourage des premiers jours et les interlocuteurs de la Source.
  andre: { usual: 'André', bym: 'Andreas' },
  philippe: { usual: 'Philippe', bym: 'Philippos' },
  nathanael: { usual: 'Nathanaël', bym: 'Netanél' },
  nicodeme: { usual: 'Nicodème', bym: 'Nikodemos' },
  samaritaine: { usual: 'La Samaritaine' },
  malade: { usual: "L'homme malade", bym: "L'homme malade" },
  juifs: { usual: 'Les Juifs' },
  'disciples-jean': { usual: 'Les disciples de Jean', bym: 'Les disciples de Yohanan' },
  ordonnateur: { usual: "L'ordonnateur du repas", bym: 'Le maître de table' },
  officier: { usual: "L'officier du roi", bym: 'Le serviteur du roi' },
  serviteurs: { usual: 'Les serviteurs', bym: 'Les esclaves' },
  // Luc 23-24 : les malfaiteurs crucifiés, Cléopas d'Emmaüs.
  malfaiteur: { usual: 'Un malfaiteur' },
  'malfaiteur-bon': { usual: "L'autre malfaiteur" },
  chleopas: { usual: 'Cléopas', bym: 'Cléopas' },
  // Luc 24:4-7 : deux hommes au tombeau (Marc n'en a qu'un, `jeune-homme`).
  'deux-hommes': { usual: 'Les deux hommes' },
  'voix-cieux': { usual: 'Une voix des cieux' },
  'voix-nuee': { usual: 'Une voix dans la nuée' },
  'esprit-impur': { usual: "L'esprit impur" },
  'esprits-impurs': { usual: 'Les esprits impurs' },
  foule: { usual: 'La foule' },
  gens: { usual: 'Des gens' },
  disciples: { usual: 'Les disciples' },
  disciple: { usual: 'Un disciple' },
  pierre: { usual: 'Pierre', bym: 'Petros' },
  'simon-compagnons': { usual: 'Simon et ses compagnons', bym: "Shim'ôn et ses compagnons" },
  jean: { usual: 'Jean', bym: 'Yohanan' },
  'jacques-jean': { usual: 'Jacques et Jean', bym: 'Yaacov et Yohanan' },
  'quatre-disciples': {
    usual: 'Pierre, Jacques, Jean et André',
    bym: 'Petros, Yaacov, Yohanan et Andreas',
  },
  judas: { usual: 'Judas', bym: 'Yéhouda' },
  lepreux: { usual: 'Un lépreux' },
  scribes: { usual: 'Les scribes' },
  scribe: { usual: 'Un scribe' },
  pharisiens: { usual: 'Les pharisiens' },
  'pharisiens-herodiens': { usual: 'Des pharisiens et hérodiens' },
  sadduceens: { usual: 'Les sadducéens' },
  chefs: { usual: 'Les chefs religieux' },
  'grand-pretre': { usual: 'Le souverain sacrificateur', bym: 'Le grand-prêtre' },
  proches: { usual: 'Les proches de Jésus', bym: 'Les proches de Yéhoshoua' },
  jairus: { usual: 'Jaïrus', bym: 'Yaïr' },
  'gens-jairus': { usual: 'Des gens de chez Jaïrus', bym: 'Des gens de chez Yaïr' },
  'femme-malade': { usual: 'La femme malade' },
  nazareth: { usual: 'Les gens de Nazareth' },
  herode: { usual: 'Hérode' },
  'fille-herodias': { usual: "La fille d'Hérodias" },
  herodias: { usual: 'Hérodias' },
  'syro-phenicienne': { usual: 'La femme syro-phénicienne' },
  'aveugle-bethsaida': { usual: "L'aveugle de Bethsaïda" },
  'pere-enfant': { usual: "Le père de l'enfant" },
  'homme-riche': { usual: "L'homme riche" },
  bartimee: { usual: 'Bartimée', bym: 'Bartimaios' },
  temoins: { usual: 'De faux témoins' },
  servante: { usual: 'Une servante' },
  pilate: { usual: 'Pilate' },
  soldats: { usual: 'Les soldats' },
  passants: { usual: 'Les passants' },
  centenier: { usual: 'Le centenier' },
  femmes: { usual: 'Les femmes' },
  'jeune-homme': { usual: 'Le jeune homme en blanc' },
};

/** Nom d'un personnage dans la version lue. */
export function speakerName(id: string, versionId: string): string {
  const s = SPEAKERS[id];
  if (!s) return id;
  return versionId === 'bym' ? (s.bym ?? s.usual) : s.usual;
}
