---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "next-intl vs next-i18next vs Intlayer (comparatif 2027)"
description: "next-intl, next-i18next 16 et Intlayer sur le App Router de Next.js 16 : Server Components, proxy.ts, taille du bundle, fuite de contenu et clés typées."
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - i18n Next.js
  - Server Components
  - Internationalisation
  - Blog
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer : quelle bibliothèque i18n pour Next.js en 2027 ?

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

Les trois bibliothèques traduisent une application Next.js 16 App Router, Server Components et `proxy.ts` compris. Elles diffèrent sur l'endroit où vit le contenu, sur la part de ce contenu qui atteint le navigateur, et sur la quantité de typage et de découpage que vous devez câbler vous-même.

Pour une configuration complète, suivez le [tutoriel next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18n_using_next-intl.md) ou le [tutoriel next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18n_using_next-i18next.md).

- [Tutoriel next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18n_using_next-intl.md)
- [Tutoriel next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18n_using_next-i18next.md)

<TOC/>

## En bref

- **Déjà sur next-i18next ou i18next** : gardez next-i18next. La version 16 prend en charge le App Router (`getT()` dans les Server Components, `useT()` dans les Client Components, `createProxy()` pour `proxy.ts`) avec tout l'écosystème de plugins i18next.
- **Nouvelle application App Router, option la mieux documentée** : next-intl. Son `useTranslations` fonctionne dans les Client Components et dans les Server Components non async, et il lit nativement les messages ICU.
- **Beaucoup de pages et de locales, et vous tenez à ce que chaque page télécharge** : Intlayer. Dans le benchmark Next.js, seuls `next-intlayer` et ses deux adaptateurs de compatibilité ont gardé chaque page à 0% de contenu d'autres pages et 0% d'autres locales sans découper les messages à la main. Avec les messages chargés dans le layout, next-intl et next-i18next ont envoyé environ 90% de contenu appartenant à d'autres pages.
- **Des clés typées sans maintenance** : Intlayer génère ses types à partir des fichiers de contenu. next-intl (via `AppConfig`) et i18next (via `CustomTypeOptions`) typent les clés à partir d'une déclaration que vous tenez à jour.
- **Traductions livrées en JSON ICU par un TMS ou une agence** : next-intl. next-i18next a besoin du plugin `i18next-icu`. Intlayer lit l'ICU avec `format: "icu"`, mais ses fichiers par composant demandent un outillage avant qu'un traducteur puisse recevoir un catalogue unique.

Les limites d'Intlayer : il a besoin d'un plugin de build, son écosystème est plus petit, et un contenu réparti dans les composants est plus difficile à confier à un TMS. Ses adaptateurs de compatibilité conservent l'API de next-intl ou de next-i18next, une migration ne commence donc pas par une réécriture (voir la FAQ).

## Comparaison des fonctionnalités

| Fonctionnalité                      | `next-intl`                                             | `next-i18next` 16                | Intlayer (`next-intlayer`)                                 |
| :---------------------------------- | :------------------------------------------------------ | :------------------------------- | :--------------------------------------------------------- |
| Où vit le contenu                   | Un JSON par locale                                      | JSON par locale et par namespace | `.content.ts` (ou JSON, Markdown) à côté des composants    |
| Server Components                   | `useTranslations` (sync), `getTranslations` (async)     | `getT()` (avec await)            | `useIntlayer` (sync)                                       |
| Client Components                   | `useTranslations`                                       | `useT()`                         | `useIntlayer`, même import que sur le serveur              |
| Routing des locales dans `proxy.ts` | `createMiddleware(routing)`                             | `createProxy(config)`            | `intlayerProxy`                                            |
| Chargement du contenu par page      | Manuel : passer un sous-ensemble des messages par route | Manuel : namespaces par page     | Automatique, fait par le plugin de build                   |
| Clés typées                         | Optionnel (`AppConfig`)                                 | Optionnel (`CustomTypeOptions`)  | Générées par défaut                                        |
| Traductions manquantes              | Repli au runtime                                        | Repli au runtime                 | Avertissements au build, `npx intlayer content test` en CI |
| Messages ICU                        | Natif                                                   | Plugin `i18next-icu`             | `format: "icu"`                                            |
| Texte riche                         | `t.rich`                                                | `<Trans>`                        | JSX, Markdown et HTML dans le contenu                      |
| hreflang / sitemap                  | En-tête `Link` alternate, sitemap à la main             | À la main                        | Helper `getMultilingualUrls`                               |
| Traduction par IA                   | Non intégrée                                            | Non intégrée                     | `intlayer fill` avec votre propre clé API                  |
| Édition visuelle                    | Via un TMS externe                                      | Via un TMS externe               | Éditeur visuel local, CMS optionnel                        |
| Écosystème                          | Large                                                   | Le plus large (i18next)          | Plus petit                                                 |

## Taille du bundle et fuite de contenu

Le [benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md) construit la même application App Router de 10 pages et 10 locales avec chaque bibliothèque et mesure ce qu'une page télécharge. Versions de cette exécution : Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

Chiffres clés (gzip) :

| Configuration                     | Taille de la bibliothèque | JS moyen par page | Fuite autre locale | Fuite autre page | Composant moyen |
| :-------------------------------- | ------------------------: | ----------------: | -----------------: | ---------------: | --------------: |
| Base (sans i18n)                  |                         - |          141.0 Ko |               0.0% |             0.0% |          0.9 Ko |
| `next-intl` (static)              |                   14.7 Ko |          153.6 Ko |               4.2% |            89.8% |         21.8 Ko |
| `next-intl` (dynamic)             |                   14.7 Ko |          153.6 Ko |               9.7% |            89.9% |         21.8 Ko |
| `@intlayer/next-intl` (compat)    |                    8.0 Ko |          148.7 Ko |               0.0% |             0.0% |          8.1 Ko |
| `next-i18next` (static)           |                   19.7 Ko |          218.5 Ko |               0.0% |            89.8% |         78.5 Ko |
| `next-i18next` (dynamic)          |                   19.7 Ko |          169.5 Ko |              50.0% |            89.8% |         26.1 Ko |
| `@intlayer/next-i18next` (compat) |                    9.4 Ko |          150.7 Ko |               0.0% |             0.0% |          9.7 Ko |
| `next-intlayer` (Intlayer natif)  |                    5.5 Ko |          141.3 Ko |               0.0% |             0.0% |          6.9 Ko |

La « fuite autre page » est la part du contenu traduit d'une page qui appartient à d'autres routes. La « fuite autre locale » est la part écrite dans d'autres langues. Sur une application de 10 pages et 10 locales, tout envoyer signifie qu'une visite télécharge jusqu'à 100 fois le contenu qu'elle affiche.

![Fuite de contenu théorique selon l'architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl et next-i18next** : avec les messages chargés dans le layout, environ 90% du contenu reçu par une page appartient à d'autres pages. Un découpage par route le supprime (`pick` avant `NextIntlClientProvider`, namespaces dans next-i18next), mais rien ne l'impose. Un composant partagé qui lit une clé de `common` fait de `common` une dépendance de chaque route.
- **next-i18next avec chargement dynamique** a encore envoyé 50% de contenu d'autres locales dans cette exécution. Dans le layout, appelez `getResources(i18n, namespaces, languages)` avec des arguments explicites : sans eux, toutes les langues sont sérialisées dans le HTML.
- **Intlayer** résout le contenu par composant au moment du build : une page porte donc son propre contenu dans sa propre locale, et rien d'autre. Le prix à payer est le plugin de build (`@intlayer/swc` ou `@intlayer/babel`) et `importMode: "dynamic"` dans la configuration.

Les résultats bruts sont dans le [repo du benchmark](https://github.com/intlayer-org/benchmark-i18n).

## Server Components et proxy.ts

Les trois bibliothèques prennent en charge nativement les Server Components du App Router. Elles diffèrent par la forme de l'API :

- **next-intl** : `useTranslations` fonctionne dans les Server Components non async. `getTranslations` couvre les composants async et `generateMetadata`.
- **next-i18next 16** : `getT()` de `next-i18next/server` s'utilise avec await dans les Server Components, et `useT()` de `next-i18next/client` sert les Client Components. Un composant partagé entre les deux arbres doit choisir l'un des deux.
- **Intlayer** : `useIntlayer` est synchrone sur le serveur. Depuis la 9.4, le même import depuis `next-intlayer` fonctionne dans les composants serveur et client.

Le même composant serveur dans chaque bibliothèque :

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ fr: "Compteur", en: "Counter" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

Next.js 16 a renommé `middleware.ts` en `proxy.ts`. Détection de la locale et redirections dans chaque bibliothèque :

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

Les locales et le mode de routing sont définis dans `intlayer.config.ts`.

  </Tab>
</Tabs>

## Organisation du contenu et workflow TMS

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

Les catalogues centraux (next-intl, next-i18next) s'exportent facilement vers un TMS comme Crowdin, Phrase ou Lokalise, et les intégrations existent déjà. Le coût apparaît quand l'application grandit : un fichier partagé par locale, des clés que personne n'ose supprimer, et un découpage par route maintenu à la main.

Intlayer place chaque dictionnaire à côté de son composant : le contenu est donc déplacé et supprimé avec le code. La contrepartie concerne le TMS : un outil qui attend un JSON plat par locale a besoin d'une étape d'export. Intlayer couvre lui-même ce workflow avec `intlayer fill` (traduction par IA avec votre propre clé), un éditeur visuel et une CLI qui signale les traductions manquantes en CI.

## Popularité et activité

[![Star History Chart](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer est un monorepo : son nombre de commits inclut donc chaque package de framework, la CLI et la documentation. Voyez-le comme un signe d'activité, pas de qualité.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

Les téléchargements favorisent les bibliothèques arrivées les premières : chaque projet qui les a choisies il y a des années les installe encore à chaque exécution de la CI. Les assistants IA y contribuent aussi, puisqu'ils suggèrent les bibliothèques qu'ils ont le plus vues pendant leur entraînement.

## Conclusion

Les trois bibliothèques couvrent le App Router. next-i18next conserve l'écosystème i18next et les habitudes d'équipe qui vont avec. next-intl reste le choix le plus simple et bien documenté quand l'application est petite ou moyenne et que les catalogues sont centralisés. Intlayer gère lui-même le découpage par page, les types des clés et la détection des traductions manquantes, au prix d'un plugin de build et d'un écosystème plus jeune.

## Questions fréquentes

<FAQ>

<Question title="next-intl ou i18next pour le App Router de Next.js ?">

Les deux fonctionnent. next-intl a été conçu pour le App Router : une configuration de requête, `useTranslations` des deux côtés et les messages ICU. i18next, via next-i18next 16, apporte un écosystème de plugins plus large et la même API que `react-i18next`. Choisissez-le si votre équipe ou vos autres applications utilisent déjà i18next.

</Question>

<Question title="next-i18next prend-il en charge les Server Components ?">

Oui, nativement depuis la version 16. Utilisez `getT()` de `next-i18next/server` dans les Server Components, `useT()` et `I18nProvider` de `next-i18next/client` dans les Client Components, et `createProxy()` de `next-i18next/proxy` pour le routing. L'API du Pages Router a été déplacée dans `next-i18next/pages`. Les guides écrits avant la version 16 câblent `i18next` et `react-i18next` à la main, ce qui n'est plus nécessaire.

</Question>

<Question title="Laquelle a le plus petit bundle ?">

Dans le benchmark ci-dessus, le runtime i18n pesait 5.5 Ko pour `next-intlayer`, 14.7 Ko pour next-intl et 19.7 Ko pour next-i18next (gzip). Les pages pesaient en moyenne 141.3 Ko, 153.6 Ko et 169.5 Ko au mieux, contre 141.0 Ko sans i18n. Le découpage du contenu compte plus que la taille du runtime : regardez les colonnes de fuite.

</Question>

<Question title="Peut-on migrer depuis next-intl ou next-i18next sans réécrire les composants ?">

En grande partie. `@intlayer/next-intl` conserve `useTranslations` et `getTranslations`, et `@intlayer/next-i18next` conserve `getT`, `useT` et `createProxy`. Les deux lisent vos messages existants, et dans le benchmark les deux ont atteint 0% de fuite avec un runtime plus petit que la bibliothèque d'origine.

- [Adaptateur de compatibilité `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-intl.md)
- [Adaptateur de compatibilité `@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-i18next.md)

</Question>

<Question title="Quelles bibliothèques prennent en charge le proxy.ts de Next.js 16 ?">

Les trois. Le `createMiddleware` de next-intl s'exporte tel quel depuis `proxy.ts`. next-i18next 16 fournit `createProxy`, et conserve `createMiddleware` pour Next.js 15 et les versions antérieures. Intlayer exporte `intlayerProxy`.

</Question>

</FAQ>

## Pour aller plus loin

<iframe title="Tout sur l'i18n : le guide complet de l'internationalisation web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Vue d'ensemble des benchmarks i18n, tous frameworks](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)
- [Configurer Intlayer dans Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18next_vs_intlayer.md)
- [Comment choisir une bibliothèque i18n pour React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/how_to_pick_react_i18n_library.md)
- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)
