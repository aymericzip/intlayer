---
createdAt: 2024-03-07
updatedAt: 2026-12-26
priority: 8
title: "Hacer multilingüe un componente de React o Next.js"
description: Aprende a declarar y recuperar contenido localizado para construir un componente multilingüe de React o Next.js con Intlayer.
keywords:
  - i18n
  - componente
  - react
  - multilingüe
  - next.js
  - intlayer
slugs:
  - doc
  - component
  - i18n
applicationTemplate: https://github.com/aymericzip/intlayer-vite-react-template
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
author: aymericzip
---

# Cómo hacer un componente multilingüe (i18n) con Intlayer

Esta guía muestra los pasos mínimos para hacer que un componente de interfaz sea multilingüe en dos configuraciones comunes:

- React (Vite/SPA)
- Next.js (App Router)

## 1) Declara tu contenido (compartido para React y Next.js)

Crea un archivo de declaración de contenido cerca de tu componente. Esto mantiene las traducciones cerca del lugar donde se usan y habilita la seguridad de tipos.

```ts fileName="component.content.ts"
import { t, type Dictionary } from "intlayer";

const componentContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    description: t({
      en: "A multilingual React component",
      fr: "Un composant React multilingue",
      es: "Un componente React multilingüe",
    }),
  },
} satisfies Dictionary;

export default componentContent;
```

También se admite JSON si prefieres archivos de configuración.

```json fileName="component.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "component-example",
  "content": {
    "title": {
      "$t": { "en": "Hello", "fr": "Bonjour", "es": "Hola" }
    },
    "description": {
      "$t": {
        "en": "A multilingual React component",
        "fr": "Un composant React multilingue",
        "es": "Un componente React multilingüe"
      }
    }
  }
}
```

## 2) Recupera tu contenido

### Caso A. Aplicación React (Vite/SPA)

Enfoque por defecto: usa `useIntlayer` para recuperar por clave.

```tsx fileName="ComponentExample.tsx"
import { useIntlayer } from "react-intlayer";

export function ComponentExample() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

Renderizado en servidor o fuera del provider: usa `react-intlayer/server` y pasa un `locale` explícito cuando sea necesario.

```tsx fileName="ServerRenderedExample.tsx"
import { useIntlayer } from "react-intlayer/server";

export function ServerRenderedExample({ locale }: { locale: string }) {
  const content = useIntlayer("component-example", locale);
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

Alternativa: `useDictionary` puede leer un objeto declarado completo si prefieres colocar la estructura en el punto de uso.

```tsx fileName="ComponentWithDictionary.tsx"
import { useDictionary } from "react-intlayer";
import componentContent from "./component.content";

export function ComponentWithDictionary() {
  const { title, description } = useDictionary(componentContent);
  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
```

### Caso B. Next.js (App Router)

Prefiere componentes de servidor por seguridad y rendimiento. Usa `useIntlayer` de `next-intlayer/server` en archivos de servidor, y `useIntlayer` de `next-intlayer` en componentes cliente.

```tsx fileName="app/[locale]/example/ServerComponent.tsx"
import { useIntlayer } from "next-intlayer/server";

export default function ServerComponent() {
  const content = useIntlayer("component-example");
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

```tsx fileName="app/[locale]/example/ClientComponent.tsx"
"use client";

import { useIntlayer } from "next-intlayer";

export function ClientComponent() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

Consejo: Para metadatos de página y SEO, también puedes obtener contenido con `getIntlayer` y generar URLs multilingües con `getMultilingualUrls`.

## Por qué el enfoque de componentes de Intlayer es el mejor

- **Colocación**: Las declaraciones de contenido viven cerca de los componentes, reduciendo la deriva y mejorando la reutilización en los sistemas de diseño.
- **Seguridad de tipos**: Las claves y estructuras están fuertemente tipadas; las traducciones faltantes aparecen en tiempo de build en lugar de en runtime.
- **Server-first**: Funciona de forma nativa en componentes de servidor para mejor seguridad y rendimiento.
- **Tree-shaking**: Solo se incluye el contenido usado por el componente, manteniendo cargas pequeñas en aplicaciones grandes.
- **DX y herramientas**: Middleware incorporado, asistentes de SEO y traducciones opcionales mediante Editor Visual/IA agilizan el trabajo diario.

Consulta las comparaciones y patrones en el resumen enfocado en Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-i18next_vs_next-intl_vs_intlayer.md

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo traduzco los atributos alt, placeholder o aria-label en React?">

Lee el `.value` del campo de contenido, que es el string plano que esperan los atributos HTML:

```tsx
const content = useIntlayer("component-example");

return (
  <input
    placeholder={content.title.value}
    aria-label={content.description.value}
  />
);
```

Usa el campo sin `.value` cuando lo renderices como hijo, para que el editor visual siga pudiendo seleccionarlo.

</Question>

<Question title="¿Cómo añado una variable a un string traducido en React?">

Escribe un placeholder `{{name}}` en cada traducción y envuélvelas con `insert`, por ejemplo `insert(t({ en: "Hello {{name}}", fr: "Bonjour {{name}}" }))`. El campo pasa a ser una función: llama a `content.greeting({ name: "Alice" })` en tu componente. Cada idioma puede colocar la variable donde su gramática la necesite. Consulta [insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/insertion.md).

</Question>

<Question title="¿Cómo gestiono los plurales en un componente multilingüe de React o Next.js?">

Declara un nodo `plural` dentro de cada idioma de `t`, con las categorías que usa ese idioma (`one`, `few`, `many`, `other`). En el componente, llama al campo con un número, como `content.openings({ count: 3 })`. Intlayer elige la categoría con las reglas del idioma actual y reemplaza `{{count}}`. Consulta los [plurales](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/plurial.md).

</Question>

</FAQ>

## Guías y referencias relacionadas

- Configuración React (Vite): https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+react.md
- React Router v7: https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_react_router_v7.md
- TanStack Start: https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_tanstack.md
- Configuración Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md
- Por qué Intlayer vs. next-intl vs. next-i18next - https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-i18next_vs_next-intl_vs_intlayer.md

Estas páginas incluyen configuración completa, proveedores, enrutamiento y helpers de SEO.
