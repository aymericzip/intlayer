---
createdAt: 2025-06-18
updatedAt: 2026-12-20
priority: 9
title: "i18n Expo + React Native: hướng dẫn dịch đầy đủ"
description: "Thiết lập Intlayer trong Expo và React Native: nội dung có kiểu theo component, nhận diện ngôn ngữ thiết bị, bộ chuyển ngôn ngữ và bundling bằng Metro."
keywords:
  - Quốc tế hóa
  - Tài liệu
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
    changes: "Thêm link Expo Router đã bản địa hóa cho ứng dụng deploy lên web"
  - version: 9.0.0
    date: 2026-06-25
    changes: "Nhập provider và hook trực tiếp từ react-native-intlayer; react-intlayer không còn cần thiết như một phụ thuộc trực tiếp"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Thêm lệnh init"
  - version: 6.1.6
    date: 2025-10-02
    changes: "Thêm phần debug"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Khởi tạo lịch sử"
author: aymericzip
---

# Dịch ứng dụng Expo và React Native của bạn

<Tabs defaultTab="code">
  <Tab label="Mã nguồn" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-native-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - Cách quốc tế hóa ứng dụng của bạn bằng Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Bản demo" value="demo">

<iframe
  src="https://intlayer-react-native.vercel.app"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Bản demo - intlayer-react-native-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## Mục lục

<TOC/>

## Tại sao Intlayer thay thế các lựa chọn thay thế?

So với các giải pháp chính như `react-native-localize` hay `i18next`, Intlayer là giải pháp đi kèm với các tính năng tối ưu hóa tích hợp như:

<AccordionGroup>
<Accordion header="Phạm vi bảo hiểm đầy đủ của React Native">

Intlayer được tối ưu hóa để hoạt động hoàn hảo với React Native và Expo bằng cách cung cấp **phạm vi nội dung cấp thành phần**, **hỗ trợ TypeScript** và tất cả các tính năng cần thiết để mở rộng quy mô quốc tế hóa (i18n) trong ứng dụng di động.

</Accordion>
<Accordion header="Khả năng bảo trì">

Xác định phạm vi nội dung ứng dụng của bạn **tạo điều kiện bảo trì** cho các ứng dụng quy mô lớn. Bạn có thể sao chép hoặc xóa một thư mục tính năng mà không phải lo lắng về việc xem lại toàn bộ cơ sở mã nội dung của mình. Ngoài ra, Intlayer **được nhập đầy đủ** để đảm bảo tính chính xác cho nội dung của bạn.

</Accordion>
<Accordion header="Đại lý AI">

Nội dung cùng định vị **giảm ngữ cảnh cần thiết** của Mô hình ngôn ngữ lớn (LLM). Intlayer cũng đi kèm một bộ công cụ, chẳng hạn như **CLI** để kiểm tra các bản dịch bị thiếu,**[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)** và **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**, để giúp trải nghiệm của nhà phát triển (DX) trở nên mượt mà hơn nữa đối với các tác nhân AI.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)

</Accordion>
<Accordion header="Tự động hóa">

Sử dụng tính năng tự động hóa để dịch trong quy trình CI/CD của bạn bằng cách sử dụng LLM mà bạn chọn với chi phí do nhà cung cấp AI của bạn chi trả. Intlayer cũng cung cấp **trình biên dịch** để tự động trích xuất nội dung cũng như [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md) để giúp **dịch ở chế độ nền**.

- [nền tảng web](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
<Accordion header="Hiệu suất">

Việc kết nối các tệp JSON lớn với các thành phần có thể dẫn đến các vấn đề về hiệu suất và khả năng phản hồi. Intlayer tối ưu hóa việc tải nội dung của bạn tại thời điểm build.

</Accordion>
<Accordion header="Mở rộng quy mô không có nhà phát triển">

Không chỉ là giải pháp i18n, Intlayer còn cung cấp **[trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)** tự lưu trữ và **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)** để giúp bạn quản lý nội dung đa ngôn ngữ của mình trong **thời gian thực**, giúp việc cộng tác với người dịch, người viết quảng cáo và các thành viên khác trong nhóm trở nên liền mạch. Nội dung có thể được lưu trữ cục bộ và/hoặc từ xa.

- [trình chỉnh sửa trực quan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="Thiết lập nhanh với `intlayer init`">

Chạy lệnh `init` tại thư mục gốc của dự án:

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

Lệnh này phát hiện framework và trình quản lý gói của bạn, sau đó:

- cài đặt các gói Intlayer phù hợp với stack của bạn
- tạo tệp cấu hình `intlayer.config.ts`
- thêm các kiểu của Intlayer vào `tsconfig.json` và `.intlayer` vào `.gitignore`
- thêm plugin Metro của Intlayer vào `metro.config.js`, tạo tệp này nếu cần
- đăng ký các plugin lint và Prettier của Intlayer nếu dự án của bạn dùng ESLint, oxlint hoặc Prettier

Với `--interactive`, lệnh còn hỏi bạn khai báo nội dung ra sao, sau đó cho phép bạn thêm các công cụ tùy chọn: dịch bằng AI, workflow GitHub Actions, skills cho agent, máy chủ MCP, tiện ích mở rộng VS Code và Studio.

> AI agent và job CI không thể trả lời các câu hỏi tương tác: hãy chạy `npx intlayer init` mà không có `--interactive`.

Lệnh bỏ qua những gì đã được thiết lập, vì vậy bạn có thể chạy lại một cách an toàn. Xem [tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md) để biết mọi tùy chọn và lệnh con.

- [Tài liệu tham khảo lệnh `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/init.md)

Nếu bạn đã chạy `init`, các bước 2 đến 4 đã hoàn tất: hãy kiểm tra các tệp được tạo và thêm các locale của bạn vào `intlayer.config.ts`, sau đó tiếp tục với bước 5.

</Step>
<Step number={2} title="Cài đặt các gói Intlayer">

Cài đặt các gói bằng trình quản lý gói của bạn:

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

### Các gói

- **intlayer**  
  Bộ công cụ i18n cốt lõi dùng để cấu hình, nội dung từ điển, tạo kiểu, và các lệnh CLI.

- **react-native-intlayer**  
  Tích hợp React Native cung cấp các context provider và React hook mà bạn sẽ dùng để lấy và chuyển đổi ngôn ngữ, các polyfill cho React Native, và plugin Metro để tích hợp Intlayer với bundler của React Native. Nó tái xuất tất cả mọi thứ từ `react-intlayer`, vì vậy bạn chỉ cần gói duy nhất này trong một ứng dụng React Native.

</Step>
<Step number={3} title="Tạo cấu hình Intlayer">

### Kiến trúc

Trong kiến trúc này, `react-native-intlayer` cung cấp `IntlayerProvider` gốc và các hook React Native để quản lý bản dịch trên các màn hình và thành phần. Các khai báo nội dung nằm cùng với các thành phần của chúng.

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

### Cấu hình

Trong thư mục gốc dự án của bạn (hoặc bất cứ nơi nào thuận tiện), tạo một file **cấu hình Intlayer**. Nó có thể trông như sau:

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
/**
 * Nếu kiểu Locales không khả dụng, hãy thử đặt moduleResolution thành "bundler" trong tsconfig.json của bạn
 */
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... Thêm bất kỳ ngôn ngữ nào bạn cần
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

Trong cấu hình này, bạn có thể:

- Cấu hình **danh sách các ngôn ngữ được hỗ trợ**.
- Đặt một ngôn ngữ **mặc định**.
- Sau này, bạn có thể thêm các tùy chọn nâng cao hơn (ví dụ: ghi log, thư mục nội dung tùy chỉnh, v.v.).
- Xem thêm tại [tài liệu cấu hình Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/configuration.md).

</Step>
<Step number={4} title="Thêm plugin Metro">

Metro là bundler của Expo và React Native. Thêm plugin Intlayer vào `metro.config.js` của bạn:

```js fileName="metro.config.js"
const { getDefaultConfig } = require("expo/metro-config");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig);
})();
```

> `configMetroIntlayer` trả về một promise vì nó build các từ điển khi Metro khởi động. `configMetroIntlayerSync` bỏ qua bước build đó, vì vậy chỉ dùng nó nếu bạn chạy `npx intlayer build` trước Metro.

> Metro không build lại các từ điển khi một file `.content` thay đổi. Trong quá trình phát triển, hãy giữ `npx intlayer watch` chạy trong terminal thứ hai.

</Step>
<Step number={5} title="Thêm Intlayer provider">

Để giữ đồng bộ ngôn ngữ người dùng trên toàn bộ ứng dụng của bạn, bạn cần bao bọc component gốc của bạn với component `IntlayerProvider` từ `react-native-intlayer`.

> Luôn nhập từ `react-native-intlayer`. `IntlayerProvider` của nó bao gồm các polyfill cho web API được sử dụng bởi Intlayer, và gói này tái xuất tất cả các hook và tiện ích từ `react-intlayer`.

Ngôn ngữ của thiết bị được đọc bằng `expo-localization`:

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
<Step number={6} title="Khai báo Nội dung của Bạn">

Tạo các tệp **khai báo nội dung** ở bất kỳ đâu trong dự án của bạn (thường là trong thư mục `src/`), sử dụng bất kỳ định dạng phần mở rộng nào mà Intlayer hỗ trợ:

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
- v.v.

> **Expo Router (web): giữ các tệp `.content.*` bên ngoài thư mục `app/`.** Expo Router coi mọi tệp JavaScript/TypeScript bên trong `app/` là một tuyến đường (route). Trên web, tính năng khám phá tuyến đường của nó quét trực tiếp hệ thống tệp và **không** tuân theo `resolver.blockList` của Metro, do đó `*.content.ts` đặt cùng vị trí sẽ được đăng ký làm tuyến đường. Một tệp như `app/(tabs)/_layout.content.ts` thậm chí còn được phân tích cú pháp dưới dạng bố cục (phần `.content` được đọc dưới dạng hậu tố nền tảng), xung đột với `_layout.tsx` thực và gây ra lỗi:
>
> ```
> The layouts "./(tabs)/_layout.content.ts" and "./(tabs)/_layout.tsx" conflict on the route "/(tabs)/_layout.content". Remove or rename one of these files.
> ```
>
> Đặt các khai báo của bạn trong một thư mục bên ngoài `app/` (ví dụ: `content/` hoặc `src/content/`). Intlayer khám phá các tệp `.content.*` ở bất kỳ đâu trong dự án và các từ điển được tham chiếu bởi `key` của chúng, do đó không cần thay đổi cấu trúc nhập. Trên native, điều này không bắt buộc (`blockList` của Metro đã ẩn chúng), nhưng việc sử dụng một thư mục không phải `app/` giúp cả hai nền tảng hoạt động bình thường.

Ví dụ:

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

> Để biết chi tiết về khai báo nội dung, xem [tài liệu nội dung của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md).

- [tài liệu nội dung của Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/content_file.md)

</Step>
<Step number={7} title="Sử dụng Intlayer trong các Component của bạn">

Sử dụng hook `useIntlayer` trong các component con để lấy nội dung đã được bản địa hóa.

### Ví dụ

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

> `Text` hiển thị nội dung nguyên dạng. Các prop chỉ nhận string, như `placeholder`, `accessibilityLabel` hay `title` của `Button`, cần `.value`, ví dụ `accessibilityLabel={title.value}`.

> Nếu ứng dụng của bạn đã tồn tại, bạn có thể sử dụng [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) kết hợp với [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md) để chuyển đổi hàng nghìn component chỉ trong một giây.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)
- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

</Step>
<Step number={8} title="Thay đổi Ngôn ngữ Ứng dụng" isOptional={true}>

Để chuyển đổi ngôn ngữ từ bên trong các component của bạn, bạn có thể sử dụng phương thức `setLocale` của hook `useLocale`:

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

Điều này kích hoạt việc render lại tất cả các component sử dụng nội dung Intlayer, giờ đây hiển thị bản dịch cho locale mới.

> Xem thêm tài liệu [`useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useLocale.md) để biết chi tiết.

- [`useLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/packages/react-intlayer/useLocale.md)

> Trên iOS và Android, `getLocaleName` trả về mã locale (`fr`) cho đến khi bạn thêm các polyfill trong phần Gỡ lỗi.

### Giữ locale sau khi khởi động lại

Trên iOS và Android, locale được chọn bằng `setLocale` chỉ nằm trong bộ nhớ và bị mất khi ứng dụng khởi động lại. Để giữ nó, hãy lưu lại, ví dụ bằng AsyncStorage, rồi truyền lại cho provider:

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
<Step number={9} title="Bản địa hóa link Expo Router" isOptional={true}>

Trên iOS và Android, `setLocale` là đủ: các màn hình không có URL hiển thị. Nếu bạn cũng deploy ứng dụng lên web, các route của Expo Router trở thành URL. Hãy đưa locale vào URL để mỗi ngôn ngữ có trang riêng, có thể chia sẻ và lập chỉ mục (`/fr/about`). Chính các URL đó mở ứng dụng qua deep link trên di động.

Expo Router không có segment route tùy chọn, nên mọi URL đều mang locale. Đặt chế độ routing `prefix-all`:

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

Chuyển các màn hình vào `src/app/[locale]/`, đọc locale từ URL và chuyển hướng `/` sang locale của người dùng:

```bash
src/app
├── _layout.tsx        # IntlayerProvider, locale đọc từ URL
├── index.tsx          # Chuyển hướng / sang /en, /fr...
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
  // Locale của URL (`/fr/about`), undefined ở `/`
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

Sau đó bản địa hóa các link. Chọn một trong ba cách: một component nhỏ (nhẹ nhất), `localize()` (giữ nguyên kiểu của router) hoặc tùy chọn `navigation` của plugin Metro (không cần đổi import, phù hợp với ứng dụng có sẵn).

<Tabs group="localized-link">
  <Tab label="Component" value="component">

Một component bản địa hóa đích đến bằng `localizeHref`:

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

- Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.

Trong code, bản địa hóa đích đến theo cùng cách. Với hook bên dưới, `router.push("/about")` sẽ đi tới `/fr/about`:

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

Bọc `Link` (`expo-router`) bằng `localize`: props và kiểu dữ liệu được giữ nguyên, còn các URL nội bộ được bản địa hóa theo locale hiện tại. Người dùng nói tiếng Pháp chạm vào `/about` sẽ đến `/fr/about`.

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat={["typescript", "esm"]}
import { Link } from "expo-router";
import { localize } from "react-native-intlayer/navigation";

export const LocalizedLink = localize(Link);
```

- Link bên ngoài, đường dẫn tương đối (`#faq`, `../`) và file (`/logo.png`) được giữ nguyên.
- Truyền `locale` để liên kết tới locale khác: `<LocalizedLink href="/about" locale="es">` trỏ tới `/es/about`. Khi locale nằm trong URL, hãy đổi ngôn ngữ theo cách này thay vì dùng `setLocale`: `<LocalizedLink href={pathname} locale="es">`, với `pathname` lấy từ `usePathname()`, giữ nguyên trang hiện tại.
- Href dạng object giữ nguyên route: `{ pathname: "/[locale]/users/[id]", params: { id } }` nhận tham số `locale`. Expo bắt buộc dạng này cho route động khi bật typed routes.

`localize` cũng bọc router. Với hook bên dưới, `router.push("/about")` sẽ đi tới `/fr/about`:

```tsx fileName="src/hooks/useLocalizedRouter.ts" codeFormat={["typescript", "esm"]}
import { useRouter } from "expo-router";
import { localize } from "react-native-intlayer/navigation";

export const useLocalizedRouter = localize(useRouter);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

Tùy chọn `navigation` bản địa hóa `Link`, `Redirect`, `useRouter` và `router` (`expo-router`) khi Metro tạo bundle, chỉ trong code của bạn: import giữ nguyên và `<Link href="/about">` sẽ đi tới `/fr/about`.

```js fileName="metro.config.js"
const { getDefaultConfig } = require("expo/metro-config");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig, { navigation: true });
})();
```

Với plugin, link sẽ theo ngôn ngữ hiện tại. Với link sang ngôn ngữ khác, như trong bộ chuyển ngôn ngữ, hãy dùng `localize()` và prop `locale` của nó (tab trước).

  </Tab>
</Tabs>

</Step>

</Steps>

## Cấu hình TypeScript (nếu bạn sử dụng TypeScript)

Intlayer tạo ra các định nghĩa kiểu trong một thư mục ẩn (mặc định là `.intlayer`) để cải thiện tính năng tự động hoàn thành và phát hiện lỗi dịch:

```json5 fileName="tsconfig.json"
{
  // ... cấu hình TS hiện có của bạn
  "include": [
    "src", // mã nguồn của bạn
    ".intlayer/types/**/*.ts", // <-- đảm bảo các kiểu tự động tạo được bao gồm
    // ... bất cứ thứ gì khác bạn đã bao gồm
  ],
}
```

Điều này cho phép các tính năng như:

- **Tự động hoàn thành** cho các khóa từ điển của bạn.
- **Kiểm tra kiểu** cảnh báo nếu bạn truy cập khóa không tồn tại hoặc sai kiểu.

## Cấu hình Git

Để tránh commit các file được Intlayer tự động tạo, hãy thêm đoạn sau vào `.gitignore` của bạn:

```bash
#  Bỏ qua các file do Intlayer tạo ra
.intlayer
```

## Tiện ích mở rộng VS Code

Để cải thiện trải nghiệm phát triển với Intlayer, bạn có thể cài đặt **Tiện ích mở rộng Intlayer cho VS Code** chính thức.

- [Install from the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

Tiện ích mở rộng này cung cấp:

- **Tự động hoàn thành** cho các khóa dịch.
- **Phát hiện lỗi theo thời gian thực** cho các bản dịch bị thiếu.
- **Xem trước nội dung dịch ngay trong dòng**.
- **Hành động nhanh** để dễ dàng tạo và cập nhật bản dịch.

Để biết thêm chi tiết về cách sử dụng tiện ích mở rộng, tham khảo [Tài liệu Tiện ích mở rộng Intlayer cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md).

- [Tài liệu Tiện ích mở rộng Intlayer cho VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)

## Gỡ lỗi

Danh sách kiểm tra:

- Sử dụng các phiên bản mới nhất của `intlayer` và `react-native-intlayer`.
- Hermes, JavaScript engine của React Native, không triển khai `Intl.DisplayNames` và `Intl.ListFormat`. Thiếu chúng, `getLocaleName` trả về mã locale (`fr` thay vì `Français`). Cài đặt các polyfill của FormatJS:

```bash
npx expo install @formatjs/intl-getcanonicallocales @formatjs/intl-locale @formatjs/intl-displaynames @formatjs/intl-listformat
```

Sau đó import chúng ở đầu `src/app/_layout.tsx`, cùng với dữ liệu của từng locale bạn khai báo:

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

- Kiểm tra cấu hình Metro của bạn (bí danh resolver, plugin tài sản, đường dẫn `tsconfig`) nếu các module không thể được giải quyết.

## Đi xa hơn

- [Trình chỉnh sửa trực quan Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/index.md)

Chúc bạn xây dựng các ứng dụng **React Native** với i18n đầy đủ sức mạnh thông qua **Intlayer**!

## Các Câu Hỏi Thường Gặp

<FAQ>

<Question title="Những giải pháp khác nhau nào có sẵn để quốc tế hóa ứng dụng React Native hoặc Expo?">

- **`i18n-js`** cùng `expo-localization`: cặp đôi truyền thống, một object tin nhắn đơn giản không có kiểu.
- **`react-i18next`**: tiêu chuẩn của hệ sinh thái React, với các namespace JSON được tải lúc runtime.
- **`Intlayer`**: giải pháp tiên tiến nhất. Nội dung được khai báo ở bất kỳ đâu trong codebase ([cạnh từng component hoặc tập trung](https://github.com/aymericzip/intlayer/blob/main/docs/blog/vi/per-component_vs_centralized_i18n.md)) và được plugin Metro biên dịch lúc build, định kiểu đầy đủ, có dịch bằng AI, trình chỉnh sửa trực quan và Intlayer Studio.

Trên mobile, toàn bộ nội dung nằm trong file binary của ứng dụng. Khai báo cạnh component của nó, nội dung sẽ biến mất cùng tính năng khi bạn xóa tính năng đó, và các key có kiểu bắt được key sai ngay lúc biên dịch. Xem [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md).

- [lý do chọn Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/interest_of_intlayer.md)

</Question>
<Question title="i18n làm tăng kích thước bundle React Native của tôi bao nhiêu?">

Nội dung của bạn nằm trong file binary của ứng dụng, như với mọi catalog: mọi từ điển, ở mọi locale được khai báo trong `intlayer.config.ts`. [Tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md), vốn loại bỏ các key và locale không dùng trên web, chưa chạy với Metro, vì vậy chỉ khai báo những locale bạn phát hành.

- [tối ưu hóa bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/bundle_optimization.md)

</Question>
<Question title="Tôi có thể di chuyển từ i18n-js hoặc react-i18next mà không cần viết lại component không?">

Có. Làm theo [hướng dẫn di chuyển react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_react-i18next_to_intlayer.md) hoặc sử dụng adapter tương thích.

- [i18n-js migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/i18n-js.md)
- [hướng dẫn di chuyển react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/migration_from_react-i18next_to_intlayer.md)
- [Adapter tương thích Intlayer cho các thư viện i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compat/index.md)

</Question>
<Question title="Tôi có thể giữ các tệp dịch JSON hiện có của mình không?">

Có. Plugin [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md) giữ cho các tệp `/messages/{locale}/{namespace}.json` của bạn là nguồn sự thật duy nhất và tạo các từ điển Intlayer từ chúng theo cả hai hướng. Plugin [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md) làm điều tương tự cho các catalog gettext, và [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md) cho phép bạn chia nội dung theo ngôn ngữ thay vì nhóm các locale trong một tệp.

- [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-json.md)
- [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/plugins/sync-po.md)
- [các tệp theo locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/per_locale_file.md)

</Question>
<Question title="Tôi có phải di chuyển nội dung từng khóa một không?">

Không. Chạy `npx intlayer extract` và Intlayer sẽ đọc các tệp của bạn, trích xuất các chuỗi dành cho người dùng và tạo tệp `.content` bên cạnh mỗi tệp, nhờ đó bạn xem lại diff thay vì sao chép chuỗi vào catalog thủ công. Xem [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md).

- [lệnh extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/extract.md)

Để tự động hóa hoàn toàn, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md) thực hiện việc tương tự trong quá trình build và tạo từ điển trên mỗi thay đổi.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/compiler.md)

</Question>
<Question title="Có những công cụ editor và AI agent nào có sẵn?">

Năm công cụ, tất cả đều là tùy chọn:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/vs_code_extension.md)**: nhảy từ khóa `useIntlayer` đến tệp nội dung khai báo nó, trích xuất nội dung từ component, và chạy build, fill, test, push và pull từ command palette hoặc tab Intlayer.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/lsp.md)**: trải nghiệm tương tự trong bất kỳ trình soạn thảo nào hỗ trợ LSP, với go to definition, xem trước giá trị bản dịch khi hover, tự động hoàn thành khóa, và cảnh báo khi khóa chưa được khai báo. Hỗ trợ cả các lệnh gọi `i18next`, `react-i18next`, `next-intl` và `use-intl`.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/mcp_server.md)**: cung cấp tài liệu và CLI Intlayer cho Cursor, VS Code, Claude Desktop, Claude Code và ChatGPT.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/agent_skills.md)**: các kỹ năng chuyên biệt như `intlayer-config`, `intlayer-cli` và `intlayer-content`.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/eslint.md)**: quy tắc `no-raw-text` phát hiện các chuỗi chưa được bản địa hóa.

</Question>
<Question title="Intlayer có hoạt động với Expo và bundler Metro không?">

Có. Bước 4 thêm plugin Metro, plugin này build các từ điển khi Metro khởi động. Metro không build lại chúng khi một file `.content` thay đổi, vì vậy hãy giữ `npx intlayer watch` chạy trong quá trình phát triển. Nó hoạt động cả trong Expo Go lẫn development build.

</Question>
<Question title="Làm cách nào để phát hiện ngôn ngữ của thiết bị?">

Đọc nó từ `expo-localization` và truyền vào `IntlayerProvider` dưới dạng `defaultLocale`, như ở bước 5. Một tag như `en-US` được phân giải thành `en`, và một ngôn ngữ bạn không khai báo sẽ fallback về locale mặc định. Bước 8 cho thấy cách giữ lựa chọn của người dùng sau khi khởi động lại.

</Question>
<Question title="Làm cách nào để thay đổi ngôn ngữ ứng dụng tại runtime?">

Bước 8 giải thích điều này. Hook `useLocale` cung cấp locale hoạt động, danh sách ngôn ngữ và setter; các component re-render mà không cần khởi động lại ứng dụng.

</Question>
<Question title="Làm cách nào để hỗ trợ các ngôn ngữ viết từ phải sang trái như tiếng Ả Rập hoặc tiếng Do Thái?">

Kiểm tra hướng văn bản qua `getHTMLTextDir` và áp dụng thông qua module `I18nManager` trong React Native.

</Question>
<Question title="Làm cách nào tôi có thể dịch ứng dụng tự động bằng AI?">

Chạy `npx intlayer fill`. Lệnh này điền các bản dịch còn thiếu bằng LLM bạn chọn sử dụng provider và API key của riêng bạn, và `--git-diff` giới hạn thao tác ở các tệp đã thay đổi. Xem [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md) và [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md).

- [lệnh fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/cli/fill.md)
- [tích hợp CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/CI_CD.md)

</Question>
<Question title="Intlayer có hỗ trợ dạng số nhiều, giới tính và rich text không?">

Có: [dạng số nhiều (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md), [nội dung dựa trên giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md), điều kiện, [chèn (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md), và [định dạng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md) cho số, ngày tháng và tiền tệ.

- [dạng số nhiều (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/plurial.md)
- [nội dung dựa trên giới tính](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/gender.md)
- [chèn (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/insertion.md)
- [Nội dung Markdown trong Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md)
- [định dạng](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/formatters.md)

</Question>
<Question title="Làm thế nào người dịch có thể chỉnh sửa nội dung mà không cần chạm vào mã nguồn?">

Thông qua [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md), cho phép bất kỳ ai chỉnh sửa văn bản trực tiếp trên ứng dụng đang chạy, hoặc qu[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md), giúp tách biệt nội dung để cập nhật mà không cần triển khai lại mã nguồn.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/intlayer_studio.md)

</Question>
<Question title="Intlayer có phải là mã nguồn mở và miễn phí không?">

Có, theo giấy phép Apache 2.0, bao gồm cả mục đích thương mại. Studio lưu trữ trên đám mây là một dịch vụ trả phí tùy chọn và cũng có thể [tự lưu trữ (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md).

- [tự lưu trữ (self-host)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/self_hosting.md)

</Question>

</FAQ>
