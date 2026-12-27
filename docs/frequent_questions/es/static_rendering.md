---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Renderizado Estático vs Dinámico con i18n en Next.js
description: "Por qué los helpers de next-intl vuelven dinámicas las rutas i18n de Next.js y cómo mantener tus páginas localizadas con renderizado estático."
keywords:
  - estático
  - dinámico
  - renderizado
  - i18n
  - next.js
  - next-intl
  - intlayer
  - framework
  - middleware
  - configuración
slugs:
  - frequent-questions
  - static-rendering
author: aymericzip
---

# Renderizado Estático vs Dinámico con i18n en Next.js

## El problema con **next-intl**

- **¿Qué sucede?**
  Cuando usas `useTranslations`, `getTranslations` o cualquier helper de next-intl _dentro de un Componente del Servidor_ en una aplicación con rutas i18n (`/en/…`, `/fr/…`), Next.js marca toda la ruta como **dinámica**. ([Next Intl][1])

- **¿Por qué?**
  next-intl busca la configuración regional actual desde un encabezado exclusivo de la solicitud (`x-next-intl-locale`) a través de `headers()`. Debido a que `headers()` es una **API dinámica**, cualquier componente que la utilice pierde la optimización estática. ([Next Intl][1], [Next.js][2])

- **Solución oficial (boilerplate)**
  1. Exporta `generateStaticParams` con cada configuración regional soportada.
  2. Llama a `setRequestLocale(locale)` en **cada** layout/página _antes_ de llamar a `useTranslations`. ([Next Intl][1])
     Esto elimina la dependencia del encabezado, pero ahora tienes código adicional que mantener.

## Cómo **intlayer** evita el problema

**Decisiones de diseño**

1. **Solo parámetro de ruta** – La configuración regional proviene del segmento de URL `[locale]` que Next.js ya pasa a cada página.
2. **Paquetes en tiempo de compilación** – Las traducciones se importan como módulos ES regulares, por lo que se optimizan mediante tree-shaking e incrustan en el momento de la compilación.
3. **Sin APIs dinámicas** – `useIntlayer()` lee desde el contexto de React, no desde `headers()` o `cookies()`.
4. **Poca configuración extra** – Cuando tus páginas estén bajo `app/[locale]/`, añade `export { generateStaticParams } from "next-intlayer";` para que Next.js prerenderice un archivo HTML por idioma.

[1]: https://next-intl.dev/docs/routing/setup#static-rendering
[2]: https://nextjs.org/docs/app/api-reference/functions/headers
