---
createdAt: 2025-06-18
updatedAt: 2026-12-23
priority: 9
title: "Nuxt i18n - Uygulamanızı çevirmek için eksiksiz kılavuz"
description: "Nuxt'ta Intlayer kurulumu: bileşen başına tipli içerik, locale yönlendirme ve algılama, yerelleştirilmiş SEO meta etiketleri ve çok dilli sitemap."
keywords:
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - environment
  - nuxt-and-vue
applicationTemplate: https://github.com/aymericzip/intlayer-nuxt-4-template
applicationShowcase: https://nuxt-4.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=nhUcUAVQ6eQ
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir` ve `compiler.output` yerine içerik kurallarını kullanın"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Yerelleştirilmiş linkler ve navigasyon için `localize` kullanımı"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API kullanımını doğrudan özellik erişimine güncelle"
  - version: 7.3.11
    date: 2025-12-07
    changes: "LocaleSwitcher, SEO, metadata güncellendi"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Intlayer kullanarak Nuxt ve Vue web sitenizi çevirin

## İçindekiler

<TOC/>

## Neden alternatifler yerine Intlayer?

Intlayer'ın `@nuxtjs/i18n` ve `i18next`'ten farkı:

<AccordionGroup>
<Accordion header="Tam Nuxt kapsamı">

Intlayer, çok dilli bir Nuxt uygulamasının büyümesi için gerekenleri sağlar: **çok dilli yönlendirme**, **dil algılama middleware'i** ve **sitemap**.

</Accordion>
<Accordion header="Bundle boyutu">

Bir sayfa, koca bir JSON dosyasını değil, yalnızca bileşenlerinin kullandığı içeriği yükler. Kütüphane boyutu (gzip): `vue-intlayer` için 5,3 KiB, `vue-i18n` için 27,3 KiB. Vite + Vue statik build üzerinde ölçüldü ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md)).

![Kütüphane boyutu (gzip): vue-intlayer için 5,3 KiB, vue-i18n için 27,3 KiB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

</Accordion>
<Accordion header="Sürdürülebilirlik">

Her özellik içeriğini kendi klasöründe tutar. Klasörü çoğaltın veya silin, çeviriler de onunla gider. İçerik tiplidir: yanlış bir anahtar tip hatası olarak görünür.

</Accordion>
<Accordion header="Yapay Zeka Temsilcisi">

Ajanınız bileşeni ve metnini yan yana bulur, bu yüzden daha az bağlama ihtiyaç duyar. CLI eksik çevirileri denetler, şu araçlar da ajana dokümanları ve komutları verir:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)

</Accordion>
<Accordion header="Otomasyon">

`intlayer fill`, eksik içeriği CI/CD'niz dahil seçtiğiniz LLM ile çevirir: yalnızca yapay zeka sağlayıcınıza ödeme yaparsınız. Derleyici bileşenlerinizin metnini çıkarır, Intlayer Studio ise arka planda çevirir:

- [web platformu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
<Accordion header="Performans">

Bileşenlere bağlanan büyük JSON dosyaları yüklemeyi ve yeniden render'ları yavaşlatabilir. Intlayer içeriği build sırasında hazırlar.

</Accordion>
<Accordion header="Geliştirici olmayanlarla iş birliği">

Çevirmenler, metin yazarları ve diğer ekip üyeleri çok dilli içeriğinizi **gerçek zamanlı** olarak, **kendi sunucunuzda barındırılan görsel düzenleyicide** veya **Intlayer Studio**'da düzenler. İçerik yerelde, uzakta veya her ikisinde saklanabilir.

- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Nuxt Uygulamasında Intlayer Kurulumu Adım Adım Rehber

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="Nuxt ve Vue uygulamanızı Intlayer kullanarak nasıl çevirirsiniz? Intlayer'ı keşfedin" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/nhUcUAVQ6eQ?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Kod" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-nuxt-4-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer kullanarak uygulamanızı nasıl uluslararasılaştırırsınız"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://nuxt-4.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-nuxt-4-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

GitHub'da [Uygulama Şablonunu](https://github.com/aymericzip/intlayer-nuxt-4-template) inceleyin.

<Steps>
<Step number={1} title="`intlayer init` ile hızlı kurulum">

Projenizin kök dizininde `init` komutunu çalıştırın:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

Komut framework'ünüzü ve paket yöneticinizi algılar, ardından:

- stack'inize uygun Intlayer paketlerini yükler
- `intlayer.config.ts` yapılandırma dosyasını oluşturur
- Intlayer tiplerini `tsconfig.json` dosyasına, `.intlayer` klasörünü `.gitignore` dosyasına ekler
- `nuxt-intlayer` modülünü `nuxt.config.ts` dosyasına ekler
- projeniz ESLint, oxlint veya Prettier kullanıyorsa Intlayer lint ve Prettier plugin'lerini kaydeder

`--interactive` ile ayrıca locale'in URL'lerinizde nasıl görüneceğini ve içeriğinizi nasıl tanımladığınızı sorar, ardından isteğe bağlı araçlar eklemenizi sağlar: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz. Tüm seçenekler ve alt komutlar için [`init` komutu referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) bakın.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız 2-4. adımlar tamamlanmıştır: oluşturulan dosyaları kontrol edin, locale'lerinizi `intlayer.config.ts` dosyasına ekleyin ve 5. adımla devam edin.

</Step>
<Step number={2} title="Intlayer paketlerini yükleyin">

Paketleri paket yöneticinizle yükleyin:

```bash packageManager="npm"
npm install intlayer vue-intlayer
npm install --save-dev nuxt-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer
pnpm add --save-dev nuxt-intlayer
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer
yarn add --save-dev nuxt-intlayer
```

```bash packageManager="bun"
bun add intlayer vue-intlayer
bun add --dev nuxt-intlayer
```

- **intlayer**

  Konfigürasyon yönetimi, çeviri, [içerik beyanı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md), transpile etme ve [CLI komutları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) için uluslararasılaştırma araçları sağlayan temel paket.

- **vue-intlayer**
  Intlayer'ı Vue uygulamasıyla entegre eden paket. Vue bileşenleri için composables sağlar.

- **nuxt-intlayer**
  Nuxt uygulamalarıyla Intlayer'ı entegre eden Nuxt modülü. Otomatik kurulum, yerel algılama için middleware, çerez yönetimi ve URL yönlendirmesi sağlar.

</Step>
<Step number={3} title="Projenizin yapılandırması">

### Mimari

Bu mimaride, `pages/` altındaki sayfa rotaları `nuxt-intlayer` modülü tarafından otomatik olarak yerelleştirilir. Sayfalar, düzenler ve bileşenler, `content/` dizininde tanımlanan yerelleştirilmiş içerik bildirimlerini tüketir.

```bash
.
├── app.vue                           # Root component
├── components
│   ├── LocaleSwitcher.vue
│   └── LocalizedLink.ts
├── composables
│   └── useLocalizedNavigate.ts
├── content
│   ├── about-page.content.ts
│   └── home-page.content.ts
├── layouts
│   └── default.vue
├── pages
│   ├── about.vue
│   └── index.vue
├── intlayer.config.ts
├── nuxt.config.ts
├── package.json
└── tsconfig.json
```

### Yapılandırma

Uygulamanızın dillerini yapılandırmak için bir konfigürasyon dosyası oluşturun:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Diğer dilleriniz
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

> Bu yapılandırma dosyası aracılığıyla, yerelleştirilmiş URL'leri, middleware yönlendirmesini, çerez isimlerini, içerik bildirimlerinizin konumunu ve uzantısını ayarlayabilir, Intlayer loglarını konsolda devre dışı bırakabilir ve daha fazlasını yapabilirsiniz. Mevcut parametrelerin tam listesi için [yapılandırma dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) bakınız.

- [yapılandırma dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Step>
<Step number={4} title="Intlayer'ı Nuxt Yapılandırmanıza Entegre Edin">

Intlayer modülünü Nuxt yapılandırmanıza ekleyin:

```typescript fileName="nuxt.config.ts"
import { defineNuxtConfig } from "nuxt/config";

export default defineNuxtConfig({
  // ... Mevcut Nuxt yapılandırmanız
  modules: ["nuxt-intlayer"],
});
```

> `nuxt-intlayer` modülü, Intlayer'ın Nuxt ile entegrasyonunu otomatik olarak yönetir. İçerik bildirimlerinin oluşturulmasını ayarlar, geliştirme modunda dosyaları izler, yerel tespit için middleware sağlar ve yerelleştirilmiş yönlendirmeyi yönetir.

</Step>
<Step number={5} title="İçeriğinizi Bildirin">

Çevirileri depolamak için içerik bildirimlerinizi oluşturun ve yönetin:

```tsx fileName="content/home-page.content.ts" contentDeclarationFormat=["typescript", "esm", "cjs"]
import { type Dictionary, t } from "intlayer";

const content = {
  key: "home-page",
  content: {
    title: t({
      en: "Hello world",
      fr: "Bonjour le monde",
      es: "Hola mundo",
    }),
    metaTitle: t({
      en: "Welcome | My Application",
      fr: "Bienvenue | Mon Application",
      es: "Bienvenido | Mi Aplicación",
    }),
    metaDescription: t({
      en: "Discover your multilingual Nuxt app homepage powered by Intlayer.",
      fr: "Découvrez la page d'accueil multilingue de votre application Nuxt propulsée par Intlayer.",
      es: "Descubre la página de inicio multilingüe de tu aplicación Nuxt impulsada por Intlayer.",
    }),
  },
} satisfies Dictionary;

export default content;
```

> İçerik bildirimleriniz uygulamanızın herhangi bir yerinde tanımlanabilir: projedeki tüm `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` dosyaları okunur. Nerede aranacaklarını sınırlamak için [içerik kurallarını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) kullanın.

> Daha fazla detay için [içerik bildirim dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) bakınız.

- [içerik bildirim dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)

</Step>
<Step number={6} title="Intlayer'ı Kodunuzda Kullanın">

Nuxt uygulamanızın her yerinde içerik sözlüklerinize `useIntlayer` composable'ı ile erişin:

```vue fileName="components/HelloWorld.vue"
<script setup lang="ts">
import { ref } from "vue";
import { useIntlayer } from "vue-intlayer";

defineProps({
  msg: String,
});

const {
  count,
  edit,
  checkOut,
  nuxtIntlayer,
  learnMore,
  nuxtDocs,
  readTheDocs,
} = useIntlayer("helloworld");
const countRef = ref(0);
</script>

<template>
  <h1>{{ msg }}</h1>

  <div class="card">
    <button type="button" @click="countRef++">
      <count />
      {{ countRef }}
    </button>
    <p v-html="edit"></p>
  </div>

  <p>
    <checkOut />
    <a href="https://nuxt.com/docs/getting-started/introduction" target="_blank"
      >Nuxt</a
    >, <nuxtIntlayer />
  </p>
  <p>
    <learnMore />
    <a href="https://nuxt.com" target="_blank"><nuxtDocs /></a>.
  </p>
  <p class="read-the-docs"><readTheDocs /></p>
  <p class="read-the-docs">{{ readTheDocs }}</p>
</template>
```

#### Intlayer'da İçeriğe Erişim

Intlayer, içeriğinize erişmek için farklı API'ler sunar:

- **Bileşen tabanlı sözdizimi** (önerilen):
  `<myContent />` veya `<Component :is="myContent" />` sözdizimini kullanarak içeriği bir Intlayer Node olarak render edin. Bu, [Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) ve [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) ile sorunsuz bir şekilde entegre olur.

- **Metin tabanlı sözdizimi**:  
  İçeriği Visual Editor desteği olmadan düz metin olarak render etmek için `{{ myContent }}` kullanın.

- **Ham HTML sözdizimi**:  
  İçeriği Visual Editor desteği olmadan ham HTML olarak render etmek için `<div v-html="myContent" />` kullanın.

- **Yapı bozma (Destructuration) sözdizimi**:  
  `useIntlayer` composable, içerikle birlikte bir Proxy döner. Bu proxy, reaktiviteyi koruyarak içeriğe erişmek için yapı bozma yöntemiyle ayrıştırılabilir.
  - `const content = useIntlayer("myContent");` kullanın ve `{{ content.myContent }}` / `<content.myContent />` şeklinde render edin.
  - Ya da içeriği yapı bozma ile almak için `const { myContent } = useIntlayer("myContent");` kullanın ve `{{ myContent}}` / `<myContent/>` şeklinde render edin.

</Step>
<Step number={7} title="İçeriğinizin dilini değiştirin" isOptional={true}>

`useLocale` composable'ının `setLocale` fonksiyonu uygulamanın dilini değiştirir ve içeriği günceller.

`NuxtLink` kullanarak diller arasında geçiş yapmak için bir bileşen oluşturun. **Dil değiştirme için butonlar yerine link kullanmak, SEO ve sayfa keşfedilebilirliği açısından en iyi uygulamadır**, çünkü bu sayede arama motorları sayfalarınızın tüm yerelleştirilmiş versiyonlarını tarayabilir ve indeksleyebilir.

```vue fileName="components/LocaleSwitcher.vue"
<script setup lang="ts">
import { getLocaleName, getLocalizedUrl } from "intlayer";
import { useLocale } from "vue-intlayer";

// Nuxt useRoute'u otomatik olarak import eder
const route = useRoute();
const { locale, availableLocales, setLocale } = useLocale();
</script>

<template>
  <nav class="locale-switcher">
    <NuxtLink
      v-for="localeEl in availableLocales"
      :key="localeEl"
      :to="getLocalizedUrl(route.fullPath, localeEl)"
      class="locale-link"
      :class="{ 'active-locale': localeEl === locale }"
      @click="setLocale(localeEl)"
    >
      {{ getLocaleName(localeEl) }}
    </NuxtLink>
  </nav>
</template>
```

> `getLocalizedUrl` her `NuxtLink`'e gerçek bir `href` verir, böylece arama motorları sayfalarınızın tüm dil sürümlerini bulur. Tarayıcı botlar yalnızca JavaScript ile yapılan dil değişimini izlemeyebilir.

Sonra, `app.vue` dosyanızı layout kullanacak şekilde ayarlayın:

```vue fileName="app.vue"
<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
```

</Step>
<Step number={8} title="Uygulamanıza yerelleştirilmiş Yönlendirme ekleyin" isOptional={true}>

`nuxt-intlayer` modülü, `pages/` dizininizden her dil için yerelleştirilmiş rotalar oluşturur.

Örnek:

```plaintext
pages/
├── index.vue          → /, /fr, /es
├── about.vue          → /about, /fr/about, /es/about
└── contact/
    └── index.vue      → /contact, /fr/contact, /es/contact
```

Yerelleştirilmiş sayfalar oluşturmak için, `pages/` dizininde Vue dosyalarınızı oluşturmanız yeterlidir. İşte iki örnek sayfa:

**Ana Sayfa (`pages/index.vue`):**

```vue fileName="pages/index.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("home-page");

useHead({
  title: content.metaTitle.raw,
  meta: [
    {
      name: "description",
      content: content.metaDescription.raw,
    },
  ],
});
</script>

<template>
  <h1><content.title /></h1>
</template>
```

**Hakkında Sayfası (`pages/about.vue`):**

```vue fileName="pages/about.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("about-page");

useHead({
  title: content.metaTitle.raw, // Primitif string erişimi için .raw kullanın
  meta: [
    {
      name: "description",
      content: content.metaDescription.raw, // Primitif string erişimi için .raw kullanın
    },
  ],
});
</script>

<template>
  <h1><content.title /></h1>
</template>
```

> Not: `useHead` Nuxt'ta otomatik olarak içe aktarılır. İçerik değerlerine ihtiyaçlarınıza bağlı olarak `.value` (reaktif) veya `.raw` (primitif string) ile erişebilirsiniz.

`nuxt-intlayer` modülü otomatik olarak:

- Kullanıcının tercih ettiği yerel dili algılar
- URL üzerinden yerel dil değişimini yönetir
- Uygun `<html lang="">` özniteliğini ayarlar
- Yerel dil çerezlerini yönetir
- Kullanıcıları uygun yerelleştirilmiş URL'ye yönlendirir

</Step>
<Step number={9} title="Yerelleştirilmiş Bir Link Bileşeni Oluşturma" isOptional={true}>

<Tabs group="localized-link">
  <Tab label="Bileşen" value="component">

Hedefini `localizeHref` ile yerelleştiren bir bileşen:

```ts fileName="components/LocalizedLink.ts"
import { NuxtLink } from "#components";
import { localizeHref } from "intlayer";
import { useLocale } from "vue-intlayer";

export default defineComponent({
  props: { to: { type: String, required: true } },
  setup: (props, { slots }) => {
    const { locale } = useLocale();

    return () =>
      h(NuxtLink, { to: localizeHref(props.to, locale.value) }, slots);
  },
});
```

- Harici linkler, göreli yollar (`#faq`, `../`) ve dosyalar (`/logo.png`) olduğu gibi kalır.

Kodda hedefi aynı şekilde yerelleştirin. Aşağıdaki hook ile `navigate("/about")` `/fr/about` adresine gider:

```ts fileName="composables/useLocalizedNavigate.ts"
import { localizeHref } from "intlayer";
import { useLocale } from "vue-intlayer";

export const useLocalizedNavigate = () => {
  const { locale } = useLocale();

  return (to: string) => navigateTo(localizeHref(to, locale.value));
};
```

  </Tab>
  <Tab label="localize()" value="localize">

`NuxtLink` bileşenini `localize` ile sarın: props ve tipler korunur, dahili URL'ler ise mevcut dile göre yerelleştirilir. `/about` bağlantısına tıklayan Fransızca konuşan bir kullanıcı `/fr/about` sayfasına gider.

```ts fileName="components/LocalizedLink.ts"
import { NuxtLink } from "#components";
import { localize } from "vue-intlayer/navigation";

export default localize(NuxtLink);
```

- Harici linkler, göreli yollar (`#faq`, `../`) ve dosyalar (`/logo.png`) olduğu gibi kalır.
- Başka bir dile link vermek için `locale` geçin: `<LocalizedLink to="/about" locale="es">` `/es/about` adresine gider.

Koddan gezinmek için Nuxt'un `navigateTo` fonksiyonunu `localize` ile sarın: `localizedNavigateTo("/about")` `/fr/about` adresine gider.

```ts fileName="utils/localizedNavigateTo.ts"
import { navigateTo } from "#imports";
import { localize } from "vue-intlayer/navigation";

export const localizedNavigateTo = localize(navigateTo);
```

  </Tab>

</Tabs>

Sonra bu bileşeni uygulamanızın her yerinde kullanabilirsiniz:

```vue fileName="layouts/default.vue"
<script setup lang="ts">
import LocalizedLink from "~/components/LocalizedLink";
import LocaleSwitcher from "~/components/LocaleSwitcher.vue";
</script>

<template>
  <div>
    <header>
      <LocaleSwitcher />
    </header>
    <main>
      <slot />
    </main>

    <LocalizedLink to="/">Anasayfa</LocalizedLink>
    <LocalizedLink to="/about">Hakkında</LocalizedLink>
  </div>
</template>
```

> `NuxtLink`'i yerelleştirilmiş yollarla kullanarak şunları sağlarsınız:
>
> - Arama motorları sayfalarınızın tüm dil versiyonlarını tarayabilir ve dizine ekleyebilir
> - Kullanıcılar yerelleştirilmiş URL'leri doğrudan paylaşabilir
> - Tarayıcı geçmişi, dil önekli URL'lerle doğru şekilde çalışır

</Step>
<Step number={10} title="Meta Verileri ve SEO'yu Yönetme" isOptional={true}>

Nuxt, `useHead` composable (otomatik olarak içe aktarılır) aracılığıyla mükemmel SEO yetenekleri sunar. Intlayer'ı, yerelleştirilmiş meta verileri yönetmek için `.raw` veya `.value` erişicisini kullanarak temel string değerini almak için kullanabilirsiniz:

```vue fileName="pages/about.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

// useHead Nuxt'ta otomatik olarak içe aktarılır
const content = useIntlayer("about-page");

useHead({
  title: content.metaTitle.raw, // Temel string erişimi için .raw kullanın
  meta: [
    {
      name: "description",
      content: content.metaDescription.raw, // İlkel string erişimi için .raw kullanın
    },
  ],
});
</script>

<template>
  <h1><content.title /></h1>
</template>
```

> Alternatif olarak, Vue reaktivitesi olmadan içeriği almak için `import { getIntlayer } from "intlayer"` fonksiyonunu kullanabilirsiniz.

> **İçerik değerlerine erişim:**
>
> - İlkel string değeri almak için `.raw` kullanın (reaktif değil)
> - Reaktif değeri almak için `.value` kullanın
> - Görsel Editör desteği için `<content.key />` bileşen sözdizimini kullanın

İlgili içerik bildirimi oluşturun:

```ts fileName="content/about-page.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const aboutPageContent = {
  key: "about-page",
  content: {
    metaTitle: t({
      en: "Hakkımızda - Şirketim",
      fr: "À Propos - Ma Société",
      es: "Acerca de Nosotros - Mi Empresa",
    }),
    metaDescription: t({
      en: "Şirketimiz ve misyonumuz hakkında daha fazla bilgi edinin",
      fr: "En savoir plus sur notre société et notre mission",
      es: "Conozca más sobre nuestra empresa y nuestra misión",
    }),
    title: t({
      en: "Hakkımızda",
      fr: "À Propos",
      es: "Acerca de Nosotros",
    }),
  },
} satisfies Dictionary;

export default aboutPageContent;
```

```json fileName="content/about-page.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "about-page",
  "content": {
    "metaTitle": {
      "$t": {
        "en": "About Us - My Company",
        "fr": "À Propos - Ma Société",
        "es": "Acerca de Nosotros - Mi Empresa"
      }
    },
    "metaDescription": {
      "$t": {
        "en": "Learn more about our company and our mission",
        "fr": "En savoir plus sur notre société et notre mission",
        "es": "Conozca más sobre nuestra empresa y nuestra misión",
        "tr": "Şirketimiz ve misyonumuz hakkında daha fazla bilgi edinin"
      }
    },
    "title": {
      "$t": {
        "en": "About Us",
        "fr": "À Propos",
        "es": "Acerca de Nosotros",
        "tr": "Hakkımızda"
      }
    }
  }
}
```

</Step>
<Step number="6b" title="Navigasyonlu Bir Layout Oluşturun" isOptional={true}>

Nuxt layout'ları, sayfalarınız için ortak bir yapı tanımlamanıza olanak tanır. Dil değiştirici ve navigasyonu içeren varsayılan bir layout oluşturun:

```vue fileName="layouts/default.vue"
<script setup lang="ts">
import LocalizedLink from "~/components/LocalizedLink";
import LocaleSwitcher from "~/components/LocaleSwitcher.vue";
</script>

<template>
  <div>
    <header>
      <LocaleSwitcher />
    </header>
    <main>
      <slot />
    </main>

    <LocalizedLink to="/">Ana Sayfa</LocalizedLink>
    <LocalizedLink to="/about">Hakkında</LocalizedLink>
  </div>
</template>
```

`LocalizedLink` bileşeni (yukarıda gösterildi) dahili gezinme bağlantılarını yerelleştirir.

</Step>

</Steps>

### Git Yapılandırması

Intlayer tarafından oluşturulan dosyaların göz ardı edilmesi önerilir. Bu, bu dosyaların Git deposuna commit edilmesini önler.

Bunu yapmak için `.gitignore` dosyanıza aşağıdaki talimatları ekleyebilirsiniz:

```plaintext fileName=".gitignore"
# Intlayer tarafından oluşturulan dosyaları göz ardı et
.intlayer
```

### VS Code Eklentisi

Intlayer ile geliştirme deneyiminizi iyileştirmek için resmi **Intlayer VS Code Uzantısı**nı yükleyebilirsiniz.

- [VS Code Marketplace'ten Yükleyin](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Bu uzantı şunları sağlar:

- Çeviri anahtarları için **Otomatik tamamlama**.
- Eksik çeviriler için **Gerçek zamanlı hata tespiti**.
- Çevrilmiş içeriğin **Satır içi önizlemeleri**.
- Çevirileri kolayca oluşturup güncellemek için **Hızlı işlemler**.

![Home.tsx içindeki useIntlayer üzerinde F12, home.content.ts içerik dosyasını açar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Uzantının nasıl kullanılacağı hakkında daha fazla bilgi için [Intlayer VS Code Uzantısı dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md) bakabilirsiniz.

- [Intlayer VS Code Uzantısı dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)

### Vue Devtools

`vue-intlayer`, [Vue Devtools](https://devtools.vuejs.org/) içinde hazır olarak bir **Intlayer** paneli kaydeder. Sözlüklerinizi ve yerel ayar başına çevirilerini incelemek ya da uygulamanın geçerli yerel ayarını değiştirmek için tarayıcı geliştirici araçlarının **Vue** sekmesini açın ve kenar çubuğunda **Intlayer** öğesini seçin.

[Görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) kurulduğunda, düz metin çevirileri panelden satır içi olarak da düzenlenebilir: düzenlemeler içerik bildirim dosyalarınıza geri yazılır ve uygulamada anında yeniden yüklenir.

### Daha İleri Gitmek

Daha ileri gitmek için, [görsel editörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) uygulayabilir veya içeriğinizi [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) kullanarak dışa aktarabilirsiniz.

![Görsel editör: uygulamada seçilmiş bir metin ve yan panelde İngilizce, Fransızca ve İspanyolca değerleri](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [görsel editörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Nuxt uygulamasını uluslararasılaştırmak için hangi farklı çözümler mevcuttur?">

İki gerçekçi seçenek:

- **`@nuxtjs/i18n`**: `vue-i18n` üzerine kurulu yerleşik modül; dil dosyaları sayfa başına yüklenir ve yapılandırma yüzeyi geniştir. `vue-i18n` mesajları ad alanlarına ayıramaz, bu yüzden her sayfa diğer tüm sayfaların mesajlarını paketler ve uygulamaya sayfa eklendikçe bu paket büyür.
- **`Intlayer`**: en gelişmiş çözüm. İçerik kod tabanınızın herhangi bir yerinde ([her bileşenin yanında veya merkezi olarak](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md)) bildirilir ve derleme zamanında derlenir; tamamen tiplidir, dile duyarlı yönlendirme, AI çeviri, görsel düzenleyici ve Intlayer Studio sunar.

Fark, içeriğin nerede durduğudur. `@nuxtjs/i18n` onu `locales/*.json` dosyalarında toplar, Intlayer ise onu render eden bileşenin yanına koyar; böylece sayfa yalnızca kullandığı kayıtları gönderir ve bir özellik klasörü tek parça halinde taşınabilir veya silinebilir. Bkz. [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md) ve [Vue i18n kıyaslaması](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md).

- [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md)
- [2027'de Vue için En İyi i18n Çözümü - Benchmark Raporu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md)

</Question>
<Question title="i18n Nuxt paket boyutuma ne kadar ekler?">

Ad alanı tabanlı bir kuruluma kıyasla çok daha az, çünkü bir sayfa render etmediği bir kataloğu asla indirmez. Sunucuda render edilen işaretleme içeriğini sunucuda çözer ve derleme zamanı derleyicisi `useIntlayer` çağrılarını bileşenin kullandığı sözlük kayıtlarıyla değiştirir; böylece kullanılmayan anahtarlar ve diller atılır, [dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md) de kalanını dillere böler. Kütüphane boyutu (gzip): `vue-intlayer` için 5,3 KiB, `vue-i18n` için 27,3 KiB. Vite + Vue statik build üzerinde ölçüldü. Bkz. [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) ve [kıyaslama](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md).

- [dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md)
- [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)
- [2027'de Vue için En İyi i18n Çözümü - Benchmark Raporu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md)

</Question>
<Question title="@nuxtjs/i18n veya vue-i18n'den bileşenlerimi yeniden yazmadan geçiş yapabilir miyim?">

Evet, ve iki yol var. İçeriği [@nuxtjs/i18n geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_nuxtjs_i18n_to_intlayer.md) ile kademeli olarak taşıyabilirsiniz. Ya da mevcut API'nizi tamamen koruyabilirsiniz: [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md) `vue-i18n` ile tamamen aynı API'yi sunar, ancak içerik Intlayer sözlüklerinden gelir; böylece yalnızca import'lar değişir, bileşen kodu değişmez.

- [@nuxtjs/i18n geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_nuxtjs_i18n_to_intlayer.md)
- [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

</Question>
<Question title="Mevcut JSON çeviri dosyalarımı koruyabilir miyim?">

Evet. [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md), `/messages/{locale}/{namespace}.json` dosyalarınızı doğruluk kaynağı olarak tutar ve her iki yönde Intlayer sözlükleri üretir. [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md) gettext katalogları için aynısını yapar ve [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md), yerelleri tek bir dosyada gruplamak yerine içeriği dile göre ayırmanıza olanak tanır.

- [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)
- [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md)
- [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md)

</Question>
<Question title="İçeriğimi anahtar anahtar taşımak zorunda mıyım?">

Hayır. `npx intlayer extract` komutunu çalıştırın; Intlayer kaynak dosyalarınızı okur, kullanıcıya dönük dizeleri çıkarır ve her birinin yanına bir `.content` dosyası yazar, böylece dizeleri tek tek kopyalamak yerine bir diff incelersiniz. Bkz. [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md).

- [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)

Tam otomatik bir akış için [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) aynı işi derleme sırasında JSX, TSX, Vue ve Svelte kaynaklarında yapar ve sözlükleri her değişiklikte üretir; elle yönetilecek anahtar kalmaz. Statik analizle çalıştığı için yalnızca çalışma zamanında var olan dizelere erişemez ve kullanıcıya görünen metni uygulama mantığından ayırmak için birkaç notasyona ihtiyaç duyar.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

</Question>
<Question title="Hangi editör ve AI aracı araçları mevcuttur?">

Beş araç, hepsi isteğe bağlı:

- **[VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)**: bir `useIntlayer` anahtarından onu bildiren içerik dosyasına atlayın, bir bileşenden içerik çıkarın ve build, fill, test, push ve pull komutlarını komut paletinden veya özel Intlayer sekmesinden çalıştırın.
- **[LSP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**: LSP konuşan her editörde aynı yetenekler: tanıma gitme, tüm referansları bulma, çevrilmiş değerin hover önizlemesi, anahtar ve alan otomatik tamamlama ve bir anahtar hiçbir yerde bildirilmediğinde uyarı. `i18next`, `react-i18next`, `next-intl` ve `use-intl` çağrılarını da çözer; bu geçiş sırasında yardımcı olur.
- **[MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)**: Intlayer dokümantasyonunu ve CLI'sini Cursor, VS Code, Claude Desktop, Claude Code ve ChatGPT'ye sunar; böylece asistan tahmin etmek yerine güncel dokümanlardan yanıt verir ve `intlayer fill` gibi komutları kendisi çalıştırabilir.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**: `intlayer-config`, `intlayer-cli` ve `intlayer-content` gibi odaklı beceriler ve her framework için birer tane; ajana yönlendirme kurulumunuzu ve içerik düğüm türlerini öğretir.
- **[ESLint eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md)**: `no-raw-text` sabit kodlanmış dizeleri işaretler; statik sözlük anahtarları ve kullanılmayan içerik için ek kurallar da vardır.

</Question>
<Question title="Intlayer Nuxt sunucu tarafı render ve statik üretim ile çalışır mı?">

Evet. İçerik SSR sırasında ve `nuxt generate` sırasında çözümlenir, böylece önceden render edilen sayfalar istemcide katalog çekmek yerine çevrilmiş işaretlemeyi içerir. `nuxt-intlayer` modülü provider'ı ve dil algılamayı sizin için bağlar.

</Question>
<Question title="URL'ye yerel koymak zorunda mıyım?">

Hayır. `routing.mode` ayarı `"prefix-no-default"` (varsayılan, `/about` ve `/fr/about`), `"prefix-all"`, `"no-prefix"` ve `"search-params"` değerlerini kabul eder; `routing.domains` ise her locale'i kendi alan adına eşler. Bkz. [yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md).

- [yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

</Question>
<Question title="Nuxt'ta SEO meta verilerini ve hreflang etiketlerini nasıl yönetirim?">

Bu kılavuzun 10. adımı meta verileri anlatır: yerelleştirilmiş `useHead` değerleri sözlüklerinizden gelir. `getMultilingualUrls` bildirilen her dil için `hreflang` URL'sini oluşturur, `generateSitemap` ise `x-default` dahil yerelleştirilmiş sitemap'i yazar.

</Question>
<Question title="Mevcut sayfayı koruyan bir dil değiştirici nasıl oluşturulur?">

Aktif ve mevcut diller için `useLocale` kullanın, gezinmenin geçerli dilde kalması için de 9. adımdaki yerelleştirilmiş bağlantı bileşenini kullanın. `getLocalizedUrl` geçerli yolu hedef dile göre yeniden yazar, böylece dil değiştiren okuyucu aynı rotada kalır.

</Question>
<Question title="Nuxt uygulamasını AI ile otomatik olarak nasıl çevirebilirim?">

`npx intlayer fill` komutunu çalıştırın. Eksik çeviriler, kendi sağlayıcınız ve API anahtarınızla seçtiğiniz LLM tarafından doldurulur; `--git-diff` ise işlemi dalda değişen içerikle sınırlar. Bkz. [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) ve [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md).

- [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)
- [Çeviriler için Intlayer CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md)

</Question>
<Question title="Intlayer Vue şablonlarında çoğulları, cinsiyeti ve zengin metni destekliyor mu?">

Evet: [çoğul biçimleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md), [cinsiyete dayalı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md), koşullar, [eklemeler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md) ve sayılar, tarihler ve para birimleri için [biçimlendiriciler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md).

- [çoğul biçimleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md)
- [cinsiyete dayalı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md)
- [eklemeler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md)
- [Biçimlendiriciler: locale'e göre sayı, tarih ve para birimi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md)

</Question>
<Question title="Çevirmenler koda dokunmadan içeriği nasıl düzenleyebilir?">

Kendi altyapınızda çalışan ve herkesin metinleri çalışan uygulamada yerinde düzenlemesine olanak tanıyan [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) veya içeriği kod dağıtımı olmadan güncellenebilecek şekilde dışsallaştıran [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) aracılığıyla.

- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Question>
<Question title="Intlayer ücretsiz ve açık kaynaklı mı?">

Evet, ticari kullanım dahil Apache 2.0 lisansı altındadır. Barındırılan Studio isteğe bağlı ücretli bir hizmettir ve ayrıca [kendi sunucunuzda barındırılabilir (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md).

- [kendi sunucunuzda barındırılabilir (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

</Question>

</FAQ>
