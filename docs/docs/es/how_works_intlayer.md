---
createdAt: 2024-08-12
updatedAt: 2026-12-23
priority: 8
title: "Cómo funciona Intlayer: arquitectura"
description: Aprenda cómo funciona Intlayer internamente. Comprenda la arquitectura y los componentes que hacen que Intlayer sea potente.
keywords:
  - Intlayer
  - Cómo funciona
  - Arquitectura
  - Componentes
  - Funcionamiento interno
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Los archivos de mensajes se leen con reglas de contenido, los plugins sync quedan obsoletos"
  - version: 9.11.0
    date: 2026-12-12
    changes: "Usar `await getIntlayer` en lugar de `getIntlayerAsync` (obsoleto)"
  - version: 9.10.0
    date: 2026-12-07
    changes: "Añadir los adaptadores de compatibilidad, agrupar los paquetes por categoría, actualizar el grafo de dependencias, fusionar @intlayer/editor-react en @intlayer/design-system"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Cómo funciona Intlayer

## Tabla de contenidos

<TOC/>

## Resumen

Intlayer gestiona el contenido por componente: puedes declararlo en cualquier lugar de tu codebase, por ejemplo junto al componente que lo usa.

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

Intlayer encuentra todos tus `archivos de declaración de contenido`, sea cual sea su formato, y genera `diccionarios` a partir de ellos. Lo hace en dos pasos:

- Paso de build
- Paso de interpretación

![Flujo de build de Intlayer: los archivos de contenido se compilan en la carpeta .intlayer, que tu aplicación lee con useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/build_flow.svg?raw=true)

### Paso de construcción de diccionarios

El build se puede ejecutar de tres maneras:

- la CLI, con `npx intlayer build`
- la [extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)
- un plugin de aplicación como [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/vite-intlayer/exports.md), o su equivalente para [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/next-intlayer/exports.md). Construye tus diccionarios cuando la aplicación arranca (dev) o se construye (prod).

1. Declaración de archivos de contenido
   - Los formatos incluyen TypeScript, JavaScript (ESM o CommonJS), JSON, YAML y Markdown.
   - Los archivos pueden estar en cualquier parte del proyecto. Por defecto se llaman `*.content.{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|yaml|yml|md|mdx}`. Las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) del [archivo de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md) cambian qué archivos se leen.

2. Generación de `diccionarios`
   - Los diccionarios se generan a partir de los archivos de contenido, por defecto en `.intlayer/dictionary`.
   - Se emiten en varios formatos para cubrir todas las necesidades y optimizar el rendimiento.

3. Generación de tipos de diccionario

A partir de tus diccionarios, Intlayer genera tipos para que tu aplicación pueda usarlos.

- Los tipos salen de tus `archivos de declaración de contenido` y se escriben por defecto en `.intlayer/types`.
- La [ampliación de módulos](https://www.typescriptlang.org/docs/handbook/declaration-merging.html), una característica de TypeScript, permite a Intlayer extender sus propios tipos, así tu editor sugiere los argumentos disponibles y requeridos. Los tipos de diccionario y de configuración de idiomas van a `types/intlayer.d.ts`, que usan otros paquetes. Tu `tsconfig.json` debe incluir el directorio `.intlayer/types`.

### Paso de interpretación de diccionarios

En tu aplicación, lee tu contenido con el hook `useIntlayer`.

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

El hook detecta el idioma y devuelve el contenido correspondiente. También interpreta markdown, gestiona la pluralización y más.

> Para ver todas las características de Intlayer, lee la [documentación de diccionarios](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md).

- [documentación de diccionarios](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)

## Contenido remoto

Puedes declarar contenido localmente y exportarlo a Studio para que tu equipo no técnico lo edite.

Haces push y pull de contenido entre Studio y tu aplicación, igual que con Git para tu código.

Para los diccionarios externalizados en Studio, Intlayer obtiene los diccionarios remotos y los combina con los locales. Si tu proyecto está configurado para ello, ocurre cuando la aplicación arranca (dev) o se construye (prod).

## Editor visual

El [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md), incluido en el paquete independiente `intlayer-editor`, permite editar el contenido visualmente.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)

![editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.webp?raw=true)

- El servidor es una aplicación Fastify. Responde a las solicitudes del cliente y hace accesible en el lado del cliente el contenido de tu aplicación (`dictionaries`, configuración).
- El cliente es una aplicación Preact con la que interactúas con tu contenido mediante una interfaz visual.

Con el editor habilitado, `useIntlayer` envuelve cada string en un `IntlayerNode`. Este se comunica mediante `window.postMessage` con el editor visual, que muestra tu aplicación en un iframe. El editor escucha estos mensajes y simula una interacción real con tu contenido, así editas el texto en el contexto de tu aplicación.

## Optimización de la construcción de la aplicación

Dos plugins reducen el tamaño de tu bundle: `@intlayer/babel` y `@intlayer/swc`.

Analizan el Árbol de Sintaxis Abstracta (AST) de tu aplicación y reemplazan las llamadas a funciones de Intlayer con código optimizado. Así los bundles de producción solo importan los diccionarios que usas, con mejor chunking.

En desarrollo, Intlayer importa los diccionarios de forma estática y centralizada, lo que simplifica la experiencia de desarrollo.

Define `importMode = "dynamic"` en la sección `dictionary` de tu [configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md) para cargar los diccionarios con importaciones dinámicas. Está desactivado por defecto para evitar procesamiento asíncrono durante el renderizado.

- [configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

> `@intlayer/babel` está disponible por defecto en `vite-intlayer`.

> `@intlayer/swc` no se instala por defecto con `next-intlayer`, ya que los plugins SWC aún son experimentales en Next.js.

Para configurar el build, consulta la [documentación de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md).

- [documentación de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

## Paquetes

Intlayer se compone de varios paquetes, cada uno con su función en el proceso de traducción. Esta es una representación gráfica de esos paquetes:

<Tabs group="framework">
  <Tab label="React" value="react">

![paquetes de intlayer: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![paquetes de intlayer: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![paquetes de intlayer: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![paquetes de intlayer: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![paquetes de intlayer: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![paquetes de intlayer: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![paquetes de intlayer: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![paquetes de intlayer: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="Backend" value="backend">

![paquetes de intlayer: Backend](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="Herramientas de desarrollo" value="dev-tools">

![paquetes de intlayer: Herramientas de desarrollo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

El paquete `intlayer` se utiliza en aplicaciones para declarar contenido en archivos de contenido.

### Frameworks de Frontend

<Tabs group="framework">
  <Tab label="React" value="react">

El paquete `react-intlayer` se utiliza para interpretar los diccionarios de Intlayer y hacerlos utilizables en aplicaciones React.

  </Tab>
  <Tab label="Next.js" value="nextjs">

El paquete `next-intlayer` se utiliza como una capa sobre `react-intlayer` para hacer que los diccionarios de Intlayer sean utilizables en aplicaciones Next.js. Integra características esenciales para que Intlayer funcione en un entorno Next.js, como middleware de traducción, enrutamiento o la configuración del archivo `next.config.js`.

  </Tab>
  <Tab label="Vue" value="vue">

El paquete `vue-intlayer` se utiliza para interpretar los diccionarios de Intlayer y hacerlos utilizables en aplicaciones Vue.

  </Tab>
  <Tab label="Nuxt" value="nuxt">

El paquete `nuxt-intlayer` es un módulo de Nuxt para hacer que los diccionarios de Intlayer sean utilizables en aplicaciones Nuxt. Integra características esenciales para que Intlayer funcione en un entorno Nuxt, como middleware de traducción, enrutamiento o la configuración del archivo `nuxt.config.js`.

  </Tab>
  <Tab label="Svelte" value="svelte">

El paquete `svelte-intlayer` se utiliza para interpretar los diccionarios de Intlayer y hacerlos utilizables en aplicaciones Svelte.

  </Tab>
  <Tab label="Solid" value="solid">

El paquete `solid-intlayer` se utiliza para interpretar los diccionarios de Intlayer y hacerlos utilizables en aplicaciones Solid.js.

  </Tab>
  <Tab label="Preact" value="preact">

El paquete `preact-intlayer` se utiliza para interpretar los diccionarios de Intlayer y hacerlos utilizables en aplicaciones Preact.

  </Tab>
  <Tab label="Angular" value="angular">

El paquete `angular-intlayer` se utiliza para interpretar los diccionarios de Intlayer y hacerlos utilizables en aplicaciones Angular.

  </Tab>
  <Tab label="Astro" value="astro">

El paquete `astro-intlayer` proporciona las herramientas necesarias para integrar Intlayer en aplicaciones Astro. Configura el enrutamiento basado en locales y la gestión de diccionarios.

  </Tab>
  <Tab label="Remix" value="remix">

El paquete `remix-intlayer` proporciona las herramientas necesarias para integrar Intlayer en aplicaciones Remix. Configura el enrutamiento basado en locales, el contexto del lado del servidor y la gestión de diccionarios.

  </Tab>
  <Tab label="React Native" value="react-native">

El paquete `react-native-intlayer` proporciona herramientas que integran plugins para que Intlayer funcione con el empaquetador Metro.

  </Tab>
  <Tab label="Lit" value="lit">

El paquete `lit-intlayer` proporciona herramientas y componentes para interpretar y usar los diccionarios de Intlayer en aplicaciones Lit.

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

El paquete `vanilla-intlayer` proporciona herramientas para integrar Intlayer en aplicaciones de JavaScript vanilla, HTML o PHP.

  </Tab>
</Tabs>

### Frameworks de Backend

<Tabs group="backend">
  <Tab label="Express" value="express">

El paquete `express-intlayer` se utiliza para usar Intlayer en un backend de Express.js.

  </Tab>
  <Tab label="Fastify" value="fastify">

El paquete `fastify-intlayer` proporciona un plugin para aplicaciones Fastify para gestionar la internacionalización. Detecta el locale del usuario y decora el objeto request.

  </Tab>
  <Tab label="Hono" value="hono">

El paquete `hono-intlayer` proporciona un middleware para aplicaciones Hono para manejar la internacionalización. Detecta el idioma del usuario y rellena el objeto de contexto.

  </Tab>
  <Tab label="Elysia" value="elysia">

El paquete `elysia-intlayer` proporciona un plugin para aplicaciones Elysia para gestionar la internacionalización. Detecta el locale del usuario e inyecta un objeto `intlayer` en el contexto de la ruta.

  </Tab>
  <Tab label="AdonisJS" value="adonis">

El paquete `adonis-intlayer` proporciona un middleware para aplicaciones AdonisJS para manejar la internacionalización. Detecta el locale del usuario y proporciona funciones de traducción.

  </Tab>
</Tabs>

### Adaptadores de compatibilidad

Los adaptadores de compatibilidad conservan la API de una librería i18n existente y la sirven desde los diccionarios de Intlayer, para que puedas migrar sin reescribir tus componentes.

- [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- El paquete `@intlayer/i18next` expone la API de `i18next` (`init`, `t`, `changeLanguage`). Consulta el [adaptador de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/i18next.md).
- El paquete `@intlayer/react-i18next` expone la API de `react-i18next` (`useTranslation`, `Trans`, `I18nextProvider`). Consulta el [adaptador de react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/react-i18next.md).
- El paquete `@intlayer/next-i18next` expone la API de `next-i18next` (`appWithTranslation`, `serverSideTranslations`, `useTranslation`). Consulta el [adaptador de next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-i18next.md).

  </Tab>
  <Tab label="next-intl" value="next-intl">

- El paquete `@intlayer/next-intl` expone la API de `next-intl` (`useTranslations`, `getTranslations`, `NextIntlClientProvider`). Consulta el [adaptador de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-intl.md).
- El paquete `@intlayer/use-intl` expone la API de `use-intl` (`useTranslations`, `useFormatter`, `IntlProvider`). `@intlayer/next-intl` está construido sobre él.

  </Tab>
  <Tab label="react-intl" value="react-intl">

El paquete `@intlayer/react-intl` expone la API de `react-intl` (`useIntl`, `FormattedMessage`, `IntlProvider`). Consulta el [adaptador de react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/react-intl.md).

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

El paquete `@intlayer/vue-i18n` expone la API de `vue-i18n` (`createI18n`, `useI18n`). Consulta el [adaptador de vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/vue-i18n.md).

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

El paquete `@intlayer/nuxtjs-i18n` expone la API de `@nuxtjs/i18n` (`useI18n`, `useLocalePath`, `NuxtLinkLocale`). Consulta el [adaptador de @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/nuxtjs-i18n.md).

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

El paquete `@intlayer/svelte-i18n` expone la API de `svelte-i18n` (`_`, `locale`, `format`). Consulta el [adaptador de svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/svelte-i18n.md).

  </Tab>
  <Tab label="Lingui" value="lingui">

El paquete `@intlayer/lingui` expone la API de `Lingui` (`useLingui`, `Trans`, `I18nProvider`). Consulta el [adaptador de Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/lingui.md).

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

El paquete `@intlayer/ngx-translate` expone la API de `ngx-translate` (`TranslateService`, `TranslatePipe`, `provideTranslateService`). Consulta el [adaptador de ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/ngx-translate.md).

  </Tab>
</Tabs>

### Paquetes internos

Estos paquetes hacen funcionar los demás paquetes de Intlayer. Normalmente no necesitas instalarlos tú mismo.

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

El paquete `@intlayer/core` es el paquete principal de Intlayer. Contiene funciones de traducción y gestión de diccionarios. `@intlayer/core` es multiplataforma y es utilizado por otros paquetes para realizar la interpretación de diccionarios.

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

El paquete `@intlayer/engine` se utiliza para monitorizar archivos de contenido y regenerar el diccionario modificado en cada modificación.

  </Tab>
  <Tab label="@intlayer/entry" value="entry">

El paquete `@intlayer/entry` devuelve la ruta de entrada de los diccionarios de Intlayer: los diccionarios fusionados desde su raíz, y los no fusionados, remotos, dinámicos y fetch desde sus subrutas `/unmerged`, `/remote`, `/dynamic` y `/fetch`. Dado que buscar en el sistema de archivos desde el navegador es imposible, no es posible usar empaquetadores como Webpack o Rollup para obtener la ruta de entrada de los diccionarios. El paquete y sus subrutas están diseñados para ser aliasados, lo que permite la optimización del empaquetado en varios empaquetadores como Vite, Webpack y Turbopack.

  </Tab>
  <Tab label="@intlayer/config" value="config">

El paquete `@intlayer/config` se utiliza para configurar los ajustes de Intlayer, como los idiomas disponibles, los parámetros del middleware de Next.js o los ajustes del editor integrado.

  </Tab>
  <Tab label="@intlayer/types" value="types">

El paquete `@intlayer/types` contiene los tipos TypeScript compartidos por los paquetes de Intlayer.

  </Tab>
  <Tab label="@intlayer/api" value="api">

El paquete `@intlayer/api` es un SDK de API para interactuar con el backend.

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

El paquete `@intlayer/backend-contract` describe las rutas y los esquemas de la API del backend de Intlayer. Lo comparten el backend, `@intlayer/api` y la documentación OpenAPI.

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

El paquete `@intlayer/editor` proporciona las utilidades relacionadas con el editor de diccionarios. Incluye notablemente la API para conectar una aplicación con el editor de Intlayer, y utilidades para manipular diccionarios. Este paquete es multiplataforma.

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

El paquete `@intlayer/design-system` comparte los componentes de UI entre Studio y el editor visual. También proporciona los estados, contextos y hooks de React que conectan una aplicación con el editor visual, desde `@intlayer/design-system/editor`.

  </Tab>
</Tabs>

### Devtools

Herramientas para tu terminal, editor de código, linter y agentes de IA.

<Tabs group="devtools">
  <Tab label="@intlayer/cli" value="cli">

El paquete `@intlayer/cli` puede ser utilizado para generar diccionarios usando el comando `npx intlayer dictionaries build`. Si `intlayer` ya está instalado, la CLI se instala automáticamente y este paquete no es necesario.

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

El paquete `@intlayer/mcp` proporciona un servidor MCP (Model Context Protocol) que ofrece asistencia para IDE potenciada por IA, adaptada al ecosistema Intlayer. Carga automáticamente la documentación e integra con la CLI de Intlayer.

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

El paquete `@intlayer/lsp` proporciona un servidor Language Server Protocol (LSP) adaptado para Intlayer. Ofrece funciones de IDE como ir a la definición, buscar referencias, vistas previas al pasar el cursor, autocompletado de claves de diccionario y advertencias de diagnóstico.

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

El paquete `eslint-plugin-intlayer` proporciona reglas de ESLint y oxlint para detectar cadenas sin traducir, validar definiciones de diccionario y aplicar las mejores prácticas de i18n.

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

El paquete `prettier-plugin-intlayer` formatea tus archivos de declaración de contenido: ordena los locales de `t()`, las categorías de `plural()` y las condiciones de `enu()`. Consulta el [plugin de Prettier](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/prettier.md).

  </Tab>
</Tabs>

### Paquetes de extensión

Paquetes opcionales que añaden funcionalidades a Intlayer u optimizan tu bundle.

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

El paquete opcional `intlayer-editor` habilita el editor visual, por ejemplo con `react-intlayer`. Tiene dos partes: un servidor y un cliente.

El cliente es la interfaz del editor, a la que se conecta tu aplicación.

El servidor, basado en Fastify, recibe las solicitudes del editor y gestiona o modifica los archivos de contenido.

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

El paquete `@intlayer/ai` proporciona capacidades de SDK para aplicaciones Intlayer, lo que permite la traducción automatizada y la generación de contenido mediante IA.

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

El paquete `@intlayer/analytics` proporciona herramientas para recopilar métricas de visualización de contenido, análisis a nivel de página/locale y de nodos, e impulsa pruebas A/B de contenido.

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

El paquete `@intlayer/babel` proporciona herramientas que optimizan el empaquetado de diccionarios para aplicaciones basadas en Vite y Webpack.

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

El paquete `@intlayer/swc` proporciona herramientas que optimizan el empaquetado de diccionarios para aplicaciones Next.js.

  </Tab>
</Tabs>

### Paquetes de compatibilidad con frameworks

Estos paquetes integran Intlayer con tu bundler.

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

Incluye el plugin de Vite para integrar Intlayer con el [empaquetador Vite](https://vite.dev/guide/why.html#why-bundle-for-production), así como middleware para detectar el idioma preferido del usuario, gestionar cookies y manejar redirecciones de URL.

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

El paquete `@intlayer/webpack` se utiliza para proporcionar una configuración de Webpack que permita que una aplicación basada en Webpack funcione con Intlayer. El paquete también proporciona un plugin para añadir a una aplicación existente de Webpack.

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

Incluye los comandos y plugins de `react-scripts-intlayer` para integrar Intlayer con aplicaciones basadas en Create React App. Estos plugins están basados en [craco](https://craco.js.org/) e incluyen configuración adicional para el empaquetador [Webpack](https://webpack.js.org/).

  </Tab>
</Tabs>

### Plugins

Los plugins se añaden en el campo `plugins` de tu archivo de configuración.

Los plugins se enganchan al build de los diccionarios. Para leer archivos de mensajes JSON o PO (next-intl, i18next, vue-i18n, react-intl, Lingui) ya no necesitas un plugin: decláralos con las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md). Los paquetes `@intlayer/sync-json-plugin` y `@intlayer/sync-po-plugin` están obsoletos en v10.

## Chatea con nuestra documentación inteligente

- [Haz tus preguntas a nuestra documentación inteligente](https://intlayer.org/es/doc/chat)

## Preguntas frecuentes

<FAQ>

<Question title="¿Cuándo se construyen los diccionarios, en tiempo de compilación o en tiempo de ejecución?">

En tiempo de compilación. El plugin del empaquetador, o `npx intlayer build`, escanea tus archivos `.content.ts`, los resuelve en diccionarios en la carpeta `.intlayer` y genera los tipos de TypeScript correspondientes. En tiempo de ejecución tus componentes solo leen el resultado, así que no se produce ningún análisis ni carga de archivos en la ruta de la solicitud.

</Question>
<Question title="¿Cuánto añade la i18n al tamaño de mi bundle?">

Mucho menos que una configuración basada en espacios de nombres, porque una página nunca descarga un catálogo que no renderiza. El marcado renderizado en el servidor resuelve su contenido en el servidor, y el compilador de tiempo de compilación reemplaza las llamadas a `useIntlayer` por las entradas de diccionario exactas que usa un componente, de modo que se descartan las claves sin usar y los idiomas sin usar. Los [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md) reparten el resto por idioma. Frente a las alternativas habituales, Intlayer reduce el tamaño del bundle y de la página hasta en un 50%. Consulta la [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md) y el [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md).

- [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md)
- [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)

</Question>
<Question title="¿Puedo migrar desde `i18next`, `next-intl` o `react-i18next` sin reescribir mis componentes?">

Sí, y hay dos caminos. Puedes migrar el contenido de forma progresiva con la [guía de migración de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_i18next_to_intlayer.md) o la [guía de migración de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-intl_to_intlayer.md). O puedes mantener tu API actual por completo: los [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md) exponen exactamente la misma API que `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` y `Lingui`, pero servida por diccionarios de Intlayer, así que cambian los imports y el código de los componentes no.

- [guía de migración de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_i18next_to_intlayer.md)
- [guía de migración de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-intl_to_intlayer.md)
- [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)

</Question>
<Question title="¿Puedo conservar mis archivos de traducción JSON existentes?">

Sí. Decláralos con [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) y tus archivos `/messages/{locale}/{namespace}.json` seguirán siendo la fuente de verdad. El [plugin de sincronización JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md) y el [plugin de sincronización PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md) para catálogos gettext siguen funcionando, pero están obsoletos en v10. Los [archivos por idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md) te permiten dividir el contenido por idioma en lugar de agrupar los idiomas en un solo archivo.

- [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md)
- [plugin de sincronización JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md)
- [plugin de sincronización PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md)
- [archivos por idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md)

</Question>
<Question title="¿Tengo que trasladar mi contenido clave por clave?">

No. Ejecuta `npx intlayer extract` e Intlayer lee tus archivos fuente, extrae las cadenas visibles para el usuario y escribe un archivo `.content` junto a cada uno, así que revisas un diff en lugar de copiar cadenas a un catálogo una por una. Consulta el [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md).

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)

Para una canalización totalmente automatizada, el [compilador de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) hace lo mismo en tiempo de compilación sobre código JSX, TSX, Vue y Svelte, generando los diccionarios en cada cambio para que no haya ninguna clave que mantener a mano. Funciona por análisis estático, así que las cadenas que solo existen en tiempo de ejecución quedan fuera de su alcance, y necesita unas pocas anotaciones para distinguir el texto visible para el usuario de la lógica de la aplicación.

- [compilador de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)

</Question>
<Question title="¿Qué herramientas para editores y agentes de IA están disponibles?">

Cinco piezas, todas opcionales:

- **[Extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)**: salta de una clave `useIntlayer` al archivo de contenido que la declara, extrae contenido de un componente y ejecuta build, fill, test, push y pull desde la paleta de comandos o desde una pestaña de Intlayer dedicada.
- **[Servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**: el mismo conocimiento en cualquier editor que hable LSP, con ir a la definición, buscar todas las referencias, vistas previas al pasar el cursor de un valor traducido, autocompletado de claves y campos, y un aviso cuando una clave no está declarada en ninguna parte. También resuelve las llamadas a `i18next`, `react-i18next`, `next-intl` y `use-intl`, lo que ayuda durante la migración.
- **[Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)**: expone la documentación y la CLI de Intlayer a Cursor, VS Code, Claude Desktop, Claude Code y ChatGPT, para que un asistente responda a partir de la documentación actual en lugar de adivinar, y pueda ejecutar comandos como `intlayer fill` por sí mismo.
- **[Habilidades para agentes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)**: habilidades específicas como `intlayer-config`, `intlayer-cli` e `intlayer-content`, además de una por framework, que enseñan a un agente tu configuración de enrutamiento y los tipos de nodo de contenido.
- **[Plugin de ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/eslint.md)**: `no-raw-text` marca las cadenas codificadas de forma fija, con reglas adicionales para claves de diccionario estáticas y contenido sin usar.

</Question>
<Question title="¿Qué es la carpeta .intlayer y debería incluirla en el control de versiones?">

Es la salida generada: los diccionarios compilados y los tipos generados. Deriva de tus archivos de contenido, así que debería aparecer en `.gitignore` y reconstruirse en tu paso de build, exactamente igual que una carpeta `dist`.

</Question>
<Question title="¿Cómo se determina el idioma activo?">

Primero el prefijo de la URL, cuando `routing.mode` usa uno. Luego el idioma guardado en las fuentes de `routing.storage` (una cookie por defecto), después la cabecera `Accept-Language` y por último tu idioma por defecto. Un idioma que el usuario elige explícitamente se conserva, de modo que sobrevive a la siguiente visita. Consulta la [referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md).

- [referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

</Question>
<Question title="¿Cuál es la diferencia entre los diccionarios locales y los remotos?">

Un diccionario local se declara en tu base de código y se compila con tu aplicación. Un diccionario remoto se gestiona en [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md) y se resuelve en tiempo de ejecución, de modo que puede cambiar sin un despliegue. Ambos se leen a través de los mismos hooks, y el contenido remoto recurre a la declaración local cuando no está disponible.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Question>
<Question title="¿Intlayer funciona sin TypeScript?">

Sí. Los archivos de contenido se pueden escribir en TypeScript, JavaScript, ESM, CommonJS o JSON. TypeScript es lo que desbloquea los tipos generados y el autocompletado, así que es la configuración recomendada, pero no es obligatorio.

</Question>
<Question title="¿Cómo comparten el mismo contenido el renderizado en el servidor y el renderizado en el cliente?">

El servidor resuelve el contenido de los componentes renderizados en el servidor directamente, así que no se envía ningún diccionario al cliente para ese marcado. Los componentes de cliente leen los mismos diccionarios a través del proveedor, que recibe el idioma resuelto en el servidor, de modo que el primer renderizado del cliente coincide con el HTML del servidor y no parpadea con un idioma distinto.

</Question>
<Question title="¿Cómo evita Intlayer una discrepancia de hidratación en el idioma?">

El idioma se resuelve una sola vez en el servidor y se pasa al proveedor, en lugar de detectarse de nuevo en el navegador. Como el cliente parte del mismo idioma que renderizó el servidor, el marcado coincide, que es lo que suele romperse con la detección del idioma en el lado del cliente.

</Question>
<Question title="¿Puedo usar Intlayer sin un provider global?">

Sí. `getIntlayer` y `getDictionary` son funciones simples que no necesitan ningún provider, y `useIntlayer` también funciona fuera de uno. Cuando no se pasa ninguna locale, resuelven la locale de la solicitud en curso en el servidor (mediante el middleware de Intlayer para Express, Fastify, Hono, AdonisJS, Elysia, Remix y Astro, o `IntlayerProvider` en los React Server Components), luego la locale almacenada en el navegador por tu selector de idioma y, por último, la `defaultLocale`. Con `await`, `getIntlayer` también puede esperar la locale de la solicitud cuando solo se puede leer de forma asíncrona, como los `headers()` y `cookies()` de Next.js. Cada solicitud resuelve sus propias cookies y headers, así que usuarios simultáneos nunca comparten locale. Consulta [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/intlayer/getIntlayer.md).

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/intlayer/getIntlayer.md)

La diferencia está en la reactividad y el coste de renderizado, no en el contenido:

- **Con un provider**, la locale vive en el estado del framework. Cada `useIntlayer` se suscribe a ella, así que un cambio de locale vuelve a renderizar los componentes en el sitio, sin recargar. En una página renderizada en el servidor, el provider entrega al cliente la locale que renderizó el servidor, así que el marcado siempre coincide. El coste es el código del provider en el bundle y el nuevo renderizado de sus consumidores en cada cambio.
- **Sin provider**, una lectura es una llamada a función memoizada: sin lectura de contexto, sin suscripción, y se devuelve el mismo objeto para la misma `key + locale`. Nada se vuelve a renderizar al cambiar de locale: la nueva locale aparece en la siguiente llamada, normalmente tras una navegación o una recarga. La locale almacenada se lee una vez y se guarda en caché hasta el siguiente cambio, lo que añade unos 100 bytes (gzip) a un bundle que ya incluye Intlayer. La contrapartida está en las páginas renderizadas en el servidor fuera de cualquier integración de solicitud: el servidor renderiza la `defaultLocale` mientras el navegador lee la almacenada, lo que puede provocar un error de hidratación.

Mantén el provider en aplicaciones interactivas que cambian de locale en el sitio o renderizan en el servidor. Prescinde de él en backends, scripts, páginas estáticas cuya locale viene de la URL (pásala explícitamente) o código que lee el contenido una sola vez.

</Question>
<Question title="¿Necesito reconstruir cuando añado una traducción?">

En desarrollo, no: el plugin vigila tus archivos de contenido y reconstruye los diccionarios afectados al guardar. En producción los diccionarios forman parte de la build, a menos que el contenido sea remoto, en cuyo caso [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md) y la [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/live.md) aplican el cambio sin un despliegue.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/live.md)

</Question>

</FAQ>
