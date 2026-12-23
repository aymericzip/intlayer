import type { Dictionary } from 'intlayer';

/** `pt` part of the `per-locale-demo` dictionary: plain strings, no t(). */
const perLocalePtContent = {
  key: 'per-locale-demo',
  locale: 'pt',

  content: {
    title: 'Conteúdo declarado em um arquivo por idioma',
    description:
      'Cada tradutor cuida do próprio arquivo. O Intlayer junta os arquivos da chave per-locale-demo em um único dicionário.',
  },
} satisfies Dictionary;

export default perLocalePtContent;
