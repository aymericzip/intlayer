---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: getIntlayer Fonksiyonu Dokümantasyonu | intlayer
description: "getIntlayer ile bir sözlüğün bir locale için içeriğini her yerde okuyun; senkron olarak ya da talep üzerine tek bir locale yüklemek için await ile."
keywords:
  - getIntlayer
  - dictionary
  - content
  - selector
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
  - JavaScript
  - TypeScript
slugs:
  - doc
  - packages
  - intlayer
  - getIntlayer
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Sonuç, talep üzerine tek bir locale yüklemek için await ile beklenebilir; getIntlayerAsync'in yerini alır"
  - version: 9.5.12
    date: 2026-09-28
    changes: "Locale verilmediğinde varsayılan locale'den önce isteğin locale'i veya saklanan locale çözümlenir"
  - version: 9.4.0
    date: 2026-08-23
    changes: "İlk dokümantasyon"
author: aymericzip
---

# Belgelendirme: `intlayer`'de `getIntlayer` Fonksiyonu

## Açıklama

`getIntlayer` işlevi bir anahtar (key) ile bir sözlüğü seçer ve içeriğini belirli bir yerel ayar için yorumlanmış şekilde döndürür. `useIntlayer` hook'unun framework-agnostik karşılığıdır: aynı içerik, aynı seçiciler, ancak React context'in kullanılamadığı her yerde kullanılabilir, Node scriptleri, server işlevleri, route loaders, metadata builders, Express/Fastify handlers, testler.

Intlayer tarafından `.intlayer/` içinde oluşturulan sözlükleri okur, bu nedenle `key` argümanı sizin kendi içerik bildirimlerinizden türü belirlenmiş ve otomatik tamamlanmıştır, ve döndürülen nesne her yaprakta tam olarak türü belirlenmiştir.

**Ana Özellikler:**

- Türü belirlenmiş sözlük anahtarları ve türü belirlenmiş döndürülen içerik
- Her içerik düğümünü yorumlar (`t()`, `enu()`, `cond()`, `insert()`, `nest()`, `md()`, `html()`, `file()`, `gender()`)
- Yerel ayarı veya seçici nesnesini kabul eder (koleksiyonlar, varyantlar)
- Senkron okunur ya da talep üzerine tek bir locale yüklemek için await ile beklenir
- Sonuçlar `key + locale + selector` başına bellekte tutulur
- Geliştirme sırasında sözlük eksik olduğunda, kilitlenmek yerine güvenli bir proxy'ye geri döner

## Fonksiyon İmzası

```typescript
getIntlayer(
  key: DictionaryKeys,                        // Gerekli
  localeOrSelector?: LocalesValues | DictionarySelector, // İsteğe bağlı
  plugins?: Plugins[]                         // İsteğe bağlı
): AwaitableContent<DeepTransformContent<...>>
```

## Parametreler

- `key: DictionaryKeys`
  - **Açıklama**: İçerik dosyalarınızda bildirilen sözlüğün anahtarı.
  - **Tür**: `DictionaryKeys`, bildirilen her sözlük anahtarının birleşimi.
  - **Gerekli**: Evet

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **Açıklama**: İçeriği yorumlamak için kullanılacak yerel ayar veya [dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md) için bir seçici nesnesi.
    - `'fr'`: bir yerel ayar
    - `{ item: 2 }`: bir [koleksiyon](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/collections.md) öğesi (`item` öğesini atlayarak tüm öğeleri dizi olarak alabilirsiniz)
    - `{ variant: 'black-friday' }`: adlandırılmış bir [varyant](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/variants.md) (varsayılan olanı almak için atlayın)
    - `{ variant: { id: 'prod_abc', userId: '123' } }`: yapılandırılmış bir varyant
    - Herhangi bir seçici yerel ayar taşıyabilir: `{ item: 2, locale: 'fr' }`
  - **Tür**: `LocalesValues | DictionarySelector`
  - **Gerekli**: Hayır (İsteğe bağlı). Verilmezse [Locale olmadan](#locale-olmadan) bölümüne bakın.

- `plugins: Plugins[]`
  - **Açıklama**: Temel yorumlayıcı eklentilerinin yerini alan özel düğüm dönüştürücüleri. Yalnızca ileri kullanım için; varsayılan davranışı korumak için atlayın.
  - **Tür**: `Plugins[]`
  - **Gerekli**: Hayır (İsteğe bağlı)

### Döndürülen Değerler

- **Tür**: Sözlüğünüzün deklarasyonundan yazılan, yorumlanan içerik.
- **Açıklama**: Sözlüğünüzün `content` alanını yansıtan bir nesne; burada her Intlayer düğümü, istenen locale için nihai değerine çözülmüştür. Ayrıca `await` ile beklenebilir; bu durumda düz içerik nesnesini döndürür, bkz. [await ile içerik okuma](#await-ile-icerik-okuma).

## Örnek Kullanım

### Temel Kullanım

```typescript fileName="src/app.content.ts" codeFormat="typescript"
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      tr: "Merhaba",
      en: "Hello",
      fr: "Bonjour",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app", "fr"); // "Bonjour"
```

### Locale olmadan

Hiçbir locale verilmediğinde `getIntlayer` doğrudan varsayılan locale'e düşmez. Sırasıyla şunları çözümler:

1. **Geçerli isteğin locale'i**, sunucuda, isteği bir Intlayer entegrasyonu işlediğinde: `express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `adonis-intlayer` ve `elysia-intlayer` middleware'leri, `remix-intlayer` ve `astro-intlayer` middleware'leri ve React Server Components içindeki `IntlayerProvider` / `setLocale`. Her istek kendi cookie'lerinden ve header'larından çözümlenir, bu nedenle eşzamanlı kullanıcılar asla aynı locale'i paylaşmaz.
2. **Tarayıcıda saklanan locale** (cookie, `localStorage`, `sessionStorage`), yani bir dil değiştiricinin kaydettiği locale.
3. [Yapılandırmanızda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) tanımlanan **`defaultLocale`**.

- [Yapılandırmanızda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

```typescript
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app"); // İsteğin locale'i, yoksa saklanan, yoksa varsayılan locale
```

Aynı çözümleme `getDictionary` için, [build eklentilerinin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) yeniden yazdığı çağrılar için ve bir provider dışında render edilen `useIntlayer` / `useDictionaryDynamic` için de geçerlidir. Açıkça verilen bir locale her zaman önceliklidir.

- [build eklentilerinin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)

> `getIntlayer` reaktif değildir: bir locale değişikliğinden sonra yeni locale'i okumak için onu tekrar çağırın. Sunucuda render edilen bir sayfada, herhangi bir provider dışında yapılan bir çağrı sunucuda varsayılan locale'i, tarayıcıda ise saklanan locale'i render eder ve bu bir hydration mismatch'e yol açabilir. Bu durumda framework'ünüzün provider'ını ekleyin veya locale'i verin.

### await ile içerik okuma

`getIntlayer` sonucu `await` ile beklenebilir.

```ts
const content = getIntlayer("my-key", "fr"); // İçeriği Fransızca olarak alır; sayfanın yüklediği chunk tüm locale'leri içerir

const content = await getIntlayer("my-key", "fr"); // İçeriği Fransızca olarak dinamik import ile alır; chunk'ta yalnızca gereken locale yüklenir
```

- **Yalnızca istenen locale yüklenir.** `dynamic` veya `fetch` [import modundaki](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md#ice-aktarım-modu-(import-mode)>) sözlükler için [build eklentileri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md), `await getIntlayer(...)`, `getIntlayer(...).then(...)` ve `Promise.all([getIntlayer(...), ...])` çağrılarını, tüm locale'leri bundle'a eklemek yerine sözlüğün o locale'e ait chunk'ını yükleyecek şekilde yeniden yazar. Diğer çağrılar ve `static` sözlükler bundle'daki sözlüğü okumaya devam eder.

- [import modu](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md#ice-aktarım-modu-(import-mode)>)
- [build eklentileri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)

> İçeriğin rendering dışında okunduğu yerlerde kullanın: metadata oluşturucular, route `head`, loader'lar, server function'lar.

```typescript
import { getIntlayer } from "intlayer";

export const generateMetadata = async ({ params }) => {
  const { locale } = await params;
  const { title, description } = await getIntlayer("page-metadata", locale);

  return { title, description };
};
```

Birden fazla sözlüğü sırayla beklemek yerine `Promise.all` ile paralel okuyun:

```typescript
const [metadata, navigation] = await Promise.all([
  getIntlayer("page-metadata", locale),
  getIntlayer("navigation", locale),
]);
```

> `await` düz bir içerik nesnesi döndürür. `await` olmadan döndürülen değer senkron olarak okunabilir kalır, bu yüzden mevcut kod değişmez.
>
> Sonucu cast etmek için beklenen değeri cast edin (`(await getIntlayer('doc-data', locale)) as Section`) ya da `Promise.all` içinde `PromiseLike<Section>` türüne cast edin.

### Bir sunucu işleyicisinin içinde

```typescript fileName="src/routes/greeting.ts" codeFormat="typescript"
import { getIntlayer, getLocale } from "intlayer";

export const greetingHandler = async (request: Request) => {
  const locale = await getLocale({
    getHeader: (name) => request.headers.get(name) ?? undefined,
  });

  const { title } = getIntlayer("app", locale);

  return Response.json({ title });
};
```

### Seçici ile (collections ve variants)

```typescript
import { getIntlayer } from "intlayer";

// Bir collection öğesi
const secondPost = getIntlayer("blog-post", { item: 2, locale: "fr" });

// Collection'ın tüm öğeleri, sıralı bir dizi olarak
const allPosts = getIntlayer("blog-post", { locale: "fr" });

// Adlandırılmış bir variant
const banner = getIntlayer("banner", { variant: "black-friday", locale: "fr" });
```

## Davranış Notları

### Önbellekleme

Sonuçlar, `key + locale + selector` ile anahtarlanan bir modül seviyesi önbelleğinde memoize edilir. `getIntlayer("app", "fr")` işlemini tekrar tekrar çağırmak sözlüğü bir kez yorumlar ve daha sonra aynı nesneyi döndürür.

### Eksik sözlükler

Geliştirme sırasında, oluşturulmuş bir sözlüğü olmayan bir anahtarı istediğinizde, bir uyarı bir kez kaydedilir ve güvenli bir fallback proxy döndürülür: `content.title` öğesini okuduğunuzda hata atmak yerine `"app.title"` dizesini verir. Bu, eksik bildirim düzeltilirken bir sayfanın kullanılabilir kalmasını sağlar. Sözlüğün oluşturulması için Intlayer build'ini (veya geliştirme sunucusunu) çalıştırın.

### Bundle boyutu

Senkron okunduğunda `getIntlayer` birleştirilmiş sözlüğü okur; bu sözlük **her** locale'i içerir. İstemci bundle'larında, [build eklentileri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) çağrıyı yeniden yazarak yalnızca gerekli içeriğin gönderilmesini sağlar. Talep üzerine tek bir locale yüklemek için [çağrıyı await ile bekleyin](#await-ile-icerik-okuma).

- [build eklentileri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)

## İlgili Fonksiyonlar

- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getDictionaryAsync.md)
- [`getDictionary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getDictionary.md)
- [`useIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/useIntlayer.md)

## TypeScript

```typescript
function getIntlayer<
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): AwaitableContent<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
>;

/** Senkron okunabilir ve await ile aynı içeriğe çözülür */
type AwaitableContent<Content> = Content extends object
  ? Content & PromiseLike<Content>
  : Content;
```
