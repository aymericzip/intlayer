---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: Documentación del hook useIntlayer | solid-intlayer
description: "Usa useIntlayer en Solid para leer el contenido localizado de un diccionario por su clave, como valores reactivos que siguen a la locale."
keywords:
  - useIntlayer
  - diccionario
  - Intlayer
  - intlayer
  - Internacionalización
  - Documentación
  - Solid
  - Solid.js
slugs:
  - doc
  - packages
  - solid-intlayer
  - useIntlayer
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "El segundo argumento de cada hook de lectura puede ser una función que devuelve la locale o el selector"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Actualizar el uso de la API useIntlayer de Solid para el acceso directo a las propiedades"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentación unificada para todas las exportaciones"
author: aymericzip
---

# Documentación del hook useIntlayer

El hook `useIntlayer` permite recuperar contenido localizado de un diccionario usando su clave. En Solid, este hook devuelve contenido reactivo que se actualiza siempre que cambia la locale.

## Uso

```tsx
import { useIntlayer } from "solid-intlayer";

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

1. **Detección del locale**: Utiliza el locale actual del contexto `IntlayerProvider`.
2. **Inyección del diccionario**: Inyecta automáticamente el contenido del diccionario correspondiente a la clave proporcionada, usando las declaraciones optimizadas generadas por el compilador de Intlayer.
3. **Reactividad**: Devuelve un accessor de Solid (`Accessor<T>`) que se reevalúa automáticamente cuando cambia el estado global del locale.
4. **Procesamiento de traducción**: resuelve el contenido en función de la locale detectada, procesando cualquier definición `t()`, `enu()`, etc., encontrada dentro del diccionario.

## Parámetros

- **key**: La clave única del diccionario (tal como se define en tus archivos de declaración de contenido).
- **localeOrSelector** (opcional): Una locale, un selector (`{ variant }`, `{ item }`, opcionalmente con `locale`) o una función que devuelve uno.

## Selector reactivo

El cuerpo de un componente Solid se ejecuta una sola vez. Para seguir un signal, pasa una función: el hook la llama en su scope reactivo, así que el contenido se actualiza cuando cambia el signal.

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## Devuelve

Una función accessor (`() => Content`) que devuelve el contenido localizado.
