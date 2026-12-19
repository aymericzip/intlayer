---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration: obtener y subir la config"
description: "Usa la CLI de Intlayer para mostrar tu configuración resuelta y subirla al CMS de Intlayer, para que el panel y tu proyecto estén sincronizados."
keywords:
  - Configuración
  - Config
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Añade el comando `configuration migrate`"
author: aymericzip
---

# Gestionar Configuración

## Obtener Configuración

El comando `configuration get` recupera la configuración actual de Intlayer, particularmente los ajustes de localización. Esto es útil para verificar tu configuración.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## Alias:

- `npx intlayer config get`
- `npx intlayer conf get`

## Argumentos:

- **`--env`**: Especifica el entorno (por ejemplo, `development`, `production`).
- **`--env-file`**: Proporciona un archivo de entorno personalizado para cargar variables desde él.
- **`--base-dir`**: Especifica el directorio base para el proyecto.
- **`--verbose`**: Habilita el registro detallado para depuración. (por defecto en true usando CLI)
- **`--no-cache`**: Desactiva la caché.
- **`--ci`**: Ejecuta el comando en cada proyecto Intlayer del monorepo (o solo en el actual si se ejecuta desde un directorio de proyecto). Se pueden inyectar credenciales por proyecto mediante `INTLAYER_PROJECT_CREDENTIALS`, un objeto JSON que asocia cada ruta de proyecto a `{ "clientId", "clientSecret" }`.

## Enviar Configuración

El comando `configuration push` sube tu configuración al CMS y editor de Intlayer. Este paso es necesario para habilitar el uso de diccionarios remotos en el Editor Visual de Intlayer.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## Alias:

- `npx intlayer config push`
- `npx intlayer conf push`

## Argumentos:

- **`--env`**: Especifica el entorno (por ejemplo, `development`, `production`).
- **`--env-file`**: Proporciona un archivo de entorno personalizado para cargar variables.
- **`--base-dir`**: Especifica el directorio base para el proyecto.
- **`--verbose`**: Habilita el registro detallado para depuración. (por defecto en true usando CLI)
- **`--no-cache`**: Desactiva la caché.
- **`--ci`**: Ejecuta el comando en cada proyecto Intlayer del monorepo (o solo en el actual si se ejecuta desde un directorio de proyecto). Se pueden inyectar credenciales por proyecto mediante `INTLAYER_PROJECT_CREDENTIALS`, un objeto JSON que asocia cada ruta de proyecto a `{ "clientId", "clientSecret" }`.

Al enviar la configuración, tu proyecto queda completamente integrado con el CMS de Intlayer, permitiendo una gestión fluida de diccionarios entre equipos.

## Migrar la Configuración

El comando `configuration migrate` mueve las claves de la v9 de tu archivo de configuración a su lugar en la v10: `editor` a `auth`, `cms` y `liveSync`. Modifica el archivo en su sitio y conserva cada valor tal como está escrito, incluidas las referencias a `process.env`. `npx intlayer upgrade` lo ejecuta por ti.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## Alias:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Argumentos:

- **`--file`**: Archivo de configuración que migrar, relativo al directorio base, como un preset (por defecto: `intlayer.config.*`).
- **`--dry-run`**: Lista las claves que se moverán sin escribir el archivo.
- **`--base-dir`**: Especifica el directorio base para el proyecto.
