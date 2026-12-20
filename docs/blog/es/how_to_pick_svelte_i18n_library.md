---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "i18n en Svelte y SvelteKit: la mejor librería en 2027"
description: "svelte-i18n, Paraglide, Tolgee, wuchale e Intlayer comparados para Svelte 5 y SvelteKit: tamaño del bundle, fugas, tipado de claves y SSR, con datos de benchmark."
keywords:
  - mejor librería i18n svelte
  - svelte i18n
  - sveltekit i18n
  - internacionalización svelte
  - localización svelte
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - comparativa de librerías i18n svelte
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# La mejor librería de i18n para Svelte, SvelteKit y Vite: cómo elegir en 2027

Svelte no incluye nada para i18n. Ni `$t`, ni primitiva de locale, ni formato de mensajes. Cada opción es una elección de terceros, y el ecosistema de Svelte es donde la i18n en tiempo de compilación ha llegado más lejos, así que los candidatos se diferencian más entre sí que en React o Vue.

Esta guía cubre Vite + Svelte y SvelteKit. Las cifras vienen del [benchmark de Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/svelte.md) ejecutado el 5 de diciembre de 2026: la misma app Vite + Svelte de 10 páginas y 10 locales construida con cada librería.

- [Benchmark de Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/svelte.md)

## Respuesta corta

Estas opciones por defecto cubren la mayoría de los proyectos.

- **Tienes una SPA con Vite sobre `svelte-i18n` y funciona**: quédate con ella. Es la opción más documentada y lee ICU. Eso sí, cada catálogo de locale se envía entero: en el benchmark, el 90% del texto traducido de una página pertenecía a otras páginas.
- **Usas SvelteKit**: elige una librería que mantenga el locale por petición, no en un store a nivel de módulo. Paraglide e Intlayer lo gestionan. Con `svelte-i18n` lo montas tú (consulta la sección de SvelteKit más abajo).
- **Tus traducciones llegan en ICU desde un TMS o una agencia**: `svelte-i18n`, o Tolgee si quieres edición en contexto. Las dos leen ICU de forma nativa.
- **Quieres el runtime más pequeño y aceptas archivos generados en el repositorio**: Paraglide. Su librería pesa 1.8 KB, pero todos los locales de un mensaje se envían con la página.
- **Quieres claves tipadas y el mínimo JavaScript por página, sin archivos generados en el repositorio**: Intlayer. En modo dinámico añadió 11.2 KB por página respecto a la app sin i18n, la cifra más baja del conjunto.

## Tabla de contenidos

<TOC/>

## Seis preguntas a responder antes de comparar librerías

1. **¿SPA con Vite o SvelteKit?** En una SPA, un store a nivel de módulo está bien. En SvelteKit se comparte entre las peticiones del servidor, lo que cambia la lista de candidatas (consulta la sección de SvelteKit).
2. **¿Quién escribe las traducciones?** Desarrolladores, un TMS, una agencia que entrega strings ICU o un pipeline de IA. `svelte-i18n` y Tolgee hablan ICU. Paraglide y `typesafe-i18n` usan su propia sintaxis. Elige según tu proveedor.
3. **¿Cuántos locales y páginas?** Con dos locales y cinco páginas puedes enviarlo todo. Con diez locales y cuarenta rutas no, y la diferencia entre catálogos en runtime y mensajes compilados se convierte en el coste principal.
4. **¿Necesitas tipado en las claves?** `$_("cart.totl")` es un fallo en runtime con `svelte-i18n`. Las librerías en tiempo de compilación lo convierten en un error de tipo por construcción.
5. **¿Stores de Svelte 4 o runes de Svelte 5?** Los runes cambian la sintaxis del estado del locale, no el problema de compartirlo. Pero `$state` en un archivo `.ts` se compila a una variable normal, así que el runtime de la librería tiene que ser compatible con los runes si estás en Svelte 5.
6. **¿Puedes convivir con archivos generados en el repositorio?** Paraglide y `typesafe-i18n` generan JavaScript o TypeScript en tu árbol de código fuente. A algunos equipos les parece bien; otros sufren conflictos de merge en cada branch paralela.

Anota las respuestas. Todo lo que sigue se refiere a ellas.

## El panorama en una imagen

La i18n en Svelte llegó más tarde que en React o Vue, y saltó directamente a las olas de tiempo de compilación.

![Historia de las librerías de i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Diccionarios en runtime (2019 a 2020): svelte-i18n, sveltekit-i18n">

Catálogos JSON, ICU parseado en el navegador mediante `intl-messageformat`, locale en stores a nivel de módulo (`$locale`, `$_`). La más adoptada, bien documentada, y la configuración del SSR corre de tu cuenta.

</Accordion>
<Accordion header="Tipos generados (2020 a 2022): typesafe-i18n">

Un generador observa tus catálogos y emite accesores tipados (`$LL.cart.total()`). Modelo sólido, archivos generados en el repositorio, y el repositorio apenas se ha movido últimamente.

</Accordion>
<Accordion header="Compilador y contenido colocado (2022 a 2026): Paraglide, wuchale, Intlayer">

Paraglide compila cada mensaje en una función exportada para que el bundler elimine por tree-shaking lo que una ruta nunca llama. `wuchale` extrae los strings del markup durante el build. Intlayer declara el contenido por componente y genera tipos y diccionarios por componente.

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

`svelte-i18n` se sitúa por defecto arriba a la izquierda: `register("fr", () => import("./fr.json"))` te da carga dinámica por locale, pero un catálogo de locale es un único objeto y cargarlo carga los textos de todas las páginas. Paraglide toma el camino opuesto: cada mensaje es su propio export, así que el tree-shaking elimina el eje de las páginas, pero no hay carga por locale. Intlayer gestiona el eje de las páginas con declaraciones por componente y el eje de los locales con imports dinámicos.

Si tu respuesta a la pregunta 3 fue "muchas páginas", dale más peso a esta sección que a cualquier preferencia de API. El artículo [i18n por componente vs centralizada](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/per-component_vs_centralized_i18n.md) cubre el lado del mantenimiento de este mismo compromiso.

- [i18n por componente vs centralizada](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/per-component_vs_centralized_i18n.md)

## Las candidatas

![Ecosistema de librerías de i18n para Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Librería          | Modelo de contenido                  | Tipado de claves               | Formato de mensajes                 | Tamaño de la librería (gzip) |
| :---------------- | :----------------------------------- | :----------------------------- | :---------------------------------- | :--------------------------- |
| `svelte-i18n`     | Catálogos JSON por locale            | No (unión escrita a mano)      | ICU                                 | 16.6 KB                      |
| `@tolgee/svelte`  | Central, edición en contexto         | No                             | ICU                                 | 13.0 KB                      |
| `svelte-intlayer` | `.content.ts` junto al componente    | Generado, activado por defecto | Intlayer (+ ICU mediante adaptador) | 3.8 KB                       |
| Paraglide         | Funciones de mensaje generadas       | Generado                       | Propio                              | 1.8 KB                       |
| `wuchale`         | Extraído del markup durante el build | No hace falta (sin claves)     | Propio                              | No medido                    |
| `typesafe-i18n`   | Módulos TS generados                 | Generado                       | Propio                              | No incluido en el benchmark  |

El tamaño de la librería es el store más el accesor en un componente vacío, tras el bundling y la minificación. Por sí solo dice poco: el runtime de Paraglide es pequeño porque el código se genera en tu repositorio. Lo que descargan los usuarios es la librería más el contenido de la página, que es lo que mide la siguiente tabla.

### Lo que envía realmente una página

La misma app, medida por página. La app sin i18n pesa 31.5 KB de JavaScript (gzip). "JS extra" es el mejor resultado que alcanzó cada librería entre cuatro estrategias de carga. Las columnas de fuga usan la carga dinámica sin namespaces, o el único modo que soporta la librería.

| Librería         | JS extra por página (mejor estrategia) | Contenido de otras páginas | Contenido de otros locales |
| :--------------- | :------------------------------------- | :------------------------- | :------------------------- |
| Intlayer         | +11.2 KB                               | 58.7%                      | 19.3%                      |
| `@tolgee/svelte` | +17.5 KB                               | 90.0%                      | 0%                         |
| `svelte-i18n`    | +24.4 KB                               | 90.0%                      | 23.1%                      |
| Paraglide        | +29.4 KB                               | 63.1%                      | 50.0% (sin modo dinámico)  |
| `wuchale`        | +46.8 KB                               | 89.8%                      | No medido                  |

Versiones: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. Tolgee, `svelte-i18n` y `wuchale` tienen resultados parciales en algunos modos. Los [resultados en bruto](https://github.com/intlayer-org/benchmark-i18n/tree/main) incluyen todas las páginas y todos los locales.

- [Resultados en bruto](https://github.com/intlayer-org/benchmark-i18n/tree/main)

Lee la columna de otras páginas en relación con un mínimo: la app sin i18n ya marca un 61.6%, porque esta SPA de Vite agrupa en el bundle el markup de todas las páginas. Intlayer y Paraglide se quedan en ese mínimo, así que apenas añaden nada de otras páginas. Las librerías basadas en catálogos llegan al 90%. En el eje de los locales, Tolgee fue la única con un 0%, y Paraglide envía todos los locales de cada mensaje.

Las tablas no recogen los costes del flujo de trabajo. Paraglide genera código en tu repositorio, lo que implica un paso de regeneración antes de cada commit y conflictos de merge en los archivos generados. Intlayer necesita un plugin del bundler (`vite-intlayer`), así que no funciona en una configuración sin build.

## i18n en SvelteKit: un locale por petición

En una SPA con Vite, un store a nivel de módulo es correcto: una pestaña, un usuario, un locale. En SvelteKit el mismo módulo se ejecuta en el servidor para todos los visitantes, así que un locale definido durante una petición lo lee la siguiente, y la petición B se renderiza en el idioma de la petición A. El bug solo aparece con tráfico concurrente, por eso suele llegar a producción.

Lo que hace cada candidata al respecto:

- **`svelte-i18n`**: el store es a nivel de módulo. Lees el locale en `hooks.server.ts`, lo pasas por `locals` y `load`, y luego haces tú mismo el `setContext`.
- **Paraglide**: incluye una integración con SvelteKit que gestiona el routing, y lee el locale en cada llamada a un mensaje en lugar de hacerlo desde un store compartido.
- **Intlayer**: un segmento de ruta opcional `[[locale=locale]]`, detección del locale a partir de cabeceras y cookies en `hooks.server.ts`, y `setupIntlayer(data.locale)` en el layout raíz, que pone el locale en el context. La [guía de SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_svelte_kit.md) repasa cada archivo.

- [Guía de SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_svelte_kit.md)

Resuelve dos cuestiones de routing antes de elegir la librería: si el locale por defecto lleva prefijo (`/en/about` o `/about`) y de dónde lee el locale la primera petición (URL, cookie o `Accept-Language`). Las dos importan más para el SEO que la propia librería.

## Actividad de commits

Los commits muestran cuánto trabajo recibe cada proyecto. Los monorepos cuentan todos los paquetes que publican, así que lee la cifra como una señal de actividad, no de calidad.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## Descargas en npm

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

Las descargas miden la inercia. Una librería publicada hace años la sigue instalando cada proyecto que la eligió entonces y cada ejecución de la CI, y los asistentes de IA sugieren las librerías que más vieron durante su entrenamiento, lo que suma aún más descargas.

## Asigna tus respuestas a una librería

<AccordionGroup>
<Accordion header="SPA con Vite, equipo pequeño, pocos locales">

`svelte-i18n`. Es la opción más documentada, `$_` se lee con naturalidad en el markup, y `register` junto con `waitLocale()` cubre la carga diferida por locale. Condiciona el primer pintado a `isLoading` o verás parpadear las claves en bruto. Si la app puede acabar teniendo un servidor, pon el locale en el context de Svelte desde el primer día en lugar de depender del store del módulo; ahora no cuesta nada y te ahorra más adelante un bug que solo aparece en producción.

</Accordion>
<Accordion header="Las traducciones vienen de un TMS o de una agencia que entrega ICU">

`svelte-i18n` es nativa en ICU mediante `intl-messageformat`, así que se conecta directamente con la mayoría de los proveedores. Tolgee también lee ICU. Paraglide y `typesafe-i18n` usan su propia sintaxis y necesitan una conversión. Intlayer lee ICU mediante su adaptador de `svelte-i18n`, que deja tus catálogos tal como están. Su propio formato `.content.ts` usa su propia sintaxis de plurales, así que un pipeline ICU debería pasar por el adaptador.

</Accordion>
<Accordion header="La seguridad de tipos no es negociable">

Cualquier cosa menos un `svelte-i18n` a pelo, donde el único tipado es una unión escrita a mano que se desincroniza del JSON enseguida. `typesafe-i18n`, Paraglide e Intlayer generan tipos a partir del contenido. Revisa la actividad del repositorio de `typesafe-i18n` antes de atar una codebase a ella. El artículo [detectar traducciones que faltan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/detecting_missing_translations.md) compara lo que detecta cada una en tiempo de build.

- [Detectar traducciones que faltan](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/detecting_missing_translations.md)

</Accordion>
<Accordion header="No quieres archivos generados en el repositorio">

Eso descarta Paraglide y `typesafe-i18n`. `svelte-i18n` e Intlayer dejan su salida en `node_modules` o en un directorio de build; con Intlayer, los archivos `.content.ts` son código fuente escrito a mano, y los diccionarios compilados y los tipos viven en `.intlayer/` y se ignoran.

</Accordion>
<Accordion header="Las traducciones las producirá la IA">

En ese caso, el JSON centralizado ya no tiene ningún consumidor que lo justifique. Contenido colocado más una CLI que rellena los locales que faltan es el camino más corto. El comando `fill` de Intlayer funciona con tu propia API key (OpenAI, Anthropic, Mistral, Gemini) o con un modelo local, y solo traduce lo que ha cambiado. Tolgee vende traducción con IA alojada, y el README de Paraglide ahora remite a General Translation para la misma tarea.

</Accordion>
</AccordionGroup>

## Dónde se queda corta cada librería

- **`svelte-i18n`**: el runtime más pesado del conjunto, sin tipado de claves, sin división por página, y un store a nivel de módulo que se filtra entre peticiones en SvelteKit si no montas tú el context.
- **Tolgee**: sin tipado de claves, sin división por página (90% de contenido de otras páginas); la edición en contexto es su punto fuerte.
- **`typesafe-i18n`**: un proceso watcher, archivos generados en el repositorio y un repositorio que apenas se ha movido últimamente.
- **Paraglide**: archivos generados que se commitean en el repositorio y se regeneran antes de cada push, conflictos de merge en branches paralelas, todos los locales de un mensaje se envían con él, y el locale se resuelve en cada llamada en lugar de leerse de un store. Desde noviembre de 2026 el proyecto pertenece a General Translation.
- **`wuchale`**: una idea de extracción interesante, todavía en una fase temprana. Solo resultados parciales en el benchmark de Svelte, problemas de reactividad en el de React y una documentación escasa.
- **Intlayer**: plugin de build obligatorio, ecosistema más pequeño, ICU solo mediante el adaptador, y contenido repartido por la codebase por diseño, así que exportar un único JSON para un traductor requiere tooling. En modo dinámico, el benchmark encontró aun así un 19.3% de contenido de otros locales en una página.

## Cómo se ve cada opción en código

El mismo componente, un resumen del carrito con un título y un plural, escrito con cada candidata. Compara dónde vive el contenido, cómo se guarda el locale y qué sabe el comprobador de tipos.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Inglés">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Francés">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU mediante `intl-messageformat`, locale en un store a nivel de módulo. `$_` acepta cualquier string; el único tipado es una unión que escribes a mano.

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
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

Cada mensaje es una función generada y tipada, eliminada por tree-shaking si nunca se llama. La carpeta `paraglide/` se genera en tu repositorio, y el locale se lee en cada llamada en lugar de desde un store.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="Inglés">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="Francés">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Accesores tipados generados por un proceso watcher. El modelo es sólido; los archivos generados viven en el repositorio y el proyecto ha estado poco activo últimamente.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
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

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

Todos los locales en un solo archivo junto al componente. `useIntlayer` devuelve un store legible, así que `$content` es la auto-suscripción que ya conoces, y el locale se guarda en el context (seguro para SSR) en lugar de en un singleton de módulo.

  </Tab>
</Tabs>

¿Ya usas `svelte-i18n`? El [adaptador de compatibilidad `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/svelte-i18n.md) crea un alias del paquete a nivel del bundler para que `$_`, `$date`, `$number` y tus claves planas sigan funcionando mientras Intlayer sirve el contenido.

- [Adaptador de compatibilidad `@intlayer/svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/svelte-i18n.md)

## Antes de comprometerte

**Revisa la actividad del repositorio.**

Commits, tiempo de respuesta a las issues y si la última versión minor salió este año. Un diseño sólido sin mantenedor es una migración en espera.

**No elijas por las descargas de npm.**

La librería más instalada es la que salió primero, no la que encaja en una codebase de Svelte en 2027. Las descargas miden la historia, no la adecuación.

![Tier list de las librerías de i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Pregunta quién paga al mantenedor y qué vende.**

Dos de las candidatas de Svelte llevan a una empresa que vende traducción:

- Paraglide: se unió a General Translation el 16 de noviembre de 2026, y su README recomienda ahora GT para traducir los archivos de mensajes.
- Tolgee: la librería es la puerta de entrada a la propia plataforma de Tolgee.

Los mantenedores necesitan financiación, y el patrocinio es la forma en que sobrevive la mayor parte del open source. Aun así, condiciona la hoja de ruta: una empresa que factura por palabra alojada o por palabra procesada tiene pocos motivos para hacer que la traducción sea gratuita dentro de tu toolchain. Intlayer no cobra por palabra. `intlayer fill` llama al modelo con tu propia key, y el [CMS autoalojado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md) no tiene límite de asientos, palabras ni proyectos.

- [CMS autoalojado](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md)

**¿Está lista para agentes de IA?**

Los agentes todavía tienen problemas con la i18n: se olvidan de locales, inventan claves y mezclan sintaxis de mensajes. ¿La librería incluye [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md) o un [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md) para que el agente pueda listar, rellenar y probar el contenido? ¿Y la carga del contenido está optimizada por defecto, o alguien tiene que revisar los namespaces y los imports diferidos cada trimestre?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)
- [Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)

**Detección del contenido no utilizado.**

Los catálogos solo crecen. El build de Intlayer purga los campos no utilizados y los registra en el log (`build.purge`). Paraglide lo consigue por arquitectura, ya que una función de mensaje que nunca se llama se elimina por tree-shaking. Con todas las demás, la limpieza queda en tus manos.

**Developer experience.**

Tiempo hasta el primer string traducido, soporte en el editor ([extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md) con hover e ir a la definición), un [compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) que saca los strings escritos a mano de tus componentes, y una forma de que las personas que no desarrollan editen el contenido ([editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)) sin una pull request.

- [Extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)
- [Compilador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)
- [Editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Sigue siendo svelte-i18n la opción por defecto adecuada en 2027?">

Para una SPA con Vite y un catálogo pequeño, sí. Es la opción más documentada y la compatibilidad con ICU importa a muchos equipos. En SvelteKit o a partir de unas cuantas decenas de páginas, sus costes (sin tipos, sin acotar el contenido, store compartido) empiezan a acumularse.

</Question>

<Question title="¿Qué librería de i18n para Svelte es segura con el SSR de SvelteKit?">

Una que mantenga el locale por petición: Paraglide lo resuelve en cada llamada, Intlayer lo guarda en el context de Svelte. `svelte-i18n` también funciona, una vez que pasas tú mismo el locale por `locals`, `load` y `setContext`.

</Question>

<Question title="¿El tree-shaking de Paraglide es real?">

Para las páginas, sí: en el benchmark, Paraglide apenas añadió nada de otras páginas. No divide por locale, así que todos los locales de un mensaje se envían con la página. Comprueba las dos cosas en tu propio stack.

</Question>

<Question title="¿La elección de la librería afecta al SEO?">

De forma indirecta. A los crawlers les importan el routing, `hreflang`, `<html lang>` y que el texto esté en el HTML renderizado en el servidor. Consulta la [guía de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/hreflang_guide_multilingual_seo.md).

- [Guía de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Para profundizar

- [Benchmark de i18n en Svelte: tamaño del bundle, fugas y tiempos de cambio de locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/svelte.md)
- [Adaptador de compatibilidad directo para `svelte-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/svelte-i18n.md)
- [La historia de la i18n en JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md)
- [i18n con compilador vs declarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md)
- [i18n por componente vs centralizada](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/per-component_vs_centralized_i18n.md)
- [Cómo funciona la optimización del bundle en tiempo de build](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md)
- [Configurar i18n en una app Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+svelte.md)
- [App SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_svelte_kit.md)

La misma guía para

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_solid_i18n_library.md)
