---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

## Ce qu'il fait sous le capot

Lingui utilise des macros (comme `` t`Hello ${name}` `` et `<Trans>`) qui sont compilées en appels runtime comme `i18n._(id, values)`.

Sous le capot :

- **Macros :** Elles se compilent comme avant, votre code source ne change donc pas.
- **Runtime translation :** L'alias `i18n._()` lit les dictionnaires Intlayer, construits à partir de vos catalogues par une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md). Utilisez des IDs de message explicites : les IDs générés à partir du texte source ne sont pas résolus dans les catalogues.
- **Capacités ICU :** Le parser ICU d'Intlayer gère le pluriel, la sélection et les autres variantes ICU, avec le même rendu.

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

Pour une mise en place pas à pas, consultez le [guide de migration Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_lingui_to_intlayer.md).
