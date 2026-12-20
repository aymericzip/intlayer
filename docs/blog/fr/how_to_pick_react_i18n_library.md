---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Meilleure bibliothèque i18n pour React en 2027 : comment choisir"
description: "react-i18next, react-intl, use-intl, Lingui, Paraglide, Tolgee et Intlayer comparés sur la taille du bundle, les fuites de contenu, le typage et les RSC, benchmark à l'appui."
keywords:
  - meilleure bibliothèque i18n react
  - react i18n
  - react internationalisation
  - react-i18next
  - react-intl
  - Lingui
  - use-intl
  - Paraglide
  - Intlayer
  - comparatif bibliothèques i18n react
slugs:
  - blog
  - how-to-pick-react-i18n-library
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2081s
---

# Meilleure bibliothèque i18n pour React : comment choisir en 2027

React ne fournit aucune primitive i18n. La bibliothèque que vous choisissez dès le premier jour détermine la manière dont les traductions sont stockées, comment elles arrivent dans le bundle, et la charge de maintenance qui vous incombera pour les années à venir. La plupart des équipes choisissent par popularité, puis découvrent les compromis une fois arrivées à 2 000 clés.

Ce guide se concentre sur React pur (Vite, React Router, TanStack Start). Next.js a ses propres contraintes, détaillées dans le [comparatif Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md). Les chiffres viennent du [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md) exécuté le 5 décembre 2026 : la même app de 10 pages et 10 locales, construite avec chaque bibliothèque.

- [comparatif Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md)
- [benchmark TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)

## Réponse courte

La bonne bibliothèque dépend de votre projet. Ces choix par défaut couvrent la plupart des cas.

- **Vous utilisez déjà `react-i18next` et ça fonctionne** : gardez-le. C'est l'écosystème le plus large, avec le plus de réponses en ligne. Prévoyez vous-même les namespaces, le lazy loading et le typage des clés, aucun n'étant actif par défaut.
- **Vos traductions arrivent en ICU depuis un TMS ou une agence** : `react-intl` ou `use-intl`. Les deux lisent ICU nativement.
- **Vous voulez le moins de JavaScript possible par page et acceptez une étape `extract` / `compile`** : Lingui. Il ajoutait 4,5 ko par page par rapport à l'app sans i18n, le plus faible du lot.
- **Vous voulez des clés typées et aucun contenu en trop, sans découper les namespaces à la main** : Intlayer. Avec `importMode: "dynamic"`, c'était la seule bibliothèque à 0 % de contenu des autres pages et 0 % des autres locales sans aucun travail sur les namespaces.

## Table of Contents

<TOC/>

## Six questions à se poser avant de comparer les bibliothèques

Un tableau de fonctionnalités est inutile si vous ne savez pas quelles lignes comptent pour vous. Commencez par répondre à celles-ci.

1. **Comment l'application est-elle rendue ?** SPA uniquement, SSR avec hydratation, ou React Server Components. Les hooks basés sur le contexte fonctionnent partout dans une SPA. Avec RSC, un hook impose `"use client"` sur chaque composant qui affiche du texte, vous aurez donc également besoin d'une API côté serveur.
2. **Qui rédige les traductions ?** Les développeurs, une équipe interne utilisant un TMS, une agence livrant des fichiers ICU, ou un pipeline IA. Cela dicte le format de catalogue bien plus que n'importe quel détail d'API.
3. **Combien de locales et de pages ?** Deux locales et cinq pages peuvent se permettre de tout inclure dans le bundle. Dix locales et cinquante routes ne le peuvent pas, et la stratégie de chargement devient alors le coût principal.
4. **Avez-vous besoin du typage sur les clés ?** Une faute de frappe dans `t("checkout.totl")` compile dans toutes les bibliothèques basées sur des clés, à moins de configurer le typage vous-même. Décidez si cela est acceptable.
5. **Que contient la chaîne de caractères ?** Du texte brut, des pluriels, ou des phrases avec un composant `<Link>` au milieu. Le contenu riche est le point où la plupart des API deviennent peu pratiques.
6. **Combien de temps vivra le projet ?** Un prototype de trois mois et un produit de cinq ans ne nécessitent pas la même quantité d'outillage de build.

Notez vos réponses. Tout ce qui suit y fait référence.

## Le paysage en une image

Quinze ans d'i18n JavaScript se résument en quatre vagues architecturales, et les bibliothèques React que vous allez comparer sont issues de vagues différentes.

![Histoire des bibliothèques i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Dictionnaires au runtime (2011 à 2017) : i18next, react-intl">

Catalogues JSON chargés en mémoire, résolution de `t("a.b")` au runtime, syntaxe ICU ou personnalisée analysée dans le navigateur. Plus grands écosystèmes, runtimes les plus lourds, typage optionnel.

</Accordion>
<Accordion header="Macros à la compilation (2018 à 2021) : Lingui, typesafe-i18n">

Messages extraits au build, compilés en catalogues compacts, arguments typés. Une étape de build supplémentaire (`extract`, `compile`) en échange de bundles plus légers.

</Accordion>
<Accordion header="Server-first (2022 à 2024) : use-intl / next-intl">

Conçus autour du SSR et des Server Components. Rendu sur le serveur, hydratation uniquement de ce dont le client a besoin. Toujours basés sur des clés et centralisés.

</Accordion>
<Accordion header="Compilateur et contenu colocalisé (2024 à 2026) : Paraglide, Intlayer, wuchale">

Le contenu est compilé en fonctions optimisées pour le tree-shaking ou en dictionnaires par composant. Les types sont générés, les traductions manquantes font échouer le build, et la traduction par IA s'exécute depuis la CLI.

</Accordion>
</AccordionGroup>

L'[histoire de l'i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md) détaille la manière dont chaque vague a répondu aux problèmes de la précédente.

- [histoire de l'i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## La décision la plus importante : où vit le contenu et quand il se charge

Toutes les bibliothèques React i18n partagent la même structure : un store, un provider, un hook. Tout ce que le provider reçoit se retrouve dans le bundle client ou dans le payload d'hydratation. Les deux choix structurels sont donc :

- **Contenu centralisé ou scopé.** Un seul `en.json` pour toute l'application, ou une déclaration par composant (ou par namespace).
- **Import statique ou dynamique.** Tout est packagé au démarrage, ou bien la locale active et la route sont récupérées à la demande.

Le graphique ci-dessous estime le payload pour une application théorique de 1 à 10 pages, traduite en 1 à 10 locales, avec environ 30 Ko de texte par page.

![Fuite de contenu théorique selon l'architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

Le contenu centralisé avec imports statiques augmente sur les deux axes : 10 pages multipliées par 10 locales représentent 300 Ko de texte sur chaque page. Les imports dynamiques suppriment l'axe des locales. Le scoping supprime l'axe des pages. Seule la combinaison des deux permet de maintenir un payload constant.

Ce n'est pas une propriété intrinsèque de la bibliothèque, mais une question de discipline. `react-i18next` peut être scopé avec des namespaces et des backends asynchrones. `use-intl` peut être découpé par route. Mais rien ne l'impose, et un simple `<Button>` partagé appelant `t("common:cta")` transforme discrètement `common` en une dépendance de chaque route. Le [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md) mesure cela sous les termes de « fuite depuis d'autres routes » et « fuite depuis d'autres locales », et c'est de là que provient la majeure partie des écarts entre les bibliothèques.

- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)

Si votre réponse à la question 3 était « beaucoup de locales, beaucoup de pages », accordez plus d'importance à cette section qu'à toute préférence d'API. L'article [i18n par composant vs centralisée](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md) approfondit l'impact sur la maintenance de ce même choix.

- [i18n par composant vs centralisée](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md)

## Les candidats

<iframe title="Tout sur l'i18n : le guide complet de l'internationalisation web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2081&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![Écosystème des bibliothèques i18n pour React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Bibliothèque            | Modèle de contenu                              | Typage des clés                 | Format de message                | Taille de la bibliothèque (gzip) |
| :---------------------- | :--------------------------------------------- | :------------------------------ | :------------------------------- | :------------------------------- |
| `react-i18next`         | JSON centralisé, namespaces                    | Optionnel (`CustomTypeOptions`) | i18next (pluriels par suffixe)   | 20,0 ko                          |
| `react-intl` (FormatJS) | JSON centralisé, ICU                           | Optionnel (extraction + union)  | ICU                              | 15,8 ko                          |
| `@tolgee/react`         | Centralisé, édition in-context                 | Non                             | ICU                              | 13,8 ko                          |
| `use-intl`              | JSON centralisé, ICU                           | Optionnel (declaration merging) | ICU                              | 13,0 ko                          |
| `react-intlayer`        | `.content.ts` par composant                    | Générés, actifs par défaut      | Intlayer (+ ICU via adaptateurs) | 4,8 ko                           |
| Lingui                  | Texte source dans le code, catalogues compilés | Via le compilateur              | ICU via macros                   | 3,7 ko                           |
| Paraglide               | Fonctions de message générées                  | Générés                         | Propriétaire                     | 1,7 ko                           |

La taille de la bibliothèque correspond au provider et au hook dans un composant vide, après bundling et minification. Prise seule, elle dit peu de choses : le runtime de Paraglide est léger parce que le code est généré dans votre repo. Ce que les utilisateurs téléchargent, c'est la bibliothèque plus le contenu de la page, ce que mesure le tableau suivant.

### Ce qu'une page embarque réellement

Même app, mesurée page par page. L'app sans i18n pèse 117,3 ko de JavaScript (gzip). « JS en plus » est le meilleur résultat obtenu par chaque bibliothèque sur quatre stratégies de chargement. Les deux colonnes de fuite utilisent le chargement dynamique sans namespaces, c'est-à-dire la façon dont la plupart des apps démarrent.

| Bibliothèque    | JS en plus par page (meilleure stratégie) | Contenu des autres pages (sans namespaces) | Contenu des autres locales (sans namespaces) |
| :-------------- | :---------------------------------------- | :----------------------------------------- | :------------------------------------------- |
| Lingui          | +4,5 ko                                   | 0 %                                        | 9,3 %                                        |
| Intlayer        | +10,5 ko                                  | 0 %                                        | 0 %                                          |
| `use-intl`      | +13,2 ko                                  | 89,8 %                                     | 0 %                                          |
| Paraglide       | +13,6 ko                                  | 0 %                                        | 49,7 % (pas de mode dynamique)               |
| `react-intl`    | +15,6 ko                                  | 89,7 %                                     | 0 %                                          |
| `@tolgee/react` | +17,8 ko                                  | 90,0 %                                     | 0 %                                          |
| `react-i18next` | +19,7 ko                                  | 89,7 %                                     | 23,0 %                                       |

Versions : `react-i18next` 18.0.3, `react-intl` 12.2.3, `use-intl` 4.15.1, `@tolgee/react` 7.4.0, Lingui 6.12.0, Paraglide 3.5.0, `react-intlayer` 9.10.0. Les [résultats bruts](https://github.com/intlayer-org/benchmark-i18n/tree/main) couvrent chaque page et chaque locale.

- [résultats bruts](https://github.com/intlayer-org/benchmark-i18n/tree/main)

`react-i18next`, `react-intl`, `use-intl` et Tolgee atteignent tous 0 % de fuite, mais seulement après avoir découpé les messages en namespaces par route et les avoir chargés en lazy loading. Lingui embarque le moins de code. Intlayer atteint 0 % sur les deux axes parce que le contenu est déjà déclaré par composant. Paraglide n'a pas de chargement par locale : avec 2 locales, la moitié du texte traduit d'une page n'est jamais affichée.

Deux éléments que les tableaux ne montrent pas. Paraglide génère du code dans votre repo, ce qui implique une étape de régénération avant chaque commit et des conflits de merge sur les fichiers générés. Et Intlayer nécessite un plugin de bundler (`vite-intlayer` ou équivalent), il ne peut donc pas fonctionner sans étape de build.

## Activité des commits

Les commits mesurent le travail investi dans chaque projet. Un monorepo compte chaque package qu'il publie : lisez ce chiffre comme un signal d'activité, pas de qualité.

<GithubCommits repositories="i18next/react-i18next,formatjs/formatjs,amannn/next-intl,tolgee/tolgee-js,lingui/js-lingui,opral/paraglide-js,aymericzip/intlayer" />

## Téléchargements npm

<NpmDownloads packages="react-i18next,react-intl,use-intl,@tolgee/react,@lingui/react,@inlang/paraglide-js,react-intlayer" period="last-6-months" />

Le nombre de téléchargements récompense les solutions les plus anciennes, pas les meilleures. Une bibliothèque publiée il y a des années est toujours installée par chaque projet qui l'a choisie à l'époque, par chaque exécution de CI et par chaque package qui en dépend. Ce chiffre mesure l'inertie plus qu'un choix réfléchi.

Les assistants IA amplifient cet effet. `next-intl`, `i18next` et `vue-i18n` sont omniprésents dans le code sur lequel ils ont été entraînés : ils les proposent donc par défaut, sans faire l'effort de comparer les alternatives. Chaque suggestion ajoute des téléchargements, qui alimentent la suggestion suivante. Comparez sur le benchmark plutôt que sur le nombre de téléchargements.

## Associer vos réponses à une bibliothèque

<AccordionGroup>
<Accordion header="Prototype, petite équipe, peu de locales">

Choisissez la solution la plus simple qui fonctionne sans surinvestir. `react-i18next` avec un seul fichier JSON par locale convient très bien, et dix ans de réponses sur Stack Overflow vous feront gagner du temps. Ignorez les namespaces tant que vous n'en avez pas besoin. Si le prototype devient un produit, prévoyez une migration vers un contenu scopé ; l'[adaptateur de compatibilité react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-i18next.md) permet de le faire de manière incrémentale.

- [adaptateur de compatibilité react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-i18next.md)

</Accordion>
<Accordion header="Les traductions proviennent d'une agence ou d'un TMS utilisant ICU">

Le format de votre catalogue est imposé. `react-intl` gère nativement ICU et l'outillage d'extraction FormatJS est conçu pour ce pipeline. `use-intl` lit également ICU. `react-i18next` nécessite le plugin ICU et ses propres clés de pluriel dans le cas contraire. Intlayer lit ICU via ses adaptateurs `react-intl` et `next-intl`, qui gardent vos catalogues tels quels. Son propre format `.content.ts` utilise sa propre syntaxe de pluriel, donc un pipeline ICU doit passer par un adaptateur.

</Accordion>
<Accordion header="Grande application, nombreuses routes, budget de bundle strict">

Privilégiez le contenu scopé et le chargement dynamique par défaut, plutôt que par simple convention. `Lingui` y parvient grâce à la compilation. Paraglide découpe par page mais pas par locale. Intlayer y parvient grâce aux déclarations par composant : une route n'importe que les dictionnaires utilisés par ses composants. Avec `react-i18next` ou `use-intl`, planifiez la stratégie de namespaces et de lazy loading dès le premier jour et faites-la respecter en revue de code, car l'outillage ne le fera pas à votre place.

</Accordion>
<Accordion header="La sûreté de typage n'est pas négociable">

Toutes les bibliothèques basées sur des clés peuvent être typées, mais presque aucune ne l'est par défaut. Si vous ne souhaitez pas maintenir du declaration merging devant survivre aux namespaces chargés paresseusement, choisissez une bibliothèque où les types sont générés à partir du contenu : `Lingui`, `Paraglide` ou Intlayer. L'article sur la [détection des traductions manquantes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/detecting_missing_translations.md) compare ce que chacune détecte au moment du build.

- [détection des traductions manquantes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/detecting_missing_translations.md)

</Accordion>
<Accordion header="Beaucoup de contenu riche : markdown, liens dans les phrases, composants par locale">

Les nœuds riches sont l'endroit où le modèle de `t()` renvoyant une simple chaîne de caractères montre ses limites. `react-i18next` et `Lingui` utilisent `<Trans>`, `react-intl` utilise des balises de texte riche, des approches toutes plus verbeuses que pour de simples chaînes. Les nœuds de contenu d'Intlayer acceptent directement du JSX, du markdown et des objets imbriqués, ce qui est bien plus adapté lorsque le contenu dépasse de simples libellés d'interface.

</Accordion>
<Accordion header="Les traductions seront produites par l'IA et revues par les développeurs">

Un JSON centralisé n'est alors plus obligatoire, puisqu'il n'y a pas de TMS externe vers lequel importer les données. Un contenu colocalisé associé à une CLI qui complète les locales manquantes est la voie la plus directe. La commande `fill` d'Intlayer s'exécute avec votre propre clé d'API (OpenAI, Anthropic, Mistral, Gemini) ou un modèle local, et ne traduit que ce qui a changé. Tolgee et Locize vendent de la traduction IA hébergée, et le README de Paraglide renvoie désormais vers General Translation pour le même travail.

</Accordion>
<Accordion header="Vous pourriez migrer vers Next.js App Router plus tard">

Le contexte React ne traverse pas la frontière client/serveur. Les bibliothèques basées uniquement sur un hook client (`react-i18next`, `react-intl`) nécessiteront une API serveur parallèle dès que vous adopterez les RSC. `use-intl` (via `next-intl`) et Intlayer (via `next-intlayer`) intègrent déjà cette distinction. Consultez l'article sur [l'i18n avec Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md) avant d'uniformiser un pattern.

- [l'i18n avec Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md)

</Accordion>
</AccordionGroup>

## Les limites de chaque bibliothèque

Des limites en toute transparence, car chaque option en présente.

- **`react-i18next`** : la plus lourde de l'ensemble, format de pluriel propriétaire, typage à configurer et maintenir soi-même, accumulation silencieuse de clés mortes.
- **`react-intl`** : DX verbeuse (`useIntl()` puis `formatMessage({ id })`), instance globale liée à de nombreux nœuds.
- **`use-intl`** : simple pour débuter, complexe à optimiser. Les namespaces, le chargement dynamique et le typage combinés ralentissent nettement le développement.
- **`Lingui`** : étape de build supplémentaire (`extract` / `compile`), plusieurs syntaxes concurrentes (`t()`, template taggé, `i18n.t()`, `<Trans>`) qui créent de la confusion tant pour les humains que pour les assistants IA.
- **`Paraglide`** : fichiers générés dans le repo, toutes les locales d'un message sont embarquées avec lui, et la locale est résolue à chaque appel plutôt que lue depuis un store. Depuis novembre 2026, le projet appartient à General Translation.
- **`Tolgee`** : aucun typage des clés, intégration plus difficile, l'édition in-context est son principal atout commercial.
- **`Intlayer`** : plugin de build obligatoire, écosystème plus restreint, ICU uniquement via les adaptateurs de compatibilité, contenu réparti dans la codebase par conception, ce qui demande un outillage pour exporter un JSON unique à un traducteur.
- **`gt-react`, `lingo.dev`** : non recommandés dans le benchmark : erreurs de quota lors du build, verrouillage propriétaire (vendor lock-in), et problèmes de réactivité nécessitant de forcer le re-rendu du provider.

## À quoi ressemble chaque option en code

Le même composant, un récapitulatif de panier avec un titre et un pluriel, écrit avec chaque candidat. L'aspect intéressant n'est pas le composant lui-même, mais l'endroit où réside le contenu et les informations dont dispose le vérificateur de types.

<Tabs defaultTab="react-i18next">
  <Tab label="react-i18next" value="react-i18next">

  <Tabs group="locale">
  <Tab value="en" label="Anglais">

```json fileName="public/locales/en/cart.json"
{
  "title": "Your cart",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}
```

  </Tab>
  <Tab value="fr" label="Français">

```json fileName="public/locales/fr/cart.json"
{
  "title": "Votre panier",
  "items_one": "{{count}} article",
  "items_other": "{{count}} articles"
}
```

  </Tab>
  <Tab value="es" label="Espagnol">

```json fileName="public/locales/es/cart.json"
{
  "title": "Tu carrito",
  "items_one": "{{count}} artículo",
  "items_other": "{{count}} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslation } from "react-i18next";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation("cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Les pluriels sont des clés suffixées résolues via `Intl.PluralRules`. `t` a pour signature `(key: string) => string` sauf si vous déclarez `CustomTypeOptions`, ce qui fait que `t("titel")` compile sans erreur.

  </Tab>
  <Tab label="react-intl" value="react-intl">

  <Tabs group="locale">
  <Tab value="en" label="Anglais">

```json fileName="src/locales/en.json"
{
  "cart.title": "Your cart",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

  </Tab>
  <Tab value="fr" label="Français">

```json fileName="src/locales/fr.json"
{
  "cart.title": "Votre panier",
  "cart.items": "{count, plural, one {# article} other {# articles}}"
}
```

  </Tab>
  <Tab value="es" label="Espagnol">

```json fileName="src/locales/es.json"
{
  "cart.title": "Tu carrito",
  "cart.items": "{count, plural, one {# artículo} other {# artículos}}"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const intl = useIntl();

  return (
    <section>
      <h2>
        <FormattedMessage id="cart.title" />
      </h2>
      <p>{intl.formatMessage({ id: "cart.items" }, { count })}</p>
    </section>
  );
};
```

ICU de bout en bout, ce que la plupart des plateformes TMS exportent. Les types sur `id` proviennent de l'étape d'extraction `formatjs` et d'une union générée, et non d'un comportement par défaut.

  </Tab>
  <Tab label="use-intl" value="use-intl">

  <Tabs group="locale">
  <Tab value="en" label="Anglais">

```json fileName="messages/en.json"
{
  "Cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Français">

```json fileName="messages/fr.json"
{
  "Cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  <Tab value="es" label="Espagnol">

```json fileName="messages/es.json"
{
  "Cart": {
    "title": "Tu carrito",
    "items": "{count, plural, one {# artículo} other {# artículos}}"
  }
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslations } from "use-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("Cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Même structure que `next-intl` sans les liaisons spécifiques à Next.js. Les clés sont typées une fois que vous étendez `AppConfig` avec le type des messages ; la séparation des namespaces reste à votre charge.

  </Tab>
  <Tab label="Lingui" value="lingui">

  <Tabs group="locale">
  <Tab value="en" label="Anglais">

```po fileName="src/locales/en/messages.po"
msgid "Your cart"
msgstr "Your cart"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# item} other {# items}}"
```

  </Tab>
  <Tab value="fr" label="Français">

```po fileName="src/locales/fr/messages.po"
msgid "Your cart"
msgstr "Votre panier"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# article} other {# articles}}"
```

  </Tab>
  <Tab value="es" label="Espagnol">

```po fileName="src/locales/es/messages.po"
msgid "Your cart"
msgstr "Tu carrito"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# artículo} other {# artículos}}"
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { Plural, Trans } from "@lingui/react/macro";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>
      <Trans>Your cart</Trans>
    </h2>
    <p>
      <Plural value={count} one="# item" other="# items" />
    </p>
  </section>
);
```

La langue source réside dans le composant ; les autres locales se trouvent dans des fichiers `.po` sous des identifiants hachés après l'exécution de `lingui extract`. Oublier `extract` ou `compile` bascule silencieusement vers l'anglais.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Anglais">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Français">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="Espagnol">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { m } from "../paraglide/messages.js";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count })}</p>
  </section>
);
```

Chaque message est une fonction générée et typée, de sorte qu'une clé manquante se traduit par une erreur d'import. Le dossier `paraglide/` est généré dans votre dépôt et régénéré à chaque modification.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ fr: "Votre panier", en: "Your cart", es: "Tu carrito" }),
    items: t({
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { title, items } = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{title}</h2>
      <p>{items(count)}</p>
    </section>
  );
};
```

Toutes les locales dans un seul fichier à côté du composant. Les types sont générés au build, ce qui permet à `title` d'être autocomplété et à une faute de frappe de faire échouer `tsc` sans recourir au declaration merging. Supprimer le dossier supprime également les chaînes associées.

  </Tab>
</Tabs>

Vous utilisez déjà `react-i18next`, `react-intl` ou `Lingui` ? Les adaptateurs de compatibilité ([react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-i18next.md), [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-intl.md), [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/lingui.md)) créent des alias d'imports au niveau du bundler pour que l'API existante continue de fonctionner pendant votre migration composant par composant. Le [guide de migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_react-i18next_to_intlayer.md) couvre le reste.

- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-i18next.md)
- [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/react-intl.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/lingui.md)
- [guide de migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_react-i18next_to_intlayer.md)

## Avant de faire votre choix

Un tableau de fonctionnalités indique ce qu'une bibliothèque propose aujourd'hui. Les points suivants expliquent ce que sera son utilisation au quotidien.

**Vérifiez l'activité du dépôt.**

Commits, temps de réponse sur les issues et date de la dernière version mineure. Une architecture solide sans mainteneur est une future migration programmée.

**Ne choisissez pas selon les téléchargements npm.**

La bibliothèque la plus installée est celle qui est sortie en premier, pas nécessairement celle qui convient à une codebase React en 2027. Les téléchargements mesurent l'antériorité, pas la pertinence.

![Classement des bibliothèques i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Demandez-vous qui finance le mainteneur et ce qu'il vend.**

La plupart des bibliothèques i18n populaires sont financées par une entreprise qui vend de la gestion de traductions :

- `i18next` : son README présente Locize comme "the official service by i18next's creators", et `i18next-cli localize` y connecte les nouveaux projets.
- Lingui : le README affiche un logo de partenaire Crowdin, et son deuxième committer le plus actif est engineering lead chez Crowdin.
- `next-intl` / `use-intl` : le README affichait Crowdin comme partenaire jusqu'à la version 4.15.
- Paraglide : a rejoint General Translation le 16 novembre 2026, et son README recommande désormais GT pour traduire les fichiers de messages.
- Tolgee : la bibliothèque est la porte d'entrée vers la plateforme de Tolgee.

Les mainteneurs ont besoin de financement, et le sponsoring est ce qui fait vivre la plupart des projets open source. Il influence quand même la roadmap : une entreprise qui facture au hosted word ou au processed word a peu de raisons de rendre la traduction gratuite dans votre chaîne d'outils. Intlayer ne facture pas au mot. `intlayer fill` appelle le modèle avec votre propre clé, et le [CMS auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md) n'a aucune limite de sièges, de mots ni de projets.

- [CMS auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)

**Est-elle prête pour les agents IA ?**

Les agents rencontrent encore des difficultés avec l'i18n : ils oublient des locales, inventent des clés et mélangent les syntaxes de messages. La bibliothèque fournit-elle des [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md) ou un [serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md) afin que l'agent puisse lister, compléter et tester le contenu ? Et le chargement du contenu est-il optimisé par défaut, ou bien quelqu'un doit-il auditer les namespaces et les imports asynchrones chaque trimestre ?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)
- [serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)

**Sûreté de typage prête à l'emploi.**

Pas simplement « peut être typé avec une configuration supplémentaire », mais « une clé invalide fait échouer `tsc` dès l'installation initiale ». Vérifiez le comportement en cas de clé inexistante et lorsqu'une locale omet une traduction.

**Détection du contenu inutilisé.**

Les catalogues ne font que grossir. Le build d'Intlayer purge les champs inutilisés et les consigne dans les logs (`build.purge`). Paraglide y parvient par son architecture, puisqu'une fonction de message non appelée est éliminée par tree-shaking. Toutes les autres solutions vous laissent gérer ce nettoyage manuellement.

**Expérience développeur.**

Temps de configuration avant la première chaîne traduite, présence d'un [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md) ou d'une [extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md) affichant la traduction au survol et permettant d'accéder à la déclaration, une [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md) pour compléter (fill), tester et publier (push), un [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) ou extracteur qui extrait les chaînes codées en dur de vos composants pour ne pas tout gérer clé par clé, et un moyen pour les non-développeurs d'éditer le contenu ([éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) ou [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)) sans passer par une pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)
- [extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)
- [éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

## Foire aux questions

<FAQ>

<Question title="react-i18next reste-t-il un bon choix par défaut en 2027 ?">

Oui pour la plupart des équipes. Il dispose du plus vaste écosystème et du plus grand nombre de ressources en ligne. Ses inconvénients sont réels mais prévisibles : le runtime le plus lourd, un format de pluriel propriétaire, ainsi qu'une sûreté de typage et un scoping que vous devez configurer et maintenir vous-même.

</Question>

<Question title="Quelle bibliothèque i18n React a le plus petit bundle ?">

Dans le benchmark TanStack Start de décembre 2026, Lingui ajoutait le moins de JavaScript par page (+4,5 ko par rapport à l'app sans i18n), puis Intlayer (+10,5 ko), `use-intl` (+13,2 ko) et Paraglide (+13,6 ko). `react-i18next` en ajoutait le plus (+19,7 ko). Ce sont des chiffres dans le meilleur des cas : sans namespaces, la plupart des bibliothèques embarquent aussi le contenu de toutes les autres pages.

</Question>

<Question title="Quelle est la bibliothèque i18n React la plus utilisée ?">

`react-i18next`, de loin, en téléchargements npm. Les téléchargements reflètent ce qui a été choisi il y a des années et ce que les assistants IA proposent par défaut. Ils disent donc peu de choses sur l'adéquation à un nouveau projet.

</Question>

<Question title="Ai-je besoin d'une bibliothèque basée sur un compilateur ?">

Uniquement si la taille du bundle, les types générés ou les vérifications de clés manquantes à la compilation font partie de vos exigences. Pour une petite application avec deux locales, une bibliothèque au runtime est plus simple. L'article [compilateur vs i18n déclarative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md) détaille les avantages des compilateurs et leurs pièges potentiels.

- [compilateur vs i18n déclarative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Puis-je changer de bibliothèque plus tard sans réécrire chaque composant ?">

Partiellement. Les bibliothèques basées sur des clés partagent une structure suffisamment proche pour qu'un adaptateur de compatibilité puisse faire correspondre une API à une autre, ce qui correspond au fonctionnement des adaptateurs Intlayer. Les formats de messages (ICU vs i18next vs helpers) ne se convertissent pas automatiquement, les pluriels et l'interpolation constituent donc la partie que vous devrez adapter.

</Question>

<Question title="Le choix de la bibliothèque influence-t-il le SEO ?">

Indirectement. Ce que voient les moteurs de recherche dépend du routage, des balises `hreflang`, de `<html lang>` et de la présence du texte dans le HTML rendu côté serveur. Certaines bibliothèques fournissent des helpers dédiés, la plupart vous laissent gérer cela. Consultez le [guide hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/hreflang_guide_multilingual_seo.md).

- [guide hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Pour aller plus loin

<iframe title="La meilleure solution i18n pour Vite et React ? Découvrez Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Benchmark des bibliothèques i18n : bundle size, fuites et temps de basculement de locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)
- [rapport TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/tanstack.md)
- [react-i18next vs react-intl vs Intlayer, fonctionnalité par fonctionnalité](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/react-i18next_vs_react-intl_vs_intlayer.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md)
- [L'histoire de l'i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)
- [Compilateur vs i18n déclarative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md)
- [i18n par composant vs centralisée](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md)
- [Comment fonctionne l'optimisation de bundle au moment du build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
- [Configurer l'i18n dans une application Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+react.md)
- [Paraglide a rejoint General Translation, faut-il migrer ?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/migrate_from_paraglide_to_intlayer.md)
- [Alternative open source à Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/l10n_platform_alternative/crowdin.md)

Même guide pour

- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_solid_i18n_library.md)
