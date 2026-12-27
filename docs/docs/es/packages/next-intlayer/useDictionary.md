---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentación del Hook useDictionary | next-intlayer
description: "Usa useDictionary en Next.js para interpretar un objeto diccionario que declaras tú mismo, con las traducciones resueltas para la locale actual."
keywords:
  - useDictionary
  - diccionario
  - clave
  - Intlayer
  - Internacionalización
  - Documentación
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - next-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historia inicial"
author: aymericzip
---

# Integración con React: Documentación del Hook `useDictionary`

`useDictionary` lee contenido localizado de un objeto diccionario, en componentes de cliente y de servidor.

## Importando `useDictionary` en React

El hook `useDictionary` puede integrarse en aplicaciones React importándolo según el contexto:

- **Componente Cliente:**

  ```typescript codeFormat="typescript"
  import { useDictionary } from "next-intlayer"; // Usado en componentes React del lado cliente
  ```

  ```javascript codeFormat="esm"
  import { useDictionary } from "next-intlayer"; // Usado en componentes React del lado cliente
  ```

  ```javascript codeFormat="commonjs"
  const { useDictionary } = require("next-intlayer"); // Usado en componentes React del lado cliente
  ```

- **Componente Servidor:**

  ```typescript codeFormat="typescript"
  import { useDictionary } from "next-intlayer/server"; // Usado en componentes React del lado servidor
  ```

  ```javascript codeFormat="esm"
  import { useDictionary } from "next-intlayer/server"; // Usado en componentes React del lado servidor
  ```

  ```javascript codeFormat="commonjs"
  const { useDictionary } = require("next-intlayer/server"); // Usado en componentes React del lado servidor
  ```

## Parámetros

El hook acepta dos parámetros:

1. **`dictionary`**: Un objeto diccionario declarado que contiene contenido localizado para claves específicas.
2. **`locale`** (opcional): La configuración regional deseada. Por defecto, es la configuración regional del contexto actual si no se especifica.

## Diccionario

Todos los objetos diccionario deben declararse en archivos de contenido estructurado para garantizar la seguridad de tipos y prevenir errores en runtime. Puedes encontrar las [instrucciones de configuración aquí](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md). Aquí tienes un ejemplo de declaración de contenido:

```typescript fileName="component.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const exampleContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Client Component Example",
      fr: "Exemple de composant client",
      es: "Ejemplo de componente cliente",
    }),
    content: t({
      en: "This is the content of a client component example",
      fr: "Ceci est le contenu d'un exemple de composant client",
      es: "Este es el contenido de un ejemplo de componente cliente",
    }),
  },
} satisfies Dictionary;

export default exampleContent;
```

- [Archivos de declaración de contenido (.content.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)

## Ejemplo de uso en un componente cliente de React

A continuación se muestra un ejemplo de cómo usar el hook `useDictionary` en un componente React:

```tsx fileName="ClientComponentExample.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useDictionary } from "next-intlayer";
import clientComponentExampleContent from "./component.content";

const ClientComponentExample: FC = () => {
  const { title, content } = useDictionary(clientComponentExampleContent);

  return (
    <div>
      <h1>{title}</h1>
      <p>{content}</p>
    </div>
  );
};
```

## Ejemplo de uso en un componente React del lado del servidor

Fuera de `IntlayerProvider` (o `IntlayerServerProvider` en Intlayer < 9.4), el hook de servidor usa el locale de la petición. Pasa `locale` como segundo argumento para forzar uno:

```tsx fileName="ServerComponentExample.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useDictionary } from "next-intlayer/server";
import clientComponentExampleContent from "./component.content";

const ServerComponentExample: FC = () => {
  const { title, content } = useDictionary(clientComponentExampleContent);

  return (
    <div>
      <h1>{title}</h1>
      <p>{content}</p>
    </div>
  );
};
```

## Notas sobre los Atributos

Como con `useIntlayer`, añade `.value` cuando un atributo necesite una cadena simple:

```jsx
<button title={content.title.value}>{content.content}</button>
```

## Consejos Adicionales

- **Seguridad de Tipos**: Siempre usa `Dictionary` para definir tus diccionarios y asegurar la seguridad de tipos.
- **Actualizaciones de Localización**: Al actualizar el contenido, asegúrese de que todas las locales sean consistentes para evitar traducciones faltantes.
