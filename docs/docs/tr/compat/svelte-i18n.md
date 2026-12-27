---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Eklenti `svelteI18n()` olarak yeniden adlandırıldı"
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

Bu `intlayer.config.ts` üretir. Ardından SvelteKit / Vite plugin'lerinize `@intlayer/svelte-i18n/plugin`'den `svelteI18n()` ekleyin: `svelte-i18n`'i `@intlayer/svelte-i18n`'e alias'lar. İçerik kuralında `format: "icu"` ayarlayın: `init` şu anda `i18next` yazıyor, bu da `{name}` ifadesini düz metin olarak basar.

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

Astro ile `astro-intlayer/compat` içindeki entegrasyonu kullanın. `intlayer()` ve Vite eklentisinin yerini alır, `svelte-i18n` importlarınız olduğu gibi kalır:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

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

## Sıkça Sorulan Sorular

<FAQ>

<Question title="svelte-i18n JSON dosyalarımı Intlayer ile koruyabilir miyim?">

Evet. svelte-i18n ICU MessageFormat kullandığından `format: "icu"` ile bir [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) bildirin. Intlayer dosyaları build zamanında okur. Namespace başına tek dosyada `$_('home.title')`, `title` değerini `home.json`'dan okur.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="`addMessages`, `register` ve `waitLocale` Intlayer ile hâlâ çalışır mı?">

Evet, runtime'da fetch edilen kataloglar gibi Intlayer dışında tuttuğunuz mesajlar için. `addMessages()` ICU söz dizimlerini derler, `register()` onları asenkron yükler ve `waitLocale()` loader'lar tamamlandığında resolve olur. Intlayer dictionary'leri bu çağrıların hiçbirine ihtiyaç duymaz ve `$isLoading` her zaman `false`'tur.

</Question>

<Question title="Çeviri eksik olduğunda `$_` ne gösterir?">

svelte-i18n sırasını izler: istenen locale, ardından `init()`'e verilen `fallbackLocale`, sonra `handleMissingMessage` callback'iniz, sonra çağrının `default` değeri ve en son id'nin kendisi. Ekranda `home.title` görmek genellikle hiçbir `home` dictionary'sinde `title` alanı olmadığı anlamına gelir.

</Question>

</FAQ>
