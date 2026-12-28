---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "Règles de contenu : où Intlayer lit et écrit vos traductions"
description: "Configurez où se trouve votre contenu avec les règles de contenu : fichiers .content, fichiers de messages next-intl, i18next, vue-i18n, react-intl ou Lingui, cibles d'extraction et destinations du fill IA."
keywords:
  - Règles de contenu
  - Configuration
  - Fichiers de messages
  - next-intl
  - i18next
  - Lingui
  - Compilateur
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Le `content` d'une règle peut changer l'extension `.content`, par exemple en `.i18n.ts`. Ajout de `exclude` aux règles, qui remplace `system.excludedPath` ; la règle la plus précise décide de ce qui est exclu. `code` nomme du code hors du projet ou dans un package, et remplace `system.codeDir`. Ajout des règles de contenu, qui remplacent `content.contentDir`, `compiler.output`, `dictionary.fill` et les plugins sync"
author: aymericzip
---

# Règles de contenu

Le champ `content` de `intlayer.config.ts` indique à Intlayer où se trouve votre contenu. Il remplace `content.contentDir`, `compiler.output`, `dictionary.fill` et les plugins `syncJSON` / `syncPO` de la v9.

Chaque règle répond à trois questions au plus :

- **`code`** : à quels composants s'applique-t-elle, quand le [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) ou `intlayer extract` en extrait les strings ?
- **`content`** : où se trouve le contenu de ces composants, ou quels fichiers faut-il lire ?
- **`fill`** : où vont les traductions IA ?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="Vos fichiers JSON i18n, vérifiés et complétés par l'IA" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Table des matières

<TOC/>

## Vous n'avez peut-être besoin d'aucune règle

Sans `content`, Intlayer lit tous les fichiers `.content.*` du projet (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…) et le compilateur écrit `./{{fileName}}.content.ts` à côté de chaque composant (`.content.js` dans un projet sans TypeScript).

Les fichiers `.content.*` sont lus quelles que soient les règles ajoutées, sauf si l'une d'elles [change leur extension](#changer-l'extension) ou [restreint où ils sont cherchés](#recettes). `node_modules`, les sorties de build (`dist`, `build`, `.next`…) et les fichiers de test sont exclus par défaut.

## Ajouter un design system

Pour utiliser les composants d'un design system situé hors du projet, ajoutez une règle qui nomme son code. Le comportement par défaut reste en place pour le reste du projet.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

Les fichiers `.content` à côté des composants du design system sont lus aussi, et le compilateur extrait leur contenu à côté d'eux. Un package installé fonctionne de la même façon : `{ code: "@my-org/design-system/dist/**" }`. Les fichiers `.content` compilés dans `dist` ou `node_modules` ne sont pas lus, donc aucun dictionnaire n'est déclaré deux fois.

## Changer l'extension

Nommez vos fichiers de contenu `.i18n.ts` au lieu de `.content.ts` avec une règle qui couvre tout le projet :

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

La règle remplace le comportement par défaut : tous les fichiers `.i18n.*` sont lus (`.i18n.ts`, `.i18n.json`, `.i18n.md`…), le compilateur écrit des fichiers `.i18n.ts`, et les fichiers `.content.*` ne sont plus lus. Renommez les fichiers existants quand vous l'ajoutez.

Avec un `code` plus restreint, comme `src/shop/**`, les fichiers `.i18n.*` de ce dossier sont lus en plus des fichiers `.content.*` du projet.

Une règle dont le chemin se termine par `.json` ou `.po` décrit des fichiers de messages, quel que soit ce qui précède l'extension, sauf `.content.json`, qui reste un fichier de contenu : `./{{key}}.i18n.json` ne contient que des messages. Écrivez `./{{fileName}}.i18n.{{format}}` pour laisser le format ouvert.

## Exclure des fichiers

`exclude` liste les chemins qu'une règle exclut, pour son code et son contenu. Sans lui, la liste par défaut s'applique.

```ts fileName="intlayer.config.ts"
content: [
  // Le reste du projet
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // Le design system garde la liste par défaut
  { code: "../../packages/design-system/src/**" },
],
```

- Définir `exclude` remplace la liste par défaut pour cette règle.
- Les règles sans `code` définissent ce que le reste du projet exclut.
- Comme dans un `.gitignore`, un nom (`generated`) s'applique à toute profondeur, un chemin (`src/legacy/**`) depuis la racine du projet.
- Le dossier d'où part un glob `code` ou `content` est lu même à l'intérieur d'un dossier exclu (`node_modules/@my-org/ui`). Les exclusions s'appliquent en dessous.
- Quand plusieurs règles correspondent à un fichier, la plus précise s'applique et son `exclude` décide. Une règle plus large, ou le reste du projet, ne reprend jamais un fichier qu'elle exclut.
- Pour traiter un dossier à part, donnez-lui sa propre règle : avec `{ code: "src/**", exclude: ["src/admin"] }`, ajouter `{ code: "src/admin/public/**" }` ramène ce dossier.
- `code` n'accepte pas les motifs `!` : listez ces chemins dans `exclude`.

## Formes acceptées

| Vous écrivez              | Intlayer lit                         |
| ------------------------- | ------------------------------------ |
| rien                      | le comportement par défaut           |
| `{ format: 'next-intl' }` | une règle                            |
| `[{ … }, { … }]`          | plusieurs règles                     |
| `[]`                      | uniquement les fichiers `.content.*` |

Le `content` d'un projet remplace celui de son [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md). Pour l'étendre, importez le preset et faites un spread de son tableau.

## Champs d'une règle

| Champ       | Description                                                                                                                                       | Par défaut                         |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `code`      | Glob (ou liste de globs) des composants dont le contenu extrait suit cette règle. Il peut être hors du projet ou dans un package.                 | aucun : la règle est seulement lue |
| `content`   | Chemin ou glob du contenu.                                                                                                                        | convention du `format`             |
| `fill`      | Où vont les traductions IA. `false` désactive le fill, pour la règle ou pour une locale.                                                          | `content`, ou le même fichier      |
| `key`       | Clé du dictionnaire, par exemple `` ({ key }) => `shop-${key}` `` ou `'common'`.                                                                  | nommée d'après le composant        |
| `format`    | Bibliothèque pour laquelle les fichiers sont écrits : `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`.        | `intlayer`                         |
| `locale`    | Locale d'un fichier dont le chemin n'a pas de `{{locale}}`.                                                                                       | `defaultLocale`                    |
| `readOnly`  | Ne jamais réécrire ces fichiers. Les traductions ont alors besoin d'un chemin `fill`.                                                             | `false`                            |
| `priority`  | Ordre de fusion quand plusieurs sources déclarent la même clé.                                                                                    | `0`                                |
| `name`      | Nom de la source dans les logs et dans Studio.                                                                                                    | `content source 1` : sa position   |
| `splitKeys` | Indique si chaque clé de premier niveau d'un fichier est son propre dictionnaire. `'key-prefix'` découpe les ids Lingui sur leur premier segment. | convention du `format`             |
| `exclude`   | Chemins exclus du code et du contenu de la règle. Le définir remplace la liste par défaut.                                                        | `node_modules`, builds, tests      |

## Chemins et variables

Un chemin est une fonction ou un template `{{variable}}`. Les deux sont équivalents. En TypeScript, préférez la fonction : les variables sont typées.

<Tabs>
  <Tab label="Fonction (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="Template (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

Valeurs pour `src/pages/home/HeroBanner.tsx` :

| Variable             | Valeur           | Dans `key` |
| -------------------- | ---------------- | ---------- |
| `componentName`      | `HeroBanner`     | oui        |
| `fileName`           | `heroBanner`     | oui        |
| `key`                | `hero-banner`    | oui        |
| `componentDirPath`   | `src/pages/home` | oui        |
| `componentFileName`  | `HeroBanner`     | oui        |
| `componentExtension` | `.tsx`           | oui        |
| `componentFormat`    | `ts`             | oui        |
| `locale`             | `fr`             | non        |
| `extension`          | `.content.ts`    | non        |
| `format`             | `ts`             | non        |

Avec `format: 'i18next'`, les templates acceptent aussi `{{lng}}` et `{{ns}}`.

D'où part un chemin :

| Le chemin commence par | Règle avec `code`       | Règle sans `code`   |
| ---------------------- | ----------------------- | ------------------- |
| `./`, `../`            | le dossier du composant | la racine du projet |
| `/` ou rien            | la racine du projet     | la racine du projet |

La fonction de chemin d'un fichier de messages ne doit qu'interpoler ses variables : Intlayer relit la clé depuis le chemin du fichier.

## Quand des règles se chevauchent

L'ordre des règles ne compte pas : la plus précise s'applique. Intlayer compare, dans cet ordre, le nombre de segments littéraux, le nombre de caractères littéraux, puis le plus petit nombre de `**` et de wildcards.

| Fichier                   | Règles                                                | Appliquée                 |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

Quand deux règles sont exactement aussi précises, la dernière s'applique et Intlayer vous avertit. Pour voir quelle règle s'applique à un fichier et pourquoi :

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Formats

`format` choisit la syntaxe des messages, la façon dont les fichiers sont découpés en dictionnaires, et un chemin par défaut :

| `format`                  | Syntaxe        | Un dictionnaire correspond à                                                            | `content` par défaut                   |
| ------------------------- | -------------- | --------------------------------------------------------------------------------------- | -------------------------------------- |
| aucun, `.content.*`       | intlayer       | un fichier                                                                              | `./{{fileName}}.content.ts`            |
| `next-intl` (et use-intl) | ICU            | une clé de premier niveau                                                               | `/messages/{{locale}}.json`            |
| `react-intl`              | ICU            | le premier segment de l'id                                                              | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-) | i18next        | un fichier (namespace)                                                                  | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (et Nuxt)      | vue-i18n       | un fichier avec `{{key}}`, sinon une clé de premier niveau                              | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                  | ICU ou gettext | le catalogue entier                                                                     | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`               | ICU, gettext   | un fichier avec `{{key}}`, sinon une clé de premier niveau (`icu`) ou le fichier (`po`) | aucun : définissez `content`           |

Un format qui porte le nom d'une bibliothèque est un contrat : la bibliothèque lit sans Intlayer les fichiers qu'Intlayer écrit, une traduction manquante reste manquante pour que le fallback de la bibliothèque s'applique, et aucune métadonnée Intlayer n'est ajoutée.

Les fichiers de messages peuvent aussi être écrits en TypeScript ou JavaScript, avec un export par défaut ou un seul objet exporté :

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer modifie les messages écrits dans le fichier et garde le reste du code : imports, types, `as const`, commentaires. Le chemin doit contenir la locale, ou la règle doit définir `locale`. Les messages que le fichier importe ou calcule sont lus, mais les modifier est une erreur : pointez la règle vers les fichiers qui les contiennent, comme `/messages/${locale}/${key}.ts`, où chaque `index.ts` est ignoré.

Le contenu que la bibliothèque ne peut pas lire est une erreur, jamais une écriture approximative. Intlayer nomme le dictionnaire, le champ et une alternative. Vérifié avec les bibliothèques elles-mêmes :

| Contenu                                   | ICU (next-intl, react-intl) | Lingui                     | vue-i18n | i18next |
| ----------------------------------------- | --------------------------- | -------------------------- | -------- | ------- |
| texte, `insert()`, `md()`                 | oui                         | oui                        | oui      | oui     |
| `html()` avec des balises                 | oui (rich text)             | oui (brut, pour `<Trans>`) | oui      | oui     |
| `html()` avec des attributs               | non                         | oui                        | oui      | oui     |
| `plural()` sur `count`                    | oui                         | oui                        | oui      | oui     |
| `plural()` avec un `#` littéral           | oui                         | non                        | oui      | oui     |
| `plural()` sur une autre variable         | oui                         | oui                        | oui      | non     |
| `enu()` avec des nombres exacts           | oui                         | oui                        | oui      | non     |
| `enu()` avec des plages (`<=3`), `cond()` | non                         | non                        | non      | non     |
| `gender()`, `select()`                    | oui                         | oui                        | non      | oui     |
| `nest()` d'un champ                       | non                         | non                        | non      | oui     |
| texte autour d'un `plural()` (tableau)    | oui                         | oui                        | non      | non     |
| nombres, booléens                         | non                         | non                        | non      | oui     |

Le texte extrait est échappé pour la syntaxe cible (`{`, `}`, `'`, `<` en ICU, `{`, `}`, `@`, `|` en vue-i18n). i18next n'a pas d'échappement pour `{{` et `$t(` : l'extraction s'arrête dessus et suggère un commentaire `intlayer-ignore-next-line`.

## Recettes

<Tabs>
  <Tab label="Bibliothèque existante">

Gardez les fichiers de messages de votre bibliothèque tels quels. Le chemin par défaut du format s'applique :

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="Chemin personnalisé">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

Le `loadPath` d'i18next est une URL : `/locales/…` correspond souvent au fichier `/public/locales/…`.

  </Tab>
  <Tab label="Migration progressive">

Les fichiers existants restent, le nouveau code passe aux fichiers `.content` :

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="Extraire vers next-intl">

Le compilateur écrit chaque composant comme une clé de `messages/{{locale}}.json` :

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

Autres cas :

```ts
// Un JSON par zone, toujours un dictionnaire par composant dans le bundle
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Lingui avec extraction, découpé sur le premier segment des ids
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// Un JSON par locale à côté de chaque composant
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Source en lecture seule, traductions écrites ailleurs
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// Restreindre où les fichiers .content sont cherchés (`contentDir` en v9)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## Où le contenu est écrit

Tous les outils qui écrivent (le compilateur, `intlayer extract`, `intlayer fill`, `intlayer pull`, l'éditeur visuel et l'extension VS Code) suivent les mêmes règles :

- une clé existante est réécrite dans le fichier qui la déclare ;
- une nouvelle clé extraite d'un composant va vers le `content` de sa règle la plus précise ;
- les traductions vont vers le `fill` du fichier `.content`, puis le `fill` de la règle, puis `content` s'il dépend de `{{locale}}`, sinon dans le même fichier.

Les fichiers gardent l'ordre de leurs clés, leur forme plate ou imbriquée, leur indentation, `$schema` et leurs commentaires. Dans un fichier partagé, seules les clés modifiées sont réécrites.

## Migrer depuis la v9

Mettez à jour les packages et migrez la configuration, TypeScript, JavaScript ou JSON, en une commande :

```bash
npx intlayer@latest upgrade
```

Si vos packages sont déjà en v10, `npx intlayer config migrate` migre uniquement la configuration. Une configuration sans `content` n'a besoin d'aucune règle : tous les fichiers `.content.*` sont lus par défaut.

| v9                               | v10                                                                   |
| -------------------------------- | --------------------------------------------------------------------- |
| `content.contentDir`             | une règle sans `code`, avec un glob                                   |
| `content.fileExtensions`         | supprimé : toutes les extensions sont lues                            |
| `content.codeDir`                | une règle avec `code`, comme `{ code: '../ui/src/**' }`               |
| `content.excludedPath`           | `exclude` des règles                                                  |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`                                  |
| `compiler.output`                | `{ code: '**/*', content }`                                           |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``                               |
| `compiler.noMetadata`            | supprimé : les fichiers de messages ne contiennent pas de métadonnées |
| `dictionary.fill`                | `fill` d'une règle                                                    |
| `syncJSON({ source, format })`   | `{ content, format }`                                                 |
| `syncPO({ source })`             | `{ content }` avec un chemin `.po`                                    |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                                         |
| `location` d'un plugin           | `name`                                                                |

Les plugins sync fonctionnent encore en v10, avec un avertissement, et seront supprimés dans une prochaine version. Consultez les [notes de version v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/releases/v10.md).

## Questions fréquentes

<FAQ>

<Question title="Le compiler Intlayer peut-il écrire les strings extraites dans des fichiers JSON next-intl ou i18next ?">

Oui. Ajoutez une règle de contenu avec un glob `code` et le `format` de la bibliothèque, comme `content: { code: "src/**/*.tsx", format: "next-intl" }`. Le compiler et `intlayer extract` écrivent alors les strings de ces composants dans les fichiers de messages de cette bibliothèque, qui peut toujours les lire sans Intlayer. Sans glob `code`, rien n'y est extrait.

</Question>

<Question title="Comment empêcher Intlayer de scanner les stories ou un dossier legacy ?">

Listez-les dans le champ `exclude` d'une règle. Définir `exclude` remplace la liste par défaut, répétez donc les valeurs par défaut dont vous avez encore besoin, comme `node_modules`, les dossiers de build et les fichiers de test :

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="Pourquoi mes fichiers .content.ts sont-ils ignorés depuis que j'ai ajouté une règle de contenu ?">

Une règle qui couvre tout le projet et nomme une autre extension, comme `./${componentName}.i18n.ts` avec `code: "**/*"`, remplace le comportement par défaut, les fichiers `.content.*` ne sont donc plus lus. Renommez-les, ou restreignez le glob `code` à un dossier. Vérifiez aussi le `exclude` de vos règles, et lancez `npx intlayer config explain <file>` pour voir quelle règle s'applique.

</Question>

</FAQ>

## Voir aussi

- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md)
- [Compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/autoFill.md)
- [Adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat)
