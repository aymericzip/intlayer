---
createdAt: 2026-12-03
updatedAt: 2026-12-22
priority: 8
title: "Optimización de carga - Mostrar traducciones dinámicas sin esperas"
description: "Descubre cómo Intlayer carga diccionarios dinámicos por adelantado para mostrar el texto al cargar, navegar y cambiar de locale, sin fallback de carga."
keywords:
  - Optimización de carga
  - Diccionarios dinámicos
  - Suspense
  - Hidratación
  - Precarga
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
    changes: "Las páginas de Svelte, Lit, vanilla y Solid esperan a sus diccionarios antes de hidratarse; las colecciones y variantes se precargan"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Añadida la precarga de chunks anunciada por el servidor para TanStack Start, React Router, Nuxt y SolidStart"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Documento inicial: agrupación de chunks, precarga anticipada, espera en navegación y transferencia del servidor al cliente en Next.js"
author: aymericzip
---

# Optimización de carga: mostrar traducciones dinámicas sin esperas

La [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md) decide **qué** descargan los usuarios: solo el contenido de la página actual, en la locale actual. La optimización de carga decide **cuándo** llega ese contenido para que la página nunca tenga que esperarlo.

- [Optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md)

**No tienes que configurar nada.** Todo lo descrito aquí se aplica automáticamente en los builds de producción. Conservas la misma llamada a `useIntlayer`, desde el mismo import, sin enumerar los diccionarios que necesita cada página.

## Índice

<TOC />

## Por qué importa la carga en modo dinámico

Con `importMode: 'static'` (por defecto), el contenido del componente se integra en su chunk JavaScript. El texto ya está disponible al renderizarlo.

Con `importMode: 'dynamic'`, cada diccionario se divide en un pequeño chunk JSON por locale. Quien lee tu sitio en inglés nunca descarga el contenido francés. A cambio, el chunk debe descargarse antes de que el componente pueda mostrar su texto.

Sin optimización, esa descarga solo empieza al renderizar el componente. La página pasa por estos pasos:

<Steps spacing="sm">
<Step number={1}>

Se descarga y ejecuta el JavaScript de la ruta.

</Step>
<Step number={2}>

El componente se renderiza y solicita su diccionario.

</Step>
<Step number={3}>

El diccionario aún no está disponible: el componente se suspende y muestra un fallback de carga (o nada).

</Step>
<Step number={4}>

Llega el diccionario y el componente vuelve a renderizarse, ahora con su texto.

</Step>
</Steps>

El paso 3 es visible para los usuarios. Con React 19 cuesta al menos **300 ms**: al mostrar un fallback de Suspense, React retrasa la aparición del contenido 300 ms para evitar parpadeos, aunque el diccionario llegue 10 ms después.

Esta espera puede aparecer en tres momentos:

| Momento                               | Sin optimización de carga                                                                                                                                                   |
| :------------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Carga inicial (SSR + hidratación)** | El servidor ya renderizó el texto en el HTML, pero el navegador solo descubre los diccionarios cuando se ejecuta su JavaScript, y luego los espera antes de poder hidratar. |
| **Navegación del cliente**            | Al pulsar un enlace, la nueva página se renderiza antes de que lleguen sus diccionarios y muestra un fallback.                                                              |
| **Cambio de locale**                  | Los diccionarios de la nueva locale deben descargarse antes de cambiar el texto.                                                                                            |

La optimización de carga elimina las dos primeras esperas y reduce la tercera al mínimo.

## Qué hace Intlayer

En cualquier framework, Intlayer aplica tres ideas:

1. **Iniciar la descarga pronto**, en cuanto carga el código que necesita un diccionario, sin esperar al renderizado.
2. **Esperar al contenido antes de mostrar una página**, para que siempre se renderice con su texto.
3. **Aprovechar lo que sabe el servidor**: renderizó la página, así que puede enviar los diccionarios que leyó (Next.js) o indicar al navegador cuáles descargar de inmediato (frameworks de servidor de Vite).

Todo parte de los archivos que Intlayer genera por diccionario dinámico: un JSON por locale y un archivo de entrada que asigna cada locale a su loader.

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

Durante el build, la llamada a `useIntlayer` se reescribe para leer esa entrada:

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

Después, el framework decide cuándo llamar a los loaders y mostrar la página. Aquí difieren los enfoques.

<Tabs>
 <Tab label="Vite" value="vite">

### Vite (aplicaciones de una sola página)

Se aplica a aplicaciones React, Vue, Svelte, Solid, Preact, Lit y vanilla creadas con Vite.

**1. Una petición por sección de página.** En el build, Intlayer agrupa los diccionarios de cada página cargada bajo demanda en un único chunk por locale. Un diccionario compartido por varias páginas va al chunk principal o a uno compartido solo entre ellas. Ninguna página descarga contenido de otra.

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. La descarga empieza al cargar el código de la página.** Cada entrada de diccionario empieza a cargar la locale del visitante en cuanto se evalúa:

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. El router espera al contenido.** Intlayer envuelve las llamadas `import()` de tu aplicación: cargar una página también carga sus diccionarios y solo se resuelve cuando están en memoria:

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

Los chunks de diccionario se solicitan junto con el código de la página. Esta se renderiza cuando ambos están listos, sin fallback. Si el router precarga páginas al pasar el cursor, también precarga los diccionarios.

**4. La primera página se precarga desde el HTML.** Intlayer añade a `index.html` un pequeño script que detecta la locale del visitante y precarga los diccionarios iniciales en paralelo con el JavaScript principal:

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

**5. Svelte, Lit, vanilla y Solid esperan antes del primer renderizado.** React, Preact y Vue mantienen en pantalla el texto del servidor mientras se carga un diccionario. Los demás frameworks lo borrarían, así que tu archivo principal espera a los diccionarios de la primera página, que el HTML ya ha solicitado:

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

Esta espera usa un `await` de nivel superior, compatible con el `build.target` predeterminado de Vite. Con un target más antiguo (`es2020`, por ejemplo), la página se renderiza de inmediato y su texto aparece cuando llegan los diccionarios.

**6. Las colecciones y variantes también se precargan.** Cada entrada tiene su propio chunk. En las aplicaciones Svelte, Lit, vanilla y Solid, Intlayer precarga las entradas que nombra tu código, como `useIntlayer("hero", { variant: "promo" })`. Cuando el selector solo se conoce en tiempo de ejecución, como `() => ({ variant })`, precarga:

- la variante `default`, si existe;
- si no, todas las variantes, hasta cinco;
- nada para un elemento de colección, para que un solo elemento nunca descargue la colección completa.

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

TanStack Start se basa en Vite y recibe las mismas optimizaciones de la pestaña **Vite**: agrupación, descarga junto al código y llamadas `import()` que esperan a los diccionarios.

TanStack Router divide cada ruta en su propio chunk y lo carga con `import()`. Intlayer envuelve ese `import()` para que la ruta solo se resuelva cuando sus diccionarios estén cargados:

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

**Navegación del cliente.** Con `defaultPreload: "intent"`, pasar el cursor por un enlace precarga el código de la ruta y sus diccionarios. El clic muestra la página inmediatamente.

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**Carga inicial.** El servidor renderiza la página con su texto y anuncia en el `<head>` los chunks de diccionario que leyó la página, en la locale del visitante:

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

El navegador los descarga en paralelo con el código de la ruta en lugar de descubrirlos cuando ese código se ejecuta. Cuando la hidratación lee los diccionarios, ya están ahí: sin ida y vuelta adicional, sin fallback. Esto no añade JavaScript al bundle del navegador; solo el HTML incluye una etiqueta por chunk.

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router, Nuxt, SolidStart

Estos frameworks se basan en Vite, así que reciben las mismas optimizaciones de build que la pestaña **Vite**: agrupación y una descarga que empieza en cuanto carga el código de la página.

**Carga inicial.** Como en TanStack Start, el servidor anuncia los chunks de diccionario que leyó la página, en la locale del visitante, a través del head propio del framework:

| Framework        | Canal                                                      |
| :--------------- | :--------------------------------------------------------- |
| **React Router** | `preloadModule` de React 19, elevado al `<head>`           |
| **Nuxt**         | El gestor de head de Nuxt, con tu `cdnURL` o `app.baseURL` |
| **SolidStart**   | Los assets de servidor de Solid, inyectados en el `<head>` |

El navegador descarga los chunks junto con el JavaScript de la página, así que la hidratación no los espera.

**Navegación del cliente.** Nuxt y SolidStart cargan cada página con un `import()` que Intlayer envuelve, así que la página se renderiza cuando sus diccionarios ya están disponibles. React Router carga los módulos de ruta desde su propio runtime: los diccionarios se solicitan cuando se ejecuta el módulo de ruta, lo que añade una ida y vuelta a la navegación. Mientras tanto, React Router mantiene la página anterior en pantalla, así que no se muestra ningún fallback.

> Astro compila el servidor antes que el cliente, así que el servidor no puede conocer los nombres de los chunks del cliente: sus páginas se hidratan como antes, descargando los diccionarios cuando se ejecuta el código de la isla. SvelteKit aún no tiene anuncio del lado del servidor, pero sus páginas esperan a sus diccionarios antes de hidratarse: cuesta un viaje de ida y vuelta más, y el texto sigue en pantalla.

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` lo configura todo. No necesitas añadir nada a tus componentes ni layouts.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. Navegación del cliente.** Solo en el bundle del navegador, Intlayer hace que cada entrada de diccionario espere a la locale actual antes de terminar de cargar:

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js espera a los módulos de la siguiente página antes de mostrarla, también en las precargas. La página se renderiza con su texto, sin fallback. Con la precarga de `<Link>`, los diccionarios se descargan antes del clic.

**2. Carga inicial (transferencia del servidor al cliente).** El servidor lee los diccionarios de tus componentes cliente para generar el HTML. Intlayer los envía dentro del flujo HTML para que el navegador no vuelva a descargarlos:

1. Durante el renderizado del servidor, Intlayer registra cada diccionario dinámico leído por un componente cliente en la locale actual.
2. Los escribe en un pequeño script inline, antes del marcado que los usa.
3. En el navegador, los componentes leen su contenido desde ese script. La hidratación empieza sin peticiones de diccionarios.

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

El script solo contiene lo que la página realmente leyó, en la locale actual. Se excluyen los diccionarios leídos por componentes del servidor: su texto ya está en el HTML. Ahorras peticiones, no bytes.

> En Next.js 14 y 15, estas optimizaciones necesitan webpack. Turbopack admite las reglas exclusivas del navegador que usa Intlayer a partir de Next.js 16.

 </Tab>
</Tabs>

## Compatibilidad por framework

| Framework                                                  | Agrupación | Descarga anticipada | Navegación sin fallback | Carga inicial sin espera  |
| :--------------------------------------------------------- | :--------: | :-----------------: | :---------------------: | :-----------------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, vanilla) |     ✅     |         ✅          |           ✅            |            ➖             |
| **TanStack Start**                                         |     ✅     |         ✅          |           ✅            |  ✅ (precarga de chunks)  |
| **React Router**                                           |     ✅     |         ✅          |  ✅ (+1 ida y vuelta)   |  ✅ (precarga de chunks)  |
| **Nuxt**                                                   |     ✅     |         ✅          |           ✅            |  ✅ (precarga de chunks)  |
| **SolidStart**                                             |     ✅     |         ✅          |           ✅            |  ✅ (precarga de chunks)  |
| **Astro**                                                  |     ✅     |         ✅          |           ➖            |            ❌             |
| **Next.js 16** (Turbopack y webpack)                       |     ➖     |         ✅          |           ✅            | ✅ (contenido en el HTML) |
| **Next.js 14 y 15** (webpack)                              |     ➖     |         ✅          |           ✅            | ✅ (contenido en el HTML) |
| **Next.js 14 y 15** (Turbopack)                            |     ➖     |         ❌          |           ❌            |            ❌             |

- ➖: no aplicable. Las SPA de Vite no tienen renderizado del servidor, los sitios Astro navegan entre páginas completas y Next.js agrupa sus propios chunks.
- SvelteKit recibe las optimizaciones de build de la pestaña **Vite**, y sus páginas se hidratan cuando sus diccionarios están en memoria. El tiempo que tarda aún no se ha medido.
- **Precarga de chunks**: el servidor anuncia los chunks de diccionario de la página, que el navegador descarga con el JavaScript de la página. **Contenido en el HTML**: el servidor envía el propio contenido, así que el navegador no hace ninguna petición.

## Resultados medidos

Mediciones en builds de producción con 50 ms de latencia de red:

| Escenario                             | Antes                                   | Después                   |
| :------------------------------------ | :-------------------------------------- | :------------------------ |
| Next.js 16, navegación del cliente    | 307 ms, con fallback                    | 4 a 10 ms, sin fallback   |
| Next.js 16, hidratación de página SSR | ~345 ms, con peticiones de diccionarios | ~262 ms, sin peticiones   |
| SPA de Vite, navegación del cliente   | 361 ms, con fallback                    | 58 ms, sin fallback       |
| TanStack Start, hidratación           | 210 ms                                  | 168 ms (estático: 170 ms) |
| React Router, hidratación             | 181 ms                                  | 137 ms (estático: 135 ms) |
| Nuxt, hidratación                     | 241 ms                                  | 185 ms (estático: 184 ms) |
| SolidStart, hidratación               | 192 ms                                  | 133 ms (estático: 128 ms) |

La hidratación de los frameworks de servidor de Vite se midió sobre HTTP/2. El coste en ejecución es de unos **100 a 170 bytes** de JavaScript por página en modo dinámico y **ninguno** en modo estático. Las precargas de chunks de los frameworks de servidor de Vite no añaden nada de JavaScript, solo una etiqueta `<link>` por chunk en el HTML.

## Cambio de locale

Cuando un visitante cambia de locale, Intlayer descarga los diccionarios de la nueva locale para la página actual, con una petición por sección, y actualiza el texto.

Intlayer no precarga otras locales por adelantado. La mayoría de los visitantes nunca cambia de idioma. Precargarlas todas anularía la principal ventaja del modo dinámico: descargar solo la locale del visitante.

En Next.js, el contenido transferido por el servidor para la locale anterior permanece en el HTML, pero nunca se muestra tras el cambio. Cada diccionario transferido se guarda por su clave **y** locale (`about-page.fr`, `about-page.es`), así que un componente en español solo lee contenido español.

## Buenas prácticas

- **Agrupa el contenido por sección, no por componente pequeño.** Un diccionario por sección (header, tabla de precios, FAQ) reduce peticiones y crea chunks útiles. Varios archivos `.content` pueden compartir clave: Intlayer los fusiona.
- **Mantén estático el contenido pequeño y omnipresente.** Una barra de navegación o un footer común gana poco con el modo dinámico. Usa `importMode: 'static'` para ellos y `'dynamic'` para contenido largo y aplicaciones con muchas locales.
- **Deja que el router precargue.** Precargar al pasar el cursor o al hacerse visible una página también descarga sus diccionarios y permite mostrarla al hacer clic.
- **Revisa la pestaña de red.** En producción, los chunks de diccionario deben descargarse junto con el JavaScript durante la navegación. Una página Next.js renderizada por el servidor debe hidratarse sin solicitar diccionarios, y una página TanStack Start, React Router, Nuxt o SolidStart debe listar sus chunks de diccionario como `<link rel="modulepreload">` en su HTML.
- **Sirve sobre HTTP/2.** Con HTTP/1.1, los navegadores abren seis conexiones por host. Una página que ya precarga seis scripts (algo frecuente en Nuxt) retrasa la séptima petición, sea cual sea, una ida y vuelta.

## FAQ

<FAQ>

<Question title="¿Debo cambiar mi código o configuración?">

No. Sigue llamando a `useIntlayer` desde el mismo package. En Next.js basta con envolver la configuración con `withIntlayer` para instalar todo lo descrito aquí.

</Question>
<Question title="¿Se aplica en desarrollo?">

No. Estas optimizaciones se ejecutan en builds de producción. En desarrollo, los diccionarios se cargan bajo demanda para mantener rápidos los rebuilds.

</Question>
<Question title="¿La transferencia del servidor al cliente aumenta el tamaño del HTML?">

Un poco, pero equivale al contenido que el navegador habría descargado igualmente. Solo se incluyen los diccionarios dinámicos leídos por componentes cliente durante el renderizado del servidor, en la locale actual. Los de componentes del servidor de Next.js se excluyen: su texto ya está en el HTML.

</Question>
<Question title="¿Por qué mi página Nuxt o TanStack Start sigue solicitando sus diccionarios en la carga inicial?">

Porque el servidor los anuncia en lugar de enviar su contenido: el navegador los descarga, pero al mismo tiempo que el JavaScript de la página, así que la hidratación no los espera. Enviar el contenido en el HTML (como en Next.js) requeriría que el servidor tuviera exactamente el chunk que lee el navegador, mientras que los builds de servidor de Vite leen el diccionario completo.

</Question>
<Question title="¿Es lo mismo que `getStaticProps`?">

La idea es la misma: el servidor entrega al navegador los datos usados para evitar descargarlos otra vez. Aquí no tienes que escribir nada. Intlayer detecta los diccionarios leídos durante el renderizado y envía exactamente esos.

</Question>
<Question title="¿Sirve en modo estático?">

El modo estático no lo necesita: el contenido ya está dentro del JavaScript de cada componente, sin esperas. La optimización de carga da al modo dinámico el mismo comportamiento visual manteniendo sus descargas más pequeñas.

</Question>

</FAQ>
