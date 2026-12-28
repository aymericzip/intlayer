---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "Reglas de contenido: dónde lee y escribe Intlayer tus traducciones"
description: "Configura dónde está tu contenido con reglas de contenido: archivos .content, archivos de mensajes de next-intl, i18next, vue-i18n, react-intl o Lingui, destinos de extracción y destinos del fill con IA."
keywords:
  - Reglas de contenido
  - Configuración
  - Archivos de mensajes
  - next-intl
  - i18next
  - Lingui
  - Compilador
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "El `content` de una regla puede cambiar la extensión `.content`, por ejemplo a `.i18n.ts`. Añadir `exclude` a las reglas, que sustituye a `system.excludedPath`; la regla más precisa decide lo que se excluye. `code` nombra código fuera del proyecto o en un paquete, y sustituye a `system.codeDir`. Añadir las reglas de contenido, que sustituyen a `content.contentDir`, `compiler.output`, `dictionary.fill` y los plugins sync"
author: aymericzip
---

# Reglas de contenido

El campo `content` de `intlayer.config.ts` indica a Intlayer dónde está tu contenido. Sustituye a `content.contentDir`, `compiler.output`, `dictionary.fill` y los plugins `syncJSON` / `syncPO` de la v9.

Cada regla responde como máximo a tres preguntas:

- **`code`**: ¿a qué componentes se aplica cuando el [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) o `intlayer extract` extraen sus strings?
- **`content`**: ¿dónde está el contenido de esos componentes, o qué archivos hay que leer?
- **`fill`**: ¿adónde van las traducciones con IA?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="Tus archivos JSON de i18n, revisados y completados por la IA" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Tabla de contenidos

<TOC/>

## Puede que no necesites ninguna regla

Sin `content`, Intlayer lee todos los archivos `.content.*` del proyecto (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…) y el compilador escribe `./{{fileName}}.content.ts` junto a cada componente (`.content.js` en un proyecto sin TypeScript).

Los archivos `.content.*` se leen sean cuales sean las reglas que añadas, salvo que una de ellas [cambie su extensión](#cambiar-la-extension) o [restrinja dónde se buscan](#recetas). `node_modules`, las salidas de build (`dist`, `build`, `.next`…) y los archivos de test se excluyen por defecto.

## Añadir un design system

Para usar los componentes de un design system situado fuera del proyecto, añade una regla que nombre su código. El comportamiento por defecto se mantiene para el resto del proyecto.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

Los archivos `.content` junto a los componentes del design system también se leen, y el compilador extrae su contenido junto a ellos. Un paquete instalado funciona igual: `{ code: "@my-org/design-system/dist/**" }`. Los archivos `.content` compilados en `dist` o `node_modules` no se leen, así que ningún diccionario se declara dos veces.

## Cambiar la extensión

Nombra tus archivos de contenido `.i18n.ts` en lugar de `.content.ts` con una regla que cubra todo el proyecto:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

La regla sustituye el comportamiento por defecto: se leen todos los archivos `.i18n.*` (`.i18n.ts`, `.i18n.json`, `.i18n.md`…), el compilador escribe archivos `.i18n.ts` y los archivos `.content.*` dejan de leerse. Renombra los existentes cuando la añadas.

Con un `code` más restringido, como `src/shop/**`, los archivos `.i18n.*` de esa carpeta se leen además de los archivos `.content.*` del proyecto.

Una regla cuya ruta termina en `.json` o `.po` describe archivos de mensajes, sea lo que sea lo que preceda a la extensión, salvo `.content.json`, que sigue siendo un archivo de contenido: `./{{key}}.i18n.json` solo contiene mensajes. Escribe `./{{fileName}}.i18n.{{format}}` para dejar el formato abierto.

## Excluir archivos

`exclude` lista las rutas que una regla excluye, para su código y su contenido. Sin él, se aplica la lista por defecto.

```ts fileName="intlayer.config.ts"
content: [
  // El resto del proyecto
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // El design system conserva la lista por defecto
  { code: "../../packages/design-system/src/**" },
],
```

- Definir `exclude` reemplaza la lista por defecto para esa regla.
- Las reglas sin `code` definen lo que el resto del proyecto excluye.
- Como en un `.gitignore`, un nombre (`generated`) se aplica a cualquier profundidad, una ruta (`src/legacy/**`) desde la raíz del proyecto.
- La carpeta desde la que parte un glob `code` o `content` se lee incluso dentro de una carpeta excluida (`node_modules/@my-org/ui`). Las exclusiones se aplican por debajo.
- Cuando varias reglas coinciden con un archivo, se aplica la más precisa y su `exclude` decide. Una regla más amplia, o el resto del proyecto, nunca recupera un archivo que ella excluye.
- Para tratar una carpeta aparte, dale su propia regla: con `{ code: "src/**", exclude: ["src/admin"] }`, añadir `{ code: "src/admin/public/**" }` recupera esa carpeta.
- `code` no acepta patrones `!`: lista esas rutas en `exclude`.

## Formas aceptadas

| Escribes                  | Intlayer lee                   |
| ------------------------- | ------------------------------ |
| nada                      | el comportamiento por defecto  |
| `{ format: 'next-intl' }` | una regla                      |
| `[{ … }, { … }]`          | varias reglas                  |
| `[]`                      | solo los archivos `.content.*` |

El `content` de un proyecto sustituye al de su [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md). Para ampliarlo, importa el preset y haz un spread de su array.

## Campos de una regla

| Campo       | Descripción                                                                                                                           | Por defecto                     |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `code`      | Glob (o lista de globs) de los componentes cuyo contenido extraído sigue esta regla. Puede estar fuera del proyecto o en un paquete.  | ninguno: la regla solo se lee   |
| `content`   | Ruta o glob del contenido.                                                                                                            | convención del `format`         |
| `fill`      | Adónde van las traducciones con IA. `false` desactiva el fill, para la regla o para un locale.                                        | `content`, o el mismo archivo   |
| `key`       | Clave del diccionario, como `` ({ key }) => `shop-${key}` `` o `'common'`.                                                            | según el nombre del componente  |
| `format`    | Librería para la que se escriben los archivos: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`.   | `intlayer`                      |
| `locale`    | Locale de un archivo cuya ruta no tiene `{{locale}}`.                                                                                 | `defaultLocale`                 |
| `readOnly`  | No reescribir nunca estos archivos. Las traducciones necesitan entonces una ruta `fill`.                                              | `false`                         |
| `priority`  | Orden de fusión cuando varias fuentes declaran la misma clave.                                                                        | `0`                             |
| `name`      | Nombre de la fuente en los logs y en Studio.                                                                                          | `content source 1`: su posición |
| `splitKeys` | Si cada clave de primer nivel de un archivo es su propio diccionario. `'key-prefix'` divide los ids de Lingui por su primer segmento. | convención del `format`         |
| `exclude`   | Rutas excluidas del código y del contenido de la regla. Definirlo reemplaza la lista por defecto.                                     | `node_modules`, builds, tests   |

## Rutas y variables

Una ruta es una función o una plantilla `{{variable}}`. Ambas son equivalentes. En TypeScript, prefiere la función: las variables están tipadas.

<Tabs>
  <Tab label="Función (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="Plantilla (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

Valores para `src/pages/home/HeroBanner.tsx`:

| Variable             | Valor            | En `key` |
| -------------------- | ---------------- | -------- |
| `componentName`      | `HeroBanner`     | sí       |
| `fileName`           | `heroBanner`     | sí       |
| `key`                | `hero-banner`    | sí       |
| `componentDirPath`   | `src/pages/home` | sí       |
| `componentFileName`  | `HeroBanner`     | sí       |
| `componentExtension` | `.tsx`           | sí       |
| `componentFormat`    | `ts`             | sí       |
| `locale`             | `fr`             | no       |
| `extension`          | `.content.ts`    | no       |
| `format`             | `ts`             | no       |

Con `format: 'i18next'`, las plantillas también aceptan `{{lng}}` y `{{ns}}`.

Desde dónde parte una ruta:

| La ruta empieza por | Regla con `code`          | Regla sin `code`     |
| ------------------- | ------------------------- | -------------------- |
| `./`, `../`         | la carpeta del componente | la raíz del proyecto |
| `/` o nada          | la raíz del proyecto      | la raíz del proyecto |

La función de ruta de un archivo de mensajes solo debe interpolar sus variables: Intlayer vuelve a leer la clave a partir de la ruta del archivo.

## Cuando las reglas se solapan

El orden de las reglas no importa: se aplica la más precisa. Intlayer compara, en este orden, el número de segmentos literales, el número de caracteres literales y, por último, la menor cantidad de `**` y comodines.

| Archivo                   | Reglas                                                | Aplicada                  |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

Cuando dos reglas son igual de precisas, se aplica la última e Intlayer te avisa. Para ver qué regla se aplica a un archivo y por qué:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Formatos

`format` elige la sintaxis de los mensajes, cómo se dividen los archivos en diccionarios y una ruta por defecto:

| `format`                  | Sintaxis      | Un diccionario es                                                                     | `content` por defecto                  |
| ------------------------- | ------------- | ------------------------------------------------------------------------------------- | -------------------------------------- |
| ninguno, `.content.*`     | intlayer      | un archivo                                                                            | `./{{fileName}}.content.ts`            |
| `next-intl` (y use-intl)  | ICU           | una clave de primer nivel                                                             | `/messages/{{locale}}.json`            |
| `react-intl`              | ICU           | el primer segmento del id                                                             | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-) | i18next       | un archivo (namespace)                                                                | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (y Nuxt)       | vue-i18n      | un archivo con `{{key}}`, si no una clave de primer nivel                             | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                  | ICU o gettext | el catálogo completo                                                                  | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`               | ICU, gettext  | un archivo con `{{key}}`, si no una clave de primer nivel (`icu`) o el archivo (`po`) | ninguno: define `content`              |

Un formato con el nombre de una librería es un contrato: la librería lee sin Intlayer los archivos que escribe Intlayer, una traducción que falta sigue faltando para que se aplique el fallback de la librería, y no se añade ningún metadato de Intlayer.

Los archivos de mensajes también pueden escribirse en TypeScript o JavaScript, con una exportación por defecto o un único objeto exportado:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer edita los mensajes escritos en el archivo y conserva el resto del código: imports, tipos, `as const`, comentarios. La ruta debe contener el locale, o la regla debe definir `locale`. Los mensajes que el archivo importa o calcula se leen, pero cambiarlos es un error: apunta la regla a los archivos que los contienen, como `/messages/${locale}/${key}.ts`, donde cada `index.ts` se ignora.

El contenido que la librería no puede leer es un error, nunca una escritura aproximada. Intlayer indica el diccionario, el campo y una alternativa. Verificado con las propias librerías:

| Contenido                                | ICU (next-intl, react-intl) | Lingui                            | vue-i18n | i18next |
| ---------------------------------------- | --------------------------- | --------------------------------- | -------- | ------- |
| texto, `insert()`, `md()`                | sí                          | sí                                | sí       | sí      |
| `html()` con etiquetas                   | sí (rich text)              | sí (sin procesar, para `<Trans>`) | sí       | sí      |
| `html()` con atributos                   | no                          | sí                                | sí       | sí      |
| `plural()` sobre `count`                 | sí                          | sí                                | sí       | sí      |
| `plural()` con un `#` literal            | sí                          | no                                | sí       | sí      |
| `plural()` sobre otra variable           | sí                          | sí                                | sí       | no      |
| `enu()` con números exactos              | sí                          | sí                                | sí       | no      |
| `enu()` con rangos (`<=3`), `cond()`     | no                          | no                                | no       | no      |
| `gender()`, `select()`                   | sí                          | sí                                | no       | sí      |
| `nest()` de un campo                     | no                          | no                                | no       | sí      |
| texto alrededor de un `plural()` (array) | sí                          | sí                                | no       | no      |
| números, booleanos                       | no                          | no                                | no       | sí      |

El texto extraído se escapa para la sintaxis de destino (`{`, `}`, `'`, `<` en ICU, `{`, `}`, `@`, `|` en vue-i18n). i18next no tiene escape para `{{` ni `$t(`: la extracción se detiene en ellos y sugiere un comentario `intlayer-ignore-next-line`.

## Recetas

<Tabs>
  <Tab label="Librería existente">

Mantén los archivos de mensajes de tu librería tal como están. Se aplica la ruta por defecto del formato:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="Ruta personalizada">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

El `loadPath` de i18next es una URL: `/locales/…` suele ser el archivo `/public/locales/…`.

  </Tab>
  <Tab label="Migración progresiva">

Los archivos existentes se quedan, el código nuevo pasa a archivos `.content`:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="Extraer a next-intl">

El compilador escribe cada componente como una clave de `messages/{{locale}}.json`:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

Más casos:

```ts
// Un JSON por área, y aun así un diccionario por componente en el bundle
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Lingui con extracción, dividido por el primer segmento de los ids
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// Un JSON por locale junto a cada componente
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Fuente de solo lectura, traducciones escritas en otro lugar
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// Restringir dónde se buscan los archivos .content (`contentDir` en v9)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## Dónde se escribe el contenido

Todo lo que escribe (el compilador, `intlayer extract`, `intlayer fill`, `intlayer pull`, el editor visual y la extensión de VS Code) sigue las mismas reglas:

- una clave existente se vuelve a escribir en el archivo que la declara;
- una clave nueva extraída de un componente va al `content` de su regla más precisa;
- las traducciones van al `fill` del archivo `.content`, después al `fill` de la regla, después a `content` cuando depende de `{{locale}}` y, si no, al mismo archivo.

Los archivos conservan el orden de sus claves, su forma plana o anidada, la indentación, `$schema` y los comentarios. En un archivo compartido solo se reescriben las claves que han cambiado.

## Migrar desde la v9

Actualiza los paquetes y migra la configuración, TypeScript, JavaScript o JSON, con un solo comando:

```bash
npx intlayer@latest upgrade
```

Si tus paquetes ya están en v10, `npx intlayer config migrate` migra solo la configuración. Una configuración sin `content` no necesita ninguna regla: todos los archivos `.content.*` se leen por defecto.

| v9                               | v10                                                        |
| -------------------------------- | ---------------------------------------------------------- |
| `content.contentDir`             | una regla sin `code`, con un glob                          |
| `content.fileExtensions`         | eliminado: se leen todas las extensiones                   |
| `content.codeDir`                | una regla con `code`, como `{ code: '../ui/src/**' }`      |
| `content.excludedPath`           | `exclude` de las reglas                                    |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`                       |
| `compiler.output`                | `{ code: '**/*', content }`                                |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``                    |
| `compiler.noMetadata`            | eliminado: los archivos de mensajes no contienen metadatos |
| `dictionary.fill`                | `fill` de una regla                                        |
| `syncJSON({ source, format })`   | `{ content, format }`                                      |
| `syncPO({ source })`             | `{ content }` con una ruta `.po`                           |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                              |
| `location` de un plugin          | `name`                                                     |

Los plugins sync siguen funcionando en v10, con una advertencia, y se eliminarán en una versión futura. Consulta las [notas de la versión v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/releases/v10.md).

## Preguntas frecuentes

<FAQ>

<Question title="¿Puede el compilador de Intlayer escribir los strings extraídos en archivos JSON de next-intl o i18next?">

Sí. Añade una regla de contenido con un glob `code` y el `format` de la biblioteca, como `content: { code: "src/**/*.tsx", format: "next-intl" }`. El compilador e `intlayer extract` escriben entonces los strings de esos componentes en los archivos de mensajes de esa biblioteca, que puede seguir leyéndolos sin Intlayer. Sin un glob `code`, no se extrae nada hacia ellos.

</Question>

<Question title="¿Cómo evito que Intlayer escanee las stories o una carpeta legacy?">

Lístalas en el campo `exclude` de una regla. Definir `exclude` reemplaza la lista por defecto, así que repite los valores por defecto que aún necesites, como `node_modules`, las carpetas de build y los archivos de test:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="¿Por qué se ignoran mis archivos .content.ts después de añadir una regla de contenido?">

Una regla que cubre todo el proyecto y nombra otra extensión, como `./${componentName}.i18n.ts` con `code: "**/*"`, reemplaza el comportamiento por defecto, así que los archivos `.content.*` dejan de leerse. Renómbralos, o restringe el glob `code` a una carpeta. Revisa también el `exclude` de tus reglas y ejecuta `npx intlayer config explain <file>` para ver qué regla se aplica.

</Question>

</FAQ>

## Relacionado

- [Configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)
- [Compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/autoFill.md)
- [Adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat)
