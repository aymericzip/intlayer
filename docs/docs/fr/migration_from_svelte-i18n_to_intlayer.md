---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrer de svelte-i18n vers Intlayer"
description: "Migrez une application Svelte ou SvelteKit de svelte-i18n vers Intlayer étape par étape. Gardez les stores $_, $date et $number fonctionnels grâce au compat adapter @intlayer/svelte-i18n."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Lire les fichiers de messages avec une règle de contenu à la place du plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrer de svelte-i18n vers Intlayer

## Pourquoi migrer de svelte-i18n vers Intlayer ?

<AccordionGroup>
<Accordion header="Taille du bundle">

Intlayer n'embarque que les dictionnaires utilisés par chaque page, pas des fichiers de locale entiers. La librairie native `svelte-intlayer` pèse **3,8 Kio** gzippés, contre 16,6 Kio pour `svelte-i18n`. Sur la même application de 10 pages en 10 langues, une page télécharge **42,7 Ko** de JavaScript au lieu de 55,9 Ko en chargement dynamique scopé, et 62,2 Ko au lieu de 106,3 Ko en chargement statique ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/svelte.md)). Ces chiffres mesurent `svelte-intlayer` natif, pas l'adaptateur de compatibilité.

![Taille de la bibliothèque mesurée sur Svelte, en gzip : 3,8 Kio pour svelte-intlayer, 16,6 Kio pour svelte-i18n, 1,8 Kio pour paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Maintenabilité">

Les dictionnaires sont **typés** : avec `useIntlayer`, une clé ou un champ erroné est une erreur TypeScript. Les identifiants `$_` restent de simples chaînes. Le contenu peut être colocalisé avec les composants qui l'utilisent.

</Accordion>
<Accordion header="Agent IA">

Le contenu co-localisé **réduit le contexte nécessaire** aux LLM. Intlayer fournit une **CLI** pour tester les traductions manquantes, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)**, un **[serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** et des **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)**.

</Accordion>
<Accordion header="Automatisation">

Traduisez les messages manquants dans votre pipeline CI/CD avec le LLM de votre choix, ou en arrière-plan avec l[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md).

</Accordion>
<Accordion header="Passage à l'échelle avec les non-développeurs">

Intlayer fournit un **[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)** auto-hébergé et **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)** pour que traducteurs et rédacteurs modifient le contenu en temps réel.

</Accordion>
</AccordionGroup>

> Pour comprendre d'où viennent ces bibliothèques, lisez [l'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md).

## Stratégies de migration

1. **Compat adapter (recommandé pour les applications existantes)** : installez `@intlayer/svelte-i18n`. Il expose la même API que `svelte-i18n` (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…) et sert les messages depuis les dictionnaires Intlayer. ICU MessageFormat fonctionne comme avant.
2. **Migration complète** : remplacez progressivement les stores svelte-i18n par `useIntlayer` de `svelte-intlayer` et des fichiers `.content.ts` co-localisés avec vos composants.

## Table des matières

<TOC/>

## Migration rapide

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

Elle détecte `svelte-i18n` et branche Intlayer derrière, sans modifier vos composants :

- installe Intlayer et l'adaptateur `@intlayer/svelte-i18n`
- déplace `svelte-i18n` dans les `devDependencies`, car l'adaptateur prend sa place dans le bundle
- crée `intlayer.config.ts` avec une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) pointant vers vos fichiers de messages existants
- ajoute `svelteI18n()` à `vite.config.ts`
- laisse vos routes, providers et layouts intacts

Avec `--interactive`, vous pouvez aussi ajouter des outils optionnels : traduction par IA, workflows GitHub Actions, skills pour agents, serveur MCP, extension VS Code et Studio.

> Les agents IA et les jobs de CI ne peuvent pas répondre aux prompts : lancez `npx intlayer init` sans `--interactive`.

La commande ignore ce qui est déjà configuré, vous pouvez donc la relancer sans risque. Consultez la [référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md) pour toutes les options et sous-commandes.

- [Référence de la commande `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/init.md)

Si vous avez lancé `init`, les étapes 2 à 4 sont déjà faites : vérifiez les fichiers générés, puis passez à l'étape 5. Dans la règle de contenu, définissez `format: "icu"` : `init` écrit actuellement `i18next`, qui affiche `{name}` comme du texte brut.

</Step>
<Step number={2} title="Installer les packages Intlayer">

Installez les packages Intlayer et l'adaptateur de compatibilité :

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> Gardez `svelte-i18n` installé (`devDependencies` suffit) : les imports `svelte-i18n` inchangés en tirent leurs types TypeScript.

</Step>
<Step number={3} title="Configurer Intlayer">

Pointez une règle de contenu vers vos fichiers de traduction existants. Avec un fichier par namespace (`src/locales/en/home.json`), chaque fichier devient un dictionnaire :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` se résout vers le champ `title` du dictionnaire `home`. Si vous utilisez un seul fichier par locale (`src/locales/en.json`) avec des namespaces imbriqués, utilisez plutôt `content: ({ locale }) => \`./src/locales/${locale}.json\`` : chaque clé de premier niveau devient un dictionnaire.

</Step>
<Step number={4} title="Ajouter le plugin Vite">

`svelteI18n()` lance le build Intlayer et crée un alias de `svelte-i18n` vers `@intlayer/svelte-i18n`, sans aucune modification de vos fichiers source.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> Pour SvelteKit, ajoutez `svelteI18n()` après `sveltekit()` dans le même tableau `plugins`.

</Step>
<Step number={5} title="Simplifier la configuration i18n">

Gardez `init()`, mais supprimez `register()` et `addMessages()` : les messages proviennent des dictionnaires Intlayer.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

Vos composants continuent de fonctionner sans changement :

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

Définir `$locale = 'fr'` change la langue à la fois pour les stores svelte-i18n et pour `useIntlayer`.

## Migration complète

<Steps>
<Step number={6} title="Renommage explicite des imports (optionnel)" isOptional={true}>

Le plugin Vite gère déjà les alias. Pour rendre la dépendance explicite :

| Avant                                        | Après                                                  |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="Déplacer le contenu dans des fichiers .content.ts" isOptional={true}>

Les nouveaux composants peuvent utiliser le contenu Intlayer natif, à côté des appels svelte-i18n existants :

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
```

</Step>
<Step number={8} title="Activer la traduction par IA" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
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

Les traductions complétées sont réécrites dans vos fichiers JSON. Consultez la [documentation de la CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md) pour la configuration de l'IA.

</Step>
</Steps>

## Ce que vous pouvez supprimer après la migration

| Fichier / pattern                     | Pourquoi ce n'est plus nécessaire                            |
| ------------------------------------- | ------------------------------------------------------------ |
| Appels `register()` / `addMessages()` | Les dictionnaires sont compilés et chargés par Intlayer.     |
| `waitLocale()` avant le rendu         | Les messages sont disponibles dès que la locale est définie. |

## Configurer TypeScript

Incluez les types générés dans votre `tsconfig.json` :

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Configuration Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Questions fréquentes

<FAQ>

<Question title="Puis-je toujours charger certains messages au runtime avec register() de svelte-i18n ?">

Oui. L'adaptateur conserve `register()`, `addMessages()` et `waitLocale()` pour les catalogues qui vivent en dehors d'Intlayer, comme des messages récupérés depuis votre propre API. Les messages issus des fichiers de votre règle de contenu n'en ont pas besoin, supprimez donc les loaders qui importaient ces fichiers.

</Question>

<Question title="Comment passer d'un fichier en.json unique à un contenu par composant dans Svelte ?">

Commencez avec ``content: ({ locale }) => `./src/locales/${locale}.json` ``, chaque clé de premier niveau devient alors un dictionnaire et les appels `$_` restent identiques. Déplacez ensuite une clé à la fois dans un fichier `.content.ts` à côté de son composant, lisez-la avec `useIntlayer` de `svelte-intlayer`, et supprimez la clé de tous les fichiers JSON.

</Question>

</FAQ>

## Go Further

- [Compat adapter svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/svelte-i18n.md)
- [Règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md)
- [Intlayer avec Vite et Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+svelte.md)
- [Intlayer avec SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_svelte_kit.md)
- [Éditeur visuel Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
