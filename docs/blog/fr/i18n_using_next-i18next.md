---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next avec le App Router de Next.js 16 : guide de configuration"
description: "Configurez next-i18next v16 dans une application Next.js 16 App Router : proxy.ts, getT dans les Server Components, useT dans les Client Components, namespaces et métadonnées SEO."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - i18n nextjs
  - Internationalisation
  - Blog
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - nextjs-internationalization-using-next-i18next
applicationTemplate: https://github.com/aymericzip/next-i18next-template
history:
  - version: 7.0.6
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Comment configurer next-i18next avec le App Router de Next.js 16

## Table des matières

<TOC/>

## Qu'est-ce que next-i18next ?

[next-i18next](https://github.com/i18next/next-i18next) est une fine couche au-dessus d'`i18next` et de `react-i18next` qui gère l'intégration avec Next.js : la détection de la locale dans le proxy, la séparation entre serveur et client, et la transmission des traductions chargées au navigateur.

Depuis la version 16, il prend en charge le App Router. Les Server Components appellent `await getT()`, les Client Components appellent `useT()`, et `createProxy()` détecte la langue dans `proxy.ts`. L'API du Pages Router (`appWithTranslation`, `serverSideTranslations`) existe toujours sous `next-i18next/pages`.

Il fonctionne avec les React Server Components : n'importe quel Server Component, layout ou `generateMetadata` peut faire directement `await getT("namespace")`, sans passer `t` en props.

Vous hésitez encore sur la bibliothèque ? Lisez [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md), ou le [guide next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18n_using_next-intl.md).

## Configurer next-i18next dans le App Router de Next.js

Ce guide utilise next-i18next 16 avec Next.js 16 et la locale dans l'URL (`/en/about`, `/fr/about`). Voici la structure obtenue à la fin :

```bash
.
├── i18n.config.ts
├── proxy.ts
├── types
│   └── i18next.d.ts
├── components
│   ├── Counter.tsx
│   └── LanguageSwitcher.tsx
└── app
    ├── sitemap.ts
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── home.json
    │       └── fr
    │           ├── common.json
    │           └── home.json
    └── [lng]
        ├── layout.tsx
        └── page.tsx
```

<Steps>
<Step number={1} title="Installer next-i18next, i18next et react-i18next">

```bash packageManager="npm"
npm install next-i18next i18next react-i18next
```

```bash packageManager="pnpm"
pnpm add next-i18next i18next react-i18next
```

```bash packageManager="yarn"
yarn add next-i18next i18next react-i18next
```

</Step>
<Step number={2} title="Créer les fichiers de traduction par namespace">

Chaque locale a un fichier JSON par namespace. Une page ne charge que les namespaces qu'elle utilise.

<Tabs group="locale">
 <Tab value='en' label='Anglais'>

```json fileName="app/i18n/locales/en/common.json"
{
  "appTitle": "Next.js i18n App"
}
```

```json fileName="app/i18n/locales/en/home.json"
{
  "title": "Home",
  "description": "Home page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='Français'>

```json fileName="app/i18n/locales/fr/common.json"
{
  "appTitle": "Application Next.js i18n"
}
```

```json fileName="app/i18n/locales/fr/home.json"
{
  "title": "Accueil",
  "description": "Description de la page d'accueil",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

> Les fichiers dans `public/locales/` fonctionnent aussi, mais uniquement sur un serveur Node classique. Sur Vercel ou d'autres plateformes serverless, `public/` n'est pas sur le système de fichiers au runtime : gardez donc les fichiers dans l'application et chargez-les avec `resourceLoader` (étape suivante).

</Step>
<Step number={3} title="Configurer next-i18next">

```ts fileName="i18n.config.ts"
import type { I18nConfig } from "next-i18next/proxy";

const i18nConfig: I18nConfig = {
  supportedLngs: ["en", "fr"],
  fallbackLng: "en",
  defaultNS: "common",
  ns: ["common", "home"],
  resourceLoader: (language, namespace) =>
    import(`./app/i18n/locales/${language}/${namespace}.json`),
};

export default i18nConfig;
```

Importez le type depuis `next-i18next/proxy` pour que la configuration puisse être chargée sans risque dans le proxy. Définissez `hideDefaultLocale: true` si la langue par défaut ne doit pas avoir de préfixe (`/about` au lieu de `/en/about`).

</Step>
<Step number={4} title="Détecter la locale dans proxy.ts (middleware Next.js 16)">

Next.js 16 remplace `middleware.ts` par `proxy.ts` :

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
```

Le proxy lit la langue dans le cookie, puis dans l'en-tête `Accept-Language`, puis dans `fallbackLng`, et redirige `/about` vers `/en/about`. Sur Next.js 15 ou antérieur, utilisez `createMiddleware` de `next-i18next/middleware` dans `middleware.ts`.

</Step>
<Step number={5} title="Charger les traductions dans le layout racine">

```tsx fileName="app/[lng]/layout.tsx"
import {
  initServerI18next,
  getT,
  getResources,
  generateI18nStaticParams,
} from "next-i18next/server";
import { I18nProvider } from "next-i18next/client";
import i18nConfig from "../../i18n.config";

initServerI18next(i18nConfig);

export async function generateStaticParams() {
  return generateI18nStaticParams();
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const { lng } = await params;
  const { i18n } = await getT();
  const resources = getResources(i18n, ["common", "home"], [lng, "en"]);

  return (
    <html lang={lng} dir={i18n.dir(lng)}>
      <body>
        <I18nProvider language={lng} resources={resources}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
```

`generateI18nStaticParams()` pré-rend une version de chaque page par langue. `getResources()` sérialise les traductions dont les Client Components ont besoin. Sans le deuxième et le troisième argument, il envoie tous les namespaces de toutes les langues supportées dans le HTML : listez donc les namespaces utilisés par vos Client Components, ainsi que la langue courante et celle de repli.

</Step>
<Step number={6} title="Utiliser les traductions dans les Server Components avec getT">

```tsx fileName="app/[lng]/page.tsx"
import { getT } from "next-i18next/server";
import Counter from "../../components/Counter";

export default async function HomePage() {
  const { t } = await getT("home");

  return (
    <main>
      <h1>{t("title")}</h1>
      <Counter />
    </main>
  );
}
```

Sur Next.js 16.3 et versions ultérieures, `getT()` lit la langue depuis le segment `[lng]` sans rendre la route dynamique, le pré-rendu statique fonctionne donc toujours. Les Route Handlers et les Server Actions n'ont pas de segment de route : passez vous-même la langue avec `getT("home", { lng })`.

Pour utiliser `<Trans>` dans un Server Component, importez-le depuis `react-i18next/TransWithoutContext` et passez-lui `t` et `i18n`.

</Step>
<Step number={7} title="Utiliser les traductions dans les Client Components avec useT">

```tsx fileName="components/Counter.tsx"
"use client";

import { useState } from "react";
import { useT } from "next-i18next/client";

export default function Counter() {
  const { t, i18n } = useT("home");
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {t("counter.increment")}:{" "}
      {new Intl.NumberFormat(i18n.language).format(count)}
    </button>
  );
}
```

`useT` fonctionne parce que le layout racine enveloppe l'application dans `I18nProvider`. Le `<Trans>` pour les Client Components est exporté depuis `next-i18next/client`.

</Step>
<Step number={8} title="Typer vos clés de traduction">

Faites pointer `i18next` vers vos fichiers anglais. TypeScript vérifie alors chaque clé passée à `t()`, côté serveur comme côté client.

```ts fileName="types/i18next.d.ts"
import "i18next";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof import("../app/i18n/locales/en/common.json");
      home: typeof import("../app/i18n/locales/en/home.json");
    };
  }
}
```

Avec cette déclaration, `t("counter.increment")` compile et `t("counter.incremnt")` échoue. TypeScript ne vérifie pas que le fichier français contient les mêmes clés.

</Step>
<Step number={9} title="Changer de langue" isOptional={true}>

Avec la locale dans l'URL, changer de langue revient à naviguer vers le même chemin sous un autre préfixe :

```tsx fileName="components/LanguageSwitcher.tsx"
"use client";

import { usePathname, useRouter } from "next/navigation";

export default function LanguageSwitcher({
  supportedLngs,
}: {
  supportedLngs: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  const switchLocale = (locale: string) => {
    const segments = pathname.split("/");
    segments[1] = locale;
    router.push(segments.join("/"));
  };

  return (
    <nav aria-label="Sélecteur de langue">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

Le proxy enregistre la nouvelle langue dans un cookie pour la visite suivante. Sans la locale dans l'URL (`localeInPath: false`), utilisez plutôt le hook `useChangeLanguage()` de `next-i18next/client`.

</Step>
<Step number={10} title="Traduire les métadonnées et ajouter hreflang" isOptional={true}>

`getT` fonctionne aussi dans `generateMetadata`. Ajoutez `alternates.languages` pour que Next.js génère les liens `hreflang` :

```tsx fileName="app/[lng]/page.tsx"
import type { Metadata } from "next";
import { getT } from "next-i18next/server";
import i18nConfig from "../../i18n.config";

const origin = "https://example.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lng: string }>;
}): Promise<Metadata> {
  const { lng } = await params;
  const { t } = await getT("home", { lng });

  const languages = Object.fromEntries(
    i18nConfig.supportedLngs.map((language) => [
      language,
      `${origin}/${language}`,
    ])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `${origin}/${lng}`,
      languages: {
        ...languages,
        "x-default": `${origin}/${i18nConfig.fallbackLng}`,
      },
    },
  };
}
```

</Step>
<Step number={11} title="Lister toutes les locales dans le sitemap" isOptional={true}>

```ts fileName="app/sitemap.ts"
import type { MetadataRoute } from "next";
import i18nConfig from "../i18n.config";

const origin = "https://example.com";
const paths = ["", "/about"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${origin}/${i18nConfig.fallbackLng}${path}`,
    lastModified: new Date(),
    alternates: {
      languages: Object.fromEntries(
        i18nConfig.supportedLngs.map((language) => [
          language,
          `${origin}/${language}${path}`,
        ])
      ),
    },
  }));
}
```

C'est pour cette raison que le matcher du proxy ci-dessus exclut `sitemap.xml` et `robots.txt` : sinon, ils seraient redirigés vers `/en/sitemap.xml`. Dans `robots.txt`, interdisez les routes privées sous chaque préfixe (`/dashboard`, `/en/dashboard`, `/fr/dashboard`). Le [guide i18n et SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/internationalization_and_SEO.md) couvre le reste.

</Step>
</Steps>

### Pages Router

Les projets en Pages Router gardent l'API v15 de `next-i18next/pages` : `appWithTranslation` dans `_app`, `serverSideTranslations` dans `getStaticProps`. Les deux routers peuvent cohabiter dans la même application pendant une migration ; la configuration est décrite dans le [README de next-i18next](https://github.com/i18next/next-i18next).

## Ce que dit le benchmark sur next-i18next

Le [benchmark i18n Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md) construit la même application Next.js de 10 pages et 10 locales avec chaque bibliothèque et mesure ce qui arrive au navigateur. `next-i18next` a été testé en version 16.3.0.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| Configuration (gzip)              | Taille de la bibliothèque | JS moyen par page | Fuite autre locale | Fuite autre page |
| :-------------------------------- | ------------------------: | ----------------: | -----------------: | ---------------: |
| Base (sans i18n)                  |                         - |          141.0 Ko |               0.0% |             0.0% |
| `next-i18next`                    |                   19.7 Ko |          169.5 Ko |              50.0% |            89.8% |
| `@intlayer/next-i18next` (compat) |                    9.4 Ko |          150.7 Ko |               0.0% |             0.0% |
| `next-intlayer` (Intlayer natif)  |                    5.5 Ko |          141.3 Ko |               0.0% |             0.0% |

Ce qu'il faut retenir :

- Quand tous les namespaces sont chargés à la racine, 89.8% du contenu traduit reçu par une page appartient à d'autres pages. Appelez `getT("namespace")` page par page et ne passez à `getResources()` que les namespaces utilisés par vos Client Components.
- Pour garder les autres locales hors du HTML, passez la langue courante et celle de repli à `getResources()`, comme à l'étape 5.
- Le provider et le hook pèsent environ 19.7 Ko gzip sur chaque page, quel que soit le contenu.

## Vous utilisez déjà next-i18next ?

L'adaptateur [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-i18next.md) remplace le runtime via un plugin dans `next.config.ts` et garde vos imports et composants next-i18next tels quels. C'est la ligne « compat » du tableau ci-dessus. Pour du code i18next classique, il existe [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/i18next.md). Le [guide de migration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/migration_from_next-i18next_to_intlayer.md) détaille le passage étape par étape.

## Questions fréquentes

<FAQ>

<Question title="next-i18next prend-il en charge le App Router de Next.js ?">

Oui, depuis la version 16. Il fournit `getT()` pour les Server Components, `useT()` pour les Client Components et `createProxy()` pour la détection de la locale. L'API du Pages Router a été déplacée dans `next-i18next/pages`.

</Question>

<Question title="Comment utiliser next-i18next dans les Server Components ?">

Appelez `const { t } = await getT("namespace")` dans n'importe quel Server Component, layout ou `generateMetadata`. Appelez d'abord `initServerI18next(config)` une fois dans le layout racine. Dans les Route Handlers et les Server Actions, passez la langue avec `getT("namespace", { lng })`.

</Question>

<Question title="Comment charger uniquement les namespaces dont une page a besoin ?">

Côté serveur, `getT("home")` charge le namespace `home` pour cette page. Côté client, passez la liste des namespaces et des langues à `getResources(i18n, namespaces, languages)`, sinon il les sérialise tous.

</Question>

<Question title="Faut-il choisir next-i18next ou next-intl ?">

Les deux prennent en charge le App Router et les Server Components. next-intl lit des messages ICU. next-i18next conserve l'écosystème i18next : ses plugins, ses backends et les clés de pluriel `_one` / `_other`. La [comparaison](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md) passe en revue la taille du bundle, les types et le routing.

</Question>

<Question title="Ai-je encore besoin de middleware.ts ?">

Sur Next.js 16, utilisez `proxy.ts` avec `createProxy`. `createMiddleware` de `next-i18next/middleware` est conservé pour Next.js 15 et les versions antérieures.

</Question>

</FAQ>

## Pour aller plus loin

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md)
- [Configurer next-intl dans Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18n_using_next-intl.md)
- [Configurer Intlayer dans Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18next_vs_intlayer-i18next.md)
- [Benchmark i18n Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md)
- [Internationalisation et SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/internationalization_and_SEO.md)
- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

Une fois que vous avez des namespaces comme common.json et about.json typés via l'augmentation de module d'i18next, vous avez de fait défini un schéma de contenu. La question suivante est de savoir où vit ce schéma et qui le modifie. Sanity le traite comme un élément de premier plan : vous modélisez les champs, les références et la validation dans le code, et les éditeurs travaillent sur ce même modèle dans Sanity Studio au lieu de modifier du JSON à la main pour chaque locale.

Le contenu vit dans le Content Lake sous forme de JSON structuré, interrogeable avec GROQ et servi par API, avec la locale comme champ plutôt que comme dossier. Dans une configuration Next.js App Router, vous pouvez récupérer un namespace côté serveur, le passer à votre provider i18n exactement comme ce pattern l'attend, et laisser la même source alimenter des applications, des e-mails et des agents. À mesure que les locales et les surfaces se multiplient, le schéma reste le contrat ; la couche de diffusion reste i18next.

</Sponsor>
