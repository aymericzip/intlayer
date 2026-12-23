---
createdAt: 2025-08-23
updatedAt: 2026-12-10
priority: 9
title: "next-intl vs next-i18next vs Intlayer (comparativa 2026)"
description: "next-intl, next-i18next 16 e Intlayer en el App Router de Next.js 16: Server Components, proxy.ts, tamaño del bundle, fuga de contenido y claves tipadas."
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - i18n Next.js
  - Server Components
  - Internacionalización
  - Blog
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer: ¿qué biblioteca de i18n elegir para Next.js en 2026?

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

Las tres bibliotecas traducen una app con el App Router de Next.js 16, Server Components y `proxy.ts` incluidos. Se diferencian en dónde vive el contenido, cuánto de él llega al navegador y cuánto tipado y división tienes que montar tú.

Para una configuración completa, sigue el [tutorial de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_using_next-intl.md) o el [tutorial de next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_using_next-i18next.md).

- [Tutorial de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_using_next-intl.md)
- [Tutorial de next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_using_next-i18next.md)

<TOC/>

## En resumen

- **Ya usas next-i18next o i18next**: quédate con next-i18next. La versión 16 soporta el App Router (`getT()` en Server Components, `useT()` en Client Components, `createProxy()` para `proxy.ts`) junto con todo el ecosistema de plugins de i18next.
- **App nueva con App Router, la opción más documentada**: next-intl. Su `useTranslations` funciona en Client Components y en Server Components no asíncronos, y lee mensajes ICU de forma nativa.
- **Muchas páginas y locales, y te importa lo que descarga cada página**: Intlayer. En el benchmark de Next.js, solo `next-intlayer` y sus dos adaptadores de compatibilidad mantuvieron todas las páginas con un 0% de contenido de otras páginas y un 0% de otros locales sin dividir los mensajes a mano. Con los mensajes cargados en el layout, next-intl y next-i18next enviaron cerca de un 90% de contenido que pertenece a otras páginas.
- **Claves tipadas que no tienes que mantener**: Intlayer genera sus tipos a partir de los archivos de contenido. next-intl (mediante `AppConfig`) e i18next (mediante `CustomTypeOptions`) tipan las claves a partir de una declaración que tú mantienes sincronizada.
- **Traducciones entregadas como JSON ICU por un TMS o una agencia**: next-intl. next-i18next necesita el plugin `i18next-icu`. Intlayer lee ICU con `format: "icu"`, pero sus archivos por componente necesitan tooling antes de que un traductor pueda recibir un único catálogo.

Los límites de Intlayer: necesita un plugin de build, su ecosistema es más pequeño y el contenido repartido entre componentes es más difícil de pasar a un TMS. Sus adaptadores de compatibilidad conservan la API de next-intl o de next-i18next, así que una migración no empieza con una reescritura (consulta las preguntas frecuentes).

## Comparativa de funcionalidades

| Funcionalidad                    | `next-intl`                                             | `next-i18next` 16              | Intlayer (`next-intlayer`)                               |
| :------------------------------- | :------------------------------------------------------ | :----------------------------- | :------------------------------------------------------- |
| Dónde vive el contenido          | Un JSON por locale                                      | Un JSON por locale y namespace | `.content.ts` (o JSON, Markdown) junto a los componentes |
| Server Components                | `useTranslations` (síncrono), `getTranslations` (async) | `getT()` (con await)           | `useIntlayer` (síncrono)                                 |
| Client Components                | `useTranslations`                                       | `useT()`                       | `useIntlayer`, el mismo import que en el servidor        |
| Routing por locale en `proxy.ts` | `createMiddleware(routing)`                             | `createProxy(config)`          | `intlayerProxy`                                          |
| Carga del contenido por página   | Manual: pasar un subconjunto de mensajes por ruta       | Manual: namespaces por página  | Automática, la hace el plugin de build                   |
| Claves tipadas                   | Opcional (`AppConfig`)                                  | Opcional (`CustomTypeOptions`) | Generadas por defecto                                    |
| Traducciones que faltan          | Fallback en runtime                                     | Fallback en runtime            | Avisos en el build, `npx intlayer content test` en la CI |
| Mensajes ICU                     | Nativo                                                  | Plugin `i18next-icu`           | `format: "icu"`                                          |
| Texto enriquecido                | `t.rich`                                                | `<Trans>`                      | JSX, Markdown y HTML en el contenido                     |
| hreflang / sitemap               | Cabecera `Link` alternate, sitemap a mano               | A mano                         | Helper `getMultilingualUrls`                             |
| Traducción con IA                | No integrada                                            | No integrada                   | `intlayer fill` con tu propia API key                    |
| Edición visual                   | Mediante un TMS externo                                 | Mediante un TMS externo        | Editor visual local, CMS opcional                        |
| Ecosistema                       | Grande                                                  | El más grande (i18next)        | Más pequeño                                              |

## Tamaño del bundle y fuga de contenido

El [benchmark de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md) construye la misma app con App Router de 10 páginas y 10 locales con cada biblioteca y mide lo que descarga una página. Versiones de esta ejecución: Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10.

- [Benchmark de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

Cifras clave (gzip):

| Configuración                     | Tamaño de la biblioteca | JS medio por página | Fuga de otros locales | Fuga de otras páginas | Media por componente |
| :-------------------------------- | ----------------------: | ------------------: | --------------------: | --------------------: | -------------------: |
| Base (sin i18n)                   |                       - |            141.0 KB |                  0.0% |                  0.0% |               0.9 KB |
| `next-intl` (estático)            |                 14.7 KB |            153.6 KB |                  4.2% |                 89.8% |              21.8 KB |
| `next-intl` (dinámico)            |                 14.7 KB |            153.6 KB |                  9.7% |                 89.9% |              21.8 KB |
| `@intlayer/next-intl` (compat)    |                  8.0 KB |            148.7 KB |                  0.0% |                  0.0% |               8.1 KB |
| `next-i18next` (estático)         |                 19.7 KB |            218.5 KB |                  0.0% |                 89.8% |              78.5 KB |
| `next-i18next` (dinámico)         |                 19.7 KB |            169.5 KB |                 50.0% |                 89.8% |              26.1 KB |
| `@intlayer/next-i18next` (compat) |                  9.4 KB |            150.7 KB |                  0.0% |                  0.0% |               9.7 KB |
| `next-intlayer` (Intlayer nativo) |                  5.5 KB |            141.3 KB |                  0.0% |                  0.0% |               6.9 KB |

La "fuga de otras páginas" es la parte del contenido traducido de una página que pertenece a otras rutas. La "fuga de otros locales" es la parte escrita en otros idiomas. En una app de 10 páginas y 10 locales, enviarlo todo significa que una visita descarga hasta 100 veces el contenido que muestra.

![Fuga de contenido teórica según la arquitectura](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl y next-i18next**: con los mensajes cargados en el layout, cerca del 90% del contenido que recibe una página pertenece a otras páginas. Limitar el contenido por ruta lo elimina (`pick` antes de `NextIntlClientProvider`, namespaces en next-i18next), pero nada lo impone. Un componente compartido que lee una clave de `common` convierte `common` en una dependencia de todas las rutas.
- **next-i18next con carga dinámica** seguía enviando un 50% de contenido de otros locales en esta ejecución. En el layout, llama a `getResources(i18n, namespaces, languages)` con argumentos explícitos: sin ellos, todos los idiomas se serializan en el HTML.
- **Intlayer** resuelve el contenido por componente en tiempo de build, así que una página lleva su propio contenido en su propio locale y nada más. El precio es el plugin de build (`@intlayer/swc` o `@intlayer/babel`) e `importMode: "dynamic"` en la configuración.

Los resultados en bruto están en el [repositorio del benchmark](https://github.com/intlayer-org/benchmark-i18n).

## Server Components y proxy.ts

Las tres bibliotecas soportan de forma nativa los Server Components del App Router. Se diferencian en la forma de la API:

- **next-intl**: `useTranslations` funciona en Server Components no asíncronos. `getTranslations` cubre los asíncronos y `generateMetadata`.
- **next-i18next 16**: `getT()` de `next-i18next/server` se usa con await en los Server Components, y `useT()` de `next-i18next/client` sirve a los Client Components. Un componente compartido por los dos árboles tiene que elegir uno.
- **Intlayer**: `useIntlayer` es síncrono en el servidor. Desde la 9.4, el mismo import de `next-intlayer` funciona en componentes de servidor y de cliente.

El mismo componente de servidor en cada biblioteca:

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
    label: t({ es: "Contador", en: "Counter", fr: "Compteur" }),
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

Next.js 16 renombró `middleware.ts` a `proxy.ts`. La detección del locale y las redirecciones en cada biblioteca:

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

Los locales y el modo de routing se definen en `intlayer.config.ts`.

  </Tab>
</Tabs>

## Organización del contenido y flujo con un TMS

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

Los catálogos centrales (next-intl, next-i18next) son fáciles de exportar a un TMS como Crowdin, Phrase o Lokalise, y las integraciones ya existen. El coste aparece a medida que crece la app: un archivo compartido por locale, claves que nadie se atreve a borrar y una limitación del contenido por ruta mantenida a mano.

Intlayer coloca cada diccionario junto a su componente, así que el contenido se mueve y se borra con el código. La contrapartida es el TMS: una herramienta que espera un JSON plano por locale necesita un paso de exportación. Intlayer cubre ese flujo por sí mismo con `intlayer fill` (traducción con IA con tu propia key), un editor visual y una CLI que informa de las traducciones que faltan en la CI.

## Popularidad y actividad

[![Star History Chart](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer es un monorepo, así que su número de commits incluye todos los paquetes de frameworks, la CLI y la documentación. Léelo como una señal de actividad, no de calidad.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

Las descargas favorecen a las bibliotecas que salieron primero: cada proyecto que las eligió hace años las sigue instalando en cada ejecución de la CI. Los asistentes de IA también contribuyen, ya que sugieren las bibliotecas que más vieron durante su entrenamiento.

## Conclusión

Las tres bibliotecas cubren el App Router. next-i18next conserva el ecosistema de i18next y los hábitos de equipo que lo acompañan. next-intl sigue siendo la opción más sencilla y bien documentada cuando la app es pequeña o mediana y los catálogos son centrales. Intlayer se encarga por sí mismo de la división por página, los tipos de las claves y la comprobación de traducciones que faltan, a cambio de un plugin de build y un ecosistema más joven.

## Preguntas frecuentes

<FAQ>

<Question title="¿next-intl o i18next para el App Router de Next.js?">

Las dos funcionan. next-intl se diseñó para el App Router: una sola configuración de petición, `useTranslations` en los dos lados y mensajes ICU. i18next, mediante next-i18next 16, aporta un ecosistema de plugins más grande y la misma API que `react-i18next`. Elígelo si tu equipo o tus otras apps ya usan i18next.

</Question>

<Question title="¿next-i18next soporta los Server Components?">

Sí, de forma nativa desde la versión 16. Usa `getT()` de `next-i18next/server` en los Server Components, `useT()` e `I18nProvider` de `next-i18next/client` en los Client Components, y `createProxy()` de `next-i18next/proxy` para el routing. La API del Pages Router se movió a `next-i18next/pages`. Las guías escritas antes de la versión 16 conectan `i18next` y `react-i18next` a mano, algo que ya no hace falta.

</Question>

<Question title="¿Cuál tiene el bundle más pequeño?">

En el benchmark anterior, el runtime de i18n pesaba 5.5 KB con `next-intlayer`, 14.7 KB con next-intl y 19.7 KB con next-i18next (gzip). Las páginas tenían una media de 141.3 KB, 153.6 KB y 169.5 KB en el mejor caso, frente a 141.0 KB sin i18n. Limitar el contenido importa más que el tamaño del runtime: mira las columnas de fuga.

</Question>

<Question title="¿Puedo migrar desde next-intl o next-i18next sin reescribir los componentes?">

En su mayor parte. `@intlayer/next-intl` conserva `useTranslations` y `getTranslations`, y `@intlayer/next-i18next` conserva `getT`, `useT` y `createProxy`. Los dos leen tus mensajes existentes y, en el benchmark, los dos llegaron a un 0% de fuga con un runtime más pequeño que el de la biblioteca original.

- [Adaptador de compatibilidad `@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-intl.md)
- [Adaptador de compatibilidad `@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-i18next.md)

</Question>

<Question title="¿Qué bibliotecas soportan el proxy.ts de Next.js 16?">

Las tres. El `createMiddleware` de next-intl se exporta tal cual desde `proxy.ts`. next-i18next 16 ofrece `createProxy` y mantiene `createMiddleware` para Next.js 15 y versiones anteriores. Intlayer exporta `intlayerProxy`.

</Question>

</FAQ>

## Para ir más lejos

<iframe title="Todo sobre i18n: la guía completa de la internacionalización web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [Resumen del benchmark de i18n, todos los frameworks](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)
- [Configurar Intlayer en Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18next_vs_intlayer.md)
- [Cómo elegir una biblioteca de i18n para React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_react_i18n_library.md)
- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)
