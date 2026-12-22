---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "La meilleure bibliothèque Vue i18n et Nuxt i18n en 2027"
description: "vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide et Intlayer comparés pour Vue 3 et Nuxt : taille du bundle, types des clés et SSR, chiffres du benchmark à l'appui."
keywords:
  - meilleure bibliothèque i18n vue
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - internationalisation vue
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - comparatif bibliothèques i18n vue
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# La meilleure bibliothèque Vue i18n et Nuxt i18n : comment choisir en 2027

« Vue i18n » est à la fois un terme générique et le nom de la bibliothèque que presque tout le monde installe. `vue-i18n` est un bon choix par défaut, mais ce n'est pas la seule option, et les questions qui devraient guider le choix (SSR ou non, nombre de pages, qui rédige les traductions) sont rarement posées avant le `npm install`.

Ce guide couvre Vite + Vue 3 et Nuxt. Les chiffres viennent du [benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/vue.md) exécuté le 5 décembre 2026 : la même application Vite + Vue de 10 pages construite avec chaque bibliothèque.

- [Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/vue.md)

## La réponse courte

Ces choix par défaut couvrent la plupart des projets Vue et Nuxt.

- **Application Vite + Vue 3 avec quelques locales** : `vue-i18n` en mode Composition API, avec `@intlify/unplugin-vue-i18n` pour le build runtime-only. C'est l'écosystème le plus large, et charger chaque locale à la demande avec `import()` suffit à cette échelle.
- **Application Nuxt qui a besoin de routes localisées, de `hreflang` et de balises SEO** : `@nuxtjs/i18n`. Il enveloppe `vue-i18n` et gère le routing, la détection de la langue et les balises head sans code.
- **Vos traductions arrivent en ICU depuis un TMS ou une agence** : Tolgee lit l'ICU nativement. `vue-i18n` utilise sa propre syntaxe de pluriel et a besoin d'un compilateur de messages personnalisé pour l'ICU.
- **Vous voulez des clés typées sans maintenir de schéma** : Paraglide ou Intlayer. Les deux génèrent les types à partir du contenu.
- **Votre contenu va au-delà des libellés d'interface (markdown, liens au milieu des phrases) ou est traduit par IA** : Intlayer. Ses nœuds de contenu acceptent le markdown et le HTML, et `intlayer fill` traduit les locales manquantes avec votre propre clé API.

## Table des matières

<TOC/>

## Six questions à se poser avant de comparer les bibliothèques

1. **SPA Vite + Vue 3 ou Nuxt ?** Dans une SPA, le coût du catalogue est un problème de bundle JS. Dans Nuxt, c'est aussi un problème de payload HTML, car les messages sont sérialisés dans l'état SSR puis hydratés. La plupart des retours « vue-i18n est lent » viennent d'applications Nuxt pour cette raison.
2. **Qui rédige les traductions ?** Les développeurs, un TMS, une agence qui livre des strings ICU, ou un pipeline IA. `vue-i18n` utilise sa propre syntaxe de pluriel séparée par des barres verticales, pas l'ICU. Cela compte si les strings viennent de l'extérieur.
3. **Combien de locales et de pages ?** Deux locales et cinq pages peuvent tout embarquer. Dix locales et quarante routes ne le peuvent pas, et la stratégie de chargement devient le coût principal.
4. **Avez-vous besoin de types sur les clés ?** `t("cart.totl")` compile dans `vue-i18n` à moins de passer un generic de schéma de messages, et ce schéma entre en conflit avec les catalogues chargés à la demande.
5. **Que contient le contenu ?** Uniquement des libellés d'interface, ou du markdown, des liens au milieu des phrases et des blocs par locale. C'est avec le contenu riche qu'un `t()` qui renvoie une string devient malcommode.
6. **La CSP est-elle une contrainte ?** Le build par défaut de `vue-i18n` compile les messages dans le navigateur avec `new Function`. Les builds runtime-only ont besoin de `@intlify/unplugin-vue-i18n` pour précompiler au build.

Notez vos réponses. Tout ce qui suit y fait référence.

## Le paysage en une image

L'écosystème Vue compte moins de bibliothèques i18n que React, et elles viennent de vagues architecturales différentes.

![Histoire des bibliothèques i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Dictionnaires au runtime (2015 à 2019) : vue-i18n, @nuxt/i18n">

`vue-i18n` est apparu en 2015 et reste depuis le choix par défaut. `@nuxt/i18n` l'enveloppe avec le routing par locale, les balises SEO et le chargement à la demande par locale. Les messages sont compilés en fonctions de rendu, au build si vous ajoutez l'unplugin, dans le navigateur sinon.

</Accordion>
<Accordion header="Formats alternatifs (2020) : fluent-vue">

Les fichiers `.ftl` de Mozilla Fluent ont apporté une syntaxe de message plus agréable, avec des variantes qui tiennent compte de la grammaire. Pas de types sur les clés, et le plugin Vite charge toutes les locales dans chaque page.

</Accordion>
<Accordion header="Compilateur et contenu colocalisé (2024 à 2026) : Paraglide, Intlayer">

Paraglide génère une fonction par message et laisse le bundler éliminer le reste par tree-shaking. Intlayer déclare le contenu par composant dans des fichiers `.content.ts` et en génère les types.

</Accordion>
</AccordionGroup>

L'[histoire de l'i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md) détaille chaque vague.

- [Histoire de l'i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

## La décision la plus importante : où vit le contenu et quand il se charge

Deux choix structurels expliquent l'essentiel des différences de bundle entre les configurations :

- **Contenu centralisé ou scopé.** Un seul `locales/en.json` pour l'application, ou une déclaration par composant.
- **Import statique ou dynamique.** Tout au démarrage, ou la locale active (et idéalement la route active) récupérée à la demande.

Le graphique estime la charge utile d'une application théorique de 1 à 10 pages, traduite en 1 à 10 locales, avec environ 30 Ko de texte par page.

![Fuite de contenu théorique selon l'architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`vue-i18n` gère l'axe dynamique : `setLocaleMessage` après un `import()` vous évite d'envoyer neuf locales que personne ne lit. Ce qu'il ne vous donne pas, c'est l'axe des pages. Un catalogue de locale est un seul objet, et le charger charge le texte de toutes les pages. Dans une SPA, personne ne le remarque. Dans Nuxt, avec `@nuxtjs/i18n` et plus de dix pages, chaque route transporte les strings de toutes les autres routes, deux fois : dans le chunk JS et dans le payload SSR.

Le [benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/vue.md) mesure cela sous les noms « fuite depuis d'autres routes » et « fuite depuis d'autres locales ». Si votre réponse à la question 3 était « beaucoup de pages », cette section pèse plus que n'importe quelle préférence d'API. L'article [i18n par composant vs centralisée](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md) traite du côté maintenance de ce même compromis.

- [Benchmark Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/vue.md)
- [i18n par composant vs centralisée](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md)

## Les candidats

![Écosystème des bibliothèques i18n pour Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Bibliothèque   | Modèle de contenu                                             | Types des clés                 | Format des messages                     | Taille de la bibliothèque (gzip) |
| :------------- | :------------------------------------------------------------ | :----------------------------- | :-------------------------------------- | :------------------------------- |
| Paraglide      | Fonctions de message générées                                 | Générés                        | Propre                                  | 59.2 Ko                          |
| `fluent-vue`   | Fichiers `.ftl` (Mozilla Fluent)                              | Non                            | Fluent                                  | 29.5 Ko                          |
| `vue-i18n`     | Catalogues centraux par locale, blocs SFC `<i18n>` optionnels | Optionnels (generic de schéma) | Propre (pluriels avec pipe)             | 27.3 Ko                          |
| `@nuxtjs/i18n` | Comme `vue-i18n`, plus le routing et les balises SEO          | Comme `vue-i18n`               | Comme `vue-i18n`                        | `vue-i18n` plus le module        |
| `@tolgee/vue`  | Central, édition en contexte                                  | Non                            | ICU                                     | 13.7 Ko                          |
| `vue-intlayer` | `.content.ts` par composant                                   | Générés, actifs par défaut     | Intlayer (+ ICU, vue-i18n via `format`) | 5.3 Ko                           |

La taille de la bibliothèque correspond au plugin plus le composable dans un composant vide, après bundling et minification. Lisez le chiffre de Paraglide avec prudence : son code est généré dans votre repository, la frontière entre bibliothèque et contenu n'est donc pas la même que pour les autres.

Versions : `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. `@nuxtjs/i18n` ne fait pas partie du benchmark.

### Ce qu'une page envoie réellement

La taille de la bibliothèque seule dit peu de chose. Ce que les utilisateurs téléchargent, c'est la bibliothèque plus le contenu de la page. Dans la même exécution, l'application sans i18n charge 43.4 Ko de JavaScript par page (gzip).

- **`vue-i18n`** : 65.3 Ko par page avec des namespaces par route et le chargement dynamique, et 0% de contenu d'autres pages ou d'autres locales. Sans namespaces, 90% du contenu traduit dans le bundle d'une page appartient à d'autres pages.
- **`@tolgee/vue`** : 60.8 Ko avec le chargement dynamique. Les autres locales tombent à 0%, les autres pages restent à 90%.
- **`fluent-vue`** : 174.0 Ko avec sa configuration par défaut, toutes les locales et toutes les pages dans chaque bundle, la page la plus lourde de l'exécution.
- **Intlayer** : son build dynamique a donné la même mesure que son build statique, 141.4 Ko avec toutes les pages et toutes les locales bundlées, dans les quatre versions testées depuis septembre. Le benchmark n'a pas encore confirmé le découpage par route sur Vue : mesurez-le donc sur votre propre application.
- **Paraglide** : exécution incomplète, pas de chiffre par page.

Plusieurs applications Vue n'ont tourné que partiellement, ce que les [résultats bruts](https://github.com/intlayer-org/benchmark-i18n/tree/main) signalent pour chaque métrique.

- [Résultats bruts](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Activité des commits

Les commits montrent le travail investi dans chaque projet. Les monorepos comptent chaque package qu'ils publient : lisez ce chiffre comme un signal d'activité, pas de qualité.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## Téléchargements npm

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

Les téléchargements récompensent les solutions les plus anciennes, pas les meilleures. Une bibliothèque publiée il y a des années est toujours installée par chaque projet qui l'a choisie à l'époque, par chaque exécution de CI et par chaque package qui en dépend. Ce chiffre mesure l'inertie plus qu'un choix récent. Les assistants IA y contribuent : ils suggèrent `vue-i18n` par défaut parce qu'il remplit le code sur lequel ils ont été entraînés.

## Associez vos réponses à une bibliothèque

<AccordionGroup>
<Accordion header="SPA Vite, petite équipe, peu de locales">

`vue-i18n` en mode Composition (`legacy: false`), avec `@intlify/unplugin-vue-i18n` pour le build runtime-only et des locales chargées à la demande avec `import()`. Les blocs SFC `<i18n>` colocalisent les messages avec le composant, mais l'outillage d'extraction et de TMS autour d'eux est plus limité que pour les catalogues JSON : décidez donc tôt lequel l'équipe utilise.

</Accordion>
<Accordion header="Les traductions viennent d'un TMS ou d'une agence qui livre de l'ICU">

La syntaxe de pluriel de `vue-i18n` (`"aucun article | un article | {count} articles"`) n'est pas de l'ICU et n'est pas portable. Un export de TMS ne la produira pas, et les traducteurs doivent en être informés. `vue-i18n` peut lire l'ICU via un compilateur de messages personnalisé, Tolgee le lit nativement, et Intlayer lit les strings ICU ou `vue-i18n` via son option `format`. Mettez-vous d'accord sur le format avant que le premier catalogue n'existe.

</Accordion>
<Accordion header="Grande application, nombreuses routes, budget de bundle ou de payload SSR">

Prévoyez du contenu scopé et du chargement dynamique dès le premier jour. `vue-i18n` a atteint 0% de fuite dans le benchmark, mais seulement avec des namespaces par route mis en place à la main, et rien ne les impose : un composant partagé qui importe un namespace global annule discrètement le découpage. Intlayer déclare le contenu par composant pour qu'une route n'importe que les dictionnaires qu'elle utilise, même si le benchmark Vue ne l'a pas encore confirmé. Paraglide s'appuie sur le tree-shaking des fonctions générées et n'a pas de chargement par locale.

</Accordion>
<Accordion header="Le typage est non négociable">

`vue-i18n` peut être typé en passant un generic de schéma à `createI18n`. Cela fonctionne, et cela casse dès que les catalogues sont chargés à la demande, car le schéma décrit des messages qui ne sont peut-être pas encore là. Si vous ne voulez pas maintenir cela, choisissez une bibliothèque dont les types sont générés à partir du contenu : Paraglide ou Intlayer. L'article sur la [détection des traductions manquantes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/detecting_missing_translations.md) compare ce que chacune détecte au build.

- [Détection des traductions manquantes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/detecting_missing_translations.md)

</Accordion>
<Accordion header="Le contenu va au-delà des libellés d'interface">

Des pages en markdown, des phrases avec un `<RouterLink>` au milieu, des composants par locale. `vue-i18n` a `<i18n-t>` pour l'interpolation de composants, ce qui fonctionne mais reste verbeux. Les nœuds de contenu d'Intlayer acceptent directement le markdown, le HTML et les objets imbriqués, ce qui convient mieux quand l'application est riche en contenu.

</Accordion>
<Accordion header="Les traductions seront produites par l'IA">

Le JSON centralisé n'a alors plus de consommateur pour le justifier. Du contenu colocalisé et une CLI qui remplit les locales manquantes forment le chemin le plus court. La commande `fill` d'Intlayer s'exécute avec votre propre clé API (OpenAI, Anthropic, Mistral, Gemini) et ne retraduit que ce qui a changé.

</Accordion>
</AccordionGroup>

## Nuxt i18n : ce qu'apporte @nuxtjs/i18n

`@nuxtjs/i18n`, c'est `vue-i18n` plus ce dont un site Nuxt a besoin autour :

- Des routes localisées : une stratégie de routing (`prefix`, `prefix_except_default`, `prefix_and_default` ou `no_prefix`) et des helpers comme `useLocalePath`, `useSwitchLocalePath` et `<NuxtLinkLocale>`.
- La détection de la langue depuis le navigateur, enregistrée dans un cookie.
- Les balises SEO : `useLocaleHead` génère les liens `hreflang`, `og:locale` et `<html lang>`.
- Des fichiers de locale chargés par locale plutôt que tous au démarrage.

Cela suffit à justifier le module pour un site de contenu avec une poignée de pages. Il partage la limite de `vue-i18n` : un catalogue couvre une locale entière, donc au-delà d'une dizaine de pages, le payload SSR transporte le texte de toutes les routes. Le découper implique de câbler à la main des messages par route, ou de passer à du contenu scopé.

Pour garder l'API de `@nuxtjs/i18n` pendant qu'Intlayer sert le contenu, l'[adaptateur de compatibilité `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/nuxtjs-i18n.md) reproduit ses composables de routing. Le [guide Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nuxt.md) couvre une nouvelle installation.

- [Adaptateur de compatibilité `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/nuxtjs-i18n.md)
- [Guide Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nuxt.md)

## Les limites de chaque bibliothèque

- **`vue-i18n`** : runtime lourd, format de pluriel propre, types optionnels et fragiles avec le chargement à la demande, pas de découpage par route par défaut, et des clés mortes qui s'accumulent en silence. Laisser `legacy: true` dans une application Vue 3 conserve la couche de compatibilité Vue 2 et fait perdre le typage de `useI18n()`.
- **`fluent-vue`** : une syntaxe de message agréable, pas de types sur les clés, et la configuration Vite par défaut bundle toutes les langues dans chaque page.
- **`@tolgee/vue`** : pas de types sur les clés, et l'édition en contexte est la principale raison de le choisir.
- **Paraglide** : des fichiers générés commités dans le repository, une régénération avant chaque push, et une locale résolue à chaque appel de message plutôt que lue depuis un store réactif. Le projet a rejoint General Translation en novembre 2026.
- **Intlayer** : plugin de build obligatoire, écosystème plus petit, syntaxe native qui n'est pas de l'ICU (l'ICU passe par l'option `format` ou les adaptateurs de compatibilité), découpage par route pas encore confirmé par le benchmark Vue, et un contenu réparti dans la codebase par conception : exporter un JSON unique pour un traducteur demande donc de l'outillage.

## Ce que chaque option donne dans le code

Le même composant, un récapitulatif de panier avec un titre et un pluriel, écrit avec chaque candidat. La partie intéressante n'est pas le template, c'est l'endroit où vit le contenu et ce que `vue-tsc` en sait.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Anglais">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="Français">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="Espagnol">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

Les pluriels séparés par des pipes sont le format propre à vue-i18n, pas de l'ICU, et `{count}` est une interpolation nommée. Les templates peuvent aussi appeler le `$t` global. `t` accepte n'importe quelle string, sauf si vous passez un generic de schéma de messages à `createI18n`.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="Anglais">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="Français">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="Espagnol">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

La syntaxe de Fluent gère bien les pluriels et les variantes grammaticales. Les identifiants de message sont des strings non typées, et le plugin Vite bundle toutes les locales dans chaque page.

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

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

Chaque message est une fonction générée et typée : une clé manquante est donc une erreur d'import. Le dossier `paraglide/` est généré dans votre repository et régénéré à chaque modification.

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

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

Toutes les locales dans un seul fichier à côté du composant. Les types sont générés au build : `title` est donc autocomplété et une faute de frappe fait échouer `vue-tsc`. `<title />` rend un nœud que l'éditeur visuel peut cibler ; `{{ items(props.count) }}` donne la string brute.

  </Tab>
</Tabs>

Vous utilisez déjà `vue-i18n` ? L'[adaptateur de compatibilité `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/vue-i18n.md) crée un alias du package au niveau du bundler, pour que `useI18n()`, `$t`, les pluriels avec pipe et `v-t` continuent de fonctionner pendant qu'Intlayer sert le contenu. Le [guide de migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_vue-i18n_to_intlayer.md) explique comment se passer ensuite de l'adaptateur, et il existe une [version propre à Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_nuxtjs_i18n_to_intlayer.md).

- [Adaptateur de compatibilité `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/vue-i18n.md)
- [Guide de migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_vue-i18n_to_intlayer.md)
- [Version propre à Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_nuxtjs_i18n_to_intlayer.md)

## Avant de vous engager

Un tableau de fonctionnalités dit ce qu'une bibliothèque fait aujourd'hui. Ces points disent à quoi ressemblera la vie avec elle.

**Vérifiez l'activité du repository.**

Les commits, le temps de réponse aux issues, et si la dernière release mineure date de cette année. Une conception solide sans mainteneur est une migration qui attend son heure.

![Classement des bibliothèques i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Demandez-vous qui paie le mainteneur, et ce qu'il vend.**

Plusieurs bibliothèques i18n Vue sont liées à une entreprise qui vend de la gestion de traductions :

- `vue-i18n` : Crowdin est un sponsor GitHub de son mainteneur.
- `@tolgee/vue` : la bibliothèque est la porte d'entrée vers la plateforme de Tolgee.
- Paraglide : a rejoint General Translation le 16 novembre 2026, et son README recommande désormais GT pour traduire les fichiers de messages.

Les mainteneurs ont besoin de financement, et le sponsoring est ce qui fait vivre la plupart de l'open source. Il oriente tout de même la roadmap : une entreprise qui facture au mot hébergé ou traité a peu de raisons de rendre la traduction gratuite dans votre tooling. Intlayer ne facture pas au mot. `intlayer fill` appelle le modèle avec votre propre clé, et le [CMS auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md) n'a aucune limite de sièges, de mots ou de projets.

- [CMS auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)

**Est-elle prête pour les agents IA ?**

Les agents ont encore du mal avec l'i18n : ils oublient des locales, inventent des clés et mélangent les syntaxes de messages. La bibliothèque fournit-elle des [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md) ou un [serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md) pour que l'agent puisse lister, remplir et tester le contenu ? Et le chargement du contenu est-il optimisé par défaut, ou faut-il que quelqu'un revoie les namespaces et les lazy imports chaque trimestre ?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)
- [Serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)

**Détection du contenu inutilisé.**

Les catalogues ne font que grossir. Le build d'Intlayer purge les champs inutilisés et les affiche dans les logs (`build.purge`). Paraglide y arrive par son architecture, puisqu'une fonction de message jamais appelée est éliminée par tree-shaking. Avec tout le reste, le nettoyage vous revient.

**Expérience développeur.**

Cherchez un [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md) ou une [extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md) qui affiche les traductions au survol, une [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md) pour remplir et tester le contenu, un [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) qui extrait les strings codées en dur, et un moyen pour les non-développeurs de modifier le contenu ([éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md) ou [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)) sans pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/lsp.md)
- [Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)
- [Éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_studio.md)

## Foire aux questions

<FAQ>

<Question title="vue-i18n reste-t-il le bon choix par défaut en 2027 ?">

Pour la plupart des applications Vue, oui. L'écosystème est le plus large, la documentation est complète, et les coûts sont prévisibles : un runtime lourd, un format de pluriel maison, et un découpage par route que vous devez construire et défendre vous-même.

</Question>

<Question title="Quelle version de vue-i18n fonctionne avec Vue 3 ?">

Les versions 9 et suivantes ciblent Vue 3, la version 8 est pour Vue 2. Sur Vue 3, utilisez la Composition API (`legacy: false`) et `useI18n()` dans `<script setup>`.

</Question>

<Question title="Faut-il utiliser @nuxtjs/i18n ou câbler vue-i18n à la main dans Nuxt ?">

Utilisez le module, sauf si votre routing sort de l'ordinaire ou si votre application a peu de pages. Câbler à la main implique de reconstruire vous-même les routes par locale, le middleware, `hreflang` et le sitemap, et c'est plus délicat qu'il n'y paraît.

</Question>

<Question title="Ai-je besoin d'une bibliothèque basée sur un compilateur ?">

Seulement si la taille du bundle, le payload SSR, les types générés ou la détection des clés manquantes au build sont de vrais besoins. L'article [i18n par compilateur vs déclarative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md) explique ce que les compilateurs apportent et où ils peuvent se tromper.

- [i18n par compilateur vs déclarative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Le choix de la bibliothèque a-t-il un impact sur le SEO ?">

Indirectement. Les crawlers regardent le routing, `hreflang`, `<html lang>` et la présence du texte dans le HTML rendu côté serveur. Voir le [guide hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/hreflang_guide_multilingual_seo.md).

- [Guide hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Pour aller plus loin

- [Benchmark i18n Vue : taille du bundle, fuite de contenu et temps de changement de locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/vue.md)
- [vue-i18n vs Intlayer, fonctionnalité par fonctionnalité](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/vue-i18n_vs_intlayer.md)
- [vue-i18n est-il dépassé ?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/is_vue-i18n_outdated.md)
- [L'histoire de l'i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)
- [i18n par compilateur vs déclarative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md)
- [i18n par composant vs centralisée](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md)
- [Configurer l'i18n dans une application Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+vue.md)
- [Application Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nuxt.md)

Le même guide pour

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_solid_i18n_library.md)
