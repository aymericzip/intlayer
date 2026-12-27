---
createdAt: 2026-11-23
updatedAt: 2026-12-26
priority: 7
title: "Migrar a Intlayer desde i18next, next-intl, react-intl, Lingui, vue-i18n y más"
description: "Migra una aplicación existente a Intlayer sin reescribir las llamadas de traducción. Los compat adapters mantienen la API de i18next, react-i18next, next-intl, react-intl, Lingui, vue-i18n, svelte-i18n y ngx-translate."
keywords:
  - migration
  - compat adapter
  - i18next
  - next-intl
  - react-intl
  - lingui
  - vue-i18n
  - ngx-translate
  - intlayer
  - i18n
slugs:
  - doc
  - migration
history:
  - version: 9.11.0
    date: 2026-12-09
    changes: "Descripción de lo que configura `intlayer init`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrar a Intlayer desde tu librería i18n actual

Intlayer ofrece **compat adapters**: packages que exponen la **misma API** que tu librería i18n actual, pero sirven los mensajes desde los diccionarios de Intlayer.

## Cómo funciona

1. **Mantén tu código.** Tus llamadas `useTranslation`, `useTranslations`, `useIntl`, `useLingui`, `$_` o `| translate` se quedan como están.
2. **Mantén tus archivos de mensajes.** El [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md) (o el [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md)) lee tus archivos existentes y vuelve a escribir las traducciones en ellos.
3. **Cambia el plugin del bundler.** Cada adapter incluye un plugin que hace el build de tus diccionarios y redirige los imports de la librería original hacia el adapter. No hace falta cambiar ningún import.

Obtienes claves tipadas, carga de diccionarios por página, traducción con IA mediante la [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md), el [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md) y [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md). Después puedes pasar a archivos `.content.ts` nativos, un componente a la vez.

> Para entender de dónde vienen estas librerías, lee [la historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md).

## Compat adapters disponibles

| Librería                                                 | Framework  | Adapter                   | Guía de migración                                                                                                                       |
| -------------------------------------------------------- | ---------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [i18next](https://www.i18next.com)                       | JavaScript | `@intlayer/i18next`       | [Migrar desde i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_i18next_to_intlayer.md)             |
| [react-i18next](https://react.i18next.com)               | React      | `@intlayer/react-i18next` | [Migrar desde react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_react-i18next_to_intlayer.md) |
| [next-i18next](https://github.com/i18next/next-i18next)  | Next.js    | `@intlayer/next-i18next`  | [Migrar desde next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-i18next_to_intlayer.md)   |
| [next-intl](https://next-intl.dev)                       | Next.js    | `@intlayer/next-intl`     | [Migrar desde next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-intl_to_intlayer.md)         |
| [react-intl](https://formatjs.github.io/docs/react-intl) | React      | `@intlayer/react-intl`    | [Migrar desde react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_react-intl_to_intlayer.md)       |
| [Lingui](https://lingui.dev)                             | React      | `@intlayer/lingui`        | [Migrar desde Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_lingui_to_intlayer.md)               |
| [vue-i18n](https://vue-i18n.intlify.dev)                 | Vue        | `@intlayer/vue-i18n`      | [Migrar desde vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_vue-i18n_to_intlayer.md)           |
| [@nuxtjs/i18n](https://i18n.nuxtjs.org)                  | Nuxt       | `@intlayer/nuxtjs-i18n`   | [Migrar desde @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_nuxtjs_i18n_to_intlayer.md)    |
| [svelte-i18n](https://github.com/kaisermann/svelte-i18n) | Svelte     | `@intlayer/svelte-i18n`   | [Migrar desde svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_svelte-i18n_to_intlayer.md)     |
| [ngx-translate](https://ngx-translate.org)               | Angular    | `@intlayer/ngx-translate` | [Migrar desde ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_ngx-translate_to_intlayer.md) |

## Inicio rápido

Sea cual sea tu librería, el primer paso es el mismo. `intlayer init` detecta tu librería de i18n actual, instala el adapter y el plugin de sincronización correspondientes, crea `intlayer.config.ts` apuntando a tus archivos de mensajes existentes y añade el plugin del adapter a la configuración de tu bundler. Tus componentes, rutas y providers se quedan como están:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

> Los agentes de IA y los jobs de CI no pueden responder a los prompts: ejecuta `npx intlayer init` sin `--interactive`.

Después sigue la guía de migración de tu librería indicada arriba para revisar el resultado.

- [Referencia del comando `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Puedo deshacer una migración a Intlayer y volver a mi biblioteca de i18n anterior?">

Sí, siempre que tu código y tus archivos de mensajes sigan en su forma original. El adaptador cambia los imports en tiempo de build, y las reglas de contenido escriben los mensajes en la sintaxis de tu biblioteca. Quita el plugin del adaptador, devuelve la biblioteca de `devDependencies` a `dependencies` y vuelve a hacer el build. Los imports que hayas renombrado y el contenido movido a archivos `.content.ts` hay que revertirlos a mano.

</Question>

<Question title="¿Puedo migrar a Intlayer si mis traducciones están en archivos TypeScript o JavaScript?">

Sí, con una limitación. Una regla de contenido lee archivos de mensajes JSON y PO, pero no `.ts` ni `.js`. Usa el [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md) para leerlos. Nunca escribe en ellos, así que AI fill no puede guardar las traducciones en tus archivos fuente. Conviértelos a JSON si quieres un flujo en ambas direcciones.

</Question>

<Question title="¿Cómo compruebo que no se ha perdido ninguna traducción tras una migración de i18n?">

Ejecuta `npx intlayer test`. Informa del contenido que falta en cualquiera de los idiomas declarados en `intlayer.config.ts`, así que enumera antes todos los idiomas que incluía tu configuración anterior. Compara los idiomas entre sí, así que abre también tus páginas principales para detectar una clave que un componente pide pero ningún archivo declara. Consulta el [comando `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/test.md).

</Question>

</FAQ>

## ¿Empiezas desde cero?

Si tu aplicación todavía no tiene librería i18n, sáltate los adapters y empieza con la API nativa:

- [Intlayer con Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)
- [Intlayer con Vite y React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+react.md)
- [Intlayer con Vite y Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+vue.md)
- [Intlayer con Vite y Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+svelte.md)
- [Intlayer con Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_angular_21.md)
