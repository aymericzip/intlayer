---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "A/B Testi: feature flag'lerle içerik deneyleri"
description: "Intlayer ile içeriğinizde A/B testleri çalıştırın: intlayer.config.ts içinde bir deney tanımlayın ve React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit veya vanilla JS'te her kol için bir sözlük varyantı sunun, titreme veya hydration uyuşmazlığı olmadan."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Bir kuralın `experiment` alanı varsayılan olarak deneyinin anahtarını alır; sonuçlar her ziyaretçiyi bir kez sayar"
author: aymericzip
---

# Intlayer ile A/B Testi

Intlayer'da deney, bir [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/feature_flags.md) kuralıdır: flag ziyaretçilerinizi kollara ayırır ve her kol bir sözlüğün kendi varyantını sunabilir. Bileşenleriniz içeriklerini her zamanki gibi okumaya devam eder.

> A/B testleri preview aşamasındadır: API'leri hâlâ değişebilir.

## İçindekiler

<TOC />

## Nasıl çalışır

<AccordionGroup>
<Accordion header="Tarayıcıda, istek olmadan atanır">

Her ziyaretçi, `INTLAYER_VISITOR` cookie'sinde saklanan anonim bir id alır. Kol, bu id'den ve deneyin adından hesaplanır: sunucu çağrısı yoktur, deney başına veri saklanmaz ve her ziyarette aynı kol gelir. Analytics bu kimliği gösterimler ve hedeflerle birlikte gönderir, böylece her ziyaretçi bir kez sayılır. Backend yalnızca SHA-256 hash'ini saklar.

</Accordion>
<Accordion header="Tip güvenli ve çevrilmiş">

Kollar, tipli bir flag'in değerleridir; bu yüzden yanlış yazılan bir kol kodunuzda type check hatası verir ve konfigürasyon kontrolü `values` içinde olmayan bir kural değerini bildirir. Her kol, içeriğinizin geri kalanı gibi tüm locale'lere çevrilmiş bir sözlük varyantı olabilir.

</Accordion>
<Accordion header="Kullanılmadığında maliyetsiz">

Deneyi olmayan bir proje bu kodun hiçbirini bundle'a eklemez. Bir deney yaklaşık 2 KB gzip ekler.

</Accordion>
</AccordionGroup>

## Kurulum

<Steps>
<Step number={1} title="Deneyi tanımlayın">

Değerleri kollarınız olan bir string flag, ardından onun üzerinde bir deney tanımlayın. `dictionaries` ve `database`, varyantı flag'i takip eden sözlükleri ve tabloları listeler.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... diğer yapılandırma ayarları
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // flag'i takip eden sözlükler
      database: ["blog"], // flag'i takip eden veritabanı tabloları
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

İlk kol kontroldür. `weight` olmadan kollar ziyaretçileri eşit paylaşır.

Sonuçlar deneyin anahtarıyla kaydedilir (`cta-copy`). Başka bir ad kullanmak için kurala `experiment` ekleyin, örneğin aynı bölüşümü birkaç flag arasında paylaşmak için.

</Step>
<Step number={2} title="Her kol için bir varyant yazın">

Varsayılan giriş `"default"` kolunu sunar. Diğer her kol, değeriyle aynı adı taşıyan varyantı okur.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      tr: "Ücretsiz denemenizi başlatın",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      tr: "Sadece 3 yer kaldı, hemen başlayın",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

Varyantların nasıl tanımlandığını görmek için [Varyantlar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md) sayfasına bakın.

`database` içinde listelenen tablolar da aynı şekilde çalışır: `db.<table>.get()` ve `list()`, kolla aynı adı taşıyan kayıt varyantını, `"default"` için ise temel kaydı döndürür. Çağrıya verilen bir `variant` her zaman önceliklidir.

</Step>
<Step number={3} title="İçeriği okuyun">

Bileşenlerinizde hiçbir şey değişmez: her ziyaretçi kendi kolunun varyantını alır.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

Aynısı Next.js, Solid, Preact, Angular, Lit ve vanilla JS dahil tüm framework paketleri için geçerlidir.

</Step>
</Steps>

## İçerik yerine kodu test etme

Kollar metin yerine davranışı değiştiriyorsa `dictionaries` alanını çıkarın ve flag'i okuyun:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

Her framework için [Flag'leri okuma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/feature_flags.md#flag'leri-okuma) bölümüne bakın.

## Kimin katılacağını seçme

| Alan         | Etki                                                                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `allocation` | Katılan ziyaretçilerin yüzdesi (varsayılan 100). Diğerleri ortamın değerini alır.                                             |
| `arms`       | Karşılaştırılacak değerler, her biri isteğe bağlı bir `weight` ile. `[{ weight: 1 }, { weight: 3 }]` trafiği %25 / %75 böler. |
| `when`       | Deneyi belirli `locales`, `countries`, `urlPatterns` veya `devices` ile sınırlar.                                             |

Bu alanlar, deneyin `rules` listesindeki `experiment` türünde bir kurala aittir:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // Fransa'daki mobil ziyaretçilerin %20'si
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

Kurallar sırayla uygulanır: öne yerleştirilen bir `target` veya `rollout` kuralı kendi ziyaretçilerini testin dışına alır. Tüm kurallar için [Hedefleme ve deneyler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/feature_flags.md#hedefleme-ve-deneyler) bölümüne bakın.

## Her kolu kontrol etme

Bir kolu URL ile zorlayın. Ziyaretin sonuna kadar zorlanmış kalır:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

Birden fazla flag virgülle ayrılır: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

[Intlayer tarayıcı uzantısı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/chrome_extension.md#a/b-testleri) deneylerinizin kollarını listeler ve tek tıklamayla birini zorlar.

## Sonuçları ölçme

[Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md) ile her sayfa görüntülemesi ziyaretçiye sunulan kolu kaydeder. Ziyaretçinin hedefe ulaştığı yerde `track()` çağırın:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

Sonuçlar sayfa görüntülemelerini değil ziyaretçileri sayar: beş sayfa gören ya da iki kez tıklayan bir ziyaretçi bir kez sayılır. Bir hedef, ziyaretçinin ona ulaşmadan önce girdiği her deney için, hangi sayfada olursa olsun sayılır. Zorlanan kollar ve deney dışındaki ziyaretçiler hariç tutulur. Sonuçlar dashboard'daki deney sayfasında görünür.

<StudioView page="experiments" />

Başka bir analitik aracı kullanmak için kolu `getFlagDecision` ile okuyun ve event'lerinizle birlikte gönderin:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

Deney dışındaki bir ziyaretçide `experiment` alanı yoktur, zorlanan bir kolda ise `isForced: true` bulunur: ikisini de sonuçlarınızın dışında bırakın.

## Çalışan bir deneyi değiştirme

Deney adını, kollarını ve ağırlıklarını koruduğu sürece ziyaretçi kolunu korur.

- **`allocation` değerini artırmak** deneydeki mevcut ziyaretçileri korur ve yenilerini ekler.
- **Ağırlıkları değiştirmek** bazı ziyaretçileri başka bir kola taşır.
- **`experiment` adını değiştirmek** tüm kolları yeniden dağıtır: bunu yalnızca sıfırdan başlamak için yapın.
- **Aynı `experiment` adına** ve aynı kollara sahip iki flag, ziyaretçiyi ikisinde de aynı kola yerleştirir. Bunu birden fazla flag'i kapsayan bir değişikliği test etmek için kullanın.

`intlayer.config.ts` içinde tanımlanan deneyler rebuild ile değişir. Dashboard'dan başlatılan deneyler uygulamanıza [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) ile rebuild olmadan ulaşır ve erişim anahtarı olan bir sonraki `intlayer build` onları içerir.

Saymaya sıfırdan başlamak için bir proje yöneticisi **Kurulum** sekmesinin altındaki **Verileri sil** düğmesine tıklayabilir. Bu işlem, deney anahtarının kullanıldığı tüm ortamlardaki katılımcıları ve dönüşümleri siler ve geri alınamaz.

## Bir deneyi sonlandırma

1. Flag'in `default` değerini kazanan değere ayarlayın (Studio'da veya `flags.json` içinde ayarlanan bir değer bunu geçersiz kılar: orada da güncelleyin). Test dışındaki tüm ziyaretçiler bunu alır.
2. Deneyi `experiments` içinden kaldırın. Artık tüm ziyaretçiler kazananı alır.
3. Deploy ettikten sonra kazanan içeriği sözlüğün varsayılan girişine taşıyın, diğer varyantları silin, ardından flag'i kaldırın.

## Sunucu taraflı render

Sunucu ziyaretçiyi henüz tanımaz. Ortamın değerini render eder, tarayıcı aynı çıktıyla hydrate olur ve ziyaretçinin kolu hydration'ın hemen ardından uygulanır. Tek sayfalı bir uygulama doğru kolu ilk render'dan itibaren gösterir.

Ziyaretçinin kolunu sunucuda okumak için (`getFlag`, server components) isteği kimin gönderdiğini Intlayer'a bildirin. Client components, hydration'a kadar yine ortamın değerini render eder. Bkz. [Sunucu taraflı render](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/feature_flags.md#sunucu-taraflı-render).

## FAQ

<FAQ>

<Question title="Ziyaretçi kendi kolundan önce kontrolü görür mü?">

Tek sayfalı bir uygulamada hayır: kol ilk render'dan önce bilinir. Sunucu taraflı render'da client components hydration'a kadar ortamın değerini render eder. Ziyaretçiyi `setFlagContextResolver` ile belirttiğinizde sunucu tarafındaki okumalar ziyaretçinin kolunu alır.

</Question>
<Question title="Cookie'ler silindiğinde ne olur?">

Ziyaretçi yeni bir id alır, dolayısıyla başka bir kola düşebilir. Aynısı farklı tarayıcılar ve cihazlar için de geçerlidir.

</Question>
<Question title="Aynı anda birden fazla deney çalıştırabilir miyim?">

Evet. Her deney ziyaretçileri bağımsız olarak böler, bu yüzden bir deneydeki kol başka bir deneydeki kol hakkında hiçbir şey söylemez.

</Question>
<Question title="Studio'ten bir deneyi başlatabilir veya durdurabilir miyim?">

Evet, dashboard'daki **A/B testleri** sayfasından. Uygulamanız değişikliği [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) (`intlayer live`) ile, rebuild olmadan alır. Dashboard'daki bir deney, `intlayer.config.ts` kurallarından önce uygulanır. `intlayer live` olmadan, erişim anahtarı olan bir sonraki `intlayer build` değişikliği uygular.

</Question>
<Question title="Hedef, tıklama yerine bir sayfa olabilir mi?">

Evet. Dashboard'da **page** türünde bir hedef seçin ve `/thank-you` veya `/checkout/*` gibi yolunu verin. Eşleşen bir sayfanın her görüntülenmesi, `track()` çağrısı olmadan ziyaretçinin kolu için sayılır.

</Question>
<Question title="Bir hedefi nasıl ölçerim?">

`useTracker()` içinden `track("goal")` çağırın. Intlayer bunu ziyaretçinin katıldığı, çalışan her deneyin kolu için sayar. Bkz. [Hedefleri takip etme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md#hedefleri-takip-etme).

</Question>

</FAQ>
