---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "React Intl'den Intlayer'a Geçiş Yapın"
description: "Uyumluluk adaptörünü kullanarak React uygulamanızı react-intl'den Intlayer'a nasıl geçireceğinizi öğrenin."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - göç
  - uyumluluk
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# React Intl'den Intlayer'a Geçiş Yapın

Uyumluluk adaptörü ICU MessageFormat'ı ve `react-intl`'in (FormatJS) tüm `Formatted*` bileşenlerini destekler; React uygulamanızı Intlayer'a taşıyabilirsiniz.

## Ne yapmalı

Projede başlatma komutunu çalıştırarak başlayın:

```bash
npx intlayer init --interactive
```

Vite ile `reactIntlVitePlugin()` ekleyin: build sırasında `react-intl`'i `@intlayer/react-intl`'e yönlendirir. Başka bir bundler'da, örneğin Next.js ile, import'ları kendiniz değiştirin ve bundler'ınızın Intlayer eklentisini ekleyin (`next-intlayer/server`'dan `withIntlayer`).

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import reactIntlVitePlugin from "@intlayer/react-intl/plugin";

export default defineConfig({
  plugins: [react(), reactIntlVitePlugin()],
});
```

## Arka Planda Neler Olur

`IntlProvider`'ınızı `messages` prop'u olmadan korursunuz: build anahtarları çıkarır, mesajlar çalışma zamanında Intlayer sözlüklerinden gelir. `react-intl` olarak bırakılan import'lar onun tiplerini korur: mesaj id'lerini tiplemek için `@intlayer/react-intl`'den import edin.

- **ICU MessageFormat:** Intlayer, ICU çoğullaştırmasını, seçimini, tarih/sayı biçimlendirmesini ve zengin metin etiketlerini doğal olarak destekleyen `resolveMessage(..., 'icu')` çözümleyicisini kullanır.
- **Method & JSX Çağırıcılar:** `intl.formatMessage({ id: 'a.b' })` ve `<FormattedMessage id="a.b">` Intlayer compiler plugin'leri (`@intlayer/babel` / `@intlayer/swc`) tarafından tanımlanır, düz noktalı anahtarlar dönüştürülür, böylece ilk segment Intlayer sözlük anahtarına doğru çözülür.
- **Formatter'lar:** `<FormattedNumber>`, `<FormattedDate>`, vb., `Intl` kullanan yerel `core/formatters`'a köprü atılmaktadır.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

Adım adım kurulum için [react-intl geçiş rehberini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_react-intl_to_intlayer.md) okuyun.
