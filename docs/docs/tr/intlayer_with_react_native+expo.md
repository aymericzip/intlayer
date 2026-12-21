---
createdAt: 2025-09-07
updatedAt: 2026-12-20
priority: 9
title: "Expo + React Native i18n: eksiksiz çeviri rehberi"
description: "Expo ve React Native'de Intlayer kurulumu: bileşen başına tipli içerik, cihaz dilini algılama, dil seçici ve Metro ile bundling."
keywords:
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
  - React Native
  - Expo
  - JavaScript
slugs:
  - doc
  - environment
  - react-native-and-expo
applicationTemplate: https://github.com/aymericzip/intlayer-react-native-template
applicationShowcase: https://intlayer-react-native.vercel.app
history:
  - version: 9.12.0
    date: 2026-12-12
    changes: "Web'de yayınlanan uygulamalar için yerelleştirilmiş Expo Router linkleri eklendi"
  - version: 9.0.0
    date: 2026-06-25
    changes: "Sağlayıcıları ve hook'ları doğrudan react-native-intlayer'dan içe aktarın; react-intlayer artık doğrudan bağımlılık olarak gerekli değildir"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init komutu ekle"
  - version: 6.1.6
    date: 2025-10-02
    changes: "Debug bölümü eklendi"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmişi başlat"
author: aymericzip
---

# Expo ve React Native uygulamanızı çevirin

<Tabs defaultTab="code">
  <Tab label="Kod" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-native-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://intlayer-react-native.vercel.app"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo - intlayer-react-native-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## İçindekiler

<TOC/>

## Neden alternatifler yerine Intlayer?

`react-native-localize` veya `i18next` gibi ana çözümlerle karşılaştırıldığında Intlayer, aşağıdaki gibi entegre optimizasyonlarla gelen bir çözümdür:

<AccordionGroup>
<Accordion header="Tam React Native kapsamı">

Intlayer, **bileşen düzeyinde içerik kapsamı**, **TypeScript desteği** ve mobil uygulamalarda uluslararasılaştırmayı (i18n) ölçeklendirmek için gereken tüm özellikleri sunarak React Native ve Expo ile mükemmel çalışacak şekilde optimize edilmiştir.

</Accordion>
<Accordion header="Sürdürülebilirlik">

Uygulamanızın içeriğinin kapsamını belirlemek, büyük ölçekli uygulamalar için **bakımı kolaylaştırır**. İçerik kod tabanınızın tamamını gözden geçirmenin zihinsel yükü olmadan, tek bir özellik klasörünü çoğaltabilir veya silebilirsiniz. Ayrıca Intlayer, içeriğinizin doğruluğunu sağlamak için **tamamen tiplendirilmiş (fully typed)tır**.

</Accordion>
<Accordion header="Yapay Zeka Temsilcisi">

İçeriğin bir arada konumlandırılması **Büyük Dil Modellerinin (LLM'ler) ihtiyaç duyduğu bağlamı azaltır**. Intlayer ayrıca eksik çevirileri test etmek için **CLI** gibi bir araç paketiyle birlikte gelir; **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)** ve **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**, geliştirici deneyimini (DX) yapay zeka ajanları için daha da sorunsuz hale getirmek için.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)

</Accordion>
<Accordion header="Otomasyon">

Maliyeti AI sağlayıcınıza ait olmak üzere seçtiğiniz LLM'yi kullanarak CI/CD işlem hattınızda çeviri yapmak için otomasyonu kullanın. Intlayer ayrıca içerik çıkarmayı otomatikleştirmek için bir **derleyici** ve **arka planda çeviri yapmaya** yardımcı olacak bir [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) sunar.

- [web platformu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Accordion>
<Accordion header="Performans">

Büyük JSON dosyalarını bileşenlere bağlamak performans ve tepkime sorunlarına yol açabilir. Intlayer, içerik yüklemenizi derleme sırasında optimize eder.

</Accordion>
<Accordion header="Non-dev ile ölçeklendirme">

Bir i18n çözümünden çok daha fazlası olan Intlayer, **kendi kendine barındırılan bir [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)** ve **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)** çok dilli içeriğinizi **gerçek zamanlı** olarak yönetmenize yardımcı olarak çevirmenler, metin yazarları ve diğer ekip üyeleriyle işbirliğini kusursuz hale getirir. İçerik yerel olarak ve/veya uzaktan depolanabilir.

- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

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

- stack'inize uygun Intlayer paketlerini yükler
- `intlayer.config.ts` yapılandırma dosyasını oluşturur
- Intlayer tiplerini `tsconfig.json` dosyasına, `.intlayer` klasörünü `.gitignore` dosyasına ekler
- Intlayer Metro plugin'ini `metro.config.js` dosyasına ekler, gerekirse dosyayı oluşturur
- projeniz ESLint, oxlint veya Prettier kullanıyorsa Intlayer lint ve Prettier plugin'lerini kaydeder

`--interactive` ile ayrıca içeriğinizi nasıl tanımladığınızı sorar, ardından isteğe bağlı araçlar eklemenizi sağlar: AI ile çeviri, GitHub Actions workflow'ları, agent skill'leri, MCP sunucusu, VS Code eklentisi ve Studio.

> AI agent'ları ve CI job'ları prompt'lara yanıt veremez: `npx intlayer init` komutunu `--interactive` olmadan çalıştırın.

Komut zaten kurulu olanı atlar, bu yüzden güvenle yeniden çalıştırabilirsiniz. Tüm seçenekler ve alt komutlar için [`init` komutu referansına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md) bakın.

- [`init` komutu referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/init.md)

`init` komutunu çalıştırdıysanız 2-4. adımlar tamamlanmıştır: oluşturulan dosyaları kontrol edin, locale'lerinizi `intlayer.config.ts` dosyasına ekleyin ve 5. adımla devam edin.

</Step>
<Step number={2} title="Intlayer paketlerini yükleyin">

Paketleri paket yöneticinizle yükleyin:

```bash packageManager="npm"
npm install intlayer react-native-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer react-native-intlayer
```

```bash packageManager="yarn"
yarn add intlayer react-native-intlayer
```

```bash packageManager="bun"
bun add intlayer react-native-intlayer
```

### Paketler

- **intlayer**  
  Yapılandırma, sözlük içeriği, tür oluşturma ve CLI komutları için çekirdek i18n araç takımı.

- **react-native-intlayer**  
  React Native entegrasyonu, yerel ayarları elde etmek ve değiştirmek için kullanacağınız bağlam sağlayıcıları ve React kancalarını, React Native polyfill'lerini ve Intlayer'ı React Native paketleyici ile entegre etmek için Metro eklentisini sağlar. `react-intlayer`'dan her şeyi yeniden dışa aktarır, bu nedenle bir React Native uygulamasında yalnızca bu tek pakete ihtiyaç duyarsınız.

</Step>
<Step number={3} title="Intlayer Yapılandırması Oluşturma">

### Mimari

Bu mimaride, `react-native-intlayer`, ekranlar ve bileşenler genelinde çevirileri yönetmek için kök `IntlayerProvider` ve React Native hook'ları sağlar. İçerik bildirimleri bileşenlerinin yanında bulunur.

```bash
.
├── src
│   ├── app
│   │   ├── _layout.tsx               # Root layout with IntlayerProvider
│   │   └── index.tsx
│   └── components
│       ├── HomeScreen.content.ts
│       ├── HomeScreen.tsx
│       └── LocaleSwitcher.tsx
├── app.json
├── intlayer.config.ts
├── metro.config.js
├── package.json
└── tsconfig.json
```

### Yapılandırma

Proje kökünüzde (veya uygun herhangi bir yerde), bir **Intlayer yapılandırma** dosyası oluşturun. Şöyle görünebilir:

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
/**
 * Eğer Locales türleri mevcut değilse, tsconfig.json'da moduleResolution'ı "bundler" olarak ayarlamayı deneyin
 */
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
- Daha sonra, daha gelişmiş seçenekler ekleyebilirsiniz (örneğin, günlükler, özel içerik dizinleri, vb.).
- Daha fazla bilgi için [Intlayer yapılandırma dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) bakın.

</Step>
<Step number={4} title="Metro Eklentisini Ekleyin">

Metro, Expo ve React Native'in bundler'ıdır. Intlayer eklentisini `metro.config.js` dosyanıza ekleyin:

```js fileName="metro.config.js"
const { getDefaultConfig } = require("expo/metro-config");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig);
})();
```

> `configMetroIntlayer` bir promise döndürür, çünkü sözlükleri Metro başlarken build eder. `configMetroIntlayerSync` bu build'i atlar; bu yüzden onu yalnızca Metro'dan önce `npx intlayer build` çalıştırıyorsanız kullanın.

> Metro, bir `.content` dosyası değiştiğinde sözlükleri yeniden build etmez. Geliştirme sırasında `npx intlayer watch` komutunu ikinci bir terminalde çalışır durumda tutun.

</Step>
<Step number={5} title="Intlayer Sağlayıcısını Ekleyin">

Uygulamanız genelinde kullanıcı dilini senkronize tutmak için, kök bileşeninizi `react-native-intlayer`'dan gelen `IntlayerProvider` bileşeni ile sarmanız gerekir.

> Her zaman `react-native-intlayer`'dan içe aktarın. Onun `IntlayerProvider`'ı, Intlayer tarafından kullanılan web API'si için polyfill'leri içerir ve paket, `react-intlayer`'dan tüm hook'ları ve yardımcı programları yeniden dışa aktarır.

Cihaz dili `expo-localization` ile okunur:

```bash
npx expo install expo-localization
```

```tsx fileName="src/app/_layout.tsx" codeFormat={["typescript", "esm"]}
import { getLocales } from "expo-localization";
import { Stack } from "expo-router";
import { type FC } from "react";
import { IntlayerProvider } from "react-native-intlayer";

const getDeviceLocale = () => getLocales()[0]?.languageTag;

const RootLayout: FC = () => (
  <IntlayerProvider defaultLocale={getDeviceLocale()}>
    <Stack />
  </IntlayerProvider>
);

export default RootLayout;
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

> **Expo Router (web): `.content.*` dosyalarını `app/` dizininin dışında tutun.** Expo Router, `app/` içindeki her JavaScript/TypeScript dosyasını bir rota olarak ele alır. Web'de rota keşfi doğrudan dosya sistemini tarar ve Metro'nun `resolver.blockList` ayarını **dikkate almaz**, bu nedenle aynı konumdaki `*.content.ts` bir rota olarak kaydedilir. `app/(tabs)/_layout.content.ts` gibi bir dosya bir düzen (layout) olarak bile ayrıştırılır (`.content` kısmı bir platform eki olarak okunur), bu da gerçek `_layout.tsx` ile çakışır ve şu hatayı fırlatır:
>
> ```
> The layouts "./(tabs)/_layout.content.ts" and "./(tabs)/_layout.tsx" conflict on the route "/(tabs)/_layout.content". Remove or rename one of these files.
> ```
>
> Bildirimlerinizi `app/` dışında bir dizine yerleştirin (örneğin `content/` veya `src/content/`). Intlayer, `.content.*` dosyalarını projede herhangi bir yerde keşfeder ve sözlüklere kendi `key` değerleri üzerinden atıfta bulunulur, bu nedenle içe aktarma değişikliklerine gerek yoktur. Yerel uygulamalarda bu gerekli değildir (Metro'nun `blockList` ayarı bunları zaten gizler), ancak `app/` dışı bir dizin kullanmak her iki platformun da çalışmasını sağlar.

Örnek:

```typescript fileName="src/components/HomeScreen.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeScreenContent = {
  key: "home-screen",
  content: {
    title: t({
      en: "Welcome!",
      fr: "Bienvenue!",
      es: "¡Bienvenido!",
    }),
  },
} satisfies Dictionary;

export default homeScreenContent;
```

```json fileName="src/components/HomeScreen.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home-screen",
  "content": {
    "title": {
      "nodeType": "translation",
      "translation": {
        "en": "Welcome!",
        "fr": "Bienvenue!",
        "es": "¡Bienvenido!"
      }
    }
  }
}
```

> İçerik bildirimleri hakkında detaylar için [Intlayer'ın içerik dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md) bakın.

- [Intlayer'ın içerik dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md)

</Step>
<Step number={7} title="Bileşenlerinizde Intlayer'ı Kullanın">

Alt bileşenlerde yerelleştirilmiş içerik almak için `useIntlayer` kancasını kullanın.

### Örnek

```tsx fileName="src/components/HomeScreen.tsx" codeFormat={["typescript", "esm"]}
import { type FC } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useIntlayer } from "react-native-intlayer";

export const HomeScreen: FC = () => {
  const { title } = useIntlayer("home-screen");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
  },
});
```

```tsx fileName="src/app/index.tsx" codeFormat={["typescript", "esm"]}
export { HomeScreen as default } from "@/components/HomeScreen";
```

> `Text` içeriği olduğu gibi render eder. Yalnızca string kabul eden prop'lar, örneğin `placeholder`, `accessibilityLabel` veya bir `Button`'ın `title` prop'u, `.value` gerektirir; örneğin `accessibilityLabel={title.value}`.

> Eğer uygulamanız zaten mevcutsa, binlerce bileşeni bir saniye içinde dönüştürmek için [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)'ı [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md) ile birlikte kullanabilirsiniz.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)
- [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)

</Step>
<Step number={8} title="Uygulama Yerel Ayarını Değiştirin" isOptional={true}>

Bileşenlerinizden yerel ayarları değiştirmek için, `useLocale` kancasının `setLocale` metodunu kullanabilirsiniz:

```tsx fileName="src/components/LocaleSwitcher.tsx" codeFormat={["typescript", "esm"]}
import { type FC } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { getLocaleName } from "intlayer";
import { useLocale } from "react-native-intlayer";

export const LocaleSwitcher: FC = () => {
  const { setLocale, availableLocales } = useLocale();

  return (
    <View style={styles.container}>
      {availableLocales.map((locale) => (
        <TouchableOpacity
          key={locale}
          style={styles.button}
          onPress={() => setLocale(locale)}
        >
          <Text style={styles.text}>{getLocaleName(locale)}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: "#ddd",
  },
  text: {
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
});
```

Bu, Intlayer içeriği kullanan tüm bileşenlerin yeniden işlenmesini tetikler, artık yeni yerel ayar için çevirileri gösterir.

> Daha fazla detay için [`useLocale` dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/useLocale.md) bakın.

- [`useLocale` dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/useLocale.md)

> iOS ve Android'de `getLocaleName`, Debug bölümündeki polyfill'leri ekleyene kadar dil kodunu (`fr`) döndürür.

### Yeniden başlatmadan sonra dili korumak

iOS ve Android'de `setLocale` ile seçilen dil bellekte tutulur ve uygulama yeniden başlatıldığında kaybolur. Korumak için onu örneğin AsyncStorage ile saklayın ve provider'a geri verin:

```bash
npx expo install @react-native-async-storage/async-storage
```

```tsx fileName="src/app/_layout.tsx" codeFormat={["typescript", "esm"]}
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { Stack } from "expo-router";
import { type FC, useEffect, useState } from "react";
import { IntlayerProvider } from "react-native-intlayer";

const LOCALE_STORAGE_KEY = "locale";

const getDeviceLocale = () => getLocales()[0]?.languageTag;

const RootLayout: FC = () => {
  const [locale, setLocale] = useState<string>();

  useEffect(() => {
    AsyncStorage.getItem(LOCALE_STORAGE_KEY).then((storedLocale) => {
      if (storedLocale) setLocale(storedLocale);
    });
  }, []);

  const saveLocale = (newLocale: string) => {
    setLocale(newLocale);
    AsyncStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
  };

  return (
    <IntlayerProvider
      locale={locale}
      defaultLocale={getDeviceLocale()}
      setLocale={saveLocale}
    >
      <Stack />
    </IntlayerProvider>
  );
};

export default RootLayout;
```

</Step>
<Step number={9} title="Expo Router Linklerini Yerelleştirin" isOptional={true}>

iOS ve Android'de `setLocale` yeterlidir: ekranların görünür bir URL'si yoktur. Uygulamayı web'de de yayınlıyorsanız Expo Router route'ları URL'ye dönüşür. Her dilin paylaşılabilir ve indekslenebilir kendi sayfası olması için dili URL'ye ekleyin (`/fr/about`). Aynı URL'ler mobilde deep link ile uygulamayı açar.

Expo Router'da isteğe bağlı route segmenti yoktur, bu yüzden her URL dili taşır. `prefix-all` routing modunu ayarlayın:

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-all",
  },
};

export default config;
```

Ekranlarınızı `src/app/[locale]/` altına taşıyın, dili URL'den okuyun ve `/` adresini kullanıcının diline yönlendirin:

```bash
src/app
├── _layout.tsx        # IntlayerProvider, dil URL'den okunur
├── index.tsx          # / adresini /en, /fr... adresine yönlendirir
└── [locale]
    ├── index.tsx
    └── about.tsx
```

```tsx fileName="src/app/_layout.tsx" codeFormat={["typescript", "esm"]}
import { getLocales } from "expo-localization";
import { Stack, useGlobalSearchParams } from "expo-router";
import { type FC } from "react";
import { IntlayerProvider } from "react-native-intlayer";

const getDeviceLocale = () => getLocales()[0]?.languageTag;

const RootLayout: FC = () => {
  // URL'deki dil (`/fr/about`), `/` üzerinde undefined
  const { locale } = useGlobalSearchParams<{ locale?: string }>();

  return (
    <IntlayerProvider locale={locale} defaultLocale={getDeviceLocale()}>
      <Stack />
    </IntlayerProvider>
  );
};

export default RootLayout;
```

```tsx fileName="src/app/index.tsx" codeFormat={["typescript", "esm"]}
import { Redirect } from "expo-router";
import { localizeHref } from "intlayer";
import { useLocale } from "react-native-intlayer";

const Index = () => {
  const { locale } = useLocale();

  return <Redirect href={localizeHref("/", locale)} />;
};

export default Index;
```

Ardından linklerinizi yerelleştirin. Üç yaklaşımdan birini seçin: küçük bir bileşen (en hafifi), `localize()` (router'ın tiplerini korur) veya Metro plugin'inin `navigation` seçeneği (import değişikliği gerektirmez, mevcut uygulamalar için).

<Tabs group="localized-link">
  <Tab label="Bileşen" value="component">

Hedefini `localizeHref` ile yerelleştiren bir bileşen:

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat={["typescript", "esm"]}
import { Link, type LinkProps } from "expo-router";
import { localizeHref } from "intlayer";
import { type FC } from "react";
import { useLocale } from "react-native-intlayer";

type LocalizedLinkProps = Omit<LinkProps, "href"> & { href: string };

export const LocalizedLink: FC<LocalizedLinkProps> = ({ href, ...props }) => {
  const { locale } = useLocale();

  return <Link {...props} href={localizeHref(href, locale)} />;
};
```

- Harici linkler, göreli yollar (`#faq`, `../`) ve dosyalar (`/logo.png`) olduğu gibi kalır.

Kodda hedefi aynı şekilde yerelleştirin. Aşağıdaki hook ile `router.push("/about")` `/fr/about` adresine gider:

```tsx fileName="src/hooks/useLocalizedRouter.ts" codeFormat={["typescript", "esm"]}
import { useRouter } from "expo-router";
import { localizeHref } from "intlayer";
import { useLocale } from "react-native-intlayer";

export const useLocalizedRouter = () => {
  const router = useRouter();
  const { locale } = useLocale();

  return {
    ...router,
    push: (href: string) => router.push(localizeHref(href, locale)),
    replace: (href: string) => router.replace(localizeHref(href, locale)),
  };
};
```

  </Tab>
  <Tab label="localize()" value="localize">

`Link` (`expo-router`) bileşenini `localize` ile sarın: props ve tipler korunur, dahili URL'ler ise mevcut dile göre yerelleştirilir. `/about` bağlantısına dokunan Fransızca konuşan bir kullanıcı `/fr/about` sayfasına gider.

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat={["typescript", "esm"]}
import { Link } from "expo-router";
import { localize } from "react-native-intlayer/navigation";

export const LocalizedLink = localize(Link);
```

- Harici linkler, göreli yollar (`#faq`, `../`) ve dosyalar (`/logo.png`) olduğu gibi kalır.
- Başka bir dile link vermek için `locale` geçin: `<LocalizedLink href="/about" locale="es">` `/es/about` adresine gider. Dil URL'de olduğunda dili `setLocale` yerine bu şekilde değiştirin: `pathname` değeri `usePathname()` ile alınan `<LocalizedLink href={pathname} locale="es">` mevcut sayfada kalır.
- Nesne biçimindeki href'ler route'larını korur: `{ pathname: "/[locale]/users/[id]", params: { id } }` `locale` parametresini alır. Typed routes etkinken Expo, dinamik route'lar için bu biçimi zorunlu kılar.

`localize` router'ı da sarar. Aşağıdaki hook ile `router.push("/about")` `/fr/about` adresine gider:

```tsx fileName="src/hooks/useLocalizedRouter.ts" codeFormat={["typescript", "esm"]}
import { useRouter } from "expo-router";
import { localize } from "react-native-intlayer/navigation";

export const useLocalizedRouter = localize(useRouter);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

`navigation` seçeneği, Metro bundle oluştururken yalnızca sizin kodunuzda `Link`, `Redirect`, `useRouter` ve `router` (`expo-router`) öğelerini yerelleştirir: import'lar değişmez ve `<Link href="/about">` `/fr/about` adresine gider.

```js fileName="metro.config.js"
const { getDefaultConfig } = require("expo/metro-config");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig, { navigation: true });
})();
```

Plugin ile linkler mevcut dili izler. Başka bir dile giden link için, örneğin bir dil değiştiricide, `localize()` ve onun `locale` prop'unu kullanın (önceki sekme).

  </Tab>
</Tabs>

</Step>

</Steps>

## TypeScript Yapılandırma (TypeScript kullanıyorsanız)

Intlayer, otomatik tamamlama ve çeviri hatalarını yakalamak için gizli bir klasörde (.intlayer varsayılan olarak) tür tanımlarını oluşturur:

```json5 fileName="tsconfig.json"
{
  // ... mevcut TS yapılandırmanız
  "include": [
    "src", // kaynak kodunuz
    ".intlayer/types/**/*.ts", // <-- otomatik olarak oluşturulan türlerin dahil edildiğinden emin olun
    // ... zaten dahil ettiğiniz başka şeyler
  ],
}
```

Bu, aşağıdaki gibi özellikleri etkinleştirir:

- **Sözlük anahtarlarınız için otomatik tamamlama**.
- **Var olmayan bir anahtara eriştiğinizde veya türü eşleşmediğinde sizi uyaran tür kontrolü**.

## Git Yapılandırma

Intlayer tarafından otomatik olarak oluşturulan dosyaları göndermekten kaçınmak için, `.gitignore`'nize aşağıdakileri ekleyin:

```bash
# Intlayer tarafından oluşturulan dosyaları yok say
.intlayer
```

## VS Code Uzantısı

Intlayer ile geliştirme deneyiminizi geliştirmek için, resmi **Intlayer VS Code Uzantısı**'nı kurabilirsiniz.

- [VS Code Marketplace'ten Kurun](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Bu uzantı şunları sağlar:

- **Çeviri anahtarları için otomatik tamamlama**.
- **Eksik çeviriler için gerçek zamanlı hata algılama**.
- **Çevrilmiş içeriğin satır içi önizlemeleri**.
- **Çevirileri kolayca oluşturmak ve güncellemek için hızlı eylemler**.

Uzantının nasıl kullanılacağı hakkında daha fazla detay için, [Intlayer VS Code Uzantısı dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md) bakın.

- [Intlayer VS Code Uzantısı dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)

## Debug

Kontrol Listesi:

- `intlayer` ve `react-native-intlayer`'ın en son sürümlerini kullanın.
- React Native'in JavaScript motoru Hermes, `Intl.DisplayNames` ve `Intl.ListFormat`'ı uygulamaz. Bunlar olmadan `getLocaleName` dil kodunu döndürür (`Français` yerine `fr`). FormatJS polyfill'lerini kurun:

```bash
npx expo install @formatjs/intl-getcanonicallocales @formatjs/intl-locale @formatjs/intl-displaynames @formatjs/intl-listformat
```

Ardından bunları, tanımladığınız her dilin verileriyle birlikte `src/app/_layout.tsx` dosyasının en üstünde içe aktarın:

```ts fileName="src/app/_layout.tsx"
import "@formatjs/intl-getcanonicallocales/polyfill";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
import "@formatjs/intl-displaynames/locale-data/en";
import "@formatjs/intl-displaynames/locale-data/fr";
import "@formatjs/intl-displaynames/locale-data/es";
import "@formatjs/intl-listformat/polyfill";
import "@formatjs/intl-listformat/locale-data/en";
import "@formatjs/intl-listformat/locale-data/fr";
import "@formatjs/intl-listformat/locale-data/es";
```

- Modüller çözümlenemezse Metro yapılandırmanızı (resolver takma adları, asset eklentileri, `tsconfig` yolları) doğrulayın.

## Daha Fazla İlerleyin

- [Intlayer Görsel Düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)

**Intlayer** ile tam güçlendirilmiş i18n ile **React Native** uygulamalarınızı oluşturmanın keyfini çıkarın!

## Sıkça Sorulan Sorular

<FAQ>

<Question title="React Native veya Expo uygulamasını uluslararasılaştırmak için hangi farklı çözümler mevcuttur?">

- **`i18n-js`** ve `expo-localization`: tarihsel ikili, tip desteği olmayan düz bir mesaj nesnesi.
- **`react-i18next`**: React ekosisteminin standardı, JSON ad alanları çalışma zamanında yüklenir.
- **`Intlayer`**: en gelişmiş çözüm. İçerik codebase'inizin herhangi bir yerinde tanımlanır ([her bileşenin yanında veya merkezi olarak](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md)) ve Metro eklentisi tarafından build sırasında derlenir; tamamen tiplidir, AI çevirisi, görsel editör ve Intlayer Studio sunar.

Mobilde tüm içerik uygulamanın binary dosyasına girer. Bileşeninin yanında tanımlanan içerik, özelliği sildiğinizde onunla birlikte kaybolur ve tipli anahtarlar yanlış bir anahtarı derleme sırasında yakalar. Bkz. [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md).

- [neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md)

</Question>
<Question title="i18n React Native paket boyutuma ne kadar ekler?">

İçeriğiniz, her katalogda olduğu gibi uygulamanın binary dosyasına girer: her sözlük, `intlayer.config.ts` içinde tanımlanan her dilde. Web'de kullanılmayan anahtarları ve dilleri kaldıran [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) henüz Metro ile çalışmıyor; bu yüzden yalnızca yayınladığınız dilleri tanımlayın.

- [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)

</Question>
<Question title="i18n-js veya react-i18next'ten bileşenlerimi yeniden yazmadan geçiş yapabilir miyim?">

Evet. [react-i18next geçiş kılavuzunu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_react-i18next_to_intlayer.md) izleyin veya uyumluluk adaptörlerini kullanın.

- [i18n-js migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/i18n-js.md)
- [react-i18next geçiş kılavuzunu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_react-i18next_to_intlayer.md)
- [i18n kütüphaneleri için Intlayer uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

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

Tam otomatik bir akış için [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) derleme sırasında aynı işlemi yapar ve sözlükleri her değişiklikte otomatik üretir.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

</Question>
<Question title="Hangi editör ve AI aracı araçları mevcuttur?">

Beş araç, hepsi isteğe bağlı:

- **[VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)**: bir `useIntlayer` anahtarından onu tanımlayan içerik dosyasına atlayın, bileşenden içerik çıkarın ve komut paletinden build, fill, test, push ve pull komutlarını çalıştırın.
- **[LSP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**: LSP destekleyen tüm editörlerde tanıma gitme, tüm referansları bulma, çevrilmiş değerlerin fareyle üzerine gelindiğinde önizlemesi ve otomatik tamamlama. `i18next`, `react-i18next`, `next-intl` ve `use-intl` çağrılarını da çözer.
- **[MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)**: Intlayer dokümantasyonunu ve CLI'sini Cursor, VS Code, Claude Desktop, Claude Code ve ChatGPT'ye sunar.
- **[Ajan becerileri (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**: `intlayer-config`, `intlayer-cli` ve `intlayer-content` gibi odaklanmış beceriler.
- **[ESLint eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md)**: `no-raw-text` kuralı doğrudan kodlanmış metinleri işaretler.

</Question>
<Question title="Intlayer Expo ve Metro paketleyicisi ile çalışır mı?">

Evet. Adım 4, sözlüklerinizi Metro başlarken build eden Metro eklentisini ekler. Metro, bir `.content` dosyası değiştiğinde onları yeniden build etmez; bu yüzden geliştirme sırasında `npx intlayer watch` komutunu çalışır durumda tutun. Hem Expo Go'da hem de development build'lerde çalışır.

</Question>
<Question title="Cihaz dilini nasıl algılarım?">

Adım 5'teki gibi `expo-localization` ile okuyun ve `IntlayerProvider`'a `defaultLocale` olarak iletin. `en-US` gibi bir etiket `en` olarak çözülür ve tanımlamadığınız bir dil varsayılan dilinize geri döner. Adım 8, kullanıcının seçimini yeniden başlatmadan sonra nasıl koruyacağınızı gösterir.

</Question>
<Question title="Çalışma zamanında uygulama dilini nasıl değiştirebilirim?">

Adım 8 bunu kapsar. `useLocale` aktif dili, bildirilen dilleri ve bir ayarlayıcıyı açığa çıkarır; içerik okuyan bileşenler yeniden başlatma olmadan güncellenir.

</Question>
<Question title="Arapça veya İbranice gibi sağdan sola dilleri nasıl desteklerim?">

`getHTMLTextDir` ile dilin sağdan sola olduğunu kontrol edin ve React Native `I18nManager` ile yönü uygulayın.

</Question>
<Question title="Uygulamayı AI ile otomatik olarak nasıl çevirebilirim?">

`npx intlayer fill` komutunu çalıştırın. Eksik çevirileri seçtiğiniz LLM ile kendi sağlayıcınız ve API anahtarınızı kullanarak tamamlar ve `--git-diff` işlemi daldaki değişikliklerle sınırlar. Bkz. [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) ve [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md).

- [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)
- [CI/CD entegrasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md)

</Question>
<Question title="Intlayer çoğulları, cinsiyeti ve zengin metni (rich text) destekliyor mu?">

Evet: [çoğul biçimleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md), [cinsiyete dayalı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md), koşullar, [eklemeler (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md) ve [biçimlendiriciler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md).

- [çoğul biçimleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/plurial.md)
- [cinsiyete dayalı içerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md)
- [eklemeler (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md)
- [Intlayer'da Markdown içeriği](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md)
- [biçimlendiriciler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/formatters.md)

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
