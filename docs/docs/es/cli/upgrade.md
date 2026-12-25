---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Actualizar paquetes de Intlayer
description: Aprende a usar el comando upgrade de Intlayer CLI para actualizar cada paquete de Intlayer de tu proyecto o monorepo, y migrar sus archivos de configuración y de contenido.
keywords:
  - CLI
  - Upgrade
  - Actualizar
  - Paquetes
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Eliminar los paquetes de Intlayer obsoletos. Convertir los archivos de declaración de contenido a la sintaxis `$`. Migrar los archivos de configuración a la v10. Eliminar los plugins sync convertidos en reglas de contenido. Actualizar los skills de Intlayer instalados"
  - version: 9.8.1
    date: 2026-11-13
    changes: "Instala y registra los plugins de lint / Prettier, actualiza las entradas del servidor MCP"
  - version: 9.5.8
    date: 2026-09-23
    changes: "Agregar el comando upgrade"
author: aymericzip
---

# Actualizar paquetes de Intlayer

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

El comando `upgrade` lista los paquetes de Intlayer declarados en cada `package.json` de tu proyecto, incluidos los workspaces de un monorepo, y los actualiza a la última versión publicada: integraciones de frameworks, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` y todos los demás paquetes `@intlayer/*`. Después migra tus archivos de configuración y de declaración de contenido, y pone al día las herramientas que los rodean.

> **¿Actualizas de la v9 a la v10?** Ejecuta `npx intlayer@latest upgrade`. Sin `@latest` se ejecuta tu CLI v9 instalada, que no migra ni la configuración ni los archivos de contenido. Consulta las [notas de migración a la v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/releases/v10.md#migrar-con-un-comando).

## Argumentos:

- `--project-root [projectRoot]` - Opcional. El directorio raíz del proyecto. Por defecto, el comando comienza desde el `package.json` más cercano encima del directorio de trabajo actual.
- `--dry-run` - Opcional. Lista los paquetes con su versión de destino, las claves de configuración y los archivos de contenido que hay que migrar, y los skills de Intlayer desactualizados, sin modificar ningún archivo.
- `--tag <tag>` - Opcional. El dist-tag de npm al que actualizar (por ejemplo `canary`). Por defecto es `latest`.
- `--no-eslint` - Opcional. No instala ni registra las reglas de lint de Intlayer.
- `--no-prettier` - Opcional. No instala ni registra el plugin de Prettier de Intlayer.

## Qué hace:

1. **Lista los paquetes de Intlayer** - Escanea cada `package.json` del proyecto (omitiendo `node_modules` y salidas de build) en busca de dependencias y devDependencies `intlayer`, `@intlayer/*`, `*-intlayer` e `intlayer-*`.
2. **Obtiene la versión de destino** - Lee la versión del dist-tag seleccionado (`latest` por defecto) de cada paquete desde el registro de npm.
3. **Reescribe los rangos** - Actualiza cada rango desactualizado directamente en el archivo, conservando su operador (`^`, `~` o ninguno) y la indentación del archivo. Un dist-tag (`latest`, `canary`) se sustituye por un rango con `^`: npm conserva para un tag cualquier versión ya instalada o en caché, por lo que los paquetes anteriores podrían quedarse en tu CI. Los paquetes que ya no forman parte de Intlayer, como `@intlayer/dictionaries-entry`, `@intlayer/chokidar` o `intlayer-cli`, se eliminan de `package.json`: `intlayer` ya incluye lo que aportaban.
4. **Instala una sola vez** - Ejecuta una sola instalación desde la raíz del workspace (el directorio más cercano con un lock file), usando el gestor de paquetes propietario del lock file:

| Lock file                      | Comando        |
| ------------------------------ | -------------- |
| `bun.lock` / `bun.lockb`       | `bun install`  |
| `pnpm-lock.yaml`               | `pnpm install` |
| `yarn.lock`                    | `yarn install` |
| `package-lock.json` o sin lock | `npm install`  |

Si no hay ningún lock file, se utiliza el campo `packageManager` de `package.json` (por ejemplo `"bun@1.2.0"`) antes de recurrir a npm.

Los rangos que no apuntan al registro, como `workspace:*`, `file:`, `link:`, `catalog:` o URLs de git, nunca se modifican.

5. **Archivos de configuración** - Migra el archivo `intlayer.config.*` o `.intlayerrc` del proyecto y de cada workspace a las claves actuales, como hace [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/configuration.md#migrar-la-configuracion). Cuando convierte todos los plugins `syncJSON`, `loadJSON`, `syncPO` o `loadPO` en reglas de contenido, `@intlayer/sync-json-plugin` o `@intlayer/sync-po-plugin` se elimina de `package.json` y la instalación se ejecuta de nuevo. El paquete se conserva si otro archivo del proyecto todavía lo menciona.
6. **Declaraciones de contenido** - Convierte los nodos de contenido de cada archivo `.json`, `.jsonc`, `.json5`, `.yaml` y `.yml` del proyecto (tanto declaraciones `.content.*` como fuentes de las reglas de contenido), de la forma `nodeType` de la v9 a la [sintaxis `$`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/releases/v10.md#los-nodos-de-contenido-usan-la-sintaxis-dolar): `{ "nodeType": "translation", "translation": { … } }` pasa a ser `{ "$t": { … } }`. Se conservan los comentarios y el orden de las claves. Un archivo en el que no sea posible se vuelve a generar a partir de sus datos, con una advertencia. Los objetos escritos a mano con `nodeType` en un archivo `.content.ts` o `.content.js` se listan con su archivo y su línea, sin reescribirse: reemplázalos por la función correspondiente (`t()`, `enu()`…). Los archivos que ya usan la sintaxis `$` no se modifican.
7. **Plugins de lint y Prettier** - Cuando el proyecto usa ESLint / oxlint para el lint o Prettier para el formato, instala `eslint-plugin-intlayer` / `prettier-plugin-intlayer` si faltan y los registra: `...intlayer.configs.recommended` en la flat config de ESLint, las reglas en `.oxlintrc.json` y el plugin en la config de Prettier (JSON, YAML, JavaScript o TypeScript). Si la forma de una config no se puede editar con seguridad, el comando muestra el snippet que debes pegar.
8. **Servidor MCP** - Apunta las entradas MCP stdio de Intlayer del proyecto (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) a `@intlayer/mcp@<tag>`, para que `npx` inicie el servidor actualizado en lugar de una copia en caché.
9. **Skills** - Busca los skills de Intlayer (`intlayer-usage`, `intlayer-react`…) instalados por [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md) en la carpeta de cada herramienta de IA (`.claude/skills`, `.cursor/skills`, `.agents/skills`…), workspaces incluidos. Los archivos que difieren de la versión actual, incluidas las referencias de documentación, se reescriben, por lo que se reemplazan los cambios que hayas hecho en ellos. No se añade ningún skill nuevo y tus otros skills quedan sin cambios.

## Ejemplos:

### Listar las actualizaciones disponibles sin aplicarlas:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### Actualizar a la versión canary:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## Salida de ejemplo:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## Notas:

- Ejecuta el comando desde la raíz de tu repositorio para actualizar todos los workspaces. Ejecútalo desde un workspace para actualizar únicamente ese workspace.
- Si tu propio código importa directamente un paquete obsoleto, actualiza ese import: el paquete se elimina sin revisar tus archivos fuente.
- Los paquetes cuya versión no se puede obtener (paquete privado o no publicado) se listan y se dejan sin cambios. Si no se puede obtener ninguna (sin conexión, proxy, dist-tag desconocido), el comando se detiene antes de escribir ningún archivo.
- Los skills provienen de la versión de la CLI que ejecutas. Usa `npx intlayer@latest upgrade` para obtener los más recientes.
- Si la instalación falla, los rangos actualizados se conservan en `package.json`. Ejecuta manualmente el comando de instalación de tu gestor de paquetes.
