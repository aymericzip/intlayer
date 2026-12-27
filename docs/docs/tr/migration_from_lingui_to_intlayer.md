---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Lingui'den Intlayer'a geçiş"
description: "Bir React uygulamasını adım adım Lingui'den Intlayer'a taşıyın. Lingui makrolarınız, useLingui ve <Trans> çağrılarınız @intlayer/lingui compat adapter'ı ile çalışmaya devam eder."
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "`@vitejs/plugin-react` 6 için makroları `@rolldown/plugin-babel` ile kurma. Mesaj dosyalarını `syncJSON` / `syncPO` eklentisi yerine bir içerik kuralıyla okuma"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Lingui'den Intlayer'a geçiş

## Neden Lingui'den Intlayer'a geçmeli?

<AccordionGroup>
<Accordion header="Bundle boyutu">

Lingui, her locale için uygulamanın tüm mesajlarını içeren derlenmiş bir katalog yükler. Intlayer içeriği sözlüklere böler ve yalnızca her sayfanın kullandığını gönderir.

Statik bir TanStack Start (React) build'inde bir sayfa `react-intlayer` ile **135,0 KB**, Lingui ile 181,6 KB gzip'li JavaScript indirir. İçerik sayfa ve locale bazında bölündüğünde Lingui sayfası daha hafiftir: 127,8 KB'a karşı 121,8 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)).

</Accordion>
<Accordion header="Sürdürülebilirlik">

Intlayer sözlükleri **tamamen tiplidir** ve onları kullanan bileşenlerin yanında durabilir. Hatırlanacak bir `compile` adımı yoktur: sözlükleri bundler plugin'i build eder, `.content.ts` dosyaları `extract` da gerektirmez.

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

1. **Compat adapter (mevcut uygulamalar için önerilir)**: `@intlayer/lingui` kurun. `@lingui/core` ve `@lingui/react` ile aynı API'yi (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`) sunar ve mesajları Intlayer sözlüklerinden sağlar. Makrolarınız (`` t`…` ``, `<Trans>`, `msg`, `plural`) tam olarak eskisi gibi derlenmeye devam eder.
2. **Tam geçiş**: Lingui çağrılarını kademeli olarak `useIntlayer` ve bileşenlerinizin yanındaki `.content.ts` dosyalarıyla değiştirin.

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

Komut Lingui kütüphanesini algılar ve bileşenlerinizi değiştirmeden Intlayer'ı arkasına bağlar:

- Intlayer'ı ve `@intlayer/lingui` adaptörünü kurar
- Lingui kütüphanesini `devDependencies` içine taşır, çünkü bundle'da onun yerini adaptör alır
- mevcut mesaj dosyalarınızı gösteren bir [içerik kuralı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) ile `intlayer.config.ts` oluşturur
- Lingui Vite plugin'inin import'unu `@intlayer/lingui/plugin` adresine yönlendirir
- route'larınıza, provider'larınıza ve layout'larınıza dokunmaz

`--interactive` ile isteğe bağlı araçlar da ekleyebilirsiniz: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz. Tüm seçenekler ve alt komutlar için [`init` komutu referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) bakın.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız 2-4. adımlar tamamlanmıştır: hızlı geçişi bitirmek için oluşturulan dosyaları kontrol edin.

</Step>
<Step number={2} title="Intlayer paketlerini yükleyin">

Intlayer paketlerini ve uyumluluk adaptörünü yükleyin:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> `@lingui/core`, `@lingui/react` (≥ 6.3) ve makro plugin'inizi (`@lingui/babel-plugin-lingui-macro` veya `@lingui/swc-plugin`) kurulu tutun. Makrolar çalışmaya devam eder ve Lingui package'ları TypeScript tiplerini sağlar.

</Step>
<Step number={3} title="Intlayer'ı yapılandırın">

Intlayer, Lingui kataloglarınızı doğruluk kaynağı olarak okur. Lingui'nin varsayılan düzeninde (`src/locales/{locale}/messages.po`) bir içerik kuralını onlara yönlendirin:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="JSON katalogları kullanma">

`@lingui/format-json` ile kuralı JSON dosyalarına yönlendirin:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> Açık mesaj id'leri kullanın (`t({ id: "hero.title", message: "Welcome" })` veya `<Trans id="hero.title">`). Kaynak metinden üretilen id'ler kataloglarda çözümlenmez.

</Step>
<Step number={4} title="Lingui Vite plugin'ini değiştirin">

`@lingui/vite-plugin` yerine `@intlayer/lingui/plugin` kullanın. Binding `lingui()` olarak kalır: Intlayer build'ini çalıştırır ve `@lingui/core` ile `@lingui/react` için `@intlayer/lingui`'ye alias oluşturur; kaynak dosyalarınızda değişiklik gerekmez.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> Makro plugin'ini React plugin'inde tutun (Babel veya `@lingui/swc-plugin`), böylece makrolar Intlayer tarafından çözümlenmeden önce `i18n._()` çağrılarına derlenir.

`@vitejs/plugin-react` 6 (Vite 8) içinde `babel` seçeneği yok. Bunun yerine makro eklentisini `@rolldown/plugin-babel` üzerinden çalıştırın:

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> Makro eklentisi `lingui.config.js` dosyasını okur ve o olmadan başarısız olur: `lingui compile` artık gerekmese bile bu dosyayı tutun.

</Step>
</Steps>

Bileşenleriniz değişmeden çalışmaya devam eder:

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

Locale değiştirme hâlâ `i18n.activate(locale)` üzerinden yapılır ve her `useLingui()` tüketicisini günceller.

## Tam geçiş

<Steps>
<Step number={5} title="Çalışma zamanında katalog yüklemeyi kaldırın" isOptional={true}>

Mesajlar artık build sırasında derlenen Intlayer sözlüklerinden gelir. `i18n.load()` / `i18n.loadAndActivate()` çağrıları yalnızca fallback görevi görür; `i18n.load()` geliştirme ortamında bir uyarı gösterir. Bunları `i18n.activate(locale)` ile değiştirin ve `lingui compile` adımını kaldırın. Yeni mesaj id'lerini toplamak için `lingui extract` komutunu koruyun.

</Step>
<Step number={6} title="Import'ları açıkça yeniden adlandırma (isteğe bağlı)" isOptional={true}>

Vite plugin'i alias'ları zaten yönetir. Bağımlılığı açık hale getirmek için:

| Önce                                               | Sonra                                                 |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="İçeriği .content.ts dosyalarına taşıyın" isOptional={true}>

Yeni bileşenler, mevcut Lingui çağrılarının yanında yerel Intlayer içeriğini kullanabilir:

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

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

Doldurulan çeviriler Lingui kataloglarınıza geri yazılır. Yapay zeka yapılandırması için [CLI dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) bakın.

</Step>
</Steps>

## Geçişten sonra silebilecekleriniz

| Dosya / kalıp                                   | Neden artık gerekli değil                                       |
| ----------------------------------------------- | --------------------------------------------------------------- |
| `i18n.load()` / dinamik katalog import'ları     | Sözlükler Intlayer tarafından derlenir ve yüklenir.             |
| `lingui compile` ve derlenmiş `.js` katalogları | Intlayer sözlükleri doğrudan kataloglarınızdan build eder.      |
| `@lingui/vite-plugin`                           | `@intlayer/lingui/plugin` içindeki `lingui()` ile değiştirildi. |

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

<Question title="Intlayer'a geçtikten sonra Lingui mesajlarım neden kaynak metni gösteriyor?">

Çoğunlukla mesajın açık bir id'si yoktur. Lingui'nin kaynak metinden ürettiği id'ler kataloglara karşı çözülmez, bu yüzden adapter kaynak mesaja geri döner. `t({ id: "hero.title", message: "Welcome" })` veya `<Trans id="hero.title">` yazın, ardından katalogları güncellemek için `lingui extract` çalıştırın.

</Question>

<Question title="Migration'dan sonra lingui extract ve lingui compile hâlâ gerekli mi?">

`lingui extract`'ı tutun: yeni mesaj id'lerini kataloglarınıza toplamaya devam eder. Intlayer dictionary'leri doğrudan PO veya JSON kataloglarından build ettiği için `lingui compile`'ı bırakın. Makrolar hâlâ `i18n._()` çağrılarına derlenmek zorunda olduğundan `lingui.config.js` ve macro plugin'ini de koruyun.

</Question>

<Question title="Vite 8 ve @vitejs/plugin-react 6 ile @intlayer/lingui nasıl kullanılır?">

`@vitejs/plugin-react`'ın 6. sürümü `babel` seçeneğini kaldırdı, bu yüzden Lingui macro plugin'ini `@rolldown/plugin-babel` üzerinden çalıştırın ve ardından `@intlayer/lingui/plugin`'den `lingui()` ekleyin:

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Lingui compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/lingui.md)
- [İçerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md)
- [Vite ve React ile Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+react.md)
- [Intlayer görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
