---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: next-intl için uyumluluk adaptörü"
description: "next-intl kodunuzu koruyun ve Intlayer ile sunun: @intlayer/next-intl paketini kurun, import'lar için alias tanımlayın ve adaptörün arka planda neyi değiştirdiğini görün."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - göç
  - uyumluluk
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Eklenti `createNextIntl()` olarak yeniden adlandırıldı"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl: next-intl için uyumluluk adaptörü

Kapsamlı ve ayrıntılı adım adım eğitim için lütfen tam [next-intl Göç Kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-intl_to_intlayer.md) bakın.

- [next-intl Göç Kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-intl_to_intlayer.md)

`next-intl`'den Intlayer'a geçişte uygulamanızın yönlendirmesi ve sözdizimi korunur.

## Ne yapmalı

Deponuzda aşağıdaki komutu yürütün:

```bash
npx intlayer init --interactive
```

Bu, bir `intlayer.config.ts` oluşturacaktır. `next.config.ts` dosyasında, plugin wrapper'ını kullanarak `next-intl` takma adlarını `@intlayer/next-intl`'ye sorunsuzca enjekte edin.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## Arka Planda Neler Olur

Bundler wrapper `next-intl`, `/server`, `/routing`, `/navigation` ve `/middleware` importlarını `@intlayer/next-intl` paketine yönlendirir; böylece `Link`, `redirect` ve `usePathname` de adaptörden gelir. `next-intl` olarak bırakılan import'lar onun tiplerini korur: anahtarların sözlüklerinize göre tiplenmesi için bunları `@intlayer/next-intl` olarak değiştirin.

- **ICU runtime:** Çoğullar (`=0`, `one`, `other`), select/selectordinal, `#` ve biçimlendirilmiş argümanlar (`{ts, date, long}`) çalışır: içerik kuralı bunları build sırasında dönüştürür, adaptör de değerlendirir.
- **`useTranslations()` & `getTranslations()`:** Namespace yoksa anahtarın ilk parçası sözlüğü belirtir. İç içe bir namespace (`about.counter`) bir sözlüğe ve bir anahtar önekine ayrılır.
- **Zengin Biçimlendirme:** `t.rich()` React düğümleri, `t.markup()` ise string döndürür; ikisi de `<tag>chunks</tag>` işaretlemesinden üretilir.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` ve diğer formatter'lar yerel `Intl` kullanır. Adlandırılmış biçimler next-intl yapılandırmanızdan değil, `createFormatter`'a verilen `formats` değerinden okunur.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="next-intl middleware'i Intlayer ile hâlâ çalışır mı?">

Evet. Adapter'daki `createMiddleware`, Intlayer'ın proxy'sini çalıştırır ve `NEXT_LOCALE` cookie'sini de yazar. `routing` argümanı kabul edilir ama yok sayılır: locale'ler, varsayılan locale ve URL modu `intlayer.config.ts`'ten gelir, bunları orada bildirin. Kendi `routing.storage` değerinizi ayarlarsanız plugin'in `NEXT_LOCALE` varsayılanının yerini alır.

</Question>

<Question title="next-intl'den gelen `messages/en.json` dosyalarımı koruyabilir miyim?">

Evet. `format: "next-intl"` ile bir [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) bildirin; bu format `{count, plural, one {# item} other {# items}}` gibi ICU placeholder'larını parse eder. Locale başına tek dosyada her üst düzey key bir namespace'tir.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="next-intl'den geçtikten sonra `useTranslations` key'lerim neden type check edilmiyor?">

Plugin, `next-intl`'i `@intlayer/next-intl`'e yalnızca build zamanında alias'lar ve TypeScript bundler alias'larını takip etmez. Hâlâ `next-intl`'den import eden bir dosya orijinal tipleri korur. Namespace'leri ve key'leri Intlayer dictionary'lerinize karşı kontrol ettirmek için import'u `@intlayer/next-intl` (veya `@intlayer/next-intl/server`) olarak değiştirin.

</Question>

</FAQ>
