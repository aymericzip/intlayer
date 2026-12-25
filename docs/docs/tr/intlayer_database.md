---
createdAt: 2026-12-13
updatedAt: 2026-12-23
priority: 8
title: "Intlayer Database: yapay zekâ ile çevrilen çok dilli tablolar"
description: "Ürünleri, makaleleri ve kullanıcı içeriklerini Zod ile tanımladığınız tipli tablolarda saklayın. Auto Fill çok dilli alanları çevirir. Kullanıcılar kendi kayıtlarını tarayıcıdan veya React Native uygulamasından düzenleyebilir."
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
  - version: 9.12.0
    date: 2026-12-13
    changes: "İlk sürüm"
author: aymericzip
---

# Intlayer Database

Intlayer Database, uygulamanızın verilerini (ürünler, makaleler, restoran sayfaları) tipli tablolarda saklar. Çok dilli alanları [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/autoFill.md) çevirir. Tabloları `intlayer.config.ts` dosyasında Zod ile tanımlayabilir, `@intlayer/db` istemcisiyle veri okuyup yazabilir ve kayıtları [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) üzerinden düzenleyebilirsiniz.

> Intlayer Database önizleme aşamasındadır: `@intlayer/db` yalnızca 10.0.0 canary sürümü olarak yayımlandı ve API'si hâlâ değişebilir.

## İçindekiler

<TOC />

<StudioView page="database" />

## Neden Intlayer Database kullanmalısınız?

<AccordionGroup>
<Accordion header="İçerikleriniz ve verileriniz aynı yerde">

Arayüz metinlerini kodunuzda [sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) olarak tanımlarsınız. Ürünler, makaleler ve kullanıcıların yazdığı gönderiler ise her gün değişir. Bu verileri kodun dışında tutmak için genellikle ikinci bir Studio veya kendi veritabanınızı kullanır ve ayrı bir çeviri süreci yürütürsünüz.

Intlayer Database ile her ikisini de aynı projede yönetirsiniz. Dil seçenekleri, Studio, Auto Fill ve erişim anahtarı ortaktır.

</Accordion>
<Accordion header="Otomatik çeviri">

Kaydı bir dilde yazın. Auto Fill birkaç saniye içinde çok dilli alanları projenin diğer dillerine çevirir. Çeviri API'sine ayrıca istek göndermeniz gerekmez. Elle yaptığınız çeviriler korunur ve kaynak metin değiştiğinde otomatik çeviriler yenilenir.

</Accordion>
<Accordion header="Kullanım örnekleri">

- Satıcı ürün açıklamasını Fransızca yazar. Müşteriler açıklamayı İngilizce, İspanyolca veya Almanca okur.
- Reddit gibi bir forumda ziyaretçiler her gönderiyi ve yorumu kendi dilinde görür.
- Editörler makaleleri ve açılış sayfalarını bir dilde yazıp tüm dillerde yayımlar.
- Kullanıcılar web sitenizden veya React Native uygulamanızdan restoran profilleri, kiralık ev ilanları ya da iş ilanları oluşturur (bkz. [Kullanıcı kayıtları](#kullanıcı-kayıtları)).

</Accordion>
</AccordionGroup>

## Sözlük mü, tablo mu?

| Araç                                                                                               | Kullanım alanı                                                                                       |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [Sözlük](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) | Bileşenlerin yanında tanımladığınız arayüz metinleri                                                 |
| Tablo                                                                                              | Toplu olarak oluşturduğunuz, listelediğiniz ve düzenlediğiniz ürünler, makaleler ve değerlendirmeler |

Her kaydın bir kimliği vardır. `list` ile sonuçları filtreleyebilir, sıralayabilir ve sayfalara ayırabilirsiniz. Tabloları okumak için `useIntlayer` yerine `db.<table>` kullanın.

## Kurulum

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
<Step number={2} title="Tabloları tanımlayın">

Veri yapılarını `schemas` içinde tanımlayın. Hangi şemaların tabloya dönüşeceğini ve tablo seçeneklerini `database.tables` içinde belirtin.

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
<Step number={3} title="Erişim anahtarını ayarlayın">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) üzerinden bir erişim anahtarı oluşturup `.env` dosyanıza ekleyin.

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

Gizli anahtar sunucuda kalır. Tarayıcıya yalnızca herkese açık `clientId` gönderilir.

</Step>
<Step number={4} title="Tabloları gönderin">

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

Değişiklikleri uygulamadan görmek için `--dry-run` ekleyin. Her Studio ortamının kendi tabloları ve verileri vardır.

</Step>
<Step number={5} title="İstemciyi oluşturun">

```ts fileName="src/db.ts"
import { createDB } from "@intlayer/db";

export const db = createDB();
```

Bu dosyayı sunucuda, tarayıcıda ve React Native'de içe aktarın. `db.<table>` tipi yapılandırmanızdan çıkarılır.

</Step>
</Steps>

## Tablo tanımlama

- Tablonun adı, `schemas` içindeki anahtarıdır. Bir harfle başlar ve ardından en fazla 63 harf, rakam veya `_` gelebilir.
- Tablo şemasının kökünde bir `z.object` bulunur. Alan adları `_` ile başlayamaz, `.` veya `$` içeremez.
- Desteklenen tipler arasında `string`, `number`, `boolean`, `date`, `enum`, `literal`, `array`, iç içe `object`, `optional`, `nullable` ve `default` bulunur. Ayrıca `id()` ve `translatable()` kullanabilirsiniz.
- Backend `refine` ve `transform` kontrollerini yapmaz. Bunu yalnızca `createDB({ schemas })` ile oluşturulan bir sunucu istemcisi yapar.
- Çeviri yapan yapay zekâya bağlam sağlamak için bir şemaya veya alana `.describe('…')` ekleyin.

`database.tables` içindeki tablo seçenekleri

| Seçenek      | Varsayılan | İşlev                                                                                                                                                                         |
| ------------ | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `indexes`    | yok        | `['price']` veya `{ fields: ['slug'], unique: true }` kullanabilirsiniz. Çevrilebilir alanlardaki benzersiz indeksler her locale için ayrı ayrı uygulanır.                    |
| `autoFill`   | `false`    | Her yazma işleminden sonra çok dilli alanları çevirir. `{ locales, mode, overwriteManual }` kabul eder. `mode` değeri `'complete'` veya `'review'` olabilir.                  |
| `publicRead` | `false`    | `true` tarayıcının tabloyu okumasına izin verir. `{ where, fields }` ile görünen kayıtları ve alanları sınırlayabilirsiniz. Bkz. [Kullanıcı kayıtları](#kullanıcı-kayıtları). |
| `owner`      | yok        | Kullanıcıların kendi kayıtlarını tarayıcıdan düzenlemesine izin verir. Bkz. [Kullanıcı kayıtları](#kullanıcı-kayıtları).                                                      |
| `relations`  | yok        | `include` ile yüklenebilen adlandırılmış ilişkileri tanımlar. Bkz. [Tablo ilişkileri](#tablo-iliskileri).                                                                     |
| `variants`   | `false`    | [Kayıt varyantlarına](#kayıt-varyantları) izin verir.                                                                                                                         |

## Kayıtları okuma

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

- `select` yalnızca belirtilen alanları döndürür. Sonucun tipi de seçilen alanlara göre belirlenir.
- `limit` varsayılan olarak 20, en fazla 100 olabilir. Son sayfada `cursor` değeri `null` olur.
- Her kayıtta `_id`, `_createdAt` ve `_updatedAt` bulunur.

Filtreleme için `eq`, `ne`, `in`, `nin`, `gt`, `gte`, `lt`, `lte`, `exists`, `contains` (büyük/küçük harfe duyarsız), `has` (dizinin değeri içerip içermediğini kontrol eder), `and` ve `or` operatörlerini kullanabilirsiniz.

```ts
where: {
  title: { contains: 'intlayer' }, // translatable: searched in `locale`
  or: [{ slug: 'hello' }, { slug: 'welcome' }],
}
```

URL parametresi gibi güvenilmeyen bir kaynaktan gelen metni kimliğe dönüştürmek için `normalizeId` kullanın. Bileşenlerinizde kaydın tipini `TableRecord` ile belirtin.

```tsx
import type { TableRecord } from "@intlayer/db";

const postId = db.blogPost.normalizeId(searchParams.get("post")); // Id<'blogPost'> | null

const PostTitle = ({ post }: { post: TableRecord<"blogPost"> }) => (
  <h1>{post.title}</h1>
);
```

## Kayıt yazma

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

- `insertMany` tek istekte birden fazla kayıt ekler.
- `update` güncellenen kaydı döndürür. Bu sırada başka biri kaydı değiştirdiyse güncellemeyi reddetmek için `expectedUpdatedAt` parametresini geçin.

`db.batch` tek bir transaction içinde 500'e kadar yazma işlemi gerçekleştirir. Eklenen kaydın `id` değerini aynı gruptaki sonraki işlemlerde kullanabilirsiniz.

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

## Sunucu ve tarayıcı

`createDB()` her ortamda aynı API'yi sunar. Hangi işlemlere izin verileceği kodun çalıştığı ortama bağlıdır.

| İşlem                | Sunucu (Node, Bun, edge, sunucu bileşenleri) | Tarayıcı ve React Native                                                 |
| -------------------- | -------------------------------------------- | ------------------------------------------------------------------------ |
| Okuma                | Tüm tablolar                                 | `publicRead` etkin tablolar ve oturum açmış kullanıcının kendi kayıtları |
| Yazma                | Tüm tablolar                                 | `owner` tanımlı tablolarda oturum açmış kullanıcının kendi kayıtları     |
| Varyant metotları    | Evet                                         | Hayır, `SERVER_ONLY` hatası verir                                        |
| `functions.<name>()` | Handler'ı çalıştırır                         | Endpoint'inizi çağırır                                                   |

Tarayıcıdaki diğer yazma işlemleri henüz istek gönderilmeden `SERVER_ONLY` hatası verir. Sunucu tarafında render yaparken özel tabloları bir loader, sunucu bileşeni veya API rotasında okuyun ve verileri props olarak aktarın.

`createDB` seçenekleri

| Seçenek                    | İşlev                                                                                                       |
| -------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `variant`                  | Tüm okumalarda kullanılan varsayılan varyant (bkz. [Kayıt varyantları](#kayıt-varyantları))                 |
| `schemas`                  | Zod şemalarınız: sunucudaki yazmalar önce yerel olarak doğrulanır, `refine` ve `transform` dahil            |
| `auth`                     | `createEndUserAuth()` ile alınan, oturum açmış kullanıcı (bkz. [Kullanıcı kayıtları](#kullanıcı-kayıtları)) |
| `backendURL`               | Backend URL'si, varsayılan olarak `studio.backendURL`                                                       |
| `clientId`, `clientSecret` | Erişim anahtarı, varsayılan olarak `auth.clientId` ve `INTLAYER_CLIENT_SECRET`                              |

## Kullanıcı kayıtları

Restoran sayfası, profil veya ilan gibi her kaydın bir kullanıcıya ait olduğu durumlarda kullanıcılar kendi kayıtlarını web sitenizden ve React Native uygulamanızdan oluşturabilir, düzenleyebilir ve silebilir. Bunun için ayrı bir API geliştirmeniz gerekmez.

Kullanıcıların oturum açmasını kimlik doğrulama sağlayıcınız yönetir. Intlayer, sağlayıcının verdiği token'ı doğrular. JWT'leri `RS256`, `ES256` veya `EdDSA` ile imzalayan ve açık anahtarlarını yayımlayan her sağlayıcıyı kullanabilirsiniz. Bunlar arasında `jwt` eklentisiyle Better Auth, Clerk, Firebase Auth, Supabase Auth ve Auth0 bulunur. Token'daki `sub` alanı kullanıcı kimliğidir.

<Steps>
<Step number={1} title="Kimlik doğrulama sağlayıcınızı bağlayın">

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

`issuer` ve `audience` değerleri token'lardaki değerlerle tam olarak eşleşmelidir. Bir sağlayıcıdan diğerine geçiş yaparken `jwt` için bir dizi de verebilirsiniz.

</Step>
<Step number={2} title="Her kaydın sahibini belirleyin">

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

- `field`, kullanıcı kimliğini saklayan indekslenmiş bir `z.string()` alanını belirtir.
- `writableFields` kullanıcıların yazabileceği alanları listeler. Diğer alanlara (`ownerId`, `status`) yalnızca sunucunuz yazabilir. Örneğin, incelemeden sonra restoran sayfasını yayımlayan bir `mutation` bu alanları güncelleyebilir.

</Step>
<Step number={3} title="Kullanıcının token'ını istemciye aktarın">

```ts fileName="src/db.ts"
import { createDB, createEndUserAuth } from "@intlayer/db";

export const db = createDB({
  auth: createEndUserAuth({
    getToken: () => authClient.getToken(), // JWT of the signed-in user, or null
  }),
});
```

İstemci token'ı süresi dolana kadar saklar. Sunucuda erişim anahtarı zaten tüm yetkilere sahip olduğu için `auth` dikkate alınmaz.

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

- `ownerId` kayıt eklenirken token'dan alınır ve bir daha değişmez.
- Başka bir kullanıcının kaydında yapılan her işlem `RECORD_NOT_FOUND` döndürür.
- `writableFields` dışındaki bir alana yazmaya çalışırsanız `PERMISSION_DENIED` hatası alırsınız.
- Herkese açık okumalarda `where` ve `orderBy` yalnızca herkese açık alanları kullanabilir.
- Kimlik doğrulama sağlayıcınız erişilemez olduğunda verilmiş token'lar süreleri dolana kadar, en fazla 24 saat çalışmaya devam eder.

## Çok dilli alanlar ve Auto Fill

Varsayılan olarak bir alanın tüm locale'ler için tek bir ortak değeri vardır. Her locale için ayrı bir değer saklamak ve çeviriyi Auto Fill'e bırakmak için alanı `translatable()` içine alın. Slug'lar, fiyatlar ve tarihler yapay zekâya gönderilmez ve yapay zekâ kredisi tüketmez.

```ts
title: translatable(z.string().max(120)),
content: translatable(z.string(), { format: 'markdown' }),
slug: translatable(z.string().regex(/^[a-z0-9-]+$/), { autoFill: false }),
```

| `translatable()` seçeneği                          | İşlev                                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `format` için `'text'`, `'markdown'` veya `'html'` | Studio'de kullanılan editörü ve yapay zekâya verilen talimatı belirler                     |
| `autoFill: false`                                  | Her locale için yalnızca elle girilen bir değer saklar (örneğin yerelleştirilmiş slug'lar) |

`locale` belirtildiğinde çevrilebilir alanın tipi `string` olur. Belirtilmediğinde alan, her locale için bir değer içeren nesnedir.

```ts
// Hand-written translations, in one write
await db.tag.insert({ label: { en: "Database", fr: "Base de données" } });

// Every locale of the title
const post = await db.blogPost.get(postId, { select: ["title"] });
post?.title; // { en: 'Hello world', fr: 'Bonjour le monde', es: '…' }
```

- `locale` ile yazılan metin kaynak değerdir. Tabloda `autoFill` etkinse birkaç saniye içinde diğer dillere çevrilir.
- Başka bir locale için girilen değer elle yapılmış çeviri sayılır. Auto Fill bu değeri yalnızca tabloda `overwriteManual: true` ayarlanmışsa değiştirir.
- Kaynak değiştiğinde Auto Fill kendi çevirilerini yeniler. Elle yapılan çeviriler `stale` olarak işaretlenir.
- `locale` ile okurken istenen değer yoksa sırasıyla `fallbackLocale`, varsayılan locale ve kaynak locale denenir.

Çevrilebilir her alanın durumunu `_translation` içinde almak için `withTranslationStatus: true` geçin. Olası durumlar `source`, `manual`, `auto`, `pending`, `stale` (çeviriden sonra kaynak değişti), `failed` ve `missing` değerleridir.

## Tablo ilişkileri

`id('table')` ile aynı tablodaki veya başka bir tablodaki bir kayda referans tanımlayabilirsiniz. Her yazma işleminde referans verilen kaydın varlığı kontrol edilir.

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

Referans verilen kayıt silindiğinde ne olacağını `onDelete` belirler.

| `onDelete`                | İşlev                                                                        |
| ------------------------- | ---------------------------------------------------------------------------- |
| `'restrict'` (varsayılan) | Başka bir kayıt bu kayda referans verdiği sürece silme işlemi başarısız olur |
| `'cascade'`               | Bu kayda referans veren kayıtlar da silinir                                  |
| `'unlink'`                | İsteğe bağlı alan kaldırılır veya kimlik diziden çıkarılır                   |

`include` ilişkileri aynı istekte, aynı locale ve varyantla yükler.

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

- Ters ilişkilerde `get` bir `{ items, cursor }` sayfası döndürür. `list` ile `{ count: true }` kullanarak kayıt sayısını alabilirsiniz.
- Her istekte en fazla 5 ilişkiyi 2 seviye derinliğe kadar yükleyebilirsiniz.
- Tarayıcıda dahil edilen tablonun da okunabilir olması gerekir (`publicRead` veya `owner`).

## Kayıt varyantları

Bir kaydın, [sözlük varyantları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/variants.md) gibi bazı alanları değiştiren varyantları olabilir. En yaygın kullanım alanı bir başlık veya açıklama için A/B testi yapmaktır.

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

- Varyant yalnızca değiştirdiği alanları saklar. Diğer alanlar ana kayıttan gelir.
- İstenen varyant yoksa ana kayıt döndürülür.
- `variant` bir nesne (`{ tenant: 'school1' }`) veya tercih sırasına göre düzenlenmiş bir liste (`['black_friday', 'short_title']`) de kabul eder. Nesne varyantları yazmak için `variants: { objects: true }` ayarlayın.
- `createDB({ variant: { blogPost: 'short_title' } })` tüm okumalar için varsayılan varyantı belirler.

Testi bitirirken kazanan varyantı korumak için `promoteVariant(postId, 'short_title')`, silmek için `deleteVariant` kullanın.

## Query ve mutation fonksiyonları

`query` ve `mutation` sunucu mantığını bir fonksiyonda toplar. Fonksiyona iletilen argümanları Zod doğrular. Bunları tek bir modülde tanımlayın ve yapılandırmada bu modülü belirtin:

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

Her yerde aynı şekilde çağırın: sunucu bileşenleri, API rotaları, istemci bileşenleri, React Native:

```ts
import { functions } from "@intlayer/db";

await functions.addComment({ postId, body: "Great post!" }, { locale: "en" });
```

- Sunucuda handler aynı süreç içinde çalışır. Tarayıcıda ve React Native'de çağrı, uygulamanıza yapılan bir `POST` isteğidir: handler'lar, zod şemaları ve import'ları istemci bundle'ına hiç girmez.
- `intlayer build`, `functions` tiplerini modülünüzden üretir.
- Handler `{ db, locale, request }` alır. Sunucuda kendi oturumunuzu kontrol etmek için `request` nesnesini çağrı seçeneklerinde geçirin.
- Bir `query` handler'ı yalnızca okuma yetkisi olan bir istemci alır. Atomik yazma işlemleri için `db.batch` kullanın.

Tarayıcı çağrılarını tek bir endpoint'ten karşılayın:

```ts fileName="app/api/intlayer-db/route.ts"
import { createDBHandler } from "@intlayer/db/handler";

export const POST = createDBHandler();
```

- Bu fonksiyonları herkes çağırabilir: oturumu handler içinde kontrol edin.
- React Native'de sayfa origin'i yoktur. Endpoint'i bir kez ayarlayın: `configureDBFunctions({ url: "https://myapp.com/api/intlayer-db", headers: async () => ({ Authorization: `Bearer ${token}` }) })`.
- Sunucuda çağrı, handler'ın değerini olduğu gibi döndürür. Tarayıcıdan yapılan çağrıda değer JSON'dan geçer: bir `Date` string olarak gelir.
- `src/db/functions.ts` dosyasının kendisini istemci kodundan import etmek `SERVER_ONLY` hatasıyla sonuçlanır, böylece bir handler fark edilmeden istemciye gitmez.

## Şema değişiklikleri ve veri geçişleri

`intlayer config push` her tabloyu en son gönderilen sürümüyle karşılaştırır.

- Yeni tablolar, yeni isteğe bağlı alanlar, `default` değeri olan alanlar ve esnetilen kısıtlamalar doğrudan uygulanır.
- Bir alan `translatable` olduğunda mevcut değeri varsayılan locale için korunur.
- Kaldırılan tablolar arşivlenir ve hiçbir zaman silinmez.
- Yeni bir zorunlu alan veya tip değişikliği gibi diğer değişiklikler yalnızca tüm kayıtlar hâlâ geçerliyse uygulanır. Aksi takdirde komut bir veri geçişi ister.

Geçiş dosyalarını `db/migrations` dizininde tutun ve kodunuzla birlikte sürüm kontrolüne ekleyin.

```ts fileName="db/migrations/20261213_rename_published_at.ts"
import { defineMigration, transform } from "@intlayer/db/schema";

export default defineMigration({
  table: "blogPost",
  description: "publishedAt is renamed publishedOn",
  steps: [transform.rename("publishedAt", "publishedOn")],
});
```

Kullanabileceğiniz adımlar `rename`, `wrap`, `unwrap`, `toArray`, `cast`, `toTranslatable`, `fromTranslatable`, `setDefault`, `mapEnum` ve `drop` adımlarıdır. Değişiklik için kendi kodunuz gerekiyorsa `steps` yerine bir `up: (record) => newRecord` fonksiyonu yazın.

## Sık sorulan sorular

<FAQ>

<Question title="Tablolar nerede saklanır? Kendi veritabanımı kullanabilir miyim?">

Intlayer backend'i tabloları Intlayer bulutunda veya [Intlayer'ı kendiniz barındırıyorsanız](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md) kendi sunucunuzda saklar. Kendi SQL veritabanınızı (PostgreSQL, MySQL veya SQLite) bağlama desteği planlanıyor.

</Question>
<Question title="Çevirinin maliyeti nedir?">

Auto Fill planınızdaki yapay zekâ kredilerini kullanır. Yalnızca `translatable()` içine alınan alanlar yapay zekâya gönderilir. Slug'lar, fiyatlar ve tarihler için ücret ödemezsiniz. Maliyeti düşürmek için `autoFill: { locales }` ile hedef dilleri sınırlayın veya elle çevirdiğiniz alanlarda `autoFill: false` ayarlayın. Intlayer'ı kendiniz barındırıyorsanız kendi yapay zekâ anahtarınızı kullanırsınız.

</Question>
<Question title="Ne kadar veri saklayabilirim?">

Planınızın kotasını kuruluşunuzdaki tüm projeler ve ortamlar paylaşır. Ücretsiz planda 100 MB, Premium'da 500 MB alan vardır. Enterprise'da ve kendi sunucunuzda depolama alanı sınırsızdır. Örneğin 10 KB boyutundaki bir makale 5 dilde yaklaşık 50 KB yer kaplar. Böylece 100 MB alana yaklaşık 2.000 makale sığar.

</Question>
<Question title="Kullanıcılarımın oturumunu Intlayer mı açar?">

Hayır. Kullanıcıların oturumunu kimlik doğrulama sağlayıcınız açar. Intlayer bu sağlayıcının verdiği token'ları doğrular. Bkz. [Kullanıcı kayıtları](#kullanıcı-kayıtları).

</Question>
<Question title="Birden fazla kullanıcı aynı kaydı düzenleyebilir mi?">

Tarayıcıdan düzenleyemez. Her kaydın tek sahibi vardır. Ortak düzenleme, kotalar veya başka kurallar için bir `mutation` yazıp sunucunuzdan çağırın. Sunucudaki erişim anahtarı tüm kayıtlara yazabilir.

</Question>
<Question title="Kullanıcıların içeriklerini yayımlanmadan önce nasıl inceleyebilirim?">

[Restoran örneğindeki](#kullanıcı-kayıtları) gibi `status` alanını `writableFields` dışında bırakın ve `publicRead` için bu alana göre filtreleme yapın. Sunucunuz `status: 'published'` değerini ayarlayana kadar ziyaretçiler yeni kayıtları göremez.

</Question>
<Question title="İlişkili tablonun alanlarına göre filtreleme yapabilir miyim?">

Hayır. İki okuma yapın. Önce ilişkili tablodan kimlikleri alın, ardından `in` ile filtreleyin.

```ts
const { items: authors } = await db.author.list({ where: { name: "Ada" } });

const { items: posts } = await db.blogPost.list({
  where: { authorId: { in: authors.map((author) => author._id) } },
});
```

</Question>
<Question title="Gerçek zamanlı güncellemeler, tam metin araması ve toplulaştırma destekleniyor mu?">

Hayır. `contains` büyük/küçük harf ayrımı yapmadan metin içinde arama yapar. `{ count: true }` ise ters ilişkideki kayıtları sayar.

</Question>
<Question title="İstek sınırları nelerdir?">

- Sayfa başına en fazla 100, varsayılan olarak 20 kayıt.
- Toplu işlem başına en fazla 500 işlem.
- İstek başına en fazla 5 ilişki ve 2 seviye derinlik.

</Question>
<Question title="@intlayer/db tarayıcı paketimin boyutunu artırır mı?">

Çok az. Tarayıcı istemcisinin gzip ile sıkıştırılmış boyutu 3 KB'tan küçüktür. `createEndUserAuth` ile yazma kodu yalnızca ilk yazma işleminde indirilir.

</Question>

</FAQ>
