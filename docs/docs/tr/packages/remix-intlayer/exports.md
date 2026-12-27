---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: remix-intlayer Paketi Dokümantasyonu
description: Remix 3 uygulamaları için uluslararasılaştırma (i18n) sağlayan remix-intlayer paketi dışa aktarım dokümantasyonu.
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - intlayer
  - uluslararasılaştırma
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "`setVariant`, `serializeLocaleCookies`, `remix-intlayer/flags` ve `remix-intlayer/analytics` alt yolları eklendi ve `useIntl` dönüş değeri belgelendi"
  - version: 9.12.0
    date: 2026-12-12
    changes: "`remix-intlayer/navigation` ve `remix-intlayer/jsx-runtime` subpath'leri eklendi"
  - version: 9.5.5
    date: 2026-09-19
    changes: "remix-intlayer dışa aktarımları başlangıç dokümantasyonu"
author: aymericzip
---

# remix-intlayer Paketi

`remix-intlayer` paketi, Intlayer'ı Remix 3 uygulamalarına entegre etmek için gerekli araçları sağlar. İstek yerel ayarını algılamak için ara yazılım (middleware), istek bağlamı erişimi ve sözlükleri almak ile yerel ayarları yönetmek için hook'lar içerir.

## Kurulum

```bash
npm install remix-intlayer
```

## Paket Dışa Aktarılanları

### Ara Yazılım (Middleware)

İçe aktarma:

```tsx
import { intlayer } from "remix-intlayer";
```

| Dışa Aktarım | Tür                    | Açıklama                                                                                                 | İlgili Doküman                                                                                                                       |
| ------------ | ---------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `intlayer`   | Ara Yazılım Fonksiyonu | İstek yerel ayarını algılayan, yönlendirmeleri yöneten ve istek bağlamını dolduran Remix 3 ara yazılımı. | [intlayer Ara Yazılımı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/remix-intlayer/intlayerMiddleware.md) |

### Bağlam Depolama

İçe aktarma:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| Dışa Aktarım                | Tür                            | Açıklama                                                                                                                             | İlgili Doküman                                                                                                        |
| --------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | RequestContext Anahtarı / Depo | Remix 3 istek bağlamından (`context.get(Intlayer)`) Intlayer durumunu almak için kullanılan istek bağlamı anahtarı.                  | [Intlayer Bağlamı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`                       | Doğrudan istek bağlamına yüklenen özellik adı (`'intlayer'`); `context.intlayer` ve `context.get(Intlayer)` üzerinden erişim sağlar. | -                                                                                                                     |

### Hook'lar

İçe aktarma:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| Dışa Aktarım    | Tür  | Açıklama                                                                                                                             | İlgili Doküman                                                                                                                 |
| --------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `useIntlayer`   | Hook | Geçerli istek yerel ayarına göre anahtarla belirtilen sözlük içeriğini alır ve işler.                                                | [useIntlayer Hook'u](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | Hook | Önceden içe aktarılmış bir sözlük nesnesinden geçerli istek yerel ayarına karşılık gelen içeriği döner.                              | [useDictionary Hook'u](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | Hook | Geçerli istek yerel ayarına, varsayılan yerel ayara ve projede yapılandırılmış kullanılabilir yerel ayarlar listesine erişim sağlar. | [useLocale Hook'u](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/remix-intlayer/useLocale.md)         |

### Yardımcı Programlar

İçe Aktar:

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| İşlev                    | Açıklama                                                                                                                                                             | İlgili Doküman |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| `createLocaleRouting`    | İstek, yapılandırma ve seçeneklere göre yerel ayar yönlendirme kararlarını (`redirect`, `rewrite` veya `pass`) hesaplayan saf işlev.                                 | -              |
| `getIntlayerState`       | React bileşenlerinin dışındaki `AsyncLocalStorage` istek kapsamından geçerli `IntlayerState` (`locale`, `defaultLocale`, `availableLocales`) değerini okur.          | -              |
| `setVariant`             | İşlenen isteğin ortam varyantını ayarlar: o isteğin sonraki her `useIntlayer` / `useDictionary` çağrısı, React `IntlayerProvider`'ın `variant` prop'u gibi onu okur. | -              |
| `serializeLocaleCookies` | Bir locale'i saklayan `document.cookie` dizelerini döndürür. Bunları, gezinmeden önce yazan bir dil değiştirici client entry'sine geçirin.                           | -              |
| `getAnalyticsProps`      | İşlenen istek için `IntlayerAnalytics` client entry'sinin prop'ları: `intlayer.config.ts` istemci ayarları, locale, ziyaretçi ve deneyler.                           | -              |

### Formatlayıcılar (remix-intlayer/format)

İçe aktarma:

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| Hook              | Açıklama                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| `useIntl`         | `{ intl, subscribe }` döndürür: `intl`, isteğin locale'ine bağlı önbelleklenmiş Intl'dir. Aşağıdaki nota bakın.   |
| `useDate`         | Geçerli yerel ayara önceden bağlanmış bir tarih biçimlendirme işlevi döndürür (`Intl.DateTimeFormat`).            |
| `useNumber`       | Geçerli yerel ayara önceden bağlanmış bir sayı biçimlendirme işlevi döndürür (`Intl.NumberFormat`).               |
| `useCurrency`     | Geçerli yerel ayara önceden bağlanmış bir para birimi biçimlendirme işlevi döndürür.                              |
| `usePercentage`   | Geçerli yerel ayara önceden bağlanmış bir yüzde biçimlendirme işlevi döndürür.                                    |
| `useRelativeTime` | Geçerli yerel ayara önceden bağlanmış bir göreli zaman biçimlendirme işlevi döndürür (`Intl.RelativeTimeFormat`). |
| `useList`         | Geçerli yerel ayara önceden bağlanmış bir liste biçimlendirme işlevi döndürür (`Intl.ListFormat`).                |
| `useUnit`         | Geçerli yerel ayara önceden bağlanmış bir birim biçimlendirme işlevi döndürür.                                    |
| `useCompact`      | Geçerli yerel ayara önceden bağlanmış bir kompakt sayı biçimlendirme işlevi döndürür (ör. `1.5K`).                |

`useIntl()` `{ intl, subscribe }` döndürür; `react-intlayer` ise Intl nesnesinin kendisini döndürür. Destructure edin: `const { intl } = useIntl();`. `subscribe`, tarayıcıda locale değiştiğinde yeni bir `intl` ile geri çağırır. Sunucu bileşeni istek başına bir kez render edilir: `intl`'i doğrudan okuyun.

### HTML Yardımcı Programları (remix-intlayer/html)

İçe aktarma:

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| Dışa Aktarım      | Tür        | Açıklama                                                        |
| ----------------- | ---------- | --------------------------------------------------------------- |
| `renderHTML`      | `Function` | HTML düğümlerini oluşturmak için bağımsız yardımcı işlev.       |
| `useHTML`         | `Hook`     | HTML sağlayıcı bağlamını ve yapılandırmasını alma hook'u.       |
| `useHTMLRenderer` | `Hook`     | Önceden yapılandırılmış bir HTML oluşturucu işlevi alma hook'u. |

### Markdown Yardımcı Programları (remix-intlayer/markdown)

İçe aktarma:

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| Dışa Aktarım          | Tür        | Açıklama                                                            |
| --------------------- | ---------- | ------------------------------------------------------------------- |
| `compileMarkdown`     | `Function` | Markdown dizelerini yapılandırılmış bir temsile derler.             |
| `renderMarkdown`      | `Function` | Markdown içeriğini çıktı düğümlerine dönüştürür.                    |
| `parseMarkdown`       | `Function` | Ham Markdown içeriğini bir AST'ye ayrıştırır.                       |
| `useMarkdown`         | `Hook`     | Markdown sağlayıcı bağlamını alma hook'u.                           |
| `useMarkdownRenderer` | `Hook`     | Önceden yapılandırılmış bir Markdown oluşturucu işlevi alma hook'u. |

### Yerelleştirilmiş navigasyon

Linkleri ve redirect'leri isteğin diline göre yerelleştirir: `/about` `/fr/about` adresine gider. Bkz. [Uluslararasılaştırılmış Bağlantılar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_remix_3.md).

| Dışa Aktarım (`remix-intlayer/navigation`) | Açıklama                                                                                                      |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `localize`                                 | `redirect` (`remix/response/redirect`) gibi bir fonksiyonu, hedefleri isteğin dilini izleyecek şekilde sarar. |

```tsx
import { localize } from "remix-intlayer/navigation";
```

`<a>` öğelerinizin `href` değerini render sırasında yerelleştirmek için `tsconfig.json` içinde `"jsxImportSource": "remix-intlayer"` (`remix-intlayer/jsx-runtime`) ayarlayın.

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| Export                  | Açıklama                                                                                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `useFlag` / `getFlag`   | İsteğin ziyaretçisi için `intlayer.config.ts` içindeki bir flag'in değeri: `INTLAYER_VISITOR` cookie'si, locale, yol, ülke, cihaz ve `?intlayer_force=` ile zorlanan değerler. |
| `useFlags` / `getFlags` | İsteğin ziyaretçisi için anahtara göre tüm flag'lerin değerleri.                                                                                                               |

`intlayer()` middleware'i her isteğin ziyaretçisini belirler. `INTLAYER_VISITOR` cookie'si yalnızca bir flag veya deney ziyaretçi kimliğini okuduğunda yazılır.

### Analytics (remix-intlayer/analytics)

`@intlayer/analytics` paketini kurun, ardından sunucuda okunan prop'larla client entry'yi dokümanda render edin:

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| Export              | Açıklama                                                                                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | Tarayıcıda analytics istemcisini başlatan client entry: sayfa görüntülemeleri, locale değişiklikleri ve içerik gösterimleri.                          |
| `useTracker`        | Bir client entry'den hedef kaydetmek için `{ track }` döndürür: `track('signup', { value: 49 })`. Sunucuda ve analytics kapalıyken hiçbir şey yapmaz. |

Ayarlar sunucudan prop olarak gelir, bu yüzden tarayıcı yapılandırmayı hiç okumaz. `remix-intlayer`'ı asset server ile sunun (`allowPackages`).

### Görsel editör (remix-intlayer/editor)

`@intlayer/editor` paketini kurun, ardından sunucuda okunan prop'larla client entry'yi dokümanda render edin:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| Export           | Açıklama                                                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `IntlayerEditor` | Sayfayı görsel editöre ve Intlayer Studio'ya bağlayan client entry. Sayfa bir frame içinde değilse hiçbir şey yüklemez. |

`getEditorProps`, `remix-intlayer` paketinden gelir. `remix-intlayer`'ı asset server ile sunun (`allowPackages`).

### Tipler

İçe Aktar:

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| Tip                         | Açıklama                                                                                                         |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `IntlayerState`             | Remix istek bağlamında saklanan `locale`, `defaultLocale` ve `availableLocales` değerlerini tutan durum nesnesi. |
| `IntlayerMiddlewareOptions` | `intlayer()` ara yazılımına geçirilen yapılandırma seçenekleri.                                                  |
| `LocaleRoutingOptions`      | Yerel ayar önekini, algılamayı ve yönlendirmeleri özelleştiren seçenekler.                                       |
| `LocaleRoutingAction`       | Yönlendirme kararını temsil eden ayrılmış birleşim: `redirect`, `rewrite` veya `pass`.                           |
| `LocaleRoutingRequest`      | `createLocaleRouting` için gereken en az istek gösterimi.                                                        |
| `UseLocaleResult`           | `locale`, `defaultLocale` ve `availableLocales` içeren `useLocale()` dönüş türü.                                 |
