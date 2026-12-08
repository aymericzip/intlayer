---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "El i18n de T3 Code: 370 KB antes del primer píxel"
description: "T3 Code dice que el rendimiento es lo único en lo que nunca transige. Luego lanzó las traducciones. Desmonté los bundles de producción: 370 KB de i18n antes del primer píxel para un usuario francés, el 63 % del catálogo para pantallas que no ha abierto, cada string enviado dos veces, 18 000 llamadas a la librería y un vínculo con un inversor que nadie mencionó."
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - Internacionalización
  - i18n
  - Tamaño del bundle
  - Blog
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# Hicimos ingeniería inversa del i18n de T3 Code: la calidad ya no es una promesa

Hace menos de una semana, todo el mundo miraba la telemetría de T3 Code ([buen resumen aquí](https://news.sulat.com/2026/11/25/t3-code-telemetry/)). T3 Code es la aplicación de código abierto de Theo Browne para agentes de programación. El tema de la telemetría trataba de los datos que salen de tu máquina. Así que yo también me puse a explorar el código. Este artículo trata de los datos que entran.

El 12 de noviembre, T3 Code mergeó [#31313](https://github.com/pingdotgg/t3code/pull/31313) y [#33169](https://github.com/pingdotgg/t3code/pull/33169) y se volvió multilingüe: web, escritorio y móvil. Dos semanas después: 10 idiomas y 10 298 strings. Compilé los bundles de producción y los desmonté pieza por pieza.

<iframe title="Hicimos ingeniería inversa del i18n de T3 Code: la calidad ya no es una promesa" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Lo que recibe un usuario francés:

- **370 KB** de i18n comprimido con gzip antes de que aparezca el primer píxel: un runtime de 39 KB más un catálogo de 331 KB.
- **Más de la mitad** para pantallas que no ha abierto.
- **Cada string dos veces**: una en inglés y otra en francés.
- Un runtime de i18n de **38 KB**, el doble que react-i18next, incluidos los usuarios en inglés.
- Un componente `<T>` que recorre, serializa, calcula el hash y reconstruye su JSX al renderizar: **unas 29 veces** el coste de un JSX normal. Además de **tres patches escritos a mano** sobre el código compilado de la librería, en dos semanas, para evitar que otras llamadas vuelvan a calcular el hash y a analizar los strings en cada renderizado.
- **18 000 llamadas** a la librería en toda la codebase, identificadas por un hash que se rompe cuando alguien corrige una errata.
- En móvil, **los nueve idiomas** en cada instalación (3,6 MB de bytecode). Menos dramático, pero sigue siendo peso muerto.

Theo también es uno de los inversores de la empresa detrás de esa librería. Llegaré a eso.

> "Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code."
>
> `AGENTS.md` de T3 Code, bajo "Performance without compromise"

[![AGENTS.md de T3 Code, resaltado: "the things we can never compromise on", "2. Performance without compromise", "We have not, and we're proud of the performance of T3 Code", "Make sure all changes are considerate of performance impact"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

Es una afirmación audaz para escribir en tu repositorio. El rendimiento figura en la lista de cosas en las que T3 Code "nunca puede transigir". Así que me lo tomé al pie de la letra.

Theo también dejó una regla en ese mismo archivo:

[![Una nota de Theo en el AGENTS.md de T3 Code, resaltada: Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

Mide dos veces, corta una. Así que midamos.

> **Divulgación:** Yo creé [Intlayer](https://intlayer.org), una librería de i18n competidora. Lee este artículo como una nota competitiva, NO como una reseña neutral.

<TOC/>

## La librería que eligió T3 Code: GT

T3 Code optó por [General Translation](https://github.com/generaltranslation/gt) (GT): `gt-react` en web y escritorio, `gt-react-native` en móvil.

GT es más una empresa que una librería. Los SDK tienen licencia MIT y son gratuitos. El dinero está en la traducción con IA: `gt translate` envía tus strings a los servidores de GT y te las devuelve desde la CDN de GT. El SDK es la puerta de entrada.

La propuesta es "sin claves": el texto en inglés _es_ la clave. Envuelves el JSX en `<T>`, los strings en `gt()` y las constantes en `msg()`:

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

Luego `gt generate` calcula el hash de cada string en inglés y escribe un gran catálogo por idioma, indexado por ese hash:

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code no usa en absoluto el servicio de traducción de GT. _"There is no GT cloud"_ ("no hay nube de GT"), dice su propia guía de i18n. El equipo escribe las traducciones directamente en el JSON. Tenlo en cuenta para la sección sobre la dependencia.

## #1 El runtime: 38 KB, todos pagan

El runtime se envía a todos los usuarios, en cada carga de página. Una librería de i18n detecta el idioma, carga las traducciones adecuadas, recurre a un idioma alternativo cuando falta una y da formato a plurales, fechas y números. Las más habituales lo hacen en **5 a 20 KB comprimidos con gzip**.

GT pone siete paquetes en la ruta de arranque de T3 Code: **117 KB minificados, unos 39 KB con gzip**. Incluidos los usuarios en inglés.

| Paquete                          | Minificado |
| -------------------------------- | ---------: |
| `@generaltranslation/react-core` |    23,4 KB |
| `gt-i18n`                        |    23,4 KB |
| `@generaltranslation/icu`        |    20,1 KB |
| `generaltranslation`             |    16,2 KB |
| `@generaltranslation/format`     |    15,9 KB |
| `@generaltranslation/api`        |    12,4 KB |
| `gt-react`                       |     5,7 KB |

`@generaltranslation/api` es el cliente de la nube de GT, con sus endpoints incluidos. T3 Code no usa esa nube, y el cliente se envía en el arranque de todos modos.

Es el runtime más pesado del benchmark: el doble que react-i18next y más de diez veces Lingui.

[![Coste en runtime solo de la librería de i18n (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### El texto pesa más que la librería

Una librería más grande no es necesariamente más completa. Y, de todos modos, la librería rara vez es la parte pesada.

Toma cualquier aplicación. Una librería de i18n típica pesa unos 20 KB. El texto mostrado en una página, unos 30 KB. Ahora apila ese mismo texto para cada idioma: 30 en inglés, 30 en francés, 30 en español, y así sucesivamente. Ese apilamiento es lo que pesa.

En T3 Code, la diferencia es aún mayor: 39 KB de librería frente a 331 KB de texto en francés. Ten esto en cuenta para la siguiente sección.

### El equipo lo sabía

El equipo lo sabía. El PR original da la cifra:

[![PR #31313 de T3 Code: "gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

Lo midieron y lo aceptaron. Bien. Los catálogos son otra historia.

## #2 El catálogo: 331 KB antes del primer píxel

Ese mismo PR también midió los catálogos: _"loaded with a lazy `import()` per locale (3.6 kB each)"_. Cierto en ese momento, cuando solo estaba traducida la página de ajustes.

Dos semanas y 10 000 strings después, cada idioma es un chunk de **705 KB a 1,16 MB**. El francés pesa **842 KB sin comprimir, 331 KB con gzip**. No se pueden pasar por alto en el analizador de bundles: los diez bloques gigantes (marcados en rojo) no son funcionalidades, son idiomas.

![Treemap del build web de T3 Code, con los diez catálogos de idiomas resaltados](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

Y la aplicación no renderiza nada hasta que el catálogo está cargado:

```ts fileName="apps/web/src/main.tsx"
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

La intención es buena: nadie quiere un destello de inglés. Pero antes del primer fotograma, un usuario en inglés descarga 39 KB de i18n. Un usuario francés: **370 KB**.

![JavaScript de i18n descargado antes del primer renderizado, aplicación web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

Eso supone **un 18 % más de JavaScript con gzip antes del primer fotograma** para un usuario francés.

En escritorio, Electron lo lee del disco, así que nadie lo nota. En la web, todos lo notan: app.t3.codes, además de cada navegador que se conecta a un servidor T3 a través de Tailscale o de un túnel T3 Connect, que el proyecto califica de "core to the product". A menudo desde un teléfono, a través de la red.

### El 63 % es para otras pantallas

Entonces, ¿qué hay en esos 331 KB? Asocié cada una de las 10 298 entradas en francés con los chunks de JavaScript que contienen su origen en inglés:

![¿Quién necesita los 10 298 strings del catálogo francés de T3 Code?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**Solo el 35 % se usa en el arranque. El 63 % es para pantallas que todavía no has abierto**: la vista de hilos (1014 strings), los controles de disposición de paneles (630), los ajustes de conexión (510), el diálogo de "add provider" (392)… Y 177 strings no los usa el cliente en absoluto.

Para ser justos, muchos frameworks de aplicaciones precargan una página en cuanto pasas el cursor sobre su enlace. El router de T3 Code (TanStack Router, con `defaultPreload: "intent"`) lo hace con los chunks de las rutas, y la barra lateral de ajustes precarga sus secciones del mismo modo. Así que, incluso con texto por página, descargarías parte de él de todos modos, pero en segundo plano, después del primer fotograma, y solo para las páginas a las que apuntas. Aquí, todo bloquea el primer renderizado.

Ese es el problema de tener un catálogo por idioma. Es un gigantesco almacén global, conectado a cada componente. Cada `<T>` y `gt()` lee del mismo objeto, así que ninguna página puede cargar solo su propio texto. Para mostrar una página, las cargas todas.

### Les avisaron en enero

En enero, Theo tuiteó que General Translation hacía que la internacionalización pasara de "f\*\*\* this" a "trivial". Respondimos que la magia tiene un coste: un enorme archivo JSON, cargado en cada página.

[![El hilo de Theo de enero de 2026 elogiando a General Translation, nuestra respuesta sobre el JSON cargado en cada página y la respuesta de GT](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

La respuesta de GT: _"Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too!"_

Cero cargas de JSON en las páginas en inglés. Cierto. ¿Mucho trabajo optimizando las páginas traducidas? Diez meses después, un usuario francés sigue descargando 331 KB antes del primer píxel.

### Cada string, dos veces

GT encuentra las traducciones calculando el hash del inglés, en runtime. Así que el inglés también tiene que enviarse:

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

Un usuario francés descarga cada string dos veces: en inglés dentro de los componentes, en francés en el catálogo.

![Contenido frente a librería frente a parser ICU, arranque web (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

**39 KB de inglés** para todos en el arranque (162 KB sin comprimir). **331 KB de francés** además. Al lado de eso, todo el resto de la librería son 32 KB. El peso está en el contenido.

## #3 Parcheado en cada renderizado

El tamaño no es el único coste. Doce días después de adoptar GT, un PR de rendimiento ([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f), "thread switches paint the timeline in their first frame") tuvo que patchear los archivos `dist/` compilados de GT. Los comentarios de los patches explican por qué.

En `patches/gt-i18n@1.0.40.patch`:

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

En `patches/@generaltranslation__format@0.1.9.patch`:

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

Hasta esos patches, GT calculaba hashes, analizaba y validaba en cada renderizado. (Un cuarto patch, de [#38982](https://github.com/pingdotgg/t3code/pull/38982), corrige el setter de idioma de `gt-react-native` en Android.)

Los patches están fijados a versiones exactas, y GT publica rápido: **694 versiones de `gt-react` desde julio de 2024**, 20 en el último mes, y la v12 ya en versión preliminar. En cada actualización, alguien tiene que rehacerlos a mano.

### Qué hace `<T>` al renderizar

Cuando se renderiza `<T>Clone <Var>{repo}</Var> and bring the local files.</T>`, el componente:

<Steps spacing="xs">
<Step number={1} title="Recorre">

Recorre el árbol JSX que le diste.

</Step>
<Step number={2} title="Serializa">

Lo serializa a JSON (`["Clone ", { k: "repo" }, …]`).

</Step>
<Step number={3} title="Hash">

Calcula el hash de ese JSON (a menos que se le pase un `$_hash` precalculado).

</Step>
<Step number={4} title="Busca">

Busca el hash en el catálogo.

</Step>
<Step number={5} title="Reconstruye">

Reconstruye una copia traducida de tus elementos con `cloneElement`.

</Step>
</Steps>

Cada vez que cambian sus hijos.

Lo medí en un benchmark: 2000 párrafos renderizados con `react-dom/server`, con la misma salida en francés en ambos casos.

![Renderizado de 2000 párrafos traducidos: JSX normal 1,1 ms frente al componente T 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

Unos **16 µs por `<T>`, casi 30 veces un JSX normal.** No es catastrófico: `<T>` memoiza según el idioma, los parámetros y los hijos, T3 Code compila con el React Compiler, que se salta parte del trabajo, y la aplicación sigue siendo utilizable. Es un límite superior: un primer renderizado, o un re-renderizado en el que cambiaron los hijos.

Intlayer, Paraglide e i18next se saltan este trabajo. Declaras el contenido de antemano, y el componente lo lee sin recorrer árboles ni calcular hashes.

### ICU: un estándar, pero pesado

¿Por qué un parser? El catálogo es solo JSON: texto, sin lógica. Algo tiene que convertir un plural escrito como `{count, plural, one {# file} other {# files}}` en algo que el SDK pueda ejecutar, para que `t.myKey({ count: 2 })` devuelva «2 files». Ese es el papel del parser: hacer de puente entre el formato de los mensajes y la lógica del SDK.

El parser detrás de esos mensajes es ICU MessageFormat. Sí, ICU se convirtió en un estándar. Pero es pesado: `@generaltranslation/icu` pesa unos **7 KB con gzip** (20 KB minificados) en el build de T3 Code. Y fue diseñado para Java y C (ICU4J, ICU4C), no para aplicaciones JavaScript que envían su código a través de las redes de todo el mundo. Pesado, y no siempre eficiente: por eso varias otras librerías (i18next, vue-i18n, Paraglide, Intlayer) eligieron su propio formato de mensajes. He escrito más sobre ello:

- [ICU no es adecuado para JavaScript en el cliente](https://intlayer.org/blog/why-icu-is-not-made-for-js)

Cuando un equipo necesita tres patches en dos semanas para evitar que su librería de i18n devore la CPU, el problema está en el diseño de la librería.

## Móvil: nueve idiomas en tu bolsillo (y en su mayoría no es grave)

En móvil, los catálogos se "requieren bajo demanda":

```ts fileName="apps/mobile/src/i18n/I18nProvider.tsx"
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

El `require()` diferido retrasa cuándo se _ejecutan_, pero se _envían_ igual: Metro no divide el código, así que los nueve catálogos están en la aplicación.

![Catálogos de traducción dentro del bundle de iOS de T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **El 21,7 % del bundle de JavaScript** (4,86 MB de 22,4 MB) son traducciones.
- Como bytecode de Hermes, **+3,61 MB** (28,53 → 32,14 MB). Lo compilé con y sin ellas para comprobarlo.
- Un usuario en inglés no lee nada de eso. Todos los demás leen una novena parte.

En móvil, es un problema menor. La aplicación se instala una vez y todo está ya en el dispositivo, así que nada bloquea el primer fotograma y cambiar de idioma es instantáneo. La carga diferida por página tampoco cambiaría mucho, ya que Metro envía un único bundle de todos modos.

El único coste real es el tamaño: 3,6 MB más en cada instalación y en cada actualización por aire (`expo-updates`, `frequentUpdates: true`). Molesto, no un escándalo. Muchas apps móviles multilingües tienen el mismo problema.

Una solución: **que el usuario descargue su idioma desde la app y se guarde en local**.

Luego está Hermes, que carece de `Intl.Locale`, `Intl.DisplayNames` e `Intl.PluralRules`. GT los necesita, así que entran los polyfills de FormatJS. Runtime más polyfills: **609 KB minificados, 178 KB con gzip**. Solo `@formatjs/intl-getcanonicallocales` ocupa 162 KB.

## #4 Atrapado: 18 000 llamadas

### "Sin claves" no significa sin trabajo

`<T>` solo traduce [el texto escrito directamente entre sus etiquetas](https://github.com/generaltranslation/gt). Cada placeholder, etiqueta, toast y mensaje de error necesita su propia llamada a función:

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

Las conté: **18 087 llamadas a GT en 1279 archivos**, repartidas entre web (11 576), móvil (4934) y paquetes compartidos más escritorio (1577). Son **8954 `gt()`, 6888 `msg()` y 2245 `<T>`**, además de una regla de lint personalizada para detectar las que la gente olvida.

### Corrige una errata, pierde nueve traducciones

Luego, el mantenimiento. La propia guía de i18n de T3 Code incluye las advertencias:

> "The English text in the source must not change by one character: the hash is the key, and tests assert on it."

> "A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys."

El inglés es la clave. Corrige "recieve" y el hash cambia. La traducción al francés desaparece, y las otras ocho con ella. Sin error ni aviso: la aplicación recurre al inglés.

### Claves muertas

Las claves muertas se acumulan de todos modos. La CLI analiza carpetas enteras en lugar de seguir lo que importa la aplicación. Dos semanas después, **177 entradas (1,7 %)** pertenecen a código que la aplicación web nunca envía, como "Enter a project path." Todos las descargan, en cada idioma. Volveré a comprobarlo dentro de seis meses. Pongo la mano en el fuego a que entre el 5 y el 10 % del contenido cargado quedará huérfano.

### Difícil de abandonar

Recuerda: T3 Code no usa la nube de GT. Se saltó lo único que GT vende. Lo que queda es la pieza que menos necesita: el runtime más pesado de la comparación, envuelto alrededor de **18 000 puntos de llamada**.

Y salir no saldrá barato. Los catálogos están indexados con la propia función hash de GT, y el código está lleno de `<T>`, `gt()` y `msg()`.

## Sigue el dinero

¿Entonces por qué GT?

En febrero, General Translation [patrocinó un vídeo](https://www.youtube.com/watch?v=RYWrK2hsIB8) en el canal de Theo ("Never mind (OpenAI won again)", 6 de febrero de 2026: _"Thank you General Translation for sponsoring!"_).

[![El sitio de General Translation en el segmento patrocinado del vídeo de Theo](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

El 10 de noviembre, GT [anunció una ronda de 27 M$](https://slator.com/general-translation-raises-27-million/) (Seed y Serie A, esta última liderada por a16z). Seis días después, anunció en su blog que Paraglide JS "is now part of General Translation". A los usuarios de Paraglide se les está dirigiendo en la misma dirección: GT promete "new, optional paths to GT inference", y paraglidejs.com ahora recomienda GT para traducir mensajes.

`gt-react` pasó de 3300 descargas semanales hace un año a **443 000** la semana pasada:

[![Descargas semanales de gt-react en npm](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

¿El modelo de negocio? Vender traducción con IA. Y su CLI solo acepta una clave de GT (`GT_API_KEY`). Nada de traer tu propia clave de OpenAI o Anthropic.

Pero tomemos perspectiva. En los últimos doce meses, react-i18next se descargó casi **700 millones** de veces. `gt-react`: **3,4 millones**. Doscientas veces menos.

![Descargas en npm durante los últimos 12 meses](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

La financiación es una apuesta por el servicio de traducción. Si el SDK está a la altura es otra cuestión. T3 Code es la respuesta pública más grande hasta ahora.

Ahora, la parte que anticipé. Ese mismo anuncio de financiación da las gracias a los business angels de GT, y **Theo Browne** figura en la lista. Theo no escribió los PR que introdujeron GT en T3 Code, lo hizo un miembro del equipo, y la publicación no dice cuándo invirtió. Pero es su aplicación, su regla ("mide dos veces") y su dinero en GT.

Entonces, ¿alguien lo midió a escala completa antes de lanzarlo?

## ¿Deberías evitar General Translation?

Probablemente. Prescindir de nombres de claves es tentador, pero en T3 Code la factura incluye:

<AccordionGroup>
<Accordion header="Runtime más pesado">

El runtime más pesado que he medido: 38 KB con gzip, con un cliente de nube que la aplicación no usa.

</Accordion>
<Accordion header="Trabajo en cada render">

Hashing y parsing en cada renderizado, patcheados a mano en dos semanas.

</Accordion>
<Accordion header="Catálogo que bloquea el primer pintado">

Un catálogo de 331 KB que bloquea el primer renderizado, sobre todo para pantallas que no has abierto.

</Accordion>
<Accordion header="Textos enviados dos veces">

Cada string enviado dos veces para los usuarios que no usan inglés.

</Accordion>
<Accordion header="18 000 llamadas manuales">

18 000 llamadas manuales.

</Accordion>
<Accordion header="Traducciones perdidas por una errata">

Traducciones que desaparecen por una errata.

</Accordion>
<Accordion header="Difícil de abandonar">

Una codebase difícil de abandonar, soldada al hash de GT.

</Accordion>
<Accordion header="Coste en móvil">

En móvil, un coste menor: +3,6 MB de bytecode para idiomas que no lees, además de polyfills de Intl.

</Accordion>
</AccordionGroup>

GT no es inútil. Prescindir de nombres de claves ahorra tiempo, ICU es un estándar real y la traducción alojada es práctica si la compras. Pero GT elimina las claves y conserva el trabajo manual. Un compilador puede extraer ese texto en tiempo de build y enviar a cada página solo su propio contenido, en su propio idioma. Eso cuesta tiempo de build, claro. Prefiero pagar en la máquina de build que en el navegador de cada usuario.

Por cierto, usar el texto fuente como clave no es nuevo. Lingui también lo hace, pero calcula los hashes y compila en tiempo de build, con un runtime de 3,4 KB. GT hace ese trabajo en el navegador, al renderizar.

Los tres enfoques, lado a lado:

|                           | i18next (+ react-i18next)                           | GT (gt-react)                                    | Intlayer (react-intlayer)                                                                                            |
| ------------------------- | --------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Marcado de strings        | Sustituir cada uno por `t("key")`, escribir el JSON | Envolver cada una en `<T>`, `gt()` o `msg()`     | Nada con el compilador, que extrae el texto JSX simple en tiempo de build. O `useIntlayer("key")`                    |
| Clave                     | Un nombre que eliges: `t("thread.scrollHint")`      | Un hash del texto en inglés                      | El compilador construye una a partir de las primeras palabras, editable cuando el compilador la escribe en el código |
| Organización del catálogo | Espacios de nombres, que puedes cargar por ruta     | Un archivo por idioma, generado por la CLI       | Un diccionario por componente e idioma; los compartidos se agrupan por las páginas que los usan                      |
| Formato de mensajes       | Sintaxis propia `{{var}}`, ICU mediante un plugin   | ICU MessageFormat, analizado en runtime          | Funciones de contenido tipadas (`insert`, `enu`, `cond`…), ICU opcional                                              |
| Coste en runtime (gzip)   | 18,3 KB                                             | 38,0 KB                                          | 4,8 KB                                                                                                               |
| Trabajo al renderizar     | Lee una clave                                       | Recorre, serializa y calcula el hash del JSX     | Lee una clave                                                                                                        |
| Traducción automática     | Ninguna integrada: usa cualquier herramienta o TMS  | El servicio de GT                                | CLI que usa tu propia clave de proveedor de IA. Se ejecuta en local o en CI                                          |
| Madurez                   | Desde 2012                                          | Joven, respaldada por un proveedor de traducción | Desde 2024                                                                                                           |
| Commits (30 nov. 2026)    | 2804 + 2085 (dos repos)                             | 4053 (monorepo `generaltranslation/gt`)          | 8040 (monorepo `aymericzip/intlayer`)                                                                                |

T3 Code sí midió GT. Una vez, en una página de ajustes, con un catálogo de 3,6 kB. Nadie volvió a medir una vez traducida toda la aplicación. Esa segunda medición es la parte de "mide dos veces".

## ¿Quién escribe el código ahora?

La propia guía de T3 Code dice que la mayoría de las contribuciones ahora provienen del propio T3 Code:

> "Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely."
>
> `AGENTS.md` de T3 Code, "A note from Theo"

Es decir, agentes de programación. ¿Sigue el equipo cuidando su código tanto como antes, o el código generado por IA y el dinero del capital riesgo están empeorando el software?

En 2026, ¿quieres que una empresa respaldada por capital riesgo se encargue de tus traducciones?

## La misma aplicación, con Intlayer (primeros resultados)

Así que migré la aplicación web de T3 Code a Intlayer, sobre el mismo commit: [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3).

Medido con Intlayer 9.9.4, en inglés (los demás idiomas aún no están rellenados). En resumen:

<AccordionGroup>
<Accordion header="Tamaño del runtime">

El runtime es 6 veces más ligero con Intlayer.

</Accordion>
<Accordion header="i18n antes del primer fotograma">

Antes del primer frame, un usuario en inglés descarga 44 KB de i18n con Intlayer, frente a 78 KB con GT. Un usuario francés: sigue siendo 44 KB, frente a 409 KB.

</Accordion>
<Accordion header="Peso de las páginas y tiempo de renderizado">

Cada página descarga menos JavaScript (de 2,0 a 2,1 MB, frente a 2,2 MB). Pero en inglés, GT sigue renderizando antes: la pantalla de inicio está lista en 578 ms con GT frente a 948 ms con Intlayer, y las páginas de ajustes aparecen entre un 4 y un 17 % antes. Mi hipótesis: los diccionarios de arranque de Intlayer son 19 archivos separados, mientras que el inglés de GT está dentro de los componentes.

</Accordion>
<Accordion header="Tiempo de build">

El build tarda 33 segundos con el compilador de Intlayer, frente a 19 con GT. Ese es el paso extra: en cada build, el compilador analiza cada componente, extrae su texto e inyecta las llamadas a `useIntlayer()` en memoria. (La opción `compiler.saveComponents` escribe esa transformación en los archivos fuente. Ejecútala una vez, o de vez en cuando cuando entre texto nuevo: los componentes quedan transformados de forma permanente y el paso extra desaparece.)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![Bytes de i18n antes del primer renderizado, aplicación web (gzip): General Translation frente a Intlayer, usuario en inglés y en francés](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Bytes de i18n antes del primer renderizado, aplicación web (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![Treemap del build web de T3 Code con Intlayer, con los chunks de diccionario cargados en el arranque resaltados](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer: los chunks de diccionario cargados en el arranque_

  </Column>
</Columns>

> **Nota:** Las cifras de Intlayer en francés reutilizan la medición en inglés. En Intlayer, el inglés es un diccionario más entre otros, sin una capa de traducción encima, así que un usuario francés carga los diccionarios en francés exactamente igual que un usuario inglés carga los de inglés.

## Conclusión

Intlayer tampoco es perfecto. Después de años picando código con este problema, estoy convencido de que no existe una forma perfecta de hacer i18n en la web en dic. 2026. Siempre se paga en algún sitio: en peticiones y trabajo extra en runtime, o en tiempo de build extra para posprocesarlo todo. Intlayer paga sobre todo en la máquina de build.

Pero GT es una de las peores implementaciones que he visto. Me recuerda a [Lingo.dev](https://github.com/lingodotdev/lingo.dev), otro vendor de traducción con un SDK generado por IA como puerta de entrada. Lingo.dev aún publica fixes, pero parece ir apagándose: su paquete `lingo.dev` avisa ahora en cada ejecución de que lo están reemplazando y de que su soporte termina a finales de 2026.

Para ser justos, GT es joven. Con el nuevo dinero, y con lo que la IA está cambiando, el SDK podría mejorar. En lo empresarial, 27 M$ es impresionante, una de las mayores rondas en herramientas de localización:

![Rondas de financiación en herramientas de localización: Smartling 160 M$, Lokalise 50 M$, Weglot 45 M€, Smartcat 43 M$, General Translation 27 M$, Lingo.dev 4,2 M$](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

Creo que GT puso el dinero por delante del SDK. Y vender traducción es un modelo de negocio extraño hoy, cuando cualquier modelo de IA puede traducir tus strings (otra vez, la CLI de Intlayer funciona con tu propia clave de proveedor de IA).

Sí, una parte de este artículo es un competidor frustrado criticando una librería que no entendió el reto.

La otra parte va contra Theo, y esa cuesta más escribirla. Fue un referente para mí durante años. Hoy nos importan cosas distintas: publica cada vez más vídeos, busca cada vez más vistas e ingresos y presta menos atención a la calidad de lo que lanza. El i18n de T3 Code es el caso más claro que he encontrado.

**Disclaimer:** nunca he usado la aplicación web de GT para gestionar traducciones. Desde fuera, parece bien hecha.

## Fuentes

- PR de T3 Code: [#31313](https://github.com/pingdotgg/t3code/pull/31313) (i18n web), [#33169](https://github.com/pingdotgg/t3code/pull/33169) (i18n móvil), [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (patches de GT)
- Documentación de T3 Code: [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md), `docs/internals/14_i18n.md`, `docs/user/telemetry.md`
- Telemetría: [resumen de Sulat](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [Código fuente del SDK de General Translation](https://github.com/generaltranslation/gt)
- Hilo de Theo sobre GT y las respuestas, 5–7 de enero de 2026 (X)
- Vídeo patrocinado: ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100), Theo - t3.gg, 2026-02-06
- Financiación de GT: blog de GT, "Raising $27m to localize the world's best companies" (2026-11-10), [Slator](https://slator.com/general-translation-raises-27-million/)
- Descargas en npm: [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react), [gt-react en npm](https://www.npmjs.com/package/gt-react)
- Lingo.dev: aviso de reemplazo en [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272)
- [Benchmark de librerías de i18n](https://github.com/intlayer-org/benchmark-i18n)
- [Medición de Intlayer en T3 Code](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
