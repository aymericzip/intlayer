---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Como personalizar a lista de idiomas?
description: "Personalize a lista de locales suportados pelo Intlayer no intlayer.config.ts, incluindo variantes regionais e o locale padrão."
keywords:
  - idiomas
  - lista
  - intlayer
  - configuração
  - availableLocales
  - defaultLocale
  - useLocale
  - hook
  - idioma
  - lista
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# É possível bloquear um tipo de idioma, como o inglês? Estou adicionando inglês nos meus dicionários, mas ainda não quero que o inglês esteja disponível no site

Sim. Deixe o inglês fora de `internationalization.locales`: só as localidades listadas ficam disponíveis no site. Com o `strictMode` padrão (`inclusive`), você pode manter as traduções `en` nos seus arquivos de conteúdo.

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

ou

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const allLocales = [Locales.FRENCH, Locales.SPANISH, Locales.ENGLISH];

const config: IntlayerConfig = {
  internationalization: {
    locales: allLocales.filter((locale) => locale !== Locales.ENGLISH),
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

Quando o inglês estiver pronto, adicione `Locales.ENGLISH` de volta a `locales`.

O hook `useLocale` retorna essas localidades configuradas como `availableLocales`:

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
