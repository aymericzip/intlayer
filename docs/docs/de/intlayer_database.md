---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database: Mehrsprachige Tabellen mit KI-Übersetzung"
description: "Speichere Produkte, Artikel und Benutzerinhalte in typisierten, mit zod deklarierten Tabellen. Auto Fill übersetzt mehrsprachige Felder und Benutzer können eigene Datensätze im Browser oder in einer React-Native-App bearbeiten."
keywords:
  - Datenbank
  - Mehrsprachige Datenbank
  - Übersetzbare Felder
  - Auto Fill
  - Benutzereigene Datensätze
  - A/B-Tests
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
    changes: "Erste Version"
author: aymericzip
---

# Intlayer Database

Intlayer Database speichert die Daten deiner Anwendung (Produkte, Artikel, Restaurantseiten) in typisierten Tabellen. Mehrsprachige Felder werden von [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/autoFill.md) übersetzt. Du deklarierst die Tabellen mit zod in `intlayer.config.ts`, liest und schreibst sie mit dem Client `@intlayer/db` und bearbeitest sie in [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/intlayer_studio.md).

> Intlayer Database ist eine Vorschau: `@intlayer/db` ist nur als 10.0.0-Canary veröffentlicht, und die API kann sich noch ändern.

## Inhaltsverzeichnis

<TOC />

<StudioView page="database" />

## Warum Intlayer Database verwenden?

<AccordionGroup>
<Accordion header="Inhalte und Daten an einem Ort">

Die Texte deiner Oberfläche werden als [Dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md) in deiner Codebase deklariert. Deine Daten (Produkte, Artikel und Beiträge deiner Benutzer) ändern sich täglich und gehören nicht in den Code. Meist liegen sie in einem zweiten Studio oder einer eigenen Datenbank mit eigenem Übersetzungsprozess.

Mit Intlayer Database liegen beide im selben Projekt: gleiche Locales, gleiches Studio, gleiches Auto Fill und gleicher Zugriffsschlüssel.

</Accordion>
<Accordion header="Automatisch übersetzt">

Schreibe einen Datensatz in einer Sprache: Auto Fill übersetzt seine mehrsprachigen Felder wenige Sekunden später in die anderen Locales deines Projekts, ohne dass du eine Übersetzungs-API aufrufen musst. Eigene Übersetzungen werden nie überschrieben; eine geänderte Quelle wird erneut übersetzt.

</Accordion>
<Accordion header="Anwendungsfälle">

- Produktseiten: Ein Händler schreibt die Beschreibung auf Französisch, Kunden lesen sie auf Englisch, Spanisch oder Deutsch.
- Community-Beiträge: In einem Forum wie Reddit erscheinen Beiträge und Kommentare in der Sprache der Besucher.
- Artikel und Landingpages: Redakteure schreiben in einer Sprache und veröffentlichen in allen Locales.
- Anzeigen und Profile: Restaurants, Mietangebote oder Stellenanzeigen, die Benutzer über deine Website oder React-Native-App erstellen (siehe [Benutzereigene Datensätze](#benutzereigene-datensatze)).

</Accordion>
</AccordionGroup>

## Dictionary oder Tabelle?

| Verwendung                                                                                                 | Für                                                                                                   |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Ein [Dictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/content_file.md) | Die Texte deiner Oberfläche, neben den Komponenten deklariert                                         |
| Eine Tabelle                                                                                               | Daten, die in großer Zahl erstellt, aufgelistet und bearbeitet werden: Produkte, Artikel, Bewertungen |

Jeder Datensatz hat eine ID. `list` filtert, sortiert und paginiert. Tabellen werden mit `db.<table>` gelesen, nicht mit `useIntlayer`.

## Einrichtung

<Steps>
<Step number={1} title="Package installieren">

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
<Step number={2} title="Tabellen deklarieren">

Die Strukturen stehen in `schemas`. `database.tables` legt fest, welche Schemas zu Tabellen werden und welche Optionen sie haben.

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
<Step number={3} title="Zugriffsschlüssel einrichten">

Erstelle einen Zugriffsschlüssel in [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) und füge ihn deiner `.env` hinzu:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Das Secret bleibt auf dem Server. Der Browser erhält nur die öffentliche `clientId`.

</Step>
<Step number={4} title="Tabellen übertragen">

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

Füge `--dry-run` hinzu, um Änderungen ohne Anwendung anzuzeigen. Jede Studio-Umgebung hat eigene Tabellen und Daten.

</Step>
<Step number={5} title="Client erstellen">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Importiere diese Datei überall: auf dem Server, im Browser und in React Native. `db.<table>` wird anhand deiner Konfiguration typisiert.

</Step>
</Steps>

## Tabellen deklarieren

- Der Tabellenname ist sein Schlüssel in `schemas`: ein Buchstabe, gefolgt von bis zu 63 Buchstaben, Ziffern oder `_`.
- Die Wurzel eines Tabellenschemas ist ein `z.object`. Feldnamen dürfen nicht mit `_` beginnen oder `.` bzw. `$` enthalten.
- Unterstützte Typen: `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, verschachteltes `object`, `optional`, `nullable`, `default` sowie `id()` und `translatable()`.
- Das Backend prüft `refine` und `transform` nicht. Das übernimmt nur ein Server-Client, der mit `createDB({ schemas })` erstellt wurde.
- Ergänze `.describe('…')` an einem Schema oder Feld, um der übersetzenden KI Kontext zu geben.

Optionen einer Tabelle in `database.tables`:

| Option       | Standard | Wirkung                                                                                                                                                                        |
| ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `indexes`    | keiner   | `['price']` oder `{ fields: ['slug'], unique: true }`. Ein eindeutiger Index auf einem übersetzbaren Feld gilt pro Locale.                                                     |
| `autoFill`   | `false`  | Übersetzt mehrsprachige Felder nach jedem Schreibvorgang. Akzeptiert `{ locales, mode, overwriteManual }`, wobei `mode` `'complete'` oder `'review'` ist.                      |
| `publicRead` | `false`  | `true` erlaubt dem Browser, die Tabelle zu lesen. `{ where, fields }` begrenzt sichtbare Datensätze und Felder. Siehe [Benutzereigene Datensätze](#benutzereigene-datensatze). |
| `owner`      | keiner   | Erlaubt Benutzern, ihre eigenen Datensätze im Browser zu bearbeiten. Siehe [Benutzereigene Datensätze](#benutzereigene-datensatze).                                            |
| `relations`  | keine    | Benannte Beziehungen, die `include` laden kann. Siehe [Beziehungen](#beziehungen).                                                                                             |
| `variants`   | `false`  | Erlaubt Datensatzvarianten. Siehe [Datensatzvarianten](#datensatzvarianten).                                                                                                   |

## Datensätze lesen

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

- `select` gibt nur die aufgeführten Felder zurück; der Ergebnistyp passt sich an.
- `limit` beträgt standardmäßig 20 und höchstens 100. Auf der letzten Seite ist `cursor` gleich `null`.
- Jeder Datensatz enthält `_id`, `_createdAt` und `_updatedAt`.

Filteroperatoren: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (ohne Beachtung der Groß- und Kleinschreibung), `has` (ein Array enthält den Wert), `and`, `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

Um einen nicht vertrauenswürdigen String, etwa einen URL-Parameter, in eine ID umzuwandeln, verwende `normalizeId`. Mit `TableRecord` typisierst du einen Datensatz in deinen Komponenten:

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Datensätze schreiben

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

- `insertMany` fügt mehrere Datensätze in einer Anfrage ein.
- `update` gibt den aktualisierten Datensatz zurück. Mit `expectedUpdatedAt` wird die Aktualisierung abgelehnt, wenn jemand den Datensatz zwischenzeitlich geändert hat.

`db.batch` führt bis zu 500 Schreibvorgänge in einer Transaktion aus. Die `id` einer Einfügung kann in den folgenden Operationen desselben Batch verwendet werden:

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

## Server und Browser

`createDB()` hat überall dieselbe API. Die verfügbaren Aktionen hängen von der Ausführungsumgebung ab:

|                      | Server (Node, Bun, Edge, Serverkomponenten) | Browser und React Native                                                     |
| -------------------- | ------------------------------------------- | ---------------------------------------------------------------------------- |
| Lesen                | Alle Tabellen                               | Tabellen mit `publicRead` sowie eigene Datensätze des angemeldeten Benutzers |
| Schreiben            | Alle Tabellen                               | Eigene Datensätze des angemeldeten Benutzers in Tabellen mit `owner`         |
| Varianten-Methoden   | Ja                                          | Nein, Fehler `SERVER_ONLY`                                                   |
| `functions.<name>()` | Führt den Handler aus                       | Ruft deinen Endpoint auf                                                     |

Andere Schreibvorgänge aus dem Browser schlagen vor jeder Anfrage mit `SERVER_ONLY` fehl. Beim serverseitigen Rendering liest du private Tabellen in einem Loader, einer Serverkomponente oder API-Route und übergibst die Daten als Props.

Optionen von `createDB`:

| Option                     | Wirkung                                                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `variant`                  | Standardvariante für jeden Lesevorgang (siehe [Datensatzvarianten](#datensatzvarianten))                            |
| `schemas`                  | Deine zod-Schemas: Schreibvorgänge auf dem Server werden zuerst lokal validiert, inklusive `refine` und `transform` |
| `auth`                     | Angemeldeter Benutzer aus `createEndUserAuth()` (siehe [Benutzereigene Datensätze](#benutzereigene-datensatze))     |
| `backendURL`               | Backend-URL, standardmäßig `studio.backendURL`                                                                      |
| `clientId`, `clientSecret` | Zugriffsschlüssel, standardmäßig `auth.clientId` und `INTLAYER_CLIENT_SECRET`                                       |

## Benutzereigene Datensätze

Wenn jeder Datensatz einem Benutzer gehört (Restaurantseite, Profil, Anzeige), können Benutzer ihre eigenen Datensätze über deine Website und React-Native-App ohne eigene API erstellen, bearbeiten und löschen.

Intlayer meldet Benutzer nicht selbst an. Es prüft das Token deines Authentifizierungsproviders: Jeder Provider ist geeignet, der JWTs mit `RS256`, `ES256` oder `EdDSA` signiert und seine öffentlichen Schlüssel veröffentlicht (Better Auth mit dem `jwt`-Plugin, Clerk, Firebase Auth, Supabase Auth, Auth0…). Das `sub` des Tokens ist die Benutzer-ID.

<Steps>
<Step number={1} title="Authentifizierungsprovider verbinden">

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

`issuer` und `audience` müssen exakt mit den Tokens übereinstimmen. `jwt` akzeptiert auch ein Array, um von einem Provider zu einem anderen zu wechseln.

</Step>
<Step number={2} title="Eigentümer jedes Datensatzes deklarieren">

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

- `field` ist ein indiziertes `z.string()`-Feld mit der Benutzer-ID.
- `writableFields` listet die Felder auf, die Benutzer schreiben dürfen. Die anderen (`ownerId`, `status`) werden nur vom Server geschrieben, etwa durch eine `mutation`, die ein Restaurant nach der Moderation veröffentlicht.

</Step>
<Step number={3} title="Token des Benutzers an den Client übergeben">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

Der Client behält das Token bis zu dessen Ablauf. Auf dem Server wird `auth` ignoriert: Der Zugriffsschlüssel besitzt bereits alle Rechte.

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

- `ownerId` wird beim Einfügen aus dem Token gesetzt und ändert sich nie.
- Der Datensatz eines anderen Benutzers antwortet unabhängig von der Operation mit `RECORD_NOT_FOUND`.
- Ein Feld außerhalb von `writableFields` schlägt mit `PERMISSION_DENIED` fehl.
- Bei öffentlichen Lesevorgängen dürfen `where` und `orderBy` nur öffentliche Felder verwenden.
- Wenn dein Auth-Anbieter ausfällt, bleiben ausgestellte Tokens bis zum Ablauf gültig, höchstens 24 Stunden.

## Mehrsprachige Felder und Auto Fill

Standardmäßig haben Felder einen gemeinsamen Wert für alle Locales. Umhülle ein Feld mit `translatable()`, um einen Wert pro Locale zu speichern und Auto Fill die Übersetzung zu überlassen. Slugs, Preise und Daten werden nicht an die KI gesendet und verbrauchen keine KI-Credits.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Option von `translatable()`                    | Wirkung                                                           |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| `format`: `'text'`, `'markdown'` oder `'html'` | Im Studio verwendeter Editor und Anweisung an die KI              |
| `autoFill: false`                              | Ein Wert pro Locale, nur manuell geschrieben (lokalisierte Slugs) |

Mit `locale` ist ein übersetzbares Feld ein `string`. Ohne diese Angabe ist es ein Objekt mit einem Wert pro Locale:

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- Ein mit `locale` geschriebener String ist der Quellwert. Ist `autoFill` für die Tabelle aktiviert, werden die anderen Locales wenige Sekunden später übersetzt.
- Ein in einer anderen Locale geschriebener Wert ist eine manuelle Übersetzung: Auto Fill überschreibt sie nie, es sei denn, die Tabelle setzt `overwriteManual: true`.
- Ändert sich die Quelle, erstellt Auto Fill seine Übersetzungen erneut und manuelle Übersetzungen werden als `stale` markiert.
- Ein Lesevorgang mit `locale` fällt zunächst auf `fallbackLocale`, dann auf die Standard-Locale und schließlich auf die Quell-Locale zurück.

Mit `withTranslationStatus: true` erhältst du den Status jedes übersetzbaren Felds in `_translation`: `source`, `manual`, `auto`, `pending`, `stale` (Quelle wurde inzwischen geändert), `failed` oder `missing`.

## Beziehungen

`id('table')` deklariert eine Referenz auf einen Datensatz einer anderen oder derselben Tabelle. Jeder Schreibvorgang prüft, ob der referenzierte Datensatz existiert.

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

`onDelete` gilt, wenn der referenzierte Datensatz gelöscht wird:

| `onDelete`             | Wirkung                                                         |
| ---------------------- | --------------------------------------------------------------- |
| `'restrict'`, Standard | Das Löschen schlägt fehl, solange ein Datensatz darauf verweist |
| `'cascade'`            | Die verweisenden Datensätze werden ebenfalls gelöscht           |
| `'unlink'`             | Das optionale Feld oder die ID im Array wird entfernt           |

`include` lädt die Beziehungen in derselben Anfrage, Locale und Variante:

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

- Eine inverse Beziehung gibt bei `get` eine Seite `{ items, cursor }` zurück; `{ count: true }` liefert bei `list` die Anzahl.
- Bis zu 5 Beziehungen pro Anfrage, 2 Ebenen tief.
- Im Browser muss auch eine eingebundene Tabelle lesbar sein (`publicRead` oder `owner`).

## Datensatzvarianten

Ein Datensatz kann Varianten haben, die einzelne Felder überschreiben, ähnlich wie [Dictionary-Varianten](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dynamic_dictionaries/variants.md). Der wichtigste Anwendungsfall ist ein A/B-Test für Titel oder Beschreibung.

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

- Eine Variante speichert nur die Felder, die sie überschreibt. Die übrigen stammen aus dem Basisdatensatz.
- Fehlt die angeforderte Variante, wird der Basisdatensatz verwendet.
- `variant` akzeptiert auch ein Objekt (`{ tenant: 'school1' }`) oder eine Präferenzkette (`['black_friday', 'short_title']`). Um Objektvarianten zu schreiben, setze `variants: { objects: true }`.
- `createDB({ variant: { blogPost: 'short_title' } })` setzt eine Standardvariante für jeden Lesevorgang.

Um einen Test zu beenden, behalte den Gewinner mit `promoteVariant(postId, 'short_title')` oder entferne ihn mit `deleteVariant`.

## Query- und Mutation-Funktionen

`query` und `mutation` kapseln Serverlogik mit durch zod validierten Argumenten. Deklariere sie in einem Modul und gib es in der Konfiguration an:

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

Du rufst sie überall gleich auf: Serverkomponenten, API-Routen, Client-Komponenten, React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- Auf dem Server läuft der Handler im Prozess. Im Browser und in React Native ist der Aufruf ein `POST` an deine App: Die Handler, ihre zod-Schemas und ihre Imports gelangen nie in das Client-Bundle.
- `intlayer build` typisiert `functions` anhand deines Moduls.
- Der Handler erhält `{ db, locale, request }`. Übergib auf dem Server `request` in den Aufrufoptionen, um deine eigene Sitzung zu prüfen.
- Ein `query`-Handler erhält einen Client ohne Schreibzugriff. Verwende `db.batch` für atomare Schreibvorgänge.

Stelle für die Aufrufe aus dem Browser einen Endpoint bereit:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- Jeder kann diese Funktionen aufrufen: Prüfe die Sitzung im Handler.
- In React Native gibt es keinen Seiten-Origin. Lege den Endpoint einmal fest: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- Auf dem Server gibt ein Aufruf den Wert des Handlers unverändert zurück. Vom Browser aus läuft er über JSON: Ein `Date` kommt als String an.
- Wird `src/db/functions.ts` selbst aus Client-Code importiert, schlägt das mit `SERVER_ONLY` fehl. So gelangt kein Handler unbemerkt in den Client.

## Schemaänderungen und Migrationen

`intlayer config push` vergleicht jede Tabelle mit ihrer übertragenen Version:

- Neue Tabellen, neue optionale Felder, Felder mit `default` und gelockerte Einschränkungen werden direkt übernommen.
- Ein Feld, das `translatable` wird, behält seinen Wert als Wert der Standard-Locale.
- Entfernte Tabellen werden archiviert, nie gelöscht.
- Andere Änderungen (ein neues Pflichtfeld, ein geänderter Typ) werden nur angewendet, wenn alle Datensätze weiterhin gültig sind. Andernfalls wird eine Migration verlangt.

Migrationen sind Dateien in `db/migrations`, die zusammen mit deinem Code versioniert werden:

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

Schritte: `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`. Wenn die Änderung eigenen Code benötigt, schreibe statt `steps` eine Funktion `up: (record) => newRecord`.

## FAQ

<FAQ>

<Question title="Wo werden die Tabellen gespeichert? Kann ich meine eigene Datenbank verwenden?">

Das Intlayer-Backend speichert sie in der Intlayer-Cloud oder auf deinem eigenen Server, wenn du [Intlayer selbst hostest](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/self_hosting.md). Die Anbindung einer eigenen SQL-Datenbank (PostgreSQL, MySQL, SQLite) ist geplant.

</Question>
<Question title="Was kostet die Übersetzung?">

Auto Fill nutzt die KI-Credits deines Tarifs. Nur Felder innerhalb von `translatable()` werden an die KI gesendet: Slugs, Preise und Daten kosten nichts. Um Kosten zu senken, begrenze die Ziel-Locales mit `autoFill: { locales }` oder setze `autoFill: false` für manuell übersetzte Felder. Eine selbst gehostete Instanz verwendet deinen eigenen KI-Schlüssel.

</Question>
<Question title="Wie viele Daten kann ich speichern?">

Das Kontingent hängt vom Tarif ab und wird von allen Projekten und Umgebungen deiner Organisation geteilt: 100 MB im kostenlosen Tarif, 500 MB bei Premium und unbegrenzt bei Enterprise sowie selbst gehosteten Instanzen. Ein Artikel mit 10 KB in 5 Sprachen benötigt ungefähr 50 KB; 100 MB reichen somit für etwa 2.000 Artikel.

</Question>
<Question title="Meldet Intlayer meine Benutzer an?">

Nein. Dein Authentifizierungsprovider meldet die Benutzer an und Intlayer prüft die ausgestellten Tokens. Siehe [Benutzereigene Datensätze](#benutzereigene-datensatze).

</Question>
<Question title="Können mehrere Benutzer denselben Datensatz bearbeiten?">

Nicht im Browser: Ein Datensatz hat einen Eigentümer. Für gemeinsame Bearbeitung, Kontingente oder andere Regeln schreibe eine `mutation` und rufe sie vom Server auf, wo der Zugriffsschlüssel alle Datensätze schreiben kann.

</Question>
<Question title="Wie prüfe ich Veröffentlichungen vor der Freigabe?">

Lass ein `status`-Feld aus `writableFields` heraus und filtere `publicRead` danach, wie im [Restaurantbeispiel](#benutzereigene-datensatze). Neue Datensätze bleiben für Besucher verborgen, bis der Server `status: 'published'` setzt.

</Question>
<Question title="Kann ich nach Feldern einer verknüpften Tabelle filtern?">

Nein. Führe zwei Lesevorgänge aus: Hole zuerst die IDs aus der verknüpften Tabelle und filtere anschließend mit `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Werden Echtzeitaktualisierungen, Volltextsuche und Aggregationen unterstützt?">

Nein. `contains` findet einen Teilstring ohne Beachtung der Groß- und Kleinschreibung und `{ count: true }` zählt die Datensätze einer inversen Beziehung.

</Question>
<Question title="Welche Anfragegrenzen gelten?">

- 100 Datensätze pro Seite, standardmäßig 20.
- 500 Operationen pro Batch.
- 5 Beziehungen pro Anfrage, 2 Ebenen tief.

</Question>
<Question title="Vergrößert @intlayer/db mein Browser-Bundle?">

Kaum: Der Browser-Client wiegt gzip-komprimiert weniger als 3 KB. Mit `createEndUserAuth` wird der Code für Schreibvorgänge erst beim ersten Schreiben heruntergeladen.

</Question>

</FAQ>
