---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: La mejor solución i18n para Next.js en 2027 - Informe de Benchmark
description: Compara librerías de internacionalización (i18n) para Next.js como next-intl, next-i18next e Intlayer. Informe detallado de rendimiento sobre tamaño del bundle, fugas y reactividad.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - rendimiento
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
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
  - version: 8.7.5
    date: 2026-01-06
    changes: "Inicio del benchmark"
---

# Librerías i18n para Next.js - Informe de Benchmark 2027

He creado la misma aplicación Next.js (10 páginas, 10 idiomas) con cada librería i18n y he medido lo que descarga el navegador.

## Tabla de Contenidos

<Toc/>

## Benchmark Interactivo

<I18nBenchmark framework="nextjs" vertical/>

## Referencia de resultados:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Ver datos completos del benchmark](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (5 de diciembre de 2026)
- [Ver el repositorio completo del benchmark](https://github.com/intlayer-org/benchmark-i18n)

## Introducción

Las librerías de internacionalización tienen un gran impacto en tu aplicación. El principal riesgo es cargar contenido para cada página y cada idioma cuando el usuario solo visita una página.

Como ejemplo, en los peores casos, una vez internacionalizada, tu página puede terminar siendo casi 2 veces más grande.

Otro impacto de las librerías i18n es la ralentización del desarrollo. Transformar componentes en contenido bilingüe o multilingüe requiere mucho tiempo.

Debido a que el problema es difícil, existen muchas soluciones: algunas enfocadas en la DX (experiencia del desarrollador), otras en el rendimiento o la escalabilidad, y así sucesivamente. Intlayer intenta optimizar en todas estas dimensiones.

> Para entender de dónde vienen estas bibliotecas, lee la historia del i18n en JavaScript.

- [La historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## TL;DR

- **Páginas más ligeras**: `next-intlayer` y `next-translate` añaden de 1 a 2 KB a la aplicación sin i18n.
- **La más de moda**: `next-intl`. Es pesada (~2.6× el tamaño de `next-intlayer`) y compleja de optimizar en una aplicación grande.
- **Popular, con muchos plugins**: `next-i18next`. La librería también es pesada (~4.1× `next-intlayer`).
- **A evitar**: `gt-next` y `lingo.dev`, por graves problemas de rendimiento, vendor lock-in y bugs que rompen el build.

![JavaScript descargado por página con 13 configuraciones i18n de Next.js, en static y en scoped dynamic: de 145.2 KB con next-intlayer a 281.4 KB con tolgee, frente a 144.3 KB sin i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Pon a prueba tu aplicación

El [escáner SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito revisa estos problemas en tus propias páginas.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## El problema

Existen dos formas principales de limitar el impacto de una aplicación multilingüe en tu bundle:

- Dividir tu JSON (o contenido) en archivos / variables / namespaces para que el bundler pueda aplicar tree-shaking al contenido no utilizado en una página determinada.
- Cargar dinámicamente el contenido de tu página solo en el idioma del usuario.

Limitaciones técnicas de estos enfoques:

**Carga dinámica**

Next.js no trata `locale` como una constante en el build, ni siquiera con `[locale]/page.tsx` y `generateStaticParams`. Webpack y Turbopack pueden, por tanto, meter todos los idiomas en cada página. La principal forma de limitarlo es un import dinámico (p. ej. `import(`./locales/${locale}.json`)`).

Next.js genera entonces un archivo JS por idioma, y el navegador lo descarga con una petición HTTP extra.

> `Tolgee` (`fetch()` sobre archivos JSON en `/public`) y `next-translate` (`getStaticProps`) también cuestan una petición extra.

**División de contenido (Content splitting)**

Con `t('my-object.my-key')`, la librería suele necesitar el JSON entero para encontrar la clave, así que también se envía contenido que no se usa.

Para mitigar esto, algunas librerías te piden declarar por página qué namespaces cargar (por ejemplo, `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international`).

Por el contrario, `Paraglide` añade un paso adicional antes de la compilación para convertir el JSON en símbolos planos como `const en_my_var = () => 'mi valor'`. En teoría, esto permite el tree-shaking del contenido no utilizado en la página. Como veremos, este método todavía tiene sus compromisos.

Finalmente, `Intlayer` aplica una optimización en tiempo de compilación (build time) para que `useIntlayer('mi-clave')` se reemplace directamente con el contenido correspondiente.

## Metodología

Para este benchmark, comparamos las siguientes librerías:

- `Base App` (Sin librería i18n)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

Son las versiones que evalué. El informe de diciembre midió otras más recientes.

La aplicación usa Next.js `16.5.0` con el App Router.

Construí una aplicación multilingüe con **10 páginas** y **10 idiomas**.

Comparé **cuatro estrategias de carga**:

| Estrategia         | Sin namespaces (global)                     | Con namespaces (segmentado)                                        |
| :----------------- | :------------------------------------------ | :----------------------------------------------------------------- |
| **Carga estática** | **Static**: Todo en memoria al inicio.      | **Scoped static**: Dividido por namespace; todo cargado al inicio. |
| **Carga dinámica** | **Dynamic**: Carga bajo demanda por idioma. | **Scoped dynamic**: Carga granular por namespace e idioma.         |

![Fuga de contenido teórica para 10 páginas en 10 idiomas: 30 KB cuando el contenido es scoped y dinámico, 300 KB con solo uno de los dos, 3000 KB con ninguno](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## Resumen de estrategias

- **Static**: Simple; sin latencia de red tras la carga inicial. Desventaja: gran tamaño de bundle.
- **Dynamic**: Reduce el peso inicial (lazy-loading). Ideal cuando se tienen muchos idiomas.
- **Scoped static**: Mantiene el código organizado (separación lógica) sin peticiones de red adicionales complejas.
- **Scoped dynamic**: El mejor enfoque para el _code splitting_ y el rendimiento. Minimiza el uso de memoria cargando solo lo que la vista actual y el idioma activo necesitan.

### Qué he medido:

Cada página se abrió en un navegador real y los tamaños están en gzip.

- **Tamaño de la librería de internacionalización**: Después del bundling, tree-shaking y minificación, el tamaño de la librería i18n es el tamaño de los proveedores (ej. `NextIntlClientProvider`) + el código de los hooks (ej. `useTranslations`) en un componente vacío. No incluye la carga de los archivos de traducción.
- **JavaScript por página**: Para cada ruta del benchmark, cuánto script descarga el navegador para esa visita, promediado entre las páginas de la suite (y entre idiomas donde el informe los agrupa).
- **Fuga desde otros idiomas (Leakage from other locales)**: Es el contenido de la misma página pero en otro idioma que se carga por error en la página auditada. Este contenido es innecesario y debe evitarse (ej. el contenido de la página `/fr/about` en el paquete de la página `/en/about`).
- **Fuga desde otras rutas**: La misma idea para **otras pantallas** de la aplicación: si sus textos se incluyen cuando solo has abierto una página (ej. el contenido de la página `/en/about` en el paquete de la página `/en/contact`). Una puntuación alta sugiere una división débil o paquetes excesivamente amplios.
- **Tamaño medio de bundle por componente**: Las piezas comunes de la interfaz se miden **una por una** en lugar de esconderse dentro de una cifra gigante de la aplicación. Muestra si la internacionalización infla silenciosamente los componentes cotidianos. Por ejemplo, si tu componente se vuelve a renderizar, cargará todos esos datos desde la memoria.
- **Responsividad al cambiar de idioma**: Cambio el idioma usando el control propio de la aplicación y cronometro cuánto tiempo pasa hasta que la página ha cambiado claramente, lo que un visitante notaría, no un paso de laboratorio microscópico.
- **Trabajo de renderizado tras un cambio de idioma**: Un seguimiento más específico: cuánto esfuerzo le costó a la interfaz volver a dibujarse para el nuevo idioma una vez que el cambio está en marcha. Útil cuando el tiempo "percibido" y el coste del framework divergen.
- **Tiempo de carga inicial de la página**: Desde la navegación hasta que el navegador considera la página completamente cargada para los escenarios que probé.
- **Tiempo de hidratación**: Cuando la aplicación lo expone, cuánto tiempo tarda el cliente en convertir el HTML del servidor en algo en lo que realmente se puede hacer clic. Un guion en las tablas significa que esa implementación no proporcionó una cifra de hidratación fiable en este benchmark.

## Estrellas de GitHub

Las estrellas de GitHub son un fuerte indicador de la popularidad de un proyecto, la confianza de la comunidad y la relevancia a largo plazo. Si bien no son una medida directa de la calidad técnica, reflejan cuántos desarrolladores encuentran útil el proyecto, siguen su progreso y es probable que lo adopten.

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## Actividad de commits

Las estrellas reflejan la popularidad. Los commits reflejan el trabajo invertido en un proyecto. En el momento de escribir esto, Intlayer suma unos 8.700 commits, más que la mayoría de las bibliotecas comparadas aquí, y unas 5 veces más que `next-intl` o `next-i18next`.

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer es un monorepo, así que el total incluye cada paquete de framework, la CLI y la documentación. Lee los commits como una señal de actividad, no de calidad.

## Descargas en npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Las descargas favorecen a las librerías más antiguas, que aún instalan cada proyecto que las eligió hace años y cada ejecución de CI.

Los asistentes de IA lo amplifican: sugieren `next-intl` o `i18next` por defecto porque son las que más vieron en su entrenamiento. Compara con el benchmark y no con las descargas.

## Resultados en detalle

### 1 - Soluciones a evitar

Algunas soluciones, como `gt-next` o `lingo.dev`, deben evitarse claramente. Combinan el bloqueo del proveedor (vendor lock-in) con la contaminación de tu base de código. A pesar de pasar muchas horas intentando implementarlas, nunca logré que funcionaran, ni en TanStack Start ni en Next.js.

Problemas encontrados:

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- Añade unos 55 KB a una página de 144 KB.
- `Quota Exceeded, please upgrade your plan` en la primerísima compilación con General Translation.
- Las traducciones no se renderizan: `Error: <T> used on the client-side outside of <GTProvider>`, que parece un bug de la librería.
- La aplicación fallaba con `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. El mantenedor lo corrigió en menos de 24 horas desde [mi aviso](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Bloquea el renderizado estático de las páginas de Next.js.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- Superar la cuota de IA bloquea el build, así que no puedes desplegar en producción sin pagar.
- El compilador se saltaba casi el 40% del contenido. Tuve que reescribir cada `.map` en bloques de componentes planos.
- La CLI tiene bugs y solía resetear el archivo de configuración sin motivo.
- Añadir contenido borraba los JSON generados en el build: un puñado de claves nuevas podía eliminar más de 300 existentes.

</Tab>
</Tabs>

### 2 - Soluciones experimentales

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

La idea es interesante, pero aún no es viable. Tuve problemas de reactividad y tuve que forzar el rerender del provider. La documentación es bastante confusa, lo que dificulta empezar. El informe no incluye cifras de Next.js para ella.

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

El enfoque es innovador y está bien pensado, pero el tree-shaking anunciado no funcionó en mis setups de Next.js y TanStack Start. El flujo de trabajo también es más complejo que el de otras opciones, y la herramienta parece más centrada en Vite que en Next.js.

No me gusta tener que regenerar los archivos JS antes de cada push: es un riesgo constante de conflictos de merge.

Todos los idiomas se quedan en el bundle, sin forma de cargarlos con lazy loading, así que las páginas crecen con cada idioma que añades.

No hay un store (como un contexto de React) para el locale actual. Cada nodo lo lee de la cookie o del localStorage, un trabajo innecesario que perjudica la reactividad de los componentes.

> El tamaño de su librería es casi cero porque el código se genera en tu codebase, solo con la lógica que usas. Intlayer logra un resultado parecido con variables de entorno inyectadas en el build. Ambas acaban siendo de 2.6 a 9 veces más ligeras que `next-intl` y `next-i18next`.

</Tab>
</Tabs>

### 3 - Soluciones aceptables

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

Resuelve muchos de los problemas anteriores, pero me resultó más difícil de adoptar que herramientas similares. No tiene type safety: tuve que envolver sus funciones para detectar claves faltantes. La librería es relativamente pesada (14.3 KB, ~2.8× `next-intlayer`).

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

La opción más de moda y la que más empujan los agentes de IA, en mi opinión equivocadamente. Empezar es fácil, pero limitar las fugas es complejo: combinar carga dinámica, namespaces y tipos de TypeScript ralentiza mucho el desarrollo. `NextIntlClientProvider` y `useTranslations` pesan 13.2 KB (~2.6× `next-intlayer`). Antes bloqueaba el renderizado estático. El helper `setRequestLocale()` parece resolverlo para archivos centralizados como `en.json`, pero el renderizado estático sigue rompiéndose al dividir el contenido en namespaces como `en/shared.json`.

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

Probablemente la opción más popular, porque fue de las primeras, con muchos plugins de la comunidad. Tiene las mismas desventajas principales que `next-intl`, e `I18nProvider` con `useTranslation` pesa 21.3 KB (~4.1× `next-intlayer`).

Los formatos de los mensajes también difieren: `next-intl` usa ICU MessageFormat, mientras que `i18next` usa su propio formato.

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

No difiere mucho de `next-intl` ni de `next-i18next`. Su función `scopedT()`, para las traducciones de un namespace, prácticamente no afecta al tamaño del bundle.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

A menudo recibe elogios. El flujo `lingui extract` / `lingui compile` me pareció más complejo que las alternativas, sin una ventaja clara. Sus sintaxis inconsistentes (`t()`, `t''`, `i18n.t()`, `<Trans>`) también confunden a las IA.

</Tab>
</Tabs>

### 4 - Recomendaciones

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

Mi recomendación principal si te gusta una API de estilo `t()`, y una de las librerías más ligeras (3.2 KB). `next-translate-plugin` carga los namespaces mediante `getStaticProps`. Declararlos por página en la configuración es más fácil de mantener que en `next-intl` o `next-i18next`. En la versión `3.1.2`, el renderizado estático no funcionaba: Next.js recurría al renderizado dinámico.

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

Es mi propia solución, así que no voy a valorarla.

</Tab>
</Tabs>

### Nota personal

Esta nota es personal y no afecta los resultados del benchmark. La mayoría de las librerías i18n coinciden en `const t = useTranslation('xx')` y `<>{t('xx.xx')}</>`.

En React, inyectar una función como `ReactNode` es, en mi opinión, un antipatrón. Añade una complejidad evitable y algo de ejecución de JavaScript, aunque apenas se note.

## Preguntas frecuentes

<FAQ>

<Question title="¿Cuál es la mejor biblioteca de i18n para el App Router de Next.js?">

Depende de lo que quieras optimizar. En el informe de diciembre de 2026, `next-intlayer` y `next-translate` producen las páginas más ligeras, añadiendo de 1 a 2 KB a la misma aplicación sin i18n. `next-translate` es una buena opción para una API al estilo `t()`. `next-intl` y `next-i18next` son populares, pero sus bibliotecas pesan unas 2,6 y 4,1 veces más que `next-intlayer`. Ten en cuenta que soy el autor de Intlayer.

</Question>

<Question title="¿Qué diferencia hay entre next-intl y next-i18next?">

Ambas exponen una función `t()` y se apoyan en namespaces que declaras por página para limitar el contenido sin usar. Las principales diferencias son el formato de los mensajes y el peso: `next-intl` usa ICU MessageFormat, mientras que `next-i18next` usa el formato de i18next. Su provider y su hook pesan 13,2 KB en `next-intl` y 21,3 KB en `next-i18next` en este benchmark.

</Question>

<Question title="¿Por qué mi página de Next.js carga las traducciones de todos los idiomas?">

Next.js no trata `locale` como una constante de build, ni siquiera con `[locale]/page.tsx` y `generateStaticParams`, así que Webpack o Turbopack pueden incluir todos los idiomas en el bundle de cada página. Carga los mensajes con un import dinámico del idioma actual, a costa de una petición más. Con Intlayer, pon `dictionary.importMode` en `'dynamic'` e instala `@intlayer/swc`. Consulta la [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md).

</Question>

</FAQ>
