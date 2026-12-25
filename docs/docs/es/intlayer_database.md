---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database: tablas multilingües traducidas por IA"
description: "Almacena productos, artículos y contenido de usuarios en tablas tipadas declaradas con zod. Auto Fill traduce los campos multilingües y cada usuario puede editar sus propios registros desde el navegador o una aplicación React Native."
keywords:
  - Base de datos
  - Base de datos multilingüe
  - Campos traducibles
  - Auto Fill
  - Registros de usuarios
  - Pruebas A/B
  - Zod
  - Studio
  - Intlayer
slugs:
  - doc
  - concept
  - database
history:
  - version: 9.12.0
    date: 2026-12-13
    changes: "Versión inicial"
author: aymericzip
---

# Intlayer Database

Intlayer Database almacena los datos de tu aplicación (productos, artículos y páginas de restaurantes) en tablas tipadas cuyos campos multilingües traduce [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/autoFill.md). Declara las tablas con zod en `intlayer.config.ts`, lee y escribe con el cliente `@intlayer/db` y edítalas en [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_studio.md).

> Intlayer Database está en versión preliminar: `@intlayer/db` solo está publicado como canary 10.0.0 y su API aún puede cambiar.

## Índice

<TOC />

<StudioView page="database" />

## ¿Por qué usar Intlayer Database?

<AccordionGroup>
<Accordion header="Tu contenido y tus datos en un solo lugar">

Los textos de tu interfaz se declaran en tu codebase como [diccionarios](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md). Tus datos (productos, artículos y publicaciones de usuarios) cambian a diario y no pertenecen al código. Normalmente se almacenan en otro Studio o en una base de datos propia, con su propio proceso de traducción.

Con Intlayer Database ambos comparten proyecto, locales, Studio, Auto Fill y clave de acceso.

</Accordion>
<Accordion header="Traducción automática">

Escribe un registro en un idioma y Auto Fill traducirá sus campos multilingües a las demás locales del proyecto unos segundos después, sin llamar a una API de traducción. Las traducciones manuales nunca se sobrescriben y, si cambia el contenido original, se vuelve a traducir.

</Accordion>
<Accordion header="Casos de uso">

- Fichas de producto: un comerciante escribe la descripción en francés y sus clientes la leen en inglés, español o alemán.
- Publicaciones comunitarias: en un foro como Reddit, cada publicación y comentario aparece en el idioma del visitante.
- Artículos y páginas de destino: los editores escriben en un idioma y publican en todas las locales.
- Anuncios y perfiles: restaurantes, alojamientos u ofertas de trabajo creados por los usuarios desde tu web o aplicación React Native (consulta [Registros de usuarios](#registros-de-usuarios)).

</Accordion>
</AccordionGroup>

## ¿Diccionario o tabla?

| Uso                                                                                                        | Para                                                                       |
| ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Un [diccionario](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md) | Los textos de la interfaz, declarados junto a los componentes              |
| Una tabla                                                                                                  | Datos creados, listados y editados en masa: productos, artículos y reseñas |

Cada registro tiene un identificador y `list` filtra, ordena y pagina. Las tablas se leen con `db.<table>`, no con `useIntlayer`.

## Configuración

<Steps>
<Step number={1} title="Instala el paquete">

```bash packageManager="npm"
npm install @intlayer/db zod
```

```bash packageManager="pnpm"
pnpm add @intlayer/db zod
```

```bash packageManager="yarn"
yarn add @intlayer/db zod
```

```bash packageManager="bun"
bun add @intlayer/db zod
```

</Step>
<Step number={2} title="Declara las tablas">

Las estructuras se definen en `schemas`. `database.tables` indica qué esquemas se convierten en tablas y define sus opciones.

```ts fileName="intlayer.config.ts"
import { id, translatable } from "@intlayer/db/schema";
import { type IntlayerConfig, Locales } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    author: z.object({
      name: z.string().max(80),
      bio: translatable(z.string().max(500)),
    }),
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
      authorId: id("author"),
      publishedAt: z.date(),
    }),
  },
  database: {
    tables: {
      author: { autoFill: true },
      blogPost: {
        autoFill: true,
        publicRead: true,
        indexes: [{ fields: ["slug"], unique: true }, ["publishedAt"]],
        relations: { author: { field: "authorId" } },
      },
    },
  },
};

export default config;
```

</Step>
<Step number={3} title="Configura la clave de acceso">

Crea una clave de acceso en [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) y añádela a tu `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

El secreto permanece en el servidor. El navegador solo recibe el `clientId` público.

</Step>
<Step number={4} title="Envía las tablas">

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

Añade `--dry-run` para ver los cambios sin aplicarlos. Cada entorno de Studio tiene sus propias tablas y datos.

</Step>
<Step number={5} title="Crea el cliente">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Importa este archivo en el servidor, el navegador y React Native. `db.<table>` está tipado a partir de tu configuración.

</Step>
</Steps>

## Declaración de tablas

- El nombre de la tabla es su clave en `schemas`: una letra seguida de hasta 63 letras, dígitos o `_`.
- La raíz del esquema de una tabla es un `z.object`. Los nombres de los campos no pueden empezar por `_` ni contener `.` o `$`.
- Tipos admitidos: `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` anidado, `optional`, `nullable`, `default`, además de `id()` y `translatable()`.
- El backend no comprueba `refine` ni `transform`. Solo lo hace un cliente de servidor creado con `createDB({ schemas })`.
- Añade `.describe('…')` a un esquema o campo para dar contexto a la IA que lo traduce.

Opciones de una tabla en `database.tables`:

| Opción       | Valor predeterminado | Efecto                                                                                                                                                                 |
| ------------ | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | ninguno              | `['price']` o `{ fields: ['slug'], unique: true }`. Un índice único en un campo traducible se aplica por locale.                                                       |
| `autoFill`   | `false`              | Traduce los campos multilingües tras cada escritura. Acepta `{ locales, mode, overwriteManual }`; `mode` puede ser `'complete'` o `'review'`.                          |
| `publicRead` | `false`              | `true` permite leer la tabla desde el navegador. `{ where, fields }` limita los registros y campos visibles. Consulta [Registros de usuarios](#registros-de-usuarios). |
| `owner`      | ninguno              | Permite que cada usuario edite sus registros desde el navegador. Consulta [Registros de usuarios](#registros-de-usuarios).                                             |
| `relations`  | ninguna              | Relaciones con nombre que `include` puede cargar. Consulta [Relaciones](#relaciones).                                                                                  |
| `variants`   | `false`              | Permite variantes de registros. Consulta [Variantes de registros](#variantes-de-registros).                                                                            |

## Lectura de registros

```ts
const post = await db.blogPost.get(postId, { locale: "fr" }); // null when not found

const { items, cursor } = await db.blogPost.list({
  where: { publishedAt: { gte: new Date("2026-01-01") } },
  orderBy: { publishedAt: "desc" },
  limit: 20,
  cursor: previousCursor,
  locale: "fr",
  select: ["slug", "title"],
});
```

- `select` devuelve solo los campos indicados y el tipo del resultado se adapta a ellos.
- `limit` es 20 por defecto y 100 como máximo. `cursor` es `null` en la última página.
- Cada registro contiene `_id`, `_createdAt` y `_updatedAt`.

Operadores de filtro: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (sin distinguir mayúsculas), `has` (un array contiene el valor), `and`, `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

Usa `normalizeId` para convertir un string de una fuente no fiable, como un parámetro de URL, en un identificador. Para tipar un registro en tus componentes, usa `TableRecord`.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Escritura de registros

```ts
const postId = await db.blogPost.insert(
  {
    slug: "hello-world",
    title: "Hello world",
    content: "# Hello",
    authorId,
    publishedAt: new Date(),
  },
  { locale: "en" } // applies to the translatable fields only
);

await db.blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await db.blogPost.delete(postId);
```

- `insertMany` inserta varios registros en una petición.
- `update` devuelve el registro actualizado. Pasa `expectedUpdatedAt` para rechazar la actualización si alguien modificó el registro mientras tanto.

`db.batch` ejecuta hasta 500 escrituras en una transacción. Las operaciones posteriores del mismo batch pueden usar el `id` de una inserción:

```ts
const authorInsert = db.author.insertOperation(
  { name: "Ada", bio: "Writes about i18n." },
  { locale: "en" }
);

await db.batch([
  authorInsert,
  db.blogPost.insertOperation(
    {
      slug: "first-post",
      title: "First post",
      content: "…",
      authorId: authorInsert.id,
      publishedAt: new Date(),
    },
    { locale: "en" }
  ),
]);
```

## Servidor y navegador

`createDB()` tiene la misma API en todos los entornos. Sus permisos dependen de dónde se ejecute:

|                      | Servidor (Node, Bun, edge, componentes de servidor) | Navegador y React Native                                            |
| -------------------- | --------------------------------------------------- | ------------------------------------------------------------------- |
| Lecturas             | Todas las tablas                                    | Tablas con `publicRead` y registros propios del usuario autenticado |
| Escrituras           | Todas las tablas                                    | Registros propios del usuario autenticado en tablas con `owner`     |
| Métodos de variantes | Sí                                                  | No, fallan con `SERVER_ONLY`                                        |
| `functions.<name>()` | Ejecuta el handler                                  | Llama a tu endpoint                                                 |

Las demás escrituras desde el navegador fallan con `SERVER_ONLY` antes de enviar la petición. Con renderizado en servidor, lee las tablas privadas en un loader, un componente de servidor o una ruta API y pasa los datos como props.

Opciones de `createDB`:

| Opción                     | Efecto                                                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `variant`                  | Variante predeterminada para cada lectura (consulta [Variantes de registros](#variantes-de-registros))                  |
| `schemas`                  | Tus esquemas zod: las escrituras del servidor se validan primero en local, incluidos `refine` y `transform`             |
| `auth`                     | Usuario autenticado, proporcionado por `createEndUserAuth()` (consulta [Registros de usuarios](#registros-de-usuarios)) |
| `backendURL`               | URL del backend, `studio.backendURL` por defecto                                                                        |
| `clientId`, `clientSecret` | Clave de acceso, `auth.clientId` e `INTLAYER_CLIENT_SECRET` por defecto                                                 |

## Registros de usuarios

Cuando cada registro pertenece a un usuario (una página de restaurante, un perfil o un anuncio), tu web y tu aplicación React Native pueden permitirle crear, editar y eliminar sus propios registros sin una API propia.

Intlayer no autentica a los usuarios. Verifica el token emitido por tu proveedor de autenticación: cualquier proveedor que firme JWT con `RS256`, `ES256` o `EdDSA` y publique sus claves públicas (Better Auth con el plugin `jwt`, Clerk, Firebase Auth, Supabase Auth, Auth0…). El `sub` del token es el identificador del usuario.

<Steps>
<Step number={1} title="Conecta tu proveedor de autenticación">

```ts fileName="intlayer.config.ts"
database: {
  auth: {
    jwt: {
      jwksURL: 'https://my-app.com/api/auth/jwks', // public keys of your provider
      issuer: 'https://my-app.com', // `iss` of the tokens
      audience: 'intlayer', // `aud` of the tokens
    },
  },
},
```

`issuer` y `audience` deben coincidir exactamente con los tokens. `jwt` también acepta un array para cambiar de proveedor.

</Step>
<Step number={2} title="Declara el propietario de cada registro">

```ts fileName="intlayer.config.ts"
schemas: {
  restaurant: z.object({
    name: z.string().max(80),
    description: translatable(z.string().max(2000)),
    city: z.string().max(80),
    ownerId: z.string(),
    status: z.enum(['draft', 'published']).default('draft'),
  }),
},
database: {
  tables: {
    restaurant: {
      autoFill: true,
      indexes: [['ownerId'], ['status']],
      // Visitors see the published restaurants, without ownerId and status
      publicRead: {
        where: { status: 'published' },
        fields: ['name', 'description', 'city'],
      },
      owner: {
        field: 'ownerId',
        allow: ['read', 'insert', 'update', 'delete'],
        writableFields: ['name', 'description', 'city'],
      },
    },
  },
},
```

- `field` es un campo `z.string()` indexado que contiene el identificador del usuario.
- `writableFields` enumera los campos que los usuarios pueden escribir. Los demás (`ownerId`, `status`) solo los escribe tu servidor, por ejemplo mediante una `mutation` que publica un restaurante tras su moderación.

</Step>
<Step number={3} title="Pasa el token del usuario al cliente">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

El cliente conserva el token hasta que caduca. En el servidor, `auth` se ignora: la clave de acceso ya tiene todos los permisos.

</Step>
</Steps>

```ts
// Visitors: published restaurants, public fields only
const { items } = await db.restaurant.list({ locale: "es" });

// The signed-in user: their restaurants, every field
const myRestaurants = await db.restaurant.list({
  where: { ownerId: userId },
});

const restaurantId = await db.restaurant.insert(
  { name: "Casa Pepe", description: "Tapas", city: "Madrid" },
  { locale: "es" } // Auto Fill translates the description
);

await db.restaurant.update(restaurantId, { description: "Tapas y vinos" });
```

- `ownerId` se establece a partir del token durante la inserción y nunca cambia.
- Un registro de otro usuario responde con `RECORD_NOT_FOUND`, sea cual sea la operación.
- Un campo fuera de `writableFields` falla con `PERMISSION_DENIED`.
- En una lectura pública, `where` y `orderBy` solo pueden usar campos públicos.
- Si tu proveedor de autenticación no está disponible, los tokens emitidos siguen funcionando hasta que caducan, 24 horas como máximo.

## Campos multilingües y Auto Fill

Por defecto, los campos tienen un valor común para todas las locales. Envuelve un campo con `translatable()` para almacenar un valor por locale y permitir que Auto Fill lo traduzca. Los slugs, precios y fechas no se envían a la IA y no consumen créditos de IA.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Opción de `translatable()`                  | Efecto                                                             |
| ------------------------------------------- | ------------------------------------------------------------------ |
| `format`: `'text'`, `'markdown'` o `'html'` | Editor usado en Studio e instrucción enviada a la IA               |
| `autoFill: false`                           | Un valor por locale, escrito únicamente a mano (slugs localizados) |

Con `locale`, un campo traducible es de tipo `string`. Sin ese parámetro, es un objeto con un valor por locale.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- El string que escribes con `locale` es el valor original. Si activas `autoFill` en la tabla, unos segundos después tendrás las traducciones para las demás locales.
- Un valor escrito en otra locale es una traducción manual: Auto Fill nunca la sobrescribe, salvo que la tabla defina `overwriteManual: true`.
- Si cambia el original, Auto Fill vuelve a traducirlo y las traducciones manuales se marcan como `stale`.
- Una lectura con `locale` recurre a `fallbackLocale`, después a la locale predeterminada y, por último, a la locale original.

Pasa `withTranslationStatus: true` para obtener el estado de cada campo traducible en `_translation`: `source`, `manual`, `auto`, `pending`, `stale` (el original ha cambiado), `failed` o `missing`.

## Relaciones

`id('table')` declara una referencia a un registro de otra tabla o de la misma tabla. Cada escritura comprueba que el registro referenciado existe.

```ts
schemas: {
  tag: z.object({ label: translatable(z.string().max(40)) }),
  blogPost: z.object({
    title: translatable(z.string().max(120)),
    authorId: id('author'), // many to one
    tagIds: z.array(id('tag', { onDelete: 'unlink' })).max(20), // many to many
  }),
  comment: z.object({
    postId: id('blogPost', { onDelete: 'cascade' }),
    body: z.string().max(2000),
    authorId: z.string(), // user id of your auth
  }),
},
database: {
  tables: {
    tag: {},
    comment: {},
    blogPost: {
      relations: {
        author: { field: 'authorId' }, // direct
        tags: { field: 'tagIds' }, // direct, an array
        comments: { table: 'comment', field: 'postId' }, // inverse
      },
    },
  },
},
```

`onDelete` se aplica cuando se elimina el registro referenciado:

| `onDelete`                   | Efecto                                                    |
| ---------------------------- | --------------------------------------------------------- |
| `'restrict'`, predeterminado | La eliminación falla mientras otro registro lo referencie |
| `'cascade'`                  | También se eliminan los registros que lo referencian      |
| `'unlink'`                   | Se elimina el campo opcional o el identificador del array |

`include` carga las relaciones en la misma petición, con la misma locale y variante:

```ts
const post = await db.blogPost.get(postId, {
  locale: "fr",
  include: {
    author: { select: ["name"] },
    tags: true,
    comments: { orderBy: { _createdAt: "desc" }, limit: 10 },
  },
});

post?.author?.name;
post?.comments.items; // 10 comments, post.comments.cursor for the next ones
```

- Una relación inversa devuelve una página `{ items, cursor }` con `get`, y `{ count: true }` proporciona un recuento con `list`.
- Hasta 5 relaciones por petición, con 2 niveles de profundidad.
- En el navegador, una tabla incluida también debe ser legible (`publicRead` u `owner`).

## Variantes de registros

Un registro puede tener variantes que sustituyen algunos campos, como las [variantes de diccionarios](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dynamic_dictionaries/variants.md). Su uso principal son las pruebas A/B de títulos o descripciones.

```ts fileName="intlayer.config.ts"
database: {
  tables: {
    blogPost: { variants: { names: ['short_title'] } },
  },
},
```

```ts
// Group B only overrides the title. Auto Fill translates it.
await db.blogPost.upsertVariant(
  postId,
  "short_title",
  { title: "Intlayer in 5 minutes" },
  { locale: "en" }
);

// Your app picks the group of the visitor: a cookie, a feature flag
const post = await db.blogPost.get(postId, { locale: "fr", variant: group }); // 'default' or 'short_title'
```

- Una variante solo almacena los campos que sustituye. Los demás proceden del registro base.
- Si el registro no tiene la variante solicitada, se devuelve el registro base.
- `variant` también acepta un objeto (`{ tenant: 'school1' }`) o una cadena de preferencias (`['black_friday', 'short_title']`). Para escribir variantes de objeto, define `variants: { objects: true }`.
- `createDB({ variant: { blogPost: 'short_title' } })` define una variante predeterminada para cada lectura.

Para finalizar una prueba, conserva la variante ganadora con `promoteVariant(postId, 'short_title')` o elimínala con `deleteVariant`.

## Funciones query y mutation

`query` y `mutation` encapsulan lógica de servidor con argumentos validados por zod. Decláralas en un módulo e indícalo en la configuración:

```ts fileName="intlayer.config.ts"
database: {
  functions: "./src/db/functions.ts",
  tables: { /* … */ },
},
```

```ts fileName="src/db/functions.ts"
import { DatabaseError, mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db, request }, { postId, body }) => {
    const user = await getAppUser(request); // your own auth
    if (!user) throw new DatabaseError("UNAUTHORIZED");

    return db.comment.insert({ postId, body, authorId: user.id });
  },
});
```

Llámalas igual en todas partes: componentes de servidor, rutas API, componentes de cliente y React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- En el servidor, el handler se ejecuta en el propio proceso. En el navegador y en React Native, la llamada es un `POST` a tu aplicación: los handlers, sus esquemas zod y sus imports nunca llegan al bundle del cliente.
- `intlayer build` genera los tipos de `functions` a partir de tu módulo.
- El handler recibe `{ db, locale, request }`. En el servidor, pasa `request` en las opciones de llamada para comprobar tu propia sesión.
- El handler de una `query` recibe un cliente sin permisos de escritura. Usa `db.batch` para escrituras atómicas.

Atiende las llamadas del navegador desde un endpoint:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- Cualquiera puede llamar a estas funciones: comprueba la sesión en el handler.
- En React Native no hay origen de página. Define el endpoint una sola vez: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- En el servidor, una llamada devuelve el valor del handler tal cual. Desde el navegador pasa por JSON: un `Date` llega como string.
- Importar el propio `src/db/functions.ts` desde código de cliente falla con `SERVER_ONLY`, así que ningún handler llega al cliente sin que te des cuenta.

## Cambios de esquema y migraciones

`intlayer config push` compara cada tabla con la versión enviada anteriormente:

- Las tablas nuevas, los campos opcionales nuevos, los campos con `default` y las restricciones más amplias se aplican directamente.
- Un campo que pasa a ser `translatable` conserva su valor como valor de la locale predeterminada.
- Las tablas eliminadas se archivan, nunca se borran.
- Otros cambios (un campo obligatorio nuevo o un cambio de tipo) solo se aplican si todos los registros siguen siendo válidos. De lo contrario, se solicita una migración.

Las migraciones son archivos en `db/migrations` que se versionan junto con tu código:

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

Pasos disponibles: `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`. Si el cambio necesita código propio, escribe una función `up: (record) => newRecord` en lugar de `steps`.

## Preguntas frecuentes

<FAQ>

<Question title="¿Dónde se almacenan las tablas? ¿Puedo usar mi propia base de datos?">

El backend de Intlayer las almacena en la nube de Intlayer o en tu propio servidor si [autoalojas Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/self_hosting.md). Está prevista la conexión a tu propia base de datos SQL (PostgreSQL, MySQL, SQLite).

</Question>
<Question title="¿Cuánto cuesta la traducción?">

Auto Fill usa los créditos de IA de tu plan. Solo se envían a la IA los campos envueltos en `translatable()`: los slugs, precios y fechas no cuestan nada. Para reducir el gasto, limita las locales de destino con `autoFill: { locales }` o define `autoFill: false` en los campos que traduzcas a mano. Una instancia autoalojada usa tu propia clave de IA.

</Question>
<Question title="¿Cuántos datos puedo almacenar?">

La cuota depende de tu plan y se comparte entre todos los proyectos y entornos de tu organización: 100 MB en el plan gratuito, 500 MB en Premium e ilimitada en Enterprise y en una instancia autoalojada. Como referencia, un artículo de 10 KB en 5 idiomas ocupa unos 50 KB, por lo que 100 MB permiten almacenar unos 2.000 artículos.

</Question>
<Question title="¿Intlayer autentica a mis usuarios?">

No. Tu proveedor de autenticación conecta a los usuarios e Intlayer verifica los tokens que emite. Consulta [Registros de usuarios](#registros-de-usuarios).

</Question>
<Question title="¿Pueden varios usuarios editar el mismo registro?">

No desde el navegador: un registro tiene un único propietario. Para edición compartida, cuotas u otras reglas, escribe una `mutation` y llámala desde tu servidor, donde la clave de acceso puede escribir todos los registros.

</Question>
<Question title="¿Cómo reviso las publicaciones antes de que sean visibles?">

Mantén un campo `status` fuera de `writableFields` y filtra `publicRead` por él, como en el [ejemplo de restaurantes](#registros-de-usuarios). Los registros nuevos permanecen ocultos hasta que tu servidor establece `status: 'published'`.

</Question>
<Question title="¿Puedo filtrar por campos de una tabla relacionada?">

No. Realiza dos lecturas: primero obtén los identificadores de la tabla relacionada y después filtra con `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="¿Se admiten actualizaciones en tiempo real, búsqueda de texto completo y agregaciones?">

No. `contains` busca una subcadena sin distinguir mayúsculas y `{ count: true }` cuenta los registros de una relación inversa.

</Question>
<Question title="¿Cuáles son los límites de las peticiones?">

- 100 registros por página, 20 por defecto.
- 500 operaciones por batch.
- 5 relaciones por petición, con 2 niveles de profundidad.

</Question>
<Question title="¿@intlayer/db aumenta el tamaño del bundle del navegador?">

Apenas: el cliente de navegador pesa menos de 3 KB comprimido con gzip. Con `createEndUserAuth`, el código de escritura solo se descarga al realizar la primera escritura.

</Question>

</FAQ>
