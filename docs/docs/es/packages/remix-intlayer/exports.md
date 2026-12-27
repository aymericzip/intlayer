---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: Documentación del paquete remix-intlayer
description: Integración de Remix 3 para Intlayer, proporcionando middleware, contexto, hooks y formateadores para el enrutamiento por locale y la gestión de contenido.
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - internacionalización
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Se añaden `setVariant`, `serializeLocaleCookies` y las subrutas `remix-intlayer/flags` y `remix-intlayer/analytics`, y se documenta el valor devuelto por `useIntl`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Añadir los subpaths `remix-intlayer/navigation` y `remix-intlayer/jsx-runtime`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Documentación unificada para todas las exportaciones"
author: aymericzip
---

# Paquete remix-intlayer

El paquete `remix-intlayer` proporciona las herramientas necesarias para integrar Intlayer en aplicaciones Remix 3. Basado completamente en estándares web (`Request`, `Response`, `Headers` y `URL`), ofrece un middleware de enrutador para el enrutamiento por locale y reescrituras internas, almacenamiento de contexto, hooks y utilidades de formato para la gestión de contenido multilingüe.

## Instalación

```bash
npm install remix-intlayer
```

## Exportaciones

### Middleware

Importación:

```tsx
import { intlayer } from "remix-intlayer";
```

| Función    | Descripción                                                                                                                                                                                                                                        | Doc relacionada                                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `intlayer` | Middleware de enrutador Remix 3 que gestiona el enrutamiento basado en locale (redirecciones y reescrituras internas), resuelve la locale de la solicitud, la persiste en cookies/encabezados y establece el alcance del contexto de la solicitud. | [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/remix-intlayer/intlayerMiddleware.md) |

### Contexto

Importación:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| Exportación                 | Tipo         | Descripción                                                                                                                                                | Doc relacionada                                                                                               |
| --------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | `ContextKey` | Clave de RequestContext que contiene el `IntlayerState` (`locale`, `defaultLocale`, `availableLocales`) para la solicitud actual.                          | [Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`     | Nombre de propiedad (`'intlayer'`) instalado directamente en el contexto de la solicitud, accesible mediante `context.intlayer` y `context.get(Intlayer)`. | -                                                                                                             |

### Hooks

Importación:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| Hook            | Descripción                                                                                                                                             | Doc relacionada                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | Selecciona un diccionario por su clave y devuelve su contenido para la locale de la solicitud actual. Lee automáticamente del contexto de la solicitud. | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | Transforma un objeto de diccionario importado y devuelve su contenido para la locale de la solicitud actual. Admite selectores.                         | [useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | Devuelve la locale resuelta de la solicitud actual, junto con `defaultLocale` y `availableLocales` configuradas.                                        | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/remix-intlayer/useLocale.md)         |

### Utilidades

Importación:

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| Función                  | Descripción                                                                                                                                                                          | Doc relacionada |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------- |
| `createLocaleRouting`    | Función pura que determina las acciones de enrutamiento (`redirect`, `rewrite` o `pass`) según la solicitud, la configuración y las opciones.                                        | -               |
| `getIntlayerState`       | Lee el `IntlayerState` actual (`locale`, `defaultLocale`, `availableLocales`) desde el almacenamiento de solicitudes `AsyncLocalStorage`.                                            | -               |
| `setVariant`             | Define la variante ambiental de la petición en curso: cada `useIntlayer` / `useDictionary` posterior de esa petición la lee, como la prop `variant` del `IntlayerProvider` de React. | -               |
| `serializeLocaleCookies` | Devuelve las cadenas `document.cookie` que guardan una locale. Pásalas a una client entry de un selector de idioma, que las escribe antes de navegar.                                | -               |
| `getAnalyticsProps`      | Props de la client entry `IntlayerAnalytics` para la petición en curso: ajustes de cliente de `intlayer.config.ts`, locale, visitante y experimentos.                                | -               |

### Formateadores (remix-intlayer/format)

Importación:

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| Hook              | Descripción                                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `useIntl`         | Devuelve `{ intl, subscribe }`: `intl` es el Intl en caché vinculado a la locale de la petición. Ver la nota de abajo. |
| `useDate`         | Devuelve una función de formato de fecha vinculada a la locale de la solicitud (`Intl.DateTimeFormat`).                |
| `useNumber`       | Devuelve una función de formato de número vinculada a la locale de la solicitud (`Intl.NumberFormat`).                 |
| `useCurrency`     | Devuelve una función de formato de moneda vinculada a la locale de la solicitud.                                       |
| `usePercentage`   | Devuelve una función de formato de porcentaje vinculada a la locale de la solicitud.                                   |
| `useRelativeTime` | Devuelve una función de formato de tiempo relativo vinculada a la locale de la solicitud (`Intl.RelativeTimeFormat`).  |
| `useList`         | Devuelve una función de formato de lista vinculada a la locale de la solicitud (`Intl.ListFormat`).                    |
| `useUnit`         | Devuelve una función de formato de unidad vinculada a la locale de la solicitud.                                       |
| `useCompact`      | Devuelve una función de formato compacto de número vinculada a la locale de la solicitud (ej. `1.5K`).                 |

`useIntl()` devuelve `{ intl, subscribe }`, mientras que `react-intlayer` devuelve el propio objeto Intl. Desestructúralo: `const { intl } = useIntl();`. `subscribe` llama de vuelta con un nuevo `intl` cuando la locale cambia en el navegador. Un componente de servidor se renderiza una vez por petición: lee `intl` directamente.

### Utilidades HTML (remix-intlayer/html)

Importación:

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| Exportación       | Tipo       | Descripción                                                                     |
| ----------------- | ---------- | ------------------------------------------------------------------------------- |
| `renderHTML`      | `Function` | Función de utilidad para renderizar nodos HTML fuera de la interfaz de usuario. |
| `useHTML`         | `Hook`     | Hook para obtener el contexto y configuración del proveedor HTML.               |
| `useHTMLRenderer` | `Hook`     | Hook para obtener una función de renderizado HTML preconfigurada.               |

### Utilidades Markdown (remix-intlayer/markdown)

Importación:

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| Exportación           | Tipo       | Descripción                                                           |
| --------------------- | ---------- | --------------------------------------------------------------------- |
| `compileMarkdown`     | `Function` | Compila cadenas markdown en una representación estructurada.          |
| `renderMarkdown`      | `Function` | Renderiza contenido markdown en nodos de salida.                      |
| `parseMarkdown`       | `Function` | Analiza contenido markdown sin procesar en un AST.                    |
| `useMarkdown`         | `Hook`     | Hook para acceder al contexto del proveedor markdown.                 |
| `useMarkdownRenderer` | `Hook`     | Hook para obtener una función de renderizado Markdown preconfigurada. |

### Navegación localizada

Localiza los enlaces y las redirecciones para el idioma de la petición: `/about` lleva a `/fr/about`. Consulta [Enlaces internacionalizados](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_remix_3.md).

| Exportación (`remix-intlayer/navigation`) | Descripción                                                                                                              |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `localize`                                | Envuelve una función, como `redirect` (`remix/response/redirect`), para que sus destinos sigan el idioma de la petición. |

```tsx
import { localize } from "remix-intlayer/navigation";
```

Define `"jsxImportSource": "remix-intlayer"` en `tsconfig.json` (`remix-intlayer/jsx-runtime`) para localizar el `href` de tus elementos `<a>` al renderizarse.

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| Export                  | Descripción                                                                                                                                                                             |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useFlag` / `getFlag`   | Valor de un flag de `intlayer.config.ts` para el visitante de la petición: su cookie `INTLAYER_VISITOR`, locale, ruta, país, dispositivo y los valores forzados con `?intlayer_force=`. |
| `useFlags` / `getFlags` | Valores de todos los flags, por clave, para el visitante de la petición.                                                                                                                |

El middleware `intlayer()` define el visitante de cada petición. La cookie `INTLAYER_VISITOR` solo se escribe cuando un flag o un experimento lee el id del visitante.

### Analytics (remix-intlayer/analytics)

Instala `@intlayer/analytics` y renderiza la client entry en el documento con las props leídas en el servidor:

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| Export              | Descripción                                                                                                                                                                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | Client entry que inicia el cliente de analytics en el navegador: páginas vistas, cambios de locale y exposiciones de contenido.                                              |
| `useTracker`        | Devuelve `{ track }`, para registrar un objetivo desde una client entry: `track('signup', { value: 49 })`. No hace nada en el servidor ni cuando analytics está desactivado. |

Los ajustes llegan del servidor como props, así que el navegador nunca lee la configuración. Sirve `remix-intlayer` con el servidor de assets (`allowPackages`).

### Editor visual (remix-intlayer/editor)

Instala `@intlayer/editor` y renderiza la client entry en el documento con las props leídas en el servidor:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| Export           | Descripción                                                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerEditor` | Client entry que conecta la página con el editor visual y con Intlayer Studio. No carga nada cuando la página no está en un frame. |

`getEditorProps` proviene de `remix-intlayer`. Sirve `remix-intlayer` con el servidor de assets (`allowPackages`).

### Tipos

Importación:

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| Tipo                        | Descripción                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `IntlayerState`             | Objeto de estado que contiene `locale`, `defaultLocale` y `availableLocales` almacenado en el contexto Remix. |
| `IntlayerMiddlewareOptions` | Opciones de configuración pasadas al middleware `intlayer()`.                                                 |
| `LocaleRoutingOptions`      | Opciones que personalizan los prefijos de locale, la detección y las redirecciones.                           |
| `LocaleRoutingAction`       | Unión discriminada que representa la decisión de enrutamiento: `redirect`, `rewrite` o `pass`.                |
| `LocaleRoutingRequest`      | Representación mínima de solicitud requerida por `createLocaleRouting`.                                       |
| `UseLocaleResult`           | Tipo de retorno de `useLocale()`, que contiene `locale`, `defaultLocale` y `availableLocales`.                |
