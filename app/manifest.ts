import type { MetadataRoute } from 'next';

/**
 * Manifeste web : nom et icône quand on ajoute le site à l'écran d'accueil (Android, et iOS 17+
 * qui le lit aussi). `display: 'browser'` garde l'ouverture dans le navigateur, comme avant : le
 * plein écran d'app demanderait que la barre du haut évite l'encoche.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ShemaBible',
    short_name: 'ShemaBible',
    description: 'Lecteur de la Bible de Yéhoshoua Ha Mashiah',
    start_url: '/',
    display: 'browser',
    background_color: '#141312',
    theme_color: '#141312',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
