---
createdAt: 2026-12-03
updatedAt: 2026-12-22
priority: 8
title: "Optimisation du chargement - Afficher les traductions dynamiques sans attendre"
description: "Découvrez comment Intlayer charge les dictionnaires dynamiques en avance pour afficher le texte dès le premier chargement, à la navigation et au changement de locale, sans fallback de chargement."
keywords:
  - Optimisation du chargement
  - Dictionnaires dynamiques
  - Suspense
  - Hydratation
  - Préchargement
  - Intlayer
  - Next.js
  - TanStack Start
  - React Router
  - Nuxt
  - SolidStart
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Les pages Svelte, Lit, vanilla et Solid attendent leurs dictionnaires avant l'hydratation ; les collections et variantes sont préchargées"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Ajout du préchargement des chunks annoncé par le serveur pour TanStack Start, React Router, Nuxt et SolidStart"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Création du document : regroupement des chunks, préchargement anticipé, attente à la navigation et transfert serveur-client avec Next.js"
author: aymericzip
---

# Optimisation du chargement : afficher les traductions dynamiques sans attendre

L'[optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md) détermine **ce que** vos utilisateurs téléchargent : uniquement le contenu de la page actuelle, dans la locale actuelle. L'optimisation du chargement détermine **quand** ce contenu arrive, pour que la page n'ait jamais à l'attendre.

- [Optimisation du bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/bundle_optimization.md)

**Vous n'avez rien à configurer.** Tout ce qui est décrit ici s'applique automatiquement aux builds de production. Vous gardez le même appel à `useIntlayer`, depuis le même import, sans lister les dictionnaires nécessaires à chaque page.

## Table des matières

<TOC />

## Pourquoi le chargement compte en mode dynamique

Avec `importMode: 'static'` (par défaut), le contenu d'un composant est intégré à son chunk JavaScript. Son texte est déjà disponible au rendu.

Avec `importMode: 'dynamic'`, chaque dictionnaire est découpé en un petit chunk JSON par locale. Un visiteur qui consulte votre site en anglais ne télécharge jamais le contenu français. En contrepartie, le chunk doit être téléchargé avant que le composant puisse afficher son texte.

Sans optimisation, ce téléchargement ne commence qu'au rendu du composant. La page passe alors par ces étapes :

<Steps spacing="sm">
<Step number={1}>

Le JavaScript de la route est téléchargé et exécuté.

</Step>
<Step number={2}>

Le composant effectue son rendu et demande son dictionnaire.

</Step>
<Step number={3}>

Le dictionnaire n'est pas encore disponible : le composant suspend son rendu et un fallback de chargement (ou rien) s'affiche.

</Step>
<Step number={4}>

Le dictionnaire arrive et le composant effectue un nouveau rendu, cette fois avec son texte.

</Step>
</Steps>

L'étape 3 est visible pour vos utilisateurs. Avec React 19, elle coûte au moins **300 ms** : dès qu'un fallback Suspense s'affiche, React attend 300 ms avant de révéler le contenu pour éviter le scintillement, même si le dictionnaire arrive 10 ms plus tard.

Cette attente peut apparaître à trois moments :

| Moment                                     | Sans optimisation du chargement                                                                                                                                                  |
| :----------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Premier chargement (SSR + hydratation)** | Le serveur a déjà rendu le texte dans le HTML, mais le navigateur ne découvre les dictionnaires qu'à l'exécution de son JavaScript, puis les attend avant de pouvoir s'hydrater. |
| **Navigation côté client**                 | Un clic affiche la nouvelle page avant l'arrivée de ses dictionnaires, ce qui affiche un fallback.                                                                               |
| **Changement de locale**                   | Les dictionnaires de la nouvelle locale doivent être téléchargés avant la mise à jour du texte.                                                                                  |

L'optimisation du chargement supprime les deux premières attentes et réduit la troisième au minimum.

## Ce que fait Intlayer

Quel que soit le framework, Intlayer applique les mêmes trois principes :

1. **Démarrer le téléchargement tôt**, dès que le code utilisant un dictionnaire est chargé, sans attendre le rendu du composant.
2. **Attendre le contenu avant d'afficher une page**, pour qu'elle s'affiche toujours avec son texte.
3. **Utiliser ce que le serveur sait** : il a rendu la page, il peut donc envoyer les dictionnaires qu'il a lus (Next.js) ou indiquer au navigateur lesquels télécharger tout de suite (frameworks serveur Vite).

Tout part des fichiers générés par Intlayer pour chaque dictionnaire dynamique : un JSON par locale et un fichier d'entrée associant chaque locale à son loader.

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

Au build, votre appel à `useIntlayer` est réécrit pour lire cette entrée :

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

Le framework décide ensuite quand appeler ces loaders et quand afficher la page. C'est là que les approches diffèrent.

<Tabs>
 <Tab label="Vite" value="vite">

### Vite (applications monopages)

S'applique aux applications React, Vue, Svelte, Solid, Preact, Lit et vanilla construites avec Vite.

**1. Une requête par section de page.** Au build, Intlayer regroupe les dictionnaires de chaque page chargée à la demande dans un seul chunk par locale. Un dictionnaire utilisé par plusieurs pages rejoint le chunk principal ou un chunk partagé uniquement entre ces pages. Aucune page ne télécharge ainsi le contenu d'une autre.

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. Le téléchargement démarre avec le code de la page.** Chaque entrée de dictionnaire commence à charger la locale du visiteur dès son évaluation :

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. Le routeur attend le contenu.** Intlayer encapsule les appels `import()` de votre application : charger une page charge aussi ses dictionnaires, et la promesse ne se résout qu'une fois ceux-ci en mémoire :

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

Les chunks des dictionnaires sont demandés en même temps que le code de la page. Celle-ci s'affiche quand les deux sont prêts, sans fallback. Si votre routeur précharge les pages au survol, il précharge aussi les dictionnaires.

**4. La première page se précharge depuis le HTML.** Intlayer ajoute à votre `index.html` un petit script qui détecte la locale du visiteur et précharge les dictionnaires de la première page en parallèle du JavaScript principal :

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

**5. Svelte, Lit, vanilla et Solid attendent avant le premier rendu.** React, Preact et Vue gardent le texte du serveur à l'écran pendant le chargement d'un dictionnaire. Les autres frameworks l'effaceraient : votre fichier principal attend donc les dictionnaires de la première page, que le HTML a déjà demandés :

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

Cette attente utilise un `await` de premier niveau, pris en charge par le `build.target` par défaut de Vite. Avec une cible plus ancienne (`es2020` par exemple), la page s'affiche tout de suite et son texte apparaît à l'arrivée des dictionnaires.

**6. Les collections et les variantes sont aussi préchargées.** Chaque entrée a son propre chunk. Dans les applications Svelte, Lit, vanilla et Solid, Intlayer précharge les entrées nommées dans votre code, comme `useIntlayer("hero", { variant: "promo" })`. Quand le sélecteur n'est connu qu'à l'exécution, comme `() => ({ variant })`, il précharge :

- la variante `default`, si elle existe ;
- sinon toutes les variantes, jusqu'à cinq ;
- rien pour un élément de collection, afin qu'un seul élément ne télécharge jamais toute la collection.

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

TanStack Start repose sur Vite et bénéficie donc des optimisations de l'onglet **Vite** : regroupement, téléchargement dès le chargement du code et appels `import()` qui attendent les dictionnaires.

TanStack Router découpe chaque route dans son propre chunk et le charge avec `import()`. Intlayer encapsule cet `import()` pour que la route ne soit prête qu'une fois ses dictionnaires chargés :

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**Navigation côté client.** Avec `defaultPreload: "intent"`, survoler un lien précharge le code de la route et ses dictionnaires. Le clic affiche alors la page immédiatement.

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**Premier chargement.** Le serveur rend la page avec son texte et annonce dans le `<head>` les chunks de dictionnaires lus par la page, dans la locale du visiteur :

```html fileName="HTML sent by the server (simplified)"
<head>
  <link
    rel="modulepreload"
    href="/assets/intlayer-about-194f8g-fr-Cm4jlUiY.js"
  />
  <link
    rel="modulepreload"
    href="/assets/index-ntXB9wJr.js"
    fetchpriority="low"
  />
</head>
```

Le navigateur les télécharge en parallèle du code de la route au lieu de les découvrir à l'exécution de ce code. Quand l'hydratation lit les dictionnaires, ils sont déjà là : aucun aller-retour supplémentaire, aucun fallback. Cela n'ajoute aucun JavaScript au bundle navigateur ; seul le HTML porte une balise par chunk.

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router, Nuxt, SolidStart

Ces frameworks reposent sur Vite et bénéficient donc des mêmes optimisations de build que l'onglet **Vite** : regroupement et téléchargement lancé dès le chargement du code de la page.

**Premier chargement.** Comme avec TanStack Start, le serveur annonce les chunks de dictionnaires lus par la page, dans la locale du visiteur, via le head propre au framework :

| Framework        | Canal                                                                 |
| :--------------- | :-------------------------------------------------------------------- |
| **React Router** | `preloadModule` de React 19, remonté dans le `<head>`                 |
| **Nuxt**         | Le gestionnaire de head de Nuxt, avec votre `cdnURL` ou `app.baseURL` |
| **SolidStart**   | Les assets serveur de Solid, injectés dans le `<head>`                |

Le navigateur télécharge les chunks avec le JavaScript de la page : l'hydratation ne les attend pas.

**Navigation côté client.** Nuxt et SolidStart chargent chaque page avec un `import()` encapsulé par Intlayer : la page s'affiche une fois ses dictionnaires disponibles. React Router charge les modules de route depuis son propre runtime : les dictionnaires sont demandés à l'exécution du module de route, ce qui ajoute un aller-retour à la navigation. React Router garde entre-temps la page précédente à l'écran, donc aucun fallback ne s'affiche.

> Astro construit le serveur avant le client : le serveur ne peut donc pas connaître les noms des chunks client. Ses pages s'hydratent comme avant, en téléchargeant les dictionnaires à l'exécution du code de l'île. SvelteKit n'a pas encore d'annonce côté serveur, mais ses pages attendent leurs dictionnaires avant de s'hydrater : cela coûte un aller-retour de plus, et le texte reste à l'écran.

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` configure tout. Vous n'avez rien à ajouter à vos composants ou layouts.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. Navigation côté client.** Dans le bundle navigateur uniquement, Intlayer fait attendre chaque entrée de dictionnaire jusqu'au chargement de la locale actuelle :

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js attend les modules de la page suivante avant de l'afficher, préchargement compris. La page s'affiche avec son texte, sans fallback. Avec le préchargement de `<Link>`, les dictionnaires sont téléchargés avant le clic.

**2. Premier chargement (transfert serveur-client).** Le serveur lit les dictionnaires de vos composants client pour produire le HTML. Intlayer les envoie dans le flux HTML pour éviter au navigateur de les télécharger à nouveau :

1. Pendant le rendu serveur, Intlayer enregistre chaque dictionnaire dynamique lu par un composant client pour la locale actuelle.
2. Il les écrit dans un petit script inline placé avant le markup qui les utilise.
3. Dans le navigateur, les composants lisent leur contenu depuis ce script. L'hydratation démarre sans aucune requête de dictionnaire.

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

Le script contient uniquement ce que la page a réellement lu, dans la locale actuelle. Les dictionnaires lus par les composants serveur sont exclus : leur texte figure déjà dans le HTML. Vous économisez des requêtes, pas des octets.

> Sur Next.js 14 et 15, ces optimisations nécessitent webpack. Turbopack prend en charge les règles réservées au navigateur utilisées par Intlayer à partir de Next.js 16.

 </Tab>
</Tabs>

## Prise en charge par framework

| Framework                                                  | Regroupement | Téléchargement anticipé | Navigation sans fallback | Premier chargement sans attente |
| :--------------------------------------------------------- | :----------: | :---------------------: | :----------------------: | :-----------------------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, vanilla) |      ✅      |           ✅            |            ✅            |               ➖                |
| **TanStack Start**                                         |      ✅      |           ✅            |            ✅            |  ✅ (préchargement des chunks)  |
| **React Router**                                           |      ✅      |           ✅            |   ✅ (+1 aller-retour)   |  ✅ (préchargement des chunks)  |
| **Nuxt**                                                   |      ✅      |           ✅            |            ✅            |  ✅ (préchargement des chunks)  |
| **SolidStart**                                             |      ✅      |           ✅            |            ✅            |  ✅ (préchargement des chunks)  |
| **Astro**                                                  |      ✅      |           ✅            |            ➖            |               ❌                |
| **Next.js 16** (Turbopack et webpack)                      |      ➖      |           ✅            |            ✅            |    ✅ (contenu dans le HTML)    |
| **Next.js 14 et 15** (webpack)                             |      ➖      |           ✅            |            ✅            |    ✅ (contenu dans le HTML)    |
| **Next.js 14 et 15** (Turbopack)                           |      ➖      |           ❌            |            ❌            |               ❌                |

- ➖ : non applicable. Les applications monopages Vite n'ont pas de rendu serveur, les sites Astro naviguent entre des pages complètes, et Next.js regroupe lui-même les chunks.
- SvelteKit bénéficie des optimisations de build de l'onglet **Vite**, et ses pages s'hydratent une fois leurs dictionnaires en mémoire. Le temps que cela prend n'a pas encore été mesuré.
- **Préchargement des chunks** : le serveur annonce les chunks de dictionnaires de la page, que le navigateur télécharge avec le JavaScript de la page. **Contenu dans le HTML** : le serveur envoie le contenu lui-même, le navigateur n'effectue donc aucune requête.

## Résultats mesurés

Mesures sur des builds de production avec une latence réseau de 50 ms :

| Scénario                                          | Avant                                   | Après                      |
| :------------------------------------------------ | :-------------------------------------- | :------------------------- |
| Next.js 16, navigation côté client                | 307 ms, avec fallback                   | 4 à 10 ms, sans fallback   |
| Next.js 16, hydratation d'une page SSR            | ~345 ms, avec requêtes de dictionnaires | ~262 ms, sans requête      |
| Application monopage Vite, navigation côté client | 361 ms, avec fallback                   | 58 ms, sans fallback       |
| TanStack Start, hydratation                       | 210 ms                                  | 168 ms (statique : 170 ms) |
| React Router, hydratation                         | 181 ms                                  | 137 ms (statique : 135 ms) |
| Nuxt, hydratation                                 | 241 ms                                  | 185 ms (statique : 184 ms) |
| SolidStart, hydratation                           | 192 ms                                  | 133 ms (statique : 128 ms) |

L'hydratation des frameworks serveur Vite a été mesurée en HTTP/2. Le coût à l'exécution est d'environ **100 à 170 octets** de JavaScript par page en mode dynamique, et **nul** en mode statique. Le préchargement des chunks des frameworks serveur Vite n'ajoute aucun JavaScript, seulement une balise `<link>` par chunk dans le HTML.

## Changement de locale

Lorsqu'un visiteur change de locale, Intlayer télécharge les dictionnaires de la nouvelle locale pour la page actuelle, en une requête par section, puis met le texte à jour.

Intlayer ne précharge pas les autres locales à l'avance. La plupart des visiteurs ne changent jamais de langue. Tout précharger annulerait le principal avantage du mode dynamique : ne télécharger que la locale du visiteur.

Sur Next.js, le contenu transféré par le serveur pour la locale précédente reste dans le HTML, mais n'est jamais affiché après le changement. Chaque dictionnaire transféré est stocké sous sa clé **et** sa locale (`about-page.fr`, `about-page.es`). Un composant rendu en espagnol ne lit donc que le contenu espagnol.

## Bonnes pratiques

- **Regroupez le contenu par section de page plutôt que par petit composant.** Un dictionnaire par section (header, tableau de prix, FAQ) limite les requêtes et produit des chunks pertinents. Plusieurs fichiers `.content` peuvent partager une clé : Intlayer les fusionne.
- **Gardez les petits contenus omniprésents en statique.** Une barre de navigation ou un footer présent partout profite peu du mode dynamique. Utilisez `importMode: 'static'` pour ces dictionnaires et `'dynamic'` pour les longs contenus et les applications multilingues.
- **Laissez le routeur précharger.** Précharger une page au survol ou à son apparition télécharge aussi ses dictionnaires pour un affichage immédiat au clic.
- **Vérifiez l'onglet réseau.** Sur un build de production, les chunks des dictionnaires doivent se télécharger avec le JavaScript de la page lors d'une navigation. Une page Next.js rendue côté serveur doit s'hydrater sans requête de dictionnaire, et une page TanStack Start, React Router, Nuxt ou SolidStart doit lister ses chunks de dictionnaires en `<link rel="modulepreload">` dans son HTML.
- **Servez en HTTP/2.** En HTTP/1.1, les navigateurs ouvrent six connexions par hôte. Une page qui précharge déjà six scripts (fréquent avec Nuxt) retarde la septième requête, quelle qu'elle soit, d'un aller-retour.

## FAQ

<FAQ>

<Question title="Dois-je modifier mon code ou ma configuration ?">

Non. Continuez à appeler `useIntlayer` depuis le même package. Sur Next.js, envelopper votre configuration avec `withIntlayer` suffit pour installer tout ce qui est décrit ici.

</Question>
<Question title="Cela s'applique-t-il en développement ?">

Non. Ces optimisations s'appliquent aux builds de production. En développement, les dictionnaires sont chargés à la demande pour garder des rebuilds rapides.

</Question>
<Question title="Le transfert serveur-client alourdit-il mon HTML ?">

Légèrement, mais cela correspond au contenu que le navigateur aurait téléchargé de toute façon. Seuls les dictionnaires dynamiques lus par les composants client pendant le rendu serveur sont inclus, uniquement pour la locale actuelle. Ceux des composants serveur Next.js sont exclus : leur texte est déjà dans le HTML.

</Question>
<Question title="Pourquoi ma page Nuxt ou TanStack Start demande-t-elle encore ses dictionnaires au premier chargement ?">

Parce que le serveur les annonce au lieu d'envoyer leur contenu : le navigateur les télécharge, mais en même temps que le JavaScript de la page, donc l'hydratation ne les attend pas. Envoyer le contenu dans le HTML (comme sur Next.js) exigerait que le serveur dispose exactement du chunk lu par le navigateur, alors que les builds serveur Vite lisent le dictionnaire complet.

</Question>
<Question title="Est-ce le même principe que `getStaticProps` ?">

Dans l'idée, oui : le serveur transmet au navigateur les données utilisées pour éviter un nouveau téléchargement. Vous n'avez toutefois rien à écrire. Intlayer détecte les dictionnaires lus pendant le rendu et envoie exactement ceux-ci.

</Question>
<Question title="Est-ce utile en mode statique ?">

Le mode statique n'en a pas besoin : le contenu est déjà dans le JavaScript de chaque composant, sans attente. L'optimisation du chargement donne au mode dynamique le même comportement à l'écran, tout en conservant ses téléchargements plus légers.

</Question>

</FAQ>
