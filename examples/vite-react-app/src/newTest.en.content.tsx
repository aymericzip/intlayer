import type { Dictionary } from 'intlayer';

const appContent = {
  key: 'newTest',
  locale: 'en',
  fill: (ctx) => `./${ctx.fileName}.${ctx.locale}.content.ts`,

  content: {
    title: 'Vite + React',
  },

  id: '6b218ee45fc16c1e8844e826',
} satisfies Dictionary;

export default appContent;
