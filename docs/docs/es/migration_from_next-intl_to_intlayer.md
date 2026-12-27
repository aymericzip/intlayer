---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrar de next-intl a Intlayer"
description: "Migra una app Next.js de next-intl a Intlayer paso a paso, empezando por el adaptador @intlayer/next-intl para no romper nada."
keywords:
  - next-intl
  - intlayer
  - migración
  - internacionalización
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leer los archivos de mensajes con una regla de contenido en lugar del plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrar de next-intl a Intlayer

## ¿Por qué migrar de next-intl a Intlayer?

<AccordionGroup>
<Accordion header="Tamaño del bundle">

Carga solo el contenido que necesita cada página, no archivos JSON enteros. En un build estático de Next.js, la librería `next-intlayer` pesa **5,2 KiB** con gzip, frente a 13,2 KiB de `next-intl` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md)).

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

## Estrategia de migración

Para una app existente, usa el **adaptador de compatibilidad**. `@intlayer/next-intl` expone **exactamente la misma API** que `next-intl`, e Intlayer hace el trabajo de traducción por debajo.

Conserva `useTranslations`, `getTranslations`, `NextIntlClientProvider` y lo demás: **solo cambia la ruta de importación**, no las firmas de llamada, las props ni la estructura de los componentes.

Más adelante puedes migrar los archivos uno a uno al formato `.content.ts`, más completo, para obtener el editor visual, Intlayer Studio y contenido por componente. Es opcional.

## Tabla de Contenidos

<TOC/>

## Migración rápida

Los siguientes pasos son el mínimo requerido para que tu aplicación `next-intl` existente funcione sobre Intlayer con cero cambios en el código.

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

Detecta `next-intl` y conecta Intlayer detrás, sin cambiar tus componentes:

- instala Intlayer y el adaptador `@intlayer/next-intl`
- mueve `next-intl` a `devDependencies`, ya que el adaptador ocupa su lugar en el bundle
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

Instala los paquetes principales de Intlayer y el adaptador de compatibilidad `@intlayer/next-intl`:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> Mantén `next-intl` instalado: el adaptador lo declara como peer dependency y usa sus tipos (basta con `devDependencies`). El adaptador también se encarga del **enrutamiento de URL** (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`).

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
      // 'icu' coincide con la sintaxis de marcador de posición ICU de next-intl: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** asocia un locale con su archivo JSON, desde la raíz del proyecto. Intlayer observa estos archivos en desarrollo. `format: 'next-intl'` interpreta placeholders ICU como `{name}` y `{count, plural, one {# item} other {# items}}`.

> Para obtener una lista completa de opciones de configuración, consulta la [documentación de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md).

- [documentación de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

</Step>
<Step number={4} title="Añadir el Plugin de Intlayer a Next.js">

Envuelve tu configuración existente de Next.js con `createNextIntlPlugin` desde `@intlayer/next-intl/plugin`. Este envoltorio compone `withIntlayer` **e** inyecta los alias `next-intl` → `@intlayer/next-intl` por ti:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* tus opciones de configuración existentes */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` envuelve `withIntlayer`: detecta **Webpack** o **Turbopack**, observa el contenido, compila los diccionarios e **inyecta alias** que redirigen en el build tus `import … from 'next-intl'`, incluidos `/server`, `/routing`, `/navigation` y `/middleware`, a `@intlayer/next-intl`. No hace falta cambiar el código fuente.
>
> Con el `withIntlayer` simple de `next-intlayer/server`, los diccionarios se compilan pero **no** se añaden los alias de `next-intl`: renombra los imports tú mismo (paso 5).

> **Ya no necesitas `getRequestConfig` ni `loadMessages`.** Intlayer compila todos los diccionarios en **tiempo de build**, así que puedes eliminar el `src/i18n.ts` que cargaba los bundles JSON en cada petición (conserva solo sus partes de enrutamiento si aún usas `createNavigation`).

</Step>

</Steps>

Eso es todo para la migración rápida. Tu aplicación ahora funciona sobre Intlayer mientras mantiene intactas todas las importaciones y APIs de `next-intl`.

> **Claves de traducción tipadas.** Una vez compilados tus diccionarios, importa `useTranslations` desde `@intlayer/next-intl` y `getTranslations` desde `@intlayer/next-intl/server` (consulta el paso 5) para tiparlos a partir de tu contenido: tu IDE autocompleta las claves y las rutas no válidas son errores de TypeScript en el build. Las importaciones de `next-intl` sin cambios conservan los tipos de la biblioteca original. No se necesita ninguna otra configuración.
>
> ```tsx
> // Componente de cliente, 'about' es una clave de diccionario registrada
> const t = useTranslations("about");
> t("counter.label"); // ✓ autocompletado
> t("does.not.exist"); // ✗ Error de TypeScript
>
> // Componente de servidor
> const t = await getTranslations("about");
> t("counter.label"); // ✓ tipado
> ```

## Migración completa

Los pasos a continuación son opcionales y pueden hacerse incrementalmente. Desbloquean todas las funcionalidades de Intlayer: editor visual, Intlayer Studio, archivos de contenido tipados, automatización de traducción con IA y más.

<Steps>
<Step number={5} title="Renombrar importaciones explícitamente (opcional)" isOptional={true}>

`createNextIntlPlugin()` ya crea el alias `next-intl` → `@intlayer/next-intl` en el bundler. Para hacer explícita la dependencia en tu código fuente (y usar el plugin `withIntlayer` simple), renombra los imports:

| Antes                                                 | Después                                                         |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> Los imports de enrutamiento también tienen versión en el adaptador, renómbralos igual. `createMiddleware` lee los locales de `intlayer.config.ts` e ignora su argumento:
>
> ```ts
> // Versiones del adaptador de los imports de enrutamiento de next-intl
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `defineRouting` de `@intlayer/next-intl/routing` combina automáticamente la configuración de locales de tu `intlayer.config.ts`.

</Step>
<Step number={6} title="Activar la Automatización de Traducción con IA" isOptional={true}>

Una vez que Intlayer esté configurado, puedes usar su CLI para llenar automáticamente las traducciones faltantes utilizando el LLM de tu elección:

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

Añade una `OPENAI_API_KEY` (o la clave de tu proveedor preferido) a tu archivo `.env`, luego amplía tu `intlayer.config.ts`:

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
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

Una vez que `@intlayer/next-intl` esté en su lugar, el siguiente código repetitivo de `next-intl` se puede eliminar:

| Archivo / patrón                                      | Por qué ya no es necesario                                                                                                                                                                           |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Exportación `getRequestConfig` de `src/i18n.ts`       | Intlayer compila los diccionarios en tiempo de compilación; no hay carga de mensajes por cada solicitud. Conserva el archivo solo si exporta además ayudantes de enrutamiento de `createNavigation`. |
| Llamadas `loadMessages()` / `getMessages()` en layout | El `NextIntlClientProvider` de `@intlayer/next-intl` lee de la salida compilada; no se requiere la prop `messages`.                                                                                  |
| Importaciones `locales/{locale}/*.json` en layout     | Los bundles JSON solo son necesarios mientras una regla de contenido los lea. Cuando migres a archivos `.content.ts`, puedes eliminar la carpeta JSON.                                               |

Además, Intlayer **descubre todos los archivos `.content.ts` y `.content.json`** de tu codebase (en cualquier lugar del proyecto, salvo `node_modules` y las salidas de build). Pon `about.content.ts` junto a `about/page.tsx` y se detecta en el build: sin configuración, imports, registro ni índice central.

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

<Question title="¿Cambiarán mis URL cuando migre de next-intl a Intlayer?">

Pueden cambiar. El middleware y las APIs de navegación del adaptador siguen `routing.mode` en `intlayer.config.ts`. Su valor por defecto, `'prefix-no-default'`, equivale a `localePrefix: 'as-needed'`. next-intl usa `'always'` por defecto, así que pon `mode: 'prefix-all'` para conservar `/en/about`. Usa `'no-prefix'` para `'never'`.

</Question>

<Question title="¿Por qué dejaron de funcionar las redirecciones de idioma de next-intl después de ejecutar intlayer init?">

En una configuración nueva para una aplicación que ya tiene una biblioteca de i18n, `intlayer init` escribe `routing.enableProxy: false`. El `createMiddleware` del adaptador usa el proxy de Intlayer, que entonces deja pasar todas las peticiones. Quita la línea, o ponla en `true`:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="¿Cómo migro los pathnames localizados de next-intl?">

Muévelos a `routing.rewrite`. El adaptador acepta `pathnames` por compatibilidad de la API, pero no lo aplica. Declara cada ruta traducida con `nextjsRewrite` de `intlayer/routing`, usando el segmento `[locale]` en tus patrones. Consulta las [reescrituras de URL personalizadas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/custom_url_rewrites.md).

</Question>

<Question title="¿Los visitantes conservan su idioma guardado tras migrar desde next-intl?">

No por defecto. next-intl guarda la elección en la cookie `NEXT_LOCALE`, mientras que Intlayer lee `INTLAYER_LOCALE`. El middleware del adaptador sigue escribiendo `NEXT_LOCALE`, pero para leer las cookies existentes, indícala en la configuración de almacenamiento: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## Profundizar Más

- [Editor Visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [Extensión de VS Code de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Intlayer con Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)
