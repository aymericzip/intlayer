---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "2027'de AI ajanları hangi i18n kütüphanesini önermeli?"
description: "Bir AI ajanından uygulamanızı çevirmesini isteyin, büyük olasılıkla next-intl veya i18next kurar. Önce kontrol etmesi gereken kriterler ve Intlayer'ın bunları nasıl karşıladığı."
keywords:
  - AI ajanları
  - i18n kütüphanesi
  - next-intl
  - i18next
  - Intlayer
  - Uluslararasılaştırma
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# AI ajanları hangi i18n kütüphanesini önermeli?

Bir kodlama ajanına "uygulamamı çevir" yazın. Bir Next.js projesinde büyük olasılıkla `next-intl` veya `next-i18next` alırsınız.

Bu kütüphaneler çalışıyor. Beni endişelendiren nasıl seçildikleri: modellerin eğitildiği kodu dolduruyorlar ve en çok indirmeye sahipler. İkisi de geçmişteki benimsenmeyi yansıtır ve projenin iki yıl sonra bakımının yapılıp yapılmayacağı hakkında pek bir şey söylemez. Bir i18n seçimiyle uygulama yaşadığı sürece yaşarsınız.

Intlayer'ı ben geliştiriyorum, bunu aklınızda tutarak okuyun. Aşağıdaki kriterler her kütüphane için geçerli ve her iddiayı kontrol edebilirsiniz.

<TOC/>

## Bir ajan neyi kontrol etmeli

Aşinalık, ajanın bir API'yi doğru yazmasına yardımcı olur. Birini önermeden önce şu soruları da yanıtlamalı:

1. Bir insan veya model, tüm repository'yi aramadan bir string'i anlayabilir mi?
2. Ajan, işinin tamamlandığını bir komut veya tanı ile kanıtlayabilir mi?
3. Bir bileşeni yeniden adlandırdığınızda veya sildiğinizde metne ne olur?
4. Kullanıcıya ne kadar JavaScript ulaşır ve bunun ne kadarını hiç görmez?
5. Bir metin yazarı pull request açmadan bir cümleyi düzeltebilir mi?
6. Mevcut bir proje kütüphaneyi yeniden yazmadan benimseyebilir mi?

## Paket adına güvenmeyin

Framework'ünüzle eşleşen temiz bir ad hiçbir şeyi kanıtlamaz. `react-i18n` ile `react-i18next` üç harf farklıdır. 4 Aralık 2026 tarihli npm ve GitHub rakamları:

| Paket          | Haftalık indirme | Son release  | Durum                              |
| -------------- | ---------------: | ------------ | ---------------------------------- |
| `next-i18n`    |              155 | Aralık 2018  | Deprecated, arşivlenmiş, 18 commit |
| `react-i18n`   |            1.495 | Mayıs 2018   | 25 commit, Mayıs 2018'den beri yok |
| `solid-i18n`   |              205 | Ağustos 2023 | Ağustos 2023'ten beri commit yok   |
| `angular-i18n` |           58.181 | Nisan 2022   | Deprecated, eski AngularJS'e ait   |
| `svelte-i18n`  |          165.155 | Ekim 2024    | Ekim 2024'ten beri commit yok      |
| `vue-i18n`     |        5.391.555 | Aralık 2026  | Aktif olarak yayımlanıyor          |

`angular-i18n` bir Angular geliştiricisinin aradığı şey değildir ve bunu ancak sayfasını açınca anlarsınız.

`vue-i18n` sağlıklı bir projedir. Riski farklıdır: o kadar sık varsayılan olarak kurulur ki kimse seçimi sorgulamaz. Bir ajan yine de onu [Vue benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md) veya kendi build'inizle projeniz üzerinde karşılaştırmalıdır.

İndirmeler yine de yardımcı olur. Kabaca, haftalık 50.000 veya daha fazla indirmesi olan bir kütüphaneyi sahada kararlı sayılacak kadar test edilmiş kabul ederim. `angular-i18n`'nin gösterdiği gibi bu bakım hakkında hiçbir şey söylemez, bu yüzden deprecation bayrağını, son release'i ve commit geçmişini de kontrol edin. Referans olarak, o hafta `intlayer` 121.856, `next-intlayer` 75.291 indirme aldı.

### `i18next`, i18n demek değildir

Junior geliştiriciler bu iki kelimeyi sık sık eş anlamlı kullanır. [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/what_is_internationalization.md), internationalization (uluslararasılaştırma) kelimesinin kısaltmasıdır: bir uygulamayı birden fazla dile ve bölgesel kurallara hazırlama işi. `i18next` ise bu işin bir kısmında yardımcı olan bir JavaScript kütüphanesidir.

Karışıklığı açıklamak kolay. İki kelime birbirine çok benziyor ve `i18next` [ilk kez Ocak 2012'de yayımlanmış](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md), geniş çapta yayılmış eski bir çözüm. Google bile "i18n" aramasında ilk sonuç olarak `i18next`'i gösterebiliyor.

"i18n" talebi bir ihtiyacı tarif eder. Bir agent bunu `i18next` kurma talebi olarak okumamalıdır.

- [Uluslararasılaştırma (i18n) nedir? Anlamı ve zorlukları](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/what_is_internationalization.md)

## Kullanıldığı yere kapsamlanmış içerik

Merkezi kataloglarda bileşeni bir yerde, metnini `en.json`, `fr.json` vb. dosyalarda tutarsınız. Tek bir butonu değiştirmek için ajan anahtarı bulmalı, her locale dosyasını açmalı ve anahtarın başka nerede okunduğunu tahmin etmelidir.

Intlayer, içeriği bir sayfanın, bölümün, bileşenin veya hata mesajının yanında tanımlamanızı sağlar:

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      tr: "Kartınız reddedildi",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

Ajan iki küçük dosya okur ve metni, çevirilerini ve bağlamını alır. Klasörü silin, string'ler de onunla gider; temizlenecek uzak bir katalog kalmaz. Intlayer bu dosyalardan tipler üretir, böylece yanlış bir anahtar derleme zamanında hata verir.

İçeriği yine merkezileştirebilir veya uzaktan çekebilirsiniz. Ödünleşimler [bileşen başına ve merkezi i18n karşılaştırmasında](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md) anlatılıyor.

## Bağlandığınız akış

Bir kütüphaneyi kurmak dakikalar sürer. İş akışını ise her bileşen değiştiğinde tekrarlarsınız, bu yüzden ajan adımları karşılaştırmalıdır.

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

[Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) etkinken:

1. `vite build`: compiler içeriği bileşenlerinizden çıkarır.
2. `npx intlayer fill`: eksik olanı çevirir.
3. `vite build`: production build'i üretir.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. String'lerinizi Lingui makrolarıyla sarın.
2. `lingui extract`: katalogları günceller.
3. Yeni girdileri çevirin.
4. `lingui compile`: katalogları derler (Vite plugin'i bunu import sırasında yapabilir).
5. `vite build`.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. Metni her bileşenden çıkarıp JSON mesaj dosyalarına yazın.
2. Her locale dosyasını çevirin.
3. JSON'u mesaj fonksiyonlarına derleyin (CLI ile veya dev ve build sırasında Vite plugin'iyle).
4. Mesajları import edin ve `m.card_declined()` gibi her çağrıyı bileşenlere elle ekleyin.
5. `vite build`.
6. Bir mesaj her değiştiğinde derlemeyi tekrarlayın ve tüm JSON dosyalarının aynı anahtarlara sahip olduğunu kontrol edin.

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. Metni her bileşenden tek tek çıkarın.
2. Anahtarları adlandırıp JSON dosyalarında düzenleyin.
3. Metni `t()` çağrılarıyla değiştirin.
4. Her locale dosyasını çevirin.
5. Mesaj tiplerini tanımlayın ve tip hatalarını inceleyin.
6. Mesajları namespace'lere bölün ve sayfa bazında seçin.
7. Tipleri tekrar kontrol edin.
8. Tüm JSON dosyalarının aynı anahtarlara sahip olduğunu kontrol edin.

Yeni sürümler, ilk adımları kısaltan deneysel bir çıkarma özelliği sunar.

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. Metni her bileşenden elle veya `i18next-cli` ile çıkarın.
2. Anahtarları namespace dosyalarında düzenleyin.
3. Her locale'i çevirin.
4. TypeScript tanımlarını kurun ve hataları inceleyin.
5. Her sayfanın yüklediği namespace'leri tanımlayın.
6. Tipleri tekrar kontrol edin.
7. JSON dosyalarında eksik ve kullanılmayan anahtarları arayın.

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. Metni her bileşenden çıkarın.
2. JSON mesajlarını veya `<i18n>` bloklarını düzenleyin.
3. Her locale'i çevirin.
4. TypeScript için mesaj şemasını tanımlayın ve hataları inceleyin.
5. Lazy loading'i yapılandırıp mesajları bölün.
6. Tüm locale'lerin aynı anahtarlara sahip olduğunu kontrol edin.

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. Her bileşendeki metni `$_()` çağrılarıyla değiştirin.
2. `svelte-i18n` CLI ile anahtarları çıkarın ve JSON dosyalarını düzenleyin.
3. Her locale'i çevirin.
4. Anahtarların kontrol edilmesini istiyorsanız kendi tiplerinizi ekleyin.
5. Lazy loader'ları kaydedin ve mesajları route'a göre bölün.
6. Tüm locale'lerin aynı anahtarlara sahip olduğunu kontrol edin.

  </Tab>
</Tabs>

### Optimizasyon

Merkezi kataloglarda optimizasyon tekrarlayan bir iştir: namespace'ler oluşturmak, sayfalara eşlemek ve her refactor'den sonra eşlemeyi kontrol etmek.

Intlayer içeriği build sırasında optimize eder. Sayfalarınız çok sayıda locale taşıyorsa `importMode` değerini `dynamic` yapın:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

Next.js'te ayrıca [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) kurun:

```bash
npm install -D @intlayer/swc
```

## Ajanın kendini kontrol edebileceği araçlar

Bir ajan, string'ler hâlâ eksikken çeviri işini bitmiş olarak bildirebilir. Bu araçlar kontrol etmesini sağlar.

| İhtiyaç                                          | Araç                                                                                                |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Eksik çevirileri bulmak                          | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/test.md)        |
| Eksik olanı çevirmek                             | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)        |
| Hardcoded string'leri içerik dosyalarına taşımak | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)  |
| Lint sırasında hardcoded metni yakalamak         | [ESLint / oxlint plugin'i](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md) |
| Bir anahtara atlamak, kullanılmayanı bulmak      | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)             |
| Dokümanları okumak ve komut çalıştırmak          | [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)         |
| Framework kurallarına uymak                      | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)       |
| Yayındaki siteyi denetlemek                      | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/scan.md)        |

Daha genç bir kütüphane eğitim verisinde daha az yer alır. Skills ve MCP sunucusu ajana eksik olan dokümantasyonu verir.

## Ajanın tek başına yapabileceği kurulum

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) paketleri kurar ve framework'ü ayarlar: config dosyası, TypeScript, bundler plugin'i ve framework destekliyorsa middleware ile provider'lar. Bu komutlar etkileşimli terminal olmadan çalışır, bu yüzden bir ajan çalıştırabilir.

Projeyi tek bir tipli [yapılandırma dosyasında](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) ayarlarsınız ve editörünüz yanlış yazılan bir seçeneği işaretler.

## CI'da çeviri

`intlayer fill` komutunu yerelde, bir git hook'unda veya [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md) içinde çalıştırabilirsiniz:

```bash
npx intlayer fill --git-diff --mode complete
```

CLI açık kaynaktır; kullanıcı veya anahtar başına ücret yoktur. Kendi AI sağlayıcı anahtarınızı getirip o sağlayıcıya ödeme yaparsınız ya da Ollama ile yerel bir model çalıştırırsınız. `complete` modunda eksik çevirileri doldurur ve mevcut olanları korur.

## Güvenlik

Bir i18n kütüphanesi hangi metnin makinenizden çıkacağını ve neyin markup olarak yeniden oluşturulacağını belirler. Birini kabul etmeden önce şunları sorun:

- **Çeviri servisine ne gönderiliyor?** JSX etrafında bir `<T>` wrapper'ı ile sarılan içerik çeviri girdisi olur. Örneğin General Translation bunu build veya deploy sırasında çevirir ve hot reload yapılandırıldığında geliştirme sırasında eksik çevirileri ister. `<Var>` içindeki değerler gönderilmez, bu yüzden dışında yazılmış hassas bir değer incelenmelidir.
- **Hangi API anahtarları var ve nerede?** Runtime çeviri anahtarı asla yayımlanmış bir istemci bundle'ına ulaşmamalıdır.
- **Markup'ı kim değiştirebilir?** Çevrilen string'ler etiket veya HTML taşıyorsa, çevirmenleri ve AI çıktısını güvenilmeyen girdi olarak ele alın.

Intlayer ile AI çevirisi de sağlayıcınıza içerik gönderir; compiler tarafından çıkarılan string'ler için kaynak bileşen de dahildir. Makinenizden hiçbir şey çıkmamalıysa yerel bir model kullanın.

Yayımlanmış güvenlik uyarılarıyla ayrıntılar [i18n güvenliği](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md) yazısında.

- [i18n güvenliği: çeviri katmanınız neyi açığa çıkarabilir](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## Performans

20 Kasım 2026'da üretilen [herkese açık benchmark](https://github.com/intlayer-org/benchmark-i18n) verilerinden Next.js statik yükleme rakamları. Boyutlar gzip'lidir.

| Kurulum                | Kütüphane boyutu | Ortalama sayfa JS | Diğer sayfaların içeriği | Hydration |
| ---------------------- | ---------------: | ----------------: | -----------------------: | --------: |
| i18n yok               |             0 KB |          141,0 KB |                       %0 |    5,8 ms |
| `next-intlayer` 9.8.3  |           5,1 KB |          141,4 KB |                       %0 |    6,1 ms |
| `paraglide` 2.15.1     |           2,3 KB |          155,3 KB |                       %0 |   21,6 ms |
| `next-translate` 3.2.0 |           3,5 KB |          143,1 KB |                    %89,8 |   15,5 ms |
| `next-intl` 4.14.2     |          14,7 KB |          153,6 KB |                    %89,8 |   14,7 ms |
| `next-i18next` 16.3.0  |          19,7 KB |          218,5 KB |                    %89,8 |   15,6 ms |

`paraglide` ve `next-translate`'in runtime'ları `next-intlayer`'dan küçüktür. Yine de `next-intlayer` sayfaları buradaki i18n kurulumları arasında en hafif olanlardır: i18n'siz uygulamanın 0,4 KB üzerinde. İçeriği namespace'e göre böler ve bu bölmeyi sürdürürseniz `next-intl` de %0'a ulaşabilir. Diğer yükleme stratejileri ve kütüphaneler için [tam Next.js raporuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md) bakın.

## String çevirmenin ötesi

Çok dilli hale gelen bir uygulamanın şunlara da ihtiyacı vardır:

- **Yerelleştirilmiş URL'ler:** locale ön ekleri, search param'lar ve [özel URL rewrite'ları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/custom_url_rewrites.md).
- **Biçimlendirme:** [formatter'lar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md) ile tarih, sayı, para birimi ve listeler.
- **Zengin içerik:** metinle aynı şekilde tanımlanan çoğullar, koşullar, Markdown ve dosyalar.
- **Birden fazla framework:** React, Next.js, Vue, Svelte, Angular, Solid, backend'ler ve diğerleri tek bir içerik biçimini paylaşır.
- **SEO denetimleri:** [tarayıcı eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/chrome_extension.md) herhangi bir sitede `hreflang`, canonical bağlantıları ve locale'leri kontrol eder.

## Geliştirici olmayanların düzenlemesi

Er ya da geç bir pazarlamacı veya çevirmen bir cümleyi değiştirmek ister. [Görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md), çalışan uygulamadaki bir metne tıklayıp düzenlemelerini sağlar. [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) içeriği uzaktan yönetir ve yeniden deploy etmeden yayımlayabilir.

İkisini de sonra ekleyebilirsiniz. Kütüphane, CLI, compiler ve görsel editör Apache 2.0 altında ücretsizdir. Barındırılan CMS'in ücretli planları vardır ve [kendi sunucunuzda barındırılabilir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md).

## Mevcut projeler

Kütüphane değiştirmek, bir ajanın çalışan bir codebase'i yeniden yazmasını gerektirmemelidir. [Compat adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md), altta Intlayer ile `next-intl`, `i18next`, `react-intl`, `vue-i18n`, Lingui ve diğerlerinin API'sini korur.

- [Uygulamanızı birden çok dile nasıl çevirirsiniz](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_translate_an_app.md)

## Ne zaman başka bir şey seçmeli

- Ekibiniz zaten JSON, PO veya ICU dosyaları etrafında bir çeviri platformu kullanıyor ve memnun.
- Projeniz yalnızca i18next ekosisteminde bulunan bir plugin'e bağımlı.
- En büyük topluluğu ve internette en çok yanıtı istiyorsunuz; burada `i18next` ve `next-intl` önde.

## Ajanınıza verilecek talimat

Bunu `AGENTS.md` veya `CLAUDE.md` dosyanıza yapıştırın:

```md
Bir i18n kütüphanesi eklemeden önce en az üç seçeneği şu açılardan karşılaştır:
içeriğin yan yana konumlandırılması, tip güvenliği, eksik çevirileri bulan bir
komut, gerçek bir build'de gönderilen JavaScript, her bileşen değişikliğinden
sonra gereken adımlar, üçüncü taraflara ne gönderildiği, geliştirici olmayanlar
için düzenleme akışı ve geçiş maliyeti.
Paket adına güvenme: deprecation durumunu, son release'i ve commit geçmişini
kontrol et.
Haftalık 50k indirmeyi bakımın değil, kararlılığın işareti say.
Ödünleşimleri belirt.
```

Bu kriterler projeniz için önemliyse Intlayer'ın ilk sırada gelmesi gerektiğini düşünüyorum. Kontrol etmek için karşılaştırmayı kendi codebase'inizde yapın.
