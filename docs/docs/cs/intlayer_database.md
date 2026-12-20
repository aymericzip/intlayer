---
createdAt: 2026-12-13
updatedAt: 2026-12-20
priority: 8
title: "Intlayer Database: vícejazyčné tabulky s překladem pomocí AI"
description: "Ukládejte produkty, články a uživatelský obsah do typovaných tabulek definovaných pomocí Zod. Auto Fill překládá vícejazyčná pole a uživatelé mohou upravovat vlastní záznamy v prohlížeči nebo v aplikaci React Native."
keywords:
  - Databáze
  - Vícejazyčná databáze
  - Překládaná pole
  - Auto Fill
  - Záznamy uživatelů
  - A/B testování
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
    changes: "První verze"
author: aymericzip
---

# Intlayer Database

Intlayer Database ukládá data aplikace (produkty, články, stránky restaurací) do typovaných tabulek. Vícejazyčná pole překládá [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md). Tabulky deklarujete pomocí Zod v souboru `intlayer.config.ts`, data čtete a zapisujete přes klienta `@intlayer/db` a upravujete je v [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md).

> Intlayer Database je k dispozici v předběžné verzi. Balíček `@intlayer/db` zatím nevyšel na npm a jeho API se ještě může změnit.

## Obsah

<TOC />

## Proč používat Intlayer Database?

<AccordionGroup>
<Accordion header="Obsah a data na jednom místě">

Texty rozhraní deklarujete v kódu jako [slovníky](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md). Produkty, články a příspěvky uživatelů se mění každý den, takže se do kódu nehodí. Obvykle je ukládáte do dalšího Studio nebo vlastní databáze se samostatným postupem překladu.

S Intlayer Database patří texty i data do jednoho projektu. Sdílejí jazykové varianty, Studio, Auto Fill i přístupový klíč.

</Accordion>
<Accordion header="Automatický překlad">

Vytvořte záznam v jednom jazyce. Za několik sekund Auto Fill přeloží jeho vícejazyčná pole do ostatních jazyků projektu. Nemusíte volat překladové API. Ruční překlady zůstanou zachovány a po změně zdroje se automatický překlad provede znovu.

</Accordion>
<Accordion header="Příklady použití">

- Prodejce napíše popis produktu francouzsky a zákazníci si ho přečtou anglicky, španělsky nebo německy.
- Na fóru jako Reddit se každý příspěvek i komentář zobrazí v jazyce návštěvníka.
- Redaktoři píší články a vstupní stránky v jednom jazyce a publikují je ve všech jazykových variantách.
- Uživatelé vytvářejí profily, stránky restaurací, nabídky pronájmu či pracovní inzeráty na webu nebo v aplikaci React Native (viz [Záznamy uživatelů](#zaznamy-uživatelů)).

</Accordion>
</AccordionGroup>

## Slovník, nebo tabulka?

| Co použít                                                                                           | Na jaká data                                                                                  |
| --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [Slovník](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md) | Texty rozhraní deklarované vedle komponent                                                    |
| Tabulka                                                                                             | Data, která hromadně vytváříte, vypisujete a upravujete, například produkty, články a recenze |

Každý záznam má ID. Metoda `list` podporuje filtrování, řazení a stránkování. Tabulky čtěte pomocí `db.<table>` místo `useIntlayer`.

## Nastavení

<Steps>
<Step number={1} title="Nainstalujte balíček">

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
<Step number={2} title="Deklarujte tabulky">

Datové struktury popište v `schemas`. V `database.tables` určete, která schémata se stanou tabulkami, a nastavte jejich volby.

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
<Step number={3} title="Nastavte přístupový klíč">

Vytvořte přístupový klíč v [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) a přidejte ho do souboru `.env`.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Tajný klíč zůstává na serveru. Prohlížeč dostane pouze veřejné `clientId`.

</Step>
<Step number={4} title="Odešlete tabulky">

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

Přidejte `--dry-run`, pokud si chcete změny prohlédnout bez jejich použití. Každé prostředí Studio má vlastní tabulky a data.

</Step>
<Step number={5} title="Vytvořte klienta">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Importujte tento soubor na serveru, v prohlížeči a v React Native. Typ `db.<table>` se odvozuje z konfigurace.

</Step>
</Steps>

## Deklarace tabulek

- Název tabulky je její klíč v `schemas`. Začíná písmenem, po němž může následovat až 63 dalších znaků (písmena, číslice nebo `_`).
- Kořenem schématu tabulky je `z.object`. Názvy polí nesmějí začínat znakem `_` ani obsahovat `.` nebo `$`.
- Podporované typy jsou `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, vnořený `object`, `optional`, `nullable`, `default` a také `id()` a `translatable()`.
- Operace `refine` a `transform` kontroluje jen klient. Backend je nekontroluje.
- Přidejte ke schématu nebo poli `.describe('…')`, aby AI získala kontext pro překlad.

Volby tabulky v `database.tables`

| Volba        | Výchozí hodnota | Účinek                                                                                                                                                   |
| ------------ | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | žádná           | `['price']` nebo `{ fields: ['slug'], unique: true }`. Unikátní index na překládaném poli platí pro každou jazykovou variantu zvlášť.                    |
| `autoFill`   | `false`         | Po každém zápisu přeloží vícejazyčná pole. Přijímá `{ locales, mode, overwriteManual }`, kde `mode` má hodnotu `'complete'` nebo `'review'`.             |
| `publicRead` | `false`         | Hodnota `true` umožní čtení tabulky z prohlížeče. Volba `{ where, fields }` omezí viditelné záznamy a pole. Viz [Záznamy uživatelů](#zaznamy-uživatelů). |
| `owner`      | žádná           | Umožní uživatelům upravovat vlastní záznamy v prohlížeči. Viz [Záznamy uživatelů](#zaznamy-uživatelů).                                                   |
| `relations`  | žádná           | Pojmenované vazby, které lze načíst pomocí `include`. Viz [Vazby](#vazby).                                                                               |
| `variants`   | `false`         | Povolí varianty záznamů. Viz [Varianty záznamů](#varianty-zaznamů).                                                                                      |

## Čtení záznamů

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

- `select` vrátí jen uvedená pole. Výsledný typ odpovídá výběru.
- Výchozí hodnota `limit` je 20, maximum je 100. Na poslední stránce má `cursor` hodnotu `null`.
- Každý záznam obsahuje `_id`, `_createdAt` a `_updatedAt`.

K filtrování slouží operátory `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (bez rozlišení velikosti písmen), `has` (pole obsahuje hodnotu), `and`, `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

Řetězec z nedůvěryhodného zdroje, například parametr URL, převedete na ID pomocí `normalizeId`. K určení typu záznamu v komponentách použijte `TableRecord`.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Zápis záznamů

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

- `insertMany` vloží několik záznamů jediným požadavkem.
- `update` vrátí aktualizovaný záznam. Předejte `expectedUpdatedAt`, pokud chcete aktualizaci zamítnout v případě, že záznam mezitím někdo změnil.

`db.batch` provede v jedné transakci až 500 zápisů. Hodnotu `id` získanou při vložení můžete použít v dalších operacích stejné dávky.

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

## Server a prohlížeč

`createDB()` má všude stejné API. Dostupné operace závisejí na prostředí, ve kterém běží.

|                               | Server (Node, Bun, edge, serverové komponenty) | Prohlížeč a React Native                                        |
| ----------------------------- | ---------------------------------------------- | --------------------------------------------------------------- |
| Čtení                         | Všechny tabulky                                | Tabulky s `publicRead` a vlastní záznamy přihlášeného uživatele |
| Zápis                         | Všechny tabulky                                | Vlastní záznamy přihlášeného uživatele v tabulkách s `owner`    |
| Varianty, `query`, `mutation` | Ano                                            | Ne, skončí chybou `SERVER_ONLY`                                 |

Ostatní zápisy z prohlížeče skončí chybou `SERVER_ONLY` ještě před odesláním požadavku. Při vykreslování na serveru čtěte neveřejné tabulky v loaderu, serverové komponentě nebo obsluze trasy API a data předejte jako props.

Volby `createDB`

| Volba                      | Účinek                                                                                    |
| -------------------------- | ----------------------------------------------------------------------------------------- |
| `variant`                  | Výchozí varianta pro každé čtení (viz [Varianty záznamů](#varianty-zaznamů))              |
| `schemas`                  | Schémata Zod pro úvodní místní validaci zápisů včetně `refine` a `transform`              |
| `auth`                     | Přihlášený uživatel z `createEndUserAuth()` (viz [Záznamy uživatelů](#zaznamy-uživatelů)) |
| `backendURL`               | URL backendu, ve výchozím nastavení `studio.backendURL`                                   |
| `clientId`, `clientSecret` | Přístupový klíč, ve výchozím nastavení `auth.clientId` a `INTLAYER_CLIENT_SECRET`         |

## Záznamy uživatelů

Pokud má každý záznam (stránka restaurace, profil nebo inzerát) vlastníka, mohou uživatelé vytvářet, upravovat a mazat vlastní záznamy na webu i v aplikaci React Native. Nemusíte vytvářet vlastní API.

Přihlášení zajišťuje váš poskytovatel ověřování. Intlayer ověřuje vydaný token. Můžete použít kteréhokoli poskytovatele, který podepisuje JWT pomocí `RS256`, `ES256` nebo `EdDSA` a zveřejňuje veřejné klíče, například Better Auth s pluginem `jwt`, Clerk, Firebase Auth, Supabase Auth nebo Auth0. Pole `sub` tokenu obsahuje ID uživatele.

<Steps>
<Step number={1} title="Připojte poskytovatele ověřování">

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

Hodnoty `issuer` a `audience` se musí přesně shodovat s údaji v tokenech. Při přechodu mezi poskytovateli můžete do `jwt` předat i pole.

</Step>
<Step number={2} title="Určete vlastníka každého záznamu">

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

- `field` označuje indexované pole typu `z.string()` s ID uživatele.
- `writableFields` uvádí pole, do kterých smějí uživatelé zapisovat. Ostatní pole (`ownerId` a `status`) zapisuje jen server, například prostřednictvím funkce `mutation`, která po schválení zveřejní stránku restaurace.

</Step>
<Step number={3} title="Předejte token uživatele klientovi">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

Klient uchovává token do konce jeho platnosti. Server ignoruje `auth`, protože přístupový klíč už poskytuje všechna oprávnění.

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

- `ownerId` se při vložení nastaví podle tokenu a už se nikdy nezmění.
- Jakákoli operace nad cizím záznamem vrátí `RECORD_NOT_FOUND`.
- Zápis do pole mimo `writableFields` skončí chybou `PERMISSION_DENIED`.
- Při veřejném čtení smějí `where` a `orderBy` používat jen veřejná pole.
- Při výpadku poskytovatele ověřování vydané tokeny fungují až do konce své platnosti.

## Vícejazyčná pole a Auto Fill

Ve výchozím nastavení má pole jednu hodnotu společnou pro všechny jazyky. Obalte pole funkcí `translatable()`, pokud chcete pro každou jazykovou variantu ukládat zvláštní hodnotu a nechat ji přeložit pomocí Auto Fill. Slugy, ceny a data se AI neposílají a nespotřebovávají kredity na AI.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Volba `translatable()`                                   | Účinek                                                                                           |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `format` s hodnotou `'text'`, `'markdown'` nebo `'html'` | Určuje editor v Studio a pokyn pro AI                                                            |
| `autoFill: false`                                        | Jedna hodnota pro každou jazykovou variantu, zadávaná pouze ručně (například lokalizované slugy) |

Pokud zadáte `locale`, překládané pole má typ `string`. Jinak jde o objekt s hodnotou pro každou jazykovou variantu.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- Řetězec zapsaný s parametrem `locale` je zdrojová hodnota. Pokud má tabulka zapnuté `autoFill`, překlady do ostatních jazyků vzniknou za několik sekund.
- Hodnota zapsaná v jiné jazykové variantě je ruční překlad. Auto Fill ho přepíše, pouze pokud v tabulce nastavíte `overwriteManual: true`.
- Po změně zdroje Auto Fill znovu vytvoří své překlady a ruční překlady dostanou označení `stale`.
- Pokud při čtení s `locale` překlad chybí, klient zkusí postupně `fallbackLocale`, výchozí jazykovou variantu a nakonec zdrojovou variantu.

Předejte `withTranslationStatus: true`, abyste v `_translation` získali stav každého překládaného pole. Možné hodnoty jsou `source`, `manual`, `auto`, `pending`, `stale` (zdroj se mezitím změnil), `failed` nebo `missing`.

## Vazby

`id('table')` deklaruje odkaz na záznam v jiné nebo ve stejné tabulce. Při každém zápisu se ověřuje existence cílového záznamu.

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

Parametr `onDelete` určuje, co se stane při smazání cílového záznamu.

| `onDelete`                    | Účinek                                                   |
| ----------------------------- | -------------------------------------------------------- |
| `'restrict'`, výchozí hodnota | Smazání se nezdaří, dokud na záznam odkazuje jiný záznam |
| `'cascade'`                   | Smažou se i záznamy, které na něj odkazují               |
| `'unlink'`                    | Odstraní se nepovinné pole nebo ID z pole hodnot         |

`include` načte vazby ve stejném požadavku, pro stejný jazyk a stejnou variantu záznamu.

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

- U zpětné vazby dostanete stránku `{ items, cursor }` při volání `get` a nastavení `{ count: true }` vrátí počet záznamů při volání `list`.
- Jeden požadavek podporuje až 5 vazeb a 2 úrovně zanoření.
- V prohlížeči musí být i připojená tabulka dostupná pro čtení (`publicRead` nebo `owner`).

## Varianty záznamů

Podobně jako [varianty slovníků](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dynamic_dictionaries/variants.md) mohou varianty záznamů přepsat některá pole. Nejčastěji se používají k A/B testování titulku nebo popisu.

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

- Varianta ukládá pouze pole, která přepisuje. Ostatní pole přebírá ze základního záznamu.
- Pokud požadovaná varianta chybí, vrátí se základní záznam.
- `variant` přijímá i objekt (`{ tenant: 'school1' }`) nebo seznam v pořadí podle přednosti (`['black_friday', 'short_title']`).
- `createDB({ variant: { blogPost: 'short_title' } })` nastaví výchozí variantu pro každé čtení.

Test ukončíte tím, že vítěznou variantu ponecháte pomocí `promoteVariant(postId, 'short_title')` nebo ji odstraníte pomocí `deleteVariant`.

## Funkce query a mutation

`query` a `mutation` zapouzdřují serverovou logiku do funkcí, jejichž argumenty ověřuje Zod.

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

- Obslužná funkce dostane `{ db, locale, request }`. K ověření vlastní relace předejte `request` ve volbách volání.
- Obslužná funkce `query` dostane klienta bez možnosti zápisu.
- K atomickým zápisům použijte `db.batch`.
- Tyto soubory importujte jen v serverovém kódu. V prohlížeči definice `query` nebo `mutation` vyvolá chybu `SERVER_ONLY` hned při načtení souboru. Pokud se obslužná funkce omylem dostane do klientského kódu, okamžitě se to projeví.

## Změny schématu a migrace

`intlayer config push` porovná každou tabulku s dříve odeslanou verzí.

- Nové tabulky, nová nepovinná pole, pole s `default` a mírnější omezení se použijí přímo.
- Pokud se pole změní na `translatable`, jeho dosavadní hodnota se zachová pro výchozí jazykovou variantu.
- Tabulky odebrané z konfigurace se archivují a nikdy se nemažou.
- Ostatní změny (nové povinné pole, změna typu) se použijí, jen pokud všechny záznamy stále projdou kontrolou. Jinak si odeslání vyžádá migraci.

Migrace jsou soubory v adresáři `db/migrations`, které ukládáte do repozitáře spolu s kódem.

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

K dispozici jsou kroky `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`. Pokud změna vyžaduje vlastní kód, napište funkci `up: (record) => newRecord` místo `steps`.

## Časté dotazy

<FAQ>

<Question title="Kde jsou tabulky uložené? Mohu použít vlastní databázi?">

Backend Intlayer je ukládá do cloudu Intlayer nebo na váš server, pokud [hostujete Intlayer sami](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md). Možnost připojení vlastní SQL databáze (PostgreSQL, MySQL, SQLite) je v plánu.

</Question>
<Question title="Kolik stojí překlad?">

Auto Fill využívá kredity na AI z vašeho tarifu. AI dostává pouze pole obalená v `translatable()`, takže za slugy, ceny a data nic neplatíte. Náklady snížíte omezením cílových jazyků pomocí `autoFill: { locales }` nebo nastavením `autoFill: false` u ručně překládaných polí. Vlastní instance používá váš klíč k AI.

</Question>
<Question title="Kolik dat mohu uložit?">

Kvóta závisí na tarifu a sdílejí ji všechny projekty a prostředí organizace. Bezplatný tarif nabízí 100 MB, Premium 500 MB a Enterprise i vlastní instance mají neomezený prostor. Článek o velikosti 10 KB v 5 jazycích zabere asi 50 KB, takže do 100 MB se vejde zhruba 2 000 článků.

</Question>
<Question title="Přihlašuje Intlayer mé uživatele?">

Ne. Přihlášení zajišťuje váš poskytovatel ověřování a Intlayer kontroluje tokeny, které vydává. Viz [Záznamy uživatelů](#zaznamy-uživatelů).

</Question>
<Question title="Může stejný záznam upravovat více uživatelů?">

V prohlížeči ne, protože záznam má jednoho vlastníka. Pro sdílené úpravy, kvóty nebo jiná pravidla napište funkci `mutation` a volejte ji na serveru, kde přístupový klíč umožňuje zápis do všech záznamů.

</Question>
<Question title="Jak zkontroluji obsah uživatelů před zveřejněním?">

Vynechte pole `status` ze seznamu `writableFields` a filtrujte podle něj v `publicRead` jako v [příkladu s restauracemi](#zaznamy-uživatelů). Nové záznamy jsou návštěvníkům skryté, dokud server nenastaví `status: 'published'`.

</Question>
<Question title="Mohu filtrovat podle polí související tabulky?">

Ne. Proveďte dva dotazy. Nejdříve načtěte ID ze související tabulky a poté použijte filtr `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Jsou podporované aktualizace v reálném čase, fulltextové vyhledávání a agregace?">

Ne. `contains` vyhledá podřetězec bez rozlišení velikosti písmen a `{ count: true }` spočítá záznamy ve zpětné vazbě.

</Question>
<Question title="Jaká omezení platí pro požadavky?">

- Až 100 záznamů na stránku, ve výchozím nastavení 20.
- Až 500 operací v dávce.
- Až 5 vazeb na požadavek a 2 úrovně zanoření.

</Question>
<Question title="Zvětší @intlayer/db balíček pro prohlížeč?">

Jen nepatrně. Po kompresi pomocí gzip zabírá klient pro prohlížeč méně než 3 KB. Při použití `createEndUserAuth` se kód pro zápis stáhne až při prvním zápisu.

</Question>

</FAQ>
