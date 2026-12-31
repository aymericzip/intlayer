---
createdAt: 2026-07-08
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Analytics: içerik görünürlüğü ve A/B testleri"
description: "@intlayer/analytics'in sayfa/yerel ayar görünümlerini ve içerik gösterimini nasıl izlediğini ve Intlayer içeriğiniz üzerinde A/B testleri çalıştırmak için onu nasıl kullanacağınızı keşfedin."
keywords:
  - Analytics
  - A/B Testi
  - Hedef Kitle (Audience)
  - Uluslararasılaştırma (Internationalization)
  - Dokümantasyon
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.1.0
    date: 2026-12-30
    changes: "`identify()` ile oturum açmış kullanıcılar ve öznitelikleri, Studio'da dile, kimliğe ve özniteliğe göre filtreler, raporların dışında tutulan ekip ziyaretleri, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()`, `useConversion()` ve `useExperiment()` yerine gelir: deneyler flag'lerden gelir, hedefler otomatik olarak atfedilir. Analytics dışa aktarımları `/analytics` giriş noktasına taşındı (ör. `react-intlayer/analytics`) ve paket kökünden kaldırıldı"
  - version: 9.3.3
    date: 2026-08-22
    changes: "`@intlayer/analytics` kuruluyken analitiği varsayılan olarak etkinleştir"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, @intlayer/analytics paketi, provider/node düzeyinde izleme, A/B testi, gösterge paneli"
author: aymericzip
---

# Intlayer Analytics Dokümantasyonu

`@intlayer/analytics`, ziyaretçilerinize **gerçekte hangi içeriğin gösterildiğini** (hangi sayfanın, hangi yerel ayarda (locale) ve çevrilmiş içeriğin hangi belirli parçasının) size bildiren isteğe bağlı bir yardımcı pakettir, böylece hedef kitlenizi anlayabilir ve **içerik üzerinde A/B testleri** yürütebilirsiniz.

## İçindekiler

<TOC/>

## Neleri İzler

`@intlayer/analytics` üç tür anonim olayı toplu olarak işler (batch):

| Olay               | Nerede yakalanır                             | Size ne anlatır                                                                                                                            |
| ------------------ | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `page_view`        | Sağlayıcı düzeyinde (`IntlayerProvider`)     | Bir oturumun (session) ilk yüklemede, rota değişikliğinde veya yerel ayar değişiminde hangi sayfayı ve yereli görüntülediği.               |
| `content_exposure` | Düğüm düzeyinde (`useIntlayer` / eklentiler) | Hangi sözlük anahtarının / anahtar yolunun gerçekten çözümlenip görüntülendiği, ve, bir deneyin parçasıysa, hangi **varyantın (variant)**. |
| `conversion`       | `track()` çağırdığınız her yerde             | Ulaşılan bir hedef (kayıt, tıklama, satın alma…); çalışan her deneyin koluna da sayılır.                                                   |

Olaylar bellekte toplanır ve **yaklaşık her 20 saniyede bir tek bir toplu istek (batch request)** olarak gönderilir, asla her tuş vuruşunda veya oluşturmada (render) değil, bu nedenle analitik, ilk oluşturma süresini asla etkilemez. İstisna, bir `track()` hedefidir: hemen gönderilir.

## İçerikte A/B Testini Nasıl Destekler

[Deneyler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/ab_testing.md), her ziyaretçinin bir flag'in hangi değerini, dolayısıyla içeriğinizin hangi [varyantını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/variants.md) alacağına karar verir. Analytics döngüyü ek kod olmadan tamamlar:

1. Her sayfa görüntülemesi, ziyaretçinin katıldığı her deneyin kolunu kaydeder.
2. Bir `track()` hedefine ulaşan her ziyaretçi, sayfa ne olursa olsun bu kollar için bir kez sayılır.
3. Dashboard'daki deney sayfası kolları karşılaştırır ve birinin ne zaman kazandığını söyler.

- [A/B Testi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/ab_testing.md)

## Neden Google Analytics yerine Intlayer Analytics?

Google Analytics trafiği sayar. Intlayer Analytics ise her ziyaretçinin hangi içeriği ve hangi çeviriyi gördüğünü de, o içeriği düzenlediğiniz platformun içinde gösterir.

<AccordionGroup>
<Accordion header="Hafiflik">

İstemci **gzip ile yaklaşık 4 KB** ağırlığındadır, kendi bundle'ınızdan lazy olarak yüklenir ve **yaklaşık 20 saniyede bir tek bir toplu istek** gönderir. Google Analytics `gtag.js` dosyasını üçüncü taraf bir alan adından yükler: sıkıştırılmış hâlde yaklaşık 150 KB, parse edilecek 450 KB JavaScript (Aralık 2026 ölçümü).

</Accordion>
<Accordion header="Hepsi bir arada platform">

İçerik, çeviriler, varyantlar, A/B testleri, dönüşümler ve analytics **tek bir dashboard'da ve tek bir API'de** toplanır. Google Analytics, Google Optimize'ın Eylül 2023'te kapatılmasından beri A/B testi sunmuyor; bu yüzden ikinci bir araca ve ikisini bağlayan koda ihtiyaç duyarsınız.

</Accordion>
<Accordion header="Çok dilli uygulamalar için tasarlandı">

Intlayer **uygulamanızın gerçekten sunduğu locale'i** kaydeder; Google Analytics'teki Dil boyutu ise tarayıcı ayarını yansıtır. Locale ve ülke ayrı raporlardır, çünkü Fransızca konuşanların hepsi Fransa'da yaşamaz. Her gösterim sözlük anahtarını, locale'i ve görüntülenen varyantı belirtir; böylece hangi çevirinin iyi performans gösterdiğini görürsünüz.

</Accordion>
<Accordion header="Gizlilik">

**Cookie yok**; Google Analytics ise iki yıl geçerli `_ga` cookie'leri yerleştirir. Oturum ID'si sekmeye özeldir ve dönüşümlüdür; backend yalnızca SHA-256 hash'ini saklar, IP adresini asla saklamaz. Günlük istatistikler yalnızca ülkeyi tutar; canlı görünüm ise şehri ve yaklaşık 1 km'ye yuvarlanmış koordinatları da bir saat boyunca tutar. Google ile hiçbir şey paylaşılmaz ve verileri kendi altyapınızda tutmak için backend'i [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md) edebilirsiniz. Flag rollout'ları ve deneyler, her ziyaretçiyi aynı kolda tutan tek bir anonim cookie ekler: `INTLAYER_VISITOR`. Varsayılan olarak kapalı olan [`crossDomain`](#alt-alan-adları-arasında-ziyaretler) seçeneği `INTLAYER_SESSION` cookie'sini ekler.

</Accordion>
<Accordion header="Tak ve çalıştır">

Script etiketi yok, tag manager yok, olay kodu yok. `@intlayer/analytics` paketini kurun: zaten kullandığınız Intlayer provider'ı, mevcut `auth` ve `studio` yapılandırmanızla sayfa görüntülemelerini, locale değişikliklerini ve içerik gösterimlerini kaydeder.

</Accordion>
<Accordion header="Uzun vadeli geçmiş">

Sayfa görüntülemeleri, içerik gösterimleri ve dönüşümlerin günlük toplamları **hiçbir zaman silinmez**; böylece yıldan yıla karşılaştırma yapabilirsiniz. Aktif kullanıcılar son 400 günü kapsar. Standart Google Analytics 4 mülklerinde, keşiflerde kullanılan etkinlik düzeyindeki veriler en fazla 14 ay saklanır.

</Accordion>
<Accordion header="Yapay zekâ ajanları">

Bir erişim anahtarıyla [Intlayer MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md) yapay zekâ ajanınıza hem analytics verilerini hem de sözlükleri sunar. Ajan, geride kalan locale'i bulabilir, çevirisini veya call to action metnini yeniden yazabilir ve ardından A/B testinin sonuçlarını okuyabilir.

</Accordion>
</AccordionGroup>

## Kurulum

`@intlayer/analytics`, her framework paketinin (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …) **isteğe bağlı bağımlılığıdır**; bu nedenle çoğu projede zaten bulunur. Kurulumunuz isteğe bağlı bağımlılıkları atlıyorsa (`npm install --no-optional`, bazı paket yöneticilerinin `NODE_ENV=production` kurulumları, …) paketi açıkça kurun:

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

`auth.clientId` ayarlandığında paketi kurmak analitiği açar: `analytics.enabled` varsayılan olarak `true`'dur ve paket projenizde bulunamadığında `@intlayer/config` bunu `false` olarak çözümler. Kurmazsanız, her entegrasyon noktası etkisiz bir işlem (no-op) olarak çözülür, aşağıdaki [Kurulmadığında sıfır maliyet](<#kurulmadıgında-sıfır-maliyet-(zero-cost-when-not-installed)>) bölümüne bakın.

## Yapılandırma

Analitiğin başlaması için yapılandırma gerekmez: **varsayılan olarak etkindir** ve uç nokta ile proje anahtarı için **mevcut `auth` ve `studio` yapılandırma bloklarını yeniden kullanır**.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // Yalnızca projenin alan adları olay gönderebilir
    clientId: "your-client-id", // Analytics proje anahtarı olarak da kullanılır
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // Analytics veri alma uç noktası (ingestion endpoint) olarak da kullanılır
  },
};

export default config;
```

- `auth.backendURL`: analitik olaylarının gönderildiği temel URL (`POST {backendURL}/api/public/events`).
- `auth.clientId`: **genel (public)** proje anahtarı. SDK bir ingest token istediğinde projeyi tanımlar ve **etkinleştirme anahtarı** görevi görür: `clientId` yapılandırılana kadar analitik tamamen devre dışı kalır (ve tree-shaking ile atılır, aşağıya bakın).
- `auth.clientSecret`: **analitik tarafından asla kullanılmaz ve tarayıcıya asla gönderilmez.** Yalnızca sunucuya ait bir kimlik bilgisidir.

Access key'in event göndermek için özel bir yetkiye ihtiyacı yoktur. `analytics:read` yetkisi yalnızca raporların okunmasını kapsar, örneğin MCP sunucusundan.

`auth.applicationURL` zorunludur ve projeye `npx intlayer config push` ile gönderilir. Yalnızca bu alan adından ve alt alan adlarından ya da [projenin diğer alan adlarından](#birden-fazla-alan-adındaki-siteler) gelen olaylar kaydedilir. `https://example.com` için `www.example.com` ve `fr.example.com` kabul edilir. `localhost`'tan, başka bir alan adındaki preview dağıtımlarından gelen olaylar ve native uygulamalarınki gibi `Origin` başlığı olmayan istekler yok sayılır. Uygulama staging'de başka bir alan adındaysa bir [ortam](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/projects.md#use-environments) oluşturun ve URL'sini `npx intlayer config push --env staging` ile gönderin. Olayları kabul edilir ve aynı raporlarda sayılır.

Her uygulama için ayrı bir proje kullanın: böylece bir projenin raporları tek bir kitleyi anlatır, flag'leri ve access key'leri de yalnızca bu uygulamayı etkiler. Projeler [sözlükleri paylaşabilir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md#projectids-string), yani birden fazla uygulama aynı içeriği kullanabilir.

Access key reddedilirse SDK tarayıcı konsoluna bir hata yazar. Ya anahtar yoktur (`auth.clientId` değerini kontrol edin) ya da sayfa, [projenin bir alan adında](#birden-fazla-alan-adındaki-siteler) değildir.

Intlayer'ı kendi başınıza barındırıyorsanız (self-host), analiz otomatik olarak `auth.backendURL`'yi paylaştığı için kendi örneğinize (instance) işaret eder.

### Devre dışı bırakma

İsteğe bağlı `analytics` bloğu veri toplamayı ayarlar, ya da tamamen kapatır:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // Varsayılan: true, tüm entegrasyonu paketin dışında bırakır
    flushInterval: 20_000, // İki toplu gönderim arasındaki milisaniye
    sampleRate: 1, // Kaydedilecek oturum oranı, 0 (hiçbiri) ile 1 (tümü) arasında
  },
};

export default config;
```

`@intlayer/analytics` paketini kaldırmak `enabled: false` ile aynı etkiye sahiptir. Alanların tam listesi için [yapılandırma referansına](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md#analitik-yapılandırması-(analytics)>) bakın.

- [Yapılandırma referansı](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md#analitik-yapılandırması-(analytics)>)

## Kullanım

### Otomatik sağlayıcı (provider) düzeyinde izleme

Kod değişikliği gerekmez. `@intlayer/analytics` kurulduktan ve `auth.clientId` yapılandırıldıktan sonra `IntlayerProvider` otomatik olarak:

- mount edildiğinde (bağlandığında) analiz istemcisini başlatır,
- ilk yüklemede bir `page_view` kaydeder,
- her route veya locale değişikliğinde bir `page_view` kaydeder,
- ~20s boşaltma (flush) döngüsünü başlatır ve unmount / sekme kapatıldığında (tab close) kalan tüm olayları boşaltır (`fetch(..., { keepalive: true })` aracılığıyla, `navigator.sendBeacon` işlevine geri dönerek (fallback)).

Giriş noktası her framework'te farklıdır, ancak her durumda Intlayer'ı zaten kurmak için kullandığınız aynı noktadır, bu yüzden eklenecek ekstra bir şey yoktur:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider`, analiz sağlayıcısını dahili olarak bağlar (mount eder).

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer`, React'in `IntlayerProvider`'ını yeniden dışa aktarır, bu nedenle analitik de aynı şekilde bağlanır.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    `intlayer` eklentisi, analiz kancalarını (hooks) kök bileşenin yaşam döngüsüne kaydeder.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > Nuxt ile, `nuxt-intlayer` eklentiyi sizin için kurar: yapılacak bir şey yoktur.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()`, Intlayer'ı kuran bileşenden analitiği başlatır.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Locale'ler arasında gezinirken locale'i senkron tutar
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider`, analiz sağlayıcısını dahili olarak bağlar (mount eder).

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider`, analiz sağlayıcısını tembel (lazy) şekilde bağlar, böylece bu parça (chunk) kritik yolun dışında kalır.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()`, `provideIntlayerAnalytics()`'i zaten içerir.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > `provideIntlayerAnalytics()` (`angular-intlayer/analytics`)'i tek başına yalnızca sağlayıcıları ayrı ayrı yönetiyorsanız kullanın.

  </Tab>
</Tabs>

### Otomatik düğüm (node) düzeyinde izleme

`useIntlayer` görüntüleme için bir içerik parçasını her çözümlediğinde, yorumlayıcı (interpreter) o tam `dictionaryKey` + anahtar yolu (key path) + yerel ayar (locale) için bir `content_exposure` olayı bildirir, yine, hiçbir kod değişikliği gerekmez. Her düğüm sayfa görüntülemesi başına bir kez sayılır; 50 kez yeniden render edilen bir liste 50 değil, tek bir event gönderir.

### Hedefleri takip etme

Ziyaretçinin bir hedefe ulaştığı yerde `track()` çağırın: bir kayıt, bir call to action tıklaması, bir satın alma. `useTracker()`, bu framework paketlerinin her birinde aynı imzaya sahiptir:

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

Hedef başına toplamak için bir değer geçin, örneğin gelir: `track("purchase", { value: 49 })`.

Her hedef, Analytics sayfasının **Sinyaller** bölümünde görünür. Ziyaretçi bir [deneye](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/ab_testing.md) katılıyorsa hedef, aldığı kol için de sayılır: geçmeniz gereken bir şey yoktur.

- [A/B Testi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/ab_testing.md)

### Oturum açmış kullanıcılar

`identify()`, uygulamanızın kullanıcıya zaten verdiği JWT ile Intlayer'a hangi kullanıcının ziyaret ettiğini bildirir. Böylece bir kullanıcı, birden fazla cihazda bile günde bir kez sayılır. Raporlarda grupları karşılaştırmak için kullanıcıyı tanımlayabilirsiniz de.

Token'ları kimin imzaladığını belirtin, ardından `npx intlayer config push` çalıştırın. [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_database.md) için `database.auth.jwt` değerini zaten ayarladıysanız bu adımı atlayın: analytics varsayılan olarak aynı issuer'ları kullanır.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    auth: {
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },
};

export default config;
```

Kullanıcı oturum açtığında `identify()`, oturumu kapattığında `identify(null)` çağırın:

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // Kimlik doğrulama kütüphaneniz

  const token: string = getToken(); // Kullanıcının JWT'si

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // İsteğe bağlı: kullanıcı hakkında bildikleriniz
      session: {
        age: user.age, // 34
        gender: user.gender, // "female"
        region: user.region, // "Brittany"
      },
    });
  }, [token, user]);

  return null;
};
```

`useTracker()`, her framework paketinde `identify` döndürür. Yukarıdaki effect'in yaptığı gibi, kimlik doğrulama kütüphaneniz token'ı yenilediğinde tekrar çağırın. Süresi dolmuş bir token ile sonraki olaylar kullanıcısız sayılır.

- Intlayer sunucusu token'ın imzasını doğrular. Reddedilen bir token hiçbir şeyi engellemez: ziyaret anonim olarak sayılır.
- `session`, uygulamanızın bildiği `plan` veya `company_size` gibi her özniteliği kabul eder. Hiçbiri zorunlu değildir: yalnızca bazı kullanıcılar için bile olsa, elinizde olmayanları atlayın.
- En fazla 20 öznitelik, toplam 2 KB tutulur. Bir ad harfle başlar ve harf, rakam, `_` veya `-` içerir. Değerler metin, sayı veya boolean'dır. Adlar ve değerler en fazla 64 karakterdir. Diğerleri yok sayılır.
- Sunucu `age` değerini `25-34` gibi bir aralığa çevirir ve tam yaşı saklamaz.
- Sayı olarak verilen `company_size` da `11-50` gibi bir aralığa dönüşür. `country` değerini `FR` gibi bir ISO kodu olarak verin: Studio ülkenin adını gösterir.
- Öznitelikler, kitlede **Oturum açmış kullanıcılar** altında, [hunilerin](#huniler) **Karşılaştır** bölümünde ve [filtrelerde](#ziyaretcileri-filtreleme) görünür.
- Yalnızca yeni ziyaretlere uygulanır. Geçmiş istatistikler değişmez.

> E-posta veya ad gibi bir kişiyi tanımlayan öznitelikleri asla göndermeyin. Yaş ve cinsiyet kişisel verilerdir: ziyaretçilerinize bunları topladığınızı bildirin.

### Ekibiniz

Proje üyelerinizin ziyaretleri `team` profiline sahiptir ve siz seçmedikçe raporların dışında tutulur. Deney sonuçlarının da dışında tutulurlar. Bir ziyaret şu durumlardan birinde ekibe aittir:

- **Studio ile aynı cihaz**: bir üye son 30 gün içinde aynı ağ ve aynı tarayıcı ile Studio'yu açtı.
- **Aynı e-posta**: `identify()` fonksiyonuna verilen JWT, `email_verified` claim'i `true` olacak şekilde bir üyenin e-postasını içerir.

Sitenizi, Studio'yu hiç açmadığı bir ağdan ziyaret eden bir üye ziyaretçi olarak sayılır. Tersine, örneğin aynı ofiste, bir üyeyle aynı ağı ve tam olarak aynı tarayıcı sürümünü paylaşan bir ziyaretçi ekipten sanılır. Onları ayırt etmek için `deviceSignature` seçeneğini açın:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // Varsayılan: false
  },
};

export default config;
```

SDK bu durumda cihazın ekran boyutunu, işlemci çekirdeği sayısını, platformunu, dokunma noktalarını, saat dilimini ve dillerini de karşılaştırır. Rapor bu durumda ziyaretçilerin ekran boyutlarını da sayar ve iPad'leri Mac'lerden ayırır.

> Bu özellikleri okumak bir fingerprinting biçimidir ve Avrupa Birliği'nde ziyaretçinin onayını gerektirir. Intlayer provider'ının `isCookieEnabled` seçeneği `false` olduğu sürece SDK bunları okumaz. Bu seçenek varsayılan olarak `true` değerindedir: sitenizde onay banner'ı varsa, ziyaretçi kabul edene kadar `false` geçirin.

## Birden fazla alan adındaki siteler

Bir uygulama dillerini alt alan adlarından (`fr.example.com`) veya başka alan adlarından (`example.cn`) sunabilir. Her yerde aynı access key'i kullanın: ziyaretler böylece aynı raporlarda sayılır.

- `auth.applicationURL` değerinin **alt alan adları** her zaman kabul edilir.
- [`routing.domains`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md#yonlendirme-yapılandırması) içinde ayarlanan **locale alan adları** da kabul edilir.
- Sitenizin bir mirror'ı gibi **diğer tüm alan adları**, liste kabul eden `auth.applicationURL` içine yazılır. Studio ve görsel editör varsayılan olarak ilk URL'yi açar. Üst çubuktan başka birine geçebilirsiniz.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

Bu alan adlarını değiştirdikten sonra `npx intlayer config push` çalıştırın: backend bunları projeden okur. Her alan adı kendi alt alan adlarını da kabul eder. Diğer alan adlarından gelen ziyaretler, erişim anahtarınızla bile reddedilir.

Tek bir alan adının ziyaretlerini görmek için [raporları filtreleyin](#ziyaretcileri-filtreleme) ve alan adını seçin. Alan adı yalnızca yeni ziyaretler için kaydedilir.

## Alt alan adları arasında ziyaretler

Varsayılan olarak, `example.com` adresinden `app.example.com` adresine geçen bir ziyaretçi yeni bir ziyaret başlatır. Aynı ziyaret kimliğini korumak için her uygulamanın yapılandırmasında `crossDomain` seçeneğini açın:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // Varsayılan: false
  },
};

export default config;
```

SDK, ziyaret kimliğini `INTLAYER_SESSION` cookie'sinde, tarayıcının kabul ettiği en geniş alan adında saklar; bu nedenle girilecek bir alan adı yoktur. Cookie, sayfa görüntüleme veya hedef olmadan geçen 30 dakikanın ardından silinir. Sitede açılan sekmeler böylece tek bir ziyaret sayılır.

- Farklı alan adları (`example.com` ve `example.app`) ayrı ziyaretler tutar.
- Raporlar ve huniler yine her seferinde tek bir projeyi okur.

> Bu cookie, özellikle Avrupa Birliği'nde ziyaretçinin onayını gerektirebilir. Intlayer provider'ının `isCookieEnabled` seçeneği `false` olduğu sürece SDK bu cookie'yi yazmaz ve siler.

## Gizlilik ve Performans

- **Tasarım gereği anonim**: Oturumlar dönen (rotating) bir id ile tanımlanır; arka uç (backend) yalnızca o kimliğin bir **SHA-256 karmasını (hash)** saklar, asla ham id'yi ve asla bir IP adresini saklamaz.
- **Oturum açmış kullanıcılar**: [`identify()`](#oturum-acmıs-kullanıcılar) ile veriler takma adlı (pseudonymous) hale gelir. Backend, kullanıcı id'sinin her projede farklı olan anahtarlı hash'ini ve `session` özniteliklerini saklar. Token'ı veya e-postayı asla saklamaz. Bunu gizlilik politikanızda belirtin.
- **Ekip cihazları**: yalnızca Studio'yu açan üyelerin cihazları, anahtarlı hash olarak 30 gün saklanır. Bir ziyaretçinin hash'i bunlarla karşılaştırılır, ardından silinir.
- **Deneyler**: `INTLAYER_VISITOR` kimliği yalnızca deney gösterimleri ve hedefleriyle gönderilir, böylece her ziyaretçi bir kez sayılır.
- **Ziyaretler**: [hunileri](#huniler) hesaplamak için her oturumun sayfaları ve hedefleri, hash'lenmiş oturum kimliği, locale ve ülke koduyla birlikte 91 gün boyunca sırayla saklanır.
- **Konum**: günlük istatistikler ve ziyaretler yalnızca ülke kodunu tutar. Canlı görünüm şehri ve yaklaşık 1 km'ye yuvarlanmış koordinatları da bir saat boyunca tutar. İkisi de CDN coğrafi konum header'larından (`cf-ipcountry`, `x-vercel-ip-country`, …) gelir. Bu header'larda koordinat yoksa backend IP'yi yerel bir veritabanında arar ve sonra atar (self-hosting yaparken `GEOIP_DISABLED=true` bunu kapatır).
- **Cihazlar**: günlük istatistikler cihaz türünü, işletim sistemini ve tarayıcıyı sürümleri olmadan tutar. Backend bunları `User-Agent` header'ından okur ve bu header'ı saklamaz. Ekran boyutu yalnızca `deviceSignature` ile eklenir.
- **URL'ler arama parametrelerini varsayılan olarak hariç tutar**, bu nedenle sorgu dizeleri (query strings) asla yakalanmaz.
- **Sampling**: `sampleRate`, trafiği yüksek uygulamalarda oturumların yalnızca bir kısmını kaydeder. Hedefler ve deney gösterimleri her zaman kaydedilir. `1`'in altındaki bir değerde, sayfaları ve hedefleri birlikte kullanan bir huni dışarıda bırakılan ziyaretleri saymaz.
- **Toplu gönderim (batched)**: yaklaşık her 20 saniyede bir istek (`flushInterval`) veya buffer'da 500 event biriktiğinde daha erken. Yalnızca bir `track()` hedefi hemen gönderilir.

### Kurulmadığında sıfır maliyet (Zero-cost when not installed)

`@intlayer/analytics` kurulu değilse, `analytics.enabled: false` ise ya da `auth.clientId` yoksa entegrasyon build sırasında bundle'dan çıkarılır: ek kod, istek veya hata olmaz.

Intlayer görsel editöründeki oturumlar asla sayılmaz.

## Çalıştığını doğrulama

Yeni olayların Studio'da görünmesi biraz zaman alır. Kurulumu beklemeden test etmek için şunlardan birini kullanın:

- **Studio'dan**: **Analytics** sayfasında henüz veri yokken, kurulumu test eden bir düğme gösterilir.
- **Sitenizden**: [Intlayer uzantısını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/chrome_extension.md#sitenizin-intlayer-ozelliklerini-test-etme) açın, **Intlayer özelliklerini test et**'e tıklayın, oturum açın, ardından **Analitiği kontrol et**'e tıklayın.

İkisi de uygulamanızda bir route gerektirmez. Intlayer sunucusu `auth.applicationURL` adresinizi bir ziyaretçi gibi ziyaret eder ve SDK'nın ne gönderdiğine bakar. Şunları kontrol eder:

1. SDK sayfada: `@intlayer/analytics` yüklü ve `auth.clientId` build sırasında ayarlanmış.
2. Erişim anahtarı mevcut ve projenize ait.
3. Sayfa, [projenin alan adlarından](#birden-fazla-alan-adındaki-siteler) birinde.

Bu ziyaret istatistiklerinize sayılmaz. Site herkese açık olmalıdır: `localhost` test edilemez.

## Gösterge Paneli (Dashboard): Analytics sayfası

Projeniz olayları topladıktan sonra, [Intlayer Studio](https://studio.intlayer.org/analytics) içindeki **Analytics** sayfası (bir proje seçildikten sonra kenar çubuğunda (sidebar) görünür) şunları gösterir:

- **Aktif kullanıcılar**: seçilen penceredeki benzersiz ziyaretçiler; canlı görünüm ve son bir saatten 3 yıla kadar veya tüm zamanlar. 30 günden uzun pencereler yeterli geçmiş oluştuğunda görünür.
- **Bugünkü kullanıcılar** ve **son 7 gündeki kullanıcılar**.
- Seçili pencere boyunca **Sayfa görüntülemeleri (Page views)**.
- Günlük tekil ziyaretçilerin bir **gelişim grafiği (evolution graph)**.
- Hedef kitlenizi locale, ülke ve sayfaya göre sıralayan **Locales**, **Konum (Location)** ve **Sayfalar** döküm sekmeleri.
- **Cihazlar**: cihaz türüne (masaüstü, mobil, tablet, TV), işletim sistemine, tarayıcıya ve ekran boyutuna göre ziyaretçiler. Ekran boyutu `deviceSignature` gerektirir. Yalnızca yeni ziyaretler sayılır.
- **Sinyaller**: `track()` ile gönderilen her hedef için gün bazında bir grafik ve onu sayan deneyler.
- **Huniler**: bir adımdan sonrakine geçen ziyaretlerin oranı, locale ve ülke bazında.

Varsayılan olarak [ekibiniz](#ekibiniz) dışındaki tüm ziyaretçiler sayılır.

<StudioView page="analytics" />

### Ziyaretçileri filtreleme

Kitle, sinyaller ve huniler tek bir filtreyi paylaşır: birinde seçtikleriniz diğer ikisine de uygulanır ve Studio bunu her proje için hatırlar. Hangi ziyaretçilerin sayılacağını seçin:

- **Dil**: projenizin dilleri. Bir huni, ilk adımı bu dillerden birinde olan ziyaretleri bırakır.
- **Alan adı**: uygulamanız birden fazla alan adında ziyaret edildiğinde görünür. Kimlik gibi bu filtre de en fazla son 90 günü kapsar.
- **Kimlik**: tüm ziyaretçiler, [oturum açmış kullanıcılar](#oturum-acmıs-kullanıcılar) veya anonim ziyaretçiler.
- **Ekibim**: [ekibiniz](#ekibiniz) varsayılan olarak hariçtir. Diğer ziyaretçilerle birlikte dahil edin veya yalnızca ekibinizi gösterin.
- **Öznitelikler**: uygulamanızın son 90 günde `identify()` ile gönderdiği her öznitelik için, en sık görülen 50 değeriyle bir bölüm. **Belirtilmemiş**, bu özniteliği olmayan oturum açmış kullanıcıları seçer. `age` ve `company_size`, bir alt ve bir üst sınır arasında filtrelenir.

Bir özniteliğin birden fazla değeri toplanır. Birden fazla öznitelik seçimi daraltır: `plan: pro` ve `region: Brittany`, her ikisine de uyan kullanıcıları bırakır.

Yalnızca dil seçildiğinde tüm dönemler kullanılabilir, ancak kullanıcı akışı en fazla son 90 günü kapsar. Kimliğe veya özniteliğe göre filtrelenen bir rapor, 91 gün saklanan ziyaretlerden hesaplanır:

- 90 günden uzun dönemler kullanılamaz.
- `/fr/pricing`, `/pricing` olarak sayılır ve art arda yeniden yüklenen bir sayfa bir kez sayılır, bu nedenle sayfa görüntülemeleri filtresiz duruma göre daha az olabilir.
- Sinyaller, onları sayan deneyleri göstermez.

### Huniler

Huni, ana sayfa, fiyatlandırma, kayıt, satın alma gibi sıralı bir adım listesidir. Tüm hunilerinizi bir ızgarada gösteren [Huniler bölümünü](https://studio.intlayer.org/analytics#funnels) açın. Yeni bir tane eklemek için **Oluştur** düğmesine tıklayın.

- Bir huniyi adına ya da adımlarındaki bir sayfaya veya hedefe göre arayın. Filtrelerde **Sinyaller** ve **Sayfalar**, seçilen öğeleri kullanan hunileri bırakır.
- Izgarayı düzenlemek için bir kartı tutamacından sürükleyin veya tutamaca odaklanıp ok tuşlarına basın. Sıralama tarayıcınızda saklanır.
- Ayrıntıları görmek için bir kartta **Genişlet** düğmesine tıklayın veya her huniyi tam genişlikte göstermek için listeye geçin.

Açık bir huni **Sonuçlar** ve **Düzenle** arasında geçiş yapar. Adını **Düzenle** bölümünde değiştirin. Adsız bir huni, `/pricing → signup` gibi ilk ve son adımının adını alır.

**Düzenle** görünümünde adımları oluşturun:

- Bir sayfayı veya hedefi eklemek için iki adımın arasına sürükleyin ya da sona eklemek için tıklayın.
- İkisinden herhangi birini kabul etmek için bir adımın üzerine bırakın. Bunu `/pricing` veya `/tarifs` gibi çevrilmiş yollar için kullanın.
- Sırasını değiştirmek için bir adımı sürükleyin ya da tutamacına odaklanıp yukarı ve aşağı ok tuşlarına basın.
- `/blog/*` gibi birden fazla sayfayı eşleştirmek için arama alanına `*` içeren bir yol yazın.

**Sonuçlar** huniyi çizer: ziyaretler kayboldukça huni daralır. Her adımın altında kaç ziyaretin kaybedildiğini, sonra nereye gittiklerini ve sonraki adıma kadar geçen medyan süreyi görürsünüz. Her locale'i, ülkeyi veya [oturum açmış kullanıcılarınızın](#oturum-acmıs-kullanıcılar) özniteliklerini sıralamak ve birinin diğerlerinin belirgin şekilde altında kaldığı adımları görmek için **Karşılaştır** bölümünü açın.

Ziyaretler nasıl sayılır:

- Bir ziyaret, bir tarayıcı sekmesidir. Ziyaretçiler iki adım arasında başka sayfalar açabilir.
- Locale önekleri yok sayılır: `/fr/pricing`, `/pricing` olarak sayılır.
- Aralıklar 7, 30 veya 90 gündür. Huniler yayınlanmadan önceki ziyaretler dahil değildir.

Proje üyeleri hunileri kaydedebilir. Reviewer'lar bir huni oluşturup inceleyebilir ama kaydedemez.

### Verileri silme

Proje yöneticileri toplanan verileri [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) bölümünde silebilir, örneğin bir test dönemindeki ziyaretleri kaldırmak için:

- **Kitle verilerini sil**: sayfa görüntülemeleri, ziyaretçiler, konumlar ve gezinme. Huniler yeniden sıfırdan başlar.
- **Sinyal verilerini sil**: `track()` ile gönderilen hedefler.
- **İçerik gösterim verilerini sil**: her içeriğin kaç kez gösterildiği.
- **Tüm deneylerin sonuçlarını sil**: A/B testlerinin katılımcıları ve dönüşümleri.
- **Tüm analiz verilerini sil**: yukarıdakilerin tümü.

Silme işlemi projenin tüm ortamlarını kapsar ve geri alınamaz. Kayıtlı hunileriniz, deneyleriniz ve içeriğiniz korunur, yeni ziyaretler de kaydedilmeye devam eder.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer Analytics localhost'ta neden veri göstermiyor?">

Event'ler yalnızca `auth.applicationURL` domain'inden, onun bir subdomain'inden veya [projenin başka bir domain'inden](#birden-fazla-alan-adındaki-siteler) geldiğinde kaydedilir. Intlayer; `localhost`'tan, başka bir domain'deki preview deployment'lardan gelen event'leri ve `Origin` header'ı olmayan istekleri yok sayar. Staging domain'i için bir environment oluşturun ve URL'sini `npx intlayer config push --env staging` ile gönderin. Herkese açık bir siteyi kontrol etmek için Studio'daki veya Intlayer tarayıcı eklentisindeki kurulum testini kullanın.

</Question>

<Question title="React veya Next.js uygulamamın ziyaretçilerinin hangi dilleri kullandığını nasıl görürüm?">

`@intlayer/analytics` paketini kurun, `auth.clientId` değerini ayarlayın ve `IntlayerProvider`'ınızı mounted tutun. Her sayfa görüntüleme; ilk yüklemede, route değişiminde ve dil değişiminde uygulamanızın sunduğu locale'i kaydeder. Intlayer Studio'da Analytics sayfasını açın, ardından kitlenizi dile göre sıralamak için **Locales** sekmesine girin. **Location** ayrı bir sekmedir, böylece sunulan dili ziyaretçinin ülkesiyle karşılaştırabilirsiniz.

</Question>

<Question title="Event kodu eklemeden kullanıcılara hangi çevirilerin gösterildiğini takip edebilir miyim?">

Evet. `useIntlayer` içeriği görüntülemek üzere çözdüğünde, interpreter dictionary key'i, key path'i ve locale ile birlikte bir `content_exposure` event'i gönderir. İçerik bir experiment'e aitse variant'ı da ekler. Her node, sayfa görüntüleme başına bir kez sayılır, bu yüzden re-render'lar sayıları şişirmez. `track()` çağrılarını yalnızca kayıt veya satın alma gibi hedefler için yazarsınız.

</Question>

</FAQ>

## Faydalı bağlantılar (Useful links)

- [Dinamik Sözlükler - Koleksiyonlar ve Varyantlar (Dynamic Dictionaries)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Intlayer Görsel Düzenleyici (Visual Editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Yapılandırma Referansı (Configuration Reference)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)
- [Kendi Başına Barındırma (Self-Hosting) Kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)
