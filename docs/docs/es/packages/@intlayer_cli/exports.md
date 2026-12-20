---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "Documentación del paquete @intlayer/cli"
description: Herramienta CLI para Intlayer, proporcionando comandos para construir y auditar diccionarios.
keywords:
  - "@intlayer/cli"
  - cli
  - tools
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "`intlayer-cli` eliminado, el CLI se distribuye en `@intlayer/cli`"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentación unificada para todas las exportaciones"
author: aymericzip
---

# Paquete @intlayer/cli

El paquete `@intlayer/cli` proporciona un conjunto de comandos para gestionar los diccionarios y la configuración de Intlayer.

## Instalación

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> Si el paquete `intlayer` ya está instalado, el CLI se instala automáticamente. Puede omitir este paso.

## Exportaciones

### Comandos CLI (Funciones)

El paquete exporta funciones que impulsan los comandos CLI, permitiéndote desencadenar operaciones de Intlayer de forma programática.

Import:

```tsx
import { build } from "@intlayer/cli";
```

| Función                   | Descripción                                                    |
| ------------------------- | -------------------------------------------------------------- |
| `build`                   | Construye los diccionarios de Intlayer.                        |
| `liveSync`                | Sincroniza los diccionarios en tiempo real.                    |
| `pull`                    | Extrae diccionarios desde una fuente remota.                   |
| `push`                    | Envía diccionarios a una fuente remota.                        |
| `testMissingTranslations` | Ejecuta pruebas en los diccionarios.                           |
| `fill`                    | Rellena los diccionarios con traducciones faltantes usando IA. |
| `reviewDoc`               | Revisa la documentación para la internacionalización.          |
| `translateDoc`            | Traduce la documentación usando IA.                            |
