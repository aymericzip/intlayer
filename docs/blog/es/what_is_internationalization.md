---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "Significado de i18n: ¿qué es la internacionalización? (vs l10n)"
description: "i18n significa internacionalización: i, 18 letras, n. Qué abarca y en qué se diferencia de l10n, g11n y t9n, con ejemplos de código y errores habituales."
keywords:
  - significado de i18n
  - qué significa i18n
  - qué es i18n
  - i18n
  - i18n vs l10n
  - l10n
  - Internacionalización
  - Localización
  - Blog
  - Desarrollo web
  - multilingüe
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# Significado de i18n: qué es la internacionalización y en qué se diferencia de l10n

**i18n** es la abreviatura de internacionalización (en inglés, internationalization): la primera letra i, la última letra n y las 18 letras que hay entre ellas. Consiste en construir el software para que pueda adaptarse a cualquier idioma y región (textos, fechas, números, monedas, dirección del texto) sin cambiar su código.

<iframe title="Todo sobre i18n: la guía completa de la internacionalización web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Tabla de contenidos

<TOC/>

## ¿Qué significa i18n?

"i18n" es un numerónimo: una palabra acortada a su primera letra, el número de letras eliminadas y su última letra. Los desarrolladores lo usan porque la palabra completa es larga de escribir. Otros habituales son l10n (localización) y a11y (accesibilidad).

En la práctica, una app internacionalizada mantiene sus textos y formatos fuera del código. En lugar de una etiqueta escrita a mano:

```jsx
<button>Submit</button>
```

el componente lee una clave y la app carga el diccionario adecuado para el idioma del usuario:

```jsx
<button>{t("submit_button")}</button>
```

Para añadir japonés, añades un diccionario en japonés y dejas el componente como está.

## i18n vs l10n, g11n y t9n

| Término | Significa            | Qué abarca                                                                                                               | Ejemplo                                                                    |
| :------ | :------------------- | :----------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------- |
| i18n    | internacionalización | Preparar el código para cualquier locale: strings extraídos, formato según el locale, maquetación de derecha a izquierda | Sustituir `<button>Submit</button>` por `t("submit_button")`               |
| l10n    | localización         | Adaptar el producto a un locale: textos traducidos, formatos locales, imágenes, contenido legal                          | Publicar la versión francesa con "Envoyer" y fechas en formato día/mes/año |
| g11n    | globalización        | La estrategia global para vender en varios mercados, que combina i18n y l10n                                             | Decidir lanzar en Alemania y Japón, y luego hacer el trabajo para ambos    |
| t9n     | traducción           | Convertir un texto de un idioma a otro. Es una parte de la l10n                                                          | Traducir "Submit" por "Envoyer"                                            |

La i18n se hace una vez, sobre todo por parte de los desarrolladores. La l10n se repite para cada nuevo locale, a menudo por parte de traductores. Piensa en la i18n como fabricar un coche cuyo volante puede ir a cualquiera de los dos lados, y en la l10n como pasar el volante a la derecha para vender el coche en el Reino Unido.

## Cómo se ve la i18n en el código

Una versión mínima, sin biblioteca:

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

Las apps reales necesitan más: plurales, carga diferida por página y por locale, claves tipadas, routing por locale. De eso se encargan las bibliotecas de i18n. Para elegir una para tu stack:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_react_i18n_library.md)
- [Vue y Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_vue_i18n_library.md)
- [Svelte y SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_solid_i18n_library.md)
- [Next.js: next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [Cómo traducir tu app a varios idiomas](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_translate_an_app.md)

## ¿Qué hay que internacionalizar?

1. Texto: títulos, texto del cuerpo, botones, placeholders.
2. Mensajes de error: "Invalid email address" pasa a ser "Adresse e-mail non valide" en francés.
3. Emails y notificaciones: restablecimiento de contraseña, confirmaciones de pedido, notificaciones push.
4. Etiquetas de accesibilidad: los textos `alt` y los valores de `aria-label`, para que los lectores de pantalla hablen el idioma del usuario.
5. Números: "1,000.50" en Estados Unidos, "1.000,50" en Alemania.
6. Monedas: cambian el símbolo, su posición y los separadores ("$1,000.50" vs "1.000,50 €"). Convertir el importe en sí es una decisión de precios que queda fuera de la i18n.
7. Unidades: 68 °F para los usuarios de Estados Unidos, 20 °C para casi todos los demás.
8. Dirección del texto: el árabe y el hebreo se leen de derecha a izquierda, así que la maquetación tiene que reflejarse en espejo.
9. Fechas y horas: "12/25/2026, 3:00 PM" en Estados Unidos, "25/12/2026 15:00" en Francia.
10. Zonas horarias: un webinar a las 3:00 PM EST son las 8:00 PM GMT para alguien que lo ve desde Londres.

## Por qué importa la i18n

Las personas que no leen inglés solo pueden usar tu producto si habla su idioma, y las fechas, precios y unidades en su propio formato se leen mejor sin errores. Los buscadores también pueden posicionar cada versión de idioma en su propio mercado, siempre que las URLs, las etiquetas `hreflang` y `<html lang>` estén bien configuradas. Consulta [SEO e i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/internationalization_and_SEO.md) y la [guía de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/hreflang_guide_multilingual_seo.md).

- [SEO e i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/internationalization_and_SEO.md)
- [Guía de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/hreflang_guide_multilingual_seo.md)

## Retos habituales de la i18n

![i18n pain illustration](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- Mantenimiento: cada cambio de contenido tiene que llegar a todos los idiomas, o las versiones se desincronizan.
- Concatenación de strings: `"Hello, " + username + "!"` se rompe en idiomas con otro orden de palabras. Usa placeholders como `Hello, {username}!`.
- Plurales: el inglés tiene dos formas, el árabe seis y el japonés una. Usa ICU MessageFormat o la API de plurales de tu biblioteca. Consulta [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/icu_message_format.md).
- Longitud del texto: los strings en alemán suelen ser más largos que en inglés, así que los botones de ancho fijo se desbordan.
- Codificación: usa UTF-8 en todas partes, o los alfabetos no latinos se convierten en texto ilegible.
- Cambio de idioma: los usuarios esperan cambiar de idioma sin recargar la app ni volver a iniciar sesión.
- Soporte de derecha a izquierda: añadir RTL tarde obliga a rehacer la maquetación.
- Significado cultural: iconos, colores y gestos no significan lo mismo en todas partes.

- [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/icu_message_format.md)

## Buenas prácticas

- Planifica la i18n desde el primer commit. Añadirla después significa buscar strings escritos a mano por toda la codebase.
- Usa una biblioteca. Plurales, interpolación y formato son problemas ya resueltos.
- No dejes ningún texto escrito a mano en los componentes. Una regla de lint puede imponerlo.
- Usa las APIs `Intl` para fechas, números, monedas y listas en lugar de formatearlos a mano. Consulta [formato de fechas, horas y números](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/date_time_number_formatting_locales.md).
- Detecta las traducciones que faltan en la CI, antes de que lleguen a los usuarios. Consulta [detectar traducciones que faltan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/detecting_missing_translations.md).
- Da contexto a los traductores: capturas de pantalla, un editor visual o un entorno de previsualización evitan traducciones que no encajan en la UI.

- [Formato de fechas, horas y números](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/date_time_number_formatting_locales.md)
- [Detectar traducciones que faltan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/detecting_missing_translations.md)

## Archivos de traducción vs un CMS

Para un blog o un sitio de marketing, un CMS como WordPress, Wix o Drupal suele gestionar varios idiomas de serie. Para una aplicación con lógica de negocio, el contenido suele vivir en archivos de traducción dentro de la codebase, gestionados por una biblioteca de i18n.

Los archivos de traducción tienen un inconveniente: un cambio de contenido requiere un cambio de código y un despliegue. Pasar el contenido a un CMS headless lo resuelve, pero tiene sus propios costes:

- No todos los CMS soportan bien varios idiomas, así que se acumulan plugins y apaños.
- Los locales se configuran dos veces, una en el CMS y otra en la app.
- El contenido repartido entre el CMS y el código es más difícil de mantener coherente.
- Los planes premium de los CMS y los complementos de i18n cuestan dinero.

Elige en función de quién edita el contenido. Si lo hacen los desarrolladores, basta con archivos en el repositorio. Si lo hace un equipo de contenido, prevé un CMS o un editor conectado a tus archivos de traducción.

## Preguntas frecuentes

<FAQ>

<Question title="¿Qué significa i18n?">

Internacionalización. El "18" sustituye a las 18 letras que hay entre la primera "i" y la última "n".

</Question>

<Question title="¿Cómo se pronuncia i18n?">

En inglés se suele leer "i-eighteen-n"; en español se oye "i-dieciocho-n". Hay quien dice directamente "internacionalización".

</Question>

<Question title="¿Cuál es la diferencia entre i18n y l10n?">

La i18n prepara el código para soportar cualquier locale. La l10n (localización) adapta el producto a un locale concreto, traduciendo el texto y aplicando los formatos locales.

</Question>

<Question title="¿La i18n es lo mismo que la traducción?">

No. La traducción (t9n) es solo el texto. La i18n también abarca plurales, fechas, números, monedas, dirección del texto y la estructura del código que permite cambiar todo eso.

</Question>

<Question title="¿Se puede añadir i18n más tarde a una app existente?">

Sí, pero cuesta más que empezar con ella: hay que encontrar y extraer cada string escrito a mano, y las maquetaciones pensadas para un solo idioma suelen necesitar cambios para textos más largos o escrituras de derecha a izquierda.

</Question>

</FAQ>
