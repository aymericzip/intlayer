---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "Alternativa open source a Lokalise para apps JavaScript"
description: "Lokalise ahora cobra por palabras procesadas, IA incluida. Intlayer es una alternativa open source para apps JS: self-hosted, tus propias claves de IA, contenido tipado."
keywords:
  - alternativa a lokalise
  - competidores de lokalise
  - precios de lokalise
  - alternativa open source a lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Versión inicial
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Una alternativa open source a Lokalise para apps JavaScript

Lokalise se hizo un nombre como el sistema de gestión de traducciones (TMS) que a los desarrolladores no les importaba usar: un editor limpio, una API sólida, un plugin de Figma y actualizaciones over-the-air para apps móviles. Para un equipo de producto que publica web, iOS y Android desde un mismo conjunto de claves, lo sigue haciendo bien.

Lokalise ahora cobra por palabras procesadas, y la traducción con IA cuenta para ellas. Si la IA produce la mayoría de tus traducciones, pagas la tarifa por palabra de tu plan por un trabajo que cuesta mucho menos en el proveedor del modelo.

## Índice

<TOC/>

## Respuesta corta

Quédate con Lokalise si:

- publicas apps nativas de iOS y Android y dependes de las actualizaciones de strings over-the-air;
- los diseñadores trabajan los textos en Figma antes de que los desarrolladores escriban código;
- quieres una plataforma alojada, sin infraestructura que mantener.

Mira Intlayer si:

- tu producto es una app web hecha con React, Next.js, Vue, Nuxt, Svelte, Angular u otro framework JavaScript;
- la IA hace la mayor parte de la traducción y lo que pagas es la cuota de palabras procesadas;
- quieres el contenido tipado en la codebase, o necesitas alojarlo tú mismo.

## Cómo cobra Lokalise ahora

Los planes de Lokalise se basan en palabras procesadas, no en claves ni en asientos. Según su centro de ayuda, una palabra cuenta cuando una operación crea o actualiza contenido en el idioma base o en un idioma de destino, ya sea a mano, por importación, con IA o con traducción automática. Una clave borrada que se vuelve a importar cuenta otra vez.

Planes publicados en la página de precios de Lokalise el 10 de diciembre de 2026:

| Plan       | Precio        |
| :--------- | :------------ |
| Explorer   | 149 $/mes     |
| Growth     | 379 $/mes     |
| Advanced   | 1.049 $/mes   |
| Enterprise | bajo consulta |

Para un equipo que traduce primero con IA, cada cambio en el texto fuente que lanza una nueva pasada de IA vuelve a contar las palabras, y el precio de la traducción con IA sigue al plan, no al coste real del modelo.

## El mismo ciclo con Intlayer

<iframe title="Editor Visual + CMS para tu aplicación web: Intlayer explicado" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer mantiene el ciclo dentro de tu repo y tu CI:

- Cada componente tiene un archivo `.content.ts` o JSON con todos los locales. Los tipos se generan, así que `tsc` detecta una clave que falta y el build detecta un locale que falta.
- `npx intlayer fill` envía solo los campos nuevos o modificados a tu proveedor (OpenAI, Anthropic, Mistral, Gemini) o a un modelo local mediante Ollama o LM Studio. Un archivo de journal registra lo que ya está traducido, así que un texto sin cambios nunca se envía dos veces.
- Quienes no programan editan el texto en el editor visual, que funciona sobre tu app y escribe los cambios en los archivos de contenido. El CMS gestiona el contenido que debe cambiar sin deploy.
- Puedes usar el cloud de Intlayer, o alojar tú mismo el CMS y el editor con Docker. La versión self-hosted es Apache-2.0 + Commons Clause, sin límite de asientos, palabras ni proyectos.
- `intlayer scan` audita una página desplegada: `hreflang`, enlaces canónicos, `<html lang>` y contenido de otros locales que se cuela en el bundle JavaScript, algo que un TMS no revisa.

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md)
- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [guía de self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)
- [comando scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/scan.md)

## Lado a lado

|                        | Lokalise                                       | Intlayer                                    |
| :--------------------- | :--------------------------------------------- | :------------------------------------------ |
| Licencia               | Propietaria                                    | Apache-2.0 (CMS: Commons Clause)            |
| Alojamiento            | Cloud de Lokalise                              | Self-hosted gratis, o cloud de Intlayer     |
| Facturación            | Palabras procesadas, según el plan             | Gratis en self-hosted, factura de tu modelo |
| Traducción con IA      | Integrada, cuenta como palabras procesadas     | Tu propia clave o un modelo local           |
| Fuente de verdad       | Proyecto de Lokalise, sincronizado con el repo | El repo y, opcionalmente, el CMS            |
| Tipado                 | Depende de tu librería i18n                    | Generado a partir del contenido             |
| Herramientas de diseño | Plugin de Figma                                | Ninguna                                     |
| Móvil                  | SDK de iOS y Android, over-the-air             | Solo React Native y Expo                    |
| Plataformas            | Todas                                          | Solo frameworks JavaScript                  |
| Auditoría i18n y SEO   | No                                             | `intlayer scan`, extensión de Chrome        |

## Dónde se queda corto Intlayer

- Solo cubre frameworks JavaScript: nada de iOS ni Android nativos, ni de PHP, Ruby, Python, Java o .NET.
- No hay integración con herramientas de diseño, así que los textos escritos en Figma hay que pasarlos a mano.
- No hay memoria de traducción ni gestor de glosarios. La terminología y el tono van en el prompt `applicationContext`.
- Alojarlo tú mismo requiere tiempo de mantenimiento. Si no quieres operar nada, usa la versión cloud o quédate en un TMS alojado.

## Preguntas frecuentes

<FAQ>

<Question title="¿Qué conviene más a un equipo liderado por desarrolladores: una librería i18n open source o un TMS?">

Para un equipo donde los desarrolladores escriben y revisan los textos, una librería con traducción con IA en la CLI suele ganar: una sola fuente de verdad, sin sincronización y con tipos en cada clave. Un TMS se justifica cuando quienes no programan traducen la mayor parte del contenido, o cuando el producto abarca plataformas que la librería no cubre.

</Question>

<Question title="¿Cuáles son los principales competidores de Lokalise?">

TMS alojados: Crowdin, Phrase, Transifex, Smartling. Open source: Weblate bajo GPL, y Tolgee, que es open core. Para apps JavaScript que traducen con IA, Intlayer sustituye el TMS por una librería, una CLI y un CMS que puedes alojar tú.

</Question>

<Question title="¿Qué plataforma de traducción le conviene a una startup sin equipo de operaciones?">

Una alojada. Con Intlayer eso significa la versión cloud, o solo la CLI: `fill` y `test` se ejecutan en tu CI actual sin servidor. Alojarlo tú es gratis, pero te hace responsable de copias de seguridad y actualizaciones.

</Question>

<Question title="¿Puedo migrar desde Lokalise sin reescribir mis componentes?">

Sí. Descarga tus archivos de Lokalise y usa el adaptador de compatibilidad de tu librería (`react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui) o el plugin de sincronización JSON. Tus componentes mantienen su API actual.

- [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)
- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md)

</Question>

</FAQ>

## Para ir más lejos

- [Alternativa a Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/crowdin.md)
- [Alternativa a Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/phrase.md)
- [Automatizar traducciones en CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_in_ci_cd_pipelines.md)
- [Detectar traducciones que faltan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/detecting_missing_translations.md)
