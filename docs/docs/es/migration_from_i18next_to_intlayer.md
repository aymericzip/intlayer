---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrar de i18next a Intlayer"
description: "Migra una app JavaScript o TypeScript de i18next a Intlayer paso a paso, empezando por el adaptador @intlayer/i18next para no romper nada."
keywords:
  - i18next
  - intlayer
  - migración
  - internacionalización
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Leer los archivos de mensajes con una regla de contenido en lugar del plugin `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrar de i18next a Intlayer

## ¿Por qué migrar de i18next a Intlayer?

<AccordionGroup>
<Accordion header="Tamaño del bundle">

Carga solo el contenido que necesita cada página, no archivos JSON enteros. Intlayer ayuda a **reducir el tamaño de tu bundle y tus páginas hasta en un 50 %**.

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

Existen dos estrategias complementarias para migrar de `i18next` a Intlayer:

1. **Adaptador de compatibilidad (recomendado para aplicaciones existentes)**: Instala `@intlayer/i18next`. Este paquete expone **exactamente la misma API** que `i18next` pero delega todo el trabajo de traducción a Intlayer en segundo plano. Mantienes tus llamadas existentes a `i18next.t()`, `i18next.changeLanguage()` y `createInstance()`, el único cambio es la ruta de importación y la inicialización.

2. **Migración completa**: Reemplaza gradualmente las APIs de `i18next` por herramientas nativas de Intlayer y colocaliza el contenido en archivos `.content.ts`.

Esta guía cubre primero la **Estrategia 1** (adaptador de compatibilidad de fácil uso), y luego revisa la migración completa opcional.

## Tabla de Contenidos

<TOC/>

## Migración rápida

Los siguientes pasos son el mínimo requerido para que tu aplicación `i18next` existente funcione sobre Intlayer sin cambios en el código.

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

Detecta `i18next` y conecta Intlayer detrás, sin cambiar tus componentes:

- instala Intlayer y el adaptador `@intlayer/i18next`
- mueve `i18next` a `devDependencies`, ya que el adaptador ocupa su lugar en el bundle
- crea `intlayer.config.ts` con una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) que apunta a tus archivos de mensajes existentes
- añade `i18nextVitePlugin` a `vite.config.ts`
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
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> Mantén `i18next` instalado: el adaptador lo declara como peer dependency y usa sus tipos (basta con `devDependencies`).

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
      // coincide con la sintaxis de marcador de posición de i18next: {{name}}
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
<Step number={4} title="Actualizar los alias del Bundler (Opcional)">

Si estás usando un empaquetador (Vite, Webpack, esbuild), puedes inyectar un alias de módulo para que `import ... from 'i18next'` se resuelva automáticamente a `@intlayer/i18next`. Esto elimina la necesidad de cambiar manualmente cualquier importación en tu base de código.

**Para Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` envuelve el plugin `intlayer()` de `vite-intlayer` y añade el alias `i18next` → `@intlayer/i18next` por ti. Usar el plugin simple `intlayer()` de `vite-intlayer` compila los diccionarios pero **no** añade el alias, entonces tendrías que renombrar las importaciones a `@intlayer/i18next` manualmente (ver el siguiente paso).

</Step>

</Steps>

Eso es todo para la migración rápida. Tu aplicación ahora funciona sobre Intlayer mientras mantiene intactas todas las importaciones y APIs de `i18next`.

## Migración completa

Los pasos a continuación son opcionales y pueden hacerse incrementalmente. Desbloquean todas las funcionalidades de Intlayer: editor visual, Intlayer Studio, archivos de contenido tipados, automatización de traducción con IA y más.

<Steps>
<Step number={5} title="Renombrar importaciones explícitamente (opcional)" isOptional={true}>

Si prefieres hacer la dependencia explícita en tus archivos fuente, o si no usas un plugin de bundler para alias de importación, puedes renombrar las importaciones manualmente:

| Antes                                      | Después                                              |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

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

Una vez que el adaptador de compatibilidad esté en su lugar, el siguiente código repetitivo de `i18next` se puede eliminar:

| Archivo / patrón                           | Por qué ya no es necesario                                                                                                                                                                   |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Llamadas `i18next.init()`                  | Intlayer inicializa todo automáticamente; no hay paso de carga en tiempo de ejecución. Conserva una llamada que defina opciones como `defaultNS` o `interpolation`: el adaptador las aplica. |
| `i18next.use(...)`                         | Intlayer no usa plugins de i18next, backends o detectores de idiomas.                                                                                                                        |
| Bundles de idiomas JSON (`locales/*.json`) | Los bundles JSON solo son necesarios mientras una regla de contenido los lea. Cuando migres a archivos `.content.ts`, puedes eliminar la carpeta JSON.                                       |

Además, Intlayer **descubre todos los archivos `.content.ts` y `.content.json`** de tu codebase (en cualquier lugar del proyecto, salvo `node_modules` y las salidas de build). Pon `my-component.content.ts` junto a `my-component.ts` y se detecta en el build: sin configuración, imports, registro ni índice central.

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

<Question title="¿Qué reemplaza a i18next-browser-languagedetector e i18next-http-backend después de migrar?">

No hay que cargar nada por HTTP: Intlayer compila tus diccionarios en tiempo de build. La detección del idioma es distinta. La instancia de `@intlayer/i18next` arranca con `lng`, o con tu `defaultLocale`, y no ejecuta ningún detector. Lee tú el idioma del visitante y pásalo a `i18next.changeLanguage()`.

</Question>

<Question title="¿Por qué se ignoran los resources pasados a i18next.init() después de migrar?">

El adaptador lee los mensajes de los diccionarios compilados de Intlayer, así que los `resources` pasados a `init()` o `createInstance()` se ignoran y se muestra una advertencia. Apunta una regla de contenido a los archivos JSON que alimentaban `resources` y quita la opción. Conserva el resto de la llamada a `init()`, como `defaultNS` o `interpolation`.

</Question>

<Question title="¿Cómo se corresponden los namespaces de i18next con los diccionarios de Intlayer?">

Un namespace se convierte en un diccionario, así que `t('common:title')` lee el campo `title` del diccionario `common`. Con un archivo por namespace, usa una ruta como `./src/locales/{{locale}}/{{key}}.json`. Con todos los namespaces como claves de primer nivel de un único archivo por idioma, mantén `splitKeys: true`. Consulta las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md).

</Question>

<Question title="¿Puedo migrar un backend Node.js desde i18next sin un bundler?">

Sí. No hay un bundler que cree alias para los imports, así que renombra `from 'i18next'` a `from '@intlayer/i18next'` en tus archivos de servidor y ejecuta `npx intlayer build` antes de arrancar el servidor para que existan los diccionarios. En los handlers de peticiones, `i18next.getFixedT(locale)` mantiene el idioma limitado a una petición.

</Question>

</FAQ>

## Profundizar Más

- [Editor Visual de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [Extensión de VS Code de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
