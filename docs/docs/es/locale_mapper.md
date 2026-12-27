---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper: localeMap, localeFlatMap, localeRecord"
description: "Transforma los datos de locale con localeMap, localeFlatMap y localeRecord para generar rutas, parámetros estáticos y objetos por locale."
keywords:
  - Mapeador de Locales
  - Comenzar
  - Intlayer
  - Aplicación
  - Paquetes
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "Añadida documentación del mapeador de locales"
author: aymericzip
---

# Mapeador de Locales

El Mapeador de Locales genera datos para cada uno de tus locales con tres funciones: `localeMap`, `localeFlatMap` y `localeRecord`.

## Cómo Funciona el Mapeador de Locales

El Mapeador de Locales opera sobre un objeto `LocaleData` que contiene toda la información necesaria sobre un locale:

```typescript
type LocaleData = {
  locale: LocalesValues; // Código del locale actual (por ejemplo, 'en', 'fr')
  defaultLocale: LocalesValues; // Código del locale por defecto
  isDefault: boolean; // Indica si este es el locale por defecto
  locales: LocalesValues[]; // Array de todos los locales disponibles
  urlPrefix: string; // Prefijo de URL para este locale (por ejemplo, '/fr' o '')
};
```

Las funciones del mapeador generan automáticamente estos datos para cada locale en tu configuración, teniendo en cuenta:

- La lista de locales configurados
- La configuración del locale por defecto
- Si el locale por defecto debe tener prefijo en las URLs

## Funciones Principales

### `localeMap`

Transforma cada locale en un único objeto usando una función mapeadora.

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Ejemplo: Creando objetos de rutas**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// Resultado:
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

Similar a `localeMap`, pero la función mapper devuelve un arreglo de objetos que se aplanan en un solo arreglo.

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Ejemplo: Creando múltiples rutas por cada locale**

```typescript
import { localeFlatMap } from "intlayer";

const routes = localeFlatMap((localizedData) => [
  {
    path: localizedData.urlPrefix,
    name: localizedData.locale,
    isDefault: localizedData.isDefault,
  },
  {
    path: `${localizedData.urlPrefix}/about`,
    name: `${localizedData.locale}-about`,
    isDefault: localizedData.isDefault,
  },
]);

// Resultado:
// [
//   { path: '', name: 'en', isDefault: true },
//   { path: '/about', name: 'en-about', isDefault: true },
//   { path: '/fr', name: 'fr', isDefault: false },
//   { path: '/fr/about', name: 'fr-about', isDefault: false },
//   { path: '/es', name: 'es', isDefault: false },
//   { path: '/es/about', name: 'es-about', isDefault: false }
// ]
```

### `localeRecord`

Crea un objeto tipo registro donde cada locale es una clave que mapea a un valor transformado por la función mapper.

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**Ejemplo: Cargando archivos de traducción**

```typescript
import { localeRecord } from "intlayer";

const translations = localeRecord(({ locale }) =>
  require(`./translations/${locale}.json`)
);

/// Resultado:
// {
//   en: { welcome: 'Welcome', hello: 'Hello' },
//   fr: { welcome: 'Bienvenue', hello: 'Bonjour' },
//   es: { welcome: 'Bienvenido', hello: 'Hola' }
// }
```

## Configuración del Locale Mapper

El Locale Mapper utiliza automáticamente la configuración de Intlayer, pero puedes sobrescribir los valores predeterminados pasando parámetros:

### Usando la Configuración Predeterminada

```typescript
import { localeMap } from "intlayer";

// Usa la configuración de intlayer.config.ts
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### Sobrescribiendo la Configuración

```typescript
import { localeMap } from "intlayer";

// Sobrescribe locales y locale predeterminado
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  ["en", "fr", "de"], // Locales personalizadas
  "en", // Locale predeterminada personalizada
  "prefix-all" // Modo de enrutamiento: prefijar todos los locales, incluido el predeterminado
);
```

## Ejemplos de Uso Avanzado

### Creación de Menús de Navegación

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(),
  href: data.urlPrefix || "/",
  isActive: data.isDefault,
  flag: `/flags/${data.locale}.svg`,
}));
```

### Generación de Datos para Sitemap

```typescript
import { localeFlatMap } from "intlayer";

const sitemapUrls = localeFlatMap((data) => [
  {
    url: `${data.urlPrefix}/`,
    lastmod: new Date().toISOString(),
    changefreq: "daily",
    priority: data.isDefault ? 1.0 : 0.8,
  },
  {
    url: `${data.urlPrefix}/about`,
    lastmod: new Date().toISOString(),
    changefreq: "monthly",
    priority: data.isDefault ? 0.8 : 0.6,
  },
]);
```

### Carga Dinámica de Traducciones

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`),
  validation: import(`./locales/${locale}/validation.json`),
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale) ? "rtl" : "ltr",
  },
}));
```

## Integración de Configuración

El Mapeador de Locales lee tu configuración de Intlayer:

- **Locales**: Utiliza automáticamente `configuration.internationalization.locales`
- **Locale Predeterminada**: Usa `configuration.internationalization.defaultLocale`
- **Prefijo en URL**: Respeta `configuration.routing.mode`

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo genero los static params de cada idioma en el App Router de Next.js?">

Reexporta la función ya preparada de `next-intlayer` en tu layout o página `[locale]`:

```ts
export { generateStaticParams } from "next-intlayer";
```

Devuelve un objeto `{ locale }` por cada idioma configurado. Usa `localeMap(({ locale }) => ({ locale }))` de `intlayer` cuando necesites filtrar la lista o combinarla con otros parámetros de ruta.

</Question>

<Question title="¿Cómo listo todos los idiomas de mi aplicación con sus nombres nativos?">

Combina `localeMap` con `getLocaleName`, que devuelve el nombre de un idioma escrito en ese mismo idioma cuando le pasas un solo argumento:

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="¿Debo usar localeFlatMap o generateSitemap para un sitemap multilingüe?">

Usa `generateSitemap` de `intlayer` para un sitemap XML. Recibe tus rutas canónicas y un `siteUrl`, y escribe las alternativas `hreflang` y la entrada `x-default`, siguiendo tu modo de enrutamiento, tus reescrituras y tus dominios. `localeFlatMap` encaja en estructuras personalizadas, como una tabla de rutas o un objeto de sitemap en el formato propio de tu framework. Consulta la [guía de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md).

</Question>

<Question title="¿Por qué urlPrefix está vacío para mi idioma por defecto?">

El modo de enrutamiento por defecto, `prefix-no-default`, sirve el idioma por defecto sin prefijo, así que su `urlPrefix` es `''`. Pon `routing.mode` en `prefix-all`, o pásalo como cuarto argumento de la función mapper, para obtener `/en`. En los modos `no-prefix` y `search-params`, `urlPrefix` está vacío para todos los idiomas.

</Question>

</FAQ>
