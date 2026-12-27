---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init : installer Intlayer dans votre projet"
description: "Lancez intlayer init pour ajouter Intlayer à un projet existant : la commande détecte votre framework ou votre bibliothèque i18n actuelle, installe les packages, écrit la configuration et branche votre bundler."
keywords:
  - Initialiser
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci génère les pipelines GitLab CI, Bitbucket Pipelines et Codeberg"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Écrire des règles de contenu à la place de `compiler.output` et des plugins sync"
  - version: 9.12.1
    date: 2026-12-18
    changes: "Ajout de la commande init editor. Ajout de la commande init database. Ajout de init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Documentation de la configuration des frameworks, de la détection des bibliothèques i18n, des questions interactives et de init repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init enregistre aussi les plugins lint / Prettier ; ajout de init ai ; fichiers .content ignorés dans les routes TanStack"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init installe uniquement les paquets et configure le framework ; ajout d'une sous-commande par étape ; --interactive échoue sans terminal"
  - version: 9.5.6
    date: 2026-09-21
    changes: "Ajout de la sous-commande init infra"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Ajout de l'option --no-gitignore"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Ajout de la commande init"
author: aymericzip
---

# Initialiser Intlayer

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init` ajoute Intlayer à un projet existant. La commande détecte votre framework, votre gestionnaire de paquets et la bibliothèque i18n que vous utilisez déjà, puis installe les packages et écrit la configuration pour vous. Une fois terminée, suivez le guide de votre framework pour déclarer votre contenu.

Tout le reste (traduction par IA, workflows de CI, skills pour agents, serveur MCP, outils d'éditeur, Studio, éditeur visuel, analytics, base de données, infrastructure) est optionnel : choisissez-le dans la [checklist de `--interactive`](#mode-interactif), ou lancez sa [sous-commande dédiée](#configurer-une-etape-a-la-fois).

## Table des matières

<TOC/>

## Ce que fait la commande

Lancée à la racine du projet, `intlayer init` :

1. **Installe les packages** de votre stack (par ex. `intlayer`, `react-intlayer`, `vite-intlayer`) et met à jour les packages Intlayer obsolètes.
2. **Crée le fichier de configuration** : `intlayer.config.ts`, ou `intlayer.config.mjs` dans un projet JavaScript. Un fichier de configuration existant n'est jamais écrasé.
3. **Configure TypeScript** : ajoute les types Intlayer (`.intlayer/**/*.ts`) à chaque `tsconfig.json`.
4. **Met à jour `.gitignore`** : ajoute le dossier généré `.intlayer` à un fichier existant (à désactiver avec `--no-gitignore`).
5. **Branche votre framework**, voir le [tableau ci-dessous](#configuration-du-framework).
6. **Enregistre les plugins de lint et de formatage** : si le projet utilise ESLint (9+) ou oxlint, ou formate avec Prettier, la commande installe `eslint-plugin-intlayer` / `prettier-plugin-intlayer` et les ajoute à votre configuration. Si elle ne peut pas modifier une configuration sans risque, elle affiche le snippet à coller.

La configuration générée ne déclare que l'anglais, ou les locales des fichiers de messages JSON trouvés. Ajoutez les vôtres dans `internationalization.locales` ([référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)).

### Configuration du framework

| Framework                                                                              | Ce que `init` modifie                                                                                                                                                                             |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                                     | Enveloppe `next.config.ts` avec `withIntlayer()`, crée `proxy.ts` (`middleware.ts` avant Next.js 16), déplace vos pages sous `app/[locale]` et enveloppe le layout racine avec `IntlayerProvider` |
| Next.js Pages Router                                                                   | Enveloppe `next.config.ts` avec `withIntlayer()`                                                                                                                                                  |
| TanStack Start (React)                                                                 | Ajoute `intlayer()` à `vite.config.ts`, ignore les fichiers `.content` dans `routes/`, déplace vos routes sous `{-$locale}` et enveloppe le document racine avec `IntlayerProvider`               |
| Applications Vite (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Ajoute le plugin `intlayer()` à `vite.config.ts`, et ignore les fichiers `.content` dans `routes/` avec TanStack Router                                                                           |
| Nuxt                                                                                   | Ajoute le module `nuxt-intlayer` à `nuxt.config.ts`                                                                                                                                               |
| Astro                                                                                  | Ajoute l'intégration `intlayer()` à `astro.config.mjs`                                                                                                                                            |
| React Native / Expo                                                                    | Ajoute le plugin Metro d'Intlayer à `metro.config.js`, ou crée le fichier                                                                                                                         |
| Express, Fastify, Hono, Elysia, NestJS (sur Express)                                   | Enregistre le middleware Intlayer dans le fichier d'entrée de votre serveur                                                                                                                       |

- Les pages et les routes ne passent sous un segment de locale que si la locale fait partie de l'URL ([routing](#options) `prefix-no-default` ou `prefix-all`).
- Le code qui ne peut pas être transformé sans risque reste intact : la commande affiche ce qu'il faut ajouter à la main.
- `--no-framework-setup` ignore la configuration du projet : fichier de config, `tsconfig.json`, `.gitignore` et fichiers du framework.

### Migrer depuis une autre bibliothèque i18n

Si le projet utilise déjà une bibliothèque i18n (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), `init` branche plutôt Intlayer derrière elle :

- installe l'adaptateur de compatibilité `@intlayer/*` correspondant
- déplace la bibliothèque d'origine dans les `devDependencies`, car l'adaptateur prend sa place dans le bundle
- crée `intlayer.config.ts` avec les locales trouvées et une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) pointant vers vos fichiers de messages, par exemple `{ format: 'next-intl' }`
- ajoute le plugin de l'adaptateur à `vite.config.ts`, `astro.config.mjs`, `next.config.ts` ou `nuxt.config.ts`
- laisse vos routes, providers et layouts intacts

Vos appels de traduction continuent de fonctionner tels quels. Consultez le [guide de migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration.md) de chaque bibliothèque.

## Mode interactif

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) vous laisse choisir ce qu'il faut configurer :

1. **Une checklist des étapes de configuration**, toutes présélectionnées sauf la GitHub App, l'extension Chrome, l'éditeur visuel, les analytics, la base de données et l'infrastructure (lint et Prettier seulement si le projet les utilise déjà) :
   - **Codebase** : packages, configuration du projet, traduction par IA, pipelines CI, GitHub App
   - **DevTools** : extension VS Code, règles de lint, plugin Prettier, extension Chrome
   - **Assistant de code** : skills IA, serveur MCP, LSP de l'éditeur
   - **Studio** : connexion à Studio, éditeur visuel local, analytics, base de données, dépôt git, infrastructure (application de bureau ou auto-hébergement)
2. **Le routing par locale** des applications web, comme avec `--routing`.
3. **La façon dont vous déclarez votre contenu**, comme avec `--content` : l'organisation, son format et, pour les catalogues JSON, la syntaxe des messages.

Les questions sur le routing et le contenu sont ignorées quand une bibliothèque i18n existante est détectée, car elle garde son propre routing et ses catalogues.

`--interactive` nécessite un terminal. Sans terminal (agent IA, job de CI), la commande échoue et liste les [sous-commandes](#configurer-une-etape-a-la-fois) à lancer à la place.

## Options

- `--project-root [projectRoot]`: la racine du projet. Par défaut, le dossier le plus proche qui contient un `package.json`, en partant du répertoire courant.
- `-i, --interactive`: choisir les étapes de configuration dans une checklist, voir [Mode interactif](#mode-interactif).
- `--routing <routing>`: comment la locale apparaît dans vos URL :
  - `prefix-no-default` (par défaut): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, la locale vient d'un cookie ou d'un header
  - `search-params`: `/about?locale=fr`
  - `none`: ni proxy ni segment de locale, vous gérez la locale vous-même
- `--content <layout>`: comment vous déclarez votre contenu :
  - `multilingual` : `{fileName}.content.{ts,json}` à côté du composant, toutes les locales dans un seul fichier (par défaut pour `ts`, une règle de contenu pour `json`)
  - `per-locale` : `{fileName}.{locale}.content.{ts,json}` à côté du composant (ajoute une règle de contenu)
  - `centralized` : un fichier `/locales/{locale}.{json,po}` par locale (ajoute une règle de contenu)
  - `namespaces` : fichiers `/locales/{locale}/{namespace}.{json,po}` (ajoute une règle de contenu)
- `--content-format <format>`: avec `--content`. `ts` ou `json` pour `multilingual` / `per-locale`, `json` ou `po` pour `centralized` / `namespaces`. Par défaut, le premier.
- `--message-format <format>` : avec `--content centralized` ou `namespaces` en JSON. La syntaxe de messages des fichiers, écrite dans le `format` de la règle : `icu` (par défaut), `i18next`, `vue-i18n` ou `intlayer`.
- `--no-gitignore`: ne pas ajouter `.intlayer` au `.gitignore`.
- `--no-framework-setup`: ignorer la configuration du projet.
- `--no-eslint`: ne pas activer les règles de lint Intlayer.
- `--no-prettier`: ne pas ajouter le plugin Prettier d'Intlayer.
- `--no-github-actions`: avec `--interactive`, ne jamais générer les pipelines CI, même s'ils sont sélectionnés.

## Configurer une étape à la fois

Chaque étape de la checklist `--interactive` a sa propre sous-commande. Elles ne posent aucune question quand leurs valeurs sont passées en flags, vous pouvez donc les lancer depuis un agent IA ou un job de CI (`studio` et `repository` attendent tout de même votre navigateur).

| Commande                                                                       | Ce qu'elle configure                                                                                                                                                                                         |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `intlayer init packages`                                                       | Installe les packages Intlayer manquants et met à jour ceux qui sont obsolètes                                                                                                                               |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | Fichier de configuration, TypeScript, `.gitignore` et la [configuration du framework](#configuration-du-framework)                                                                                           |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Installe le SDK du fournisseur d'IA, liste ses modèles et enregistre la clé d'API dans `.env`                                                                                                                |
| `intlayer init ci [--provider <provider>]`                                     | Les pipelines `fill` et `test`, pour `github`, `gitlab`, `bitbucket` ou `codeberg`. Par défaut, l'hébergeur de votre remote `origin`                                                                         |
| `intlayer init github-app`                                                     | Ouvre la page d'installation de la [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/github_app.md), qui ajoute les mêmes pipelines dans une pull request. Dépôts GitHub uniquement |
| `intlayer init vscode-extension`                                               | Recommande l'extension Intlayer dans `.vscode/extensions.json`                                                                                                                                               |
| `intlayer init lsp`                                                            | Le serveur de langage Intlayer dans `.vscode/settings.json`                                                                                                                                                  |
| `intlayer init eslint`                                                         | Les règles de lint Intlayer (ESLint / oxlint), si le projet a déjà un linter                                                                                                                                 |
| `intlayer init prettier`                                                       | Le plugin Prettier d'Intlayer, si le projet formate déjà avec Prettier                                                                                                                                       |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | La documentation d'Intlayer sous forme de skills pour agents IA                                                                                                                                              |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Le serveur MCP d'Intlayer                                                                                                                                                                                    |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Ouvre la page du store de l'extension de navigateur Intlayer                                                                                                                                                 |
| `intlayer init studio`                                                         | Vous connecte à Intlayer Studio via votre navigateur et enregistre les identifiants dans `.env`                                                                                                              |
| `intlayer init editor`                                                         | Installe `intlayer-editor` en dépendance de développement et active l'éditeur dans votre configuration                                                                                                       |
| `intlayer init analytics`                                                      | Installe `@intlayer/analytics` pour suivre le contenu affiché et lancer des tests A/B dessus                                                                                                                 |
| `intlayer init database`                                                       | Installe `@intlayer/db` et `zod` pour stocker les données de l'application dans des tables multilingues                                                                                                      |
| `intlayer init repository`                                                     | Connecte votre dépôt git au projet de Studio et définit ses paramètres de build, via votre navigateur                                                                                                        |
| `intlayer init infra --mode <desktop/docker/compose>`                          | L'application de bureau ou une stack auto-hébergée                                                                                                                                                           |

### Depuis un agent IA ou un job de CI

Le shell d'un agent IA n'a pas de terminal, il ne peut donc pas répondre aux prompts. Utilisez la commande par défaut, puis les sous-commandes dont vous avez besoin :

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Sans terminal :

- `init skills` installe les skills adaptés à votre stack, sauf si `--skills` est défini (par ex. `--skills Usage Content React`).
- `init skills` et `init mcp` utilisent la plateforme IA détectée (Claude Code, Cursor, VS Code, Windsurf, …), sauf si `--platform` est défini, et échouent en listant les plateformes si aucune n'est détectée.
- `init mcp` utilise le transport `stdio`, sauf si `--transport` est défini.
- `init infra` exige `--mode`, et `init extension` affiche seulement les liens des stores, sauf si `--browser` est défini.

Le serveur MCP est toujours configuré dans le projet (pour Claude Code, dans `.mcp.json`).

## Exemples

```bash
# Préfixer chaque URL avec la locale
npx intlayer init --routing prefix-all

# Un fichier .content.ts par composant, avec toutes les locales
npx intlayer init --content multilingual --content-format ts

# Catalogues JSON centralisés écrits avec la syntaxe i18next
npx intlayer init --content centralized --message-format i18next

# Un package d'un monorepo
npx intlayer init --project-root ./apps/web

# Laisser le .gitignore tel quel
npx intlayer init --no-gitignore
```

### Configurer l'infrastructure (application de bureau ou auto-hébergement)

```bash
npx intlayer init infra
```

Demande comment faire tourner Intlayer, puis télécharge et lance l'installeur hébergé (`https://intlayer.org/install.sh`, ou `install.ps1` sous Windows) :

- **Application de bureau** : installe le dashboard natif sur votre machine, connecté à Intlayer Cloud.
- **Docker tout-en-un** : dashboard + API + MongoDB + Redis + MinIO dans un seul conteneur.
- **Docker Compose** : un conteneur par service, pour un auto-hébergement qui passe à l'échelle.

Passez le menu avec `--mode` :

```bash
npx intlayer init infra --mode compose
```

Consultez la [référence de `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/infra.md) pour les paramètres de l'installeur, et le [guide d'auto-hébergement](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md) pour ce que configure chaque mode.

## Exemple de sortie

Dans un projet Vite + React :

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## Questions fréquentes

<FAQ>

<Question title="Comment ajouter l'i18n à un projet Next.js, Vite ou Nuxt existant ?">

Lancez `npx intlayer init` à la racine du projet. La commande détecte le framework et le gestionnaire de packages, installe les packages, crée `intlayer.config.ts`, met à jour `tsconfig.json` et `.gitignore`, et branche le bundler ou le module. Ajoutez ensuite vos langues à `internationalization.locales` et déclarez votre contenu. Le code qu'elle ne peut pas modifier sans risque reste intact, avec des instructions affichées pour vous.

</Question>

<Question title="Peut-on lancer intlayer init deux fois sans risque ?">

Oui. La commande est idempotente : une seconde exécution saute ce qui est déjà en place et n'écrase jamais un fichier de configuration existant. Elle met en revanche à niveau les packages Intlayer obsolètes. Si vous voulez installer les packages sans modifier vos fichiers de config, `tsconfig.json`, `.gitignore` ou les fichiers du framework, passez `--no-framework-setup`.

</Question>

<Question title="Pourquoi intlayer init --interactive échoue-t-il en CI ou dans un agent IA ?">

La checklist `--interactive` a besoin d'un terminal pour lire vos réponses, et les jobs CI comme les shells d'agents n'en ont pas. Lancez `npx intlayer init` sans le flag, puis ajoutez les étapes voulues avec leurs sous-commandes, comme `intlayer init ci` ou `intlayer init mcp --platform Claude`. Les valeurs passées en flags ne sont jamais demandées.

</Question>

</FAQ>

## Remarques

- La commande est idempotente : vous pouvez la relancer sans risque, elle ignore ce qui est déjà configuré.
- Un fichier de configuration existant n'est jamais écrasé.
- Les fichiers `tsconfig.json` sans tableau `include` (configurations de type solution avec des références) sont ignorés.
- La commande échoue si aucun `package.json` n'est trouvé à la racine du projet.
