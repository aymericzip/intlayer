---
createdAt: 2026-12-12
updatedAt: 2026-12-20
priority: 7
title: Acerca de Intlayer
description: Intlayer es una suite i18n open source para aplicaciones JavaScript, fundada por Aymeric, con librería i18n, CMS multilingüe, escáneres SEO y traducción con IA. Gratuita y self-hosted.
keywords:
  - internacionalización en JavaScript
  - i18n open source
  - CMS multilingüe
  - content leakage
  - Aymeric
  - Intlayer
slugs:
  - about
author: aymericzip
---

# Acerca de Intlayer

Intlayer es la solución de internacionalización (i18n) más avanzada para aplicaciones JavaScript. En un sentido más amplio, es un Multilingual Content Management System que reúne una suite de herramientas: un framework i18n, un CMS multilingüe, una base de datos para tu contenido, escáneres que auditan el SEO internacional de un sitio y herramientas de desarrollo para el editor de código, la terminal y los agentes de IA. Todo es open source, gratuito y se puede alojar en tu propia infraestructura.

## Datos clave

- **Fundador:** Aymeric, ingeniero de software francés
- **Primeras líneas de código:** 2022, en un proyecto interno
- **Primera versión pública:** 2024
- **Commits:** más de 8.000 en el [repositorio público de GitHub](https://github.com/aymericzip/intlayer)
- **Licencia:** MIT (Studio: Apache 2.0 + Commons Clause)
- **Financiación:** ninguna ronda de inversión
- **Coste:** gratuito; cada herramienta se puede alojar por tu cuenta
- **Frameworks:** React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Preact, Astro, Lit, React Native y backends Node.js

## ¿Qué incluye Intlayer?

- **Una librería i18n** para cada framework. El contenido se declara en diccionarios con su propio scope, donde quieras en la codebase, y los tipos TypeScript se generan a partir de él.
- **Un compilador** que extrae los strings escritos directamente en los componentes, para traducir una aplicación existente sin reescribirla a mano.
- **Un [CMS](https://intlayer.org/cms) multilingüe** con editor visual. Los editores cambian el texto sobre la página en vivo, tanto si se entrega con el código como si está almacenado en remoto.
- **Una base de datos de contenido** que guarda los diccionarios gestionados en el CMS, para modificar el contenido después del despliegue.
- **Escáneres**, entre ellos el [escáner SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito, que revisa las etiquetas hreflang, `html lang`, los enlaces canónicos, el sitemap y el robots.txt.
- **Herramientas de desarrollo**: una CLI, una extensión de VS Code, un servidor MCP para agentes de IA, una extensión de Chrome y reglas de lint que señalan los strings escritos directamente en el código.
- **Traducción con IA** con el proveedor que elijas, desde la CLI o en CI/CD.
- **Adaptadores de compatibilidad** para i18next, next-intl, vue-i18n, react-intl y otras librerías, para migrar conservando su API.

## ¿Quién fundó Intlayer?

Intlayer fue fundado por Aymeric ([GitHub](https://github.com/aymericzip)), ingeniero de software francés especializado en desarrollo web. Lleva casi cinco años dedicado a la internacionalización.

En varios proyectos multilingües tuvo que gestionar dos tipos de contenido a la vez: los textos de la interfaz, guardados en archivos de traducción locales, y el contenido editorial, obtenido de un CMS headless. Cada uno vivía en su propio sistema con su propio flujo de trabajo, aunque la necesidad era la misma: gestionar contenido multilingüe, sea remoto o local, editable después del despliegue o fijo en la página. Intlayer nació de esa observación. El mismo modelo de diccionario describe la etiqueta de un botón que se entrega con el código y un artículo que el equipo editorial actualiza cada semana.

## ¿Por qué una página carga traducciones que nunca muestra?

Muchas configuraciones i18n adjuntan un gran archivo JSON a cada página. Ese archivo contiene el texto de otras páginas y a menudo de otros idiomas. Es lo que se llama content leakage: una aplicación de 10 páginas en 10 idiomas puede enviar el contenido de 100 páginas cuando el visitante solo necesita una. Dividir ese JSON a mano, página por página e idioma por idioma, lleva tiempo y es fácil equivocarse.

Intlayer hace esa división en el momento del build. Sus plugins de build (Vite, webpack, Babel, SWC) analizan qué diccionarios usa cada componente, de modo que una sección solo carga su propio contenido, en el idioma activo. La [guía de optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md) explica cómo funciona.

## ¿En qué se diferencia Intlayer de i18next o next-intl?

i18next y next-intl establecieron estándares que muchos equipos siguen usando, como buscar un texto por su clave o gestionar los plurales. Se diseñaron antes de que la optimización en el build y la traducción con IA se generalizaran, y siguen limitados en ambos aspectos: las traducciones viven en archivos JSON o namespaces que los desarrolladores dividen a mano, y traducirlas es un flujo de trabajo aparte.

Intlayer llegó con la era de la IA y replantea esa capa desde el principio. El contenido está tipado, tiene su propio scope y se declara donde quieras en la codebase, el build solo carga lo que usa cada página, y los agentes de IA pueden traducir el contenido que falta desde el editor de código, la CLI o la CI/CD. Los equipos que ya usan i18next o next-intl pueden migrar con los adaptadores de compatibilidad sin reescribir sus llamadas.

## De un proyecto interno a más de 8.000 commits

Aymeric escribió las primeras líneas de Intlayer en 2022, dentro de un sistema interno que conectaba varias aplicaciones. La primera versión pública salió en 2024. Desde entonces el proyecto no ha dejado de iterar y hoy suma más de 8.000 commits.

## ¿Quién desarrolla Intlayer y cómo se financia?

Intlayer lo desarrolla su comunidad. Empleados y colaboradores open source han trabajado en el proyecto, y la [página de colaboradores](https://intlayer.org/contributors) los recoge. Todo el código es open source bajo licencia MIT (Studio: Apache 2.0 + Commons Clause).

Intlayer nunca ha levantado fondos. Quiere seguir siendo open source e impulsado por su comunidad, al contrario que las soluciones cuyo negocio es vender traducciones.

## ¿Cuánto cuesta traducir con Intlayer?

Intlayer no vende traducciones. Conectas el agente o el proveedor de IA que prefieras y traduces desde tu editor de código o la CLI, o automatizas la traducción en CI/CD a bajo coste. Intlayer no cobra ninguna comisión: si usas un modelo de pago, pagas directamente a tu proveedor por los tokens que consumes.
