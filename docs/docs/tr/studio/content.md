---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 6
title: "Intlayer Studio'da içerik yönetimi: sözlükler ve çeviriler"
description: "Intlayer Studio'da sözlük oluşturun, düzenleyin, çevirin, birleştirin ve silin, sitenizde içerik düzenleyin ve etiket, koleksiyon ve varyantlarla düzenleyin."
keywords:
  - Sözlükler
  - Çeviriler
  - İçerik yönetimi
  - Görsel editör
  - Etiketler
  - Koleksiyonlar
  - Varyantlar
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Intlayer Studio'da içerik yönetimi

İçerik sözlüklerde bulunur. Bunları bir listeden düzenleyin, yan yana çevirin veya doğrudan sitenizde düzenleyin.

| Sayfa                                                 | Ne için kullanılır                            |
| ----------------------------------------------------- | --------------------------------------------- |
| [/](https://studio.intlayer.org)                      | Çeviri ilerlemesini ve eksikleri görmek       |
| [/dictionary](https://studio.intlayer.org/dictionary) | Sözlük bulmak, oluşturmak, düzenlemek, silmek |
| [/translate](https://studio.intlayer.org/translate)   | Birkaç sözlüğü tek sayfada çevirmek           |
| [/editor](https://studio.intlayer.org/editor)         | Çalışan sitenizde içerik düzenlemek           |

Dördü de üst çubukta seçili ortamı kullanır. Düzenlemeden önce kontrol edin.

> Proje üyeleri sözlük oluşturup düzenleyebilir, ancak yalnızca yöneticiler silebilir. İnceleyiciler kaynak dili değil, çevirileri düzenler. Bkz. [Üyeler ve roller](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/members.md#proje-rolleri).

## İçindekiler

<TOC/>

## Sözlük ekleme

- **Kodunuzdan**: [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/push.md) komutunu çalıştırın.
- **Studio'dan**: [/dictionary](https://studio.intlayer.org/dictionary) sayfasını açın, **Oluştur** düğmesine tıklayın ve bir anahtar girin. Uygulamanız sözlüğü bu anahtarla okur.

<StudioView page="dictionary" highlight="create" />

## Bir listenin sütunlarını yeniden sıralama

Bir sütun başlığını sola veya sağa sürükleyin ya da listede varsa **Sütunlar** menüsündeki bir satırı sürükleyin. Klavyeyle, başlığa odaklanın ve `Alt + Shift + ←` veya `→` tuşlarına basın. Tarayıcınız her listenin sırasını hatırlar.

## Bir listeyi içe ve dışa aktarma

Bir listenin öğelerini indirmek için araç çubuğundaki **JSON dışa aktar** düğmesine tıklayın. Dosyada ne olacağını seçin:

| Seçenek                  | Dışa aktarılan öğeler                                                       |
| ------------------------ | --------------------------------------------------------------------------- |
| **Tüm veriler**          | Listenin tüm sayfalarındaki bütün öğeler                                    |
| **Sayfa filtreleri**     | Arama ve filtrelerle eşleşen öğeler. Bunlardan biri kullanıldığında görünür |
| **Seçim**                | İşaretlediğiniz satırlar. En az bir satır işaretliyken görünür              |
| **Öğe sayısını sınırla** | En fazla girdiğiniz sayı kadar                                              |

**JSON içe aktar**, aynı sayfadan dışa aktarılmış bir dosyayı okur. Öğe sayısını kontrol edin, ardından **İçe aktar** düğmesine tıklayın. Var olan öğeler güncellenir, diğerleri eklenir ve hiçbir şey silinmez. Sonunda pencere, içe aktarılamayan öğeleri listeler.

| Liste                                | Öğe, şu değer aynıysa güncellenir        | İçe aktarmak için gereken           |
| ------------------------------------ | ---------------------------------------- | ----------------------------------- |
| Sözlükler, koleksiyonlar, varyantlar | ID veya anahtar, item ve varyant         | Dil sınırı olmadan içerik düzenleme |
| Etiketler                            | Anahtar                                  | Etiketleri düzenleme                |
| Sözlükçe                             | Terim. Yapılandırmadaki terimler korunur | Sözlükçeyi düzenleme                |
| Funnel'lar                           | Ad                                       | Analytics düzenleme                 |
| Bir tablonun kayıtları               | ID                                       | Kayıtları düzenleme                 |

Tablolar, asset'ler, feature flag'ler ve deneyler dışa aktarılabilir ama içe aktarılamaz. Asset'lerin dışa aktarımı görsel dosyalarını değil, bilgilerini içerir.

## Sözlük düzenleme

[Listede](https://studio.intlayer.org/dictionary) bir sözlüğe tıklayın veya `/dictionary/<dictionary-key>` adresini açın. Sayfada şu sekmeler vardır:

- **İçerik**: alanlar ve çevirileri.
- **Ayrıntılar**: başlık, açıklama, etiketler, konum ve tür.
- **Meta veriler**: slug veya tarih gibi ek veriler.

Alanları düzenleyin, sonra **Değişiklikleri kaydet** düğmesine tıklayın. Kaydetmeden önce her değişikliği incelemek için düğmenin üzerine gelin. **Değişiklikleri at** kaydedilen sürüme döner.

Siteniz yeni içeriği sonraki build'de veya [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) ile hemen gösterir.

## İçeriği çevirme

- **Tek sözlük**: **İçerik** sekmesinde **Eksik** filtresini seçin, sonra çevirileri yazın veya bir satırı ya da sütunu doldurmak için yapay zeka düğmelerini kullanın. Kaydetmeden önce yapay zeka değerlerini gözden geçirin.
- **Birkaç sözlük**: [/translate](https://studio.intlayer.org/translate) sayfasını açın, düzenleyin, sonra **Hepsini kaydet** düğmesine tıklayın.
- **Otomatik**: [otomatik doldurmayı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/projects.md#yapay-zeka-ve-otomatik-doldurma-ayarları) açın. Ardından üst çubukta **Çeviri Durumu** düğmesi görünür ve çalışan işleri gösterir.

Yapay zeka çevirisi, projenin kendi yapay zeka anahtarı yoksa organizasyonunuzun [yapay zeka kredilerini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/organization.md#yapay-zeka-kredilerini-ve-depolamayı-izleme) kullanır.

<StudioView page="translate" />

## Sözlükçeyi belirleme

Yapay zekanın ürün adlarınızı ve önemli terimlerinizi nasıl çevireceğini seçmek için [/glossary](https://studio.intlayer.org/glossary) sayfasını açın. **Görünür bölümler** altında **Sözlükçe** seçeneğini işaretleyene kadar sayfa kenar çubuğunda gizlidir.

**Terim ekle** düğmesine tıklayın, ardından her dildeki çevirisini girin. Marka adı gibi olduğu gibi kalması gereken bir terim için **Çevirme** seçeneğini işaretleyin. **Anlam**, bir kelimenin birden fazla anlamı olduğunda yapay zekaya yardımcı olur.

| Kaynak           | Nerede düzenlenir                                                                                                                                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Studio**       | Bu sayfada                                                                                                                                                                                                                                     |
| **Yapılandırma** | `intlayer.config.ts` içindeki [`ai.glossary`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md#yapay-zeka-(ai)-yapılandırması>) alanında, ardından `npx intlayer config push` çalıştırın. Studio'da salt okunur |

İkisi de aynı terimi tanımlıyorsa yapılandırma geçerli olur.

- **Yöneticiler** terim ekler, düzenler ve siler.
- **Üyeler** terim ekler ve düzenler. Bazı dillerle sınırlı bir üye, bu dillerde inceleyici haklarına sahiptir.
- **İnceleyiciler**, kaynak dil dışında kendi dillerinin çevirilerini düzenler. Bu diller için terim de ekleyebilirler.

> Studio'da eklenen terimler Intlayer'ın yaptığı çevirilere uygulanır: auto-fill ve Intlayer hesabınızla `intlayer fill`. `fill` komutunu `@intlayer/ai` ve kendi anahtarınızla çalıştırırsanız yalnızca yapılandırmanızdaki sözlükçe geçerli olur.

Yeni bir terim mevcut çevirileri değiştirmez.

## Sitenizde içerik düzenleme

[/editor](https://studio.intlayer.org/editor) sayfasını açın. Studio uygulamanızı gösterir: sözlüğünü düzenlemek için bir metne uzun basın veya `Ctrl`/`⌘` + tıklayın.

Sayfa, [proje yapılandırmasında](https://studio.intlayer.org/projects#configuration) uygulama URL'sine ve uygulamanızda `@intlayer/editor` paketine ihtiyaç duyar. Bkz. [kurulum kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md#editor-ve-analytics-paketlerini-yukleme).

<StudioView page="editor" />

## Sözlük silme

- **Bir tane**: sözlüğü açın, **Sözlüğü sil** düğmesine tıklayın, sonra onaylamak için düğmeyi basılı tutun.
- **Birkaç tane**: [listede](https://studio.intlayer.org/dictionary) işaretleyin, **Seçilenleri sil** düğmesine tıklayın, sonra onaylamak için düğmeyi basılı tutun.

Studio'da bir sözlüğü silmek, kodunuzdaki `.content` dosyasını silmez.

## Yinelenenleri birleştirme

İki sözlük aynı anahtarı paylaşıyorsa [listenin](https://studio.intlayer.org/dictionary) üstünde bir **Birleştir** düğmesi görünür. Hangisinin kalacağını seçin: onun değerleri geçerli olur, diğeri silinir.

## Etiketler, koleksiyonlar ve varyantlarla düzenleme

| Sayfa                                                 | Ne için kullanılır                                                                                                                                                          |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | Sözlükleri gruplamak ve yapay zekaya ton gibi talimatlar vermek                                                                                                             |
| [/collection](https://studio.intlayer.org/collection) | Tek bir anahtarı paylaşan öğe listelerini yönetmek. Bkz. [Koleksiyonlar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | Aynı içeriğin birkaç sürümünü yönetmek. Bkz. [Varyantlar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/variants.md)                   |

Bu sayfalar kenar çubuğunda gizlenebilir. Bkz. [Gizli bir bölümü gösterme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/navigation.md#gizli-bir-bolumu-gosterme).

## Görsel yükleme

[/assets](https://studio.intlayer.org/assets) sayfasını açın, **Görsel yükle** düğmesine, ardından görseli içeriğinizde kullanmak için **URL'yi kopyala** düğmesine tıklayın.

Görseli adına göre bulmak için arama çubuğunu, ızgara ve liste arasında geçiş yapmak için **Görünüm modu** seçeneğini kullanın.

### Her dil için farklı görsel gösterme

Çok dilli bir projede her yüklemeden sonra **Diller** penceresi açılır. Mevcut bir görsel için kartındaki **Diller** simgesine tıklayın. Bir dilin görselini belirlemek için yanındaki **Görsel ekle** düğmesine tıklayın.

Sürümlerine göz atmak için bir görselde **Büyük göster** seçeneğine tıklayın: önce varsayılan görsel, sonra oradan değiştirebileceğiniz veya kaldırabileceğiniz her dil.

İçeriğinizde kullandığınız URL değişmez. Görsel şu sırayla seçilir:

1. `locale` arama parametresi: `https://…/image.png?locale=fr`
2. Ziyaretçinin `INTLAYER_LOCALE` çerezi
3. Varsayılan görsel

`fr-CA`, kendi görseli yoksa `fr` görselini kullanır. URL, siz bir dil eklemeden önce zaten kullanılıyorsa önbellekler önceki görseli bir saate kadar sunabilir.

> Tarayıcı çerezi yalnızca ayarlandığı alan adına gönderir. Siteniz ile Intlayer API farklı alan adlarındaysa (barındırılan sürümde her zaman böyledir) URL'ye `?locale=` ekleyin.

## Sıkça sorulan sorular

<FAQ>

<Question title="Sözlüğüm neden listede yok?">

Üst çubuktaki projeyi ve ortamı, ardından listenin filtrelerini kontrol edin. Sözlük yalnızca kodunuzda varsa önce push edin.

</Question>
<Question title="Neden bir sözlüğü düzenleyemiyor veya kaydedemiyorum?">

Sözlük oluşturmak ve düzenlemek için projede **Yönetici** veya **Üye** rolü gerekir. İnceleyiciler yalnızca çevirileri düzenleyebilir, kaynak dili düzenleyemez, bazı dillerle sınırlı bir üye de yalnızca o dilleri düzenler. Bazı alanlar kodunuzdan geldiği için salt okunurdur.

</Question>
<Question title="Sözlük mü yoksa veritabanı tablosu mu kullanmalıyım?">

Arayüz metinleri için sözlükleri, ürünler veya makaleler gibi verileriniz için [tabloları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_database.md#sozluk-mu,-tablo-mu?) kullanın.

</Question>

</FAQ>

## Faydalı bağlantılar

- [Studio'da her şeyin yeri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/navigation.md)
- [Intlayer Studio kurulumu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Feature flag'ler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/feature_flags.md)
