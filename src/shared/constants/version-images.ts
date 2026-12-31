/**
 * Images des Bibles (une par version) affichées dans le choix de la version (spec 57). Un fichier
 * par version dans `public/versions/`, nommé `{id}.webp` (`bym.webp`, `lsg.webp`…), déclaré ici.
 * Une version absente de la liste affiche un rectangle gris de la même taille, sans requête réseau.
 */
const VERSIONS_WITH_IMAGE: ReadonlySet<string> = new Set<string>([
  'bym',
  'lsg',
  'darby',
]);

/** Chemin de l'image de la version, ou `null` si elle n'en a pas encore. */
export function getVersionImage(versionId: string): string | null {
  return VERSIONS_WITH_IMAGE.has(versionId) ? `/versions/${versionId}.webp` : null;
}
