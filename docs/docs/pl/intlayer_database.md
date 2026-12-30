---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: wielojęzyczne tabele tłumaczone przez AI"
description: "Przechowuj artykuły, produkty i komentarze w typowanych tabelach zadeklarowanych w zod. Auto Fill je tłumaczy, a użytkownicy mogą zapisywać własne rekordy z przeglądarki lub aplikacji React Native."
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
  - version: 10.0.0
    date: 2026-12-13
    changes: "Pierwsza wersja"
author: aymericzip
---

# Intlayer Database

Intlayer Database przechowuje treści, które zmieniają się codziennie: artykuły, produkty, komentarze. Piszesz rekord w jednym języku, a [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/autoFill.md) tłumaczy go na pozostałe.

Pełny przykład, od tabeli po komentarze:

- [Wielojęzyczny blog z komentarzami w Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/multilingual_blog_nextjs.md)

> `@intlayer/db` jest w wersji zapoznawczej: jest publikowany tylko jako canary 10.0.0, a jego API może się jeszcze zmienić.

## Spis treści

<TOC />

## Słownik czy tabela?

Tekst przycisku trafia do [słownika](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/content_file.md) obok komponentu. Artykuł na blogu trafia do tabeli: ma id, można go filtrować, sortować i edytować zbiorczo.

## Pierwsze kroki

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
<Step number={2} title="Ustaw klucz dostępu">

Utwórz klucz dostępu w [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) i dodaj go do pliku `.env`:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Sekret zostaje na serwerze. Przeglądarka dostaje tylko `clientId`, który jest publiczny.

</Step>
<Step number={3} title="Zadeklaruj tabelę artykułów">

`schemas` opisuje artykuł, `database.tables` go przechowuje:

```ts fileName="intlayer.config.ts"
import { translatable } from "@intlayer/db/schema";
import { type IntlayerConfig, Locales } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    applicationURL: process.env.APPLICATION_URL, // e.g. https://my-app.com
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  schemas: {
    blogPost: z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      title: translatable(z.string().max(120)),
      content: translatable(z.string(), { format: "markdown" }),
    }),
  },
  database: {
    tables: {
      blogPost: {
        autoFill: true, // translates the `translatable()` fields
        publicRead: true, // lets the browser read the posts
        indexes: [{ fields: ["slug"], unique: true }],
      },
    },
  },
};

export default config;
```

</Step>
<Step number={4} title="Wyślij tabelę">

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

</Step>
<Step number={5} title="Napisz artykuł w Studio">

Otwórz stronę **Database** w [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/intlayer_studio.md) i dodaj artykuł po angielsku. Pozostałe języki pojawią się po kilku sekundach.

<StudioView page="database" />

</Step>
<Step number={6} title="Wyświetl artykuły">

Każda tabela jest eksportem z `@intlayer/db`, a jej typy pochodzą z Twojej konfiguracji:

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/[locale]/blog/page.tsx"
import { blogPost } from "@intlayer/db";

const BlogPage = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  const { items } = await blogPost.list({ locale });

  return (
    <ul>
      {items.map(({ _id, title }) => (
        <li key={_id}>{title}</li>
      ))}
    </ul>
  );
};

export default BlogPage;
```

  </Tab>
  <Tab label="React" value="react">

```tsx fileName="src/blog/BlogPosts.tsx"
import { blogPost } from "@intlayer/db";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "react-intlayer";

export const BlogPosts = () => {
  const { locale } = useLocale();
  const { data } = useQuery({
    queryKey: ["blogPost", locale],
    queryFn: () => blogPost.list({ locale }),
  });

  return (
    <ul>
      {data?.items.map(({ _id, title }) => (
        <li key={_id}>{title}</li>
      ))}
    </ul>
  );
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/blog/BlogPosts.vue"
<script setup lang="ts">
import { blogPost } from "@intlayer/db";
import { shallowRef, watchEffect } from "vue";
import { useLocale } from "vue-intlayer";

const { locale } = useLocale();
const posts = shallowRef<{ _id: string; title?: string }[]>([]);

watchEffect(async () => {
  const { items } = await blogPost.list({ locale: locale.value });
  posts.value = items;
});
</script>

<template>
  <ul>
    <li v-for="post in posts" :key="post._id">{{ post.title }}</li>
  </ul>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/blog/BlogPosts.svelte"
<script lang="ts">
  import { blogPost } from "@intlayer/db";
  import { useLocale } from "svelte-intlayer";

  const { locale } = useLocale();
</script>

{#await blogPost.list({ locale: $locale }) then { items }}
  <ul>
    {#each items as post (post._id)}
      <li>{post.title}</li>
    {/each}
  </ul>
{/await}
```

  </Tab>
</Tabs>

</Step>
</Steps>

## Odczyt

Zmień zapytanie i zobacz, co zwraca:

<DatabaseView view="query" />

Aby odczytać jeden rekord, użyj `get`. Gdy rekord nie istnieje, zwraca `null`:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="Filtry i paginacja">

```ts
const { items, cursor } = await blogPost.list({
  where: {
    title: { contains: "train" }, // searched in `locale`
    or: [{ slug: "night-trains" }, { slug: "slow-bread" }],
  },
  limit: 20, // 20 by default, 100 at most
  cursor: previousCursor, // `null` on the last page
  locale: "fr",
});
```

Operatory: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (bez rozróżniania wielkości liter), `has` (tablica zawiera wartość), `and`, `or`.

Każdy rekord zawiera `_id`, `_createdAt` i `_updatedAt`.

</Accordion>
<Accordion header="Typy oraz id z adresu URL">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## Zapis

Twój serwer może zapisywać we wszystkich tabelach:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="Kilka zapisów naraz">

`insertMany` wstawia kilka rekordów jednej tabeli. `db.batch` wykonuje do 500 zapisów w jednej transakcji, w dowolnych tabelach:

```ts
import { blogPost, comment, db } from "@intlayer/db";

const post = blogPost.insertOperation(
  { slug: "first-post", title: "First post", content: "…" },
  { locale: "en" }
);

await db.batch([
  post,
  comment.insertOperation(
    { postId: post.id, body: "First!", authorId },
    { locale: "en" }
  ),
]);
```

</Accordion>
<Accordion header="Jak nie nadpisać cudzej zmiany">

Przekaż odczytane `_updatedAt` jako `expectedUpdatedAt`: aktualizacja się nie powiedzie, jeśli rekord w międzyczasie się zmienił.

</Accordion>
</AccordionGroup>

## Tłumaczenia

Owiń pole w `translatable()`, aby przechowywać po jednej wartości na język. Pozostałe pola, na przykład slug lub cena, mają jedną wartość i nigdy nie są wysyłane do AI.

<DatabaseView view="languages" />

- Wartość zapisana z `locale` jest źródłem. Gdy się zmieni, Auto Fill tłumaczy ją ponownie.
- Tłumaczenie napisane ręcznie zostaje zachowane i dostaje status `stale`, gdy zmieni się źródło.
- Gdy brakuje tłumaczenia, używane jest `fallbackLocale`, potem język domyślny, a potem źródło.

<AccordionGroup>
<Accordion header="Odczyt lub zapis wszystkich języków naraz">

Pomiń `locale`:

```ts
await blogPost.insert({
  slug: "hello-world",
  title: { en: "Hello world", fr: "Bonjour le monde" },
  content: { en: "# Hello", fr: "# Bonjour" },
});

const post = await blogPost.get(postId);
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde' }
```

</Accordion>
<Accordion header="Opcje translatable()">

| Opcja                                         | Działanie                                                         |
| --------------------------------------------- | ----------------------------------------------------------------- |
| `format`: `'text'`, `'markdown'` lub `'html'` | Edytor używany w Studio i instrukcja dla AI                       |
| `autoFill: false`                             | Tylko do ręcznego wpisania, na przykład slug inny w każdym języku |

</Accordion>
<Accordion header="Status każdego tłumaczenia">

Odczytuj z `withTranslationStatus: true`. Wtedy `_translation` podaje dla każdego pola `source`, `manual`, `auto`, `pending`, `stale`, `failed` lub `missing`.

</Accordion>
</AccordionGroup>

## Rekordy zapisywane przez użytkowników

Twój serwer może zapisywać wszystko. Przeglądarka i aplikacje React Native mogą tylko czytać tabele z `publicRead`, dopóki nie wskażesz pola z właścicielem rekordu.

Z poniższą regułą zalogowany użytkownik dodaje, edytuje i usuwa własne komentarze, i tylko własne:

```ts fileName="intlayer.config.ts"
schemas: {
  // ...blogPost
  comment: z.object({
    postId: id("blogPost", { onDelete: "cascade" }), // deleted with its post
    body: translatable(z.string().min(1).max(2000)),
    authorId: z.string(),
  }),
},
database: {
  auth: {
    jwt: {
      jwksURL: "https://my-app.com/api/auth/jwks", // public keys of your auth provider
      issuer: "https://my-app.com",
      audience: "intlayer",
    },
  },
  tables: {
    // ...blogPost
    comment: {
      autoFill: true,
      indexes: [["postId"], ["authorId"]],
      publicRead: { fields: ["postId", "body"] }, // hides `authorId`
      owner: {
        field: "authorId", // user id, set from the token
        allow: ["read", "insert", "update", "delete"],
        writableFields: ["postId", "body"],
      },
    },
  },
},
```

Przekaż klientowi token użytkownika jeden raz, przy starcie aplikacji:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

Potem zapisuj z dowolnego komponentu:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="Którzy dostawcy uwierzytelniania działają?">

Każdy, który podpisuje JWT za pomocą `RS256`, `ES256` lub `EdDSA` i publikuje swoje klucze publiczne: Better Auth z pluginem `jwt`, Clerk, Firebase Auth, Supabase Auth, Auth0 itd. `issuer` i `audience` muszą dokładnie zgadzać się z tokenami, a `sub` to id użytkownika.

`jwt` przyjmuje też tablicę, aby przejść od jednego dostawcy do drugiego. Gdy dostawca nie działa, wydane tokeny są ważne do wygaśnięcia, najwyżej przez 24 godziny.

</Accordion>
<Accordion header="Błędy">

- `RECORD_NOT_FOUND`: rekord należy do innego użytkownika.
- `PERMISSION_DENIED`: pola nie ma w `writableFields`.
- `SERVER_ONLY`: tabela nie ma reguły `owner`, więc zapisywać może w niej tylko Twój serwer.

Publiczny odczyt może filtrować i sortować tylko po polach publicznych.

</Accordion>
<Accordion header="Sprawdzanie komentarzy przed publikacją">

Dodaj pole `status`, nie umieszczaj go w `writableFields` i pokazuj tylko opublikowane komentarze:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

Zmieniaj status w Studio lub ze swojego serwera.

</Accordion>
</AccordionGroup>

## Własny kod na serwerze

Aby sprawdzić własną sesję, wysłać e-mail lub zastosować regułę moderacji, zapis musi przejść przez serwer.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md) uruchamia Twoje funkcje niezależnie od frameworka. Napisz funkcję w pliku `.db.ts`:

```ts fileName="src/comments/comments.db.ts"
import { DatabaseError, mutation } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { z } from "zod";

export const addComment = mutation({
  key: "comment",
  validation: {
    postId: id("blogPost"),
    body: z.string().min(1).max(2000),
  },
  handler: async ({ db, request, locale }, { postId, body }) => {
    const user = await getAppUser(request); // your own session
    if (!user) throw new DatabaseError("UNAUTHORIZED");

    return db.comment.insert({ postId, body, authorId: user.id }, { locale });
  },
});
```

Włącz go i uruchamiaj aplikację przez [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/live-sync.md#właczanie-live-content), zarówno w developmencie, jak i na produkcji:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

Potem wywołaj ją z dowolnego komponentu, pod jej `key`:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> Z `exposeFunctions` każdy odwiedzający może wywołać każdą funkcję z Twoich plików `.db`. Sprawdzaj sesję w każdej z nich.

<AccordionGroup>
<Accordion header="Jak działają pliki .db">

- `key` to tabela lub dowolna inna nazwa: `key: "blog"` daje `blog.addComment()`. Zapisz go jako zwykły string, bo jest odczytywany podczas builda.
- Użyj `query` zamiast `mutation` dla funkcji, która tylko czyta.
- Kod tych plików nigdy nie trafia do przeglądarki. Nie importuj ich: importuj ich `key` z `@intlayer/db`.
- Na Twoim serwerze `comment.addComment()` działa bez Intlayer Live. Przekaż `request`, aby sprawdzić sesję.
- Skrypt uruchamiany przez Node.js bez bundlera startuj za pomocą `node --import @intlayer/db/register`.

</Accordion>
<Accordion header="Ograniczenia">

- Funkcja działa poza Twoim frameworkiem: `cookies()` ani `revalidateTag()` z Next.js tam nie zadziałają. Zamiast tego czytaj `request`.
- Odpowiedź jest wysyłana jako JSON: `Date` dociera jako string.
- Jeśli `liveContent.url` jest na innym origin niż strona, przeglądarka nie wysyła ciasteczek. Wyślij token przez `configureDBFunctions({ headers })`.

</Accordion>
<Accordion header="Użyj własnego serwera">

`createDBHandler()` przyjmuje standardowy `Request` i zwraca `Response`:

```ts fileName="server.ts"
import { createDBHandler } from "@intlayer/db/handler";

const handler = createDBHandler();

app.post("/api/intlayer-db", (context) => handler(context.req.raw)); // Hono
```

```ts fileName="src/main.ts"
import { configureDBFunctions } from "@intlayer/db";

configureDBFunctions({ url: "https://my-app.com/api/intlayer-db" });
```

</Accordion>
</AccordionGroup>

  </Tab>
  <Tab label="Framework server functions" value="framework">

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```ts fileName="src/comments/addComment.ts"
"use server";

import { comment, type Id } from "@intlayer/db";
import { getLocale } from "next-intlayer/server";

export const addComment = async (postId: Id<"blogPost">, body: string) => {
  const user = await getUser(); // your own session
  if (!user) throw new Error("Unauthorized");

  return comment.insert(
    { postId, body, authorId: user.id },
    { locale: await getLocale() }
  );
};
```

  </Tab>
  <Tab label="TanStack Start" value="tanstackstart">

```ts fileName="src/comments/addComment.ts"
import { comment } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const addComment = createServerFn({ method: "POST" })
  .validator(
    z.object({ postId: id("blogPost"), body: z.string(), locale: z.string() })
  )
  .handler(async ({ data: { locale, ...values } }) => {
    const user = await getUser(); // your own session
    if (!user) throw new Error("Unauthorized");

    return comment.insert({ ...values, authorId: user.id }, { locale });
  });
```

  </Tab>
  <Tab label="React Router" value="reactrouter">

```ts fileName="app/routes/post.ts"
import { blogPost, comment } from "@intlayer/db";
import type { ActionFunctionArgs } from "react-router";

export const action = async ({ request, params }: ActionFunctionArgs) => {
  const user = await getUser(request); // your own session
  const postId = blogPost.normalizeId(params.postId);
  if (!user || !postId) throw new Response("Unauthorized", { status: 401 });

  const formData = await request.formData();

  return comment.insert(
    { postId, body: String(formData.get("body")), authorId: user.id },
    { locale: params.locale }
  );
};
```

  </Tab>
  <Tab label="Nuxt" value="nuxt">

```ts fileName="server/api/comments.post.ts"
import { blogPost, comment } from "@intlayer/db";

export default defineEventHandler(async (event) => {
  const user = await getUser(event); // your own session
  const { postId, body, locale } = await readBody(event);
  const id = blogPost.normalizeId(postId);
  if (!user || !id) throw createError({ statusCode: 401 });

  return comment.insert({ postId: id, body, authorId: user.id }, { locale });
});
```

  </Tab>
  <Tab label="SvelteKit" value="sveltekit">

```ts fileName="src/routes/[locale]/blog/[postId]/+page.server.ts"
import { blogPost, comment } from "@intlayer/db";
import { error } from "@sveltejs/kit";
import type { Actions } from "./$types";

export const actions: Actions = {
  addComment: async ({ request, params, locals }) => {
    const postId = blogPost.normalizeId(params.postId);
    if (!locals.user || !postId) error(401); // your own session

    const formData = await request.formData();

    await comment.insert(
      { postId, body: String(formData.get("body")), authorId: locals.user.id },
      { locale: params.locale }
    );
  },
};
```

  </Tab>
  <Tab label="Astro" value="astro">

```ts fileName="src/actions/index.ts"
import { comment } from "@intlayer/db";
import { id } from "@intlayer/db/schema";
import { ActionError, defineAction } from "astro:actions";
import { z } from "astro/zod";

export const server = {
  addComment: defineAction({
    input: z.object({
      postId: id("blogPost"),
      body: z.string(),
      locale: z.string(),
    }),
    handler: async ({ locale, ...values }, { locals }) => {
      if (!locals.user) throw new ActionError({ code: "UNAUTHORIZED" });

      return comment.insert(
        { ...values, authorId: locals.user.id },
        { locale }
      );
    },
  }),
};
```

  </Tab>
</Tabs>

  </Tab>
</Tabs>

Z React Query lub SWR przekazuj te wywołania bez zmian i trzymaj język w kluczu:

<Tabs group="data-fetching">
  <Tab label="React Query" value="react-query">

```tsx
const queryKey = ["comment", postId, locale];

const { data } = useQuery({
  queryKey,
  queryFn: () => comment.list({ where: { postId }, locale }),
});

const { mutate } = useMutation({
  mutationFn: (body: string) =>
    comment.addComment({ postId, body }, { locale }),
  onSuccess: () => queryClient.invalidateQueries({ queryKey }),
});
```

  </Tab>
  <Tab label="SWR" value="swr">

```tsx
const key = ["comment", postId, locale];

const { data } = useSWR(key, () => comment.list({ where: { postId }, locale }));

const { trigger } = useSWRMutation(
  key,
  (_key, { arg: body }: { arg: string }) =>
    comment.addComment({ postId, body }, { locale })
);
```

  </Tab>
</Tabs>

## Relacje

`id("author")` odwołuje się do rekordu innej tabeli. Nazwij relację w tabeli, aby wczytać ją razem z artykułem:

```ts fileName="intlayer.config.ts"
schemas: {
  author: z.object({ name: z.string().max(80) }),
  blogPost: z.object({
    // ...slug, title, content
    authorId: id("author"),
  }),
},
database: {
  tables: {
    author: { publicRead: true },
    blogPost: {
      relations: {
        author: { field: "authorId" },
        comments: { table: "comment", field: "postId" }, // the other way round
      },
    },
  },
},
```

```ts
const post = await blogPost.get(postId, {
  locale: "fr",
  include: { author: true, comments: { limit: 10 } },
});

post?.author?.name;
post?.comments.items;
```

<AccordionGroup>
<Accordion header="Gdy usuwany jest rekord, do którego coś się odwołuje">

| `onDelete` w `id()`     | Działanie                                                              |
| ----------------------- | ---------------------------------------------------------------------- |
| `'restrict'`, domyślnie | Usunięcie się nie powiedzie, dopóki jakiś rekord się do niego odwołuje |
| `'cascade'`             | Rekordy, które się do niego odwołują, też są usuwane                   |
| `'unlink'`              | Pole opcjonalne jest usuwane albo id znika z tablicy                   |

</Accordion>
<Accordion header="Kilka tagów w artykule">

Użyj tablicy id: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, a potem `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="Ograniczenia">

- 5 relacji na zapytanie, do 2 poziomów w głąb.
- W `list` relację taką jak `comments` można tylko policzyć: `comments: { count: true }`.
- W przeglądarce dołączana tabela też musi być dostępna do odczytu.
- Nie można filtrować po polach powiązanej tabeli. Najpierw odczytaj id, a potem filtruj z `in`.

</Accordion>
</AccordionGroup>

## Warianty rekordów

Wariant zastępuje niektóre pola rekordu, na przykład w teście A/B tytułu. Zadeklaruj go w tabeli przez `variants: { names: ["short_title"] }`, a potem:

```ts
await blogPost.upsertVariant(
  postId,
  "short_title",
  { title: "Night trains" },
  { locale: "en" }
);

// Your app picks the group of the visitor
const post = await blogPost.get(postId, { locale, variant: "short_title" });
```

Pozostałe pola pochodzą z rekordu. Aby zakończyć test, wywołaj `promoteVariant`, jeśli chcesz zachować wariant, albo `deleteVariant`.

<Accordion header="Warianty według obiektu lub domyślne">

- `variant` przyjmuje też obiekt, `{ tenant: "school1" }`, gdy tabela ma `variants: { objects: true }`.
- Tablica `["black_friday", "short_title"]` zwraca pierwszy istniejący wariant.
- `configureDB({ variant: { blogPost: "short_title" } })` dotyczy wszystkich odczytów.

</Accordion>

## Zmiana tabeli

Edytuj schemat i ponownie wykonaj push. Nowe tabele, pola opcjonalne i pola z `default` są stosowane od razu. Usunięta ze schematu tabela trafia do archiwum, nie jest kasowana.

Gdy istniejące rekordy już nie pasują, na przykład po zmianie nazwy, push poprosi o migrację:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="Kroki migracji">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` i `drop`. Do wszystkiego innego napisz `up: (record) => newRecord` zamiast `steps`.

</Accordion>

## Opcje

Opcje tabeli, w `database.tables`:

| Opcja        | Domyślnie | Działanie                                                                                                                                   |
| ------------ | --------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none      | `['price']` lub `{ fields: ['slug'], unique: true }`. Unikalny indeks na polu tłumaczonym działa osobno dla każdego języka.                 |
| `autoFill`   | `false`   | Tłumaczy pola wielojęzyczne po każdym zapisie. Przyjmuje `{ locales, mode, overwriteManual }`, gdzie `mode` to `'complete'` lub `'review'`. |
| `publicRead` | `false`   | `true` pozwala przeglądarce czytać tabelę. `{ where, fields }` ogranicza widoczne rekordy i pola.                                           |
| `owner`      | none      | Pozwala każdemu użytkownikowi edytować własne rekordy z przeglądarki.                                                                       |
| `relations`  | none      | Nazwane relacje, które może wczytać `include`. Zobacz [Relacje](#relacje).                                                                  |
| `variants`   | `false`   | Zezwala na warianty rekordów. Zobacz [Warianty rekordów](#warianty-rekordow).                                                               |

<AccordionGroup>
<Accordion header="Obsługiwane typy pól">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, zagnieżdżony `object`, `optional`, `nullable`, `default` oraz `id()` i `translatable()`.

- Nazwa tabeli zaczyna się od litery i ma do 64 liter, cyfr lub `_`.
- Nazwa pola nie może zaczynać się od `_` ani zawierać `.` lub `$`.
- `refine` i `transform` działają tylko na Twoim serwerze, z `configureDB({ schemas })`.
- `.describe("…")` daje kontekst AI, które tłumaczy pole.

</Accordion>
<Accordion header="Opcje configureDB()">

| Opcja                      | Działanie                                                           |
| -------------------------- | ------------------------------------------------------------------- |
| `auth`                     | Zalogowany użytkownik, z `createEndUserAuth()`                      |
| `variant`                  | Domyślny wariant wszystkich odczytów                                |
| `schemas`                  | Twoje schematy zod, aby najpierw lokalnie sprawdzać zapisy serwera  |
| `backendURL`               | URL backendu, domyślnie `auth.backendURL`                           |
| `clientId`, `clientSecret` | Klucz dostępu, domyślnie `auth.clientId` i `INTLAYER_CLIENT_SECRET` |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Gdzie są przechowywane tabele? Czy mogę użyć własnej bazy danych?">

Przechowuje je backend Intlayer, w chmurze Intlayer lub na Twoim serwerze, jeśli [hostujesz Intlayer samodzielnie](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/self_hosting.md). Podłączenie własnej bazy SQL (PostgreSQL, MySQL, SQLite) jest planowane.

</Question>
<Question title="Ile kosztuje tłumaczenie?">

Auto Fill korzysta z kredytów AI w Twoim planie. Do AI trafiają tylko pola owinięte w `translatable()`: slugi, ceny i daty nic nie kosztują. Aby wydawać mniej, ogranicz języki docelowe przez `autoFill: { locales }` albo ustaw `autoFill: false` na polach, które tłumaczysz ręcznie. Instancja self-hosted używa Twojego własnego klucza AI.

</Question>
<Question title="Ile danych mogę przechowywać?">

Limit zależy od planu i jest wspólny dla wszystkich projektów i środowisk organizacji: 50 MB w planie darmowym, 500 MB w Premium, 10 GB w Business i Dożywotnim, bez limitu na instancji self-hosted. Dla orientacji: artykuł o rozmiarze 10 KB w 5 językach zajmuje około 50 KB, więc 50 MB mieści około 1000 artykułów.

</Question>
<Question title="Czy działają aktualizacje w czasie rzeczywistym, wyszukiwanie pełnotekstowe i agregacje?">

Nie. `contains` znajduje fragment tekstu bez rozróżniania wielkości liter, a `{ count: true }` liczy rekordy relacji odwrotnej.

</Question>
<Question title="Czy potrzebuję Intlayer Live, aby korzystać z bazy danych?">

Nie. Jest potrzebny tylko do wywoływania funkcji z plików `.db` z przeglądarki. Trzyma też publiczne odczyty w pamięci, dopóki ich tabela się nie zmieni.

</Question>

</FAQ>
