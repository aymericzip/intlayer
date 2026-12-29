---
createdAt: 2026-07-08
updatedAt: 2026-12-28
priority: 8
title: Live Content | Uygulamanızın içeriğini yeniden derleme olmadan canlıda güncelleyin
description: Çalışan bir uygulamanın içeriğini, canlı ortamda da, Intlayer Studio veya görsel editörden yeniden derleme ve yeniden dağıtım olmadan güncelleyin.
keywords:
  - Canlı senkronizasyon
  - Live Content
  - Studio
  - Görsel Düzenleyici
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
  - Next.js
  - Vite
  - Docker
  - nginx
slugs:
  - doc
  - concept
  - live-sync
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "TanStack Start, React Router, Nuxt, SvelteKit ve SolidStart yeni içeriği sunucuda render eder, `/_intlayer/health` rotası, `--snapshot` seçeneği, `intlayer live` uygulamanızla birlikte durur. `liveSync` yapılandırması `liveContent` olarak yeniden adlandırıldı. Proxy modu (`intlayer live 3000:4143`), `/_intlayer` altında live rotaları, isteğe bağlı `liveSyncURL` (yalnızca origin), sayfalar her import modunda yeniden yüklenmeden güncellenir, `.intlayer` içine hiçbir şey yazılmaz"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Intlayer CMS belgelerinden ayrılarak kendi sayfasına taşındı"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Canlı senkronizasyon dokümantasyonu eklendi"
  - version: 6.0.0
    date: 2025-09-04
    changes: "`hotReload` alanı `liveSync` ile değiştirildi"
author: aymericzip
---

# Intlayer Live Content

Live Content, çalışan bir uygulamanın içeriğini canlı ortamda da rebuild veya yeniden deploy olmadan günceller: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) veya görsel editörde yapılan değişiklikler uygulamaya ulaşır. Açık sayfalar yeniden yüklenmeden güncellenir ve sunucunuz yeni içeriği render eder.

Uygulamanız build'inin içeriğini korur. `intlayer live` onun yanında çalışır, Studio değişikliklerini bellekte tutar ve yalnızca build'den sonra değişen sözlükleri sunar. `.intlayer` klasörüne asla yazmaz, bu yüzden salt okunur container'larda çalışır.

## İçindekiler

<TOC/>

## Live Content'i etkinleştirme

<Steps>
<Step number={1} title="Yapılandırmanızda etkinleştirin">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    // Studio değişikliklerini almak için projenizin erişim anahtarı
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
};

export default config;
```

Bu değişiklikten sonra uygulamanızı yeniden build edin: her sözlük, Live Content'in karşılaştırdığı bir revizyon taşır. Live Content her `importMode` ile çalışır.

Live rotaları her zaman `/_intlayer` altındadır. `liveContent.url` olmadan sayfalar bunları uygulamanızın origin'inde arar: aşağıdaki proxy modu bunları orada sunar, bu yüzden CORS veya CSP değişikliği olmadan her domain'de çalışır.

</Step>
<Step number={2} title="Uygulamanızı intlayer live arkasında başlatın">

`intlayer live 3000:4143` `3000` portunu dinler, uygulamanızı `4143` portunda başlatır, her isteği ona iletir ve live rotalarını `/_intlayer` altında sunar. Uygulamanız portunu `PORT` ortam değişkeninde alır.

<Tabs group="framework">
  <Tab label="Next.js" value="nextjs">

```json5 fileName="package.json"
{
  "scripts": {
    "build": "next build",
    "start": "npx intlayer live 3000:4143 --with 'next start'",
  },
}
```

  </Tab>
  <Tab label="Vite" value="vite">

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "build": "vite build",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Vite `PORT`'u okumaz: ikinci portu `--port` ile verin. `--strictPort` ile Vite, bu port doluysa başka bir porta geçmek yerine durur.

  </Tab>
  <Tab label="Node sunucusu" value="node">

TanStack Start, React Router, Nuxt, SvelteKit, SolidStart veya Astro ile oluşturulmuş ve `PORT`'u okuyan bir sunucu için:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --with 'node .output/server/index.mjs'",
  },
}
```

  </Tab>
  <Tab label="React Native" value="react-native">

Uygulama bir proxy arkasında değil, bir cihazda çalışır: `intlayer live`'ı tek başına başlatın ve `liveContent.url`'i bilgisayarınızın IP'sine yönlendirin.

```json5 fileName="package.json"
{
  "scripts": {
    "live": "npx intlayer live",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://192.168.1.20:4000", // Android emülatöründe 10.0.2.2
},
```

  </Tab>
</Tabs>

Port verilmezse `intlayer live` tek başına çalışır ve uygulamanızı sunmaz. `liveContent.url`'i path olmadan onun origin'ine ayarlayın: `intlayer live` bu URL'nin portunu dinler (port yoksa `4000`).

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live --with 'vite preview --port 3000 --strictPort'",
  },
}
```

```typescript fileName="intlayer.config.ts"
liveContent: {
  enabled: true,
  url: "http://localhost:4000",
},
```

Yerel bir `liveContent.url`, `intlayer live`'ın dinlediği porta işaret etmiyorsa (örneğin `intlayer live 3000:4143` ile `http://localhost:4000`), `intlayer live` başlangıçta durur. Herkese açık URL'nin başka bir port kullandığı bir reverse proxy arkasında, `liveContent.port`'u `intlayer live`'ın dinlediği porta ayarlayın.

</Step>
<Step number={3} title="Studio'te bir sözlüğü düzenleyin">

Uygulamanızı açın ve Studio'te bir değişiklik kaydedin: bu sözlüğü gösteren bileşenler birkaç saniye içinde güncellenir.

</Step>
</Steps>

## intlayer live'ı çalıştırmanın iki yolu

|                                | `intlayer live` arkasında (proxy)             | Kendi portunda                                                                              |
| ------------------------------ | --------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Komut                          | `intlayer live 3000:4143 --with 'next start'` | `intlayer live --with 'next start'`                                                         |
| `liveContent.url`              | Ayarlanmaz                                    | `intlayer live` için genel origin                                                           |
| Genel portlar                  | Bir                                           | İki: uygulamanız ve `intlayer live`                                                         |
| CSP'nizin `connect-src` değeri | Değişiklik yok                                | `liveContent.url` adresine izin vermeli                                                     |
| `intlayer live` çalışmıyorsa   | Siteniz de çalışmaz                           | Siteniz son aldığı içeriği korur                                                            |
| Şu durumda seçin               | Uygulama sunucunuzu siz başlatıyorsanız       | Uygulamanız CDN üzerinde statikse, bir cihazdaysa veya zaten kendi proxy'nizin arkasındaysa |

### intlayer live arkasında

![Proxy modu: tarayıcı yalnızca intlayer live ile konuşur; o da istekleri web sunucunuza iletir ve Studio'dan değişiklikleri alır](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/proxy_mode.svg?raw=true)

1. `intlayer live` erişim anahtarınızla Studio'ya bağlanır ve her değişikliği alır.
2. `/_intlayer` altındakiler dışındaki her isteği web sunucunuza iletir.
3. Tarayıcı sayfaları ve değişiklikleri aynı origin'den alır.

### Kendi portunda

![Ayrı port: tarayıcı sayfaları web sunucunuzdan, değişiklikleri başka bir portu dinleyen intlayer live'dan alır](https://github.com/aymericzip/intlayer/blob/main/docs/assets/live_content/own_port_mode.svg?raw=true)

1. `intlayer live` erişim anahtarınızla Studio'ya bağlanır ve her değişikliği alır.
2. Web sunucunuz sayfaları render etmek için değişen içeriği `intlayer live`'dan okur.
3. Tarayıcı sayfaları sitenizden, değişiklikleri `liveContent.url` adresinden alır.

## İçerik nasıl güncellenir

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Tarayıcılar**, bir bileşen içerik gösterdiği sürece tek bir olay akışını açık tutar. Gösterdikleri bir sözlük değiştiğinde, bu sözlüğü yalnızca gösterilen locale'de yükler, ardından onu okuyan bileşenleri yeniden render eder.
- **Sunucunuz** değişen sözlükleri bellekte tutar: bir sayfayı render etmek asla istek göndermez. `intlayer live` (`--with`) ile başlatıldığında güncel içerikle açılır ve değişiklikleri anında alır. Tek başına başlatıldığında render ederken durumu saniyede en fazla bir kez kontrol eder ve bu sırada önceki içeriği sunar.
- **React Native**, uygulama ön plandayken durumu her 10 saniyede bir kontrol eder.

Her framework değişikliği şu şekilde render eder:

| Framework                                                 | Sunucu render'ı                                                                                    | Tarayıcı                                                                |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Next.js                                                   | Yeni içeriği render eder ve HTML ile birlikte gönderir. Açık sayfalar Server Components'i yeniler. | Sunucunun gönderdiği içerikle hydrate olur, sonra değişiklikleri izler. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Yeni içeriği render eder ve HTML ile birlikte gönderir.                                            | Sunucunun gönderdiği içerikle hydrate olur, sonra değişiklikleri izler. |
| Diğer sunucular (Angular, Preact, Lit, Solid 2, Vue SSR)  | Bileşenler build'in içeriğini render eder.                                                         | Build'in içeriğiyle hydrate olur, sonra yeni içeriği gösterir.          |
| Vite tek sayfalı uygulamalar                              | Yok.                                                                                               | Yeni içeriği gösterir.                                                  |
| Astro sayfaları, loader'lar, API rotaları (`getIntlayer`) | Yeni içeriği okur.                                                                                 | Island'lar yukarıdaki kendi framework'lerini izler.                     |
| React Native                                              | Yok.                                                                                               | Yeni içeriği gösterir.                                                  |

SvelteKit'in içeriği HTML ile birlikte göndermesi için bir hook gerekir. O olmadan bileşenler sunucuda build içeriğini render eder:

```typescript fileName="src/hooks.server.ts"
import { sequence } from "@sveltejs/kit/hooks";
import { handleLiveContent } from "svelte-intlayer/kit";

// `handleLocale`, varsa mevcut hook'unuzdur
export const handle = sequence(handleLiveContent, handleLocale);
```

Bir değişiklikten sonra açık Next.js sayfaları, sunucunuza aynı anda ulaşmamak için Server Components'i 3 saniye içinde rastgele bir anda yeniler.

[Feature flag'ler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/feature_flags.md) aynı bağlantıyı kullanır. Live Content olmadan, bir erişim anahtarı yapılandırıldığında `intlayer build` Studio'deki flag değerlerini ve deneyleri dahil eder.

## Intlayer Database ile

`intlayer live` şunu da sunar: [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_database.md).

- Tarayıcıların `publicRead` tablolarında yaptığı okumalar, bu tablolardan biri değişene kadar, en fazla 60 saniye bellekte tutulur. `intlayer live` yanıt vermezse tarayıcı Intlayer backend'ine sorar.
- `database.exposeFunctions: true` ile tarayıcı, `.db` dosyalarınızdaki [`query` ve `mutation` fonksiyonlarını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_database.md#sunucuda-kendi-kodunuzu-calıstırma) çağırabilir. Bunlar `intlayer live` içinde, onun ortam değişkenleri ve `.env` dosyalarınızla çalışır.

## Live Content'i deploy etme

<Steps>
<Step number={1} title="Tek bir port açın">

Proxy modunda uygulamanız ve live rotaları herkese açık portu paylaşır (yukarıda `3000`). Docker ile yalnızca bu portu yayınlayın. Bir domain arkasında tüm siteyi ona yönlendirin: alt domain veya ek rota gerekmez.

</Step>
<Step number={2} title="Olay akışını buffer'sız tutun">

`intlayer live`, `/_intlayer/events` isteğine nginx'in uyduğu `X-Accel-Buffering: no` ile yanıt verir. Başka bir reverse proxy veya load balancer için bu path'te yanıt buffering'ini kapatın ve açık kalan bağlantılara izin verin.

</Step>
<Step number={3} title="Intlayer backend'ine ulaşmasına izin verin">

`intlayer live`, Studio değişikliklerini almak için `studio.backendURL` adresine (varsayılan `https://back.intlayer.org`) açık bir HTTPS bağlantısı tutar. Bu giden bağlantıya izin verin.

</Step>
<Step number={4} title="Studio olmadan yeniden başlatma" isOptional={true}>

`intlayer live` açılışta build'den sonra Studio'da yapılan değişiklikleri yükler, ardından uygulamanızı başlatır. En fazla 3 saniye bekler: Studio zamanında yanıt vermezse uygulamanız build içeriğiyle açılır ve Studio yanıt verince güncellenir.

Bunun yerine son alınan içerikle başlamak için, yeniden başlatmalarda korunan bir volume üzerinde bir dosya verin:

```json5 fileName="package.json"
{
  "scripts": {
    "start": "npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'",
  },
}
```

Build'den eski bir dosya yok sayılır.

</Step>
</Steps>

## Çalıştığını kontrol etme

### Tarayıcı eklentisiyle

[Intlayer eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/chrome_extension.md), yayındaki sitenizde yukarıdaki şemaların her bağlantısını test eder. Studio'nun projenin Live Content kullandığını bilmesi için önce `npx intlayer config push` ile yapılandırmanızı gönderin.

1. Sitenizi, ardından eklentiyi açın ve **Canlı sunucu testi**'ne tıklayın.
2. Studio'da oturum açın ve **Canlı içerik** satırındaki **Canlı sunucuyu test et**'e tıklayın.

Studio `intlayer live`'a bir test gönderir ve eklenti sayfanızın onu okuyabildiğini kontrol eder:

| Bağlantı                         | Başarısız olduğunda                                                                                                                                      |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Studio → `intlayer live`         | `intlayer live`'ın çalıştığını, erişim anahtarının bu projeye ve ortama ait olduğunu ve `studio.backendURL` adresine ulaşabildiğini kontrol edin.        |
| `intlayer live` ve web sunucunuz | Proxy: uygulamanız ikinci portu dinlemeli. Ayrı port: yalnızca uyarı, çünkü statik sitede değişiklikleri okuyan sunucu yoktur.                           |
| `intlayer live` → tarayıcı       | `liveContent.url`, CSP `connect-src`, `auth.applicationURL` değerlerini ve hiçbir reverse proxy'nin `/_intlayer/events`'i tamponlamadığını kontrol edin. |

### Bir istekle

`/_intlayer/health`, `intlayer live` durumunu döndürür. Proxy modunda sitenizde, kendi portunda `liveContent.url` üzerinde çağırın:

```bash
curl https://example.com/_intlayer/health
```

```json
{
  "status": "ok",
  "mode": "proxy",
  "isStudioConnected": true,
  "lastCheckId": null,
  "isApplicationReachable": true,
  "isReadByServer": true
}
```

- `mode`: `proxy` veya kendi portunda `standalone`.
- `isStudioConnected`: Studio bağlantısının açık olup olmadığı.
- `lastCheckId`: Studio'nun gönderdiği son test.
- `isApplicationReachable`: uygulamanızın portunda yanıt verip vermediği. Kendi portunda `null`.
- `isReadByServer`: `intlayer live` başladığından beri bir sunucunun live rotalarını okuyup okumadığı.

## Notlar ve kısıtlamalar

- Build sırasında render edilen (statik) bir sayfa build içeriğiyle sunulur. Bileşenleri değişiklikleri tarayıcıda gösterir; Next.js Server Components hariç: onları güncellemek için sayfayı dinamik yapın.
- `intlayer live`, `--with` ile başlatılan uygulama durduğunda aynı çıkış koduyla durur: konteyneriniz veya süreç yöneticiniz ikisini de yeniden başlatır.
- `liveContent.url` sitenizden farklı bir origin'deyse live route'larını yalnızca `auth.applicationURL` alan adlarının sayfaları ve yerel sayfalar okuyabilir. Diğer origin'ler `403` alır.
- Sitenizden farklı bir origin'deki `liveContent.url`, güvenlik politikanızın (CSP) `connect-src` kısmında izinli olmalıdır.
- `intlayer live`'a ulaşılamazsa açık sayfalar en son aldıkları içeriği korur ve kendiliğinden yeniden bağlanır.
- `/_intlayer` route'ları herkese açık ve salt okunurdur. Tek istisna, `database.exposeFunctions` açıkken `.db` dosyalarınızdaki fonksiyonlardır. İçerik ve flag'ler yalnızca CMS'te, yazma izni olan bir hesap veya erişim anahtarıyla değişir. `clientSecret` tarayıcıya asla ulaşmaz.
- Ziyaretçiler sunulan her flag'i ve sözlüğü okuyabilir. Bunlara asla gizli bilgi koymayın ve izinleri bir flag ile değil, sunucunuzda kontrol edin.

## FAQ

<FAQ>

<Question title="intlayer live .intlayer klasörüne yazar mı?">

Hayır. Başlangıçta `.intlayer`'ı okur ve Studio değişikliklerini bellekte tutar. Container'ınız onu salt okunur olarak mount edebilir.

</Question>
<Question title="Live Content sayfalarımı yavaşlatır mı?">

Hayır. Bileşenler Live Content'i asla beklemez: değişen bir sözlük yüklenene kadar önceki içeriği gösterir. Yalnızca build'den sonra değişen sözlükler yüklenir. `liveContent` olmadan alınan bir build, Live Content kodunu bundle'dan çıkarır.

</Question>
<Question title="importMode: 'fetch' gerekli mi?">

Hayır. Her import modu Studio değişikliklerini izler.

</Question>

</FAQ>

## Faydalı bağlantılar

- [Tarayıcı eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/chrome_extension.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Intlayer Görsel Düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Yapılandırma Referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)
- [Kendi Sunucuda Barındırma Kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)
