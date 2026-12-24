---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "Pourquoi Intlayer ? Avantages face aux autres bibliothèques i18n"
description: Découvrez les bénéfices et avantages d'utiliser Intlayer dans vos projets. Comprenez pourquoi Intlayer se démarque parmi les autres frameworks.
keywords:
  - Bénéfices
  - Avantages
  - Intlayer
  - Framework
  - Comparaison
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "Ajouter la section Pourquoi Intlayer plutôt que les alternatives"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Sortie du Compilateur"
  - version: 5.8.0
    date: 2025-08-19
    changes: "Mise à jour du tableau comparatif"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# Pourquoi devriez-vous envisager Intlayer ?

<iframe title="Tout sur l'i18n : le guide complet de l'internationalisation web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Qu'est-ce qu'Intlayer ?

**Intlayer** est une bibliothèque d'internationalisation conçue spécifiquement pour les développeurs JavaScript. Elle permet la déclaration de votre contenu partout dans votre code. Elle convertit les déclarations de contenu multilingue en dictionnaires structurés pour s'intégrer facilement dans votre code. En utilisant TypeScript, **Intlayer** rend votre développement plus robuste et plus efficace.

## Pourquoi Intlayer plutôt que des alternatives ?

Par rapport à `next-intl` ou `i18next`, Intlayer intègre d'office ces optimisations :

<AccordionGroup>
<Accordion header="Taille du bundle">

Une page ne charge que le contenu qu'elle utilise, et non des fichiers JSON entiers. La taille du **bundle et des pages diminue ainsi jusqu'à 50 %**.

![JavaScript téléchargé par page avec 13 setups i18n pour Next.js, en static et en scoped dynamic : de 145,2 Ko avec next-intlayer à 281,4 Ko avec tolgee, contre 144,3 Ko sans i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="Maintenabilité">

Le contenu est découpé par fonctionnalité, ce qui **facilite la maintenance** des grandes applications : dupliquez ou supprimez un dossier sans passer en revue tout votre contenu. Intlayer est aussi **entièrement typé**, ce qui garantit l'exactitude du contenu.

</Accordion>
<Accordion header="Prêt pour les agents IA">

Un contenu colocalisé **réduit le contexte** nécessaire à un grand modèle de langage (LLM). Les agents IA disposent aussi d'une **CLI** qui détecte les traductions manquantes, d'un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)**, d'un **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** et d'**[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)**.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)

</Accordion>
<Accordion header="Fonctionnalité">

Des fonctionnalités que les autres solutions i18n n'ont pas : [support de Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md), [récupération de contenu externe](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/function_fetching.md), [chargement de contenu de fichiers](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/file.md), [mise à jour en direct du contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/live.md), [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) et plus encore.

- [support de Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md)
- [récupération de contenu externe](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/function_fetching.md)
- [chargement de contenu de fichiers](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/file.md)
- [mise à jour en direct du contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/live.md)
- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Automatisation">

Traduisez dans votre pipeline CI/CD avec le LLM de votre choix, au tarif de votre fournisseur d'IA. Un **compilateur** extrait le contenu automatiquement, et [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md) vous aide à **traduire en arrière-plan**.

- [plateforme web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
<Accordion header="Performances">

Brancher de gros fichiers JSON sur des composants peut dégrader les performances et la réactivité. Intlayer optimise le chargement du contenu au moment du build.

</Accordion>
<Accordion header="Collaboration avec les non-développeurs">

Un **[éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)** auto-hébergé et **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)** permettent aux traducteurs, rédacteurs et collègues de gérer le contenu en **temps réel**. Le contenu est stocké localement, à distance, ou les deux.

- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

</Accordion>
<Accordion header="Conception multi-cadre">

Vous utilisez plusieurs frameworks (React, React Native, Vue, Angular, Svelte, etc.) ? Intlayer offre **une seule syntaxe et implémentation sur les principaux frameworks frontend**, et vous pouvez partager vos déclarations de contenu entre design system, applications et backend.

</Accordion>
</AccordionGroup>

## Pourquoi Intlayer a-t-il été créé ?

Intlayer résout un problème commun aux bibliothèques i18n habituelles comme `next-intl`, `react-i18next`, `react-intl`, `next-i18next` et `vue-i18n` : elles gèrent le contenu à un seul endroit central. Par exemple :

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Ou ici en utilisant des espaces de noms (namespaces) :

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Cette architecture ralentit le développement et rend la codebase plus difficile à maintenir :

1. **Pour chaque nouveau composant créé, vous devez :**
   - Créer la nouvelle ressource/espace de noms dans le dossier `locales`
   - Vous rappeler d'importer le nouvel espace de noms dans votre page
   - Traduire votre contenu (souvent fait manuellement par copier-coller depuis des outils d'IA)

2. **Pour chaque changement apporté à vos composants, vous devez :**
   - Rechercher la ressource/espace de noms associé (loin du composant)
   - Traduire votre contenu
   - Vous assurer que votre contenu est à jour pour chaque langue
   - Vérifier que votre espace de noms ne contient pas de clés/valeurs inutilisées
   - Vous assurer que la structure de vos fichiers JSON est identique pour toutes les langues

Les projets professionnels ajoutent souvent une plateforme de localisation pour gérer les traductions, ce qui coûte cher à mesure que le projet grossit.

Intlayer découpe le contenu par composant et le garde à côté de celui-ci, comme on le fait souvent avec le CSS (`styled-components`), les types, la documentation (`storybook`) ou les tests unitaires (`jest`).

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

Cette approche vous permet de :

1. **Augmenter la vitesse de développement**
   - Les fichiers `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` peuvent être créés à l'aide d'une extension VSCode
   - Les outils d'autocomplétion IA de votre IDE (tels que GitHub Copilot) peuvent vous aider à déclarer votre contenu, réduisant le copier-coller

2. **Nettoyer votre base de code**
   - Réduire la complexité
   - Augmenter la maintenabilité

3. **Dupliquer vos composants et leur contenu associé plus facilement (Exemple : composants de connexion/inscription, etc.)**
   - En limitant le risque d'impacter le contenu d'autres composants
   - En copiant-collant votre contenu d'une application à une autre sans dépendances externes

4. **Éviter de polluer votre base de code avec des clés/valeurs inutilisées pour des composants non utilisés**
   - Si vous n'utilisez pas un composant, Intlayer n'importera pas son contenu associé
   - Si vous supprimez un composant, vous vous souviendrez plus facilement de supprimer son contenu associé car il sera présent dans le même dossier

5. **Réduire le coût de raisonnement pour les agents IA pour déclarer votre contenu multilingue**
   - L'agent IA n'aura pas à parcourir toute votre base de code pour savoir où implémenter votre contenu
   - Les traductions peuvent facilement être effectuées par des outils d'autocomplétion IA dans votre IDE (tels que GitHub Copilot)

6. **Optimiser les performances de chargement**
   - Si un composant est chargé à la demande (lazy-loaded), son contenu associé sera chargé en même temps

> Pour comprendre d'où viennent ces bibliothèques, lisez l'histoire de l'i18n en JavaScript.

- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## Fonctionnalités supplémentaires d'Intlayer

| Fonctionnalité                                                                                                                  | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Support multi-frameworks**<br><br>Compatible avec tous les frameworks et bibliothèques majeurs, dont Next.js, React, Vite, Vue.js, Nuxt, Preact, Express et plus encore.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **Gestion de contenu propulsée par JavaScript**<br><br>Définissez et gérez votre contenu avec la flexibilité de JavaScript.<br><br> - [Déclaration de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                              |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Compilateur**<br><br>Extrait le contenu de vos composants et génère les fichiers de dictionnaire.<br><br> - [Compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **Fichier de déclaration de contenu par langue**<br><br>Déclarez votre contenu une seule fois, avant la génération automatique, pour développer plus vite.<br><br> - [Fichier de déclaration de contenu par langue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md)                                                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Environnement sécurisé par typage**<br><br>TypeScript détecte les erreurs dans le contenu et le code, et votre IDE propose l'autocomplétion.<br><br> - [Configuration de TypeScript](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Configuration simplifiée**<br><br>Démarrez avec une configuration minimale. Internationalisation, routage, IA, build et gestion du contenu sont réglables.<br><br> - [Explorer l'intégration Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Récupération simplifiée du contenu**<br><br>Un seul hook renvoie tout votre contenu, sans appel à `t` pour chaque string.<br><br> - [Intégration React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                            |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Implémentation cohérente des composants serveur**<br><br>Composants client et composants serveur Next.js utilisent le même code, sans fonction `t` à transmettre.<br><br> - [Composants serveur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Base de code organisée**<br><br>1 composant = 1 dictionnaire dans le même dossier : les traductions sont faciles à trouver et à maintenir.<br><br> - [Comment fonctionne Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Routage amélioré**<br><br>Prise en charge complète du routage, structures complexes comprises, pour Next.js, React, Vite, Vue.js, etc.<br><br> - [Explorer l'intégration Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                         |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Support de Markdown**<br><br>Importez des fichiers locaux et du Markdown distant pour des pages multilingues (politique de confidentialité, documentation) et lisez les métadonnées Markdown dans votre code.<br><br> - [Fichiers de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/file.md)                                                                                                                                                                                                                                                                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Éditeur visuel et Intlayer Studio gratuits**<br><br>Les rédacteurs utilisent un éditeur visuel gratuit et Intlayer Studio, sans plateforme de localisation. Synchronisez le contenu avec Git, ou déportez-le en tout ou partie dans Intlayer Studio.<br><br> - [Éditeur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)                                                                                                                               |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Contenu éliminable au build (Tree-shakable)**<br><br>Charge le contenu par composant et exclut du bundle le contenu inutilisé. Prend en charge le lazy loading.<br><br> - [Optimisation du build de l'application](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Rendu statique**<br><br>Ne bloque pas le rendu statique.<br><br> - [Intégration Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **Traduction propulsée par l'IA**<br><br>Traduisez votre site en 231 langues en un clic, avec votre propre fournisseur d'IA et votre clé API.<br><br> - [Intégration CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/CI_CD.md) <br> - [CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md) <br> - [Remplissage automatique](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/autoFill.md)                                                                                                                                                     |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **Intégration du serveur MCP**<br><br>Un serveur MCP (Model Context Protocol) pour gérer le contenu et les workflows i18n depuis votre IDE.<br><br> - [Serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **Extension VSCode**<br><br>Gérez contenu et traductions, construisez les dictionnaires, traduisez et plus encore.<br><br> - [Extension VSCode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Interopérabilité**<br><br>Fonctionne avec react-i18next, next-i18next, next-intl et react-intl.<br><br> - [Intlayer et react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/intlayer_with_react-intl.md) <br> - [Intlayer et next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/intlayer_with_next-intl.md) <br> - [Intlayer et next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/intlayer_with_next-i18next.md) <br> - [Adaptateurs de compatibilité Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md) |
| Tester les traductions manquantes (CLI/CI)                                                                                      | ✅ CLI : npx intlayer content test (audit compatible CI)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

## Comparaison d'Intlayer avec d'autres solutions

| Fonctionnalité                                           | `intlayer`                                                                                                                                                          | `react-i18next`                                                                                                                                       | `react-intl` (FormatJS)                                                                                                                                                                      | `lingui`                                                         | `next-intl`                                                              | `next-i18next`                                                                                                                                        | `vue-i18n`                                                                      |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Traductions proches des composants**                   | ✅ Oui, contenu colocalisé avec chaque composant                                                                                                                    | ❌ Non                                                                                                                                                | ❌ Non                                                                                                                                                                                       | ❌ Non                                                           | ❌ Non                                                                   | ❌ Non                                                                                                                                                | ✅ Oui - en utilisant les `Single File Components` (SFC)                        |
| **Intégration TypeScript**                               | ✅ Avancée, types stricts auto-générés                                                                                                                              | ⚠️ De base ; configuration supplémentaire pour la sécurité                                                                                            | ✅ Bonne, mais moins stricte                                                                                                                                                                 | ⚠️ Typages, nécessite une configuration                          | ✅ Bonne                                                                 | ⚠️ De base                                                                                                                                            | ✅ Bonne (types disponibles ; la sécurité des clés nécessite une configuration) |
| **Détection des traductions manquantes**                 | ✅ Erreur TypeScript affichée et erreur/avertissement au build                                                                                                      | ⚠️ Principalement des chaînes de secours au runtime                                                                                                   | ⚠️ Chaînes de secours                                                                                                                                                                        | ⚠️ Nécessite une configuration supplémentaire                    | ⚠️ Secours au runtime                                                    | ⚠️ Secours au runtime                                                                                                                                 | ⚠️ Secours/avertissements au runtime (configurable)                             |
| **Contenu riche (JSX/Markdown/composants)**              | ✅ Support direct                                                                                                                                                   | ⚠️ Limité / interpolation uniquement                                                                                                                  | ⚠️ Syntaxe ICU, pas du vrai JSX                                                                                                                                                              | ⚠️ Limité                                                        | ❌ Non conçu pour les nœuds riches                                       | ⚠️ Limité                                                                                                                                             | ⚠️ Limité (composants via `<i18n-t>`, Markdown via plugins)                     |
| **Traduction propulsée par l'IA**                        | ✅ Oui, prend en charge plusieurs fournisseurs d'IA. Utilisable avec vos propres clés API. Prend en compte le contexte de votre application et la portée du contenu | ❌ Non                                                                                                                                                | ❌ Non                                                                                                                                                                                       | ❌ Non                                                           | ❌ Non                                                                   | ❌ Non                                                                                                                                                | ❌ Non                                                                          |
| **Éditeur visuel**                                       | ✅ Oui, éditeur visuel local + Intlayer Studio optionnel ; peut externaliser le contenu de la base de code ; intégrable                                             | ❌ Non / disponible via des plateformes de localisation externes                                                                                      | ❌ Non / disponible via des plateformes de localisation externes                                                                                                                             | ❌ Non / disponible via des plateformes de localisation externes | ❌ Non / disponible via des plateformes de localisation externes         | ❌ Non / disponible via des plateformes de localisation externes                                                                                      | ❌ Non / disponible via des plateformes de localisation externes                |
| **Routage localisé**                                     | ✅ Oui, prend en charge les chemins localisés dès le départ (fonctionne avec Next.js & Vite)                                                                        | ⚠️ Non intégré, nécessite des plugins (ex. `next-i18next`) ou une config de routeur personnalisée                                                     | ❌ Non, uniquement le formatage des messages, le routage doit être manuel                                                                                                                    | ⚠️ Non intégré, nécessite des plugins ou une config manuelle     | ✅ Intégré, App Router prend en charge le segment `[locale]`             | ✅ Intégré                                                                                                                                            | ❌ Non fourni (Nuxt i18n le fournit)                                            |
| **Génération de routes dynamiques**                      | ✅ Oui                                                                                                                                                              | ⚠️ Plugin/écosystème ou configuration manuelle                                                                                                        | ❌ Non fourni                                                                                                                                                                                | ⚠️ Plugin/manuel                                                 | ✅ Oui                                                                   | ✅ Oui                                                                                                                                                | ❌ Non fourni (Nuxt i18n le fournit)                                            |
| **Pluralisation**                                        | ✅ `plural()` (CLDR), `enu()`                                                                                                                                       | ✅ Configurable (plugins comme i18next-icu)                                                                                                           | ✅ (ICU)                                                                                                                                                                                     | ✅ (ICU/messageformat)                                           | ✅ Bonne                                                                 | ✅ Bonne                                                                                                                                              | ✅ Règles de pluralisation intégrées                                            |
| **Formatage (dates, nombres, devises)**                  | ✅ Formateurs optimisés (Intl sous le capot)                                                                                                                        | ⚠️ Via des plugins ou l'utilisation personnalisée d'Intl                                                                                              | ✅ Formateurs ICU                                                                                                                                                                            | ✅ Assistants ICU/CLI                                            | ✅ Bon (assistants Intl)                                                 | ✅ Bon (assistants Intl)                                                                                                                              | ✅ Formateurs date/nombre intégrés (Intl)                                       |
| **Format de contenu**                                    | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                                                          | ⚠️ .json                                                                                                                                              | ✅ .json, .js                                                                                                                                                                                | ⚠️ .po, .json                                                    | ✅ .json, .js, .ts                                                       | ⚠️ .json                                                                                                                                              | ✅ .json, .js                                                                   |
| **Support ICU**                                          | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                                                   | ⚠️ Via plugin (i18next-icu)                                                                                                                           | ✅ Oui                                                                                                                                                                                       | ✅ Oui                                                           | ✅ Oui                                                                   | ⚠️ Via plugin (`i18next-icu`)                                                                                                                         | ⚠️ Via formateur/compilateur personnalisé                                       |
| **Assistants SEO (hreflang, sitemap)**                   | ✅ Outils intégrés : assistants pour sitemap, robots.txt, métadonnées                                                                                               | ⚠️ Plugins communautaires/manuel                                                                                                                      | ❌ Non central                                                                                                                                                                               | ❌ Non central                                                   | ✅ Bon                                                                   | ✅ Bon                                                                                                                                                | ❌ Non central (Nuxt i18n fournit des assistants)                               |
| **Écosystème / Communauté**                              | ⚠️ Plus petit mais en croissance rapide et réactif                                                                                                                  | ✅ Le plus grand et mature                                                                                                                            | ✅ Grand                                                                                                                                                                                     | ⚠️ Plus petit                                                    | ✅ Taille moyenne, axé sur Next.js                                       | ✅ Taille moyenne, axé sur Next.js                                                                                                                    | ✅ Grand dans l'écosystème Vue                                                  |
| **Rendu côté serveur & Composants serveur**              | ✅ Oui, rationalisé pour le SSR / React Server Components                                                                                                           | ⚠️ Pris en charge au niveau de la page mais nécessite de passer les fonctions t sur l'arborescence des composants pour les composants serveur enfants | ⚠️ Pris en charge au niveau de la page avec une configuration supplémentaire, mais nécessite de passer les fonctions t sur l'arborescence des composants pour les composants serveur enfants | ✅ Pris en charge, configuration requise                         | ✅ `useTranslations` / `getTranslations` (Server Components)             | ⚠️ Pris en charge au niveau de la page mais nécessite de passer les fonctions t sur l'arborescence des composants pour les composants serveur enfants | ✅ SSR via Nuxt/Vue SSR (pas de RSC)                                            |
| **Tree-shaking (charger uniquement le contenu utilisé)** | ✅ Oui, par composant au build via des plugins Babel/SWC                                                                                                            | ⚠️ Charge généralement tout (peut être amélioré avec des espaces de noms/découpage de code)                                                           | ⚠️ Charge généralement tout                                                                                                                                                                  | ❌ Pas par défaut                                                | ⚠️ Partiel                                                               | ⚠️ Partiel                                                                                                                                            | ⚠️ Partiel (avec découpage de code/config manuelle)                             |
| **Chargement différé (Lazy loading)**                    | ✅ Oui, par langue / par dictionnaire                                                                                                                               | ✅ Oui (ex. backends/namespaces à la demande)                                                                                                         | ✅ Oui (séparer les bundles de langue)                                                                                                                                                       | ✅ Oui (importations de catalogue dynamiques)                    | ✅ Oui (par route/par langue), nécessite une gestion des espaces de noms | ✅ Oui (par route/par langue), nécessite une gestion des espaces de noms                                                                              | ✅ Oui (messages de langue asynchrones)                                         |
| **Purger le contenu inutilisé**                          | ✅ Oui, par dictionnaire au build                                                                                                                                   | ❌ Non, uniquement via une segmentation manuelle des espaces de noms                                                                                  | ❌ Non, tous les messages déclarés sont regroupés                                                                                                                                            | ✅ Oui, clés inutilisées détectées et abandonnées au build       | ❌ Non, peut être géré manuellement avec la gestion des espaces de noms  | ❌ Non, peut être géré manuellement avec la gestion des espaces de noms                                                                               | ❌ Non, uniquement possible via le lazy-loading manuel                          |
| **Gestion des grands projets**                           | ✅ Encourage le modulaire, adapté au design-system                                                                                                                  | ⚠️ Nécessite une bonne discipline de fichiers                                                                                                         | ⚠️ Les catalogues centraux peuvent devenir volumineux                                                                                                                                        | ⚠️ Peut devenir complexe                                         | ✅ Modulaire avec configuration                                          | ✅ Modulaire avec configuration                                                                                                                       | ✅ Modulaire avec configuration de Vue Router/Nuxt i18n                         |

## Étoiles GitHub

Les étoiles GitHub reflètent la popularité, la confiance de la communauté et la pertinence à long terme. Elles ne mesurent pas la qualité technique, mais montrent combien de développeurs trouvent un projet utile, le suivent et pourraient l'adopter, ce qui aide à comparer l'attraction et la croissance des écosystèmes.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## Activité des commits

Les étoiles mesurent la popularité. Les commits mesurent le travail investi dans un projet. Au moment de l'écriture, Intlayer compte environ 7 500 commits, plus que la plupart des bibliothèques comparées ici, et environ 5 fois plus que `next-intl` ou `next-i18next`.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer est un monorepo : ce total inclut chaque package de framework, la CLI et la documentation. Lisez les commits comme un signal d'activité, pas de qualité.

## Téléchargements npm

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

Les téléchargements favorisent les solutions les plus anciennes : une bibliothèque publiée il y a des années est toujours installée par chaque projet qui l'a choisie à l'époque, chaque exécution de CI et chaque package qui en dépend. Ce chiffre mesure l'inertie plus qu'un choix réfléchi.

Les assistants IA amplifient l'effet. `next-intl`, `i18next` et `vue-i18n` remplissent leur code d'entraînement : ils les proposent donc par défaut sans comparer les alternatives, et chaque suggestion nourrit la suivante. Comparez sur le benchmark plutôt que sur les téléchargements.

## Interopérabilité

`intlayer` peut aussi gérer vos namespaces `react-intl`, `react-i18next`, `next-intl`, `next-i18next` et `vue-i18n` : déclarez le contenu dans le format de votre bibliothèque, et Intlayer génère les namespaces à l'endroit voulu (ex. `/messages/{{locale}}/{{namespace}}.json`).

Pour garder l'API de votre bibliothèque actuelle, utilisez les **adaptateurs de compatibilité (compat adapters)** : des packages avec la même API que `react-i18next`, `next-intl`, `react-intl`, `vue-i18n`, etc., alimentés par les dictionnaires Intlayer. Vous migrez progressivement, sans réécrire votre code. Consultez la [documentation des adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md).

- [documentation des adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)

## Questions fréquentes

<FAQ>

<Question title="Quelles sont les différentes solutions pour internationaliser une application JavaScript ?">

Trois générations coexistent :

- **Bibliothèques à catalogue d'exécution** : `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`, `svelte-i18n`. Des espaces de noms JSON chargés à l'exécution. Matures, indépendantes du framework, non typées, et livrées en entier à la page.
- **Bibliothèques à messages compilés** : `Lingui`, `Paraglide`, et `next-intl` ou `react-intl` avec une étape d'extraction. Meilleur comportement de bundle et typage partiel, mais toujours un catalogue centralisé.
- **Bibliothèques à couche de contenu** : `Intlayer`. Le contenu est déclaré et compilé par composant, si bien que le typage, le tree shaking, les outils d'édition et la traduction par IA proviennent tous des mêmes déclarations.

</Question>
<Question title="Quel poids l'i18n ajoute-t-elle à la taille de mon bundle ?">

Bien moins qu'une configuration à namespaces : une page ne télécharge jamais un catalogue qu'elle n'affiche pas. Le markup rendu côté serveur résout son contenu sur le serveur, et le compilateur remplace au build les appels `useIntlayer` par les entrées exactes qu'utilise le composant, en éliminant les clés et langues inutilisées. Les [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md) découpent le reste par locale. Face aux alternatives habituelles, la taille du bundle et des pages baisse jusqu'à 50 %. Voir l'[optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md) et le [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md).

- [dictionnaires dynamiques](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md)
- [optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)

</Question>
<Question title="Puis-je migrer depuis `i18next`, `next-intl` ou `react-i18next` sans réécrire mes composants ?">

Oui, de deux façons. Migrez le contenu progressivement avec le [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md) ou le [guide de migration next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-intl_to_intlayer.md). Ou gardez votre API actuelle : les [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md) reprennent celle de `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` et `Lingui`, servie par des dictionnaires Intlayer. Les imports changent, pas le code des composants.

- [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md)
- [guide de migration next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-intl_to_intlayer.md)
- [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)

</Question>
<Question title="Puis-je conserver mes fichiers de traduction JSON existants ?">

Oui. Pointez une [règle de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) vers eux, par exemple `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. Vos fichiers restent la source de vérité et les traductions y sont réécrites. Les catalogues gettext `.po` fonctionnent de la même façon, et les [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md) permettent de séparer le contenu par langue au lieu de regrouper les locales dans un seul fichier. Le [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md) et le [plugin de synchronisation PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md) fonctionnent encore en v10, mais sont dépréciés et seront supprimés dans une prochaine version.

- [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md)
- [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md)
- [plugin de synchronisation PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-po.md)
- [fichiers par locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/per_locale_file.md)

</Question>
<Question title="Dois-je déplacer mon contenu clé par clé ?">

Non. `npx intlayer extract` sort les strings destinées aux utilisateurs de vos fichiers source vers un fichier `.content` placé à côté de chacun : vous relisez un diff au lieu de copier les strings à la main. Voir la [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md).

- [commande extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/extract.md)

Pour tout automatiser, le [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) fait de même au build sur JSX, TSX, Vue et Svelte, en régénérant les dictionnaires à chaque changement, sans clés à maintenir. Il repose sur l'analyse statique : les strings qui n'existent qu'à l'exécution restent hors de portée, et il a besoin de quelques annotations pour distinguer le texte affiché de la logique applicative.

- [compilateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)

</Question>
<Question title="Quels outils d'éditeur et d'agent IA sont disponibles ?">

Cinq éléments, tous optionnels :

- **[Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)** : passez d'une clé `useIntlayer` au fichier de contenu qui la déclare, extrayez du contenu depuis un composant, et lancez build, fill, test, push et pull depuis la palette de commandes ou un onglet Intlayer dédié.
- **[Serveur LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)** : la même connaissance dans tout éditeur qui parle LSP, avec aller à la définition, rechercher toutes les références, aperçus au survol d'une valeur traduite, autocomplétion des clés et des champs, et un avertissement lorsqu'une clé n'est déclarée nulle part. Il résout aussi les appels `i18next`, `react-i18next`, `next-intl` et `use-intl`, ce qui aide pendant la migration.
- **[Serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)** : expose la documentation et la CLI d'Intlayer à Cursor, VS Code, Claude Desktop, Claude Code et ChatGPT, afin qu'un assistant réponde à partir de la documentation actuelle au lieu de deviner, et puisse exécuter lui-même des commandes telles que `intlayer fill`.
- **[Compétences d'agent](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)** : des compétences ciblées telles que `intlayer-config`, `intlayer-cli` et `intlayer-content`, plus une par framework, qui apprennent à un agent votre configuration de routage et les types de nœuds de contenu.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/eslint.md)** : `no-raw-text` signale les chaînes codées en dur, avec d'autres règles pour les clés de dictionnaire statiques et le contenu inutilisé.

</Question>
<Question title="En quoi Intlayer est-il différent de next-intl ?">

`next-intl` est une couche de messages pour Next.js : des fichiers JSON par locale, lus avec `useTranslations`. Intlayer est une couche de contenu : les déclarations vivent à côté du composant, sont typées à partir de la déclaration et compilées par composant, si bien qu'une page ne livre que ce qu'elle affiche. Il couvre aussi ce que `next-intl` vous laisse à faire : traduction par IA, éditeur visuel, Intlayer Studio et vérification des traductions manquantes en CI. Pour garder l'API de `next-intl`, utilisez l'[adaptateur de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md).

- [adaptateur de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)

</Question>
<Question title="En quoi Intlayer est-il différent de i18next et react-i18next ?">

`i18next` résout des clés textuelles dans des namespaces à l'exécution : une clé renommée ou mal orthographiée échoue en silence, et chaque namespace touché par une page est téléchargé en entier. Intlayer résout le contenu au build contre des types générés : une mauvaise clé est une erreur de compilation, et seules les entrées affichées atteignent le bundle. `i18next` a plus de plugins et un historique plus long ; Intlayer a le typage, la taille du bundle et les outils d'édition et d'automatisation. Voir le [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md) ou l'[adaptateur de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md).

- [guide de migration i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_i18next_to_intlayer.md)
- [adaptateur de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)

</Question>
<Question title="Intlayer est-il plus rapide ou plus léger que les alternatives ?">

Sur la taille du bundle et des pages, oui : jusqu'à 50 % de moins que les configurations à namespaces. Le [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md) publie la méthode et les chiffres par framework, dont [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/vue.md) et [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/svelte.md) : vous pouvez les reproduire.

- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/vue.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/svelte.md)

</Question>
<Question title="Vaut-il la peine de migrer une application existante ?">

Cela dépend de ce qui vous gêne. Taille du bundle, traductions manquantes silencieuses ou traducteurs dépendants d'un développeur : la migration est rentable. Catalogues petits et stables : le gain est plus faible. Aucune réécriture n'est nécessaire : les [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md) conservent votre API, et les [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md) gardent vos fichiers JSON comme source de vérité pendant que les deux couches coexistent (le [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md) est déprécié en v10).

- [règles de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/content_rules.md)
- [adaptateurs de compatibilité](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/index.md)
- [plugin de synchronisation JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/plugins/sync-json.md)

</Question>
<Question title="Qu'offre Intlayer que les autres bibliothèques d'i18n n'offrent pas ?">

Du [contenu Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md), du [contenu récupéré depuis une source externe](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md), le chargement de contenu de fichier, des [mises à jour de contenu en direct](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/live.md), un [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md), un [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md), un [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) qui extrait le contenu des composants existants, des [variantes de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/variants.md) pour les tests A/B, des [analyses](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md) sur l'exposition du contenu, un [serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md), un [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md) et des [compétences d'agent](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md).

- [contenu Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md)
- [contenu récupéré depuis une source externe](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md)
- [mises à jour de contenu en direct](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/live.md)
- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)
- [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)
- [variantes de contenu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/variants.md)
- [analyses](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md)
- [serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)
- [compétences d'agent](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)

</Question>
<Question title="Puis-je utiliser Intlayer uniquement comme gestionnaire de traductions et conserver ma bibliothèque actuelle ?">

Oui. Intlayer peut générer vos espaces de noms dans le format et à l'emplacement attendus par votre bibliothèque actuelle, par exemple `/messages/{locale}/{namespace}.json`, si bien que vous obtenez la traduction par IA, l'éditeur et les vérifications CI tandis que le code de votre application continue d'utiliser sa bibliothèque d'i18n existante.

</Question>
<Question title="Intlayer est-il gratuit et open source ?">

Oui, sous licence Apache 2.0, usage commercial inclus. Studio hébergé est un service payant optionnel qui peut aussi être [auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md).

- [auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)

</Question>

</FAQ>
