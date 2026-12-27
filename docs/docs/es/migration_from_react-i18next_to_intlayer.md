---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrar de react-i18next a Intlayer"
description: "Migra una app React o Next.js de react-i18next a Intlayer paso a paso, empezando por los adaptadores de compatibilidad para no romper nada."
keywords:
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
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leer los archivos de mensajes con una regla de contenido en lugar del plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrar de react-i18next / i18next a Intlayer

## ¿Por qué migrar de react-i18next / i18next a Intlayer?

<AccordionGroup>
<Accordion header="Tamaño del bundle">

Carga solo el contenido que necesita cada página, no archivos JSON enteros. En un build estático de TanStack Start (React), la librería `react-intlayer` pesa **4,8 KiB** con gzip, frente a 20,0 KiB de `react-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)).

![Tamaño de la biblioteca en TanStack Start (React), en gzip: 4,8 KiB para react-intlayer, 3,7 para lingui, 13,0 para use-intl y 20,0 para react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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

Existen dos estrategias complementarias para migrar de `react-i18next` / `i18next` a Intlayer:

1. **Adaptador de compatibilidad (recomendado para aplicaciones existentes)**: Instala `@intlayer/react-i18next` (para componentes React) y/o `@intlayer/i18next` (para la instancia core de `i18n`). Estos paquetes exponen **exactamente la misma API** que `react-i18next` / `i18next` pero delegan todo el trabajo de traducción a Intlayer. Mantienes tus llamadas existentes a `useTranslation`, `Trans`, `withTranslation`, `i18next.t()`, el único cambio es la ruta de importación.

2. **Migración completa**: Reemplaza gradualmente las APIs de `react-i18next` por hooks nativos de Intlayer (`useIntlayer`, `IntlayerProvider`) y colocaliza el contenido en archivos `.content.ts` junto a tus componentes.

Esta guía cubre primero la **Estrategia 1** (adaptador de compatibilidad de fácil uso), y luego revisa la migración completa opcional.

## Tabla de Contenidos

<TOC/>

## Migración rápida

Los siguientes pasos son el mínimo requerido para que tu aplicación `react-i18next` existente funcione sobre Intlayer con cero cambios en el código.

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

Detecta `react-i18next` y conecta Intlayer detrás, sin cambiar tus componentes:

- instala Intlayer y los adaptadores `@intlayer/react-i18next` y `@intlayer/i18next`
- mueve `react-i18next` a `devDependencies`, ya que el adaptador ocupa su lugar en el bundle
- crea `intlayer.config.ts` con una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) que apunta a tus archivos de mensajes existentes
- añade el plugin del adaptador a `vite.config.ts` o `next.config.ts`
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> Mantén `react-i18next` e `i18next` instalados: los adaptadores los declaran como peer dependencies y usan sus tipos (basta con `devDependencies`).

</Step>
<Step number={3} title="Configurar Intlayer">

El comando `intlayer init` crea un archivo inicial `intlayer.config.ts`. Actualízalo para que coincida con tus locales existentes y apunta una regla de contenido a tus archivos de mensajes:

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
      // coincide con la sintaxis de marcador de posición react-i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** asocia un locale con la ruta de su archivo JSON, desde la raíz del proyecto. Intlayer vigila estos archivos en desarrollo. La opción `format: 'i18next'` garantiza que los placeholders como `{{name}}` se parseen correctamente.

</Step>
<Step number={4} title="Añadir el Plugin de Intlayer a tu Bundler">

Envuelve tu configuración de empaquetador existente con el plugin de compatibilidad. Este compone el plugin principal de Intlayer, vincula el monitoreo de contenido, y, críticamente, **inyecta alias de módulos** para que tus llamadas existentes a `import … from 'react-i18next'` (y `'i18next'`) sean redirigidas transparentemente a `@intlayer/react-i18next` / `@intlayer/i18next` en tiempo de compilación. No se requieren cambios en los archivos fuente.

**Para Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` envuelve el plugin `intlayer()` de `vite-intlayer` y añade los alias de `react-i18next` / `i18next`. Usar el plugin regular `intlayer()` de `vite-intlayer` compila los diccionarios pero **no** añade los alias, tendrías que renombrar las importaciones a `@intlayer/*` manualmente (ver el Paso 5).

**Para Next.js:**

Si utilizas `next-i18next` (integración con Pages Router), instala `@intlayer/next-i18next` y `next-intlayer`:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

Luego, agrega el plugin de compatibilidad a tu `next.config.ts` (inyecta los alias `next-i18next` / `react-i18next` / `i18next`):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* tus opciones */};

export default withIntlayer(nextConfig);
```

> **Ya no necesitas `i18next.init()` ni configuración manual del provider.** Intlayer compila todos los diccionarios **en tiempo de compilación**, por lo que no hay paso de carga en tiempo de ejecución. El proveedor aliasado maneja la inicialización por ti.

</Step>

</Steps>

Eso es todo para la migración rápida. Tu aplicación ahora funciona sobre Intlayer mientras mantiene intactas todas las importaciones y APIs de `react-i18next`.

> **Claves de traducción tipadas.** Una vez compilados tus diccionarios, importa `useTranslation` desde `@intlayer/react-i18next` y tu instancia de i18next (para `getFixedT`) desde `@intlayer/i18next` (consulta el paso 5) para tiparlos a partir de tu contenido: tu IDE autocompleta las claves y las rutas no válidas son errores de TypeScript en el build. Las importaciones de `react-i18next` / `i18next` sin cambios conservan los tipos de la biblioteca original. No se necesita ninguna otra configuración.
>
> ```tsx
> // 'about' es una clave de diccionario registrada → t() solo acepta rutas válidas
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autocompletado
> t("does.not.exist"); // ✗ Error de TypeScript
>
> // Lado del servidor (instancia i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ tipado
> ```

## Migración completa

Los pasos a continuación son opcionales y pueden hacerse incrementalmente. Desbloquean todas las funcionalidades de Intlayer: editor visual, Intlayer Studio, archivos de contenido tipados, automatización de traducción con IA y más.

<Steps>
<Step number={5} title="Renombrar importaciones explícitamente (opcional)" isOptional={true}>

Los plugins de Intlayer ya manejan los alias a nivel del empaquetador. Si prefieres hacer la dependencia explícita en tus archivos de origen, puedes renombrar las importaciones manualmente:

| Antes                                              | Después                                                      |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Para Next.js (`next-i18next`):

| Antes                                                                          | Después                                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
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

Una vez que los adaptadores de compatibilidad estén en su lugar, el siguiente código repetitivo de `react-i18next` / `i18next` se puede eliminar:

| Archivo / patrón                           | Por qué ya no es necesario                                                                                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Llamadas a `i18next.init()`                | El proveedor de Intlayer inicializa todo automáticamente; no hay paso de carga en tiempo de ejecución.                                                 |
| `I18nextProvider` / `initReactI18next`     | El plugin de Intlayer maneja la inyección de manera interna.                                                                                           |
| Bundles de idiomas JSON (`locales/*.json`) | Los bundles JSON solo son necesarios mientras una regla de contenido los lea. Cuando migres a archivos `.content.ts`, puedes eliminar la carpeta JSON. |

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

<Question title="¿Cómo cargo las traducciones con lazy loading después de migrar desde react-i18next?">

Ya no necesitas `i18next-http-backend`, y `loadNamespaces()` no hace nada en el adaptador. Intlayer divide el contenido por diccionario en tiempo de build. Para cargar cada idioma bajo demanda, pon `dictionary.importMode` en `'dynamic'` en `intlayer.config.ts`. El modo dynamic se apoya en Suspense, así que mantén un límite `<Suspense>` alrededor de los componentes traducidos.

</Question>

<Question title="¿Puedo usar useIntlayer y el useTranslation de react-i18next en la misma aplicación?">

Sí. Con el adaptador instalado, ambos hooks leen diccionarios de Intlayer, así que puedes migrar un componente cada vez. Los componentes existentes conservan `useTranslation`, mientras los nuevos declaran un archivo `.content.ts` y llaman a `useIntlayer` de `react-intlayer`. Cuando muevas un namespace, elimina sus entradas JSON para que una sola fuente declare cada clave.

</Question>

<Question title="¿La traducción con IA sobrescribirá mis archivos JSON de react-i18next existentes?">

`intlayer fill` se ejecuta en modo `complete` por defecto: añade lo que falta y deja las traducciones existentes como están. Escribe en tus archivos JSON y conserva el orden de las claves, el anidamiento y la indentación. `--mode review` además revisa las claves existentes. Consulta el [comando `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md).

</Question>

</FAQ>

## Profundizar Más

- [Editor Visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [Extensión de VS Code de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Intlayer con React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+react.md)
- [Intlayer con Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)
