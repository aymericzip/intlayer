---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 8
title: "Function fetching: cargar contenido desde funciones"
description: "Declara contenido de Intlayer desde funciones síncronas o asíncronas, por ejemplo para obtener traducciones de una API durante el build."
keywords:
  - Obtención de Funciones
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
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Obtención de Funciones

Un campo de contenido puede ser una función síncrona o asíncrona. Intlayer la ejecuta en el build y guarda el resultado, que debe ser un objeto JSON o un valor simple como una cadena o un número.

> Advertencia: la obtención de funciones actualmente no está disponible en la declaración de contenido JSON ni en archivos de declaraciones de contenido remoto.

## Declaraciones de Funciones

Una función síncrona:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "This is the content rendered by a function",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "Este es el contenido renderizado por una función"
  }
}
```

La función `text` devuelve una cadena. Muéstrala en React con un paquete intérprete como `react-intlayer`.

## Obtención de Funciones Asíncronas

Una función asíncrona puede obtener datos de una fuente externa o devolver datos simulados.

Esta simula una petición al servidor:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // Espera 200ms para simular una obtención desde el servidor
  return await setTimeout(200).then(
    () => "Este es el contenido obtenido desde el servidor"
  );
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
No es posible obtener contenido desde un archivo JSON, usa un archivo .ts o .js en su lugar
```

`fakeFetch` espera para imitar el tiempo de respuesta del servidor. Intlayer la ejecuta y usa el resultado como contenido de `text`.

## Obtención de contenido remoto

También puedes asignar una promesa a un campo de contenido. Intlayer la espera al construir los diccionarios e inserta el valor resuelto:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
No es posible obtener contenido desde un archivo JSON, usa un archivo .ts o .js en su lugar
```

> La solicitud se ejecuta en tiempo de compilación, por lo que los datos obtenidos son una instantánea incrustada en el diccionario. Reconstruye tus diccionarios para actualizarlos.

## Uso de contenido basado en funciones en componentes React

En un componente React, llama a `useIntlayer` de `react-intlayer` con el ID del contenido:

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* Salida: Este es el contenido renderizado por una función */}
      <p>{asyncFunctionContent.text}</p>
      {/* Salida: Este es el contenido obtenido del servidor */}
    </div>
  );
};

export default MyComponent;
```
