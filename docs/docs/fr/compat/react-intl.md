---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrer de React Intl vers Intlayer"
description: "Apprenez comment migrer votre application React de react-intl vers Intlayer en utilisant l'adaptateur de compatibilité."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Renommage du plugin en `reactIntl()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrer de React Intl à Intlayer

L'adaptateur de compatibilité gère ICU MessageFormat et tous les composants `Formatted*` de `react-intl` (FormatJS) : vous pouvez passer votre application React à Intlayer.

## À faire

Commencez par exécuter la commande d'initialisation dans votre projet :

```bash
npx intlayer init --interactive
```

Avec Vite, ajoutez `reactIntl()` : il redirige `react-intl` vers `@intlayer/react-intl` au build. Avec un autre bundler, par exemple avec Next.js, renommez vous-même les imports et ajoutez le plugin Intlayer de votre bundler (`withIntlayer` de `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

Avec Astro, utilisez l'intégration de `astro-intlayer/compat`. Elle remplace `intlayer()` et le plugin Vite, et vos imports `react-intl` restent tels quels :

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## Ce qu'il fait sous le capot

Vous gardez votre `IntlProvider`, sans sa prop `messages` : le build extrait les clés et les messages viennent des dictionnaires Intlayer au runtime. Les imports laissés en `react-intl` gardent ses types : importez depuis `@intlayer/react-intl` pour typer les identifiants de messages.

- **ICU MessageFormat:** Intlayer utilise le resolver `resolveMessage(..., 'icu')` qui supporte complètement les pluralisations ICU, la sélection, le formatage des dates/nombres, et les rich text tags nativement.
- **Method & JSX callers:** `intl.formatMessage({ id: 'a.b' })` et `<FormattedMessage id="a.b">` sont identifiés par les plugins compilateurs Intlayer (`@intlayer/babel` / `@intlayer/swc`), convertissant les clés en pointillés plats de sorte que le premier segment se résout correctement à la clé du dictionnaire Intlayer.
- **Formatters:** `<FormattedNumber>`, `<FormattedDate>`, etc., sont relayés aux `core/formatters` natifs en utilisant `Intl`.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

Pour une mise en place pas à pas, consultez le [guide de migration react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_react-intl_to_intlayer.md).

## Questions fréquentes

<FAQ>

<Question title="Puis-je garder mes fichiers `lang/en.json` de react-intl ?">

Oui. Déclarez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) avec `format: "react-intl"`, pointant vers des fichiers comme `./src/lang/${locale}.json`. Le premier segment de chaque id devient un dictionnaire Intlayer, `home.title` se trouve donc dans le dictionnaire `home`. Quand Intlayer réécrit des traductions, le fichier conserve sa structure à plat.

</Question>

<Question title="`createIntl` fonctionne-t-il en dehors des composants React avec Intlayer ?">

Oui. `createIntl` de `@intlayer/react-intl` renvoie un `IntlShape` adossé aux dictionnaires compilés, que vous pouvez utiliser dans une route serveur ou un utilitaire. Les arguments `messages` et `cache` sont acceptés mais non utilisés.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="`formats`, `defaultRichTextElements` et `onError` s'appliquent-ils toujours ?">

Oui. Continuez à les passer à `IntlProvider` ou `createIntl`, avec `timeZone` : ils s'appliquent à chaque message et formatter. `messages` et `onWarn` sont acceptés pour la compatibilité d'API et ne font rien, puisqu'Intlayer charge les messages depuis ses propres dictionnaires. Supprimez les imports JSON qui alimentaient `messages`, pour qu'ils restent hors du bundle.

</Question>

</FAQ>
