---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "Erişim anahtarları: Intlayer Studio kimlik bilgilerini oluşturma ve yönetme"
description: "Bir Intlayer Studio erişim anahtarı oluşturun, client ID ve client secret değerlerinizi alın, izinlerini seçin, sonra anahtarı yenileyin veya silin."
keywords:
  - Erişim anahtarı
  - Client ID
  - Client secret
  - API key
  - İzinler
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Intlayer Studio erişim anahtarları

Erişim anahtarı, uygulamanızı, CLI'ı veya CI'ınızı bir Studio projesine bağlayan bir **client ID** ve bir **client secret** değeridir.

**Nerede:** proje seçiliyken [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys).

## İçindekiler

<TOC/>

## Erişim anahtarı oluşturma

> En hızlısı: [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/login.md) Studio'yu açar ve kimlik bilgilerini verir.

Elle:

<Steps>
<Step number={1} title="Erişim anahtarlarını açın">

Projenizi seçin, [Proje > Erişim anahtarları](https://studio.intlayer.org/projects#access-keys) sayfasını açın ve **Erişim anahtarı oluştur** düğmesine tıklayın.

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="Ad verin ve sınırlarını belirleyin">

- **Ad**: her kullanım için ayrı bir anahtar (`local`, `ci`, `production`) bir sızıntıyı yönetmeyi kolaylaştırır.
- **Süresi doluyor**: 1 günden 3 yıla kadar, özel bir tarih veya süresiz.
- **Haklar**: bkz. [Hakları seçme](#hakları-secme).
- **Ortam kapsamı** ve **Dil kapsamı**: anahtarı bazı ortamlarla veya dillerle sınırlar. Her biri yalnızca projede birden fazlası varsa görünür. Bazı dillerle sınırlı bir anahtar [sözlük yazamaz](#hakları-secme).
- **İzin verilen IP adresleri** (isteğe bağlı): bkz. [IP adreslerini kısıtlama](#ip-adreslerini-kısıtlama).

</Step>
<Step number={3} title="Kimlik bilgilerini kopyalayın">

Client ID ve client secret değerlerini `.env` dosyanıza kopyalayın:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="Yapılandırmanızda kullanın">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> Client secret, içeriğinize yazma erişimi verebilir. Sunucuda tutun, asla commit etmeyin ve asla tarayıcıya açmayın.

## Hakları seçme

Bir anahtara yalnızca kendi sahip olduğunuz hakları verebilirsiniz.

Bazı dillerle sınırlı bir anahtar sözlükleri okuyabilir ama yazamaz, çünkü `intlayer push` tüm dilleri aynı anda gönderir. Bu, bazı dillerle sınırlı bir üyenin anahtarları için de geçerlidir.

| Kategori   | Hak                    | Varsayılan olarak işaretli | Ne için gerekli                                                                                                                            |
| ---------- | ---------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| İçerik     | **Sözlükler**          | Evet                       | Sözlükleri push ve pull etmek                                                                                                              |
| Veritabanı | **Tablolar**           | Hayır                      | [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_database.md) tablolarını okumak veya push etmek |
| Veritabanı | **Kayıtlar**           | Hayır                      | Kayıtları okumak veya yazmak                                                                                                               |
| Geliştirme | **Özellik bayrakları** | **Okuma** ve **Yazma**     | [Feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/feature_flags.md)'leri okumak ve push etmek                   |
| Öngörüler  | **Analiz**             | Hayır                      | Analitiği okumak, örneğin [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md) ile                  |
| Ayarlar    | **Proje**              | Evet                       | Yapılandırmanızı push etmek                                                                                                                |

**Veritabanı**, **Geliştirme** ve **Öngörüler** kategorileri kenar çubuğunu izler: bölüm orada gizliyse haklarını görmek için **Daha fazla seçenek gör** düğmesine tıklayın. Gizli bir kategoride zaten işaretli olan haklar düğmenin altında listelenir.

## IP adreslerini kısıtlama

Bu sınır isteğe bağlıdır: varsayılan olarak bir anahtar her adresten çalışır. Ayarlamak için **İzin verilen IP adresleri** alanına her satıra bir IPv4 veya IPv6 adresi ya da bir CIDR aralığı girin:

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

Başka bir adresten gelen istekler, geçerli bir secret ile bile `ACCESS_KEY_IP_NOT_ALLOWED` hatasıyla reddedilir.

- Bunu, üretim sunucusu gibi çıkış adresi sabit olan istemciler için kullanın. Çoğu CI runner'ının ve ev bağlantısının adresi değişir.
- Sunucunuzun IPv6 adresi de varsa onu da ekleyin.
- Adresler anahtar oluşturulurken belirlenir. Değiştirmek için yeni bir anahtar oluşturun.
- Barındırılan MCP sunucusu Studio'yu kendi adresinden çağırır, bu yüzden kısıtlı bir anahtar onunla çalışmaz.

## Bir anahtarı kimler kullanabilir

Anahtar, onu oluşturan üye adına işlem yapar. Client secret değerini yalnızca bu üye görebilir, anahtarı yalnızca o yenileyebilir veya silebilir. Yöneticiler dahil diğer proje üyeleri adını, haklarını ve maskelenmiş bir secret görür.

## Bir anahtarı yenileme

Yeni bir client secret oluşturmak için anahtardaki **Yenile** düğmesine tıklayın. Eski secret ve onunla açılan oturumlar hemen çalışmayı durdurur, bu yüzden onu kullanan her yeri güncelleyin. Client ID değişmez.

<StudioView page="projects#access-keys" highlight="refresh" />

## Bir anahtarı silme

Anahtardaki **Sil** düğmesine tıklayın, sonra onaylamak için düğmeyi basılı tutun. Bu işlem geri alınamaz: anahtarı kullanan uygulamalar Studio erişimini kaybeder.

## Sıkça sorulan sorular

<FAQ>

<Question title="Client secret neden yıldızlarla gizli?">

Anahtarı başka bir üye oluşturmuştur veya projeye yazma erişiminiz yoktur. Tam secret'ı yalnızca anahtarı oluşturan görür. Bunun yerine kendi anahtarınızı oluşturun.

</Question>
<Question title="Oluşturma düğmesi neden devre dışı?">

Projeye yazma erişiminiz olmalıdır. Bir proje yöneticisinden [Proje > Üyeler](https://studio.intlayer.org/projects#members) sayfasında rolünüzü değiştirmesini isteyin.

</Question>
<Question title="intlayer push neden izin hatası veriyor?">

Anahtar bazı dillerle sınırlı olabilir veya öyle bir üyeye ait olabilir. Tüm dillere erişimi olan bir hesaptan, dil sınırı olmayan bir anahtar oluşturun.

</Question>
<Question title="Neden ACCESS_KEY_IP_NOT_ALLOWED alıyorum?">

Anahtar bazı IP adresleriyle sınırlıdır ve isteğiniz başka bir adresten geliyordur. Sunucunuzun çıkış adresini kontrol edin, sonra ona izin veren bir anahtar oluşturun.

</Question>
<Question title="Secret'ım sızdı. Ne yapmalıyım?">

Anahtarı yenileyin veya artık hiçbir şey kullanmıyorsa silin, sonra ortam değişkenlerinizi güncelleyin.

</Question>

</FAQ>

## Faydalı bağlantılar

- [Studio'da her şeyin yeri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/navigation.md)
- [Üyeler ve roller](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/login.md)
- [Kimlik doğrulama yapılandırması](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md#kimlik-dogrulama-yapılandırması)
