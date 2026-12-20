---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "Paraglide adquirida por GT: ¿deberías migrar en 2027?"
description: "Paraglide JS forma parte de General Translation. Descubre cómo migrar a Intlayer, extraer el contenido de tus componentes y cargar solo la locale actual."
keywords:
  - Paraglide
  - Paraglide JS
  - Migración
  - General Translation
  - Intlayer
  - Compiler
  - TanStack Start
  - Internacionalización
  - i18n
  - Tamaño del bundle
  - Blog
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# ¿Por qué considerar la migración desde Paraglide JS en 2027?

Paraglide JS era una de las bibliotecas i18n recomendadas por TanStack. La guía oficial de i18n de TanStack Router y el ejemplo `start-i18n-paraglide` se basan en ella.

El 16 de noviembre de 2026, Paraglide JS pasó a formar parte de General Translation (GT). Mantiene su licencia MIT y las aplicaciones existentes siguen funcionando. Sin embargo, la dirección ha cambiado: el [README de Paraglide](https://github.com/opral/paraglide-js) recomienda ahora General Translation para traducir los archivos de mensajes, y GT propone sus propios SDK, [`gt-react` o `gt-next`](https://github.com/generaltranslation/gt), para volver a incluir los textos en los componentes.

El riesgo es que el mantenimiento de Paraglide se deteriore en los próximos meses. El anuncio indica que el equipo de GT mantiene el proyecto, pero no dice que su creador ni Inlang, la empresa detrás de Paraglide.js, se hayan unido a GT. Casi todos los antiguos desarrolladores principales ya trabajan en otras empresas.
GT también tiene su propio SDK, todavía lejos de ser maduro en diciembre de 2026 (ver más abajo). Se prometen correcciones de errores y seguridad, pero el roadmap apunta a la CLI de traducción, el dashboard y la inferencia de GT. Las descargas semanales de npm de [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) pasaron de 1,51 millones (del 7 al 13 de noviembre) a 1,32 millones (del 27 de noviembre al 3 de diciembre), una bajada de aproximadamente el 13 %. El segundo periodo incluye la semana de Acción de Gracias en Estados Unidos, por lo que parte de la caída es estacional.

Esta guía es para ti si prefieres no depender de una empresa que vende traducciones. Intlayer genera traducciones gratis en tu equipo, con tus propias claves API (OpenAI, Anthropic, Mistral...) o con un modelo local en Ollama o LM Studio.

<TOC/>

## Los aciertos de Paraglide

Paraglide compila cada mensaje en una función JavaScript (`m.hero_title()`). Una página solo importa las funciones que utiliza, de modo que el bundler elimina los mensajes de otras páginas. En el [benchmark de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md), Paraglide carga un 0 % de contenido de otras páginas, mientras que la mayoría de las bibliotecas distribuyen un gran JSON por locale.

- [Benchmark de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)

## Sus costes

Cada función de mensaje importa el texto de todas las locales:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

Un visitante francés descarga las versiones inglesa, española, alemana... de cada string de la página. Con dos locales, la mitad de las traducciones no se utiliza. Con diez, nunca se muestra el 90 % del contenido traducido enviado. Paraglide no ofrece un modo dinámico para resolverlo y cargar cada función bajo demanda supondría miles de peticiones.

El segundo coste es `getLocale()`. Sin provider, cada llamada a `m.key()` vuelve a determinar la locale (cookie, almacenamiento, URL). Una página con 200 strings lo hace 200 veces por renderizado.

Más detalles en [¿Es Intlayer más ligero que Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/is_intlayer_lighter_than_paraglide.md).

- [¿Es Intlayer más ligero que Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/is_intlayer_lighter_than_paraglide.md)

## Diseñado para Svelte, menos para React

Paraglide genera JavaScript en tu codebase, de manera que el resultado funciona en Svelte, Vue, JavaScript vanilla o React. En una plantilla Svelte, `{m.hero_title()}` es idiomático, y el benchmark de Svelte + Vite es donde mejor funciona su tree shaking.

- En React, llamar a una función por string (`<>{m.hero_title()}</>`) puede considerarse un anti-pattern.
- React no sabe que el resultado depende de la locale, por lo que no vuelve a renderizar cuando cambia. Por defecto, `setLocale()` de Paraglide recarga toda la página.
- La llamada se ejecuta en cada renderizado de cada componente, incluida la resolución de la locale.
- El contenido rico (un enlace o un `<strong>` dentro de una frase) no cabe en una función que devuelve un string.

Intlayer también funciona con varios frameworks, pero ofrece una integración dedicada para cada framework y meta-framework, adaptada a su renderizado: contexto y Server Components de React, refs de Vue, stores de Svelte y signals de Solid y Angular, además de Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro y frameworks de servidor como Express o Hono.

## ¿Y General Translation?

GT es un framework reciente cuyo negocio es la traducción mediante IA desde su CDN. Analizamos una aplicación de producción creada con `gt-react` ([T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/t3code_i18n_reverse_engineered.md)) y encontramos:

- un runtime de **38 KB** comprimido con gzip, aproximadamente el doble que `react-i18next`;
- un catálogo por locale para toda la aplicación: el **63 %** de lo que carga un usuario francés corresponde a pantallas que no ha abierto;
- cada string enviado **dos veces**: la fuente inglesa en el código y la traducción en el catálogo;
- strings identificados por un hash del texto inglés, de modo que corregir una errata rompe la clave.

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/t3code_i18n_reverse_engineered.md)

Si elegiste Paraglide por el tamaño del bundle, GT sigue el camino contrario.

## Por qué Intlayer

Intlayer también importa los diccionarios donde se utilizan, sin cargar contenido de otras páginas. Con `importMode: "dynamic"`, solo carga la locale actual, algo que Paraglide no permite. Un provider lee la locale una vez por renderizado en vez de una vez por string, y el compiler permite escribir texto en JSX y lo extrae durante el build.

TanStack Start, 10 páginas, comprimido con gzip:

| Configuración                      | JS medio por página | Sobre la base | Fuga de locales | Fuga de otras páginas |
| ---------------------------------- | ------------------- | ------------- | --------------- | --------------------- |
| Base (sin i18n)                    | 111.0 KB            | -             | 0.0%            | 0.0%                  |
| `paraglide` (cualquier estrategia) | 125.1 KB            | +14.1 KB      | 49.7%           | 0.0%                  |
| `intlayer` (`importMode: dynamic`) | **118.6 KB**        | **+7.6 KB**   | **0.0%**        | **0.0%**              |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> Datos completos: [benchmark de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md), [benchmark de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md).

- [Benchmark de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)
- [Benchmark de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md)

## Comparación de funciones

| Función                                 | Intlayer                                                                | Paraglide JS                                    | General Translation (`gt-react`, `gt-next`)                 |
| --------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------- |
| **Mantenimiento**                       | Equipo de Intlayer (Apache-2.0)                                         | Equipo de GT desde noviembre de 2026 (MIT)      | GT, empresa de traducción por IA (SDK bajo MIT)             |
| **Traducciones junto a componentes**    | ✅ Archivos de contenido colocalizados o texto con el compiler          | ❌ Un JSON por locale                           | ⚠️ Texto fuente inline, traducciones en un catálogo central |
| **Integración TypeScript**              | ✅ Tipos generados automáticamente                                      | ✅ Funciones de mensaje tipadas                 | ⚠️ Sin claves que tipar (hash del texto fuente)             |
| **Detección de traducciones faltantes** | ✅ Errores de tipos, avisos de build y `npx intlayer test` en CI        | ⚠️ Recurre a la locale base                     | ⚠️ Recurre al texto fuente                                  |
| **Contenido rico (JSX, Markdown)**      | ✅ Soporte directo                                                      | ⚠️ Solo strings                                 | ✅ JSX dentro de `<T>`                                      |
| **Pluralización**                       | ✅ `plural()`, `enu()`                                                  | ✅ Variantes                                    | ✅ `<Plural>`, `<Branch>`                                   |
| **Rutas localizadas**                   | ✅ Integradas (Next.js, Vite)                                           | ✅ `urlPatterns` y reescritura del router       | ✅ Middleware de `gt-next`                                  |
| **División de contenido por página**    | ✅ Por diccionario                                                      | ✅ Por mensaje (depende del bundler)            | ❌ Un catálogo por locale para toda la app                  |
| **Cargar solo la locale actual**        | ✅ `importMode: "dynamic"` o `"fetch"`                                  | ❌ Todas las locales en cada mensaje            | ⚠️ Un catálogo más la fuente inglesa en el código           |
| **Resolución de locale**                | ✅ Una vez, mediante provider                                           | ⚠️ En cada llamada                              | ✅ Una vez, mediante provider                               |
| **Tamaño del runtime (gzip)**           | ~5 KB                                                                   | 1,8 KB más el runtime generado en la aplicación | ~38 KB                                                      |
| **Traducción por IA**                   | ✅ Gratis, con tu clave API o modelo local (Ollama, LM Studio)          | ⚠️ No integrada, la documentación apunta a GT   | ⚠️ Servicio alojado y de pago de GT                         |
| **Editor visual / CMS**                 | ✅ Editor local y CMS opcional                                          | ⚠️ Apps de inlang                               | ✅ Dashboard alojado de GT                                  |
| **Extensión VS Code**                   | ✅ Ir a definición, extracción, indicaciones inline y renombrado        | ⚠️ Sherlock (inlang), mediante plugin           | ❌ No se ha encontrado                                      |
| **LSP (Zed, Neovim y otros)**           | ✅ `@intlayer/lsp`                                                      | ❌ No                                           | ❌ No                                                       |
| **Frameworks**                          | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, backends y más | Cualquier framework JS                          | React, Next.js, React Native, TanStack Start, Vue           |

> Los tamaños de runtime proceden del [benchmark de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md) y del [análisis de T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/t3code_i18n_reverse_engineered.md). Consulta también la [extensión VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md), el [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md) y la [configuración de proveedores de IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md).

- [Benchmark de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/tanstack.md)
- [Análisis de T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/t3code_i18n_reverse_engineered.md)
- [Extensión VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)
- [Configuración de proveedores de IA](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md)

## Correspondencia de API

| Paraglide JS                           | Intlayer                                             |
| -------------------------------------- | ---------------------------------------------------- |
| `project.inlang/settings.json`         | `intlayer.config.ts`                                 |
| `messages/{locale}.json`               | Texto en componentes (compiler) o `.content.ts`      |
| `m.hero_title()`                       | `Ship faster` en JSX o `content.title`               |
| `m.greeting({ name })`                 | `Hello {name}` en JSX o `content.greeting({ name })` |
| `getLocale()` / `setLocale()`          | `useLocale()` de `react-intlayer`                    |
| `localizeHref()`                       | `getLocalizedUrl()` de `intlayer`                    |
| `paraglideMiddleware` en `server.ts`   | Integrado en el plugin Vite `intlayer()`             |
| `rewrite` del router (`deLocalizeUrl`) | Segmento de ruta `{-$locale}`                        |
| `urlPatterns` (rutas localizadas)      | `routing.rewrite` en `intlayer.config.ts`            |
| `paraglideVitePlugin`                  | `intlayer()` de `vite-intlayer`                      |

## Migrar paso a paso

Los ejemplos utilizan TanStack Start con React. Los mismos pasos se aplican a Next.js, Svelte, Vue o Astro con el package Intlayer correspondiente.

<Steps>
<Step number={1} title="Instalar Intlayer">

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

El comando detecta el framework, instala `intlayer`, `react-intlayer` y `vite-intlayer`, y crea `intlayer.config.ts`. Selecciona **Compiler** cuando se te pregunte.

</Step>
<Step number={2} title="Copiar las locales y activar el compiler">

Copia las locales de `project.inlang/settings.json`:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="Cambiar el plugin de Vite y eliminar el middleware de Paraglide">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

El plugin `intlayer()` incluye la detección de locale y redirección que hacía `paraglideMiddleware`. Puedes eliminar `src/server.ts` (o su llamada al middleware) y el bloque `rewrite` de `src/router.tsx`.

</Step>
<Step number={4} title="Mover las rutas bajo {-$locale}">

Paraglide elimina el prefijo de locale mediante una reescritura del router. Intlayer usa un segmento opcional, de modo que TanStack Router conoce la locale y los enlaces tipados siguen funcionando:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

La [guía de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_tanstack.md) muestra el `route.tsx` completo, el layout raíz, el enlace localizado y el selector de locale.

- [Guía de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="Volver a colocar los strings en los componentes">

Sustituye cada llamada a `m.key()` por el texto inglés que devuelve:

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

El componente ya no importa mensajes ni hace referencia a claves. En una codebase grande, entrega este prompt a tu agente de código:

```text
Elimina Paraglide JS de este proyecto. Para cada llamada a una función de mensaje
de "paraglide/messages" (m.key() o m.key({ ... })), sustitúyela por el texto
inglés de messages/en.json. Escríbelo directamente en JSX o como un string
literal en atributos. Convierte los marcadores {param} en expresiones JSX
({param}) o template literals. Elimina los imports que ya no se utilicen.
No modifiques todavía messages/*.json.
```

</Step>
<Step number={6} title="Dejar que el compiler extraiga el contenido">

Ejecuta el servidor de desarrollo o un build. El compiler detecta el texto visible en los componentes (texto JSX, `title`, `placeholder`, `alt`, `aria-label`...), escribe un archivo de contenido junto a cada componente y sustituye el texto por una llamada a `useIntlayer()` en el resultado del build. Los archivos fuente permanecen como los escribiste.

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

Excluye un string de la extracción (marcas o identificadores) con un comentario `intlayer-ignore-next-line`. Consulta la [documentación del compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md).

- [Documentación del compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)

</Step>
<Step number={7} title="Recuperar las traducciones existentes">

Por ahora, los archivos extraídos solo contienen inglés. Las traducciones francesas, españolas y demás siguen en `messages/*.json`. Cópialas antes de borrar nada:

```text
Para cada archivo *.content.json generado por el compiler de Intlayer, busca
el valor inglés en messages/en.json, toma la clave correspondiente de
messages/{locale}.json y añádela bajo "translation" para cada locale.
Convierte los marcadores {param} en {{param}}.
```

Comprueba que no falte nada y traduce el resto con tu propia clave API o un modelo local:

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

</Step>
<Step number={8} title="Eliminar Paraglide">

Elimina `project.inlang/`, `messages/`, `src/paraglide/` y la dependencia `@inlang/paraglide-js`. Después abre el visualizador del bundle: cada página debería contener solo su propio contenido en una locale.

</Step>
</Steps>

## ¿Prefieres archivos de contenido explícitos?

El compiler es opcional. Si prefieres escribir tus propios archivos de contenido, decláralos junto al componente:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      es: "Publica tu app en todos los idiomas",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        es: "Hola {{name}}, bienvenido de nuevo",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

Para convertir los componentes existentes en archivos de contenido de una vez, ejecuta `npx intlayer extract`. Consulta [Compiler o i18n declarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md) para elegir entre ambos.

- [Compiler o i18n declarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md)

## FAQ

<FAQ>

<Question title="¿Sigue manteniéndose Paraglide JS?">

Sí. General Translation indica que Paraglide seguirá siendo gratuito bajo licencia MIT y que continuará corrigiendo errores y problemas de seguridad. Los nuevos trabajos se centran en la CLI de traducción, el dashboard y la inferencia de GT.

</Question>

<Question title="¿Puedo conservar mis archivos messages/*.json sin migrarlos?">

En parte. Las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) con `format: "icu"` leen `messages/{locale}.json` como diccionarios de Intlayer, y los mensajes `{param}` simples funcionan tal cual. Las variantes de plural de Paraglide tienen otra forma y hay que reescribirlas con [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/plurial.md). Además, conservarías un único diccionario grande, con lo que se pierde la división por página.

- [Reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/plurial.md)

</Question>

<Question title="¿Cambiarán mis URL localizadas?">

No, si mantienes el mismo modo de routing. `prefix-no-default` produce `/about` y `/fr/about`, como los patrones de la estrategia `url` predeterminada de Paraglide. Las rutas localizadas (`/fr/a-propos`) se configuran en `routing.rewrite`: consulta [Reescrituras personalizadas de URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/custom_url_rewrites.md).

- [Reescrituras personalizadas de URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/custom_url_rewrites.md)

</Question>

<Question title="¿Puedo migrar una página cada vez?">

Sí. Paraglide e Intlayer no comparten nada en runtime y pueden funcionar juntos mientras migras los componentes. Elimina Paraglide cuando desaparezca el último import de `m.`.

</Question>

</FAQ>

## Más información

- [¿Es Intlayer más ligero que Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/is_intlayer_lighter_than_paraglide.md)
- [i18n con TanStack Start y Paraglide JS](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/i18n_using_tanstack-start_paraglide.md)
- [Análisis de la i18n de T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/t3code_i18n_reverse_engineered.md)
- [Compiler de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)
- [Optimización del bundle e `importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md)
