---
createdAt: 2026-09-22
updatedAt: 2026-12-27
priority: 6
title: Chrome ve Firefox Uzantısı, i18n & SEO Tarayıcısı
description: Intlayer Chrome uzantısı ile herhangi bir web sitesinin i18n yapılandırmasını inceleyin. Framework'ü, i18n kütüphanesini, dilleri, hreflang ve SEO etiketlerini tespit edin ve tam bir i18n SEO denetimi gerçekleştirin.
keywords:
  - Chrome Uzantısı
  - i18n Tarayıcısı
  - hreflang Denetleyicisi
  - Çok Dilli SEO
  - Intlayer
  - Yerelleştirme
  - Geliştirme Araçları
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "Bir sitenin Intlayer özelliklerini (analitik, canlı içerik, özellik bayrakları, A/B testleri, veritabanı) test etme, özellik bayraklarını değiştirme, self-hosted bir Studio'ya bağlanma"
  - version: 9.5.13
    date: 2026-09-30
    changes: "Tarayıcı yapay zeka ajanları için WebMCP desteği eklendi"
  - version: 9.5.6
    date: 2026-09-22
    changes: "Başlangıç geçmişi"
author: aymericzip
---

# Chrome ve Firefox Uzantısı: i18n & SEO Tarayıcısı

## Genel Bakış

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc), **Intlayer**'ın resmi Chrome uzantısıdır. Bir sitenin uluslararasılaştırmayı nasıl yönettiğini görmek için herhangi bir web sitesinde açabilirsiniz: hangi framework ve i18n kütüphanesini kullandığını, hangi dilleri sunduğunu ve çok dilli SEO etiketlerinin doğru ayarlanıp ayarlanmadığını inceleyin.

Intlayer kullansın veya kullanmasın tüm web sitelerinde çalışır.

![Intlayer Chrome Uzantısı](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[Chrome uzantısı bağlantısı](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Firefox eklentisi bağlantısı](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Özellikler

- **Teknoloji tespiti**: framework'ü (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) ve i18n kütüphanesini (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang) tanımlar. Her tespit, bunu tetikleyen genel değişken, çerez veya DOM işareti gibi kanıtları gösterir.
- **Diller (Locales)**: `lang` özniteliğinde, hreflang ve `og:locale` etiketlerinde, URL dil önekinde ve dil çerezlerinde veya depolama girdilerinde bulunan dilleri listeler.
- **SEO i18n etiketleri**: `html lang`, `html dir`, standart (canonical) bağlantı, hreflang etiketleri, `x-default`, `og:locale` ve yerelleştirilmiş dahili bağlantıların oranını kontrol eder.
- **Locale'ler arasında gezinme**: hreflang etiketlerine göre mevcut sayfayı tek tıkla yerelleştirilmiş sürümlerinden birine geçirir.
- **Site haritasında arama**: sitenin site haritasında listelenen tüm sayfalarda arama yapar ve bunları mevcut sekmede açar.
- **Tam denetim**: [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner) ile aynı denetimi çalıştırır ve canlı bir puan görüntüler.
- **Intlayer özellikleri**: Intlayer ile kurulmuş sitenizde analitiği ve canlı içeriği test eder, özellik bayraklarını değiştirir, A/B testlerini önizler ve veritabanı tablolarını listeler.
- **Yapay zeka ajanı araçları (WebMCP)**: tarayıcıda çalışan bir yapay zeka ajanının mevcut web sitesini sizin yerinize incelemesini, gezmesini ve denetlemesini sağlar.

## Kurulum

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Chrome Web Mağazası'ndan [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) eklentisini yükleyin ve ardından araç çubuğunuza sabitleyin.

Bu uzantı Chrome'da ve Chrome Web Mağazası uzantılarını destekleyen tüm Chromium tabanlı tarayıcılarda (Edge, Brave, Arc, Opera) çalışır.

  </Tab>
  <Tab label="Firefox" value="firefox">

Firefox Eklentileri'nden [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) eklentisini yükleyin ve ardından araç çubuğunuza sabitleyin.

  </Tab>
</Tabs>

## Kullanım

### Sayfayı inceleme

1. İncelemek istediğiniz web sitesini açın.
2. Araç çubuğundaki **Intlayer i18n Scanner** simgesine tıklayın.
3. Açılır pencere, geçerli sayfa için **Tespit edilen teknolojiler**, **Diller** ve **SEO i18n etiketleri** bölümlerini gösterir.

Tespit işlemi tarayıcınızda yerel olarak ve yalnızca geçerli sekmede çalışır.

### Locale'ler arasında gezinme

![Intlayer Chrome Uzantısı gezinme](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

**Gezin** bölümü, mevcut sayfanın hreflang etiketlerinden okunan **Yerelleştirilmiş sürümlerini** listeler. Bir locale'e tıklayarak o sürümü mevcut sekmede açın.

**Site haritası sayfaları** altında sitenin site haritasındaki URL'lerde arama yapın ve açmak için bir sonuca tıklayın.

### Tam denetim çalıştırma

![Intlayer Chrome Uzantısı denetim puanı](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

**Tam denetim** bölümüne kaydırın ve **Tam i18n denetimini çalıştır**'a tıklayın. Sonuçlar her kontrol tamamlandıkça anlık olarak akar ve şu şekilde gruplandırılır:

- **Sayfa**: `html lang` ve `dir` öznitelikleri, geçerli dil, hreflang etiketleri, `x-default`, canonical bağlantı, yerelleştirilmiş dahili bağlantılar, dil seçici, bayrak simgeleri ve JavaScript paketinde yer alan kullanılmayan dil içeriği.
- **Robots.txt**: varlığı ve dil yollarının taranabilir kalıp kalmadığı.
- **Site Haritası (Sitemap)**: varlığı, listelenen her dil, alternatif bağlantılar ve `x-default`.
- **Alan Adı**: site genelinde keşfedilen dil sayısı.

Her kontrol başarılı, uyarı veya başarısız olarak işaretlenir ve puan, sayfanın genel i18n SEO sağlığını özetler.

### Sitenizin Intlayer özelliklerini test etme

Sayfada Intlayer algılandığında, algılanan teknolojilerin altında bir **Intlayer özellikleri** bölümü görünür.

1. **Intlayer özelliklerini test et**'e, oturum açmadıysanız ardından **Studio'da oturum aç**'a tıklayın. Self-hosted bir Studio için [önce adresini ayarlayın](#self-hosted-studio'ya-baglanın).
2. Panele dönün. `auth.applicationURL` değeri siteyi kapsayan projelerinizi arar ve yapılandırmalarının kullandığı özellikleri listeler.
3. Birden fazla varsa projeyi ve ortamı seçin, ardından her özelliği test edin.

**Kullanılmayan özellikleri göster** diğerlerini dokümantasyon bağlantılarıyla listeler. Kullandığınız bir özellik orada görünüyorsa `npx intlayer config push` komutunu yeniden çalıştırın: eklenti, Studio'da saklanan yapılandırmayı okur.

#### Analitik

**Analitiği kontrol et** düğmesine tıklayın. Intlayer sunucusu, SDK'nın orada olup olmadığını ve hangi erişim anahtarını kullandığını görmek için `auth.applicationURL` adresinizi ziyaret eder. Kontrol bir dakika kadar sürebilir ve bu ziyaret istatistiklerinize sayılmaz. Panel, Studio'nun son sayfa görüntülemesini ne zaman aldığını veya neyin düzeltilmesi gerektiğini gösterir. Bkz. [Analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md#calıstıgını-dogrulama).

#### Canlı içerik

**Canlı içerik** düğmesine tıklayın. Studio, [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) sunucunuza bir test gönderir ve panel her bağlantının çalışıp çalışmadığını gösterir: Studio'dan `intlayer live`'a, `intlayer live` ile web sunucunuz arasında ve ardından sayfaya. Proxy modunda ve kendi portunda çalışır.

Ardından panel, sitenin aldığı feature flag'leri listeler. Studio'da bir flag veya içerik değiştirin: değişiklik siteye ulaştığında adı görünür.

#### Özellik bayrakları

Ortamın [bayraklarını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/feature_flags.md) listelemek için **Test et**'e tıklayın, ardından değerlerini Studio'daki gibi değiştirin. Değişiklik ortamın tüm ziyaretçilerine uygulanır ve production'da onay ister. Kuralları olan bir bayrak, değerinden önce kaç kuralın geçerli olduğunu gösterir. Projedeki rolünüz bayrak yazmaya izin vermelidir, aksi halde liste salt okunurdur.

#### A/B testleri

[Deneyleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/ab_testing.md) ve kollarını listelemek için **Test et**'e tıklayın, ardından mevcut sekmede görmek için bir kola tıklayın. Yalnızca bu sekme değişir ve bu ziyaretler sonuçlara sayılmaz. **Önizlemeyi durdur** size atanan kola döner.

#### Veritabanı

[Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_database.md) tablolarını kayıt sayıları ve ziyaretçilerin okuyup okuyamadığı bilgisiyle listelemek için **Test et**'e tıklayın.

### Self-hosted Studio'ya bağlanın

Hesap menüsünü açın, **Studio örneği** bölümünü genişletin, [self-hosted örneğinizin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md) `STUDIO_URL` ve `BACKEND_URL` değerlerini girip **Bağlan** düğmesine tıklayın. Tarayıcı, API sunucusuna erişim izni ister. Hesap ve Intlayer özellikleri bundan sonra örneğinizi kullanır; tam denetimler `back.intlayer.org` üzerinde çalışmaya devam eder.

### Bir yapay zeka ajanıyla kullanım (WebMCP)

Eklenti, web sitelerinin ve eklentilerin tarayıcıda çalışan yapay zeka ajanlarına araç sunmasını sağlayan tarayıcı standardı [WebMCP](https://webmachinelearning.github.io/webmcp/)'yi destekler. Açılır pencere açıkken bir ajan eklentiyi sizin gibi kullanabilir, örneğin:

- Mevcut web sitesinin uluslararasılaştırmayı nasıl ele aldığını ve i18n kütüphanesine hangi Intlayer geçiş rehberinin uyduğunu açıklamak.
- Sitede gezinmek: sayfanın yerelleştirilmiş bir sürümüne geçmek veya site haritasındaki bir sayfayı bulup açmak.
- Tam bir denetim çalıştırmak, başarısız kontrolleri özetlemek ve nasıl düzeltileceğini önermek.
- Intlayer hakkındaki soruları dokümantasyonuna dayanarak yanıtlamak.

## Gizlilik ve izinler

Uzantı minimum izin talep eder:

- **activeTab** ve **scripting**: algılayıcı yalnızca görüntülediğiniz sekmede ve yalnızca açılır pencereyi açtığınızda çalışır.
- **back.intlayer.org**: incelenen sayfanın URL'sini ve üzerinde algılanan teknolojileri, tam denetim çalıştırdığınızda taranacak URL'yi ve sitenin Intlayer özelliklerini test ettiğinizde sitenin origin'ini alır. Ayrıca Studio oturumunuzu okur ve istediğinizde bir özellik bayrağını değiştirir. Oturum ve Intlayer özellikleri için self-hosted bir örnek onun yerini alır.
- **mcp.intlayer.org**: yalnızca bir WebMCP tarayıcı ajanı mevcut olduğunda, Intlayer dokümantasyon araçlarını yüklemek için kullanılır.

Hiçbir tarama geçmişi toplanmaz ve arka planda hiçbir şey çalışmaz.

## SSS

<FAQ>

<Question title="Web sitesinin Intlayer kullanması gerekir mi?">

Hayır. Uzantı, hangi framework veya i18n kütüphanesini kullanırsa kullansın herhangi bir web sitesini inceler.

</Question>
<Question title="Bir teknoloji neden tespit edilemiyor?">

Tespit, sayfanın tarayıcıda sunduğu bilgilere dayanır: genel değişkenler, çerezler, meta etiketler ve DOM işaretleri. Bazı üretim derlemeleri bu işaretleri temizler, bu nedenle bir kütüphane görünür bir iz bırakmadan kullanılıyor olabilir.

</Question>
<Question title="Denetim tarafından bulunan sorunları nasıl düzeltebilirim?">

Çoğu kontrol, bir yönlendirme veya meta veri ayarıyla eşleşir. Intlayer ile hreflang, canonical, `x-default`, yerelleştirilmiş bağlantılar, site haritası ve robots.txt [yapılandırmanızdan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) oluşturulur. Framework'ünüz için entegrasyon kılavuzuna bakın, örneğin [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nuxt.md) veya [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_tanstack.md).

- [yapılandırmanızdan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_tanstack.md)

</Question>

</FAQ>

## İlgili araçlar

- [VS Code Eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)
- [MCP Sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)
- [LSP Sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)
