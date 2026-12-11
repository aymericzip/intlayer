---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "i18n Svelte et SvelteKit : la meilleure bibliothèque en 2027"
description: "svelte-i18n, Paraglide, Tolgee, wuchale et Intlayer comparés pour Svelte 5 et SvelteKit : taille du bundle, fuite de contenu, types des clés et SSR, chiffres du benchmark à l'appui."
keywords:
  - meilleure bibliothèque i18n svelte
  - svelte i18n
  - sveltekit i18n
  - internationalisation svelte
  - localisation svelte
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - comparatif bibliothèques i18n svelte
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# La meilleure bibliothèque i18n Svelte pour SvelteKit et Vite : comment choisir en 2027

Svelte ne fournit rien pour l'i18n. Pas de `$t`, pas de primitive de locale, pas de format de message. Chaque option est un choix tiers, et l'écosystème Svelte est celui où l'i18n à la compilation est allée le plus loin : les candidats diffèrent donc davantage les uns des autres que dans React ou Vue.

Ce guide couvre Vite + Svelte et SvelteKit. Les chiffres viennent du [benchmark Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/svelte.md) exécuté le 5 décembre 2026 : la même application Vite + Svelte de 10 pages et 10 locales construite avec chaque bibliothèque.

- [Benchmark Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/svelte.md)

## La réponse courte

Ces choix par défaut couvrent la plupart des projets.

- **Vous avez une SPA Vite sur `svelte-i18n` et elle fonctionne** : gardez-la. C'est l'option la plus documentée et elle lit l'ICU. Chaque catalogue de locale est en revanche envoyé en entier : dans le benchmark, 90% du texte traduit d'une page appartenait à d'autres pages.
- **Vous êtes sur SvelteKit** : choisissez une bibliothèque qui garde la locale par requête, et non dans un store au niveau du module. Paraglide et Intlayer le gèrent. Avec `svelte-i18n`, vous le câblez vous-même (voir la section SvelteKit plus bas).
- **Vos traductions arrivent en ICU depuis un TMS ou une agence** : `svelte-i18n`, ou Tolgee si vous voulez l'édition en contexte. Les deux lisent l'ICU nativement.
- **Vous voulez le plus petit runtime et acceptez des fichiers générés dans le dépôt** : Paraglide. Sa bibliothèque pèse 1.8 Ko, mais toutes les locales d'un message sont envoyées avec la page.
- **Vous voulez des clés typées et le moins de JavaScript possible par page, sans fichiers générés dans le dépôt** : Intlayer. En mode dynamique, il a ajouté 11.2 Ko par page par rapport à l'application sans i18n, le plus faible de la sélection.

## Table des matières

<TOC/>

## Six questions à se poser avant de comparer les bibliothèques

1. **SPA Vite ou SvelteKit ?** Dans une SPA, un store au niveau du module convient. Sur SvelteKit, il est partagé entre les requêtes serveur, ce qui change la liste des candidats (voir la section SvelteKit).
2. **Qui rédige les traductions ?** Les développeurs, un TMS, une agence qui livre des strings ICU, ou un pipeline IA. `svelte-i18n` et Tolgee parlent l'ICU. Paraglide et `typesafe-i18n` utilisent leur propre syntaxe. Alignez-vous sur votre prestataire.
3. **Combien de locales et de pages ?** Deux locales et cinq pages peuvent tout embarquer. Dix locales et quarante routes ne le peuvent pas, et la différence entre catalogues au runtime et messages compilés devient le coût principal.
4. **Avez-vous besoin de types sur les clés ?** `$_("cart.totl")` est une erreur au runtime dans `svelte-i18n`. Les bibliothèques à la compilation en font une erreur de type par construction.
5. **Stores Svelte 4 ou runes Svelte 5 ?** Les runes changent la syntaxe de l'état de la locale, pas le problème de partage. Mais `$state` dans un fichier `.ts` compile en une simple variable : le runtime de la bibliothèque doit donc gérer les runes si vous êtes sur Svelte 5.
6. **Pouvez-vous vivre avec des fichiers générés dans le dépôt ?** Paraglide et `typesafe-i18n` génèrent tous deux du JavaScript ou du TypeScript dans votre arborescence source. Certaines équipes s'en accommodent, d'autres ont des conflits de merge sur chaque branche parallèle.

Notez vos réponses. Tout ce qui suit y fait référence.

## Le paysage en une image

L'i18n Svelte est arrivée plus tard que dans React ou Vue, et est passée directement aux vagues de la compilation.

![Histoire des bibliothèques i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Dictionnaires au runtime (2019 à 2020) : svelte-i18n, sveltekit-i18n">

Catalogues JSON, ICU parsé dans le navigateur via `intl-messageformat`, locale dans des stores au niveau du module (`$locale`, `$_`). Les plus adoptés, bien documentés, le câblage SSR est à votre charge.

</Accordion>
<Accordion header="Types générés (2020 à 2022) : typesafe-i18n">

Un générateur surveille vos catalogues et émet des accesseurs typés (`$LL.cart.total()`). Modèle solide, fichiers générés dans le dépôt, et un dépôt qui a peu évolué récemment.

</Accordion>
<Accordion header="Compilateur et contenu colocalisé (2022 à 2026) : Paraglide, wuchale, Intlayer">

Paraglide compile chaque message en une fonction exportée, pour que le bundler élimine par tree-shaking ce qu'une route n'appelle jamais. `wuchale` extrait les strings du balisage au build. Intlayer déclare le contenu par composant et génère des types et des dictionnaires par composant.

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

`svelte-i18n` se place par défaut en haut à gauche : `register("fr", () => import("./fr.json"))` vous donne un chargement dynamique par locale, mais un catalogue de locale est un seul objet, et le charger charge le texte de toutes les pages. Paraglide prend le chemin inverse : chaque message est son propre export, le tree-shaking supprime donc l'axe des pages, mais il n'y a pas de chargement par locale. Intlayer gère l'axe des pages avec des déclarations par composant et l'axe des locales avec des imports dynamiques.

Si votre réponse à la question 3 était « beaucoup de pages », donnez plus de poids à cette section qu'à n'importe quelle préférence d'API. L'article [i18n par composant vs centralisée](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md) traite du côté maintenance de ce même compromis.

- [i18n par composant vs centralisée](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md)

## Les candidats

![Écosystème des bibliothèques i18n pour Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Bibliothèque      | Modèle de contenu                 | Types des clés               | Format des messages             | Taille de la bibliothèque (gzip) |
| :---------------- | :-------------------------------- | :--------------------------- | :------------------------------ | :------------------------------- |
| `svelte-i18n`     | Catalogues JSON par locale        | Non (union écrite à la main) | ICU                             | 16.6 Ko                          |
| `@tolgee/svelte`  | Central, édition en contexte      | Non                          | ICU                             | 13.0 Ko                          |
| `svelte-intlayer` | `.content.ts` à côté du composant | Générés, actifs par défaut   | Intlayer (+ ICU via adaptateur) | 3.8 Ko                           |
| Paraglide         | Fonctions de message générées     | Générés                      | Propre                          | 1.8 Ko                           |
| `wuchale`         | Extrait du balisage au build      | Inutiles (pas de clés)       | Propre                          | Non mesurée                      |
| `typesafe-i18n`   | Modules TS générés                | Générés                      | Propre                          | Non testée                       |

La taille de la bibliothèque correspond au store plus l'accesseur dans un composant vide, après bundling et minification. Seule, elle dit peu de chose : le runtime de Paraglide est petit parce que le code est généré dans votre dépôt. Ce que les utilisateurs téléchargent, c'est la bibliothèque plus le contenu de la page, ce que mesure le tableau suivant.

### Ce qu'une page envoie réellement

Même application, mesurée par page. L'application sans i18n pèse 31.5 Ko de JavaScript (gzip). Le « JS ajouté » est le meilleur résultat obtenu par chaque bibliothèque parmi quatre stratégies de chargement. Les colonnes de fuite utilisent le chargement dynamique sans namespaces, ou le seul mode que la bibliothèque prend en charge.

| Bibliothèque     | JS ajouté par page (meilleure stratégie) | Contenu d'autres pages | Contenu d'autres locales      |
| :--------------- | :--------------------------------------- | :--------------------- | :---------------------------- |
| Intlayer         | +11.2 Ko                                 | 58.7%                  | 19.3%                         |
| `@tolgee/svelte` | +17.5 Ko                                 | 90.0%                  | 0%                            |
| `svelte-i18n`    | +24.4 Ko                                 | 90.0%                  | 23.1%                         |
| Paraglide        | +29.4 Ko                                 | 63.1%                  | 50.0% (pas de mode dynamique) |
| `wuchale`        | +46.8 Ko                                 | 89.8%                  | Non mesuré                    |

Versions : `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. Tolgee, `svelte-i18n` et `wuchale` n'ont que des résultats partiels dans certains modes. Les [résultats bruts](https://github.com/intlayer-org/benchmark-i18n/tree/main) couvrent chaque page et chaque locale.

- [Résultats bruts](https://github.com/intlayer-org/benchmark-i18n/tree/main)

Lisez la colonne des autres pages par rapport à un plancher : l'application sans i18n obtient déjà 61.6%, parce que cette SPA Vite bundle ensemble le balisage de toutes les pages. Intlayer et Paraglide restent à ce plancher : ils n'ajoutent donc presque rien venant d'autres pages. Les bibliothèques à catalogues montent à 90%. Sur l'axe des locales, Tolgee est le seul à 0%, et Paraglide envoie toutes les locales de chaque message.

Les tableaux laissent de côté les coûts de workflow. Paraglide génère du code dans votre dépôt, ce qui implique une étape de régénération avant chaque commit et des conflits de merge sur les fichiers générés. Intlayer a besoin d'un plugin de bundler (`vite-intlayer`) : il ne peut donc pas fonctionner sans étape de build.

## i18n SvelteKit : une locale par requête

Dans une SPA Vite, un store au niveau du module est correct : un onglet, un utilisateur, une locale. Sur SvelteKit, le même module s'exécute sur le serveur pour chaque visiteur : une locale définie pendant une requête est lue par la suivante, et la requête B s'affiche dans la langue de la requête A. Le bug n'apparaît que sous trafic concurrent, c'est pourquoi il a tendance à arriver en production.

Ce que fait chaque candidat :

- **`svelte-i18n`** : le store est au niveau du module. Vous lisez la locale dans `hooks.server.ts`, la faites passer par `locals` et `load`, puis la placez vous-même avec `setContext`.
- **Paraglide** : fournit une intégration SvelteKit qui gère le routing, et lit la locale à chaque appel de message au lieu d'un store partagé.
- **Intlayer** : un segment de route optionnel `[[locale=locale]]`, la détection de la locale depuis les en-têtes et les cookies dans `hooks.server.ts`, et `setupIntlayer(data.locale)` dans le layout racine, qui place la locale dans le contexte. Le [guide SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_svelte_kit.md) détaille chaque fichier.

- [Guide SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_svelte_kit.md)

Tranchez deux questions de routing avant de choisir la bibliothèque : la locale par défaut a-t-elle un préfixe (`/en/about` ou `/about`), et où la première requête lit-elle la locale (URL, cookie ou `Accept-Language`). Les deux comptent plus pour le SEO que la bibliothèque elle-même.

## Activité des commits

Les commits montrent le travail investi dans chaque projet. Les monorepos comptent chaque package qu'ils publient : lisez ce chiffre comme un signal d'activité, pas de qualité.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## Téléchargements npm

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

Les téléchargements mesurent l'inertie. Une bibliothèque publiée il y a des années est toujours installée par chaque projet qui l'a choisie à l'époque et par chaque exécution de CI, et les assistants IA suggèrent les bibliothèques qu'ils ont le plus vues pendant leur entraînement, ce qui ajoute encore des téléchargements.

## Associer vos réponses à une bibliothèque

<AccordionGroup>
<Accordion header="SPA Vite, petite équipe, peu de locales">

`svelte-i18n`. C'est l'option la plus documentée, `$_` se lit naturellement dans le balisage, et `register` avec `waitLocale()` couvre le lazy loading par locale. Conditionnez le premier affichage à `isLoading`, sinon des clés brutes apparaîtront un instant. Si l'application risque d'avoir un serveur plus tard, placez la locale dans le contexte Svelte dès le premier jour au lieu de compter sur le store du module ; cela ne coûte rien maintenant et vous évite plus tard un bug qui n'apparaît qu'en production.

</Accordion>
<Accordion header="Les traductions viennent d'un TMS ou d'une agence qui livre de l'ICU">

`svelte-i18n` gère nativement l'ICU via `intl-messageformat` : il se branche donc directement sur la plupart des prestataires. Tolgee lit aussi l'ICU. Paraglide et `typesafe-i18n` utilisent leur propre syntaxe et demandent une conversion. Intlayer lit l'ICU via son adaptateur `svelte-i18n`, qui garde vos catalogues tels quels. Son propre format `.content.ts` utilise sa propre syntaxe de pluriel : un pipeline ICU doit donc passer par l'adaptateur.

</Accordion>
<Accordion header="Le typage est non négociable">

Tout sauf une configuration `svelte-i18n` brute, où le seul typage est une union écrite à la main qui diverge immédiatement du JSON. `typesafe-i18n`, Paraglide et Intlayer génèrent tous des types à partir du contenu. Vérifiez l'activité du dépôt de `typesafe-i18n` avant d'y engager une codebase. L'article sur la [détection des traductions manquantes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/detecting_missing_translations.md) compare ce que chacun détecte au build.

- [Détection des traductions manquantes](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/detecting_missing_translations.md)

</Accordion>
<Accordion header="Vous ne voulez pas de fichiers générés dans le dépôt">

Cela élimine Paraglide et `typesafe-i18n`. `svelte-i18n` et Intlayer gardent leur sortie dans `node_modules` ou dans un répertoire de build ; avec Intlayer, les fichiers `.content.ts` sont du code source écrit à la main, les dictionnaires compilés et les types vivent dans `.intlayer/` et sont ignorés.

</Accordion>
<Accordion header="Les traductions seront produites par l'IA">

Le JSON centralisé n'a alors plus de consommateur pour le justifier. Du contenu colocalisé et une CLI qui remplit les locales manquantes forment le chemin le plus court. La commande `fill` d'Intlayer s'exécute avec votre propre clé API (OpenAI, Anthropic, Mistral, Gemini) ou un modèle local, et ne traduit que ce qui a changé. Tolgee vend de la traduction IA hébergée, et le README de Paraglide renvoie désormais vers General Translation pour le même travail.

</Accordion>
</AccordionGroup>

## Où chaque bibliothèque montre ses limites

- **`svelte-i18n`** : le runtime le plus lourd de la sélection, pas de types sur les clés, pas de découpage par page, et un store au niveau du module qui fuit entre les requêtes sur SvelteKit à moins de câbler vous-même le contexte.
- **Tolgee** : pas de types sur les clés, pas de découpage par page (90% de contenu d'autres pages), l'édition en contexte est son argument principal.
- **`typesafe-i18n`** : un processus watcher, des fichiers générés dans le dépôt, et un dépôt qui a peu évolué récemment.
- **Paraglide** : des fichiers générés commités dans le dépôt et régénérés avant chaque push, des conflits de merge sur les branches parallèles, toutes les locales d'un message envoyées avec lui, et une locale résolue à chaque appel plutôt que lue depuis un store. Depuis novembre 2026, le projet appartient à General Translation.
- **`wuchale`** : une idée d'extraction intéressante, encore jeune. Seulement des résultats partiels dans le benchmark Svelte, des problèmes de réactivité dans celui de React, et une documentation succincte.
- **Intlayer** : plugin de build obligatoire, écosystème plus petit, ICU uniquement via l'adaptateur, et un contenu réparti dans la codebase par conception : exporter un JSON unique pour un traducteur demande donc de l'outillage. En mode dynamique, le benchmark a quand même trouvé 19.3% de contenu d'autres locales sur une page.

## À quoi ressemble chaque option dans le code

Le même composant, un récapitulatif de panier avec un titre et un pluriel, écrit avec chaque candidat. Comparez où vit le contenu, comment la locale est stockée et ce que sait le vérificateur de types.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Anglais">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Français">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU via `intl-messageformat`, locale dans un store au niveau du module. `$_` accepte n'importe quelle string ; le seul typage est une union que vous écrivez à la main.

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
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

Chaque message est une fonction générée et typée, éliminée par tree-shaking si elle n'est jamais appelée. Le dossier `paraglide/` est généré dans votre dépôt, et la locale est lue à chaque appel plutôt que depuis un store.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Anglais">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="Français">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Des accesseurs typés générés par un processus watcher. Le modèle est solide ; les fichiers générés vivent dans le dépôt et le projet est resté calme récemment.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ fr: "Votre panier", en: "Your cart" }),
    items: t({
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

Toutes les locales dans un seul fichier à côté du composant. `useIntlayer` renvoie un store lisible, `$content` est donc l'auto-souscription que vous connaissez déjà, et la locale est conservée dans le contexte (compatible SSR) plutôt que dans un singleton de module.

  </Tab>
</Tabs>

Vous utilisez déjà `svelte-i18n` ? L'[adaptateur de compatibilité `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/svelte-i18n.md) crée un alias du package au niveau du bundler, pour que `$_`, `$date`, `$number` et vos clés plates continuent de fonctionner pendant qu'Intlayer sert le contenu.

- [Adaptateur de compatibilité `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/svelte-i18n.md)

## Avant de vous engager

**Vérifiez l'activité du dépôt.**

Les commits, le temps de réponse aux issues, et si la dernière release mineure date de cette année. Une conception solide sans mainteneur est une migration qui attend son heure.

**Ne choisissez pas sur les téléchargements npm.**

La bibliothèque la plus installée est celle qui est sortie en premier, pas celle qui convient à une codebase Svelte de 2027. Les téléchargements mesurent l'histoire, pas l'adéquation.

![Classement des bibliothèques i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Demandez-vous qui paie le mainteneur, et ce qu'il vend.**

Deux des candidats Svelte mènent à une entreprise qui vend de la traduction :

- Paraglide : a rejoint General Translation le 16 novembre 2026, et son README recommande désormais GT pour traduire les fichiers de messages.
- Tolgee : la bibliothèque est la porte d'entrée vers la plateforme de Tolgee.

Les mainteneurs ont besoin de financement, et le sponsoring est ce qui fait vivre la plupart de l'open source. Il oriente tout de même la roadmap : une entreprise qui facture au mot hébergé ou au mot traité a peu de raisons de rendre la traduction gratuite dans votre tooling. Intlayer ne facture pas au mot. `intlayer fill` appelle le modèle avec votre propre clé, et le [CMS auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md) n'a aucune limite de sièges, de mots ou de projets.

- [CMS auto-hébergé](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/self_hosting.md)

**Est-elle prête pour les agents IA ?**

Les agents ont encore du mal avec l'i18n : ils oublient des locales, inventent des clés et mélangent les syntaxes de messages. La bibliothèque fournit-elle des [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md) ou un [serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md) pour que l'agent puisse lister, remplir et tester le contenu ? Et le chargement du contenu est-il optimisé par défaut, ou faut-il que quelqu'un revoie les namespaces et les lazy imports chaque trimestre ?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/agent_skills.md)
- [Serveur MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/mcp_server.md)

**Détection du contenu inutilisé.**

Les catalogues ne font que grossir. Le build d'Intlayer purge les champs inutilisés et les affiche dans les logs (`build.purge`). Paraglide y arrive par son architecture, puisqu'une fonction de message jamais appelée est éliminée par tree-shaking. Avec tout le reste, le nettoyage vous revient.

**Expérience développeur.**

Le temps pour afficher la première string traduite, le support de l'éditeur ([extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md) avec survol et go-to-definition), un [compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md) qui extrait les strings codées en dur de vos composants, et un moyen pour les non-développeurs de modifier le contenu ([éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)) sans pull request.

- [Extension VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/vs_code_extension.md)
- [Compilateur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compiler.md)
- [Éditeur visuel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_visual_editor.md)

## Foire aux questions

<FAQ>

<Question title="svelte-i18n reste-t-il le bon choix par défaut en 2027 ?">

Pour une SPA Vite avec un petit catalogue, oui. C'est l'option la plus documentée et la compatibilité ICU compte pour beaucoup d'équipes. Sur SvelteKit ou au-delà de quelques dizaines de pages, ses coûts (pas de types, pas de scoping, store partagé) commencent à s'accumuler.

</Question>

<Question title="Quelle bibliothèque i18n Svelte est sûre pour le SSR de SvelteKit ?">

Une bibliothèque qui garde la locale par requête : Paraglide la résout à chaque appel, Intlayer la conserve dans le contexte Svelte. `svelte-i18n` fonctionne aussi, une fois que vous faites passer vous-même la locale par `locals`, `load` et `setContext`.

</Question>

<Question title="Le tree-shaking de Paraglide est-il réel ?">

Pour les pages, oui : dans le benchmark, Paraglide n'a presque rien ajouté venant d'autres pages. Il ne découpe pas par locale, donc toutes les locales d'un message sont envoyées avec la page. Vérifiez les deux sur votre propre stack.

</Question>

<Question title="Le choix de la bibliothèque a-t-il un impact sur le SEO ?">

Indirectement. Les crawlers regardent le routing, `hreflang`, `<html lang>` et la présence du texte dans le HTML rendu côté serveur. Voir le [guide hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/hreflang_guide_multilingual_seo.md).

- [Guide hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Pour aller plus loin

- [Benchmark i18n Svelte : taille du bundle, fuite de contenu et temps de changement de locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/svelte.md)
- [Adaptateur de compatibilité `svelte-i18n` prêt à l'emploi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/svelte-i18n.md)
- [L'histoire de l'i18n JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)
- [i18n par compilateur vs déclarative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/compiler_vs_declarative_i18n.md)
- [i18n par composant vs centralisée](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/per-component_vs_centralized_i18n.md)
- [Comment fonctionne l'optimisation du bundle au build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)
- [Configurer l'i18n dans une application Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_vite+svelte.md)
- [Application SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_svelte_kit.md)

Le même guide pour

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_solid_i18n_library.md)
