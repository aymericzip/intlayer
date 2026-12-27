---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl en Next.js 16: guía de configuración del App Router"
description: "Configura next-intl en Next.js 16 con next/root-params y proxy.ts, mira qué cambia en Next.js 14 y 15, y automatiza las traducciones con Intlayer."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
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

Desde Next.js 16.3, next-intl lee el locale de `next/root-params`. Tus páginas siguen siendo estáticas sin `setRequestLocale`. La primera parte lo configura, la segunda deja que Intlayer extraiga y traduzca el contenido de la misma app.

## Tabla de contenidos

<TOC/>

## Qué cambia según tu versión de Next.js

| Next.js     | Archivo de routing | Cómo lee next-intl el locale               | Para mantener páginas estáticas                                      |
| :---------- | :----------------- | :----------------------------------------- | :------------------------------------------------------------------- |
| 16.3+       | `proxy.ts`         | `next/root-params`                         | `generateStaticParams` en el layout raíz                             |
| 16.0 a 16.2 | `proxy.ts`         | `next/root-params`, tras un flag           | `generateStaticParams` en el layout raíz                             |
| 15.5        | `middleware.ts`    | `next/root-params`, tras un flag           | `generateStaticParams` en el layout raíz                             |
| Hasta 15.4  | `middleware.ts`    | `requestLocale`, enviado por el middleware | `generateStaticParams`, y `setRequestLocale` en cada layout y página |

El flag es `experimental: { rootParams: true }` en `next.config.ts`. `requestLocale` y `setRequestLocale` siguen funcionando en versiones recientes, pero next-intl ya los considera legacy.

## Parte 1: configurar next-intl

Si un agente de código escribe la configuración, dale este prompt y usa los pasos de abajo para revisar el resultado:

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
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

Después registra su plugin. Encuentra `src/i18n/request.ts` por sí solo.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Declarar los locales y proxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

El proxy toma el locale de la URL, después de la cookie `NEXT_LOCALE` y después del idioma del navegador.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="Cargar los mensajes con getRequestConfig">

Crea un archivo JSON por locale. El primer nivel de claves es el namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

La request config los carga. Es el archivo que depende de tu versión de Next.js.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 y posteriores'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` toma su nombre de la carpeta `[locale]`. Antes de la 16.3, activa el flag `rootParams` o el build falla en este import.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 y anteriores'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

Llama a `setRequestLocale(locale)` en cada layout y página, antes de cualquier otra función de next-intl. Una página que lo olvida se renderiza en cada petición.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="Mover tus rutas a app/[locale]">

`[locale]/layout.tsx` tiene que ser el layout raíz, el que renderiza `<html>`. Si no, `locale` no es un root param.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider` envía todos los mensajes al navegador, incluidos los de otras páginas. En una app grande, pásale una prop `messages` solo con los namespaces que necesita la página.

</Step>
<Step number={5} title="Leer tus mensajes: useTranslations vs getTranslations">

| Dónde                                                 | API                                                     |
| :---------------------------------------------------- | :------------------------------------------------------ |
| Server Components async, `generateMetadata`           | `await getTranslations("about")`                        |
| Client Components, Server Components que no son async | `useTranslations("about")`                              |
| Server Actions, Route Handlers                        | `await getTranslations({ locale, namespace: "about" })` |

Los root params no existen en Server Actions ni en Route Handlers, así que pasa ahí el locale tú mismo.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

Ejecuta `next build` para comprobar el resultado. Cada página debe aparecer una vez por locale con un `●`. Un `ƒ` significa que se renderiza en cada petición.

Para `hreflang`, el sitemap y `robots.txt`, consulta [Internacionalización y SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/internationalization_and_SEO.md).

- [Internacionalización y SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/internationalization_and_SEO.md)

## Parte 2: automatizar el contenido con Intlayer

next-intl muestra tus mensajes. Tú sigues escribiendo las claves, moviendo los strings a JSON y traduciendo cada archivo. Intlayer puede encargarse de ese trabajo sin reemplazar tus llamadas a `useTranslations`.

<Steps>
<Step number={1} title="Ejecutar intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

Detecta next-intl y cambia cuatro cosas:

| Qué                  | Cambio                                                                                             |
| :------------------- | :------------------------------------------------------------------------------------------------- |
| Paquetes             | Añade `intlayer`, `next-intlayer` y `@intlayer/next-intl`, y mueve `next-intl` a `devDependencies` |
| `next.config.ts`     | Importa el plugin desde `@intlayer/next-intl/plugin`                                               |
| `intlayer.config.ts` | Archivo nuevo, con tus locales y la ruta de tus mensajes JSON                                      |
| Tipos, `.gitignore`  | Añade la carpeta generada `.intlayer`                                                              |

Tus componentes, rutas y archivos JSON se quedan como están.

</Step>
<Step number={2} title="Comprobar el routing">

El [adaptador `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-intl.md) responde a los imports de `next-intl` de tu código. Dos puntos que comprobar después de `init`:

- En `intlayer.config.ts`, pon `routing.enableProxy` en `true`. Tu `proxy.ts` ahora pasa por Intlayer y no hace nada mientras valga `false`.
- El adaptador todavía no lee `next/root-params`. Llama a `setRequestLocale` en tus layouts y páginas para mantenerlos estáticos, como en Next.js 15.4.

- [Adaptador `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-intl.md)

</Step>
<Step number={3} title="Extraer el texto hardcodeado">

Escribe tu componente con texto normal y ejecuta:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

El texto pasa a un archivo de contenido y el componente lo lee desde ahí:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

Por defecto, el texto va a un archivo `.content.ts` junto al componente. Para guardarlo todo en tus JSON de next-intl, añade una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md):

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [Reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md)

</Step>
<Step number={4} title="O dejar que lo haga el compilador">

El [compilador de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) extrae el texto mientras Next.js hace el build y no toca tus componentes. Instala `@intlayer/babel` y actívalo:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| Quieres                                           | Usa                |
| :------------------------------------------------ | :----------------- |
| Revisar cada cambio o limpiar una app existente   | `intlayer extract` |
| Escribir texto normal y no gestionar nunca claves | Compilador         |

- [Compilador de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)

</Step>
<Step number={5} title="Traducir lo que falta">

```bash
npx intlayer fill
```

`fill` traduce los locales que faltan con el proveedor de IA y la clave definidos en `intlayer.config.ts`, y conserva tus traducciones. Ejecútalo antes de un build de producción: un archivo de contenido nuevo solo tiene tu locale por defecto, y TypeScript lo rechaza hasta que estén los demás. `npx intlayer test` lista lo que falta, por ejemplo en tu CI.

- [Comando `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md)
- [Comando `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/test.md)

</Step>
<Step number={6} title="Configurar tu editor y tu agente">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

La [extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md) entiende `useTranslations` y `getTranslations`. Pasa el cursor sobre una clave para leer sus traducciones, haz clic para abrir el mensaje y extrae un texto desde la sugerencia al final de su línea.

Las [skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md) y el [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md) dan a tu agente de código la documentación y los comandos de Intlayer, así que puedes pedirle "extrae y traduce la página de precios".

- [Extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)
- [Skills para agentes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)
- [Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)

</Step>
</Steps>

El [template de next-intl](https://github.com/aymericzip/next-intl-template) es una app completa que funciona con el adaptador.

## Tamaño del bundle: next-intl y el adaptador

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

En la configuración con `next-intl`, todos los mensajes se cargan en un layout compartido. Por eso el 89.8% del texto enviado a una página pertenece a otras páginas.

## Preguntas frecuentes

<FAQ>

<Question title="¿Sigo necesitando setRequestLocale con next-intl?">

Desde Next.js 16.3 no, si `src/i18n/request.ts` lee el locale de `next/root-params`. De la 15.5 a la 16.2, activa primero `experimental.rootParams`. En versiones anteriores, llámalo en cada layout y página que quieras estáticos.

</Question>

<Question title="¿next-intl funciona con Next.js 16 y proxy.ts?">

Sí. Next.js 16 renombra `middleware.ts` a `proxy.ts`. El contenido del archivo no cambia.

</Question>

<Question title="¿Necesito NextIntlClientProvider?">

Solo para los Client Components que llaman a hooks de next-intl. Los Server Components leen directamente la request config.

</Question>

<Question title="¿Tengo que reescribir mi código de next-intl para usar Intlayer?">

No. `@intlayer/next-intl` tiene la misma API, así que tus llamadas a `useTranslations` y `getTranslations` se quedan. Puedes pasar a `useIntlayer` componente a componente, o nunca.

</Question>

<Question title="¿next-intl o next-i18next?">

Ambos funcionan con el App Router. next-intl usa mensajes ICU, next-i18next usa el formato y los plugins de i18next. Consulta [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## Para ir más lejos

- [Migrar de next-intl a Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer con Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)
- [Referencia de `intlayer init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md)
- [Suite de benchmarks de i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)
