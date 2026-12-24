---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Démarrer avec Intlayer : l'i18n pour tout framework"
description: "Traduisez une application Next.js, React, Vue, Svelte, Angular, Astro ou un backend Node.js avec Intlayer. Voyez à quoi ressemble le code, puis ouvrez le guide de votre framework."
keywords:
  - Introduction
  - Commencer
  - Intlayer
  - Application
  - Packages
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Démarrer avec Intlayer : l'i18n pour tout framework

Intlayer est une bibliothèque d'internationalisation (i18n) open source pour les applications JavaScript et TypeScript. Vous déclarez le texte d'un composant dans un fichier à côté de lui, dans toutes les langues, et vous le lisez avec un seul hook.

## Exemple d'utilisation

![Un dossier Home qui contient le composant Home.tsx et son fichier de contenu home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

Déclarez le texte du composant :

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo"
      }
    }
  }
}
```

Puis lisez-le avec `useIntlayer` :

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Au build, Intlayer compile les fichiers de contenu en dictionnaires typés : votre éditeur autocomplète donc chaque champ. Les détails sont dans [comment fonctionne Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/how_works_intlayer.md).

## Choisissez votre framework

Chaque guide va de l'installation à une application multilingue fonctionnelle.

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_tanstack+solid.md)

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_astro_lit.md)

### Autres setups front-end

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_storybook.md)

### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_elysia.md)

## Pourquoi Intlayer plutôt que des alternatives ?

Avec un catalogue JSON central, une page télécharge souvent le texte d'autres pages et d'autres langues. Intlayer compile le contenu par composant : une page reçoit le texte des composants qu'elle utilise, et les [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md) le limitent à la langue courante. Vous pouvez aussi déplacer ou supprimer le dossier d'une feature avec son texte, et un agent IA trouve les deux au même endroit.

![Taille de la bibliothèque sur Next.js, en gzip : 5,2 Kio pour next-intlayer, 12,2 pour lingui, 13,2 pour next-intl et 21,3 pour next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

Consultez le [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md) pour les autres frameworks, et [pourquoi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md) pour une comparaison fonctionnalité par fonctionnalité.

## Caractéristiques principales

| Vous voulez                                                                 | Utilisez                                                                                                                                                                                      |
| :-------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Laisser les traducteurs modifier le texte directement dans l'application    | [Éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)                                                                                     |
| Changer du contenu sans redéployer                                          | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)                                                                                           |
| Traduire le contenu manquant avec le LLM de votre choix                     | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md)                                                                                              |
| Trouver les traductions manquantes, en local ou en CI                       | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/testing.md)                                                                                               |
| Extraire le texte de composants existants                                   | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) |
| Garder l'API de `i18next`, `next-intl` ou `vue-i18n`                        | [Adaptateurs compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)                                                                                           |
| Aller au fichier de contenu et prévisualiser les traductions dans votre IDE | [Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)          |
| Donner à votre agent IA la doc et les commandes                             | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)             |
| Repérer le texte en dur                                                     | [Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/eslint.md)                                                                                                      |
| Configurer les locales et le routing, chercher une commande                 | [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)            |

| Éditeur visuel                                                                                                                                                                                                                  | `npx intlayer fill`                                                                                                                                                         |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Éditeur visuel : un texte sélectionné dans l'application, avec ses valeurs en anglais, français et espagnol dans un panneau latéral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![La commande npx intlayer fill qui traduit un titre en anglais, français et espagnol](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## Types de contenu

Un champ d'un [fichier de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md) peut contenir plus qu'une traduction :

- [Commencer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)
- [Traduction](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/translation.md)
- [Pluriel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md)
- [Sélection (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/select.md)
- [Énumération](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/enumeration.md)
- [Condition](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/condition.md)
- [Genre](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/gender.md)
- [Insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/insertion.md)
- [Intégrations de fichiers](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/file.md)
- [Imbrication](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/html.md)
- [Récupération par Fonction](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/function_fetching.md)
- [Validation par schéma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/schema.md)

## Contribution & Retours

Une erreur ou un guide manquant ? Ouvrez une issue ou une pull request sur [GitHub](https://github.com/aymericzip/intlayer).

## Questions fréquentes

<FAQ>

<Question title="Quel poids l'i18n ajoute-t-elle à la taille de mon bundle ?">

Sur Next.js, la bibliothèque pèse 5,2 Ko en gzip, contre 13,2 Ko pour `next-intl` et 21,3 Ko pour `next-i18next` ([benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md)). Le reste, c'est votre texte : chargez une langue à la fois avec les [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md), et retirez les champs inutilisés avec l'option `purge` ([optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)).

</Question>
<Question title="Puis-je migrer depuis `i18next`, `next-intl` ou `react-i18next` sans réécrire mes composants ?">

Oui. Les [adaptateurs compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md) exposent la même API que `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` et `Lingui`, mais lisent les dictionnaires Intlayer. Vos composants restent tels quels. Pour passer progressivement à `useIntlayer`, suivez les [guides de migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration.md).

</Question>
<Question title="Puis-je conserver mes fichiers de traduction JSON existants ?">

Oui. Pointez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) vers vos fichiers JSON ou gettext PO, et Intlayer les lit et les écrit sur place. En v9, utilisez les plugins [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md) et [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md). Les fichiers `.content` peuvent aussi être séparés [par langue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md).

</Question>
<Question title="Dois-je déplacer mon contenu clé par clé ?">

Non. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md) extrait le texte de vos composants et écrit un fichier `.content` à côté de chacun. Le [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) fait la même chose à chaque build. Le texte qui n'existe qu'au runtime, comme les messages d'une API, doit toujours être déclaré.

</Question>
<Question title="Quelles sont les différentes solutions pour internationaliser une application JavaScript ?">

| Approche              | Bibliothèques                                                           | Compromis                                                                                                                        |
| :-------------------- | :---------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------- |
| Catalogues au runtime | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | Matures, mais non typées par défaut et chargées par namespace entier                                                             |
| Messages compilés     | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | Bundles plus légers et un peu de typage, mais les catalogues restent centralisés. `next-intl` a besoin de son étape d'extraction |
| Contenu par composant | `Intlayer`                                                              | Le typage, le tree shaking et les outils d'édition reposent sur les mêmes fichiers de contenu                                    |

Voir [pourquoi Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/interest_of_intlayer.md) pour la comparaison détaillée.

</Question>
<Question title="Comment traduire mon application automatiquement avec l'IA ?">

Lancez [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/fill.md). La commande traduit le contenu manquant avec votre propre fournisseur d'IA et votre clé API. En [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md), ajoutez `--git-diff` pour ne traduire que ce qui a changé sur la branche.

</Question>
<Question title="Comment trouver les traductions manquantes ?">

Lancez `npx intlayer test`. La commande échoue quand une langue est incomplète, votre CI peut donc bloquer le merge. Voir [tester votre contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/testing.md).

</Question>
<Question title="Dois-je mettre la locale dans l'URL ?">

Non. `routing.mode` accepte `"prefix-no-default"` (par défaut : `/about` et `/fr/about`), `"prefix-all"`, `"no-prefix"` et `"search-params"`. Chaque langue peut aussi avoir [son propre domaine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/custom_domains.md). Dans tous les cas, `getMultilingualUrls` construit les liens `hreflang`. Voir la [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

</Question>
<Question title="Comment les traducteurs et les éditeurs de contenu peuvent-ils travailler sans toucher au code ?">

Dans l'[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md), ils cliquent sur un texte de l'application en cours d'exécution, et la modification est écrite dans vos fichiers de contenu. Dans [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md), le contenu est géré hors du code, et [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md) met à jour l'application sans déploiement.

</Question>
<Question title="Intlayer est-il gratuit et open source ?">

Oui, sous licence Apache 2.0, projets commerciaux inclus. Cela couvre la bibliothèque, la CLI, le compilateur et l'éditeur visuel. La version hébergée d'Intlayer Studio est un service payant optionnel, et vous pouvez [l'héberger vous-même](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md).

</Question>

</FAQ>
