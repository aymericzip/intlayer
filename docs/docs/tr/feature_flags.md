---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flag'ler: Studio'ten rebuild olmadan değiştirdiğiniz tipli flag'ler"
description: "intlayer.config.ts içinde boolean ve tipli string feature flag'leri tanımlayın, React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit veya vanilla JS'te useFlag ile okuyun ve Intlayer Studio'ten rebuild olmadan değiştirin."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - A/B Testing
  - Progressive Rollout
  - Live Content
  - Studio
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Bir kuralın `experiment` alanı varsayılan olarak deneyinin anahtarını alır; `intlayer build` erişim anahtarıyla CMS değerlerini ve kurallarını içerir"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`experiments` eklendi: bir flag üzerinde hedefleme kuralları, kademeli rollout'lar ve A/B testleri, ayrıca varyantı onu takip eden sözlükler ve tablolar"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Next.js, Vue, Svelte, Solid, Preact, Angular, Lit ve vanilla JS için useFlag eklendi; değerler bir JS modülüne yazılır; flags.json yalnızca sizin belirlediğiniz değerleri içerir"
  - version: 10.0.0
    date: 2026-12-16
    changes: "İlk geçmiş"
author: aymericzip
---

# Intlayer Feature Flag'leri

Feature flag'ler, kodunuzu değiştirmeden bir özelliği açıp kapatmanızı veya bir varyant seçmenizi sağlar. Her flag'i `intlayer.config.ts` içinde tanımlar, `useFlag` ile okur ve [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) üzerinden değiştirirsiniz. Çalışan uygulamalar yeni değeri [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) aracılığıyla birkaç saniye içinde alır.

> Feature flag'ler önizleme aşamasındadır: API'leri hâlâ değişebilir.

## İçindekiler

<TOC />

## Neden Intlayer feature flag'lerini kullanmalı?

<AccordionGroup>
<Accordion header="Yapılandırmanızdan tiplenir">

Boolean bir flag `boolean` döndürür. String bir flag tanımlı değerlerinin birleşimini (union) döndürür, bu yüzden `useFlag("pricing-layout")` `"grid" | "list"` olarak tiplenir. Yanlış yazılmış bir anahtar veya değer derleme sırasında hata verir.

</Accordion>
<Accordion header="Rebuild olmadan değiştirilir">

Studio'te bir değeri değiştirin; `intlayer live` ile çalışan her uygulama bunu birkaç saniye içinde uygular. Bir özelliği kademeli açmak veya production'daki bozuk bir özelliği kapatmak için kullanın.

</Accordion>
<Accordion header="Studio olmadan da çalışır">

Değerler projenizdeki bir JSON dosyasında durur. Erişim anahtarı olmadan bu dosyayı düzenleyin, uygulamanız onu okur. Studio yalnızca uzaktan düzenleme ve canlı güncellemeler ekler.

</Accordion>
</AccordionGroup>

## Kurulum

<Steps>
<Step number={1} title="Flag'lerinizi tanımlayın">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

Dev sunucunuzu yeniden başlatın veya `npx intlayer build` çalıştırın. Intlayer flag tiplerini üretir ve bir değeri yerel olarak geçersiz kılabileceğiniz boş bir `.intlayer/flag/flags.json` oluşturur.

</Step>
<Step number={2} title="Bir flag okuyun">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

`useFlag`'i bir injection context içinde çağırın: bir alan başlatıcısı veya constructor.

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

Bir island içinde, kendi framework'ünün `useFlag`'ini kullanın.

  </Tab>
</Tabs>

`useFlag` kullanan bileşenler, değer değiştiğinde yeniden render edilir.

</Step>
<Step number={3} title="Flag'leri Studio'e gönderin">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) içinde bir erişim anahtarı oluşturun (yeni anahtarlar varsayılan olarak flag okuyup yazabilir), `.env` dosyanıza ekleyin, ardından yapılandırmayı gönderin:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

Flag'ler, Studio'in **Feature flags** sayfasında varsayılan değerleriyle görünür. Her Studio ortamının kendi değerleri vardır.

</Step>
<Step number={4} title="Değişiklikleri canlı uygulayın">

Live Content'i etkinleştirin, ardından uygulamanızı `intlayer live` ile birlikte başlatın:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Studio'te bir flag'i değiştirin: sayfa yeniden yüklenmeden güncellenir.

`intlayer live 3000:4143` uygulamanızı `3000` portunda, live rotalarını `/_intlayer` altında sunar. Next.js ve diğer sunucular için [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) sayfasına bakın.

</Step>
</Steps>

## Flag'leri tanımlama

`flags` içindeki her anahtar bir flag'dir. Anahtarlar harf, rakam, `.`, `_` ve `-` kullanır, en fazla 100 karakter.

| Alan          | Tip                     | Açıklama                                                                                         |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------------------ |
| `type`        | `"boolean" \| "string"` | Zorunlu.                                                                                         |
| `values`      | `string[]`              | `string` flag için zorunlu: alabileceği değerler, en az bir tane, tekrar yok.                    |
| `default`     | `boolean \| string`     | Biri değiştirene kadar kullanılan değer. Varsayılan `false` veya `values` içindeki ilk değerdir. |
| `description` | `string`                | Studio'te gösterilir.                                                                            |

String bir flag yalnızca tanımlı değerlerini kabul eder: serbest metin desteklenmez, bu yüzden kodunuzun ele aldığı her değer önceden bilinir.

## Flag'leri okuma

Bir bileşenin dışında (server component'ler, loader'lar, middleware, API rotaları, Astro sayfaları, Node script'leri) geçerli değeri `getFlag` ile okuyun:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

Her framework paketi `getFlag`, `getFlags` ve `subscribeFlags`'i yeniden export eder. `subscribeFlags` her değişiklikte sizi geri çağırır.

## Hedefleme ve deneyler

Varsayılan olarak her ziyaretçi ortamın değerini alır. `experiments`, bazı ziyaretçilere başka bir değer sunar ve flag'i takip eden içeriği seçebilir. Bir flag yalnızca değerlerini tanımlar: geri kalan her şey deneylerinde bulunur.

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // Fransızca konuşan tüm ziyaretçiler
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // Ardından mobil ziyaretçilerin %10'u
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // ziyaretçilerin %20'si katılır
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| Alan           | Açıklama                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------- |
| `flag`         | Zorunlu. Deneyin sunduğu flag'in anahtarı.                                                  |
| `rules`        | Hangi ziyaretçinin hangi değeri alacağını belirleyen kurallar.                              |
| `dictionaries` | Varyantı flag'i takip eden sözlükler. Bkz. [İçerik seçen flag'ler](#icerik-secen-flag'ler). |
| `database`     | Varyantı flag'i takip eden veritabanı tabloları.                                            |
| `description`  | Deneyin amacı.                                                                              |

Intlayer kuralları sırayla okur: bir flag'in ilk deneyinin kuralları sonrakinden önce gelir. Uygulanan ilk kural karar verir ve hiçbir kuralın uygulanmadığı ziyaretçi ortamın değerini alır.

| Kural        | Kime uygulanır                                                                                                                                        |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `target`     | `when` ile eşleşen tüm ziyaretçiler.                                                                                                                  |
| `rollout`    | `when` ile eşleşen ziyaretçilerin % `percentage` kadarı. Yüzdeyi artırmak, zaten dahil olan ziyaretçileri korur.                                      |
| `experiment` | `when` ile eşleşen ziyaretçilerin % `allocation` kadarı (varsayılan olarak tümü), `weight` değerine göre `arms` arasında bölünür. İlk kol kontroldür. |

`when` bir kuralı belirli bir kitleyle sınırlar. Ayarladığınız her alan eşleşmelidir:

| Alan          | Neyle eşleşir                                                 |
| ------------- | ------------------------------------------------------------- |
| `locales`     | Ziyaretçinin locale'i. `"fr"`, `"fr-CA"` ile de eşleşir.      |
| `countries`   | Sunucunuz sağladığında ziyaretçinin ülkesi (ISO kodu).        |
| `urlPatterns` | Sayfanın pathname'i. `*` her karakterle eşleşir: `"/blog/*"`. |
| `devices`     | `"mobile"`, `"tablet"` veya `"desktop"`.                      |

Ziyaretçi her ziyarette aynı değeri alır. Intlayer, `INTLAYER_VISITOR` cookie'sinde anonim bir id saklar ve değeri ondan türetir: istek yoktur ve flag başına veri saklanmaz. Rollout'lar ve deneyler bu id'ye ihtiyaç duyar, bu yüzden ziyaretçisiz bir okuma (build, script) yalnızca `target` kurallarını uygular.

Bir değeri kontrol etmek için onu URL ile zorlayın. Ziyaretin sonuna kadar zorlanmış kalır:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag` ve `getFlag`, ziyaretçiye sunulan değeri döndürür. `getFlagDecision` ayrıca onu hangi kuralın veya deneyin seçtiğini söyler:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

Tanımdan sonuçlara kadar adım adım bir A/B testi için [A/B Testi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/ab_testing.md) sayfasına bakın.

> Studio'te tanımlanan kurallar `intlayer.config.ts` kurallarından önce uygulanır. Uygulamanıza `intlayer live` ile ya da erişim anahtarı olan bir sonraki `intlayer build` ile ulaşırlar.

## İçerik seçen flag'ler

Bir deney, bir sözlüğün kendi flag'ini takip etmesini sağlayabilir. Bileşenleriniz sözlüğü her zamanki gibi okur: flag'i hiç okumazlar.

```ts fileName="intlayer.config.ts"
flags: {
  "cta-copy": { type: "string", values: ["default", "urgent"], default: "default" },
},
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      {
        kind: "experiment",
        arms: [{ value: "default" }, { value: "urgent" }],
      },
    ],
  },
},
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      tr: "Sadece 3 yer kaldı",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // ziyaretçinin kolunun varyantı
```

- String flag, değeriyle aynı adı taşıyan varyantı sunar. `"default"` varsayılan girişi sunar, bu yüzden içerik seçen bir flag `values` içinde `"default"` değerini tanımlamalıdır.
- Boolean flag, `true` olduğunda flag ile aynı adı taşıyan varyantı, `false` olduğunda varsayılan girişi sunar.
- Sözlüğün tanımlamadığı bir varyant için önce provider'ın varyantı, sonra varsayılan giriş kullanılır.
- Çağrıya verilen bir varyant (`useIntlayer("cta", { variant: "urgent" })`) her zaman önceliklidir.
- Bir sözlük yalnızca tek bir flag'i takip edebilir.
- `intlayer build`, bir sözlükte flag'inin bir değerine ait varyant eksik olduğunda uyarır: bu değeri alan ziyaretçiler varsayılan girdiyi görürdü.

### Sunucu taraflı render

Sunucu ziyaretçiyi henüz tanımaz: id'si olmayan bir ziyaretçinin aldığı değeri render eder ve tarayıcı aynı çıktıyla hydrate olur. Ziyaretçinin değeri hydration'ın hemen ardından uygulanır. Tek sayfalı bir uygulama bunu ilk render'dan itibaren gösterir.

Ziyaretçinin değerini sunucuda render etmek için isteği yapan ziyaretçinin kim olduğunu Intlayer'a bildirin:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

Uygulamanız bu özelliklerin bedelini yalnızca onları kullandığında öder: `experiments` içermeyen bir proje bu kodun hiçbirini bundle'a eklemez.

## Değerler nereden gelir

Intlayer geçerli ilk değeri şu sırayla seçer:

1. `intlayer live` bir erişim anahtarıyla çalışırken ya da `intlayer build` bir erişim anahtarıyla aldığında ortamın Studio değeri.
2. Elle düzenleyebileceğiniz `.intlayer/flag/flags.json`.
3. Tanımdaki `default`.

`flags.json` yalnızca sizin belirlediğiniz değerleri içerir. Intlayer ona asla değer yazmaz, bu yüzden `intlayer.config.ts` içinde değiştirilen bir `default`, dosyanın belirlemediği her flag için geçerlidir. Varsayılana dönmek için dosyadan bir anahtarı silin:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

Erişim anahtarı olmadan `intlayer build` yalnızca dosyayı ve varsayılan değerleri okur. Anahtar varsa CMS'te tanımlanan değerleri ve kuralları da alır ve bunları build'e yazar, asla `flags.json`'a yazmaz. Tanımına uymayan bir değer (JSON'da yazım hatası, kaldırılmış bir string değeri) terminalde bir uyarıyla yok sayılır ve varsayılan değer uygulanır. Dosyanın kendisi yazdığınız gibi kalır.

Ekibiniz aynı yerel değerleri paylaşacaksa `flags.json`'ı commit edin, her geliştirici kendi değerlerini tutsun istiyorsanız yok sayın. `npx intlayer build --clean` onu korur.

## Production'da

Build sırasında Intlayer değerleri, uygulamanızla birlikte bundle'lanan düz bir JavaScript modülü olan `.intlayer/main/flags.mjs` içine yazar. `flags.json` asla import edilmez ve deploy edilen uygulamanın `.intlayer` klasörüne ihtiyacı yoktur.

> Uygulamanız build edilene kadar `.intlayer`'ı olduğu gibi bırakın: bundler flag'leri onun üzerinden çözer. `intlayer build` ile uygulamanızın build'i arasında onu silmeyin veya build bağlamından (`.dockerignore`, CI cache) çıkarmayın.

Bundle'lanmış bir uygulama kendi build'inin değerlerini korur. Flag'leri rebuild olmadan değiştirmek için uygulamayı `intlayer live` ve etkin Live Content ile çalıştırın ([4. adım](#kurulum)):

- **Tarayıcılar** `intlayer live`'ı dinler ve açık sayfaları günceller.
- **Sunucunuz** (sunucu render'ı, API rotaları) değerleri arka planda, saniyede en fazla bir kez yeniler.
- **Düz bir Node sunucusu** (bundler yok) `.intlayer/main` içinde üretilen değerleri okur: bu klasörü onunla birlikte deploy edin.

Proxy modunda (`intlayer live 3000:4143`) uygulamanız ve Live Content tek bir portu paylaşır: alt domain veya ek rota gerekmez. Bkz. [Live Content'i deploy etme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md#live-content'i-deploy-etme).

## Flag'leri Studio'ten değiştirme

Studio'in **Feature flags** sayfası, seçili ortamın flag'lerini listeler. Ortamı üst çubuktan değiştirin.

- Bir anahtar boolean flag'i, bir liste string flag'i değiştirir.
- Production'daki bir değişiklik önce onay ister.
- **Varsayılana sıfırla**, bir değer varsayılanından farklı olduğunda görünür.
- `intlayer.config.ts` içinden kaldırılan bir flag **Artık tanımlı değil** bölümüne taşınır. Uygulamanız onu yok sayar. Hiçbir branch artık kullanmadığında silin.

Proje yöneticileri ve üyeleri flag'leri değiştirebilir. Reviewer'lar yalnızca görebilir.

## FAQ

<FAQ>

<Question title="Intlayer Studio'e ihtiyacım var mı?">

Hayır. Erişim anahtarı olmadan `.intlayer/flag/flags.json` dosyasını düzenleyin, uygulamanız onu okur. Live Content etkinken ve `npx intlayer live` çalışırken dosyayı düzenlemek açık sayfaları da günceller.

</Question>
<Question title="Bir kullanıcıyı, bir locale'i veya ziyaretçilerin bir yüzdesini hedefleyebilir miyim?">

Evet, `experiments` ile: bir locale, ülke, URL, cihaz, ziyaretçi yüzdesi veya A/B testi. Bkz. [Hedefleme ve deneyler](#hedefleme-ve-deneyler). Studio'ten de bir A/B testi başlatabilirsiniz: bkz. [A/B Testi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/ab_testing.md).

</Question>
<Question title="Bir flag değişikliği zaten deploy edilmiş bir uygulamaya uygulanır mı?">

Evet, uygulama `intlayer live` ile çalışıyorsa ve Live Content etkinse: açık sayfalar ve sunucu render'ı değişikliği takip eder. Onsuz başlatılan bir uygulama, sonraki build'e kadar build'inin değerlerini korur. Bkz. [Production'da](#production'da).

</Question>
<Question title="Flag'ler bundle'ımı ağırlaştırır mı?">

Pek sayılmaz. Değerler, üretilen bir modüle yazılmış küçük bir nesnedir. Live bağlantı yalnızca bir bileşen bir flag okuduğunda ve Live Content etkin olduğunda açılır.

</Question>
<Question title="Sunucu tarafı render'da ne olur?">

Bileşenler hydration uyuşmazlığı olmadan render edilir. Next.js'te sunucu live değerleri render eder ve HTML ile birlikte gönderir. Diğer framework'lerde bileşenler sunucuda ve hydrate olurken build'in değerlerini render eder, sonra live değerleri gösterir. Bileşenlerin dışındaki `getFlag` her zaman live değeri döndürür.

</Question>

</FAQ>
