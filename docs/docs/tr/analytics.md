---
createdAt: 2026-07-08
updatedAt: 2026-12-19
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
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()`, `useConversion()` ve `useExperiment()` yerine gelir: deneyler flag'lerden gelir, hedefler otomatik olarak atfedilir"
  - version: 10.0.0
    date: 2026-12-13
    changes: "Analytics dışa aktarımları `/analytics` giriş noktasına taşındı (ör. `react-intlayer/analytics`) ve paket kökünden kaldırıldı"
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

Olaylar bellekte toplanır ve **yaklaşık her 20 saniyede bir tek bir toplu istek (batch request)** olarak gönderilir, asla her tuş vuruşunda veya oluşturmada (render) değil, bu nedenle analitik, ilk oluşturma süresini asla etkilemez veya her etkileşim başına bir istek eklemez.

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

İstemci **gzip ile yaklaşık 3,5 KB** ağırlığındadır, kendi bundle'ınızdan lazy olarak yüklenir ve **yaklaşık 20 saniyede bir tek bir toplu istek** gönderir. Google Analytics `gtag.js` dosyasını üçüncü taraf bir alan adından yükler: sıkıştırılmış hâlde yaklaşık 150 KB, parse edilecek 450 KB JavaScript (Aralık 2026 ölçümü).

</Accordion>
<Accordion header="Hepsi bir arada platform">

İçerik, çeviriler, varyantlar, A/B testleri, dönüşümler ve analytics **tek bir dashboard'da ve tek bir API'de** toplanır. Google Analytics, Google Optimize'ın Eylül 2023'te kapatılmasından beri A/B testi sunmuyor; bu yüzden ikinci bir araca ve ikisini bağlayan koda ihtiyaç duyarsınız.

</Accordion>
<Accordion header="Çok dilli uygulamalar için tasarlandı">

Intlayer **uygulamanızın gerçekten sunduğu locale'i** kaydeder; Google Analytics'teki Dil boyutu ise tarayıcı ayarını yansıtır. Locale ve ülke ayrı raporlardır, çünkü Fransızca konuşanların hepsi Fransa'da yaşamaz. Her gösterim sözlük anahtarını, locale'i ve görüntülenen varyantı belirtir; böylece hangi çevirinin iyi performans gösterdiğini görürsünüz.

</Accordion>
<Accordion header="Gizlilik">

**Cookie yok**; Google Analytics ise iki yıl geçerli `_ga` cookie'leri yerleştirir. Oturum kimliği her sekmeye özeldir ve döner (rotating); backend yalnızca SHA-256 hash'ini saklar, IP adresini asla saklamaz ve ziyaretçileri yalnızca ülke düzeyinde konumlandırır. Google ile hiçbir şey paylaşılmaz ve verileri kendi altyapınızda tutmak için backend'i [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md) edebilirsiniz. Flag rollout'ları ve deneyler, her ziyaretçiyi aynı kolda tutan tek bir anonim cookie ekler: `INTLAYER_VISITOR`.

</Accordion>
<Accordion header="Tak ve çalıştır">

Script etiketi yok, tag manager yok, olay kodu yok. `@intlayer/analytics` paketini kurun: zaten kullandığınız Intlayer provider'ı, mevcut `editor` yapılandırmanızla sayfa görüntülemelerini, locale değişikliklerini ve içerik gösterimlerini kaydeder.

</Accordion>
<Accordion header="Uzun vadeli geçmiş">

Sayfa görüntülemeleri, içerik gösterimleri ve dönüşümlerin günlük toplamları **hiçbir zaman silinmez**; böylece yıldan yıla karşılaştırma yapabilirsiniz. Aktif kullanıcılar son 400 günü kapsar. Standart Google Analytics 4 mülklerinde, keşiflerde kullanılan etkinlik düzeyindeki veriler en fazla 14 ay saklanır.

</Accordion>
<Accordion header="Yapay zekâ ajanları">

Bir erişim anahtarıyla [Intlayer MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md) yapay zekâ ajanınıza hem analytics verilerini hem de sözlükleri sunar. Ajan, geride kalan locale'i bulabilir, çevirisini veya call to action metnini yeniden yazabilir ve ardından A/B testinin sonuçlarını okuyabilir.

</Accordion>
</AccordionGroup>

## Kurulum

`@intlayer/analytics`, her framework paketinin (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …) **isteğe bağlı bağımlılığıdır**; bu nedenle çoğu projede zaten bulunur. Kurulumunuz isteğe bağlı bağımlılıkları atlıyorsa (`npm install --no-optional`, …) paketi açıkça kurun:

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

Analitiği açmak için paketi kurmanız yeterlidir: `analytics.enabled` varsayılan olarak `true`'dur ve paket projenizde bulunamadığında `@intlayer/config` bunu `false` olarak çözümler. Kurmazsanız, her entegrasyon noktası etkisiz bir işlem (no-op) olarak çözülür, aşağıdaki [Kurulmadığında sıfır maliyet](#kurulmadiginda-sifir-maliyet) bölümüne bakın.

## Yapılandırma

Analitiğin başlaması için yapılandırma gerekmez: **varsayılan olarak etkindir** ve uç nokta ile proje anahtarı için **mevcut `editor` yapılandırma bloğunu yeniden kullanır**.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: "your-client-id", // Analytics proje anahtarı olarak da kullanılır
    clientSecret: "your-client-secret",
  },
  cms: {
    backendURL: "https://back.intlayer.org", // Analytics veri alma uç noktası (ingestion endpoint) olarak da kullanılır
  },
};

export default config;
```

- `cms.backendURL`: analitik olaylarının gönderildiği temel URL (`POST {backendURL}/api/analytics/events`).
- `auth.clientId`: yutulan her olaya atfedilen genel proje anahtarı. Aynı zamanda bir **etkinleştirme anahtarı (enable switch)** işlevi görür: `clientId` yapılandırılana kadar analizler tamamen devre dışı bırakılır (ve ölü kod olarak atılır (tree-shaken), aşağıya bakın).

Intlayer'ı kendi başınıza barındırıyorsanız (self-host), analiz otomatik olarak `cms.backendURL`'yi paylaştığı için kendi örneğinize (instance) işaret eder.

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

`@intlayer/analytics` paketini kaldırmak `enabled: false` ile aynı etkiye sahiptir. Alanların tam listesi için [yapılandırma referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md#analytics-configuration) bakın.

- [Yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md#analytics-configuration)

## Kullanım

### Otomatik sağlayıcı (provider) düzeyinde izleme

Kod değişikliği gerekmez. `@intlayer/analytics` kurulduktan ve `auth.clientId` yapılandırıldıktan sonra `IntlayerProvider` otomatik olarak:

- mount edildiğinde (bağlandığında) analiz istemcisini başlatır,
- ilk yüklemede bir `page_view` kaydeder,
- her yerel ayar değişikliğinde bir `page_view` kaydeder,
- ~20s boşaltma (flush) döngüsünü başlatır ve unmount / sekme kapatıldığında (tab close) kalan tüm olayları boşaltır (`navigator.sendBeacon` aracılığıyla, `fetch(..., { keepalive: true })` işlevine geri dönerek (fallback)).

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
      import type { Snippet } from "svelte";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      $effect(() => {
        setupIntlayer(data.locale);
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

`useIntlayer` görüntüleme için bir içerik parçasını her çözümlediğinde, yorumlayıcı (interpreter) o tam `dictionaryKey` + anahtar yolu (key path) + yerel ayar (locale) için bir `content_exposure` olayı bildirir, yine, hiçbir kod değişikliği gerekmez. Aynı düğümün bir boşaltma penceresi (flush window) içindeki tekrarlanan gösterimleri bir `count` (sayım) ile tek bir olayda birleştirilir (coalesced), bu nedenle 50 kez yeniden oluşturulan (re-render) bir liste 50 olay göndermez.

### Hedefleri takip etme

Ziyaretçinin bir hedefe ulaştığı yerde `track()` çağırın: bir kayıt, bir call to action tıklaması, bir satın alma. `useTracker()` her framework paketinden aynı imzayla export edilir:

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

## Gizlilik ve Performans

- **Tasarım gereği anonim**: Oturumlar dönen (rotating) bir id ile tanımlanır; arka uç (backend) yalnızca o kimliğin bir **SHA-256 karmasını (hash)** saklar, asla ham id'yi ve asla bir IP adresini saklamaz.
- **Deneyler**: `INTLAYER_VISITOR` kimliği yalnızca deney gösterimleri ve hedefleriyle gönderilir, böylece her ziyaretçi bir kez sayılır.
- **Konum kabadır (coarse)**: Yalnızca CDN coğrafi konum başlıklarından (geolocation headers) (`cf-ipcountry`, `x-vercel-ip-country`, ...) elde edilen bir ülke kodu, hiçbir IP okunmaz veya saklanmaz.
- **URL'ler arama parametrelerini varsayılan olarak hariç tutar**, bu nedenle sorgu dizeleri (query strings) asla yakalanmaz.
- **Örnekleme (Sampling)**: `sampleRate`, trafiği yüksek uygulamalarda içerik gösterimi olaylarının yalnızca bir kısmını saklamanıza olanak tanır.
- **Toplu İşleme (Batched)**: Yaklaşık her 20 saniyede bir istek (`flushInterval`) veya arabellek (buffer) dolarsa daha erken (`maxBufferSize`), hiçbir zaman olay başına bir istek değil.

### Kurulmadığında sıfır maliyet (Zero-cost when not installed)

`@intlayer/analytics` kurulu değilse, `analytics.enabled: false` ise ya da `auth.clientId` yoksa entegrasyon build sırasında bundle'dan çıkarılır: ek kod, istek veya hata olmaz.

Intlayer görsel editöründeki oturumlar asla sayılmaz.

## Gösterge Paneli (Dashboard): Analytics sayfası

Projeniz olayları topladıktan sonra, [Intlayer gösterge paneli (dashboard)](https://app.intlayer.org/analytics) içindeki **Analytics** sayfası (bir proje seçildikten sonra kenar çubuğunda (sidebar) görünür) şunları gösterir:

- **Aktif kullanıcılar**: seçilen hareketli penceredeki (7 / 30 / 90 gün) benzersiz (distinct) ziyaretçiler.
- **Bugünkü kullanıcılar** ve **son 7 gündeki kullanıcılar**.
- Seçili pencere boyunca **Sayfa görüntülemeleri (Page views)**.
- Günlük tekil ziyaretçilerin bir **gelişim grafiği (evolution graph)**.
- Hedef kitlenizi yerel ayar ve ülkeye göre sıralayan **Yerel Ayarlar (Locales)** ve **Konum (Location)** döküm sekmeleri.
- **Sinyaller**: `track()` ile gönderilen her hedef, gün bazında, ve onu sayan deneyler.

## Faydalı bağlantılar (Useful links)

- [Dinamik Sözlükler - Koleksiyonlar ve Varyantlar (Dynamic Dictionaries)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md)
- [Intlayer CMS - CMS SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_CMS.md)
- [Intlayer Görsel Düzenleyici (Visual Editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Yapılandırma Referansı (Configuration Reference)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)
- [Kendi Başına Barındırma (Self-Hosting) Kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)
