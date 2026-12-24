---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Intlayer'a başlayın: her framework için i18n"
description: "Next.js, React, Vue, Svelte, Angular, Astro uygulamanızı veya Node.js backend'inizi Intlayer ile çevirin. Kodun nasıl göründüğüne bakın, ardından framework'ünüzün rehberini açın."
keywords:
  - Giriş
  - Başlangıç
  - Intlayer
  - Uygulama
  - Paketler
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Intlayer'a başlayın: her framework için i18n

Intlayer, JavaScript ve TypeScript uygulamaları için açık kaynaklı bir uluslararasılaştırma (i18n) kütüphanesidir. Bir bileşenin metnini, tüm dillerde, hemen yanındaki bir dosyada bildirir ve tek bir hook ile okursunuz.

## Kullanım Örneği

![Home.tsx bileşenini ve home.content.ts içerik dosyasını barındıran Home klasörü](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

Bileşenin metnini bildirin:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      tr: "Merhaba Dünya",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo",
        "tr": "Merhaba Dünya"
      }
    }
  }
}
```

Ardından `useIntlayer` ile okuyun:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Intlayer, build sırasında içerik dosyalarını tipli sözlüklere derler; böylece editörünüz her alanı otomatik tamamlar. Ayrıntılar: [Intlayer nasıl çalışır](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/how_works_intlayer.md).

## Framework'ünüzü seçin

Her rehber, kurulumdan çalışan çok dilli bir uygulamaya kadar götürür.

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_tanstack+solid.md)

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_astro_lit.md)

### Diğer front-end kurulumları

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_storybook.md)

### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_elysia.md)

## Neden alternatifler yerine Intlayer?

Merkezi bir JSON kataloğuyla bir sayfa çoğu zaman başka sayfaların ve başka dillerin metnini de indirir. Intlayer içeriği bileşen bazında derler: bir sayfa, kullandığı bileşenlerin metnini alır ve [dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md) bunu geçerli dille sınırlar. Ayrıca bir özelliğin klasörünü metniyle birlikte taşıyabilir veya silebilirsiniz; bir AI ajanı da ikisini aynı yerde bulur.

![Next.js'te kütüphane boyutu, gzip: next-intlayer 5,2 KiB, lingui 12,2, next-intl 13,2 ve next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

Diğer framework'ler için [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md) sayfasına, özellik özellik karşılaştırma için [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md) sayfasına bakın.

## Ana Özellikler

| Yapmak istediğiniz                                        | Kullanın                                                                                                                                                                                      |
| :-------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Çevirmenlerin metni doğrudan uygulamada düzenlemesi       | [Görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)                                                                                      |
| Yeni bir deploy olmadan içeriği değiştirmek               | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)                                                                                           |
| Eksik içeriği seçtiğiniz LLM ile çevirmek                 | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)                                                                                              |
| Eksik çevirileri yerelde veya CI'da bulmak                | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/testing.md)                                                                                               |
| Mevcut bileşenlerdeki metni çıkarmak                      | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) |
| `i18next`, `next-intl` veya `vue-i18n` API'sini korumak   | [Compat adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)                                                                                           |
| IDE'nizde içerik dosyasına gitmek ve çevirileri önizlemek | [VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)          |
| AI ajanınıza dokümantasyonu ve komutları vermek           | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)             |
| Hardcoded metni yakalamak                                 | [ESLint eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md)                                                                                                   |
| Locale'leri ve routing'i ayarlamak, bir komuta bakmak     | [Yapılandırma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)             |

| Görsel editör                                                                                                                                                                                        | `npx intlayer fill`                                                                                                                                                       |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![Görsel editör: uygulamada seçilmiş bir metin ve yan panelde İngilizce, Fransızca ve İspanyolca değerleri](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![Bir başlığı İngilizce, Fransızca ve İspanyolcaya çeviren npx intlayer fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## İçerik türleri

Bir [içerik dosyasının](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) alanı çeviriden fazlasını tutabilir:

- [Başlangıç](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)
- [Çeviri (Translation)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/translation.md)
- [Çoğul (Plural)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md)
- [Seçim (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/select.md)
- [Numaralandırma (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/enumeration.md)
- [Koşul (Condition)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/condition.md)
- [Cinsiyet (Gender)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md)
- [Ekleme (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md)
- [Dosya Gömmeleri (File embeddings)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/file.md)
- [İç İçe Yerleştirme (Nesting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/html.md)
- [Fonksiyon Alma (Function Fetching)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/function_fetching.md)
- [Şema Doğrulama (Schema)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/schema.md)

## Katkıda Bulunma ve Geri Bildirim

Bir hata mı buldunuz, bir rehber mi eksik? [GitHub](https://github.com/aymericzip/intlayer) üzerinde bir issue veya pull request açın.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="i18n bundle boyutuma ne kadar ekler?">

Next.js'te kütüphane gzip ile 5,2 KB'dir; `next-intl` 13,2 KB, `next-i18next` ise 21,3 KB'dir ([Next.js benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md)). Gerisi sizin metninizdir: [dinamik sözlüklerle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md) her seferinde tek bir dil yükleyin ve kullanılmayan alanları `purge` seçeneğiyle kaldırın ([bundle optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)).

</Question>
<Question title="i18next, next-intl veya react-i18next'ten bileşenlerimi yeniden yazmadan geçiş yapabilir miyim?">

Evet. [Compat adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md) `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` ve `Lingui` ile aynı API'yi sunar, ancak Intlayer sözlüklerini okur. Bileşenleriniz olduğu gibi kalır. `useIntlayer`'a kademeli olarak geçmek için [geçiş rehberlerini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration.md) izleyin.

</Question>
<Question title="Mevcut JSON çeviri dosyalarımı koruyabilir miyim?">

Evet. Bir [içerik kuralını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) JSON veya gettext PO dosyalarınıza yönlendirin; Intlayer onları yerinde okur ve yazar. v9'da [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md) ve [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md) eklentilerini kullanın. `.content` dosyaları da [dile göre](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md) bölünebilir.

</Question>
<Question title="İçeriğimi anahtar anahtar taşımak zorunda mıyım?">

Hayır. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md) bileşenlerinizdeki metni çıkarır ve her birinin yanına bir `.content` dosyası yazar. [Derleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) aynı işi her build'de yapar. API mesajları gibi yalnızca çalışma zamanında var olan metnin yine de bildirilmesi gerekir.

</Question>
<Question title="Bir JavaScript uygulamasını uluslararasılaştırmak için hangi çözümler var?">

| Yaklaşım                   | Kütüphaneler                                                            | Ödünleşim                                                                                                      |
| :------------------------- | :---------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------- |
| Çalışma zamanı katalogları | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | Olgun, ancak varsayılan olarak tipsiz ve namespace'in tamamı yüklenir                                          |
| Derlenen mesajlar          | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | Daha hafif bundle'lar ve kısmi tipleme, ancak kataloglar merkezi kalır. `next-intl` için çıkarma adımı gerekir |
| Bileşen bazında içerik     | `Intlayer`                                                              | Tipleme, tree shaking ve düzenleme araçları aynı içerik dosyalarını kullanır                                   |

Ayrıntılı karşılaştırma için [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md) sayfasına bakın.

</Question>
<Question title="Uygulamamı AI ile otomatik olarak nasıl çeviririm?">

[`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) komutunu çalıştırın. Eksik içeriği kendi AI sağlayıcınız ve API anahtarınızla çevirir. [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md) içinde yalnızca branch'te değişenleri çevirmek için `--git-diff` ekleyin.

</Question>
<Question title="Eksik çevirileri nasıl bulurum?">

`npx intlayer test` komutunu çalıştırın. Bir dil eksik olduğunda hata verir, böylece CI'ınız merge'i engelleyebilir. Bkz. [içeriğinizi test etme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/testing.md).

</Question>
<Question title="Locale'i URL'ye koymak zorunda mıyım?">

Hayır. `routing.mode` şu değerleri kabul eder: `"prefix-no-default"` (varsayılan: `/about` ve `/fr/about`), `"prefix-all"`, `"no-prefix"` ve `"search-params"`. Her dilin [kendi domain'i](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/custom_domains.md) de olabilir. Her durumda `getMultilingualUrls`, `hreflang` bağlantılarını oluşturur. Bkz. [yapılandırma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md).

</Question>
<Question title="Çevirmenler ve içerik editörleri koda dokunmadan nasıl çalışabilir?">

[Görsel editörde](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) çalışan uygulamadaki bir metne tıklarlar ve değişiklik içerik dosyalarınıza yazılır. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)'da içerik kodun dışında yönetilir ve [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) uygulamayı deploy olmadan günceller.

</Question>
<Question title="Intlayer ücretsiz ve açık kaynaklı mı?">

Evet, Apache 2.0 lisansıyla, ticari projeler dahil. Bu; kütüphaneyi, CLI'ı, derleyiciyi ve görsel editörü kapsar. Barındırılan Intlayer Studio isteğe bağlı ücretli bir hizmettir ve onu [kendiniz de barındırabilirsiniz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md).

</Question>

</FAQ>
