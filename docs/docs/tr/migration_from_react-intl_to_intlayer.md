---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "react-intl'den (FormatJS) Intlayer'a geçiş"
description: "Bir React uygulamasını adım adım react-intl'den Intlayer'a taşıyın. useIntl, FormattedMessage ve tüm Formatted* bileşenleri @intlayer/react-intl compat adapter'ı ile çalışmaya devam eder."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Mesaj dosyalarını `syncJSON` / `syncPO` eklentisi yerine bir içerik kuralıyla okuma"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# react-intl'den (FormatJS) Intlayer'a geçiş

## Neden react-intl'den Intlayer'a geçmeli?

<AccordionGroup>
<Accordion header="Bundle boyutu">

react-intl ile locale'in tüm mesajları `IntlProvider`'a verilir, bu yüzden her sayfa tüm kataloğu taşır. Intlayer yalnızca her sayfanın ihtiyaç duyduğu içeriği yükler. 10 sayfalı ve 10 dilli bir TanStack Start (React) uygulamasında, statik modda bir sayfa `react-intlayer` ile **135,0 KB** JavaScript (gzip) indirir; `react-intl` ile 196,7 KB, i18n kütüphanesi olmadan 117,3 KB. İçerik sayfa ve dile göre bölündüğünde fark 127,8'e karşı 132,9 KB'a iner ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)). Bu rakamlar yerel `react-intlayer` API'si içindir (7. adım). `@intlayer/react-intl` adaptörü ölçülmemiştir; diğer kütüphaneler için ölçülen adaptörler (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) bu değerlere ulaşmaz.

![13 TanStack Start i18n kurulumunda sayfa başına indirilen JavaScript, static ve scoped dynamic: i18n'siz 117,3 KB'a karşılık lingo.dev ile 120,8 KB'tan @intlayer/use-intl ile 199,3 KB'a kadar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="Sürdürülebilirlik">

`@intlayer/react-intl` üzerinden import ettiğinizde (6. adım) mesaj id'leri sözlüklerinize göre **tiplidir**: geçersiz id'ler tip kontrolünden geçmez. İçerik, onu kullanan bileşenlerin yanında durabilir.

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

1. **Compat adapter (mevcut uygulamalar için önerilir)**: `@intlayer/react-intl` kurun. `react-intl` ile aynı API'yi (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…) sunar ve mesajları Intlayer sözlüklerinden sağlar. ICU MessageFormat, çoğullar, select'ler ve rich text etiketleri eskisi gibi çalışır.
2. **Tam geçiş**: react-intl çağrılarını kademeli olarak `useIntlayer` ve bileşenlerinizin yanındaki `.content.ts` dosyalarıyla değiştirin.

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

Komut `react-intl` kütüphanesini algılar ve bileşenlerinizi değiştirmeden Intlayer'ı arkasına bağlar:

- Intlayer'ı ve `@intlayer/react-intl` adaptörünü kurar
- `react-intl` kütüphanesini `devDependencies` içine taşır, çünkü bundle'da onun yerini adaptör alır
- mevcut mesaj dosyalarınızı gösteren bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile `intlayer.config.ts` oluşturur
- `reactIntl()` öğesini `vite.config.ts` dosyasına ekler
- route'larınıza, provider'larınıza ve layout'larınıza dokunmaz

`--interactive` ile isteğe bağlı araçlar da ekleyebilirsiniz: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz. Tüm seçenekler ve alt komutlar için [`init` komutu referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) bakın.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız 2-4. adımlar tamamlanmıştır: oluşturulan dosyaları kontrol edin ve 5. adımla devam edin.

</Step>
<Step number={2} title="Intlayer paketlerini yükleyin">

Intlayer paketlerini ve uyumluluk adaptörünü yükleyin:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> `react-intl` kurulu kalsın: adaptör onu peer dependency olarak listeler ve tiplerini kullanır (`devDependencies` yeterlidir).

</Step>
<Step number={3} title="Intlayer'ı yapılandırın">

Bir içerik kuralını mevcut mesaj dosyalarınıza yönlendirin. react-intl katalogları noktalı id'lere sahip düz map'lerdir:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → sözlük `home`, anahtar `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> Her id'nin ilk segmenti (`home`) bir Intlayer sözlüğü olur, böylece her sayfa yalnızca kullandığı sözlükleri yükler. Intlayer çevirileri geri yazdığında dosya düz yapısını korur.

</Step>
<Step number={4} title="Vite plugin'ini ekleyin">

`reactIntl()` Intlayer build'ini çalıştırır ve `react-intl` için `@intlayer/react-intl`'e alias oluşturur; kaynak dosyalarınızda değişiklik gerekmez.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> Başka bir bundler mı kullanıyorsunuz? Import'ları `@intlayer/react-intl` olarak yeniden adlandırın (6. adıma bakın) ve bundler'ınız için Intlayer plugin'ini kullanın, örneğin Next.js için `next-intlayer/server` içindeki `withIntlayer`.

</Step>
<Step number={5} title="IntlProvider'a mesaj vermeyi bırakın">

`IntlProvider` çalışmaya devam eder, ancak mesajlar artık Intlayer tarafından yüklenir. `messages` prop'unu ve katalog import'unu kaldırın:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> `messages` hâlâ verilirse yok sayılır ve geliştirme ortamında bir uyarı gösterilir.

</Step>
</Steps>

Bileşenleriniz değişmeden çalışmaya devam eder (tipli id'ler için 6. adıma bakın):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## Tam geçiş

<Steps>
<Step number={6} title="Import'ları açıkça yeniden adlandırma (isteğe bağlı)" isOptional={true}>

Vite plugin'i alias'ları zaten yönetir. Bağımlılığı açık hale getirmek ve mesaj id'lerini sözlüklerinize göre tiplemek için import'ları yeniden adlandırın:

| Önce                                            | Sonra                                                     |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="İçeriği .content.ts dosyalarına taşıyın" isOptional={true}>

Yeni bileşenler, mevcut react-intl çağrılarının yanında yerel Intlayer içeriğini kullanabilir:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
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

| Dosya / kalıp                          | Neden artık gerekli değil                                                   |
| -------------------------------------- | --------------------------------------------------------------------------- |
| `messages` prop'u ve katalog yükleme   | Sözlükler Intlayer tarafından derlenir ve yüklenir.                         |
| `formatjs compile` adımı               | Intlayer ICU mesajlarını doğrudan JSON dosyalarından ayrıştırır.            |
| `babel-plugin-formatjs` ile id üretimi | Her id'nin bir sözlüğe karşılık gelmesi için açık, noktalı id'ler kullanın. |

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

<Question title="Intlayer'a geçtikten sonra react-intl mesajlarım neden kayıp?">

Mesaj id'lerini kontrol edin. Bir id'nin ilk noktalı segmenti dictionary'yi adlandırır, yani `home.title`, `home` içindeki `title`'ı okur. `babel-plugin-formatjs`'in ürettiği id'ler kataloglarınızda hiçbir kayıtla eşleşmeyen hash'lerdir. Her mesaja açık, noktalı bir id verin. Eksik mesaj `defaultMessage`'a, sonra id'ye geri döner.

</Question>

<Question title="react-intl'den Next.js veya Webpack projesinde migrate edebilir miyim?">

Evet, fazladan bir adımla. `reactIntl()` yalnızca Vite'ı kapsar, bu yüzden diğer durumlarda `react-intl` import'larını `@intlayer/react-intl` olarak yeniden adlandırın ve dictionary'leri build etmek için bundler'ınızın Intlayer plugin'ini ekleyin; Next.js için `next-intlayer/server`'dan `withIntlayer` gibi.

</Question>

<Question title="react-intl'den geçtikten sonra IntlProvider'ı tutmalı mıyım?">

Evet. `IntlProvider` bileşenlere locale'lerini ve biçimlendirme ayarlarını vermeye devam eder, bu yüzden `locale` ve `defaultLocale` vermeyi sürdürün. Yalnızca `messages` prop'u gider: Intlayer mesajları kendi dictionary'lerinden yükler, prop'u yok sayar ve geliştirme sırasında uyarır. Ardından locale başına bir katalog import eden kodu silebilirsiniz.

</Question>

</FAQ>

## Go Further

- [react-intl compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-intl.md)
- [İçerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md)
- [Vite ve React ile Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+react.md)
- [react-i18next'ten geçiş](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_react-i18next_to_intlayer.md)
- [Intlayer görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
