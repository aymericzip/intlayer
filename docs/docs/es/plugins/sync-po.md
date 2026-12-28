---
createdAt: 2026-05-10
updatedAt: 2026-12-27
priority: 6
title: "Plugin Sync PO: archivos Gettext con Intlayer"
description: Sincroniza diccionarios Intlayer con archivos Gettext PO. Mantén tu i18n existente mientras usas Intlayer para gestionar, traducir y probar tus mensajes.
keywords:
  - Intlayer
  - Sync PO
  - Gettext
  - i18n
  - traducciones
slugs:
  - doc
  - plugin
  - sync-po
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Marcar el plugin como obsoleto en favor de las reglas de contenido"
  - version: 8.9.4
    date: 2026-05-10
    changes: "Documentación inicial del plugin Sync PO"
author: aymericzip
---

# Sync PO (puentes i18n) - Sincronizar archivos Gettext PO con Intlayer

> **Obsoleto en v10, eliminado en una versión futura.** Los plugins siguen siendo la forma de conectar Intlayer con un sistema externo, pero los archivos de mensajes ya no necesitan uno. Declara tus archivos PO con una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md): sin paquete adicional, los mismos archivos. `npx intlayer config migrate` convierte tus plugins.
>
> ```ts
> // v9
> plugins: [syncPO({ source: ({ locale }) => `./locales/${locale}.po` })],
>
> // v10
> content: { content: ({ locale }) => `/locales/${locale}.po` }, // format: "lingui" para un proyecto Lingui
> ```
>
> `loadPO` pasa a ser una regla con `readOnly: true`, y la opción `location` pasa a ser `name`.
>
> El plugin sigue funcionando en v10 como se describe a continuación, con una advertencia. Mantenlo por ahora si tu aplicación lee los archivos PO por su cuenta y necesita las claves declaradas solo en archivos `.content`: una regla de contenido no las copia.

Utiliza Intlayer como un complemento para tu stack de i18n existente. Este plugin mantiene tus mensajes de Gettext PO sincronizados con los diccionarios de Intlayer para que puedas:

- Mantener tu flujo de trabajo de traducción basado en PO existente.
- Gestiona y traduce tus mensajes con Intlayer (CLI, CI, proveedores de IA, Intlayer Studio), sin refactorizar tu aplicación.

## Cuándo usar este plugin

Solo cuando tu aplicación lee los archivos PO por sí misma y necesita que las claves declaradas en los archivos `.content` se copien en ellos. En cualquier otro caso, una [regla de contenido](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/content_rules.md) lee y escribe los mismos archivos sin plugin.

## Instalación

```bash
pnpm add -D @intlayer/sync-po-plugin
# o
npm i -D @intlayer/sync-po-plugin
```

## Plugins

Este paquete proporciona dos plugins:

- `loadPO`: Carga archivos PO en los diccionarios de Intlayer.
  - Este plugin se utiliza para cargar archivos PO desde una fuente y se integrarán en los diccionarios de Intlayer. Puede escanear toda la base de código y buscar archivos PO específicos.
    Este plugin se puede utilizar:
    - si utilizas una librería de i18n que impone una ubicación específica para cargar tus archivos PO, pero quieres colocar tu declaración de contenido donde desees en tu base de código.
    - También se puede usar si quieres obtener tus mensajes de una fuente remota (ej: Intlayer Studio, una API, etc.) y almacenar tus mensajes en archivos PO.

  > Internamente, este plugin escaneará toda la base de código, buscará archivos PO específicos y los cargará en los diccionarios de Intlayer.
  > Ten en cuenta que este plugin no escribirá la salida ni las traducciones de vuelta en los archivos PO.

- `syncPO`: Sincroniza archivos PO con los diccionarios de Intlayer.
  - Este plugin se utiliza para sincronizar archivos PO con los diccionarios de Intlayer. Puede escanear la ubicación dada y cargar los PO que coincidan con el patrón para archivos PO específicos. Este plugin es útil si quieres obtener los beneficios de Intlayer mientras usas otra librería de i18n.

## Uso de ambos plugins

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO, syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Mantén tus archivos PO actuales sincronizados con los diccionarios de Intlayer
  plugins: [
    /**
     * Cargará todos los archivos PO en src que coincidan con el patrón {key}.i18n.po
     */
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      locale: Locales.ENGLISH,
      priority: 1, // Asegura que estos archivos PO tengan prioridad sobre los archivos en `./locales/en/${key}.po`
    }),
    /**
     * Cargará y escribirá la salida y las traducciones de vuelta en los archivos PO en el directorio locales
     */
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      priority: 0,
    }),
  ],
};

export default config;
```

## Plugin `syncPO`

### Inicio rápido

Añade el plugin a tu `intlayer.config.ts` y apúntalo a tu estructura de PO existente.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Mantén tus archivos PO actuales sincronizados con los diccionarios de Intlayer
  plugins: [
    syncPO({
      // Diseño por idioma y por espacio de nombres
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
    }),
  ],
};

export default config;
```

Alternativa: un solo archivo por idioma:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncPO({
      source: ({ locale }) => `./locales/${locale}.po`,
    }),
  ],
};

export default config;
```

#### Cómo funciona

- Lectura: el plugin descubre archivos PO desde tu constructor `source` y los carga como diccionarios de Intlayer.
- Escritura: después de las compilaciones y rellenos, escribe los PO localizados de vuelta en las mismas rutas (con los encabezados de Gettext adecuados).
- Autorrelleno: Ejecutar `intlayer fill` actualiza solo las traducciones faltantes en tus archivos PO por defecto.

API:

```ts
syncPO({
  source: ({ key, locale }) => string, // requerido
  location?: string, // 'local' | 'hybrid' | 'remote' (por defecto: `dictionary.location` de la configuración), o un nombre libre para la fuente
  priority?: number, // prioridad opcional para resolución de conflictos, por defecto: 0
});
```

### Múltiples fuentes de PO y prioridad

Puedes añadir múltiples plugins `syncPO` para sincronizar diferentes fuentes de PO. Esto es útil cuando tienes múltiples fuentes de traducción o diferentes estructuras de PO en tu proyecto.

#### Sistema de prioridad

Cuando múltiples plugins se dirigen a la misma clave de diccionario, el parámetro `priority` determina qué plugin tiene precedencia:

- Los números de prioridad más altos ganan sobre los más bajos.
- La prioridad por defecto de los archivos `.content` es `0`.
- La prioridad por defecto de los plugins es `0`.
- Los plugins con la misma prioridad se procesan en el orden en que aparecen en la configuración.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Fuente PO principal (prioridad más alta)
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      location: "main-translations",
      priority: 10,
    }),

    // Fuente PO de respaldo (prioridad más baja)
    syncPO({
      source: ({ locale }) => `./fallback-locales/${locale}.po`,
      location: "fallback-translations",
      priority: 5,
    }),

    // Fuente PO heredada (prioridad más baja)
    syncPO({
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.po`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Plugin Load PO

### Inicio rápido

Añade el plugin a tu `intlayer.config.ts` para ingerir archivos PO existentes como diccionarios de Intlayer. Este plugin es de solo lectura (no escribe en el disco):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Ingiere mensajes de PO ubicados en cualquier lugar de tu árbol de fuentes
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      // Carga un solo idioma por instancia de plugin (por defecto el defaultLocale de la configuración)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

Alternativa: diseño por idioma, todavía de solo lectura (solo se carga el idioma seleccionado):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadPO({
      // Solo se cargarán los archivos para Locales.FRENCH desde este patrón
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### Cómo funciona

- Descubrimiento: construye un glob desde tu constructor `source` y recopila los archivos PO coincidentes.
- Ingestión: carga cada archivo PO como un diccionario de Intlayer con el `locale` proporcionado.
- Solo lectura: no escribe ni formatea archivos de salida; usa `syncPO` si necesitas sincronización de ida y vuelta.
- Autorrelleno: ninguno. Los archivos son de solo lectura, así que `intlayer fill` informa un error para ellos. Usa `syncPO` para rellenarlos.

### API

```ts
loadPO({
  // Construye rutas a tus PO. `locale` es opcional si tu estructura no tiene segmento de idioma
  source: ({ key, locale }) => string,

  // Idioma de destino para los diccionarios cargados por esta instancia de plugin
  // Por defecto configuration.internationalization.defaultLocale
  locale?: Locale,

  // Etiqueta opcional para identificar la fuente
  location?: string, // 'local' | 'hybrid' | 'remote' (por defecto: `dictionary.location` de la configuración), o un nombre libre para la fuente

  // Prioridad utilizada para la resolución de conflictos contra otras fuentes
  priority?: number, // por defecto: 0
});
```

### Comportamiento y convenciones

- Si tu máscara `source` incluye un marcador de posición de idioma, solo se ingieren los archivos para el `locale` seleccionado.
- Si no hay un segmento `{key}` en tu máscara, la clave del diccionario es "index".
- Las claves se derivan de las rutas de los archivos sustituyendo el marcador de posición `{key}` en tu constructor `source`.
- El plugin solo utiliza archivos descubiertos y no fabrica idiomas o claves faltantes.
- El plugin no define ninguna ruta `fill`: `intlayer fill` no escribe en estos archivos.

## Resolución de conflictos

Cuando la misma clave de traducción existe en múltiples fuentes de PO:

1. El plugin con la prioridad más alta determina el valor final.
2. Las fuentes de menor prioridad se utilizan como respaldo para las claves faltantes.
3. Esto te permite mantener las traducciones heredadas mientras migras gradualmente a nuevas estructuras.

## CLI

Los archivos PO sincronizados se considerarán como otros archivos `.content`. Eso significa que todos los comandos de intlayer estarán disponibles para los archivos PO sincronizados. Incluyendo:

- `intlayer content test` para probar si faltan traducciones
- `intlayer content list` para listar los archivos PO sincronizados
- `intlayer fill` para completar las traducciones faltantes
- `intlayer push` para subir los archivos PO sincronizados
- `intlayer pull` para bajar los archivos PO sincronizados

Consulta [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md) para más detalles.

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)

## Limitaciones (actuales)

- No hay soporte para inserciones o plurales/ICU al dirigirse a librerías de terceros.
- El editor visual aún no está disponible para tiempos de ejecución que no sean Intlayer.
- Solo sincronización de PO; no se admiten formatos de catálogo que no sean PO.

## Por qué esto es importante

- Tu aplicación conserva su biblioteca de i18n actual: no hay que reescribir ningún componente.
- Los mensajes que faltan en tus archivos PO se traducen con la CLI de Intlayer, en CI o con tu propio proveedor de IA.
- Puedes declarar el contenido nuevo en archivos `.content` junto a tus archivos PO y pasar a Intlayer paso a paso.

## Preguntas frecuentes

<FAQ>

<Question title="¿Intlayer admite formas plurales y msgctxt en archivos PO?">

Los mensajes con `msgctxt` están soportados: el contexto forma parte de la clave del diccionario, así que el mismo `msgid` puede tener traducciones distintas. Los mensajes plurales (`msgid_plural`) todavía no se asignan a diccionarios. Permanecen en tu archivo PO con sus propias formas `msgstr[n]` cuando Intlayer lo vuelve a escribir, así que sigue traduciéndolos con tus herramientas de Gettext.

</Question>

<Question title="¿Qué pasa con las entradas fuzzy de un archivo PO sincronizado con Intlayer?">

Intlayer trata un `msgstr` fuzzy o vacío como sin traducir, igual que Gettext. En el idioma por defecto, la entrada se lee como su `msgid`. En los demás idiomas, se deja fuera del diccionario, así que `intlayer fill` puede traducirla cuando el archivo se sincroniza con `syncPO`. Una traducción nueva reemplaza el `msgstr` y elimina el flag `fuzzy`.

</Question>

</FAQ>
