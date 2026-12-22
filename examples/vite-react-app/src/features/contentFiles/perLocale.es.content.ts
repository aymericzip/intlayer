import type { Dictionary } from 'intlayer';

/** `es` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocaleEsContent = {
  key: 'per-locale-demo',
  locale: 'es',

  content: {
    title: 'Contenido declarado en un archivo por idioma',
    description:
      'Cada traductor tiene su archivo. Intlayer fusiona los archivos de la clave per-locale-demo en un solo diccionario.',
  },
} satisfies Dictionary;

export default perLocaleEsContent;
