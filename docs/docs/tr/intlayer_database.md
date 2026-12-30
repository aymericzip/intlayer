---
createdAt: 2026-12-13
updatedAt: 2026-12-30
priority: 8
title: "Intlayer Database: yapay zekâ ile çevrilen çok dilli tablolar"
description: "Makaleleri, ürünleri ve yorumları zod ile tanımladığınız tipli tablolarda saklayın. Auto Fill bunları çevirir, kullanıcılarınız da tarayıcıdan veya React Native uygulamasından kendi kayıtlarını yazabilir."
keywords:
  - Veritabanı
  - Çok dilli veritabanı
  - Çevrilebilir alanlar
  - Auto Fill
  - Kullanıcı kayıtları
  - A/B testleri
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
    changes: "İlk sürüm"
author: aymericzip
---

# Intlayer Database

Intlayer Database her gün değişen içeriği saklar: makaleler, ürünler, yorumlar. Kaydı bir dilde yazarsınız, [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/autoFill.md) onu diğer dillere çevirir.

Tablodan yorumlara kadar eksiksiz bir örnek:

- [Next.js ile yorumlu, çok dilli bir blog oluşturma](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/multilingual_blog_nextjs.md)

> `@intlayer/db` önizleme aşamasındadır: yalnızca 10.0.0 canary olarak yayımlanır ve API'si hâlâ değişebilir.

## İçindekiler

<TOC />

## Sözlük mü, tablo mu?

Bir düğmenin metni, bileşeninizin yanındaki bir [sözlüğe](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) yazılır. Bir blog yazısı ise tabloya yazılır: bir id'si vardır, onu filtreleyebilir, sıralayabilir ve toplu düzenleyebilirsiniz.

## Başlangıç

<Steps>
<Step number={1} title="Paketi yükleyin">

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
<Step number={2} title="Erişim anahtarınızı ayarlayın">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) içinde bir erişim anahtarı oluşturun ve `.env` dosyanıza ekleyin:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Gizli anahtar sunucuda kalır. Tarayıcı yalnızca herkese açık olan `clientId` değerini alır.

</Step>
<Step number={3} title="Yazı tablosunu tanımlayın">

`schemas` bir yazıyı tanımlar, `database.tables` onu saklar:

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
<Step number={4} title="Tabloyu gönderin">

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
<Step number={5} title="Studio'da bir yazı yazın">

[Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) içindeki **Database** sayfasını açın ve İngilizce bir yazı ekleyin. Diğer diller birkaç saniye sonra gelir.

<StudioView page="database" />

</Step>
<Step number={6} title="Yazıları gösterin">

Her tablo `@intlayer/db` paketinden export edilir ve tipleri yapılandırmanızdan gelir:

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

## Okuma

Sorguyu değiştirip ne döndürdüğünü görün:

<DatabaseView view="query" />

Tek bir kayıt okumak için `get` kullanın. Kayıt yoksa `null` döndürür:

```ts
const post = await blogPost.get(postId, { locale: "fr" });
```

<AccordionGroup>
<Accordion header="Filtreler ve sayfalama">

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

Operatörler: `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (büyük/küçük harfe duyarsız), `has` (dizi değeri içerir), `and`, `or`.

Her kayıtta `_id`, `_createdAt` ve `_updatedAt` bulunur.

</Accordion>
<Accordion header="Tipler ve URL'den gelen id'ler">

```tsx
import { blogPost, type TableRecord } from "@intlayer/db";

const postId = blogPost.normalizeId(searchParams.get("post")); // null when invalid

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

</Accordion>
</AccordionGroup>

## Yazma

Sunucunuz her tabloya yazabilir:

```ts
const postId = await blogPost.insert(
  { slug: "hello-world", title: "Hello world", content: "# Hello" },
  { locale: "en" }
);

await blogPost.update(postId, { title: "Hello, world" }, { locale: "en" });
await blogPost.delete(postId);
```

<AccordionGroup>
<Accordion header="Aynı anda birden çok yazma">

`insertMany` bir tabloya birden çok kayıt ekler. `db.batch` herhangi bir tabloda, tek bir işlemde (transaction) en fazla 500 yazma çalıştırır:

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
<Accordion header="Başkasının değişikliğinin üzerine yazmamak">

Okuduğunuz `_updatedAt` değerini `expectedUpdatedAt` olarak verin: kayıt o zamandan beri değiştiyse güncelleme başarısız olur.

</Accordion>
</AccordionGroup>

## Çeviriler

Dil başına bir değer saklamak için alanı `translatable()` ile sarın. Slug veya fiyat gibi diğer alanların tek bir değeri vardır ve bunlar yapay zekâya hiç gönderilmez.

<DatabaseView view="languages" />

- `locale` ile yazdığınız değer kaynaktır. Değiştiğinde Auto Fill onu yeniden çevirir.
- Elle yazılan çeviri korunur ve kaynak değiştiğinde `stale` olarak işaretlenir.
- Çeviri eksikse önce `fallbackLocale`, sonra varsayılan dil, sonra kaynak kullanılır.

<AccordionGroup>
<Accordion header="Tüm dilleri aynı anda okuma veya yazma">

`locale` belirtmeyin:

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
<Accordion header="translatable() seçenekleri">

| Seçenek                                        | Etki                                                        |
| ---------------------------------------------- | ----------------------------------------------------------- |
| `format`: `'text'`, `'markdown'` veya `'html'` | Studio'da kullanılan editör ve yapay zekâya verilen talimat |
| `autoFill: false`                              | Yalnızca elle yazılır, dile göre değişen bir slug için      |

</Accordion>
<Accordion header="Her çevirinin durumu">

`withTranslationStatus: true` ile okuyun. `_translation` bu durumda her alan için `source`, `manual`, `auto`, `pending`, `stale`, `failed` veya `missing` değerini verir.

</Accordion>
</AccordionGroup>

## Kullanıcıların kendi kayıtlarını yazması

Sunucunuz her şeyi yazabilir. Tarayıcı ve React Native uygulamaları ise, kaydın sahibini hangi alanın tuttuğunu belirtene kadar `publicRead` tablolarını yalnızca okuyabilir.

Aşağıdaki kuralla, oturum açmış bir kullanıcı yalnızca kendi yorumlarını ekler, düzenler ve siler:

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

Uygulamanız başlarken kullanıcının token'ını istemciye bir kez verin:

```ts fileName="src/main.ts"
import { configureDB, createEndUserAuth } from "@intlayer/db";

configureDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT, or null when signed out
  }),
});
```

Ardından herhangi bir bileşenden yazın:

```ts
await comment.insert({ postId, body }, { locale });
```

<AccordionGroup>
<Accordion header="Hangi kimlik doğrulama sağlayıcıları çalışır?">

JWT'leri `RS256`, `ES256` veya `EdDSA` ile imzalayan ve açık anahtarlarını yayımlayan her sağlayıcı: `jwt` eklentisiyle Better Auth, Clerk, Firebase Auth, Supabase Auth, Auth0 vb. `issuer` ve `audience` token'larla tam olarak eşleşmelidir, `sub` ise kullanıcının id'sidir.

`jwt`, bir sağlayıcıdan diğerine geçmek için dizi de kabul eder. Sağlayıcınız çökerse, verilmiş token'lar süreleri dolana kadar, en fazla 24 saat çalışmaya devam eder.

</Accordion>
<Accordion header="Hatalar">

- `RECORD_NOT_FOUND`: kayıt başka bir kullanıcıya ait.
- `PERMISSION_DENIED`: alan `writableFields` içinde değil.
- `SERVER_ONLY`: tablonun `owner` kuralı yok, bu yüzden ona yalnızca sunucunuz yazabilir.

Herkese açık bir okuma yalnızca herkese açık alanlara göre filtreleyip sıralayabilir.

</Accordion>
<Accordion header="Yorumları yayımlanmadan önce inceleme">

Bir `status` alanı ekleyin, onu `writableFields` dışında bırakın ve yalnızca yayımlananları gösterin:

```ts
comment: {
  // status: z.enum(['pending', 'published']).default('pending') in the schema
  publicRead: { where: { status: 'published' }, fields: ['postId', 'body'] },
  owner: { field: 'authorId', allow: ['insert'], writableFields: ['postId', 'body'] },
},
```

Durumu Studio'dan veya sunucunuzdan değiştirin.

</Accordion>
</AccordionGroup>

## Sunucuda kendi kodunuzu çalıştırma

Kendi oturumunuzu kontrol etmek, e-posta göndermek veya bir moderasyon kuralı uygulamak için yazmanın bir sunucudan geçmesi gerekir.

<Tabs group="database-functions">
  <Tab label="Intlayer Live" value="live">

[Intlayer Live](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md), framework'ünüz ne olursa olsun fonksiyonlarınızı çalıştırır. Bir `.db.ts` dosyasında bir fonksiyon yazın:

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

Etkinleştirin ve uygulamanızı hem geliştirmede hem production'da [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md#live-content'i-etkinlestirme) ile başlatın:

```ts fileName="intlayer.config.ts"
liveContent: { enabled: true },
database: { exposeFunctions: true /* ... */ },
```

Ardından onu herhangi bir bileşenden, `key` adıyla çağırın:

```ts
import { comment } from "@intlayer/db";

await comment.addComment({ postId, body }, { locale });
```

> `exposeFunctions` ile her ziyaretçi `.db` dosyalarınızdaki tüm fonksiyonları çağırabilir. Oturumu her birinde kontrol edin.

<AccordionGroup>
<Accordion header=".db dosyaları nasıl çalışır">

- `key` bir tablo veya başka herhangi bir addır: `key: "blog"` yazarsanız `blog.addComment()` elde edersiniz. Build sırasında okunduğu için düz bir string olarak yazın.
- Yalnızca okuyan bir fonksiyon için `mutation` yerine `query` kullanın.
- Bu dosyaların kodu tarayıcıya hiç ulaşmaz. Onları import etmeyin: `key` değerlerini `@intlayer/db` paketinden import edin.
- Sunucunuzda `comment.addComment()`, Intlayer Live olmadan çalışır. Oturumu kontrol etmek için ona `request` verin.
- Node.js'in bundler olmadan çalıştırdığı bir script'i `node --import @intlayer/db/register` ile başlatın.

</Accordion>
<Accordion header="Sınırlar">

- Fonksiyon framework'ünüzün dışında çalışır: Next.js'in `cookies()` veya `revalidateTag()` fonksiyonları orada çalışmaz. Bunun yerine `request` okuyun.
- Yanıt JSON olarak gönderilir: bir `Date` string olarak gelir.
- `liveContent.url` sitenizden farklı bir origin'deyse tarayıcı çerez göndermez. `configureDBFunctions({ headers })` ile bir token gönderin.

</Accordion>
<Accordion header="Bunun yerine kendi sunucunuzu kullanma">

`createDBHandler()` standart bir `Request` alır ve bir `Response` döndürür:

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

React Query veya SWR ile bu çağrıları olduğu gibi verin ve dili anahtarda tutun:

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

## İlişkiler

`id("author")` başka bir tablonun kaydına referans verir. Onu yazıyla birlikte yüklemek için ilişkiye tabloda bir ad verin:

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
<Accordion header="Referans verilen kayıt silindiğinde">

| `id()` için `onDelete`   | Etki                                                       |
| ------------------------ | ---------------------------------------------------------- |
| `'restrict'`, varsayılan | Bir kayıt ona referans verdiği sürece silme başarısız olur |
| `'cascade'`              | Ona referans veren kayıtlar da silinir                     |
| `'unlink'`               | İsteğe bağlı alan veya dizideki id kaldırılır              |

</Accordion>
<Accordion header="Yazı başına birden çok etiket">

Bir id dizisi kullanın: `tagIds: z.array(id("tag", { onDelete: "unlink" })).max(20)`, ardından `relations: { tags: { field: "tagIds" } }`.

</Accordion>
<Accordion header="Sınırlar">

- İstek başına 5 ilişki, 2 seviye derinlik.
- `list` ile `comments` gibi bir ilişki yalnızca sayılabilir: `comments: { count: true }`.
- Tarayıcıda dahil edilen tablo da okunabilir olmalıdır.
- İlişkili bir tablonun alanlarına göre filtreleyemezsiniz. Önce id'leri okuyun, sonra `in` ile filtreleyin.

</Accordion>
</AccordionGroup>

## Kayıt varyantları

Bir varyant, örneğin bir başlığın A/B testi için kaydın bazı alanlarını değiştirir. Tabloda `variants: { names: ["short_title"] }` ile tanımlayın, ardından:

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

Diğer alanlar kayıttan gelir. Testi bitirmek için varyantı korumak istiyorsanız `promoteVariant`, istemiyorsanız `deleteVariant` çağırın.

<Accordion header="Nesneye göre veya varsayılan varyantlar">

- `variant`, tabloda `variants: { objects: true }` varsa `{ tenant: "school1" }` gibi bir nesne de kabul eder.
- `["black_friday", "short_title"]` gibi bir dizi, var olan ilk varyantı sunar.
- `configureDB({ variant: { blogPost: "short_title" } })` tüm okumalara uygulanır.

</Accordion>

## Tabloyu değiştirme

Şemayı düzenleyip yeniden push yapın. Yeni tablolar, isteğe bağlı alanlar ve `default` değeri olan alanlar doğrudan uygulanır. Kaldırılan tablo silinmez, arşivlenir.

Mevcut kayıtlar artık uymadığında, örneğin bir yeniden adlandırmadan sonra, push bir migration ister:

```ts fileName="db/migrations/20261213_rename_slug.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "slug is renamed path",
  steps: [transform.rename("slug", "path")],
});
```

<Accordion header="Bir migration'ın adımları">

`rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` ve `drop`. Diğer her şey için `steps` yerine `up: (record) => newRecord` yazın.

</Accordion>

## Seçenekler

`database.tables` içindeki tablo seçenekleri:

| Seçenek      | Varsayılan | Etki                                                                                                                                          |
| ------------ | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | none       | `['price']` veya `{ fields: ['slug'], unique: true }`. Çevrilebilir bir alandaki benzersiz indeks dil başına uygulanır.                       |
| `autoFill`   | `false`    | Her yazmadan sonra çok dilli alanları çevirir. `{ locales, mode, overwriteManual }` kabul eder, `mode` ise `'complete'` veya `'review'` olur. |
| `publicRead` | `false`    | `true` tarayıcının tabloyu okumasını sağlar. `{ where, fields }` gördüğü kayıtları ve alanları sınırlar.                                      |
| `owner`      | none       | Her kullanıcının kendi kayıtlarını tarayıcıdan düzenlemesini sağlar.                                                                          |
| `relations`  | none       | `include` ile yüklenebilen adlandırılmış ilişkiler. Bkz. [İlişkiler](#iliskiler).                                                             |
| `variants`   | `false`    | Kayıt varyantlarına izin verir. Bkz. [Kayıt varyantları](#kayıt-varyantları).                                                                 |

<AccordionGroup>
<Accordion header="Desteklenen alan tipleri">

`string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, iç içe `object`, `optional`, `nullable`, `default`, ayrıca `id()` ve `translatable()`.

- Tablo adı bir harfle başlar ve en fazla 64 harf, rakam veya `_` içerir.
- Alan adı `_` ile başlayamaz, `.` veya `$` içeremez.
- `refine` ve `transform` yalnızca sunucunuzda, `configureDB({ schemas })` ile çalışır.
- `.describe("…")`, alanı çeviren yapay zekâya bağlam verir.

</Accordion>
<Accordion header="configureDB() seçenekleri">

| Seçenek                    | Etki                                                                           |
| -------------------------- | ------------------------------------------------------------------------------ |
| `auth`                     | `createEndUserAuth()` ile elde edilen, oturum açmış kullanıcı                  |
| `variant`                  | Tüm okumaların varsayılan varyantı                                             |
| `schemas`                  | Sunucu yazmalarını önce yerelde doğrulamak için zod şemalarınız                |
| `backendURL`               | Backend URL'si, varsayılan olarak `auth.backendURL`                            |
| `clientId`, `clientSecret` | Erişim anahtarı, varsayılan olarak `auth.clientId` ve `INTLAYER_CLIENT_SECRET` |

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Tablolar nerede saklanır? Kendi veritabanımı kullanabilir miyim?">

Tabloları Intlayer backend'i saklar: Intlayer'ın bulutunda veya [Intlayer'ı kendiniz barındırıyorsanız](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md) kendi sunucunuzda. Kendi SQL veritabanınızı (PostgreSQL, MySQL, SQLite) bağlama özelliği planlanıyor.

</Question>
<Question title="Çeviri ne kadara mal olur?">

Auto Fill, planınızdaki yapay zekâ kredilerini kullanır. Yapay zekâya yalnızca `translatable()` ile sarılan alanlar gönderilir: slug'lar, fiyatlar ve tarihler ücretsizdir. Daha az harcamak için hedef dilleri `autoFill: { locales }` ile sınırlayın veya elle çevirdiğiniz alanlarda `autoFill: false` ayarlayın. Self-hosted bir kurulum kendi yapay zekâ anahtarınızı kullanır.

</Question>
<Question title="Ne kadar veri saklayabilirim?">

Kota planınıza bağlıdır ve kuruluşunuzun tüm projeleri ve ortamları arasında paylaşılır: ücretsiz planda 50 MB, Premium'da 500 MB, Business ve Ömür Boyu planlarında 10 GB, self-hosted kurulumda sınırsız. Fikir vermesi için: 5 dilde 10 KB'lık bir makale yaklaşık 50 KB yer kaplar, yani 50 MB yaklaşık 1.000 makale alır.

</Question>
<Question title="Gerçek zamanlı güncellemeler, tam metin arama ve toplama işlemleri destekleniyor mu?">

Hayır. `contains` büyük/küçük harfe duyarsız olarak bir alt metin bulur, `{ count: true }` ise ters ilişkinin kayıtlarını sayar.

</Question>
<Question title="Veritabanını kullanmak için Intlayer Live gerekli mi?">

Hayır. Yalnızca `.db` dosyalarınızdaki fonksiyonları tarayıcıdan çağırmak için gerekir. Ayrıca herkese açık okumaları, tabloları değişene kadar bellekte tutar.

</Question>

</FAQ>
