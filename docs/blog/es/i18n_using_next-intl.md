---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-intl en Next.js 16: guía de configuración del App Router"
description: "Configura next-intl en Next.js 16 paso a paso: getRequestConfig, routing por locale con proxy.ts, NextIntlClientProvider, useTranslations vs getTranslations y SEO."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - i18n en Next.js
  - Internacionalización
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

# Cómo configurar next-intl en Next.js 16 (App Router)

`next-intl` es una biblioteca de i18n pensada para el App Router de Next.js. Gestiona el routing por locale, los mensajes ICU y las traducciones tanto en Server Components como en Client Components.

Esta guía la configura en una app Next.js 16 con el código de la [plantilla de next-intl](https://github.com/aymericzip/next-intl-template) (Next.js 16, next-intl 4). ¿Todavía estás eligiendo biblioteca? Lee primero [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-i18next_vs_next-intl_vs_intlayer.md)

## Tabla de contenidos

<TOC/>

## Inicio rápido

1. Instala el paquete `next-intl` desde npm.
2. Crea `src/i18n.ts` con tus locales, la configuración de la petición (`getRequestConfig`) y los helpers de routing.
3. Registra ese archivo en `next.config.ts` con `createNextIntlPlugin("./src/i18n.ts")`.
4. Exporta el middleware de next-intl desde `src/proxy.ts`. Next.js 16 sustituye `middleware.ts` por `proxy.ts`.
5. Mueve tus rutas bajo `app/[locale]`, llama a `setRequestLocale` en el layout y envuelve los Client Components en `NextIntlClientProvider`.

## Configuración paso a paso

<iframe
  src="https://ide.intlayer.org/aymericzip/next-intl-template?file=src/i18n.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cómo internacionalizar tu aplicación usando Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Estructura del proyecto:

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
    │       ├── (home) # / (Route Group, mantiene los recursos de la home fuera de las demás páginas)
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
<Step number={1} title="Instalar next-intl">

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
<Step number={2} title="Crear la configuración de la petición con getRequestConfig">

`src/i18n.ts` contiene los locales, el cargador de mensajes y los helpers de routing. Su export por defecto es la configuración de la petición: next-intl la llama en cada petición para obtener el locale y los mensajes que pueden leer los Server Components.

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

// Los archivos JSON de cada locale se convierten en su propio chunk
async function loadMessages(locale: Locale) {
  const [common, home, about] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/home.json`).then((m) => m.default),
    import(`../locales/${locale}/about.json`).then((m) => m.default),
  ]);

  return { common, home, about } as const;
}

// Construye URLs localizadas: /about para el locale por defecto, /fr/about en los demás casos
export function localizedPath(locale: string, path: string) {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

// Configuración de la petición: se ejecuta en cada petición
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
    `Max-Age=${60 * 60 * 24 * 365}`, // 1 año
    "SameSite=Lax",
  ].join("; ");
}

const routingOptions = {
  locales,
  defaultLocale,
  localePrefix: "as-needed", // /about en lugar de /en/about
  // Opcional: rutas localizadas
  // pathnames: {
  //   '/': '/',
  //   '/about': {en: '/about', fr: '/a-propos', es: '/acerca-de'},
  // }
} as const;

// Link, redirect, usePathname y useRouter conscientes del locale
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routingOptions);

export const proxy = createMiddleware(routingOptions);
```

> Las versiones actuales de next-intl marcan `requestLocale` y `setRequestLocale` como obsoletos en favor de `next/root-params` de Next.js. Ambos siguen funcionando, y la plantilla los usa.

</Step>
<Step number={3} title="Registrar el plugin en next.config.ts">

El plugin indica a next-intl dónde está la configuración de la petición. Sin ruta, busca `i18n/request.ts` o `src/i18n/request.ts`.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {};

export default withNextIntl(nextConfig);
```

</Step>
<Step number={4} title="Enrutar los locales con proxy.ts (createMiddleware)">

Next.js 16 marca `middleware.ts` como obsoleto en favor de `proxy.ts`. El archivo debe exportar una función llamada `proxy` o una función por defecto. El `proxy` exportado desde `src/i18n.ts` viene de `createMiddleware`. Toma el locale del prefijo de la URL, después de la cookie `NEXT_LOCALE`, después de la cabecera `Accept-Language` y, por último, del locale por defecto, y enruta la petición a ese locale. En Next.js 15, pon el mismo código en `middleware.ts`.

```ts fileName="src/proxy.ts"
import { proxy } from "@/i18n";

export default proxy;

export const config = {
  // Omite las rutas de API, los internals de Next.js y los archivos con extensión
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
```

</Step>
<Step number={5} title="Añadir el layout [locale]">

Todas las rutas viven bajo `app/[locale]`, así que cada locale tiene su propio segmento de URL (`/about`, `/fr/about`). El layout define `lang` y `dir` en `<html>` y prerenderiza todos los locales.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { setRequestLocale } from "next-intl/server";
import { isRTL, locales } from "@/i18n";

// Prerenderiza todos los locales en tiempo de build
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

  // Indica a getTranslations() qué locale usar durante el renderizado estático
  setRequestLocale(locale);

  return (
    <html lang={locale} dir={isRTL(locale) ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Crear tus archivos de traducción">

Un archivo JSON por locale y por namespace, para que cada página cargue solo lo que usa.

<Tabs group="locale">
 <Tab value='en' label='Inglés'>

```json fileName="locales/en/common.json"
{
  "welcome": "Welcome",
  "greeting": "Hello, world!"
}
```

 </Tab>
 <Tab value='fr' label='Francés'>

```json fileName="locales/fr/common.json"
{
  "welcome": "Bienvenue",
  "greeting": "Bonjour le monde!"
}
```

 </Tab>
</Tabs>

<Tabs group="locale">
 <Tab value='en' label='Inglés'>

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
 <Tab value='fr' label='Francés'>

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
<Step number={7} title="Enviar solo los mensajes necesarios con NextIntlClientProvider">

Los Client Components leen sus mensajes de `NextIntlClientProvider`. Cuando el provider se renderiza desde un Server Component y omites `messages`, los toma de la configuración de la petición, lo que significa que todos los namespaces llegan al navegador. Pasa en su lugar un subconjunto con `pick`. Los Server Components no necesitan el provider.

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

  // Solo los namespaces que usan los Client Components de esta ruta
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

Las dos APIs devuelven la misma función `t`. Usa la que encaje con el componente:

- `getTranslations` (de `next-intl/server`) es asíncrona. Úsala en Server Components asíncronos como páginas y layouts, en `generateMetadata` y en las Server Actions.
- `useTranslations` (de `next-intl`) es un hook. Úsalo en Client Components dentro de `NextIntlClientProvider`, y en Server Components que no son asíncronos.

`getFormatter` y `useFormatter` siguen el mismo reparto.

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
  // Lee de NextIntlClientProvider, con el alcance limitado a una clave anidada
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
// Recibe strings ya traducidos, así que no necesita importar next-intl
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

La plantilla pasa los strings como props a `ServerComponent`. Como no es asíncrono, también podría llamar él mismo a `useTranslations("about.counter")`.

</Step>
<Step number={9} title="Añadir un selector de idioma y enlaces localizados" isOptional={true}>

El selector enlaza a la misma ruta en otro locale y guarda la elección en la cookie `NEXT_LOCALE`.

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

  // Quita el prefijo del locale para obtener la ruta base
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
    <nav aria-label="Selector de idioma">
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

Para los enlaces dentro de tus páginas, usa el `Link` que devuelve `createNavigation` en `src/i18n.ts`. Añade por ti el prefijo del locale activo:

```tsx fileName="src/components/AboutLink.tsx"
import { useTranslations } from "next-intl";
import { Link } from "@/i18n";

export const AboutLink = () => {
  const t = useTranslations("about");

  return <Link href="/about">{t("title")}</Link>;
};
```

</Step>
<Step number={10} title="Leer el locale en las Server Actions" isOptional={true}>

`getLocale` de `next-intl/server` funciona en Server Actions y Route Handlers, por ejemplo para elegir una plantilla de email.

```ts fileName="src/app/actions/contact.ts"
"use server";

import { getLocale } from "next-intl/server";

export async function handleContactForm(formData: FormData) {
  const locale = await getLocale();

  console.log(`Contact form received in locale ${locale}`);
}
```

</Step>
<Step number={11} title="Localizar los metadatos, el sitemap y robots.txt" isOptional={true}>

Los buscadores necesitan títulos y descripciones traducidos, además de alternates `hreflang` que apunten a cada versión de la página por locale.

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

// ... AboutLayout del paso 7
```

El sitemap lista cada página una sola vez, con sus versiones por locale como alternates:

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

`robots.txt` tiene que bloquear las rutas privadas en todos los locales, no solo en el locale por defecto:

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
<Step number={12} title="Tipar tus claves" isOptional={true}>

Amplía el `AppConfig` de next-intl para tener autocompletado y errores de tipo en las claves:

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

Cada nuevo archivo JSON tiene que añadirse a `loadMessages` y a este tipo.

</Step>
</Steps>

## Qué dice el benchmark sobre next-intl

El [benchmark de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md) construye la misma app de 10 páginas y 10 locales con cada configuración (`next-intl` 4.14.2) y mide lo que llega al navegador.

- [Benchmark de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Cifras clave (gzip):

| Configuración                     | Tamaño de la biblioteca | JS medio por página | Fuga de otros locales | Fuga de otras páginas |
| :-------------------------------- | ----------------------: | ------------------: | --------------------: | --------------------: |
| Base (sin i18n)                   |                       - |            141.0 KB |                  0.0% |                  0.0% |
| `next-intl`                       |                 14.7 KB |            153.6 KB |                  4.2% |                 89.8% |
| `@intlayer/next-intl` (compat)    |                  8.0 KB |            148.7 KB |                  0.0% |                  0.0% |
| `next-intlayer` (Intlayer nativo) |                  5.5 KB |            141.3 KB |                  0.0% |                  0.0% |

- Cuando todos los mensajes se cargan en un layout compartido, cerca del 89.8% del contenido traducido enviado al navegador pertenece a otras páginas. Un `pick` por ruta (paso 7) lo elimina, pero tienes que mantener a mano las listas de namespaces.
- El runtime de `next-intl` añade unos 14.7 KB a cada página.

> Si ya usas next-intl, el adaptador de compatibilidad [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-intl.md) conserva `useTranslations`, `getTranslations`, `useFormatter` y `next-intl/navigation`, y sustituye el runtime que hay debajo. Necesita `npx intlayer init` y un plugin en `next.config.ts`. En el benchmark pesa 8.0 KB con un 0% de fuga.

- [Adaptador de compatibilidad `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-intl.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿next-intl funciona con Next.js 16 y proxy.ts?">

Sí. Next.js 16 marca `middleware.ts` como obsoleto en favor de `proxy.ts`. Exporta el middleware creado por `createMiddleware` desde `src/proxy.ts`, como export por defecto o como una función llamada `proxy`, y conserva el mismo `matcher`.

</Question>

<Question title="¿Necesito NextIntlClientProvider?">

Solo para los Client Components que llaman a hooks de next-intl como `useTranslations` o `useFormatter`. Los Server Components leen directamente la configuración de la petición. Si se renderiza desde un Server Component sin la prop `messages`, el provider reenvía todos los mensajes de la petición, así que pásale un `pick` de los namespaces que usas.

</Question>

<Question title="¿Debo usar useTranslations o getTranslations?">

`getTranslations` en Server Components asíncronos, `generateMetadata` y Server Actions. `useTranslations` en Client Components y en Server Components que no son asíncronos.

</Question>

<Question title="¿Cómo cargo solo los mensajes que necesita una página?">

Divide tu JSON en namespaces y pasa a `NextIntlClientProvider` solo los namespaces que usa una ruta, con `pick`. Sin eso, el benchmark encontró que cerca del 89.8% del contenido enviado al navegador pertenece a otras páginas.

</Question>

<Question title="¿next-intl o next-i18next?">

Ambas funcionan con el App Router. next-intl usa mensajes ICU, next-i18next usa el formato y los plugins de i18next. La comparativa [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-i18next_vs_next-intl_vs_intlayer.md) cubre el tamaño del bundle, los tipos y los Server Components.

</Question>

</FAQ>

## Para ir más lejos

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-i18next_vs_next-intl_vs_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-intl_vs_intlayer-next-intl.md)
- [Configurar next-i18next en Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_using_next-i18next.md)
- [Intlayer con Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)
- [Internacionalización y SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/internationalization_and_SEO.md)
- [Suite de benchmarks de i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)
- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)
