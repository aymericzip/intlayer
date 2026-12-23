---
createdAt: 2025-03-13
updatedAt: 2026-12-22
priority: 8
title: "Inserción: variables en el contenido traducido"
description: "Inserta valores dinámicos en textos traducidos con el nodo insert() de Intlayer y {{placeholders}}, tipados desde tu declaración de contenido."
keywords:
  - Inserción
  - Contenido Dinámico
  - Marcadores de Posición
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - insertion
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Los ejemplos JSON usan la clave `$insert`, que reemplaza a `nodeType`"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Decoración automática del contenido de inserción"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Contenido de Inserción / Inserción en Intlayer

## Cómo Funciona la Inserción

En Intlayer, el contenido de inserción se logra mediante la función `insertion`, que identifica campos de marcador de posición en una cadena (como `{{name}}` o `{{age}}`) que pueden ser reemplazados dinámicamente en runtime. Este enfoque te permite crear cadenas flexibles, similares a plantillas, donde partes específicas del contenido se determinan por los datos proporcionados desde tu aplicación.

Cuando se integra con React Intlayer o Next Intlayer, simplemente puedes proporcionar el objeto de datos que contiene los valores para cada marcador de posición, y Intlayer renderizará automáticamente el contenido con los marcadores reemplazados.

## Configuración del Contenido de Inserción

Para configurar contenido de inserción en tu proyecto Intlayer, crea un módulo de contenido que incluya tus definiciones de inserción.

<Tabs>
  <Tab label="Envoltura Manual" value="manual-wrapping">
    Utilice la función `insert` para declarar explícitamente el contenido de inserción.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
    import { insert, type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: insert("Hola, mi nombre es {{name}} y tengo {{age}} años."),
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": {
          "$insert": "Hola, mi nombre es {{name}} y tengo {{age}} años.",
        },
      },
    }
    ```

  </Tab>
  <Tab label="Detección Automática" value="automatic-detection">
    Si la cadena contiene indicadores de inserción comunes (como `{{name}}`), Intlayer la transformará automáticamente.

    ```typescript fileName="**/*.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
    import { type Dictionary } from "intlayer";

    const myInsertionContent = {
      key: "my-key",
      content: {
        myInsertion: "Hola, mi nombre es {{name}} y tengo {{age}} años.",
      },
    } satisfies Dictionary;

    export default myInsertionContent;
    ```

    ```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
    {
      "$schema": "https://intlayer.org/schema.json",
      "key": "my-key",
      "content": {
        "myInsertion": "Hola, mi nombre es {{name}} y tengo {{age}} años.",
      },
    }
    ```

  </Tab>
</Tabs>

> En los archivos `.content.json` y `.content.yaml`, la clave `$insert` declara una inserción, como hace `insert()` en TypeScript. Su valor es un string o un nodo que produce uno, como `{ "$insert": { "$t": { … } } }`. Consulta [Nodos de contenido en JSON y YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md#nodos-de-contenido-en-json-y-yaml).

## Uso de contenido de inserción con React Intlayer

Para utilizar contenido de inserción dentro de un componente React, importe y use el hook `useIntlayer` del paquete `react-intlayer`. Este hook recupera el contenido para la clave especificada y le permite pasar un objeto que asigna cada marcador de posición en su contenido al valor que desea mostrar.

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const InsertionComponent: FC = () => {
  const { myInsertion } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Salida: "Hola, mi nombre es John y tengo 30 años." */
          myInsertion({ name: "John", age: "30" })
        }
      </p>
      <p>
        {
          /* Puede reutilizar la misma inserción con valores diferentes */
          myInsertion({ name: "Alice", age: "25" })
        }
      </p>
    </div>
  );
};

export default InsertionComponent;
```

## Recursos Adicionales

Para obtener información más detallada sobre la configuración y el uso, consulte los siguientes recursos:

- [Documentación de Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Documentación de React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_create_react_app.md)
- [Documentación de Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_15.md)

Estos recursos ofrecen una visión más profunda sobre la configuración y el uso de Intlayer en diversos entornos y frameworks.
