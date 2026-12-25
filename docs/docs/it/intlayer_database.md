---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database: tabelle multilingue tradotte dall'IA"
description: "Archivia prodotti, articoli e contenuti degli utenti in tabelle tipizzate dichiarate con zod. Auto Fill traduce i campi multilingue e ogni utente può modificare i propri record dal browser o da un'app React Native."
keywords:
  - Database
  - Database multilingue
  - Campi traducibili
  - Auto Fill
  - Record degli utenti
  - Test A/B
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
    changes: "Versione iniziale"
author: aymericzip
---

# Intlayer Database

Intlayer Database archivia i dati della tua applicazione (prodotti, articoli, pagine di ristoranti) in tabelle tipizzate con campi multilingue tradotti da [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/autoFill.md). Dichiara le tabelle con zod in `intlayer.config.ts`, leggile e modificale con il client `@intlayer/db` e gestiscile in [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/intlayer_studio.md).

> Intlayer Database è in anteprima: `@intlayer/db` è pubblicato solo come canary 10.0.0 e la sua API può ancora cambiare.

## Indice

<TOC />

<StudioView page="database" />

## Perché usare Intlayer Database?

<AccordionGroup>
<Accordion header="Contenuti e dati in un unico posto">

I testi dell'interfaccia sono dichiarati nella codebase come [dizionari](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md). I dati (prodotti, articoli e post scritti dagli utenti) cambiano ogni giorno e non appartengono al codice. Di solito vengono archiviati in un altro Studio o in un database proprietario, con un proprio processo di traduzione.

Con Intlayer Database gestisci tutto nello stesso progetto e condividi le impostazioni linguistiche, Studio, Auto Fill e la chiave di accesso.

</Accordion>
<Accordion header="Traduzione automatica">

Scrivi un record in una lingua. Dopo pochi secondi Auto Fill ne traduce i campi multilingue nelle altre lingue del progetto, senza che tu debba chiamare un'API di traduzione. Le traduzioni manuali vengono conservate. Se il testo originale cambia, Auto Fill lo traduce di nuovo.

</Accordion>
<Accordion header="Casi d'uso">

- Schede prodotto: un commerciante scrive la descrizione in francese e i clienti la leggono in inglese, spagnolo o tedesco.
- Post della community: in un forum come Reddit ogni post e commento appare nella lingua del visitatore.
- Per articoli e landing page, i redattori scrivono in una lingua e pubblicano in tutte le lingue del progetto.
- Annunci e profili: ristoranti, affitti o offerte di lavoro creati dagli utenti tramite il sito o l'app React Native (vedi [Record degli utenti](#record-degli-utenti)).

</Accordion>
</AccordionGroup>

## Dizionario o tabella?

| Uso                                                                                                       | Per                                                                         |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Un [dizionario](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/content_file.md) | I testi dell'interfaccia, dichiarati accanto ai componenti                  |
| Una tabella                                                                                               | Dati creati, elencati e modificati in massa: prodotti, articoli, recensioni |

Ogni record ha un ID e `list` filtra, ordina e pagina i risultati. Le tabelle si leggono con `db.<table>`, non con `useIntlayer`.

## Configurazione

<Steps>
<Step number={1} title="Installa il package">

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
<Step number={2} title="Dichiara le tabelle">

Le strutture vanno in `schemas`. `database.tables` elenca gli schemi che diventano tabelle e le relative opzioni.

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
<Step number={3} title="Imposta la chiave di accesso">

Crea una chiave di accesso in [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) e aggiungila al file `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Il secret rimane sul server. Il browser riceve solo il `clientId` pubblico.

</Step>
<Step number={4} title="Invia le tabelle">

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

Aggiungi `--dry-run` per vedere le modifiche senza applicarle. Ogni ambiente Studio ha le proprie tabelle e i propri dati.

</Step>
<Step number={5} title="Crea il client">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Importa questo file ovunque: server, browser e React Native. `db.<table>` è tipizzato in base alla configurazione.

</Step>
</Steps>

## Dichiarare le tabelle

- Il nome della tabella è la sua chiave in `schemas`: una lettera seguita da un massimo di 63 lettere, cifre o `_`.
- La radice dello schema di una tabella è un `z.object`. I nomi dei campi non possono iniziare con `_` né contenere `.` o `$`.
- Tipi supportati: `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, `object` annidato, `optional`, `nullable`, `default`, oltre a `id()` e `translatable()`.
- Il backend non controlla `refine` e `transform`. Lo fa solo un client server creato con `createDB({ schemas })`.
- Aggiungi `.describe('…')` a uno schema o a un campo per fornire contesto all'IA che lo traduce.

Opzioni di una tabella in `database.tables`:

| Opzione      | Predefinito | Effetto                                                                                                                                                 |
| ------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | nessuno     | `['price']` o `{ fields: ['slug'], unique: true }`. Un indice univoco su un campo traducibile si applica per locale.                                    |
| `autoFill`   | `false`     | Traduce i campi multilingue dopo ogni scrittura. Accetta `{ locales, mode, overwriteManual }`, con `mode` pari a `'complete'` o `'review'`.             |
| `publicRead` | `false`     | `true` consente al browser di leggere la tabella. `{ where, fields }` limita record e campi visibili. Vedi [Record degli utenti](#record-degli-utenti). |
| `owner`      | nessuno     | Permette a ogni utente di modificare i propri record dal browser. Vedi [Record degli utenti](#record-degli-utenti).                                     |
| `relations`  | nessuna     | Relazioni nominate caricabili con `include`. Vedi [Relazioni](#relazioni).                                                                              |
| `variants`   | `false`     | Consente varianti dei record. Vedi [Varianti dei record](#varianti-dei-record).                                                                         |

## Leggere i record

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

- `select` restituisce solo i campi elencati e il tipo del risultato si adatta alla selezione.
- `limit` è 20 per impostazione predefinita e al massimo 100. Nell'ultima pagina `cursor` è `null`.
- Ogni record contiene `_id`, `_createdAt` e `_updatedAt`.

Operatori di filtro: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (senza distinzione tra maiuscole e minuscole), `has` (un array contiene il valore), `and`, `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

Per convertire una stringa non attendibile, come un parametro URL, in un ID, usa `normalizeId`. Per tipizzare un record nei componenti usa `TableRecord`:

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Scrivere i record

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

- `insertMany` inserisce più record in una richiesta.
- `update` restituisce il record aggiornato. Passa `expectedUpdatedAt` per rifiutare l'aggiornamento se qualcuno ha modificato il record nel frattempo.

`db.batch` esegue fino a 500 scritture in una transazione. L'`id` di un inserimento può essere utilizzato dalle operazioni successive dello stesso batch:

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

## Server e browser

`createDB()` ha la stessa API ovunque. Le operazioni consentite dipendono dall'ambiente:

|                       | Server (Node, Bun, edge, componenti server) | Browser e React Native                                   |
| --------------------- | ------------------------------------------- | -------------------------------------------------------- |
| Letture               | Tutte le tabelle                            | Tabelle `publicRead` e record dell'utente autenticato    |
| Scritture             | Tutte le tabelle                            | Record dell'utente autenticato nelle tabelle con `owner` |
| Metodi delle varianti | Sì                                          | No, falliscono con `SERVER_ONLY`                         |
| `functions.<name>()`  | Esegue l'handler                            | Chiama il tuo endpoint                                   |

Le altre scritture dal browser falliscono con `SERVER_ONLY` prima di qualsiasi richiesta. Con il rendering lato server, leggi le tabelle private in un loader, un componente server o una route API e passa i dati come props.

Opzioni di `createDB`:

| Opzione                    | Effetto                                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `variant`                  | Variante predefinita per ogni lettura (vedi [Varianti dei record](#varianti-dei-record))                     |
| `schemas`                  | I tuoi schemi zod: le scritture dal server vengono prima validate in locale, `refine` e `transform` compresi |
| `auth`                     | Utente autenticato, da `createEndUserAuth()` (vedi [Record degli utenti](#record-degli-utenti))              |
| `backendURL`               | URL del backend, `studio.backendURL` per impostazione predefinita                                            |
| `clientId`, `clientSecret` | Chiave di accesso, `auth.clientId` e `INTLAYER_CLIENT_SECRET` per impostazione predefinita                   |

## Record degli utenti

Quando ogni record appartiene a un utente (pagina di un ristorante, profilo, annuncio), il sito e l'app React Native possono consentire agli utenti di creare, modificare ed eliminare i propri record senza un'API dedicata.

Intlayer non autentica gli utenti. Verifica il token emesso dal provider di autenticazione: qualsiasi provider che firmi JWT con `RS256`, `ES256` o `EdDSA` e pubblichi le chiavi pubbliche (Better Auth con il plugin `jwt`, Clerk, Firebase Auth, Supabase Auth, Auth0…). Il `sub` del token è l'ID dell'utente.

<Steps>
<Step number={1} title="Collega il provider di autenticazione">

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

`issuer` e `audience` devono corrispondere esattamente ai token. `jwt` accetta anche un array per passare da un provider a un altro.

</Step>
<Step number={2} title="Dichiara il proprietario di ogni record">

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

- `field` è un campo `z.string()` indicizzato che contiene l'ID dell'utente.
- `writableFields` elenca i campi modificabili dagli utenti. Gli altri (`ownerId`, `status`) sono scritti solo dal server, ad esempio tramite una `mutation` che pubblica un ristorante dopo la moderazione.

</Step>
<Step number={3} title="Passa il token dell'utente al client">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

Il client conserva il token fino alla scadenza. Sul server `auth` viene ignorato: la chiave di accesso possiede già tutti i diritti.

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

- `ownerId` viene impostato dal token durante l'inserimento e non cambia mai.
- Il record di un altro utente risponde con `RECORD_NOT_FOUND`, qualunque sia l'operazione.
- Un campo esterno a `writableFields` fallisce con `PERMISSION_DENIED`.
- In una lettura pubblica, `where` e `orderBy` possono usare solo campi pubblici.
- Se il provider di autenticazione non è raggiungibile, i token emessi continuano a funzionare fino alla scadenza, per 24 ore al massimo.

## Campi multilingue e Auto Fill

Per impostazione predefinita ogni campo ha un unico valore condiviso da tutte le lingue. Avvolgi un campo in `translatable()` per archiviare un valore per locale e lasciare che Auto Fill lo traduca. Slug, prezzi e date non vengono inviati all'IA e non consumano crediti IA.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Opzione di `translatable()`                 | Effetto                                                      |
| ------------------------------------------- | ------------------------------------------------------------ |
| `format`: `'text'`, `'markdown'` o `'html'` | Editor usato in Studio e istruzione fornita all'IA           |
| `autoFill: false`                           | Un valore per locale, scritto solo a mano (slug localizzati) |

Con `locale`, un campo traducibile è una `string`. Senza, è un oggetto con un valore per locale:

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- Una stringa scritta con `locale` è il valore sorgente. Se attivi `autoFill` sulla tabella, dopo pochi secondi sono disponibili le traduzioni nelle altre lingue.
- Un valore scritto in un'altra locale è una traduzione manuale: Auto Fill non la sovrascrive mai, salvo che la tabella imposti `overwriteManual: true`.
- Quando la sorgente cambia, Auto Fill ripete le sue traduzioni e quelle manuali vengono contrassegnate come `stale`.
- Una lettura con `locale` usa come fallback prima `fallbackLocale`, poi la locale predefinita e infine la locale sorgente.

Passa `withTranslationStatus: true` per ottenere lo stato di ogni campo traducibile in `_translation`: `source`, `manual`, `auto`, `pending`, `stale` (la sorgente è cambiata), `failed` o `missing`.

## Relazioni

`id('table')` dichiara un riferimento a un record di un'altra tabella o della stessa. Ogni scrittura verifica che il record referenziato esista.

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

`onDelete` si applica quando il record referenziato viene eliminato:

| `onDelete`                | Effetto                                                 |
| ------------------------- | ------------------------------------------------------- |
| `'restrict'`, predefinito | L'eliminazione fallisce finché un record lo referenzia  |
| `'cascade'`               | Vengono eliminati anche i record che lo referenziano    |
| `'unlink'`                | Viene rimosso il campo opzionale oppure l'ID dall'array |

`include` carica le relazioni nella stessa richiesta, con la stessa locale e variante:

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

- Una relazione inversa restituisce una pagina `{ items, cursor }` con `get`; `{ count: true }` fornisce un conteggio con `list`.
- Fino a 5 relazioni per richiesta, con 2 livelli di profondità.
- Nel browser anche una tabella inclusa deve essere leggibile (`publicRead` o `owner`).

## Varianti dei record

Un record può avere varianti che sovrascrivono alcuni campi, come le [varianti dei dizionari](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dynamic_dictionaries/variants.md). L'uso principale è un test A/B su un titolo o una descrizione.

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

- Una variante memorizza solo i campi che sovrascrive. Gli altri provengono dal record di base.
- Un record senza la variante richiesta restituisce il record di base.
- `variant` accetta anche un oggetto (`{ tenant: 'school1' }`) o una catena di preferenze (`['black_friday', 'short_title']`). Per scrivere varianti oggetto, imposta `variants: { objects: true }`.
- `createDB({ variant: { blogPost: 'short_title' } })` imposta una variante predefinita per ogni lettura.

Per concludere un test, conserva la variante vincente con `promoteVariant(postId, 'short_title')` oppure eliminala con `deleteVariant`.

## Funzioni query e mutation

`query` e `mutation` incapsulano la logica server con argomenti validati da zod. Dichiarale in un modulo e indicalo nella configurazione:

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

Chiamale allo stesso modo ovunque: componenti server, route API, componenti client, React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- Sul server l'handler viene eseguito nel processo. Nel browser e in React Native la chiamata è una `POST` alla tua app: gli handler, i loro schemi zod e i loro import non arrivano mai nel bundle client.
- `intlayer build` tipizza `functions` a partire dal tuo modulo.
- L'handler riceve `{ db, locale, request }`. Sul server, passa `request` nelle opzioni della chiamata per controllare la tua sessione.
- L'handler di una `query` riceve un client senza permessi di scrittura. Usa `db.batch` per scritture atomiche.

Servi le chiamate del browser da un unico endpoint:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- Chiunque può chiamare queste funzioni: controlla la sessione nell'handler.
- In React Native non esiste un'origine di pagina. Imposta l'endpoint una volta: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- Sul server una chiamata restituisce il valore dell'handler così com'è. Dal browser passa per JSON: una `Date` arriva come stringa.
- Importare `src/db/functions.ts` stesso dal codice client fallisce con `SERVER_ONLY`, quindi un handler non finisce nel client senza che tu te ne accorga.

## Modifiche allo schema e migrazioni

`intlayer config push` confronta ogni tabella con la versione inviata in precedenza:

- Nuove tabelle, nuovi campi opzionali, campi con `default` e vincoli meno restrittivi vengono applicati direttamente.
- Un campo che diventa `translatable` conserva il proprio valore come valore della locale predefinita.
- Le tabelle rimosse vengono archiviate, mai eliminate.
- Le altre modifiche (un nuovo campo obbligatorio, un tipo modificato) si applicano solo se tutti i record rimangono validi. Altrimenti viene richiesta una migrazione.

Le migrazioni sono file in `db/migrations`, versionati insieme al codice:

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

Passaggi: `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`. Se la modifica richiede codice personalizzato, scrivi una funzione `up: (record) => newRecord` al posto di `steps`.

## FAQ

<FAQ>

<Question title="Dove sono archiviate le tabelle? Posso usare il mio database?">

Il backend Intlayer le archivia nel cloud Intlayer o sul tuo server se [ospiti Intlayer autonomamente](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/self_hosting.md). È prevista la connessione a un database SQL proprietario (PostgreSQL, MySQL, SQLite).

</Question>
<Question title="Quanto costa la traduzione?">

Auto Fill usa i crediti IA del tuo piano. Solo i campi avvolti in `translatable()` vengono inviati all'IA. Slug, prezzi e date non costano nulla. Per ridurre la spesa, limita le lingue di destinazione con `autoFill: { locales }` o imposta `autoFill: false` sui campi tradotti a mano. Un'istanza self-hosted usa la tua chiave IA.

</Question>
<Question title="Quanti dati posso archiviare?">

La quota dipende dal piano ed è condivisa da tutti i progetti e ambienti dell'organizzazione: 100 MB nel piano gratuito, 500 MB in Premium, illimitata in Enterprise e nelle istanze self-hosted. Come riferimento, un articolo da 10 KB in 5 lingue occupa circa 50 KB, quindi 100 MB contengono circa 2.000 articoli.

</Question>
<Question title="Intlayer autentica i miei utenti?">

No. Il provider di autenticazione autentica gli utenti e Intlayer verifica i token emessi. Vedi [Record degli utenti](#record-degli-utenti).

</Question>
<Question title="Più utenti possono modificare lo stesso record?">

Non dal browser: un record ha un solo proprietario. Per modifiche condivise, quote o altre regole, scrivi una `mutation` e chiamala dal server, dove la chiave di accesso può scrivere tutti i record.

</Question>
<Question title="Come verifico ciò che gli utenti pubblicano prima della messa online?">

Escludi un campo `status` da `writableFields` e filtra `publicRead` su di esso, come nell'[esempio dei ristoranti](#record-degli-utenti). I nuovi record restano nascosti ai visitatori finché il server non imposta `status: 'published'`.

</Question>
<Question title="Posso filtrare in base ai campi di una tabella correlata?">

No. Esegui due letture: prima recupera gli ID dalla tabella correlata, poi filtra con `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Sono supportati aggiornamenti in tempo reale, ricerca full-text e aggregazioni?">

No. `contains` trova una sottostringa senza distinzione tra maiuscole e minuscole e `{ count: true }` conta i record di una relazione inversa.

</Question>
<Question title="Quali sono i limiti delle richieste?">

- 100 record per pagina, 20 per impostazione predefinita.
- 500 operazioni per batch.
- 5 relazioni per richiesta, con 2 livelli di profondità.

</Question>
<Question title="@intlayer/db appesantisce il bundle del browser?">

Appena: il client per browser pesa meno di 3 KB compresso con gzip. Con `createEndUserAuth`, il codice di scrittura viene scaricato solo alla prima scrittura.

</Question>

</FAQ>
