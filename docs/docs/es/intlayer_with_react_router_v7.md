---
createdAt: 2025-09-04
updatedAt: 2026-12-23
priority: 10
title: "React Router v7 i18n - Guía completa para traducir tu aplicación"
description: "Configura Intlayer en React Router v7: segmentos de ruta localizados, loaders y componentes traducidos, hreflang y sitemap multilingüe."
keywords:
  - Internationalization
  - Documentation
  - Intlayer
  - React Router v7
  - React
  - i18n
  - TypeScript
  - Locale Routing
slugs:
  - doc
  - environment
  - vite-and-react
  - react-router-v7
applicationTemplate: https://github.com/aymericzip/intlayer-react-router-v7-template
applicationShowcase: https://react-router-v7.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Usar reglas de contenido en lugar de `contentDir` y `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Usar `localize` para los enlaces y la navegación localizados"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Actualizar el uso de la API Solid useIntlayer al acceso directo de propiedades"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Agregar comando init"
  - version: 7.5.6
    date: 2025-12-27
    changes: "Actualizar Layout y manejar 404"
  - version: 6.1.5
    date: 2025-10-03
    changes: "Actualizar documentación"
  - version: 5.8.2
    date: 2025-09-04
    changes: "Agregado para React Router v7"
author: aymericzip
---

# Traduce tu sitio web de React Router v7 usando Intlayer

Añade Intlayer a una aplicación React Router v7: una URL por idioma (`/about`, `/fr/about`), páginas y metadatos traducidos, y un selector de idioma.

Cada paso cubre el enrutamiento por configuración (`routes.ts`) y el enrutamiento por sistema de archivos (`@react-router/fs-routes`).

## Tabla de contenidos

<TOC/>

## ¿Por qué Intlayer sobre alternativas?

Qué hace Intlayer de forma distinta a `react-i18next` e `i18next`:

<AccordionGroup>
<Accordion header="Cobertura completa de React Router">

React Router gestiona las URLs, no el texto: para eso añades una biblioteca de i18n. Con Intlayer, la locale es un simple segmento `/:locale?`, y las mismas funciones localizan tus enlaces, tu `meta` y tu sitemap. El texto de una ruta está en un archivo junto a ella, así que mueves o eliminas ambos a la vez.

</Accordion>
<Accordion header="Tamaño del bundle">

Una página carga solo el contenido que usan sus componentes, no un archivo JSON entero.

</Accordion>
<Accordion header="Mantenibilidad">

Cada funcionalidad guarda su contenido en su propia carpeta. Duplica o elimina la carpeta, y las traducciones van con ella. El contenido está tipado: una clave incorrecta aparece como error de tipo.

</Accordion>
<Accordion header="AI Agent">

Tu agente encuentra un componente y su texto uno al lado del otro, así que necesita menos contexto. La CLI detecta las traducciones que faltan, y estas herramientas dan al agente la documentación y los comandos:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)

</Accordion>
<Accordion header="Automatización">

`intlayer fill` traduce el contenido que falta, también en tu CI/CD, con el LLM que elijas: solo pagas a tu proveedor de IA. El compilador extrae el texto de tus componentes, e Intlayer Studio traduce en segundo plano:

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Accordion>
<Accordion header="Rendimiento">

Los archivos JSON grandes conectados a los componentes pueden ralentizar la carga y los re-renders. Intlayer prepara el contenido en el build.

</Accordion>
<Accordion header="Escala con non-dev">

Los traductores y redactores editan el texto en el editor visual, que puedes alojar tú mismo, o en Intlayer Studio. El contenido puede guardarse en tu repositorio, en remoto o en ambos.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![Tamaño de la biblioteca en TanStack Start (React), en gzip: 4,8 KiB para react-intlayer, 3,7 para lingui, 13,0 para use-intl y 20,0 para react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Medido en TanStack Start, con el mismo paquete `react-intlayer` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)). Para una comparación función por función, consulta [por qué Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/interest_of_intlayer.md).

## Guía paso a paso para configurar Intlayer en una aplicación React Router v7

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="How to translate a React Router v7 app using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Code (Config-based)" value="code-config">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (Config-based)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Code (File-System Routes)" value="code-fs">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-fs-routes-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (File-System Routes)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo (Config-based)" value="demo">

<iframe
  src="https://react-router-v7.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer React Router v7 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Consulta la [plantilla de enrutamiento basado en configuración](https://github.com/aymericzip/intlayer-react-router-v7-template) o la [plantilla de rutas del sistema de archivos](https://github.com/aymericzip/intlayer-react-router-v7-fs-routes-template) en GitHub.

<Steps>
<Step number={1} title="Configuración rápida con `intlayer init`">

Ejecuta el comando `init` en la raíz de tu proyecto:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Detecta tu framework y tu gestor de paquetes, y luego:

- instala los paquetes de Intlayer para tu stack
- crea el archivo de configuración `intlayer.config.ts`
- añade los tipos de Intlayer a `tsconfig.json` y `.intlayer` a `.gitignore`
- añade el plugin `intlayer()` a `vite.config.ts`
- registra los plugins de lint y Prettier de Intlayer si tu proyecto usa ESLint, oxlint o Prettier

Con `--interactive`, también pregunta cómo aparece el locale en tus URLs y cómo declaras tu contenido, y luego te deja añadir herramientas opcionales: traducción con IA, workflows de GitHub Actions, skills para agentes, servidor MCP, extensión de VS Code y Studio.

> Los agentes de IA y los jobs de CI no pueden responder a los prompts: ejecuta `npx intlayer init` sin `--interactive`.

El comando omite lo que ya está configurado, así que puedes volver a ejecutarlo sin riesgo. Consulta la [referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md) para ver todas las opciones y subcomandos.

- [Referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md)

Si ejecutaste `init`, los pasos 2 a 4 ya están hechos: revisa los archivos generados y añade tus locales en `intlayer.config.ts`, luego continúa con el paso 5.

</Step>
<Step number={2} title="Instalar los paquetes de Intlayer">

Instala los paquetes con tu gestor de paquetes:

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  Configuración, [archivos de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md), traducción y [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md).

- **react-intlayer**
  El provider y los hooks para React.

- **vite-intlayer**
  El plugin de Vite, que también detecta el idioma del visitante y lo redirige.

</Step>
<Step number={3} title="Configuración de tu proyecto">

<Tabs group="routing-type">
<Tab label="Enrutamiento basado en configuración" value="config-based">

### Arquitectura

Las rutas se declaran en `app/routes.ts`, con un segmento opcional `/:locale?`:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── about
│   │   │   ├── page.content.ts
│   │   │   └── page.tsx
│   │   ├── page.content.ts
│   │   └── page.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Configuración

Declara los idiomas de tu aplicación:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
<Tab label="Rutas del sistema de archivos" value="fs-routes">

### Arquitectura

`flatRoutes` lee las rutas en los nombres de archivo: un punto separa dos segmentos de la URL, y `($locale)` es la locale opcional:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── ($locale)._index.content.ts
│   │   ├── ($locale)._index.tsx
│   │   ├── ($locale).about.content.ts
│   │   └── ($locale).about.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file using flatRoutes
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Configuración

Declara los idiomas de tu aplicación:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
</Tabs>

> El mismo archivo define el modo de enrutamiento, las URLs traducidas, el nombre de la cookie y las demás opciones:

- [documentación de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

</Step>
<Step number={4} title="Integrar Intlayer en tu configuración de Vite">

Añade el plugin `intlayer()`:

```typescript fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [reactRouter(), intlayer()],
});
```

> Compila tus archivos de contenido y los vigila durante el desarrollo.

</Step>
<Step number={5} title="Configurar rutas de React Router v7">

<Tabs group="routing-type">
<Tab label="Enrutamiento basado en configuración" value="config-based">

Empieza cada ruta con el segmento opcional `/:locale?`:

```typescript fileName="app/routes.ts"
import { route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("/:locale?", "routes/page.tsx"), // Página de inicio localizada
  route("/:locale?/about", "routes/about/page.tsx"), // Página acerca de localizada
] satisfies RouteConfig;
```

</Tab>
<Tab label="Rutas del sistema de archivos" value="fs-routes">

Deja que `flatRoutes` lea los nombres de archivo:

```typescript fileName="app/routes.ts"
import type { RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

const routes: RouteConfig = flatRoutes({
  // Ignora los archivos de declaración de contenido para que no se traten como rutas
  ignoredRouteFiles: ["**/*.content.*"],
});

export default routes;
```

> `ignoredRouteFiles` evita que los archivos de contenido se conviertan en rutas.

</Tab>
</Tabs>

</Step>
<Step number={6} title="Crear componentes de diseño">

El loader raíz lee la locale en la URL, y `Layout` la pasa a `IntlayerProvider`.

#### Layout raíz

```tsx fileName="app/root.tsx"
import { getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "react-intlayer";
import {
  data,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import type { Route } from "./+types/root";

// ... Código de App, links y ErrorBoundary sin cambios

export async function loader({ request }: Route.LoaderArgs) {
  const locale = getLocaleFromPath(request.url);

  if (!locale) {
    throw data("Language not supported", { status: 404 });
  }

  return { locale };
}

export function Layout({
  children,
}: { children: React.ReactNode } & Route.ComponentProps) {
  const data = useLoaderData<typeof loader>();
  const { locale } = data ?? {};

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <Meta />
        <Links />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={7} title="Declara tu contenido">

Declara el texto de la página en un archivo junto a ella, en cada idioma:

```tsx fileName="app/routes/page.content.ts"
import { t, type Dictionary } from "intlayer";

const pageContent = {
  key: "page",
  content: {
    title: t({
      es: "Bienvenido a React Router v7 + Intlayer",
      en: "Welcome to React Router v7 + Intlayer",
      fr: "Bienvenue sur React Router v7 + Intlayer",
    }),
    description: t({
      es: "Cree aplicaciones multilingües fácilmente usando React Router v7 y Intlayer.",
      en: "Build multilingual applications with ease using React Router v7 and Intlayer.",
      fr: "Créez des applications multilingues facilement avec React Router v7 et Intlayer.",
    }),
    aboutLink: t({
      es: "Aprender Sobre Nosotros",
      en: "Learn About Us",
      fr: "En savoir plus sur nous",
    }),
    homeLink: t({
      es: "Inicio",
      en: "Home",
      fr: "Accueil",
    }),
  },
} satisfies Dictionary;

export default pageContent;
```

> Los archivos de contenido pueden estar en cualquier parte del proyecto: las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) definen dónde los busca Intlayer.

> Con el enrutamiento por sistema de archivos, llama a este archivo `app/routes/($locale)._index.content.ts`.

> Para más detalles, consulte la [documentación de declaración de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md).

- [documentación de declaración de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)

</Step>
<Step number={8} title="Crea componentes que tengan en cuenta la locale">

Elige uno de estos tres enfoques: un pequeño componente (el más ligero), `localize()` (conserva los tipos del router) o la opción `navigation` del plugin (sin cambiar imports, para apps existentes).

<Tabs group="localized-link">
  <Tab label="Componente" value="component">

Un componente que localiza su destino con `localizeHref`:

```tsx fileName="app/components/localized-link.tsx"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { Link, type LinkProps } from "react-router";

export const LocalizedLink = ({ to, ...props }: LinkProps) => {
  const { locale } = useLocale();

  return <Link {...props} to={localizeHref(to, locale)} />;
};
```

- Los enlaces externos, las rutas relativas (`#faq`, `../`) y los archivos (`/logo.png`) se mantienen tal cual.

Desde el código, localiza el destino de la misma forma. Con el hook siguiente, `navigate("/about")` lleva a `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { type NavigateOptions, type To, useNavigate } from "react-router";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: To, options?: NavigateOptions) =>
    navigate(localizeHref(to, locale), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Envuelve `Link` (`react-router`) con `localize`: conserva sus props y sus tipos, y localiza las URLs internas para el idioma actual. Un usuario francófono que hace clic en `/about` llega a `/fr/about`.

```tsx fileName="app/components/localized-link.tsx"
import { localize } from "react-intlayer/navigation";
import { Link } from "react-router";

export const LocalizedLink = localize(Link);
```

- Los enlaces externos, las rutas relativas (`#faq`, `../`) y los archivos (`/logo.png`) se mantienen tal cual.
- Pasa `locale` para enlazar a otro idioma: `<LocalizedLink to="/about" locale="es">` enlaza a `/es/about`.

`localize` también envuelve los hooks de navegación. Con el hook siguiente, `navigate("/about")` lleva a `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localize } from "react-intlayer/navigation";
import { useNavigate } from "react-router";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

La opción `navigation` localiza `Link`, `NavLink`, `Navigate`, `useNavigate` (`react-router`) en el build, solo en tu código: los imports no cambian y `<Link to="/about">` lleva a `/fr/about`.

```ts fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { reactRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [reactRouter(), intlayer({ navigation: reactRouterNavigation() })],
});
```

Con el plugin, los enlaces siguen el idioma actual. Para un enlace a otro idioma, como en un selector de idioma, usa `localize()` y su prop `locale` (pestaña anterior).

  </Tab>
</Tabs>

</Step>
<Step number={9} title="Usa Intlayer en tus páginas">

Lee el contenido con `useIntlayer` en el componente, y con `getIntlayer` en `meta`. Gracias a `validatePrefix`, el loader devuelve un 404 para un idioma que no admites, como `/xx`.

#### Página de inicio localizada

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/routes/page.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/page";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/routes/($locale)._index.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/($locale)._index";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
</Tabs>

> Para aprender más sobre el hook `useIntlayer`, consulta la [documentación](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useIntlayer.md).

- [Documentación del Hook useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useIntlayer.md)

> Si tu aplicación ya existe, el compilador y el comando `extract` sacan el texto de tus componentes (paso 13):

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)
- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)

</Step>
<Step number={10} title="Crear un componente Locale Switcher">

Cada enlace abre la página actual en otro idioma, y `setLocale` guarda la elección para la próxima visita. El componente lee un archivo de contenido `locale-switcher` con un solo campo, `localeSwitcherLabel`:

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* Locale - p. ej. FR */}
              {localeItem}
            </span>
            <span>
              {/* Idioma en la configuración regional actual - p. ej. Francés con la configuración regional actual establecida en Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Idioma en su propia configuración regional - p. ej. Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Idioma en inglés - p. ej. French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            reloadDocument // Recarga la página para aplicar la nueva configuración regional
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* Locale - p. ej. FR */}
              {localeItem}
            </span>
            <span>
              {/* Idioma en la configuración regional actual - p. ej. Francés con la configuración regional actual establecida en Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Idioma en su propia configuración regional - p. ej. Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Idioma en inglés - p. ej. French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
</Tabs>

> Para aprender más sobre el hook `useLocale`, consulta la [documentación](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useLocale.md).

- [Documentación del Hook useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Agregar gestión de atributos HTML">

Este hook actualiza `lang` y `dir` en la etiqueta `<html>` cuando cambia el idioma. `dir` importa en los idiomas que se escriben de derecha a izquierda, como el árabe:

```tsx fileName="app/hooks/useI18nHTMLAttributes.tsx"
import { getHTMLTextDir } from "intlayer";
import { useEffect } from "react";
import { useLocale } from "react-intlayer";

export const useI18nHTMLAttributes = () => {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getHTMLTextDir(locale);
  }, [locale]);
};
```

Llámalo en el componente `App` de `app/root.tsx`:

```tsx fileName="app/root.tsx"
import { Outlet } from "react-router";
import { useI18nHTMLAttributes } from "./hooks/useI18nHTMLAttributes";

export default function App() {
  useI18nHTMLAttributes();

  return <Outlet />;
}
```

</Step>
<Step number={12} title="Agregar middleware">

Desde la v9, el plugin `intlayer()` incluye un proxy. En una URL sin locale, lee la cookie de locale, luego los idiomas del navegador, y redirige al idioma correcto. Usa `ignore` para no tocar tus rutas de API.

> `react-router-serve` no ejecuta el proxy: las URLs localizadas siguen funcionando, pero los visitantes no son redirigidos. Para redirigir a los visitantes también en producción, usa un build de Nitro, que incluye el proxy. En tu propio servidor Node.js, monta [`createIntlayerProxyHandler()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/vite-intlayer/intlayerProxy.md) de `vite-intlayer` como middleware y mueve el paquete a `dependencies`.

> Para desactivarlo, pon `routing.enableProxy` a `false` en `intlayer.config.ts`.

- [notas de la versión v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/releases/v9.md)

```typescript {9,10,11} fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    reactRouter(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={13} title="Extraer el contenido de tus componentes" isOptional={true}>

En una aplicación existente, no tienes que mover el texto a mano.

`intlayer extract` lo saca de tus componentes y escribe un archivo `.content` junto a cada uno. El compilador hace lo mismo en cada build.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)
- [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)

Las opciones están en la sección `compiler` de `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Resto de tu configuración
  compiler: {
    /**
     * Indica si el compilador debe estar habilitado.
     */
    enabled: true,

    /**
     * Indica si los componentes deben guardarse después de ser transformados.
     *
     * - Si es `true`, el compilador reescribirá el archivo de componente en el disco. Entonces la transformación será permanente, y el compilador saltará la transformación para el próximo proceso. De esta manera, el compilador puede transformar la aplicación y luego puede ser removido.
     *
     * - Si es `false`, el compilador inyectará la llamada de función `useIntlayer()` en el código solo en la salida de compilación, y mantendrá la base de código intacta. La transformación se realizará solo en memoria.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Extract command'>

Ejecuta el extractor para transformar tus componentes y extraer el contenido

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value='Babel compiler'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> El compilador forma parte del plugin `intlayer()`: no hay nada que añadir.

 </Tab>
 <Tab value='intlayer < 9'>

Actualiza tu `vite.config.ts` para incluir el plugin `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Agrega el plugin compilador
  ],
});
```

 </Tab>
 </Tabs>

Después compila la aplicación, o iníciala en desarrollo:

```bash packageManager="npm"
npm run build # O npm run dev
```

```bash packageManager="pnpm"
pnpm run build # O pnpm run dev
```

```bash packageManager="yarn"
yarn build # O yarn dev
```

```bash packageManager="bun"
bun run build # O bun run dev
```

 </Tab>
</Tabs>

</Step>

</Steps>

## Configurar TypeScript

Incluye los tipos generados para tener autocompletado y errores de tipo en tu contenido.

`intlayer init` lo hace por ti:

```json5 fileName="tsconfig.json"
{
  // ... tus configuraciones existentes
  include: [
    // ... tus includes existentes
    ".intlayer/**/*.ts", // Incluye los tipos autogenerados
  ],
}
```

## Configuración de Git

La carpeta `.intlayer` se genera a partir de tus archivos de contenido, así que déjala fuera de Git.

`intlayer init` lo hace por ti:

```plaintext fileName=".gitignore"
# Ignorar los archivos generados por Intlayer
.intlayer
```

## Extensión de VS Code

Instala la extensión de Intlayer para VS Code:

- [Instalar desde el VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 sobre useIntlayer en Home.tsx abre el archivo de contenido home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Esta extensión proporciona:

- **Autocompletado** para claves de traducción.
- **Detección de errores en tiempo real** para traducciones faltantes.
- **Vistas previas en línea** del contenido traducido.
- **Acciones rápidas** para crear y actualizar traducciones fácilmente.

La extensión también extrae el texto de un componente y ejecuta `build`, `fill` y `test` desde su propia pestaña. En otros editores, el [servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md) aporta la navegación y el autocompletado.

- [documentación de la Extensión de Intlayer para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)

## Ir Más Lejos

Los traductores pueden editar el texto en la propia aplicación, o fuera del código en Intlayer Studio:

![Editor visual: un texto seleccionado en la aplicación, con sus valores en inglés, francés y español en un panel lateral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

## Referencias de Documentación

- [Documentación de Intlayer](https://intlayer.org)
- [Documentación de React Router v7](https://reactrouter.com/)
- [Hook useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useIntlayer.md)
- [Hook useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useLocale.md)
- [Declaración de Contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)
- [Configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

Tu aplicación React Router v7 ya tiene una URL por idioma, contenido tipado y un selector de idioma.

## Preguntas frecuentes

<FAQ>

<Question title="¿Cuáles son las diferentes soluciones disponibles para internacionalizar una aplicación React Router v7?">

React Router v7 no incluye una capa de mensajes, por lo que debes emparejarla con una biblioteca i18n:

- **`react-i18next` / `i18next`**: Maduras, pero sin tipado por defecto y cargadas por namespace entero.
- **`react-intl`** y **`Lingui`**: Bundles más ligeros y algo de tipado, pero los catálogos siguen centralizados.
- **`Intlayer`**: El tipado, el tree shaking y las herramientas de edición usan los mismos archivos de contenido.

Consulta [por qué Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/interest_of_intlayer.md) y el [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md).

- [por qué Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)

</Question>
<Question title="¿Cuánto tamaño adicional agrega i18n al bundle de React Router?">

En TanStack Start, la biblioteca pesa 4,8 KB en gzip, frente a 13,0 KB de `use-intl` y 20,0 KB de `react-i18next` ([benchmark de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)). El resto es tu texto: carga un idioma a la vez con los [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md) y elimina los campos sin usar con la opción `purge` ([optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md)).

- [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md)
- [optimización de bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)

</Question>
<Question title="¿Puedo migrar desde `react-i18next` o `react-intl` sin reescribir mis componentes?">

Sí. Los [adaptadores compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md) exponen la misma API que `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` y `Lingui`, pero leen los diccionarios de Intlayer. Tus componentes se quedan como están. Para pasar a `useIntlayer` poco a poco, sigue las [guías de migración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration.md).

- [guía de migración de react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_react-i18next_to_intlayer.md)
- [guía de migración de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_i18next_to_intlayer.md)
- [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)

</Question>
<Question title="¿Puedo mantener mis archivos de traducción JSON existentes?">

Sí. Apunta una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) a tus archivos JSON o gettext PO, e Intlayer los lee y los escribe en su sitio. En v9, usa los plugins [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md) y [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md). Los archivos `.content` también se pueden separar [por idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md).

- [plugin de sincronización JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md)
- [plugin de sincronización PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md)
- [archivos por localidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md)

</Question>
<Question title="¿Tengo que mover mi contenido clave por clave?">

No. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md) extrae el texto de tus componentes y escribe un archivo `.content` junto a cada uno.

El [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) hace lo mismo en cada build.

- [Compilador de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)

El texto que solo existe en runtime, como los mensajes de una API, aún hay que declararlo.

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)

</Question>
<Question title="¿Qué herramientas de editor e IA están disponibles?">

Cinco piezas, todas opcionales:

- **[Extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)**: abre el archivo de contenido de una clave `useIntlayer`, extrae el texto de un componente y ejecuta `build`, `fill` y `test`.
- **[Servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**: la misma navegación en otros editores, con vista previa y autocompletado de claves.
- **[Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)**: permite a tu asistente de IA leer la documentación actual y ejecutar comandos como `intlayer fill`.
- **[Habilidades de agente](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)**: enseñan a tu agente de IA tu configuración de enrutamiento y los tipos de contenido.
- **[Plugin ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/eslint.md)**: la regla `no-raw-text` señala el texto escrito directamente en el código.

</Question>
<Question title="¿Cómo agrego un segmento de localidad a mis rutas?">

Empieza la ruta con `/:locale?`, o llama al archivo `($locale).about.tsx` con el enrutamiento por sistema de archivos (paso 5). En el loader, `validatePrefix` te permite devolver un 404 para un idioma que no admites (paso 9).

</Question>
<Question title="¿Tengo que poner la localidad en la URL?">

No. `routing.mode` acepta `"prefix-no-default"` (por defecto: `/about` y `/fr/about`), `"prefix-all"`, `"no-prefix"` y `"search-params"`. Cada idioma también puede tener [su propio dominio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/custom_domains.md). En todos los casos, `getMultilingualUrls` genera los enlaces `hreflang`. Consulta la [configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md).

- [referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

</Question>
<Question title="¿Funciona con React Router en modo framework, con SSR y loaders?">

Sí. El contenido está en el HTML que envía el servidor. En un loader o una action, pasa `params.locale` a `getIntlayer`, como hace `meta` en el paso 9. En la navegación del lado del cliente, `LocalizedLink` conserva el idioma.

</Question>
<Question title="¿Cómo agrego etiquetas hreflang para SEO?">

Construye las URLs con `getMultilingualUrls` y devuélvelas desde la función `meta` de la ruta con una entrada `x-default`. Para el sitemap, `generateSitemap` escribe los mismos enlaces. Declara su ruta con `route("/sitemap.xml", "routes/sitemap.ts")`.

</Question>
<Question title="¿Cómo construyo un selector de idioma que se mantenga en la página actual?">

Quita la locale de la ruta actual con `getPathWithoutLocale` y pasa el resultado a `getLocalizedUrl` (paso 10). Para conservar los parámetros de la URL, añade a la ruta el `search` de `useLocation`. Para conservar la posición de scroll, añade `preventScrollReset` al `Link`.

</Question>
<Question title="¿Cómo traduzco la aplicación automáticamente con IA?">

Ejecuta [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md). Traduce el contenido que falta con tu propio proveedor de IA y tu clave de API. En [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md), añade `--git-diff` para traducir solo lo que ha cambiado en la rama.

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md)
- [integración de CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md)

</Question>
<Question title="¿Intlayer soporta plurales, género y texto enriquecido?">

Sí: [formas plurales](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/plurial.md), [contenido basado en género](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/gender.md), condiciones, [inserciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md), y [formateadores](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/formatters.md) para números, fechas y monedas.

- [formas plurales](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/plurial.md)
- [contenido basado en género](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/gender.md)
- [inserciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md)
- [formateadores](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/formatters.md)

</Question>
<Question title="¿Cómo pueden los traductores editar el contenido sin tocar el código?">

En el [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md), hacen clic en un texto de la aplicación en ejecución y el cambio se escribe en tus archivos de contenido. En [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md), el contenido se gestiona fuera del código, y [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md) actualiza la aplicación sin desplegar.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Question>
<Question title="¿Cuál es el costo del editor visual? ¿Es excesivo si no lo necesito?">

Ninguno si no activas el [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md).

- [editor visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)

Una vez activado, añade unos 5 KB, que solo se cargan cuando el editor está en uso. La interfaz en sí se ejecuta en una aplicación aparte.

</Question>
<Question title="¿Es Intlayer gratuito y de código abierto?">

Sí, bajo la licencia Apache 2.0, proyectos comerciales incluidos. Esto cubre la biblioteca, la CLI, el compilador y el editor visual. La versión alojada de Intlayer Studio es un servicio de pago opcional, y puedes [alojarla tú mismo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md).

- [ser autohospedado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)

</Question>

</FAQ>
