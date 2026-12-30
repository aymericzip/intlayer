---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "Alternativa open source a Crowdin para apps JavaScript"
description: "¿Buscas una alternativa más barata a Crowdin? Intlayer es open source, se autoaloja gratis y traduce con tus propias claves de IA. Precios, límites, migración."
keywords:
  - alternativa a crowdin
  - alternativas a crowdin
  - alternativa open source a crowdin
  - precios de crowdin
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Versión inicial
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Una alternativa open source a Crowdin para apps JavaScript

Crowdin es un TMS (translation management system) maduro. Lee casi cualquier formato de archivo, reúne una gran comunidad de traductores y es gratuito para proyectos open source públicos. Si localizas una app móvil, un backend PHP y un centro de ayuda en un mismo lugar, es difícil de reemplazar.

Esta página cubre un caso más concreto: una app JavaScript o TypeScript en la que un modelo de IA produce ya la mayoría de las traducciones y los desarrolladores las revisan. Ahí, un TMS alojado añade un paso de sincronización, una factura por palabra y una segunda copia de tu contenido junto al código.

## Tabla de contenidos

<TOC/>

## Respuesta corta

Quédate con Crowdin si:

- también traduces contenido que no es JavaScript: XML de Android, strings de iOS, PHP, documentos de Office;
- traductores voluntarios o de agencia trabajan cada día en el editor de Crowdin;
- tu proyecto es público y open source, así que el plan Free lo cubre.

Mira Intlayer si:

- tu app funciona con React, Next.js, Vue, Nuxt, Svelte, Angular, Solid u otro framework JavaScript;
- la IA hace la mayor parte de la traducción y prefieres pagar al proveedor del modelo antes que a una plataforma por palabra;
- necesitas autoalojarte, o quieres el contenido tipado y revisado en la codebase.

## Cuánto cuesta Crowdin

Crowdin factura por hosted words: las palabras de tus archivos fuente multiplicadas por el número de idiomas de destino. Un archivo de 500 palabras en un proyecto con 10 idiomas de destino consume 5.000 hosted words.

Planes publicados en la página de precios de Crowdin el 10 de diciembre de 2026:

| Plan     | Precio (facturación anual) | Hosted words                                    |
| :------- | :------------------------- | :---------------------------------------------- |
| Free     | 0 $                        | 40.000, un proyecto privado, proyectos públicos |
| Pro      | desde 75 $/mes             | 80.000                                          |
| Team     | desde 450 $/mes            | 500.000                                         |
| Business | bajo petición              | a medida                                        |

Una app con 8.000 palabras fuente en 10 idiomas ya llena el plan Pro, y cada nuevo locale vuelve a sumar todo el texto fuente.

## Crowdin y las bibliotecas i18n

Crowdin financia buena parte del ecosistema i18n de JavaScript:

- `next-intl` mostraba a Crowdin como partner en su README hasta la versión 4.15;
- el README de Lingui lleva un logo de partner de Crowdin, y su segundo committer más activo es engineering lead en Crowdin;
- Crowdin patrocina al mantenedor de `vue-i18n` en GitHub.

Crowdin no compró estos proyectos, y siguen bajo licencia MIT. Esa financiación los mantiene vivos, y también orienta su roadmap. Crowdin gana dinero con las palabras almacenadas y procesadas en su plataforma, así que una biblioteca que tradujera tu app gratis, dentro de tu repo y con tu propio modelo, competiría con su producto principal.

Intlayer no vende nada por palabra. El comando `fill` llama al modelo con tu propia clave, y el CMS autoalojado es el mismo código que la versión cloud, sin límites.

## Qué hace Intlayer de otra forma

<iframe title="Editor Visual + CMS para tu aplicación web: Intlayer explicado" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer empezó como biblioteca i18n y fue creciendo con un CMS alrededor. Las piezas que sustituyen a un TMS:

- Cada componente declara su contenido en un archivo `.content.ts` o JSON junto a él. Los tipos se generan a partir de ese contenido, así que un locale que falta rompe el build, y no hay ningún proyecto remoto que sincronizar.
- `npx intlayer fill` traduce los campos nuevos o modificados con tu propia clave de OpenAI, Anthropic, Mistral o Gemini, o con un modelo local mediante Ollama o LM Studio. Pagas directamente al proveedor.
- El CMS y el editor visual se distribuyen como imágenes Docker, ya sea un contenedor todo en uno o un stack de Compose. Todo está bajo Apache-2.0 + Commons Clause, sin límite de asientos, palabras ni proyectos.
- En el editor visual haces clic en un texto de tu app en ejecución y lo editas. El cambio se escribe en el archivo de contenido correcto y pasa por tu revisión habitual.
- En CI, `intlayer test` lista las traducciones que faltan, e `intlayer scan` audita una página desplegada: `hreflang`, enlaces canónicos, `<html lang>` y cuánto contenido de otros locales viaja en el JavaScript.
- Los adaptadores de compatibilidad mantienen las API de `next-intl`, `vue-i18n`, Lingui, `react-i18next` y `react-intl`, y tus archivos JSON o PO se quedan donde están.

- [guía de autoalojamiento](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)
- [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [comando scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/scan.md)
- [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)

## Lado a lado

|                      | Crowdin                                         | Intlayer                                  |
| :------------------- | :---------------------------------------------- | :---------------------------------------- |
| Licencia             | Plataforma propietaria, CLI y SDK open source   | MIT (Studio: Apache 2.0 + Commons Clause) |
| Alojamiento          | Cloud de Crowdin                                | Autoalojado gratis, o cloud de Intlayer   |
| Facturación          | Hosted words, según el plan                     | Gratis autoalojado, factura de tu modelo  |
| Traducción con IA    | Integrada, según los planes de Crowdin          | Tu propia clave o un modelo local         |
| Fuente de verdad     | Proyecto de Crowdin, sincronizado con el repo   | El repo y, opcionalmente, el CMS          |
| Tipado               | Depende de tu biblioteca i18n                   | Generado a partir del contenido           |
| Edición en contexto  | Sí                                              | Sí, escribe en los archivos de contenido  |
| Formatos de archivo  | Decenas: JSON, XLIFF, PO, Android, iOS, Office… | JSON, PO, `.content.ts`, Markdown         |
| Plataformas          | Cualquiera                                      | Solo frameworks JavaScript                |
| Traductores humanos  | Marketplace de proveedores y comunidad          | Tus propios revisores                     |
| Auditoría i18n y SEO | No                                              | `intlayer scan`, extensión de Chrome      |

## Dónde se queda corto Intlayer

- Solo cubre frameworks JavaScript. No hay soporte para PHP, Ruby, Python, Java, .NET, iOS nativo ni Android nativo. React Native y Expo sí están soportados.
- No hay memoria de traducción, gestor de glosarios ni marketplace de proveedores. La terminología y el tono van en el prompt `applicationContext` de la configuración de IA.
- Autoalojarse no cuesta nada en licencias, pero las copias de seguridad, las actualizaciones, el servidor de correo y la factura del modelo corren de tu cuenta.
- El ecosistema es más pequeño. Crowdin tiene años de integraciones con herramientas de diseño, centros de ayuda y agencias de traducción.

## Migrar desde Crowdin

<Steps>
<Step number={1} title="Descarga tus traducciones por última vez">

Ejecuta `crowdin download` para que tu repo tenga la última versión de cada locale.

</Step>
<Step number={2} title="Mantén tu biblioteca actual">

Instala el adaptador de compatibilidad de tu biblioteca, o el plugin de sincronización JSON o PO. Los componentes y los archivos de mensajes se quedan como están.

- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md)
- [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md)

</Step>
<Step number={3} title="Traduce desde tu máquina y después desde la CI">

Añade un proveedor de IA en `intlayer.config.ts`, ejecuta `npx intlayer fill` y revisa el diff. Después ejecuta el mismo comando en CI en cada pull request.

- [guía de CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md)

</Step>
<Step number={4} title="Dale un editor a quien no programa, si lo necesita">

Inicia el editor visual para el contenido que gestionan los desarrolladores, o autoaloja el CMS para el contenido que gestiona un equipo de marketing.

</Step>
</Steps>

<iframe title="Cómo automatizar tus traducciones JSON de next-intl usando Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Preguntas frecuentes

<FAQ>

<Question title="¿Crowdin es open source?">

No. La plataforma es propietaria. Su CLI y varios SDK son open source en GitHub, y los proyectos open source públicos pueden usar la plataforma gratis.

</Question>

<Question title="¿Existe una alternativa gratuita a Crowdin?">

Para apps JavaScript, Intlayer autoalojado es gratis y sin límite de uso: solo pagas a tu proveedor de IA. Para cualquier formato de archivo, Weblate es un TMS totalmente open source bajo GPL, más cercano a cómo funciona Crowdin. Tolgee es open core: la mayor parte del código es Apache-2.0, y las funciones enterprise necesitan una clave de licencia.

</Question>

<Question title="¿Hay una alternativa más barata a Crowdin que use IA en lugar de traductores humanos?">

Sí. Con Intlayer, la llamada a la IA va directamente de tu máquina o tu CI a tu proveedor, así que una traducción cuesta lo que el modelo cobra por los tokens, sin recargo por palabra.

</Question>

<Question title="¿Crowdin o Lokalise?">

Ambos son TMS alojados que facturan por palabras, con un contador distinto. Crowdin cuenta hosted words, las palabras almacenadas por los idiomas de destino. Lokalise cuenta processed words, cada palabra creada o actualizada, incluso por IA o traducción automática. Un contenido estable favorece el modelo de Lokalise; las actualizaciones frecuentes favorecen el de Crowdin. Consulta la [alternativa a Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/Lokalise.md).

- [alternativa a Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="¿Puedo mantener next-intl, Lingui o vue-i18n?">

Sí. Los adaptadores de compatibilidad mantienen su API, así que puedes adoptar primero la CLI, el editor y el CMS, y migrar los componentes más adelante si quieres.

</Question>

</FAQ>

## Para ir más lejos

- [Alternativa a Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/phrase.md)
- [Alternativa a Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/l10n_platform_alternative/Lokalise.md)
- [Automatizar traducciones en CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)
- [La mejor biblioteca i18n para React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_react_i18n_library.md)
