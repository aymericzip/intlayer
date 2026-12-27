---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentación del Hook useIntlayer | react-intlayer
description: "Usa useIntlayer en React para leer el contenido localizado de un diccionario por su clave, tipado desde tus archivos de declaración de contenido."
keywords:
  - useIntlayer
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
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Documentación del hook useIntlayer

El hook `useIntlayer` permite obtener contenido localizado de un diccionario mediante su clave. Se basa en `useDictionary`, pero inyecta automáticamente una versión optimizada del diccionario a partir de las declaraciones generadas.

## Uso

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## Descripción

El hook realiza las siguientes tareas:

1. **Detección del idioma**: Usa el locale actual del contexto `IntlayerProvider`.
2. **Inyección del diccionario**: Inyecta automáticamente el contenido del diccionario correspondiente a la clave, usando las declaraciones optimizadas que genera el compilador de Intlayer.
3. **Procesamiento de traducciones**: Resuelve el contenido según el locale detectado, procesando las definiciones `t()`, `enu()`, etc. del diccionario.
