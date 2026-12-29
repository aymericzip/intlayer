---
createdAt: 2026-12-10
updatedAt: 2026-12-29
priority: 8
title: "Herramientas de localización de software para apps JavaScript (2027)"
description: "Las herramientas de localización que necesita una app JavaScript: librería i18n, extracción de strings, traducción con IA o automática, TMS o CMS, checks en CI y auditorías SEO."
keywords:
  - software de localización
  - herramientas de localización
  - herramientas de localización de software
  - plataforma de localización
  - localización de apps
  - herramientas i18n
slugs:
  - blog
  - software-localization-tools
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Herramientas de localización de software: el stack de una app JavaScript

"Software de localización" abarca cosas muy distintas: una librería de React, un comando que extrae strings, una plataforma de traducción, una API de traducción automática, un check en CI. Las listas de herramientas de localización suelen mezclarlas, y así es difícil compararlas.

Esta guía divide el trabajo en seis capas, nombra las herramientas habituales de cada una y muestra tres stacks que funcionan para una app JavaScript. No cubre mobile nativo, juegos ni documentos, donde las herramientas son otras.

## Índice

<TOC/>

## Las seis capas

| Capa                    | Función                                                            | Herramientas habituales                                                      |
| :---------------------- | :----------------------------------------------------------------- | :--------------------------------------------------------------------------- |
| 1. Librería i18n        | Mostrar el texto correcto, plurales, fechas y números              | `react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui, Intlayer     |
| 2. Extracción           | Sacar los strings hardcodeados de los componentes                  | `i18next-cli`, `formatjs extract`, `lingui extract`, `intlayer extract`      |
| 3. Traducción           | Producir los demás locales                                         | Traductores, DeepL, Google Translate, LLM (OpenAI, Anthropic, Mistral)       |
| 4. Gestión              | Permitir editar y revisar traducciones                             | TMS (Crowdin, Lokalise, Phrase, Tolgee, Weblate, Locize), CMS, editor visual |
| 5. Controles de calidad | Detectar traducciones que faltan o están rotas antes de la release | Tipos, tests de claves faltantes, pseudo-locales, validación ICU             |
| 6. Entrega y SEO        | Servir el locale correcto a usuarios y crawlers                    | Enrutado por locale, `hreflang`, sitemaps localizados, auditorías del bundle |

La capa 4 es la que más atención recibe, porque es la que tiene equipos comerciales detrás. En mi experiencia, los bugs en producción vienen de las capas 1, 5 y 6.

## 1. La librería i18n

La librería decide dónde vive el contenido y cuánto llega al navegador. En el [benchmark de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md), la mayoría de las librerías enviaban el contenido de todas las demás páginas (alrededor del 90 % del contenido traducido en el bundle) hasta que los namespaces se separaban a mano. Elígela por eso, no por las descargas. La [guía de React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_react_i18n_library.md) explica la elección.

- [Benchmark de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)
- [Guía de React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_react_i18n_library.md)

## 2. Extracción

<iframe title="Todo sobre i18n: la guía completa de la internacionalización web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Los extractores trabajan en tres niveles. Los extractores de claves (`formatjs extract`, `i18next-cli extract`) recogen las claves que ya envolviste en una función y las escriben en un catálogo. Los extractores de mensajes (`lingui extract`) usan el texto fuente como clave, así que envuelves el texto en una macro en vez de inventar una clave. Los reescritores de código encuentran solos el texto hardcodeado: `i18next-cli localize` lo envuelve en `t()` y conecta el proyecto a Locize, y el compilador de Intlayer lo mueve a archivos de contenido junto a cada componente, en tu repo.

- [Compilador de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)
- [Compilador vs i18n declarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md)

## 3. Traducción

Tres fuentes, a menudo combinadas:

- Los traductores humanos, internos o a través de una agencia, son lo mejor para textos de marketing y legales, y también la opción más lenta y cara.
- La traducción automática (DeepL, Google Translate) es rápida y barata, pero trabaja frase a frase y no sabe nada de tu producto.
- Los grandes modelos de lenguaje aceptan contexto: el componente, el tono, los términos que hay que mantener. Por eso muchos equipos empiezan ahora la traducción de la UI con un borrador de un LLM.

Dónde se hace la llamada al modelo importa para la factura. Dentro de un TMS, la traducción con IA se cobra según las condiciones de la plataforma. Desde tu propia CLI, pagas directamente al proveedor del modelo.

## 4. Gestión

Esta es la capa a la que la gente se refiere con "plataforma de localización". Dos modelos:

- Un TMS guarda una copia de cada string y la sincroniza con el repo. Adecuado cuando traductores o agencias hacen la mayor parte del trabajo. Mira [qué hace un sistema de gestión de traducciones](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/translation_management_system.md).
- El repo sigue siendo la fuente de verdad, con un editor visual o un CMS encima para quienes no escriben código. Adecuado cuando los desarrolladores y la IA hacen la mayor parte del trabajo.

- [qué hace un sistema de gestión de traducciones](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/translation_management_system.md)

## 5. Controles de calidad

Los bugs de traducción llegan a producción porque nadie los revisa. Cuatro controles atrapan la mayoría:

- Tipos en las claves, para que `t("checkout.totl")` haga fallar el build.
- Un test de traducciones faltantes en CI, para que un locale no salga a medio traducir.
- Validación de placeholders y plurales, para que `{count}` no se traduzca como `{cuenta}`.
- Un pseudo-locale, para detectar strings hardcodeados y layouts que se rompen con textos más largos.

- [Detectar traducciones que faltan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/detecting_missing_translations.md)
- [Testear traducciones](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_testing_strategies.md)

## 6. Entrega y SEO

Una página traducida que los buscadores no encuentran, o que envía otros nueve idiomas en su JavaScript, está a medio hacer. Revisa el locale en la URL, `<html lang>`, alternates `hreflang` que se enlazan entre sí, un sitemap localizado, y cuánto contenido de otros locales acaba en el bundle. El [escáner SEO i18n](https://intlayer.org/i18n-seo-scanner) hace estas comprobaciones en cualquier URL pública, y `npx intlayer scan` las ejecuta desde la CI.

- [Escáner SEO i18n](https://intlayer.org/i18n-seo-scanner)
- [Comando scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/scan.md)
- [Guía de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/hreflang_guide_multilingual_seo.md)

## Tres stacks que funcionan

<Tabs defaultTab="classic">
  <Tab label="Centrado en el TMS" value="classic">

Para un producto con traductores o agencias, y varias plataformas.

- Librería: `react-i18next`, `next-intl` o `vue-i18n`
- Extracción: el extractor de la propia librería
- Traducción: traductores en el TMS, traducción automática como borrador
- Gestión: Crowdin, Lokalise o Phrase, sincronizados mediante su integración con GitHub
- Controles: un script de claves faltantes en CI

Este stack está probado y bien documentado. Pagas por palabra o por asiento, y el repo y la plataforma pueden desincronizarse entre una sincronización y otra.

  </Tab>
  <Tab label="Centrado en el repo" value="repo">

Para una app JavaScript donde los desarrolladores son dueños de los textos y la IA escribe el primer borrador.

- Librería y extracción: Intlayer, con el compilador o archivos `.content.ts`
- Traducción: `intlayer fill` con tu propia clave de IA o un modelo local
- Gestión: pull requests, más el editor visual o el CMS self-hosted
- Controles: tipos generados, `intlayer test` e `intlayer scan` en CI

Tienes una sola fuente de verdad y ninguna factura por palabra, pero el stack se limita a frameworks JavaScript y no tiene memoria de traducción.

  </Tab>
  <Tab label="Híbrido" value="hybrid">

Para un equipo con una librería existente y un TMS que usa marketing.

- Librería: mantén la actual, mediante un adaptador de compatibilidad de Intlayer o el plugin de sincronización JSON
- Traducción: `intlayer fill` para la app, el TMS para las páginas de marketing
- Gestión: el TMS para los traductores, el editor visual para los desarrolladores
- Controles: `intlayer test` en CI

Reduce la factura por palabra en los strings de la app sin reescribir nada.

- [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)
- [Reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md)

  </Tab>

</Tabs>

## Preguntas frecuentes

<FAQ>

<Question title="¿Qué es un software de localización?">

Software que adapta un producto a otros idiomas y regiones. Para una app, eso significa una librería i18n en el código, más herramientas para extraer, traducir, revisar, testear y entregar el texto. Un sistema de gestión de traducciones es una de esas herramientas, no todo el stack.

</Question>

<Question title="¿Existe software de localización gratis?">

Sí. Las librerías i18n son open source. Para la gestión de traducciones, Weblate e Intlayer son gratis en self-hosting, y la CLI de Intlayer traduce con tu propia clave de IA. Los TMS alojados suelen ofrecer un pequeño plan gratuito.

</Question>

<Question title="¿Puede la IA reemplazar las herramientas de localización?">

La IA reemplaza la mayor parte del paso de traducción, no el resto. Sigues necesitando una librería para mostrar el texto, controles para atrapar lo que el modelo pasó por alto y una forma de que las personas revisen y corrijan.

</Question>

</FAQ>

## Para ir más lejos

- [Qué es un sistema de gestión de traducciones](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/translation_management_system.md)
- [Cómo traducir tu app a varios idiomas](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_translate_an_app.md)
- [Alternativa a Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/crowdin.md)
- [Alternativa a Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/Lokalise.md)
- [Alternativa a Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/phrase.md)
- [Benchmark de librerías i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)
