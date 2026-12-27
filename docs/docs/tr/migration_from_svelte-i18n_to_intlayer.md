---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "svelte-i18n'den Intlayer'a geçiş"
description: "Bir Svelte veya SvelteKit uygulamasını adım adım svelte-i18n'den Intlayer'a taşıyın. $_, $date ve $number store'ları @intlayer/svelte-i18n compat adapter'ı ile çalışmaya devam eder."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Mesaj dosyalarını `syncJSON` / `syncPO` eklentisi yerine bir içerik kuralıyla okuma"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# svelte-i18n'den Intlayer'a geçiş

## Neden svelte-i18n'den Intlayer'a geçmeli?

<AccordionGroup>
<Accordion header="Bundle boyutu">

Intlayer, locale dosyalarının tamamını değil, yalnızca her sayfanın kullandığı sözlükleri gönderir. Native `svelte-intlayer` kütüphanesi gzip ile **3,8 KiB**, `svelte-i18n` ise 16,6 KiB'dir. 10 sayfalı ve 10 dilli aynı uygulamada bir sayfa, scoped dynamic yüklemede 55,9 KB yerine **42,7 KB**, static yüklemede 106,3 KB yerine 62,2 KB JavaScript indirir ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/svelte.md)). Bu değerler compat adapter'ı değil, native `svelte-intlayer`'ı ölçer.

![Svelte üzerinde ölçülen kütüphane boyutu, gzip: svelte-intlayer 3,8 KiB, svelte-i18n 16,6 KiB, paraglide-js 1,8 KiB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Sürdürülebilirlik">

Sözlükler **tiplidir**: `useIntlayer` ile yanlış bir anahtar veya alan TypeScript hatasıdır. `$_` id'leri düz string olarak kalır. İçerik, onu kullanan bileşenlerin yanında tutulabilir.

</Accordion>
<Accordion header="Yapay zeka ajanı">

Bileşenlerin yanındaki içerik, LLM'ler için **gereken bağlamı azaltır**. Intlayer eksik çevirileri test etmek için bir **CLI**, bir **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**, bir **[MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)** ve **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)** sunar.

</Accordion>
<Accordion header="Otomasyon">

Eksik mesajları CI/CD pipeline'ınızda seçtiğiniz LLM ile ya da arka pland[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) ile çevirin.

</Accordion>
<Accordion header="Geliştirici olmayanlarla ölçeklenme">

Intlayer, çevirmenlerin ve metin yazarlarının içeriği gerçek zamanlı düzenleyebilmesi için self-hosted bir **[görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)** ve **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)** sunar.

</Accordion>
</AccordionGroup>

> Bu kütüphanelerin nereden geldiğini anlamak için [JavaScript i18n tarihini](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md) okuyun.

## Geçiş stratejileri

1. **Compat adapter (mevcut uygulamalar için önerilir)**: `@intlayer/svelte-i18n` kurun. `svelte-i18n` ile aynı API'yi (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…) sunar ve mesajları Intlayer sözlüklerinden sağlar. ICU MessageFormat eskisi gibi çalışır.
2. **Tam geçiş**: svelte-i18n store'larını kademeli olarak `svelte-intlayer` içindeki `useIntlayer` ve bileşenlerinizin yanındaki `.content.ts` dosyalarıyla değiştirin.

## İçindekiler

<TOC/>

## Hızlı geçiş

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

Komut `svelte-i18n` kütüphanesini algılar ve bileşenlerinizi değiştirmeden Intlayer'ı arkasına bağlar:

- Intlayer'ı ve `@intlayer/svelte-i18n` adaptörünü kurar
- `svelte-i18n` kütüphanesini `devDependencies` içine taşır, çünkü bundle'da onun yerini adaptör alır
- mevcut mesaj dosyalarınızı gösteren bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile `intlayer.config.ts` oluşturur
- `svelteI18n()` öğesini `vite.config.ts` dosyasına ekler
- route'larınıza, provider'larınıza ve layout'larınıza dokunmaz

`--interactive` ile isteğe bağlı araçlar da ekleyebilirsiniz: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz. Tüm seçenekler ve alt komutlar için [`init` komutu referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) bakın.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız 2-4. adımlar tamamlanmıştır: oluşturulan dosyaları kontrol edin ve 5. adımla devam edin. İçerik kuralında `format: "icu"` ayarlayın: `init` şu anda `i18next` yazıyor ve bu da `{name}` ifadesini düz metin olarak basıyor.

</Step>
<Step number={2} title="Intlayer paketlerini yükleyin">

Intlayer paketlerini ve uyumluluk adaptörünü yükleyin:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> `svelte-i18n` kurulu kalsın (`devDependencies` yeterlidir): değiştirilmemiş `svelte-i18n` import'ları TypeScript tiplerini ondan alır.

</Step>
<Step number={3} title="Intlayer'ı yapılandırın">

Bir içerik kuralını mevcut çeviri dosyalarınıza yönlendirin. Namespace başına bir dosya (`src/locales/en/home.json`) olduğunda her dosya bir sözlük olur:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')`, `home` sözlüğünün `title` alanına çözümlenir. Locale başına tek dosya (`src/locales/en.json`) ve iç içe namespace'ler kullanıyorsanız bunun yerine `content: ({ locale }) => \`./src/locales/${locale}.json\`` kullanın: her üst düzey anahtar bir sözlük olur.

</Step>
<Step number={4} title="Vite plugin'ini ekleyin">

`svelteI18n()` Intlayer build'ini çalıştırır ve `svelte-i18n` için `@intlayer/svelte-i18n`'e alias oluşturur; kaynak dosyalarınızda değişiklik gerekmez.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> SvelteKit için `svelteI18n()` öğesini aynı `plugins` dizisinde `sveltekit()` öğesinden sonra ekleyin.

</Step>
<Step number={5} title="i18n kurulumunu sadeleştirin">

`init()` kalsın, ancak `register()` ve `addMessages()` çağrılarını kaldırın: mesajlar Intlayer sözlüklerinden gelir.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

Bileşenleriniz değişmeden çalışmaya devam eder:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

`$locale = 'fr'` ataması hem svelte-i18n store'larının hem de `useIntlayer`'ın dilini değiştirir.

## Tam geçiş

<Steps>
<Step number={6} title="Import'ları açıkça yeniden adlandırma (isteğe bağlı)" isOptional={true}>

Vite plugin'i alias'ları zaten yönetir. Bağımlılığı açık hale getirmek için:

| Önce                                         | Sonra                                                  |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="İçeriği .content.ts dosyalarına taşıyın" isOptional={true}>

Yeni bileşenler, mevcut svelte-i18n çağrılarının yanında yerel Intlayer içeriğini kullanabilir:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
```

</Step>
<Step number={8} title="Yapay zeka destekli çeviriyi etkinleştirin" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Doldurulan çeviriler JSON dosyalarınıza geri yazılır. Yapay zeka yapılandırması için [CLI dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) bakın.

</Step>
</Steps>

## Geçişten sonra silebilecekleriniz

| Dosya / kalıp                            | Neden artık gerekli değil                            |
| ---------------------------------------- | ---------------------------------------------------- |
| `register()` / `addMessages()` çağrıları | Sözlükler Intlayer tarafından derlenir ve yüklenir.  |
| Render öncesi `waitLocale()`             | Mesajlar locale ayarlanır ayarlanmaz kullanılabilir. |

## TypeScript'i yapılandırın

Üretilen tipleri `tsconfig.json` dosyanıza ekleyin:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Git yapılandırması

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Sıkça Sorulan Sorular

<FAQ>

<Question title="svelte-i18n'in register() fonksiyonuyla bazı mesajları hâlâ runtime'da yükleyebilir miyim?">

Evet. Adapter, kendi API'nizden fetch edilen mesajlar gibi Intlayer dışında yaşayan kataloglar için `register()`, `addMessages()` ve `waitLocale()`'i korur. Content rule dosyalarınızdan gelen mesajların hiçbirine ihtiyacı yoktur, bu yüzden o dosyaları import eden loader'ları kaldırın.

</Question>

<Question title="Svelte'te tek bir en.json dosyasından bileşen başına içeriğe nasıl geçilir?">

``content: ({ locale }) => `./src/locales/${locale}.json` `` ile başlayın; böylece her ilk seviye key bir dictionary olur ve `$_` çağrıları aynı kalır. Sonra her seferinde bir key'i bileşeninin yanındaki bir `.content.ts` dosyasına taşıyın, `svelte-intlayer`'dan `useIntlayer` ile okuyun ve key'i her JSON dosyasından silin.

</Question>

</FAQ>

## Go Further

- [svelte-i18n compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/svelte-i18n.md)
- [İçerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md)
- [Vite ve Svelte ile Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+svelte.md)
- [SvelteKit ile Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_svelte_kit.md)
- [Intlayer görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
