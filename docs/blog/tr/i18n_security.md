---
createdAt: 2026-12-04
updatedAt: 2026-12-20
priority: 7
title: "i18n güvenliği: içerik tahrifatı, XSS ve tedarik zinciri riskleri"
description: "Sitenizdeki metni kim değiştirebilir? On i18n kütüphanesinin saldırı yüzeyleri, güvenlik duyuruları, patch hızı ve tedarik zinciri verileri, Intlayer'ın derlenen yaklaşımıyla karşılaştırma."
keywords:
  - i18n güvenliği
  - içerik tahrifatı
  - XSS
  - prototip kirliliği
  - tedarik zinciri
  - i18next
  - vue-i18n
  - next-intl
  - Intlayer
slugs:
  - blog
  - i18n-security
author: aymericzip
---

# i18n güvenliği: riskler, etki ve sitenizdeki metni kim değiştirebilir?

Çeviri katmanına yönelik en olası saldırı, değiştirilmiş bir cümledir: başka yere giden ödeme bağlantısı, değiştirilmiş yasal bildirim veya ekibinizde kimsenin okuyamadığı bir dilde rakibi öneren bir satır.

Çeviri kütüphanesi dosya okur, nesneleri birleştirir, değişkenleri metne yerleştirir ve bazen markup'ı yeniden oluşturur. Bunların her biri, güvenlik açığı oluşabilen klasik noktalardır.

Intlayer'ın bakımını yapıyorum. Bu yazı mimarileri ve kamuya açık duyuruları inceler; sızma testi veya bağımsız denetim değildir.

<TOC/>

## Korunacak üç şey

- **İçerik:** ödeme bağlantıları ve yasal bildirimler dahil, kullanıcıların okuduğu metni kim değiştirebilir?
- **Uygulama:** çevrilmiş bir string kod çalıştırabilir veya nesneleri bozabilir mi?
- **Geliştirme zinciri:** makinenizde ve CI'da ne çalışıyor, npm'den ne yüklüyorsunuz?

## Mimariye göre saldırı yüzeyi

| Mimari                         | Örnekler                                      | Üretim metnini kim değiştirebilir | Başlıca saldırı yüzeyi                 |
| ------------------------------ | --------------------------------------------- | --------------------------------- | -------------------------------------- |
| Build sırasında derleme        | Intlayer, Paraglide, Lingui                   | Merge ve deploy yapabilenler      | İçerik dosyaları, compiler, CI         |
| Runtime'da çözümlenen mesajlar | Yerel dosyalarla i18next, next-intl, vue-i18n | Merge ve deploy yapabilenler      | Enterpolasyon, parsing, dosya yükleme  |
| Uzak sözlükler                 | i18next HTTP backend, OTA hizmetleri, CMS     | Yazma yetkili her hesap veya key  | Hesaplar, API key'leri, uzak kaynak    |
| Tarayıcı çeviri script'i       | DOM çeviri hizmetleri                         | Sağlayıcı                         | Sayfalardaki üçüncü taraf script'i     |
| Çeviri reverse proxy'si        | Proxy tabanlı hizmetler                       | Sağlayıcı                         | Trafiğiniz üçüncü taraftan geçer       |
| Runtime'da AI çevirisi         | Her request'te model çağıran araçlar          | Model ve okudukları               | Gönderilen veri, manipüle edilen çıktı |

Bir proje birkaçını birleştirebilir. Intlayer varsayılan olarak yerel sözlükleri derler; CMS'inden uzak sözlükler de yükleyebilir.

## İçerik tahrifatı

Metni değiştirmek için bulunduğu yere yazma erişimi yeterlidir.

Uzak sözlükler deployment olmadan yayına girer. Over-the-air çeviri hizmetinde veya headless CMS'te yapılan düzenleme, repository'de diff ve kod incelemesi olmadan saniyeler içinde kullanıcıya ulaşır.

Yerel dosyaların da kör noktası vardır. On veya daha fazla dilde, Arapça ya da Korece dosyayı değiştiren bir pull request güvene dayanarak onaylanır; eklenen marka adı veya bağlantı aylarca kalabilir. AI çevirisi bunu kötüleştirir: modele talimat veren kaynak string, her locale'de bir marka anımı olarak dönebilir.

Her iki durumda da savunma, birinin incelediği diff ve gerçekten yayımlanan içeriğin kontrolüdür.

## Risk matrisi

Yedi saldırı vektörü i18n kütüphanelerinde tekrar tekrar karşımıza çıkıyor. Bunları olasılık ve etkiye göre yerleştirdim. Bu, yayımlanan duyurulara ve her kütüphanenin kodunu okumaya dayanan bir değerlendirme.

![Risk matrisi: olasılık ve etkiye göre yerleştirilmiş yedi i18n saldırı vektörü](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_risk_matrix.webp?raw=true)

En olası vektörü hiçbir kütüphane düzeltemez: ekipte kimsenin okumadığı bir locale. En yüksek etki, istekten alınıp bir dosya yoluna veya URL'ye ulaşan locale'den ve build sırasında çalışan koddan gelir.

![On i18n kütüphanesinin yedi saldırı vektörüne maruziyeti](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_exposure_matrix.webp?raw=true)

"Mechanism", kütüphanede riskli adımın bulunduğu ama bilinen bir açık olmadığı anlamına gelir; örneğin bir mesajı HTML olarak render etmek. Intlayer V1'e maruz değildir. Maruziyeti build sırasında çalışan koddan, isteğe bağlı CMS'ten, HTML ve Markdown render'ından ve routing middleware'inden gelir.

## Kütüphane bazında güvenlik duyuruları

GitHub Advisory Database'i yansıtan OSV.dev'den, her kütüphane ve resmi package'ları için, 4 Aralık 2026'da okunan veriler:

| Kütüphane                                                                                     | Duyurular | Son 12 ay | Kritik / yüksek | Açıklanmadan önce düzeltildi |
| --------------------------------------------------------------------------------------------- | --------- | --------- | --------------- | ---------------------------- |
| i18next ve resmi plugin'ler                                                                   | 15        | 13        | 2 / 5           | 15 / 15                      |
| vue-i18n                                                                                      | 6         | 2         | 0 / 2           | 6 / 6                        |
| next-intl                                                                                     | 2         | 2         | 0 / 0           | 2 / 2                        |
| FormatJS (react-intl), Lingui, Paraglide, svelte-i18n, ngx-translate, typesafe-i18n, Intlayer | 0         | 0         | -               | -                            |

![Kütüphaneye ve önem derecesine göre yayımlanan duyurular, Ekim 2024'ten Aralık 2026'ya](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_advisories_timeline.webp?raw=true)

Çoğu 2026'da yayımlandı; bunlara tek bir günde, 22 Nisan'da çıkan altı i18next duyurusu dahil.

i18next sayısı dosya ve HTTP backend'lerini, HTTP middleware'ini ve Locize SDK'sını içerir. Her fix, duyuru yayımlanmadan önce npm'deydi; bakımcılar açıklama sürecini iyi yönetmiş. Açıkta kalan projeler hiç güncelleme yapmayanlardır.

Bilinmesi gerekenler:

| Package                   | Sorun                                                    | Düzeltilen sürüm | Duyuru                                                                   |
| ------------------------- | -------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------ |
| `i18next-fs-backend`      | Eksik key string'i üzerinden prototip kirliliği          | 2.6.6            | [GHSA-2933-q333-qg83](https://github.com/advisories/GHSA-2933-q333-qg83) |
| `i18next-fs-backend`      | Dil ve namespace üzerinden path traversal                | 2.6.4            | [GHSA-8847-338w-5hcj](https://github.com/advisories/GHSA-8847-338w-5hcj) |
| `i18next-http-middleware` | Aynı girdilerle path traversal ve SSRF                   | 3.9.3            | [GHSA-jfgf-83c5-2c4m](https://github.com/advisories/GHSA-jfgf-83c5-2c4m) |
| `i18next`                 | Paylaşılan yerleşik nesnelerin bozulması (DoS)           | 26.3.4           | [GHSA-6jcc-5g8w-32mx](https://github.com/advisories/GHSA-6jcc-5g8w-32mx) |
| `vue-i18n`                | `escapeParameter` olmasına rağmen `srcdoc` üzerinden XSS | 11.4.14          | [GHSA-83rm-6c8r-g728](https://github.com/advisories/GHSA-83rm-6c8r-g728) |
| `next-intl`               | Açık yönlendirme                                         | 4.9.1            | [GHSA-8f24-v5vv-gm5j](https://github.com/advisories/GHSA-8f24-v5vv-gm5j) |

Patch'ler var, güncelleyin. Üçünün nedeni ortak: request'ten gelen bir değer (dil, namespace veya eksik key), runtime'da dosya yoluna, URL'ye veya nesne key'ine ulaşır.

Sıfır duyuru güvenliği kanıtlamaz. i18next haftada yaklaşık 37 milyon, Intlayer 120 bin kez indirilir: kullanım arttıkça kodu okuyanların sayısı artar.

## Bakım ve yanıt süresi

Açığı, hâlâ orada olan biri kapatır. Son on iki ayda proje repository'lerinde yalnızca insan commit'leri (bot ve merge hariç), npm'deki ana package sürümleri (ön sürümler dahil) ve son 180 günde açılan issue'lar sayılmıştır:

![Son 52 haftada kütüphane başına haftalık insan commit'leri](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_commit_activity.webp?raw=true)

| Kütüphane            | Commit | Commit yapılan gün | npm sürümü | 7 günde kapanan issue'lar | Medyan kapanma süresi (gün) | Son commit |
| -------------------- | ------ | ------------------ | ---------- | ------------------------- | --------------------------- | ---------- |
| Intlayer             | 3,859  | 324                | 231        | 70%                       | 1.1                         | 2026-12-03 |
| FormatJS             | 1,450  | 208                | 67         | 94%                       | 0.5                         | 2026-12-04 |
| i18next + plugin'ler | 917    | 142                | 101        | 91%                       | 0.1                         | 2026-12-04 |
| Paraglide            | 426    | 120                | 54         | 58%                       | 3.5                         | 2026-12-03 |
| next-intl            | 238    | 80                 | 103        | 69%                       | 1.7                         | 2026-12-03 |
| Lingui               | 229    | 113                | 29         | 28%                       | 25.3                        | 2026-12-04 |
| vue-i18n             | 206    | 67                 | 44         | 65%                       | 1.1                         | 2026-12-04 |
| ngx-translate        | 171    | 27                 | 11         | 12%                       | 1,923                       | 2026-12-03 |
| typesafe-i18n        | 5      | 3                  | 1          | -                         | -                           | 2026-02-11 |
| svelte-i18n          | 0      | 0                  | 0          | -                         | -                           | 2024-10-21 |

ngx-translate bu dönemde yıllardır açık olan bir grup issue'yu kapattı; medyanının nedeni bu.

Intlayer son 365 günün 324'ünde commit aldı. Kararlı sürümleri arasında medyan 1,1 gün vardı ve %90'ı öncekinin ardından dört gün içinde çıktı; fix'ler sürüm beklerken uzun kalmaz. İki çekince: genç projeler doğal olarak daha çok commit üretir ve Intlayer commit'lerinin %57'si tek yazardan gelir. Diğer uçta svelte-i18n Ekim 2024'ten beri commit almamış, typesafe-i18n bir yılda beş commit almış. Bugün bulunan bir açık hiç düzeltilmeyebilir.

## Tedarik zinciri ayak izi

Her kütüphanenin yaygın kurulumuyla yüklenen package'lar (peer dependency'ler hariç) ve ana package'ın yayın göstergeleri:

| Kütüphane                                  | Yüklenen package'lar | npm provenance | SECURITY.md | OpenSSF Scorecard |
| ------------------------------------------ | -------------------- | -------------- | ----------- | ----------------- |
| typesafe-i18n                              | 1                    | evet           | hayır       | değerlendirilmedi |
| ngx-translate                              | 2                    | evet           | hayır       | 4.2               |
| i18next (react-i18next, backend, detector) | 6                    | hayır          | hayır       | 4.6               |
| FormatJS (react-intl)                      | 6                    | evet           | hayır       | 4.2               |
| vue-i18n                                   | 7                    | evet           | evet        | değerlendirilmedi |
| next-intl                                  | 51                   | evet           | evet        | 6.9               |
| svelte-i18n                                | 55                   | hayır          | hayır       | 2.9               |
| Paraglide                                  | 70                   | evet           | hayır       | değerlendirilmedi |
| Lingui (core, react, CLI)                  | 128                  | evet           | hayır       | 6.3               |
| Intlayer (core, React, Next.js, Vite)      | 154                  | evet           | evet        | değerlendirilmedi |

`npm audit`, svelte-i18n bağımlılıklarındaki iki orta düzey sorun dışında bu ağaçlarda bir şey bildirmiyor.

Intlayer en büyük ağacı yükler; compiler, CLI ve build plugin'leri birlikte gelir. Kodun çoğu tarayıcı yerine build sırasında çalışır ama CI yine bunu yürütür. i18next veya FormatJS gibi runtime kütüphaneleri neredeyse hiç bağımlılık yüklemez ve işi tarayıcıya taşır.

## Karar matrisi

Aynı veriler, her faktör için 0 ile 10 arasında puanlandı ve ağırlıklandırıldı: tepki hızı %25, saldırı yüzeyi %20, son 12 aydaki duyurular %15, tedarik zinciri %15, kullanım %15, bus factor %10. Ağırlıkları ben seçtim; farklı ağırlıklar farklı bir sıralama verir.

![On i18n kütüphanesi için güvenlik karar matrisi: 0 ile 10 arasında puanlanan altı faktör ve ağırlıklı genel puan](https://github.com/aymericzip/intlayer/blob/main/docs/assets/i18n_security_decision_matrix.webp?raw=true)

FormatJS birinci: hiç duyuru yok, altı paket kuruluyor ve issue'lar hızlı ele alınıyor. Intlayer tepki hızında önde, saldırı yüzeyi, kullanım ve bus factor'de puan kaybediyor. i18next, son 12 aydaki 13 duyurusu nedeniyle sonuncu; oysa her biri açıklanmadan önce düzeltilmişti.

## Intlayer yaklaşımının karşılaştırması

**Metin değişiklikleri varsayılan olarak Git'ten geçer.** Yerel sözlükler uygulamaya derlenir. Her değişiklik diff, review ve revert içeren bir commit'tir. Ele geçirilecek çeviri CDN'i veya over-the-air kanalı yoktur. Risk, zaten koruduğunuz repository ve CI'a taşınır.

**Request asla dosya seçmez.** Sözlükler build sırasında import edilir. URL'deki locale, build'in ürettiği map'ten bir kayıt seçer; dosya yolu, uzak URL veya birleştirilmiş nesnede key olmaz. Yukarıdaki path traversal ve SSRF duyuruları tam olarak bu runtime adımına dayanır.

**Şemalar değerleri kontrol eder.** Sözlüğe [Zod şeması](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/schema.md) bağlayabilirsiniz. Build her locale'i kontrol eder; üretim build'i geçersiz içerikte başarısız olur. Tipler yanlış key'i, şema yanlış değeri yakalar: alan adlarınız dışındaki bağlantı, asla yayımlamak istemediğiniz kelime veya fazla uzun başlık.

```typescript fileName="intlayer.config.ts"
import { type IntlayerConfig } from "intlayer";
import { z } from "zod";

const ownLink = z
  .url()
  .refine((link) => new URL(link).hostname.endsWith("example.com"));

const config: IntlayerConfig = {
  // ...
  schemas: {
    pricing: z.object({
      title: z.string().max(60),
      checkoutUrl: ownLink,
    }),
  },
};

export default config;
```

Sonra gereken sözlüklere `schema: "pricing"` ekleyin. Şema kendisini tanımlayan sözlükleri doğrular; bağlantı veya yasal metin içeren her sözlüğe bir tane bağlayın.

**Tarayıcıya daha az içerik gider.** [Build optimizasyonlarıyla](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) sayfa kullandığı içeriği alır. Küresel katalog, ağ sekmesini açan herkese yayımlanmamış özellikleri veya yönetici mesajlarını gösterebilir. Bu erişim kontrolü değildir: gizli metni sunucuda tutun.

**İçerik bileşeninin yanındadır.** İnceleyen kişi metni ve onu render eden kodu aynı diff'te görür; garip bağlantı veya ad, 3.000 satırlık `fr.json` dosyasına göre daha kolay fark edilir.

Paraglide ve Lingui gibi derlenen alternatifler bu özelliklerin bir kısmını paylaşır. Intlayer'ın daha güvenli olduğunu söylemek karşılaştırmalı kod denetimi gerektirir.

## Intlayer'da dikkat edilecekler

### İçerik dosyaları koddur

Bir `.content.ts` dosyası build sırasında çalışır. Düzenleyebilen herkes, ortam değişkenleri ve CI kimlik bilgileri dahil build'in erişebildiklerine ulaşabilir. AI tarafından üretilenler dahil bu dosyaları kaynak kod gibi inceleyin. Dış katkıcılar için JSON içerik dosyalarını tercih edin ve onları da inceleyin.

[`file()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/file.md) göreli ve mutlak yolları okur. Argümanını asla güvenilmeyen girdiden oluşturmayın.

### CMS ve live sync

[CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md), üretime iki yolla ulaşan uzak modeli geri getirir:

- **Build sırasında çekme.** Build'de CMS kimlik bilgileri varsa uzak sözlükler yerellerle birleştirilir. Düzenleme, commit olmadan sonraki deployment'ta kullanıcıya ulaşır.
- **Runtime'da getirme.** `importMode: "fetch"` ve live sync sunucusuyla düzenleme build olmadan ulaşır. Live sync'i HTTPS üzerinden sunun ve üretim altyapısı olarak yönetin.

Uzak sözlük, yerel içerik öncelikli olsa bile yerel dosyanın tanımlamadığı alan, locale veya liste öğeleri ekleyebilir.

Bu yüzden:

- Ödeme bağlantılarını, yasal metinleri ve değişmesini göze alamayacağınız her şeyi yerel sözlüklerde tutun.
- Her hesap ve erişim key'ine en dar izinleri verin. CI key'i yalnızca okuma erişimi gerektirir.
- Yazabilen her hesapta iki faktörlü kimlik doğrulamayı açın.
- `fetch` seçeneğini yalnızca canlı düzenleme gereken sözlüklerde kullanın.

### HTML ve Markdown

[Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md) renderer'ı bağlantı ve görsellerde `javascript:`, `vbscript:` ve görsel olmayan `data:` URL'lerini reddeder. Bu bir filtredir, tam savunma değildir.

[`html()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/html.md) veya başka bir i18n renderer'ını sanitizer olarak kullanmayın. Markup kullanıcı, CMS katkıcısı veya modelden geliyorsa özel bir kütüphaneyle temizleyin, izin verilen etiket ve öznitelikleri sınırlayın. Content Security Policy ekleyin.

### Görsel editör

[Görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md), uygulamanızla origin'e göre filtrelenen iframe ve `postMessage` üzerinden konuşur. Editör URL'lerini açıkça tanımlayın, `frame-ancestors` içinde yalnızca bu origin'e izin verin, editörü sadece gereken ortamlarda açın.

### AI çevirisi

`intlayer fill`, içeriği AI sağlayıcınıza gönderir; compiler'ın çıkardığı string'lerde kaynak bileşeni de gönderir. Çıktı dosyalara yazılır ve diğer değişiklikler gibi incelenir. Özellikle okuyamadığınız locale'lerde merge öncesi diff'i okuyun; içerik makinenizde kalmalıysa yerel model kullanın.

### Tedarik zinciri

Compiler uygulama kodunu yeniden yazar; ele geçirilmiş bir package önemlidir. Intlayer sürümleri npm'e trusted publishing ve provenance beyanlarıyla yayımlanır. Şununla kontrol edin:

```bash
npm audit signatures
```

Lockfile'ı commit edin ve bağımlılık güncellemelerini inceleyin.

Intlayer açığını bildirmek için [GitHub özel bildirimini](https://github.com/aymericzip/intlayer/security/advisories/new) kullanın veya contact@intlayer.org adresine yazın. [Güvenlik politikası](https://github.com/aymericzip/intlayer/blob/main/SECURITY.md) kapsamı listeler.

## Her i18n kütüphanesi için kontrol listesi

1. Kütüphane ve plugin'lerinin duyurularındaki açıklar lockfile'da giderilmiş mi?
2. URL'den alınan locale veya namespace dosya yoluna, uzak URL'ye veya nesne key'ine ulaşabilir mi?
3. Üretim metni commit olmadan değişebilir mi? Hangi hesap ve key'lerle?
4. Ekipte kimsenin okuyamadığı locale'leri kim inceliyor?
5. Hangi string'ler markup olarak render ediliyor, kim yazabiliyor?
6. Build ve runtime sırasında makinenizden ne çıkıyor?
7. Hangi API key'leri var, herhangi biri istemci bundle'ına ulaşabilir mi?
8. Proje hâlâ bakımlı mı: son commit ne zaman, issue'lar ne hızla kapanıyor?

Seçim ölçütlerine dönün: [AI ajanları hangi i18n kütüphanesini önermeli?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/best_i18n_library_for_ai_agents.md)
