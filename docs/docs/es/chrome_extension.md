---
createdAt: 2026-09-22
updatedAt: 2026-12-27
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
    changes: "Probar las funciones de Intlayer de un sitio (analítica, contenido live, feature flags, tests A/B, base de datos), cambiar sus feature flags, conectarse a un Studio autoalojado"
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

![Extensión de Chrome de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[Enlace de la extensión de Chrome](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Enlace del complemento de Firefox](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Características

- **Detección de tecnologías**: identifica el framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) y la biblioteca i18n (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Cada detección muestra las evidencias que la activaron, como una variable global, una cookie o un marcador DOM.
- **Locales**: enumera los locales encontrados en el atributo `lang`, las etiquetas hreflang y `og:locale`, el prefijo de locale en la URL y las cookies o entradas de almacenamiento de locale.
- **Etiquetas SEO i18n**: comprueba `html lang`, `html dir`, el enlace canónico, las etiquetas hreflang, `x-default`, `og:locale` y la proporción de enlaces internos localizados.
- **Navegación entre locales**: cambia la página actual a cualquiera de sus versiones localizadas con un clic, según sus etiquetas hreflang.
- **Búsqueda en el sitemap**: busca entre todas las páginas listadas en el sitemap del sitio y las abre en la pestaña actual.
- **Auditoría completa**: ejecuta la misma auditoría que el [Escáner SEO i18n](https://intlayer.org/i18n-seo-scanner) y muestra una puntuación en vivo.
- **Funciones de Intlayer**: en tu sitio creado con Intlayer, prueba su analítica y su contenido live, cambia sus feature flags, previsualiza sus tests A/B y lista sus tablas de base de datos.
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

![Navegación de la extensión de Chrome de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

La sección **Navegar** muestra las **Versiones localizadas** de la página actual, obtenidas de sus etiquetas hreflang. Haz clic en una locale para abrir esa versión en la pestaña actual.

En **Páginas del sitemap**, escribe para buscar entre las URL del sitemap del sitio y haz clic en un resultado para abrirlo.

### Ejecutar una auditoría completa

![Puntuación de auditoría de la extensión de Chrome de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

Desplázate hasta la sección **Auditoría completa** y haz clic en **Ejecutar auditoría i18n completa**. Los resultados se transmiten a medida que se completa cada verificación, agrupados en:

- **Página**: atributos `html lang` y `dir`, locale actual, etiquetas hreflang, `x-default`, enlace canónico, enlaces internos localizados, selector de idioma, iconos de bandera y contenido de locale no utilizado incluido en el bundle de JavaScript.
- **Robots.txt**: presencia y verificación de que las rutas de locale sigan siendo rastreables.
- **Sitemap**: presencia, cada locale listado, enlaces alternativos y `x-default`.
- **Dominio**: número de locales descubiertos en todo el sitio.

Cada verificación se marca como aprobada, advertencia o fallida, y la puntuación resume la salud general de SEO i18n de la página.

### Probar las funciones de Intlayer de tu sitio

Cuando se detecta Intlayer en la página, aparece una sección **Funciones de Intlayer** bajo las tecnologías detectadas.

1. Haz clic en **Probar las funciones de Intlayer** y después en **Iniciar sesión en Studio** si no has iniciado sesión. Para un Studio autoalojado, [configura antes su dirección](#conectarse-a-un-studio-autoalojado).
2. Vuelve al panel. Busca tus proyectos cuyo `auth.applicationURL` cubre el sitio y lista las funciones que usa su configuración.
3. Elige el proyecto y el entorno si tienes varios y prueba cada función.

**Mostrar las funciones sin usar** lista las demás, con un enlace a su documentación. Si ahí aparece una función que usas, ejecuta `npx intlayer config push` de nuevo: la extensión lee la configuración guardada en Studio.

#### Analítica

Haz clic en **Comprobar la analítica**. El servidor de Intlayer visita tu `auth.applicationURL` para ver si el SDK está presente y qué clave de acceso usa. La comprobación puede tardar hasta un minuto y la visita no se cuenta en tus estadísticas. El panel muestra cuándo recibió Studio la última visita, o qué hay que corregir. Consulta [Analítica](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md#comprobar-que-funciona).

#### Contenido en vivo

Haz clic en **Probar el servidor live**. Studio envía una prueba a tu servidor [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md) y el panel muestra si funciona cada enlace: de Studio a `intlayer live`, entre `intlayer live` y tu servidor web, y de ahí a la página. Funciona en modo proxy y en su propio puerto.

Después el panel lista los feature flags que recibe el sitio. Cambia un flag o un contenido en Studio: su nombre aparece cuando el cambio llega al sitio.

#### Feature flags

Haz clic en **Probar** para listar los [flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/feature_flags.md) del entorno y cambia su valor como en Studio. Un cambio se aplica a todos los visitantes del entorno y pide confirmación en producción. Un flag con reglas muestra cuántas se aplican antes de su valor. Tu rol en el proyecto debe permitir escribir flags; si no, la lista es de solo lectura.

#### Pruebas A/B

Haz clic en **Probar** para listar los [experimentos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md) y sus variantes, y haz clic en una variante para verla en la pestaña actual. Solo cambia esta pestaña y estas visitas no cuentan en los resultados. **Detener la vista previa** vuelve a la variante que se te asignó.

#### Base de datos

Haz clic en **Probar** para listar las tablas de [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_database.md), con su número de registros y si los visitantes pueden leerlas.

### Conectarse a un Studio autoalojado

Abre el menú de la cuenta, despliega **Instancia de Studio**, introduce los valores `STUDIO_URL` y `BACKEND_URL` de tu [instancia autoalojada](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md) y haz clic en **Conectar**. El navegador pide acceso al host de la API. La cuenta y las funciones de Intlayer usan entonces tu instancia; las auditorías completas siguen en `back.intlayer.org`.

### Uso con un agente de IA (WebMCP)

La extensión es compatible con [WebMCP](https://webmachinelearning.github.io/webmcp/), el estándar que permite a sitios web y extensiones exponer herramientas a los agentes de IA que se ejecutan en el navegador. Mientras el popup está abierto, un agente puede usar la extensión igual que tú, por ejemplo para:

- Explicar cómo gestiona la internacionalización el sitio actual y qué guía de migración de Intlayer corresponde a su biblioteca i18n.
- Navegar por el sitio: cambiar a una versión localizada de la página, o buscar y abrir una página listada en el sitemap.
- Ejecutar una auditoría completa, resumir las comprobaciones fallidas y sugerir cómo corregirlas.
- Responder preguntas sobre Intlayer a partir de su documentación.

## Privacidad y permisos

La extensión solicita permisos mínimos:

- **activeTab** y **scripting**: el detector solo se ejecuta en la pestaña que estás viendo y únicamente cuando abres la ventana emergente.
- **back.intlayer.org**: recibe la URL de la página inspeccionada con las tecnologías detectadas, la URL que se analiza al ejecutar una auditoría completa y el origen del sitio al probar sus funciones de Intlayer. También lee tu sesión de Studio y cambia un feature flag cuando lo pides. Una instancia autoalojada lo sustituye para la sesión y las funciones de Intlayer.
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
