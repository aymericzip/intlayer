---
createdAt: 2025-09-09
updatedAt: 2026-12-23
priority: 10
title: "TanStack Start i18n - Guía completa para traducir tu aplicación"
description: "Configura Intlayer en TanStack Start: parámetro de locale en las rutas, contenido traducido compatible con SSR, metadatos head localizados, hreflang y sitemap."
keywords:
  - Internacionalización
  - Documentación
  - Intlayer
  - Tanstack Start
  - React
  - i18n
  - TypeScript
  - Enrutamiento por configuración regional
  - Sitemap
slugs:
  - doc
  - environment
  - tanstack-start
applicationTemplate: https://github.com/aymericzip/intlayer-tanstack-start-template
applicationShowcase: https://tanstack-start.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=_XTdKVWaeqg
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Responder con un estado 404 real a los prefijos y rutas desconocidos. Usar reglas de contenido en lugar de `contentDir` y `compiler.output`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Leer los metadatos con `await getIntlayer`, que reemplaza a `getIntlayerAsync` (obsoleto). Usar `localize` para los enlaces y la navegación localizados"
  - version: 9.8.2
    date: 2026-11-17
    changes: "Conservar los destinos relativos y los reducers de params en LocalizedLink, ignorar los clics con teclas modificadoras en el selector de idioma"
  - version: 9.4.0
    date: 2026-08-25
    changes: "Comparar la resolución estática, dinámica y dinámica cacheada de los diccionarios de metadatos en las funciones head de las rutas"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Actualizar el uso de la API useIntlayer de Solid para el acceso directo a las propiedades"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Añadir comando init"
  - version: 7.4.0
    date: 2025-12-11
    changes: "Introducir validatePrefix y añadir el paso 14: Gestión de páginas 404 con rutas localizadas."
  - version: 7.3.9
    date: 2025-12-05
    changes: "Añadir el paso 13: Obtener la configuración regional en tus acciones del servidor (Opcional)"
  - version: 7.2.3
    date: 2025-11-18
    changes: "Añadir el paso 13: Adaptar Nitro"
  - version: 7.1.0
    date: 2025-11-17
    changes: "Corregir prefijo por defecto añadiendo la función getPrefix, useLocalizedNavigate, LocaleSwitcher y LocalizedLink."
  - version: 6.5.2
    date: 2025-10-03
    changes: "Actualizar documento"
  - version: 5.8.1
    date: 2025-09-09
    changes: "Añadido para Tanstack Start"
author: aymericzip
---

# Traduce tu sitio web Tanstack Start usando Intlayer

## Tabla de contenidos

<TOC/>

Añade Intlayer a una aplicación TanStack Start: una URL por idioma (`/about`, `/fr/about`), páginas y metadatos traducidos, un selector de idioma y un sitemap localizado. El contenido está tipado con TypeScript.

## ¿Por qué Intlayer en lugar de alternativas?

Qué hace Intlayer de forma distinta a `react-i18next`, `use-intl` y `paraglide`:

<AccordionGroup>
<Accordion header="Soporte completo de TanStack Start">

Intlayer está completamente optimizado para TanStack Start y proporciona **enrutamiento multilingüe**, **administración de cookies**, **generación de mapas de sitio**, **carga de contenido dinámico** y todas las funciones necesarias para escalar sus esfuerzos de internacionalización (i18n).

</Accordion>
<Accordion header="Tamaño del bundle">

Una página carga solo el contenido que usan sus componentes, no un archivo JSON entero. Así se reduce el tamaño de tu bundle y de tus páginas.

</Accordion>
<Accordion header="Mantenibilidad">

Determinar el alcance del contenido de su aplicación **facilita el mantenimiento** para aplicaciones a gran escala. Puede duplicar o eliminar una sola carpeta de funciones sin la carga mental de revisar todo el código base de contenido. Además, Intlayer está **completamente escrito** para garantizar la precisión de su contenido.

</Accordion>
<Accordion header="Agente de IA">

La ubicación conjunta de contenido **reduce el contexto necesario** para los modelos de lenguajes grandes (LLM). Intlayer también viene con un conjunto de herramientas, como una **CLI** para comprobar si faltan traducciones,**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)** y **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)**, para que la experiencia del desarrollador (DX) sea aún más fluida para los agentes de IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)

</Accordion>
<Accordion header="Automatización">

`intlayer fill` traduce el contenido que falta, también en tu CI/CD, con el LLM que elijas: solo pagas a tu proveedor de IA. El compilador extrae el texto de tus componentes, e Intlayer Studio traduce en segundo plano:

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Accordion>
<Accordion header="Actuación">

La conexión de archivos JSON masivos a componentes puede provocar problemas de rendimiento y reactividad. Intlayer optimiza la carga de su contenido en el momento de la compilación.

</Accordion>
<Accordion header="Escalando sin ningún desarrollador">

Más que una simple solución i18n, Intlayer proporciona un **[editor visual] autohospedado(https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)** e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)** para ayudarle a administrar su contenido multilingüe en **tiempo real**, lo que facilita la colaboración con traductores, redactores y otros miembros del equipo. El contenido se puede almacenar de forma local y/o remota.

- [Editor visual de Intlayer: edita el contenido en contexto](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![Tamaño de la biblioteca en TanStack Start (React), en gzip: 4,8 KiB para react-intlayer, 3,7 para lingui, 13,0 para use-intl y 20,0 para react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Medido en TanStack Start ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)). Para una comparación función por función, consulta [por qué Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/interest_of_intlayer.md).

## Guía paso a paso para configurar Intlayer en una aplicación Tanstack Start

<Tabs defaultTab="video">
  <Tab label="Vídeo" value="video">

<iframe title="¿La mejor solución i18n para Tanstack Start? Descubre Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/_XTdKVWaeqg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Código" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-tanstack-start-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cómo internacionalizar tu aplicación usando Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://tanstack-start.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-tanstack-start-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

Consulta la [Plantilla de Aplicación](https://github.com/aymericzip/intlayer-tanstack-start-template) en GitHub.

Parte de una app de TanStack Start existente, o crea una con la [guía de inicio rápido de TanStack Start](https://tanstack.com/start/latest/docs/framework/react/quick-start).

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
- añade el plugin `intlayer()` a `vite.config.ts` y evita que TanStack Router trate los archivos `.content` como rutas
- envuelve el documento raíz con `IntlayerProvider`, moviendo tus rutas a `{-$locale}` cuando el locale forma parte de la URL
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

  El paquete principal que proporciona herramientas de internacionalización para la gestión de la configuración, traducción, [declaración de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md), transpilación y [comandos CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md).

- **react-intlayer**
  El paquete que integra Intlayer con la aplicación React. Proporciona proveedores de contexto y hooks para la internacionalización de React.

- **vite-intlayer**
  Incluye el plugin de Vite para integrar Intlayer con el [empaquetador Vite](https://vite.dev/guide/why.html#why-bundle-for-production), así como el middleware para detectar la configuración regional preferida del usuario, gestionar cookies y manejar la redirección de URL.

</Step>
<Step number={3} title="Configuración de tu proyecto">

### Arquitectura

En esta arquitectura, todas las rutas localizadas están anidadas bajo el segmento de ruta `{-$locale}`. Este enfoque garantiza que cada idioma tenga una URL dedicada, al tiempo que permite el prefijo automático de locale, la validación y la optimización para SEO.

```bash
.
├── src
│   ├── components
│   │   ├── Header.tsx
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   └── localized-link.tsx
│   ├── hooks
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── {-$locale}
│   │   │   ├── 404.content.ts
│   │   │   ├── 404.tsx
│   │   │   ├── about.content.ts
│   │   │   ├── about.tsx
│   │   │   ├── index.content.tsx
│   │   │   ├── index.tsx
│   │   │   └── route.tsx             # Locale layout & prefix validation
│   │   ├── __root.tsx                # Root route with IntlayerProvider
│   │   └── sitemap[.]xml.ts
│   ├── router.tsx
│   └── styles.css
├── intlayer.config.ts
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Configuración

Declara los idiomas de tu aplicación:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

import { Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

> A través de este archivo de configuración, puedes establecer URLs localizadas, redirección de middleware, nombres de cookies, la ubicación y extensión de tus declaraciones de contenido, desactivar los registros de Intlayer en la consola y más. Para obtener una lista completa de los parámetros disponibles, consulta la [documentación de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md).

- [documentación de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

</Step>
<Step number={4} title="Integrar Intlayer en tu configuración de Vite">

Añade el plugin `intlayer()`:

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config = defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});

export default config;
```

> El plugin de Vite `intlayer()` se utiliza para integrar Intlayer con Vite. Asegura la construcción de los archivos de declaración de contenido y los monitorea en modo desarrollo. Define variables de entorno de Intlayer dentro de la aplicación Vite. Además, proporciona alias para optimizar el rendimiento.

</Step>
<Step number={5} title="Crear el diseño raíz">

`useParams` lee el locale de la URL, que define `lang` y `dir` en `<html>` y alimenta `IntlayerProvider`:

```tsx fileName="src/routes/__root.tsx"
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { defaultLocale, getHTMLTextDir, validatePrefix } from "intlayer";
import { type ReactNode } from "react";
import { IntlayerProvider } from "react-intlayer";

const localeRoute = getRouteApi("/{-$locale}");

export const Route = createRootRouteWithContext<{}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        content: "width=device-width, initial-scale=1",
        name: "viewport",
      },
      {
        title: "TanStack Start Starter",
      },
    ],
  }),

  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={6} title="Crear el diseño de configuración regional">

Crea un diseño que maneje el prefijo de configuración regional y realice la validación.

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";

export const Route = createFileRoute("/{-$locale}")({
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // No es un idioma declarado (`/xx`, `/concept`): responder 404 en el sitio, sin redirección
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
});
```

> Aquí, `{-$locale}` es un parámetro de ruta dinámica que se reemplaza con la configuración regional actual. Esta notación hace que el espacio sea opcional, permitiendo que funcione con modos de enrutamiento como `'prefix-no-default'`, etc.

> Ten en cuenta que este espacio puede causar problemas si utilizas múltiples segmentos dinámicos en la misma ruta (por ejemplo, `/{-$locale}/otra-ruta/$otroCaminoDinamico/...`).
> Para el modo `'prefix-all'`, es posible que prefieras cambiar el espacio a `$locale` en su lugar.
> Para el modo `'no-prefix'` o `'search-params'`, puedes eliminar el espacio por completo.

</Step>
<Step number={7} title="Declarar tu contenido">

Crea y gestiona tus declaraciones de contenido para almacenar traducciones:

```tsx fileName="src/contents/page.content.ts"
import type { Dictionary } from "intlayer";

import { t } from "intlayer";

const appContent = {
  content: {
    links: {
      about: t({
        en: "About",
        es: "Acerca de",
        fr: "À propos",
      }),
      home: t({
        en: "Home",
        es: "Inicio",
        fr: "Accueil",
      }),
    },
    meta: {
      title: t({
        en: "Welcome to Intlayer + TanStack Router",
        es: "Bienvenido a Intlayer + TanStack Router",
        fr: "Bienvenue à Intlayer + TanStack Router",
      }),
      description: t({
        en: "This is an example of using Intlayer with TanStack Router",
        es: "Este es un ejemplo de uso de Intlayer con TanStack Router",
        fr: "Ceci est un exemple d'utilisation d'Intlayer avec TanStack Router",
      }),
    },
  },
  key: "app",
} satisfies Dictionary;

export default appContent;
```

> Tus declaraciones de contenido pueden definirse en cualquier lugar de tu aplicación: se leen todos los archivos `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` del proyecto. Para restringir dónde se buscan, usa las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md).

> Para más detalles, consulta la [documentación de declaración de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md).

- [documentación de declaración de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)

</Step>
<Step number={8} title="Crear componentes y hooks conscientes de la configuración regional">

Elige uno de estos tres enfoques: un pequeño componente (el más ligero), `localize()` (conserva los tipos del router) o la opción `navigation` del plugin (sin cambiar imports, para apps existentes).

<Tabs group="localized-link">
  <Tab label="Componente" value="component">

Un componente que añade el segmento `{-$locale}` y establece el parámetro `locale`:

```tsx fileName="src/components/localized-link.tsx"
import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedLinkProps = Omit<LinkComponentProps, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const LocalizedLink = ({ to, locale, ...props }: LocalizedLinkProps) => {
  const { locale: currentLocale } = useLocale();
  const { localePrefix } = getPrefix(locale ?? currentLocale);

  return (
    <Link
      {...props}
      to={`/{-$locale}${to}` as LinkComponentProps["to"]}
      params={{ locale: localePrefix } as LinkComponentProps["params"]}
    />
  );
};
```

Desde el código, localiza el destino de la misma forma. Con el hook siguiente, `navigate({ to: "/about" })` lleva a `/fr/about`:

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { type NavigateOptions, useNavigate } from "@tanstack/react-router";
import { getPrefix, type LocalesValues } from "intlayer";
import { useLocale } from "react-intlayer";

type LocalizedNavigateOptions = Omit<NavigateOptions, "to"> & {
  to: string;
  locale?: LocalesValues;
};

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale: currentLocale } = useLocale();

  return ({ to, locale, ...options }: LocalizedNavigateOptions) =>
    navigate({
      ...options,
      to: `/{-$locale}${to}` as NavigateOptions["to"],
      params: {
        locale: getPrefix(locale ?? currentLocale).localePrefix,
      } as NavigateOptions["params"],
    });
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Envuelve el `Link` y el `navigate` de TanStack Router con `localize` para que naveguen en el idioma actual:

```tsx fileName="src/components/localized-link.tsx"
import { Link } from "@tanstack/react-router";
import { localize } from "react-intlayer/navigation";

export const LocalizedLink = localize(Link, { prefix: "{-$locale}" });
```

```tsx fileName="src/hooks/useLocalizedNavigate.ts"
import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { useLocale } from "react-intlayer";
import { localize } from "react-intlayer/navigation";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return useMemo(
    () => localize(navigate, { locale, prefix: "{-$locale}" }),
    [navigate, locale]
  );
};
```

`localize` conserva los tipos de TanStack, y `prefix` permite que `to` acepte tus rutas con o sin su segmento `{-$locale}`: se sugieren tanto `to="/about"` como `to="/{-$locale}/about"`, y una ruta desconocida es un error de tipo. Intlayer añade el prefijo y define el parámetro `locale`: `/fr/about` en francés, `/about` en el idioma por defecto.

- Pasa `locale` para enlazar a otro idioma: `<LocalizedLink to="/about" locale="es" />` enlaza a `/es/about`, y `navigate({ to: "/about", locale: "es" })` lleva allí.
- Una ruta calculada en tiempo de ejecución, como el `to={pathWithoutLocale}` del selector de idioma, se acepta y se localiza.
- `prefix` es el segmento que lleva el idioma en tus rutas: `"$locale"` bajo un segmento obligatorio (modo `prefix-all`). En los modos `no-prefix` y `search-params` se ignora: los destinos se mantienen y `search-params` añade `?locale=`.
- Con `prefix`, `params` y `search` no se comprueban frente al destino. Para conservar las comprobaciones de TanStack, usa `localize(Link)` sin `prefix` y escribe el patrón de ruta: `to="/{-$locale}/about"`.
- Los destinos relativos (`.`, `..`), otros sitios y los archivos se mantienen tal cual.

> `localize` funciona con cualquier componente o hook de router (`Link` y `NavLink` de React Router, `Link` y `useRouter` de Next.js...) y existe en cada paquete de framework de Intlayer. Para localizar de otra forma, pasa un mapper: `localize(Link, (props, { localizeHref }) => ({ ...props, to: localizeHref(props.to) }))`.

  </Tab>
  <Tab label="Plugin" value="plugin">

La opción `navigation` localiza `Link`, `Navigate`, `useNavigate` (`@tanstack/react-router`) en el build, solo en tu código: los imports no cambian y `<Link to="/{-$locale}/about">` lleva a `/fr/about`.

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { tanstackRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [
    intlayer({
      navigation: tanstackRouterNavigation({ prefix: "{-$locale}" }),
    }),
    tanstackStart(),
    viteReact(),
  ],
});
```

`prefix` es el segmento que lleva el idioma en tus rutas: `{-$locale}` en esta guía, `$locale` bajo un segmento obligatorio (modo `prefix-all`). Al arrancar, Intlayer te avisa si tus rutas no coinciden con él o con tu `routing.mode`.

Con el plugin, los enlaces siguen el idioma actual. Para un enlace a otro idioma, como en un selector de idioma, usa `localize()` y su prop `locale` (pestaña anterior).

  </Tab>
</Tabs>

#### ¿Qué enfoque debo elegir?

|                   | Componente                  | `localize()`                                                      | Plugin                                |
| ----------------- | --------------------------- | ----------------------------------------------------------------- | ------------------------------------- |
| Peso              | el más ligero               | ligero overhead en runtime, bundle algo más grande                | runtime ligero, conectado en el build |
| Tipado            | tan estricto como tus tipos | rutas verificadas, `params` y `search` sin verificar con `prefix` | `{-$locale}` obligatorio en cada `to` |
| Personalización   | total, el código es tuyo    | mediante un mapper                                                | solo opciones del preset              |
| Imports a cambiar | cada `Link` y `useNavigate` | cada `Link` y `useNavigate`                                       | ninguno                               |
| Ideal para        | control total               | código limpio con los tipos de TanStack                           | migrar una codebase existente         |

</Step>
<Step number={9} title="Utilizar Intlayer en tus páginas">

> Usa **`useIntlayer`** por defecto: es la forma recomendada de leer contenido dentro de los componentes, y el compilador lo resuelve a la locale que se está renderizando. Recurre a `getIntlayer` solo fuera del árbol de React: el `head` de las rutas, los loaders y las server functions.

Accede a tus diccionarios de contenido en toda tu aplicación:

#### Página de Inicio Localizada

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";

import { LocaleSwitcher } from "@/components/locale-switcher";
import { LocalizedLink } from "@/components/localized-link";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
});

function RouteComponent() {
  const content = useIntlayer("app");
  const navigate = useLocalizedNavigate();

  return (
    <div>
      <div>
        {content.meta.title}
        <LocaleSwitcher />
        <div>
          <LocalizedLink to="/">{content.links.home}</LocalizedLink>
          <LocalizedLink to="/about">{content.links.about}</LocalizedLink>
        </div>
        <div>
          <button onClick={() => navigate({ to: "/" })}>
            {content.links.home}
          </button>
          <button onClick={() => navigate({ to: "/about" })}>
            {content.links.about}
          </button>
        </div>
      </div>
    </div>
  );
}
```

> Si deseas usar tu contenido en un atributo `string`, como `alt`, `title`, `href`, `aria-label`, etc., puedes usar el valor de la función, como:
>
> ```tsx
> <img src={content.image.src.value} alt={content.image.value} />
> <img src={content.image.src.toString()} alt={content.image.toString()} />
> <img src={String(content.image.src)} alt={String(content.image)} />
> ```

> Para obtener más información sobre el hook `useIntlayer`, consulta la [documentación](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useIntlayer.md).

- [Documentación del Hook useIntlayer | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useIntlayer.md)

</Step>
<Step number={10} title="Crear un Componente de Selector de Idioma">

Crea un componente para permitir que los usuarios cambien de idioma:

```tsx fileName="src/components/locale-switcher.tsx"
import { useLocation } from "@tanstack/react-router";
import {
  getHTMLTextDir,
  getLocaleName,
  getPathWithoutLocale,
  Locales,
} from "intlayer";
import type { FC } from "react";
import { useLocale } from "react-intlayer";

import { LocalizedLink } from "./localized-link";

export const LocaleSwitcher: FC = () => {
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <LocalizedLink
            aria-current={localeEl === locale ? "page" : undefined}
            onClick={() => setLocale(localeEl)}
            locale={localeEl}
            to={pathWithoutLocale}
          >
            <span>
              {/* Idioma - p.ej. FR */}
              {localeEl}
            </span>
            <span>
              {/* Idioma en la localización actual - p.ej. Francés con la localización actual establecida a Locales.SPANISH */}
              {getLocaleName(localeEl, locale)}
            </span>
            <span dir={getHTMLTextDir(localeEl)} lang={localeEl}>
              {/* Idioma en su propia localización - p.ej. Français */}
              {getLocaleName(localeEl)}
            </span>
            <span dir="ltr" lang={Locales.ENGLISH}>
              {/* Idioma en inglés - p.ej. French */}
              {getLocaleName(localeEl, Locales.ENGLISH)}
            </span>
          </LocalizedLink>
        </li>
      ))}
    </ol>
  );
};
```

> Para obtener más información sobre el hook `useLocale`, consulta la [documentación](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useLocale.md).

- [Documentación del Hook useLocale | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Gestión de Atributos HTML">

Como en el paso 5, el componente raíz lee el locale de la URL y define `lang` y `dir` en `<html>`, en el servidor y en el cliente:

```tsx fileName="src/routes/__root.tsx"
const localeRoute = getRouteApi("/{-$locale}");

function RootDocument({ children }: { children: ReactNode }) {
  const params = localeRoute.useParams();
  const { localePrefix } = validatePrefix(params?.locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale}>
      {/* ... */}
    </html>
  );
}
```

</Step>
<Step number={12} title="Agregar middleware">

Desde la v9, el plugin `intlayer()` incluye un proxy. En una URL sin locale, lee la cookie de locale, luego los idiomas del navegador, y redirige al idioma correcto. Usa `ignore` para no tocar tus rutas de API. El proxy lee el locale de la URL y establece la cookie de locale. Si no se detecta ninguno, redirige al locale por defecto.

> Ten en cuenta que para usar `intlayerProxy` en producción, necesitas cambiar el package `vite-intlayer` de `devDependencies` a `dependencies`.

> Para desactivarlo, pon `routing.enableProxy` a `false` en `intlayer.config.ts`. Registrar `intlayerProxy()` por separado es opcional: se mantiene por compatibilidad con versiones anteriores y para las configuraciones que necesitan controlar el orden de los plugins.

- [notas de la versión v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/releases/v9.md)

```typescript fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    nitro(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

</Step>
<Step number={13} title="Internacionalizar tus Metadatos">

<Tabs>

<Tab label="Resolución estática" value="static">

`getIntlayer` se resuelve de forma sincrónica contra el diccionario **combinado**, el que contiene todas las localizaciones declaradas. `head` permanece sincrónico y no se espera nada, pero todo el diccionario multilingüe se extrae en el chunk de ruta enviado al navegador.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  head: ({ params }) => {
    const { locale = defaultLocale } = params;
    const path = "/"; // La ruta para esta página

    const metaContent = getIntlayer("app", locale);

    return {
      links: [
        // Enlace canónico: Apunta a la página localizada actual
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Informa a Google sobre todas las versiones localizadas
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: Para usuarios en idiomas no coincidentes
        // Define la localización de reserva predeterminada (normalmente tu idioma principal)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: metaContent.meta.title },
        { name: "description", content: metaContent.meta.description },
      ],
    };
  },
});
```

Mejor para diccionarios de metadatos pequeños, un puñado de localizaciones, o mientras prototipas.

</Tab>

<Tab label="Resolución dinámica" value="dynamic">

Con `await`, `getIntlayer` (disponible a partir de la **v9.11**) carga el chunk por locale del diccionario en lugar del diccionario combinado, cuando su `importMode` es `dynamic` o `fetch`. Así, una página solo envía la locale que renderiza.

Resuelve el diccionario en el `loader` de la ruta y léelo desde `loaderData` en `head`. Los loaders de las rutas coincidentes se ejecutan en paralelo, y `staleTime: Infinity` le dice a TanStack Router que el resultado nunca queda obsoleto, por lo que el chunk por localización se resuelve una sola vez y se sirve desde la caché del router después, dejando `head` sincrónico.

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createFileRoute } from "@tanstack/react-router";
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from "intlayer";

export const Route = createFileRoute("/{-$locale}/")({
  component: RouteComponent,
  // Resuelto en paralelo con las otras rutas coincidentes, fuera de la ruta crítica del head
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    return { metaContent: await getIntlayer("app", locale) };
  },
  // El diccionario nunca cambia para una localización dada: resuelve el chunk una sola vez
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    const { locale } = params;
    const path = "/"; // La ruta para esta página

    return {
      links: [
        // Enlace canónico: Apunta a la página localizada actual
        { rel: "canonical", href: getLocalizedUrl(path, locale) },

        // Hreflang: Informa a Google sobre todas las versiones localizadas
        ...localeMap(({ locale: mapLocale }) => ({
          rel: "alternate",
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),

        // x-default: Para usuarios en idiomas no coincidentes
        // Define la localización de reserva predeterminada (normalmente tu idioma principal)
        {
          rel: "alternate",
          hrefLang: "x-default",
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: loaderData?.metaContent.meta.title },
        {
          name: "description",
          content: loaderData?.metaContent.meta.description,
        },
      ],
    };
  },
});
```

> `head` puede ser llamado antes de que el loader se resuelva, por lo que `loaderData` se tipifica como posiblemente `undefined`. Mantén el optional chaining, o devuelve un título de reserva.

Mantienes el chunk por localización sin pagar su costo en la ruta crítica del head. El precio es la experiencia del desarrollador: el contenido debe pasarse explícitamente desde el loader al `head` a través de `loaderData`.

> ¿Por qué no hacer `await getIntlayer` directamente en `head`? `head` se vuelve a ejecutar en cada coincidencia de ruta, lo que genera solicitudes adicionales, y carga el chunk en la ruta crítica del renderizado del documento, lo que degrada el **LCP**.

</Tab>

</Tabs>

#### ¿Qué resolución debo elegir?

|                           | Resolución estática          | Resolución dinámica                      |
| ------------------------- | ---------------------------- | ---------------------------------------- |
| API                       | `getIntlayer`                | `await getIntlayer` en `loader` (v9.11+) |
| Firma de `head`           | síncrona                     | síncrona, lee `loaderData`               |
| Locales enviadas          | todas las locales declaradas | solo la locale solicitada                |
| Navegaciones en cliente   | nada que resolver            | servido desde la caché del router        |
| Experiencia de desarrollo | la más simple                | contenido pasado por `loaderData`        |

</Step>
<Step number={14} title="Recuperar la localización en tus acciones de servidor">

En las server functions y los endpoints de API, `getLocale` de `intlayer` lee el locale de la petición.

Aquí hay un ejemplo usando funciones de servidor de TanStack Start:

```tsx fileName="src/routes/{-$locale}/index.tsx"
import { createServerFn } from "@tanstack/react-start";
import {
  getRequestHeader,
  getRequestHeaders,
} from "@tanstack/react-start/server";
import { getCookie, getIntlayer, getLocale } from "intlayer";

export const getLocaleServer = createServerFn().handler(async () => {
  const locale = await getLocale({
    // Obtén la cookie de la solicitud (por defecto: 'INTLAYER_LOCALE')
    getCookie: (name) => {
      const cookieString = getRequestHeader("cookie");

      return getCookie(name, cookieString);
    },
    // Obtén el encabezado de la solicitud (por defecto: 'x-intlayer-locale')
    // Fallback usando negociación Accept-Language
    getHeader: (name) => getRequestHeader(name),
  });

  // Recupera contenido usando getIntlayer()
  const content = getIntlayer("app", locale);

  return { locale, content };
});
```

</Step>
<Step number={15} title="Gestionar páginas no encontradas">

Cuando un usuario visita una página que no existe, puedes mostrar una página de no encontrado personalizada y el prefijo de configuración regional puede afectar la forma en que se activa la página de no encontrado.

#### Entender el manejo de 404 de TanStack Router con prefijos de configuración regional

Las rutas localizadas necesitan tres piezas:

1. **Ruta 404 dedicada**: Una ruta específica para mostrar la interfaz de usuario 404.
2. **Validación a nivel de ruta**: Valida los prefijos de idioma y responde 404 para los desconocidos
3. **Ruta catch-all**: Captura cualquier ruta no coincidente dentro del segmento de configuración regional.

```tsx fileName="src/routes/{-$locale}/404.tsx"
import { createFileRoute } from "@tanstack/react-router";

// Esto crea una ruta dedicada /[locale]/404
// Se utiliza tanto como una ruta directa como importada como componente en otros archivos
export const Route = createFileRoute("/{-$locale}/404")({
  component: NotFoundComponent,
});

// Exportado por separado para que `route.tsx` pueda usarlo como `notFoundComponent`
export function NotFoundComponent() {
  return (
    <div>
      <h1>404</h1>
    </div>
  );
}
```

```tsx fileName="src/routes/{-$locale}/route.tsx"
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { validatePrefix } from "intlayer";
import { NotFoundComponent } from "./404";

export const Route = createFileRoute("/{-$locale}")({
  // beforeLoad se ejecuta antes de que la ruta se renderice (tanto en el servidor como en el cliente)
  // Es el lugar ideal para validar el prefijo de configuración regional
  beforeLoad: ({ params }) => {
    const { localePrefix } = validatePrefix(params.locale);

    // No es un idioma declarado (`/xx`, `/concept`): responder 404 en el sitio, sin redirección
    if (localePrefix !== params.locale) throw notFound();
  },
  component: Outlet,
  // notFoundComponent se llama cuando una ruta hija no existe
  // p. ej., /en/pagina-inexistente activa esto dentro del diseño /en
  notFoundComponent: NotFoundComponent,
});
```

```tsx fileName="src/routes/{-$locale}/$.tsx"
import { createFileRoute, notFound } from "@tanstack/react-router";

// La ruta $ (splat/catch-all) coincide con cualquier ruta que no coincida con otras rutas
// p. ej., /en/algun/camino/profundo/anidado/invalido
// Esto garantiza que TODAS las rutas no coincidentes dentro de una configuración regional muestren la página 404
// Sin esto, las rutas profundas no coincidentes podrían mostrar una página en blanco o un error
export const Route = createFileRoute("/{-$locale}/$")({
  // `notFound()` muestra el `notFoundComponent` del layout y envía un estado 404
  loader: () => {
    throw notFound();
  },
});
```

</Step>
<Step number={16} title="Extraer el contenido de tus componentes" isOptional={true}> isOptional={true}>

Si tienes una base de código existente, transformar miles de archivos puede llevar mucho tiempo.

`intlayer extract` lo saca de tus componentes y escribe un archivo `.content` junto a cada uno. El compilador hace lo mismo en cada build.

- [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)
- [extractor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)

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
     * Indica si los componentes deben guardarse después de ser transformados. De esa manera, el compilador se puede ejecutar solo una vez para transformar la aplicación y luego se puede eliminar.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value="Comando de extracción">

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
 <Tab value="Compilador Babel">

 <Tabs>
 <Tab value='intlayer >= 9'>

> Since v9, the `intlayerCompiler` is included in the `intlayer` plugin. So you don't need to add it manually.

 </Tab>
 <Tab value='intlayer < 9'>

Actualiza tu archivo `vite.config.ts` para incluir el plugin `intlayerCompiler` :

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

Compila tu aplicación para transformar tus componentes y extraer el contenido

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
bun run build # Or bun run dev
```

 </Tab>
</Tabs>

</Step>
<Step number={17} title="Generar un Sitemap">

Intlayer viene con un generador de sitemap integrado para ayudarte a crear fácilmente un sitemap para tu aplicación. Maneja las rutas localizadas y agrega los metadatos necesarios para los motores de búsqueda.

> El sitemap generado por Intlayer admite el espacio de nombres `xhtml:link` (Hreflang XML Extensions). A diferencia de los generadores de sitemap predeterminados que solo enumeran URL sin procesar, Intlayer crea automáticamente los enlaces bidireccionales necesarios entre todas las versiones de idioma de una página (por ejemplo, `/about`, `/fr/about` y `/es/about`). Esto garantiza que los motores de búsqueda indexen y sirvan correctamente la versión de idioma adecuada a la audiencia adecuada.

Para usarlo, primero debes configurar tu archivo `vite.config.ts` para habilitar el prerrenderizado de tus rutas localizadas y deshabilitar la generación de sitemap predeterminada de TanStack Start.

```typescript fileName="vite.config.ts"
import { localeFlatMap } from "intlayer";
// ... otras importaciones

export const pathList = ["", "/about", "/404"];

const localizedPages = localeFlatMap(({ urlPrefix }) =>
  pathList.map((path) => ({
    path: `${urlPrefix}${path}`,
    prerender: {
      enabled: true,
    },
  }))
);

export default defineConfig({
  plugins: [
    // ... otros plugins
    tanstackStart({
      // ... otras configuraciones
      sitemap: {
        enabled: false,
      },
      prerender: {
        enabled: true,
        crawlLinks: false,
        concurrency: 10,
      },
      pages: localizedPages,
    }),
  ],
});
```

Luego, crea una ruta `src/routes/sitemap[.]xml.ts` que use la función `generateSitemap`:

```typescript fileName="src/routes/sitemap[.]xml.ts"
import { createFileRoute } from "@tanstack/react-router";
import { generateSitemap } from "intlayer";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: "/", changefreq: "daily", priority: 1.0 },
            { path: "/about", changefreq: "monthly", priority: 0.8 },
          ],
          { siteUrl: "https://example.com" }
        );

        return new Response(sitemap, {
          headers: { "Content-Type": "application/xml" },
        });
      },
    },
  },
});
```

</Step>
<Step number={18} title="Configurar TypeScript">

Intlayer utiliza la ampliación de módulos para obtener los beneficios de TypeScript y fortalecer tu base de código. Incluye los tipos generados para tener autocompletado y errores de tipo en tu contenido.

`intlayer init` lo hace por ti:

```json5 fileName="tsconfig.json"
{
  // ... tus configuraciones existentes
  include: [
    // ... tus inclusiones existentes
    ".intlayer/**/*.ts", // Incluir los tipos autogenerados
  ],
}
```

</Step>

</Steps>

### Configuración de Git

La carpeta `.intlayer` se genera a partir de tus archivos de contenido, así que déjala fuera de Git.

`intlayer init` lo hace por ti:

```plaintext fileName=".gitignore"
# Ignorar los archivos generados por Intlayer
.intlayer
```

## Extensión de VS Code

Para mejorar tu experiencia de desarrollo con Intlayer, puedes instalar la **Extensión oficial de Intlayer para VS Code**.

- [Instalar desde el VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 sobre useIntlayer en Home.tsx abre el archivo de contenido home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Esta extensión proporciona:

- **Autocompletado** para claves de traducción.
- **Detección de errores en tiempo real** para traducciones faltantes.
- **Previsualizaciones inline** del contenido traducido.
- **Acciones rápidas** para crear y actualizar traducciones fácilmente.

Para más detalles sobre cómo usar la extensión, consulta la [documentación de la Extensión de Intlayer para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md).

- [documentación de la Extensión de Intlayer para VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)

## Ir más allá

Los traductores pueden editar el texto en la propia aplicación, o fuera del código en Intlayer Studio:

![Editor visual: un texto seleccionado en la aplicación, con sus valores en inglés, francés y español en un panel lateral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

## Referencias de Documentación

- [Documentación de Intlayer](https://intlayer.org)
- [Documentación de Tanstack Start](https://tanstack.com/start/latest)
- [Hook useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useIntlayer.md)
- [Hook useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/react-intlayer/useLocale.md)
- [Declaración de Contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)
- [Configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Qué soluciones existen para internacionalizar una aplicación de TanStack Start?">

TanStack Start no incluye ninguna capa de i18n propia, así que la elección es una biblioteca:

- **`i18next` / `react-i18next`** y **`react-intl`**: catálogos de mensajes agnósticos al framework, conectados manualmente al router.
- **`Lingui`**: mensajes ICU con un paso de compilación.
- **`Intlayer`**: contenido junto a cada componente o [centralizado](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/per-component_vs_centralized_i18n.md), compilado en el build, con claves tipadas, routing localizado, sitemap, traducción con IA, editor visual e Intlayer Studio.

En TanStack Start, la diferencia está en el routing y el renderizado en servidor: Intlayer se integra con el router basado en archivos, con `head` y con el prerenderizado. Consulta [por qué Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/interest_of_intlayer.md) y el [benchmark de i18n para TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md). No tienes que montar a mano un provider, un detector de locale y un sitemap.

- [por qué Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/interest_of_intlayer.md)
- [benchmark de i18n de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)

</Question>
<Question title="¿Cuánto añade la i18n al tamaño del bundle de mi aplicación TanStack Start?">

Una página no descarga el texto que no muestra: el compilador sustituye las llamadas a `useIntlayer` por las entradas que usa el componente, y los [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md) las dividen por idioma. En TanStack Start, la biblioteca pesa 4,8 KB en gzip, frente a 13,0 KB de `use-intl` y 20,0 KB de `react-i18next` ([benchmark de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)). Es mucho menos que una configuración basada en namespaces: el marcado renderizado en el servidor resuelve su contenido allí, y las claves e idiomas no utilizados se eliminan. Consulta la [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md) y el [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md).

- [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md)
- [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)

</Question>
<Question title="¿Puedo migrar desde `react-i18next` o `react-intl` sin reescribir mis componentes?">

Sí. Los [adaptadores compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md) exponen la misma API que `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` y `Lingui`, pero leen los diccionarios de Intlayer. Tus componentes se quedan como están. Para pasar a `useIntlayer` poco a poco, sigue las [guías de migración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration.md). Solo cambian los imports.

- [guía de migración de react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_react-i18next_to_intlayer.md)
- [guía de migración de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_i18next_to_intlayer.md)
- [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)

</Question>
<Question title="¿Puedo conservar mis archivos de traducción JSON existentes?">

Sí. Apunta una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) a tus archivos JSON o gettext PO, e Intlayer los lee y los escribe en su sitio. En v9, usa los plugins [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md) y [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md). Los archivos `.content` también se pueden separar [por idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md). Con el plugin sync JSON, tus archivos `/messages/{locale}/{namespace}.json` siguen siendo la fuente de verdad, en ambos sentidos.

- [plugin de sincronización JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md)
- [plugin de sincronización PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md)
- [archivos por idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md)

</Question>
<Question title="¿Tengo que trasladar mi contenido clave por clave?">

No. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md) extrae el texto de tus componentes y escribe un archivo `.content` junto a cada uno. Revisas un diff en lugar de copiar las cadenas una a una en un catálogo. El paso 16 de esta guía lo explica.

El [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) hace lo mismo en cada build. Analiza tu código JSX, TSX, Vue y Svelte en cada cambio, genera los diccionarios y los mantiene sincronizados mediante hot module replacement, así que no hay claves que mantener a mano.

- [compilador de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)

Ambos se basan en análisis estático: el texto que solo existe en ejecución, como códigos de error de API o campos de un CMS, hay que declararlo. En una codebase grande, el compilador también necesita algunas anotaciones para distinguir el texto visible de una lógica como `className="active"`. Con el [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md), revisas el resultado.

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)

</Question>
<Question title="¿Qué herramientas para editores y agentes de IA están disponibles?">

Cinco piezas, todas opcionales:

- **[Extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)**: salta de una clave `useIntlayer` al archivo de contenido que la declara, extrae contenido de un componente y ejecuta build, fill, test, push y pull desde la paleta de comandos o desde una pestaña de Intlayer dedicada.
- **[Servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**: el mismo conocimiento en cualquier editor que hable LSP, con ir a la definición, buscar todas las referencias, vistas previas al pasar el cursor de un valor traducido, autocompletado de claves y campos, y un aviso cuando una clave no está declarada en ninguna parte. También resuelve las llamadas a `i18next`, `react-i18next`, `next-intl` y `use-intl`, lo que ayuda durante la migración.
- **[Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)**: expone la documentación y la CLI de Intlayer a Cursor, VS Code, Claude Desktop, Claude Code y ChatGPT, para que un asistente responda a partir de la documentación actual en lugar de adivinar, y pueda ejecutar comandos como `intlayer fill` por sí mismo.
- **[Habilidades para agentes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)**: habilidades específicas como `intlayer-config`, `intlayer-cli` e `intlayer-content`, además de una por framework, que enseñan a un agente tu configuración de enrutamiento y los tipos de nodo de contenido.
- **[Plugin de ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/eslint.md)**: `no-raw-text` marca las cadenas codificadas de forma fija, con reglas adicionales para claves de diccionario estáticas y contenido sin usar.

</Question>
<Question title="¿Intlayer admite el renderizado en el servidor y el prerenderizado en TanStack Start?">

Sí. El contenido se resuelve durante el SSR, y el paso 17 prerenderiza un documento estático por cada ruta localizada, con un sitemap localizado. La opción `prerender` se configura en `vite.config.ts`, y el sitemap sale de la misma tabla de rutas.

</Question>
<Question title="¿Cómo añado etiquetas hreflang y un sitemap localizado?">

La función `generateSitemap`, en una ruta `src/routes/sitemap[.]xml.ts`, añade entradas `xhtml:link` que enlazan las versiones de idioma de cada página (paso 17). Para los metadatos de `head`, consulta el paso 13. Una simple lista de URL no lo hace, y gracias a esos enlaces los buscadores indexan la versión correcta para cada público.

</Question>
<Question title="¿Tengo que poner el idioma en la URL?">

No. `routing.mode` acepta `"prefix-no-default"` (por defecto: `/about` y `/fr/about`), `"prefix-all"`, `"no-prefix"` y `"search-params"`. Cada idioma también puede tener [su propio dominio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/custom_domains.md). En todos los casos, `getMultilingualUrls` genera los enlaces `hreflang`. Consulta la [configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md). `prefix-all` da `/en/about`, `search-params` da `/about?locale=fr`, y `no-prefix` resuelve el idioma a partir de la cookie, la cabecera o el dominio. `routing.domains` asigna a cada idioma su dominio. El locale se guarda en una cookie en todos los modos.

- [referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

</Question>
<Question title="¿Cómo creo un selector de idioma que conserve la ruta actual?">

`useLocale` da el locale actual, los disponibles y `setLocale`, que guarda la elección. Un `LocalizedLink` con la prop `locale` enlaza a la página actual en ese idioma (paso 10). El usuario se queda en la misma página en lugar de acabar en la página de inicio.

</Question>
<Question title="¿Cómo gestiono las páginas 404 en rutas localizadas?">

Lo explica el paso 15. `validatePrefix` indica si el segmento de locale es un locale declarado, así `/xx/about` devuelve un 404 real. Sin esto, el prefijo desconocido se resuelve y los buscadores indexan una página duplicada.

</Question>
<Question title="¿Cómo traduzco una aplicación TanStack Start automáticamente con IA?">

Ejecuta [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md). Traduce el contenido que falta con tu propio proveedor de IA y tu clave de API. En [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md), añade `--git-diff` para traducir solo lo que ha cambiado en la rama. Así las ejecuciones en CI resultan baratas.

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md)
- [integración de CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md)

</Question>
<Question title="¿Intlayer admite plurales, género y texto enriquecido?">

Sí. Las declaraciones de contenido admiten [formas plurales](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/plurial.md), [contenido según el género](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/gender.md), condiciones, [inserciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/insertion.md) y [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md) para texto extenso, con [formateadores](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/formatters.md) para números, fechas y monedas.

- [formas plurales](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/plurial.md)
- [contenido según el género](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/gender.md)
- [inserciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md)
- [formateadores](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/formatters.md)

</Question>
<Question title="¿Cómo pueden los traductores editar el contenido sin tocar el código?">

En el [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md), hacen clic en un texto de la aplicación en ejecución y el cambio se escribe en tus archivos de contenido. En [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md), el contenido se gestiona fuera del código, y [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md) actualiza la aplicación sin desplegar. Puedes alojar el editor visual en tu propia infraestructura.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Question>
<Question title="¿Cuál es el costo del editor visual? ¿Es excesivo si no lo necesito?">

El [editor visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md) tiene un **costo cero** en su aplicación si no está configurado. La lógica adicional solo se carga si se habilita explícitamente y es necesaria.

- [editor visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)

Si está habilitado, el impacto es extremadamente ligero (+5 KB, cargado dinámicamente solo cuando se activa) porque la mayor parte de la lógica es manejada por el editor del servidor en [studio.intlayer.org](https://studio.intlayer.org) o a través del paquete `intlayer-editor`. Si solo necesita una solución de traducción simple sin edición visual, Intlayer no agrega ninguna sobrecarga a su aplicación.

</Question>
<Question title="¿Es Intlayer gratuito y de código abierto?">

Sí, bajo la licencia Apache 2.0, proyectos comerciales incluidos. Esto cubre la biblioteca, la CLI, el compilador y el editor visual. La versión alojada de Intlayer Studio es un servicio de pago opcional, y puedes [alojarla tú mismo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md).

- [autoalojarse](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)

</Question>

</FAQ>
