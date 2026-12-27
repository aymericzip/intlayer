---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "Archivos de declaración de contenido por locale"
description: Descubre cómo declarar contenido por locale en Intlayer. Sigue la documentación para entender los diferentes formatos y casos de uso.
keywords:
  - Internacionalización
  - Documentación
  - Intlayer
  - Por-Locale
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Declaración de contenido `Por-Locale` en Intlayer

Intlayer soporta dos formas de declarar contenido multilingüe:

- Archivo único con todas las traducciones
- Un archivo por locale (formato por-locale)

Esto permite:

- Migración sencilla desde otras herramientas i18n
- Soporte para flujos de trabajo de traducción automatizados
- Organización clara de las traducciones en archivos separados y específicos por locale

## Archivo único con múltiples traducciones

Usa este formato cuando:

- Iteración rápida en el código.
- Integración fluida con Studio.

Define el campo `locale` para escribir un archivo por idioma:

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// Contenido de hola mundo con traducciones multilingües
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // Importante
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> Importante: el campo `locale` indica a Intlayer qué idioma representa el archivo.

> Nota: en ambos formatos, el nombre del archivo debe coincidir con `*.content.{ts,tsx,js,jsx,mjs,cjs,json}`. El sufijo `.[locale]` es solo una convención opcional.

### Configuración global para archivos por locale

Define el idioma por defecto de los archivos por idioma en `intlayer.config.ts`:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

Así, estos archivos usan inglés por defecto, incluidos los `.content` generados por el comando `extract` y el compilador. (Consulta [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md).)

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)

## Formato por idioma

Ideal para:

- Deseas versionar o sobrescribir traducciones de forma independiente.
- Estás integrando flujos de trabajo de traducción automática o humana.

Recomendado en la mayoría de los casos: todas las traducciones quedan en un solo lugar.

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // Importante
  content: { multilingualContent: "Title of my component" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // Importante
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // Importante
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Lo mejor con el editor visual de Intlayer o si gestionas las traducciones en el código.

## Mezclando formatos

Puedes combinar ambos formatos para la misma clave de contenido. Por ejemplo:

- Declara tu contenido base de forma estática en un archivo como index.content.ts.
- Añade o sobrescribe traducciones específicas en archivos separados como index.fr.content.ts o index.content.json.

Útil cuando:

- Quieres definir la estructura inicial del contenido en código.
- Planeas enriquecer o completar las traducciones más adelante usando Studio o herramientas automatizadas.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### Ejemplo

Un archivo por idioma y un archivo multilingüe con la misma clave:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "Título de mi componente",
    projectName: "Mi proyecto",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer combina automáticamente archivos multilingües y por idioma.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // La configuración regional predeterminada es INGLÉS, por lo que devolverá el contenido en INGLÉS

console.log(JSON.stringify(intlayer, null, 2));
// Resultado:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "Mi proyecto"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// Resultado:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "Mi proyecto"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// Resultado:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "Mi proyecto"
// }
```

### Generación Automática de Traducciones

Usa la [CLI de intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md) para completar traducciones faltantes con el servicio que prefieras.

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Qué ocurre si falta una traducción en el archivo de un idioma en Intlayer?">

El campo que falta se lee de tu `defaultLocale`. Para un idioma regional como `fr-CA`, Intlayer prueba primero `fr`. Para generar los valores que faltan en lugar de recurrir al fallback, ejecuta `npx intlayer fill`. Consulta el [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md).

</Question>

<Question title="¿Qué archivo gana cuando dos archivos de contenido declaran la misma clave y campo?">

Intlayer fusiona todos los diccionarios que comparten una clave, así que los campos distintos se combinan. Para un mismo campo, gana el diccionario con mayor `priority`, y los diccionarios escritos a mano prevalecen sobre los autocompletados. Por defecto, los archivos locales también prevalecen sobre el contenido remoto. Consulta la [fusión de diccionarios](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md).

</Question>

</FAQ>
