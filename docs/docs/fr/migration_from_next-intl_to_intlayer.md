---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrer de next-intl vers Intlayer"
description: "Migrez une app Next.js de next-intl vers Intlayer pas à pas, en commençant par l'adaptateur @intlayer/next-intl pour ne rien casser."
keywords:
  - next-intl
  - intlayer
  - migration
  - internationalisation
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Lire les fichiers de messages avec une règle de contenu à la place du plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrer de next-intl à Intlayer

## Pourquoi migrer de next-intl à Intlayer ?

<AccordionGroup>
<Accordion header="Taille du bundle">

Ne chargez que le contenu utile à chaque page, pas des fichiers JSON entiers. Sur un build Next.js statique, la librairie `next-intlayer` pèse **5,2 Ko** gzippés, contre 13,2 Ko pour `next-intl` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md)).

![Taille gzippée des librairies sur un build Next.js statique : next-intlayer 5,2 Ko, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Maintenabilité">

Un contenu scopé **facilite la maintenance** des grandes applications : dupliquez ou supprimez un dossier de fonctionnalité sans revoir toute votre codebase de contenu. Intlayer est aussi **entièrement typé**, pour garantir l'exactitude de votre contenu.

Intlayer a aussi le **développement le plus actif** de l'écosystème i18n : correctifs rapides, nouveaux adaptateurs de framework réguliers et une API principale affinée grâce aux retours de production.

</Accordion>
<Accordion header="Agent IA">

La colocalisation du contenu **réduit le contexte** nécessaire aux LLM. Une **CLI** pour tester les traductions manquantes, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** et des **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)** améliorent aussi l'expérience développeur avec les agents IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)

</Accordion>
<Accordion header="Automatisation">

Utilisez l'automatisation pour traduire dans votre pipeline CI/CD en utilisant le LLM de votre choix au coût de votre fournisseur d'IA. Intlayer propose également un **compilateur** pour automatiser l'extraction de contenu, ainsi que [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md) pour aider à **traduire en arrière-plan**.

- [plateforme web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

Connecter des fichiers JSON massifs aux composants peut entraîner des problèmes de performance et de réactivité. Intlayer optimise le chargement de votre contenu au moment de la construction.

</Accordion>
<Accordion header="Évolutivité avec des non-développeurs">

Un **[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)** auto-hébergé et **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)** permettent aux traducteurs, rédacteurs et collègues de gérer le contenu multilingue en **temps réel**. Le contenu peut être stocké localement, à distance, ou les deux.

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## Stratégie de migration

Pour une application existante, utilisez l'**adaptateur de compatibilité**. `@intlayer/next-intl` expose **exactement la même API** que `next-intl`, et Intlayer effectue le travail de traduction en coulisses.

Conservez `useTranslations`, `getTranslations`, `NextIntlClientProvider` et le reste : **seul le chemin d'import change**, pas les signatures d'appel, les props ni la structure des composants.

Plus tard, vous pouvez migrer les fichiers un par un vers le format `.content.ts`, plus riche, pour obtenir l'éditeur visuel, Intlayer Studio et le contenu par composant. C'est facultatif.

## Table des Matières

<TOC/>

## Migration rapide

Les étapes suivantes sont le minimum requis pour faire fonctionner votre application `next-intl` existante sur Intlayer avec zéro changement de code.

<Steps>
<Step number={1} title="Installation rapide avec `intlayer init`">

Lancez la commande `init` à la racine de votre projet :

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Elle détecte `next-intl` et branche Intlayer derrière, sans modifier vos composants :

- installe Intlayer et l'adaptateur `@intlayer/next-intl`
- déplace `next-intl` dans les `devDependencies`, car l'adaptateur prend sa place dans le bundle
- crée `intlayer.config.ts` avec une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) pointant vers vos fichiers de messages existants
- enveloppe `next.config.ts` avec le plugin de l'adaptateur
- laisse vos routes, providers et layouts intacts

Avec `--interactive`, vous pouvez aussi ajouter des outils optionnels : traduction par IA, workflows GitHub Actions, skills pour agents, serveur MCP, extension VS Code et Studio.

> Les agents IA et les jobs de CI ne peuvent pas répondre aux prompts : lancez `npx intlayer init` sans `--interactive`.

La commande ignore ce qui est déjà configuré, vous pouvez donc la relancer sans risque. Consultez la [référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md) pour toutes les options et sous-commandes.

- [Référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md)

Si vous avez lancé `init`, les étapes 2 à 4 sont déjà faites : vérifiez les fichiers générés pour terminer la migration rapide.

</Step>
<Step number={2} title="Installer les packages Intlayer">

Installez les packages principaux d'Intlayer et l'adaptateur de compatibilité `@intlayer/next-intl` :

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> Gardez `next-intl` installé : l'adaptateur le déclare en peer dependency et utilise ses types (`devDependencies` suffit). L'adaptateur gère aussi le **routage URL** (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`).

</Step>
<Step number={3} title="Configurer Intlayer">

La commande `intlayer init` crée un fichier `intlayer.config.ts` de démarrage. Mettez-le à jour pour qu'il corresponde à vos locales existantes et pointez une règle de contenu vers vos fichiers de messages :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Ajoutez tous vos paramètres régionaux existants ici
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // 'icu' correspond à la syntaxe d'espace réservé ICU de next-intl : {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** associe une locale à son fichier JSON, depuis la racine du projet. Intlayer surveille ces fichiers en développement. `format: 'next-intl'` parse les placeholders ICU comme `{name}` et `{count, plural, one {# item} other {# items}}`.

> Pour une liste complète des options de configuration, consultez la [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

- [documentation de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)

</Step>
<Step number={4} title="Ajouter le Plugin Intlayer à Next.js">

Enveloppez votre configuration Next.js existante avec `createNextIntlPlugin` depuis `@intlayer/next-intl/plugin`. Cette enveloppe compose `withIntlayer` **et** enregistre les alias `next-intl` → `@intlayer/next-intl` pour vous :

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* vos options de configuration existantes */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` enveloppe `withIntlayer` : il détecte **Webpack** ou **Turbopack**, surveille le contenu, compile les dictionnaires et **injecte des alias** qui redirigent au build vos `import … from 'next-intl'`, y compris `/server`, `/routing`, `/navigation` et `/middleware`, vers `@intlayer/next-intl`. Aucun changement dans vos sources.
>
> Avec le `withIntlayer` simple de `next-intlayer/server`, les dictionnaires sont compilés mais les alias `next-intl` ne sont **pas** ajoutés : renommez les imports vous-même (étape 5).

> **Vous n'avez plus besoin de `getRequestConfig` ni de `loadMessages`.** Intlayer compile tous les dictionnaires **au build**, vous pouvez donc supprimer le `src/i18n.ts` qui chargeait les bundles JSON à chaque requête (gardez seulement ses parties de routage si vous utilisez encore `createNavigation`).

</Step>

</Steps>

C'est tout pour la migration rapide. Votre application fonctionne désormais sur Intlayer tout en conservant chaque import et API `next-intl` intacts.

> **Clés de traduction typées.** Une fois vos dictionnaires compilés, importez `useTranslations` depuis `@intlayer/next-intl` et `getTranslations` depuis `@intlayer/next-intl/server` (voir l’étape 5) pour les typer d'après votre contenu : votre IDE autocomplète les clés et les chemins invalides sont des erreurs TypeScript au build. Les imports `next-intl` inchangés conservent les types de la bibliothèque d'origine. Aucune autre configuration n'est nécessaire.
>
> ```tsx
> // Composant client, 'about' est une clé de dictionnaire enregistrée
> const t = useTranslations("about");
> t("counter.label"); // ✓ autocomplété
> t("does.not.exist"); // ✗ Erreur TypeScript
>
> // Composant serveur
> const t = await getTranslations("about");
> t("counter.label"); // ✓ typé
> ```

## Migration complète

Les étapes ci-dessous sont facultatives et peuvent être effectuées de manière incrémentielle. Elles débloquent l'ensemble des fonctionnalités d'Intlayer : éditeur visuel, Intlayer Studio, fichiers de contenu typés, traduction alimentée par l'IA, et plus encore.

<Steps>
<Step number={5} title="Renommage explicite des imports (optionnel)" isOptional={true}>

`createNextIntlPlugin()` crée déjà l'alias `next-intl` → `@intlayer/next-intl` dans le bundler. Pour rendre la dépendance explicite dans vos sources (et utiliser le plugin `withIntlayer` simple), renommez les imports :

| Avant                                                 | Après                                                           |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> Les imports de routage ont aussi leur version dans l'adaptateur, renommez-les de la même façon. `createMiddleware` lit les locales dans `intlayer.config.ts` et ignore son argument :
>
> ```ts
> // Versions adaptateur des imports de routage de next-intl
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `defineRouting` depuis `@intlayer/next-intl/routing` fusionne automatiquement la configuration des locales de votre `intlayer.config.ts`.

</Step>
<Step number={6} title="Activer l'automatisation de la traduction alimentée par l'IA" isOptional={true}>

Une fois Intlayer configuré, vous pouvez utiliser sa CLI pour remplir automatiquement les traductions manquantes en utilisant le LLM de votre choix :

```bash packageManager="npm"
# Tester les traductions manquantes (ajouter au CI)
npx intlayer test

# Remplir les traductions manquantes avec l'IA
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Ajoutez une clé `OPENAI_API_KEY` (ou la clé de votre fournisseur préféré) à votre fichier `.env`, puis étendez votre `intlayer.config.ts` :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> Consultez la [documentation de la CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md) pour toutes les options disponibles.

- [documentation de la CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)

</Step>

</Steps>

## Ce que vous pouvez supprimer après la migration

Une fois `@intlayer/next-intl` en place, le code standard `next-intl` suivant peut être supprimé :

| Fichier / modèle                                                 | Pourquoi ce n'est plus nécessaire                                                                                                                                                                                    |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| L'exportation `getRequestConfig` dans `src/i18n.ts`              | Intlayer compile les dictionnaires au moment de la construction ; il n'y a pas de chargement de message par requête. Conservez le fichier uniquement s'il exporte également les aides de routage `createNavigation`. |
| Appel de `loadMessages()` / `getMessages()` dans la mise en page | Le `NextIntlClientProvider` de `@intlayer/next-intl` lit à partir de la sortie compilée ; aucune propriété `messages` n'est requise.                                                                                 |
| Imports de `locales/{locale}/*.json` dans la mise en page        | Les bundles JSON ne sont nécessaires que tant qu'une règle de contenu les lit. Une fois passé aux fichiers `.content.ts`, vous pouvez supprimer le dossier JSON.                                                     |

Pour aller plus loin, Intlayer **découvre tous les fichiers `.content.ts` et `.content.json`** de votre codebase (partout dans le projet, sauf `node_modules` et les sorties de build). Placez `about.content.ts` à côté de `about/page.tsx` et il est pris en compte au build : sans configuration, import, enregistrement ni index central.

## Configurer TypeScript

Intlayer utilise l'augmentation de module pour fournir une intellisense TypeScript complète pour vos clés de traduction. Assurez-vous que votre `tsconfig.json` inclut les types générés automatiquement :

```json5 fileName="tsconfig.json"
{
  // ... Vos configurations TypeScript existantes
  "include": [
    // ... Vos configurations TypeScript existantes
    ".intlayer/**/*.ts", // Inclure les types générés automatiquement
  ],
}
```

## Configuration Git

Ajoutez le répertoire généré par Intlayer à votre `.gitignore` :

```plaintext fileName=".gitignore"
# Ignorer les fichiers générés par Intlayer
.intlayer
```

## Questions fréquentes

<FAQ>

<Question title="Mes URL vont-elles changer en migrant de next-intl vers Intlayer ?">

C'est possible. Le middleware et les API de navigation de l'adaptateur suivent `routing.mode` dans `intlayer.config.ts`. Sa valeur par défaut, `'prefix-no-default'`, correspond à `localePrefix: 'as-needed'`. next-intl utilise `'always'` par défaut, définissez donc `mode: 'prefix-all'` pour conserver `/en/about`. Utilisez `'no-prefix'` pour `'never'`.

</Question>

<Question title="Pourquoi les redirections de locale de next-intl ont-elles cessé de fonctionner après intlayer init ?">

Dans une nouvelle config pour une application qui a déjà une librairie i18n, `intlayer init` écrit `routing.enableProxy: false`. Le `createMiddleware` de l'adaptateur utilise le proxy Intlayer, qui laisse alors passer toutes les requêtes. Supprimez la ligne, ou mettez-la à `true` :

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="Comment migrer les pathnames localisés de next-intl ?">

Déplacez-les dans `routing.rewrite`. L'adaptateur accepte `pathnames` pour la compatibilité d'API mais ne l'applique pas. Déclarez chaque chemin traduit avec `nextjsRewrite` de `intlayer/routing`, en utilisant le segment `[locale]` dans vos motifs. Consultez les [réécritures d'URL personnalisées](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/custom_url_rewrites.md).

</Question>

<Question title="Les visiteurs conservent-ils leur langue enregistrée après une migration depuis next-intl ?">

Pas par défaut. next-intl stocke le choix dans le cookie `NEXT_LOCALE`, alors qu'Intlayer lit `INTLAYER_LOCALE`. Le middleware de l'adaptateur écrit toujours `NEXT_LOCALE`, mais pour lire les cookies existants, nommez-le dans la config de stockage : `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## Aller plus loin

- [Éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [Extension VS Code Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Intlayer avec Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md)
