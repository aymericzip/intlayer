---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/react-i18next: adaptador de compatibilidad para react-i18next"
description: "Conserva tu código de react-i18next y sírvelo con Intlayer: instala @intlayer/react-i18next, redirige los imports y descubre qué cambia el adaptador internamente."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migración
  - compat
slugs:
  - doc
  - compatibility
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renombrado a `reactI18next()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inicializar historial"
author: aymericzip
---

# @intlayer/react-i18next: adaptador de compatibilidad para react-i18next

Para un tutorial completo y detallado paso a paso, por favor consulta nuestra [Guía Completa de Migración de react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_react-i18next_to_intlayer.md).

- [Guía Completa de Migración de react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_react-i18next_to_intlayer.md)

Usar el adaptador de compatibilidad de Intlayer te permite migrar desde `react-i18next` sin ningún cambio en las importaciones de tu código fuente.

## Qué hacer

Para inicializar el proyecto, ejecuta:

```bash
npx intlayer init --interactive
```

Durante la inicialización, Intlayer instalará `@intlayer/react-i18next` y creará `intlayer.config.ts`. En tu empaquetador (como Vite), aplica el plugin de Intlayer:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactI18next } from "@intlayer/react-i18next/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactI18next()],
  });
```

### Astro

Con Astro, usa la integración de `astro-intlayer/compat`. Sustituye a `intlayer()` y al plugin de Vite, y tus imports de `react-i18next` quedan tal cual:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactI18next } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactI18next()],
  });
```

## Qué hace bajo el capó

El `reactI18next()` envuelve el plugin principal `vite-intlayer` e inyecta alias de resolución para `react-i18next` e `i18next`, redireccionándolos a `@intlayer/react-i18next` y `@intlayer/i18next`.

- **`useTranslation` y `withTranslation`:** reescritos sobre los hooks nativos de Intlayer, con autocompletado de TypeScript para tus claves de diccionario. Soportan namespaces (p. ej. `t('namespace:key')`) y el `fallbackNS` definido en la instancia de i18next registrada con `initReactI18next`. Las claves de los namespaces declarados en `CustomTypeOptions['fallbackNS']` de i18next también superan la comprobación de tipos. Los valores interpolados no se escapan como HTML, ya que React escapa el texto renderizado.
- **Plurales y contexto:** Maneja la pluralización basada en sufijos de i18next (`key_one`, `key_other`) usando `Intl.PluralRules` nativo y sufijos de contexto (`key_male`).
- **Componente `<Trans>`:** reimplementado para soportar la prop `components`, las formas de objeto y array, y las etiquetas numeradas `<1>...</1>` mapeadas directamente a tus nodos React, incluidas las etiquetas anidadas (`<1>a <1>b</1></1>`). Sin `defaults`, los hijos sirven como mensaje predeterminado, y como clave cuando no hay `i18nKey`. Los valores pasados en `values` se renderizan como texto: el marcado de un valor nunca se convierte en un elemento, igual que con react-i18next.
- **Instancia `i18n`:** resuelve las claves directamente desde Intlayer sin descargar archivos JSON grandes, lo que reduce significativamente el tamaño del bundle. El idioma de la instancia registrada con `initReactI18next` o pasada a `I18nextProvider` gobierna los componentes: `init({ lng })` e `i18n.changeLanguage()` cambian el locale, y el locale del provider de Intlayer (enrutamiento, almacenamiento) se mantiene sincronizado con él.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Puedo conservar `initReactI18next` e `I18nextProvider` con Intlayer?">

Sí. El idioma de la instancia registrada con `initReactI18next`, o pasada a `I18nextProvider`, controla tus componentes, e `i18n.changeLanguage()` cambia el idioma. El provider de Intlayer se mantiene sincronizado con ella. Quita la opción `resources` y sus imports de JSON: el adaptador los ignora y lee los diccionarios compilados.

</Question>

<Question title="¿Por qué mi valor traducido no se escapa como HTML con `useTranslation`?">

`useTranslation` y `<Trans>` dejan sin escapar los valores interpolados porque React ya escapa el texto que renderiza, así que escaparlos dos veces mostraría entidades como `&amp;` en pantalla. Los valores pasados a `<Trans>` mediante `values` también se renderizan como texto, así que el marcado dentro de un valor proporcionado por el usuario nunca se convierte en un elemento.

</Question>

<Question title="¿Necesito un alias de Vite personalizado para `react-i18next` e `i18next`?">

No. `reactI18next()` de `@intlayer/react-i18next/plugin` añade ambos alias y ejecuta el build de Intlayer, así que tus imports se quedan como están. TypeScript no sigue un alias del bundler: importa desde `@intlayer/react-i18next` donde quieras que las claves se comprueben contra tus diccionarios.

</Question>

</FAQ>
