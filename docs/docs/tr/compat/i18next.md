---
createdAt: 2026-06-13
updatedAt: 2026-12-26
priority: 7
title: "@intlayer/i18next: i18next için uyumluluk adaptörü"
description: "i18next kodunuzu koruyun ve Intlayer ile sunun: @intlayer/i18next paketini kurun, import'lar için alias tanımlayın ve adaptörün arka planda neyi değiştirdiğini görün."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - göç
  - uyumluluk
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Astro kurulumu eklendi"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/i18next: i18next için uyumluluk adaptörü

Ayrıntılı adım adım eğitim için lütfen tam [i18next Göç Kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md) bakın.

- [i18next Göç Kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md)

`@intlayer/i18next`, `i18next`'in temel çalışma zamanı davranışını yeniden üretir: vanilla uygulamalarınız ve dahili modülleriniz aynı söz dizimini korur.

## Ne yapmalı

Başlamak için projede Intlayer'ı başlatın:

```bash
npx intlayer init --interactive
```

Vite kullanıyorsanız, `@intlayer/i18next` importlarını yönlendirmek için Intlayer plugin'ini ekleyin:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

`astro-intlayer` Intlayer Vite eklentisini zaten ekler ve kurulu `@intlayer/i18next` paketini algılar: `i18nextVitePlugin()` eklemeyin. Takma ad, kodunuzdaki `i18next` importlarını korur:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## Arka Planda Neler Olur

`i18nextVitePlugin`, `i18next` importlarını `@intlayer/i18next`'e takma ad olarak atamakta, JSON dosya içeriklerinden bundle şişmesini ortadan kaldırmaktadır.

- **Instance konfigürasyonu:** `createInstance` ad alanı fallback'lerini doğru ayrıştırmakta ve uygularken Intlayer'ın compilation pipeline'ını sözlük alınması için kullanmaktadır.
- **Interpolasyon:** `{{name}}` değişim ve `$t(key)` nesting'i özyinelemeli olarak destekler.
- **Bağlam & Çoğullar:** `key_male` ve `key_one`/`key_other` gibi sonek biçimlerini tanımlar ve standart `Intl.PluralRules` aracılığıyla değerlendirir.
- **Return Nesneleri:** `returnObjects: true` modu güvenli şekilde Intlayer sözlüklerinden ağaçları ayıklar.
- **Tipleme:** `getFixedT` anahtarları ve dönüş tipleri Intlayer sözlüklerinizden gelir. i18next'in `CustomTypeOptions['fallbackNS']` ayarında tanımlanan ad alanlarının anahtarları da tip kontrolünden geçer.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="`@intlayer/i18next`'e geçtikten sonra `t()` neden key'i döndürüyor?">

Adapter derlenmiş dictionary'lerinizde eşleşen bir kayıt bulamadı. Her i18next namespace'i bir dictionary key'idir; bu adda bir dictionary olduğundan ve key'i içerdiğinden emin olun. Varsayılan `translation` namespace'i için adapter, locale başına tek dosyadan oluşturulan `index` dictionary'sine geri döner. `resources` seçeneği yok sayılır, bu yüzden `init()`'e verilen mesajlar asla okunmaz.

</Question>

<Question title="i18next backend ve dil algılama plugin'leri Intlayer ile çalışır mı?">

Adapter bunları yükleme veya algılama için kullanmaz. Mesajlar build zamanında derlenen dictionary'lerden gelir, yani `i18next-http-backend`'in fetch edeceği bir şey yoktur ve kaldırabilirsiniz. Bir dil algılayıcının `detect()` metodu asla çağrılmaz: dili `lng` seçeneği veya `i18next.changeLanguage()` ile ayarlayın. `use()` ile kaydedilen logger plugin'leri yine uygulanır.

</Question>

<Question title="i18next JSON çeviri dosyalarımı Intlayer ile koruyabilir miyim?">

Evet. `{{name}}` placeholder'larının parse edilmesi için bir [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md)'u `format: "i18next"` ile bu dosyalara yönlendirin. Intlayer dosyaları build zamanında okur ve geliştirme sırasında izler.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale, key }) => `./locales/${locale}/${key}.json`,
  },
],
```

</Question>

</FAQ>
