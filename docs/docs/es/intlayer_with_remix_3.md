---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - Guía completa para traducir tu aplicación"
description: "Configura Intlayer en Remix 3: detección de la locale en el middleware del router, handlers y vistas traducidos, y URL localizadas."
keywords:
  - Internacionalización
  - Documentación
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Estándares Web
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Añadir enlaces localizados: `localizeHref`, `localize(redirect)` y el runtime JSX de `remix-intlayer`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Usar el middleware y los hooks de remix-intlayer"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Documentación inicial para Remix 3"
author: aymericzip
---

# Traduce tu sitio web Remix 3 usando Intlayer

Configura i18n en una aplicación **Remix 3** con **Intlayer**: enrutamiento por idioma, declaraciones de contenido con tipado seguro y componentes JSX renderizados en el servidor, en Node.js, Bun, Deno y Cloudflare Workers.

## ¿Qué es Remix 3?

**Remix 3** es un **framework web componible, independiente del runtime y construido íntegramente sobre estándares web**. No está atado a un bundler ni a una API de servidor propietaria, y se distribuye en paquetes de propósito único:

- **`remix/fetch-router`** (o `remix/router`): Enrutamiento ligero y conforme a los estándares basado en la API Fetch (`Request` y `Response`).
- **`remix/component`**: Un modelo de componentes JSX (`jsxImportSource: "remix/component"`). Un componente es una función de setup que devuelve una función de render, por lo que parece React pero mantiene el estado en closures simples de JavaScript.
- **`remix/middleware/render`**: Instala `context.render(<Page />)` en cada petición, transmitiendo el árbol JSX como una `Response` HTML.
- **`remix/node-fetch-server`**: Adaptadores de servidor para Node.js, con soporte nativo para Bun, Deno y entornos edge.
- **`remix/cookie`**: Análisis y serialización de cookies criptográficamente seguras.

**`remix-intlayer`** añade un middleware de idioma y los hooks `useIntlayer` / `useDictionary` / `useLocale` de `react-intlayer`, vinculados al contexto de petición de Remix. Con **Intlayer** obtienes seguridad en tiempo de compilación, traducciones automatizadas por IA, renderizado en servidor sin sobrecarga y enrutamiento por idioma.

## Tabla de contenidos

<TOC/>

## ¿Por qué elegir Intlayer frente a otras alternativas?

Frente a `i18next` o a cargadores de traducciones propios, Intlayer ofrece:

<AccordionGroup>
<Accordion header="Cobertura total de Remix 3 y estándares web">

`remix-intlayer` se conecta al router Fetch de Remix 3 como un middleware basado en estándares web (`Request`, `Response`, `Headers`, `URL`). Lee el idioma de la ruta de la URL, de las cookies o de la cabecera `Accept-Language` y lo expone a manejadores, vistas y componentes `remix/component`, sin tener que pasarlo de un lado a otro ni atarte a un runtime.

</Accordion>
<Accordion header="Declaraciones de contenido con seguridad de tipos">

Sin claves JSON sueltas ni fallos en ejecución por claves ausentes. TypeScript comprueba todos los idiomas declarados y avisa al compilar si falta una traducción o no es válida.

![Error de TypeScript en home.content.ts: falta la traducción en](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="Cero sobrecarga de bundle en el servidor">

Remix 3 renderiza el JSX en el servidor y envía el HTML en streaming, así que solo el texto del idioma solicitado llega a la salida. No hace falta un bundle de hidratación ni un catálogo de traducciones salvo que un componente se marque como `clientEntry`.

</Accordion>
<Accordion header="Preparado para agentes de IA y automatización">

Las declaraciones de contenido (`.content.ts`) están junto a la lógica de tus rutas, lo que reduce el contexto que necesita un modelo de lenguaje (LLM). `intlayer fill` e `intlayer test` automatizan las traducciones en CI/CD, al coste de tu propio proveedor de IA.

</Accordion>
<Accordion header="Editor visual e Intlayer Studio">

El [Editor Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md) autohospedado e [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md) permiten a editores sin perfil técnico, traductores y redactores actualizar el contenido sin volver a desplegar el código.

![Editor visual: un texto seleccionado en la aplicación, con sus valores en inglés, francés y español en un panel lateral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Editor Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Guía paso a paso

<Tabs defaultTab="code">
  <Tab label="Código" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cómo internacionalizar tu aplicación usando Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Plantilla Remix 3 Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Consulta la [Plantilla de Aplicación](https://github.com/aymericzip/intlayer-remix-3-template) en GitHub.

<Steps>
<Step number={1} title="Instalar dependencias">

Instala `intlayer`, `remix-intlayer` y `remix` (versión 3) usando tu gestor de paquetes preferido:

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`**: Motor central de internacionalización que proporciona gestión de configuración, declaración de diccionarios (`t()`, `Dictionary`), herramientas CLI e intérprete en tiempo de ejecución.
- **`remix-intlayer`**: La integración con Remix 3: el middleware de router `intlayer()` que resuelve el idioma de cada petición, y los hooks `useIntlayer`, `useDictionary` y `useLocale` que lo leen en cualquier punto posterior.
- **`remix`**: El paquete unificado del framework Remix 3 que exporta `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render` y `remix/node-fetch-server`.

</Step>
<Step number={2} title="Configurar Intlayer">

### Arquitectura

`intlayer()` se registra en `createRouter()` antes que `render()`. Elimina el prefijo de idioma antes de que el router busque coincidencias, así que `src/routes.ts` declara cada ruta una sola vez, sin segmento `:locale`. El resto de la petición se ejecuta en un ámbito de `AsyncLocalStorage`, de modo que `useIntlayer` / `useLocale` leen el idioma sin argumentos. Las declaraciones de contenido están junto a tus vistas en `src/`:

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### Configuración

Crea un archivo `intlayer.config.ts` en la raíz de tu proyecto para declarar los idiomas soportados y los ajustes de internacionalización:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> Para ajustes de configuración adicionales (como modo estricto o preferencias de almacenamiento de rutas), consulta la [documentación de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md).

- [documentación de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

</Step>
<Step number={3} title="Declarar tu contenido multilingüe">

Declara tu contenido localizado en un archivo `.content.ts`:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      es: "Bienvenido a Remix 3",
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
    }),
    description: t({
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
    }),
    switchLanguage: t({
      es: "Cambiar idioma:",
      en: "Switch language:",
      fr: "Changer de langue :",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer también admite formatos JSON, YAML y CommonJS. Consulta la [Documentación de Declaración de Contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md).

- [Documentación de Declaración de Contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)

![F12 sobre useIntlayer en Home.tsx abre el archivo de contenido home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Compilar diccionarios Intlayer">

Compila las definiciones de diccionarios para generar los tipos de TypeScript y los registros en tiempo de ejecución:

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

Esto compila tu contenido en el directorio de artefactos `.intlayer`, permitiendo autocompletado completo en TypeScript y acceso rápido a los diccionarios.

</Step>
<Step number={5} title="Añadir el middleware de Intlayer">

Remix 3 proporciona un pipeline de middleware componible mediante `createRouter({ middleware: [...] })`.

`remix-intlayer` incluye el middleware `intlayer()`, el equivalente en Remix de los proxies de `next-intlayer` y `vite-intlayer`. Para cada petición entrante:

1. **Enruta el idioma**, según `routing.mode` (`prefix-no-default` por defecto). Una URL sin prefijo de idioma se redirige a la URL localizada del idioma detectado (la cookie de almacenamiento `INTLAYER_LOCALE` o la cabecera personalizada `x-intlayer-locale`, después la negociación estándar `Accept-Language`, después tu `defaultLocale`), salvo que ese idioma no necesite prefijo. Una URL con prefijo como `/fr/about` se sirve **desde la ruta `/about`** en francés, `/en/about` se redirige a `/about`, y las reglas `routing.rewrite` se aplican en ambos sentidos (`/fr/about` → `/fr/a-propos`). En el modo `search-params`, la URL lleva el idioma como `?locale=`. Los recursos estáticos y, con `routing.domains`, los dominios por idioma se gestionan como en las demás integraciones.
2. **Resuelve el idioma** en el contexto de petición de Remix, como `context.intlayer` (o `context.get(Intlayer)`), con `locale`, `defaultLocale` y `availableLocales`.
3. **Persiste el idioma** mediante la cookie o cabecera configurada, para que las siguientes peticiones resuelvan el mismo idioma.

Por eso las rutas se declaran una sola vez, sin segmento `:locale`, en cualquier modo de enrutamiento. El resto de la petición se ejecuta en un ámbito de `AsyncLocalStorage` vinculado al contexto de petición, así que los hooks leen el idioma sin argumentos en manejadores de rutas, vistas y componentes `remix/component`:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// En cualquier punto posterior al middleware
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` o `useIntlayer("faq", { item: 2 })` anulan el idioma de la petición para una llamada, y `useDictionary(homeContent)` lee un diccionario importado en lugar de una clave. Fuera de una petición, los hooks recurren al idioma predeterminado.

> El middleware también prepara los diccionarios de Intlayer cuando se inicia el servidor, por lo que la falta de un `intlayer build` no deja el registro vacío.

> Establece `routing.enableProxy: false` en `intlayer.config.ts` para conservar solo la resolución de la locale y gestionar el enrutamiento tú mismo. `intlayer({ ignore })` deja intactas las solicitudes coincidentes (un prefijo de API, por ejemplo), e `intlayer({ isDevServer })` controla si la locale almacenada determina las redirecciones en el modo automático predeterminado de `enableProxy`.

</Step>
<Step number={6} title="Definir rutas con seguridad de tipos">

Define las rutas de tu aplicación con `route()` de `remix/routes`. Decláralas una sola vez, sin segmento de idioma. El middleware sirve todos los idiomas a partir de ellas:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

`route()` te da generación de URL con tipado seguro en toda la aplicación, y `getLocalizedPath` les aplica el modo de enrutamiento:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="Renderizar páginas localizadas con JSX">

Remix 3 renderiza la interfaz de usuario con componentes JSX de `remix/component`. Un componente es una **función de setup** que recibe un `Handle` y devuelve una **función de render**. El setup se ejecuta una sola vez por instancia, el render se ejecuta en cada actualización, y las props se leen a través de `handle.props`.

Comienza con un shell compartido `Document` que establece los atributos `<html lang="..." dir="...">` a partir del idioma resuelto por el middleware:

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

Luego crea la página de inicio. Lee el diccionario localizado con `useIntlayer` y renderiza un selector de idioma a partir de la prop `pathname`, que el router pasa en el paso 8:

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> Remix JSX no es React: `class` se escribe tal cual (`className` también se acepta) y los re-renderizados se activan explícitamente con `handle.update()`. Los valores interpolados se escapan automáticamente. Los hooks de Intlayer son funciones simples que leen el ámbito de la petición, por lo que se pueden llamar tanto desde la función de setup como desde la de renderizado.

</Step>
<Step number={8} title="Conectar el router y el servidor">

Añade el middleware `render()` de `remix/middleware/render` junto al middleware de Intlayer. Este instala `context.render(node, init)` en cada petición, lo cual transmite el árbol JSX en una `Response` HTML (anteponiendo `<!DOCTYPE html>` y configurando el encabezado `Content-Type`):

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers: `/`, `/fr`, `/es`… → `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> `context.render` acepta un `ResponseInit` opcional como segundo argumento, ej. `context.render(<NotFoundPage />, { status: 404 })`. El idioma resuelto permanece accesible desde el manejador como `context.intlayer.locale`, por ejemplo para construir una respuesta `Response.json`.

Por último, expón el router a través de un manejador `fetch` estándar. El mismo router funciona en Node.js, Bun, Deno y Cloudflare Workers:

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
  });
}

// Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="Enlaces internacionalizados" isOptional={true}>

El middleware redirige `/about` a `/fr/about` para los visitantes franceses. Enlaza directamente a la URL localizada: te ahorras la redirección y los motores de búsqueda ven la URL correcta. Este componente localiza su `href` para la locale de la petición:

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

Los enlaces externos, las rutas relativas (`#faq`, `../`) y los archivos (`/logo.png`) se mantienen tal cual.

<Tabs group="localized-link">
  <Tab label="Componente" value="component">

En un handler de ruta, localiza la redirección de la misma forma. Con la función siguiente, `localizedRedirect("/about")` redirige a `/fr/about`:

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

En un handler de ruta, envuelve `redirect` (`remix/response/redirect`) con `localize`: `localizedRedirect("/about")` redirige a `/fr/about`.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- Pasa `locale` para redirigir a otro idioma: `localize(redirect, { locale: "es" })("/about")` redirige a `/es/about`.

  </Tab>
  <Tab label="Plugin" value="plugin">

Usa `remix-intlayer` como fuente de import JSX en lugar de `remix/component`: los elementos `<a>` de tus vistas se localizan al renderizar, sin `LocalizedLink`, y `<a href="/about">` lleva a `/fr/about`.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

Con el plugin, los enlaces siguen el idioma de la petición. Un enlace a otro idioma, como en un selector de idioma, lo indica con `hreflang`: `<a href="/about" hreflang="es">` lleva a `/es/about`. Para las redirecciones, usa `localize(redirect)` (pestaña anterior).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Auditar y autocompletar traducciones">

Intlayer proporciona una CLI para auditar traducciones faltantes y completarlas automáticamente mediante IA:

```bash packageManager="npm"
# Auditar traducciones faltantes
npx intlayer test

# Completar traducciones faltantes mediante IA
npx intlayer fill
```

```bash packageManager="pnpm"
# Auditar traducciones faltantes
pnpm dlx intlayer test

# Completar traducciones faltantes mediante IA
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# Auditar traducciones faltantes
yarn dlx intlayer test

# Completar traducciones faltantes mediante IA
yarn dlx intlayer fill
```

```bash packageManager="bun"
# Auditar traducciones faltantes
bun x intlayer test

# Completar traducciones faltantes mediante IA
bun x intlayer fill
```

</Step>
</Steps>

## Configuración de TypeScript

Apunta JSX al runtime `remix/component` y asegúrate de que tu `tsconfig.json` incluya los tipos generados por `.intlayer`:

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"` es lo que hace que `<HomePage />` se resuelva mediante el `createElement` de Remix en lugar del de React.

## Conclusión

Remix 3 e Intlayer te dan una stack ligera, totalmente tipada, portable entre runtimes y basada en estándares web abiertos, desde páginas de marketing localizadas hasta servicios distribuidos globalmente y renderizados en el edge.

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo detecto el idioma del usuario en Remix 3?">

Registra `intlayer()` en `createRouter()`, antes de `render()`. En el modo de enrutamiento por defecto, usa primero el prefijo de la URL. Sin él, lee el idioma guardado (la cookie `INTLAYER_LOCALE` o la cabecera `x-intlayer-locale`), después `Accept-Language` y después tu `defaultLocale`. Lee el resultado con `useLocale()` en cualquier punto de la petición, o como `context.intlayer.locale` en un handler.

</Question>

<Question title="¿Cómo añado etiquetas hreflang a una aplicación Remix 3?">

Renderiza un `<link rel="alternate">` por idioma en el `<head>` de tu componente de documento. `getMultilingualUrls` de `intlayer` devuelve la URL localizada de una ruta para cada idioma declarado:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

Antepón a cada URL el origen de tu sitio, ya que los buscadores esperan enlaces `hreflang` absolutos.

</Question>

<Question title="¿Intlayer funciona con Remix 3 en Cloudflare Workers o Bun?">

Sí. `remix-intlayer` es un middleware de router Fetch, así que el mismo router se ejecuta en Node.js, Bun, Deno y Cloudflare Workers. Mantiene el idioma de la petición en `AsyncLocalStorage` de `node:async_hooks`. En Cloudflare Workers, activa el compatibility flag `nodejs_compat` en tu configuración de Wrangler para que este módulo esté disponible.

</Question>

</FAQ>
