---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrar de vue-i18n a Intlayer"
description: "Migra una app Vue o Nuxt de vue-i18n a Intlayer paso a paso, empezando por el adaptador @intlayer/vue-i18n para no romper nada."
keywords:
  - vue-i18n
  - intlayer
  - migración
  - internacionalización
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leer los archivos de mensajes con una regla de contenido en lugar del plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrar de vue-i18n a Intlayer

## ¿Por qué migrar de vue-i18n a Intlayer?

<AccordionGroup>
<Accordion header="Tamaño del bundle">

Carga solo el contenido que necesita cada página, no archivos JSON enteros. La biblioteca nativa `vue-intlayer` pesa **5,3 KiB** con gzip, frente a 27,3 KiB de `vue-i18n` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/vue.md)).

![Tamaño de la biblioteca (gzip): 5,3 KiB para vue-intlayer, 27,3 KiB para vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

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

Existen dos estrategias complementarias para migrar de `vue-i18n` a Intlayer:

1. **Adaptador de compatibilidad (recomendado para aplicaciones existentes)**: Instala `@intlayer/vue-i18n` (para los componentes de Vue). Este paquete expone **exactamente la misma API** que `vue-i18n` pero delega todo el trabajo de traducción a Intlayer. Mantienes tus llamadas existentes a `$t`, `useI18n()`, y `<i18n-t>`, el único cambio es la ruta de importación y la inicialización.

2. **Migración completa**: Reemplaza gradualmente las APIs de `vue-i18n` por hooks nativos de Intlayer (`useIntlayer`) y colocaliza el contenido en archivos `.content.ts` junto a tus componentes.

Esta guía cubre primero la **Estrategia 1** (adaptador de compatibilidad de fácil uso), y luego revisa la migración completa opcional.

## Tabla de Contenidos

<TOC/>

## Migración rápida

Los siguientes pasos son el mínimo requerido para que tu aplicación `vue-i18n` existente funcione sobre Intlayer con cero cambios en el código de tus componentes.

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

Detecta `vue-i18n` y conecta Intlayer detrás, sin cambiar tus componentes:

- instala Intlayer y el adaptador `@intlayer/vue-i18n`
- mueve `vue-i18n` a `devDependencies`, ya que el adaptador ocupa su lugar en el bundle
- crea `intlayer.config.ts` con una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) que apunta a tus archivos de mensajes existentes
- añade `vueI18nVitePlugin` a `vite.config.ts`
- deja intactos tus rutas, providers y layouts

Con `--interactive`, también puedes añadir herramientas opcionales: traducción con IA, workflows de GitHub Actions, skills para agentes, servidor MCP, extensión de VS Code y Studio.

> Los agentes de IA y los jobs de CI no pueden responder a los prompts: ejecuta `npx intlayer init` sin `--interactive`.

El comando omite lo que ya está configurado, así que puedes volver a ejecutarlo sin riesgo. Consulta la [referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md) para ver todas las opciones y subcomandos.

- [Referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md)

Si ejecutaste `init`, los pasos 2 a 4 ya están hechos: revisa los archivos generados para terminar la migración rápida.

</Step>
<Step number={2} title="Instalar los paquetes de Intlayer">

Instala los paquetes principales de Intlayer y el adaptador de compatibilidad:

```bash packageManager="npm"
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> Mantén `vue-i18n` instalado: el adaptador lo declara como peer dependency y usa sus tipos (basta con `devDependencies`).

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
      // coincide con la sintaxis de marcador de posición vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** asocia un locale con la ruta de su archivo JSON, desde la raíz del proyecto. Intlayer vigila estos archivos en desarrollo. La opción `format: 'vue-i18n'` garantiza que los placeholders se parseen correctamente para `vue-i18n`.

</Step>
<Step number={4} title="Añadir el Plugin de Intlayer a tu Bundler">

Envuelve la configuración de tu bundler con el plugin de compatibilidad. Compone el plugin principal de Intlayer, observa el contenido e **inyecta un alias de módulo** que redirige en el build tus `import … from 'vue-i18n'` a `@intlayer/vue-i18n`. No hace falta cambiar el código fuente.

**Para Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> `vueI18nVitePlugin()` envuelve el plugin `intlayer()` de `vite-intlayer` y añade el alias `vue-i18n`. El plugin `intlayer()` simple compila los diccionarios pero **no** añade el alias: renombra los imports tú mismo (paso 5).

**Para Nuxt:**

Si usas `@nuxtjs/i18n`, sustitúyelo por [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/nuxtjs-i18n.md), que incluye `nuxt-intlayer`:

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // Sustituye a "@nuxtjs/i18n"
});
```

> **No hay mensajes de locale que cargar.** Intlayer compila todos los diccionarios en el **build**. En una app Vue, mantén `createI18n()` y `app.use(i18n)`: registran `$t`, `<i18n-t>` y `v-t`.

</Step>

</Steps>

Eso es todo para la migración rápida. Tu aplicación ahora funciona sobre Intlayer mientras mantiene intactas todas las importaciones y APIs de `vue-i18n`.

> **Claves de traducción tipadas.** Una vez compilados tus diccionarios, importa `useI18n` desde `@intlayer/vue-i18n` (consulta el paso 5) y pasa una opción `namespace` para tiparlo a partir de tu contenido: tu IDE autocompleta las claves y las rutas no válidas son errores de TypeScript en el build. Las importaciones de `vue-i18n` sin cambios conservan los tipos de la biblioteca original. No se necesita ninguna otra configuración.
>
> ```ts
> // 'about' es una clave de diccionario registrada
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ autocompletado
> t("does.not.exist"); // ✗ Error de TypeScript
> ```

## Migración completa

Los pasos a continuación son opcionales y pueden hacerse incrementalmente. Desbloquean todas las funcionalidades de Intlayer: editor visual, Intlayer Studio, archivos de contenido tipados, automatización de traducción con IA y más.

<Steps>
<Step number={5} title="Renombrar importaciones explícitamente (opcional)" isOptional={true}>

`vueI18nVitePlugin()` ya crea el alias `vue-i18n` → `@intlayer/vue-i18n` en el bundler. Para hacer explícita la dependencia en tu código fuente, renombra los imports:

| Antes                                   | Después                                           |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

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
      format: "vue-i18n",
      content: ({ locale }) => `./src/locales/${locale}.json`,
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

Con el adaptador de compatibilidad en su sitio, este es el boilerplate de `vue-i18n` que puedes eliminar y el que debes mantener:

| Archivo / patrón                             | Qué hacer                                                                                                                                                         |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opción `messages` de `createI18n()`          | Elimínala: los diccionarios se compilan en el build y `messages` es solo un fallback. Mantén la llamada a `createI18n()`.                                         |
| Registro del plugin de Vue (`app.use(i18n)`) | Mantenlo con el adaptador: registra `$t`, `<i18n-t>` y `v-t`. Tras una migración completa a `useIntlayer`, sustitúyelo por `app.use(intlayer)` de `vue-intlayer`. |
| Bundles de idiomas JSON (`locales/*.json`)   | Los bundles JSON solo son necesarios mientras una regla de contenido los lea. Cuando migres a archivos `.content.ts`, puedes eliminar la carpeta JSON.            |

Además, Intlayer **descubre todos los archivos `.content.ts` y `.content.json`** de tu codebase (en cualquier lugar del proyecto, salvo `node_modules` y las salidas de build). Pon `my-component.content.ts` junto a `MyComponent.vue` y se detecta en el build: sin configuración, imports, registro ni índice central.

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

<Question title="¿Tengo que cambiar a la Composition API para migrar desde vue-i18n?">

No. El `createI18n()` del adaptador acepta `legacy: true` y registra `$t`, `$tc`, `$te`, `$d`, `$n` e `$i18n` para los componentes con Options API. Puedes mantener ese estilo durante la migración y pasar los componentes a `useI18n()` o `useIntlayer` cuando los rehagas.

</Question>

<Question title="¿Puedo migrar una aplicación Vue de vue-i18n a useIntlayer componente a componente?">

Sí. Con el adaptador, `app.use(i18n)` también instala Intlayer, así que los componentes que usan `$t` y los que llaman a `useIntlayer` de `vue-intlayer` conviven. Mueve una clave de primer nivel de tu JSON a un archivo `.content.ts` cada vez, y elimínala del JSON para que la declare una sola fuente.

</Question>

<Question title="¿Por qué se ignoran los cambios en la opción messages de createI18n después de migrar?">

`messages` solo es un fallback una vez instalado el adaptador: el contenido viene de los diccionarios compilados a partir de tus archivos. Edita el archivo de mensajes al que apunta tu regla de contenido y quita la opción `messages` y sus imports de JSON, que de lo contrario seguirían en tu bundle.

</Question>

</FAQ>

## Profundizar Más

- [Editor Visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [Extensión de VS Code de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Intlayer con Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+vue.md)
- [Intlayer con Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nuxt.md)
