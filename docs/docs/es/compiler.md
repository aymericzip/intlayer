---
createdAt: 2025-09-09
updatedAt: 2026-12-19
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
    changes: 'Extracción de plantillas Angular y plantillas Pug de Vue, se omite `translate="no"`, análisis de archivos Flow, nuevo `intlayer extract --check`'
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

El **Intlayer Compiler** es una herramienta poderosa diseñada para automatizar el proceso de internacionalización (i18n) en tus aplicaciones. Escanea tu código fuente (JSX, TSX, Vue, Svelte) en busca de declaraciones de contenido, las extrae y genera automáticamente los archivos de diccionario necesarios. Esto te permite mantener tu contenido junto a tus componentes mientras Intlayer se encarga de la gestión y sincronización de tus diccionarios.

## ¿Por qué usar el Intlayer Compiler?

- **Automatización**: Elimina la necesidad de copiar y pegar manualmente contenido en diccionarios.

- **Speed**: Extracción de contenido optimizada asegurando que tu proceso de construcción siga siendo rápido.

- **Developer Experience**: Mantén las declaraciones de contenido justo donde se usan, mejorando la mantenibilidad.

- **Automatización**: Elimina el copiado manual de contenido en los diccionarios.
- **Velocidad**: Extracción de contenido optimizada que asegura que tu proceso de build siga siendo rápido.
- **Experiencia del desarrollador**: Mantén las declaraciones de contenido justo donde se usan, mejorando la mantenibilidad.
- **Actualizaciones en vivo**: Soporta Hot Module Replacement (HMR) para retroalimentación instantánea durante el desarrollo.

Consulta el artículo del blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md) para una comparación más profunda.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md)

## ¿Por qué no usar el Intlayer Compiler?

Si bien el compilador ofrece una excelente experiencia de "funciona sin más", también introduce algunos compromisos de los que debes ser consciente:

- **Ambigüedad heurística**: El compilador debe adivinar qué es contenido orientado al usuario frente a la lógica de la aplicación (por ejemplo, `className="active"`, códigos de estado, IDs de productos). En bases de código complejas, esto puede llevar a falsos positivos o cadenas omitidas que requieren anotaciones manuales y excepciones.
- **Extracción solo estática**: La extracción basada en compilador se basa en análisis estático. Las cadenas que solo existen en runtime (códigos de error de API, campos CMS, etc.) no pueden ser descubiertas o traducidas por el compilador solo, por lo que aún necesitas una estrategia i18n de tiempo de ejecución complementaria.

- **Extracción solo estática**: La extracción basada en compilador se basa en análisis estático. Las cadenas que solo existen en tiempo de ejecución (códigos de error de API, campos de CMS, etc.) no pueden ser descubiertas ni traducidas por el compilador solo, por lo que aún necesitas una estrategia complementaria de i18n en tiempo de ejecución.

Para una comparación arquitectónica más profunda, consulta el artículo del blog [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md)

Como alternativa, para automatizar tu proceso i18n mientras mantienes el control total de tu contenido, Intlayer también proporciona un comando de auto-extracción `intlayer extract` (consulta la [documentación CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)), o el comando `Intlayer: extract content to Dictionary` de la extensión Intlayer VS Code (consulta la [documentación de la extensión VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)).

- [documentación CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)
- [documentación de la extensión VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)

## Uso

> La forma más rápida de conectar el compilador es `npx intlayer init --interactive`: cuando pregunte cómo declaras tu contenido, elige una organización con archivos `.content` (multilingüe o por locale) y configurará `compiler.output` por ti. Consulta la [referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md). En Next.js y Vite, el compilador se activa automáticamente en cuanto `compiler.enabled` está definido y hay una ruta `compiler.output` configurada.

<Tabs>
 <Tab value='vite'>

### Vite

Para aplicaciones basadas en Vite (React, Vue, Svelte, etc.), la forma más sencilla de usar el compilador es a través del plugin `vite-intlayer`.

#### Instalación

```bash
npm install vite-intlayer
```

#### Configuración

Actualiza tu `vite.config.ts` para incluir el plugin `intlayerCompiler`:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> El plugin `intlayerCompiler()` independiente sigue siendo exportado para configuraciones avanzadas. Registrarlo junto con `intlayer()` es seguro, el compilador se deduplica a sí mismo y se ejecuta solo una vez.

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+react.md)

#### Soporte de Framework

El plugin de Vite detecta y maneja automáticamente diferentes tipos de archivos:

- **React / JSX / TSX**: Manejado nativamente.

- **Vue**: Gestionado por `vue-intlayer/compiler`, incluido en `vue-intlayer`.

- **Svelte**: Gestionado por `svelte-intlayer/compiler`, incluido en `svelte-intlayer`.

- **Vue con Pug** (`<template lang="pug">`): se lee con el paquete `pug` que tu proyecto ya instala para compilarlo.

No se necesita ningún paquete adicional: los extractores de Vue y Svelte se incluyen en `vue-intlayer` y `svelte-intlayer`, que su proyecto ya tiene instalados.

 </Tab>
 <Tab value='nextjs'>

### Next.js

En Next.js, el compilador se ejecuta como un bundler loader, `next-intlayer/extractor-loader`. `withIntlayer` lo registra por ti **tanto** en Turbopack como en webpack, no hay ningún `babel.config.js` que escribir.

#### Instalación

```bash
npm install @intlayer/babel
```

#### Configuración

Nada que configurar. Siempre que tu `next.config.ts` pase por `withIntlayer`, instalar `@intlayer/babel` es suficiente para que el loader quede registrado:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

El loader se ejecuta en archivos `.tsx` y `.jsx`, antes de `next-swc-loader`, por lo que lee tu JSX original. El contenido declarado en tus componentes se extrae en archivos `.content` y se compila en `.intlayer` a medida que se compila el archivo.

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

Esta configuración asegura que el contenido declarado en tus componentes se extraiga automáticamente y se utilice para generar diccionarios durante tu proceso de compilación.

 </Tab>
</Tabs>

### Configuración personalizada

Para personalizar el comportamiento del compilador, puedes actualizar el archivo `intlayer.config.ts` en la raíz de tu proyecto.

````ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  compiler: {
    /**
     * Indica si el compilador debe estar habilitado.
     * Establécelo en 'build-only' para omitir el compilador durante el desarrollo y acelerar los tiempos de inicio.
     */
    enabled: true,

    /**
     * Define la ruta de los archivos de salida. Reemplaza `outputDir`.
     *
     * - Las rutas `./` se resuelven de forma relativa al directorio del componente.
     * - Las rutas `/` se resuelven de forma relativa a la raíz del proyecto (`baseDir`).
     *
     * - Incluir la variable `{{locale}}` en la ruta activará la generación de diccionarios separados por locale.
     *
     * Ejemplo:
     * ```ts
     * {
     *   // Crear archivos .content.ts multilingües cerca del componente
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Equivalente usando una cadena de plantilla
     * }
     * ```
     *
     * ```ts
     * {
     *   // Crear JSON centralizados por locale en la raíz del proyecto
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Equivalente usando una cadena de plantilla
     * }
     * ```
     *
     * Lista de variables:
     *   - `fileName`: El nombre del archivo.
     *   - `key`: La clave del contenido.
     *   - `locale`: El locale del contenido.
     *   - `extension`: La extensión del archivo.
     *   - `componentFileName`: El nombre del archivo del componente.
     *   - `componentExtension`: La extensión del archivo del componente.
     *   - `format`: El formato del diccionario.
     *   - `componentFormat`: El formato del diccionario del componente.
     *   - `componentDirPath`: La ruta del directorio del componente.
     */
    output: ({ fileName, extension }) => `./${fileName}${extension}`,

    /**
     * Indica si los componentes deben guardarse después de ser transformados.
     *
     * - Si es `true`, el compilador reescribirá el archivo del componente en el disco. Por lo tanto, la transformación será permanente y el compilador omitirá la transformación en el próximo proceso. De esta manera, el compilador puede transformar la aplicación y luego puede ser eliminado.
     *
     * - Si es `false`, el compilador inyectará la llamada a la función `useIntlayer()` en el código solo en la salida del build, y mantendrá intacta la base de código original. La transformación se realizará solo en memoria.
     */
    saveComponents: false,

    /**
     * Insertar solo contenido en el archivo generado, útil para salidas JSON de i18next o ICU MessageFormat por locale.
     *
     * - `output: ({ locale, key }) => `./locale/${locale}/${key}.json`,`
     */
    noMetadata: false,

    /**
     * Prefijo de clave de diccionario
     */
    dictionaryKeyPrefix: "", // Añadir un prefijo opcional para las claves de diccionario extraídas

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
````

### Referencia de configuración del compilador

Las siguientes propiedades pueden configurarse en el bloque `compiler` de tu archivo `intlayer.config.ts`:

- **enabled**:
  - _Tipo_: `boolean | 'build-only'`
  - _Por defecto_: `true`
  - _Descripción_: Indica si el compilador debe estar habilitado.

- **dictionaryKeyPrefix**:
  - _Tipo_: `string`
  - _Por defecto_: `''`
  - _Descripción_: Prefijo para las claves de diccionario extraídas.

- **transformPattern**:
  - _Tipo_: `string | string[]`
  - _Por defecto_: `['**/*.{js,ts,mjs,cjs,jsx,tsx,vue,svelte}', '!**/node_modules/**']`
  - _Descripción_: (Obsoleto: usa `build.traversePattern` en su lugar) Patrones para recorrer el código a optimizar.

- **excludePattern**:
  - _Tipo_: `string | string[]`
  - _Por defecto_: `['**/node_modules/**']`
  - _Descripción_: (Obsoleto: usa `build.traversePattern` en su lugar) Patrones para excluir de la optimización.

- **output**:
  - _Tipo_: `FilePathPattern`
  - _Por defecto_: `({ key }) => 'compiler/${key}.content.json'`
  - _Descripción_: Define la ruta de los archivos de salida. Reemplaza `outputDir`. Maneja variables dinámicas como `{{locale}}`, `{{key}}`, `{{fileName}}`, `{{extension}}`, `{{format}}`, `{{dirPath}}`, `{{componentFileName}}`, `{{componentExtension}}`, `{{componentFormat}}`. Se puede configurar como una cadena usando el formato `'my/{{var}}/path'` o como una función.
  - _Nota_: `./**/*` Las rutas se resuelven de forma relativa al componente. `/**/*` las rutas se resuelven de forma relativa al `baseDir` de Intlayer.
  - _Note_: Si el locale se establece en la ruta, generará diccionarios por locale.
  - _Ejemplo_: `output: ({ locale, key }) => 'compiler/${locale}/${key}.json'`

- **noMetadata**:
  - _Tipo_: `boolean`
  - _Por defecto_: `false`
  - _Descripción_: Indica si los metadatos deben guardarse en el archivo. Si es verdadero, el compilador no guardará los metadatos de los diccionarios (clave, contenedor de contenido). Útil para las salidas JSON de i18next o ICU MessageFormat por locale.
  - _Nota_: Útil si se usa con el plugin `loadJSON`.
  - _Ejemplo_:
    Si es `true`:
    ```json
    {
      "key": "value"
    }
    ```
    Si es `false`:
    ```json
    {
      "key": "value",
      "content": {
        "key": "value"
      }
    }
    ```

- **saveComponents**:
  - _Tipo_: `boolean`
  - _Por defecto_: `false`
  - _Descripción_: Indica si los componentes deben guardarse después de ser transformados.
    - Si es `true`, el compilador reescribirá el archivo del componente en el disco. La transformación será permanente y el compilador podrá ser eliminado.
    - Si es `false`, el compilador inyectará la llamada a la función `useIntlayer()` en el código solo en la salida del build, y mantendrá intacta la base de código original. La transformación se realizará solo en memoria.

- **extractAttributes**:
  - _Tipo_: `string[]`
  - _Por defecto_: `undefined`
  - _Descripción_: Atributos extraídos en cada elemento, además de los integrados `title`, `description`, `placeholder`, `alt`, `aria-label` y `label`. Se aplica a los componentes React, Vue y Svelte.
  - _Ejemplo_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Tipo_: `boolean`
  - _Por defecto_: `false`
  - _Descripción_: Extrae también las props de cadena de los componentes que contienen texto redactado, como `<SettingsRow hint="Shown in the sidebar" />`.
  - _Nota_: Solo se aplica a los elementos cuyo nombre empieza por mayúscula (`SettingsRow`, `Menu.Item`) y a valores de dos palabras o más. Las props de identificador y de estilo nunca se extraen: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Tipo_: `boolean`
  - _Por defecto_: `true`
  - _Descripción_: Reutiliza la extracción de un componente cuando ni su código fuente, ni la configuración del compilador, ni su declaración de contenido han cambiado desde el último build, de modo que un segundo build no vuelve a extraer los mismos componentes. Los resultados se guardan en `.intlayer/cache/compiler`.
  - _Nota_: Editar un componente, o el archivo de contenido al que se extrajo, vuelve a extraer solo ese componente. Establécelo en `false` para extraer todos los componentes en cada build.

### Atributos extraídos

En las plantillas JSX, Vue y Svelte, el compilador extrae el valor de cadena de estos atributos en cada elemento: `title`, `description`, `placeholder`, `alt`, `aria-label` y `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Añade más atributos con `compiler.extractAttributes`, o deja que el compilador elija las props de texto de tus componentes con `compiler.extractComponentProps`. Para mantener un valor fuera del diccionario, márcalo con `intlayer-ignore-next-line` (ver más abajo).

### Cadenas declaradas a nivel de módulo

Las cadenas declaradas fuera de un componente (una constante, un array de configuración) se leen cuando se carga el módulo. En su lugar, el compilador lee su diccionario en cada acceso, de modo que siguen un cambio de locale:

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

Las propiedades de objeto se convierten en getters, y las funciones leen el diccionario cuando se llaman. Un valor calculado una sola vez a nivel de módulo, como `const LABEL = "Theme"` o una cadena dentro de un array, conserva el locale de ese momento. El build enumera estas cadenas en una advertencia. Muévelas a un componente, una función o una propiedad de objeto para que sigan el locale.

### Excluir cadenas de la extracción

El compilador extrae toda cadena que parezca texto visible para el usuario, incluidas palabras sueltas como `Save`, `Settings` o `Counter`. No puede distinguir una etiqueta de un nombre propio o de una marca, así que márcalos con una directiva en un comentario:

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

La [extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md) escribe estos comentarios por ti: cada línea con texto escrito a mano termina con `Extract · Ignore`, en archivos React, Vue, Svelte y Angular.

- [extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)

Un elemento marcado con `translate="no"` conserva su texto y sus atributos tal cual, en plantillas JSX, Vue, Svelte y Angular:

```html
<span translate="no">Intlayer</span>
```

La regla de ESLint `intlayer/no-raw-text` lee las mismas directivas, así que las cadenas omitidas tampoco se reportan.

### Rellenar traducciones faltantes

Intlayer proporciona una herramienta CLI para ayudarte a rellenar las traducciones faltantes. Puedes usar el comando `intlayer` para probar y rellenar las traducciones faltantes de tu código.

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

Intlayer proporciona una herramienta CLI para extraer contenido de tu código. Puedes usar el comando `intlayer extract` para extraer contenido de tu código.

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

En un proyecto Angular, `intlayer extract` reescribe cada componente junto con su plantilla, en línea (`template`) o en su archivo `templateUrl`. La clase lee su contenido mediante un campo signal, `content = useIntlayer('key')`: la plantilla con `content().title`, los métodos con `this.content().title.value`. Un campo de texto se convierte en getter para seguir el idioma; un campo que el código reasigna conserva el texto del idioma en el que se construyó.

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
