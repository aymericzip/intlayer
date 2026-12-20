---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "Svelte ve SvelteKit i18n: 2027'de En İyi Kütüphane"
description: "Svelte 5 ve SvelteKit için svelte-i18n, Paraglide, Tolgee, wuchale ve Intlayer karşılaştırması: bundle boyutu, sızıntı, key tipleri ve SSR, benchmark verileriyle."
keywords:
  - en iyi svelte i18n kütüphanesi
  - svelte i18n
  - sveltekit i18n
  - svelte uluslararasılaştırma
  - svelte yerelleştirme
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - svelte i18n kütüphane karşılaştırması
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# SvelteKit ve Vite için en iyi Svelte i18n kütüphanesi: 2027'de nasıl seçilir?

Svelte, i18n için hiçbir şey sunmaz. `$t` yok, locale primitive'i yok, mesaj formatı yok. Her seçenek bir third-party tercihtir ve compile-time i18n'in en ileri gittiği ekosistem Svelte'tir; bu yüzden adaylar birbirinden React veya Vue'dakinden daha fazla ayrışır.

Bu rehber Vite + Svelte ve SvelteKit'i kapsar. Rakamlar, 5 Aralık 2026'da çalıştırılan [Svelte benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/svelte.md) sonuçlarından gelir: her kütüphaneyle build edilen aynı 10 sayfalı, 10 locale'li Vite + Svelte uygulaması.

- [Svelte benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/svelte.md)

## Kısa cevap

Bu varsayılanlar çoğu projeyi kapsar.

- **`svelte-i18n` üzerinde bir Vite SPA çalıştırıyorsanız ve sorunsuzsa**: devam edin. En çok dokümante edilen seçenektir ve ICU okur. Ancak her locale kataloğu bütün olarak gönderilir: benchmark'ta bir sayfadaki çevrilmiş metnin %90'ı başka sayfalara aitti.
- **SvelteKit kullanıyorsanız**: locale'i module-level bir store'da değil, request başına tutan bir kütüphane seçin. Paraglide ve Intlayer bunu halleder. `svelte-i18n` ile bunu kendiniz bağlarsınız (aşağıdaki SvelteKit bölümüne bakın).
- **Çevirileriniz bir TMS'ten veya bir ajanstan ICU olarak geliyorsa**: `svelte-i18n` ya da in-context düzenleme istiyorsanız Tolgee. İkisi de ICU'yu yerel olarak okur.
- **En küçük runtime'ı istiyor ve repoda üretilen dosyaları kabul ediyorsanız**: Paraglide. Kütüphanesi 1.8 KB'tır, ama bir mesajın tüm locale'leri sayfayla birlikte gönderilir.
- **Repoda üretilen dosyalar olmadan tipli key'ler ve sayfa başına en az JavaScript istiyorsanız**: Intlayer. Dinamik modda i18n'siz uygulamaya göre sayfa başına 11.2 KB ekledi; grubun en düşük değeri.

## İçindekiler

<TOC/>

## Kütüphaneleri karşılaştırmadan önce yanıtlanması gereken altı soru

1. **Vite SPA mı, SvelteKit mi?** Bir SPA'da module-level bir store sorun değildir. SvelteKit'te ise sunucudaki request'ler arasında paylaşılır, bu da kısa listeyi değiştirir (bkz. SvelteKit bölümü).
2. **Çevirileri kim yazıyor?** Geliştiriciler, bir TMS, ICU string'leri teslim eden bir ajans ya da bir AI pipeline'ı. `svelte-i18n` ve Tolgee ICU konuşur. Paraglide ve `typesafe-i18n` kendi sözdizimlerini kullanır. Tedarikçinize uygun olanı seçin.
3. **Kaç locale ve sayfa var?** İki locale ve beş sayfa her şeyi gönderebilir. On locale ve kırk route gönderemez; runtime katalogları ile derlenmiş mesajlar arasındaki fark ana maliyet haline gelir.
4. **Key'lerde tiplere ihtiyacınız var mı?** `$_("cart.totl")`, `svelte-i18n`'de bir runtime hatasıdır. Compile-time kütüphaneleri bunu yapısı gereği bir tip hatasına dönüştürür.
5. **Svelte 4 store'ları mı, Svelte 5 rune'ları mı?** Rune'lar locale state'inin sözdizimini değiştirir, paylaşım sorununu değil. Ama bir `.ts` dosyasındaki `$state` düz bir değişkene derlenir, bu yüzden Svelte 5 kullanıyorsanız kütüphanenin runtime'ı rune-aware olmalıdır.
6. **Repoda üretilen dosyalarla yaşayabilir misiniz?** Paraglide ve `typesafe-i18n` ikisi de kaynak ağacınıza JavaScript veya TypeScript üretir. Bazı ekipler için sorun değildir, diğerleri her paralel branch'te merge conflict yaşar.

Cevapları not edin. Aşağıdaki her şey onlara geri döner.

## Tek bir resimde genel görünüm

Svelte i18n, React veya Vue'dan daha geç geldi ve doğrudan compile-time dalgalarına atladı.

![JavaScript i18n kütüphanelerinin tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime sözlükleri (2019 - 2020): svelte-i18n, sveltekit-i18n">

JSON katalogları, tarayıcıda `intl-messageformat` ile parse edilen ICU, module-level store'larda tutulan locale (`$locale`, `$_`). En yaygın kullanılan, iyi dokümante edilmiş; SSR bağlantısı size kalır.

</Accordion>
<Accordion header="Üretilen tipler (2020 - 2022): typesafe-i18n">

Bir generator kataloglarınızı izler ve tipli accessor'lar üretir (`$LL.cart.total()`). Sağlam bir model, repoda üretilen dosyalar ve son zamanlarda pek hareket etmeyen bir repository.

</Accordion>
<Accordion header="Compiler ve colocated içerik (2022 - 2026): Paraglide, wuchale, Intlayer">

Paraglide her mesajı export edilen bir fonksiyona derler, böylece bundler bir route'un hiç çağırmadığını tree-shake eder. `wuchale`, build sırasında markup'tan string'leri çıkarır. Intlayer içeriği bileşen başına tanımlar ve tipleri ve bileşen başına sözlükleri üretir.

</Accordion>
</AccordionGroup>

[JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md) her dalgayı ayrıntılı olarak ele alır.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## En önemli karar: içeriğin nerede durduğu ve ne zaman yüklendiği

Kurulumlar arasındaki bundle farkının çoğunu iki yapısal tercih açıklar:

- **Merkezi veya kapsamlı (scoped) içerik.** Uygulama için tek bir `locales/en.json` ya da bileşen başına bir deklarasyon.
- **Statik veya dinamik import.** Başlangıçta her şey ya da aktif locale (ve ideal olarak aktif route) ihtiyaç anında getirilir.

Grafik, 1 ila 10 sayfalık, 1 ila 10 locale'e çevrilmiş ve sayfa başına yaklaşık 30 KB metin içeren teorik bir uygulamanın payload'unu tahmin eder.

![Mimariye göre teorik içerik sızıntısı](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`svelte-i18n` varsayılan olarak sol üstte yer alır: `register("fr", () => import("./fr.json"))` size locale başına dinamik yükleme sağlar, ama bir locale kataloğu tek bir nesnedir ve onu yüklemek her sayfanın metnini yükler. Paraglide tersini yapar: her mesaj kendi export'udur, böylece tree-shaking sayfa eksenini ortadan kaldırır, ama locale başına yükleme yoktur. Intlayer sayfa eksenini bileşen başına deklarasyonlarla, locale eksenini de dinamik import'larla çözer.

3. soruya cevabınız "çok sayfa" ise, bu bölüme herhangi bir API tercihinden daha fazla ağırlık verin. [Bileşen başına ve merkezi i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md) yazısı aynı ödünleşimin bakım tarafını ele alır.

- [Bileşen başına ve merkezi i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md)

## Adaylar

![Svelte i18n kütüphane ekosistemi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Kütüphane         | İçerik modeli                        | Key tipleri                      | Mesaj formatı              | Kütüphane boyutu (gzip) |
| :---------------- | :----------------------------------- | :------------------------------- | :------------------------- | :---------------------- |
| `svelte-i18n`     | Locale başına JSON katalogları       | Hayır (elle yazılmış union)      | ICU                        | 16.6 KB                 |
| `@tolgee/svelte`  | Merkezi, in-context düzenleme        | Hayır                            | ICU                        | 13.0 KB                 |
| `svelte-intlayer` | Bileşenin yanında `.content.ts`      | Üretilir, varsayılan olarak açık | Intlayer (+ adaptörle ICU) | 3.8 KB                  |
| Paraglide         | Üretilen mesaj fonksiyonları         | Üretilir                         | Kendine ait                | 1.8 KB                  |
| `wuchale`         | Build sırasında markup'tan çıkarılır | Gerekmez (key yok)               | Kendine ait                | Ölçülmedi               |
| `typesafe-i18n`   | Üretilen TS modülleri                | Üretilir                         | Kendine ait                | Benchmark'ta yok        |

Kütüphane boyutu, bundling ve minification sonrasında boş bir bileşendeki store artı accessor'dır. Tek başına pek bir şey söylemez: Paraglide'ın runtime'ı küçüktür çünkü kod reponuza üretilir. Kullanıcıların indirdiği şey kütüphane artı sayfanın içeriğidir; bunu bir sonraki tablo ölçer.

### Bir sayfa gerçekte ne gönderiyor?

Aynı uygulama, sayfa başına ölçüldü. i18n'siz uygulama 31.5 KB JavaScript (gzip) ağırlığındadır. "Ek JS", her kütüphanenin dört yükleme stratejisi arasında ulaştığı en iyi sonuçtur. Sızıntı sütunları, namespace'siz dinamik yüklemeyi ya da bir kütüphanenin desteklediği tek modu kullanır.

| Kütüphane        | Sayfa başına ek JS (en iyi strateji) | Diğer sayfa içeriği | Diğer locale içeriği    |
| :--------------- | :----------------------------------- | :------------------ | :---------------------- |
| Intlayer         | +11.2 KB                             | 58.7%               | 19.3%                   |
| `@tolgee/svelte` | +17.5 KB                             | 90.0%               | 0%                      |
| `svelte-i18n`    | +24.4 KB                             | 90.0%               | 23.1%                   |
| Paraglide        | +29.4 KB                             | 63.1%               | 50.0% (dinamik mod yok) |
| `wuchale`        | +46.8 KB                             | 89.8%               | Ölçülmedi               |

Sürümler: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. Tolgee, `svelte-i18n` ve `wuchale` bazı modlarda kısmi sonuçlara sahip. [Ham sonuçlar](https://github.com/intlayer-org/benchmark-i18n/tree/main) her sayfayı ve locale'i içerir.

- [Ham sonuçlar](https://github.com/intlayer-org/benchmark-i18n/tree/main)

Diğer sayfa sütununu bir taban değere göre okuyun: i18n'siz uygulama zaten %61.6'dadır, çünkü bu Vite SPA her sayfanın markup'ını birlikte bundle'lar. Intlayer ve Paraglide bu tabanda kalır, yani diğer sayfalardan neredeyse hiçbir şey eklemezler. Katalog tabanlı kütüphaneler %90'a çıkar. Locale ekseninde %0'da kalan tek kütüphane Tolgee'ydi; Paraglide ise her mesajın tüm locale'lerini gönderir.

Tablolar iş akışı maliyetlerini dışarıda bırakır. Paraglide reponuza kod üretir; bu, her commit öncesinde bir yeniden üretim adımı ve üretilen dosyalarda merge conflict'ler demektir. Intlayer bir bundler plugin'i (`vite-intlayer`) gerektirir, bu yüzden build'siz bir kurulumda çalışamaz.

## SvelteKit i18n: request başına bir locale

Bir Vite SPA'da module-level bir store doğrudur: tek sekme, tek kullanıcı, tek locale. SvelteKit'te ise aynı modül sunucuda her ziyaretçi için çalışır; bu yüzden bir request sırasında ayarlanan locale bir sonraki request tarafından okunur ve B request'i A request'inin dilinde render edilir. Hata yalnızca eşzamanlı trafikte ortaya çıkar, bu yüzden genellikle production'a kadar ulaşır.

Her adayın buna yaklaşımı:

- **`svelte-i18n`**: store module-level'dır. Locale'i `hooks.server.ts` içinde okur, `locals` ve `load` üzerinden geçirir, ardından kendiniz `setContext` ile ayarlarsınız.
- **Paraglide**: routing'i yöneten bir SvelteKit entegrasyonu sunar ve locale'i paylaşılan bir store yerine her mesaj çağrısında okur.
- **Intlayer**: isteğe bağlı bir `[[locale=locale]]` route segmenti, `hooks.server.ts` içinde header ve cookie'lerden locale tespiti ve root layout'ta locale'i context'e koyan `setupIntlayer(data.locale)`. [SvelteKit rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_svelte_kit.md) her dosyayı tek tek anlatır.

- [SvelteKit rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_svelte_kit.md)

Kütüphaneyi seçmeden önce iki routing sorusunu netleştirin: varsayılan locale'in bir prefix alıp almayacağı (`/en/about` veya `/about`) ve ilk request'in locale'i nereden okuyacağı (URL, cookie veya `Accept-Language`). İkisi de SEO açısından kütüphanenin kendisinden daha önemlidir.

## Commit aktivitesi

Commit'ler her projeye ne kadar emek harcandığını gösterir. Monorepo'lar yayımladıkları her paketi sayar, bu yüzden sayıyı bir kalite değil, bir aktivite sinyali olarak okuyun.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## npm indirmeleri

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

İndirmeler ataleti ölçer. Yıllar önce yayımlanmış bir kütüphane, o zaman onu seçen her proje ve her CI çalıştırması tarafından hâlâ yüklenir; AI asistanları da eğitimde en çok gördükleri kütüphaneleri önerir ve bu da indirmeleri artırır.

## Cevaplarınızı bir kütüphaneyle eşleştirin

<AccordionGroup>
<Accordion header="Vite SPA, küçük ekip, az sayıda locale">

`svelte-i18n`. En çok dokümante edilen seçenektir, `$_` markup içinde doğal okunur, `register` ile `waitLocale()` de locale başına lazy loading'i karşılar. İlk paint'i `isLoading`'e bağlayın, yoksa ham key'ler bir anlığına görünür. Uygulamaya ileride bir sunucu eklenebilecekse, module store'a güvenmek yerine locale'i ilk günden Svelte context'ine koyun; şimdi hiçbir maliyeti yoktur ve ileride yalnızca production'da çıkan bir hatayı önler.

</Accordion>
<Accordion header="Çeviriler bir TMS'ten veya ICU teslim eden bir ajanstan geliyorsa">

`svelte-i18n`, `intl-messageformat` sayesinde yerel olarak ICU destekler, bu yüzden çoğu tedarikçiye doğrudan bağlanır. Tolgee de ICU okur. Paraglide ve `typesafe-i18n` kendi sözdizimlerini kullanır ve dönüştürme gerektirir. Intlayer ICU'yu, kataloglarınızı olduğu gibi tutan `svelte-i18n` adaptörü üzerinden okur. Kendi `.content.ts` formatı kendi çoğul sözdizimini kullanır, bu yüzden bir ICU pipeline'ı adaptörden geçmelidir.

</Accordion>
<Accordion header="Tip güvenliği vazgeçilmezse">

Tek tiplemenin JSON'dan hemen kopan, elle yazılmış bir union olduğu yalın bir `svelte-i18n` kurulumu dışında her şey. `typesafe-i18n`, Paraglide ve Intlayer tipleri içerikten üretir. Bir codebase'i `typesafe-i18n`'e bağlamadan önce repository aktivitesini kontrol edin. [Eksik çevirileri tespit etme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/detecting_missing_translations.md) yazısı, her birinin build sırasında neyi yakaladığını karşılaştırır.

- [Eksik çevirileri tespit etme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/detecting_missing_translations.md)

</Accordion>
<Accordion header="Repoda üretilen dosyalar istemiyorsanız">

Bu, Paraglide ve `typesafe-i18n`'i eler. `svelte-i18n` ve Intlayer çıktılarını `node_modules`'te veya bir build dizininde tutar; Intlayer ile `.content.ts` dosyaları elle yazılmış kaynak koddur, derlenmiş sözlükler ve tipler `.intlayer/` içinde durur ve ignore edilir.

</Accordion>
<Accordion header="Çeviriler AI tarafından üretilecekse">

O zaman merkezi JSON'u haklı çıkaracak bir tüketici kalmaz. Colocated içerik artı eksik locale'leri dolduran bir CLI daha kısa yoldur. Intlayer'ın `fill` komutu kendi API key'inizle (OpenAI, Anthropic, Mistral, Gemini) veya yerel bir modelle çalışır ve yalnızca değişeni çevirir. Tolgee hosted AI çevirisi satar; Paraglide'ın README'si de artık aynı iş için General Translation'ı gösteriyor.

</Accordion>
</AccordionGroup>

## Her kütüphanenin eksik kaldığı yerler

- **`svelte-i18n`**: grubun en ağır runtime'ı, key tipleri yok, sayfa başına bölme yok ve context'i kendiniz bağlamadıkça SvelteKit'te request'ler arasında sızan module-level bir store.
- **Tolgee**: key tipleri yok, sayfa başına bölme yok (%90 diğer sayfa içeriği); öne çıkan özelliği in-context düzenleme.
- **`typesafe-i18n`**: bir watcher süreci, repoda üretilen dosyalar ve son zamanlarda pek hareket etmeyen bir repository.
- **Paraglide**: repoya commit edilen ve her push öncesinde yeniden üretilen dosyalar, paralel branch'lerde merge conflict'ler, bir mesajın tüm locale'leri onunla birlikte gönderilir ve locale bir store'dan okunmak yerine her çağrıda çözülür. Kasım 2026'dan beri proje General Translation'a ait.
- **`wuchale`**: ilginç bir extraction fikri, hâlâ erken aşamada. Svelte benchmark'ında yalnızca kısmi sonuçlar, React benchmark'ında reaktivite sorunları ve zayıf dokümantasyon.
- **Intlayer**: zorunlu build plugin'i, daha küçük ekosistem, ICU yalnızca adaptör üzerinden ve tasarım gereği codebase'e yayılmış içerik; bu yüzden bir çevirmen için tek bir JSON export etmek tooling gerektirir. Dinamik modda benchmark, bir sayfada yine de diğer locale'lerden %19.3 içerik buldu.

## Her seçenek kodda nasıl görünüyor?

Aynı bileşen, başlığı ve bir çoğulu olan bir sepet özeti, her adayla yazıldı. İçeriğin nerede durduğunu, locale'in nasıl saklandığını ve type checker'ın ne bildiğini karşılaştırın.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="İngilizce">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Fransızca">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

`intl-messageformat` üzerinden ICU, module-level bir store'da locale. `$_` herhangi bir string kabul eder; tek tipleme elle yazdığınız bir union'dır.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="İngilizce">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Fransızca">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

Her mesaj üretilmiş, tipli bir fonksiyondur ve hiç çağrılmazsa tree-shake edilir. `paraglide/` klasörü reponuza üretilir ve locale bir store'dan değil, her çağrıda okunur.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="İngilizce">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="Fransızca">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Bir watcher süreci tarafından üretilen tipli accessor'lar. Model sağlamdır; üretilen dosyalar repoda durur ve proje son zamanlarda sessiz.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ tr: "Sepetiniz", en: "Your cart", fr: "Votre panier" }),
    items: t({
      tr: plural({ one: "{{count}} ürün", other: "{{count}} ürün" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

Tüm locale'ler bileşenin yanındaki tek bir dosyada. `useIntlayer` readable bir store döndürür, yani `$content` zaten bildiğiniz auto-subscription'dır; locale de bir modül singleton'ında değil, context'te (SSR-safe) tutulur.

  </Tab>
</Tabs>

Zaten `svelte-i18n` mi kullanıyorsunuz? [`@intlayer/svelte-i18n` compat adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/svelte-i18n.md) paketi bundler seviyesinde alias'lar; böylece Intlayer içeriği sunarken `$_`, `$date`, `$number` ve düz key'leriniz çalışmaya devam eder.

- [`@intlayer/svelte-i18n` compat adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/svelte-i18n.md)

## Karar vermeden önce

**Repository aktivitesini kontrol edin.**

Commit'ler, issue'lara yanıt süresi ve son minor sürümün bu yıl çıkıp çıkmadığı. Bakımcısı olmayan sağlam bir tasarım, sırada bekleyen bir migration'dır.

**npm indirmelerine göre seçmeyin.**

En çok yüklenen kütüphane ilk çıkandır, 2027'deki bir Svelte codebase'ine en uygun olan değil. İndirmeler uygunluğu değil, geçmişi ölçer.

![JavaScript i18n kütüphaneleri tier list'i](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Bakımcıya kimin ödeme yaptığını ve ne sattığını sorun.**

Svelte adaylarından ikisi çeviri satan bir şirkete çıkıyor:

- Paraglide: 16 Kasım 2026'da General Translation'a katıldı ve README'si artık mesaj dosyalarını çevirmek için GT'yi öneriyor.
- Tolgee: kütüphane, Tolgee'nin kendi platformunun giriş kapısıdır.

Bakımcıların finansmana ihtiyacı var ve açık kaynağın çoğu sponsorlukla ayakta kalır. Yine de bu, yol haritasını şekillendirir: barındırılan veya işlenen kelime başına fatura kesen bir şirketin, çeviriyi sizin toolchain'iniz içinde ücretsiz kılmak için pek bir nedeni yoktur. Intlayer kelime başına ücret almaz. `intlayer fill` modeli kendi key'inizle çağırır ve [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md) için koltuk, kelime veya proje sınırı yoktur.

- [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

**AI agent'larına hazır mı?**

Agent'lar i18n'de hâlâ zorlanıyor: locale'leri unutuyor, key uyduruyor ve mesaj sözdizimlerini karıştırıyorlar. Kütüphane, agent'ın içeriği listeleyebilmesi, doldurabilmesi ve test edebilmesi için [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md) veya bir [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md) sunuyor mu? İçerik yükleme varsayılan olarak optimize mi, yoksa birinin her çeyrekte namespace'leri ve lazy import'ları gözden geçirmesi mi gerekiyor?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)
- [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)

**Kullanılmayan içeriğin tespiti.**

Kataloglar yalnızca büyür. Intlayer'ın build'i kullanılmayan alanları purge eder ve loglar (`build.purge`). Paraglide oraya mimarisiyle ulaşır, çünkü çağrılmayan bir mesaj fonksiyonu tree-shake edilir. Geri kalan her şey temizliği size bırakır.

**Geliştirici deneyimi.**

İlk çevrilmiş string'e kadar geçen süre, editör desteği (hover ve go-to-definition sunan [VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)), bileşenlerinizdeki hardcoded string'leri dışarı çıkaran bir [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) ve geliştirici olmayanların pull request açmadan içeriği düzenleyebileceği bir yol ([görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)).

- [VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)
- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)
- [görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="svelte-i18n 2027'de hâlâ doğru varsayılan mı?">

Küçük bir kataloğu olan bir Vite SPA için evet. En çok dokümante edilen seçenektir ve ICU uyumluluğu birçok ekip için önemlidir. SvelteKit'te veya birkaç düzine sayfayı geçince maliyetleri (tip yok, kapsamlama yok, paylaşılan store) birikmeye başlar.

</Question>

<Question title="SvelteKit SSR için hangi Svelte i18n kütüphanesi güvenli?">

Locale'i request başına tutan bir kütüphane: Paraglide onu her çağrıda çözer, Intlayer Svelte context'inde tutar. Locale'i `locals`, `load` ve `setContext` üzerinden kendiniz geçirdiğinizde `svelte-i18n` de çalışır.

</Question>

<Question title="Paraglide'ın tree-shaking'i gerçek mi?">

Sayfalar için evet: benchmark'ta Paraglide diğer sayfalardan neredeyse hiçbir şey eklemedi. Locale'e göre bölmez, bu yüzden bir mesajın tüm locale'leri sayfayla birlikte gönderilir. İkisini de kendi stack'inizde kontrol edin.

</Question>

<Question title="Kütüphane seçimi SEO'yu etkiler mi?">

Dolaylı olarak. Crawler'lar routing'e, `hreflang`'e, `<html lang>`'e ve metnin sunucuda render edilen HTML'de olup olmadığına bakar. Bkz. [hreflang rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/hreflang_guide_multilingual_seo.md).

- [hreflang rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Daha fazlası

- [Svelte i18n benchmark: bundle boyutu, sızıntı ve locale değiştirme süreleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/svelte.md)
- [Doğrudan yerine geçen `svelte-i18n` compat adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/svelte-i18n.md)
- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)
- [Compiler ve deklaratif i18n karşılaştırması](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md)
- [Bileşen başına ve merkezi i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md)
- [Build sırasında bundle optimizasyonu nasıl çalışır](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)
- [Vite + Svelte uygulamasında i18n kurulumu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+svelte.md)
- [SvelteKit uygulaması](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_svelte_kit.md)

Aynı rehber şunlar için de var

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_solid_i18n_library.md)
