---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: Hook useDictionary - Documentación de React Intlayer
description: "Usa useDictionary en React para interpretar un objeto diccionario que declaras tú mismo, con traducciones, enumeraciones y más resueltas."
keywords:
  - useDictionary
  - React
  - hook
  - intlayer
  - localización
  - i18n
  - diccionario
  - traducción
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicio del historial"
author: aymericzip
---

# Documentación del hook useDictionary

El hook `useDictionary` permite procesar un objeto con forma de diccionario (con clave y contenido) y gestionar las traducciones, enumeraciones, etc. que contiene. A diferencia de `useIntlayer`, pensado para las declaraciones de diccionarios generadas, `useDictionary` es más flexible y funciona con cualquier objeto que siga la estructura de un diccionario.

## Uso

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## Descripción

El hook realiza las siguientes tareas:

1. **Detección del idioma**: Usa el locale actual del contexto `IntlayerProvider`.
2. **Procesamiento de traducciones**: Resuelve el contenido según el locale detectado, procesando las definiciones `t()`, `enu()`, etc. del objeto.
3. **Contenido flexible**: Trabaja directamente con el objeto que recibe, ideal para objetos que no forman parte de los diccionarios precompilados. El resultado se memoriza según la `key` del diccionario y el locale, por lo que cambiar solo `content` no lo recalcula.
