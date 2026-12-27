---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 3
title: "Lynx + React i18n - Uygulamanızı çevirmek için eksiksiz kılavuz"
description: "Lynx ve React mobil uygulamasında Intlayer kurulumu: bileşen başına tipli içerik, cihaz dilini algılama ve dil seçici."
keywords:
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
  - Vite
  - React
  - Lynx
  - JavaScript
slugs:
  - doc
  - environment
  - lynx-and-react
applicationTemplate: https://github.com/aymericzip/intlayer-lynx-template
history:
  - version: 8.9.0
    date: 2026-05-04
    changes: "Solid useIntlayer API kullanımını doğrudan özellik erişimine güncelle"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init komutu ekle"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Intlayer ile Lynx and React mobile app çevirin

GitHub'da [Uygulama Şablonu](https://github.com/aymericzip/intlayer-lynx-template)'na bakın.

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-lynx-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Intlayer kullanarak uygulamanızı nasıl uluslararasılaştıracağınız"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

## Neden alternatifler yerine Intlayer?

Intlayer'ın `react-native-localize` ve `i18next`'ten farkı:

<AccordionGroup>
<Accordion header="Tam Lynx kapsamı">

**Bileşen düzeyinde içerik tanımlama**, **TypeScript desteği** ve Lynx ile React uygulamalarında uluslararasılaştırmayı (i18n) ölçeklendirmek için gereken her şey.

</Accordion>
<Accordion header="Bundle boyutu">

Build sırasında Lynx eklentisi, içeriğinizin ve yapılandırmanızın kullanmadığı Intlayer kodunu bundle'ınızdan çıkarır.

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

`intlayer fill`, eksik içeriği CI/CD'niz dahil seçtiğiniz LLM ile çevirir: yalnızca yapay zeka sağlayıcınıza ödeme yaparsınız. Intlayer ayrıca içerik çıkarmayı otomatikleştiren bir **derleyici** sunar, Intlayer Studio ise arka planda çevirir:

- [web platformu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
<Accordion header="Performans">

Bileşenlere bağlanan büyük JSON dosyaları yüklemeyi ve yeniden render'ları yavaşlatabilir. Intlayer içeriği build sırasında hazırlar.

</Accordion>
<Accordion header="Non-dev ile ölçeklendirme">

Çevirmenler ve metin yazarları metni, kendiniz barındırabileceğiniz görsel editörde veya Intlayer Studio'da düzenler. İçerik deponuzda, uzakta veya her ikisinde saklanabilir. Diğer ekip üyeleriyle gerçek zamanlı olarak birlikte çalışabilirler.

- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

![Görsel editör: uygulamada seçilmiş bir metin ve yan panelde İngilizce, Fransızca ve İspanyolca değerleri](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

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

- `intlayer` çekirdek paketini yükler
- `intlayer.config.ts` yapılandırma dosyasını oluşturur
- Intlayer tiplerini `tsconfig.json` dosyasına, `.intlayer` klasörünü `.gitignore` dosyasına ekler
- projeniz ESLint, oxlint veya Prettier kullanıyorsa Intlayer lint ve Prettier plugin'lerini kaydeder

`--interactive` ile ayrıca locale'in URL'lerinizde nasıl görüneceğini ve içeriğinizi nasıl tanımladığınızı sorar, ardından isteğe bağlı araçlar eklemenizi sağlar: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz. Tüm seçenekler ve alt komutlar için [`init` komutu referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) bakın.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız 3. adım tamamlanmıştır: oluşturulan dosyaları kontrol edin ve locale'lerinizi `intlayer.config.ts` dosyasına ekleyin. `init`, `react-intlayer` ve `lynx-intlayer` paketlerini yüklemez, bu yüzden 2. adımla devam edin.

</Step>
<Step number={2} title="Intlayer paketlerini yükleyin">

Paketleri paket yöneticinizle yükleyin:

```bash packageManager="npm"
npm install intlayer react-intlayer lynx-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer lynx-intlayer
```

```bash packageManager="bun"
bun add intlayer react-intlayer lynx-intlayer
```

### Paketler

- **intlayer**  
  Yapılandırma, sözlük içeriği, tür oluşturma ve CLI komutları için temel i18n araç takımı.

- **react-intlayer**  
  Lynx'te yerel ayarları elde etmek ve değiştirmek için kullanacağınız bağlam sağlayıcıları ve React hook'ları sağlayan React entegrasyonu.

- **lynx-intlayer**  
  Intlayer'ı Lynx paketleyici ile entegre etmek için eklentiyi sağlayan Lynx entegrasyonu.

</Step>
<Step number={3} title="Intlayer Yapılandırması Oluşturun">

Projenizin kök dizininde (veya uygun başka bir yerde) bir **Intlayer yapılandırma** dosyası oluşturun:

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... Gerektiğiniz diğer yerel ayarları ekleyin
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

Bu yapılandırma içinde şunları yapabilirsiniz:

- **Desteklenen yerel ayarlarınızın listesini** yapılandırın.
- Bir **varsayılan** yerel ayar belirleyin.
- Daha sonra daha gelişmiş seçenekler ekleyebilirsiniz (örneğin, günlükler, özel içerik dizinleri, vb.).
- Daha fazla bilgi için [Intlayer yapılandırma dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) bakın.

</Step>
<Step number={4} title="Lynx Paketleyiciye Intlayer Eklentisini Ekleyin">

Lynx ile Intlayer kullanmak için `lynx.config.ts` dosyanıza eklentiyi eklemeniz gerekir:

```ts fileName="lynx.config.ts"
import { defineConfig } from "@lynx-js/rspeedy";
import { pluginIntlayerLynx } from "lynx-intlayer/plugin";

export default defineConfig({
  plugins: [
    // ... diğer eklentiler
    pluginIntlayerLynx(),
  ],
});
```

</Step>
<Step number={5} title="Intlayer Sağlayıcısını Ekleyin">

Locale'in uygulama genelinde senkron kalması için kök bileşeninizi `react-intlayer` paketindeki `IntlayerProvider` ile sarın ve Intlayer'ın Lynx'te çalışması için `intlayerPolyfill()` fonksiyonunu çağırın:

```tsx fileName="src/index.tsx"
import { root } from "@lynx-js/react";

import { App } from "./App.js";
import { IntlayerProvider } from "react-intlayer";
import { intlayerPolyfill } from "lynx-intlayer";

intlayerPolyfill();

root.render(
  <IntlayerProvider>
    <App />
  </IntlayerProvider>
);

if (import.meta.webpackHot) {
  import.meta.webpackHot.accept();
}
```

</Step>
<Step number={6} title="İçeriğinizi Bildirin">

Projenizde herhangi bir yerde **içerik bildirim** dosyaları oluşturun (genellikle `src/` içinde), Intlayer'ın desteklediği uzantı formatlarından herhangi birini kullanarak:

- `.content.json`
- `.content.jsonc`
- `.content.json5`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`
- vb.

Örnek:

```tsx fileName="src/app.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: "React",
    subtitle: t({
      en: "on Lynx",
      fr: "sur Lynx",
      es: "en Lynx",
    }),
    description: t({
      en: "Tap the logo and have fun!",
      fr: "Appuyez sur le logo et amusez-vous!",
      es: "¡Toca el logo y diviértete!",
    }),
    hint: [
      t({
        en: "Edit",
        fr: "Modifier",
        es: "Editar",
      }),
      " src/App.tsx ",
      t({
        en: "to see updates!",
        fr: "pour voir les mises à jour!",
        es: "para ver actualizaciones!",
      }),
    ],
  },
} satisfies Dictionary;

export default appContent;
```

```json fileName="src/app.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "app",
  "content": {
    "title": "React",
    "subtitle": {
      "$t": {
        "en": "on Lynx",
        "fr": "sur Lynx",
        "es": "en Lynx"
      }
    },
    "description": {
      "$t": {
        "en": "Tap the logo and have fun!",
        "fr": "Appuyez sur le logo et amusez-vous!",
        "es": "¡Toca el logo y diviértete!"
      }
    },
    "hint": [
      {
        "$t": {
          "en": "Edit",
          "fr": "Modifier",
          "es": "Editar"
        }
      },
      " src/App.tsx ",
      {
        "$t": {
          "en": "to see updates!",
          "fr": "pour voir les mises à jour!",
          "es": "para ver actualizaciones!"
        }
      }
    ]
  }
}
```

> İçerik bildirimleri hakkında detaylar için [Intlayer'ın içerik dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) bakın.

- [Intlayer'ın içerik dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)

</Step>
<Step number={7} title="Bileşenlerinizde Intlayer'ı Kullanın">

Yerelleştirilmiş içeriği almak için alt bileşenlerde `useIntlayer` hook'unu kullanın.

```tsx fileName="src/App.tsx"
import { useCallback, useState } from "@lynx-js/react";
import { useIntlayer } from "react-intlayer";

import "./App.css";
import arrow from "./assets/arrow.png";
import lynxLogo from "./assets/lynx-logo.png";
import reactLynxLogo from "./assets/react-logo.png";
import { LocaleSwitcher } from "./components/LocaleSwitcher.jsx";

export const App = () => {
  const [alterLogo, setAlterLogo] = useState(false);
  const { title, subtitle, description, hint } = useIntlayer("app");

  const onTap = useCallback(() => {
    "background only";
    setAlterLogo(!alterLogo);
  }, [alterLogo]);

  return (
    <view>
      <view className="Background" />
      <view className="App">
        <view className="Banner">
          <view className="Logo" bindtap={onTap}>
            {alterLogo ? (
              <image src={reactLynxLogo} className="Logo--react" />
            ) : (
              <image src={lynxLogo} className="Logo--lynx" />
            )}
          </view>
          <text className="Title">{title}</text>
          <text className="Subtitle">{subtitle}</text>
        </view>
        <view className="Content">
          <image src={arrow} className="Arrow" />
          <text className="Description">{description}</text>
          <text className="Hint">
            {hint[0]}
            <text style={{ fontStyle: "italic" }}>{hint[1]}</text>
            {hint[2]}
          </text>
        </view>
        <LocaleSwitcher />
        <view style={{ flex: 1 }}></view>
      </view>
    </view>
  );
};
```

> `<text>` içeriği olduğu gibi render eder. Yalnızca string kabul eden prop'lar, örneğin `accessibility-label`, `.value` gerektirir: `accessibility-label={title.value}`.

</Step>
<Step number={8} title="Uygulama Yerel Ayarını Değiştirin">

Bileşenleriniz içinden yerel ayarları değiştirmek için `useLocale` hook'unun `setLocale` metodunu kullanabilirsiniz:

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { type FC } from "react";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales, locale } = useLocale();

  return (
    <view
      style={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
      }}
    >
      {availableLocales.map((localeEl) => (
        <text
          key={localeEl}
          style={{
            color: localeEl === locale ? "#fff" : "#888",
            fontSize: "12px",
          }}
          bindtap={() => setLocale(localeEl)}
        >
          {getLocaleName(localeEl)}
        </text>
      ))}
    </view>
  );
};
```

Bu, Intlayer içeriği kullanan tüm bileşenlerin yeniden işlenmesini tetikler, artık yeni yerel ayar için çevirileri gösterir.

> Daha fazla detay için [`useLocale` dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/useLocale.md) bakın.

- [`useLocale` dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/useLocale.md)

</Step>

</Steps>

## TypeScript'i Yapılandırın (TypeScript kullanıyorsanız)

Intlayer, otomatik tamamlama ve çeviri hatalarını yakalamayı iyileştirmek için gizli bir klasörde tür tanımlarını oluşturur (varsayılan olarak `.intlayer`):

```json5 fileName="tsconfig.json"
{
  // ... mevcut TS yapılandırmanız
  "include": [
    "src", // kaynak kodunuz
    ".intlayer/types/**/*.ts", // <-- otomatik oluşturulan türlerin dahil edildiğinden emin olun
    // ... zaten dahil ettiğiniz başka şeyler
  ],
}
```

Bu, aşağıdaki gibi özellikleri etkinleştirir:

- **Sözlük anahtarlarınız için otomatik tamamlama**.
- **Bir anahtara erişmediğinizde veya türü eşleşmediğinde uyaran tür kontrolü**.

![home.content.ts içinde TypeScript hatası: en çevirisi eksik](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

## Git Yapılandırması

`.intlayer` klasörünü Intlayer üretir, bu yüzden Git'e eklemeyin. `.gitignore` dosyanıza ekleyin:

```bash
#  Intlayer tarafından oluşturulan dosyaları yok say
.intlayer
```

### VS Code Uzantısı

VS Code için Intlayer eklentisini yükleyin:

- [VS Code Marketplace'ten Yükleyin](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Bu uzantı şunları sağlar:

- **Çeviri anahtarları için otomatik tamamlama**.
- **Eksik çeviriler için gerçek zamanlı hata algılama**.
- **Çevrilmiş içeriğin satır içi önizlemeleri**.
- **Çevirileri kolayca oluşturmak ve güncellemek için hızlı eylemler**.

![Home.tsx içindeki useIntlayer üzerinde F12, home.content.ts içerik dosyasını açar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

Uzantının nasıl kullanılacağı hakkında daha fazla detay için [Intlayer VS Code Uzantısı dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md) bakın.

- [Intlayer VS Code Uzantısı dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="ReactLynx uygulamasında react-intlayer hook'larını kullanabilir miyim?">

Evet. `intlayer`, `react-intlayer` ve `lynx-intlayer` paketlerini kurun, `lynx.config.ts`'e `pluginIntlayerLynx()` ekleyin ve kök bileşeni `IntlayerProvider` ile sarın. Bileşenler bundan sonra React web uygulamasındaki gibi `useIntlayer` ve `useLocale` çağırır. Değerleri `<text>` elemanlarının içinde render edin ve `accessibility-label` gibi yalnızca string kabul eden prop'lar için `.value` kullanın.

</Question>

<Question title="Lynx uygulamasında intlayerPolyfill() neden gerekli?">

Lynx runtime'ı, Intlayer ve bağımlılıklarının bir tarayıcıdan beklediği API'lerden yoksun olabilir. `lynx-intlayer`'dan `intlayerPolyfill()`, eksikse `structuredClone` ekler; `window` bunlar olmadan varsa `window.addEventListener`, `removeEventListener` ve `postMessage`'ın no-op sürümlerini de ekler. Entry dosyanızda `root.render()`'dan önce bir kez çağırın.

</Question>

<Question title="Lynx uygulamasının varsayılan dili nasıl ayarlanır?">

`intlayer.config.ts` içinde `internationalization.defaultLocale` ayarlayın. Başlangıçta, örneğin native host'unuzun uygulamaya verdiği bir değerden seçmek için onu provider'a verin:

```tsx fileName="src/index.tsx"
<IntlayerProvider defaultLocale="fr">
  <App />
</IntlayerProvider>
```

Kullanıcılar daha sonra `useLocale`'den `setLocale` ile dili değiştirebilir.

</Question>

</FAQ>

## Daha Fazla Gidin

- [Intlayer Görsel Düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
