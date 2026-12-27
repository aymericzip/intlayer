---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: Optimización del tamaño y rendimiento del paquete i18n
description: Reduce el tamaño del paquete de tu aplicación optimizando el contenido de internacionalización (i18n). Aprende cómo aprovechar el tree shaking y el lazy loading para diccionarios con Intlayer.
keywords:
  - Optimización de paquete
  - Automatización de contenido
  - Contenido dinámico
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Usar await con `getIntlayer` para aplicar el modo de importación al contenido leído fuera de los componentes"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Enlace a la documentación de optimización de carga desde la sección del modo dinámico"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` y `minify` ahora funcionan en Next.js a través de `@intlayer/swc`, no se requiere `babel.config.js`"
  - version: 8.12.0
    date: 2026-06-24
    changes: "Listar los plugins de Babel en el orden de pipeline requerido (extract → purge → minify → optimize) en las tablas de referencia. Añadidos `intlayerPurgeBabelPlugin` y `intlayerMinifyBabelPlugin` para Babel/Webpack; aclaración del flujo de plugins"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Añadidas las opciones `minify` y `purge` a la configuración de compilación"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# Optimización del tamaño y rendimiento del paquete i18n

<iframe title="Todo sobre i18n: la guía completa de la internacionalización web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Con las bibliotecas i18n basadas en archivos JSON, a menos que dividas el contenido en namespaces a mano, los usuarios suelen descargar las traducciones de todas las páginas, y puede que de todos los idiomas, para ver una sola página.

**Intlayer lo resuelve en tiempo de build.** Detecta qué diccionarios usa cada componente e inyecta solo ese contenido en tu bundle.

## Tabla de contenidos

<TOC />

## Problemas a tener en cuenta

Una solución i18n añade peso a tu bundle de cinco formas. Intlayer aborda cada una de ellas:

1. **Código de la biblioteca.** Las funciones de Intlayer son pequeñas, comparten su lógica y son tree-shakable: tu bundler descarta las que no usas.

2. **Contenido de otras páginas y locales.** Una biblioteca i18n promedio pesa entre 5 KB y 25 KB, mientras que el contenido de texto de una página en un chunk JS pesa entre 20 KB y 60 KB. El verdadero costo es la fuga de contenido: una aplicación con 10 páginas en 10 idiomas puede llegar a enviar el contenido de 100 páginas cuando solo se necesita **una**. En tiempo de build (plugins de Babel / SWC / Vite), Intlayer carga solo el contenido de la página actual y, con el modo de importación `dynamic`, solo la locale actual.

   ![Fuga de contenido teórica según la arquitectura](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   El gráfico estima ese costo para 1 a 10 páginas en 1 a 10 idiomas, con unos 30 KB de texto por página. Las importaciones dinámicas eliminan el eje de idiomas, el contenido por componente elimina el eje de páginas, y solo su combinación mantiene el payload estable.

3. **Funciones no utilizadas.** Cookies, local storage, prefijos de URL, fallback de contenido, formato de mensajes ICU: cada una añade lógica. En lugar de generar código en tu codebase (como hace Paraglide), Intlayer inyecta en tiempo de build variables de entorno a partir de tu configuración, de modo que el bundler elimina las funciones que no usas.

4. **Contenido no utilizado y verboso.** En Vite y Next.js, Intlayer puede [purgar](#purga-eliminacion-de-campos-no-utilizados) los campos del diccionario que tu código nunca lee y [minificar](#minificacion-renombramiento-de-campos) las claves restantes.

5. **Contenido duplicado.** Los diccionarios que comparten la misma clave, ya sea que provengan de múltiples archivos `.content` o de fuentes locales y remotas ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)), se fusionan en un único diccionario.

## Cómo funciona

Intlayer utiliza un **enfoque por componente**. A diferencia de los archivos JSON globales, el contenido se define junto a o dentro de tus componentes. Durante el proceso de compilación, Intlayer:

1. **Analiza** tu código para encontrar llamadas a `useIntlayer`.
2. **Construye** el contenido del diccionario correspondiente.
3. **Reemplaza** la llamada a `useIntlayer` con un código optimizado basado en tu configuración.

Esto asegura que:

- Si un componente no se importa, su contenido no se incluye en el paquete (Eliminación de código muerto o Dead Code Elimination).
- Si un componente se carga mediante lazy loading, su contenido también se carga dinámicamente.

## Configuración por plataforma

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js requiere el plugin `@intlayer/swc`, porque Next.js usa SWC para las compilaciones. Desde la **v9.2.1**, este único paquete cubre todo el pipeline: optimización (reescritura de imports), purga y minificación.

> Este complemento no se instala por defecto ya que los complementos SWC son experimentales en Next.js. Podría cambiar en el futuro.

> **Se requiere Next.js 14.2.x, o 15.2.0 y posteriores.** Un plugin Wasm solo se carga en una versión de Next.js cuyo SWC entiende su formato, así que `@intlayer/swc` incluye un build por rango de versiones y `withIntlayer` elige el correcto. En las demás versiones (anteriores a 14.2, 15.0 y 15.1), el plugin no se registra. Esos builds siguen funcionando, solo que sin optimización del bundle.

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

Una vez instalado, Intlayer detectará y utilizará automáticamente el complemento.

Las pasadas de **purga y minificación** (eliminación y renombrado de campos) no requieren ningún paquete adicional ni `babel.config.js`. Envuelve tu configuración con `withIntlayer` y activa las banderas en `intlayer.config.ts`:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* tu configuración */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // elimina los campos de contenido no usados del JSON empaquetado
    minify: true, // renombra las claves de campos a alias cortos
  },
};

export default config;
```

Durante `next build`, `withIntlayer` analiza tus fuentes, reescribe los diccionarios compilados y pasa las tablas de renombrado resultantes a `@intlayer/swc`, que actualiza los accesos a propiedades correspondientes en tu código.

> Usa el `withIntlayer` asíncrono, no `withIntlayerSync`. La variante síncrona no ejecuta el pipeline de análisis, por lo que la purga y la minificación no tienen efecto con ella.

> La purga y la minificación solo se ejecutan en `next build`, el pipeline de optimización está desactivado durante `next dev`.

**Las versiones anteriores (antes de 9.2.1)** requerían `@intlayer/babel` y un `babel.config.js` que declarara `intlayerPurgeBabelPlugin` e `intlayerMinifyBabelPlugin`. Ese archivo ya no es necesario y puede eliminarse.

 </Tab>
 <Tab value="vite">

### Vite

Vite usa `@intlayer/babel`, una dependencia de `vite-intlayer`, así que no hay ningún plugin que registrar. La reescritura de importaciones se ejecuta por defecto en los builds de producción. La purga y la minificación permanecen desactivadas hasta que las actives.

Activa la purga y la minificación fijando las variables pertinentes en `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // eliminar campos no usados de los JSON empaquetados
    minify: true, // renombrar las claves de campos a alias cortos
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (y Next.js con Babel)

Instala `@intlayer/babel`:

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

Agrega los cuatro plugins a `babel.config.js` en el orden correcto:

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: mueve el contenido escrito en el código a diccionarios (si compiler.enabled)
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: eliminar los campos no usados de .intlayer/**/*.json
    //    (lee la variable build.purge de intlayer.config.ts)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: renombrar las claves en el JSON y el código fuente
    //    (lee la variable build.minify de intlayer.config.ts)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: reescribe useIntlayer('key') → useDictionary(hash)
    //    Debe ir al último porque elimina la clave del diccionario.
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## Referencia de Plugins

La optimización de compilación de Intlayer se divide en varios complementos discretos, cada uno con una responsabilidad única. Entender lo que hace cada uno evita la confusión al configurarlos.

### Plugins de Babel (`@intlayer/babel`)

Se utilizan directamente en `babel.config.js` para configuraciones basadas en Webpack (Next.js con Babel, CRA, Webpack personalizado, etc.).

La siguiente tabla los enumera en su orden de pipeline requerido (el mismo orden en que deben aparecer en `babel.config.js`):

| Plugin                        | Qué hace                                                                                                                                                             |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayerExtractBabelPlugin`  | Compiler: extrae el contenido escrito en el código de tus componentes a diccionarios (solo si `compiler.enabled` está definido)                                      |
| `intlayerPurgeBabelPlugin`    | Analiza todos los archivos fuente y elimina **los campos de contenido no utilizados** de los archivos JSON `.intlayer/**/*.json`                                     |
| `intlayerMinifyBabelPlugin`   | **Renombra las claves de campos de contenido** con alias alfabéticos cortos (`title` → `a`) en el código fuente (la fase de purga las renombra en los archivos JSON) |
| `intlayerOptimizeBabelPlugin` | Reescribe `useIntlayer('key')` → `useDictionary(hash)` e inyecta la declaración `import` del diccionario correspondiente                                             |

> **El orden de los plugins es importante.** En tu `babel.config.js`, los complementos de purga (purge) y minificación (minify) deben aparecer **antes** del complemento de optimización. La fase de optimización reemplaza `useIntlayer('key')` con una llamada opaca `useDictionary(hash)`, lo que borra la información de clave del diccionario que las fases de purga y minificación necesitan para saber qué campos se usan.

Cada complemento de Babel cuenta con una función auxiliar de opciones que lee tu `intlayer.config.ts` una vez en tiempo de carga y devuelve los valores pre-resueltos:

| Helper de opciones           | Utilizado con                 |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Plugins de Vite (`vite-intlayer`)

Los usuarios de Vite **nunca los configuran directamente**. Se vinculan de forma automática al invocar `intlayer()` en `vite.config.ts`. Las variables `build.purge` y `build.minify` en `intlayer.config.ts` alternan el comportamiento correspondiente sin necesidad de registrar ningún otro complemento.

| Plugin interno de Vite | Comportamiento equivalente                                                                                   |
| :--------------------- | :----------------------------------------------------------------------------------------------------------- |
| Analizador de uso      | Igual que la fase de análisis del `intlayerPurgeBabelPlugin`                                                 |
| Poda de diccionarios   | Igual que la fase de escritura JSON del `intlayerPurgeBabelPlugin`                                           |
| Minificar diccionario  | Igual que la fase de renombrado JSON del `intlayerPurgeBabelPlugin`                                          |
| Transformación Babel   | Igual que la fase de renombramiento en código de `intlayerMinifyBabelPlugin` + `intlayerOptimizeBabelPlugin` |

### Plugin SWC (`@intlayer/swc`)

Los usuarios de Next.js **tampoco configuran esto directamente**. Desde la **v9.2.1**, `withIntlayer()` en `next.config.ts` ejecuta el pipeline completo (purga, minificación y reescritura de imports) únicamente a partir de las banderas `build.purge` y `build.minify`.

El trabajo se divide en dos, porque un plugin Wasm de SWC transforma un archivo a la vez y sin acceso al sistema de archivos:

| Pasada                                                 | Dónde se ejecuta                 | Qué hace                                                                                                  |
| :----------------------------------------------------- | :------------------------------- | :-------------------------------------------------------------------------------------------------------- |
| Análisis de uso + purga/minificación de JSON           | Node, dentro de `withIntlayer()` | Lee cada archivo fuente de componente, reescribe `.intlayer/**/*.json` y produce las tablas de renombrado |
| Reescritura del código fuente (`content.title` → `.a`) | `@intlayer/swc` (Wasm)           | Aplica las tablas de renombrado a los accesos a propiedades correspondientes en tu código                 |
| Reescritura de imports (`useIntlayer` → dict)          | `@intlayer/swc` (Wasm)           | Igual que `intlayerOptimizeBabelPlugin`                                                                   |

Decidir _qué_ campos no se usan y _qué_ alias recibe cada uno requiere estado entre archivos y E/S de archivos, por lo que esa mitad se ejecuta en Node; el plugin SWC solo recibe las tablas resultantes.

## Configuración

Puedes controlar cómo Intlayer optimiza el tamaño de tu paquete mediante la propiedad `build` en tu `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // Reemplaza llamadas a useIntlayer() con importaciones directas de diccionario
    // al momento de compilar. undefined = auto (activo en prod), true = siempre, false = nunca.
    optimize: undefined,

    // Renombra las claves de campos de contenido en los diccionarios a alias cortos
    // alfabéticos (ej. title → a). Reduce el tamaño de JSON; requiere optimize.
    minify: true,

    // Elimina los campos de contenido a los que no se acceda en el código fuente.
    // Requiere optimize.
    purge: true,
  },
};

export default config;
```

> Se recomienda mantener el valor por defecto (`undefined`) para `optimize` en la gran mayoría de los casos.

> Consulta la referencia de configuración para ver todas las opciones: [Configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

- [Configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

### Opciones de compilación (Build Options)

| Propiedad      | Tipo                  | Por defecto | Descripción                                                                                                                                                                                    |
| :------------- | :-------------------- | :---------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined` | Habilita el paso de reescritura de importación. `undefined` = activo solo en compilaciones de producción. `false` también deshabilita purga y minificación.                                    |
| **`minify`**   | `boolean`             | `false`     | Renombra las claves de campos en los JSON a alias alfabéticos cortos. También reescribe los accesos a propiedades que coincidan en el código fuente. No surte efecto si `optimize` es `false`. |
| **`purge`**    | `boolean`             | `false`     | Elimina los campos a los que nunca se acceda en código estático desde los archivos JSON compilados. No surte efecto si `optimize` es `false`.                                                  |

### Minificación (renombramiento de campos)

`build.minify` **no** minifica tu código JavaScript; eso lo hace el bundler. Lo que hace es reducir el tamaño de los JSON resultantes al reemplazar toda clave definida por el usuario por un alias alfabético:

```
// Antes de minificar
{ "title": "Hola", "subtitle": "Mundo" }

// Después de minificar
{ "a": "Hola", "b": "Mundo" }
```

Este mismo renombramiento se propaga en tus accesos a propiedades en el código, por lo que `content.title` pasa a ser `content.a` durante la compilación. El comportamiento en tiempo de ejecución sigue siendo idéntico.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> La minificación se omite cuando `optimize` es `false`. Cuando `editor.enabled` es `true`, sigue ejecutándose, pero sin el paso de renombrado de campos, el editor visual resuelve las ediciones mediante `keyPath`, por lo que los nombres de campo originales deben conservarse.

> En Next.js, la minificación también se omite cuando `@intlayer/swc` no está instalado o no puede cargarse (Next.js < 14.2, 15.0, 15.1). El plugin es la mitad que reescribe los accesos en el código fuente, así que renombrar los diccionarios sin él dejaría tu código leyendo nombres de campos que ya no existen.

> La minificación también se omite con diccionarios de `importMode: 'fetch'`, dado que esos JSON son provistos por una API de terceros bajo sus nombres de campos originales; renombrarlo en el cliente perjudicaría a esa sincronización.

### Purga (eliminación de campos no utilizados)

`build.purge` analiza qué campos de contenido son visitados en tu código fuente y elimina al resto en el JSON compilado.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Ejemplo:** en un diccionario con 5 campos de los cuales solo se emplean 2:

```
// Antes de la purga
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// Después de la purga (solo título y subtítulo son consumidos)
{ "title": "…", "subtitle": "…" }
```

> La purga se omite cuando `optimize` es `false`. Permanece activa cuando `editor.enabled` es `true`, un campo purgado no es leído por ningún componente, por lo que el editor nunca lo renderiza. En Next.js también se omite cuando `@intlayer/swc` no está disponible. Los callers de los adaptadores de compatibilidad no la desactivan.

> La purga también se omite por protección cuando un archivo del código fuente sea irreparable y no logre ejecutarse `useIntlayer` al mismo tiempo que una destructuración. Por lo cual todo el diccionario pasaría a formar parte por completo y sin purgar.

### Modo de Importación

Con varias páginas y locales, el JSON puede ser una gran parte de tu bundle. La opción `importMode` controla cómo se cargan los diccionarios.

### Definición global

El modo de importación puede ser definido de manera global en tu archivo `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // El valor predeterminado es 'static'
  },
};

export default config;
```

### Definición individual

Puedes sobrescribir el modo de importación para diccionarios individuales en sus propios archivos `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}`.

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // Sobrescribe el valor global
  content: {
    // ...
  },
};

export default appContent;
```

| Propiedad        | Tipo                               | Por Defecto | Descripción                                                              |
| :--------------- | :--------------------------------- | :---------- | :----------------------------------------------------------------------- |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'`  | Determina cómo se cargan los diccionarios (ver detalles a continuación). |

`importMode` define cómo llega el contenido del diccionario a tu componente. Configúralo globalmente en `dictionary` dentro de `intlayer.config.ts`, o por diccionario en su archivo `.content`.

### 1. Modo Estático (`default`)

En el modo estático, Intlayer reemplaza `useIntlayer` por `useDictionary` e inserta el diccionario directamente en el paquete de JavaScript.

- **Ventajas:** Renderizado instantáneo (sincrónico), cero llamadas de red extra durante la hidratación (hydration).
- **Desventajas:** El paquete contendrá las traducciones de **todos** los idiomas posibles que ese componente pudiese alcanzar.
- **Mejor para:** Aplicaciones de una sola página (SPA).

**Ejemplo de código transformado:**

```tsx
// Tu código fuente
const content = useIntlayer("my-key");

// Ilustración del código optimizado después de la transformación (Static)
// Este código solo es de referencia y puede variar de forma interna
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      fr: "Mon titre",
      es: "Mi título",
    },
  },
});
```

### 2. Modo Dinámico

En el modo dinámico, Intlayer sustituye `useIntlayer` con `useDictionaryDynamic`. Para ello emplea importaciones dinámicas `import()` como mecanismo de Lazy Loading cargando el archivo de su propio lenguaje de modo pertinente.

- **Ventajas:** **Tree shaking a nivel de idioma.** El usuario que navega tu portal en español, solo descargará el JSON en español. El JSON en francés jamás será consumido.
- **Desventajas:** una petición de red por diccionario durante la hidratación (Vite las agrupa por sección de página).
- **Mejor para:** Textos pesados o portales globales donde prime la velocidad y reducir el gasto del paquete o (bundle size).

**Ejemplo de código transformado:**

```tsx
// Tu código fuente
const content = useIntlayer("my-key");

// Ilustración de código dinámico procesado
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    es: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/es.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> En los builds de producción, Intlayer inicia estas descargas por adelantado y espera a que terminen antes de mostrar la página. Así, el modo dinámico se muestra sin fallback de carga. Las excepciones son Next.js 14 y Next.js 15 con Turbopack. Consulta [Optimización de carga](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/load_optimization.md).

> Al usar `importMode: 'dynamic'`, debes tener en cuenta que, si hay 100 componentes distintos llamando a `useIntlayer` en una pantalla, el navegador hará 100 descargas diminutas por separado. Trata de limitar dichas peticiones, creando, por ejemplo, archivos de diccionario que abarquen más de un átomo o grupo y unifica su llamado por vista. Varios archivos de contenido pueden tener a su vez la misma clave dictada fusionándose automáticamente.

### 3. Modo Fetch

Trabaja de un modo afín al Dinámico, con la disyuntiva de tratar de consultar su modelo hacia la API remota de "Intlayer Live Content". Confiando de primera mano sobre este y recayendo en la importación dinámica en el fallo de este.

**Ejemplo de código transformado:**

```tsx
// Tu código fuente
const content = useIntlayer("my-key");

// Código Fetch procesado de modo ilustrativo
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    es: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/es"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> Aprende más desde la guía de Studio: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

> El modo fetch no purga ni renombra el JSON servido por la API remota, que conserva sus nombres de campo originales.

### Leer contenido fuera de los componentes

Para optimizar el contenido cargado por funciones del lado del cliente, convierte `getIntlayer("my-key", locale)` en una llamada async, `await getIntlayer("my-key", locale)`. En los modos `dynamic` y `fetch`, solo se carga entonces el contenido necesario.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/intlayer/getIntlayer.md#esperar-el-contenido-con-await)

## Resumen: Estático vs Dinámico

| Característica              | Modo Estático                               | Modo Dinámico                                 |
| :-------------------------- | :------------------------------------------ | :-------------------------------------------- |
| **Tamaño JS del paquete**   | Alto (Integra todos los locales existentes) | Pequeño (Baja solo su modelo correspondiente) |
| **Carga Inicial**           | Instantánea                                 | Ligera demora o espera                        |
| **Llamadas de red (Fetch)** | 0 adicionales                               | 1 por key del diccionario                     |
| **Tree Shaking**            | Presente desde el componente                | Desde el componente + Local                   |
| **Mejor uso para:**         | Elementos visuales, Apps ligeras            | Enormes bloques de texto, Múltiples regiones  |

## Analiza tu paquete

Un analizador de bundle dibuja un treemap de tu código compilado. Muestra qué archivos JSON pesan, qué bibliotecas ocupan más espacio y dónde dividir el código.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Vite utiliza Rollup bajo el capó. El complemento `rollup-plugin-visualizer` genera un archivo HTML interactivo que muestra el tamaño de cada módulo en tu gráfico de dependencias.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // Abre automáticamente el informe en tu navegador
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

Para proyectos que usan App Router y Turbopack, Next.js incluye un analizador experimental incorporado que no requiere dependencias adicionales.

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

Si compilas Next.js con Webpack, usa el analizador de bundle oficial, activado con una variable de entorno durante el build.

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // Tu configuración de Next.js
});
```

**Uso:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Webpack estándar

Para Create React App (ejected), Angular, o configuraciones de Webpack personalizadas, utiliza el estándar de la industria `webpack-bundle-analyzer`.

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo hago tree-shaking de los archivos JSON de traducción?">

Un bundler no puede descartar claves sin usar de un archivo JSON que se lee mediante búsquedas por string. Intlayer actúa en tiempo de build: reemplaza cada llamada a `useIntlayer('key')` por un import solo de ese diccionario, así que los componentes que no importas no aportan contenido. Pon `build.purge: true` para eliminar también los campos sin usar, y `dictionary.importMode: 'dynamic'` para cargar un idioma cada vez.

</Question>

<Question title="¿Por qué siguen en mi bundle campos de traducción sin usar después de activar purge?">

Comprueba que estás mirando un build de producción y que `build.optimize` no está en `false`. En Next.js, instala `@intlayer/swc` y usa `withIntlayer`, no `withIntlayerSync`. Purge también conserva un diccionario entero cuando un archivo fuente no se puede analizar, o cuando el resultado de `useIntlayer` se pasa de una forma que el análisis estático no puede seguir, como al expandirlo en un objeto.

</Question>

<Question title="¿Cómo compruebo si mi bundle incluye traducciones que no necesita?">

Haz un build de producción y abre un analizador de bundle: `rollup-plugin-visualizer` para Vite, `next experimental-analyze` para Turbopack, o `@next/bundle-analyzer` y `webpack-bundle-analyzer` para Webpack. Después busca en los chunks que carga una página una frase de otra página, y una traducción en otro idioma. Si encuentras cualquiera de las dos, se está filtrando contenido.

</Question>

</FAQ>
