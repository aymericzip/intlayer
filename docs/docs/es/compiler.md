---
createdAt: 2025-09-09
updatedAt: 2026-12-26
priority: 8
title: Intlayer Compiler | Extracción Automática de Contenido para i18n
description: "Extrae automáticamente el contenido de tus componentes con el compilador de Intlayer, para una i18n más rápida en Vite, Next.js y más."
keywords:
  - Intlayer
  - Compiler
  - Internacionalización
  - i18n
  - Automatización
  - Extracción
  - Velocidad
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Elegir adónde va el contenido extraído con las reglas de contenido. `compiler.output`, `compiler.noMetadata` y `compiler.dictionaryKeyPrefix` quedan sustituidos. La extracción funciona sin ruta de salida, y hacia archivos de mensajes de next-intl, i18next, vue-i18n, react-intl o Lingui. Extracción de plantillas Angular y plantillas Pug de Vue, se omite `translate="no"`, análisis de archivos Flow, nuevo `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "Corrección de la indicación para configurar el compilador con `intlayer init --interactive`"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Extract `description` by default, add `extractAttributes`, `extractComponentProps` and `cache`, document module-scope strings after a locale switch"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-10
    changes: "Update compiler options, add FilePathPattern support"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Actualizar opciones del compilador"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Lanzamiento del Compiler"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer Compiler: Extracción Automática de Contenido para i18n

<iframe title="Todo sobre i18n: la guía completa de la internacionalización web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## ¿Qué es el Intlayer Compiler?

El **Intlayer Compiler** automatiza la internacionalización (i18n). Analiza tu código fuente (JSX, TSX, JS, TS, Vue, Svelte, Astro y plantillas Angular mediante `intlayer extract`), extrae el contenido y genera los archivos de diccionario. El contenido permanece junto a tus componentes e Intlayer mantiene sincronizados los diccionarios.

![El Intlayer Compiler convierte el texto de Home.tsx en un archivo home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## ¿Por qué usar el Intlayer Compiler?

- **Automatización**: Elimina el copiado manual de contenido en los diccionarios.
- **Velocidad**: Extracción de contenido optimizada que asegura que tu proceso de build siga siendo rápido.
- **Experiencia del desarrollador**: Mantén las declaraciones de contenido justo donde se usan, mejorando la mantenibilidad.
- **Actualizaciones en vivo**: se integra con Hot Module Replacement (HMR), así que un componente editado se vuelve a extraer durante el desarrollo.

Consulta el artículo del blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md) para una comparación más profunda.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md)

## ¿Por qué no usar el Intlayer Compiler?

El compilador funciona sin más, pero tiene contrapartidas:

- **Ambigüedad heurística**: el compilador tiene que adivinar qué es contenido visible para el usuario y qué es lógica de la aplicación (`className="active"`, códigos de estado, IDs de producto). En una codebase compleja, espera falsos positivos o strings omitidos, que se corrigen con anotaciones y excepciones.
- **Extracción solo estática**: la extracción se basa en análisis estático. Los strings que solo existen en tiempo de ejecución (códigos de error de API, campos de CMS, etc.) no se pueden descubrir ni traducir, así que necesitas una estrategia i18n en runtime para ellos.

Para una comparación arquitectónica más profunda, consulta el artículo del blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md)

Para automatizar la i18n manteniendo el control total de tu contenido, puedes ejecutar en su lugar el comando `intlayer extract` (ver la [documentación de la CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)), o el comando `Intlayer: extract content to Dictionary` de la extensión Intlayer para VS Code (ver la [documentación de la extensión VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)).

- [documentación CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)
- [documentación de la extensión VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)

## Uso

> La forma más rápida de conectar el compilador es `npx intlayer init --interactive`: cuando pregunte cómo declaras tu contenido, elige una organización y escribirá la regla de contenido correspondiente. Consulta la [referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md). En Next.js y Vite, el compilador se activa en cuanto se define `compiler.enabled`. Sin ninguna regla, el contenido extraído va a `./{{fileName}}.content.ts` junto a cada componente.

<Tabs>
 <Tab value='vite'>

### Vite

En aplicaciones Vite (React, Vue, Svelte, etc.), el compilador forma parte del plugin `intlayer()` de `vite-intlayer`. No hay que registrar ningún plugin aparte.

#### Instalación

```bash
npm install vite-intlayer
```

#### Configuración

El plugin `intlayer()` ya incluye el compilador. Se activa en cuanto se define `compiler.enabled` en tu `intlayer.config.ts` (consulta [Configuración personalizada](#configuracion-personalizada) más abajo):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> El plugin `intlayerCompiler()` independiente sigue siendo exportado para configuraciones avanzadas. Registrarlo junto con `intlayer()` es seguro, el compilador se deduplica a sí mismo y se ejecuta solo una vez.

Consulta el tutorial completo: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+react.md)

#### Soporte de Framework

El plugin de Vite detecta y maneja automáticamente diferentes tipos de archivos:

- **React / JSX / TSX**: Manejado nativamente.

- **Vue**: Gestionado por `@intlayer/vue-compiler`, incluido en `vue-intlayer`.

- **Svelte**: Gestionado por `@intlayer/svelte-compiler`, incluido en `svelte-intlayer`.

- **Vue con Pug** (`<template lang="pug">`): se lee con el paquete `pug` que tu proyecto ya instala para compilarlo.

No se necesita ningún paquete adicional: ambos extractores vienen con el paquete del framework que ya instalaste.

 </Tab>
 <Tab value='nextjs'>

### Next.js

En Next.js, el compilador se ejecuta como un loader del bundler, `next-intlayer/extractor-loader`. `withIntlayer` lo registra en **ambos**, Turbopack y webpack, así que no hay ningún `babel.config.js` que escribir.

#### Instalación

```bash
npm install @intlayer/babel
```

#### Configuración

Instala `@intlayer/babel` y envuelve tu `next.config.ts` con `withIntlayer`, que entonces registra el loader:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

El loader se ejecuta sobre archivos `.tsx`, `.jsx` y `.js` (solo `.tsx` y `.jsx` con Turbopack antes de Next.js 16), no sobre `.ts`. Se ejecuta antes que `next-swc-loader`, por lo que lee tu JSX original. Al compilar cada archivo, su contenido se extrae a archivos `.content` y se construye en `.intlayer`.

</Tab>

 <Tab value="Babel">

### Babel

Para Next.js u otras aplicaciones basadas en Webpack que usan Babel, puedes configurar el compilador usando el plugin `@intlayer/babel`.

#### Instalación

```bash
npm install @intlayer/babel
```

#### Configuración

Actualiza tu `babel.config.js` (o `babel.config.json`) para incluir el plugin de extracción. Proporcionamos un helper `getExtractPluginOptions` para cargar automáticamente tu configuración de Intlayer.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // Extract content from components into dictionaries
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // Optimize imports by replacing useIntlayer with direct dictionary imports
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

El contenido de tus componentes se extrae entonces a diccionarios durante el build.

 </Tab>
</Tabs>

### Configuración personalizada

Para personalizar el comportamiento del compilador, actualiza el archivo `intlayer.config.ts` en la raíz de tu proyecto. Adónde va el contenido de cada componente, su clave de diccionario y el formato de destino se definen con las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md). Ejecuta `npx intlayer config explain <component>` para ver la regla aplicada a un componente.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * Dónde se escribe el contenido extraído: gana el glob `code` más preciso.
   * Sin regla, `./{{fileName}}.content.ts` junto a cada componente.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Las páginas van a los archivos de mensajes de next-intl, una clave por componente
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * Indica si el compilador debe estar habilitado.
     * Establécelo en 'build-only' para omitir el compilador durante el desarrollo y acelerar los tiempos de inicio.
     */
    enabled: true,

    /**
     * Indica si los componentes deben guardarse después de ser transformados.
     *
     * - Si es `true`, el compilador reescribirá el archivo del componente en el disco. Por lo tanto, la transformación será permanente y el compilador omitirá la transformación en el próximo proceso. De esta manera, el compilador puede transformar la aplicación y luego puede ser eliminado.
     *
     * - Si es `false`, el compilador inyectará la llamada a la función `useIntlayer()` en el código solo en la salida del build, y mantendrá intacta la base de código original. La transformación se realizará solo en memoria.
     */
    saveComponents: false,

    /**
     * Atributos extraídos en cada elemento, además de los integrados
     * `title`, `description`, `placeholder`, `alt`, `aria-label` y `label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * Extraer también las props de cadena de los componentes que contienen texto redactado
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * Reutilizar la extracción de los componentes sin cambios entre builds.
     */
    cache: true,
  },
};

export default config;
```

### Referencia de configuración del compilador

Define estas opciones en el bloque `compiler` de `intlayer.config.ts`:

- **enabled**:
  - _Tipo_: `boolean | 'build-only'`
  - _Por defecto_: `false`
  - _Descripción_: Indica si el compilador debe estar habilitado.

- **saveComponents**:
  - _Tipo_: `boolean`
  - _Por defecto_: `false`
  - _Descripción_: Indica si los componentes deben guardarse después de ser transformados.
    - Si es `true`, el compilador reescribe el archivo del componente en disco. El cambio es permanente, así que después puedes quitar el compilador.
    - Si es `false`, inyecta la llamada `useIntlayer()` solo en la salida del build, en memoria. Tus archivos fuente quedan intactos.

- **extractAttributes**:
  - _Tipo_: `string[]`
  - _Por defecto_: `undefined`
  - _Descripción_: atributos extraídos en cada elemento, además de los integrados `title`, `description`, `placeholder`, `alt`, `aria-label` y `label`. Se aplica a componentes React, Vue, Svelte y Angular.
  - _Ejemplo_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Tipo_: `boolean`
  - _Por defecto_: `false`
  - _Descripción_: Extrae también las props de cadena de los componentes que contienen texto redactado, como `<SettingsRow hint="Shown in the sidebar" />`.
  - _Nota_: Solo se aplica a los elementos cuyo nombre empieza por mayúscula (`SettingsRow`, `Menu.Item`) y a valores de dos palabras o más. Las props de identificador y de estilo nunca se extraen: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Tipo_: `boolean`
  - _Por defecto_: `true`
  - _Descripción_: reutiliza la extracción de un componente si su código fuente, la configuración del compilador y su declaración de contenido no han cambiado desde el último build. Los resultados se guardan en `.intlayer/cache/compiler`.
  - _Nota_: Editar un componente, o el archivo de contenido al que se extrajo, vuelve a extraer solo ese componente. Establécelo en `false` para extraer todos los componentes en cada build.

### Atributos extraídos

En plantillas JSX, Vue, Svelte y Angular, el compilador extrae el valor de texto de estos atributos en cada elemento: `title`, `description`, `placeholder`, `alt`, `aria-label` y `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Añade más atributos con `compiler.extractAttributes`, o deja que el compilador elija las props de texto de tus componentes con `compiler.extractComponentProps`. Para mantener un valor fuera del diccionario, márcalo con `intlayer-ignore-next-line` (ver más abajo).

### Cadenas declaradas a nivel de módulo

Los strings declarados fuera de un componente (una constante, un array de configuración) se leen una sola vez, al cargar el módulo. Por eso el compilador lee su diccionario en cada acceso, y siguen el cambio de locale:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Compilado a:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

Las propiedades de objeto se convierten en getters, y las funciones leen el diccionario al llamarse. Un valor calculado una sola vez a nivel de módulo (`const LABEL = "Theme"`, o un string dentro de un array) conserva la locale de ese momento, y el build lo lista en una advertencia. Muévelo a un componente, una función o una propiedad de objeto para que siga la locale.

### Excluir cadenas de la extracción

El compilador extrae todo string que parezca texto para el usuario, incluso palabras sueltas (`Save`, `Settings`, `Counter`). No distingue una etiqueta de un nombre propio o una marca, así que márcalos con una directiva en un comentario:

- `intlayer-ignore-next-line`: omite las cadenas de la línea siguiente. Colocada encima de un elemento JSX, Vue o Svelte, también omite el texto y los atributos del elemento.
- `intlayer-ignore-line`: omite las cadenas de su propia línea.
- `intlayer-ignore-file`: omite todo el archivo. Colócala al principio del archivo.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

En las plantillas de Vue, Svelte y Angular, usa un comentario HTML: `<!-- intlayer-ignore-next-line -->`. En una plantilla Pug, usa `//- intlayer-ignore-next-line`.

La [extensión VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md) escribe estos comentarios por ti: en archivos React, Vue, Svelte y Angular, cada línea con texto hardcodeado termina con `Extract · Ignore` (`Ignore` aparece cuando el compilador está activado).

- [extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)

Un elemento marcado con `translate="no"` conserva su texto y sus atributos tal cual, en plantillas JSX, Vue, Svelte y Angular:

```html
<span translate="no">Intlayer</span>
```

La regla de ESLint `intlayer/no-raw-text` lee las mismas directivas, así que las cadenas omitidas tampoco se reportan.

### Rellenar traducciones faltantes

Usa la CLI para encontrar las traducciones que faltan y luego rellenarlas:

```bash packageManager="npm"
npx intlayer test         # Probar si faltan traducciones
```

```bash packageManager="yarn"
yarn intlayer test         # Probar si faltan traducciones
```

```bash packageManager="pnpm"
pnpm intlayer test         # Probar si faltan traducciones
```

```bash packageManager="bun"
bun x intlayer test         # Probar si faltan traducciones
```

```bash packageManager="npm"
npx intlayer fill         # Rellenar traducciones faltantes
```

```bash packageManager="yarn"
yarn intlayer fill         # Rellenar traducciones faltantes
```

```bash packageManager="pnpm"
pnpm intlayer fill         # Rellenar traducciones faltantes
```

```bash packageManager="bun"
bun x intlayer fill         # Rellenar traducciones faltantes
```

### Extracción

Para extraer el contenido de tu código, ejecuta:

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

En un proyecto Angular, `intlayer extract` reescribe cada componente con su plantilla, inline (`template`) o en su archivo `templateUrl`. La clase lee su contenido mediante un campo signal, `content = useIntlayer('key')`: `content().title` en la plantilla, `this.content().title.value` en los métodos. Un campo de texto se convierte en un getter para seguir la locale; un campo que el código asigna conserva la locale con la que se construyó.

### Verificar en CI

`intlayer extract --check` extrae todos los componentes en memoria y no escribe nada. Termina con código 1 cuando falta un texto en su diccionario (extracción en tiempo de build), o cuando un componente aún contiene texto por extraer (`compiler.saveComponents`).

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> Para más detalles, consulta la [documentación de la CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)

- [documentación de la CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo extraigo automáticamente los strings hardcodeados a archivos de traducción?">

Ejecuta `npx intlayer extract` para mover una vez el texto de tus componentes a archivos de contenido. Para hacerlo en cada build, pon `compiler.enabled: true` en `intlayer.config.ts`: en Vite el plugin `intlayer()` se encarga entonces de la extracción, y en Next.js lo hace `withIntlayer`, una vez instalado `@intlayer/babel`. Por defecto, cada componente recibe un archivo `.content.ts` a su lado.

</Question>

<Question title="¿Por qué el Intlayer Compiler no extrae parte del texto hardcodeado?">

La extracción se basa en análisis estático, así que no se puede encontrar el texto que solo existe en tiempo de ejecución, como un mensaje de error de una API. Un atributo personalizado necesita `compiler.extractAttributes`, y el texto pasado como prop de un componente puede necesitar `compiler.extractComponentProps`. Comprueba también si hay `translate="no"` o un comentario `intlayer-ignore`. En Next.js, el loader no procesa archivos `.ts`.

</Question>

<Question title="¿El Intlayer Compiler traduce mi contenido?">

La extracción y la traducción son dos pasos. El compilador mueve tu texto a diccionarios, en el idioma en que lo escribiste. Para añadir los demás idiomas, ejecuta `npx intlayer test` para listar las traducciones que faltan y luego [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md) para traducirlas con IA. Revisa las traducciones generadas como cualquier otro cambio de código.

</Question>

<Question title="¿Puede el Intlayer Compiler escribir en archivos JSON de next-intl o i18next?">

Sí. Una regla de contenido con un `format` envía el texto extraído a los archivos de mensajes de next-intl, i18next, vue-i18n, react-intl o Lingui en lugar de a archivos `.content.ts`. Seleccionas los componentes con un glob `code`, así que puedes mantener tu estructura de archivos actual para una parte de la aplicación. Consulta las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md).

</Question>

</FAQ>
