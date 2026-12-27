---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: La mejor solución i18n para Svelte en 2027 - Informe de Benchmark
description: Compara bibliotecas de internacionalización (i18n) para Svelte como svelte-i18n, Paraglide, Tolgee e Intlayer. Informe de rendimiento detallado sobre el tamaño del bundle, fugas y reactividad.
keywords:
  - benchmark
  - i18n
  - intl
  - svelte
  - rendimiento
  - intlayer
slugs:
  - doc
  - benchmark
  - svelte
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-svelte-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Actualización de los resultados del benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Update benchmark results"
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

# Bibliotecas i18n para Svelte - Informe de Benchmark 2027

He creado la misma aplicación Svelte (10 páginas, 10 idiomas) con cada librería i18n y he medido lo que descarga el navegador.

## Tabla de Contenidos

<Toc/>

## Benchmark Interactivo

<I18nBenchmark framework="vite-svelte" vertical/>

## Referencia de resultados:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_svelte.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Ver datos completos del benchmark](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_svelte.md)
- [Ver el repositorio completo del benchmark](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Introducción

Las soluciones de internacionalización se encuentran entre las dependencias más pesadas en una aplicación Svelte. El riesgo principal es enviar contenido innecesario: traducciones para otras páginas y otros idiomas en el paquete de una sola ruta.

A medida que su aplicación crece, ese problema puede aumentar rápidamente el JavaScript enviado al cliente y ralentizar la navegación.

En la práctica, para las implementaciones menos optimizadas, una página internacionalizada puede terminar siendo varias veces más pesada que la versión sin i18n.

El otro impacto es en la experiencia del desarrollador (DX): cómo se declara el contenido, los tipos, la organización de los namespaces, la carga dinámica y la reactividad cuando cambia el idioma.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## TL;DR

- **Intlayer**: La opción más eficiente en cuanto a rendimiento (v9.5.10), con las páginas más ligeras: 42.7 KB con carga dinámica.
- **Paraglide**: Candidato fuerte para el tree-shaking pero tiene una experiencia de desarrollador más compleja y sobrecarga de reactividad.
- **Tolgee**: Plataforma de traducción completa con edición in-context, pero bastante pesada (~13.0kb, aproximadamente 3.4× Intlayer), y en configuraciones estáticas presenta fugas considerables entre páginas (90% de fuga de página).
- **svelte-i18n**: Completo y estándar para Svelte, pero conlleva un peso de paquete mucho mayor (~4.4 veces Intlayer).

![JavaScript descargado por página con 4 bibliotecas i18n para Svelte, en estático y en scoped dynamic: de 42.7 KB con svelte-intlayer a 106.3 KB con svelte-i18n, frente a 31.5 KB sin i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_svelte.svg?raw=true)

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

Las sintaxis construidas en torno a `t('a.b.c')` son muy convenientes pero a menudo fomentan el mantenimiento de grandes objetos JSON en runtime. Ese modelo dificulta el tree-shaking a menos que la biblioteca ofrezca una estrategia real de división por página.

## Metodología

Para este benchmark, comparamos las siguientes bibliotecas:

- `Base App` (Sin biblioteca i18n)
- [`svelte-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/svelte-intlayer/exports.md) (v9.5.10)
- [`svelte-i18n`](https://github.com/kaisermann/svelte-i18n) (v4.0.1)
- [`@tolgee/svelte`](https://github.com/tolgee/tolgee-js) (v7.2.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.25.1)

Son las versiones que evalué. El informe de diciembre midió otras más recientes. Los tamaños que siguen proceden de ese informe.

El framework es `Svelte` con una aplicación multilingüe de **10 páginas** y **10 idiomas**.

Comparamos **quatro estrategias de carga**:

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

- **Tamaño de la biblioteca de internacionalización**: Después del bundling, tree-shaking y minificación, el tamaño de la biblioteca i18n es el tamaño del código de providers + stores en un componente vacío. No incluye la carga de archivos de traducción.

- **JavaScript por página**: Para cada ruta de benchmark, cuánto script descarga el navegador en esa visita, promediado en todas las páginas de la suite (y en locales donde el reporte las agrupa).

- **Fuga de otros idiomas**: Es el contenido de la misma página pero en otro idioma que se cargaría por error en la página auditada. Este contenido es innecesario y debe evitarse. (p. ej., contenido de la página `/fr/about` en el bundle de la página `/en/about`)

- **Fuga de otras rutas**: La misma idea para **otras pantallas** en la aplicación: si su contenido se lleva cuando solo abriste una página. (p. ej., contenido de la página `/en/about` en el bundle de la página `/en/contact`). Una puntuación alta sugiere splitting débil o bundles demasiado amplios.

- **Tamaño promedio del bundle de componentes**: Las piezas comunes de la interfaz de usuario se miden **una a la vez** en lugar de ocultarse dentro de un número de aplicación gigante. Muestra si la internacionalización infla silenciosamente los componentes cotidianos. Por ejemplo, si tu componente se reenderiza, cargará todos esos datos de la memoria. Adjuntar un JSON gigante a cualquier componente es como conectar un almacén grande de datos no utilizados que ralentizará el rendimiento de tus componentes.

- **Capacidad de respuesta del cambio de idioma**: Cambio el idioma usando el control de la aplicación y mido cuánto tarda hasta que la página se haya cambiado claramente, lo que un visitante notaría, no un micro-paso de laboratorio.

- **Trabajo de renderizado después de un cambio de idioma**: Un seguimiento más estrecho: cuánto esfuerzo tomó la interfaz para repintarse en el nuevo idioma una vez que el cambio está en vuelo. Útil cuando el tiempo "sentido" y el costo del framework divergen.

- **Tiempo de carga inicial de la página**: Desde la navegación hasta que el navegador considere la página completamente cargada para los escenarios que probé. Bueno para comparar arranques en frío.

- **Tiempo de hidratación**: Cuando la aplicación la expone, cuánto tiempo gasta el cliente convirtiendo HTML del servidor en algo que puedas hacer clic. Un guión en las tablas significa que esa implementación no proporcionó una cifra de hidratación confiable en este benchmark.

## Estrellas de GitHub

Las estrellas de GitHub son un fuerte indicador de la popularidad de un proyecto, la confianza de la comunidad y la relevancia a largo plazo. Si bien no son una medida directa de la calidad técnica, reflejan cuántos desarrolladores encuentran útil el proyecto, siguen su progreso y es probable que lo adopten.

<GithubStars repositories="kaisermann/svelte-i18n,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

## Actividad de commits

Las estrellas reflejan la popularidad. Los commits reflejan el trabajo invertido en un proyecto. En el momento de escribir esto, Intlayer suma unos 8.700 commits, más que la mayoría de las bibliotecas comparadas aquí, y unas 5 veces más que `next-intl` o `next-i18next`.

<GithubCommits repositories="kaisermann/svelte-i18n,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer es un monorepo, así que el total incluye cada paquete de framework, la CLI y la documentación. Lee los commits como una señal de actividad, no de calidad.

## Descargas en npm

<NpmDownloads packages="svelte-i18n,@inlang/paraglide-js,@tolgee/svelte,svelte-intlayer" period="last-6-months" />

Las descargas premian a las soluciones más antiguas, no a las mejores. Una biblioteca publicada hace años se sigue instalando en cada proyecto que la eligió entonces, en cada ejecución de CI y en cada paquete que depende de ella. La cifra mide la inercia más que una elección actual.

Los asistentes de IA amplifican el efecto. `next-intl`, `i18next` y `vue-i18n` están por todas partes en el código con el que se entrenaron, así que los sugieren por defecto, sin comparar las alternativas. Cada sugerencia suma descargas, que alimentan la siguiente sugerencia. Compara con el benchmark y no con el número de descargas.

## Resultados detallados

### 1 - Soluciones a evitar

> No hay una solución clara a evitar en el ecosistema de Svelte.

### 2 - Soluciones aceptables

<Tabs>

<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.25.1`):

`Paraglide` ofrece un enfoque innovador y bien pensado. En el contexto de una aplicación Vite + Svelte, el tree-shaking que su empresa publicita funcionó como se esperaba, lo cual es excelente.
Pero en el caso de React + TanStack Start, el tree-shaking no funcionó como se esperaba, lo mismo para Next.js. Dicho esto, valdría la pena volver a verificar el uso de Paraglide en un proyecto Svelte y TanStack Start.
El flujo de trabajo y la DX también son más complejos que en otras opciones.
Personalmente, no me gusta tener que regenerar archivos JS antes de cada push, lo que genera un riesgo constante de conflictos de fusión a través de los PR. La herramienta también parece estar más centrada en Vite que en Next.js.
Finalmente, en comparación con otras soluciones, Paraglide no utiliza un almacén (ej. Svelte store) para recuperar el idioma actual para renderizar el contenido. Para cada nodo analizado, solicitará el idioma al localStorage / cookie, etc. Esto conduce a la ejecución de lógica innecesaria que impacta la reactividad del componente.

> Nota sobre paraglide: la solución inyecta código en su base de código para las importaciones; como resultado, la métrica 'lib size' en el informe de benchmark es casi 0. La generación de código es algo bueno, porque la función utilizada incluirá solo la lógica necesaria (prefijo en todas partes vs sin prefijo, cookie vs almacenamiento, etc.). En comparación, Intlayer realiza este filtrado mediante inyecciones de variables de entorno durante la compilación para obligar al bundler a realizar tree-shaking del contenido según la lógica. Gracias a esto, paraglide e intlayer terminan siendo soluciones de 6 a 10 veces más ligeras que i18next o next-intl.

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/svelte@7.2.1`):

`Tolgee` ofrece una plataforma de localización todo en uno con edición in-context e integración oficial para Svelte mediante `@tolgee/svelte`.

El paquete es relativamente pesado (~13.0kb, aproximadamente 3.4× `svelte-intlayer`).

Sin una división granular por página en Svelte, todas las traducciones se cargan en memoria desde el inicio en configuraciones estáticas. Esto genera una fuga considerable en el bundle (50.0% de fuga de idioma, 90.0% de fuga de página) y paquetes de página promedio de ~104.1kb (frente a ~62.2kb para Intlayer).

La reactividad al cambiar de idioma es muy rápida (0.5ms), beneficiándose de los stores reactivos de Svelte, aunque la sobrecarga de hidratación es ligeramente mayor (~6.2ms frente a ~5.2ms para Intlayer).

</Tab>
<Tab label="svelte-i18n" value="svelte-i18n">

**(svelte-i18n)** (`svelte-i18n@4.0.1`):

Esta solución satisface todas las necesidades de i18n en un proyecto Svelte. Pero como es el caso de i18next u otras soluciones importantes, es un poco pesada (~16.6kb, aproximadamente 4.4 veces `svelte-intlayer`).

</Tab>
</Tabs>

### 3 - Recomendaciones

<Tabs>

<Tab label="svelte-intlayer" value="svelte-intlayer">

**(Intlayer)** (`svelte-intlayer@9.5.10`):

No juzgaré personalmente `svelte-intlayer` por objetividad, ya que es mi propia solución.

</Tab>
</Tabs>

### Nota personal

Esta nota es personal y no afecta los resultados del benchmark. Aun así, en el mundo del i18n a menudo se ve consenso en torno a un patrón como `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` para el contenido traducido.

En las aplicaciones Svelte, inyectar una función como un `Slot` es, en mi opinión, un antipatrón. También añade complejidad evitable y sobrecarga de ejecución de JavaScript (aunque sea apenas perceptible).

## Preguntas frecuentes

<FAQ>

<Question title="¿Cuál es la mejor biblioteca de i18n para Svelte?">

En el informe de diciembre de 2026, con el contenido dividido por página y por idioma, las páginas pesan 42,7 KB con `svelte-intlayer`, 49,0 KB con Tolgee, 55,9 KB con `svelte-i18n` y 60,9 KB con Paraglide, frente a 31,5 KB sin i18n. `svelte-i18n` es la opción consolidada y Tolgee añade edición en contexto. `svelte-intlayer` es mi propia biblioteca.

</Question>

<Question title="¿Es Paraglide más pequeño que svelte-i18n?">

Depende de cómo cargues el contenido. Paraglide genera su código en tu proyecto, así que el tamaño de su biblioteca es casi nulo, y su tree-shaking funciona en una aplicación Vite y Svelte. Con carga estática, sus páginas pesan 60,9 KB frente a 106,3 KB de `svelte-i18n`. Cuando el contenido de `svelte-i18n` se divide y se carga dinámicamente, `svelte-i18n` baja a 55,9 KB.

</Question>

<Question title="¿Cuánto se ahorra con el lazy loading de traducciones en una aplicación Svelte?">

En este benchmark, las páginas de `svelte-intlayer` pasan de 62,2 KB con carga estática a 42,7 KB cuando el contenido se divide por página y por idioma. `svelte-i18n` pasa de 106,3 KB a 55,9 KB. El ahorro crece con el número de páginas e idiomas. Con Intlayer, actívalo con `dictionary.importMode: 'dynamic'`, consulta la [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md).

</Question>

</FAQ>
