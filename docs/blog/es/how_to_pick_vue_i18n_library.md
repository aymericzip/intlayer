---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Vue i18n y Nuxt i18n: la mejor librería en 2027"
description: "vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide e Intlayer comparados para Vue 3 y Nuxt: tamaño del bundle, tipado de claves y SSR, con datos de benchmark."
keywords:
  - mejor librería i18n para vue
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - internacionalización vue
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - comparativa de librerías i18n vue
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# Vue i18n y Nuxt i18n: cómo elegir la mejor librería en 2027

"Vue i18n" es a la vez un término genérico y el nombre de la librería que instala casi todo el mundo. `vue-i18n` es una buena opción por defecto, pero no es la única, y las preguntas que deberían guiar la elección (SSR o no, cuántas páginas, quién escribe las traducciones) rara vez se plantean antes del `npm install`.

Esta guía cubre Vite + Vue 3 y Nuxt. Las cifras vienen del [benchmark de Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/vue.md) ejecutado el 5 de diciembre de 2026: la misma app Vite + Vue de 10 páginas construida con cada librería.

- [Benchmark de Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/vue.md)

## Respuesta corta

Estas opciones por defecto cubren la mayoría de los proyectos con Vue y Nuxt.

- **App Vite + Vue 3 con pocos locales**: `vue-i18n` en modo Composition API, con `@intlify/unplugin-vue-i18n` para el build solo de runtime. Tiene el ecosistema más grande, y cargar cada locale de forma diferida con `import()` basta a este tamaño.
- **App Nuxt que necesita rutas localizadas, `hreflang` y etiquetas SEO**: `@nuxtjs/i18n`. Envuelve `vue-i18n` y gestiona el routing, la detección del idioma y las etiquetas del head sin código.
- **Tus traducciones llegan en ICU desde un TMS o una agencia**: Tolgee lee ICU de forma nativa. `vue-i18n` usa su propia sintaxis de plurales y necesita un message compiler personalizado para ICU.
- **Quieres claves tipadas sin mantener un esquema**: Paraglide o Intlayer. Los dos generan los tipos a partir del contenido.
- **Tu contenido va más allá de las etiquetas de UI (markdown, enlaces dentro de frases) o lo traduce la IA**: Intlayer. Sus nodos de contenido aceptan markdown y HTML, e `intlayer fill` traduce los locales que faltan con tu propia API key.

## Tabla de contenidos

<TOC/>

## Seis preguntas a responder antes de comparar librerías

1. **¿SPA con Vite + Vue 3 o Nuxt?** En una SPA, el coste del catálogo es un problema de bundle de JS. En Nuxt también es un problema de payload HTML, porque los mensajes se serializan en el estado del SSR y se hidratan. Por eso la mayoría de las quejas de "vue-i18n es lento" vienen de apps Nuxt.
2. **¿Quién escribe las traducciones?** Desarrolladores, un TMS, una agencia que entrega strings ICU o un pipeline de IA. `vue-i18n` usa su propia sintaxis de plurales separados por barras verticales (pipe), no ICU. Eso importa si los strings vienen de fuera.
3. **¿Cuántos locales y páginas?** Con dos locales y cinco páginas puedes enviarlo todo. Con diez locales y cuarenta rutas no, y la estrategia de carga se convierte en el coste principal.
4. **¿Necesitas tipado en las claves?** `t("cart.totl")` compila en `vue-i18n` a menos que pases un genérico con el esquema de mensajes, y ese esquema choca con los catálogos cargados de forma diferida.
5. **¿Qué contiene el contenido?** Solo etiquetas de UI, o markdown, enlaces dentro de frases y bloques por locale. Con el contenido enriquecido es donde un `t()` que devuelve un string se vuelve incómodo.
6. **¿La CSP es una restricción?** El build por defecto de `vue-i18n` compila los mensajes en el navegador con `new Function`. Los builds solo de runtime necesitan `@intlify/unplugin-vue-i18n` para precompilar en tiempo de build.

Anota las respuestas. Todo lo que sigue se refiere a ellas.

## El panorama en una imagen

El ecosistema de Vue tiene menos librerías de i18n que React, y vienen de distintas olas de arquitectura.

![Historia de las librerías de i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Diccionarios en runtime (2015 a 2019): vue-i18n, @nuxt/i18n">

`vue-i18n` apareció en 2015 y desde entonces es la opción por defecto. `@nuxt/i18n` la envuelve con routing por locale, etiquetas SEO y carga diferida por locale. Los mensajes se compilan a funciones de render, en tiempo de build si añades el unplugin y en el navegador si no.

</Accordion>
<Accordion header="Formatos alternativos (2020): fluent-vue">

Los archivos `.ftl` de Mozilla Fluent aportaron una sintaxis de mensajes más amable, con variantes que tienen en cuenta la gramática. Sin tipado de claves, y el plugin de Vite carga todos los locales en todas las páginas.

</Accordion>
<Accordion header="Compilador y contenido colocado (2024 a 2026): Paraglide, Intlayer">

Paraglide genera una función por mensaje y deja que el bundler elimine el resto por tree-shaking. Intlayer declara el contenido por componente en archivos `.content.ts` y genera los tipos a partir de él.

</Accordion>
</AccordionGroup>

La [historia de la i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md) cubre cada ola en detalle.

- [Historia de la i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)

## La decisión más importante: dónde vive el contenido y cuándo se carga

Dos decisiones estructurales explican la mayor parte de la diferencia de bundle entre configuraciones:

- **Contenido centralizado o acotado.** Un `locales/en.json` para toda la app, o una declaración por componente.
- **Import estático o dinámico.** Todo al arrancar, o el locale activo (e idealmente la ruta activa) cargado bajo demanda.

El gráfico estima el payload de una app teórica de 1 a 10 páginas, traducida a entre 1 y 10 locales, con unos 30 KB de texto por página.

![Fuga de contenido teórica según la arquitectura](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`vue-i18n` soporta el eje dinámico: `setLocaleMessage` después de un `import()` significa que dejas de enviar nueve locales que nadie lee. Lo que no te da es el eje de las páginas. Un catálogo de locale es un único objeto, y cargarlo carga los textos de todas las páginas. En una SPA nadie lo nota. En Nuxt, con `@nuxtjs/i18n` y más de diez páginas, cada ruta lleva los strings de todas las demás rutas, y dos veces: en el chunk de JS y en el payload del SSR.

El [benchmark de Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/vue.md) lo mide como "fuga desde otras rutas" y "fuga desde otros locales". Si tu respuesta a la pregunta 3 fue "muchas páginas", esta sección pesa más que cualquier preferencia de API. El artículo [i18n por componente vs centralizada](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/per-component_vs_centralized_i18n.md) cubre el lado del mantenimiento de este mismo compromiso.

- [Benchmark de Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/vue.md)
- [i18n por componente vs centralizada](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/per-component_vs_centralized_i18n.md)

## Las candidatas

![Ecosistema de librerías de i18n para Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Librería       | Modelo de contenido                                             | Tipado de claves               | Formato de mensajes                          | Tamaño de la librería (gzip) |
| :------------- | :-------------------------------------------------------------- | :----------------------------- | :------------------------------------------- | :--------------------------- |
| Paraglide      | Funciones de mensaje generadas                                  | Generado                       | Propio                                       | 59.2 KB                      |
| `fluent-vue`   | Archivos `.ftl` (Mozilla Fluent)                                | No                             | Fluent                                       | 29.5 KB                      |
| `vue-i18n`     | Catálogos centrales por locale, bloques SFC `<i18n>` opcionales | Opcional (genérico de esquema) | Propio (plurales con pipe)                   | 27.3 KB                      |
| `@nuxtjs/i18n` | Igual que `vue-i18n`, más routing y etiquetas SEO               | Igual que `vue-i18n`           | Igual que `vue-i18n`                         | `vue-i18n` más el módulo     |
| `@tolgee/vue`  | Central, edición en contexto                                    | No                             | ICU                                          | 13.7 KB                      |
| `vue-intlayer` | `.content.ts` por componente                                    | Generado, activado por defecto | Intlayer (+ ICU, vue-i18n mediante `format`) | 5.3 KB                       |

El tamaño de la librería es el plugin más el composable en un componente vacío, tras el bundling y la minificación. Lee con cuidado la cifra de Paraglide: su código se genera en tu repositorio, así que la frontera entre librería y contenido no es la misma que en las demás.

Versiones: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. `@nuxtjs/i18n` no está en el benchmark.

### Lo que envía realmente una página

El tamaño de la librería por sí solo dice poco. Lo que descargan los usuarios es la librería más el contenido de la página. En la misma ejecución, la app sin i18n carga 43.4 KB de JavaScript por página (gzip).

- **`vue-i18n`**: 65.3 KB por página con namespaces por ruta y carga dinámica, y un 0% de contenido de otras páginas o de otros locales. Sin namespaces, el 90% del contenido traducido del bundle de una página pertenece a otras páginas.
- **`@tolgee/vue`**: 60.8 KB con carga dinámica. Los otros locales bajan al 0%, las otras páginas se quedan en el 90%.
- **`fluent-vue`**: 174.0 KB con su configuración por defecto, todos los locales y todas las páginas en cada bundle, la página más pesada de la ejecución.
- **Intlayer**: su build dinámico midió lo mismo que el estático, 141.4 KB con todas las páginas y todos los locales en el bundle, en las cuatro versiones probadas desde septiembre. El benchmark todavía no ha confirmado la división por ruta en Vue, así que mídela en tu propia app.
- **Paraglide**: ejecución incompleta, sin cifra a nivel de página.

Varias apps de Vue solo se ejecutaron en parte, algo que los [resultados en bruto](https://github.com/intlayer-org/benchmark-i18n/tree/main) señalan para cada métrica.

- [Resultados en bruto](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Actividad de commits

Los commits muestran cuánto trabajo recibe cada proyecto. Los monorepos cuentan todos los paquetes que publican, así que lee la cifra como una señal de actividad, no de calidad.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## Descargas en npm

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

Las descargas premian las soluciones más antiguas, no las mejores. Una librería publicada hace años la sigue instalando cada proyecto que la eligió entonces, cada ejecución de la CI y cada paquete que depende de ella. La cifra mide más la inercia que una elección reciente. Los asistentes de IA también contribuyen: sugieren `vue-i18n` por defecto porque llena el código con el que se entrenaron.

## Asigna tus respuestas a una librería

<AccordionGroup>
<Accordion header="SPA con Vite, equipo pequeño, pocos locales">

`vue-i18n` en modo Composition (`legacy: false`), con `@intlify/unplugin-vue-i18n` para el build solo de runtime y los locales cargados de forma diferida con `import()`. Los bloques SFC `<i18n>` colocan los mensajes junto al componente, pero el tooling de extracción y de TMS a su alrededor es más pobre que el de los catálogos JSON, así que decide pronto cuál de los dos usa el equipo.

</Accordion>
<Accordion header="Las traducciones vienen de un TMS o de una agencia que entrega ICU">

La sintaxis de plurales de `vue-i18n` (`"no item | one item | {count} items"`) no es ICU y no es portable. Una exportación de un TMS no la va a producir, y hay que explicársela a los traductores. `vue-i18n` puede leer ICU mediante un message compiler personalizado, Tolgee lo lee de forma nativa, e Intlayer lee strings ICU o de `vue-i18n` mediante su opción `format`. Acuerda el formato antes de que exista el primer catálogo.

</Accordion>
<Accordion header="App grande, muchas rutas, presupuesto de bundle o de payload SSR">

Planifica el contenido acotado y la carga dinámica desde el primer día. `vue-i18n` llegó a un 0% de fuga en el benchmark, pero solo con namespaces por ruta configurados a mano, y nada los impone: un componente compartido que importa un namespace global deshace la división sin hacer ruido. Intlayer declara el contenido por componente para que una ruta importe solo los diccionarios que usa, aunque el benchmark de Vue todavía no lo ha confirmado. Paraglide se apoya en el tree-shaking de funciones generadas y no tiene carga por locale.

</Accordion>
<Accordion header="La seguridad de tipos no es negociable">

`vue-i18n` se puede tipar pasando un genérico de esquema a `createI18n`. Funciona, y se rompe en cuanto los catálogos se cargan de forma diferida, porque el esquema describe mensajes que puede que todavía no estén ahí. Si no quieres mantener eso, elige una librería cuyos tipos se generen a partir del contenido: Paraglide o Intlayer. El artículo [detectar traducciones que faltan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/detecting_missing_translations.md) compara lo que detecta cada una en tiempo de build.

- [Detectar traducciones que faltan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/detecting_missing_translations.md)

</Accordion>
<Accordion header="El contenido es más que etiquetas de UI">

Páginas en markdown, frases con un `<RouterLink>` en medio, componentes por locale. `vue-i18n` tiene `<i18n-t>` para la interpolación de componentes, que funciona y es verboso. Los nodos de contenido de Intlayer aceptan directamente markdown, HTML y objetos anidados, lo que encaja mejor cuando la app tiene mucho contenido.

</Accordion>
<Accordion header="Las traducciones las producirá la IA">

En ese caso, el JSON centralizado ya no tiene ningún consumidor que lo justifique. Contenido colocado más una CLI que rellena los locales que faltan es el camino más corto. El comando `fill` de Intlayer funciona con tu propia API key (OpenAI, Anthropic, Mistral, Gemini) y solo vuelve a traducir lo que ha cambiado.

</Accordion>
</AccordionGroup>

## Nuxt i18n: lo que aporta @nuxtjs/i18n

`@nuxtjs/i18n` es `vue-i18n` más lo que necesita un sitio Nuxt a su alrededor:

- Rutas localizadas: una estrategia de routing (`prefix`, `prefix_except_default`, `prefix_and_default` o `no_prefix`) y helpers como `useLocalePath`, `useSwitchLocalePath` y `<NuxtLinkLocale>`.
- Detección del idioma desde el navegador, guardado en una cookie.
- Etiquetas SEO: `useLocaleHead` genera los enlaces `hreflang`, `og:locale` y `<html lang>`.
- Archivos de locale cargados por locale en lugar de todos al arrancar.

Solo eso justifica el módulo para un sitio de contenido con unas pocas páginas. Comparte el límite de `vue-i18n`: un catálogo cubre un locale entero, así que a partir de unas diez páginas el payload del SSR lleva los textos de todas las rutas. Dividirlo implica conectar a mano los mensajes por ruta, o pasar a contenido acotado.

Para conservar la API de `@nuxtjs/i18n` mientras Intlayer sirve el contenido, el [adaptador de compatibilidad `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/nuxtjs-i18n.md) replica sus composables de routing. La [guía de Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nuxt.md) cubre una configuración desde cero.

- [Adaptador de compatibilidad `@intlayer/nuxt-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/nuxtjs-i18n.md)
- [Guía de Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nuxt.md)

## Dónde se queda corta cada librería

- **`vue-i18n`**: runtime pesado, formato de plurales propio, tipos opcionales y frágiles con la carga diferida, sin acotar el contenido por ruta por defecto, y las claves muertas se acumulan sin avisar. Dejar `legacy: true` en una app Vue 3 mantiene la capa de compatibilidad con Vue 2 y pierde el tipado de `useI18n()`.
- **`fluent-vue`**: una sintaxis de mensajes agradable, sin tipado de claves, y la configuración por defecto de Vite mete todos los idiomas en el bundle de todas las páginas.
- **`@tolgee/vue`**: sin tipado de claves, y la edición en contexto es el principal motivo para elegirla.
- **Paraglide**: archivos generados que se commitean en el repositorio, regeneración antes de cada push, y el locale se resuelve en cada llamada a un mensaje en lugar de leerse de un store reactivo. El proyecto se unió a General Translation en noviembre de 2026.
- **Intlayer**: plugin de build obligatorio, ecosistema más pequeño, la sintaxis nativa no es ICU (ICU pasa por la opción `format` o por los adaptadores de compatibilidad), la división por ruta todavía no está confirmada por el benchmark de Vue, y el contenido está repartido por la codebase por diseño, así que exportar un único JSON para un traductor requiere tooling.

## Cómo se ve cada opción en código

El mismo componente, un resumen del carrito con un título y un plural, escrito con cada candidata. Lo interesante no es el template, sino dónde vive el contenido y qué sabe `vue-tsc` de él.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Inglés">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="Francés">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="Español">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

Los plurales separados por barras verticales son el formato propio de vue-i18n, no ICU, y `{count}` es una interpolación con nombre. Los templates también pueden llamar al `$t` global. `t` acepta cualquier string a menos que pases un genérico con el esquema de mensajes a `createI18n`.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="Inglés">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="Francés">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="Español">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

La sintaxis de Fluent gestiona bien los plurales y las variantes gramaticales. Los ids de los mensajes son strings sin tipar, y el plugin de Vite mete todos los locales en el bundle de todas las páginas.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="Inglés">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Francés">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="Español">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

Cada mensaje es una función generada y tipada, así que una clave que falta es un error de import. La carpeta `paraglide/` se genera en tu repositorio y se regenera con cada cambio.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ es: "Tu carrito", en: "Your cart", fr: "Votre panier" }),
    items: t({
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

Todos los locales en un solo archivo junto al componente. Los tipos se generan en el build, así que `title` se autocompleta y una errata hace fallar `vue-tsc`. `<title />` renderiza un nodo al que puede apuntar el editor visual; `{{ items(props.count) }}` da el string plano.

  </Tab>
</Tabs>

¿Ya usas `vue-i18n`? El [adaptador de compatibilidad `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/vue-i18n.md) crea un alias del paquete a nivel del bundler, para que `useI18n()`, `$t`, los plurales con pipe y `v-t` sigan funcionando mientras Intlayer sirve el contenido. La [guía de migración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_vue-i18n_to_intlayer.md) explica cómo dejar el adaptador más adelante, y hay [una específica para Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_nuxtjs_i18n_to_intlayer.md).

- [Adaptador de compatibilidad `@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/vue-i18n.md)
- [Guía de migración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_vue-i18n_to_intlayer.md)
- [Guía de migración específica para Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_nuxtjs_i18n_to_intlayer.md)

## Antes de comprometerte

Una tabla de funcionalidades te dice lo que hace una librería hoy. Estos puntos te dicen cómo será convivir con ella.

**Revisa la actividad del repositorio.**

Commits, tiempo de respuesta a las issues y si la última versión minor salió este año. Un diseño sólido sin mantenedor es una migración en espera.

![Tier list de las librerías de i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Pregunta quién paga al mantenedor y qué vende.**

Varias librerías de i18n para Vue están ligadas a una empresa que vende gestión de traducciones:

- `vue-i18n`: Crowdin es sponsor en GitHub de su mantenedor.
- `@tolgee/vue`: la librería es la puerta de entrada a la propia plataforma de Tolgee.
- Paraglide: se unió a General Translation el 16 de noviembre de 2026, y su README recomienda ahora GT para traducir los archivos de mensajes.

Los mantenedores necesitan financiación, y el patrocinio es la forma en que sobrevive la mayor parte del open source. Aun así, condiciona la hoja de ruta: una empresa que factura por palabra alojada o procesada tiene pocos motivos para hacer que la traducción sea gratuita dentro de tu toolchain. Intlayer no cobra por palabra. `intlayer fill` llama al modelo con tu propia key, y el [CMS autoalojado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md) no tiene límite de asientos, palabras ni proyectos.

- [CMS autoalojado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)

**¿Está lista para agentes de IA?**

Los agentes todavía tienen problemas con la i18n: se olvidan de locales, inventan claves y mezclan sintaxis de mensajes. ¿La librería incluye [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md) o un [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md) para que el agente pueda listar, rellenar y probar el contenido? ¿Y la carga del contenido está optimizada por defecto, o alguien tiene que revisar los namespaces y los imports diferidos cada trimestre?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)
- [Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)

**Detección del contenido no utilizado.**

Los catálogos solo crecen. El build de Intlayer purga los campos no utilizados y los registra en el log (`build.purge`). Paraglide lo consigue por arquitectura, ya que una función de mensaje que nunca se llama se elimina por tree-shaking. Con todas las demás, la limpieza queda en tus manos.

**Developer experience.**

Busca un [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md) o una [extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md) que muestre las traducciones al pasar el cursor, una [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md) para rellenar y probar el contenido, un [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) que extraiga los strings escritos a mano, y una forma de que las personas que no desarrollan editen el contenido ([editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md) o [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)) sin una pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)
- [Extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)
- [Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Sigue siendo vue-i18n la opción por defecto adecuada en 2027?">

Para la mayoría de las apps Vue, sí. El ecosistema es el más grande, la documentación es completa y los costes son predecibles: un runtime pesado, un formato de plurales propio y una limitación del contenido por ruta que tienes que construir y defender tú mismo.

</Question>

<Question title="¿Qué versión de vue-i18n funciona con Vue 3?">

La versión 9 y las posteriores están pensadas para Vue 3; la versión 8 es para Vue 2. En Vue 3, usa la Composition API (`legacy: false`) y `useI18n()` en `<script setup>`.

</Question>

<Question title="¿Debo usar @nuxtjs/i18n o conectar vue-i18n a mano en Nuxt?">

Usa el módulo, salvo que tu routing sea poco habitual o tu app tenga pocas páginas. Conectarlo a mano significa rehacer tú mismo las rutas por locale, el middleware, `hreflang` y el sitemap, y eso es más delicado de lo que parece.

</Question>

<Question title="¿Necesito una librería basada en compilador?">

Solo si el tamaño del bundle, el payload del SSR, los tipos generados o la comprobación de claves que faltan en tiempo de build son requisitos reales. El artículo [i18n con compilador vs declarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md) explica lo que aportan los compiladores y en qué pueden equivocarse.

- [i18n con compilador vs declarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md)

</Question>

<Question title="¿La elección de la librería afecta al SEO?">

De forma indirecta. A los crawlers les importan el routing, `hreflang`, `<html lang>` y que el texto esté en el HTML renderizado en el servidor. Consulta la [guía de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/hreflang_guide_multilingual_seo.md).

- [Guía de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Para profundizar

- [Benchmark de i18n en Vue: tamaño del bundle, fugas y tiempos de cambio de locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/vue.md)
- [vue-i18n vs Intlayer, funcionalidad por funcionalidad](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/vue-i18n_vs_intlayer.md)
- [¿vue-i18n está desfasado?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/is_vue-i18n_outdated.md)
- [La historia de la i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)
- [i18n con compilador vs declarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md)
- [i18n por componente vs centralizada](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/per-component_vs_centralized_i18n.md)
- [Configurar i18n en una app Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+vue.md)
- [App Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nuxt.md)

La misma guía para

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_solid_i18n_library.md)
