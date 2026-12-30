---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "Alternativa open source a Phrase Strings para apps JS"
description: "Phrase Strings frente a Intlayer para apps JavaScript: modelo de precios, flujo de trabajo del desarrollador, traducción con IA y tus propias claves, self-hosting y límites."
keywords:
  - alternativa a phrase
  - alternativa a phrase strings
  - alternativa a memsource
  - phrase tms
  - tms open source
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - phrase
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Versión inicial
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
---

# Una alternativa open source a Phrase Strings para apps JavaScript

Phrase son dos productos bajo una misma marca. Memsource, un sistema de gestión de traducciones (TMS) para documentos, compró Phrase, una herramienta basada en claves para strings de software, en enero de 2021. Las marcas se fusionaron en septiembre de 2022: Memsource pasó a ser Phrase TMS y el producto original pasó a ser Phrase Strings.

Esa historia explica para quién está hecho Phrase: equipos de localización que gestionan la traducción como un departamento, con agencias, memorias de traducción, puntuación de calidad y workflows que abarcan documentos, apps y contenido de marketing. Muchos equipos no se parecen en nada a eso: unos pocos desarrolladores publican una app JavaScript y traducen casi todo con IA.

## Índice

<TOC/>

## Respuesta corta

Quédate con Phrase si:

- un equipo de localización coordina agencias y traductores freelance, con memoria de traducción y puntuación de calidad;
- traduces documentos, archivos de InDesign o subtítulos además de tu app;
- compras exige un proveedor enterprise con SSO, registros de auditoría y contrato de soporte.

Mira Intlayer si:

- los desarrolladores son responsables de las traducciones y no hay un departamento de localización que equipar;
- tu app corre en React, Next.js, Vue, Nuxt, Svelte, Angular u otro framework JavaScript;
- quieres traducción con IA facturada por tu proveedor de modelos, y la opción de alojarlo todo tú mismo.

## Cómo gana dinero Phrase

Phrase vende sus planes en tres líneas: empresas, desarrolladores y diseñadores, y freelancers y LSP. Su página de precios también vende traducción profesional a través de la plataforma, desde 0,06 US$ por palabra (consultado el 10 de diciembre de 2026).

Es un negocio legítimo, y la plataforma está construida a su alrededor: borradores con IA, puntuaciones de calidad que marcan segmentos para revisión humana y proveedores a un clic. Si tu app solo necesita traducción con IA revisada por el desarrollador que escribió la funcionalidad, pagas por un pipeline que no usas.

## El flujo del desarrollador, comparado

Con Phrase Strings, el código guarda las claves y la plataforma guarda el texto. Un ciclo típico:

1. Un desarrollador añade claves a un archivo JSON o YAML y las sube con la CLI de Phrase o la sincronización con GitHub.
2. Traductores o la IA completan los demás locales en Phrase.
3. El desarrollador descarga las traducciones antes de la release.

Con Intlayer, el ciclo se queda en el repo:

1. Un desarrollador escribe el componente y su archivo `.content.ts`, o deja que `npx intlayer extract` saque los strings del componente.
2. `npx intlayer fill` traduce los locales que faltan con tu propia clave de IA.
3. `npx intlayer test` hace fallar la CI si todavía falta un locale.

<iframe title="Cómo automatizar tus traducciones JSON de next-intl usando Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Sin paso de sincronización no hay conflictos entre el repo y la plataforma, ni releases bloqueadas por un pull que nadie ejecutó. Quienes no programan siguen teniendo una interfaz: el editor visual edita la app en ejecución y escribe en los archivos de contenido, y el CMS edita el contenido que cambia sin deploy.

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)
- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md)
- [comando test](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/test.md)
- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)

## Lado a lado

|                           | Phrase Strings                                       | Intlayer                                     |
| :------------------------ | :--------------------------------------------------- | :------------------------------------------- |
| Pensado para              | Equipos de localización, agencias, empresas          | Desarrolladores que publican apps JavaScript |
| Licencia                  | Propietaria                                          | MIT (Studio: Apache 2.0 + Commons Clause)    |
| Alojamiento               | Cloud de Phrase                                      | Self-hosted gratis, o cloud de Intlayer      |
| Traducción con IA         | Integrada, según los planes de Phrase                | Tu propia clave o un modelo local            |
| Traducción humana         | Vendida en la plataforma, desde 0,06 US$ por palabra | Tus propios revisores                        |
| Memoria de traducción, QA | Sí                                                   | No                                           |
| Fuente de verdad          | Proyecto de Phrase, sincronizado con el repo         | El repo y, opcionalmente, el CMS             |
| Tipado                    | Depende de tu librería i18n                          | Generado a partir del contenido              |
| Agentes de IA             | Servidor MCP                                         | Servidor MCP, Agent Skills, LSP              |
| Documentos                | Sí, a través de Phrase TMS                           | Solo Markdown (`intlayer doc translate`)     |
| Plataformas               | Todas                                                | Solo frameworks JavaScript                   |
| Auditoría i18n y SEO      | No                                                   | `intlayer scan`, extensión de Chrome         |

## Dónde se queda corto Intlayer

- No tiene ninguna de las herramientas de las que depende un equipo de localización: ni memoria de traducción, ni gestor de glosarios, ni puntuación de calidad, ni gestión de proveedores. La terminología y el tono van en el prompt `applicationContext`.
- Markdown es el único formato de documento. Word, InDesign y los subtítulos no están soportados.
- Solo cubre frameworks JavaScript: nada de PHP, Ruby, Python, Java, .NET, iOS nativo ni Android nativo. React Native y Expo están soportados.
- Si lo alojas tú, las copias de seguridad, las actualizaciones y la factura del modelo corren de tu cuenta.

## Qué cubre «gratis»

Intlayer es MIT (Studio: Apache 2.0 + Commons Clause) de principio a fin: la librería, la CLI, el editor visual, el backend del CMS y el dashboard. En modo self-hosted, el backend desactiva la facturación por completo: sin límite de asientos, proyectos ni almacenamiento, y la IA funciona con la configuración de tu propio proveedor. El cloud alojado de Intlayer tiene planes de pago para equipos que prefieren no gestionar servidores.

Sigues pagando dos cosas: la máquina donde corre y los tokens que consume tu modelo.

- [guía de self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Phrase y Memsource son lo mismo?">

Memsource compró Phrase en enero de 2021, y las dos marcas se fusionaron en septiembre de 2022. Memsource TMS pasó a ser Phrase TMS, y el producto Phrase original pasó a ser Phrase Strings.

</Question>

<Question title="¿Hay una alternativa open source a Phrase?">

Para apps JavaScript, Intlayer sustituye a Phrase Strings y se puede alojar por tu cuenta bajo Apache-2.0 + Commons Clause. Para traducción de documentos y workflows TMS clásicos, Weblate es totalmente open source bajo GPL. Tolgee es open core: la mayor parte del código es Apache-2.0 y las funciones enterprise requieren una clave de licencia.

</Question>

<Question title="¿Intlayer se integra con un stack existente?">

Sí, si el stack es JavaScript. Los adaptadores de compatibilidad mantienen las API de `next-intl`, `vue-i18n`, `react-i18next`, `react-intl` y Lingui, y los plugins de sincronización dejan tus archivos JSON o PO como están.

- [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)

</Question>

<Question title="¿Puedo usar Phrase e Intlayer a la vez?">

Sí. Intlayer puede escribir su contenido en archivos JSON o PO, que Phrase Strings importa. Puedes mantener Phrase para los documentos de marketing y dejar que los desarrolladores gestionen la app con Intlayer.

</Question>

</FAQ>

## Para ir más lejos

- [Alternativa a Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/crowdin.md)
- [Alternativa a Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/Lokalise.md)
- [Automatizar traducciones en CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
