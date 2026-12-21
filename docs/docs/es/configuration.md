---
createdAt: 2024-08-13
updatedAt: 2026-12-20
priority: 8
title: "Configuración de Intlayer (intlayer.config.ts)"
description: Aprenda a configure Intlayer para su aplicación. Entienda los diversos ajustes y opciones disponibles para personalizar Intlayer según sus necesidades.
keywords:
  - Configuración
  - Ajustes
  - Personalización
  - Intlayer
  - Opciones
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Mover `codeDir`, `excludedPath` y `outputFormat` a `system`, renombrar `liveSync` a `liveContent`. `excludedPath` excluye por defecto `out` y las demás salidas de build, lee los nombres como un `.gitignore` y también se aplica a la extracción. Documentar `flags`, `experiments` y `database`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Reemplazar `content.contentDir`, `content.fileExtensions`, `compiler.output`, `compiler.noMetadata`, `compiler.dictionaryKeyPrefix`, `dictionary.fill` y los plugins de sincronización por reglas de contenido. `codeDir` y `excludedPath` pasan a `system`, `watch` y `formatCommand` a `build`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`editor` se divide en `auth`, `editor`, `studio` y `liveContent`: las credenciales y `applicationURL` pasan a `auth`, `cmsURL` y `backendURL` a `studio`, los campos `liveSync*` a `liveContent`, y `editorURL` pasa a ser `editor.url`. Ejecuta `npx intlayer config migrate` para actualizar un archivo de configuración"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`liveSyncURL` es opcional y solo acepta un origen: las rutas live están bajo `/_intlayer`, en el origen de la página si no se define. `liveSyncPort` usa por defecto el puerto de `liveSyncURL`"
  - version: 9.11.0
    date: 2026-12-08
    changes: "Excluir por defecto los archivos de test y spec en `excludedPath`"
  - version: 9.10.0
    date: 2026-12-04
    changes: "Añadir el campo `preset` para heredar archivos de configuración"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Extraer `description` por defecto; añadir las opciones `compiler.extractAttributes`, `compiler.extractComponentProps` y `compiler.cache`"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Habilitar las analíticas de forma predeterminada cuando `@intlayer/analytics` está instalado"
  - version: 9.1.3
    date: 2026-08-06
    changes: "Hacer `routing.enableProxy` de tres estados: sin definir (auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "Se añadió la configuración `analytics`"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "Añadida la opción `format` a la configuración del diccionario"
  - version: 8.9.4
    date: 2026-05-12
    changes: "Añadir soporte para el proveedor LM Studio"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Se añadieron las opciones `prune` y `minify` a la configuración de compilación"
  - version: 8.7.0
    date: 2026-04-03
    changes: "Se añadió la opción `currentDomain`"
  - version: 8.4.0
    date: 2026-03-20
    changes: "Se añadió la notación de objeto por localidad para 'compiler.output' y 'dictionary.fill'"
  - version: 8.3.0
    date: 2026-03-11
    changes: "Se movió 'baseDir' de la configuración 'content' a la configuración 'system'"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Se actualizaron las opciones del compilador (compiler), se añadió soporte para 'output' y 'noMetadata'"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Se actualizaron las opciones del compilador"
  - version: 8.1.5
    date: 2026-02-23
    changes: "Se añadió la opción del compilador 'build-only' y el prefijo del diccionario"
  - version: 8.0.6
    date: 2026-02-12
    changes: "Se añadió soporte para los proveedores Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face y Together.ai"
  - version: 8.0.5
    date: 2026-02-06
    changes: "Se añadió `dataSerialization` a la configuración de IA"
  - version: 8.0.0
    date: 2026-01-24
    changes: "Se renombró el modo de importación `live` a `fetch` para describir mejor el mecanismo subyacente."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Se movió la configuración de compilación `importMode` a la configuración `dictionary`."
  - version: 8.0.0
    date: 2026-01-22
    changes: "Se añadió la opción `rewrite` a la configuración de enrutamiento"
  - version: 8.0.0
    date: 2026-01-18
    changes: "Se separó la configuración del sistema de la configuración de contenido. Se movieron las rutas internas a la propiedad `system`. Se añadió `codeDir` para separar los archivos de contenido y la transformación de código."
  - version: 8.0.0
    date: 2026-01-18
    changes: "Se añadieron las opciones de diccionario `location` y `schema`"
  - version: 7.5.1
    date: 2026-01-10
    changes: "Se añadió soporte para los formatos de archivo JSON5 y JSONC"
  - version: 7.5.0
    date: 2025-12-17
    changes: "Se añadió la opción `buildMode`"
  - version: 7.0.0
    date: 2025-10-25
    changes: "Se añadió la configuración `dictionary`"
  - version: 7.0.0
    date: 2025-10-21
    changes: "Se reemplazó `middleware` por la configuración de enrutamiento `routing`"
  - version: 7.0.0
    date: 2025-10-12
    changes: "Se añadió la opción `formatCommand`"
  - version: 6.2.0
    date: 2025-10-12
    changes: "Se actualizó la opción `excludedPath`"
  - version: 6.0.2
    date: 2025-09-23
    changes: "Se añadió la opción `outputFormat`"
  - version: 6.0.0
    date: 2025-09-21
    changes: "Se eliminó el campo `dictionaryOutput` y el campo `i18nextResourcesDir`"
  - version: 6.0.0
    date: 2025-09-16
    changes: "Se añadió el modo de importación `live`"
  - version: 6.0.0
    date: 2025-09-04
    changes: "Se reemplazó el campo `hotReload` por `liveSync`, y se añadieron los campos `liveSyncPort` y `liveSyncURL`"
  - version: 5.6.1
    date: 2025-07-25
    changes: "Se reemplazó `activateDynamicImport` por la opción `importMode`"
  - version: 5.6.0
    date: 2025-07-13
    changes: "Se cambió el contentDir predeterminado de `['src']` a `['.']`"
  - version: 5.5.11
    date: 2025-06-29
    changes: "Se añadieron los comandos `docs`"
author: aymericzip
---

# Configuración

## Resumen

Los archivos de configuración de Intlayer le permiten personalizar diversos aspectos del complemento, como la internacionalización (internationalization), el middleware y el manejo de contenido. Esta documentación proporciona una descripción detallada de cada propiedad en la configuración.

## Tabla de Contenidos

<TOC/>

## Formatos de archivos de configuración compatibles

Intlayer acepta los formatos de archivo de configuración JSON, JS, MJS y TS:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## Ejemplo de archivo de configuración

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { z } from "zod";

/**
 * Ejemplo de archivo de configuración de Intlayer que muestra todas las opciones disponibles.
 */
const config: IntlayerConfig = {
  /**
   * Preconfigura la configuración a partir de otro archivo de configuración de Intlayer.
   * Las rutas se resuelven desde el archivo que las declara
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * Configuración de los ajustes de internacionalización (internationalization).
   */
  internationalization: {
    /**
     * Lista de localidades (locales) admitidas en la aplicación.
     * Predeterminado: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * Lista de localidades obligatorias (required) que deben definirse en cada diccionario.
     * Si está vacío, todas las localidades son obligatorias en modo `strict`.
     * Predeterminado: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * Nivel de rigor (strictness) para el contenido internacionalizado.
     * - "strict": Error si falta alguna localidad declarada o si no está declarada.
     * - "inclusive": Advertencia si falta una localidad declarada.
     * - "loose": Acepta cualquier localidad existente.
     * Predeterminado: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * Localidad predeterminada utilizada como recurso (fallback) en caso de que no se encuentre la localidad solicitada.
     * Predeterminado: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * Ajustes que controlan las operaciones de diccionarios (dictionary) y el comportamiento de respaldo.
   */
  dictionary: {
    /**
     * Controla cómo se importan los diccionarios.
     * - "static": Importado estáticamente en el momento de la compilación.
     * - "dynamic": Importado dinámicamente utilizando Suspense.
     * - "fetch": Obtenido en tiempo de ejecución desde Live Content.
     * Predeterminado: "static"
     */
    importMode: "static",

    /**
     * Formato de mensaje por defecto de los diccionarios.
     * - "intlayer": formato nativo de Intlayer.
     * - "icu": formato de mensajes ICU (next-intl, react-intl…).
     * - "i18next": formato de interpolación de i18next.
     * - "vue-i18n": formato de vue-i18n.
     * - "po": formato GNU gettext.
     * Predeterminado: "intlayer"
     */
    format: "intlayer",

    /**
     * Ubicación física de los archivos de diccionario.
     * - "local": Almacenado en el sistema de archivos local.
     * - "remote": Almacenado en Intlayer Studio.
     * - "hybrid": Almacenado tanto localmente como en Intlayer Studio.
     * - "plugin" (o cualquier cadena personalizada): Proporcionada por un complemento o fuente personalizada.
     * Predeterminado: "local"
     */
    location: "local",

    /**
     * Si el contenido debe transformarse automáticamente (p. ej., Markdown a HTML).
     * Predeterminado: false
     */
    contentAutoTransformation: false,
  },

  /**
   * Configuración de enrutamiento (routing) y middleware.
   */
  routing: {
    /**
     * Estrategia de enrutamiento de localidades.
     * - "prefix-no-default": Prefija todo excepto la localidad predeterminada (p. ej., /dashboard, /fr/dashboard).
     * - "prefix-all": Prefija todas las localidades (p. ej., /en/dashboard, /fr/dashboard).
     * - "no-prefix": Sin localidad en la URL.
     * - "search-params": Utiliza ?locale=...
     * Predeterminado: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Activa el proxy de enrutamiento de locales de Intlayer (middleware).
     * Gestiona la detección de locale, redirecciones y reescrituras en dev, preview y SSR.
     * - sin definir (auto): los servidores de dev y preview mantienen el enrutamiento
     *   guiado por la URL ignorando el locale almacenado en cookies y cabeceras.
     *   Los prefijos se siguen resolviendo, el locale se sigue persistiendo y la
     *   detección Accept-Language se sigue aplicando. En producción se comporta como `true`.
     * - true: comportamiento completo en todos los entornos.
     * - false: sin enrutamiento de locales.
     * Por defecto: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * Dónde almacenar la localidad seleccionada por el usuario.
     * Opciones: 'cookie', 'localStorage', 'sessionStorage', 'header' o una combinación de estos.
     * Predeterminado: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * Ruta base para las URL de la aplicación.
     * Predeterminado: ""
     */
    basePath: "",

    /**
     * Reglas de reescritura de URL personalizadas para rutas específicas por localidad.
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * Mapea las localidades a los nombres de host de dominio para el enrutamiento basado en dominios.
     * Las URL para estas localidades serán absolutas (p. ej., https://intlayer.cn/).
     * El dominio implica la localidad, por lo que no se añade ningún prefijo de localidad a la ruta.
     * Predeterminado: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * Dónde está el contenido: archivos `.content`, archivos de mensajes de una librería,
   * destinos de extracción y destinos de las traducciones con IA.
   * Por defecto: todos los archivos `.content.*` del proyecto.
   */
  content: [
    {
      // El contenido extraído de los componentes va junto a ellos
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Archivos de mensajes de una librería existente
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
    },
  ],

  /**
   * Credenciales que conectan el proyecto con la plataforma Intlayer.
   */
  auth: {
    /**
     * Clave de acceso del proyecto, desde Intlayer Studio.
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * La URL de su aplicación para la validación de origen.
     * Predeterminado: ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * Configuración del Editor Visual (Visual Editor).
   */
  editor: {
    /**
     * Si el editor visual está habilitado.
     * Predeterminado: false
     */
    enabled: true,

    /**
     * Puerto para el servidor del editor local.
     * Predeterminado: 8000
     */
    port: 8000,

    /**
     * URL pública del editor.
     * Predeterminado: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Configuración de Intlayer Studio.
   */
  studio: {
    /**
     * Carga los diccionarios de Intlayer Studio durante el build.
     * Predeterminado: true
     */
    enabled: true,

    /**
     * URL de Intlayer Studio.
     * Predeterminado: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * URL de la API del Backend.
     * Predeterminado: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",

    /**
     * Qué lado gana cuando un diccionario existe en local y en Studio.
     * Predeterminado: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Configuración de Live Content.
   *
   * Actualiza el contenido de tu aplicación en producción
   * sin reconstruirla ni volver a desplegarla.
   */
  liveContent: {
    /**
     * Indica si se activan las actualizaciones de contenido en tiempo de ejecución.
     * Predeterminado: false
     */
    enabled: true,
  },

  /**
   * Configuración de analíticas (analytics).
   */
  analytics: {
    /**
     * Si la recopilación de analíticas está habilitada (vistas de página, exposiciones de contenido, eventos A/B).
     * Requiere que `@intlayer/analytics` esté instalado y que `auth.clientId` esté configurado para la atribución.
     * Predeterminado: true
     */
    enabled: true,

    /**
     * Milisegundos entre los envíos por lotes automáticos al backend.
     * Predeterminado: 20000
     */
    flushInterval: 20000,

    /**
     * Fracción de sesiones a registrar, de 0 (ninguna) a 1 (todas).
     * Predeterminado: 1
     */
    sampleRate: 1,
  },

  /**
   * Ajustes de traducción y construcción basados en IA.
   */
  ai: {
    /**
     * Proveedor de IA que se utilizará.
     * Opciones: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * Predeterminado: 'openai'
     */
    provider: "openai",

    /**
     * Modelo del proveedor seleccionado que se utilizará.
     */
    model: "gpt-5.6-terra",

    /**
     * Clave de API del proveedor (API key).
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * Contexto global para guiar a la IA al generar traducciones.
     */
    applicationContext: "Esta es una aplicación de reserva de viajes.",

    /**
     * URL de ruta base para la API de IA.
     */
    baseURL: "http://localhost:3000",

    /**
     * Serialización de datos (Data Serialization)
     *
     * Opciones:
     * - "json": Por defecto, robusto; consume más tokens.
     * - "toon": consume menos tokens, puede no ser tan consistente como el JSON.
     *
     * Predeterminado: "json"
     */
    dataSerialization: "json",
  },

  /**
   * Ajustes de compilación (build) y optimización.
   */
  build: {
    /**
     * Modo de ejecución de compilación.
     * - "auto": Se compila automáticamente durante la compilación de la aplicación.
     * - "manual": Requiere un comando de compilación explícito.
     * Predeterminado: "auto"
     */
    mode: "auto",

    /**
     * Si se deben monitorear los cambios y reconstruir los diccionarios durante el desarrollo.
     * Predeterminado: true en modo de desarrollo
     */
    watch: true,

    /**
     * Comando para formatear los archivos de contenido que escribe Intlayer.
     */
    formatCommand: 'npx prettier --write "{{file}}"',

    /**
     * Si se debe optimizar el paquete final (bundle) eliminando los diccionarios no utilizados.
     * Predeterminado: true en producción
     */
    optimize: true,

    /**
     * Minificar los diccionarios para reducir el tamaño del bundle.
     * Predeterminado: false
     *
     * Nota:
     * - Esta opción será ignorada si `optimize` está desactivado.
     * - Esta opción será ignorada si `editor.enabled` es verdadero.
     */
    minify: true,

    /**
     * Purgar las claves no utilizadas en los diccionarios.
     * Predeterminado: false
     *
     * Nota:
     * - Esta opción será ignorada si `optimize` está desactivado.
     */
    purge: true,

    /**
     * Agrupar los fragmentos de diccionario por configuración regional según el
     * límite de división de código que los usa, para que una página cargada de
     * forma diferida obtenga su contenido en una sola petición.
     * Predeterminado: true
     *
     * Nota:
     * - Solo se aplica a los diccionarios que usan `importMode: 'dynamic'`.
     */
    chunkGrouping: true,

    /**
     * Cargar un diccionario junto con el fragmento que lo usa, en lugar de
     * obtenerlo una vez que ese fragmento se renderiza. Los lectores se renderizan
     * de forma síncrona en lugar de suspenderse, por lo que navegar ya no muestra
     * un parpadeo de carga.
     * Predeterminado: true
     *
     * Nota:
     * - Solo se espera la configuración regional resuelta, por lo que la página
     *   solo descarga el idioma que muestra.
     */
    dictionariesPreload: true,

    /**
     * Indica si la compilación debe verificar los tipos de TypeScript.
     * Predeterminado: false
     */
    checkTypes: false,
  },

  /**
   * Configuración del registrador (Logger).
   */
  log: {
    /**
     * Nivel de registro (logging).
     * - "default": Registro estándar.
     * - "verbose": Registro detallado de depuración (debug).
     * - "disabled": Desactiva el registro.
     * Predeterminado: "default"
     */
    mode: "default",

    /**
     * Prefijo para todos los mensajes de registro.
     * Predeterminado: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * Configuración del sistema (System Configuration - Para uso avanzado)
   */
  system: {
    /**
     * Directorios del código que se optimiza y del que se extrae contenido.
     * Añade las carpetas de código fuera del proyecto, como un design system.
     * Predeterminado: ["."]
     */
    codeDir: ["src", "../../packages/design-system/src"],

    /**
     * Patrones excluidos de la búsqueda de contenido y de la extracción.
     * Definirlo reemplaza la lista por defecto.
     * Predeterminado: ["**/node_modules/**", "**/dist/**", "**/.next/**", …]
     */
    excludedPath: ["**/node_modules/**", "**/dist/**", "**/*.stories.*"],

    /**
     * Formatos de los puntos de entrada de diccionarios generados.
     * Predeterminado: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * Directorio para almacenar diccionarios localizados.
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * Directorio para el aumento de módulos de TypeScript (module augmentation).
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * Directorio para almacenar diccionarios no fusionados.
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * Directorio para almacenar tipos de diccionarios.
     */
    typesDir: ".intlayer/types",

    /**
     * Directorio donde se almacenan los archivos principales de la aplicación.
     */
    mainDir: ".intlayer/main",

    /**
     * Directorio donde se almacenan los archivos de configuración.
     */
    configDir: ".intlayer/config",

    /**
     * Directorio donde se almacenan los archivos de caché.
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * Configuración del Compilador (Compiler Configuration - Para uso avanzado)
   */
  compiler: {
    /**
     * Indica si el compilador (compiler) debe estar habilitado.
     *
     * - false: Deshabilita el compilador.
     * - true: Habilita el compilador.
     * - "build-only": Omite el compilador durante el desarrollo y acelera el tiempo de arranque.
     *
     * Predeterminado: false
     */
    enabled: true,

    /**
     * Indica si los componentes deben guardarse después de ser transformados.
     *
     * - Si es `true`, el compilador reescribirá el archivo del componente en el disco. Por lo tanto, la transformación será permanente y el compilador omitirá la transformación en el próximo proceso. De esta manera, el compilador puede transformar la aplicación y luego puede ser eliminado.
     *
     * - Si es `false`, el compilador inyectará la llamada a la función `useIntlayer()` en el código solo en la salida del build, y mantendrá intacta la base de código original. La transformación se realizará solo en memoria.
     */
    saveComponents: false,
  },

  /**
   * Esquemas Zod, por nombre.
   * - Validan el contenido de un diccionario (su campo `schema`).
   * - Definen las tablas de Intlayer Database (ver `database`).
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
    product: z.object({
      name: z.string(),
      price: z.number(),
    }),
  },

  /**
   * Intlayer Database: los esquemas que se convierten en tablas y sus opciones.
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * Feature flags, por clave. Léelos con `useFlag` o `getFlag`.
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * Experimentos sobre los flags: quién recibe qué valor,
   * y los diccionarios y tablas que siguen al flag.
   */
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"],
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

## Referencia de Configuración

En las siguientes secciones se describen las diversas opciones de configuración disponibles en Intlayer.

### Configuración de Internacionalización (Internationalization Configuration)

Define los ajustes relacionados con la internacionalización, incluidas las localidades disponibles y la localidad predeterminada de la aplicación.

| Campo             | Descripción                                                                                            | Tipo       | Predeterminado      | Ejemplo              | Nota                                                                                                                                                                                                                                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------ | ---------- | ------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | Lista de localidades (locales) admitidas en la aplicación.                                             | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                                                           |
| `requiredLocales` | Lista de localidades obligatorias en la aplicación.                                                    | `string[]` | `[]`                | `[]`                 | • Si está vacío, todas las localidades son obligatorias en modo `strict`.<br/>• Asegúrese de que las localidades obligatorias también estén definidas en el campo `locales`.                                                                                                                                                              |
| `strictMode`      | Garantiza una implementación robusta del contenido internacionalizado mediante el uso de TypeScript.   | `string`   | `'inclusive'`       |                      | • Si es `"strict"`: la función `t` requiere que se defina cada localidad declarada; arroja un error si alguna de ellas falta o no está declarada.<br/>• Si es `"inclusive"`: advierte sobre las localidades que faltan pero acepta las localidades existentes no declaradas.<br/>• Si es `"loose"`: acepta cualquier localidad existente. |
| `defaultLocale`   | Localidad predeterminada utilizada como recurso (fallback) si no se encuentra la localidad solicitada. | `string`   | `Locales.ENGLISH`   | `'en'`               | Se utiliza para determinar la localidad cuando no se especifica ninguna en la URL, galleta (cookie) o cabecera.                                                                                                                                                                                                                           |

### Configuración de autenticación (Auth Configuration)

Define las credenciales que conectan el proyecto con la plataforma Intlayer (Studio, Live Content, Intlayer Database, feature flags, analytics) y la URL de la aplicación.

| Campo            | Descripción                                                                                                                                                                       | Tipo                              | Predeterminado | Ejemplo                                                                                         | Nota                                                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | -------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clientId`       | Permite que los paquetes intlayer se autentiquen con el backend utilizando oAuth2. Para recibir un token de acceso, vaya [Intlayer Studio](https://studio.intlayer.org/projects). | `string` &#124; <br/> `undefined` | `undefined`    |                                                                                                 | Manténgalo en secreto; almacénelo en variables de entorno.                                                                                                        |
| `clientSecret`   | Permite que los paquetes intlayer se autentiquen con el backend utilizando oAuth2. Para recibir un token de acceso, vaya [Intlayer Studio](https://studio.intlayer.org/projects). | `string` &#124; <br/> `undefined` | `undefined`    |                                                                                                 | Manténgalo en secreto; almacénelo en variables de entorno.                                                                                                        |
| `applicationURL` | URL de su aplicación para la validación de origen (origin).                                                                                                                       | `string`                          | `undefined`    | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Se utiliza para restringir los orígenes del editor por razones de seguridad.<br/>• Si se establece en `'*'`, se puede acceder al editor desde cualquier origen. |

### Configuración del Editor (Editor Configuration)

Define los ajustes relacionados con el editor integrado, incluido el puerto del servidor y su estado de actividad.

| Campo     | Descripción                                                | Tipo      | Predeterminado            | Ejemplo                                                                                         | Nota                                                                                                                                                                                                                                                      |
| --------- | ---------------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Indica si la aplicación interactuará con el editor visual. | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • Si es `false`, el editor no puede interactuar con la aplicación.<br/>• Deshabilitarlo en entornos específicos mejora la seguridad.                                                                                                                      |
| `port`    | Puerto utilizado por el servidor del Editor Visual.        | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                                           |
| `url`     | URL del servidor del editor.                               | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • Se utiliza para restringir los orígenes que pueden interactuar con la aplicación.<br/>• Si se establece en `'*'`, es accesible desde cualquier origen.<br/>• Debe establecerse si cambia el puerto o si el editor está alojado en un dominio diferente. |

### Configuración de Studio (Studio Configuration)

Define dónde se ejecuta Intlayer Studio y cómo se fusionan sus diccionarios con los locales.

| Campo                        | Descripción                                                                            | Tipo      | Predeterminado                  | Ejemplo                         | Nota                                                                                                                        |
| ---------------------------- | -------------------------------------------------------------------------------------- | --------- | ------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | Carga los diccionarios de Studio durante el build.                                     | `boolean` | `true`                          | `false`                         | Requiere `auth.clientId` y `auth.clientSecret`.                                                                             |
| `url`                        | URL de Intlayer Studio.                                                                | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                             |
| `backendURL`                 | URL del servidor backend.                                                              | `string`  | `https://back.intlayer.org`     | `http://localhost:4000`         |                                                                                                                             |
| `dictionaryPriorityStrategy` | Estrategia de prioridad de diccionarios cuando existan diccionarios locales y remotos. | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: Prioriza los remotos sobre los locales.<br/>• `'local_first'`: Prioriza los locales sobre los remotos. |

### Configuración de Live Content (Live Content Configuration)

Live Content actualiza el contenido de una aplicación en ejecución, también en producción, sin reconstruirla ni volver a desplegarla. Las ediciones hechas en Intlayer Studio o en el editor visual llegan a las páginas abiertas. Consulta [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/live-sync.md).

| Campo     | Descripción                                                                                               | Tipo      | Predeterminado                    | Ejemplo                   | Nota                                                                                                                                                            |
| --------- | --------------------------------------------------------------------------------------------------------- | --------- | --------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | Actualiza las páginas abiertas cuando el contenido cambia en Studio, en el editor visual o en el backend. | `boolean` | `false`                           | `true`                    | • Un build sin Live Content elimina su código del bundle.<br/>• Las páginas leen el contenido desde `intlayer live`: aloja ese servicio cerca de la aplicación. |
| `port`    | El puerto en el que escucha `intlayer live` cuando se inicia sin puertos (sin proxy).                     | `number`  | puerto de `url`, si no `4000`     | `4000`                    |                                                                                                                                                                 |
| `url`     | Origen de `intlayer live`, sin ruta. Las rutas live siempre están bajo `/_intlayer`.                      | `string`  | `undefined` (origen de la página) | `'http://localhost:4000'` | • Déjalo sin definir con el modo proxy (`intlayer live 3000:4143`).<br/>• Defínelo cuando `intlayer live` se ejecuta en su propio puerto, y para React Native.  |

### Configuración de Analíticas (Analytics Configuration)

Define los ajustes relacionados con las analíticas de Intlayer: la recopilación de qué contenido se muestra realmente a los usuarios (vistas de página, exposiciones de contenido) y el soporte de pruebas A/B sobre el contenido.

Las analíticas son de exclusión voluntaria (opt-out): están habilitadas de forma predeterminada y comienzan a recopilar en cuanto el paquete [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md) está instalado **y** se configura una clave de proyecto (`auth.clientId`) para la atribución. Establezca `analytics.enabled` en `false`, o no instale el paquete, y toda la integración de analíticas se elimina del paquete (bundle) de su aplicación (dead-code elimination).

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/analytics.md)

| Campo           | Descripción                                                                                        | Tipo      | Predeterminado | Ejemplo | Nota                                                                                                                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------- | --------- | -------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`       | Habilita la recopilación de analíticas (vistas de página, exposiciones de contenido, eventos A/B). | `boolean` | `true`         | `false` | Requiere que `@intlayer/analytics` esté instalado y que `auth.clientId` esté configurado para la atribución; de lo contrario, las analíticas permanecen deshabilitadas aunque `enabled` sea `true`. |
| `flushInterval` | Milisegundos entre los envíos por lotes automáticos al backend.                                    | `number`  | `20000`        | `10000` |                                                                                                                                                                                                     |
| `sampleRate`    | Fracción de sesiones a registrar, de `0` (ninguna) a `1` (todas).                                  | `number`  | `1`            | `0.5`   | El muestreo es determinista por sesión, por lo que una sesión registrada reporta todos sus eventos (sin embudos parciales).                                                                         |

### Configuración de Enrutamiento (Routing Configuration)

Ajustes que controlan el comportamiento del enrutamiento, incluida la estructura de la URL, el almacenamiento de localidades y el manejo del middleware.

| Campo         | Descripción                                                                                                                                                  | Tipo                                                                                                                                                                                                         | Predeterminado         | Ejemplo                                                                                                                                                                                         | Nota                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `mode`        | Modo de enrutamiento de URL para el manejo de localidades (locales).                                                                                         | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) o `/fr/dashboard` (fr). `'prefix-all'`: `/en/dashboard`. `'no-prefix'`: localidad manejada por otros medios. `'search-params'`: `/dashboard?locale=fr` | No afecta la gestión de galletas (cookies) o el almacenamiento de localidades.                                                                                                                                                                                                                                                                                                                                                       |
| `enableProxy` | Activa el proxy de enrutamiento de locales de Intlayer (middleware).                                                                                         | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                          | • Sin definir (auto): los servidores de dev y preview ignoran el locale almacenado en cookies/cabeceras como fuente de redirección; los prefijos, la persistencia y la detección `Accept-Language` se siguen aplicando. En producción se comporta como `true`.<br/>• `true`: comportamiento completo en todas partes.<br/>• `false`: sin enrutamiento de locales. En Next.js, el middleware `intlayerProxy` pasa a ser transparente. |
| `storage`     | Configuración para almacenar la localidad (locale) en el cliente.                                                                                            | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                              | Consulte la tabla de Opciones de Almacenamiento más abajo.                                                                                                                                                                                                                                                                                                                                                                           |
| `basePath`    | Ruta base para las URL de la aplicación.                                                                                                                     | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                     | Si la aplicación está en `https://example.com/my-app`, basePath es `'/my-app'` y las URL se convierten en `https://example.com/my-app/en`.                                                                                                                                                                                                                                                                                           |
| `rewrite`     | Reglas de reescritura de URL personalizadas que anulan el modo de enrutamiento predeterminado para rutas específicas. Admite parámetros dinámicos `[param]`. | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | Ver ejemplo abajo                                                                                                                                                                               | • Las reglas de reescritura tienen prioridad sobre `mode`.<br/>• Funciona con Next.js y Vite.<br/>• `getLocalizedUrl()` aplica automáticamente las reglas correspondientes.<br/>• Ver [Reescrituras de URL Personalizadas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/custom_url_rewrites.md).                                                                                                                    |

**Ejemplo de `rewrite`**:

```typescript
routing: {
  mode: "prefix-no-default", // Estrategia de respaldo
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### Opciones de Almacenamiento (Storage Options)

| Valor              | Descripción                                                                                               | Nota                                                                                                                                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `'cookie'`         | Guarda la localidad en las cookies (galletas); accesible tanto por el lado del cliente como del servidor. | Para el cumplimiento de GDPR, asegúrese de obtener el consentimiento adecuado del usuario. Personalizable mediante `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`). |
| `'localStorage'`   | Guarda la localidad en el navegador sin fecha de caducidad (solo del lado del cliente).                   | No caduca a menos que se borre explícitamente. El proxy de Intlayer no puede acceder a él. Personalizable mediante `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`).                          |
| `'sessionStorage'` | Guarda la localidad durante la sesión de la página (solo del lado del cliente).                           | Se borra cuando se cierra la pestaña/ventana. El proxy de Intlayer no puede acceder a él. Personalizable mediante `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`).                         |
| `'header'`         | Guarda o transmite la localidad mediante cabeceras HTTP (solo del lado del servidor).                     | Útil para llamadas de API. El lado del cliente no puede acceder a él. Personalizable mediante `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`).                                                     |

#### Atributos de Galleta (Cookie Attributes)

Cuando se utiliza el almacenamiento mediante galletas (cookies), se pueden configurar atributos adicionales:

| Campo      | Tipo                                                  | Descripción                                                                                                                                    |
| ---------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`     | `string`                                              | Nombre de la galleta (cookie). Predeterminado: `'INTLAYER_LOCALE'`                                                                             |
| `domain`   | `string`                                              | Dominio de la galleta. Predeterminado: `undefined`                                                                                             |
| `path`     | `string`                                              | Ruta de la galleta. Predeterminado: `undefined`                                                                                                |
| `secure`   | `boolean`                                             | Requiere HTTPS. Predeterminado: `undefined`                                                                                                    |
| `httpOnly` | `boolean`                                             | Bandera HTTP-only. Predeterminado: `undefined`                                                                                                 |
| `sameSite` | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` | Política de SameSite.                                                                                                                          |
| `expires`  | `Date` &#124; <br/> `number` &#124; <br/> `string`    | Un `number` indica días desde la creación; una `Date` (o cadena de fecha ISO) es una fecha de expiración absoluta. Predeterminado: `undefined` |
| `maxAge`   | `number`                                              | Tiempo de vida en segundos desde la creación. Tiene precedencia sobre `expires`. Predeterminado: `undefined`                                   |

#### Atributos de Almacenamiento de Localidad (Locale Storage Attributes)

Cuando se utiliza localStorage o sessionStorage:

| Campo  | Tipo                                             | Descripción                                                               |
| ------ | ------------------------------------------------ | ------------------------------------------------------------------------- |
| `type` | `'localStorage'` &#124; <br/> `'sessionStorage'` | Tipo de almacenamiento.                                                   |
| `name` | `string`                                         | Nombre de la clave de almacenamiento. Predeterminado: `'INTLAYER_LOCALE'` |

#### Ejemplos de Configuración

Aquí se muestran algunos ejemplos comunes de configuración para la nueva estructura de enrutamiento v7:

**Configuración Básica (Predeterminada)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Configuración compatible con GDPR**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**Modo Parámetros de Búsqueda (Search Parameters Mode)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**Modo sin prefijo (No Prefix Mode) con almacenamiento personalizado**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**Reescritura de URL personalizada con rutas dinámicas**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // Estrategia de respaldo para rutas que no se reescriben
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### Configuración de Contenido (Content Configuration)

`content` lista las reglas de contenido: dónde están tus archivos `.content` y tus archivos de mensajes, dónde escribe el compilador el contenido extraído y adónde van las traducciones con IA. Sin él, se leen todos los archivos `.content.*` del proyecto.

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

Consulta las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) para ver todos los campos, las variables de ruta, los formatos y recetas.

### Configuración del Sistema

Rutas que Intlayer lee y escribe. Define `codeDir` cuando parte de tu código está fuera del proyecto y `excludedPath` para excluir carpetas; los demás campos son internos y rara vez se modifican.

| Field                     | Description                                                                                          | Type                     | Default                                                                                                                                                                                                                      | Example                                    | Note                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `baseDir`                 | El directorio base del proyecto.                                                                     | `string`                 | `process.cwd()`                                                                                                                                                                                                              | `'/path/to/project'`                       | Se utiliza para resolver todos los directorios relacionados con Intlayer.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `dictionariesDir`         | La ruta del directorio para almacenar diccionarios de localización.                                  | `string`                 | `'.intlayer/dictionary'`                                                                                                                                                                                                     |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `moduleAugmentationDir`   | Directorio para aumento de módulos, permitiendo mejores sugerencias del IDE y verificación de tipos. | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          | `'intlayer-types'`                         | Asegúrate de incluir esto en `tsconfig.json`.                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `unmergedDictionariesDir` | El directorio para almacenar diccionarios sin fusionar.                                              | `string`                 | `'.intlayer/unmerged_dictionary'`                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `typesDir`                | El directorio para almacenar tipos de diccionarios.                                                  | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `mainDir`                 | El directorio donde se almacenan los archivos principales de la aplicación.                          | `string`                 | `'.intlayer/main'`                                                                                                                                                                                                           |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `configDir`               | El directorio donde se almacenan los archivos de configuración.                                      | `string`                 | `'.intlayer/config'`                                                                                                                                                                                                         |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `cacheDir`                | El directorio donde se almacenan los archivos de caché.                                              | `string`                 | `'.intlayer/cache'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `remoteDictionariesDir`   | El directorio donde se almacenan los diccionarios cargados desde Studio.                             | `string`                 | `'.intlayer/remote_dictionary'`                                                                                                                                                                                              |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `dynamicDictionariesDir`  | El directorio de los diccionarios por locale de `importMode: 'dynamic'`.                             | `string`                 | `'.intlayer/dynamic_dictionary'`                                                                                                                                                                                             |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `fetchDictionariesDir`    | El directorio de los diccionarios de `importMode: 'fetch'`.                                          | `string`                 | `'.intlayer/fetch_dictionary'`                                                                                                                                                                                               |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `tempDir`                 | El directorio de los archivos temporales.                                                            | `string`                 | `'.intlayer/tmp'`                                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `flagsDir`                | El directorio de los valores actuales de los feature flags (`flags.json`).                           | `string`                 | `'.intlayer/flag'`                                                                                                                                                                                                           |                                            | Se conserva en un build limpio: `flags.json` es editable.                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `codeDir`                 | Directorios del código que se optimiza y del que se extrae contenido.                                | `string[]`               | `['.']`                                                                                                                                                                                                                      | `['src', '../../ui-library']`              | • Añade las carpetas de código fuera del proyecto, como un design system.<br/>• Qué componentes se extraen, y dónde, lo define el `code` de las reglas de contenido.                                                                                                                                                                                                                                                                                                                             |
| `excludedPath`            | Patrones glob excluidos de la búsqueda de contenido y del escaneo del código.                        | `string[]`               | `['**/node_modules/**', '**/dist/**', '**/build/**', '**/out/**', '**/.intlayer/**', '**/.next/**', '**/.nuxt/**', '**/.output/**', '**/.svelte-kit/**', '**/.angular/**', '**/.astro/**', …, '**/*.test.*', '**/*.spec.*']` | `['**/node_modules/**', '**/*.stories.*']` | • Los archivos que coinciden no se leen como contenido, y ni el compilador, ni `intlayer extract` ni la extensión de VS Code extraen contenido de ellos.<br/>• Como en un `.gitignore`, un nombre (`generated`) o `**/generated/**` se aplica a cualquier profundidad, y una ruta (`src/legacy/**`) desde la raíz del proyecto.<br/>• Una carpeta indicada por una regla de contenido o por `codeDir` se lee aunque esté dentro de una excluida.<br/>• Definirlo sustituye la lista por defecto. |
| `outputFormat`            | Formatos de los puntos de entrada de diccionarios generados.                                         | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']`                                                                                                                                                                                                             | `['esm']`                                  | Conserva solo el formato que lee tu bundler para escribir menos archivos.                                                                                                                                                                                                                                                                                                                                                                                                                        |

### Configuración del Diccionario (Dictionary Configuration)

Ajustes que controlan las operaciones de los diccionarios y la generación de contenido. Los destinos de las traducciones con IA se definen con el campo `fill` de las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md).

Esta configuración de diccionario sirve dos propósitos principales:

1. **Valores por defecto**: Define valores por defecto al crear archivos de declaración de contenido
2. **Comportamiento de fallback**: Proporciona valores de fallback cuando campos específicos no están definidos, permitiéndote definir el comportamiento de operación del diccionario globalmente

Para obtener más información sobre los archivos de declaración de contenido y cómo se aplican los valores de configuración, consulta la [Documentación de archivos de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md).

- [Documentación de archivos de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md)

| Campo                       | Descripción                                                                                                                                                           | Tipo                                                                                                     | Por defecto  | Ejemplo                  | Nota                                                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `description`               | Ayuda a comprender el propósito del diccionario en el editor y Studio. También se utiliza como contexto para la generación de traducciones por IA.                    | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `locale`                    | Transforma el diccionario en un formato por localidad. Cada campo declarado se convierte en un nodo de traducción. Si no está, el diccionario se trata como bilingüe. | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | Úselo cuando el diccionario sea específico para una sola localidad en lugar de contener traducciones para varias.                                                                                                                                                                                                                                                                                                                   |
| `contentAutoTransformation` | Transforma automáticamente cadenas de contenido en nodos tipados (markdown, HTML o inserción).                                                                        | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • Markdown : `### Title` → `md('### Title')`.<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')`.<br/>• Inserción : `Hello {{name}}` → `insert('Hello {{name}}')`.                                                                                                                                                                                                                                                        |
| `location`                  | Indica dónde se almacenan los archivos de diccionario y cómo se sincronizan con Studio.                                                                               | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'` : solo se gestiona localmente.<br/>• `'remote'` : solo se gestiona de forma remota (Studio).<br/>• `'hybrid'` : se gestiona tanto local como remotamente.<br/>• `'plugin'` o cadena personalizada: gestionado por un plugin o fuente personalizada.                                                                                                                                                                     |
| `importMode`                | Controla cómo se importan los diccionarios.                                                                                                                           | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: importado estáticamente.<br/>• `'dynamic'`: importado dinámicamente mediante Suspense.<br/>• `'fetch'`: obtenido en tiempo de ejecución desde Live Content; recurre a `'dynamic'` si falla.<br/>• Depende de los plugins `@intlayer/babel` y `@intlayer/swc`.<br/>• Las claves deben declararse estáticamente.<br/>• Se ignora si `optimize` está desactivado.<br/>• No afecta a `getIntlayer`, `getDictionary`, etc. |
| `format`                    | El formato de mensaje predeterminado para todos los diccionarios del proyecto.                                                                                        | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: Formato intlayer nativo.<br/>• `'icu'`: Formato de mensaje ICU.<br/>• `'i18next'`: Formato i18next.<br/>• `'vue-i18n'`: Formato Vue I18n.<br/>• `'po'`: Formato GNU Gettext PO.                                                                                                                                                                                                                                     |
| `priority`                  | Prioridad del diccionario. Los valores más altos ganan sobre los más bajos al resolver conflictos entre diccionarios.                                                 | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `title`                     | Ayuda a identificar el diccionario en el editor y Studio.                                                                                                             | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `tags`                      | Categoriza los diccionarios y proporciona contexto o instrucciones para el editor y la IA.                                                                            | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                                                                                                                                     |

### Configuración del Registrador (Logger Configuration)

Parámetros para personalizar la salida de registros (logs) de Intlayer.

| Campo    | Descripción                     | Tipo                                                           | Predeterminado  | Ejemplo                 | Nota                                                                                                                 |
| -------- | ------------------------------- | -------------------------------------------------------------- | --------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `mode`   | Indica el modo del registrador. | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`             | • `'verbose'`: registra más información para depuración.<br/>• `'disabled'`: desactiva completamente el registrador. |
| `prefix` | El prefijo del registrador.     | `string`                                                       | `'[intlayer] '` | `'[my custom prefix] '` |                                                                                                                      |

### Configuración de IA (AI Configuration)

Ajustes que controlan las funciones de IA de Intlayer, incluidos el proveedor, el modelo y la clave API.

Esta configuración es opcional si está registrado en [Intlayer Studio](https://studio.intlayer.org/projects) con una clave de acceso. Intlayer gestionará automáticamente la solución de IA más eficiente y económica para sus necesidades. El uso de las opciones predeterminadas garantiza una mejor mantenibilidad a largo plazo, ya que Intlayer se actualiza continuamente para usar los modelos más relevantes.

Si prefiere usar su propia clave API o un modelo específico, puede definir su configuración de IA personalizada.
Esta configuración de IA se usará globalmente en su entorno de Intlayer. Los comandos de la CLI usarán estos ajustes de forma predeterminada para comandos como `fill`, así como el SDK, el Editor Visual y Studio. Puede anular estos valores predeterminados para casos de uso específicos mediante parámetros de comando.

Intlayer admite múltiples proveedores de IA para una flexibilidad máxima. Los proveedores admitidos actualmente son:

- **OpenAI** (Predeterminado)
- **Anthropic Claude**
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**

| Campo                | Descripción                                                                                                                              | Tipo                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Predeterminado | Ejemplo                                                       | Nota                                                                                                                                                                                           |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | El proveedor que se usará para las funciones de IA de Intlayer.                                                                          | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined`    | `'anthropic'`                                                 | Diferentes proveedores requieren diferentes llaves de API y tienen distintos precios.                                                                                                          |
| `model`              | El modelo que se usará para las funciones de IA.                                                                                         | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Ninguno        | `'gpt-5.6-terra'`                                             | El modelo específico varía según el proveedor.                                                                                                                                                 |
| `temperature`        | Controla la aleatoriedad de las respuestas de la IA.                                                                                     | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Ninguno        | `0.1`                                                         | Temperatura más alta = más creativo y menos predecible.                                                                                                                                        |
| `apiKey`             | Su llave API para el proveedor seleccionado.                                                                                             | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Ninguno        | `process.env.OPENAI_API_KEY`                                  | Manténgalo en secreto; almacénelo en variables de entorno.                                                                                                                                     |
| `applicationContext` | Contexto adicional sobre su aplicación para ayudar a la IA a generar traducciones más precisas (dominio, audiencia, tono, terminología). | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Ninguno        | `'Mi contexto de aplicación'`                                 | Puede usarse para añadir reglas (p. ej.: `"No debes transformar las urls"`).                                                                                                                   |
| `baseURL`            | La URL base para la API de IA.                                                                                                           | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | Ninguno        | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | Puede apuntar a un endpoint de API de IA local o personalizado.                                                                                                                                |
| `dataSerialization`  | Formato de serialización de datos para las funciones de IA.                                                                              | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined`    | `'toon'`                                                      | • `'json'`: estándar, fiable; usa más tokens.<br/>• `'toon'`: menos tokens, menos consistente.<br/>• Se pasan parámetros adicionales al modelo como contexto (esfuerzo de razonamiento, etc.). |

### Configuración de Compilación (Build Configuration)

Parámetros que controlan cómo Intlayer optimiza y construye la internacionalización de su aplicación.

Las opciones de compilación se aplican a los complementos `@intlayer/babel` y `@intlayer/swc`.

> En modo de desarrollo, Intlayer utiliza importaciones estáticas para los diccionarios a fin de simplificar la experiencia de desarrollo.

> Cuando se optimiza, Intlayer reemplazará las llamadas a diccionarios para optimizar el chunking, de modo que el bundle final solo importe los diccionarios que realmente se usan.

| Campo                 | Descripción                                                                                                                             | Tipo                             | Por defecto                                                                                                                                                                       | Ejemplo                                                                                                                                                                                                                                                | Nota                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | Controla el modo de compilación.                                                                                                        | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: compilación activada automáticamente durante la compilación de la aplicación.<br/>• `'manual'`: solo se ejecuta cuando se lanza explícitamente el comando de compilación.<br/>• Se puede usar para desactivar compilaciones de diccionarios (p. ej. para evitar ejecución en entornos de Node.js).                                                                                                                                                                                                                                                                                                                                                  |
| `optimize`            | Controla si la compilación debe optimizarse.                                                                                            | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • Si no se define, la optimización se dispara al compilar el framework (Vite/Next.js).<br/>• `true` fuerza la optimización incluso en modo dev.<br/>• `false` la desactiva.<br/>• Activo, reemplaza las llamadas a diccionarios para optimizar el chunking.<br/>• Depende de los plugins `@intlayer/babel` y `@intlayer/swc`.                                                                                                                                                                                                                                                                                                                                   |
| `minify`              | Minificar los diccionarios para reducir el tamaño del bundle.                                                                           | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Indica si el bundle debe ser minificado.<br/>• Por defecto: `true` en producción.<br/>• Esta opción será ignorada si `optimize` está desactivado.<br/>• Esta opción será ignorada si `editor.enabled` es verdadero.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `purge`               | Purgar las claves no utilizadas en los diccionarios.                                                                                    | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • Indica si el bundle debe ser purgado.<br/>• Por defecto: `true` en producción.<br/>• Esta opción será ignorada si `optimize` está desactivado.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `cache`               | Mantiene la caché de build en disco (`.intlayer/cache`) entre ejecuciones.                                                              | `boolean`                        | `true`                                                                                                                                                                            | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `checkTypes`          | Indica si la compilación debe verificar tipos de TypeScript y registrar errores.                                                        | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | Puede ralentizar la compilación.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `chunkGrouping`       | Indica si se deben agrupar los fragmentos de diccionario por configuración regional según el límite de división de código que los usa.  | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • Sin agrupación, una página compuesta por muchos componentes emite una petición por diccionario.<br/>• Los diccionarios alcanzados desde varios límites pasan a un fragmento compartido, por lo que ninguna página incluye el contenido de otra.<br/>• Solo se aplica a los diccionarios que usan `importMode: 'dynamic'`.<br/>• Solo se aplica a la compilación del cliente, y solo al empaquetar (no en desarrollo).                                                                                                                                                                                                                                         |
| `dictionariesPreload` | Indica si un diccionario debe cargarse junto con el fragmento que lo usa, en lugar de obtenerse una vez que ese fragmento se renderiza. | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • El punto de entrada generado espera la configuración regional de navegación en el nivel superior, por lo que una ruta cargada de forma diferida no se considera cargada hasta que su contenido está disponible.<br/>• Los lectores se renderizan de forma síncrona en lugar de suspenderse, por lo que navegar ya no muestra un parpadeo de carga.<br/>• Solo se espera la configuración regional resuelta, por lo que la página solo descarga el idioma que muestra.<br/>• Solo se aplica a los diccionarios que usan `importMode: 'dynamic'`, en la compilación del cliente.<br/>• Requiere un empaquetador compatible con top-level await (Vite, esbuild). |
| `traversePattern`     | Patrones que definen qué archivos recorrer durante la optimización.                                                                     | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • Limite la optimización a los archivos relevantes para mejorar el rendimiento de compilación.<br/>• Se ignora si `optimize` está desactivado.<br/>• Usa patrones glob (glob patterns).                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `watch`               | Indica si Intlayer debe vigilar los cambios en los archivos de declaración de contenido para reconstruir los diccionarios.              | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `formatCommand`       | Comando para dar formato a los archivos de contenido cuando Intlayer los escribe localmente.                                            | `string`                         | `undefined`                                                                                                                                                                       | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` se reemplaza por la ruta del archivo.<br/>• Si no se define, Intlayer lo detecta automáticamente (prueba prettier, biome, eslint).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

### Configuración del Compilador (Compiler Configuration)

Ajustes que controlan el compilador de Intlayer, que extrae diccionarios directamente de sus componentes.
Dónde se escribe el contenido extraído se define con las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) (`code` y `content`), y la clave del diccionario con su campo `key`.

| Campo                   | Descripción                                                                                                                                                                 | Tipo                                  | Por defecto | Ejemplo                   | Nota                                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ----------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | Indica si el compilador debe habilitarse para extraer diccionarios.                                                                                                         | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'` se salta el compilador durante el desarrollo para acelerar las compilaciones; solo se ejecuta en comandos de build.                                                                                                                                                                                                     |
| `saveComponents`        | Indica si los componentes deben guardarse después de ser transformados.                                                                                                     | `boolean`                             | `false`     |                           | • Si es `true`, el compilador reescribirá el archivo del componente en el disco. La transformación será permanente y el compilador podrá ser eliminado.<br/>• Si es `false`, el compilador inyectará la llamada a la función `useIntlayer()` en el código solo en la salida del build, y mantendrá intacta la base de código original. |
| `extractAttributes`     | Atributos extraídos en cada elemento, además de `title`, `description`, `placeholder`, `alt`, `aria-label` y `label`.                                                       | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • Se aplica a los componentes React, Vue y Svelte.                                                                                                                                                                                                                                                                                     |
| `extractComponentProps` | Extrae también las props de cadena con texto redactado de los componentes (`<SettingsRow hint="Shown in the sidebar" />`).                                                  | `boolean`                             | `false`     | `true`                    | • Solo en elementos cuyo nombre empieza por mayúscula, para valores de dos palabras o más.<br/>• Las props de identificador y de estilo nunca se extraen: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`…                                                                                                                      |
| `cache`                 | Reutiliza la extracción de un componente cuando ni su código fuente, ni la configuración del compilador, ni su declaración de contenido han cambiado desde el último build. | `boolean`                             | `true`      | `false`                   | • Los resultados se guardan en `.intlayer/cache/compiler`.<br/>• Editar un componente o su archivo de contenido vuelve a extraer solo ese componente.                                                                                                                                                                                  |

### Esquemas Personalizados (Custom Schemas)

| Campo     | Descripción                                                                                                                                                                          | Tipo                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| `schemas` | Esquemas Zod con nombre. Asocia uno a un diccionario con su campo `schema` para validar el contenido de cada locale, o inclúyelo en `database.tables` para convertirlo en una tabla. | `Record<string, ZodSchema>` |

El mismo esquema valida los diccionarios y define los campos de una tabla de Intlayer Database, de modo que el contenido y los registros comparten una única fuente de verdad. Consulta [Validar diccionarios con esquemas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/schema.md) e [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_database.md).

### Configuración de la base de datos

`database` convierte esquemas en tablas de [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_database.md): registros multilingües gestionados en Studio, que se leen y escriben con `@intlayer/db`. Cada clave de `database.tables` es el nombre de un esquema de `schemas`. Ejecuta `npx intlayer config push` para crear o actualizar las tablas.

```ts
schemas: {
  product: z.object({ name: z.string(), price: z.number() }),
},
database: {
  tables: {
    product: { indexes: [["price"]], autoFill: true, publicRead: true },
  },
},
```

| Campo           | Descripción                                                                                                       | Tipo                                  | Por defecto         | Nota                                                                                             |
| --------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------ |
| `tables`        | Tablas a crear, indexadas por el nombre de su esquema en `schemas`.                                               | `Record<string, DatabaseTableConfig>` | `undefined`         | Consulta las opciones de tabla más abajo.                                                        |
| `auth`          | Emisor de los tokens de los usuarios finales (`{ jwt: { jwksURL, issuer, audience } }`), para las reglas `owner`. | `DatabaseAuthConfig`                  | `undefined`         | Varios emisores en un array mientras cambias de proveedor de autenticación.                      |
| `migrationsDir` | Directorio de los archivos de migración, relativo a la raíz del proyecto.                                         | `string`                              | `'./db/migrations'` |                                                                                                  |
| `functions`     | Módulo que exporta las funciones `query` y `mutation`, relativo a la raíz del proyecto.                           | `string`                              | `undefined`         | Se llaman con `functions.<name>()` de `@intlayer/db`, tanto en el servidor como en el navegador. |

Opciones de tabla (`database.tables.<name>`):

| Campo        | Descripción                                                                                                   | Tipo                                                           | Por defecto |
| ------------ | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `indexes`    | Índices de la tabla.                                                                                          | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | Traduce los campos multilingües con IA después de cada escritura.                                             | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | Permite que el navegador lea la tabla con el token público. La forma de objeto restringe registros y campos.  | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | Permite que los usuarios finales lean y escriban sus propios registros (`{ field, allow, writableFields? }`). | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | Relaciones con nombre que `include` puede cargar.                                                             | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | Variantes de registro (pruebas A/B, campañas, anulaciones por tenant).                                        | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Tags que agrupan la tabla en Studio.                                                                          | `string[]`                                                     | `undefined` |

### Configuración de los feature flags

`flags` declara los [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/feature_flags.md) del proyecto, por clave. Léelos con `useFlag` (`react-intlayer/flags`, …) o `getFlag` (`intlayer/flags`) y cámbialos desde Studio sin rebuild cuando Live Content está activo. Los valores actuales están en `.intlayer/flag/flags.json`.

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| Campo         | Descripción                                    | Tipo                          | Por defecto                       |
| ------------- | ---------------------------------------------- | ----------------------------- | --------------------------------- |
| `type`        | Tipo del valor.                                | `'boolean'` &#124; `'string'` |                                   |
| `values`      | Valores permitidos de un flag de tipo string.  | `string[]`                    | Obligatorio para `type: 'string'` |
| `default`     | Valor que se sirve cuando nada más define uno. | `boolean` &#124; `string`     | `false`, o el primero de `values` |
| `description` | Propósito del flag, mostrado en Studio.        | `string`                      | `undefined`                       |

### Configuración de los experimentos

`experiments` decide, por visitante, qué valor de un flag se sirve y qué contenido lo sigue: segmentación, despliegues progresivos y [pruebas A/B](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/ab_testing.md). Las reglas se prueban en orden; gana la primera que se aplica.

```ts
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      { kind: "target", when: { countries: ["FR"] }, value: "urgent" },
      { kind: "experiment", arms: [{ value: "default" }, { value: "urgent" }] },
    ],
  },
},
```

| Campo          | Descripción                                                                                                                                                                        | Tipo       |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | Clave del flag (`flags.<key>`) que establece el experimento.                                                                                                                       | `string`   |
| `dictionaries` | Diccionarios cuya variante sigue al flag. Un flag string sirve la variante con el mismo nombre que su valor, un flag booleano la variante con el nombre del flag cuando es `true`. | `string[]` |
| `database`     | Tablas de base de datos cuya variante de registro sigue al flag.                                                                                                                   | `string[]` |
| `rules`        | Reglas por visitante: `target` (una audiencia), `rollout` (una parte estable de los visitantes) o `experiment` (variantes comparadas en analytics).                                | `Rule[]`   |
| `description`  | Propósito del experimento.                                                                                                                                                         | `string`   |

Una audiencia (`when`) puede coincidir con `locales`, `countries`, `urlPatterns` (`/blog/*`) y `devices`. Una regla `experiment` recibe `arms` (`{ value, weight? }`, el primero es el control) y una `allocation` de 0 a 100.

### Plugins

| Campo     | Descripción                                                                                                        | Tipo               |
| --------- | ------------------------------------------------------------------------------------------------------------------ | ------------------ |
| `plugins` | Plugins que aportan diccionarios desde otra fuente, o los escriben en otro sitio, alrededor del build de Intlayer. | `IntlayerPlugin[]` |

Un plugin conecta Intlayer con un sistema externo, como una plataforma de traducción. Para leer o escribir los archivos de mensajes de una librería (JSON, PO, catálogos de Lingui…), usa mejor las [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md): `content: { format: "next-intl" }` es todo lo que necesita un proyecto. Los plugins [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-json.md) y [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/plugins/sync-po.md) siguen funcionando y conservan su comportamiento de v9.

## Preguntas frecuentes

<FAQ>

<Question title="¿Dónde debe ubicarse el archivo intlayer.config.ts?">

En la raíz de tu proyecto, junto a `package.json`. Intlayer también acepta `intlayer.config.js`, `intlayer.config.mjs`, `intlayer.config.cjs` y JSON, de modo que el archivo se adapta al sistema de módulos que use tu proyecto.

</Question>
<Question title="¿Pueden varias apps de un monorepo compartir una misma configuración?">

Sí. Pon los ajustes comunes (locales, proveedor de IA…) en un archivo y apunta el campo `preset` de cada app hacia él: `preset: "../../packages/i18n/intlayer.config.ts"`. Cada app solo declara lo que cambia, y sus valores tienen prioridad.

</Question>
<Question title="¿Cuánto añade la i18n al tamaño de mi bundle?">

Mucho menos que una configuración basada en espacios de nombres, porque una página nunca descarga un catálogo que no renderiza. El marcado renderizado en el servidor resuelve su contenido en el servidor, y el compilador de tiempo de compilación reemplaza las llamadas a `useIntlayer` por las entradas de diccionario exactas que usa un componente, de modo que se descartan las claves sin usar y los idiomas sin usar. Los [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md) reparten el resto por idioma. Frente a las alternativas habituales, Intlayer reduce el tamaño del bundle y de la página hasta en un 50%. Consulta la [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md) y el [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md).

- [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md)
- [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/benchmark/index.md)

</Question>
<Question title="¿Puedo migrar desde `i18next`, `next-intl` o `react-i18next` sin reescribir mis componentes?">

Sí, y hay dos caminos. Puedes migrar el contenido de forma progresiva con la [guía de migración de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_i18next_to_intlayer.md) o la [guía de migración de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-intl_to_intlayer.md). O puedes mantener tu API actual por completo: los [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md) exponen exactamente la misma API que `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` y `Lingui`, pero servida por diccionarios de Intlayer, así que cambian los imports y el código de los componentes no.

- [guía de migración de i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_i18next_to_intlayer.md)
- [guía de migración de next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/migration_from_next-intl_to_intlayer.md)
- [adaptadores de compatibilidad](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compat/index.md)

</Question>
<Question title="¿Puedo conservar mis archivos de traducción JSON existentes?">

Sí. Una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) los lee donde están: `content: { format: "next-intl" }` para `/messages/{locale}.json`, y lo mismo para los catálogos de `i18next`, `react-intl`, `vue-i18n` o `lingui` (JSON y PO). Los archivos siguen siendo la fuente de verdad: el contenido extraído por el compilador y las traducciones con IA de `fill` se escriben de vuelta en ellos. Los [archivos por locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md) también permiten dividir los archivos `.content` por idioma.

- [reglas de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md)
- [archivos por idioma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/per_locale_file.md)

</Question>
<Question title="¿Tengo que trasladar mi contenido clave por clave?">

No. Ejecuta `npx intlayer extract` e Intlayer lee tus archivos fuente, extrae las cadenas visibles para el usuario y escribe un archivo `.content` junto a cada uno, así que revisas un diff en lugar de copiar cadenas a un catálogo una por una. Consulta el [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md).

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/extract.md)

Para una canalización totalmente automatizada, el [compilador de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md) hace lo mismo en tiempo de compilación sobre código JSX, TSX, Vue y Svelte, generando los diccionarios en cada cambio para que no haya ninguna clave que mantener a mano. Funciona por análisis estático, así que las cadenas que solo existen en tiempo de ejecución quedan fuera de su alcance, y necesita unas pocas anotaciones para distinguir el texto visible para el usuario de la lógica de la aplicación.

- [compilador de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/compiler.md)

</Question>
<Question title="¿Qué herramientas para editores y agentes de IA están disponibles?">

Cinco piezas, todas opcionales:

- **[Extensión de VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/vs_code_extension.md)**: salta de una clave `useIntlayer` al archivo de contenido que la declara, extrae contenido de un componente y ejecuta build, fill, test, push y pull desde la paleta de comandos o desde una pestaña de Intlayer dedicada.
- **[Servidor LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/lsp.md)**: el mismo conocimiento en cualquier editor que hable LSP, con ir a la definición, buscar todas las referencias, vistas previas al pasar el cursor de un valor traducido, autocompletado de claves y campos, y un aviso cuando una clave no está declarada en ninguna parte. También resuelve las llamadas a `i18next`, `react-i18next`, `next-intl` y `use-intl`, lo que ayuda durante la migración.
- **[Servidor MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/mcp_server.md)**: expone la documentación y la CLI de Intlayer a Cursor, VS Code, Claude Desktop, Claude Code y ChatGPT, para que un asistente responda a partir de la documentación actual en lugar de adivinar, y pueda ejecutar comandos como `intlayer fill` por sí mismo.
- **[Habilidades para agentes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/agent_skills.md)**: habilidades específicas como `intlayer-config`, `intlayer-cli` e `intlayer-content`, además de una por framework, que enseñan a un agente tu configuración de enrutamiento y los tipos de nodo de contenido.
- **[Plugin de ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/eslint.md)**: `no-raw-text` marca las cadenas codificadas de forma fija, con reglas adicionales para claves de diccionario estáticas y contenido sin usar.

</Question>
<Question title="¿Cómo añado un nuevo idioma a mi aplicación?">

Añade el idioma a `internationalization.locales` y luego ejecuta `npx intlayer fill` para traducir a él el contenido existente. Los tipos generados se actualizan al mismo tiempo, así que cualquier archivo de contenido al que le falte el nuevo idioma se convierte en un error de tipo en lugar de un fallback silencioso.

</Question>
<Question title="¿Cómo elimino el prefijo de idioma de mis URL?">

Establece `routing.mode`. El valor por defecto `"prefix-no-default"` da `/about` para el idioma por defecto y `/fr/about` para los demás. `"prefix-all"` pone prefijo a todos los idiomas. `"no-prefix"` mantiene el idioma completamente fuera de la ruta y lo resuelve a partir de una cookie, una cabecera o un dominio. `"search-params"` lo pone en la cadena de consulta como `/about?locale=fr`.

</Question>
<Question title="¿Puedo servir cada idioma desde su propio dominio?">

Sí. `routing.domains` asigna un idioma a un nombre de host, por ejemplo `{ fr: 'example.fr', en: 'example.com' }`. El dominio identifica el idioma, así que no se añade prefijo a la ruta, y `getLocalizedUrl` devuelve una URL absoluta en el dominio correcto.

</Question>
<Question title="¿Cómo se detecta el idioma del usuario?">

A través de `routing.storage`, que lista las fuentes que leer en orden, normalmente la URL, luego una cookie y luego la cabecera `Accept-Language`. Una elección explícita del usuario se conserva para que prevalezca en la siguiente visita.

</Question>
<Question title="¿Qué hace routing.enableProxy?">

Controla el proxy de enrutamiento por idioma, el middleware que resuelve los prefijos y las redirecciones. Si no se establece, el proxy se ejecuta pero los servidores de desarrollo y de vista previa ignoran el idioma almacenado como fuente de redirección, lo que evita que te reboten a un idioma que no estás probando; en producción se comporta como si fuera `true`. Ponlo en `false` para gestionar tú mismo el enrutamiento por idioma.

</Question>
<Question title="¿Cuál es la diferencia entre importMode static, dynamic y fetch?">

`"static"`, el valor por defecto, importa los diccionarios de forma estática para que se incluyan en el bundle y se lean de forma síncrona. `"dynamic"` los importa mediante Suspense, de modo que un locale solo se descarga cuando un componente lo renderiza, que es lo que quieres para conjuntos de contenido grandes. `"fetch"` los obtiene en tiempo de ejecución desde Live Content y recurre a `"dynamic"` si falla. Consulta la [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md) y los [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md).

- [optimización del bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/bundle_optimization.md)
- [diccionarios dinámicos](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/index.md)

</Question>
<Question title="¿Dónde configuro el proveedor de IA y la clave de API para la traducción automática?">

Ya sea en el archivo de configuración o en la línea de comandos con `--provider`, `--model` y `--api-key`. La clave sigue siendo tuya: las llamadas de traducción van desde tu máquina o tu runner de CI al proveedor que elijas, así que nada se enruta a través de un tercero. Consulta el [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md).

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/fill.md)

</Question>
<Question title="¿Necesito reiniciar el servidor de desarrollo tras cambiar la configuración?">

Normalmente no. El watcher de Intlayer vigila el propio `intlayer.config.ts`: al guardar recarga la configuración y vuelve a preparar los diccionarios, así que añadir un idioma o cambiar un modo de enrutamiento se recoge como un cambio de contenido. Sin embargo, la configuración puede quedar cacheada por los sistemas. Reiniciar tu aplicación puede ser una buena solución.

</Question>

</FAQ>
