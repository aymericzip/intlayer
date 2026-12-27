---
createdAt: 2024-08-11
updatedAt: 2026-12-26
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

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo actualizo las traducciones obtenidas de una API?">

Vuelve a construir los diccionarios, por ejemplo con `npx intlayer build`, o vuelve a desplegar. La función se ejecuta durante el build y su resultado es una instantánea, así que un cambio en tu API no llega a una aplicación en ejecución. Si los editores necesitan publicar cambios sin desplegar, usa [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md) con Intlayer Studio.

</Question>

<Question title="¿Puede una función de contenido recibir el idioma actual?">

No. Intlayer la llama sin argumentos, una vez para el diccionario. Devuelve un nodo `t()` con todos los idiomas y el componente que lo lee elige el correcto.

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="¿Puedo usar una clave de API dentro de una función de contenido?">

Sí, léela desde `process.env`. La función se ejecuta en Node.js en la máquina que construye los diccionarios y solo se guarda su valor de retorno, así que la clave no llega al bundle del cliente salvo que la devuelvas. Asegúrate de que la variable también esté definida en el entorno de build de tu CI o de tu alojamiento.

</Question>

<Question title="¿Qué ocurre si la petición a la API falla durante el build?">

Si la función lanza una excepción o la promesa se rechaza, Intlayer registra el error y deja fuera ese diccionario, incluidos sus campos estáticos. Captura los errores dentro de la función y devuelve un texto de fallback cuando el contenido deba existir siempre. Comprueba también el estado HTTP, ya que `fetch` no rechaza ante un 404 o un 500.

</Question>

</FAQ>
