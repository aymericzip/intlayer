---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Auto Fill: traduce el contenido que falta automáticamente"
description: "Usa el auto fill de Intlayer para generar las traducciones que faltan desde tu locale de origen y escribirlas en los archivos de contenido correctos."
keywords:
  - Relleno Automático
  - Automatización de Contenido
  - Contenido Dinámico
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Sustituir `dictionary.fill` por el `fill` de las reglas de contenido. Los archivos de mensajes (next-intl, i18next…) también se rellenan"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Renombrar `autoFill` a `fill` y actualizar el comportamiento"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Añadir configuración global. Añadir variable `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Rellenar Traducciones de Archivos de Declaración de Contenido

Rellena automáticamente tus archivos de declaración de contenido en tu CI para acelerar el desarrollo.

![El comando npx intlayer fill traduciendo un título al inglés, francés y español](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## Entendiendo el comportamiento

El comando `fill` tiene dos modos, que se eligen con `--mode`:

- **Complete** (por defecto): rellena solo el contenido que falta en cada locale, en el archivo actual o en el que indiques. Las traducciones existentes se omiten.
- **Review**: rellena **todo** el contenido de cada locale, en el archivo actual o en el que indiques.

El comando `fill` procesa tus archivos locales de declaración de contenido, no el contenido remoto de Studio, que gestiona sus propias traducciones.
Los archivos de mensajes leídos con las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) también se rellenan, en su propio formato.

Los archivos generados junto a una declaración de contenido llevan `filled` en los metadatos del diccionario. Intlayer no vuelve a traducir un archivo así.

Intlayer lee la instrucción de autorrelleno en este orden:

- De tu `.content.{ts|js|json}` → instrucción `fill`
- Desde tu archivo de configuración `intlayer.config.ts` → `fill` de la regla de contenido del archivo
- Se establecerá en `true` por defecto de lo contrario

Para un archivo de declaración de contenido por locale, cada uno de los demás locales se escribe a su lado: `example.en.content.ts` genera `example.fr.content.json`, `example.es.content.json`…

## Comportamiento Predeterminado

`fill` es `true` por defecto: `intlayer fill` escribe las traducciones en el propio archivo de contenido, salvo que su regla de contenido las envíe a otro sitio. Puedes cambiarlo:

### Opciones de Configuración Global

1. **`fill: true` (default)** - Rellenar automáticamente todos los locales y editar el archivo actual
2. **`fill: false`** - Desactivar el relleno automático para este archivo de contenido
3. **`fill: "./relative/path/to/file"`** - Escribir en este archivo, resuelto desde el archivo actual, que no se modifica
4. **`fill: "/absolute/path/to/file"`** - Escribir en este archivo, resuelto desde la raíz del proyecto (`baseDir` en `intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - Escribir en esta ruta absoluta de tu sistema operativo, dentro del proyecto
6. **`fill: { [key in Locales]?: string }`** - Crear/actualizar el archivo especificado para cada locale

### Cambios de comportamiento en v7

En v7, `autoFill` pasó a llamarse `fill` y su comportamiento cambió:

- **`fill: true`** - Reescribe el archivo actual con contenido completado para todos los locales
- **`fill: "path/to/file"`** - Completa el archivo especificado sin modificar el archivo actual
- **`fill: false`** - Desactiva la completación automática completamente

Con una ruta, los archivos de declaración de contenido forman una relación _maestro-esclavo_: el archivo principal (maestro) es la fuente de verdad. Después de actualizarlo, ejecuta `intlayer fill` para aplicar los cambios a los archivos derivados (rellenados).

### Personalización por Locale

También puedes personalizar el comportamiento de cada locale utilizando un objeto:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Recomendado: evita errores de tipo "Property 'pl' is missing" en t()
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // Llenar y editar el archivo actual para inglés
      fr: "./translations/fr.json", // Crear archivo separado para francés
      pl: false, // Desactivar el fill para el polaco
    },
  },
};

export default config;
```

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "This is an example of content",
  },
} satisfies Dictionary;

export default exampleContent;
```

El archivo anterior es un [archivo de declaración de contenido por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md) que usa la instrucción `fill`.

- [archivo de declaración de contenido por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md)

Ejecuta:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer generará automáticamente el archivo de declaración derivado en `src/components/example/example.content.json`, llenando todos los locales que aún no estén declarados en el archivo principal.

```json5 fileName="src/components/example/example.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
}
```

Posteriormente, ambos archivos de declaración se fusionarán en un único diccionario, accesible mediante el hook `useIntlayer("example")` estándar (react) / composable (vue).

## Configuración Global

Define adónde van las traducciones con el campo `fill` de las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) en `intlayer.config.ts`. `fill: true` es el valor por defecto, `fill: false` desactiva el fill.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // Todos los archivos .content: traducciones escritas en otro archivo
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // Archivos de mensajes de una librería: un archivo por locale
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // Una fuente de solo lectura, con sus traducciones en otra carpeta
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // Sin español
      },
    },
  ],
};

export default config;
```

Las traducciones van, en este orden, al `fill` del archivo de contenido, al `fill` de su regla, al `content` de la regla cuando depende de `{{locale}}` y, si no, al mismo archivo.

## Formato del Archivo Rellenado Automáticamente

El formato recomendado para los archivos de declaración autocompletados es **JSON**, lo que ayuda a evitar restricciones de formato. Sin embargo, Intlayer también soporta `.ts`, `.js`, `.mjs`, `.cjs` y otros formatos.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // Tu contenido
  },
};
```

Esto generará el archivo en:

```
src/components/example/example.filled.content.ts
```

> La generación de archivos `.js`, `.ts` y similares funciona de la siguiente manera:
>
> - Si el archivo ya existe, Intlayer lo analizará usando el AST (Árbol de Sintaxis Abstracta) para localizar cada campo e insertar las traducciones faltantes.
> - Si el archivo no existe, Intlayer lo generará usando la plantilla predeterminada de archivo de declaración de contenido.

## Rutas Absolutas

El campo `fill` también admite rutas absolutas, resueltas desde la raíz del proyecto (`baseDir`).

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // Tu contenido
  },
};
```

Esto generará el archivo en:

```
/messages/example.content.json
```

## Autogenerar Archivos de Declaración de Contenido Por Localidad

El campo `fill` también soporta la generación de archivos de declaración de contenido **por localidad**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // Tu contenido
  },
};
```

Esto generará dos archivos separados:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> En este caso, si el objeto no contiene todos los locales, Intlayer omitirá la generación de los locales restantes.

## Filtrar Autocompletado para Locales Específicos

Usar un objeto para el campo `fill` te permite aplicar filtros y generar solo archivos para locales específicos.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Tu contenido
  },
};
```

Esto solo generará el archivo de traducción en francés.

## Variables de Ruta

Puedes usar variables dentro de la ruta `fill` para resolver dinámicamente las rutas destino de los archivos generados.

**Variables disponibles:**

- `{{locale}}` – Código de la localidad (por ejemplo, `fr`, `es`)
- `{{fileName}}` – Nombre del archivo (por ejemplo, `index`)
- `{{key}}` – Clave del diccionario (por ejemplo, `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // Tu contenido
  },
};
```

Esto generará:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // Tu contenido
  },
};
```

Esto generará:

- `./index.fr.content.json`
- `./index.es.content.json`

## Preguntas frecuentes

<FAQ>

<Question title="¿Puede Intlayer traducir automáticamente con IA archivos JSON de next-intl o i18next?">

Sí. Declara los archivos con una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) y ejecuta `npx intlayer fill`. El comando escribe las traducciones que faltan en el formato de la biblioteca y conserva las existentes.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="¿intlayer fill sobrescribe mis traducciones existentes?">

No por defecto. El modo `complete` solo completa lo que falta en cada idioma y omite las traducciones existentes. Pasa `--mode review` cuando quieras que la IA vuelva a revisar todo el contenido de cada idioma. Para proteger un archivo por completo, pon `fill: false` en su declaración de contenido, o en la regla de contenido que cubre el archivo.

</Question>

<Question title="¿Por qué intlayer fill omite uno de mis archivos de contenido?">

Comprueba tres cosas. El archivo, o su regla de contenido, puede tener `fill: false`. Un archivo generado por una ejecución anterior lleva `filled: true` en sus metadatos e Intlayer no vuelve a traducirlo, así que edita el archivo fuente. Por último, el comando solo lee los archivos de declaración locales: el contenido gestionado en Studio tiene su propio flujo de traducción.

</Question>

</FAQ>
