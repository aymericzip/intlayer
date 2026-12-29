---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "i18n Nedir? Uluslararasılaştırmanın Anlamı (ve l10n Farkı)"
description: "i18n, internationalization (uluslararasılaştırma) demektir: i, 18 harf, n. Neyi kapsadığı, l10n, g11n ve t9n'den farkı, kod örnekleri ve yaygın hatalar."
keywords:
  - i18n anlamı
  - i18n ne demek
  - i18n nedir
  - i18n
  - i18n vs l10n
  - l10n
  - Uluslararasılaştırma
  - Yerelleştirme
  - Blog
  - Web Geliştirme
  - çok dilli
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# i18n anlamı: uluslararasılaştırma nedir ve l10n'den farkı ne?

**i18n**, internationalization (uluslararasılaştırma) kelimesinin kısaltmasıdır: ilk harf i, son harf n ve aradaki 18 harf. Yazılımı, kodunu değiştirmeden her dile ve bölgeye (metin, tarih, sayı, para birimi, yazı yönü) uyarlanabilecek şekilde geliştirmek anlamına gelir.

<iframe title="i18n hakkında her şey: Web uluslararasılaştırmasının tam rehberi" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## İçindekiler

<TOC/>

## i18n ne anlama gelir?

"i18n" bir numeronimdir: ilk harfine, çıkarılan harf sayısına ve son harfine indirgenmiş bir kelime. Geliştiriciler bunu kullanır çünkü kelimenin tamamını yazmak uzun sürer. Diğer yaygın örnekler l10n (localization, yerelleştirme) ve a11y'dir (accessibility, erişilebilirlik).

Pratikte, uluslararasılaştırılmış bir uygulama metinlerini ve formatlarını kodun dışında tutar. Hardcoded bir etiket yerine:

```jsx
<button>Submit</button>
```

bileşen bir anahtar okur ve uygulama, kullanıcının diline uygun sözlüğü yükler:

```jsx
<button>{t("submit_button")}</button>
```

Japonca eklemek için bir Japonca sözlük eklersiniz, bileşene dokunmazsınız.

## i18n ile l10n, g11n ve t9n arasındaki fark

| Terim | Açılımı                                     | Neyi kapsar                                                                                                         | Örnek                                                                           |
| :---- | :------------------------------------------ | :------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------ |
| i18n  | internationalization (uluslararasılaştırma) | Kodu her locale'e hazır hale getirmek: dışarı çıkarılmış string'ler, locale'e duyarlı formatlama, sağdan sola düzen | `<button>Submit</button>` yerine `t("submit_button")` kullanmak                 |
| l10n  | localization (yerelleştirme)                | Ürünü tek bir locale'e uyarlamak: çevrilmiş metin, yerel formatlar, görseller, yasal içerik                         | Fransızca sürümü "Envoyer" ve gün/ay/yıl tarihleriyle yayınlamak                |
| g11n  | globalization (küreselleşme)                | Birden fazla pazarda satış yapmanın genel stratejisi; i18n ve l10n'i birleştirir                                    | Almanya ve Japonya'da açılış yapmaya karar vermek, sonra ikisi için de çalışmak |
| t9n   | translation (çeviri)                        | Metni bir dilden diğerine aktarmak. l10n'in bir parçasıdır                                                          | "Submit" kelimesini "Envoyer" olarak çevirmek                                   |

i18n bir kez yapılır, çoğunlukla geliştiriciler tarafından. l10n her yeni locale için tekrarlanır, genellikle çevirmenler tarafından. i18n'i, direksiyonu iki tarafa da takılabilen bir araba üretmek gibi düşünün; l10n ise arabayı Birleşik Krallık'ta satmak için direksiyonu sağa almaktır.

## i18n kodda nasıl görünür?

Kütüphane kullanmadan minimal bir sürüm:

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

Gerçek uygulamalar bundan fazlasına ihtiyaç duyar: çoğul formlar, sayfa ve locale başına lazy loading, tipli anahtarlar, locale routing. i18n kütüphanelerinin üstlendiği iş budur. Stack'iniz için birini seçmek üzere:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_react_i18n_library.md)
- [Vue ve Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_vue_i18n_library.md)
- [Svelte ve SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_solid_i18n_library.md)
- [Next.js: next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [Uygulamanızı birden çok dile nasıl çevirirsiniz](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_translate_an_app.md)

## Neler uluslararasılaştırılmalı?

1. Metin: başlıklar, gövde metni, butonlar, placeholder'lar.
2. Hata mesajları: "Geçersiz e-posta adresi" Fransızcada "Adresse e-mail non valide" olur.
3. E-postalar ve bildirimler: şifre sıfırlama, sipariş onayı, push mesajları.
4. Erişilebilirlik etiketleri: `alt` metinleri ve `aria-label` değerleri, ekran okuyucular kullanıcının dilinde konuşsun diye.
5. Sayılar: ABD'de "1,000.50", Almanya'da "1.000,50".
6. Para birimleri: sembol, sembolün konumu ve ayraçlar değişir ("$1,000.50" ve "1.000,50 €"). Tutarın kendisini dönüştürmek bir fiyatlandırma kararıdır ve i18n'in dışında kalır.
7. Birimler: ABD'li kullanıcılar için 68°F, diğerlerinin çoğu için 20°C.
8. Yazı yönü: Arapça ve İbranice sağdan sola okunur, bu yüzden düzenin aynalanması gerekir.
9. Tarih ve saat: ABD'de "12/25/2026, 3:00 PM", Fransa'da "25/12/2026 15:00".
10. Saat dilimleri: EST ile 15:00'teki bir webinar, Londra'daki bir izleyici için GMT ile 20:00'dir.

## i18n neden önemli?

İngilizce okumayan kişiler ürününüzü ancak kendi dillerini konuşuyorsa kullanabilir; tarih, fiyat ve birimler de kendi formatlarında olunca daha doğru okunur. Arama motorları da her dil sürümünü kendi pazarında sıralayabilir; yeter ki URL'ler, `hreflang` etiketleri ve `<html lang>` doğru ayarlanmış olsun. Bkz. [SEO ve i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/internationalization_and_SEO.md) ve [hreflang rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/hreflang_guide_multilingual_seo.md).

- [SEO ve i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/internationalization_and_SEO.md)
- [hreflang rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/hreflang_guide_multilingual_seo.md)

## Yaygın i18n zorlukları

![i18n sıkıntıları illüstrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- Bakım: her içerik değişikliği her dile ulaşmalıdır, yoksa sürümler birbirinden uzaklaşır.
- String birleştirme: `"Hello, " + username + "!"` kelime sırası farklı olan dillerde bozulur. `Hello, {username}!` gibi placeholder'lar kullanın.
- Çoğul formlar: İngilizcede iki form vardır, Arapçada altı, Japoncada bir. ICU MessageFormat'ı ya da kütüphanenizin çoğul API'sini kullanın. Bkz. [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/icu_message_format.md).
- Metin uzunluğu: Almanca string'ler çoğu zaman İngilizcelerinden uzundur, bu yüzden sabit genişlikli butonlar taşar.
- Kodlama: her yerde UTF-8 kullanın, yoksa Latin olmayan alfabeler bozuk karakterlere dönüşür.
- Dil değiştirme: kullanıcılar uygulamayı yeniden yüklemeden veya tekrar oturum açmadan dil değiştirmeyi bekler.
- Sağdan sola desteği: RTL'yi geç eklemek, düzeni baştan elden geçirmek demektir.
- Kültürel anlam: simgeler, renkler ve jestler her yerde aynı anlama gelmez.

- [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/icu_message_format.md)

## En iyi uygulamalar

- i18n'i ilk commit'ten planlayın. Sonradan eklemek, tüm codebase'de hardcoded string avına çıkmak demektir.
- Bir kütüphane kullanın. Çoğul formlar, interpolasyon ve formatlama çözülmüş problemlerdir.
- Bileşenlerde hiç hardcoded metin bırakmayın. Bir lint kuralı bunu zorunlu kılabilir.
- Tarih, sayı, para birimi ve listeler için elle formatlamak yerine `Intl` API'lerini kullanın. Bkz. [tarih, saat ve sayı formatlama](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/date_time_number_formatting_locales.md).
- Eksik çevirileri kullanıcılara ulaşmadan CI'da yakalayın. Bkz. [eksik çevirileri tespit etme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/detecting_missing_translations.md).
- Çevirmenlere bağlam verin: ekran görüntüleri, bir görsel editör veya bir önizleme ortamı, arayüze sığmayan çevirilerin önüne geçer.

- [tarih, saat ve sayı formatlama](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/date_time_number_formatting_locales.md)
- [eksik çevirileri tespit etme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/detecting_missing_translations.md)

## Çeviri dosyaları mı, CMS mi?

Bir blog veya pazarlama sitesi için WordPress, Wix ya da Drupal gibi bir CMS genellikle birden fazla dili kutudan çıktığı haliyle destekler. İş mantığı olan bir uygulamada ise içerik genellikle codebase içindeki çeviri dosyalarında durur ve bir i18n kütüphanesiyle yönetilir.

Çeviri dosyalarının bir dezavantajı var: bir içerik değişikliği, kod değişikliği ve deploy gerektirir. İçeriği headless bir CMS'e taşımak bunu çözer, ama kendi maliyetlerini getirir:

- Her CMS birden fazla dili iyi desteklemez, bu yüzden eklentiler ve geçici çözümler birikir.
- Locale'ler iki kez yapılandırılır: bir kez CMS'te, bir kez uygulamada.
- CMS ile kod arasında bölünmüş içeriği tutarlı tutmak daha zordur.
- Premium CMS planları ve i18n eklentileri para tutar.

İçeriği kimin düzenlediğine göre seçin. Geliştiriciler düzenliyorsa repodaki dosyalar yeterlidir. Bir içerik ekibi düzenliyorsa bir CMS'i ya da çeviri dosyalarınıza bağlı bir editörü planlayın.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="i18n neyin kısaltmasıdır?">

Internationalization (uluslararasılaştırma). "18", ilk "i" ile son "n" arasındaki 18 harfin yerini tutar.

</Question>

<Question title="i18n nasıl okunur?">

Genellikle İngilizce "i-eighteen-n" diye okunur. Bazıları doğrudan "internationalization" der.

</Question>

<Question title="i18n ile l10n arasındaki fark nedir?">

i18n, kodu her locale'i destekleyecek şekilde hazırlar. l10n (yerelleştirme) ise ürünü metni çevirip yerel formatları uygulayarak belirli bir locale'e uyarlar.

</Question>

<Question title="i18n çeviri ile aynı şey mi?">

Hayır. Çeviri (t9n) yalnızca metindir. i18n ayrıca çoğul formları, tarihleri, sayıları, para birimlerini, yazı yönünü ve bunların hepsini değiştirilebilir kılan kod yapısını kapsar.

</Question>

<Question title="i18n mevcut bir uygulamaya sonradan eklenebilir mi?">

Evet, ama baştan başlamaktan daha pahalıya mal olur: her hardcoded string bulunup dışarı çıkarılmalıdır ve tek bir dil için kurulan düzenler, daha uzun metinler veya sağdan sola yazılar için çoğu zaman yeniden ele alınmalıdır.

</Question>

</FAQ>
