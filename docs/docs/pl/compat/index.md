---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Adaptery zgodności Intlayer dla bibliotek i18n"
description: "Migruj istniejące rozwiązanie i18n do Intlayer bez tarcia za pomocą adapterów kompatybilności."
keywords:
  - compat
  - migracja
  - internationalization
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Adaptery kompatybilności Intlayer

Intlayer udostępnia **adaptery kompatybilności** dla najpopularniejszych bibliotek i18n, dzięki czemu możesz zmigrować dużą aplikację bez jej przepisywania.

Te pakiety adapterów ujawniają **dokładnie taki sam publiczny API** co istniejące biblioteki i18n, ale delegują całą pracę tłumaczenia do Intlayer w czasie wykonywania.

## Jak to działa

Kiedy używasz adaptera compat, nie musisz przepisywać importów aplikacji ani zmieniać sposobu korzystania z hoków i komponentów tłumaczenia. Zamiast tego, wtyczki bundlera Intlayer automatycznie aliasują istniejące importy do pakietów compat Intlayer.

Na przykład, deweloper zastępuje `import { useTranslation } from 'react-i18next'` przez `import { useTranslation } from '@intlayer/react-i18next'` (wykonane automatycznie poprzez wtyczkę bundlera), a aplikacja kontynuuje pracę z tłumaczeniami serwowanymi z słowników Intlayer. Klucze są też typowane na podstawie słowników Intlayer, gdy importujesz z pakietu `@intlayer/*`: TypeScript nie podąża za aliasem bundlera.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

## Dostępne adaptery kompatybilności

Wybierz istniejącą bibliotekę poniżej, aby zobaczyć jak bezproblemowo przeprowadzić migrację:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/compat/lingui.md)

Przewodniki krok po kroku znajdziesz w [przeglądzie migracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration.md).

## Często Zadawane Pytania

<FAQ>

<Question title="Czy adaptery zgodności Intlayer działają tylko z Vite?">

Nie. `next-intl` i `next-i18next` mają plugin Next.js, `@nuxtjs/i18n` zastępuje moduł Nuxt, a `ngx-translate` ma plugin esbuild dla Angular CLI obok pluginu Vite. W pozostałych przypadkach możesz zmienić importy na pakiet `@intlayer/*` i dodać plugin Intlayer dla swojego bundlera, jak opisują [przewodniki migracji](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration.md). W Astro `astro-intlayer/compat` eksportuje jedną integrację na adapter.

</Question>

<Question title="Czym różni się adapter zgodności od pełnej migracji na Intlayer?">

Adapter zgodności zachowuje obecne wywołania, takie jak `t()` czy `<FormattedMessage>`, i obsługuje je ze słowników Intlayer. Pełna migracja zastępuje je wywołaniami `useIntlayer` i przenosi treść do plików `.content.ts` obok komponentów. Możesz zacząć od adaptera i konwertować po jednym komponencie.

</Question>

<Question title="Czy muszę konwertować pliki tłumaczeń JSON, aby użyć adaptera zgodności?">

Nie. [Reguła treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) wskazuje Intlayer na istniejące pliki komunikatów i deklaruje ich `format`: `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui` lub `po`. Intlayer kompiluje je do słowników w czasie budowania, więc tłumacze mogą dalej pracować na tych samych plikach.

</Question>

</FAQ>
