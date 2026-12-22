import type { Dictionary } from 'intlayer';

/** `fr` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleFrContent = {
  key: 'per-locale-demo',
  locale: 'fr',

  content: {
    title: 'Du contenu déclaré dans un fichier par langue',
    description:
      'Chaque traducteur possède son fichier. Intlayer fusionne les fichiers de la clé per-locale-demo en un seul dictionnaire.',
  },
} satisfies Dictionary;

export default perLocaleFrContent;
