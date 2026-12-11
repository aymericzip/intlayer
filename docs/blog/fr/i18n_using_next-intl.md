---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl avec Next.js 16 : guide de configuration App Router"
description: "Configurez next-intl dans Next.js 16 pas à pas : getRequestConfig, routing des locales avec proxy.ts, NextIntlClientProvider, useTranslations vs getTranslations, SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - i18n Next.js
  - Internationalisation
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# Comment configurer next-intl dans Next.js 16 (App Router)

`next-intl` est une bibliothèque i18n conçue pour le App Router de Next.js. Elle gère le routing par locale, les messages ICU et les traductions dans les Server Components comme dans les Client Components.

Ce guide la met en place dans une application Next.js 16 avec le code du [template next-intl](https://github.com/aymericzip/next-intl-template) (Next.js 16, next-intl 4). Vous hésitez encore sur la bibliothèque ? Lisez d'abord [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md)

## Table des matières

<TOC/>

## Démarrage rapide

1. Installez le package `next-intl` depuis npm.
2. Créez `src/i18n.ts` avec vos locales, la configuration de requête (`getRequestConfig`) et les helpers de routing.
3. Déclarez ce fichier dans `next.config.ts` avec `createNextIntlPlugin("./src/i18n.ts")`.
4. Exportez le middleware next-intl depuis `src/proxy.ts`. Next.js 16 remplace `middleware.ts` par `proxy.ts`.
5. Déplacez vos routes sous `app/[locale]`, appelez `setRequestLocale` dans le layout et enveloppez les Client Components dans `NextIntlClientProvider`.

## Configuration pas à pas

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Démo CodeSandbox - Comment internationaliser votre application avec Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Structure du projet :

```bash
.
├── global.ts
├── next.config.ts
├── locales
│   ├── en
│   │  ├── common.json
│   │  └── about.json
│   ├── fr
│   │  ├── common.json
│   │  └── about.json
│   └── es
│      ├── common.json
│      └── about.json
└── src
    ├── i18n.ts
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       ├── (home) # / (Route Group, garde les ressources de l'accueil hors des autres pages)
    │       │   ├── layout.tsx
    │       │   └── page.tsx
    │       └── about # /about
    │           ├── layout.tsx
    │           └── page.tsx
    └── components
        ├── ClientComponent.tsx
        └── ServerComponent.tsx
```

<Steps>
<Step number={1} title="Installer next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

</Step>
<Step number={2} title="Créer la configuration de requête avec getRequestConfig">

`src/i18n.ts` contient les locales, le chargeur de messages et les helpers de routing. Son export par défaut est la configuration de requête : next-intl l'appelle à chaque requête pour obtenir la locale et les messages que les Server Components peuvent lire.

```tsx fileName="src/i18n.ts"
import { notFound } from "next/navigation";
import createMiddleware from "next-intl/middleware";
import { createNavigation } from "next-intl/navigation";

export const locales = ["en", "fr", "es"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isRTL(locale: Locale | (string & {})) {
  return /^(ar|fa|he|iw|ur|ps|sd|ug|yi|ckb|ku)(-|$)/i.test(locale);
}

// Les fichiers JSON de chaque locale deviennent leur propre chunk
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// Construit les URL localisées : /about pour la locale par défaut, /fr/about sinon
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Configuration de requête : s'exécute à chaque requête
export default async function getRequestConfig({
  requestLocale,
}: {
  requestLocale: Promise<string | undefined>;
}) {
  const requested: Locale = ((await requestLocale) as Locale) ?? defaultLocale;

  if (!locales.includes(requested)) notFound();

  return {
    locale: requested,
    messages: await loadMessages(requested),
  };
}

export function getCookie(locale: Locale) {
  return [
    `NEXT_LOCALE=${locale}`,
    "Path=/",
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 an
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about au lieu de /en/about
  // Optionnel : chemins localisés
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Link, redirect, usePathname et useRouter qui tiennent compte de la locale
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> Les versions actuelles de next-intl marquent `requestLocale` et `setRequestLocale` comme dépréciés au profit de `next/root-params` de Next.js. Les deux fonctionnent toujours, et le template les utilise.

</Step>
<Step number={3} title="Déclarer le plugin dans next.config.ts">

Le plugin indique à next-intl où se trouve la configuration de requête. Sans chemin, il cherche `i18n/request.ts` ou `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="Router les locales avec proxy.ts (createMiddleware)">

Next.js 16 déprécie `middleware.ts` au profit de `proxy.ts`. Le fichier doit exporter une fonction nommée `proxy` ou une fonction par défaut. Le `proxy` exporté depuis `src/i18n.ts` vient de `createMiddleware`. Il prend la locale dans le préfixe de l'URL, puis dans le cookie `NEXT_LOCALE`, puis dans l'en-tête `Accept-Language`, puis la locale par défaut, et route la requête vers cette locale. Sur Next.js 15, placez le même code dans `middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // Ignore les routes API, les fichiers internes de Next.js et les fichiers avec une extension
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="Ajouter le layout [locale]">

Toutes les routes vivent sous `app/[locale]`, chaque locale a donc son propre segment d'URL (`/about`, `/fr/about`). Le layout définit `lang` et `dir` sur `<html>` et pré-rend toutes les locales.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// Pré-rend toutes les locales au moment du build
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Indique à getTranslations() quelle locale utiliser pendant le rendu statique
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Créer vos fichiers de traduction">

Un fichier JSON par locale et par namespace, pour que chaque page ne charge que ce qu'elle utilise.

<Tabs group="locale">
 <Tab value='en' label='Anglais'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='Français'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='Anglais'>

```json fileName="locales/en/about.json"
{
  "title": "About",
  "description": "About page description",
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

 </Tab>
 <Tab value='fr' label='Français'>

```json fileName="locales/fr/about.json"
{
  "title": "À propos",
  "description": "Description de la page À propos",
  "counter": {
    "label": "Compteur",
    "increment": "Incrémenter"
  }
}
```

 </Tab>
</Tabs>

</Step>
<Step number={7} title="N'envoyer que les messages nécessaires avec NextIntlClientProvider">

Les Client Components lisent leurs messages depuis `NextIntlClientProvider`. Quand le provider est rendu depuis un Server Component et que vous omettez `messages`, il les prend dans la configuration de requête : tous les namespaces partent alors vers le navigateur. Passez plutôt un sous-ensemble avec `pick`. Les Server Components n'ont pas besoin du provider.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import pick from "lodash/pick";
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";

export default async function AboutLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();

  // Uniquement les namespaces utilisés par les Client Components de cette route
  const clientMessages = pick(messages, ["common", "about"]);

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      {children}
    </NextIntlClientProvider>
  );
}
```

</Step>
<Step number={8} title="useTranslations vs getTranslations">

Les deux API renvoient la même fonction `t`. Utilisez celle qui convient au composant :

- `getTranslations` (de `next-intl/server`) est asynchrone. Utilisez-la dans les Server Components async comme les pages et les layouts, dans `generateMetadata` et dans les Server Actions.
- `useTranslations` (de `next-intl`) est un hook. Utilisez-le dans les Client Components à l'intérieur de `NextIntlClientProvider`, et dans les Server Components qui ne sont pas async.

`getFormatter` et `useFormatter` suivent la même séparation.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getFormatter, getTranslations } from "next-intl/server";
import ClientComponent from "@/components/ClientComponent";
import ServerComponent from "@/components/ServerComponent";

export default async function AboutPage() {
  const tAbout = await getTranslations("about");
  const tCounter = await getTranslations("about.counter");
  const format = await getFormatter();

  return (
    <main>
      <h1>{tAbout("title")}</h1>
      <ClientComponent />
      <ServerComponent
        formattedCount={format.number(0)}
        label={tCounter("label")}
        increment={tCounter("increment")}
      />
    </main>
  );
}
```

```tsx fileName="src/components/ClientComponent.tsx"
"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";

const ClientComponent = () => {
  // Lit depuis NextIntlClientProvider, limité à une clé imbriquée
  const t = useTranslations("about.counter");
  const format = useFormatter();
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>{format.number(count)}</p>
      <button aria-label={t("label")} onClick={() => setCount((c) => c + 1)}>
        {t("increment")}
      </button>
    </div>
  );
};

export default ClientComponent;
```

```tsx fileName="src/components/ServerComponent.tsx"
// Reçoit des strings déjà traduites, il n'a donc besoin d'aucun import next-intl
type ServerComponentProps = {
  formattedCount: string;
  label: string;
  increment: string;
};

const ServerComponent = ({
  formattedCount,
  label,
  increment,
}: ServerComponentProps) => (
  <div>
    <p>{formattedCount}</p>
    <button aria-label={label}>{increment}</button>
  </div>
);

export default ServerComponent;
```

Le template passe des strings en props à `ServerComponent`. Comme il n'est pas async, il pourrait aussi appeler lui-même `useTranslations("about.counter")`.

</Step>
<Step number={9} title="Ajouter un sélecteur de langue et des liens localisés" isOptional={true}>

Le sélecteur pointe vers le même chemin dans une autre locale et enregistre le choix dans le cookie `NEXT_LOCALE`.

```tsx fileName="src/components/LocaleSwitcher.tsx"
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { defaultLocale, getCookie, type Locale, locales } from "@/i18n";

const getLocaleLabel = (locale: Locale): string => {
  try {
    const displayNames = new Intl.DisplayNames([locale], { type: "language" });
    return displayNames.of(locale) ?? locale.toUpperCase();
  } catch {
    return locale.toUpperCase();
  }
};

export default function LocaleSwitcher() {
  const activeLocale = useLocale();
  const pathname = usePathname();

  // Retire le préfixe de locale pour obtenir le chemin de base
  const getBasePath = (path: string) => {
    for (const locale of locales) {
      if (path.startsWith(`/${locale}`)) {
        return path.slice(locale.length + 1) || "/";
      }
    }
    return path;
  };

  const basePath = getBasePath(pathname);

  return (
    <nav aria-label="Sélecteur de langue">
      {(locales as readonly Locale[]).map((locale) => {
        const href =
          locale === defaultLocale ? basePath : `/${locale}${basePath}`;
        return (
          <Link
            key={locale}
            href={href}
            aria-current={locale === activeLocale ? "page" : undefined}
            onClick={() => {
              document.cookie = getCookie(locale);
            }}
          >
            {getLocaleLabel(locale)}
          </Link>
        );
      })}
    </nav>
  );
}
```

Pour les liens dans vos pages, utilisez le `Link` renvoyé par `createNavigation` dans `src/i18n.ts`. Il ajoute pour vous le préfixe de la locale active :

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Lire la locale dans les Server Actions" isOptional={true}>

`getLocale` de `next-intl/server` fonctionne dans les Server Actions et les Route Handlers, par exemple pour choisir un template d'e-mail.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Formulaire de contact reçu dans la locale ${locale}`);
}
```

</Step>
<Step number={11} title="Localiser les métadonnées, le sitemap et robots.txt" isOptional={true}>

Les moteurs de recherche ont besoin de titres et descriptions traduits, ainsi que d'alternates `hreflang` qui pointent vers chaque version localisée de la page.

```tsx fileName="src/app/[locale]/about/layout.tsx"
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { locales, localizedPath } from "@/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });

  const url = "/about";
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, localizedPath(locale, url)])
  );

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: localizedPath(locale, url),
      languages: { ...languages, "x-default": url },
    },
  };
}

// ... AboutLayout de l'étape 7
```

Le sitemap liste chaque page une seule fois, avec ses versions localisées en alternates :

```tsx fileName="src/app/sitemap.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

const formatterLocalizedPath = (locale: string, path: string) =>
  locale === defaultLocale ? `${origin}${path}` : `${origin}/${locale}${path}`;

// { en: "https://example.com/about", fr: "https://example.com/fr/about", ..., "x-default": ... }
const getLocalizedMap = (path: string) =>
  Object.fromEntries([
    ...locales.map((locale) => [locale, formatterLocalizedPath(locale, path)]),
    ["x-default", formatterLocalizedPath(defaultLocale, path)],
  ]);

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about"].map((path) => ({
    url: formatterLocalizedPath(defaultLocale, path),
    lastModified: new Date(),
    alternates: { languages: getLocalizedMap(path) },
  }));
}
```

`robots.txt` doit bloquer les routes privées dans toutes les locales, pas seulement dans celle par défaut :

```tsx fileName="src/app/robots.ts"
import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n";

const origin = "https://example.com";

// /admin, /fr/admin, /es/admin
const withAllLocales = (path: string) => [
  path,
  ...locales
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => `/${locale}${path}`),
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/"],
      disallow: [...withAllLocales("/dashboard"), ...withAllLocales("/admin")],
    },
    host: origin,
    sitemap: `${origin}/sitemap.xml`,
  };
}
```

</Step>
<Step number={12} title="Typer vos clés" isOptional={true}>

Augmentez l'`AppConfig` de next-intl pour obtenir l'autocomplétion et des erreurs de type sur les clés :

```ts fileName="global.ts"
import type { locales } from "@/i18n";

type Messages = {
  common: typeof import("./locales/en/common.json");
  home: typeof import("./locales/en/home.json");
  about: typeof import("./locales/en/about.json");
};

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof locales)[number];
    Messages: Messages;
  }
}
```

Chaque nouveau fichier JSON doit être ajouté à `loadMessages` et à ce type.

</Step>
</Steps>

## Ce que dit le benchmark sur next-intl

Le [benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md) construit la même application de 10 pages et 10 locales avec chaque configuration (`next-intl` 4.14.2) et mesure ce qui est envoyé au navigateur.

- [Benchmark Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Chiffres clés (gzip) :

| Configuration                    | Taille de la bibliothèque | JS moyen par page | Fuite autre locale | Fuite autre page |
| :------------------------------- | ------------------------: | ----------------: | -----------------: | ---------------: |
| Base (sans i18n)                 |                         - |          141.0 Ko |               0.0% |             0.0% |
| `next-intl`                      |                   14.7 Ko |          153.6 Ko |               4.2% |            89.8% |
| `@intlayer/next-intl` (compat)   |                    8.0 Ko |          148.7 Ko |               0.0% |             0.0% |
| `next-intlayer` (Intlayer natif) |                    5.5 Ko |          141.3 Ko |               0.0% |             0.0% |

- Quand tous les messages sont chargés dans un layout partagé, environ 89.8% du contenu traduit envoyé au navigateur appartient à d'autres pages. Un `pick` par route (étape 7) le supprime, mais vous devez tenir les listes de namespaces à jour à la main.
- Le runtime `next-intl` ajoute environ 14.7 Ko à chaque page.

> Si vous utilisez déjà next-intl, l'adaptateur de compatibilité [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-intl.md) conserve `useTranslations`, `getTranslations`, `useFormatter` et `next-intl/navigation`, et remplace le runtime en dessous. Il demande `npx intlayer init` et un plugin dans `next.config.ts`. Dans le benchmark, il pèse 8.0 Ko avec 0% de fuite.

- [Adaptateur de compatibilité `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/compat/next-intl.md)

## Questions fréquentes

<FAQ>

<Question title="next-intl fonctionne-t-il avec Next.js 16 et proxy.ts ?">

Oui. Next.js 16 déprécie `middleware.ts` au profit de `proxy.ts`. Exportez le middleware créé par `createMiddleware` depuis `src/proxy.ts`, en export par défaut ou sous forme d'une fonction nommée `proxy`, et gardez le même `matcher`.

</Question>

<Question title="Ai-je besoin de NextIntlClientProvider ?">

Seulement pour les Client Components qui appellent des hooks next-intl comme `useTranslations` ou `useFormatter`. Les Server Components lisent directement la configuration de requête. Rendu depuis un Server Component sans prop `messages`, le provider transmet tous les messages de la requête : passez donc un `pick` des namespaces que vous utilisez.

</Question>

<Question title="Faut-il utiliser useTranslations ou getTranslations ?">

`getTranslations` dans les Server Components async, `generateMetadata` et les Server Actions. `useTranslations` dans les Client Components et dans les Server Components qui ne sont pas async.

</Question>

<Question title="Comment charger uniquement les messages dont une page a besoin ?">

Découpez votre JSON en namespaces, puis ne passez à `NextIntlClientProvider` que les namespaces utilisés par une route, avec `pick`. Sans cela, le benchmark a constaté qu'environ 89.8% du contenu envoyé au navigateur appartient à d'autres pages.

</Question>

<Question title="next-intl ou next-i18next ?">

Les deux fonctionnent avec le App Router. next-intl utilise les messages ICU, next-i18next utilise le format et les plugins d'i18next. La comparaison [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md) couvre la taille du bundle, les types et les Server Components.

</Question>

</FAQ>

## Pour aller plus loin

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/next-intl_vs_intlayer-next-intl.md)
- [Configurer next-i18next dans Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/i18n_using_next-i18next.md)
- [Intlayer avec Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md)
- [Internationalisation et SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/internationalization_and_SEO.md)
- [Suite de benchmarks i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/benchmark/index.md)
- [L'histoire de l'i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/fr/history_of_i18n.md)
