---
createdAt: 2025-02-07
updatedAt: 2026-12-27
priority: 8
title: "Archivos de declaración de contenido (.content.ts)"
description: "Declara tu contenido multilingüe en archivos .content junto a tus componentes: formatos soportados, extensiones y cómo los descubre Intlayer."
keywords:
  - Archivo de Contenido
  - Documentación
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=21lyBmHzGnE
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Documentar la sintaxis `$` de los nodos de contenido en los archivos JSON y YAML"
  - version: 9.9.0
    date: 2026-11-25
    changes: "Enlace a la guía de validación por esquema"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Introducir contenido basado en selección"
  - version: 8.10.0
    date: 2026-05-19
    changes: "Añadir soporte para formatos de archivo YAML y Markdown"
  - version: 8.9.0
    date: 2026-05-12
    changes: "Añadir tipo de nodo de contenido `plural`"
  - version: 8.0.0
    date: 2026-01-28
    changes: "Añadir tipo de nodo de contenido `html`. Rename `live` import mode to `fetch` to better describe the underlying mechanism. Añadir opciones de diccionario `location` y `schema`"
  - version: 7.5.13
    date: 2026-01-10
    changes: "Añadir soporte para formatos de archivo JSON5 y JSONC"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Añadido soporte para formatos ICU e i18next"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Añadida documentación de campos"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Archivo de Contenido

<iframe title="Plurales, género, texto enriquecido: saca los if de tu UI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/21lyBmHzGnE?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## ¿Qué es un Archivo de Contenido?

Un archivo de contenido en Intlayer es un archivo que contiene definiciones de diccionarios.  
Estos archivos declaran el contenido de texto de tu aplicación, traducciones y recursos.  
Los archivos de contenido son procesados por Intlayer para generar diccionarios.

Los diccionarios serán el resultado final que tu aplicación importará usando el hook `useIntlayer`.

![Una carpeta Home con el componente Home.tsx y su archivo de contenido home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

### Conceptos Clave

#### Diccionario

Un diccionario es una colección estructurada de contenido organizada por claves. Cada diccionario contiene:

- Clave: Un identificador único para el diccionario
- Contenido: Los valores reales del contenido (texto, números, objetos, etc.)
- Metadatos: Información adicional como título, descripción, etiquetas, etc.

#### Archivo de Contenido

Ejemplo de archivo de contenido:

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  insert,
  file,
  html,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string;
      numberContent: number;
      booleanContent: boolean;
      javaScriptContent: string;
    };
  };
  multilingualContent: string;
  quantityContent: string;
  pluralContent: string;
  conditionalContent: string;
  selectContent: string;
  genderContent: string;
  markdownContent: string;
  htmlContent: string;
  externalContent: string;
  insertionContent: string;
  nestedContent: string;
  fileContent: string;
  jsxContent: ReactNode;
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Hola Mundo",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      en: "English content",
      "en-GB": "English content (UK)",
      fr: "French content",
      es: "Contenido en español",
    }),
    quantityContent: enu({
      "<-1": "Menos de menos un coche",
      "-1": "Menos un coche",
      "0": "Sin coches",
      "1": "Un coche",
      ">19": "Muchos coches",
      ">5": "Algunos coches",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "La validación está habilitada",
      false: "La validación está deshabilitada",
    }),
    selectContent: select({
      draft: "Esta publicación es un borrador",
      published: "Esta publicación está publicada",
      fallback: "Estado desconocido",
    }),
    genderContent: gender({
      male: "Él es un desarrollador",
      female: "Ella es una desarrolladora",
      fallback: "Ellos son desarrolladores",
    }),
    insertionContent: insert("¡Hola {{name}}!"),
    nestedContent: nest(
      "navbar", // La clave del diccionario para anidar
      "login.button" // [Opcional] La ruta al contenido para anidar
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: () =>
      fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# Ejemplo de Markdown"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * Solo disponible usando `react-intlayer` o `next-intlayer`
     */
    jsxContent: <h1>Mi título</h1>,
  },
} satisfies Dictionary<Content>; // [opcional] Dictionary es genérico y te permite reforzar el formato de tu diccionario
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "Hola Mundo",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "en": "English content",
        "en-GB": "English content (UK)",
        "fr": "French content",
        "es": "Spanish content",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "Sin coches",
        "1": "Un coche",
        "<-1": "Menos que menos un coche",
        "-1": "Menos un coche",
        ">19": "Muchos coches",
        ">5": "Algunos coches",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "La validación está habilitada",
        "false": "La validación está deshabilitada",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "Esta publicación es un borrador",
        "published": "Esta publicación está publicada",
        "fallback": "Estado desconocido",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "Él es un desarrollador",
        "female": "Ella es una desarrolladora",
        "fallback": "Ellos son desarrolladores",
      },
    },
    "insertionContent": { "$insert": "¡Hola {{name}}!" },
    "nestedContent": { "$nest": "app" },
    "markdownContent": { "$md": "# Ejemplo de Markdown" },
    "htmlContent": { "$html": "<p>Hello <strong>World</strong></p>" },
    "fileContent": { "$file": "./path/to/file.txt" },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["Mi título"],
      },
    },
  },
}
```

#### Nodos de Contenido

Los nodos de contenido son los bloques de construcción del contenido del diccionario. Pueden ser:

- Valores primitivos: cadenas, números, booleanos, null, undefined
- Nodos tipados: Tipos especiales de contenido como traducciones, condiciones, markdown, etc.
- Funciones: Contenido dinámico, ejecutado en el build [ver Obtención de Funciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/function_fetching.md)
- Contenido anidado: Referencias a otros diccionarios

#### Tipos de Contenido

Intlayer soporta varios tipos de contenido a través de nodos tipados:

- Contenido de Traducción: Texto multilingüe con valores específicos por localidad [ver Contenido de Traducción](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/translation.md)
- Contenido Condicional: Contenido condicional basado en expresiones booleanas [ver Contenido Condicional](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/condition.md)
- Contenido de Enumeración: Contenido que varía según un número [ver Contenido de Enumeración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/enumeration.md)
- Contenido Plural: Contenido que varía según las reglas de plural [Ver Contenido Plural](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/plurial.md)
- Contenido de Inserción: Strings con `{{placeholders}}` que se rellenan en tiempo de ejecución [ver Contenido de Inserción](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/insertion.md)
- Contenido Markdown: Contenido de texto enriquecido en formato Markdown [ver Contenido Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md)
- Contenido HTML: Contenido HTML enriquecido con componentes personalizados opcionales [ver Contenido HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/html.md)
- Contenido Anidado: Referencias a otros diccionarios [ver Contenido Anidado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/nesting.md)
- Contenido de Género: Contenido que varía según el género [ver Contenido de Género](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/gender.md)
- Contenido Basado en Selección: Contenido que varía según un valor de cadena arbitrario [ver Contenido Basado en Selección](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/select.md)
- Contenido de Archivo: Referencias a archivos externos [ver Contenido de Archivo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/file.md)

## Estructura del Diccionario

Un diccionario en Intlayer se define mediante el tipo `Dictionary` y contiene varias propiedades que controlan su comportamiento:

### Propiedades Requeridas

#### `key` (string)

El identificador del diccionario. Si varios diccionarios tienen la misma clave, Intlayer los fusionará automáticamente.

> Use la convención de nomenclatura kebab-case (por ejemplo, `"about-page-meta"`).

#### Content (string | number | boolean | object | array | function)

La propiedad `content` contiene los datos reales del diccionario y soporta:

- Valores primitivos: cadenas, números, booleanos, null, undefined
- Nodos tipados: Tipos de contenido especiales usando las funciones auxiliares de Intlayer
- Objetos anidados: Estructuras de datos complejas
- Arrays: Colecciones de contenido
- Funciones: Contenido dinámico, ejecutado en el build

### Propiedades Opcionales

#### `title` (string)

Nombre legible que identifica el diccionario en editores y sistemas CMS, útil cuando gestionas muchos.

**Ejemplo:**

```typescript
{
  key: "about-page-meta",
  title: "Metadatos de la Página Acerca de",
  content: { /* ... */ }
}
```

#### `description` (string)

Explica el propósito del diccionario, sus pautas de uso y los casos especiales. La traducción con IA lo usa como contexto, lo que mantiene la coherencia de las traducciones.

**Ejemplo:**

```typescript
{
  key: "about-page-meta",
  description: [
    "Este diccionario gestiona los metadatos de la Página Acerca de",
    "Considera buenas prácticas para SEO:",
    "- El título debe tener entre 50 y 60 caracteres",
    "- La descripción debe tener entre 150 y 160 caracteres",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

Strings para categorizar diccionarios. Aportan contexto y permiten filtrar, buscar y organizar diccionarios en editores y sistemas CMS.

**Ejemplo:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Especifica el formateador a utilizar para el contenido del diccionario. Esto permite usar diferentes sintaxis de formateo de mensajes.

- `'intlayer'`: El formateador Intlayer por defecto.
- `'icu'`: Usa el formateo de mensajes ICU.
- `'i18next'`: Usa el formateo de mensajes i18next.
- `'vue-i18n'`: Usa el formato de mensajes de vue-i18n.
- `'po'`: Usa el formato PO de GNU gettext.

**Ejemplo:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

Transforma el diccionario en un diccionario por localización donde cada campo declarado en el contenido se transformará automáticamente en un nodo de traducción. Cuando esta propiedad está establecida:

- El diccionario se trata como un diccionario de un solo idioma
- Cada campo se convierte en un nodo de traducción para ese idioma específico
- NO debes usar nodos de traducción (`t()`) en el contenido cuando uses esta propiedad
- Si falta, el diccionario se tratará como un diccionario multilingüe

- [Declaración de contenido por idioma en Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md)

**Ejemplo:**

```jsonc
// Diccionario por idioma
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // Esto se convierte en un nodo de traducción para 'en'
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

El nombre de un esquema declarado en el campo `schemas` de tu configuración de Intlayer. Si se establece, el contenido se valida con este esquema para cada locale en el build, y se tipa a partir de él en tu editor. Consulta [Validar diccionarios con esquemas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/schema.md).

**Ejemplo:**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('remote' | 'local' | 'hybrid' | 'plugin')

Indica la ubicación del diccionario y controla cómo se sincroniza con el CMS:

- `'local'`: El diccionario se gestiona solo localmente. No se enviará al CMS remoto. Use esto para contenido que debe permanecer en su codebase.
- `'remote'`: El diccionario se gestiona solo remotamente. Una vez enviado al CMS, se desvinculará del archivo local. En el momento de cargar el contenido, el diccionario remoto se obtendrá del CMS. Un archivo `.content` con ubicación `remote` será ignorado después del envío inicial.
- `'hybrid'`: El diccionario se gestiona tanto localmente como remotamente. Una vez enviado al CMS, permanecerá sincronizado, los cambios del archivo local se envían al CMS, y los cambios remotos pueden recuperarse en el archivo local.
- `string` (p. ej., `'plugin'`): El diccionario es gestionado por un plugin o una fuente personalizada. Cuando intente enviarlo, el sistema le preguntará qué hacer.

**Ejemplo:**

```typescript
{
  key: "about-page",
  location: "local", // El contenido permanece solo en su codebase
  content: {
    title: "About Us"
  }
}
```

#### `fill` (Fill)

Rellena automáticamente el contenido del diccionario. Se define por diccionario, o globalmente con el `fill` de una regla de contenido en `intlayer.config.ts`. Valores admitidos:

- `true`: Rellenar todos los idiomas
- `false`: Desactivar el relleno para todos los idiomas
- `string`: Ruta a un único archivo, o plantilla con variables
- `object`: Rutas de archivo por idioma

**Ejemplos:**

```jsonc
// Desactivar el relleno
{
  "fill": false
}
// Archivo único
{
  "fill": "./translations/aboutPage.content.json"
}
// Plantilla con variables
{
  "fill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// Configuración por idioma
{
  "fill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**Variables disponibles:**

- `{{locale}}` – Código de la localización (por ejemplo, `fr`, `es`)
- `{{fileName}}` – Nombre del archivo (por ejemplo, `example`)
- `{{key}}` – Clave del diccionario (por ejemplo, `example`)

- [Configuración de Auto-Relleno en Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/autoFill.md)

##### `priority` (número)

Cuando varios diccionarios comparten clave, gana el que tiene el número de `priority` más alto. Úsalo para jerarquías de contenido y sobrescrituras.

**Ejemplo:**

```typescript
// Diccionario base
{
  key: "welcome-message",
  priority: 1,
  content: { message: "¡Bienvenido!" }
}

// Diccionario de sobreescritura
{
  key: "welcome-message",
  priority: 10,
  content: { message: "¡Bienvenido a nuestro servicio premium!" }
}
// Esto anulará el diccionario base
```

#### `item` (número)

Utilizado en conjunto con las [Colecciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/collections.md), este campo define la posición del elemento en una colección. Permite construir colecciones ordenadas de elementos localizados seleccionables por índice en tiempo de ejecución. El valor es una posición (a partir de 1) o un id de tipo string.

- [Colecciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/collections.md)

**Ejemplo:**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

- [Colecciones](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/collections.md)

#### `variant` (cadena)

Utilizado en conjunto con las [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/variants.md), este campo define alternativas de contenido nombradas. Permite cambiar entre diferentes variaciones de la misma clave de diccionario en tiempo de ejecución sin cambios de código (por ejemplo, para pruebas A/B, banners estacionales). Si no se proporciona, se considera como la variante predeterminada. El valor es un string, un objeto o un array de ellos.

- [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/variants.md)

**Ejemplo:**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

- [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/variants.md)

### Propiedades del CMS

#### `version` (cadena)

Versión del diccionario remoto en uso. Útil para hacer su seguimiento con un sistema remoto de gestión de contenido.

#### `importMode` ('static' | 'dynamic' | 'fetch')

El modo de importación determina cómo se importa tu diccionario en tu aplicación.

- `'static'`: El diccionario se importa estáticamente en tiempo de compilación (build time). Este es el modo predeterminado.
- `'dynamic'`: El diccionario se importa dinámicamente en runtime usando la API de suspense.
- `'fetch'`: El diccionario se importa dinámicamente usando la API de Live Content.

Si se establece, esta propiedad anula el `importMode` global definido en `dictionary.importMode` (`intlayer.config.ts`).

### Propiedades del Sistema (Generadas automáticamente)

Estas propiedades son generadas automáticamente por Intlayer y no deben ser modificadas manualmente:

#### `$schema` (string)

Esquema JSON utilizado para la validación de la estructura del diccionario. Añadido automáticamente por Intlayer para asegurar la integridad del diccionario.

#### `id` (string)

Para diccionarios remotos, este es el identificador único del diccionario en el servidor remoto. Se usa para obtener y gestionar contenido remoto.

#### `projectIds` (string[])

Para diccionarios remotos, este array contiene los IDs de los proyectos que pueden usar este diccionario. Un diccionario remoto puede ser compartido entre múltiples proyectos.

#### `localId` (LocalDictionaryId)

Identificador único para diccionarios locales. Generado automáticamente por Intlayer para ayudar a identificar el diccionario y determinar si es local o remoto, junto con su ubicación.

#### `localIds` (LocalDictionaryId[])

Para diccionarios fusionados, este arreglo contiene los IDs de todos los diccionarios que fueron fusionados juntos. Útil para rastrear la fuente del contenido fusionado.

#### `filePath` (string)

La ruta del archivo del diccionario local, indicando de qué archivo `.content` se generó el diccionario. Ayuda con la depuración y el seguimiento de la fuente.

#### `versions` (string[])

Para diccionarios remotos, este arreglo contiene todas las versiones disponibles del diccionario. Ayuda a rastrear qué versiones están disponibles para su uso.

#### `filled` (true)

Indica si el diccionario ha sido auto-rellenado desde fuentes externas. En caso de conflictos, los diccionarios base sobrescribirán a los diccionarios auto-rellenados.

## Tipos de Nodos de Contenido

Intlayer proporciona varios tipos especializados de nodos de contenido que extienden los valores primitivos básicos:

### Contenido de Traducción (`t`)

Contenido multilingüe que varía según la localidad:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

- [Contenido de Traducción (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/translation.md)

### Contenido Condicional (`cond`)

Contenido que cambia basado en condiciones booleanas:

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "User is logged in",
  false: "Please log in to continue",
});
```

- [Contenido Condicional (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/condition.md)

### Contenido Plural (`plural`)

Contenido que varía según las reglas de plural:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

- [Contenido Plural Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/plurial.md)

### Contenido de Enumeración (`enu`)

Contenido que varía según un número:

```typescript
import { enu } from "intlayer";

itemCountContent: enu({
  "0": "Ningún artículo",
  "1": "Un artículo",
  ">1": "Varios artículos",
});
```

- [Contenido de Enumeración (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/enumeration.md)

### Contenido de Inserción (`insert`)

Strings con `{{placeholders}}` que se rellenan en tiempo de ejecución:

```typescript
import { insert } from "intlayer";

insertionContent: insert("¡Hola {{name}}!");
```

- [Contenido de Inserción (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/insertion.md)

### Contenido Anidado (`nest`)

Referencias a otros diccionarios:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

- [Contenido Anidado (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/nesting.md)

### Contenido Markdown (`md`)

Contenido de texto enriquecido en formato Markdown:

```typescript
import { md, file, t } from "intlayer";

markdownContent: md(
  "# Bienvenido\n\nEste es un texto en **negrita** con [enlaces](https://example.com)"
);

localizedMarkdownContent: t({
  en: md(file("./content.en.md")),
  es: md(file("./content.es.md")),
});
```

- [Contenido Markdown (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md)

### Contenido HTML (`html`)

Contenido HTML enriquecido que puede usar etiquetas estándar o componentes personalizados:

```typescript
import { html, file, t } from "intlayer";

// HTML en línea
htmlContent: html("<p>Hello <strong>World</strong></p>");

// HTML por localización desde archivos externos
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  es: html(file("./content.es.html")),
});
```

- [Contenido HTML (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/html.md)

### Contenido según género (`gender`)

Contenido que varía según el género:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "Él es un desarrollador",
  female: "Ella es una desarrolladora",
  fallback: "Ellos son desarrolladores",
});
```

- [Contenido según género (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/gender.md)

### Contenido Basado en Selección (`select`)

Contenido que varía según un valor de cadena arbitrario, el equivalente a `select` de ICU:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

Usa `select` cuando el discriminante no es una cantidad (`enu`), ni un booleano (`cond`), ni un género (`gender`). Prefiérelo antes que indexar un objeto simple con un valor de tiempo de ejecución: el compilador de Intlayer no puede resolver estáticamente un acceso computado dinámico.

- [Contenido Basado en Selección](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/select.md)

### Contenido de archivo (`file`)

Referencias a archivos externos:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

- [Contenido de archivo (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/file.md)

## Creación de archivos de contenido

### Estructura básica de un archivo de contenido

Un archivo de contenido exporta un objeto por defecto que cumple con el tipo `Dictionary`:

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "Contenido de la página de bienvenida",
  description:
    "Contenido para la página principal de bienvenida que incluye la sección hero y características",
  tags: ["página", "bienvenida", "página principal"],
  content: {
    hero: {
      title: t({
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          en: "Easy to Use",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          en: "Intuitive interface for all skill levels",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### Archivo de Contenido JSON

También puedes crear archivos de contenido en formato JSON:

```json
{
  "key": "welcome-page",
  "title": "Contenido de la Página de Bienvenida",
  "description": "Contenido para la página principal de bienvenida",
  "tags": ["page", "welcome"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en": "Bienvenido a Nuestra Plataforma",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en": "Cree aplicaciones increíbles con facilidad",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### Nodos de contenido en JSON y YAML

En los archivos `.content.json` y `.content.yaml`, un nodo de contenido es un objeto que contiene una sola clave `$`, con el nombre de la función que llamas en TypeScript:

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **Una sola clave de nodo por objeto.** Las opciones de un nodo son atributos `$` situados a su lado: `$variable` en `$plural` y `$select`, `$path` en `$nest`.
- **Los nodos se anidan.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` es una inserción traducida.
- **Toda clave `$` dentro de `content` es sintaxis.** Una clave `$` desconocida, una clave de nodo junto a un campo simple, dos claves de nodo en un mismo objeto o un atributo en el nodo equivocado es un error que indica el archivo y la ruta del contenido (`content.title.$t.en`).
- **Escapa los campos que empiezan por `$`.** Escribe `"$$price"` para declarar el campo `$price`. `$schema` en la raíz del archivo no se ve afectado.
- **La inserción sigue siendo explícita.** Un string que contiene `{{name}}` sigue siendo un string, salvo que lo envuelvas en `$insert` o actives `contentAutoTransformation`.

> Los archivos escritos en la forma de la v9, `{ "nodeType": "translation", "translation": { … } }`, se convierten con `npx intlayer upgrade`. Consulta las [notas de migración a la v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/releases/v10.md#los-nodos-de-contenido-usan-la-sintaxis-dolar).

### Archivo de Contenido Markdown

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Welcome to Our Platform

## Build amazing applications with ease
```

### Archivo de Contenido YAML

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### Archivos de Contenido por Localización

Para diccionarios por localización, especifique la propiedad `locale`:

```typescript fileName="welcome-page.en.content.ts"
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "Bienvenido a Nuestra Plataforma",
      subtitle: "Cree aplicaciones increíbles con facilidad",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Bienvenue sur Notre Plateforme",
      subtitle: "Construisez des applications incroyables avec facilité",
    },
  },
} satisfies Dictionary;
```

## Extensiones de Archivos de Contenido

Puedes cambiar la extensión de tus archivos de contenido, por ejemplo para evitar conflictos con otros módulos.

### Extensiones Predeterminadas

Por defecto, Intlayer vigila todos los archivos con las siguientes extensiones para declaraciones de contenido:

- `.content.json`
- `.content.json5`
- `.content.jsonc`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

Las extensiones por defecto sirven para la mayoría de proyectos. Para usar otra, como `.i18n.ts`, declara una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) en el campo `content` de tu configuración de Intlayer.

> En proyectos grandes, limita lo que lee Intlayer con el `exclude` de una regla para mejorar el rendimiento del build.

## Conceptos Avanzados

### Fusión de Diccionarios

Los diccionarios con la misma clave se fusionan automáticamente. Los conflictos se resuelven en este orden:

- Auto-relleno vs Base: Los diccionarios base sobrescriben a los diccionarios auto-rellenados
- Prioridad: Los diccionarios con valores de `priority` más altos sobrescriben a aquellos con valores más bajos
- Ubicación: por defecto, los diccionarios locales sobrescriben a los remotos (ver `studio.dictionaryPriorityStrategy`)

### Seguridad de Tipos

Intlayer proporciona soporte completo de TypeScript para archivos de contenido:

```typescript
import { type Dictionary } from "intlayer";

// Define tu tipo de contenido
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// Úsalo en tu diccionario
export default {
  key: "welcome-page",
  content: {
    // TypeScript proporcionará autocompletado y verificación de tipos
    hero: {
      title: "Welcome",
      subtitle: "Build amazing apps",
      cta: "Get Started",
    },
    features: [],
  },
} satisfies Dictionary<WelcomePageContent>;
```

### Imbricación de Nodos

Puedes sin problema imbricar funciones dentro de otras.

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` devuelve `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // Contenido compuesto imbricando condición, enumeración y contenido multilingüe
    // `getIntlayer('page','en').advancedContent(true)(10)` devuelve 'Multiple items found'
    advancedContent: cond({
      true: enu({
        "0": t({
          en: "No items found",
          fr: "Aucun article trouvé",
          es: "No se encontraron artículos",
        }),
        "1": t({
          en: "One item found",
          fr: "Un article trouvé",
          es: "Se encontró un artículo",
        }),
        ">1": t({
          en: "Multiple items found",
          fr: "Plusieurs articles trouvés",
          es: "Se encontraron múltiples artículos",
        }),
      }),
      false: t({
        en: "No valid data available",
        fr: "Aucune donnée valide disponible",
        es: "No hay datos válidos disponibles",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          "en": "Hi",
          "fr": "Salut",
          "es": "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        "true": {
          "$enu": {
            "0": {
              "$t": {
                "en": "No items found",
                "fr": "Aucun article trouvé",
                "es": "No se encontraron artículos",
              },
            },
            "1": {
              "$t": {
                "en": "One item found",
                "fr": "Un article trouvé",
                "es": "Se encontró un artículo",
              },
            },
            ">1": {
              "$t": {
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en": "No valid data available",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
```

### Mejores Prácticas

1. Convenciones de Nomenclatura:
   - Usa kebab-case para las claves del diccionario (`"about-page-meta"`)
   - Agrupa contenido relacionado bajo el mismo prefijo de clave

2. Organización del Contenido:
   - Mantén el contenido relacionado junto en el mismo diccionario
   - Usa objetos anidados para organizar estructuras de contenido complejas
   - Aprovecha las etiquetas para la categorización
   - Usa `fill` para completar automáticamente las traducciones faltantes

3. Rendimiento:
   - Ajusta la configuración del contenido para limitar el alcance de los archivos observados
   - Usa diccionarios en vivo solo cuando sean necesarias actualizaciones en tiempo real (por ejemplo, pruebas A/B, etc.)
   - Asegúrate de que el plugin de transformación de compilación (`@intlayer/swc` o `@intlayer/babel`) esté habilitado para optimizar el diccionario en tiempo de compilación (build time)

## Preguntas frecuentes

<FAQ>

<Question title="¿Dónde debo poner los archivos `.content` en mi proyecto?">

En cualquier parte de tu código fuente. Por defecto, Intlayer escanea el proyecto buscando las extensiones indicadas arriba y omite carpetas como `node_modules`, `dist` y `.next`, así que la mayoría de equipos coloca `home.content.ts` junto a `Home.tsx`. Para leer otra carpeta o extensión, declara una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) en tu configuración.

</Question>

<Question title="¿Debo usar `.content.ts` o `.content.json` para las traducciones?">

Usa TypeScript cuando quieras imports, funciones, comprobación de tipos contra una interfaz `Dictionary<Content>` o JSX. Usa JSON o YAML cuando los archivos los escriba una herramienta de traducción o un proceso ajeno al desarrollo, ya que son datos planos. Ambos producen los mismos diccionarios, con `$t`, `$plural` y las demás claves `$` en el lugar de las funciones de TypeScript, y puedes mezclarlos en un mismo proyecto.

</Question>

<Question title="¿Puedo tener un archivo de traducción por idioma en lugar de todos los idiomas en un solo archivo?">

Sí. Define la propiedad `locale` en el diccionario y escribe valores planos sin `t()`. Después declara un archivo por idioma con la misma `key`, como `welcome-page.en.content.ts` y `welcome-page.fr.content.ts`, e Intlayer los fusiona en un diccionario multilingüe. Consulta la [declaración de contenido por idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md) para comparar ambas estructuras.

</Question>

</FAQ>
