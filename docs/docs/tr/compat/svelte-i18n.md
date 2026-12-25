---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Svelte I18n'den Intlayer'a Geçiş Yapın"
description: "Uyumluluk adaptörünü kullanarak Svelte uygulamanızı svelte-i18n'den Intlayer'a nasıl geçireceğinizi öğrenin."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - göç
  - uyumluluk
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Svelte I18n'den Intlayer'a Geçiş Yapın

Svelte uygulamanızı `svelte-i18n`'den Intlayer'a taşımak uyumluluk adaptörünü kullanarak bir an alır.

## Ne yapmalı

Projenizde init komutunu çalıştırın:

```bash
npx intlayer init --interactive
```

Bu `intlayer.config.ts` üretir. Ardından SvelteKit / Vite plugin'lerinize `@intlayer/svelte-i18n/plugin`'den `svelteI18nVitePlugin()` ekleyin: `svelte-i18n`'i `@intlayer/svelte-i18n`'e alias'lar. İçerik kuralında `format: "icu"` ayarlayın: `init` şu anda `i18next` yazıyor, bu da `{name}` ifadesini düz metin olarak basar.

## Arka Planda Neler Olur

svelte-i18n, store'lar (`$_`, `$t`, `$format` vb.) ve ICU MessageFormat üzerine kuruludur.

Arka Planda:

- **Store'lar:** `@intlayer/svelte-i18n` bunları yeniden uygular. `$_`, geçerli locale'den türetilen ve bir Intlayer resolver döndüren bir store'dur.
- **Anahtarlar:** `$_('home.title')` gibi düz bir anahtarda ilk segment Intlayer sözlüğünü belirtir.
- **ICU Sözdizimi:** Paylaşılan ICU resolver, `intl-messageformat` gibi ayrıştırır.
- **Formatter'lar:** `$date`, `$time` ve `$number`, önbelleğe alınmış `Intl.DateTimeFormat` / `Intl.NumberFormat` örneklerini kullanır ve adlandırılmış formatlarınıza uyar.
- **Babel/SWC Analizi:** Intlayer analyzer'ı, hangi sözlükleri ve alanları kullandığınızı bilmek için build zamanında `.svelte` dosyalarınızdaki store çağrılarını (`$_`) okur.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

Adım adım kurulum için [svelte-i18n geçiş rehberini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_svelte-i18n_to_intlayer.md) okuyun.
