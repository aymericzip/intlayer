---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database: wielojęzyczne tabele tłumaczone przez AI"
description: "Przechowuj produkty, artykuły i treści użytkowników w tabelach z typami zdefiniowanymi w Zod. Auto Fill tłumaczy pola wielojęzyczne, a użytkownicy mogą edytować własne rekordy w przeglądarce lub aplikacji React Native."
keywords:
  - Baza danych
  - Wielojęzyczna baza danych
  - Pola do tłumaczenia
  - Auto Fill
  - Rekordy użytkowników
  - Testy A/B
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
    changes: "Pierwsza wersja"
author: aymericzip
---

# Intlayer Database

Intlayer Database przechowuje dane aplikacji (produkty, artykuły, strony restauracji) w tabelach z określonymi typami. Pola wielojęzyczne tłumaczy [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/autoFill.md). Zdefiniuj tabele za pomocą Zod w pliku `intlayer.config.ts`, odczytuj i zapisuj dane przez klienta `@intlayer/db` i edytuj je w [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md).

> Intlayer Database jest dostępna w wersji wstępnej. Pakiet `@intlayer/db` opublikowano tylko jako wersję canary 10.0.0, a jego API może się zmienić.

## Spis treści

<TOC />

<StudioView page="database" />

## Dlaczego warto korzystać z Intlayer Database?

<AccordionGroup>
<Accordion header="Treści i dane w jednym miejscu">

Teksty interfejsu deklarujesz w kodzie jako [słowniki](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md). Produkty, artykuły i wpisy użytkowników zmieniają się codziennie, więc trudno je utrzymywać w kodzie. Zwykle trafiają do osobnego Studio lub własnej bazy danych z oddzielnym procesem tłumaczenia.

W Intlayer Database treści i dane są w jednym projekcie. Korzystają z tych samych ustawień regionalnych, Studio, Auto Fill i klucza dostępu.

</Accordion>
<Accordion header="Tłumaczenie automatyczne">

Zapisz rekord w jednym języku. Po kilku sekundach Auto Fill przetłumaczy pola wielojęzyczne na pozostałe języki projektu. Nie musisz wywoływać API tłumaczeń. Ręczne tłumaczenia pozostają bez zmian, a po zmianie tekstu źródłowego tłumaczenie automatyczne jest wykonywane ponownie.

</Accordion>
<Accordion header="Przykłady zastosowań">

- Sprzedawca pisze opis produktu po francusku, a klienci czytają go po angielsku, hiszpańsku lub niemiecku.
- Na forum takim jak Reddit każdy wpis i komentarz wyświetla się w języku odwiedzającego.
- Redaktorzy piszą artykuły i strony docelowe w jednym języku, a publikują je we wszystkich wersjach językowych.
- Użytkownicy tworzą profile, strony restauracji, ogłoszenia najmu i oferty pracy w witrynie lub aplikacji React Native (zobacz [Rekordy użytkowników](#rekordy-uzytkownikow)).

</Accordion>
</AccordionGroup>

## Słownik czy tabela?

| Co wybrać                                                                                           | Zastosowanie                                                                                      |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| [Słownik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md) | Teksty interfejsu deklarowane obok komponentów                                                    |
| Tabela                                                                                              | Dane tworzone, wyświetlane w formie listy i edytowane zbiorczo, np. produkty, artykuły i recenzje |

Każdy rekord ma identyfikator. Metoda `list` obsługuje filtrowanie, sortowanie i paginację. Do odczytu tabel używaj `db.<table>` zamiast `useIntlayer`.

## Konfiguracja

<Steps>
<Step number={1} title="Zainstaluj pakiet">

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
<Step number={2} title="Zadeklaruj tabele">

Opisz struktury danych w `schemas`. W `database.tables` wskaż schematy, które mają stać się tabelami, i podaj ich opcje.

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
<Step number={3} title="Ustaw klucz dostępu">

Utwórz klucz dostępu w [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) i dodaj go do pliku `.env`.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Sekret pozostaje na serwerze. Przeglądarka otrzymuje tylko publiczny `clientId`.

</Step>
<Step number={4} title="Wyślij tabele">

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

Dodaj `--dry-run`, aby obejrzeć zmiany bez ich wprowadzania. Każde środowisko Studio ma własne tabele i dane.

</Step>
<Step number={5} title="Utwórz klienta">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Zaimportuj ten plik na serwerze, w przeglądarce i w React Native. Typ `db.<table>` wynika z konfiguracji.

</Step>
</Steps>

## Deklarowanie tabel

- Nazwa tabeli jest jej kluczem w `schemas`. Zaczyna się literą, po której mogą wystąpić maksymalnie 63 kolejne znaki (litery, cyfry lub `_`).
- Głównym elementem schematu tabeli jest `z.object`. Nazwy pól nie mogą zaczynać się od `_` ani zawierać `.` lub `$`.
- Obsługiwane typy to `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, zagnieżdżony `object`, `optional`, `nullable`, `default`, a także `id()` i `translatable()`.
- Backend nie sprawdza `refine` ani `transform`. Robi to tylko klient serwerowy utworzony przez `createDB({ schemas })`.
- Dodaj `.describe('…')` do schematu lub pola, aby przekazać AI kontekst tłumaczenia.

Opcje tabeli w `database.tables`

| Opcja        | Domyślnie | Działanie                                                                                                                                                                   |
| ------------ | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | brak      | `['price']` lub `{ fields: ['slug'], unique: true }`. Unikalny indeks na polu do tłumaczenia obowiązuje osobno dla każdej wersji językowej.                                 |
| `autoFill`   | `false`   | Tłumaczy pola wielojęzyczne po każdym zapisie. Przyjmuje `{ locales, mode, overwriteManual }`, gdzie `mode` ma wartość `'complete'` lub `'review'`.                         |
| `publicRead` | `false`   | Wartość `true` pozwala odczytywać tabelę z przeglądarki. Opcja `{ where, fields }` ogranicza widoczne rekordy i pola. Zobacz [Rekordy użytkowników](#rekordy-uzytkownikow). |
| `owner`      | brak      | Pozwala użytkownikom edytować własne rekordy w przeglądarce. Zobacz [Rekordy użytkowników](#rekordy-uzytkownikow).                                                          |
| `relations`  | brak      | Nazwane relacje, które można wczytać przez `include`. Zobacz [Relacje](#relacje).                                                                                           |
| `variants`   | `false`   | Umożliwia tworzenie wariantów rekordów. Zobacz [Warianty rekordów](#warianty-rekordow).                                                                                     |

## Odczyt rekordów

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

- `select` zwraca tylko wymienione pola i odpowiednio dostosowuje typ wyniku.
- Domyślna wartość `limit` to 20, a maksymalna to 100. Na ostatniej stronie `cursor` ma wartość `null`.
- Każdy rekord zawiera `_id`, `_createdAt` i `_updatedAt`.

Do filtrowania służą operatory `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (bez rozróżniania wielkości liter), `has` (tablica zawiera daną wartość), `and`, `or`.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

Użyj `normalizeId`, aby przekształcić ciąg znaków z niezaufanego źródła, np. parametr URL, w identyfikator. Aby określić typ rekordu w komponentach, użyj `TableRecord`.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Zapis rekordów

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

- `insertMany` wstawia kilka rekordów w jednym żądaniu.
- `update` zwraca zaktualizowany rekord. Przekaż `expectedUpdatedAt`, aby odrzucić aktualizację, jeśli w międzyczasie ktoś zmienił rekord.

`db.batch` wykonuje do 500 operacji zapisu w jednej transakcji. Identyfikatora `id` uzyskanego przy wstawianiu można użyć w kolejnych operacjach tej samej partii.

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

## Serwer i przeglądarka

`createDB()` udostępnia wszędzie to samo API. Dostępne operacje zależą od środowiska wykonania.

|                      | Serwer (Node, Bun, edge, komponenty serwerowe) | Przeglądarka i React Native                                        |
| -------------------- | ---------------------------------------------- | ------------------------------------------------------------------ |
| Odczyt               | Wszystkie tabele                               | Tabele z `publicRead` oraz własne rekordy zalogowanego użytkownika |
| Zapis                | Wszystkie tabele                               | Własne rekordy zalogowanego użytkownika w tabelach z `owner`       |
| Metody wariantów     | Tak                                            | Nie, zwracają błąd `SERVER_ONLY`                                   |
| `functions.<name>()` | Uruchamia funkcję obsługi                      | Wywołuje Twój endpoint                                             |

Pozostałe operacje zapisu z przeglądarki kończą się błędem `SERVER_ONLY` jeszcze przed wysłaniem żądania. Podczas renderowania po stronie serwera odczytaj prywatne tabele w loaderze, komponencie serwerowym lub trasie API i przekaż dane jako propsy.

Opcje `createDB`

| Opcja                      | Działanie                                                                                            |
| -------------------------- | ---------------------------------------------------------------------------------------------------- |
| `variant`                  | Domyślny wariant dla każdego odczytu (zobacz [Warianty rekordów](#warianty-rekordow))                |
| `schemas`                  | Schematy Zod: zapisy na serwerze są najpierw walidowane lokalnie, w tym `refine` i `transform`       |
| `auth`                     | Zalogowany użytkownik z `createEndUserAuth()` (zobacz [Rekordy użytkowników](#rekordy-uzytkownikow)) |
| `backendURL`               | URL backendu, domyślnie `studio.backendURL`                                                          |
| `clientId`, `clientSecret` | Klucz dostępu, domyślnie `auth.clientId` i `INTLAYER_CLIENT_SECRET`                                  |

## Rekordy użytkowników

Jeśli każdy rekord (strona restauracji, profil, ogłoszenie) ma właściciela, użytkownicy mogą tworzyć, edytować i usuwać własne rekordy w witrynie oraz aplikacji React Native. Nie musisz tworzyć własnego API.

Za logowanie odpowiada Twój dostawca uwierzytelniania. Intlayer weryfikuje wystawiony przez niego token. Możesz użyć dowolnego dostawcy, który podpisuje tokeny JWT za pomocą `RS256`, `ES256` lub `EdDSA` i publikuje klucze publiczne, np. Better Auth z wtyczką `jwt`, Clerk, Firebase Auth, Supabase Auth lub Auth0. Pole `sub` tokenu zawiera identyfikator użytkownika.

<Steps>
<Step number={1} title="Podłącz dostawcę uwierzytelniania">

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

Wartości `issuer` i `audience` muszą dokładnie odpowiadać wartościom w tokenach. Aby ułatwić zmianę dostawcy, `jwt` przyjmuje też tablicę.

</Step>
<Step number={2} title="Określ właściciela każdego rekordu">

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

- `field` wskazuje na indeksowane pole `z.string()` zawierające identyfikator użytkownika.
- `writableFields` zawiera listę pól, które użytkownicy mogą zapisywać. Pozostałe pola (`ownerId` i `status`) zapisuje tylko serwer, np. przez funkcję `mutation`, która publikuje stronę restauracji po moderacji.

</Step>
<Step number={3} title="Przekaż token użytkownika do klienta">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

Klient przechowuje token do chwili jego wygaśnięcia. Serwer ignoruje `auth`, ponieważ klucz dostępu zapewnia już wszystkie uprawnienia.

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

- `ownerId` jest ustawiany na podstawie tokenu przy wstawianiu rekordu i nigdy się nie zmienia.
- Każda operacja na cudzym rekordzie zwraca `RECORD_NOT_FOUND`.
- Próba zapisu pola spoza `writableFields` kończy się błędem `PERMISSION_DENIED`.
- Przy odczycie publicznym w `where` i `orderBy` można używać wyłącznie pól publicznych.
- W razie awarii dostawcy uwierzytelniania wystawione tokeny działają do chwili wygaśnięcia, najdłużej przez 24 godziny.

## Pola wielojęzyczne i Auto Fill

Domyślnie pole ma jedną wartość wspólną dla wszystkich wersji językowych. Użyj `translatable()` wokół definicji pola, aby przechowywać osobną wartość dla każdego języka i włączyć tłumaczenie przez Auto Fill. Slugi, ceny i daty nie trafiają do AI i nie zużywają kredytów AI.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| Opcja `translatable()`                                  | Działanie                                                                          |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `format` o wartości `'text'`, `'markdown'` lub `'html'` | Określa edytor w Studio i instrukcję dla AI                                        |
| `autoFill: false`                                       | Jedna wartość na wersję językową, wpisywana tylko ręcznie (np. lokalizowane slugi) |

Jeśli podasz `locale`, pole do tłumaczenia ma typ `string`. W przeciwnym razie jest obiektem z wartością dla każdej wersji językowej.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- Tekst zapisany z parametrem `locale` staje się wartością źródłową. Jeśli tabela ma włączone `autoFill`, po kilku sekundach pojawiają się tłumaczenia na pozostałe języki.
- Wartość zapisana w innym języku jest tłumaczeniem ręcznym. Auto Fill nadpisze ją tylko wtedy, gdy w tabeli ustawisz `overwriteManual: true`.
- Po zmianie źródła Auto Fill ponownie wykonuje swoje tłumaczenia, a tłumaczenia ręczne otrzymują oznaczenie `stale`.
- Jeśli brakuje tłumaczenia przy odczycie z `locale`, klient sprawdza kolejno `fallbackLocale`, język domyślny i język źródłowy.

Przekaż `withTranslationStatus: true`, aby w `_translation` otrzymać status każdego pola do tłumaczenia. Możliwe wartości to `source`, `manual`, `auto`, `pending`, `stale` (źródło uległo zmianie), `failed` lub `missing`.

## Relacje

`id('table')` deklaruje odwołanie do rekordu w innej lub tej samej tabeli. Przy każdym zapisie system sprawdza, czy wskazany rekord istnieje.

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

Parametr `onDelete` określa, co się stanie w przypadku usunięcia wskazanego rekordu.

| `onDelete`              | Działanie                                                           |
| ----------------------- | ------------------------------------------------------------------- |
| `'restrict'`, domyślnie | Usunięcie jest niemożliwe, dopóki inny rekord się do niego odwołuje |
| `'cascade'`             | Rekordy, które się do niego odwołują, również są usuwane            |
| `'unlink'`              | Usuwane jest opcjonalne pole lub identyfikator z tablicy            |

`include` wczytuje relacje w tym samym żądaniu, w tym samym języku i wariancie.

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

- Dla relacji odwrotnej otrzymasz stronę `{ items, cursor }` przy wywołaniu `get`, a opcja `{ count: true }` zwróci liczbę rekordów przy wywołaniu `list`.
- Jedno żądanie obsługuje do 5 relacji i 2 poziomów zagnieżdżenia.
- W przeglądarce dołączona tabela również musi być dostępna do odczytu (`publicRead` lub `owner`).

## Warianty rekordów

Podobnie jak [warianty słowników](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dynamic_dictionaries/variants.md), warianty rekordów mogą nadpisywać wybrane pola. Najczęściej służą do testów A/B tytułu lub opisu.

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

- Wariant przechowuje tylko pola, które nadpisuje. Pozostałe pochodzą z rekordu bazowego.
- Jeśli żądany wariant nie istnieje, zwracany jest rekord bazowy.
- `variant` przyjmuje też obiekt (`{ tenant: 'school1' }`) lub listę preferencji (`['black_friday', 'short_title']`). Aby zapisywać warianty obiektowe, ustaw `variants: { objects: true }`.
- `createDB({ variant: { blogPost: 'short_title' } })` ustawia domyślny wariant dla każdego odczytu.

Aby zakończyć test, zachowaj zwycięski wariant za pomocą `promoteVariant(postId, 'short_title')` lub usuń go za pomocą `deleteVariant`.

## Funkcje query i mutation

`query` i `mutation` opakowują logikę serwera w funkcje, których argumenty sprawdza Zod. Zadeklaruj je w jednym module i wskaż go w konfiguracji:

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

Wywołujesz je wszędzie tak samo: w komponentach serwerowych, trasach API, komponentach klienckich i React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- Na serwerze funkcja obsługi działa w tym samym procesie. W przeglądarce i React Native wywołanie to żądanie `POST` do Twojej aplikacji: funkcje obsługi, ich schematy Zod i importy nigdy nie trafiają do pakietu klienta.
- `intlayer build` generuje typy `functions` na podstawie Twojego modułu.
- Funkcja obsługi otrzymuje `{ db, locale, request }`. Na serwerze przekaż `request` w opcjach wywołania, aby sprawdzić własną sesję.
- Funkcja obsługi `query` otrzymuje klienta bez możliwości zapisu. Do zapisów atomowych używaj `db.batch`.

Obsłuż wywołania z przeglądarki jednym endpointem:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- Te funkcje może wywołać każdy, więc sprawdzaj sesję w funkcji obsługi.
- W React Native nie ma originu strony. Ustaw endpoint raz: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- Na serwerze wywołanie zwraca wartość funkcji obsługi bez zmian. Z przeglądarki wartość przechodzi przez JSON: `Date` dociera jako ciąg znaków.
- Import samego `src/db/functions.ts` w kodzie klienta kończy się błędem `SERVER_ONLY`, więc funkcja obsługi nie trafi do klienta niezauważenie.

## Zmiany schematu i migracje

`intlayer config push` porównuje każdą tabelę z wcześniej wysłaną wersją.

- Nowe tabele, nowe pola opcjonalne, pola z `default` i łagodniejsze ograniczenia są stosowane od razu.
- Gdy pole staje się `translatable`, jego dotychczasowa wartość zostaje przypisana do języka domyślnego.
- Tabele usunięte z konfiguracji trafiają do archiwum i nigdy nie są kasowane.
- Inne zmiany (nowe pole wymagane, zmiana typu) są stosowane tylko wtedy, gdy wszystkie rekordy nadal przechodzą walidację. W przeciwnym razie przy wysyłaniu pojawi się prośba o migrację.

Migracje to pliki w katalogu `db/migrations`, które dodajesz do repozytorium razem z kodem.

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

Dostępne kroki to `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum`, `drop`. Jeśli zmiana wymaga własnego kodu, napisz funkcję `up: (record) => newRecord` zamiast `steps`.

## Częste pytania

<FAQ>

<Question title="Gdzie są przechowywane tabele? Czy mogę używać własnej bazy danych?">

Backend Intlayer przechowuje je w chmurze Intlayer lub na Twoim serwerze, jeśli [samodzielnie hostujesz Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md). W planach jest możliwość podłączenia własnej bazy SQL (PostgreSQL, MySQL, SQLite).

</Question>
<Question title="Ile kosztuje tłumaczenie?">

Auto Fill korzysta z kredytów AI w Twoim planie. Do AI trafiają tylko pola opakowane w `translatable()`, więc slugi, ceny i daty nic nie kosztują. Aby zmniejszyć wydatki, ogranicz języki docelowe za pomocą `autoFill: { locales }` lub ustaw `autoFill: false` dla pól tłumaczonych ręcznie. Własna instancja korzysta z Twojego klucza AI.

</Question>
<Question title="Ile danych mogę przechowywać?">

Limit zależy od planu i jest wspólny dla wszystkich projektów i środowisk organizacji. W planie bezpłatnym wynosi 100 MB, w Premium 500 MB, a w Enterprise i we własnej instancji nie ma limitu. Artykuł o wielkości 10 KB w 5 językach zajmuje około 50 KB, więc 100 MB wystarczy na około 2 000 artykułów.

</Question>
<Question title="Czy Intlayer loguje moich użytkowników?">

Nie. Użytkowników loguje Twój dostawca uwierzytelniania, a Intlayer weryfikuje wystawione przez niego tokeny. Zobacz [Rekordy użytkowników](#rekordy-uzytkownikow).

</Question>
<Question title="Czy kilku użytkowników może edytować ten sam rekord?">

W przeglądarce nie, ponieważ rekord ma jednego właściciela. Aby obsłużyć wspólną edycję, limity lub inne reguły, napisz funkcję `mutation` i wywołaj ją na serwerze, gdzie klucz dostępu pozwala zmieniać wszystkie rekordy.

</Question>
<Question title="Jak sprawdzać treści użytkowników przed publikacją?">

Pomiń pole `status` w `writableFields` i filtruj `publicRead` na podstawie tego pola, jak w [przykładzie z restauracjami](#rekordy-uzytkownikow). Nowe rekordy są niewidoczne dla odwiedzających, dopóki serwer nie ustawi `status: 'published'`.

</Question>
<Question title="Czy mogę filtrować po polach powiązanej tabeli?">

Nie. Wykonaj dwa odczyty. Najpierw pobierz identyfikatory z powiązanej tabeli, a następnie filtruj za pomocą `in`.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Czy dostępne są aktualizacje w czasie rzeczywistym, wyszukiwanie pełnotekstowe i agregacje?">

Nie. `contains` wyszukuje fragment tekstu bez rozróżniania wielkości liter, a `{ count: true }` zlicza rekordy w relacji odwrotnej.

</Question>
<Question title="Jakie limity obowiązują dla żądań?">

- Do 100 rekordów na stronę, domyślnie 20.
- Do 500 operacji w partii.
- Do 5 relacji na żądanie i 2 poziomów zagnieżdżenia.

</Question>
<Question title="Czy @intlayer/db zwiększa rozmiar pakietu dla przeglądarki?">

Nieznacznie. Po kompresji gzip klient przeglądarkowy zajmuje mniej niż 3 KB. Z `createEndUserAuth` kod zapisu jest pobierany dopiero przy pierwszym zapisie.

</Question>

</FAQ>
