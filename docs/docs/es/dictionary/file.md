---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Contenido de archivo: incrustar archivos externos"
description: "Incrusta archivos externos como markdown o texto en tus diccionarios de Intlayer con la función file(), sincronizados con el archivo de origen."
keywords:
  - Archivo
  - Internacionalización
  - Documentación
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - file
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Los ejemplos JSON usan la clave `$file`, que reemplaza a `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Contenido de Archivo / Integración de Archivos en Intlayer

La función `file()` incrusta un archivo externo en un diccionario. Intlayer conoce el archivo de origen, así que funciona con el Editor Visual y Studio de Intlayer.

## Cómo Funciona la Incrustación de Archivos

A diferencia de `import`, `require` o `fs`, `file` vincula el archivo con el diccionario. Intlayer lo rastrea y actualiza el contenido cuando editas el archivo, lo que se integra mejor con el Editor Visual y Studio.

## Configuración del Contenido de Archivo

Llama a `file()` en un archivo de contenido:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, type Dictionary } from "intlayer";

const myFileContent = {
  key: "my-key",
  content: {
    myFile: file("./path/to/file.txt"),
  },
} satisfies Dictionary;

export default myFileContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myFile": {
      "$file": "./path/to/file.txt",
    },
  },
}
```

> En los archivos `.content.json` y `.content.yaml`, la clave `$file` contiene la ruta del archivo, como hace `file()` en TypeScript. Consulta [Nodos de contenido en JSON y YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md#nodos-de-contenido-en-json-y-yaml).

## Uso del Contenido de Archivo en React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Léelo con `useIntlayer` de `react-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

En un Client Component, léelo con `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Léelo con `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myFile } = useIntlayer("my-key");
</script>

<template>
  <div>
    <pre>{{ myFile }}</pre>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Léelo con `useIntlayer` y accede al store con `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <pre>{$content.myFile}</pre>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Léelo con `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const FileComponent: FC = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Léelo con `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const FileComponent: Component = () => {
  const { myFile } = useIntlayer("my-key");

  return (
    <div>
      <pre>{myFile}</pre>
    </div>
  );
};

export default FileComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Léelo con `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-file",
  template: `
    <div>
      <pre>{{ content().myFile }}</pre>
    </div>
  `,
})
export class FileComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Con `vanilla-intlayer`, léelo con `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("file-content")!.textContent = newContent.myFile;
});

// Initial render
document.getElementById("file-content")!.textContent = content.myFile;
```

  </Tab>
</Tabs>

## Ejemplo de Markdown Multilingüe

Combina `file` con `t()` y `md()` para declarar un archivo Markdown editable por idioma:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { file, t, md, type Dictionary } from "intlayer";

const myMultilingualContent = {
  key: "mi-clave-multilingue",
  content: {
    myContent: md(
      t({
        en: file("src/components/test.en.md"),
        fr: file("src/components/test.fr.md"),
        es: file("src/components/test.es.md"),
      })
    ),
  },
} satisfies Dictionary;

export default myMultilingualContent;
```

El contenido sigue el idioma del usuario. El Editor Visual y Studio reconocen que proviene de estos archivos Markdown y los mantienen editables.

## Diferentes tipos de rutas

`file` acepta tres tipos de ruta:

- `file("./path/to/file.txt")` - Ruta relativa al archivo actual
- `file("path/to/file.txt")` - Ruta relativa al directorio raíz del proyecto
- `file("/users/username/path/to/file.txt")` - Ruta absoluta

## Cómo Intlayer Maneja el Contenido de Archivos

`file` lee el archivo con el módulo `fs` de Node.js y lo inserta en el diccionario. Con el Editor Visual o Studio, Intlayer rastrea la relación entre ambos y así puede:

- Reconocer que el contenido se origina de un archivo específico.
- Actualizar automáticamente el contenido del diccionario cuando se edita el archivo vinculado.
- Asegurar la sincronización entre el archivo y el diccionario, preservando la integridad del contenido.

## Preguntas frecuentes

<FAQ>

<Question title="¿La función `file()` de Intlayer funciona en el navegador?">

Sí, porque el navegador nunca lee el archivo. `file()` se ejecuta en Node.js cuando Intlayer construye tus diccionarios: lee el archivo como texto UTF-8 y guarda ese texto en el diccionario. Tu componente de React, Vue o Svelte recibe un string, sin módulo `fs` ni loader del bundler en el cliente.

</Question>

<Question title="¿Qué pasa si el archivo pasado a `file()` no existe?">

La declaración de contenido no se carga, aparece un error `File not found` en la salida del build y su diccionario no se construye a partir de ese archivo. Comprueba cómo está escrita la ruta: `./` y `../` se resuelven desde el archivo de contenido, una ruta sin ellos se resuelve desde la raíz del proyecto, y una ruta absoluta solo funciona en máquinas con la misma estructura de carpetas.

</Question>

<Question title="¿Los archivos grandes cargados con `file()` aumentan el tamaño de mi bundle?">

Sí, el texto del archivo pasa a formar parte del diccionario, así que un artículo largo pesa tanto como si lo hubieras escrito en línea, una vez por idioma. Para documentos largos, define `importMode: 'dynamic'` en el diccionario para cargarlo bajo demanda y solo en el idioma actual. Consulta la [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md).

</Question>

</FAQ>

## Recursos Adicionales

- [Documentación CLI de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Documentación de React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_create_react_app.md)
- [Documentación de Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_15.md)
- [Documentación de Contenido Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md)
- [Documentación de Contenido de Traducción](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/translation.md)
