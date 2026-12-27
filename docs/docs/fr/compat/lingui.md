---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrer de Lingui vers Intlayer"
description: "Apprenez à migrer votre application de Lingui vers Intlayer en utilisant l'adaptateur de compatibilité."
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Ajout de la configuration Astro"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrer de Lingui à Intlayer

Passer de Lingui à Intlayer conserve votre flux de travail avec macros : les macros restent, et la compilation JSON d'Intlayer fournit les messages.

## À faire

Pour commencer, initialisez Intlayer dans votre projet :

```bash
npx intlayer init --interactive
```

Cela crée votre `intlayer.config.ts`. Conservez `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` dans votre build, exécuté _avant_ le compilateur Intlayer. Ajoutez ensuite `lingui()` de `@intlayer/lingui/plugin` à votre configuration Vite : il redirige `@lingui/core` et `@lingui/react` vers `@intlayer/lingui`.

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

Avec Astro, utilisez l'intégration de `astro-intlayer/compat`. Elle remplace `intlayer()` et le plugin Vite, et vos imports `@lingui/*` restent tels quels :

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## Ce qu'il fait sous le capot

Lingui utilise des macros (comme `` t`Hello ${name}` `` et `<Trans>`) qui sont compilées en appels runtime comme `i18n._(id, values)`.

Sous le capot :

- **Macros :** Elles se compilent comme avant, votre code source ne change donc pas.
- **Runtime translation :** L'alias `i18n._()` lit les dictionnaires Intlayer, construits à partir de vos catalogues par une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md). Utilisez des IDs de message explicites : les IDs générés à partir du texte source ne sont pas résolus dans les catalogues.
- **Capacités ICU :** Le parser ICU d'Intlayer gère le pluriel, la sélection et les autres variantes ICU, avec le même rendu.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

Pour une mise en place pas à pas, consultez le [guide de migration Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_lingui_to_intlayer.md).

## Questions fréquentes

<FAQ>

<Question title="Puis-je garder mes catalogues `.po` Lingui avec Intlayer ?">

Oui. Déclarez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) avec `format: "lingui"`. Un fichier comme `locales/en/messages.po` devient le dictionnaire `messages`, et les catalogues JSON de `@lingui/format-json` fonctionnent avec la même règle.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="`i18n.load()` fonctionne-t-il encore après le passage à `@intlayer/lingui` ?">

Oui, comme fallback. Les messages passés à `i18n.load()` ou `loadAndActivate()` sont utilisés quand un id est absent des dictionnaires compilés, qui ont la priorité. Ces catalogues restent embarqués dans votre bundle et l'adaptateur affiche un warning en développement, supprimez donc ces imports une fois que votre règle de contenu les couvre.

</Question>

<Question title="Pourquoi mon application affiche-t-elle le message source au lieu de la traduction ?">

L'id n'a pas été trouvé, l'adaptateur se rabat donc sur le `message` écrit dans votre code, puis sur l'id. La cause habituelle est un id généré à partir du texte source. Donnez à chaque message un id explicite qui correspond à votre catalogue, comme `t({ id: "hero.title", message: "Welcome" })` ou `<Trans id="hero.title">`.

</Question>

</FAQ>
