---
createdAt: 2024-08-11
updatedAt: 2026-12-21
priority: 5
title: "intlayer configuration: obtener y subir la config"
description: "Usa la CLI de Intlayer para mostrar tu configuración resuelta y subirla a Intlayer Studio, para que el panel y tu proyecto estén sincronizados."
keywords:
  - Configuración
  - Config
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Documentar `system.dir`, que reemplaza las carpetas de `system`"
  - version: 10.0.0
    date: 2026-12-20
    changes: "Convertir `codeDir` y `excludedPath` en `code` y `exclude` de las reglas de contenido en `configuration migrate`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Convertir `content`, `compiler`, `dictionary.fill` y los plugins sync en reglas de contenido en `configuration migrate`, y añadir `configuration explain`"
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

El comando `configuration push` sube tu configuración a Studio y editor de Intlayer. Este paso es necesario para habilitar el uso de diccionarios remotos en el Editor Visual de Intlayer.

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

Al enviar la configuración, tu proyecto queda completamente integrado con Intlayer Studio, permitiendo una gestión fluida de diccionarios entre equipos.

## Migrar la Configuración

El comando `configuration migrate` mueve las claves v9 de tu archivo de configuración a su lugar en v10. Edita el archivo en su sitio y conserva cada valor tal como está escrito, incluidas las referencias a `process.env` y los comentarios. Lee archivos TypeScript, JavaScript y JSON (`.json`, `.jsonc`, `.json5`, `.intlayerrc`), y migra también los de los workspaces del proyecto.

Desde la v9, ejecuta en su lugar `npx intlayer@latest upgrade`: actualiza los paquetes y después ejecuta esta migración.

- La migración renombra `cms` a `studio` y `liveSync` a `liveContent`. Si existen ambas secciones, las deja como están para que las fusiones a mano.
- `build.outputFormat` pasa a `system`. `codeDir` y `excludedPath`, en `content`, `build` o `system`, pasan a ser `code` y `exclude` de las reglas de contenido: solo los directorios de código fuera del proyecto se convierten en reglas, los demás se descartan porque el proyecto siempre se lee.
- Las carpetas de `system` (`dictionariesDir`, `mainDir`, `cacheDir`…) se convierten en `system.dir` cuando comparten un mismo padre, y se eliminan cuando conservan su valor por defecto.
- Las claves de `editor` pasan a `auth`, `studio` y `liveContent`.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` y `dictionary.fill` se convierten en [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md). `watch` y `formatCommand` pasan a `build`.
- Los plugins `syncJSON`, `syncPO`, `loadJSON` y `loadPO` se convierten en reglas de contenido, se eliminan sus imports y se listan los paquetes que hay que desinstalar. `format: 'icu'` pasa a ser `next-intl`, `react-intl` o `lingui` cuando solo uno de ellos está instalado.
- Lo que no se puede convertir, como un `contentDir` calculado en runtime, se deja en su sitio y se indica el motivo.

Una configuración sin `content` no recibe ninguno: todos los archivos `.content.*` se leen por defecto. Volver a ejecutar el comando no cambia nada.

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

- **`--file`**: Archivo de configuración que se va a migrar, relativo al directorio base, por ejemplo un preset (por defecto: el archivo de configuración del proyecto y los de sus workspaces).
- **`--dry-run`**: Lista los cambios sin escribir el archivo.
- **`--base-dir`**: Especifica el directorio base para el proyecto.

## Explicar un Archivo

El comando `configuration explain` muestra qué [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) se aplica a un componente o a un archivo de contenido, las reglas descartadas y por qué, y adónde va su contenido. Las reglas se eligen por precisión, no por orden: úsalo cuando dos reglas se solapen.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (menos precisa)
  - regla de respaldo: **/* (la regla de respaldo se aplica la última)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

Para un archivo de mensajes, muestra su regla, su sintaxis de mensajes y si cada clave de primer nivel es un diccionario.

## Argumentos:

- **`<file>`**: Componente o archivo de contenido, relativo al directorio base.
- **`--base-dir`**: Especifica el directorio base para el proyecto.
