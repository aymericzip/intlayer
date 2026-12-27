---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Lingui'den Intlayer'a Geçiş Yapın"
description: "Uyumluluk adaptörünü kullanarak uygulamanızı Lingui'den Intlayer'a nasıl geçireceğinizi öğrenin."
keywords:
  - lingui
  - intlayer
  - göç
  - uyumluluk
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Astro kurulumu eklendi"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Lingui'den Intlayer'a Geçiş Yapın

Lingui'den Intlayer'a geçtiğinizde macro workflow'unuz korunur: macro'lar kalır, mesajları Intlayer'ın JSON derlemesi sunar.

## Ne yapmalı

Başlamak için projede Intlayer'ı başlatın:

```bash
npx intlayer init --interactive
```

Bu `intlayer.config.ts` oluşturur. `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin`'i build'inizde, Intlayer compiler'ından _önce_ çalışacak şekilde tutun. Ardından Vite yapılandırmanıza `@intlayer/lingui/plugin`'den `lingui()` ekleyin: `@lingui/core` ve `@lingui/react`'i `@intlayer/lingui`'ye alias'lar.

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

Astro ile `astro-intlayer/compat` içindeki entegrasyonu kullanın. `intlayer()` ve Vite eklentisinin yerini alır, `@lingui/*` importlarınız olduğu gibi kalır:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## Arka Planda Neler Olur

Lingui macro'ları kullanır (`` t`Hello ${name}` `` ve `<Trans>` gibi) `i18n._(id, values)` gibi runtime çağrılarına derlenir.

Arka Planda:

- **Macro'lar:** Eskisi gibi derlenirler, yani kaynak kodunuz değişmez.
- **Runtime Çeviri:** Alias'lanan `i18n._()`, bir [içerik kuralının](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) kataloglarınızdan oluşturduğu Intlayer sözlüklerini okur. Açık mesaj id'leri kullanın: kaynak metinden üretilen id'ler kataloglarda çözümlenmez.
- **ICU Yetenekleri:** Intlayer'ın ICU parser'ı plural, select ve diğer ICU varyantlarını aynı render çıktısıyla işler.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

Adım adım kurulum için [Lingui geçiş rehberini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_lingui_to_intlayer.md) okuyun.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Lingui `.po` kataloglarımı Intlayer ile koruyabilir miyim?">

Evet. `format: "lingui"` ile bir [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) bildirin. `locales/en/messages.po` gibi bir dosya `messages` dictionary'si olur ve `@lingui/format-json` JSON katalogları da aynı kuralla çalışır.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="`@intlayer/lingui`'ye geçtikten sonra `i18n.load()` hâlâ çalışır mı?">

Evet, fallback olarak. `i18n.load()` veya `loadAndActivate()`'e verilen mesajlar, derlenmiş dictionary'lerde bir id bulunmadığında kullanılır; dictionary'ler önceliklidir. Bu kataloglar bundle'ınızda gönderilmeye devam eder ve adapter geliştirme sırasında uyarı yazar; content rule'unuz bunları kapsadığında import'ları kaldırın.

</Question>

<Question title="Uygulamam neden çeviri yerine kaynak mesajı gösteriyor?">

Id bulunamadı, bu yüzden adapter önce kodunuzda yazılı `message`'a, sonra id'ye geri döner. Olağan neden, kaynak metinden üretilen bir id'dir. Her mesaja kataloğunuzla eşleşen açık bir id verin, örneğin `t({ id: "hero.title", message: "Welcome" })` veya `<Trans id="hero.title">`.

</Question>

</FAQ>
