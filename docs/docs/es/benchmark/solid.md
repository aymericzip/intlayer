---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: La mejor solución i18n para Solid en 2027 - Informe de Benchmark
description: Compara bibliotecas de internacionalización (i18n) para Solid como solid-primitives, solid-i18next, Tolgee e Intlayer. Informe de rendimiento detallado sobre el tamaño del bundle, fugas y reactividad.
keywords:
  - benchmark
  - i18n
  - intl
  - solid
  - rendimiento
  - intlayer
slugs:
  - doc
  - benchmark
  - solid
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-solid-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Actualización de los resultados del benchmark"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Actualización de los resultados del benchmark"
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

# Bibliotecas i18n para Solid - Informe de Benchmark 2027

He creado la misma aplicación Solid (10 páginas, 10 idiomas) con cada librería i18n y he medido lo que descarga el navegador.

## Tabla de Contenidos

<Toc/>

## Benchmark Interactivo

<I18nBenchmark framework="vite-solid" vertical/>

## Referencia de resultados:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_solid.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Ver datos completos del benchmark](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_solid.md)
- [Ver el repositorio completo del benchmark](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Introducción

Las soluciones de internacionalización se encuentran entre las dependencias más pesadas en una aplicación Solid. El riesgo principal es enviar contenido innecesario: traducciones para otras páginas y otros idiomas en el paquete de una sola ruta.

A medida que su aplicación crece, ese problema puede aumentar rápidamente el JavaScript enviado al cliente y ralentizar la navegación.

En la práctica, para las implementaciones menos optimizadas, una página internacionalizada puede terminar siendo varias veces más pesada que la versión sin i18n.

El otro impacto es en la experiencia del desarrollador (DX): cómo se declara el contenido, los tipos, la organización de los namespaces, la carga dinámica y la reactividad cuando cambia el idioma.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## TL;DR

- **Intlayer**: Opción recomendada para aplicaciones Solid profesionales que necesitan características avanzadas y optimización (v9.5.10).
- **@solid-primitives/i18n**: Excelente alternativa ligera para proyectos simples, aunque carece de características avanzadas como la carga diferida (lazy loading).
- **solid-i18next**: Opción estándar pero pesada (~3.9× Intlayer) con los mismos inconvenientes que React i18next.
- **Tolgee**: Plataforma de traducción completa, pero bastante pesada (~12.6kb, aproximadamente 2.8× Intlayer), carece de primitivas nativas para Solid (se basa en @tolgee/web), y en configuraciones estáticas presenta fugas considerables entre páginas (90% de fuga de página).
- **Paraglide**: Enfoque innovador pero DX compleja y problemas de tree-shaking en algunas configuraciones.

![JavaScript descargado por página con 5 bibliotecas i18n para Solid, en estático y en scoped dynamic: de 30.4 KB con solid-intlayer a 96.5 KB con solid-i18next, frente a 21.2 KB sin i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_solid.svg?raw=true)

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
- [`solid-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/solid-intlayer/exports.md) (v9.5.10)
- [`@solid-primitives/i18n`](https://github.com/solidjs-community/solid-primitives/tree/main/packages/i18n) (v2.2.1)
- [`i18next`](https://github.com/i18next/i18next) (v26.0.8) + [`@mbarzda/solid-i18next`](https://github.com/mbarzda/solid-i18next) (v1.4.1)
- [`@tolgee/web`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.25.1)

Son las versiones que evalué. El informe de diciembre midió otras más recientes. Los tamaños que siguen proceden de ese informe.

El framework es `Solid` con una aplicación multilingüe de **10 páginas** y **10 idiomas**.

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

- **Tamaño de la biblioteca de internacionalización**: Después de agrupar, tree-shaking y minificación, el tamaño de la biblioteca i18n es el tamaño del código de providers + hooks/primitives en un componente vacío. No incluye la carga de archivos de traducción.

- **JavaScript por página**: Para cada ruta de benchmark, cuánto script descarga el navegador en esa visita, promediado en las páginas de la suite (y en idiomas donde el informe los agrupa).

- **Fuga de otros idiomas**: Es el contenido de la misma página pero en otro idioma que se cargaría por error en la página auditada. Este contenido es innecesario y debe evitarse. (por ejemplo, contenido de la página `/fr/about` en el bundle de la página `/en/about`)

- **Fuga de otras rutas**: La misma idea para **otras pantallas** en la aplicación: si su contenido viene junto cuando solo abriste una página. (por ejemplo, contenido de la página `/en/about` en el bundle de la página `/en/contact`). Una puntuación alta sugiere un splitting débil o bundles demasiado amplios.

- **Tamaño promedio del bundle de componentes**: Las piezas comunes de la interfaz de usuario se miden **una a la vez** en lugar de esconderse dentro de un número de aplicación gigante. Muestra si la internacionalización infla silenciosamente los componentes cotidianos. Por ejemplo, si tu componente se vuelve a renderizar, cargará todos esos datos de la memoria. Adjuntar un JSON gigante a cualquier componente es como conectar un gran almacén de datos no utilizados que ralentizará el rendimiento de tus componentes.

- **Responsividad del cambio de idioma**: Cambio el idioma usando el control de la aplicación y mido cuánto tiempo tarda hasta que la página se haya cambiado claramente, lo que un visitante notaría, no un micro-paso de laboratorio.

- **Trabajo de renderización después de un cambio de idioma**: Un seguimiento más estrecho: cuánto esfuerzo requirió la interfaz para repintarse con el nuevo idioma una vez que el cambio está en vuelo. Útil cuando el tiempo "sentido" y el costo del framework divergen.

- **Tiempo de carga inicial de la página**: Desde la navegación hasta que el navegador considera la página completamente cargada para los escenarios que probé. Bueno para comparar inicios en frío.

- **Tiempo de hidratación**: Cuando la aplicación lo expone, cuánto tiempo pasa el cliente transformando HTML del servidor en algo que realmente puedas hacer clic. Un guion en las tablas significa que esa implementación no proporcionó una figura de hidratación confiable en este benchmark.

## Estrellas de GitHub

Las estrellas de GitHub son un fuerte indicador de la popularidad de un proyecto, la confianza de la comunidad y la relevancia a largo plazo. Si bien no son una medida directa de la calidad técnica, reflejan cuántos desarrolladores encuentran útil el proyecto, siguen su progreso y es probable que lo adopten.

<GithubStars repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

## Actividad de commits

Las estrellas reflejan la popularidad. Los commits reflejan el trabajo invertido en un proyecto. En el momento de escribir esto, Intlayer suma unos 8.700 commits, más que la mayoría de las bibliotecas comparadas aquí, y unas 5 veces más que `next-intl` o `next-i18next`.

<GithubCommits repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer es un monorepo, así que el total incluye cada paquete de framework, la CLI y la documentación. Lee los commits como una señal de actividad, no de calidad.

## Descargas en npm

<NpmDownloads packages="@solid-primitives/i18n,@mbarzda/solid-i18next,@inlang/paraglide-js,@tolgee/web,solid-intlayer" period="last-6-months" />

Las descargas premian a las soluciones más antiguas, no a las mejores. Una biblioteca publicada hace años se sigue instalando en cada proyecto que la eligió entonces, en cada ejecución de CI y en cada paquete que depende de ella. La cifra mide la inercia más que una elección actual.

Los asistentes de IA amplifican el efecto. `next-intl`, `i18next` y `vue-i18n` están por todas partes en el código con el que se entrenaron, así que los sugieren por defecto, sin comparar las alternativas. Cada sugerencia suma descargas, que alimentan la siguiente sugerencia. Compara con el benchmark y no con el número de descargas.

## Resultados detallados

### 1 - Soluciones a evitar

> No hay una solución clara a evitar en el ecosistema de Solid.

### 2 - Soluciones aceptables

<Tabs>

<Tab label="solid-i18next" value="solid-i18next">

**(solid-i18next)** (`i18next@26.0.8`):

`solid-i18next` es probablemente la opción más popular porque fue una de las primeras en satisfacer las necesidades de i18n de las aplicaciones de JavaScript. También cuenta con un amplio conjunto de complementos de la comunidad para problemas específicos.

El paquete es pesado (~17.5kb, aproximadamente 3.9 veces `solid-intlayer`).

Aun así, comparte las mismas desventajas principales que las pilas construidas sobre `t('a.b.c')`: las optimizaciones son posibles pero requieren mucho tiempo, y los proyectos grandes corren el riesgo de malas prácticas (namespaces + carga dinámica + tipos).

</Tab>
<Tab label="@solid-primitives/i18n" value="@solid-primitives/i18n">

**(@solid-primitives/i18n)** (`@solid-primitives/i18n@2.2.1`):

Solid primitive es extremadamente ligero y eficiente. Recomiendo esa solución para proyectos ligeros, pero puede carecer rápidamente de características para soluciones profesionales que incluyan gestión de cookies, redirección de proxy, formateadores, etc.
También carece de carga diferida (lazy loading) y segmentación de namespaces para la optimización del tamaño de la página.

En el informe de diciembre, sus páginas siguen pesando 80.8 KB, con un 90% de fuga de página.

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/web@7.2.0`):

`Tolgee` ofrece una plataforma integral de gestión de traducciones con funciones de edición in-context.

En Solid, actualmente no existe un adaptador nativo oficial (como `@tolgee/solid`), por lo que los desarrolladores deben integrarlo mediante `@tolgee/web` con señales personalizadas.

El paquete es relativamente pesado (~12.6kb, aproximadamente 2.8× `solid-intlayer`).

Sin un mecanismo granular de división por página en Solid, todas las traducciones se cargan en memoria desde el inicio en configuraciones estáticas. Esto genera una fuga considerable en el bundle (50.0% de fuga de idioma, 90.0% de fuga de página) y paquetes de página promedio de ~92.3kb (frente a ~36.4kb para Intlayer).

La reactividad al cambiar de idioma es muy rápida (0.6ms), aprovechando la reactividad de grano fino de Solid, aunque la sobrecarga de hidratación es mayor (~5.6ms frente a ~3.4ms para Intlayer).

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.25.1`):

`Paraglide` ofrece un enfoque innovador y bien pensado. Aun así, en este benchmark, el tree-shaking que su empresa publicita no funcionó para mi implementación. El flujo de trabajo y la DX también son más complejos que en otras opciones.
Personalmente, no me gusta tener que regenerar archivos JS antes de cada push, lo que genera un riesgo constante de conflictos de fusión a través de los PR.
Finalmente, en comparación con otras soluciones, Paraglide no utiliza un almacén (ej. Solid signal) para recuperar el idioma actual para renderizar el contenido. Para cada nodo analizado, solicitará el idioma al localStorage / cookie, etc. Esto conduce a la ejecución de lógica innecesaria que impacta la reactividad del componente.

</Tab>
</Tabs>

### 3 - Recomendaciones

<Tabs>

<Tab label="solid-intlayer" value="solid-intlayer">

**(Intlayer)** (`solid-intlayer@9.5.10`):

No juzgaré personalmente `solid-intlayer` por objetividad, ya que es mi propia solución.

</Tab>
</Tabs>

### Nota personal

Esta nota es personal y no afecta los resultados del benchmark. Aun así, en el mundo del i18n a menudo se ve consenso en torno a un patrón como `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` para el contenido traducido.

En las aplicaciones Solid, inyectar una función como un `JSX.Element` es, en mi opinión, un antipatrón. También añade complejidad evitable y sobrecarga de ejecución de JavaScript (aunque sea apenas perceptible).

## Preguntas frecuentes

<FAQ>

<Question title="¿Cuál es la mejor biblioteca de i18n para SolidJS?">

En el informe de diciembre de 2026, con el contenido dividido por página y por idioma, las páginas pesan 30,4 KB con `solid-intlayer`, 38,1 KB con Tolgee, 40,3 KB con `solid-i18next` y 41,1 KB con Paraglide, frente a 21,2 KB sin i18n. `@solid-primitives/i18n` se queda en 80,8 KB, ya que no divide el contenido. `solid-intlayer` es mi propia biblioteca.

</Question>

<Question title="¿Basta @solid-primitives/i18n para una aplicación SolidJS en producción?">

Basta para un proyecto pequeño que necesita búsqueda de traducciones con una biblioteca muy ligera. Las aplicaciones más grandes suelen necesitar gestión de cookies, redirección mediante proxy, formateadores, lazy loading y separación por namespaces, que tienes que construir tú. En el informe de diciembre de 2026, sus páginas pesan 80,8 KB con un 90 % de fuga de páginas, así que el contenido de otras páginas crece con tu aplicación.

</Question>

<Question title="¿Por qué mis páginas de SolidJS incluyen traducciones de otras páginas?">

Un objeto de mensajes compartido mantiene todas las claves en memoria, y las búsquedas del tipo `t('a.b.c')` dificultan que el bundler descarte las que no se usan. Divide el contenido por página o componente y carga solo el idioma actual. Con `solid-intlayer`, el contenido se declara por componente y `dictionary.importMode: 'dynamic'` lo carga por idioma. Consulta la [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md).

</Question>

</FAQ>
