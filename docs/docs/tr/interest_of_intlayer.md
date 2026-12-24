---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "Neden Intlayer? Diğer i18n kütüphanelerine göre avantajları"
description: Projelerinizde Intlayer kullanmanın yararlarını ve avantajlarını keşfedin. Intlayer'ın diğer framework'ler arasında neden öne çıktığını anlayın.
keywords:
  - Yararlar
  - Avantajlar
  - Intlayer
  - Framework
  - Karşılaştırma
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "Alternatifler yerine neden Intlayer bölümü eklendi"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Derleyici Sürümü"
  - version: 5.8.0
    date: 2025-08-19
    changes: "Karşılaştırma tablosu güncellendi"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# Neden Intlayer'ı Düşünmelisiniz?

<iframe title="i18n hakkında her şey: Web uluslararasılaştırmasının tam rehberi" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Intlayer Nedir?

**Intlayer**, JavaScript geliştiricileri için özel olarak tasarlanmış bir uluslararasılaştırma (i18n) kütüphanesidir. İçeriğinizi kodunuzun her yerinde bildirmenize olanak tanır. Çok dilli içerik bildirimlerini yapılandırılmış sözlüklere dönüştürerek kodunuza kolayca entegre edilmesini sağlar. TypeScript kullanan **Intlayer**, geliştirme sürecinizi daha güçlü ve verimli hale getirir.

## Neden Alternatifler Yerine Intlayer?

`next-intl` veya `i18next` ile karşılaştırıldığında Intlayer şu optimizasyonları yerleşik olarak sunar:

<AccordionGroup>
<Accordion header="Paket Boyutu (Bundle size)">

Bir sayfa, JSON dosyalarının tamamını değil yalnızca kullandığı içeriği yükler. Böylece **bundle ve sayfa boyutu %50'ye kadar küçülür**.

![13 Next.js i18n kurulumunda sayfa başına indirilen JavaScript, static ve scoped dynamic: i18n'siz 144,3 KB'a karşılık next-intlayer ile 145,2 KB'tan tolgee ile 281,4 KB'a kadar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="Bakım Kolaylığı">

İçerik özellik bazında ayrılır, bu da büyük uygulamaların **bakımını kolaylaştırır**: tüm içeriği gözden geçirmeden bir özellik klasörünü çoğaltın veya silin. Intlayer ayrıca **tamamen tiplidir**, böylece içerik doğru kalır.

</Accordion>
<Accordion header="AI Ajanı">

İçeriğin bileşenin yanında durması, bir büyük dil modelinin (LLM) ihtiyaç duyduğu **bağlamı azaltır**. Yapay zeka ajanları ayrıca eksik çevirileri bulan bir **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)** ve **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)** kullanabilir.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)

</Accordion>
<Accordion header="Özellik">

Diğer i18n çözümlerinde olmayan özellikler: [Markdown desteği](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md), [harici içerik çekme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/function_fetching.md), [dosyadan içerik yükleme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/file.md), [canlı içerik güncelleme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/live.md), [görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) ve daha fazlası.

- [Markdown desteği](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md)
- [harici içerik çekme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/function_fetching.md)
- [dosya içeriği yükleme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/file.md)
- [canlı içerik güncelleme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/live.md)
- [görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Otomasyon">

CI/CD pipeline'ınızda istediğiniz LLM ile, kendi yapay zeka sağlayıcınızın fiyatıyla çeviri yapın. Bir **derleyici** içeriği otomatik çıkarır, [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) ise **arka planda çeviri** yapmanıza yardımcı olur.

- [web platformu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
<Accordion header="Performans">

Büyük JSON dosyalarını bileşenlere bağlamak performansı ve tepkiselliği düşürebilir. Intlayer içerik yüklemeyi build sırasında optimize eder.

</Accordion>
<Accordion header="Geliştirici Olmayanlarla Ölçeklenme">

Self-hosted **[görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)** ve **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)**, çevirmenlerin, metin yazarlarının ve ekip arkadaşlarının içeriği **gerçek zamanlı** yönetmesini sağlar. İçerik yerelde, uzakta veya her ikisinde saklanır.

- [görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
<Accordion header="Çapraz Framework Tasarımı">

Birden çok framework (React, React Native, Vue, Angular, Svelte vb.) mü kullanıyorsunuz? Intlayer **başlıca frontend framework'lerinde tek bir sözdizimi ve uygulama** sunar; içerik tanımlarını design system, uygulamalar ve backend arasında paylaşabilirsiniz.

</Accordion>
</AccordionGroup>

## Intlayer Neden Oluşturuldu?

Intlayer, `next-intl`, `react-i18next`, `react-intl`, `next-i18next` ve `vue-i18n` gibi yaygın i18n kütüphanelerinin ortak sorununu çözer: içeriği tek bir merkezi yerde yönetirler. Örneğin:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Veya burada namespace kullanarak:

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

Bu mimari geliştirmeyi yavaşlatır ve codebase'in bakımını zorlaştırır:

1. **Oluşturulan her yeni bileşen için şunları yapmalısınız:**
   - `locales` klasöründe yeni kaynağı/namespace'i oluşturun
   - Sayfanıza yeni namespace'i import etmeyi unutmayın
   - İçeriğinizi çevirin (genellikle AI sağlayıcılarından manuel olarak kopyala/yapıştır yapılarak yapılır)

2. **Bileşenlerinizde yapılan herhangi bir değişiklik için şunları yapmalısınız:**
   - İlgili kaynağı/namespace'i arayın (bileşenden uzakta)
   - İçeriğinizi çevirin
   - İçeriğinizin her dil için güncel olduğundan emin olun
   - Namespace'inizin kullanılmayan anahtarlar/değerler içermediğini doğrulayın
   - JSON dosyalarınızın yapısının tüm diller için aynı olduğundan emin olun

Profesyonel projeler çevirileri yönetmek için genellikle bir yerelleştirme platformu ekler; proje büyüdükçe bu pahalı hale gelir.

Intlayer içeriği bileşen bazında ayırır ve bileşenin yanında tutar; CSS (`styled-components`), tipler, dokümantasyon (`storybook`) veya birim testleri (`jest`) için sıkça yaptığımız gibi.

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

Bu yaklaşım şunları yapmanızı sağlar:

1. **Geliştirme hızını artırın**
   - `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` dosyaları bir VSCode eklentisi kullanılarak oluşturulabilir
   - IDE'nizdeki AI otomatik tamamlama araçları (GitHub Copilot gibi) içeriğinizi bildirmenize yardımcı olarak kopyala/yapıştır işlemlerini azaltabilir

2. **Kod tabanınızı temizleyin**
   - Karmaşıklığı azaltın
   - Bakım kolaylığını artırın

3. **Bileşenlerinizi ve bunlarla ilgili içeriği daha kolay kopyalayın (Örnek: giriş/kayıt bileşenleri vb.)**
   - Diğer bileşenlerin içeriğini etkileme riskini sınırlayarak
   - İçeriğinizi harici bağımlılıklar olmadan bir uygulamadan diğerine kopyalayıp yapıştırarak

4. **Kullanılmayan bileşenler için kod tabanınızı kullanılmayan anahtarlarla/değerlerle kirletmekten kaçının**
   - Bir bileşeni kullanmazsanız, Intlayer onunla ilgili içeriği import etmez
   - Bir bileşeni silerseniz, aynı klasörde bulunacağı için ilgili içeriği silmeyi daha kolay hatırlarsınız

5. **AI ajanlarının çok dilli içeriğinizi bildirmesi için muhakeme maliyetini azaltın**
   - AI ajanı, içeriğinizi nerede uygulayacağını bilmek için tüm kod tabanınızı taramak zorunda kalmayacak
   - Çeviriler, IDE'nizdeki AI otomatik tamamlama araçları (GitHub Copilot gibi) tarafından kolayca yapılabilir

6. **Yükleme performansını optimize edin**
   - Bir bileşen lazy-load yüklenirse, ilgili içeriği de aynı anda yüklenecektir

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## Intlayer'ın Ek Özellikleri

| Özellik                                                                                                                         | Açıklama                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Çoklu Framework Desteği**<br><br>Next.js, React, Vite, Vue.js, Nuxt, Preact, Express ve daha fazlası dahil başlıca framework ve kütüphanelerle çalışır.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **JavaScript Destekli İçerik Yönetimi**<br><br>İçeriğinizi JavaScript'in esnekliğiyle tanımlayın ve yönetin. <br><br> - [İçerik bildirimi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                               |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Derleyici**<br><br>Bileşenlerinizden içeriği çıkarır ve sözlük dosyalarını üretir.<br><br> - [Derleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **Dil Başına İçerik Bildirim Dosyası**<br><br>Otomatik üretimden önce içeriğinizi bir kez tanımlayın, daha hızlı geliştirin.<br><br> - [Dil Başına İçerik Bildirim Dosyası](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md)                                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Tip Güvenlikli Ortam**<br><br>TypeScript içerik ve koddaki hataları yakalar, IDE'niz otomatik tamamlar.<br><br> - [TypeScript yapılandırması](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Basitleştirilmiş Kurulum**<br><br>Minimum yapılandırmayla başlayın. Uluslararasılaştırma, yönlendirme, yapay zeka, build ve içerik yönetimi ayarlanabilir. <br><br> - [Next.js entegrasyonunu keşfedin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Basitleştirilmiş İçerik Çekme**<br><br>Tek bir hook tüm içeriğinizi döndürür, her string için `t` çağrısı gerekmez.<br><br> - [React entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Tutarlı Server Component Uygulaması**<br><br>İstemci ve Next.js sunucu bileşenleri aynı kodu kullanır, `t` fonksiyonu aktarmaya gerek yoktur. <br><br> - [Server Component'leri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                   |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Düzenli Kod Tabanı**<br><br>1 bileşen = aynı klasörde 1 sözlük; çeviriler kolay bulunur ve bakımı yapılır. <br><br> - [Intlayer nasıl çalışır](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Gelişmiş Yönlendirme**<br><br>Next.js, React, Vite, Vue.js vb. için karmaşık yapılar dahil tam yönlendirme desteği.<br><br> - [Next.js entegrasyonunu keşfedin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Markdown Desteği**<br><br>Gizlilik politikası veya dokümantasyon gibi çok dilli sayfalar için yerel dosyaları ve uzak Markdown'ı içe aktarın, Markdown metadata'sını kodda okuyun.<br><br> - [İçerik dosyaları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/file.md)                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Ücretsiz Görsel Editör ve Intlayer Studio**<br><br>İçerik yazarları, yerelleştirme platformu olmadan ücretsiz görsel editörü ve Intlayer Studio'yu kullanır. İçeriği Git ile senkronize edin veya kısmen ya da tamamen Intlayer Studio'ya taşıyın.<br><br> - [Intlayer Editörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Tree-shakable İçerik**<br><br>İçeriği bileşen bazında yükler ve kullanılmayanı bundle'a katmaz. Lazy loading destekler. <br><br> - [Uygulama derleme optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Statik Oluşturma (Static Rendering)**<br><br>Statik Oluşturmayı engellemez. <br><br> - [Next.js entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **AI Destekli Çeviri**<br><br>Kendi yapay zeka sağlayıcınız ve API anahtarınızla web sitenizi tek tıkla 231 dile çevirin. <br><br> - [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) <br> - [Otomatik Doldurma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/autoFill.md)                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **MCP Sunucu Entegrasyonu**<br><br>İçeriği ve i18n iş akışlarını IDE'den yönetmek için bir MCP (Model Context Protocol) sunucusu. <br><br> - [MCP Sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                           |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **VSCode Eklentisi**<br><br>İçerik ve çevirileri yönetin, sözlükleri build edin, çevirin ve daha fazlası. <br><br> - [VSCode Eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                        |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Birlikte Çalışabilirlik**<br><br>react-i18next, next-i18next, next-intl ve react-intl ile çalışır. <br><br> - [Intlayer ve react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/intlayer_with_react-intl.md) <br> - [Intlayer ve next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/intlayer_with_next-intl.md) <br> - [Intlayer ve next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/intlayer_with_next-i18next.md) <br> - [Intlayer uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md) |
| Eksik Çevirileri Test Etme (CLI/CI)                                                                                             | ✅ CLI: npx intlayer content test (CI dostu denetim)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

## Intlayer'ın Diğer Çözümlerle Karşılaştırılması

| Özellik                                                | `intlayer`                                                                                                                                                      | `react-i18next`                                                                                                        | `react-intl` (FormatJS)                                                                                                             | `lingui`                                                                 | `next-intl`                                                           | `next-i18next`                                                                                                         | `vue-i18n`                                                                        |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| **Bileşenlerin Yakınındaki Çeviriler**                 | ✅ Evet, içerik her bileşenle birlikte konumlandırılmıştır                                                                                                      | ❌ Hayır                                                                                                               | ❌ Hayır                                                                                                                            | ❌ Hayır                                                                 | ❌ Hayır                                                              | ❌ Hayır                                                                                                               | ✅ Evet - `Single File Components` (SFCs) kullanarak                              |
| **TypeScript Entegrasyonu**                            | ✅ Gelişmiş, otomatik olarak oluşturulan katı tipler                                                                                                            | ⚠️ Temel; güvenlik için ekstra yapılandırma                                                                            | ✅ İyi, ancak daha az katı                                                                                                          | ⚠️ Tip tanımları, yapılandırma gerektirir                                | ✅ İyi                                                                | ⚠️ Temel                                                                                                               | ✅ İyi (tipler mevcuttur; anahtar güvenliği kurulum gerektirir)                   |
| **Eksik Çeviri Algılama**                              | ✅ TypeScript hatası vurgulama ve derleme zamanı hatası/uyarısı                                                                                                 | ⚠️ Çoğunlukla çalışma zamanında yedek dizeler                                                                          | ⚠️ Yedek dizeler                                                                                                                    | ⚠️ Ekstra yapılandırma gerektirir                                        | ⚠️ Çalışma zamanı yedeği                                              | ⚠️ Çalışma zamanı yedeği                                                                                               | ⚠️ Çalışma zamanı yedeği/uyarıları (yapılandırılabilir)                           |
| **Zengin İçerik (JSX/Markdown/bileşenler)**            | ✅ Doğrudan destek                                                                                                                                              | ⚠️ Sınırlı / yalnızca enterpolasyon                                                                                    | ⚠️ ICU sözdizimi, gerçek JSX değil                                                                                                  | ⚠️ Sınırlı                                                               | ❌ Zengin düğümler için tasarlanmamıştır                              | ⚠️ Sınırlı                                                                                                             | ⚠️ Sınırlı (`<i18n-t>` aracılığıyla bileşenler, eklentiler aracılığıyla Markdown) |
| **AI Destekli Çeviri**                                 | ✅ Evet, birden fazla AI sağlayıcısını destekler. Kendi API anahtarlarınızı kullanarak kullanılabilir. Uygulamanızın bağlamını ve içerik kapsamını dikkate alır | ❌ Hayır                                                                                                               | ❌ Hayır                                                                                                                            | ❌ Hayır                                                                 | ❌ Hayır                                                              | ❌ Hayır                                                                                                               | ❌ Hayır                                                                          |
| **Görsel Editör**                                      | ✅ Evet, yerel Görsel Editör + isteğe bağlı Intlayer Studio; kod tabanı içeriğini dışsallaştırabilir; gömülebilir                                               | ❌ Hayır / harici yerelleştirme platformları aracılığıyla kullanılabilir                                               | ❌ Hayır / harici yerelleştirme platformları aracılığıyla kullanılabilir                                                            | ❌ Hayır / harici yerelleştirme platformları aracılığıyla kullanılabilir | ❌ No / harici yerelleştirme platformları aracılığıyla kullanılabilir | ❌ Hayır / harici yerelleştirme platformları aracılığıyla kullanılabilir                                               | ❌ Hayır / harici yerelleştirme platformları aracılığıyla kullanılabilir          |
| **Yerelleştirilmiş Yönlendirme**                       | ✅ Evet, yerelleştirilmiş yolları kutudan çıktığı gibi destekler (Next.js ve Vite ile çalışır)                                                                  | ⚠️ Yerleşik değil, eklentiler (örn. `next-i18next`) veya özel yönlendirici yapılandırması gerektirir                   | ❌ Hayır, yalnızca mesaj biçimlendirme, yönlendirme manuel olmalıdır                                                                | ⚠️ Yerleşik değil, eklentiler veya manuel yapılandırma gerektirir        | ✅ Yerleşik, App Router `[locale]` segmentini destekler               | ✅ Yerleşik                                                                                                            | ❌ Sağlanmadı (Nuxt i18n sağlar)                                                  |
| **Dinamik Rota Oluşturma**                             | ✅ Evet                                                                                                                                                         | ⚠️ Eklenti/ekosistem veya manuel kurulum                                                                               | ❌ Sağlanmadı                                                                                                                       | ⚠️ Eklenti/manuel                                                        | ✅ Evet                                                               | ✅ Evet                                                                                                                | ❌ Sağlanmadı (Nuxt i18n sağlar)                                                  |
| **Çoğullaştırma**                                      | ✅ `plural()` (CLDR), `enu()`                                                                                                                                   | ✅ Yapılandırılabilir (i18next-icu gibi eklentiler)                                                                    | ✅ (ICU)                                                                                                                            | ✅ (ICU/messageformat)                                                   | ✅ İyi                                                                | ✅ İyi                                                                                                                 | ✅ Yerleşik çoğul kuralları                                                       |
| **Biçimlendirme (tarihler, sayılar, para birimleri)**  | ✅ Optimize edilmiş biçimlendiriciler (arka planda Intl)                                                                                                        | ⚠️ Eklentiler veya özel Intl kullanımı yoluyla                                                                         | ✅ ICU biçimlendiricileri                                                                                                           | ✅ ICU/CLI yardımcıları                                                  | ✅ İyi (Intl yardımcıları)                                            | ✅ İyi (Intl yardımcıları)                                                                                             | ✅ Yerleşik tarih/sayı biçimlendiricileri (Intl)                                  |
| **İçerik Biçimi**                                      | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                                                      | ⚠️ .json                                                                                                               | ✅ .json, .js                                                                                                                       | ⚠️ .po, .json                                                            | ✅ .json, .js, .ts                                                    | ⚠️ .json                                                                                                               | ✅ .json, .js                                                                     |
| **ICU desteği**                                        | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                                               | ⚠️ Eklenti aracılığıyla (i18next-icu)                                                                                  | ✅ Evet                                                                                                                             | ✅ Evet                                                                  | ✅ Evet                                                               | ⚠️ Eklenti aracılığıyla (`i18next-icu`)                                                                                | ⚠️ Özel biçimlendirici/derleyici aracılığıyla                                     |
| **SEO Yardımcıları (hreflang, sitemap)**               | ✅ Yerleşik araçlar: sitemap, robots.txt, meta veriler için yardımcılar                                                                                         | ⚠️ Topluluk eklentileri/manuel                                                                                         | ❌ Çekirdek değil                                                                                                                   | ❌ Çekirdek değil                                                        | ✅ İyi                                                                | ✅ İyi                                                                                                                 | ❌ Çekirdek değil (Nuxt i18n yardımcılar sağlar)                                  |
| **Ekosistem / Topluluk**                               | ⚠️ Daha küçük ama hızlı büyüyor ve duyarlı                                                                                                                      | ✅ En büyük ve olgun                                                                                                   | ✅ Büyük                                                                                                                            | ⚠️ Daha küçük                                                            | ✅ Orta boy, Next.js odaklı                                           | ✅ Orta boy, Next.js odaklı                                                                                            | ✅ Vue ekosisteminde büyük                                                        |
| **Sunucu Tarafı İşleme & Sunucu Bileşenleri**          | ✅ Evet, SSR / React Server Component'leri için kolaylaştırılmış                                                                                                | ⚠️ Sayfa düzeyinde desteklenir ancak alt sunucu bileşenleri için bileşen ağacında t-fonksiyonlarını aktarmanız gerekir | ⚠️ Ek kurulumla sayfa düzeyinde desteklenir ancak alt sunucu bileşenleri için bileşen ağacında t-fonksiyonlarını aktarmanız gerekir | ✅ Desteklenir, kurulum gereklidir                                       | ✅ `useTranslations` / `getTranslations` (Server Components)          | ⚠️ Sayfa düzeyinde desteklenir ancak alt sunucu bileşenleri için bileşen ağacında t-fonksiyonlarını aktarmanız gerekir | ✅ Nuxt/Vue SSR aracılığıyla SSR (RSC yok)                                        |
| **Tree-shaking (yalnızca kullanılan içeriği yükleme)** | ✅ Evet, Babel/SWC eklentileri aracılığıyla derleme zamanında bileşen başına                                                                                    | ⚠️ Genellikle hepsini yükler (namespace'ler/kod ayırma ile iyileştirilebilir)                                          | ⚠️ Genellikle hepsini yükler                                                                                                        | ❌ Varsayılan değil                                                      | ⚠️ Kısmi                                                              | ⚠️ Kısmi                                                                                                               | ⚠️ Kısmi (kod ayırma/manuel kurulum ile)                                          |
| **Lazy loading**                                       | ✅ Evet, dil başına / sözlük başına                                                                                                                             | ✅ Evet (örn. talep üzerine backend'ler/namespace'ler)                                                                 | ✅ Evet (bölünmüş dil paketleri)                                                                                                    | ✅ Evet (dinamik katalog içe aktarmaları)                                | ✅ Evet (rota başına/dil başına), namespace yönetimi gerekir          | ✅ Evet (rota başına/dil başına), namespace yönetimi gerekir                                                           | ✅ Evet (eşzamansız dil mesajları)                                                |
| **Kullanılmayan içeriği temizleme**                    | ✅ Evet, derleme zamanında sözlük başına                                                                                                                        | ❌ Hayır, yalnızca manuel namespace bölümlemesi yoluyla                                                                | ❌ Hayır, beyan edilen tüm mesajlar paketlenir                                                                                      | ✅ Evet, kullanılmayan anahtarlar derlemede algılanır ve bırakılır       | ❌ Hayır, namespace yönetimi ile manuel olarak yönetilebilir          | ❌ Hayır, namespace yönetimi ile manuel olarak yönetilebilir                                                           | ❌ Hayır, yalnızca manuel lazy loading yoluyla mümkündür                          |
| **Büyük Projelerin Yönetimi**                          | ✅ Modülerliği teşvik eder, tasarım sistemine uygundur                                                                                                          | ⚠️ İyi dosya disiplini gerektirir                                                                                      | ⚠️ Merkezi kataloglar büyüyebilir                                                                                                   | ⚠️ Karmaşıklaşabilir                                                     | ✅ Kurulum ile modüler                                                | ✅ Kurulum ile modüler                                                                                                 | ✅ Vue Router/Nuxt i18n kurulumu ile modüler                                      |

## GitHub Yıldızları

GitHub yıldızları popülerliği, topluluk güvenini ve uzun vadeli geçerliliği gösterir. Teknik kaliteyi ölçmezler, ancak kaç geliştiricinin projeyi yararlı bulduğunu, takip ettiğini ve benimseyebileceğini gösterirler; bu da ilgiyi ve ekosistem büyümesini karşılaştırmaya yardımcı olur.

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## Commit etkinliği

Yıldızlar popülerliği gösterir. Commit sayısı ise bir projeye ne kadar emek verildiğini gösterir. Bu yazı yazıldığında Intlayer yaklaşık 7.500 commit içeriyor; bu, burada karşılaştırılan kütüphanelerin çoğundan fazla ve `next-intl` ya da `next-i18next` kütüphanesinin yaklaşık 5 katı.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer bir monorepo olduğundan bu sayı her framework paketini, CLI'yi ve dokümantasyonu kapsar. Commit sayısını kalitenin değil, etkinliğin bir göstergesi olarak okuyun.

## npm indirmeleri

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

İndirme sayıları en eski çözümleri öne çıkarır: yıllar önce yayımlanan bir kütüphaneyi o zaman seçen her proje, her CI çalışması ve ona bağlı her package hâlâ kurar. Bu sayı yeni bir tercihten çok ataleti ölçer.

Yapay zeka asistanları bunu büyütür. `next-intl`, `i18next` ve `vue-i18n` eğitim kodlarında bolca bulunur, bu yüzden alternatifleri karşılaştırmadan varsayılan olarak bunları önerirler ve her öneri bir sonrakini besler. İndirme sayısına değil benchmark'a bakarak karşılaştırın.

## Birlikte Çalışabilirlik

`intlayer`, `react-intl`, `react-i18next`, `next-intl`, `next-i18next` ve `vue-i18n` namespace'lerinizi de yönetebilir: içeriği kütüphanenizin formatında tanımlayın, Intlayer namespace'leri istediğiniz yerde üretsin (ör. `/messages/{{locale}}/{{namespace}}.json`).

Mevcut kütüphanenizin API'sini korumak için **compat adapters** kullanın: `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` ve diğerleriyle aynı API'ye sahip, Intlayer sözlükleriyle beslenen paketler. Kodu yeniden yazmadan aşamalı olarak geçiş yaparsınız. [Compat adapters dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md) bakın.

- [Uyumluluk adaptörleri dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="JavaScript uygulamasını uluslararasılaştırmak için hangi farklı çözümler mevcuttur?">

Üç nesil bir arada bulunur:

- **Çalışma zamanı katalog kütüphaneleri**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`.
- **Derleme zamanı mesaj kütüphaneleri**: `Lingui`, `Paraglide`, `react-intl` ve `next-intl`.
- **İçerik katmanı kütüphaneleri**: `Intlayer`. Bileşen yanında bildirim, tree-shaking, tam TypeScript tipleri, AI çeviri ve görsel düzenleyici.

</Question>
<Question title="i18n paket boyutuma ne kadar ekler?">

Namespace tabanlı bir kuruluma göre çok daha az: sayfa, render etmediği bir kataloğu asla indirmez. Sunucuda render edilen markup içeriğini sunucuda çözer; derleyici de build sırasında `useIntlayer` çağrılarını bileşenin kullandığı sözlük girdileriyle değiştirir, kullanılmayan anahtarları ve dilleri atar. [Dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md) kalanını locale bazında böler. Alışılmış alternatiflere göre bundle ve sayfa boyutu %50'ye kadar küçülür. [Bundle optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) ve [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md) sayfalarına bakın.

- [Dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md)
- [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)
- [kıyaslama](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md)

</Question>
<Question title="i18next, next-intl veya react-i18next'ten bileşenlerimi yeniden yazmadan geçiş yapabilir miyim?">

Evet, iki yolla. İçeriği [i18next geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md) veya [next-intl geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-intl_to_intlayer.md) ile aşamalı olarak taşıyın. Ya da mevcut API'nizi koruyun: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md), `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` ve `Lingui` ile aynıdır, Intlayer sözlükleriyle beslenir. Import'lar değişir, bileşen kodu değişmez.

- [i18next geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md)
- [next-intl geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-intl_to_intlayer.md)
- [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

</Question>
<Question title="Mevcut JSON çeviri dosyalarımı koruyabilir miyim?">

Evet. Onları bir [içerik kuralıyla](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) gösterin, örneğin `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`. Dosyalarınız doğruluk kaynağı olarak kalır ve çeviriler onlara geri yazılır. gettext `.po` katalogları da aynı şekilde çalışır; [locale başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md) ise tüm locale'leri tek dosyada toplamak yerine içeriği dile göre ayırmanızı sağlar. [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md) ve [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md) v10'da hâlâ çalışır, ancak kullanımdan kaldırılmıştır ve gelecekteki bir sürümde silinecektir.

- [içerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md)
- [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)
- [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md)
- [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md)

</Question>
<Question title="İçeriğimi anahtar anahtar taşımak zorunda mıyım?">

Hayır. `npx intlayer extract`, kullanıcıya görünen string'leri kaynak dosyalarınızdan her birinin yanındaki bir `.content` dosyasına çıkarır; string'leri elle kopyalamak yerine diff'i incelersiniz. [extract komutuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md) bakın.

- [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)

Tam otomasyon için [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) aynı işi JSX, TSX, Vue ve Svelte üzerinde build sırasında yapar, her değişiklikte sözlükleri yeniden üretir; bakımı yapılacak anahtar yoktur. Statik analize dayanır, bu yüzden yalnızca runtime'da var olan string'lere erişemez ve kullanıcıya görünen metni uygulama mantığından ayırmak için birkaç annotation gerekir.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

</Question>
<Question title="Hangi editör ve AI aracı araçları mevcuttur?">

Beş araç, hepsi isteğe bağlı:

- **[VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)**: bir `useIntlayer` anahtarından onu tanımlayan içerik dosyasına atlayın, bileşenden içerik çıkarın ve komut paletinden build, fill, test, push ve pull komutlarını çalıştırın.
- **[LSP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**: LSP destekleyen tüm editörlerde tanıma gitme, tüm referansları bulma, çevrilmiş değerlerin fareyle üzerine gelindiğinde önizlemesi ve otomatik tamamlama. `i18next`, `react-i18next`, `next-intl` ve `use-intl` çağrılarını da çözer.
- **[MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)**: Intlayer dokümantasyonunu ve CLI'sini Cursor, VS Code, Claude Desktop, Claude Code ve ChatGPT'ye sunar.
- **[Ajan becerileri (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**: `intlayer-config`, `intlayer-cli` ve `intlayer-content` gibi odaklanmış beceriler.
- **[ESLint eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md)**: `no-raw-text` kuralı doğrudan kodlanmış metinleri işaretler.

</Question>
<Question title="Intlayer'ın next-intl'den farkı nedir?">

`next-intl`, Next.js için bir mesaj katmanıdır: locale başına JSON dosyaları `useTranslations` ile okunur. Intlayer bir içerik katmanıdır: tanımlar bileşenin yanında durur, tanımın kendisinden tiplenir ve bileşen bazında derlenir, böylece sayfa yalnızca render ettiğini gönderir. `next-intl`'in size bıraktığı şeyleri de kapsar: yapay zeka çevirisi, görsel editör, Intlayer Studio ve CI'da eksik çeviri kontrolleri. `next-intl` API'sini korumak için [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md) kullanın.

- [uyumluluk adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

</Question>
<Question title="Intlayer'ın i18next ve react-i18next'ten farkı nedir?">

`i18next`, string anahtarları runtime'da namespace'lere karşı çözer: yeniden adlandırılmış veya yanlış yazılmış bir anahtar sessizce başarısız olur ve sayfanın dokunduğu her namespace tamamen indirilir. Intlayer içeriği build sırasında üretilen tiplere karşı çözer: hatalı anahtar bir derleme hatasıdır ve bundle'a yalnızca render edilen girdiler girer. `i18next`'in eklenti ekosistemi daha geniş, geçmişi daha uzundur; Intlayer ise tiplemeye, bundle boyutu avantajına ve düzenleme ve otomasyon araçlarına sahiptir. [i18next geçiş kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md) veya [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md) sayfasına bakın.

- [i18next geçiş rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md)
- [uyumluluk adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

</Question>
<Question title="Intlayer alternatiflerden daha hızlı veya daha hafif mi?">

Bundle ve sayfa boyutunda evet: namespace tabanlı kurulumlardan %50'ye kadar daha küçük. [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md), [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md) ve [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/svelte.md) dahil her framework için yöntemi ve rakamları yayımlar, böylece tekrarlayabilirsiniz.

- [kıyaslama](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md)
- [2027'de Next.js için En İyi i18n Çözümü - Benchmark Raporu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md)
- [TanStack Start için en iyi i18n çözümü: 2027 benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)
- [2027'de Vue için En İyi i18n Çözümü - Benchmark Raporu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md)
- [2027'de Svelte için En İyi i18n Çözümü - Benchmark Raporu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/svelte.md)

</Question>
<Question title="Mevcut bir uygulamayı taşımaya değer mi?">

Bugün neyin canınızı sıktığına bağlı. Bundle boyutu sorunları, sessizce eksik kalan çeviriler veya geliştiriciye bağımlı çevirmenler varsa geçiş kendini amorti eder. Küçük ve sabit kataloglarda kazanç daha azdır. Yeniden yazmak gerekmez: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md) API'nizi korur, [içerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ise iki katman birlikte yaşarken JSON dosyalarınızı doğruluk kaynağı olarak tutar ([sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md) v10'da kullanımdan kaldırılmıştır).

- [içerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md)
- [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)
- [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)

</Question>
<Question title="Intlayer diğer i18n kütüphanelerinin sunmadığı neleri sunar?">

[Markdown desteği](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md), CMS üzerinden içerik çekme, yerleşik görsel düzenleyici, `--git-diff` bayraklı AI çeviri ve bileşen analizine dayalı TypeScript otomatik tamamlama. Ayrıca: dosyadan içerik yükleme, [canlı güncellemeler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/live.md), [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md), [derleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md), A/B testi için [içerik varyantları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/variants.md), [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md), [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md) ve [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md).

- [Markdown desteği](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md)
- [İçerik bildirim dosyaları (.content.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)
- [intlayer live: CMS içeriğini çalışma anında senkronize edin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/live.md)
- [Intlayer görsel editörü: içeriği bağlamında düzenleyin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Intlayer Compiler | i18n için Otomatik İçerik Çıkarımı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)
- [Varyantlar: A/B testleri ve alternatif içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/variants.md)
- [Intlayer Analytics: içerik görünürlüğü ve A/B testleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md)
- [Yapay zeka asistanları için Intlayer MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)
- [IDE'niz için Intlayer dil sunucusu (LSP)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)
- [Yapay zeka kodlama ajanları için Intlayer Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)

</Question>
<Question title="Intlayer'ı yalnızca çeviri yöneticisi olarak kullanıp mevcut kütüphanemi koruyabilir miyim?">

Evet. Intlayer mevcut kütüphanenizin beklediği biçimde ad alanları üretebilir (örneğin `/messages/{locale}/{namespace}.json`), böylece uygulama kodunuzu değiştirmeden Intlayer CLI ve düzenleyicisinden yararlanabilirsiniz.

</Question>
<Question title="Intlayer ücretsiz ve açık kaynaklı mı?">

Evet, ticari kullanım dahil Apache 2.0 lisansı altındadır. Barındırılan Studio isteğe bağlı bir hizmettir ve ayrıca [kendi sunucunuzda barındırılabilir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md).

- [kendi sunucunuzda barındırılabilir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

</Question>

</FAQ>
