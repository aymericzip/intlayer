---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: Extension officielle VS Code
description: Apprenez à utiliser l'extension Intlayer dans VS Code pour améliorer votre flux de travail de développement. Naviguez rapidement entre les contenus localisés et gérez efficacement vos dictionnaires.
keywords:
  - Extension VS Code
  - Intlayer
  - Localisation
  - Outils de développement
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "Ajout des bibliothèques i18n compatibles et de la commande de renommage"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Affichage des traductions manquantes dans l'onglet Intlayer et recherche par texte"
  - version: 10.0.0
    date: 2026-12-23
    changes: "Avertissement lorsque la version d'Intlayer installée n'est pas compatible avec l'extension"
  - version: 7.3.0
    date: 2025-11-25
    changes: "Ajout de la commande d'extraction du contenu"
  - version: 6.1.5
    date: 2025-09-30
    changes: "Ajout d’un gif de démonstration"
  - version: 6.1.0
    date: 2025-09-24
    changes: "Ajout de la section de sélection de l’environnement"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Onglet Intlayer / Commandes Remplir & Tester"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Extension officielle VS Code

## Aperçu

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) est l'extension officielle Visual Studio Code pour **Intlayer**, conçue pour améliorer l'expérience développeur lors du travail avec du contenu localisé dans vos projets.

- [Lien de l'extension](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Extension Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## Fonctionnalités

### Extraire le contenu

Extrayez le contenu de vos composants React / Vue / Svelte / Angular, en une fois ou texte par texte grâce aux indications `Extract · Ignore` en fin de ligne.

![Extraire le contenu](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### Remplir les dictionnaires

Traduisez avec l'IA les langues manquantes d'un fichier de contenu.

![Remplir les dictionnaires](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### Navigation instantanée

Survolez une clé pour lire ses traductions, et cliquez dessus pour ouvrir son fichier de contenu.

![Naviguer entre un composant et son fichier de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### Renommer les clés

Appuyez sur `F2` sur une clé de dictionnaire pour la renommer dans ses fichiers de contenu et dans tous les composants qui l'utilisent.

![Renommer une clé de dictionnaire](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### Générateur de déclaration de contenu

Créez des fichiers de contenu de dictionnaire dans divers formats (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Créer un fichier de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### Tester les dictionnaires

Testez les dictionnaires pour détecter les traductions manquantes.

![Tester les dictionnaires](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### Gardez vos dictionnaires à jour

Maintenez vos dictionnaires à jour avec le contenu le plus récent de votre projet.

![Reconstruire le dictionnaire](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### Analyse du projet

Listez les composants dont les textes sont encore codés en dur, et les dictionnaires que votre code n'utilise jamais.

![Composants non extraits et contenu inutilisé](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## Bibliothèques i18n compatibles

Vous n'avez pas à réécrire votre code pour utiliser l'extension. Intlayer propose un adaptateur pour chaque bibliothèque ci-dessous : vos imports et vos appels de traduction restent les mêmes, et Intlayer fournit le contenu.

![Survol et accès à la définition d'une clé react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

Sur ces appels, vous disposez des textes en fin de ligne, des aperçus au survol, de l'accès à la définition, de la liste **Active File** et de la détection du contenu inutilisé.

| Bibliothèque                                                                                                | Adaptateur                | Appels compris par l'extension                                                                        |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, aussi dans les templates                                        |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

Lorsque vous ouvrez un projet qui utilise l'une de ces bibliothèques sans Intlayer, l'extension propose de configurer l'adaptateur. Choisissez **Set up Intlayer** pour lancer `intlayer init`.

## Utilisation

### Navigation rapide

1. Ouvrez un projet utilisant Intlayer ou une [bibliothèque i18n compatible](#bibliotheques-i18n-compatibles).
2. Localisez un appel à `useIntlayer()`, tel que :

   ```tsx
   const content = useIntlayer("app");
   ```

3. **Cliquez avec la commande** (`⌘+Click` sur macOS) ou **Ctrl+Click** (sur Windows/Linux) sur la clé (par exemple, `"app"`).
4. VS Code ouvrira automatiquement le fichier de dictionnaire correspondant, par exemple, `src/app.content.ts`.

### Onglet Intlayer (Barre d'activité)

Voyez quels dictionnaires ont des traductions manquantes, remplissez-les et recherchez votre contenu par clé ou par texte depuis un onglet latéral dédié.

![Onglet Intlayer (Barre d'activité)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

Utilisez l'onglet latéral pour parcourir et gérer les dictionnaires :

- Ouvrez l'icône Intlayer dans la Barre d'activité. Son badge compte les dictionnaires dont des traductions manquent.
- **Actions** commence par votre compte Studio : cliquez dessus pour vous connecter, ouvrir Studio ou vous déconnecter. En dessous se trouvent toutes les commandes Intlayer : contenu (Fill, Review, Test, Build, Extract), Studio (Pull, Push), outils et configuration (fournisseur d'IA, serveur MCP, agent skills, serveur de langage, règles de lint, CI…).
- **Active File** liste les dictionnaires utilisés ou déclarés par le fichier ouvert, avec le texte de chaque champ. Cliquez sur un champ pour ouvrir sa déclaration. Si le fichier contient des textes codés en dur, extrayez-les depuis cette section.
- **Missing Translations** liste les dictionnaires incomplets et les langues qui leur manquent. Une langue manquante est un avertissement, ou une erreur si elle fait partie de vos `requiredLocales`.
- **All Dictionaries** liste tous les dictionnaires avec leur état. Survolez une ligne pour prévisualiser ses traductions, et cliquez dessus pour ouvrir le fichier de contenu. Le fichier de contenu ouvert dans l'éditeur est sélectionné.
- **Not Extracted** liste les composants dont les textes sont encore codés en dur. Dépliez la section pour analyser le projet, puis extrayez un composant depuis sa ligne.
- **Unused Content** liste les dictionnaires que votre code n'utilise jamais. Dépliez la section pour analyser le projet.
- Utilisez la loupe de **All Dictionaries** (**Intlayer: Search Dictionaries**) pour trouver un dictionnaire par sa clé, ou un champ par le texte affiché dans votre application.
- Utilisez la baguette d'une ligne pour remplir ses traductions manquantes. Faites un clic droit sur une ligne pour la tirer (pull) ou la pousser (push).

### Accéder aux commandes

Construisez, poussez, tirez, remplissez, testez les dictionnaires de contenu en toute simplicité.

![Liste des commandes](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

Vous pouvez accéder aux commandes depuis la **Palette de commandes**.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Construire les dictionnaires**
- **Pousser les dictionnaires**
- **Tirer les dictionnaires**
- **Remplir les dictionnaires**
- **Tester les dictionnaires**
- **Créer un fichier de dictionnaire**

### Compatibilité des versions

L'extension suit la version majeure d'Intlayer. Si votre projet utilise une version majeure plus ancienne (par exemple Intlayer v9 avec l'extension v10), le format des fichiers de contenu, la configuration et le serveur de langage diffèrent. L'extension affiche alors un avertissement avec deux actions :

- **Run intlayer upgrade** : Exécute dans un terminal la [commande `upgrade`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/upgrade.md) de la nouvelle version. Elle met à jour les packages, puis migre la configuration et les fichiers de contenu.
- **Migration guide** : Ouvre les notes de version de chaque version majeure à traverser.

La commande migre uniquement les fichiers de la version majeure précédente. Depuis une version plus ancienne, comme la v6, suivez les guides de migration dans l'ordre. L'extension les propose aussi lorsque la mise à jour n'aboutit pas.

### Chargement des variables d'environnement

Stockez vos clés API d'IA ainsi que l'ID client et le secret Intlayer dans des variables d'environnement.

Lorsque `intlayer.config` lit `process.env`, l'extension charge le premier fichier d'environnement trouvé dans votre projet pour exécuter les commandes Intlayer.

- **Ordre de chargement (par priorité)** : `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **Non destructif** : les valeurs existantes de `process.env` ne sont pas écrasées.
- **Portée** : les fichiers sont lus depuis le répertoire du projet Intlayer. Dans un monorepo, chaque projet utilise ses propres fichiers.

#### Sélection de l'environnement actif

Ouvrez la Palette de commandes et exécutez `Intlayer: Select Environment`, puis choisissez l'environnement (par exemple `development`, `staging`, `production`). La valeur par défaut est `development`.

## Questions fréquentes

<FAQ>

<Question title="Comment trouver les traductions manquantes dans VS Code ?">

Ouvrez l'icône Intlayer dans l'Activity Bar. Le badge compte les dictionnaires incomplets, et **Missing Translations** liste chacun d'eux avec les locales qui lui manquent. Les locales listées dans `requiredLocales` s'affichent comme des erreurs, les autres comme des warnings. La baguette sur une ligne comble les manques avec l'IA.

</Question>

<Question title="Comment extraire les strings en dur vers des fichiers de traduction dans VS Code ?">

Ouvrez un composant React, Vue, Svelte ou Angular et utilisez l'indice `Extract · Ignore` en fin de ligne pour traiter un texte, ou lancez l'action extract pour les déplacer tous d'un coup dans un fichier de contenu. Pour trouver les composants qui restent à traiter, dépliez **Not Extracted** dans l'onglet Intlayer.

</Question>

<Question title="Faut-il installer le LSP Intlayer séparément de l'extension VS Code ?">

Non. Le [language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md) est fourni avec l'extension et démarre tout seul, le go to definition, les aperçus au survol et la complétion des clés fonctionnent donc sans configuration supplémentaire. N'installez `@intlayer/lsp` vous-même que pour d'autres éditeurs ou agents, comme Neovim, Helix ou Claude Code.

</Question>

</FAQ>
