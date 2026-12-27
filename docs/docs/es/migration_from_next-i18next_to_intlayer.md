---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrar de next-i18next a Intlayer"
description: "Migra una app Next.js de next-i18next a Intlayer paso a paso, empezando por el adaptador @intlayer/next-i18next para no romper nada."
keywords:
  - next-i18next
  - react-i18next
  - i18next
  - intlayer
  - migración
  - internacionalización
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leer los archivos de mensajes con una regla de contenido en lugar del plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrar de next-i18next a Intlayer

## ¿Por qué migrar de next-i18next a Intlayer?

<AccordionGroup>
<Accordion header="Tamaño del bundle">

Carga solo el contenido que necesita cada página, no archivos JSON enteros. En un build estático de Next.js, la librería `next-intlayer` pesa **5,2 KiB** con gzip, frente a 21,3 KiB de `next-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md)).

![Tamaño gzip de las librerías en un build estático de Next.js: next-intlayer 5,2 KiB, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Mantenibilidad">

El contenido con alcance **facilita el mantenimiento** en apps grandes: duplica o elimina la carpeta de una funcionalidad sin revisar toda tu codebase de contenido. Intlayer además está **completamente tipado**, para mantener tu contenido correcto.

Intlayer también tiene el **desarrollo más activo** del ecosistema i18n: correcciones rápidas, nuevos adaptadores de framework con regularidad y una API principal refinada con el feedback de producción.

</Accordion>
<Accordion header="Agente de IA">

El contenido colocalizado **reduce el contexto** que necesitan los LLMs. Una **CLI** para detectar traducciones faltantes, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)** y **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)** también mejoran la experiencia de desarrollo con agentes de IA.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)

</Accordion>
<Accordion header="Automatización">

Usa la automatización para traducir en tu flujo de CI/CD utilizando el LLM de tu elección al costo de tu proveedor de IA. Intlayer también ofrece un **compilador** para automatizar la extracción de contenido, así como un[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md) para ayudar a **traducir en segundo plano**.

- [plataforma web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Accordion>
<Accordion header="Rendimiento">

Conectar archivos JSON masivos a los componentes puede llevar a problemas de rendimiento y reactividad. Intlayer optimiza la carga de tu contenido en tiempo de compilación.

</Accordion>
<Accordion header="Escalabilidad con no-desarrolladores">

Un **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md) autoalojado** e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)** permiten a traductores, redactores y compañeros gestionar el contenido multilingüe en **tiempo real**. El contenido puede almacenarse en local, en remoto o en ambos.

- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## Estrategias de migración

Dado que `next-i18next` envuelve a `react-i18next` e `i18next` internamente, existen dos estrategias complementarias para migrar hacia Intlayer:

1. **Adaptador de compatibilidad (recomendado para aplicaciones existentes)**: Instala `@intlayer/next-i18next`, `@intlayer/react-i18next`, y `@intlayer/i18next`. Estos paquetes exponen **exactamente la misma API** que sus equivalentes, pero delegan todo el trabajo de traducción a Intlayer. Mantienes tus llamadas existentes a `useTranslation`, `appWithTranslation`, `serverSideTranslations` y el enrutamiento de páginas de Next.js sin cambios, el único cambio es la inicialización.

2. **Migración completa**: Reemplaza gradualmente las APIs de `next-i18next` por hooks nativos de Intlayer (`useIntlayer`) y colocaliza el contenido en archivos `.content.ts` junto a tus componentes.

Esta guía cubre primero la **Estrategia 1** (adaptador de compatibilidad de fácil uso), y luego revisa la migración completa opcional.

## Tabla de Contenidos

<TOC/>

## Migración rápida

Los siguientes pasos son el mínimo requerido para que tu aplicación Next.js Pages Router existente funcione sobre Intlayer con cero cambios de código en tus páginas y componentes.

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

Detecta `next-i18next` y conecta Intlayer detrás, sin cambiar tus componentes:

- instala Intlayer y los adaptadores `@intlayer/next-i18next`, `@intlayer/react-i18next` y `@intlayer/i18next`
- mueve `next-i18next` a `devDependencies`, ya que el adaptador ocupa su lugar en el bundle
- crea `intlayer.config.ts` con una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) que apunta a tus archivos de mensajes existentes
- envuelve `next.config.ts` con el plugin del adaptador
- deja intactos tus rutas, providers y layouts

Con `--interactive`, también puedes añadir herramientas opcionales: traducción con IA, workflows de GitHub Actions, skills para agentes, servidor MCP, extensión de VS Code y Studio.

> Los agentes de IA y los jobs de CI no pueden responder a los prompts: ejecuta `npx intlayer init` sin `--interactive`.

El comando omite lo que ya está configurado, así que puedes volver a ejecutarlo sin riesgo. Consulta la [referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md) para ver todas las opciones y subcomandos.

- [Referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md)

Si ejecutaste `init`, los pasos 2 a 4 ya están hechos: revisa los archivos generados para terminar la migración rápida.

</Step>
<Step number={2} title="Instalar los paquetes de Intlayer">

Instala los paquetes principales de Intlayer y los adaptadores de compatibilidad:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> Mantén `next-i18next`, `react-i18next` e `i18next` instalados: los adaptadores los declaran como peer dependencies y usan sus tipos (basta con `devDependencies`).

</Step>
<Step number={3} title="Configurar Intlayer">

El comando `intlayer init` crea un archivo inicial `intlayer.config.ts`. Actualízalo para que coincida con tus locales existentes y apunta una regla de contenido a tus archivos de mensajes de `next-i18next` (normalmente en `public/locales`):

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Agrega todos tus idiomas existentes aquí
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // coincide con la sintaxis de marcador de posición i18next: {{name}}
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`** asocia un locale y un namespace (`key`) con la ruta de su archivo JSON, desde la raíz del proyecto. Intlayer vigila estos archivos en desarrollo. La opción `format: 'i18next'` garantiza que los placeholders se parseen correctamente para `next-i18next`.

</Step>
<Step number={4} title="Actualizar la Configuración de Next.js">

Envuelve tu archivo existente `next.config.ts` (o `.js`) con `createNextI18nPlugin` de `@intlayer/next-i18next/plugin`. Este envoltorio compone `withIntlayer` **e** inyecta los alias `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*`, de modo que tus llamadas a `import { useTranslation } from 'next-i18next'` se redirijan transparentemente en tiempo de compilación. No se necesitan cambios en los archivos fuente.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: conserva el bloque i18n integrado, que enruta los idiomas
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **Conserva `next-i18next.config.js` mientras `next.config.ts` importe su bloque `i18n`**: el Pages Router enruta los idiomas con él, y el plugin lee `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` e `interpolation.escapeValue` del archivo. La carga de diccionarios no necesita configuración: Intlayer compila todos los diccionarios **en tiempo de compilación**.
>
> ¿Prefieres el plugin simple `withIntlayer` de `next-intlayer/server`? Compila tus diccionarios pero **no** añade los alias de `next-i18next` / `react-i18next` / `i18next`, tendrías que renombrar las importaciones a `@intlayer/*` manualmente (ver el Paso 5).

</Step>

</Steps>

Eso es todo para la migración rápida. Tu aplicación Next.js ahora funciona sobre Intlayer mientras mantiene intactas todas las llamadas a `useTranslation`, `serverSideTranslations` y `appWithTranslation`.

> **Claves de traducción tipadas.** Una vez compilados tus diccionarios, importa `useTranslation` desde `@intlayer/next-i18next` y tu instancia de i18next (para `getFixedT`) desde `@intlayer/i18next` (consulta el paso 5) para tiparlos a partir de tu contenido: tu IDE autocompleta las claves y las rutas no válidas son errores de TypeScript en el build. Las importaciones de `next-i18next` / `react-i18next` / `i18next` sin cambios conservan los tipos de la biblioteca original. No se necesita ninguna otra configuración.
>
> ```tsx
> // Pages Router, 'about' es una clave registrada
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autocompletado
> t("does.not.exist"); // ✗ Error de TypeScript
>
> // getStaticProps / getServerSideProps (instancia i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ tipado
> ```

## Migración completa

Los pasos a continuación son opcionales y pueden hacerse incrementalmente. Desbloquean todas las funcionalidades de Intlayer: editor visual, Intlayer Studio, archivos de contenido tipados, automatización de traducción con IA y más.

<Steps>
<Step number={5} title="Renombrar importaciones explícitamente (opcional)" isOptional={true}>

El plugin de Intlayer ya maneja los alias a nivel del empaquetador. Si prefieres hacer la dependencia explícita en tus archivos fuente, puedes renombrar las importaciones manualmente:

| Antes                                                                          | Después                                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

Estos son **reemplazos directos**, no se requieren cambios en las firmas de llamada, argumentos o tipos de retorno.

</Step>
<Step number={6} title="Activar la Automatización de Traducción con IA" isOptional={true}>

Una vez que Intlayer esté configurado, utiliza su CLI para llenar automáticamente las traducciones faltantes:

```bash packageManager="npm"
# Probar traducciones faltantes (agregar al CI)
npx intlayer test

# Llenar traducciones faltantes con IA
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Añade la configuración de IA a `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> Consulta la [documentación de CLI de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md) para ver todas las opciones disponibles.

- [documentación de CLI de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)

</Step>

</Steps>

## Qué puedes eliminar tras la migración

Una vez que el adaptador de compatibilidad esté en su lugar, el siguiente código repetitivo de `next-i18next` se puede eliminar:

| Archivo / patrón                                  | Por qué ya no es necesario                                                                                                                                     |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`                          | La carga de diccionarios pasa a `intlayer.config.ts`. Conserva el archivo para el bloque de enrutamiento `i18n` o las opciones de ejecución como `fallbackNS`. |
| `next-i18next` del `package.json`                 | Muévelo a `devDependencies`: `@intlayer/next-i18next` ocupa su lugar en el bundle, pero lo sigue declarando como peer dependency.                              |
| Bundles de idiomas JSON (`public/locales/*.json`) | Los bundles JSON solo son necesarios mientras una regla de contenido los lea. Cuando migres a archivos `.content.ts`, puedes eliminar la carpeta JSON.         |

Además, Intlayer **descubre todos los archivos `.content.ts` y `.content.json`** de tu codebase (en cualquier lugar del proyecto, salvo `node_modules` y las salidas de build). Pon `my-component.content.ts` junto a `MyComponent.tsx` y se detecta en el build: sin configuración, imports, registro ni índice central.

## Configurar TypeScript

Intlayer usa el aumento de módulos para ofrecer autocompletado completo de TypeScript para tus claves de traducción. Asegúrate de que tu `tsconfig.json` incluya los tipos generados automáticamente:

```json5 fileName="tsconfig.json"
{
  // ... Tus configuraciones de TypeScript existentes
  "include": [
    // ... Tus configuraciones de TypeScript existentes
    ".intlayer/**/*.ts", // Incluir los tipos generados automáticamente
  ],
}
```

## Configuración de Git

Añade el directorio generado por Intlayer a tu `.gitignore`:

```plaintext fileName=".gitignore"
# Ignorar los archivos generados por Intlayer
.intlayer
```

## Preguntas frecuentes

<FAQ>

<Question title="¿Puedo migrar desde next-i18next sin pasarme al App Router?">

Sí. Conserva el Pages Router, tu `getStaticProps` y `appWithTranslation`, y envuelve `next.config.ts` con `createNextI18nPlugin()`. Las URL de tus idiomas se mantienen porque el bloque `i18n` integrado de Next.js sigue enrutándolas. Migrar al App Router es un proyecto aparte que puedes planificar más adelante.

</Question>

<Question title="¿Sigo necesitando serverSideTranslations después de migrar desde next-i18next?">

Puedes dejar las llamadas. La versión del adaptador ya no carga archivos JSON: devuelve la estructura de props que espera `appWithTranslation` y aplica una sobrescritura de configuración si pasas una. En desarrollo registra que la llamada no tiene utilidad con Intlayer. Las páginas nuevas no la necesitan para obtener sus diccionarios.

</Question>

<Question title="¿next-i18next.config.js sigue funcionando después de migrar a Intlayer?">

En parte. El plugin lee `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` e `interpolation.escapeValue` de él, y el Pages Router sigue usando su bloque `i18n`. La carga de mensajes pasa a `intlayer.config.ts`, así que declara ahí los mismos idiomas y apunta una regla de contenido a `public/locales`.

</Question>

</FAQ>

## Profundizar Más

- [Editor Visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [Extensión de VS Code de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Intlayer con Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_page_router.md)
