---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Empieza con Intlayer: i18n para cualquier framework"
description: "Traduce una aplicación Next.js, React, Vue, Svelte, Angular, Astro o un backend Node.js con Intlayer. Mira cómo es el código y abre la guía de tu framework."
keywords:
  - Introducción
  - Comenzar
  - Intlayer
  - Aplicación
  - Paquetes
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Documentación

Aquí encontrarás todo lo que necesitas para integrar, configurar y dominar Intlayer para todas tus necesidades de internacionalización (i18n), ya sea que trabajes con Next.js, React, Vite, Express u otro entorno de JavaScript.

## Introducción

### ¿Qué es Intlayer?

Intlayer es una biblioteca de internacionalización (i18n) open source para aplicaciones JavaScript y TypeScript. Declaras el texto de un componente en un archivo junto a él, en todos los idiomas, y lo lees con un solo hook.

Intlayer también proporciona un editor visual opcional que te permite editar y gestionar fácilmente tu contenido.

### Ejemplo de uso

![Una carpeta Home que contiene el componente Home.tsx y su archivo de contenido home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

```bash
.
└── components
    └── Home
        ├── home.content.ts
        └── Home.tsx
```

Declara el texto del componente:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo"
      }
    }
  }
}
```

Después léelo con `useIntlayer`:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Durante el build, Intlayer compila los archivos de contenido en diccionarios tipados, así que tu editor autocompleta cada campo. Los detalles están en [cómo funciona Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/how_works_intlayer.md).

### ¿Por qué Intlayer en lugar de otras alternativas?

Frente a `next-intl` o `i18next`, Intlayer integra estas optimizaciones:

<AccordionGroup>
<Accordion header="Tamaño del bundle">

En lugar de cargar archivos JSON masivos en tus páginas, carga solo el contenido necesario. Intlayer te ayuda a **reducir el tamaño de tu bundle y de tus páginas hasta en un 50%**.

![Tamaño de la biblioteca en Next.js, en gzip: 5,2 KiB para next-intlayer, 12,2 para lingui, 13,2 para next-intl y 21,3 para next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Mantenibilidad">

Declarar tu contenido cerca de tus componentes **facilita el mantenimiento** en aplicaciones a gran escala. Puedes duplicar o eliminar una sola carpeta de funcionalidad sin la carga mental de revisar todo tu código fuente de contenido. Además, Intlayer está **completamente tipado** para garantizar la precisión de tu contenido.

</Accordion>
<Accordion header="Agente de IA">

La proximidad del contenido **reduce el contexto necesario** para los modelos de lenguaje grandes (LLM). Intlayer también viene con un conjunto de herramientas, como una **CLI** para comprobar si faltan traducciones, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**, un **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)** y **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)**, para que la experiencia del desarrollador (DX) sea aún más fluida para los agentes de IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)

</Accordion>
<Accordion header="Automatización">

Automatiza la traducción en tu pipeline CI/CD utilizando el LLM de tu elección al costo de tu proveedor de IA. Intlayer también ofrece un **compilador** para automatizar la extracción de contenido, así como un[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md) para ayudarte a **traducir en segundo plano**.

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

![El comando npx intlayer fill traduciendo un título al inglés, francés y español](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

</Accordion>
<Accordion header="Rendimiento">

La conexión de archivos JSON masivos a los componentes puede provocar problemas de rendimiento y reactividad. Intlayer optimiza la carga de tu contenido en el momento de la compilación.

</Accordion>
<Accordion header="Colaboración con perfiles no técnicos">

Más que una simple solución de i18n, Intlayer proporciona un **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)** autoalojado e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)** para ayudarte a administrar tu contenido multilingüe en **tiempo real**, lo que facilita la colaboración con traductores, redactores y otros miembros del equipo. El contenido se puede almacenar de forma local y/o remota.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

![Editor visual: un texto seleccionado en la aplicación, con sus valores en inglés, francés y español en un panel lateral](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Características principales

| Quieres                                                                 | Usa                                                                                                                                                                                           |
| :---------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dejar que los traductores editen el texto directamente en la aplicación | [Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)                                                                                      |
| Cambiar contenido sin un nuevo despliegue                               | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)                                                                                           |
| Traducir el contenido que falta con el LLM que prefieras                | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md)                                                                                              |
| Encontrar las traducciones que faltan, en local o en CI                 | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/testing.md)                                                                                               |
| Extraer el texto de componentes existentes                              | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) |
| Conservar la API de `i18next`, `next-intl` o `vue-i18n`                 | [Adaptadores compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)                                                                                           |
| Ir al archivo de contenido y previsualizar las traducciones en tu IDE   | [Extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)       |
| Dar a tu agente de IA la documentación y los comandos                   | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)             |
| Detectar texto hardcodeado                                              | [Plugin de ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/eslint.md)                                                                                                   |
| Configurar los locales y el routing, buscar un comando                  | [Configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)            |

## Conceptos clave

### Diccionario

Organiza tu contenido multilingüe cerca de tu código para mantener todo consistente y mantenible.

- [Comenzar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)
- [Traducción](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/translation.md)
- [Plural](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/plurial.md)
- [Selección (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/select.md)
- [Enumeración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/enumeration.md)
- [Condición](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/condition.md)
- [Género](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/gender.md)
- [Inserción](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/insertion.md)
- [Integraciones de archivos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/file.md)
- [Anidamiento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/html.md)
- [Recuperación de Funciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/function_fetching.md)
- [Validación con esquemas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/schema.md)

### Entornos e Integraciones

Cada guía va desde la instalación hasta una aplicación multilingüe que funciona.

#### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vinext.md)
- [Intlayer con next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/intlayer_with_next-intl.md)
- [Intlayer con next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/intlayer_with_next-i18next.md)

#### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_lynx+react.md)

#### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_tanstack+solid.md)

#### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_astro_lit.md)

#### Otros setups de front-end

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_storybook.md)

#### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_elysia.md)

## Contribución y comentarios

¿Un error o una guía que falta? Abre una issue o una pull request en [GitHub](https://github.com/aymericzip/intlayer).

## Preguntas frecuentes

<FAQ>

<Question title="¿Para qué sirve Intlayer?">

Intlayer es una biblioteca de internacionalización (i18n) para aplicaciones JavaScript y TypeScript. Declaras el contenido de un componente junto a ese componente en un archivo `.content.ts`, Intlayer compila esas declaraciones en diccionarios tipados en tiempo de compilación, y tus componentes los leen mediante un hook como `useIntlayer`. Cubre la traducción, las reglas de plural, el género, Markdown, el enrutamiento por idioma, los metadatos de SEO, la traducción asistida por IA y un editor visual para quienes no programan.

</Question>
<Question title="¿Cuánto añade la i18n al tamaño de mi bundle?">

En Next.js, la biblioteca pesa 5,2 KB en gzip, frente a 13,2 KB de `next-intl` y 21,3 KB de `next-i18next` ([benchmark de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md)). El resto es tu texto: carga un idioma a la vez con los [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md) y elimina los campos sin usar con la opción `purge` ([optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md)).

- [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md)
- [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)

</Question>
<Question title="¿Puedo migrar desde `i18next`, `next-intl` o `react-i18next` sin reescribir mis componentes?">

Sí. Los [adaptadores compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md) exponen la misma API que `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` y `Lingui`, pero leen los diccionarios de Intlayer. Tus componentes se quedan como están. Para pasar a `useIntlayer` poco a poco, sigue las [guías de migración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration.md).

- [guía de migración de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_i18next_to_intlayer.md)
- [guía de migración de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-intl_to_intlayer.md)
- [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)

</Question>
<Question title="¿Puedo conservar mis archivos de traducción JSON existentes?">

Sí. Apunta una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) a tus archivos JSON o gettext PO, e Intlayer los lee y los escribe en su sitio. En v9, usa los plugins [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md) y [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md). Los archivos `.content` también se pueden separar [por idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md).

- [plugin de sincronización JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md)
- [plugin de sincronización PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md)
- [archivos por idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md)

</Question>
<Question title="¿Tengo que trasladar mi contenido clave por clave?">

No. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md) extrae el texto de tus componentes y escribe un archivo `.content` junto a cada uno.

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)

El [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) hace lo mismo en cada build. El texto que solo existe en runtime, como los mensajes de una API, aún hay que declararlo.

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
<Question title="¿Qué soluciones existen para internacionalizar una aplicación JavaScript?">

El campo se divide en tres generaciones:

- **Bibliotecas de catálogo en tiempo de ejecución**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`. Maduras, pero sin tipado por defecto y cargadas por namespace entero.
- **Bibliotecas de mensajes en tiempo de compilación**: `Lingui`, `Paraglide`, `react-intl`, `next-intl`. Bundles más ligeros y algo de tipado, pero los catálogos siguen centralizados. `next-intl` necesita su paso de extracción.
- **Bibliotecas de capa de contenido**: `Intlayer`. El tipado, el tree shaking y las herramientas de edición usan los mismos archivos de contenido.

Consulta [por qué Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/interest_of_intlayer.md) para la comparación detallada, y el [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md) para cifras medidas de bundle y rendimiento.

- [por qué Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)

</Question>
<Question title="¿Qué frameworks admite Intlayer?">

React, Next.js, Vite, TanStack Start, React Router, Remix, Vue, Nuxt, Svelte, SvelteKit, Angular, Solid, Preact, Lit, Astro con todos los frameworks de isla, React Native con Expo, Lynx, y en el servidor Express, Fastify, NestJS, Hono, Elysia y AdonisJS. Cada uno tiene su propia guía en [entornos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/introduction.md).

- [entornos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/introduction.md)

</Question>
<Question title="¿Por qué declarar el contenido junto al componente en lugar de en un archivo JSON central?">

Tres razones. Una página entrega solo las entradas que renderizan sus componentes, no un namespace entero, así que el bundle es más pequeño. Puedes copiar o eliminar la carpeta de una feature de una pieza, sin claves huérfanas en un catálogo compartido. Y un agente de IA que edita un componente encuentra su contenido en la misma carpeta. Consulta [cómo funciona Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/how_works_intlayer.md).

- [cómo funciona Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/how_works_intlayer.md)

</Question>
<Question title="¿Cómo traduzco mi aplicación automáticamente con IA?">

Ejecuta [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md). Traduce el contenido que falta con tu propio proveedor de IA y tu clave de API. En [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md), añade `--git-diff` para traducir solo lo que ha cambiado en la rama.

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md)
- [integración de CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md)

</Question>
<Question title="¿Cómo encuentro las traducciones que faltan?">

Ejecuta `npx intlayer test`. Falla cuando a un idioma declarado le falta contenido, así que una cadena sin traducir nunca llega a producción. La [extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md) muestra los mismos errores en línea, y el [plugin de ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/eslint.md) marca las cadenas codificadas de forma fija con su regla `no-raw-text`. Consulta [probar tu contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/testing.md).

- [extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)
- [plugin de ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/eslint.md)
- [probar tu contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/testing.md)

</Question>
<Question title="¿Necesito poner el idioma en la URL?">

No. `routing.mode` acepta `"prefix-no-default"` (por defecto: `/about` y `/fr/about`), `"prefix-all"`, `"no-prefix"` y `"search-params"`. Cada idioma también puede tener [su propio dominio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/custom_domains.md). En todos los casos, `getMultilingualUrls` genera los enlaces `hreflang`. Consulta la [configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md).

- [referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

</Question>
<Question title="¿Cómo pueden trabajar los traductores y editores de contenido sin tocar el código?">

En el [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md), hacen clic en un texto de la aplicación en ejecución y el cambio se escribe en tus archivos de contenido. En [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md), el contenido se gestiona fuera del código, y [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md) actualiza la aplicación sin desplegar.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/live.md)

</Question>
<Question title="¿Es Intlayer gratuito y de código abierto?">

Sí, bajo la licencia Apache 2.0, proyectos comerciales incluidos. Esto cubre la biblioteca, la CLI, el compilador y el editor visual. La versión alojada de Intlayer Studio es un servicio de pago opcional, y puedes [alojarla tú mismo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md).

- [autoalojarse](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)

</Question>

</FAQ>
