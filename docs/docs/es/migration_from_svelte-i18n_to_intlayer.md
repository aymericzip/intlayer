---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrar de svelte-i18n a Intlayer"
description: "Migra una aplicación Svelte o SvelteKit de svelte-i18n a Intlayer paso a paso. Mantén funcionando los stores $_, $date y $number con el compat adapter @intlayer/svelte-i18n."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leer los archivos de mensajes con una regla de contenido en lugar del plugin `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrar de svelte-i18n a Intlayer

## ¿Por qué migrar de svelte-i18n a Intlayer?

<AccordionGroup>
<Accordion header="Tamaño del bundle">

Intlayer solo envía los diccionarios que usa cada página, no archivos de locale enteros. La librería nativa `svelte-intlayer` pesa **3,8 KiB** con gzip, frente a 16,6 KiB de `svelte-i18n`. En la misma app de 10 páginas en 10 idiomas, una página descarga **42,7 KB** de JavaScript en lugar de 55,9 KB con carga dinámica con alcance, y 62,2 KB en lugar de 106,3 KB con carga estática ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/svelte.md)). Estas cifras miden `svelte-intlayer` nativo, no el adaptador de compatibilidad.

![Tamaño de la biblioteca medido en Svelte, con gzip: 3,8 KiB para svelte-intlayer, 16,6 KiB para svelte-i18n, 1,8 KiB para paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Mantenibilidad">

Los diccionarios están **tipados**: con `useIntlayer`, una clave o un campo erróneo es un error de TypeScript. Los ids de `$_` siguen siendo cadenas simples. El contenido puede colocalizarse con los componentes que lo usan.

</Accordion>
<Accordion header="Agente de IA">

El contenido ubicado junto a los componentes **reduce el contexto necesario** para los LLM. Intlayer incluye una **CLI** para detectar traducciones faltantes, un **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**, un **[servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)** y **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)**.

</Accordion>
<Accordion header="Automatización">

Traduce los mensajes faltantes en tu pipeline de CI/CD con el LLM que prefieras, o en segundo plano con l[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md).

</Accordion>
<Accordion header="Escalar con perfiles no técnicos">

Intlayer ofrece un **[editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)** autoalojado e **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)** para que traductores y redactores editen el contenido en tiempo real.

</Accordion>
</AccordionGroup>

> Para entender de dónde vienen estas librerías, lee [la historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md).

## Estrategias de migración

1. **Compat adapter (recomendado para aplicaciones existentes)**: instala `@intlayer/svelte-i18n`. Expone la misma API que `svelte-i18n` (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…) y sirve los mensajes desde los diccionarios de Intlayer. ICU MessageFormat funciona como antes.
2. **Migración completa**: reemplaza gradualmente los stores de svelte-i18n por `useIntlayer` de `svelte-intlayer` y archivos `.content.ts` ubicados junto a tus componentes.

## Tabla de contenidos

<TOC/>

## Migración rápida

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

Detecta `svelte-i18n` y conecta Intlayer detrás, sin cambiar tus componentes:

- instala Intlayer y el adaptador `@intlayer/svelte-i18n`
- mueve `svelte-i18n` a `devDependencies`, ya que el adaptador ocupa su lugar en el bundle
- crea `intlayer.config.ts` con una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) que apunta a tus archivos de mensajes existentes
- añade `svelteI18n()` a `vite.config.ts`
- deja intactos tus rutas, providers y layouts

Con `--interactive`, también puedes añadir herramientas opcionales: traducción con IA, workflows de GitHub Actions, skills para agentes, servidor MCP, extensión de VS Code y Studio.

> Los agentes de IA y los jobs de CI no pueden responder a los prompts: ejecuta `npx intlayer init` sin `--interactive`.

El comando omite lo que ya está configurado, así que puedes volver a ejecutarlo sin riesgo. Consulta la [referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md) para ver todas las opciones y subcomandos.

- [Referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md)

Si ejecutaste `init`, los pasos 2 a 4 ya están hechos: revisa los archivos generados y continúa con el paso 5. En la regla de contenido, define `format: "icu"`: `init` escribe actualmente `i18next`, que muestra `{name}` como texto plano.

</Step>
<Step number={2} title="Instalar los paquetes de Intlayer">

Instala los paquetes de Intlayer y el adaptador de compatibilidad:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> Mantén `svelte-i18n` instalado (basta en `devDependencies`): los imports de `svelte-i18n` sin cambios toman de él sus tipos de TypeScript.

</Step>
<Step number={3} title="Configurar Intlayer">

Apunta una regla de contenido a tus archivos de traducción existentes. Con un archivo por namespace (`src/locales/en/home.json`), cada archivo se convierte en un diccionario:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` se resuelve al campo `title` del diccionario `home`. Si usas un único archivo por locale (`src/locales/en.json`) con namespaces anidados, usa en su lugar `content: ({ locale }) => \`./src/locales/${locale}.json\``: cada clave de primer nivel se convierte en un diccionario.

</Step>
<Step number={4} title="Añadir el plugin de Vite">

`svelteI18n()` ejecuta el build de Intlayer y crea un alias de `svelte-i18n` hacia `@intlayer/svelte-i18n`, sin cambios en tus archivos fuente.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> Para SvelteKit, añade `svelteI18n()` después de `sveltekit()` en el mismo array `plugins`.

</Step>
<Step number={5} title="Simplificar la configuración i18n">

Mantén `init()`, pero elimina `register()` y `addMessages()`: los mensajes vienen de los diccionarios de Intlayer.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

Tus componentes siguen funcionando sin cambios:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

Asignar `$locale = 'fr'` cambia el idioma tanto de los stores de svelte-i18n como de `useIntlayer`.

## Migración completa

<Steps>
<Step number={6} title="Renombrado explícito de imports (opcional)" isOptional={true}>

El plugin de Vite ya gestiona los alias. Para hacer explícita la dependencia:

| Antes                                        | Después                                                |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="Mover el contenido a archivos .content.ts" isOptional={true}>

Los nuevos componentes pueden usar contenido nativo de Intlayer, junto a las llamadas de svelte-i18n existentes:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
```

</Step>
<Step number={8} title="Activar la traducción con IA" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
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

Las traducciones completadas se escriben de vuelta en tus archivos JSON. Consulta la [documentación de la CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md) para configurar la IA.

</Step>
</Steps>

## Qué puedes eliminar después de la migración

| Archivo / patrón                          | Por qué ya no es necesario                                    |
| ----------------------------------------- | ------------------------------------------------------------- |
| Llamadas a `register()` / `addMessages()` | Intlayer compila y carga los diccionarios.                    |
| `waitLocale()` antes del render           | Los mensajes están disponibles en cuanto se define la locale. |

## Configurar TypeScript

Incluye los tipos generados en tu `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Configuración de Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Preguntas frecuentes

<FAQ>

<Question title="¿Puedo seguir cargando algunos mensajes en tiempo de ejecución con register() de svelte-i18n?">

Sí. El adaptador conserva `register()`, `addMessages()` y `waitLocale()` para los catálogos que viven fuera de Intlayer, como los mensajes obtenidos de tu propia API. Los mensajes que provienen de los archivos de tus reglas de contenido no los necesitan, así que quita los loaders que importaban esos archivos.

</Question>

<Question title="¿Cómo paso de un único archivo en.json a contenido por componente en Svelte?">

Empieza con ``content: ({ locale }) => `./src/locales/${locale}.json` ``, para que cada clave de primer nivel se convierta en un diccionario y las llamadas a `$_` no cambien. Después mueve una clave cada vez a un archivo `.content.ts` junto a su componente, léela con `useIntlayer` de `svelte-intlayer` y elimina la clave de todos los archivos JSON.

</Question>

</FAQ>

## Go Further

- [Compat adapter de svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/svelte-i18n.md)
- [Reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md)
- [Intlayer con Vite y Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+svelte.md)
- [Intlayer con SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_svelte_kit.md)
- [Editor visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
