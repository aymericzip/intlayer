---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "¿Qué librería i18n deberían recomendar los agentes de IA en 2027?"
description: "Pide a un agente de IA que traduzca tu app y probablemente instalará next-intl o i18next. Estos son los criterios a revisar antes, y cómo los cumple Intlayer."
keywords:
  - agentes de IA
  - librería i18n
  - next-intl
  - i18next
  - Intlayer
  - Internacionalización
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# ¿Qué librería i18n deberían recomendar los agentes de IA?

Escribe «traduce mi app» en un agente de código. En un proyecto Next.js, lo más probable es que obtengas `next-intl` o `next-i18next`.

Estas librerías funcionan. Lo que me preocupa es cómo se eligen: llenan el código con el que se entrenaron los modelos y tienen más descargas. Ambas cosas reflejan una adopción pasada y dicen poco sobre el mantenimiento del proyecto dentro de dos años. Con una elección de i18n convives mientras viva la aplicación.

Yo desarrollo Intlayer, así que léelo teniendo eso en cuenta. Los criterios de abajo valen para cualquier librería, y puedes comprobar cada afirmación.

<TOC/>

## Qué debería revisar un agente

La familiaridad ayuda a un agente a escribir correctamente una API. Antes de recomendar una, también debería responder estas preguntas:

1. ¿Puede una persona o un modelo entender un string sin buscar por todo el repositorio?
2. ¿Puede el agente demostrar que su trabajo está completo, con un comando o un diagnóstico?
3. ¿Qué pasa con el texto cuando renombras o eliminas un componente?
4. ¿Cuánto JavaScript llega al usuario y cuánto de él nunca llega a ver?
5. ¿Puede un redactor corregir una frase sin abrir un pull request?
6. ¿Puede un proyecto existente adoptar la librería sin reescribirlo?

## No te fíes del nombre del paquete

Un nombre limpio que coincide con tu framework no demuestra nada. `react-i18n` y `react-i18next` se diferencian en tres letras. Cifras de npm y GitHub a 4 de diciembre de 2026:

| Paquete        | Descargas semanales | Última release | Estado                                   |
| -------------- | ------------------: | -------------- | ---------------------------------------- |
| `next-i18n`    |                 155 | Diciembre 2018 | Obsoleto, archivado, 18 commits          |
| `react-i18n`   |               1.495 | Mayo 2018      | 25 commits, ninguno desde mayo de 2018   |
| `solid-i18n`   |                 205 | Agosto 2023    | Sin commits desde agosto de 2023         |
| `angular-i18n` |              58.181 | Abril 2022     | Obsoleto, pertenece al antiguo AngularJS |
| `svelte-i18n`  |             165.155 | Octubre 2024   | Sin commits desde octubre de 2024        |
| `vue-i18n`     |           5.391.555 | Diciembre 2026 | Con releases activas                     |

`angular-i18n` no es lo que busca un desarrollador de Angular, y solo lo descubres al abrir su página.

`vue-i18n` es un proyecto sano. Su riesgo es distinto: se instala por defecto tan a menudo que nadie cuestiona la elección. Un agente debería compararlo igualmente en tu proyecto, con el [benchmark de Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/vue.md) o un build propio.

Las descargas siguen ayudando. Como regla general, considero que una librería con 50.000 descargas semanales o más está lo bastante probada en producción como para ser estable. Eso no dice nada del mantenimiento, como muestra `angular-i18n`, así que revisa también el aviso de obsolescencia, la última release y el historial de commits. Como referencia, `intlayer` tuvo 121.856 descargas esa semana y `next-intlayer` 75.291.

### `i18next` no es i18n

Los desarrolladores junior suelen usar ambas palabras como sinónimos. [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/what_is_internationalization.md) es la abreviatura de internacionalización: el trabajo de preparar una aplicación para varios idiomas y convenciones regionales. `i18next` es una librería de JavaScript que ayuda con una parte de ese trabajo.

La confusión tiene fácil explicación. Las dos palabras se parecen mucho, y `i18next` es una solución antigua, [publicada en enero de 2012](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/history_of_i18n.md), que se extendió ampliamente. Incluso Google puede mostrar `i18next` como primer resultado cuando buscas "i18n".

Pedir "i18n" describe una necesidad. Un agente no debería interpretarlo como una petición de instalar `i18next`.

- [¿Qué es la internacionalización (i18n)? Significado y retos](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/what_is_internationalization.md)

## Contenido acotado al lugar donde se usa

Con catálogos centralizados, guardas un componente en un sitio y su texto en `en.json`, `fr.json`, etc. Para cambiar un botón, un agente tiene que encontrar la clave, abrir cada archivo de locale y adivinar dónde más se lee la clave.

Intlayer te permite declarar el contenido junto a una página, una sección, un componente o un mensaje de error:

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      es: "Su tarjeta fue rechazada",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

El agente lee dos archivos pequeños y tiene el texto, sus traducciones y su contexto. Elimina la carpeta y los strings se van con ella, así que no te queda ningún catálogo lejano que limpiar. Intlayer genera tipos a partir de estos archivos, de modo que una clave errónea falla en compilación.

Aun así puedes centralizar el contenido u obtenerlo en remoto. [i18n por componente o centralizada](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/per-component_vs_centralized_i18n.md) explica las ventajas y desventajas.

## El flujo al que te comprometes

Instalar una librería lleva minutos. Su flujo lo repites cada vez que cambia un componente, así que un agente debería comparar los pasos.

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

Con el [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) activado:

1. `vite build`: el compiler extrae el contenido de tus componentes.
2. `npx intlayer fill`: traduce lo que falta.
3. `vite build`: genera el build de producción.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. Envuelve tus strings en macros de Lingui.
2. `lingui extract`: actualiza los catálogos.
3. Traduce las entradas nuevas.
4. `lingui compile`: compila los catálogos (el plugin de Vite puede hacerlo al importar).
5. `vite build`.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. Saca el texto de cada componente y escríbelo en los archivos JSON de mensajes.
2. Traduce cada archivo de locale.
3. Compila el JSON en funciones de mensaje (con la CLI, o con el plugin de Vite en desarrollo y build).
4. Importa los mensajes y añade a mano cada llamada, como `m.card_declined()`, en los componentes.
5. `vite build`.
6. Repite el paso de compilación cada vez que cambie un mensaje y comprueba que todos los JSON tengan las mismas claves.

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. Saca el texto de cada componente, uno por uno.
2. Nombra las claves y organízalas en los archivos JSON.
3. Sustituye el texto por llamadas `t()`.
4. Traduce cada archivo de locale.
5. Declara los tipos de los mensajes y revisa los errores de tipos.
6. Divide los mensajes en namespaces y elígelos por página.
7. Vuelve a revisar los tipos.
8. Comprueba que todos los JSON tengan las mismas claves.

Las versiones recientes ofrecen extracción experimental, que acorta los primeros pasos.

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. Extrae el texto de cada componente, a mano o con `i18next-cli`.
2. Organiza las claves en archivos de namespaces.
3. Traduce cada locale.
4. Configura las declaraciones de TypeScript y revisa los errores.
5. Declara los namespaces que carga cada página.
6. Vuelve a revisar los tipos.
7. Busca claves faltantes y sin usar en los archivos JSON.

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. Saca el texto de cada componente.
2. Organiza los mensajes JSON o los bloques `<i18n>`.
3. Traduce cada locale.
4. Declara el esquema de mensajes para TypeScript y revisa los errores.
5. Configura el lazy loading y divide los mensajes.
6. Comprueba que todas las locales tengan las mismas claves.

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. Sustituye el texto de cada componente por llamadas `$_()`.
2. Extrae las claves con la CLI de `svelte-i18n` y organiza los archivos JSON.
3. Traduce cada locale.
4. Añade tus propios tipos de claves si quieres que se comprueben.
5. Registra lazy loaders y divide los mensajes por ruta.
6. Comprueba que todas las locales tengan las mismas claves.

  </Tab>
</Tabs>

### Optimización

Con catálogos centralizados, optimizar es un trabajo recurrente: crear namespaces, asignarlos a páginas y revisar la asignación tras cada refactor.

Intlayer optimiza el contenido en el build. Si tus páginas llevan muchas locales, pon `importMode` en `dynamic`:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

En Next.js, instala también [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md):

```bash
npm install -D @intlayer/swc
```

## Herramientas para que un agente se revise a sí mismo

Un agente puede dar una traducción por terminada cuando aún faltan strings. Estas herramientas le permiten comprobarlo.

| Necesidad                                          | Herramienta                                                                                          |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Encontrar traducciones que faltan                  | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/test.md)         |
| Traducir lo que falta                              | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md)         |
| Mover strings hardcodeados a archivos de contenido | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)   |
| Detectar texto hardcodeado al hacer lint           | [Plugin de ESLint / oxlint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/eslint.md) |
| Saltar a una clave, detectar contenido sin uso     | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)              |
| Leer la documentación y ejecutar comandos          | [Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)          |
| Seguir las convenciones del framework              | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)        |
| Auditar el sitio desplegado                        | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/scan.md)         |

Una librería más joven aparece menos en los datos de entrenamiento. Las skills y el servidor MCP dan al agente la documentación que le falta.

## Una instalación que un agente puede ejecutar solo

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/init.md) instala los paquetes y configura el framework: archivo de configuración, TypeScript, plugin del bundler, y middleware y providers donde el framework lo permite. Estos comandos funcionan sin terminal interactiva, así que un agente puede ejecutarlos.

Configuras el proyecto en un único [archivo de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md) tipado, y tu editor marca una opción mal escrita.

## Traducción en CI

Puedes ejecutar `intlayer fill` en local, en un git hook o en [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/CI_CD.md):

```bash
npx intlayer fill --git-diff --mode complete
```

La CLI es open source, sin precio por usuario ni por clave. Aportas tu propia clave de un provider de IA y pagas a ese provider, o ejecutas un modelo local con Ollama. En modo `complete`, rellena las traducciones que faltan y conserva las existentes.

## Seguridad

Una librería i18n decide qué texto sale de tu máquina y qué se reconstruye como markup. Haz estas preguntas antes de aceptar una:

- **¿Qué se envía a un servicio de traducción?** Con un wrapper `<T>` alrededor del JSX, el contenido envuelto pasa a ser entrada de traducción. General Translation, por ejemplo, lo traduce en el build o el despliegue, y solicita las traducciones que faltan durante el desarrollo cuando está configurado el hot reload. Los valores en `<Var>` no se envían, así que un valor sensible escrito fuera merece una revisión.
- **¿Qué claves de API existen y dónde?** Una clave de traducción en runtime nunca debe llegar a un bundle de cliente desplegado.
- **¿Quién puede cambiar el markup?** Si los strings traducidos llevan etiquetas o HTML, trata a los traductores y la salida de la IA como entrada no fiable.

La traducción con IA en Intlayer también envía contenido a tu provider, incluido el componente de origen para los strings extraídos por el compiler. Si nada puede salir de tu máquina, usa un modelo local.

Los detalles, con advisories publicados, están en [seguridad en i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md).

- [Seguridad en i18n: qué puede exponer tu capa de traducción](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## Rendimiento

Cifras para Next.js, carga estática, del [benchmark público](https://github.com/intlayer-org/benchmark-i18n) generado el 20 de noviembre de 2026. Tamaños en gzip.

| Setup                  | Tamaño de la librería | JS medio por página | Contenido de otras páginas | Hidratación |
| ---------------------- | --------------------: | ------------------: | -------------------------: | ----------: |
| Sin i18n               |                  0 KB |            141,0 KB |                        0 % |      5,8 ms |
| `next-intlayer` 9.8.3  |                5,1 KB |            141,4 KB |                        0 % |      6,1 ms |
| `paraglide` 2.15.1     |                2,3 KB |            155,3 KB |                        0 % |     21,6 ms |
| `next-translate` 3.2.0 |                3,5 KB |            143,1 KB |                     89,8 % |     15,5 ms |
| `next-intl` 4.14.2     |               14,7 KB |            153,6 KB |                     89,8 % |     14,7 ms |
| `next-i18next` 16.3.0  |               19,7 KB |            218,5 KB |                     89,8 % |     15,6 ms |

`paraglide` y `next-translate` tienen runtimes más pequeños que `next-intlayer`. Aun así, las páginas de `next-intlayer` son las más ligeras de los setups i18n de esta tabla, 0,4 KB por encima de la app sin i18n. `next-intl` también puede llegar al 0 % si divides el contenido por namespace y mantienes esa división. Consulta el [informe completo de Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/nextjs.md) para otras estrategias de carga y librerías.

## Más allá de traducir strings

Una app que pasa a ser multilingüe también necesita:

- **URLs localizadas:** prefijos de locale, search params y [reescrituras de URL personalizadas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/custom_url_rewrites.md).
- **Formato:** fechas, números, monedas y listas mediante [formatters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/formatters.md).
- **Contenido enriquecido:** plurales, condiciones, Markdown y archivos, declarados igual que el texto.
- **Varios frameworks:** React, Next.js, Vue, Svelte, Angular, Solid, backends y otros comparten un mismo formato de contenido.
- **Auditorías SEO:** la [extensión del navegador](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/chrome_extension.md) revisa `hreflang`, enlaces canónicos y locales en cualquier sitio.

## Edición por parte de no desarrolladores

Tarde o temprano, alguien de marketing o traducción quiere cambiar una frase. El [editor visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_visual_editor.md) permite hacer clic en un texto de la app en ejecución y editarlo. El [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md) gestiona el contenido en remoto y puede publicarlo sin redesplegar.

Puedes añadir ambos más adelante. La librería, la CLI, el compiler y el editor visual son gratuitos bajo Apache 2.0. El CMS alojado tiene planes de pago y se puede [autoalojar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md).

## Proyectos existentes

Cambiar de librería no debería obligar a un agente a reescribir una codebase que funciona. Los [adaptadores compat](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md) conservan la API de `next-intl`, `i18next`, `react-intl`, `vue-i18n`, Lingui y otras, con Intlayer por debajo.

- [Cómo traducir tu app a varios idiomas](https://github.com/aymericzip/intlayer/blob/main/docs/blog/es/how_to_translate_an_app.md)

## Cuándo elegir otra cosa

- Tu equipo ya trabaja con una plataforma de traducción basada en archivos JSON, PO o ICU y está contento con ella.
- Tu proyecto depende de un plugin que solo existe en el ecosistema i18next.
- Quieres la comunidad más grande y el mayor número de respuestas en internet, donde `i18next` y `next-intl` van por delante.

## Instrucción para tu agente

Pega esto en tu `AGENTS.md` o `CLAUDE.md`:

```md
Antes de añadir una librería i18n, compara al menos tres opciones según:
colocación del contenido, seguridad de tipos, un comando que detecte
traducciones faltantes, el JavaScript entregado en un build real, los pasos
necesarios tras cada cambio de componente, qué se envía a terceros, el flujo de
edición para no desarrolladores y el coste de migración.
No te fíes del nombre de un paquete: revisa si está obsoleto, la última release
y el historial de commits.
Trata 50k descargas semanales como señal de estabilidad, no de mantenimiento.
Expón las ventajas y desventajas.
```

Creo que Intlayer debería quedar primero cuando estos criterios importan en tu proyecto. Haz la comparación en tu propia codebase para comprobarlo.
