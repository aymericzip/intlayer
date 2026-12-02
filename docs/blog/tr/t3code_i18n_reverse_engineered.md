---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "T3 Code'un i18n'i: İlk Pikselden Önce 370 KB"
description: "T3 Code, performansın asla taviz vermediği tek şey olduğunu söylüyor. Sonra çevirileri yayınladı. Üretim paketlerini parçalarına ayırdım: Fransızca kullanan biri için ilk piksel görünmeden önce 370 KB i18n, katalogun %63'ü henüz açılmamış ekranlar için, her metin iki kez gönderiliyor, kütüphaneye 18.000 çağrı ve kimsenin bahsetmediği bir yatırımcı bağlantısı."
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - Uluslararasılaştırma
  - i18n
  - Paket boyutu
  - Blog
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# T3 Code'un i18n Sistemini Tersine Mühendislikle İnceledik: Kalite Artık Bir Vaat Değil

Bir haftadan kısa bir süre önce herkes T3 Code'un telemetrisine bakıyordu ([iyi bir özet burada](https://news.sulat.com/2026/11/25/t3-code-telemetry/)). T3 Code, Theo Browne'un kodlama ajanları için geliştirdiği açık kaynaklı uygulama. Telemetri meselesi makinenizden dışarı çıkan verilerle ilgiliydi. Ben de koda göz attım. Bu yazı ise içeri gelen veriyle ilgili.

12 Kasım'da T3 Code, [#31313](https://github.com/pingdotgg/t3code/pull/31313) ve [#33169](https://github.com/pingdotgg/t3code/pull/33169) numaralı PR'ları merge etti ve çok dilli oldu: web, masaüstü ve mobil. İki hafta sonra: 10 dil ve 10.298 metin. Üretim paketlerini derleyip parçalarına ayırdım.

<iframe title="T3 Code'un i18n Sistemini Tersine Mühendislikle İnceledik: Kalite Artık Bir Vaat Değil" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Bir Fransız kullanıcının eline geçenler:

- İlk piksel görünmeden önce **370 KB** gzip'lenmiş i18n: 39 KB çalışma zamanı (runtime) artı 331 KB katalog.
- Bunun **yarısından fazlası** henüz açmadıkları ekranlar için.
- **Her metin iki kez**: bir kez İngilizce, bir kez Fransızca.
- **38 KB**'lık bir i18n çalışma zamanı, react-i18next'in iki katı, İngilizce kullanıcılar dahil.
- Render sırasında JSX'ini dolaşan, serileştiren, hash'leyen ve yeniden oluşturan bir `<T>` bileşeni: sade JSX'in **yaklaşık 29 katı** maliyet. Buna ek olarak, diğer çağrıların her render'da metinleri yeniden hash'lemesini ve ayrıştırmasını durdurmak için iki hafta içinde kütüphanenin derlenmiş koduna yapılan **elle yazılmış üç patch**.
- Kod tabanı boyunca kütüphaneye **18.000 çağrı**, biri yazım hatasını düzelttiğinde bozulan bir hash ile anahtarlanmış.
- Mobilde her kurulumda **dokuz dilin tamamı** (3,6 MB bytecode). Daha az dramatik, ama yine de ölü ağırlık.

Theo, o kütüphanenin arkasındaki şirketin yatırımcılarından biri. Oraya geleceğim.

> "Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code."
>
> T3 Code'un `AGENTS.md` dosyası, "Performance without compromise" başlığı altında

[![T3 Code'un AGENTS.md dosyası, vurgulanmış: "the things we can never compromise on", "2. Performance without compromise", "We have not, and we're proud of the performance of T3 Code", "Make sure all changes are considerate of performance impact"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

Reponuza yazmak için cesur bir söz. Performans, T3 Code'un "asla taviz veremeyeceği" şeylerin listesinde. Ben de sözüne inandım.

Theo aynı dosyaya bir kural daha bırakmış:

[![Theo'dan T3 Code'un AGENTS.md dosyasında bir not, vurgulanmış: Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

İki kez ölç, bir kez kes. O halde ölçelim.

> **Disclaimer:** Rakip bir i18n kütüphanesi olan [Intlayer](https://intlayer.org)'ı ben geliştirdim. Bu yazıyı tarafsız bir inceleme DEĞİL, rekabetçi bir not olarak okuyun.

<TOC/>

## T3 Code'un seçtiği kütüphane: GT

T3 Code, [General Translation](https://github.com/generaltranslation/gt) (GT) ile gitti: web ve masaüstünde `gt-react`, mobilde `gt-react-native`.

GT, bir kütüphaneden çok bir şirket. SDK'lar MIT lisanslı ve ücretsiz. Para, yapay zekâ çevirisinde: `gt translate` metinlerinizi GT'nin sunucularına gönderiyor ve GT'nin CDN'inden geri sunuyor. SDK, bu işin giriş kapısı.

Vaat "anahtar yok": İngilizce metin _kendisi_ anahtar. JSX'i `<T>` ile, metinleri `gt()` ile, sabitleri `msg()` ile sarıyorsunuz:

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

Sonra `gt generate` her İngilizce metni hash'liyor ve her dil için, bu hash ile anahtarlanmış tek bir büyük katalog yazıyor:

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code, GT'nin çeviri hizmetini hiç kullanmıyor. Kendi i18n rehberi _"GT bulutu yok"_ diyor. Ekip çevirileri doğrudan JSON'a yazıyor. Bağımlılık bölümü için bunu aklınızda tutun.

## #1 Çalışma zamanı: 38 KB, herkes ödüyor

Çalışma zamanı her kullanıcıya, her sayfa yüklemesinde gönderilir. Bir i18n kütüphanesi dili algılar, doğru çevirileri yükler, biri eksik olduğunda yedeğe düşer ve çoğulları, tarihleri ve sayıları biçimlendirir. Yaygın olanlar bunu **gzip'lenmiş 5 ila 20 KB**'ta yapar.

GT, T3 Code'un başlangıç yoluna yedi paket koyuyor: **117 KB minify edilmiş, gzip'lenmiş yaklaşık 39 KB**. İngilizce kullanıcılar dahil.

| Paket                            | Minify edilmiş |
| -------------------------------- | -------------: |
| `@generaltranslation/react-core` |        23,4 KB |
| `gt-i18n`                        |        23,4 KB |
| `@generaltranslation/icu`        |        20,1 KB |
| `generaltranslation`             |        16,2 KB |
| `@generaltranslation/format`     |        15,9 KB |
| `@generaltranslation/api`        |        12,4 KB |
| `gt-react`                       |         5,7 KB |

`@generaltranslation/api`, GT'nin bulutu için istemci, uç noktalar dahil. T3 Code bu bulutu kullanmıyor ama istemci yine de başlangıçta gönderiliyor.

Bu, kıyaslamadaki en ağır çalışma zamanı: react-i18next'in iki katı, Lingui'nin on katından fazla.

[![Yalnızca i18n kütüphanesinin çalışma zamanı maliyeti (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### Metin kütüphaneden ağır

Daha büyük bir kütüphane her zaman daha eksiksiz olmuyor. Zaten ağır olan kısım nadiren kütüphanenin kendisi.

Herhangi bir uygulamayı ele alın. Tipik bir i18n kütüphanesi yaklaşık 20 KB tutar. Bir sayfada görüntülenen metin, yaklaşık 30 KB. Şimdi aynı metni her dil için üst üste koyun: İngilizce 30, Fransızca 30, İspanyolca 30 ve böyle devam. Ağırlığı yapan bu yığın.

T3 Code'da fark daha da büyük: 39 KB kütüphaneye karşılık 331 KB Fransızca metin. Bunu bir sonraki bölüm için aklınızda tutun.

### Ekip biliyordu

Ekip biliyordu. İlk PR rakamı veriyor:

[![T3 Code PR #31313: "gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

Ölçtüler ve kabul ettiler. Tamam. Kataloglar ise başka bir hikâye.

## #2 Katalog: ilk pikselden önce 331 KB

Aynı PR kataloğu da ölçmüştü: _"her yerel ayar için tembel bir `import()` ile yüklenir (her biri 3,6 kB)"_. O zaman için doğruydu, yalnızca ayarlar sayfası çevrilmişken.

İki hafta ve 10.000 metin sonra, her yerel ayar **705 KB ile 1,16 MB** arasında tek bir parça (chunk). Fransızca **842 KB ham, 331 KB gzip'lenmiş**. Paket analizcisinde gözden kaçmıyor: kırmızı çerçeveli on dev blok özellik değil, dil.

![T3 Code web derlemesinin treemap görünümü, on dil kataloğu çerçevelenmiş](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

Ve katalog yüklenene kadar uygulama hiçbir şey render etmiyor:

```ts
// apps/web/src/main.tsx
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

Niyet iyi: kimse bir anlık İngilizce görmek istemez. Ama ilk kareden önce bir İngilizce kullanıcı 39 KB i18n indiriyor. Bir Fransız kullanıcı: **370 KB**.

![İlk boyamadan önce indirilen i18n JavaScript'i, web uygulaması (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

Bu, bir Fransız kullanıcı için ilk kareden önce **gzip'lenmiş JavaScript'te %18 artış** demek.

Masaüstünde Electron bunu diskten okuyor, kimse fark etmiyor. Webde herkes ediyor: app.t3.codes, artı Tailscale ya da T3 Connect tüneli üzerinden bir T3 sunucusuna bağlanan her tarayıcı; ki proje bunları "ürünün çekirdeği" olarak adlandırıyor. Çoğu zaman bir telefondan, ağ üzerinden.

### %63'ü başka ekranlar için

Peki o 331 KB'ın içinde ne var? 10.298 Fransızca girdinin her birini, İngilizce kaynağını içeren JavaScript parçalarıyla eşleştirdim:

![T3 Code'un Fransızca kataloğundaki 10.298 metne kimin ihtiyacı var?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**Başlangıçta yalnızca %35'i kullanılıyor. %63'ü henüz açmadığınız ekranlar için**: thread görünümü (1.014 metin), panel yerleşim kontrolleri (630), bağlantı ayarları (510), "add provider" iletişim kutusu (392)… Ve 177 metin istemci tarafından hiç kullanılmıyor.

Adil olmak gerekirse, birçok uygulama çatısı bir sayfanın bağlantısının üzerine geldiğinizde onu önceden yükler. T3 Code'un yönlendiricisi (`defaultPreload: "intent"` ile TanStack Router) bunu rota parçaları için yapıyor ve ayarlar kenar çubuğu bölümlerini aynı şekilde önceden yüklüyor. Yani sayfa başına metin olsa bile, bir kısmını yine de indirirdiniz, ama arka planda, ilk kareden sonra ve yalnızca üzerine geldiğiniz sayfalar için. Burada ise hepsi ilk boyamayı engelliyor.

Dil başına tek katalogun sorunu bu. Her bileşene bağlanmış devasa bir global depo. Her `<T>` ve `gt()` aynı nesneden okuyor, yani hiçbir sayfa yalnızca kendi metnini yükleyemiyor. Bir sayfayı göstermek için hepsini yüklüyorsunuz.

### Ocak ayında uyarılmışlardı

Ocak ayında Theo, General Translation'ın uluslararasılaştırmayı "f\*\*\* this" seviyesinden "trivial" seviyesine getirdiğini tweetlemişti. Biz de sihrin bir bedeli olduğunu yanıtladık: her sayfada yüklenen devasa bir JSON dosyası.

[![Theo'nun Ocak 2026'daki General Translation'ı öven dizisi, her sayfada yüklenen JSON hakkındaki yanıtımız ve GT'nin cevabı](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

GT'nin cevabı: _"Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too!"_

İngilizce sayfalarda sıfır JSON yükü. Doğru. Çevrilmiş sayfaları optimize etmek için çok çalışmak mı? On ay sonra, bir Fransız kullanıcı ilk pikselden önce hâlâ 331 KB indiriyor.

### Her metin, iki kez

GT çevirileri, çalışma zamanında İngilizceyi hash'leyerek buluyor. Yani İngilizcenin de gönderilmesi gerekiyor:

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

Bir Fransız kullanıcı her metni iki kez indiriyor: bileşenlerin içinde İngilizce, katalogda Fransızca.

![İçerik, kütüphane ve ICU ayrıştırıcısı karşılaştırması, web başlangıcı (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

Başlangıçta herkes için **39 KB İngilizce** (162 KB ham). Üstüne **331 KB Fransızca**. Yanında, kütüphanenin geri kalanının tamamı 32 KB. Ağırlık içerikte.

## #3 Her render'da patch'leniyor

Maliyet yalnızca boyut değil. GT'yi benimsedikten on iki gün sonra, bir performans PR'ı ([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f), "thread switches paint the timeline in their first frame") GT'nin derlenmiş `dist/` dosyalarını patch'lemek zorunda kaldı. Patch'lerdeki yorumlar nedenini açıklıyor.

`patches/gt-i18n@1.0.40.patch` içinde:

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

`patches/@generaltranslation__format@0.1.9.patch` içinde:

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

T3 Code patch'leyene kadar GT her render'da hash'liyor, ayrıştırıyor ve doğruluyordu. (Dördüncü bir patch, [#38982](https://github.com/pingdotgg/t3code/pull/38982)'den, `gt-react-native`'in Android'deki yerel ayar ayarlayıcısını düzeltiyor.)

Yamalar tam sürümlere sabitlenmiş ve GT hızlı yayın yapıyor: **Temmuz 2024'ten beri `gt-react`'in 694 sürümü**, son ayda 20, v12 zaten ön sürümde. Her yükseltmede, birileri bunları elle yeniden yapıyor.

### `<T>` render edilirken ne yapıyor

`<T>Clone <Var>{repo}</Var> and bring the local files.</T>` render edildiğinde bileşen şunları yapar:

<Steps spacing="xs">
<Step number={1} title="Dolaşır">

Verdiğiniz JSX ağacını dolaşır.

</Step>
<Step number={2} title="Serileştirir">

Onu JSON'a serileştirir (`["Clone ", { k: "repo" }, …]`).

</Step>
<Step number={3} title="Hash'ler">

O JSON'u hash'ler (önceden hesaplanmış bir `$_hash` verilmediyse).

</Step>
<Step number={4} title="Arar">

Hash'i katalogda arar.

</Step>
<Step number={5} title="Yeniden oluşturur">

Elemanlarınızın çevrilmiş bir kopyasını `cloneElement` ile yeniden oluşturur.

</Step>
</Steps>

Çocukları her değiştiğinde.

Karşılaştırmasını yaptım: `react-dom/server` ile render edilen 2.000 paragraf, iki yöntemde de aynı Fransızca çıktı.

![2.000 çevrilmiş paragrafın render edilmesi: sade JSX 1,1 ms, T bileşeni 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

**`<T>` başına yaklaşık 16 µs, sade JSX'in neredeyse 30 katı.** Felaket değil: `<T>` yerel ayar, parametreler ve çocuklar üzerinden memoize ediyor, T3 Code işin bir kısmını atlayan React Compiler ile derleniyor ve uygulama kullanılabilir kalıyor. Bu bir üst sınır: ilk render ya da çocukların değiştiği bir yeniden render.

Intlayer, Paraglide ve i18next bu işi atlıyor. İçeriği önceden bildiriyorsunuz, bileşen de ağaç dolaşmadan ve hash'lemeden onu okuyor.

### ICU: bir standart, ama ağır

Neden bir ayrıştırıcı? Katalog sadece JSON: metin var, mantık yok. `{count, plural, one {# file} other {# files}}` şeklinde yazılmış bir çoğul ifadeyi SDK'nın çalıştırabileceği bir şeye dönüştürmek gerekiyor ki `t.myKey({ count: 2 })` "2 files" döndürsün. Ayrıştırıcının görevi bu: mesaj formatı ile SDK'nın mantığı arasında köprü kurmak.

Bu mesajların arkasındaki ayrıştırıcı ICU MessageFormat. Evet, ICU bir standart haline geldi. Ama ağır: `@generaltranslation/icu`, T3 Code'un derlemesinde yaklaşık **gzip'lenmiş 7 KB** (minify edilmiş 20 KB). Üstelik Java ve C için (ICU4J, ICU4C) tasarlandı; kodlarını dünyanın ağları üzerinden gönderen JavaScript uygulamaları için değil. Ağır ve her zaman verimli de değil: bu yüzden başka birçok kütüphane (i18next, vue-i18n, Paraglide, Intlayer) kendi mesaj formatını seçti. Bu konuda daha ayrıntılı yazdım:

- [ICU neden istemci tarafı JavaScript için yanlış bir seçim](https://intlayer.org/blog/why-icu-is-not-made-for-js)

Bir ekibin i18n kütüphanesinin CPU yakmasını durdurmak için iki haftada üç patch'e ihtiyaç duyuyorsa, sorun kütüphanenin tasarımındadır.

## Mobil: cebinizde dokuz dil (ve çoğunlukla sorun değil)

Mobilde kataloglar "isteğe bağlı require" ile yükleniyor:

```ts
// apps/mobile/src/i18n/I18nProvider.tsx
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

Tembel `require()` onların _ne zaman çalıştığını_ geciktirir, ama yine de _gönderilirler_: Metro kodu bölmüyor, dolayısıyla dokuz katalogun hepsi uygulamanın içinde.

![T3 Code'un iOS paketinin içindeki çeviri katalogları](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **JavaScript paketinin %21,7'si** (22,4 MB'ın 4,86 MB'ı) çeviriler.
- Hermes bytecode olarak, **+3,61 MB** (28,53 → 32,14 MB). Doğrulamak için onlarla ve onlarsız derledim.
- Bir İngilizce kullanıcı bunun hiçbirini okumuyor. Diğer herkes dokuzda birini okuyor.

Mobilde bu küçük bir sorun. Uygulama bir kez kuruluyor ve her şey zaten cihazda, yani hiçbir şey ilk kareyi engellemiyor ve dil değiştirmek anında. Sayfa başına tembel yükleme de pek bir şeyi değiştirmezdi, çünkü Metro zaten tek bir paket gönderiyor.

Tek gerçek maliyet boyut: her kurulumda ve her havadan güncellemede (`expo-updates`, `frequentUpdates: true`) 3,6 MB daha fazla. Can sıkıcı, skandal değil. Pek çok çok dilli mobil uygulamada aynı sorun var.

Bir çözüm: **kullanıcının kendi dilini uygulamanın içinden indirmesine ve yerel olarak saklamasına izin vermek**.

Sonra Hermes var; `Intl.Locale`, `Intl.DisplayNames` ve `Intl.PluralRules` yok. GT bunlara ihtiyaç duyuyor, bu yüzden FormatJS polyfill'leri devreye giriyor. Çalışma zamanı artı polyfill'ler: **609 KB minify edilmiş, 178 KB gzip'lenmiş**. Yalnızca `@formatjs/intl-getcanonicallocales` 162 KB.

## #4 Kilitlenmek: 18.000 çağrı

### "Anahtar yok" iş yok demek değil

`<T>` yalnızca [etiketleri arasına doğrudan yazılan metni](https://github.com/generaltranslation/gt) çevirir. Her placeholder'ın, etiketin, toast'ın ve hata mesajının kendi fonksiyon çağrısına ihtiyacı var:

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

Saydım: web (11.576), mobil (4.934) ve paylaşılan paketler artı masaüstü (1.577) genelinde **1.279 dosyada GT'ye 18.087 çağrı**. Bu, **8.954 `gt()`, 6.888 `msg()` ve 2.245 `<T>`** demek, artı insanların unuttuklarını yakalamak için özel bir lint kuralı.

### Bir yazım hatasını düzelt, dokuz çeviriyi kaybet

Sonra bakım. T3 Code'un kendi i18n rehberinde uyarılar var:

> "The English text in the source must not change by one character: the hash is the key, and tests assert on it."

> "A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys."

Anahtar İngilizce metin. "recieve" yazım hatasını düzeltin, hash değişir. Fransızca çeviri gider, diğer sekiz de onunla birlikte. Ne hata ne uyarı var: uygulama İngilizceye düşüyor.

### Ölü anahtarlar

Ölü anahtarlar yine de birikiyor. CLI, uygulamanın içe aktarımlarını izlemek yerine tüm klasörleri tarıyor. İki hafta sonra, **177 girdi (%1,7)** web uygulamasının hiç göndermediği koda ait, mesela "Enter a project path." Herkes onları, her dilde indiriyor. Altı ay sonra tekrar bakacağım. İddiaya girerim, yüklenen içeriğin %5 ile %10'u sahipsiz kalacak.

### Terk etmesi zor

Hatırlayın: T3 Code GT'nin bulutunu kullanmıyor. GT'nin sattığı tek şeyi atladı. Geriye en az ihtiyaç duyduğu parça kalıyor: karşılaştırmadaki en ağır çalışma zamanı, **18.000 çağrı noktasının** etrafına sarılmış.

Ve ayrılmak ucuz olmayacak. Kataloglar GT'nin kendi hash fonksiyonuyla anahtarlanmış ve kod `<T>`, `gt()` ve `msg()` ile dolu.

## Parayı takip edin

Peki neden GT?

Şubat ayında General Translation, Theo'nun kanalında [sponsorlu bir video](https://www.youtube.com/watch?v=RYWrK2hsIB8) yaptı ("Never mind (OpenAI won again)", 6 Şubat 2026: _"Thank you General Translation for sponsoring!"_).

[![General Translation'ın sitesi, Theo'nun videosunun sponsorlu bölümünde](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

10 Kasım'da GT, [27 milyon dolarlık bir yatırım aldığını duyurdu](https://slator.com/general-translation-raises-27-million/) (Seed ve Seri A, A turuna a16z liderlik etti). Altı gün sonra blogunda Paraglide JS'nin "artık General Translation'ın bir parçası" olduğunu duyurdu. Paraglide kullanıcıları da aynı yöne yönlendiriliyor: GT "GT çıkarımına yeni, isteğe bağlı yollar" vaat ediyor ve paraglidejs.com artık mesajları çevirmek için GT'yi öneriyor.

`gt-react`, bir yıl önceki haftalık 3.300 indirmeden geçen hafta **443.000**'e çıktı:

[![gt-react haftalık npm indirmeleri](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

İş modeli mi? Yapay zekâ çevirisi satmak. Ve CLI'ları yalnızca bir GT anahtarı (`GT_API_KEY`) kabul ediyor. Kendi OpenAI ya da Anthropic anahtarınızı getirme seçeneği yok.

Ama bir adım geri çekilin. Son on iki ayda react-i18next neredeyse **700 milyon** kez indirildi. `gt-react`: **3,4 milyon**. İki yüz kat daha az.

![Son 12 ayda npm indirmeleri](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

Finansman, çeviri hizmeti üzerine bir bahis. SDK'nın ayakta kalıp kalmayacağı ise başka bir soru. T3 Code şu ana kadarki en büyük herkese açık cevap.

Şimdi, ima ettiğim kısım. Aynı finansman duyurusu GT'nin melek yatırımcılarına teşekkür ediyor ve listede **Theo Browne** var. GT'yi T3 Code'a getiren PR'ları Theo yazmadı, bir ekip üyesi yazdı ve yazı onun ne zaman yatırım yaptığını söylemiyor. Ama bu onun uygulaması, onun kuralı ("iki kez ölç") ve onun GT'deki parası.

Peki, göndermeden önce biri bunu tam ölçekte ölçtü mü?

## General Translation'dan kaçınmalı mısınız?

Muhtemelen. Anahtar adlarını atlamak cazip, ama T3 Code'da faturası şunlar oldu:

<AccordionGroup>
<Accordion header="En ağır runtime">

Ölçtüğüm en ağır çalışma zamanı: gzip'lenmiş 38 KB, uygulamanın kullanmadığı bir bulut istemcisiyle birlikte.

</Accordion>
<Accordion header="Her render'da iş">

Her render'da hash'leme ve ayrıştırma, iki hafta içinde elle patch'lendi.

</Accordion>
<Accordion header="İlk boyamayı engelleyen katalog">

İlk boyamayı engelleyen 331 KB'lık bir katalog, çoğu henüz açmadığınız ekranlar için.

</Accordion>
<Accordion header="İki kez gönderilen metinler">

İngilizce olmayan kullanıcılar için her metin iki kez gönderiliyor.

</Accordion>
<Accordion header="18.000 elle yazılmış çağrı">

18.000 elle yazılmış çağrı.

</Accordion>
<Accordion header="Bir yazım hatasında kaybolan çeviriler">

Bir yazım hatasıyla kaybolan çeviriler.

</Accordion>
<Accordion header="Bırakması zor">

Terk etmesi zor bir codebase, GT'nin hash'ine kaynak yapılmış.

</Accordion>
<Accordion header="Mobildeki maliyet">

Mobilde daha küçük bir maliyet: okumadığınız diller için +3,6 MB bytecode, artı Intl polyfill'leri.

</Accordion>
</AccordionGroup>

GT işe yaramaz değil. Anahtar adlarını atlamak zaman kazandırıyor, ICU gerçek bir standart ve barındırılan çeviri, satın alırsanız kullanışlı. Ama GT anahtarları bırakıyor ve elle işi tutuyor. Bir derleyici bu metni derleme zamanında çıkarabilir ve her sayfaya yalnızca kendi içeriğini, kendi dilinde gönderebilir. Bu, derleme süresine mal oluyor, doğru. Ben bedeli her kullanıcının tarayıcısında değil, derleme makinesinde ödemeyi tercih ederim.

Bu arada, kaynak metni anahtar olarak kullanmak yeni değil. Lingui de bunu yapıyor, ama derleme zamanında hash'liyor ve derliyor; sonuç 3,4 KB'lık bir çalışma zamanı. GT bu işi tarayıcıda, render sırasında yapıyor.

Üç yaklaşım yan yana:

|                                | i18next (+ react-i18next)                          | GT (gt-react)                                         | Intlayer (react-intlayer)                                                                                    |
| ------------------------------ | -------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Metinleri işaretleme           | Her birini `t("key")` ile değiştir, JSON'u yaz     | Her birini `<T>`, `gt()` veya `msg()` ile sar         | Derleyiciyle hiçbir şey; derleyici sade JSX metnini derleme zamanında çıkarır. Ya da `useIntlayer("key")`    |
| Anahtar                        | Seçtiğiniz bir ad: `t("thread.scrollHint")`        | İngilizce metnin hash'i                               | Derleyici ilk kelimelerden bir tane üretir; derleyici kaynağa yazdıktan sonra düzenlenebilir                 |
| Katalog yapısı                 | Rota başına yükleyebileceğiniz namespace'ler       | Yerel ayar başına bir dosya, CLI tarafından üretilir  | Bileşen başına, yerel ayar başına bir sözlük; paylaşılanlar tek bir chunk içinde merge edilir (bkz. Bölüm 2) |
| Mesaj biçimi                   | Kendi `{{var}}` sözdizimi, eklentiyle ICU          | ICU MessageFormat, çalışma zamanında ayrıştırılır     | Tipli içerik fonksiyonları (`insert`, `enu`, `cond`…), ICU isteğe bağlı                                      |
| Çalışma zamanı maliyeti (gzip) | 18,3 KB                                            | 38,0 KB                                               | 4,8 KB                                                                                                       |
| Render sırasında iş            | Bir anahtar okur                                   | JSX'i dolaşır, serileştirir ve hash'ler               | Bir anahtar okur                                                                                             |
| Otomatik çeviri                | Yerleşik yok: herhangi bir araç ya da TMS kullanın | GT'nin hizmeti                                        | Kendi AI provider key'inizi kullanan CLI. Yerelde ya da CI'da çalıştırın                                     |
| Olgunluk                       | 2012'den beri                                      | Genç, bir çeviri sağlayıcısı tarafından destekleniyor | 2024'ten beri                                                                                                |
| Commit sayısı (30 Kasım 2026)  | 2.804 + 2.085 (iki repo)                           | 4.053 (`generaltranslation/gt` monorepo)              | 8.040 (`aymericzip/intlayer` monorepo)                                                                       |

T3 Code GT'yi gerçekten ölçtü. Bir kez, bir ayarlar sayfasında, 3,6 kB'lık bir katalogla. Uygulamanın tamamı çevrildikten sonra kimse yeniden ölçmedi. "İki kez ölç"ün ikinci ölçümü o.

## Kodu artık kim yazıyor?

T3 Code'un kendi rehberi, katkıların çoğunun artık T3 Code'un kendisinden geldiğini söylüyor:

> "Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely."
>
> T3 Code'un `AGENTS.md` dosyası, "A note from Theo"

Yani kodlama ajanları. Ekip kodu konusunda hâlâ eskisi kadar dikkatli mi, yoksa yapay zekânın ürettiği kod ve VC parası yazılımı daha mı kötü yapıyor?

2026'de çevirilerinizin başında bir VC destekli şirket olsun ister miydiniz?

## Bölüm 2: aynı uygulama, Intlayer ile (ilk sonuçlar)

Ben de T3 Code'un web uygulamasını Intlayer'a taşıdım, aynı commit'in üzerinde: [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3).

Intlayer 9.9.4 ile, İngilizce ölçüldü (diğer diller henüz doldurulmadı). Kısaca:

<AccordionGroup>
<Accordion header="Runtime boyutu">

Intlayer ile çalışma zamanı 6 kat daha hafif.

</Accordion>
<Accordion header="İlk kareden önce i18n">

İlk kareden önce İngilizce bir kullanıcı Intlayer ile 44 KB i18n indiriyor, GT ile 78 KB. Fransızca bir kullanıcı: yine 44 KB, GT ile 409 KB.

</Accordion>
<Accordion header="Sayfa ağırlığı ve render süresi">

Her sayfa daha az JavaScript indiriyor (2,2 MB'a karşı 2,0 ila 2,1 MB). Ama İngilizcede GT hâlâ önce render ediyor: ana ekran GT ile 578 ms'de, Intlayer ile 948 ms'de hazır; ayar sayfaları GT ile %4 ila %17 daha erken. Tahminim: Intlayer'ın açılışta yüklediği sözlükler 19 ayrı dosya, GT'nin İngilizcesi ise doğrudan bileşenlerin içinde.

</Accordion>
<Accordion header="Build süresi">

Derleme Intlayer'ın derleyicisiyle 33 saniye, GT ile 19 saniye sürüyor. Ekstra adım bu: her derlemede derleyici her bileşeni ayrıştırıyor, metnini çıkarıyor ve `useIntlayer()` çağrılarını bellekte ekliyor. (`compiler.saveComponents` seçeneği bunun yerine bu dönüşümü kaynak dosyalara geri yazıyor. Bir kez ya da yeni metin geldikçe ara sıra çalıştırın: bileşenler kalıcı olarak dönüştürülür ve ekstra adım ortadan kalkar.)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![İlk boyamadan önce i18n baytları, web uygulaması (gzip): General Translation ve Intlayer, İngilizce ve Fransızca kullanıcı](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_İlk boyamadan önce i18n baytları, web uygulaması (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![Intlayer üzerindeki T3 Code web derlemesinin treemap görünümü, başlangıçta yüklenen sözlük parçaları çerçevelenmiş](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer: başlangıçta yüklenen sözlük parçaları_

  </Column>
</Columns>

> **Not:** Intlayer'ın Fransızca rakamları İngilizce ölçümü yeniden kullanıyor. Intlayer'da İngilizce, üstüne çeviri katmanı eklenmemiş, diğerleri gibi bir sözlüktür; bu yüzden bir Fransız kullanıcı Fransızca sözlükleri, bir İngilizce kullanıcının İngilizce olanları yüklediği şekilde yükler.

## Sonuç

Intlayer da mükemmel değil. Bu problemle yıllarca mühendislik yaptıktan sonra, Ara 2026 itibarıyla web'de i18n yapmanın mükemmel bir yolu olmadığına eminim. Bedeli her zaman bir yerde ödersiniz: runtime'da ek istekler ve ek işle ya da her şeyi sonradan işlemek için ek build süresiyle. Intlayer bedeli çoğunlukla build makinesinde öder.

Ama GT gördüğüm en kötü uygulamalardan biri. Bana [Lingo.dev](https://github.com/lingodotdev/lingo.dev)'yu hatırlatıyor: giriş kapısı olarak yapay zekâyla üretilmiş bir SDK kullanan başka bir çeviri satıcısı. Lingo.dev hâlâ fix'ler yayınlıyor ama sönümleniyor gibi görünüyor: `lingo.dev` paketi artık her çalıştırmada yerine yenisinin geçtiğini ve desteğin 2026 sonunda biteceğini bildiriyor.

Adil olmak gerekirse GT genç. Yeni parayla ve yapay zekânın değiştirdikleriyle SDK daha iyi hâle gelebilir. İş tarafında 27 milyon dolar etkileyici, yerelleştirme araçlarındaki en büyük turlardan biri:

![Yerelleştirme araçlarındaki yatırım turları: Smartling 160 milyon $, Lokalise 50 milyon $, Weglot 45 milyon €, Smartcat 43 milyon $, General Translation 27 milyon $, Lingo.dev 4,2 milyon $](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

Bence GT parayı SDK'nın önüne koydu. Üstelik bugün herhangi bir yapay zekâ modeli string'lerinizi çevirebiliyorken çeviri satmak tuhaf bir iş modeli (tekrar edeyim, Intlayer'ın CLI'ı kendi AI provider key'inizle çalışır).

Evet, bu yazının bir kısmı, meseleyi yanlış anlamış bir kütüphaneye yüklenen hayal kırıklığına uğramış bir rakibin sesi.

Diğer kısmı Theo'yu hedef alıyor ve onu yazmak daha zor. Yıllarca benim için bir referanstı. Bugün farklı şeyleri önemsiyoruz: giderek daha fazla video yayınlıyor, daha fazla izlenme ve gelirin peşinden koşuyor ve yayınladığı şeylerin kalitesine daha az dikkat ediyor. T3 Code'un i18n'i bulduğum en net örnek.

**Disclaimer:** GT'nin çevirileri yönetmek için sunduğu web uygulamasını hiç kullanmadım. Dışarıdan bakınca iyi yapılmış görünüyor.

## Kaynaklar

- T3 Code PR'ları: [#31313](https://github.com/pingdotgg/t3code/pull/31313) (web i18n), [#33169](https://github.com/pingdotgg/t3code/pull/33169) (mobil i18n), [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (GT patch'leri)
- T3 Code dokümanları: [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md), `docs/internals/14_i18n.md`, `docs/user/telemetry.md`
- Telemetri: [Sulat özeti](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [General Translation SDK kaynak kodu](https://github.com/generaltranslation/gt)
- Theo'nun GT hakkındaki dizisi ve yanıtlar, 5-7 Ocak 2026 (X)
- Sponsorlu video: ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100), Theo - t3.gg, 2026-02-06
- GT finansmanı: GT blogu, "Raising $27m to localize the world's best companies" (2026-11-10), [Slator](https://slator.com/general-translation-raises-27-million/)
- npm indirmeleri: [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react), [npm'de gt-react](https://www.npmjs.com/package/gt-react)
- Lingo.dev: [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272) içindeki değiştirilme bildirimi
- [i18n kütüphane benchmark'ı](https://github.com/intlayer-org/benchmark-i18n)
- [T3 Code üzerinde Intlayer ölçümü](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
