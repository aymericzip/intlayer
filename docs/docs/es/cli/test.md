---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: Testear traducciones faltantes
description: Aprende cómo probar e identificar traducciones faltantes en tus diccionarios.
keywords:
  - Prueba
  - Traducciones faltantes
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# Probar traducciones faltantes

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

<iframe title="Tus archivos JSON de i18n, revisados y completados por la IA" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Alias:

- `npx intlayer test`

Lista las traducciones que faltan en cada locale configurada, por clave de diccionario. Termina con el código 1 cuando falta una locale requerida.

## Ejemplo de salida:

```bash
pnpm intlayer content test
Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Locales: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Locales requeridos: en
Locales faltantes: pl, tr, es
Locales requeridos faltantes: -
Total de locales faltantes: 3
Total de locales requeridos faltantes: 0
```

## Argumentos:

**Opciones de configuración:**

- **`--env`**: Especifica el entorno (por ejemplo, `development`, `production`).
- **`--env-file [envFile]`**: Proporciona un archivo de entorno personalizado para cargar variables.
- **`--base-dir`**: Especifica el directorio base para el proyecto.

  > Ejemplo: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: Deshabilita la caché.

  > Ejemplo: `npx intlayer test --no-cache`

- **`--ci`**: Ejecuta el comando en cada proyecto Intlayer del monorepo (o solo en el actual si se ejecuta desde un directorio de proyecto). Se pueden inyectar credenciales por proyecto mediante `INTLAYER_PROJECT_CREDENTIALS`, un objeto JSON que asocia cada ruta de proyecto a `{ "clientId", "clientSecret" }`.

  > Ejemplo: `npx intlayer test --ci`

**Opciones de preparación:**

- **`--build`**: Construye los diccionarios antes de probar para asegurar que el contenido esté actualizado. True forzará la construcción, false la omitirá, undefined permitirá usar la caché de la construcción.

**Opciones de registro:**

- **`--verbose`**: Activa el registro detallado para depuración. (por defecto es true usando CLI)

  > Ejemplo: `npx intlayer content test --verbose`

## Ejemplo:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
