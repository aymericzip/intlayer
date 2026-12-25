---
createdAt: 2026-09-22
updatedAt: 2026-12-24
priority: 6
title: Extensión de Chrome y Firefox, Escáner i18n y SEO
description: Inspecciona la configuración i18n de cualquier sitio web con la extensión de Chrome de Intlayer. Detecta el framework, la biblioteca i18n, los idiomas, etiquetas hreflang y SEO, y ejecuta una auditoría i18n SEO completa.
keywords:
  - Extensión de Chrome
  - Escáner i18n
  - Verificador de hreflang
  - SEO multilingüe
  - Intlayer
  - Localización
  - Herramientas de desarrollo
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "Comprobar la analítica de un sitio, conectarse a un Studio autoalojado, probar el servidor live"
  - version: 9.5.13
    date: 2026-09-30
    changes: "Añadir compatibilidad con WebMCP para agentes de IA del navegador"
  - version: 9.5.6
    date: 2026-09-22
    changes: "Historial inicial"
author: aymericzip
---

# Extensión de Chrome y Firefox: Escáner i18n y SEO

## Descripción general

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) es la extensión oficial de Chrome para **Intlayer**. Ábrela en cualquier sitio web para ver cómo maneja la internacionalización: qué framework y biblioteca i18n utiliza, qué locales expone y si sus etiquetas SEO multilingües están configuradas correctamente.

Funciona en cualquier sitio web, utilice o no Intlayer.

![Extensión de Chrome de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.png?raw=true)

[Enlace de la extensión de Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Enlace del complemento de Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Características

- **Detección de tecnologías**: identifica el framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) y la biblioteca i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Cada detección muestra las evidencias que la activaron, como una variable global, una cookie o un marcador DOM.
- **Locales**: enumera los locales encontrados en el atributo `lang`, las etiquetas hreflang y `og:locale`, el prefijo de locale en la URL y las cookies o entradas de almacenamiento de locale.
- **Etiquetas SEO i18n**: comprueba `html lang`, `html dir`, el enlace canónico, las etiquetas hreflang, `x-default`, `og:locale` y la proporción de enlaces internos localizados.
- **Navegación entre locales**: cambia la página actual a cualquiera de sus versiones localizadas con un clic, según sus etiquetas hreflang.
- **Búsqueda en el sitemap**: busca entre todas las páginas listadas en el sitemap del sitio y las abre en la pestaña actual.
- **Auditoría completa**: ejecuta la misma auditoría que el [Escáner SEO i18n](https://intlayer.org/i18n-seo-scanner) y muestra una puntuación en vivo.
- **Comprobación de la analítica**: en un sitio creado con Intlayer, comprueba que su analítica llega a tu proyecto en Studio.
- **Prueba del servidor live**: en un sitio creado con Intlayer, muestra los feature flags que envía su servidor live y cada cambio hecho en Studio en cuanto llega.
- **Herramientas para agentes de IA (WebMCP)**: permite que un agente de IA que se ejecuta en el navegador inspeccione, navegue y audite el sitio actual por ti.

## Instalación

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Instala [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) desde la Chrome Web Store y luego fíjalo en tu barra de herramientas.

La extensión funciona en Chrome y en cualquier navegador basado en Chromium compatible con extensiones de Chrome Web Store (Edge, Brave, Arc, Opera).

  </Tab>
  <Tab label="Firefox" value="firefox">

Instala [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) desde Complementos de Firefox y luego fíjalo en tu barra de herramientas.

  </Tab>
</Tabs>

## Uso

### Inspeccionar una página

1. Abre el sitio web que deseas inspeccionar.
2. Haz clic en el icono de **Intlayer i18n Scanner** en la barra de herramientas.
3. La ventana emergente muestra las secciones **Tecnologías detectadas**, **Locales** y **Etiquetas SEO i18n** para la página actual.

La detección se ejecuta localmente en tu navegador, únicamente en la pestaña actual.

### Navegar entre locales

![Navegación de la extensión de Chrome de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.png?raw=true)

La sección **Navegar** muestra las **Versiones localizadas** de la página actual, obtenidas de sus etiquetas hreflang. Haz clic en una locale para abrir esa versión en la pestaña actual.

En **Páginas del sitemap**, escribe para buscar entre las URL del sitemap del sitio y haz clic en un resultado para abrirlo.

### Ejecutar una auditoría completa

![Puntuación de auditoría de la extensión de Chrome de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.png?raw=true)

Desplázate hasta la sección **Auditoría completa** y haz clic en **Ejecutar auditoría i18n completa**. Los resultados se transmiten a medida que se completa cada verificación, agrupados en:

- **Página**: atributos `html lang` y `dir`, locale actual, etiquetas hreflang, `x-default`, enlace canónico, enlaces internos localizados, selector de idioma, iconos de bandera y contenido de locale no utilizado incluido en el bundle de JavaScript.
- **Robots.txt**: presencia y verificación de que las rutas de locale sigan siendo rastreables.
- **Sitemap**: presencia, cada locale listado, enlaces alternativos y `x-default`.
- **Dominio**: número de locales descubiertos en todo el sitio.

Cada verificación se marca como aprobada, advertencia o fallida, y la puntuación resume la salud general de SEO i18n de la página.

### Comprobar la analítica de tu sitio

1. Abre tu sitio. Cuando se detecta Intlayer, aparece una línea **Analítica** en las tecnologías detectadas.
2. Haz clic en **Iniciar sesión en Studio** si no has iniciado sesión y vuelve al panel.
3. Haz clic en **Comprobar la analítica**. Puede tardar hasta un minuto.

Intlayer busca entre tus proyectos el que tiene un `auth.applicationURL` que cubre el sitio y visita esa URL desde su servidor para ver qué clave de acceso usa. El panel muestra cuándo recibió Studio la última visita, o qué hay que corregir. Esta visita no se cuenta en tus estadísticas.

### Probar el servidor live

Haz clic en **Probar el servidor live** en la línea **Contenido live**, visible cuando se detecta Intlayer. No hace falta iniciar sesión. El panel lista los feature flags que el sitio recibe de [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md). Cambia un flag o un contenido en Studio: su nombre aparece en el panel cuando el cambio llega al sitio. Si la prueba falla, el panel indica si falta el servidor live o si su flujo de eventos está bloqueado, por ejemplo por un proxy que almacena las respuestas en búfer.

### Conectarse a un Studio autoalojado

Abre el menú de la cuenta, despliega **Instancia de Studio**, introduce los valores `STUDIO_URL` y `BACKEND_URL` de tu [instancia autoalojada](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md) y haz clic en **Conectar**. El navegador pide acceso al host de la API. La cuenta y la comprobación de la analítica usan entonces tu instancia; las auditorías completas siguen en `back.intlayer.org`.

### Uso con un agente de IA (WebMCP)

La extensión es compatible con [WebMCP](https://webmachinelearning.github.io/webmcp/), el estándar que permite a sitios web y extensiones exponer herramientas a los agentes de IA que se ejecutan en el navegador. Mientras el popup está abierto, un agente puede usar la extensión igual que tú, por ejemplo para:

- Explicar cómo gestiona la internacionalización el sitio actual y qué guía de migración de Intlayer corresponde a su biblioteca i18n.
- Navegar por el sitio: cambiar a una versión localizada de la página, o buscar y abrir una página listada en el sitemap.
- Ejecutar una auditoría completa, resumir las comprobaciones fallidas y sugerir cómo corregirlas.
- Responder preguntas sobre Intlayer a partir de su documentación.

## Privacidad y permisos

La extensión solicita permisos mínimos:

- **activeTab** y **scripting**: el detector solo se ejecuta en la pestaña que estás viendo y únicamente cuando abres la ventana emergente.
- **back.intlayer.org**: recibe la URL de la página inspeccionada con las tecnologías detectadas, la URL que se analiza al ejecutar una auditoría completa y el origen del sitio al comprobar su analítica. También lee tu sesión de Studio. Una instancia autoalojada lo sustituye para la sesión y la comprobación de la analítica.
- **mcp.intlayer.org**: solo se contacta cuando hay un agente de navegador WebMCP disponible, para cargar las herramientas de documentación de Intlayer.

No se recopila ningún historial de navegación y nada se ejecuta en segundo plano.

## Preguntas frecuentes

<FAQ>

<Question title="¿El sitio web necesita usar Intlayer?">

No. La extensión inspecciona cualquier sitio web, independientemente del framework o la biblioteca i18n que utilice.

</Question>
<Question title="¿Por qué no se detecta una tecnología?">

La detección se basa en lo que la página expone en el navegador: variables globales, cookies, metaetiquetas y marcadores DOM. Algunas compilaciones de producción eliminan estos marcadores, por lo que una biblioteca puede estar en uso sin dejar un rastro visible.

</Question>
<Question title="¿Cómo soluciono los problemas encontrados por la auditoría?">

La mayoría de las comprobaciones se corresponden con una configuración de enrutamiento o metadatos. Con Intlayer, hreflang, canónico, `x-default`, enlaces localizados, sitemap y robots.txt se generan a partir de tu [configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md). Consulta la guía de integración para tu framework, por ejemplo [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nuxt.md) o [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_tanstack.md).

- [configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_tanstack.md)

</Question>

</FAQ>

## Herramientas relacionadas

- [Extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)
- [Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)
- [Servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)
