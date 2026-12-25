---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Migrar de Lingui a Intlayer"
description: "Aprende cómo migrar tu aplicación desde Lingui a Intlayer usando el adaptador de compatibilidad."
keywords:
  - lingui
  - intlayer
  - migración
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inicializar historial"
author: aymericzip
---

# Migrar de Lingui a Intlayer

Al pasar de Lingui a Intlayer conservas tu flujo de trabajo con macros: las macros se mantienen y la compilación JSON de Intlayer sirve los mensajes.

## Qué hacer

Para comenzar, inicializa Intlayer en tu proyecto:

```bash
npx intlayer init --interactive
```

Esto crea tu `intlayer.config.ts`. Mantén `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` en tu build, ejecutándose _antes_ del compilador de Intlayer. Luego añade `lingui()` de `@intlayer/lingui/plugin` a tu configuración de Vite: crea los alias de `@lingui/core` y `@lingui/react` hacia `@intlayer/lingui`.

## Qué hace bajo el capó

Lingui utiliza macros (como `` t`Hello ${name}` `` y `<Trans>`) que se compilan en llamadas de runtime como `i18n._(id, values)`.

Bajo el capó:

- **Macros:** Se compilan como antes, así que tu código fuente no cambia.
- **Traducción de runtime:** El `i18n._()` con alias lee los diccionarios de Intlayer, generados a partir de tus catálogos por una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md). Usa ids de mensaje explícitos: los ids generados a partir del texto fuente no se resuelven en los catálogos.
- **Capacidades ICU:** El parser ICU de Intlayer gestiona plural, select y las demás variantes ICU, con el mismo resultado renderizado.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

Para una configuración paso a paso, lee la [guía de migración de Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_lingui_to_intlayer.md).
