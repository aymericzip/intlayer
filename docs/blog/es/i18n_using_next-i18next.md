---
createdAt: 2025-11-01
updatedAt: 2026-12-10
priority: 9
title: "next-i18next con el App Router de Next.js 16: guía de configuración"
description: "Configura next-i18next v16 en una app Next.js 16 con App Router: proxy.ts, getT en Server Components, useT en Client Components, namespaces y metadatos SEO."
keywords:
  - next-i18next
  - next-i18next app router
  - i18next
  - i18next nextjs
  - i18n nextjs
  - Internacionalización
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

# Cómo configurar next-i18next con el App Router de Next.js 16

## Tabla de contenidos

<TOC/>

## ¿Qué es next-i18next?

[next-i18next](https://github.com/i18next/next-i18next) es una capa fina sobre `i18next` y `react-i18next` que se encarga de la integración con Next.js: la detección del locale en el proxy, la separación entre servidor y cliente, y el envío al navegador de las traducciones cargadas.

Desde la versión 16 soporta el App Router. Los Server Components llaman a `await getT()`, los Client Components llaman a `useT()` y `createProxy()` detecta el idioma en `proxy.ts`. La API del Pages Router (`appWithTranslation`, `serverSideTranslations`) sigue existiendo en `next-i18next/pages`.

Funciona con los React Server Components: cualquier Server Component, layout o `generateMetadata` puede hacer `await getT("namespace")` directamente, sin pasar `t` hacia abajo como prop.

¿Todavía estás eligiendo biblioteca? Lee [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-i18next_vs_next-intl_vs_intlayer.md), o la [guía de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_using_next-intl.md).

## Configurar next-i18next en el App Router de Next.js

La guía usa next-i18next 16 con Next.js 16 y el locale en la URL (`/en/about`, `/fr/about`). Esta es la estructura a la que llegas:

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
<Step number={1} title="Instalar next-i18next, i18next y react-i18next">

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
<Step number={2} title="Crear los archivos de traducción por namespace">

Cada locale tiene un archivo JSON por namespace. Una página carga solo los namespaces que usa.

<Tabs group="locale">
 <Tab value='en' label='Inglés'>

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
 <Tab value='fr' label='Francés'>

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

> Los archivos en `public/locales/` también funcionan, pero solo en un servidor Node normal. En Vercel u otras plataformas serverless, `public/` no está en el sistema de archivos en runtime, así que mantén los archivos dentro de la app y cárgalos con `resourceLoader` (paso siguiente).

</Step>
<Step number={3} title="Configurar next-i18next">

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

Importa el tipo desde `next-i18next/proxy` para que la configuración se pueda cargar sin problemas en el proxy. Define `hideDefaultLocale: true` si el idioma por defecto no debe llevar prefijo (`/about` en lugar de `/en/about`).

</Step>
<Step number={4} title="Detectar el locale en proxy.ts (middleware de Next.js 16)">

Next.js 16 sustituye `middleware.ts` por `proxy.ts`:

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

El proxy lee el idioma de la cookie, después de la cabecera `Accept-Language` y, por último, de `fallbackLng`, y redirige `/about` a `/en/about`. En Next.js 15 o anterior, usa `createMiddleware` de `next-i18next/middleware` en `middleware.ts`.

</Step>
<Step number={5} title="Cargar las traducciones en el layout raíz">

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

`generateI18nStaticParams()` prerenderiza una versión de cada página por idioma. `getResources()` serializa las traducciones que necesitan los Client Components. Sin el segundo y el tercer argumento, envía en el HTML todos los namespaces de todos los idiomas soportados, así que indica los namespaces que usan tus Client Components y el idioma actual más el de fallback.

</Step>
<Step number={6} title="Usar las traducciones en Server Components con getT">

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

En Next.js 16.3 y posteriores, `getT()` lee el idioma del segmento `[lng]` sin volver dinámica la ruta, así que el prerenderizado estático sigue funcionando. Los Route Handlers y las Server Actions no tienen segmento de ruta: pasa tú mismo el idioma con `getT("home", { lng })`.

Para usar `<Trans>` en un Server Component, impórtalo desde `react-i18next/TransWithoutContext` y pásale tanto `t` como `i18n`.

</Step>
<Step number={7} title="Usar las traducciones en Client Components con useT">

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

`useT` funciona porque el layout raíz envuelve la app en `I18nProvider`. El `<Trans>` para Client Components se exporta desde `next-i18next/client`.

</Step>
<Step number={8} title="Tipar tus claves de traducción">

Apunta `i18next` a tus archivos en inglés. TypeScript comprueba entonces cada clave que se pasa a `t()`, en el servidor y en el cliente.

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

Con esto, `t("counter.increment")` compila y `t("counter.incremnt")` falla. TypeScript no comprueba que el archivo en francés tenga las mismas claves.

</Step>
<Step number={9} title="Cambiar de idioma" isOptional={true}>

Con el locale en la URL, cambiar de idioma significa navegar a la misma ruta con otro prefijo:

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
    <nav aria-label="Selector de idioma">
      {supportedLngs.map((locale) => (
        <button key={locale} type="button" onClick={() => switchLocale(locale)}>
          {locale}
        </button>
      ))}
    </nav>
  );
}
```

El proxy guarda el nuevo idioma en una cookie para la próxima visita. Sin el locale en la URL (`localeInPath: false`), usa en su lugar el hook `useChangeLanguage()` de `next-i18next/client`.

</Step>
<Step number={10} title="Traducir los metadatos y añadir hreflang" isOptional={true}>

`getT` también funciona en `generateMetadata`. Añade `alternates.languages` para que Next.js genere los enlaces `hreflang`:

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
<Step number={11} title="Listar todos los locales en el sitemap" isOptional={true}>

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

Por eso el matcher del proxy de arriba excluye `sitemap.xml` y `robots.txt`: si no, se redirigirían a `/en/sitemap.xml`. En `robots.txt`, bloquea las rutas privadas bajo todos los prefijos (`/dashboard`, `/en/dashboard`, `/fr/dashboard`). La [guía de i18n y SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/internationalization_and_SEO.md) cubre el resto.

</Step>
</Steps>

### Pages Router

Los proyectos con Pages Router conservan la API v15 de `next-i18next/pages`: `appWithTranslation` en `_app` y `serverSideTranslations` en `getStaticProps`. Los dos routers pueden convivir en la misma app durante una migración; la configuración se describe en el [README de next-i18next](https://github.com/i18next/next-i18next).

## Qué dice el benchmark sobre next-i18next

El [benchmark de i18n en Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md) construye la misma app Next.js de 10 páginas y 10 locales con cada biblioteca y mide lo que llega al navegador. `next-i18next` se probó en la versión 16.3.0.

<I18nBenchmark framework="nextjs" packages="next-i18next,@intlayer/next-i18next,next-intlayer" vertical/>

| Configuración (gzip)              | Tamaño de la biblioteca | JS medio por página | Fuga de otros locales | Fuga de otras páginas |
| :-------------------------------- | ----------------------: | ------------------: | --------------------: | --------------------: |
| Base (sin i18n)                   |                       - |            141.0 KB |                  0.0% |                  0.0% |
| `next-i18next`                    |                 19.7 KB |            169.5 KB |                 50.0% |                 89.8% |
| `@intlayer/next-i18next` (compat) |                  9.4 KB |            150.7 KB |                  0.0% |                  0.0% |
| `next-intlayer` (Intlayer nativo) |                  5.5 KB |            141.3 KB |                  0.0% |                  0.0% |

Qué conclusiones sacar:

- Cuando todos los namespaces se cargan en la raíz, el 89.8% del contenido traducido que recibe una página pertenece a otras páginas. Llama a `getT("namespace")` en cada página y pasa a `getResources()` solo los namespaces que usan tus Client Components.
- Para mantener los demás locales fuera del HTML, pasa a `getResources()` el idioma actual y el de fallback, como en el paso 5.
- El provider y el hook pesan unos 19.7 KB gzip en cada página, sea cual sea el contenido.

## ¿Ya usas next-i18next?

El adaptador [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-i18next.md) sustituye el runtime mediante un plugin en `next.config.ts` y deja tus imports y componentes de next-i18next tal como están. Es la fila "compat" de la tabla anterior. Para código i18next puro existe [`@intlayer/i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/i18next.md). La [guía de migración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-i18next_to_intlayer.md) explica el cambio paso a paso.

## Preguntas frecuentes

<FAQ>

<Question title="¿next-i18next soporta el App Router de Next.js?">

Sí, desde la versión 16. Ofrece `getT()` para Server Components, `useT()` para Client Components y `createProxy()` para detectar el locale. La API del Pages Router se movió a `next-i18next/pages`.

</Question>

<Question title="¿Cómo uso next-i18next en Server Components?">

Llama a `const { t } = await getT("namespace")` en cualquier Server Component, layout o `generateMetadata`. Antes, llama una vez a `initServerI18next(config)` en el layout raíz. En Route Handlers y Server Actions, pasa el idioma con `getT("namespace", { lng })`.

</Question>

<Question title="¿Cómo cargo solo los namespaces que necesita una página?">

En el servidor, `getT("home")` carga el namespace `home` para esa página. Para el cliente, pasa la lista de namespaces e idiomas a `getResources(i18n, namespaces, languages)`; si no, los serializa todos.

</Question>

<Question title="¿Debo usar next-i18next o next-intl?">

Ambas soportan el App Router y los Server Components. next-intl lee mensajes ICU. next-i18next conserva el ecosistema de i18next: sus plugins, sus backends y las claves de plural `_one` / `_other`. La [comparativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-i18next_vs_next-intl_vs_intlayer.md) repasa el tamaño del bundle, los tipos y el routing.

</Question>

<Question title="¿Sigo necesitando middleware.ts?">

En Next.js 16, usa `proxy.ts` con `createProxy`. `createMiddleware` de `next-i18next/middleware` se mantiene para Next.js 15 y versiones anteriores.

</Question>

</FAQ>

## Para ir más lejos

- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-i18next_vs_next-intl_vs_intlayer.md)
- [Configurar next-intl en Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_using_next-intl.md)
- [Configurar Intlayer en Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)
- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18next_vs_intlayer-i18next.md)
- [Benchmark de i18n en Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md)
- [Internacionalización y SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/internationalization_and_SEO.md)
- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

<Sponsor startDate="2026-08-24" endDate="2027-08-24">

Una vez que tienes namespaces como common.json y about.json tipados mediante la module augmentation de i18next, en la práctica has definido un esquema de contenido. La siguiente pregunta es dónde vive ese esquema y quién lo edita. Sanity lo trata como algo de primer nivel: modelas campos, referencias y validaciones en código, y los editores trabajan con ese mismo modelo en Sanity Studio en lugar de editar a mano un JSON por locale.

El contenido vive en el Content Lake como JSON estructurado, consultable con GROQ y servido por API, con el locale como un campo en lugar de una carpeta. En una configuración con el App Router de Next.js, puedes obtener un namespace en el servidor, pasarlo a tu provider de i18n tal como espera este patrón y dejar que la misma fuente alimente apps, emails y agentes. A medida que crecen los locales y las superficies, el esquema sigue siendo el contrato y la capa de entrega sigue siendo i18next.

</Sponsor>
