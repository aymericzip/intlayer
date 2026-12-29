---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: Plugin ESLint | Règles de lint pour Intlayer
description: "Détectez les textes en dur, les appels dynamiques que le compilateur Intlayer ne peut pas optimiser et le contenu inutilisé avec eslint-plugin-intlayer, pour ESLint et oxlint."
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - Lint
  - i18n
  - Internationalisation
  - no-raw-text
  - Chaînes codées en dur
  - Traductions inutilisées
  - Contenu mort
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access signale les champs imbriqués et suggère select(). Ajout de la règle no-direct-database-import"
  - version: 9.8.5
    date: 2026-11-22
    changes: "Ajout de la règle no-node-as-string"
  - version: 9.3.1
    date: 2026-08-12
    changes: "Historique initial"
author: aymericzip
---

# Plugin ESLint x OXLint

`eslint-plugin-intlayer` détecte les types d'erreurs d'i18n que TypeScript ne peut pas voir :

1. **Le texte codé en dur** qui n'a jamais rejoint un dictionnaire.
2. **Les appels dynamiques** qui passent le typage et s'exécutent, mais que le compilateur Intlayer ne peut pas optimiser.
3. **Le contenu utilisé comme chaîne** sans `.value`, qui casse le typage dès que l'éditeur visuel est activé.
4. **Le contenu mort**: les dictionnaires et les champs qu'aucun élément du projet ne lit (sur activation explicite).

Les clés de dictionnaire inconnues, les chemins de champ inconnus et les locales manquantes sont déjà des erreurs de compilation, le plugin ne les répète donc pas.

## Installation

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

Nécessite ESLint 9 ou une version ultérieure (flat config). ESLint 10 est pris en charge. `bun lint` nécessite Bun 1.5 ou une version ultérieure.

## Utilisation

Le plugin fonctionne avec ESLint, [oxlint](https://oxc.rs) et [`bun lint`](https://bun.com/docs/lint), mêmes règles, mêmes options.

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Ou étalez une config et définissez vous-même les niveaux de sévérité :

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

Deux réserves : la prise en charge des plugins JS par oxlint est encore en alpha, et oxlint ne prend pas en charge les parsers personnalisés, les fichiers `.vue`, `.svelte`, `.astro` et les templates Angular n'y sont donc pas analysés. Lancez oxlint sur vos fichiers JS/TS/JSX et gardez ESLint pour le reste.

`no-unused-content` est volontairement omise ci-dessus : elle nécessite le répertoire de travail et le chemin du fichier analysé issus du contexte de règle, ce que le bridge de plugin JS alpha ne garantit pas. Exécutez-la sous ESLint ou `bun lint`.

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint` lit le même `.oxlintrc.json` qu'oxlint. Toutes les règles y tournent, `no-unused-content` comprise :

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

Si votre projet a déjà un `eslint.config.mjs`, `bun lint` l'exécute tel quel, parsers compris : les fichiers lus par un parser personnalisé (`.vue` avec `vue-eslint-parser`, …) sont donc analysés aussi. Voir [Frameworks](#frameworks). Quand les deux fichiers existent, choisissez-en un avec `--flavor=eslint` ou `--flavor=oxlint`.

Si le `package.json` a un script `lint`, `bun lint` exécute ce script à la place. Remplacez le script par `bun lint`, ou passez `--no-script`.

  </Tab>
</Tabs>

### Configurations

| Configuration   | `no-raw-text`                | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | ---------------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                         | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ littéraux hors JSX) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                          | error                   | error                     | error                       | off                 | off                      | off                 |

`recommended` maintient volontairement `no-raw-text` à `warn` : pointer cette règle vers une codebase existante fait remonter toutes les chaînes non traduites d'un coup, ce qui ne doit pas casser votre build dès le premier jour.

`enforce-adapter-import` est désactivée par défaut, activez-la explicitement si vous la souhaitez.

`no-unused-content` est désactivée dans toutes les configurations, y compris `strict`. C'est la seule règle qui lit votre configuration Intlayer et parcourt vos fichiers sources sur le disque ; son activation doit donc être un choix délibéré plutôt qu'un comportement imposé par un preset.

## Règles

### `no-raw-text`

Signale le texte destiné à l'utilisateur qui n'est pas déclaré dans un dictionnaire. La règle utilise la même détection que `intlayer extract`, si bien que les noms de marque, les classes CSS et les identifiants techniques sont ignorés.

```jsx
// ✗ Signalé
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ Correct
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

Les fichiers de déclaration de contenu (`*.content.ts`, …) sont ignorés.

Pour corriger tout un fichier d'un coup, lancez `npx intlayer extract` et laissez le compilateur déplacer les chaînes dans un dictionnaire pour vous.

**Options**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // Attributs dont la valeur est du texte destiné à l'utilisateur.
      // Par défaut : title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // Éléments dont le contenu n'est jamais du texte destiné à l'utilisateur.
      // Par défaut : code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // Expressions régulières pour du texte à ne jamais signaler.
      ignorePatterns: ["^Powered by"],

      // Signaler aussi les littéraux de chaîne hors markup. Par défaut : false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

Exige que la clé de dictionnaire soit un littéral de chaîne.

Le compilateur ne peut précharger un dictionnaire que s'il peut lire la clé directement au site d'appel. Avec une clé calculée, il ignore silencieusement l'optimisation et embarque tous les dictionnaires.

```typescript
// ✗ Signalé
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ Une variable n'est toujours pas un littéral
const key = "home";
useIntlayer(key);

// ✓ Correct
useIntlayer("home");
getTranslations({ namespace: "home" });
```

Cela s'applique à `useIntlayer`, `getIntlayer` et à chaque adaptateur compat (`useTranslation`, `useTranslations`, `formatMessage`, `<FormattedMessage id>`, `<Trans i18nKey>`, …).

### `no-dynamic-field-access`

Exige que le champ que vous lisez dans un dictionnaire soit connu statiquement.

Le compilateur ne peut pas savoir quelle clé un accès calculé va lire : il garde donc toute la branche dans le bundle et ne minifie pas ses clés. L'accès est signalé quelle que soit sa profondeur.

```typescript
// ✗ Signalé
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ Correct
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions` déclaré avec select()
t("hero.title");
```

Pour lire du contenu à partir d'une valeur connue au runtime, déclarez le champ avec [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/select.md) et appelez-le :

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

Exige `.value` lorsque du contenu est utilisé comme chaîne. Corrigeable automatiquement.

Avec `editor.enabled: true`, chaque champ renvoyé par `useIntlayer` / `getIntlayer` est un nœud affichable (`ReactNode`, `JSX.Element`, `VNode`…), pas une chaîne : les formes ci-dessous ne passent plus le typage. `.value` contient la chaîne dans les deux modes.

```tsx
const content = useIntlayer("home");

// ✗ Signalé
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ Correct
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // rendu comme nœud
<Card title={content.title} />; // les props de composant peuvent accepter un nœud
html`<h1>${content.title}</h1>`; // les templates taggés (Lit) reçoivent le nœud
```

Elle retire aussi `.value` d'un enfant JSX : `<h1>{content.title.value}</h1>` devient `<h1>{content.title}</h1>`, pour que l'éditeur visuel puisse sélectionner le texte. Cela s'applique à React, Next.js, Preact, Solid et React Native.

Couvre React, Next.js, Preact, Solid, React Native, Vue (script et bindings `:attr`), Svelte (script et lectures `$content` dans le markup), Angular (`content().title`), Lit, vanilla et Astro. `getIntlayer` de `intlayer` et les adaptateurs serveur renvoient des chaînes simples et ne sont pas vérifiés.

### `no-direct-database-import`

Signale l'import d'une query ou d'une mutation depuis son fichier `.db`. Dans un bundle client, cet import échoue avec `SERVER_ONLY` et peut embarquer du code serveur. Appelez plutôt la fonction via sa `key`, importée de `@intlayer/db`, y compris côté serveur. Les imports de types sont autorisés.

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

Privilégie l'adaptateur compat `@intlayer/*` par rapport au package d'origine. L'original ne se résout vers Intlayer que si l'alias du bundler est configuré ; l'adaptateur le fait toujours. Corrigeable automatiquement avec `--fix`.

```typescript
// ✗ Signalé
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ Correct
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**Désactivée par défaut.** Signale le contenu qu'aucun élément de votre projet ne lit, ainsi que les clés de dictionnaire déclarées à plusieurs endroits.

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ Signalé si aucun appelant dans le projet ne demande "home"
  content: {
    title: t({ fr: "Titre", en: "Title" }),

    // ✗ Signalé si rien ne lit `hero`
    hero: {
      subtitle: t({ fr: "Sous-titre", en: "Subtitle" }),
    },
  },
};
```

Contrairement aux autres règles, celle-ci ne peut pas répondre à partir du seul fichier analysé : un champ n'est inutilisé que par rapport à l'ensemble du projet. À la première déclaration de contenu d'une exécution du lint, elle charge votre configuration Intlayer, parcourt les fichiers source que cette configuration déclare (`build.traversePattern`, les globs `code` des règles de contenu) et lance le même analyseur d'usage que celui de `@intlayer/lsp` et du texte barré « unused » dans l'extension VS Code. Le résultat est mis en cache pendant `cacheTtl` millisecondes : le scan a donc lieu une fois par exécution et non une fois par fichier.

**Options**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // Signaler les clés de dictionnaire qu'aucun élément ne référence. Par défaut : true
      reportUnusedDictionaries: true,

      // Signaler les champs de contenu que rien ne lit. Par défaut : true
      reportUnusedFields: true,

      // Signaler les clés déclarées à plusieurs endroits. Par défaut : true
      reportDuplicateKeys: true,

      // Expressions régulières pour les chemins de champs à ne jamais signaler.
      ignoreFields: ["^meta"],

      // Racine du projet à partir de laquelle commence l'analyse. Par défaut : répertoire de travail d'ESLint
      baseDir: process.cwd(),

      // Durée de réutilisation d'une analyse de projet, en ms. Par défaut : 30000
      cacheTtl: 30000,
    },
  ],
}
```

Diminuez `cacheTtl` si vous lisez depuis un serveur d'éditeur persistant et souhaitez que vos modifications soient prises en compte plus rapidement ; définissez `baseDir` lorsqu'une seule exécution de lint couvre plusieurs projets Intlayer dans un monorepo.

> **La règle privilégie le silence.** Un faux positif supprimant une traduction, rien n'est signalé lorsque le dictionnaire est consommé d'une manière que l'analyse ne peut pas suivre : l'objet de contenu transmis dans son intégralité, une fonction de traduction liée à partir de celui-ci (`const t = useTranslations("home")`), une déclaration atteinte via un import direct (`useDictionary(myDictionary)`), un `nest()` depuis un autre dictionnaire, ou une liste de champs rendue non exhaustive par un spread. Les composants monofichiers (`.vue`, `.svelte`, `.astro`) sont considérés comme utilisant chaque champ des dictionnaires qu'ils mentionnent, car leurs blocs de script ne sont pas analysés ici.

`reportDuplicateKeys` lit les dictionnaires non fusionnés que le build écrit sous `.intlayer/`, elle reste donc silencieuse jusqu'à ce que le projet ait été compilé au moins une fois. Deux déclarations partageant une clé sont fusionnées, ce qui est un modèle légitime, le rapport existe car un champ défini des deux côtés ne conserve silencieusement que l'une des deux valeurs.

L'analyseur est chargé depuis `@intlayer/lsp`, qui est distribué en ESM. La règle nécessite donc une version de Node capable de faire un `require()` sur un module ES, Node 20.19+ ou 22.12+. Sur toute version antérieure, elle ne signale rien plutôt que de faire échouer l'exécution du lint.

## Frameworks

Toutes les règles fonctionnent sur l'ensemble des intégrations Intlayer, y compris à l'intérieur des templates Vue, Svelte et Angular. Il vous suffit d'indiquer à ESLint quel parser lit chaque type de fichier.

| Framework                 | Fichiers          | Parser                            |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Templates Angular         | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

N'installez que les parsers dont votre projet a besoin.

> **Limitation connue.** Dans les templates Vue et Angular, une expression telle que `{{ content[key] }}` n'est pas vérifiée par `no-dynamic-field-access`. Les lectures dynamiques écrites dans le bloc script sont détectées normalement.

## Questions fréquentes

<FAQ>

<Question title="Comment détecter les strings en dur en React ou Vue avec ESLint ?">

Installez `eslint-plugin-intlayer` et étalez sa flat config recommandée. La règle `intlayer/no-raw-text` signale alors le texte écrit directement dans le markup et dans des attributs comme `placeholder` ou `alt` :

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

Pour les fichiers `.vue`, définissez aussi `vue-eslint-parser` comme indiqué dans [Frameworks](#frameworks).

</Question>

<Question title="Comment trouver les clés de traduction inutilisées avec ESLint ?">

Activez `intlayer/no-unused-content`, qu'aucun preset n'active :

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

Elle signale les dictionnaires et les champs qu'aucun fichier de votre projet ne lit. Vérifiez chaque signalement avant de supprimer quoi que ce soit, surtout si votre code construit des clés ou lit le contenu d'une façon qu'une analyse statique ne peut pas suivre.

</Question>

<Question title="Pourquoi `intlayer/no-unused-content` ne signale-t-elle rien ?">

Vérifiez d'abord votre version de Node.js : la règle demande la 20.19+ ou la 22.12+ et reste silencieuse sur les versions plus anciennes. Elle ignore aussi un dictionnaire dont elle ne peut pas suivre l'usage, par exemple quand vous passez l'objet de contenu entier à une autre fonction. Les clés en double n'apparaissent qu'après un premier build du projet.

</Question>

</FAQ>
