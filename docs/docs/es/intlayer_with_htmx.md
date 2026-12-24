---
createdAt: 2026-08-29
updatedAt: 2026-12-23
priority: 9
title: "htmx i18n - Guía completa para traducir tu aplicación"
description: "Configura Intlayer con htmx: renderiza fragmentos HTML traducidos en el servidor, detecta la locale por petición y cambia de idioma sin SPA."
keywords:
  - Internacionalización
  - Documentación
  - Intlayer
  - htmx
  - Hypermedia
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - htmx
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Usar reglas de contenido en lugar de `contentDir` y `compiler.output`"
  - version: 9.4.1
    date: 2026-08-29
    changes: "Historial inicial"
author: aymericzip
---

# Traduce tu aplicación htmx usando Intlayer

htmx no renderiza contenido propio: tu servidor produce cada etiqueta y cada intercambio es una solicitud HTTP separada. Por eso la i18n de una aplicación htmx es tarea del servidor. Resuelve la locale en cada solicitud y renderiza cada fragmento en ella.

Las integraciones backend de Intlayer detectan la locale en cada solicitud y entregan tu contenido declarado al handler que construye el HTML.

## Tabla de Contenidos

<TOC/>

## Las tres reglas de i18n en una aplicación htmx

<AccordionGroup>
<Accordion header="La locale debe resolverse en cada solicitud, no solo en la primera">

Una sola página puede disparar decenas de swaps, cada uno una solicitud nueva sin memoria de la página. Si la locale vive en una variable fijada en el primer renderizado, los fragmentos posteriores vuelven al idioma por defecto.

El middleware de Intlayer resuelve la configuración regional de la solicitud misma, por lo que un fragmento servido en el minuto diez responde en el mismo idioma que la página servida en el minuto cero.

</Accordion>
<Accordion header="La configuración regional debe viajar con la solicitud">

El navegador envía una cookie (`INTLAYER_LOCALE`) en cada solicitud, incluidas las de htmx. También puedes adjuntar un encabezado (`x-intlayer-locale`) con el atributo `hx-headers`. Ambos se leen por defecto.

</Accordion>
<Accordion header="El HTML intercambiado sigue siendo HTML">

Un valor traducido interpolado en un fragmento es markup. Escápalo como cualquier valor dinámico, para que una traducción con `<` no rompa el documento.

</Accordion>
</AccordionGroup>

## Guía Paso a Paso

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-htmx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cómo internacionalizar tu aplicación usando Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

Consulta la [Plantilla de Aplicación](https://github.com/aymericzip/intlayer-htmx-template) en GitHub.

<Steps>
<Step number={1} title="Instalar Dependencias">

Instala `intlayer` más la integración para tu servidor.

<Tabs group="backend" defaultTab="express">
  <Tab label="Express" value="express">

```bash packageManager="npm"
npm install intlayer express-intlayer cookie-parser
```

```bash packageManager="pnpm"
pnpm add intlayer express-intlayer cookie-parser
```

```bash packageManager="yarn"
yarn add intlayer express-intlayer cookie-parser
```

```bash packageManager="bun"
bun add intlayer express-intlayer cookie-parser
```

  </Tab>
  <Tab label="Fastify" value="fastify">

```bash packageManager="npm"
npm install intlayer fastify-intlayer @fastify/cookie @fastify/formbody
```

```bash packageManager="pnpm"
pnpm add intlayer fastify-intlayer @fastify/cookie @fastify/formbody
```

```bash packageManager="yarn"
yarn add intlayer fastify-intlayer @fastify/cookie @fastify/formbody
```

```bash packageManager="bun"
bun add intlayer fastify-intlayer @fastify/cookie @fastify/formbody
```

  </Tab>
  <Tab label="Hono" value="hono">

```bash packageManager="npm"
npm install intlayer hono-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer hono-intlayer
```

```bash packageManager="yarn"
yarn add intlayer hono-intlayer
```

```bash packageManager="bun"
bun add intlayer hono-intlayer
```

  </Tab>
  <Tab label="Elysia" value="elysia">

```bash packageManager="npm"
npm install intlayer elysia-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer elysia-intlayer
```

```bash packageManager="yarn"
yarn add intlayer elysia-intlayer
```

```bash packageManager="bun"
bun add intlayer elysia-intlayer
```

  </Tab>
</Tabs>

> En Express y Fastify, instala también sus analizadores de cookies. Intlayer puede leer el encabezado `Cookie` en bruto sin ellos, pero `reply.setCookie` en el paso 7 necesita `@fastify/cookie`. Hono y Elysia analizan cookies de forma nativa.

htmx en sí es una única etiqueta de script, agregada en el paso 4.

</Step>
<Step number={2} title="Configuración de tu proyecto">

Crea un `intlayer.config.ts` en la raíz de tu proyecto:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.ARABIC],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Para obtener la lista completa de opciones, consulta la [documentación de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md).

- [documentación de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

</Step>
<Step number={3} title="Declarar tu contenido">

Declara cada etiqueta que el servidor renderizará, incluyendo las que solo aparecen dentro de un fragmento:

```typescript fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { insert, t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    pageTitle: "Intlayer + htmx",

    localeLabel: t({
      es: "Idioma",
      en: "Language",
      fr: "Langue",
      ar: "اللغة",
    }),

    cartSummary: insert(
      t({
        es: "Artículos en tu carrito: {{count}}",
        en: "Items in your cart: {{count}}",
        fr: "Articles dans votre panier : {{count}}",
        ar: "المنتجات في سلتك: {{count}}",
      })
    ),

    addItem: t({
      es: "Añadir un artículo",
      en: "Add an item",
      fr: "Ajouter un article",
      ar: "أضف منتجًا",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

> Las declaraciones de contenido pueden estar en cualquier lugar de tu aplicación: se leen todos los archivos `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}`. Consulta la [documentación de las declaraciones de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md).

- [documentación de declaración de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)

</Step>
<Step number={4} title="Registrar el middleware de Intlayer">

El middleware resuelve la configuración regional de cada solicitud y la expone a tus manejadores.

<Tabs group="backend" defaultTab="express">
  <Tab label="Express" value="express">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import cookieParser from "cookie-parser";
import express from "express";
import { intlayer } from "express-intlayer";

const app = express();

// Ejecuta primero el analizador de cookies, para que `express-intlayer` lea `req.cookies`.
app.use(cookieParser());
app.use(express.urlencoded({ extended: false }));
app.use(intlayer());
```

La configuración regional resuelta está en `res.locals.locale`.

  </Tab>
  <Tab label="Fastify" value="fastify">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}


</budget:token_budget>
import cookie from "@fastify/cookie";
import formbody from "@fastify/formbody";
import Fastify from "fastify";
import { intlayer } from "fastify-intlayer";

const fastify = Fastify();

await fastify.register(cookie);
await fastify.register(formbody);
await fastify.register(intlayer);
```

La configuración regional resuelta está en `req.intlayer.locale`.

  </Tab>
  <Tab label="Hono" value="hono">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { Hono } from "hono";
import { intlayer } from "hono-intlayer";
import type { Locale } from "intlayer";

const app = new Hono<{ Variables: { locale: Locale } }>();

app.use("*", intlayer());
```

La configuración regional resuelta es `c.get("locale")`.

  </Tab>
  <Tab label="Elysia" value="elysia">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { Elysia } from "elysia";
import { intlayer } from "elysia-intlayer";

const app = new Elysia().use(intlayer());
```

La configuración regional resuelta es `intlayer!.locale` en el contexto de la ruta.

  </Tab>
</Tabs>

Por defecto, la configuración regional se toma de la cookie `INTLAYER_LOCALE`, luego del encabezado `x-intlayer-locale`, luego de la negociación `Accept-Language`.

</Step>
<Step number={5} title="Renderizar fragmentos con la configuración regional de la solicitud">

Escribe los renderizadores de fragmentos como funciones puras de una locale y pásales la locale que resolvió el middleware. Así cada fragmento queda ligado a su solicitud, en cualquier servidor.

```typescript fileName="src/views.ts" codeFormat={["typescript", "esm"]}
import { getIntlayer, type Locale } from "intlayer";
import { currency } from "intlayer/format";

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escapa un valor traducido para que no pueda salir del marcado. */
const escapeHtml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (character) => HTML_ENTITIES[character] ?? character
  );

export const renderCart = (locale: Locale, itemCount: number): string => {
  const content = getIntlayer("app", locale);

  return `<section id="cart">
  <p>${escapeHtml(String(content.cartSummary({ count: itemCount })))}</p>
  <p>${escapeHtml(currency(itemCount * 12.5, { locale, currency: "EUR" }))}</p>
  <button
    hx-post="/cart/items"
    hx-vals='{"itemCount": ${itemCount}}'
    hx-target="#cart"
    hx-swap="outerHTML"
  >${escapeHtml(String(content.addItem))}</button>
</section>`;
};
```

Sírvelo desde una ruta:

<Tabs group="backend" defaultTab="express">
  <Tab label="Express" value="express">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
app.post("/cart/items", (req, res) => {
  const itemCount = Number(req.body?.itemCount ?? 0) + 1;

  res.type("html").send(renderCart(res.locals.locale, itemCount));
});
```

  </Tab>
  <Tab label="Fastify" value="fastify">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
fastify.post("/cart/items", async (req, reply) => {
  const itemCount =
    Number((req.body as { itemCount?: string })?.itemCount ?? 0) + 1;

  return reply
    .type("text/html")
    .send(renderCart(req.intlayer.locale, itemCount));
});
```

  </Tab>
  <Tab label="Hono" value="hono">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
app.post("/cart/items", async (c) => {
  const body = await c.req.parseBody();
  const itemCount = Number(body["itemCount"] ?? 0) + 1;

  return c.html(renderCart(c.get("locale"), itemCount));
});
```

  </Tab>
  <Tab label="Elysia" value="elysia">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
app.post("/cart/items", ({ body, intlayer }) => {
  const itemCount =
    Number((body as { itemCount?: string })?.itemCount ?? 0) + 1;

  return new Response(renderCart(intlayer!.locale, itemCount), {
    headers: { "content-type": "text/html" },
  });
});
```

  </Tab>
</Tabs>

El mismo fragmento ahora responde en francés para un visitante cuya cookie dice `fr`, y en árabe para uno cuya cookie dice `ar`, sin cambios en el marcado de llamada.

</Step>
<Step number={6} title="Servir la primera página">

Renderiza el `<body>` por separado para el selector de idioma (paso 7) y envuélvelo en el documento que carga htmx:

```typescript fileName="src/views.ts" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir, getIntlayer, type Locale } from "intlayer";

export const renderBody = (locale: Locale, itemCount: number): string => {
  // Obtener el contenido internacionalizado para la locale especificada
  const content = getIntlayer("app", locale);

  return `<body>
  <main lang="${locale}" dir="${getHTMLTextDir(locale)}">
    <h1>${escapeHtml(String(content.pageTitle))}</h1>
    ${renderLocaleSwitcher(locale)}
    ${renderCart(locale, itemCount)}
  </main>
</body>`;
};

export const renderPage = (locale: Locale, itemCount: number): string =>
  `<!doctype html>
<html lang="${locale}" dir="${getHTMLTextDir(locale)}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(String(getIntlayer("app", locale).pageTitle))}</title>
  <script src="https://unpkg.com/htmx.org@2.0.4"></script>
</head>
${renderBody(locale, itemCount)}
</html>`;
```

`getHTMLTextDir` devuelve `ltr`, `rtl` o `auto` para la locale, lo que permite que el árabe y el hebreo se muestren correctamente.

</Step>
<Step number={7} title="Cambiar el idioma">

El servidor guarda la elección en la cookie que lee el middleware y devuelve la página en la nueva locale.

Renderiza el selector como un `select` que se envía a sí mismo e intercambia todo el `<body>`, para que las etiquetas estáticas alrededor de tus fragmentos también cambien:

```typescript fileName="src/views.ts" codeFormat={["typescript", "esm"]}
import { getIntlayer, getLocaleName, type Locale, locales } from "intlayer";

const renderLocaleSwitcher = (locale: Locale): string => {
  const content = getIntlayer("app", locale);

  const options = locales
    .map(
      (availableLocale: Locale) =>
        `<option value="${availableLocale}"${availableLocale === locale ? " selected" : ""}>${escapeHtml(getLocaleName(availableLocale, locale))}</option>`
    )
    .join("");

  return `<form>
  <label for="locale">${escapeHtml(String(content.localeLabel))}</label>
  <select
    id="locale"
    name="locale"
    hx-post="/locale"
    hx-trigger="change"
    hx-target="body"
    hx-swap="outerHTML"
  >${options}</select>
</form>`;
};
```

> `getLocaleName(availableLocale, locale)` escribe cada idioma en el idioma actualmente mostrado. No pases un segundo argumento para escribir cada uno en su propio idioma en su lugar.

Maneja la publicación validando el valor, estableciendo la cookie y devolviendo el nuevo cuerpo:

<Tabs group="backend" defaultTab="express">
  <Tab label="Express" value="express">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { isDeclaredLocale } from "intlayer";

app.post("/locale", (req, res) => {
  const requestedLocale = String(req.body?.locale);

  if (!isDeclaredLocale(requestedLocale)) {
    res.status(400).send("Unknown locale");
    return;
  }

  res.cookie("INTLAYER_LOCALE", requestedLocale, {
    sameSite: "lax",
    path: "/",
  });
  res.type("html").send(renderBody(requestedLocale, 0));
});
```

  </Tab>
  <Tab label="Fastify" value="fastify">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { isDeclaredLocale } from "intlayer";

fastify.post("/locale", async (req, reply) => {
  const requestedLocale = String((req.body as { locale?: string })?.locale);

  if (!isDeclaredLocale(requestedLocale)) {
    return reply.status(400).send("Idioma desconocido");
  }

  return reply
    .setCookie("INTLAYER_LOCALE", requestedLocale, {
      sameSite: "lax",
      path: "/",
    })
    .type("text/html")
    .send(renderBody(requestedLocale, 0));
});
```

  </Tab>
  <Tab label="Hono" value="hono">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { setCookie } from "hono/cookie";
import { isDeclaredLocale } from "intlayer";

app.post("/locale", async (c) => {
  // Analizar el cuerpo de la solicitud
  const body = await c.req.parseBody();
  // Obtener la locale solicitada del cuerpo
  const requestedLocale = String(body["locale"]);

  // Verificar si la locale está declarada
  if (!isDeclaredLocale(requestedLocale)) {
    return c.text("Locale desconocida", 400);
  }

  // Establecer la cookie de locale
  setCookie(c, "INTLAYER_LOCALE", requestedLocale, {
    sameSite: "Lax",
    path: "/",
  });
  // Retornar la respuesta HTML renderizada
  return c.html(renderBody(requestedLocale, 0));
});
```

  </Tab>
  <Tab label="Elysia" value="elysia">

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm"]}
import { isDeclaredLocale } from "intlayer";

app.post("/locale", ({ body, cookie, status }) => {
  const requestedLocale = String((body as { locale?: string })?.locale);

  if (!isDeclaredLocale(requestedLocale)) {
    return status(400, "Unknown locale");
  }

  cookie["INTLAYER_LOCALE"]!.set({
    value: requestedLocale,
    sameSite: "lax",
    path: "/",
  });

  return new Response(renderBody(requestedLocale, 0), {
    headers: { "content-type": "text/html" },
  });
});
```

  </Tab>
</Tabs>

> `isDeclaredLocale` estrecha una cadena arbitraria a uno de tus locales configurados, por lo que un valor inesperado nunca llega a tus renderizadores.

</Step>
<Step number={8} title="Mantener lang y dir sincronizados después de un swap" isOptional={true}>

htmx intercambia el contenido de `<body>`, no los atributos de `<body>` ni de `<html>`. Pon `lang` y `dir` en `<main>` y cópialos al elemento raíz después de cada swap, con un script en el head:

```html fileName="src/views.ts"
<script>
  document.addEventListener("htmx:afterSwap", () => {
    const { lang, dir } = document.querySelector("main");
    Object.assign(document.documentElement, { lang, dir });
  });
</script>
```

Sin esto, al cambiar al árabe la página sigue maquetada de izquierda a derecha, y la tecnología de asistencia y los crawlers siguen viendo el idioma anterior.

</Step>
<Step number={9} title="Enviar la configuración regional como encabezado en lugar de una cookie" isOptional={true}>

Si una cookie no te conviene, adjunta la locale a cada solicitud htmx con `hx-headers` en un elemento ancestro. Los descendientes la heredan:

```html
<body hx-headers='{"x-intlayer-locale": "fr"}'>
  ...
</body>
```

El middleware lee `x-intlayer-locale` por defecto. Puedes renombrar ambos portadores en tu configuración:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Otras opciones de configuración
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

</Step>

</Steps>

### Configurar TypeScript

Incluye los tipos autogenerados para que una clave no declarada sea un error de compilación y no una cadena vacía en tiempo de ejecución.

![Error de TypeScript en home.content.ts: falta la traducción en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

```json5 fileName="tsconfig.json"
{
  // ... Tus configuraciones de TypeScript existentes
  "include": [
    // ... Tus configuraciones de TypeScript existentes
    ".intlayer/**/*.ts", // Incluir los tipos autogenerados
  ],
}
```

### Configuración de Git

Ignora los archivos que genera Intlayer:

```plaintext fileName=".gitignore"
# Ignorar los archivos generados por Intlayer
.intlayer
```

### Extensión de VS Code

Instala la **Intlayer VS Code Extension** oficial:

- [Instalar desde VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Esta extensión proporciona:

- **Autocompleción** para claves de traducción.
- **Detección de errores en tiempo real** para traducciones faltantes.
- **Vistas previas en línea** del contenido traducido.
- **Acciones rápidas** para crear y actualizar traducciones fácilmente.

![F12 sobre useIntlayer en Home.tsx abre el archivo de contenido home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Consulta la [documentación de la Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md).

- [documentación de la extensión Intlayer VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)

### Ir más allá

Externaliza tu contenido con [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md), para que los traductores cambien los textos sin un despliegue.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

![Editor visual: un texto seleccionado en la aplicación, con sus valores en inglés, francés y español en un panel lateral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

## Preguntas Frecuentes

<FAQ>

<Question title="¿Por qué mi fragmento intercambiado vuelve en el idioma incorrecto?">

La solicitud del fragmento no llevaba ninguna locale. Cada solicitud htmx debe llevarla, en la cookie `INTLAYER_LOCALE` o en un encabezado `x-intlayer-locale` establecido con `hx-headers`. Sin ninguno de los dos, la locale sale de `Accept-Language`.

</Question>
<Question title="¿Debo pasar la configuración regional a `getIntlayer` o depender del contexto de la solicitud?">

Pásala. Las integraciones exponen la locale resuelta (`res.locals.locale`, `req.intlayer.locale`, `c.get("locale")`, `intlayer!.locale`), y pasarla a `getIntlayer` mantiene cada renderizador como una función pura de una locale: más fácil de probar y portable a otro servidor.

</Question>
<Question title="¿Necesito una librería i18n del lado del cliente junto a htmx?">

No. El servidor produce todo lo que ve el visitante, así que no se envía ningún catálogo al cliente y la i18n añade un peso de página casi nulo.

</Question>
<Question title="¿Cómo localizo también la URL, para SEO?">

Sirve las páginas bajo un prefijo de locale (`/fr/cart`). Para el renderizado completo de la página, lee la locale desde la ruta en tu route handler en lugar de la cookie. Los fragmentos pueden seguir usando la cookie o el encabezado. Consulta la [configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md) para las opciones de routing y las [reescrituras de URL personalizadas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/custom_url_rewrites.md).

- [configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)
- [reescrituras de URL personalizadas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/custom_url_rewrites.md)

</Question>
<Question title="¿Cómo manejo los idiomas de derecha a izquierda?">

`getHTMLTextDir(locale)` devuelve `ltr`, `rtl` o `auto`. Establézcalo en el documento para el renderizado inicial y vuelva a aplicarlo después de un intercambio como se muestra en el paso 8. Utilice propiedades lógicas de CSS (`margin-inline-start` en lugar de `margin-left`) para que su diseño se ajuste.

</Question>
<Question title="¿Tengo que escapar los valores traducidos?">

Sí, para cualquier cosa que interpoles en una cadena de plantilla, exactamente como para cualquier otro valor dinámico. El contenido proveniente de Intlayer Studio o de un traductor no es markup que controles. El paso 5 muestra un escapador mínimo.

</Question>
<Question title="¿Puede el mismo contenido servir también mis respuestas de API?">

Sí. Cualquier handler puede llamar a `t()` y `getIntlayer()`, así que un error en un toast y una etiqueta de un fragmento salen del mismo contenido declarado. Consulta las guías de [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_express.md), [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_fastify.md), [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_hono.md) y [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_elysia.md).

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_express.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_hono.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_elysia.md)

</Question>
<Question title="¿Tengo que mover mi contenido clave por clave?">

No. `npx intlayer extract` extrae las cadenas visibles para el usuario de tus archivos fuente a un archivo `.content` junto a cada uno, así revisas un diff en lugar de copiar cadenas una a una. Consulta el [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md).

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)

</Question>
<Question title="¿Puedo mantener mis archivos de traducción JSON existentes?">

Sí. El [plugin de sincronización JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md) mantiene tus archivos `/messages/{locale}/{namespace}.json` como la fuente de verdad y genera diccionarios de Intlayer a partir de ellos, en ambas direcciones. Un [plugin de sincronización PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md) hace lo mismo para catálogos gettext, y los [archivos por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md) te permiten dividir el contenido por idioma en lugar de agrupar locales en un archivo.

- [plugin de sincronización JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md)
- [plugin de sincronización PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md)
- [archivos por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md)

</Question>
<Question title="¿Cómo traduzco la aplicación automáticamente con IA?">

Ejecuta `npx intlayer fill`, que completa las traducciones faltantes con el LLM de tu elección utilizando tu propio proveedor y clave API. Añade `--git-diff` para traducir solo el contenido modificado en la rama. Consulta el [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md) e [integración CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md).

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md)
- [integración CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md)

</Question>
<Question title="¿Intlayer soporta género, condiciones y valores interpolados?">

Sí: [contenido basado en género](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/gender.md), condiciones, [enumeraciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/enumeration.md), [inserciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/insertion.md) para valores interpolados, y [formateadores](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/formatters.md) para números, fechas y monedas.

- [contenido basado en género](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/gender.md)
- [enumeraciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/enumeration.md)
- [inserciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/insertion.md)
- [formateadores](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/formatters.md)

</Question>
<Question title="¿Qué herramientas de editor y agente de IA están disponibles?">

Cinco componentes, todos opcionales:

- **[Extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)**: salta de una clave al archivo de contenido que la declara, extrae contenido de un archivo y ejecuta build, fill, test, push y pull desde la paleta de comandos.
- **[Servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**: la misma awareness en cualquier editor que hable LSP, con ir a definición, previsualizaciones al pasar el ratón de un valor traducido, autocompletado de claves y una advertencia cuando una clave no está declarada en ningún lugar.
- **[Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)**: expone la documentación de Intlayer y CLI a Cursor, VS Code, Claude Desktop, Claude Code y ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)**: habilidades enfocadas como `intlayer-config`, `intlayer-cli` e `intlayer-content`.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/eslint.md)**: `no-raw-text` marca strings hardcodeadas.

</Question>
<Question title="¿Es Intlayer gratuito y de código abierto?">

Sí, bajo la licencia Apache 2.0, incluido el uso comercial. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md) alojado es un servicio de pago opcional que también puede ser [auto-hospedado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [auto-hospedado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)

</Question>

</FAQ>
