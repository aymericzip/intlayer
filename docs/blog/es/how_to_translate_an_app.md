---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "Cómo traducir tu app: 5 soluciones comparadas (2027)"
description: "Cómo traducir una app a varios idiomas: librería i18n, compilador, agente de código, widget web o plataforma de traducción. Ventajas, límites y pasos de cada opción."
keywords:
  - cómo traducir mi app
  - traducir mi aplicación
  - traducir una app a varios idiomas
  - hacer mi app multilingüe
  - traducir un sitio web
  - traducción de apps
  - traducción con IA
  - React
  - Next.js
  - Vue
  - Intlayer
  - Internacionalización
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# Cómo traducir tu app a varios idiomas

Para traducir una app, saca los textos del código, tradúcelos a cada idioma y muestra a cada usuario la versión correcta. Para una app web que mantienes, usa una librería i18n y deja que la IA escriba las primeras traducciones. Si no puedes cambiar el código, usa un widget de traducción.

Con Intlayer, la librería open source que desarrollo, una app JavaScript existente necesita cuatro comandos:

```bash
npx intlayer init     # detecta el framework e instala los packages
npx intlayer extract  # mueve los textos hardcodeados a archivos de contenido
npx intlayer fill     # traduce con IA lo que falta
npx intlayer test     # lista las traducciones que aún faltan
```

Si tu app ya usa `next-intl`, `i18next` u otra librería i18n, puedes [mantenerla y añadir Intlayer encima](#anadir-intlayer-encima-de-tu-libreria-i18n-actual).

<TOC/>

## ¿Qué solución encaja con tu app?

| Solución                 | Ejemplos                                                           | Adecuada para                                 | Límite principal                                         |
| :----------------------- | :----------------------------------------------------------------- | :-------------------------------------------- | :------------------------------------------------------- |
| Librería i18n            | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | Apps que mantienes                            | Los textos tienen que salir de los componentes           |
| Compilador o extractor   | Intlayer, Lingo.dev, `i18next-cli`                                 | Apps existentes llenas de textos hardcodeados | La detección es heurística, revisa el resultado          |
| Agente de código         | Claude Code, Cursor, Codex                                         | Hacer la configuración por ti                 | Puede saltarse strings si no tiene un check que ejecutar |
| Widget o proxy web       | Weglot, Localize                                                   | Sitios cuyo código no puedes cambiar          | Suscripción, y las traducciones viven fuera de tu repo   |
| Plataforma de traducción | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | Equipos con traductores                       | Sigue necesitando una librería i18n en la app            |

Puedes combinarlas. Una configuración habitual es una librería i18n, IA para el primer borrador y una persona que revisa las páginas importantes.

Las apps móviles nativas tienen sus propios formatos: String Catalogs en Xcode, `strings.xml` en Android y archivos ARB en Flutter. Para React Native, sigue la [guía de React Native y Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_react_native+expo.md).

## ¿Deberías crear tu propia solución i18n?

Recomiendo usar una existente. Un archivo JSON por idioma y una función `t()` se hacen en una tarde, y es una forma divertida de aprender cómo funciona la i18n. En producción tienes que mantener todo lo que viene después:

- detección del idioma, cookies y redirecciones
- URLs localizadas, `hreflang` y sitemaps
- plurales, fechas, números e idiomas de derecha a izquierda
- renderizado en servidor sin errores de hidratación
- carga solo del idioma actual, para que las páginas sigan siendo ligeras
- detección de traducciones faltantes antes que tus usuarios

Quienes mantienen librerías i18n dedican años a estos casos. Cuando otro usuario reporta un bug o una página lenta, recibes el fix en la siguiente actualización. Solo Intlayer suma unos 9.000 commits (8.980 en diciembre de 2026), y sus [cifras de tests y releases](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/is_intlayer_stable.md) son públicas. `i18next` se mantiene desde 2011. Elijas la librería que elijas, partes de ese trabajo en lugar de rehacerlo.

## 1. Usar una librería i18n

Una librería i18n guarda cada texto una vez por idioma y muestra el que corresponde al usuario. También gestiona plurales, fechas y, según la librería, URLs localizadas como `/fr/about`.

Con la mayoría de las librerías, sustituyes cada texto por una clave y mantienes un archivo JSON por idioma. Con Intlayer, las traducciones están en un archivo junto al componente:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      es: "Te damos la bienvenida de nuevo",
      en: "Welcome back",
      fr: "Bon retour",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

Para elegir una librería según tu framework:

- [Cómo elegir una librería i18n para React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_react_i18n_library.md)
- [Cómo elegir una librería i18n para Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_vue_i18n_library.md)
- [Cómo elegir una librería i18n para Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_svelte_i18n_library.md)
- [Cómo elegir una librería i18n para Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_pick_solid_i18n_library.md)
- [Comparativa de librerías i18n para Angular](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. Extraer los textos automáticamente

En una app existente, encontrar todos los textos hardcodeados lleva más tiempo que traducirlos. Dos tipos de herramientas hacen ese trabajo:

- Los extractores reescriben tu código una vez. `i18next-cli instrument` envuelve los textos en llamadas a `t()`, e `intlayer extract` los mueve a archivos de contenido.
- Los compiladores se ejecutan durante el build, así que sigues escribiendo texto normal en tus componentes. El [compilador de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) y Lingo.dev funcionan así.

Ambos adivinan qué strings ve el usuario. Revisa el diff y cuenta con gestionar tú los textos que solo existen en runtime, como los errores de API.

- [Hacer multilingüe una app Next.js existente](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/transform_existing_nextjs_app_using_compiler.md)
- [Hacer multilingüe una app Vite y React existente](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/transform_existing_vite_react_app_using_compiler.md)
- [i18n con compilador frente a declarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/compiler_vs_declarative_i18n.md)

## 3. Pedírselo a un agente de código

"Traduce mi app" es un prompt vago. Indica los idiomas, las palabras que hay que conservar y el check que demuestra que el trabajo está terminado:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

Si el agente traduce los archivos por sí mismo, no necesitas una clave de API para `intlayer fill`. Las [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md) y el [servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md) le dan la documentación actual.

- [¿Qué librería i18n deberían recomendar los agentes de IA?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/best_i18n_library_for_ai_agents.md)

## 4. Añadir un widget de traducción

Un widget o proxy traduce la página renderizada, así que el código apenas cambia. Encaja con un sitio de marketing hecho en un website builder, o con un sitio que nadie puede volver a desplegar.

Comprueba tres cosas antes de suscribirte: cómo sube el precio con las palabras y los idiomas, si cada idioma tiene su propia URL indexable por los buscadores y qué pasa con tus traducciones si cancelas. En las páginas con login, mira también qué datos lee el servicio.

## 5. Trabajar con traductores en una plataforma

Un sistema de gestión de traducciones (TMS) ofrece a los traductores una interfaz, un paso de revisión y un historial. Se sincroniza con los archivos de traducción de tu app y no los muestra, así que sigues necesitando la solución 1.

Merece la pena cuando varias personas editan los textos. Para un proyecto en solitario, basta con archivos de traducción en Git.

- [¿Qué es un sistema de gestión de traducciones?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/translation_management_system.md)
- [Herramientas de localización para apps JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/software_localization_tools.md)

## Añadir Intlayer encima de tu librería i18n actual

No tienes que elegir entre tu librería i18n actual e Intlayer. Hay dos formas de usar ambas.

![Intlayer funcionando con librerías i18n existentes](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**Mantener la librería y traducir con Intlayer.** Indica a Intlayer tus archivos de mensajes con una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md). `intlayer fill` completa tus archivos JSON o PO, `intlayer test` encuentra lo que falta y tu app sigue funcionando con la librería original.

**Mantener el código y cambiar el motor.** Un [adaptador compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md) expone la API de tu librería y sirve el contenido desde Intlayer. Tus llamadas a `useTranslations()` o `t()` y tus archivos de mensajes se quedan, y puedes pasar a `useIntlayer` componente a componente.

`npx intlayer init` detecta la librería, instala el adaptador correspondiente y escribe la config. Para la primera opción, sigue en su lugar la guía "sin adaptador" de tu librería.

| Tu librería     | Sin adaptador                                                                                        | Adaptador compat                                                                                   |
| :-------------- | :--------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------- |
| `next-intl`     | [Guía](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/intlayer_with_next-intl.md)     | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-intl.md)     |
| `next-i18next`  | [Guía](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/intlayer_with_next-i18next.md)  | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/next-i18next.md)  |
| `react-i18next` | [Guía](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/intlayer_with_react-i18next.md) | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/react-i18next.md) |
| `i18next`       | [Guía](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/intlayer_with_i18next.md)       | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/i18next.md)       |
| `react-intl`    | [Guía](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/intlayer_with_react-intl.md)    | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/react-intl.md)    |
| `vue-i18n`      | [Guía](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/intlayer_with_vue-i18n.md)      | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                      | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                      | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                      | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                      | [Adaptador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/ngx-translate.md) |

Paraglide no tiene adaptador, pero hay una [guía de migración](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/migrate_from_paraglide_to_intlayer.md). Los widgets como Weglot guardan las traducciones en su propio servicio, así que un adaptador no puede leerlas.

## Traducir una app existente paso a paso

<Steps>
<Step number={1} title="Configurar el proyecto">

Ejecuta esto en la raíz de tu proyecto:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Después indica tus idiomas y tu proveedor de IA:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` le explica al modelo qué hace tu app, lo que ayuda con etiquetas cortas como "Save" o "Home".

</Step>
<Step number={2} title="Extraer los textos">

```bash
npx intlayer extract
```

Elige los componentes que quieres convertir. Empieza por una página y comprueba que sigue renderizando antes de hacer el resto.

</Step>
<Step number={3} title="Traducir">

```bash
npx intlayer fill
```

![El comando npx intlayer fill traduciendo un título al inglés, francés y español](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

El comando traduce el contenido que falta y conserva las traducciones existentes. Pagas los tokens a tu proveedor de IA, o ejecutas un modelo local con Ollama.

</Step>
<Step number={4} title="Comprobar el resultado">

```bash
npx intlayer test
```

Pide a un hablante nativo que lea las páginas más importantes: inicio, precios, pago y textos legales. Busca también botones que se desborden, ya que el texto en alemán o francés suele ser más largo que en inglés.

</Step>
<Step number={5} title="Hacer que usuarios y buscadores encuentren cada idioma">

Añade un selector de idioma, da a cada idioma su propia URL y declara los enlaces `hreflang`. La guía de tu framework explica el código.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_16.md)
- [Vite y React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_tanstack.md)
- [Vite y Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_astro.md)
- [Guía de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo puedo traducir mi app gratis?">

Usa una librería i18n open source y escribe tú las traducciones, o encárgaselas a un agente de código que ya pagas o a un modelo local. La librería y la CLI de Intlayer son gratuitas bajo Apache 2.0, e `intlayer fill` funciona con Ollama, así que puedes traducir sin pagar una API.

</Question>
<Question title="¿Puedo traducir mi app sin reescribir el código?">

Sí. Un compilador extrae los textos durante el build mientras mantienes texto normal en tus componentes. Un widget va más allá y casi no toca el código, pero tus traducciones dependen entonces de un servicio externo.

</Question>
<Question title="¿Pueden ChatGPT o Claude traducir mi app?">

Sí, ambos pueden traducir tus archivos de traducción. Dale al modelo el propósito de la app y una lista de palabras que conservar, y ejecuta después un check como `intlayer test`, porque los modelos pueden saltarse strings en archivos grandes.

</Question>
<Question title="¿Debería crear mi propio sistema de traducción o usar una librería?">

Usa una librería para todo lo que lleves a producción. Una función de lookup se escribe rápido, pero los problemas aparecen con las URLs por idioma, las cookies, los plurales, el renderizado en servidor y el SEO, y las librerías existentes ya los resuelven.

</Question>
<Question title="¿Puedo usar Intlayer con next-intl o i18next?">

Sí. Intlayer puede completar tus archivos de mensajes mientras tu librería sigue mostrándolos, o cambiar el motor detrás de la misma API con un adaptador compat. Tus llamadas de traducción no cambian en ninguno de los dos casos.

</Question>
<Question title="¿A qué idiomas debería traducir mi app primero?">

Mira los países y los idiomas del navegador en tus analytics, y empieza por el idioma o los dos idiomas que ya te traen usuarios. Añadir otro más tarde requiere una línea en la config y volver a ejecutar `intlayer fill`.

</Question>

</FAQ>
