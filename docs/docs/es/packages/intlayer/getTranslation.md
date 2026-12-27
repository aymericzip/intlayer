---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentación de la función getTranslation | intlayer
description: "Usa getTranslation para elegir el contenido de una locale en un mapa de traducciones, con una locale de reserva opcional."
keywords:
  - getTranslation
  - traducción
  - Intlayer
  - intlayer
  - Internacionalización
  - Documentación
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Eliminación de los exports obsoletos"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Inicio del historial"
author: aymericzip
---

# Documentación: Función `getTranslation` en `intlayer`

## Descripción

La función `getTranslation` (el equivalente en tiempo de ejecución de `t`) recupera el contenido de una localidad de un conjunto de contenido de idioma personalizable. Si no la encuentra, devuelve el contenido de la localidad `fallback`, o `undefined` si no se pasa ninguna.

Para más detalles sobre cómo declarar traducciones, consulta la [documentación de traducción](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/translation.md).

- [documentación de traducción](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/translation.md)

## Parámetros

- `languageContent: CustomizableLanguageContent<Content>`
  - **Descripción**: Un objeto que contiene traducciones para varias localidades. Cada clave representa una localidad y su valor es el contenido correspondiente.
  - **Tipo**: `CustomizableLanguageContent<Content>`
    - `Content` puede ser de cualquier tipo, por defecto `string`.

- `locale: Locales`
  - **Descripción**: La localidad para la cual se desea obtener el contenido.
  - **Tipo**: `Locales`

- `fallback?: Locales`
  - **Descripción**: La localidad a usar cuando `locale` no tiene contenido.
  - **Tipo**: `Locales`

## Retorna

- **Tipo**: `Content`
- **Descripción**: El contenido de la localidad especificada o, en su defecto, de la localidad `fallback`.

## Ejemplo de uso

### Uso básico

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // Salida: "Bonjour"
```

### Localidad faltante:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // Salida: "Hello" (contenido de la localidad de reserva)
```

### Uso de Tipos de Contenido Personalizados:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // Salida: "Bonjour"
```

## Casos Especiales

- **Localidad No Encontrada:**
  - Cuando la `locale` (ni su idioma base, `fr` para `fr-CA`) no está en `languageContent`, la función devuelve el contenido de la localidad `fallback`.
- **Contenido de Idioma Incompleto:**
  - Los objetos parciales se fusionan en profundidad con el idioma base y la localidad `fallback`.
- **Aplicación de TypeScript:**
  - Si las localidades en `languageContent` no coinciden con la configuración del proyecto, TypeScript exigirá que todas las localidades requeridas estén definidas, asegurando que el contenido sea completo y seguro en cuanto a tipos.
