---
createdAt: 2026-07-08
updatedAt: 2026-12-24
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
    date: 2026-12-20
    changes: "`liveSync` yapılandırması `liveContent` olarak yeniden adlandırıldı. Proxy modu (`intlayer live 3000:4143`), `/_intlayer` altında live rotaları, isteğe bağlı `liveSyncURL` (yalnızca origin), sayfalar her import modunda yeniden yüklenmeden güncellenir, `.intlayer` içine hiçbir şey yazılmaz"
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

## İçerik nasıl güncellenir

```
Intlayer Studio ──▶ intlayer live (in memory)
                   ├── /_intlayer/events ──▶ browsers
                   └── /_intlayer/state ───▶ your server, React Native
```

- **Tarayıcılar**, bir bileşen içerik gösterdiği sürece tek bir olay akışını açık tutar. Gösterdikleri bir sözlük değiştiğinde, bu sözlüğü yalnızca gösterilen locale'de yükler, ardından onu okuyan bileşenleri yeniden render eder.
- **Sunucunuz** render ederken durumu saniyede en fazla bir kez kontrol eder ve bu sırada önceki içeriği sunar. `intlayer live` tarafından başlatıldığında değişiklikleri anında alır.
- **React Native**, uygulama ön plandayken durumu her 10 saniyede bir kontrol eder.

Her framework değişikliği şu şekilde render eder:

| Framework                                                 | Sunucu render'ı                                                                                    | Tarayıcı                                                                |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Next.js                                                   | Yeni içeriği render eder ve HTML ile birlikte gönderir. Açık sayfalar Server Components'i yeniler. | Sunucunun gönderdiği içerikle hydrate olur, sonra değişiklikleri izler. |
| TanStack Start, React Router, Nuxt, SvelteKit, SolidStart | Bileşenler build'in içeriğini render eder.                                                         | Build'in içeriğiyle hydrate olur, sonra yeni içeriği gösterir.          |
| Vite tek sayfalı uygulamalar                              | Yok.                                                                                               | Yeni içeriği gösterir.                                                  |
| Astro sayfaları, loader'lar, API rotaları (`getIntlayer`) | Yeni içeriği okur.                                                                                 | Island'lar yukarıdaki kendi framework'lerini izler.                     |
| React Native                                              | Yok.                                                                                               | Yeni içeriği gösterir.                                                  |

[Feature flag'ler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/feature_flags.md) aynı bağlantıyı kullanır. Live Content olmadan, bir erişim anahtarı yapılandırıldığında `intlayer build` Studio'deki flag değerlerini ve deneyleri dahil eder.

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
</Steps>

## Notlar ve kısıtlamalar

- Build sırasında render edilen (statik) bir Next.js sayfası, Server Components'te build'inin içeriğini korur: değişiklikleri göstermek için onu dinamik yapın. Client bileşenleri her sayfada güncellenir.
- `liveContent.url` sitenizden farklı bir origin'deyse live route'larını yalnızca `auth.applicationURL` alan adlarının sayfaları ve yerel sayfalar okuyabilir. Diğer origin'ler `403` alır.
- Sitenizden farklı bir origin'deki `liveContent.url`, güvenlik politikanızın (CSP) `connect-src` kısmında izinli olmalıdır.
- `intlayer live`'a ulaşılamazsa açık sayfalar en son aldıkları içeriği korur ve kendiliğinden yeniden bağlanır.
- `/_intlayer` route'ları herkese açık ve salt okunurdur. İçerik ve flag'ler yalnızca CMS'te, yazma izni olan bir hesap veya erişim anahtarıyla değişir. `clientSecret` tarayıcıya asla ulaşmaz.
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

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Intlayer Görsel Düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Yapılandırma Referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)
- [Kendi Sunucuda Barındırma Kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)
