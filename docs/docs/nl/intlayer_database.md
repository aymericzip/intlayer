---
createdAt: 2026-12-13
updatedAt: 2026-12-20
priority: 8
title: "Intlayer Database: meertalige tabellen met AI-vertaling"
description: "Sla producten, artikelen en gebruikerscontent op in getypeerde tabellen die je met Zod definieert. Auto Fill vertaalt meertalige velden. Gebruikers kunnen hun eigen records bewerken in de browser of een React Native-app."
keywords:
  - Database
  - Meertalige database
  - Vertaalbare velden
  - Auto Fill
  - Records van gebruikers
  - A/B-tests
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
    changes: "Eerste versie"
author: aymericzip
---

# Intlayer Database

Intlayer Database bewaart de gegevens van je app (producten, artikelen en restaurantpagina's) in getypeerde tabellen. [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md) vertaalt de meertalige velden. Je definieert de tabellen met Zod in `intlayer.config.ts`, leest en schrijft gegevens met de client `@intlayer/db` en bewerkt ze in het [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md).

> Intlayer Database is beschikbaar als preview. Het pakket `@intlayer/db` staat nog niet op npm en de API kan nog veranderen.

## Inhoudsopgave

<TOC />

## Waarom Intlayer Database gebruiken?

<AccordionGroup>
<Accordion header="Je content en gegevens op één plek">

Je legt de teksten van je interface in de code vast in [woordenboeken](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md). Gegevens zoals producten, artikelen en berichten van gebruikers veranderen dagelijks en horen niet thuis in de code. Meestal gebruik je daarvoor een tweede Studio of een eigen database met een apart vertaalproces.

Met Intlayer Database staat alles in hetzelfde project. Je gebruikt dezelfde locales, hetzelfde Studio, dezelfde Auto Fill en dezelfde toegangssleutel.

</Accordion>
<Accordion header="Automatische vertaling">

Schrijf een record in één taal. Een paar seconden later vertaalt Auto Fill de meertalige velden naar de andere locales van je project. Je hoeft zelf geen vertaal-API aan te roepen. Handmatige vertalingen blijven behouden. Als de brontekst verandert, vertaalt Auto Fill die opnieuw.

</Accordion>
<Accordion header="Voorbeelden">

- Een verkoper schrijft de productbeschrijving in het Frans. Klanten lezen die in het Engels, Spaans of Duits.
- Op een forum zoals Reddit ziet iedere bezoeker berichten en reacties in de eigen taal.
- Redacteuren schrijven artikelen en landingspagina's in één taal en publiceren ze in alle locales.
- Gebruikers kunnen via je website of React Native-app restaurantprofielen, huuradvertenties of vacatures plaatsen (zie [Eigen records van gebruikers](#eigen-records-van-gebruikers)).

</Accordion>
</AccordionGroup>

## Woordenboek of tabel?

| Gebruik                                                                                                     | Voor                                                                                                          |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Een [woordenboek](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md) | Interfaceteksten die je naast je componenten definieert                                                       |
| Een tabel                                                                                                   | Gegevens die je in grote aantallen aanmaakt, opvraagt en bewerkt, zoals producten, artikelen en beoordelingen |

Elk record heeft een ID. Met `list` kun je filteren, sorteren en de resultaten in pagina's verdelen. Je leest tabellen met `db.<table>` in plaats van `useIntlayer`.

## Configuratie

<Steps>
<Step number={1} title="Installeer het pakket">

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
<Step number={2} title="Definieer je tabellen">

Leg de structuur vast in `schemas`. Geef in `database.tables` aan welke schema's een tabel worden en welke opties voor elke tabel gelden.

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
<Step number={3} title="Stel je toegangssleutel in">

Maak een toegangssleutel aan in het [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) en voeg deze toe aan je `.env`.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

De geheime sleutel blijft op de server. De browser ontvangt alleen de openbare `clientId`.

</Step>
<Step number={4} title="Stuur de tabellen naar het Studio">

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

Voeg `--dry-run` toe om wijzigingen te bekijken zonder ze toe te passen. Elke Studio-omgeving heeft eigen tabellen en gegevens.

</Step>
<Step number={5} title="Maak de client aan">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Importeer dit bestand op de server, in de browser en in React Native. Het type van `db.<table>` volgt uit je configuratie.

</Step>
</Steps>

## Tabellen definiëren

- De tabelnaam is de sleutel in `schemas`. Begin met een letter, gevolgd door maximaal 63 letters, cijfers of underscores (`_`).
- De basis van een tabelschema is een `z.object`. Veldnamen mogen niet beginnen met `_` en mogen geen `.` of `$` bevatten.
- Je kunt `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, een genest `object`, `optional`, `nullable` en `default` gebruiken, plus `id()` en `translatable()`.
- Alleen de client controleert `refine` en `transform`. De backend doet dat niet.
- Voeg `.describe('…')` toe aan een schema of veld om de AI context te geven bij het vertalen.

Tabelopties in `database.tables`

| Optie        | Standaard | Effect                                                                                                                                                                         |
| ------------ | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `indexes`    | geen      | Bijvoorbeeld `['price']` of `{ fields: ['slug'], unique: true }`. Een unieke index op een vertaalbaar veld geldt per locale.                                                   |
| `autoFill`   | `false`   | Vertaalt de meertalige velden na elke schrijfactie. Accepteert `{ locales, mode, overwriteManual }`, waarbij `mode` de waarde `'complete'` of `'review'` heeft.                |
| `publicRead` | `false`   | Met `true` mag de browser de tabel lezen. Met `{ where, fields }` beperk je de zichtbare records en velden. Zie [Eigen records van gebruikers](#eigen-records-van-gebruikers). |
| `owner`      | geen      | Hiermee kunnen gebruikers hun eigen records in de browser bewerken. Zie [Eigen records van gebruikers](#eigen-records-van-gebruikers).                                         |
| `relations`  | geen      | Benoemde relaties die je met `include` kunt laden. Zie [Relaties](#relaties).                                                                                                  |
| `variants`   | `false`   | Staat [varianten van records](#varianten-van-records) toe.                                                                                                                     |

## Records lezen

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

- `select` geeft alleen de opgegeven velden terug. Het resultaattype past zich aan je selectie aan.
- `limit` is standaard 20 en maximaal 100. Op de laatste pagina is `cursor` gelijk aan `null`.
- Elk record bevat `_id`, `_createdAt` en `_updatedAt`.

Je kunt filteren met `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (hoofdletterongevoelig), `has` (controleert of een array de waarde bevat), `and` en `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

Gebruik `normalizeId` om een string uit een onbetrouwbare bron, zoals een URL-parameter, om te zetten in een ID. Met `TableRecord` geef je een record in je componenten een type.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Records schrijven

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

- `insertMany` voegt meerdere records in één verzoek toe.
- `update` geeft het bijgewerkte record terug. Geef `expectedUpdatedAt` mee om de update te weigeren als iemand het record intussen heeft gewijzigd.

`db.batch` voert maximaal 500 schrijfacties uit in één transactie. Latere bewerkingen in dezelfde batch kunnen de `id` van een nieuw ingevoegd record gebruiken.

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

## Server en browser

`createDB()` heeft overal dezelfde API. Welke bewerkingen beschikbaar zijn, hangt af van waar de code draait.

| Bewerking                      | Server (Node, Bun, edge, servercomponenten) | Browser en React Native                                                  |
| ------------------------------ | ------------------------------------------- | ------------------------------------------------------------------------ |
| Lezen                          | Alle tabellen                               | Tabellen met `publicRead` en de eigen records van de ingelogde gebruiker |
| Schrijven                      | Alle tabellen                               | De eigen records van de ingelogde gebruiker in tabellen met `owner`      |
| Varianten, `query`, `mutation` | Ja                                          | Nee, deze mislukken met `SERVER_ONLY`                                    |

Andere schrijfacties vanuit de browser mislukken met `SERVER_ONLY` voordat er een verzoek wordt verstuurd. Bij server-side rendering lees je privétabellen in een loader, servercomponent of API-route en geef je de gegevens door als props.

Opties van `createDB`

| Optie                      | Effect                                                                                                               |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `variant`                  | Standaardvariant voor elke leesactie (zie [Varianten van records](#varianten-van-records))                           |
| `schemas`                  | Je Zod-schema's voor lokale validatie vóór het schrijven, inclusief `refine` en `transform`                          |
| `auth`                     | De ingelogde gebruiker uit `createEndUserAuth()` (zie [Eigen records van gebruikers](#eigen-records-van-gebruikers)) |
| `backendURL`               | URL van de backend, standaard `studio.backendURL`                                                                    |
| `clientId`, `clientSecret` | Toegangssleutel, standaard `auth.clientId` en `INTLAYER_CLIENT_SECRET`                                               |

## Eigen records van gebruikers

Als elk record één eigenaar heeft, zoals bij een restaurantpagina, profiel of advertentie, kunnen gebruikers hun eigen records via je website en React Native-app aanmaken, bewerken en verwijderen. Je hoeft daar geen eigen API voor te bouwen.

Je authenticatieprovider logt gebruikers in. Intlayer controleert het token dat de provider uitgeeft. Je kunt elke provider gebruiken die JWT's ondertekent met `RS256`, `ES256` of `EdDSA` en zijn openbare sleutels publiceert, zoals Better Auth met de `jwt`-plugin, Clerk, Firebase Auth, Supabase Auth of Auth0. Het veld `sub` van het token bevat de gebruikers-ID.

<Steps>
<Step number={1} title="Koppel je authenticatieprovider">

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

`issuer` en `audience` moeten precies overeenkomen met de waarden in de tokens. Bij een overstap naar een andere provider kun je ook een array doorgeven aan `jwt`.

</Step>
<Step number={2} title="Geef aan wie de eigenaar van elk record is">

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

- `field` verwijst naar een geïndexeerd `z.string()`-veld met de gebruikers-ID.
- `writableFields` bepaalt welke velden gebruikers mogen schrijven. Alleen je server mag de andere velden (`ownerId` en `status`) schrijven, bijvoorbeeld via een `mutation` die een restaurantpagina na goedkeuring publiceert.

</Step>
<Step number={3} title="Geef het token van de gebruiker door aan de client">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

De client bewaart het token totdat het verloopt. De server negeert `auth` omdat de toegangssleutel al alle rechten heeft.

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

- Bij het invoegen wordt `ownerId` uit het token overgenomen. Deze waarde verandert nooit.
- Elke bewerking op een record van een andere gebruiker geeft `RECORD_NOT_FOUND` terug.
- Schrijven naar een veld buiten `writableFields` mislukt met `PERMISSION_DENIED`.
- Bij openbare leesacties mogen `where` en `orderBy` alleen openbare velden gebruiken.
- Als je authenticatieprovider uitvalt, blijven uitgegeven tokens werken totdat ze verlopen.

## Meertalige velden en Auto Fill

Standaard delen alle locales dezelfde veldwaarde. Zet een veld in `translatable()` om per locale een waarde op te slaan en Auto Fill het veld te laten vertalen. Slugs, prijzen en datums worden niet naar de AI gestuurd en kosten geen AI-credits.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Optie van `translatable()`                      | Effect                                                                                 |
| ----------------------------------------------- | -------------------------------------------------------------------------------------- |
| `format` met `'text'`, `'markdown'` of `'html'` | Bepaalt de editor in het Studio en de instructie voor de AI                            |
| `autoFill: false`                               | Eén waarde per locale, uitsluitend met de hand ingevuld (bijvoorbeeld vertaalde slugs) |

Met `locale` is een vertaalbaar veld een `string`. Zonder die optie is het een object met een waarde voor elke locale.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- Een string die je met `locale` schrijft, is de bronwaarde. Als `autoFill` voor de tabel is ingeschakeld, volgen de vertalingen voor de andere locales enkele seconden later.
- Schrijf je een waarde in een andere locale, dan geldt die als handmatige vertaling. Auto Fill overschrijft die alleen als de tabel `overwriteManual: true` gebruikt.
- Als de bron verandert, maakt Auto Fill de automatische vertalingen opnieuw. Handmatige vertalingen krijgen de status `stale`.
- Als er bij het lezen met `locale` geen waarde beschikbaar is, probeert de client achtereenvolgens `fallbackLocale`, de standaardlocale en de bronlocale.

Geef `withTranslationStatus: true` mee om in `_translation` de status van elk vertaalbaar veld op te vragen. Mogelijke waarden zijn `source`, `manual`, `auto`, `pending`, `stale` (de bron is intussen gewijzigd), `failed` en `missing`.

## Relaties

Met `id('table')` verwijs je naar een record in een andere tabel of in dezelfde tabel. Bij elke schrijfactie wordt gecontroleerd of het doelrecord bestaat.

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
  }),
},
database: {
  tables: {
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

`onDelete` bepaalt wat er gebeurt als je het doelrecord verwijdert.

| `onDelete`               | Effect                                                                  |
| ------------------------ | ----------------------------------------------------------------------- |
| `'restrict'` (standaard) | Verwijderen mislukt zolang een record naar het doelrecord verwijst      |
| `'cascade'`              | Ook de records die naar het doelrecord verwijzen, worden verwijderd     |
| `'unlink'`               | Het optionele veld wordt verwijderd of de ID wordt uit de array gehaald |

Met `include` laad je de relaties in hetzelfde verzoek, met dezelfde locale en variant.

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

- Bij een omgekeerde relatie geeft `get` een pagina `{ items, cursor }` terug. Met `{ count: true }` vraag je bij `list` het aantal op.
- Per verzoek kun je maximaal 5 relaties laden, tot 2 niveaus diep.
- In de browser moet je de gekoppelde tabel ook mogen lezen (`publicRead` of `owner`).

## Varianten van records

Een record kan net als een [woordenboek](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dynamic_dictionaries/variants.md) varianten hebben die bepaalde velden overschrijven. Meestal gebruik je dit voor een A/B-test van een titel of beschrijving.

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

- Een variant bewaart alleen de velden die hij overschrijft. De overige velden komen uit het basisrecord.
- Als de gevraagde variant ontbreekt, krijg je het basisrecord terug.
- `variant` accepteert ook een object (`{ tenant: 'school1' }`) of een lijst in volgorde van voorkeur (`['black_friday', 'short_title']`).
- Met `createDB({ variant: { blogPost: 'short_title' } })` stel je een standaardvariant voor alle leesacties in.

Sluit een test af door de winnende variant te behouden met `promoteVariant(postId, 'short_title')` of de variant te verwijderen met `deleteVariant`.

## Functies voor query's en mutaties

Met `query` en `mutation` verpak je serverlogica in functies waarvan Zod de argumenten valideert.

```ts fileName="db/blog/mutations.ts"
import { mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db }, { postId, body }) =>
    db.comment.insert({ postId, body }),
});

// On the server: an API route, a loader, a server action
await addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- De handler ontvangt `{ db, locale, request }`. Geef `request` mee in de aanroepopties om je eigen sessie te controleren.
- Een `query`-handler ontvangt een client met alleen leesrechten.
- Gebruik `db.batch` voor atomaire schrijfacties.
- Importeer deze bestanden alleen vanuit servercode. Als een bestand een `query` of `mutation` definieert, geeft de browser bij het laden meteen de fout `SERVER_ONLY`. Zo komt er geen handler ongemerkt bij de client terecht.

## Schemawijzigingen en migraties

`intlayer config push` vergelijkt elke tabel met de laatst verzonden versie.

- Nieuwe tabellen, nieuwe optionele velden, velden met een `default` en soepelere beperkingen worden direct toegepast.
- Als een veld `translatable` wordt, blijft de bestaande waarde behouden voor de standaardlocale.
- Verwijderde tabellen worden gearchiveerd en nooit gewist.
- Andere wijzigingen, zoals een nieuw verplicht veld of een ander type, worden alleen toegepast als alle records geldig blijven. Anders vraagt het commando om een migratie.

Migraties zijn bestanden in `db/migrations` die je samen met je code in versiebeheer opneemt.

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

Je kunt kiezen uit `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` en `drop`. Schrijf voor wijzigingen die eigen code vereisen een functie `up: (record) => newRecord` in plaats van `steps`.

## Veelgestelde vragen

<FAQ>

<Question title="Waar worden de tabellen opgeslagen? Kan ik mijn eigen database gebruiken?">

De backend van Intlayer bewaart de tabellen in de cloud van Intlayer of op je eigen server als je [Intlayer zelf host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md). Ondersteuning voor het koppelen van je eigen SQL-database (PostgreSQL, MySQL of SQLite) staat op de planning.

</Question>
<Question title="Wat kost het vertalen?">

Auto Fill gebruikt de AI-credits van je abonnement. Alleen velden in `translatable()` gaan naar de AI. Slugs, prijzen en datums kosten niets. Beperk de doellocales met `autoFill: { locales }` of stel `autoFill: false` in voor velden die je zelf vertaalt om kosten te besparen. Als je Intlayer zelf host, gebruik je je eigen AI-sleutel.

</Question>
<Question title="Hoeveel gegevens kan ik opslaan?">

Alle projecten en omgevingen van je organisatie delen de opslagruimte van je abonnement. Je krijgt 100 MB met het gratis abonnement en 500 MB met Premium. Met Enterprise of eigen hosting is de opslag onbeperkt. Een artikel van 10 KB in 5 talen neemt ongeveer 50 KB in beslag. Op 100 MB passen dus zo'n 2.000 artikelen.

</Question>
<Question title="Logt Intlayer mijn gebruikers in?">

Nee. Je authenticatieprovider logt gebruikers in en Intlayer controleert de uitgegeven tokens. Zie [Eigen records van gebruikers](#eigen-records-van-gebruikers).

</Question>
<Question title="Kunnen meerdere gebruikers hetzelfde record bewerken?">

Niet in de browser. Elk record heeft één eigenaar. Voor gedeelde bewerking, quota of andere regels schrijf je een `mutation` die je op de server aanroept. Daar mag de toegangssleutel naar elk record schrijven.

</Question>
<Question title="Hoe controleer ik bijdragen van gebruikers vóór publicatie?">

Houd het veld `status` buiten `writableFields` en filter `publicRead` op dat veld, zoals in het [restaurantvoorbeeld](#eigen-records-van-gebruikers). Nieuwe records blijven verborgen voor bezoekers totdat je server `status: 'published'` instelt.

</Question>
<Question title="Kan ik filteren op velden van een gekoppelde tabel?">

Nee. Lees eerst de ID's uit de gekoppelde tabel en filter daarna in een tweede leesactie met `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Is er ondersteuning voor realtime updates, zoeken in volledige tekst en aggregaties?">

Nee. `contains` zoekt naar een deel van een string zonder onderscheid tussen hoofdletters en kleine letters. Met `{ count: true }` tel je de records van een omgekeerde relatie.

</Question>
<Question title="Welke limieten gelden er voor verzoeken?">

- Maximaal 100 records per pagina, standaard 20.
- Maximaal 500 bewerkingen per batch.
- Maximaal 5 relaties per verzoek, tot 2 niveaus diep.

</Question>
<Question title="Maakt @intlayer/db mijn browserbundel groter?">

Nauwelijks. De browserclient is na gzip-compressie kleiner dan 3 KB. Met `createEndUserAuth` wordt de code voor schrijfacties pas bij de eerste schrijfactie gedownload.

</Question>

</FAQ>
