---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl : adaptateur de compatibilité pour next-intl"
description: "Conservez votre code next-intl et servez-le avec Intlayer : installez @intlayer/next-intl, redirigez les imports et découvrez ce que l'adaptateur change en coulisses."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Renommage du plugin en `createNextIntl()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl : adaptateur de compatibilité pour next-intl

Pour un tutoriel complet et détaillé étape par étape, consultez notre [Guide de migration next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-intl_to_intlayer.md).

- [Guide de migration next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-intl_to_intlayer.md)

Passer de `next-intl` à Intlayer conserve le routage et la syntaxe de votre application.

## Ce qu'il faut faire

Exécutez la commande suivante dans votre repository :

```bash
npx intlayer init --interactive
```

Cela créera un fichier `intlayer.config.ts`. Dans votre `next.config.ts`, utilisez le wrapper du plugin pour injecter de manière transparente les aliases `next-intl` vers `@intlayer/next-intl`.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## Ce qu'il fait sous le capot

Le wrapper bundler redirige `next-intl`, `/server`, `/routing`, `/navigation` et `/middleware` vers `@intlayer/next-intl` : `Link`, `redirect` et `usePathname` viennent donc aussi de l'adaptateur. Les imports laissés en `next-intl` gardent ses types : renommez-les en `@intlayer/next-intl` pour typer les clés d'après vos dictionnaires.

- **ICU runtime :** Les pluriels (`=0`, `one`, `other`), select/selectordinal, `#` et les arguments formatés (`{ts, date, long}`) fonctionnent : la règle de contenu les convertit au build et l'adaptateur les évalue.
- **`useTranslations()` & `getTranslations()` :** Sans namespace, le premier segment de la clé désigne le dictionnaire. Un namespace imbriqué (`about.counter`) se divise en un dictionnaire et un préfixe de clé.
- **Rich formatting :** `t.rich()` renvoie des nœuds React et `t.markup()` une chaîne, à partir d'un balisage `<tag>chunks</tag>`.
- **`useFormatter` :** `relativeTime`, `list`, `dateTimeRange` et les autres formatters utilisent `Intl` natif. Les formats nommés sont lus dans les `formats` passés à `createFormatter`, pas dans votre configuration next-intl.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## Questions fréquentes

<FAQ>

<Question title="Le middleware next-intl fonctionne-t-il encore avec Intlayer ?">

Oui. `createMiddleware` de l'adaptateur exécute le proxy d'Intlayer et écrit aussi le cookie `NEXT_LOCALE`. L'argument `routing` est accepté mais ignoré : les locales, la locale par défaut et le mode d'URL viennent de `intlayer.config.ts`, déclarez-les donc à cet endroit. Si vous définissez votre propre `routing.storage`, il remplace la valeur `NEXT_LOCALE` par défaut du plugin.

</Question>

<Question title="Puis-je garder mes fichiers `messages/en.json` de next-intl ?">

Oui. Déclarez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) avec `format: "next-intl"`, qui analyse les placeholders ICU comme `{count, plural, one {# item} other {# items}}`. Avec un fichier par locale, chaque clé de premier niveau est un namespace.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="Pourquoi mes clés `useTranslations` ne sont-elles pas typées après la migration depuis next-intl ?">

Le plugin n'aliase `next-intl` vers `@intlayer/next-intl` qu'au build, et TypeScript ne suit pas les alias du bundler. Un fichier qui importe encore depuis `next-intl` garde les types d'origine. Remplacez l'import par `@intlayer/next-intl` (ou `@intlayer/next-intl/server`) pour vérifier les namespaces et les clés par rapport à vos dictionnaires Intlayer.

</Question>

</FAQ>
