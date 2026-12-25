---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

Avec Vite, ajoutez `reactIntlVitePlugin()` : il redirige `react-intl` vers `@intlayer/react-intl` au build. Avec un autre bundler, par exemple avec Next.js, renommez vous-même les imports et ajoutez le plugin Intlayer de votre bundler (`withIntlayer` de `next-intlayer/server`).

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import reactIntlVitePlugin from "@intlayer/react-intl/plugin";

export default defineConfig({
  plugins: [react(), reactIntlVitePlugin()],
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
