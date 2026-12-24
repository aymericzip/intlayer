---
createdAt: 2026-04-20
updatedAt: 2026-12-23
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

## TL;DR

- **Páginas más ligeras**: `next-intlayer` y `next-translate` añaden de 1 a 2 KB a la aplicación sin i18n.
- **La más de moda**: `next-intl`. Es pesada (~2.6× el tamaño de `next-intlayer`) y compleja de optimizar en una aplicación grande.
- **Popular, con muchos plugins**: `next-i18next`. La librería también es pesada (~4.1× `next-intlayer`).
- **A evitar**: `gt-next` y `lingo.dev`, por graves problemas de rendimiento, vendor lock-in y bugs que rompen el build.

![JavaScript descargado por página con 13 configuraciones i18n de Next.js, en static y en scoped dynamic: de 145.2 KB con next-intlayer a 281.4 KB con tolgee, frente a 144.3 KB sin i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Tabla de Contenidos

<Toc/>

## Benchmark interactivo

<I18nBenchmark framework="nextjs" vertical/>

Cifras del informe del 5 de diciembre de 2026: [datos completos](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [código fuente](https://github.com/intlayer-org/benchmark-i18n).

## Por qué el i18n hace más pesadas las páginas

Una página solo necesita su propio texto, en el idioma del visitante. Otros dos tipos de texto suelen filtrarse en su bundle:

- **Otros idiomas**: el contenido de `/fr/about` cuando abres `/en/about`.
- **Otras páginas**: el contenido de `/en/contact` cuando abres `/en/about`.

En el peor de los casos, la página acaba siendo casi 2× más pesada. Cuánto se filtra depende de la estrategia de carga:

| Estrategia         | Contenido descargado                 | Compromiso                                             |
| :----------------- | :----------------------------------- | :----------------------------------------------------- |
| **Static**         | Todas las páginas, todos los idiomas | Simple, sin peticiones extra, el bundle más grande     |
| **Dynamic**        | Todas las páginas, idioma actual     | Una petición extra, adecuado con muchos idiomas        |
| **Scoped static**  | Página actual, todos los idiomas     | Contenido dividido por namespace, sin peticiones extra |
| **Scoped dynamic** | Página actual, idioma actual         | La descarga más pequeña, una petición extra            |

![Fuga de contenido teórica para 10 páginas en 10 idiomas: 30 KB cuando el contenido es scoped y dinámico, 300 KB con solo uno de los dos, 3000 KB con ninguno](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### Dividir por idioma

Next.js no trata `locale` como una constante en el build, ni siquiera con `[locale]/page.tsx` y `generateStaticParams`. Webpack y Turbopack pueden, por tanto, meter todos los idiomas en cada página. Un import dinámico lo evita:

```ts
const messages = await import(`./locales/${locale}.json`);
```

Next.js genera entonces un archivo JS por idioma, y el navegador lo descarga con una petición HTTP extra. `Tolgee` (`fetch()` sobre archivos JSON en `/public`) y `next-translate` (`getStaticProps`) también cuestan una petición extra.

### Dividir por página

Con `t('my-object.my-key')`, la librería suele necesitar el JSON entero para encontrar la clave, así que también se envía contenido que no se usa. Las librerías lo resuelven de tres maneras:

| Enfoque                                                                                                | Librerías                                                                     |
| :----------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| Declaras los namespaces que carga cada página                                                          | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| Cada clave se convierte en una función antes del build, y el bundler puede eliminar las que no se usan | `Paraglide`                                                                   |
| El build sustituye `useIntlayer('my-key')` por su contenido                                            | `Intlayer`                                                                    |

## Opinión sobre cada librería

Son mis opiniones tras integrar cada librería, en la versión indicada en el título. Los tamaños vienen del último informe.

### Soluciones a evitar

Ambas combinan vendor lock-in con contaminar tu codebase. Tras muchas horas, nunca conseguí que funcionaran en Next.js ni en TanStack Start.

#### gt-next (11.1.24)

- Añade unos 55 KB a una página de 144 KB.
- `Quota Exceeded, please upgrade your plan` en el primer build.
- Las traducciones no se renderizan: `Error: <T> used on the client-side outside of <GTProvider>`, que parece un bug de la librería.
- La aplicación fallaba con `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. El mantenedor lo corrigió en menos de 24 horas desde [mi aviso](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- Bloquea el renderizado estático de las páginas de Next.js.

#### @lingo.dev/compiler (0.4.12)

- Superar la cuota de IA bloquea el build, así que no puedes desplegar en producción sin pagar.
- El compilador se saltaba casi el 40% del contenido. Tuve que reescribir cada `.map` en bloques de componentes planos.
- La CLI tiene bugs y solía resetear el archivo de configuración sin motivo.
- Añadir contenido borraba los JSON generados en el build: un puñado de claves nuevas podía eliminar más de 300 existentes.

### Soluciones experimentales

#### wuchale (0.26.6)

La idea es interesante, pero aún no es viable. Tuve problemas de reactividad y tuve que forzar el rerender del provider. La documentación es bastante confusa, lo que dificulta empezar.

#### @inlang/paraglide-js (2.15.1)

El enfoque es innovador y está bien pensado, pero el tree-shaking anunciado no funcionó en mis setups de Next.js y TanStack Start. El flujo de trabajo también es más complejo que el de otras opciones, y la herramienta parece más centrada en Vite que en Next.js.

- Todos los idiomas se quedan en el bundle, sin forma de cargarlos con lazy loading, así que las páginas crecen con cada idioma que añades.
- No hay un store (como un contexto de React) para el locale actual. Cada nodo lo lee de la cookie o del localStorage, un trabajo innecesario que perjudica la reactividad de los componentes.
- No me gusta tener que regenerar los archivos JS antes de cada push: es un riesgo constante de conflictos de merge.

El tamaño de su librería es casi cero porque el código se genera en tu codebase, solo con la lógica que usas. Intlayer logra un resultado parecido con variables de entorno inyectadas en el build. Ambas acaban siendo de 2.6 a 9 veces más ligeras que `next-intl` y `next-i18next`. Lee [¿Es Intlayer más ligero que Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/is_intlayer_lighter_than_paraglide.md)

### Soluciones aceptables

#### @tolgee/react (7.2.0)

Resuelve muchos de los problemas anteriores, pero me resultó más difícil de adoptar que herramientas similares. No tiene type safety: tuve que envolver sus funciones para detectar claves faltantes. La librería es relativamente pesada (14.3 KB, ~2.8× `next-intlayer`).

#### next-intl (4.14.2)

La opción más de moda y la que más empujan los agentes de IA, en mi opinión equivocadamente. Empezar es fácil, pero limitar las fugas es complejo: combinar carga dinámica, namespaces y tipos de TypeScript ralentiza mucho el desarrollo. `NextIntlClientProvider` y `useTranslations` pesan 13.2 KB (~2.6× `next-intlayer`).

Antes bloqueaba el renderizado estático. El helper `setRequestLocale()` parece resolverlo para archivos centralizados como `en.json`, pero el renderizado estático sigue rompiéndose al dividir el contenido en namespaces como `en/shared.json`.

#### next-i18next (16.3.0)

Probablemente la opción más popular, porque fue de las primeras, con muchos plugins de la comunidad. Tiene las mismas desventajas principales que `next-intl`, e `I18nProvider` con `useTranslation` pesa 21.3 KB (~4.1× `next-intlayer`). Usa su propio formato de mensajes, mientras que `next-intl` usa ICU MessageFormat.

#### next-international (1.3.1)

No difiere mucho de `next-intl` ni de `next-i18next`. Su función `scopedT()`, para las traducciones de un namespace, prácticamente no afecta al tamaño del bundle.

#### @lingui/core (6.6.0)

A menudo recibe elogios. El flujo `lingui extract` / `lingui compile` me pareció más complejo que las alternativas, sin una ventaja clara. Sus sintaxis inconsistentes (`t()`, `t''`, `i18n.t()`, `<Trans>`) también confunden a las IA.

### Recomendaciones

#### next-translate (3.2.0)

Mi recomendación principal si te gusta una API de estilo `t()`, y una de las librerías más ligeras (3.2 KB). `next-translate-plugin` carga los namespaces mediante `getStaticProps`. Declararlos por página en la configuración es más fácil de mantener que en `next-intl` o `next-i18next`.

En la versión `3.1.2`, el renderizado estático no funcionaba: Next.js recurría al renderizado dinámico.

#### next-intlayer (9.5.10)

Es mi propia solución, así que no voy a valorarla.

### Nota personal sobre t()

La mayoría de las librerías i18n coinciden en `const t = useTranslation('xx')` y `<>{t('xx.xx')}</>`. En React, inyectar una función como `ReactNode` es, en mi opinión, un antipatrón. Añade una complejidad evitable y algo de ejecución de JavaScript, aunque apenas se note.

## Popularidad y actividad

### Estrellas de GitHub

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Commits

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer es un monorepo: su recuento incluye los paquetes de todos los frameworks, la CLI y la documentación.

### Descargas de npm

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Las descargas favorecen a las librerías más antiguas, que aún instalan cada proyecto que las eligió hace años y cada ejecución de CI. Los asistentes de IA lo amplifican: sugieren `next-intl` o `i18next` por defecto porque son las que más vieron en su entrenamiento. Compara con el benchmark y no con las descargas.

## Metodología

La aplicación usa Next.js `16.5.0` con el App Router. Cada página se abrió en un navegador real y los tamaños están en gzip. El tamaño de la librería es el coste del provider y los hooks en un componente vacío, antes de cualquier traducción.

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

`wuchale` se comenta más arriba, pero no tiene cifras de Next.js en el informe. Si falta el tiempo de hidratación, la librería no dio un valor fiable.

## Prueba tu aplicación

El [escáner SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito revisa estos problemas en tus propias páginas.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

Más benchmarks: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/svelte.md). Para saber de dónde vienen estas librerías, lee [la historia del i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md).
