---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "Uygulamanızı Nasıl Çevirirsiniz: 5 Çözüm Karşılaştırması (2027)"
description: "Bir uygulama birden çok dile nasıl çevrilir: i18n kütüphanesi, derleyici, kodlama ajanı, web sitesi widget'ı veya çeviri platformu. Artılar, sınırlar ve adımlar."
keywords:
  - uygulamamı nasıl çeviririm
  - uygulamamı çevir
  - uygulamayı birden çok dile çevirme
  - uygulamamı çok dilli yapma
  - web sitesi çevirme
  - uygulama çevirisi
  - yapay zeka çevirisi
  - React
  - Next.js
  - Vue
  - Intlayer
  - Uluslararasılaştırma
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# Uygulamanızı birden çok dile nasıl çevirirsiniz

Bir uygulamayı çevirmek için metinleri koddan çıkarın, her dile çevirin ve her kullanıcıya doğru sürümü gösterin. Bakımını yaptığınız bir web uygulamasında i18n kütüphanesi kullanın ve ilk çevirileri yapay zekaya yazdırın. Kodu değiştiremiyorsanız bir çeviri widget'ı kullanın.

Geliştirdiğim open source kütüphane Intlayer ile mevcut bir JavaScript uygulamasına dört komut yeter:

```bash
npx intlayer init     # framework'ü algılar ve paketleri kurar
npx intlayer extract  # hardcoded metinleri içerik dosyalarına taşır
npx intlayer fill     # eksikleri yapay zeka ile çevirir
npx intlayer test     # hâlâ eksik olan çevirileri listeler
```

Uygulamanız zaten `next-intl`, `i18next` veya başka bir i18n kütüphanesi kullanıyorsa [onu koruyup üzerine Intlayer ekleyebilirsiniz](#intlayer'ı-mevcut-i18n-kutuphanenizin-uzerine-ekleyin).

<TOC/>

## Uygulamanıza hangi çözüm uygun?

| Çözüm                          | Örnekler                                                           | Uygun olduğu durum                        | Ana sınır                                          |
| :----------------------------- | :----------------------------------------------------------------- | :---------------------------------------- | :------------------------------------------------- |
| i18n kütüphanesi               | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | Bakımını yaptığınız uygulamalar           | Metinler bileşenlerden çıkmalı                     |
| Derleyici veya extractor       | Intlayer, Lingo.dev, `i18next-cli`                                 | Hardcoded metinle dolu mevcut uygulamalar | Algılama sezgiseldir, sonucu gözden geçirin        |
| Kodlama ajanı                  | Claude Code, Cursor, Codex                                         | Kurulumu sizin yerinize yapmak            | Çalıştıracağı bir kontrol yoksa string atlayabilir |
| Web sitesi widget'ı veya proxy | Weglot, Localize                                                   | Kodunu değiştiremediğiniz siteler         | Abonelik ister, çeviriler repo'nuzun dışında durur |
| Çeviri platformu               | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | Çevirmenleri olan ekipler                 | Uygulamada yine i18n kütüphanesi gerekir           |

Bunları birleştirebilirsiniz. Yaygın kurulum: bir i18n kütüphanesi, ilk taslak için yapay zeka ve önemli sayfaları gözden geçiren bir kişi.

Native mobil uygulamaların kendi biçimleri vardır: Xcode'da String Catalogs, Android'de `strings.xml`, Flutter'da ARB dosyaları. React Native için [React Native ve Expo rehberini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_react_native+expo.md) izleyin.

## Kendi i18n çözümünüzü yazmalı mısınız?

Mevcut bir çözümü kullanmanızı öneririm. Dil başına bir JSON dosyası ve bir `t()` fonksiyonu bir öğleden sonra alır, i18n'in nasıl çalıştığını öğrenmenin de eğlenceli bir yoludur. Production'da ise ardından gelen her şeyin bakımını yapmanız gerekir:

- dil algılama, cookie'ler ve yönlendirmeler
- yerelleştirilmiş URL'ler, `hreflang` ve site haritaları
- çoğullar, tarihler, sayılar ve sağdan sola yazılan diller
- hydration hatası olmadan sunucu tarafı render
- sayfalar hafif kalsın diye yalnızca geçerli dili yükleme
- eksik çevirileri kullanıcılarınızdan önce bulma

i18n kütüphanelerinin maintainer'ları bu durumlar üzerinde yıllarca çalışır. Başka bir kullanıcı bug veya yavaş bir sayfa bildirdiğinde fix'i bir sonraki güncellemeyle alırsınız. Yalnızca Intlayer'ın yaklaşık 9.000 commit'i var (Aralık 2026'da 8.980) ve [test ve sürüm rakamları](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/is_intlayer_stable.md) herkese açık. `i18next` 2011'den beri sürdürülüyor. Hangi kütüphaneyi seçerseniz seçin, bu işi baştan yapmak yerine onun üzerine kurarsınız.

## 1. Bir i18n kütüphanesi kullanın

Bir i18n kütüphanesi her metni dil başına bir kez saklar ve kullanıcıya uyanı gösterir. Çoğulları, tarihleri ve kütüphaneye göre `/fr/about` gibi yerelleştirilmiş URL'leri de yönetir.

Çoğu kütüphanede her metni bir anahtarla değiştirir ve dil başına bir JSON dosyası tutarsınız. Intlayer'da çeviriler bileşenin yanındaki bir dosyada durur:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      tr: "Tekrar hoş geldiniz",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

Framework'ünüze göre kütüphane seçmek için:

- [React için i18n kütüphanesi seçimi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_react_i18n_library.md)
- [Vue için i18n kütüphanesi seçimi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_vue_i18n_library.md)
- [Svelte için i18n kütüphanesi seçimi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_svelte_i18n_library.md)
- [Solid için i18n kütüphanesi seçimi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_solid_i18n_library.md)
- [Angular i18n kütüphaneleri karşılaştırması](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. Metinleri otomatik olarak çıkarın

Mevcut bir uygulamada tüm hardcoded metinleri bulmak, onları çevirmekten uzun sürer. Bu işi iki tür araç yapar:

- Extractor'lar kodunuzu bir kez yeniden yazar. `i18next-cli instrument` metinleri `t()` çağrılarına sarar, `intlayer extract` ise içerik dosyalarına taşır.
- Derleyiciler build sırasında çalışır, siz de bileşenlerde düz metin yazmaya devam edersiniz. [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) ve Lingo.dev böyle çalışır.

İkisi de hangi string'lerin kullanıcıya göründüğünü tahmin eder. Diff'i gözden geçirin ve API hataları gibi yalnızca runtime'da oluşan metinleri kendiniz ele almayı hesaba katın.

- [Mevcut bir Next.js uygulamasını çok dilli yapma](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/transform_existing_nextjs_app_using_compiler.md)
- [Mevcut bir Vite ve React uygulamasını çok dilli yapma](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/transform_existing_vite_react_app_using_compiler.md)
- [Derleyici ile i18n mi, bildirimsel i18n mi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md)

## 3. Bir kodlama ajanından isteyin

"Uygulamamı çevir" belirsiz bir prompt'tur. Dilleri, olduğu gibi kalacak kelimeleri ve işin bittiğini kanıtlayacak kontrolü belirtin:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

Ajan dosyaları kendisi çevirirse `intlayer fill` için API anahtarı gerekmez. [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md) ve [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md) ona güncel dokümantasyonu sağlar.

- [Yapay zeka ajanları hangi i18n kütüphanesini önermeli?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/best_i18n_library_for_ai_agents.md)

## 4. Bir çeviri widget'ı ekleyin

Widget veya proxy, render edilmiş sayfayı çevirir, bu yüzden kod neredeyse hiç değişmez. Website builder ile yapılmış bir tanıtım sitesine veya kimsenin yeniden deploy edemediği bir siteye uygundur.

Abone olmadan önce üç şeye bakın: fiyatın kelime ve dil sayısıyla nasıl arttığı, her dilin arama motorlarınca indekslenebilen kendi URL'sinin olup olmadığı ve iptal ederseniz çevirilerinize ne olacağı. Login arkasındaki sayfalarda servisin hangi verileri okuduğunu da kontrol edin.

## 5. Çevirmenlerle bir platformda çalışın

Çeviri yönetim sistemi (TMS), çevirmenlere bir arayüz, bir inceleme adımı ve geçmiş sunar. Uygulamanızın çeviri dosyalarıyla senkronize olur ama onları göstermez, yani 1. çözüme yine ihtiyacınız var.

Metinleri birkaç kişi düzenlemeye başladığında işe yarar. Tek kişilik bir projede Git'teki çeviri dosyaları yeterlidir.

- [Çeviri yönetim sistemi nedir?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/translation_management_system.md)
- [JavaScript uygulamaları için yerelleştirme araçları](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/software_localization_tools.md)

## Intlayer'ı mevcut i18n kütüphanenizin üzerine ekleyin

Mevcut i18n kütüphaneniz ile Intlayer arasında seçim yapmak zorunda değilsiniz. İkisini birlikte kullanmanın iki yolu var.

![Intlayer mevcut i18n kütüphaneleriyle birlikte çalışıyor](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**Kütüphaneyi koruyun, çeviri için Intlayer kullanın.** Bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile Intlayer'a mesaj dosyalarınızı gösterin. `intlayer fill` JSON veya PO dosyalarınızı tamamlar, `intlayer test` boşlukları bulur, uygulamanız ise özgün kütüphaneyle çalışmaya devam eder.

**Kodu koruyun, motoru değiştirin.** Bir [compat adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md) kütüphanenizin API'sini sunar ve içeriği Intlayer'dan verir. `useTranslations()` veya `t()` çağrılarınız ve mesaj dosyalarınız kalır, `useIntlayer` kullanımına da bileşen bileşen geçebilirsiniz.

`npx intlayer init` kütüphaneyi algılar, uygun adaptörü kurar ve config'i yazar. İlk seçenek için bunun yerine kütüphanenizin "adaptörsüz" rehberini izleyin.

| Kütüphaneniz    | Adaptörsüz                                                                                             | Compat adaptörü                                                                                  |
| :-------------- | :----------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `next-intl`     | [Rehber](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/intlayer_with_next-intl.md)     | [Adaptör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-intl.md)     |
| `next-i18next`  | [Rehber](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/intlayer_with_next-i18next.md)  | [Adaptör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-i18next.md)  |
| `react-i18next` | [Rehber](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/intlayer_with_react-i18next.md) | [Adaptör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-i18next.md) |
| `i18next`       | [Rehber](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/intlayer_with_i18next.md)       | [Adaptör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/i18next.md)       |
| `react-intl`    | [Rehber](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/intlayer_with_react-intl.md)    | [Adaptör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-intl.md)    |
| `vue-i18n`      | [Rehber](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/intlayer_with_vue-i18n.md)      | [Adaptör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                        | [Adaptör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                        | [Adaptör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                        | [Adaptör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                        | [Adaptör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/ngx-translate.md) |

Paraglide için adaptör yok, ama bir [geçiş rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/migrate_from_paraglide_to_intlayer.md) var. Weglot gibi widget'lar çevirileri kendi servislerinde tutar, bu yüzden bir adaptör onları okuyamaz.

## Mevcut bir uygulamayı adım adım çevirme

<Steps>
<Step number={1} title="Projeyi kurun">

Projenizin kök dizininde çalıştırın:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Ardından dillerinizi ve yapay zeka sağlayıcınızı yazın:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` modele uygulamanızın ne yaptığını anlatır, bu da "Save" veya "Home" gibi kısa etiketlerde yardımcı olur.

</Step>
<Step number={2} title="Metinleri çıkarın">

```bash
npx intlayer extract
```

Dönüştürülecek bileşenleri seçin. Tek bir sayfayla başlayın ve kalanına geçmeden önce hâlâ render edildiğini kontrol edin.

</Step>
<Step number={3} title="Çevirin">

```bash
npx intlayer fill
```

![npx intlayer fill komutu bir başlığı İngilizce, Fransızca ve İspanyolcaya çeviriyor](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

Komut eksik içeriği çevirir ve mevcut çevirileri korur. Token'lar için yapay zeka sağlayıcınıza ödeme yaparsınız veya Ollama ile yerel bir model çalıştırırsınız.

</Step>
<Step number={4} title="Sonucu kontrol edin">

```bash
npx intlayer test
```

Ana dili o dil olan birinden en önemli sayfaları okumasını isteyin: ana sayfa, fiyatlar, ödeme ve yasal metinler. Taşan butonlara da bakın, çünkü Almanca veya Fransızca metin genellikle İngilizceden uzundur.

</Step>
<Step number={5} title="Kullanıcıların ve arama motorlarının her dili bulmasını sağlayın">

Bir dil değiştirici ekleyin, her dile kendi URL'sini verin ve `hreflang` bağlantılarını tanımlayın. Kodu framework'ünüzün rehberi anlatır.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md)
- [Vite ve React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_tanstack.md)
- [Vite ve Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_astro.md)
- [hreflang rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## Sık sorulan sorular

<FAQ>

<Question title="Uygulamamı ücretsiz nasıl çevirebilirim?">

Open source bir i18n kütüphanesi kullanın ve çevirileri kendiniz yazın ya da zaten ödediğiniz bir kodlama ajanına veya yerel bir modele bırakın. Intlayer'ın kütüphanesi ve CLI'ı Apache 2.0 ile ücretsizdir ve `intlayer fill` Ollama ile çalışır, yani API ücreti ödemeden çeviri yapabilirsiniz.

</Question>
<Question title="Kodu yeniden yazmadan uygulamamı çevirebilir miyim?">

Evet. Derleyici, siz bileşenlerde düz metin yazarken metinleri build sırasında çıkarır. Widget koda neredeyse hiç dokunmaz, ama çevirileriniz o zaman harici bir servise bağlı olur.

</Question>
<Question title="ChatGPT veya Claude uygulamamı çevirebilir mi?">

Evet, ikisi de çeviri dosyalarınızı çevirebilir. Modele uygulamanın amacını ve olduğu gibi kalacak kelimelerin listesini verin, sonra `intlayer test` gibi bir kontrol çalıştırın, çünkü modeller büyük dosyalarda string atlayabilir.

</Question>
<Question title="Kendi çeviri sistemimi mi yazmalıyım, kütüphane mi kullanmalıyım?">

Production'a çıkan her şey için kütüphane kullanın. Bir lookup fonksiyonu çabuk yazılır, ama sorunlar dil URL'leri, cookie'ler, çoğullar, sunucu tarafı render ve SEO'da çıkar ve mevcut kütüphaneler bunları zaten yönetir.

</Question>
<Question title="Intlayer'ı next-intl veya i18next ile kullanabilir miyim?">

Evet. Kütüphaneniz mesaj dosyalarınızı göstermeye devam ederken Intlayer onları tamamlayabilir ya da bir compat adaptörüyle aynı API'nin arkasındaki motorun yerini alabilir. Çeviri çağrılarınız iki durumda da aynı kalır.

</Question>
<Question title="Uygulamamı önce hangi dillere çevirmeliyim?">

Analitiğinizde ülkelere ve tarayıcı dillerine bakın, size zaten kullanıcı getiren bir veya iki dille başlayın. Sonradan dil eklemek config'de bir satır ve yeni bir `intlayer fill` çalıştırması gerektirir.

</Question>

</FAQ>
