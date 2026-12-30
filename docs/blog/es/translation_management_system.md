---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "¿Qué es un sistema de gestión de traducciones (TMS)? Guía 2027"
description: "Qué hace un sistema de gestión de traducciones, cómo cobran los TMS, cuáles son open source y cuándo un equipo de desarrollo que traduce con IA puede prescindir de uno."
keywords:
  - sistema de gestión de traducciones
  - TMS
  - qué es un TMS
  - sistema de gestión de traducciones open source
  - software de gestión de traducciones
  - TMS gratis
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# ¿Qué es un sistema de gestión de traducciones y todavía lo necesitas?

Un sistema de gestión de traducciones (TMS, por translation management system) es un software que guarda el texto de un producto en todos los idiomas, lo envía a traductores o a traducción automática y devuelve los archivos traducidos al producto. Se sitúa entre el código, donde se usan los strings, y las personas que los traducen.

Durante veinte años esa capa intermedia fue necesaria: los traductores no podían trabajar en un repositorio Git, y traducir era lo bastante lento y caro como para necesitar un workflow. Desde entonces, los grandes modelos de lenguaje han hecho la traducción rápida y barata, lo que quita buena parte del motivo de ese workflow. A continuación: qué hace hoy un TMS, cómo se cobra, cuáles son open source y cuándo un equipo de desarrollo puede saltárselo.

## Índice

<TOC/>

## Qué hace un TMS

La mayoría de los TMS cubren las mismas tareas:

- Sincronización con el código: una CLI o una integración con Git sube los strings fuente a la plataforma y trae las traducciones de vuelta como archivos o pull requests.
- Un editor para traductores: un string cada vez, con el texto fuente, comentarios, capturas de pantalla o una vista previa en vivo de la página.
- Memoria de traducción y glosario: las frases ya traducidas se reutilizan y se imponen los términos acordados.
- Traducción automática y con IA: un primer borrador de DeepL, Google o un gran modelo de lenguaje.
- Workflow: asignar idiomas, revisar, aprobar y seguir el avance por locale.
- Controles de calidad: placeholders que faltan, límites de longitud, términos incoherentes.
- Entrega: archivos en el repo, o actualizaciones over-the-air a través de una CDN para apps móviles.

## Cómo cobran los TMS

Tres contadores, a menudo combinados:

| Contador        | Qué cuenta                                                                    | Ejemplo                                                              |
| :-------------- | :---------------------------------------------------------------------------- | :------------------------------------------------------------------- |
| Hosted words    | Palabras fuente multiplicadas por los idiomas de destino, mientras se guardan | Crowdin: 500 palabras en 10 idiomas usan 5.000 hosted words          |
| Processed words | Cada palabra creada o actualizada, por una persona, una importación o la IA   | Lokalise: una pasada de IA sobre texto cambiado vuelve a contar      |
| Asientos        | Las personas con acceso, a veces según su rol                                 | Asientos de desarrollador, traductor y revisor con precios distintos |

Además de la plataforma, algunos proveedores venden traducción humana por palabra. Phrase anuncia traducción profesional desde 0,06 US$ por palabra.

Para comparar precios, proyéctalos sobre tu propio crecimiento: las hosted words suben con cada nuevo locale, las processed words con cada edición (incluidas las de la IA) y los asientos con el equipo.

## El panorama de los TMS

Precios tomados de la página de precios de cada proveedor el 10 de diciembre de 2026.

| TMS      | Licencia                                  | Self-hosting          | Base de cobro                                         |
| :------- | :---------------------------------------- | :-------------------- | :---------------------------------------------------- |
| Crowdin  | Propietaria                               | No                    | Hosted words, Pro desde 75 $/mes (anual)              |
| Lokalise | Propietaria                               | No                    | Processed words, desde 149 $/mes                      |
| Phrase   | Propietaria                               | No                    | Planes de plataforma, más traducción por palabra      |
| Locize   | Propietaria, del equipo de i18next        | No                    | Palabras e idiomas, plan gratis y luego desde 7 $/mes |
| Tolgee   | Open core: Apache-2.0 más una licencia EE | Sí                    | Cloud desde 59 €/mes (anual), clave de licencia EE    |
| Weblate  | GPL-3.0                                   | Sí                    | Self-hosted gratis, hosting de pago                   |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | Sí, sin límite de uso | Self-hosted gratis, planes cloud                      |

Varios proveedores de TMS también financian librerías i18n. El README de i18next presenta a Locize como el servicio oficial de sus creadores. Crowdin ha patrocinado `next-intl`, Lingui y `vue-i18n`. Paraglide se unió a General Translation en noviembre de 2026. Una librería financiada por una plataforma que cobra por palabra tiene pocos motivos para hacer gratis la traducción dentro de tu repo.

## TMS open source

Si necesitas ser dueño de la plataforma, mira estos tres:

- Weblate es totalmente open source bajo GPL y lee la mayoría de formatos de archivo. Es el equivalente open source más cercano a un TMS alojado clásico, memoria de traducción incluida.
- Tolgee es open core. La mayor parte del código es Apache-2.0, pero los binarios oficiales incluyen módulos enterprise bajo una licencia aparte, que se desbloquean con una clave.
- Intlayer es MIT (Studio: Apache 2.0 + Commons Clause) de principio a fin: librería, CLI, editor visual, backend del CMS y dashboard. En modo self-hosted el backend no tiene límite de asientos, palabras ni proyectos, y la IA funciona con tu propio proveedor. Solo apunta a frameworks JavaScript y no tiene memoria de traducción.

- [Guía de self-hosting de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)

## ¿Todavía necesitas un TMS?

<iframe title="Todo sobre i18n: la guía completa de la internacionalización web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Un TMS asume un catálogo central por locale, editado fuera del código por personas que no usan Git. Cuando eso se cumple, es la herramienta adecuada.

Probablemente lo necesitas si:

- traductores o agencias hacen la mayor parte del trabajo y necesitan memoria de traducción y glosarios;
- el producto abarca varias plataformas: web, iOS y Android nativos, correos del backend, documentos;
- una revisión legal o de marca debe aprobar cada string antes de la release.

Probablemente puedes prescindir de él si:

- los desarrolladores escriben los textos y revisan las traducciones en pull requests;
- un modelo de IA produce el primer borrador de cada locale;
- la app está hecha con un solo framework JavaScript.

En ese segundo caso, las tareas del TMS pasan al repo. El contenido vive junto al componente, la CLI completa los locales que faltan con tu propia clave de IA, la CI falla si falta una traducción, y un editor visual o un CMS cubre a quienes no escriben código. Ese es el funcionamiento en torno al cual está construido el [TMS de Intlayer](https://intlayer.org/tms).

- [TMS de Intlayer](https://intlayer.org/tms)
- [Automatizar traducciones en CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_in_ci_cd_pipelines.md)
- [i18n por componente o centralizada](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/per-component_vs_centralized_i18n.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Qué diferencia hay entre un TMS y una herramienta TAO?">

Una herramienta TAO (traducción asistida por ordenador, o CAT tool) es el editor en el que trabaja el traductor, con memoria de traducción y sugerencias de términos. Un TMS gestiona todo el flujo a su alrededor: proyectos, archivos, personas, plazos y entrega. La mayoría de los TMS modernos incluyen un editor TAO.

</Question>

<Question title="¿Qué diferencia hay entre un TMS y un CMS?">

Un CMS gestiona contenido: páginas, artículos, datos de producto, normalmente primero en un solo idioma. Un TMS gestiona la traducción de contenido que vive en otro sitio. Los CMS headless con localización integrada, como el Intlayer Studio, difuminan la frontera para el contenido de una app.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

</Question>

<Question title="¿Existe un sistema de gestión de traducciones gratis?">

Weblate e Intlayer son gratis en self-hosting, sin límite de uso. La versión self-hosted de Tolgee es gratis para la parte Apache-2.0. Crowdin es gratis para proyectos open source públicos, y varios TMS alojados tienen un pequeño plan gratuito.

</Question>

<Question title="¿Qué TMS es mejor para desarrolladores?">

Depende de quién traduce. Si son traductores, elige el TMS con la mejor integración Git para tu stack y un contador que encaje con tu ritmo de releases. Si son los desarrolladores y la IA, una librería con traducción con IA en la CLI elimina por completo el paso de sincronización. Las [páginas de alternativas](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/crowdin.md) comparan las opciones principales.

- [páginas de alternativas](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## Para ir más lejos

- [Alternativa a Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/crowdin.md)
- [Alternativa a Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/Lokalise.md)
- [Alternativa a Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/phrase.md)
- [Herramientas de localización de software para apps JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/software_localization_tools.md)
- [Qué es la internacionalización](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/what_is_internationalization.md)
