---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: La mejor solución i18n para Vue en 2027 - Informe de Benchmark
description: Compara bibliotecas de internacionalización (i18n) para Vue como vue-i18n, fluent-vue, Tolgee e Intlayer. Informe de rendimiento detallado sobre el tamaño del bundle, fugas y reactividad.
keywords:
  - benchmark
  - i18n
  - intl
  - vue
  - rendimiento
  - intlayer
slugs:
  - doc
  - benchmark
  - vue
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-vue-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Actualización de los resultados del benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Actualización de los resultados del benchmark y adición de Tolgee"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Actualización de los resultados del benchmark"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Añadir comparativa de estrellas de GitHub"
  - version: 8.7.12
    date: 2026-01-06
    changes: "Inicialización del benchmark"
---

# Bibliotecas i18n para Vue - Informe de Benchmark 2027

He creado la misma aplicación Vue (10 páginas, 10 idiomas) con cada librería i18n y he medido lo que descarga el navegador.

## Tabla de Contenidos

<Toc/>

## Benchmark Interactivo

<I18nBenchmark framework="vite-vue" vertical/>

## Referencia de resultados:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Ver datos completos del benchmark](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md)
- [Ver el repositorio completo del benchmark](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Introducción

Las soluciones de internacionalización se encuentran entre las dependencias más pesadas en una aplicación Vue. El riesgo principal es enviar contenido innecesario: traducciones para otras páginas y otros idiomas en el paquete de una sola ruta.

A medida que su aplicación crece, ese problema puede aumentar rápidamente el JavaScript enviado al cliente y ralentizar la navegación.

En la práctica, para las implementaciones menos optimizadas, una página internacionalizada puede terminar siendo varias veces más pesada que la versión sin i18n.

El otro impacto es en la experiencia del desarrollador (DX): cómo se declara el contenido, los tipos, la organización de los namespaces, la carga dinámica y la reactividad cuando cambia el idioma.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## TL;DR

- **Intlayer** (v9.5.10): la librería más pequeña del informe de diciembre (5.3 KB gzip), con segmentación (scoping) y carga dinámica nativas.
- **Tolgee**: Carga dinámica eficaz sin fugas de locale en modo dinámico, pero más pesado (~2.6× Intlayer) y carece de seguridad de tipos en tiempo de compilación.
- **vue-i18n**: El estándar de la industria con un ecosistema rico, pero puede ser significativamente más pesado y difícil de optimizar para el code-splitting en aplicaciones grandes.
- **fluent-vue**: Organización innovadora de mensajes pero carece de seguridad de tipos y resulta ser una solución extremadamente pesada.

## Pruebe su aplicación

El [escáner SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito revisa estos problemas en tus propias páginas.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## El problema

Dos palancas son esenciales para limitar el costo de una aplicación multilingüe:

- Dividir el contenido por página / namespace para no cargar diccionarios completos cuando no se necesitan.
- Cargar el idioma correcto dinámicamente, solo cuando sea necesario.

Comprender las limitaciones técnicas de estos enfoques:

**Carga dinámica**

Sin carga dinámica, la mayoría de las soluciones mantienen los mensajes en memoria desde el primer renderizado, lo que añade una sobrecarga significativa para aplicaciones con muchas rutas e idiomas.

Con la carga dinámica, se acepta un compromiso: menos JS inicial, pero a veces una solicitud adicional al cambiar de idioma.

**División de contenido (Splitting)**

Las sintaxis construidas en torno a `const { t } = useI18n()` + `t('a.b.c')` son muy convenientes pero a menudo fomentan el mantenimiento de grandes objetos JSON en runtime. Ese modelo dificulta el tree-shaking a menos que la biblioteca ofrezca una estrategia real de división por página.

## Metodología

Para este benchmark, comparamos las siguientes bibliotecas:

- `Base App` (Sin biblioteca i18n)
- [`vue-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/vue-intlayer/exports.md) (v9.5.10)
- [`@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/vue-i18n.md) (v9.5.10)
- [`vue-i18n`](https://github.com/intlify/vue-i18n) (v11.4.0)
- [`fluent-vue`](https://github.com/fluent-vue/fluent-vue) (v3.8.2)
- [`@tolgee/vue`](https://github.com/tolgee/tolgee-js) (v7.2.0)

Son las versiones que evalué. El informe de diciembre midió otras más recientes.

El framework es `Vue` con una aplicación multilingüe de **10 páginas** y **10 idiomas**.

Comparamos **cuatro estrategias de carga**:

| Estrategia         | Sin namespaces (global)                     | Con namespaces (scoped)                                            |
| :----------------- | :------------------------------------------ | :----------------------------------------------------------------- |
| **Carga estática** | **Static**: Todo en memoria al inicio.      | **Scoped static**: Dividido por namespace; todo cargado al inicio. |
| **Carga dinámica** | **Dynamic**: Carga bajo demanda por idioma. | **Scoped dynamic**: Carga granular por namespace e idioma.         |

## Resumen de estrategias

- **Static**: Simple; sin latencia de red después de la carga inicial. Desventaja: gran tamaño del bundle.
- **Dynamic**: Reduce el peso inicial (lazy-loading). Ideal cuando se tienen muchos idiomas.
- **Scoped static**: Mantiene el código organizado (separación lógica) sin solicitudes de red adicionales complejas.
- **Scoped dynamic**: El mejor enfoque para el _code splitting_ y el rendimiento. Minimiza la memoria cargando solo lo que la vista actual y el idioma activo necesitan.

### Lo que medí:

Cada página se abrió en un navegador real y los tamaños están en gzip.

- **Tamaño de la biblioteca de internacionalización**: Después de la agrupación, tree-shaking y minificación, el tamaño de la biblioteca i18n es el tamaño del código de los providers + composables en un componente vacío. No incluye la carga de archivos de traducción.

- **JavaScript por página**: Para cada ruta del benchmark, cuánto script extrae el navegador para esa visita, promediado entre las páginas de la suite (y entre idiomas).

- **Fuga de otros idiomas (Leakage)**: Es el contenido de la misma página pero en otro idioma que se cargaría por error en la página auditada. Este contenido es innecesario y debe evitarse (ej. contenido de la página `/fr/about` en el paquete de la página `/en/about`).

- **Fuga de otras rutas**: La misma idea para **otras pantallas** de la aplicación: si sus textos se cargan cuando solo se abrió una página (ej. contenido de la página `/en/about` en el paquete de la página `/en/contact`). Una puntuación alta indica una división débil o paquetes demasiado amplios.

- **Tamaño promedio del paquete del componente**: Los elementos de interfaz comunes se miden **uno a la vez**, en lugar de ocultarse dentro de una cifra gigante de la aplicación. Muestra si la internacionalización infla silenciosamente los componentes cotidianos. Por ejemplo, si su componente se vuelve a renderizar, cargará todos esos datos desde la memoria. Adjuntar un JSON gigante a cualquier componente es como conectar un gran almacén de datos no utilizados que ralentizará el rendimiento de sus componentes.

- **Capacidad de respuesta al cambio de idioma**: Cambio el idioma utilizando el propio control de la aplicación y mido cuánto tiempo pasa hasta que la página ha cambiado claramente, lo que un visitante notaría.

- **Trabajo de renderizado tras un cambio de idioma**: Un seguimiento más detallado: cuánto esfuerzo le costó a la interfaz volver a dibujarse para el nuevo idioma una vez iniciado el cambio. Útil cuando el tiempo "percibido" y el costo del framework divergen.

- **Tiempo de carga inicial de la página**: Desde la navegación hasta que el navegador considera que la página está completamente cargada para los escenarios probados. Bueno para comparar arranques en frío.

- **Tiempo de hidratación (Hydration)**: Tiempo que pasa el cliente convirtiendo el HTML del servidor en una interfaz interactiva. Un guion en las tablas significa que esa implementación no proporcionó una cifra de hidratación fiable en este benchmark.

## Estrellas de GitHub

Las estrellas de GitHub son un fuerte indicador de la popularidad de un proyecto, la confianza de la comunidad y la relevancia a largo plazo. Si bien no son una medida directa de la calidad técnica, reflejan cuántos desarrolladores encuentran útil el proyecto, siguen su progreso y es probable que lo adopten.

<GithubStars repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

## Actividad de commits

Las estrellas reflejan la popularidad. Los commits reflejan el trabajo invertido en un proyecto. En el momento de escribir esto, Intlayer suma unos 8.700 commits, más que la mayoría de las bibliotecas comparadas aquí, y unas 5 veces más que `next-intl` o `next-i18next`.

<GithubCommits repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer es un monorepo, así que el total incluye cada paquete de framework, la CLI y la documentación. Lee los commits como una señal de actividad, no de calidad.

## Descargas en npm

<NpmDownloads packages="vue-i18n,fluent-vue,@tolgee/vue,vue-intlayer" period="last-6-months" />

Las descargas premian a las soluciones más antiguas, no a las mejores. Una biblioteca publicada hace años se sigue instalando en cada proyecto que la eligió entonces, en cada ejecución de CI y en cada paquete que depende de ella. La cifra mide la inercia más que una elección actual.

Los asistentes de IA amplifican el efecto. `next-intl`, `i18next` y `vue-i18n` están por todas partes en el código con el que se entrenaron, así que los sugieren por defecto, sin comparar las alternativas. Cada sugerencia suma descargas, que alimentan la siguiente sugerencia. Compara con el benchmark y no con el número de descargas.

## Resultados en detalle

### 1 - Soluciones a evitar

> No hay una solución clara a evitar en el ecosistema de Vue.

### 2 - Soluciones aceptables

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/vue@7.2.0`):

`Tolgee` aborda muchos de los problemas mencionados anteriormente, ofreciendo carga dinámica que elimina con éxito las fugas de locale (reduciendo el JS de la página a ~60.8kb; las fugas de página siguen en el 90 %). Sin embargo, no proporciona seguridad de tipos en tiempo de compilación para las claves de forma predeterminada, lo que dificulta la detección de claves faltantes. Además, la biblioteca es relativamente pesada (~13.7kb, que es aproximadamente 2.6× `vue-intlayer`).

</Tab>
<Tab label="vue-i18n" value="vue-i18n">

**(vue-i18n)** (`vue-i18n@11.4.0`):

- **vue-i18n** es sin duda la biblioteca de i18n más utilizada para Vue, tiene muchas características y un ecosistema enorme. Pero bajo el capó la solución es bastante pesada. Aunque vue-i18n integra carga diferida para los mensajes, carece de una función de segmentación (scoping). En el caso de una aplicación Vue SPA clásica no hay problema, pero para una aplicación Nuxt que utiliza @nuxt/i18n, esto lleva a incluir los mensajes de todas las páginas en una sola. Para una aplicación Nuxt grande con más de 10 páginas, puede volverse realmente problemático.

El paquete es muy pesado (~27.3 kb, aproximadamente 5.2 veces `vue-intlayer`).

</Tab>
<Tab label="fluent-vue" value="fluent-vue">

**(fluent-vue)** (`fluent-vue@3.8.2`):

- **fluent-vue** ofrece un intento de innovación a través del formato .ftl. La organización de los mensajes es excelente, más fácil de comenzar. Pero en la práctica, la falta de seguridad de tipos aumenta el riesgo de error y puede volverse rápidamente costoso de depurar. Además, esa solución carga los mensajes mediante un plugin de vite que obliga a cargar todo el contenido en todos los idiomas en cada página. Adicionalmente, es una solución extremadamente pesada (~29.5kb, aproximadamente 5.6 veces `vue-intlayer`).

</Tab>
</Tabs>

### 3 - Recomendaciones

<Tabs>

<Tab label="vue-intlayer" value="vue-intlayer">

**(Intlayer)** (`vue-intlayer@9.5.10`):

No juzgaré personalmente `vue-intlayer` por objetividad, ya que es mi propia solución.

</Tab>
</Tabs>

## Preguntas frecuentes

<FAQ>

<Question title="¿Cuál es la mejor biblioteca de i18n para Vue 3?">

`vue-i18n` es la opción más usada, con muchas funciones y un gran ecosistema, pero su biblioteca pesa unos 27,3 KB en este benchmark. `vue-intlayer` es la más ligera, con unos 5,3 KB, con contenido por componente y carga dinámica integrados. Tolgee, con unos 13,7 KB, encaja en equipos que quieren una plataforma de traducción. Ten en cuenta que soy el autor de Intlayer.

</Question>

<Question title="¿Cómo reduzco el tamaño del bundle de vue-i18n?">

Carga los mensajes por idioma con lazy loading, para que los visitantes no descarguen todos los idiomas. `vue-i18n` no delimita los mensajes por componente, así que dividirlos por página depende de ti, sobre todo en Nuxt, donde los mensajes de las páginas pueden acabar en un solo archivo. Para conservar la API de `vue-i18n` mientras pasas a diccionarios de Intlayer, usa el [adaptador `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/vue-i18n.md).

</Question>

<Question title="¿El lazy loading de traducciones en Vue elimina todo el contenido sin usar?">

No. Cargar un idioma cada vez elimina los demás idiomas, pero el archivo puede seguir conteniendo el texto de todas las páginas. En este benchmark, la carga dinámica de Tolgee elimina la fuga de idiomas y reduce el JavaScript de la página a unos 60,8 KB, pero queda un 90 % de fuga de páginas. Para eliminar ambas hay que dividir el contenido por página o componente y cargarlo por idioma.

</Question>

</FAQ>
