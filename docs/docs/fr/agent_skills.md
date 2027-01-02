---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "Agent Skills Intlayer pour les agents de code IA"
description: "Donnez à votre agent de code IA les skills Intlayer : des guides de mise en place pour le contenu, les métadonnées, les sitemaps et les server actions."
keywords:
  - Intlayer
  - Agent Skills
  - Agent IA
  - Internationalisation
  - Documentation
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "Init history"
author: aymericzip
---

# Agent Skills

## Configuration

### Utilisation de la CLI

`intlayer init skills` est le moyen le plus simple de configurer les Agent Skills. La commande détecte votre environnement et installe les fichiers de configuration nécessaires à vos plateformes.

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Utilisation du SDK Vercel Skill

```bash
npx skills add aymericzip/intlayer-skills
```

### Utilisation de l'extension VS Code

1. Ouvrez la palette de commandes (Ctrl+Maj+P ou Cmd+Maj+P).
2. Tapez `Intlayer: Setup AI Agent Skills`
3. Choisissez la plateforme que vous utilisez (par ex. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, etc.).
4. Choisissez les Agent Skills que vous souhaitez installer (par ex. `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Appuyez sur Entrée.

## Liste des Agent Skills

**intlayer-config**

- Apprend à l'agent les paramètres i18n de votre projet, pour configurer avec précision les locales, les modèles de routage et les stratégies de repli.

**intlayer-cli**

- Permet à l'agent de gérer seul les traductions en ligne de commande : audit des traductions manquantes, build des dictionnaires et synchronisation du contenu.

**intlayer-angular**

- Apprend à l'agent à implémenter des modèles i18n réactifs et des signaux selon les bonnes pratiques d'Angular.

**intlayer-astro**

- Couvre les traductions côté serveur et les modèles de routage localisé propres à Astro.

**intlayer-content**

- Apprend à l'agent à construire des dictionnaires riches, dynamiques et localisés avec des nœuds de contenu comme la pluralisation, les conditions et le markdown.

**intlayer-next-js**

- Couvre l'i18n dans les composants Serveur et Client de Next.js, avec optimisation SEO et routage localisé.

**intlayer-react**

- Couvre les composants et hooks i18n déclaratifs dans tout environnement basé sur React.

**intlayer-preact**

- Apprend à l'agent à écrire des composants Preact légers et localisés avec le hook `useIntlayer`.

**intlayer-solid**

- Exploite la réactivité fine de SolidJS pour un contenu localisé performant.

**intlayer-svelte**

- Apprend à l'agent à utiliser les stores Svelte et une syntaxe idiomatique pour un contenu localisé réactif et typé dans les applications Svelte et SvelteKit.

**intlayer-remote-content**

- Permet à l'agent d'intégrer et de gérer du contenu distant, dont la synchronisation en direct et la traduction à distance via Intlayer Studio.

**intlayer-usage**

- Apprend à l'agent la structure de projet et les workflows de déclaration de contenu les plus efficaces pour l'i18n.

**intlayer-vue**

- Couvre les modèles propres à Vue, dont les Composables et le support Nuxt, pour des applications web localisées.

**intlayer-compiler**

- L'agent écrit les strings traduisibles directement dans votre code : le contenu est extrait automatiquement, sans fichiers de dictionnaire manuels.

**intlayer-bundle-optimization**

- Montre à l'agent comment réduire la taille du bundle en supprimant les champs inutilisés des dictionnaires avec `build.purge`, en raccourcissant les clés avec `build.minify` et en choisissant le mode de chargement des dictionnaires avec `importMode`.

**intlayer-dynamic-dictionaries**

- Montre à l'agent comment regrouper plusieurs fichiers de contenu sous une même clé de dictionnaire et utiliser `useIntlayer` pour sélectionner un élément de collection avec `item` ou une variante du contenu avec `variant`.

**intlayer-lit**

- Enseigne à l'agent à traduire des web components Lit avec les ReactiveControllers `useIntlayer` et `useLocale`.

**intlayer-vanilla**

- Permet à l'agent de localiser des pages en JavaScript / TypeScript pur avec `vanilla-intlayer`, avec ou sans bundler.

**intlayer-remix**

- Donne à l'agent le middleware de routeur Remix 3 et les hooks `useIntlayer` / `useLocale` liés à la requête.

**intlayer-backend**

- Équipe l'agent pour traduire les réponses serveur dans Express, Fastify, Hono, NestJS, AdonisJS et Elysia grâce à un même modèle middleware + `t` / `getIntlayer`.

**intlayer-dev-tools**

- Permet à l'agent de mettre en place l'outillage Intlayer autour de votre code : règles ESLint pour les chaînes codées en dur, le Language Server, les extensions VS Code et Chrome, le serveur MCP et les vérifications de traduction en CI/CD.

**intlayer-markdown**

- Enseigne à l'agent à déclarer du contenu Markdown (`md()`, fichiers `.content.md`, fichiers externes) et à le rendre avec des composants MDX, un `MarkdownProvider` global, Suspense et le parsing côté serveur.

**intlayer-compat**

- Guide l'agent dans la migration depuis i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n ou Lingui grâce à des adaptateurs de compatibilité qui conservent l'API d'origine, sans avoir à réécrire les appels de traduction.

**intlayer-database**

- Montre à l'agent comment déclarer des tables multilingues avec Zod, lire et écrire des données avec `@intlayer/db`, faire traduire les champs par Auto Fill et permettre aux utilisateurs de modifier leurs propres enregistrements depuis le navigateur.

**intlayer-analytics**

- Apprend à l'agent à suivre les pages vues et les contenus affichés avec `@intlayer/analytics`, à suivre les objectifs avec `useTracker` et à lire les résultats des tests A/B par variante.

**intlayer-feature-flags**

- Montre à l'agent comment déclarer des feature flags typés dans `intlayer.config.ts`, lire leur valeur avec `useFlag` ou `getFlag` dans chaque framework et la modifier depuis Studio via Live Content sans relancer le build.

**intlayer-ab-testing**

- Montre à l'agent comment mener un test A/B sur du contenu ou du code : déclarer l'expérience, écrire une variante par groupe, cibler les visiteurs, suivre les objectifs et terminer le test.

**intlayer-live-content**

- Montre à l'agent comment configurer, déployer et déboguer `intlayer live`, pour que les modifications de Studio atteignent une application en cours d'exécution sans relancer le build.

## Questions fréquentes

<FAQ>

<Question title="Quels agents de code IA peuvent utiliser les Intlayer Agent Skills ?">

`intlayer init skills` prend en charge Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro et d'autres. La commande détecte votre plateforme quand c'est possible. Sinon, indiquez-la vous-même :

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Où les skills Intlayer sont-ils installés dans mon projet ?">

Chaque skill est un dossier contenant un fichier `SKILL.md`, placé dans le répertoire de skills de votre agent : `.claude/skills` pour Claude Code, `.cursor/skills` pour Cursor, `.windsurf/skills` pour Windsurf, `.github/skills` pour GitHub Copilot. Commitez-les si vous voulez que les agents de votre équipe suivent les mêmes instructions.

</Question>

<Question title="Comment mettre à jour les Intlayer Agent Skills après une mise à niveau d'Intlayer ?">

Lancez `npx intlayer upgrade`. En plus de la migration des packages et de la configuration, la commande rafraîchit les skills Intlayer déjà installés dans votre projet et ses workspaces. Vous pouvez aussi relancer `npx intlayer init skills` pour ajouter des skills que vous n'aviez pas choisis la première fois. Consultez la [commande upgrade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/upgrade.md).

</Question>

</FAQ>
