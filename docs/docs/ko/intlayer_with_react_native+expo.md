---
createdAt: 2025-06-18
updatedAt: 2026-12-20
priority: 9
title: "Expo + React Native i18n: 완벽한 번역 가이드"
description: "Expo와 React Native에 Intlayer 설정: 컴포넌트별 타입 콘텐츠, 기기 로케일 감지, 언어 전환기, Metro 번들링."
keywords:
  - 국제화
  - 문서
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
    changes: "웹에 배포하는 앱을 위한 현지화된 Expo Router 링크 추가"
  - version: 9.0.0
    date: 2026-06-25
    changes: "프로바이더와 훅을 react-native-intlayer에서 직접 가져오기; react-intlayer는 더 이상 직접 의존성으로 필요하지 않음"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init 명령어 추가"
  - version: 6.1.6
    date: 2025-10-02
    changes: "디버그 섹션 추가"
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 이력"
author: aymericzip
---

# Expo 및 React Native 앱 번역하기

<Tabs defaultTab="code">
  <Tab label="코드" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-native-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="CodeSandbox 데모 - Intlayer를 사용하여 애플리케이션을 국제화하는 방법"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="데모" value="demo">

<iframe
  src="https://intlayer-react-native.vercel.app"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="데모 - intlayer-react-native-template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

## 목차

<TOC/>

## 대안 대비 Intlayer를 선택하는 이유

`react-native-localize`나 `i18next`와 같은 주요 솔루션과 비교했을 때, Intlayer는 다음과 같은 통합 최적화 기능을 갖춘 솔루션입니다:

<AccordionGroup>
<Accordion header="완전한 React Native 지원">

Intlayer는 React Native와 Expo에서 완벽하게 작동하도록 최적화되어 있으며, **컴포넌트 수준의 콘텐츠 범위 지정**, **TypeScript 지원**, 그리고 모바일 앱에서 국제화(i18n)를 확장하는 데 필요한 모든 기능을 제공합니다.

</Accordion>
<Accordion header="유지 보수성">

애플리케이션의 콘텐츠 범위를 지정하면 대규모 애플리케이션의 **유지 보수가 용이**해집니다. 전체 콘텐츠 코드베이스를 검토해야 하는 부담 없이 단일 기능 폴더를 복제하거나 삭제할 수 있습니다. 또한 Intlayer는 콘텐츠의 정확성을 보장하기 위해 **완전히 타입이 지정**되어 있습니다.

</Accordion>
<Accordion header="AI 에이전트">

콘텐츠를 함께 배치하면 대형 언어 모델(LLM)에 필요한 **컨텍스트가 줄어**듭니다. Intlayer는 누락된 번역을 테스트하기 위한 **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)**, **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)** 등의 도구 모음을 제공하여 AI 에이전트를 위한 개발자 경험(DX)을 더욱 원활하게 합니다.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)

</Accordion>
<Accordion header="자동화">

AI 제공업체 비용으로 원하는 LLM을 사용하여 CI/CD 파이프라인에서 자동화로 번역하세요. Intlayer는 콘텐츠 추출을 자동화하는 **컴파일러**와 **백그라운드에서 번역**을 도와주는 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)도 제공합니다.

- [웹 플랫폼](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Accordion>
<Accordion header="성능">

대용량 JSON 파일을 컴포넌트에 연결하면 성능 및 반응성 문제가 발생할 수 있습니다. Intlayer는 빌드 시 콘텐츠 로딩을 최적화합니다.

</Accordion>
<Accordion header="비개발자와의 확장">

단순한 i18n 솔루션 이상으로, Intlayer는 번역사, 카피라이터, 기타 팀원들과의 협업을 원활하게 하는 **자체 호스팅 [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)**와 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)**를 제공하여 다국어 콘텐츠를 **실시간**으로 관리할 수 있게 합니다. 콘텐츠는 로컬 및/또는 원격으로 저장할 수 있습니다.

- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="`intlayer init`으로 빠르게 설정하기">

프로젝트 루트에서 `init` 명령을 실행합니다:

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

프레임워크와 패키지 매니저를 감지한 뒤 다음 작업을 수행합니다:

- 스택에 맞는 Intlayer 패키지를 설치합니다
- `intlayer.config.ts` 설정 파일을 생성합니다
- Intlayer 타입을 `tsconfig.json`에, `.intlayer`를 `.gitignore`에 추가합니다
- `metro.config.js`에 Intlayer Metro 플러그인을 추가하며, 파일이 없으면 생성합니다
- 프로젝트에서 ESLint, oxlint 또는 Prettier를 사용한다면 Intlayer lint 및 Prettier 플러그인을 등록합니다

`--interactive`를 사용하면 콘텐츠를 어떻게 선언할지도 묻고, 이어서 선택 도구를 추가할 수 있습니다: AI 번역, GitHub Actions 워크플로, 에이전트 skills, MCP 서버, VS Code 확장 프로그램, Studio.

> AI 에이전트와 CI 작업은 프롬프트에 응답할 수 없습니다. `--interactive` 없이 `npx intlayer init`을 실행하세요.

이미 설정된 항목은 건너뛰므로 다시 실행해도 안전합니다. 모든 옵션과 하위 명령은 [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)를 참고하세요.

- [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)

`init`을 실행했다면 2~4단계는 이미 완료되었습니다. 생성된 파일을 검토하고 `intlayer.config.ts`에 로케일을 추가한 뒤 5단계로 진행하세요.

</Step>
<Step number={2} title="Intlayer 패키지 설치">

패키지 매니저로 패키지를 설치합니다:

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

### 패키지

- **intlayer**  
  구성, 사전 콘텐츠, 유형 생성 및 CLI 명령을 위한 핵심 i18n 툴킷입니다.

- **react-native-intlayer**  
  로케일을 얻고 전환하기 위해 사용할 컨텍스트 프로바이더와 React 훅, React Native 폴리필, 그리고 Intlayer를 React Native 번들러와 통합하기 위한 Metro 플러그인을 제공하는 React Native 통합입니다. `react-intlayer`의 모든 것을 재내보내므로 React Native 앱에서는 이 단일 패키지만 필요합니다.

</Step>
<Step number={3} title="Intlayer 구성 생성">

### 아키텍처

이 아키텍처에서는 `react-native-intlayer`가 루트 `IntlayerProvider`와 React Native 훅을 제공하여 화면과 컴포넌트 전반에서 번역을 관리합니다. 콘텐츠 선언은 해당 컴포넌트와 함께 배치됩니다.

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

### 설정

프로젝트 루트(또는 적절한 곳)에 **Intlayer 구성** 파일을 생성하세요. 예시:

```ts fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
/**
 * Locales 타입을 사용할 수 없는 경우, tsconfig.json에서 moduleResolution을 "bundler"로 설정해 보세요
 */
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // ... 필요한 다른 로케일 추가
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

이 구성에서 다음을 설정할 수 있습니다:

- **지원되는 로케일 목록** 구성.
- **기본** 로케일 설정.
- 나중에 더 많은 고급 옵션(로그, 사용자 정의 콘텐츠 디렉토리 등)을 추가할 수 있습니다.
- 자세한 내용은 [Intlayer 구성 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)를 참조하세요.

</Step>
<Step number={4} title="Metro 플러그인 추가">

Metro는 Expo와 React Native의 번들러입니다. `metro.config.js`에 Intlayer 플러그인을 추가하세요:

```js fileName="metro.config.js"
const { getDefaultConfig } = require("expo/metro-config");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig);
})();
```

> `configMetroIntlayer`는 Metro가 시작될 때 사전을 빌드하므로 Promise를 반환합니다. `configMetroIntlayerSync`는 이 빌드를 건너뛰므로, Metro보다 먼저 `npx intlayer build`를 실행하는 경우에만 사용하세요.

> Metro는 `.content` 파일이 바뀌어도 사전을 다시 빌드하지 않습니다. 개발 중에는 두 번째 터미널에서 `npx intlayer watch`를 계속 실행해 두세요.

</Step>
<Step number={5} title="Intlayer 프로바이더 추가">

애플리케이션 전체에서 사용자 언어를 동기화하려면 루트 컴포넌트를 `react-native-intlayer`의 `IntlayerProvider` 컴포넌트로 감싸야 합니다.

> 항상 `react-native-intlayer`에서 가져오세요. 이 패키지의 `IntlayerProvider`는 Intlayer가 사용하는 웹 API에 대한 폴리필을 포함하며, `react-intlayer`의 모든 훅과 유틸리티를 재내보냅니다.

기기 언어는 `expo-localization`으로 읽습니다:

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
<Step number={6} title="콘텐츠 선언하기">

프로젝트 내 어디에서나(일반적으로 `src/` 내) **콘텐츠 선언** 파일을 생성하세요. Intlayer가 지원하는 확장자 형식을 사용할 수 있습니다:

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
- 기타

> **Expo Router (웹): `.content.*` 파일을 `app/` 디렉토리 외부에 보관하세요.** Expo Router는 `app/` 내의 모든 JavaScript/TypeScript 파일을 라우트로 취급합니다. 웹에서는 라우트 검색이 파일 시스템을 직접 스캔하며 Metro의 `resolver.blockList`를 **따르지 않으므로**, 함께 위치한 `*.content.ts`가 라우트로 등록됩니다. `app/(tabs)/_layout.content.ts`와 같은 파일은 레이아웃으로 파싱되기도 하며(`.content` 부분이 플랫폼 접미사로 읽힘), 이는 실제 `_layout.tsx`와 충돌하여 다음 오류를 발생시킵니다:
>
> ```
> The layouts "./(tabs)/_layout.content.ts" and "./(tabs)/_layout.tsx" conflict on the route "/(tabs)/_layout.content". Remove or rename one of these files.
> ```
>
> 선언을 `app/` 외부의 디렉토리(예: `content/` 또는 `src/content/`)에 배치하세요. Intlayer는 프로젝트 어디에서나 `.content.*` 파일을 발견하며 딕셔너리는 해당 `key`로 참조되므로 가져오기(import)를 변경할 필요가 없습니다. 네이티브에서는 이것이 필요하지 않지만(Metro의 `blockList`가 이미 숨김 처리함), `app/` 외부 디렉토리를 사용하면 두 플랫폼 모두 정상적으로 작동합니다.

예시:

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

> 콘텐츠 선언에 대한 자세한 내용은 [Intlayer 콘텐츠 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)를 참조하세요.

- [Intlayer 콘텐츠 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/content_file.md)

</Step>
<Step number={7} title="컴포넌트에서 Intlayer 사용하기">

자식 컴포넌트에서 `useIntlayer` 훅을 사용하여 지역화된 콘텐츠를 가져오세요.

### 예시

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

> `Text`는 콘텐츠를 그대로 렌더링합니다. `placeholder`, `accessibilityLabel`, `Button`의 `title`처럼 문자열만 받는 props에는 `.value`가 필요합니다. 예: `accessibilityLabel={title.value}`.

> 앱이 이미 존재한다면 [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)와 [extract 명령어](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)를 사용하여 수천 개의 컴포넌트를 한 번에 변환할 수 있습니다.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)
- [extract 명령어](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)

</Step>
<Step number={8} title="앱 로케일 변경하기" isOptional={true}>

컴포넌트 내에서 로케일을 전환하려면 `useLocale` 훅의 `setLocale` 메서드를 사용할 수 있습니다:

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

이 코드는 Intlayer 콘텐츠를 사용하는 모든 컴포넌트의 리렌더링을 트리거하며, 이제 새로운 로케일에 대한 번역을 표시합니다.

> 자세한 내용은 [`useLocale` 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useLocale.md)를 참조하세요.

- [`useLocale` 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/packages/react-intlayer/useLocale.md)

> iOS와 Android에서는 Debug 섹션의 폴리필을 추가하기 전까지 `getLocaleName`이 로케일 코드(`fr`)를 반환합니다.

### 재시작 후에도 로케일 유지하기

iOS와 Android에서는 `setLocale`로 선택한 로케일이 메모리에만 저장되어 앱을 재시작하면 사라집니다. 유지하려면 AsyncStorage 등에 저장한 뒤 provider에 다시 전달하세요:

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
<Step number={9} title="Expo Router 링크 현지화하기" isOptional={true}>

iOS와 Android에서는 `setLocale`로 충분합니다. 화면에 보이는 URL이 없기 때문입니다. 앱을 웹에도 배포한다면 Expo Router의 라우트는 URL이 됩니다. URL에 로케일을 넣어 언어마다 공유하고 색인할 수 있는 자체 페이지를 만드세요(`/fr/about`). 같은 URL이 모바일에서는 딥 링크로 앱을 엽니다.

Expo Router에는 선택적 라우트 세그먼트가 없으므로 모든 URL에 로케일이 들어갑니다. 라우팅 모드를 `prefix-all`로 설정하세요:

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

화면을 `src/app/[locale]/` 아래로 옮기고, URL에서 로케일을 읽고, `/`를 사용자의 로케일로 리디렉션하세요:

```bash
src/app
├── _layout.tsx        # IntlayerProvider, URL에서 읽은 로케일
├── index.tsx          # /를 /en, /fr...로 리디렉션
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
  // URL의 로케일(`/fr/about`), `/`에서는 undefined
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

그런 다음 링크를 현지화하세요. 세 가지 방법 중 하나를 선택하세요: 작은 컴포넌트(가장 가벼움), `localize()`(라우터의 타입 유지), Metro 플러그인의 `navigation` 옵션(import 변경 불필요, 기존 앱에 적합).

<Tabs group="localized-link">
  <Tab label="컴포넌트" value="component">

`localizeHref`로 목적지를 현지화하는 컴포넌트입니다:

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

- 외부 링크, 상대 경로(`#faq`, `../`), 파일(`/logo.png`)은 그대로 유지됩니다.

코드에서도 같은 방식으로 목적지를 현지화합니다. 아래 훅을 사용하면 `router.push("/about")` 로 `/fr/about`에 이동합니다:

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

`Link` (`expo-router`) 컴포넌트를 `localize`로 감싸세요. props와 타입은 그대로 유지되고, 내부 URL은 현재 로케일에 맞게 현지화됩니다. 프랑스어 사용자가 `/about`을 탭하면 `/fr/about`으로 이동합니다.

```tsx fileName="src/components/LocalizedLink.tsx" codeFormat={["typescript", "esm"]}
import { Link } from "expo-router";
import { localize } from "react-native-intlayer/navigation";

export const LocalizedLink = localize(Link);
```

- 외부 링크, 상대 경로(`#faq`, `../`), 파일(`/logo.png`)은 그대로 유지됩니다.
- 다른 로케일로 연결하려면 `locale`을 전달하세요. `<LocalizedLink href="/about" locale="es">` 는 `/es/about`으로 연결됩니다. 로케일이 URL에 있을 때는 `setLocale` 대신 이 방법으로 언어를 전환하세요. `usePathname()`에서 얻은 `pathname`을 쓰는 `<LocalizedLink href={pathname} locale="es">` 는 현재 페이지에 머뭅니다.
- 객체 형태의 href는 라우트를 유지합니다. `{ pathname: "/[locale]/users/[id]", params: { id } }` 에는 `locale` 파라미터가 설정됩니다. typed routes를 켜면 Expo는 동적 라우트에 이 형태를 요구합니다.

`localize`는 라우터도 감쌉니다. 아래 훅을 사용하면 `router.push("/about")` 로 `/fr/about`에 이동합니다:

```tsx fileName="src/hooks/useLocalizedRouter.ts" codeFormat={["typescript", "esm"]}
import { useRouter } from "expo-router";
import { localize } from "react-native-intlayer/navigation";

export const useLocalizedRouter = localize(useRouter);
```

  </Tab>
  <Tab label="플러그인" value="plugin">

`navigation` 옵션은 Metro가 번들링할 때 여러분의 코드에서만 `Link`, `Redirect`, `useRouter`, `router` (`expo-router`)를 현지화합니다. import는 그대로이며 `<Link href="/about">` 로 `/fr/about`에 이동합니다.

```js fileName="metro.config.js"
const { getDefaultConfig } = require("expo/metro-config");
const { configMetroIntlayer } = require("react-native-intlayer/metro");

module.exports = (async () => {
  const defaultConfig = getDefaultConfig(__dirname);

  return await configMetroIntlayer(defaultConfig, { navigation: true });
})();
```

플러그인을 사용하면 링크는 현재 로케일을 따릅니다. 언어 전환기처럼 다른 언어로 연결하는 링크에는 `localize()`와 그 `locale` prop을 사용하세요(이전 탭).

  </Tab>
</Tabs>

</Step>

</Steps>

## TypeScript 구성하기 (TypeScript를 사용하는 경우)

Intlayer는 자동 완성 기능을 향상시키고 번역 오류를 잡기 위해 숨겨진 폴더(기본값은 `.intlayer`)에 타입 정의를 생성합니다:

```json5 fileName="tsconfig.json"
{
  // ... 기존 TS 설정
  "include": [
    "src", // 소스 코드
    ".intlayer/types/**/*.ts", // <-- 자동 생성된 타입 포함 보장
    // ... 기존에 포함된 다른 항목들
  ],
}
```

이 설정은 다음과 같은 기능을 가능하게 합니다:

- **사전 키에 대한 자동 완성**.
- **존재하지 않는 키에 접근하거나 타입이 일치하지 않을 때 경고하는 타입 검사**.

## Git 설정

Intlayer가 자동 생성한 파일을 커밋하지 않도록 하려면, `.gitignore`에 다음을 추가하세요:

```bash
# Intlayer가 생성한 파일 무시
.intlayer
```

## VS Code 확장

Intlayer와 함께 개발 경험을 향상시키기 위해 공식 **Intlayer VS Code 확장**을 설치할 수 있습니다.

- [VS Code 마켓플레이스에서 설치하기](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

이 확장 기능은 다음을 제공합니다:

- 번역 키에 대한 **자동 완성**.
- 누락된 번역에 대한 **실시간 오류 감지**.
- 번역된 콘텐츠의 **인라인 미리보기**.
- 번역을 쉽게 생성하고 업데이트할 수 있는 **빠른 작업**.

확장 기능 사용 방법에 대한 자세한 내용은 [Intlayer VS Code 확장 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)를 참조하세요.

- [Intlayer VS Code 확장 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)

## Debug

체크리스트:

- `intlayer`와 `react-native-intlayer`의 최신 버전을 사용하세요.
- React Native의 JavaScript 엔진인 Hermes는 `Intl.DisplayNames`와 `Intl.ListFormat`을 구현하지 않습니다. 이들이 없으면 `getLocaleName`은 로케일 코드를 반환합니다(`Français` 대신 `fr`). FormatJS 폴리필을 설치하세요:

```bash
npx expo install @formatjs/intl-getcanonicallocales @formatjs/intl-locale @formatjs/intl-displaynames @formatjs/intl-listformat
```

그런 다음 선언한 각 로케일의 데이터와 함께 `src/app/_layout.tsx` 맨 위에서 import하세요:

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

- 모듈을 확인할 수 없으면 Metro 구성(resolver aliases, asset plugins, `tsconfig` paths)을 확인하세요.

## 더 나아가기

- [Intlayer 비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)

**Intlayer**를 통해 완벽하게 지원되는 i18n으로 **React Native** 앱을 즐겁게 개발하세요!

## 자주 묻는 질문

<FAQ>

<Question title="React Native 또는 Expo 앱을 국제화하는 데 사용할 수 있는 다양한 솔루션은 무엇인가요?">

- **`i18n-js`** (`expo-localization`과 함께 사용): 가장 전통적인 조합으로, 타입 안전성이 없는 일반 메시지 객체입니다.
- **`react-i18next`**: React 생태계의 표준으로, 런타임에 JSON 네임스페이스를 로드합니다.
- **`Intlayer`**: 가장 진보된 솔루션입니다. 코드베이스 어디에나 콘텐츠를 선언할 수 있으며([각 컴포넌트 옆 또는 중앙 집중식](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/per-component_vs_centralized_i18n.md)), Metro 플러그인에 의해 빌드 타임에 컴파일되고, 완전한 타입 안전성을 제공하며 AI 번역, 비주얼 에디터 및 Intlayer Studio를 지원합니다.

모바일에서는 모든 콘텐츠가 앱 바이너리에 포함됩니다. 컴포넌트 옆에 선언한 콘텐츠는 기능을 삭제할 때 함께 사라지고, 타입이 지정된 키는 잘못된 키를 컴파일 시점에 잡아냅니다. [왜 Intlayer인가](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/interest_of_intlayer.md)를 참조하세요.

- [왜 Intlayer인가](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/interest_of_intlayer.md)

</Question>
<Question title="i18n이 앱 번들 크기에 얼마나 영향을 미치나요?">

콘텐츠는 다른 카탈로그와 마찬가지로 앱 바이너리에 포함됩니다. `intlayer.config.ts`에 선언된 모든 로케일의 모든 사전이 들어갑니다. 웹에서 사용하지 않는 키와 로케일을 제거하는 [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)는 아직 Metro에서 동작하지 않으므로, 배포하는 로케일만 선언하세요.

- [번들 최적화](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/bundle_optimization.md)

</Question>
<Question title="컴포넌트를 다시 작성하지 않고 i18n-js 또는 react-i18next에서 마이그레이션할 수 있나요?">

네, 두 가지 방법이 있습니다. [i18n-js 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/i18n-js.md) 또는 [react-i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_react-i18next_to_intlayer.md)를 따라 점진적으로 마이그레이션할 수 있습니다. 또는 현재 API를 완전히 유지할 수도 있습니다. [호환 어댑터(compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)는 `react-i18next` 및 `react-intl`과 완전히 동일한 API를 노출하면서 Intlayer 사전에서 데이터를 제공하므로, import 구문만 변경하고 컴포넌트 코드는 그대로 유지할 수 있습니다.

- [i18n-js 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/i18n-js.md)
- [react-i18next 마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration_from_react-i18next_to_intlayer.md)
- [호환 어댑터(compat adapters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/index.md)

</Question>
<Question title="기존 JSON 번역 파일을 유지할 수 있나요?">

네. [sync JSON 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)은 `/messages/{locale}/{namespace}.json` 파일을 단일 진실 공급원(source of truth)으로 유지하면서 양방향으로 Intlayer 사전을 생성합니다. [sync PO 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md)은 gettext 카탈로그에 대해 동일한 작업을 수행하며, [로케일별 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)을 통해 로케일을 한 파일에 모으는 대신 언어별로 콘텐츠를 분할할 수도 있습니다.

- [sync JSON 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-json.md)
- [sync PO 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/plugins/sync-po.md)
- [로케일별 파일](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/per_locale_file.md)

</Question>
<Question title="콘텐츠를 키 단위로 하나씩 옮겨야 하나요?">

아닙니다. `npx intlayer extract`를 실행하면 Intlayer가 소스 파일을 읽고 사용자 대면 문자열을 추출하여 각 컴포넌트 옆에 `.content` 파일을 생성하므로 카탈로그에 일일이 복사할 필요 없이 diff만 검토하면 됩니다. [extract 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)을 참조하세요.

- [extract 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/extract.md)

완전 자동화된 파이프라인을 위해 [Intlayer 컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)는 빌드 타임에 JSX, TSX, Vue 및 Svelte 소스에서 동일한 작업을 수행하여 변경될 때마다 사전을 생성하고 HMR을 통해 동기화하므로 수동으로 키를 관리할 필요가 없습니다. 정적 분석으로 작동하므로 런타임에만 존재하는 문자열은 제외되며, 사용자 텍스트와 애플리케이션 로직을 구분하기 위해 몇 가지 주석이 필요합니다.

- [Intlayer 컴파일러](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compiler.md)

</Question>
<Question title="사용 가능한 에디터 및 AI 에이전트 도구는 무엇이 있나요?">

5가지 도구가 모두 선택 사항으로 제공됩니다:

- **[VS Code 확장 프로그램](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/vs_code_extension.md)**: `useIntlayer` 키에서 이를 선언한 콘텐츠 파일로 바로 이동하고, 컴포넌트에서 콘텐츠를 추출하며, 명령 팔레트나 전용 Intlayer 탭에서 build, fill, test, push, pull을 실행할 수 있습니다.
- **[LSP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)**: LSP를 지원하는 모든 에디터에서 정의로 이동, 모든 참조 찾기, 번역 값 마우스 오버 미리보기, 키 및 필드 자동 완성, 선언되지 않은 키에 대한 경고 등 동일한 기능을 제공합니다. 또한 `i18next`, `react-i18next`, `next-intl`, `use-intl` 호출도 해석하므로 마이그레이션 시 유용합니다.
- **[MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)**: Cursor, VS Code, Claude Desktop, Claude Code, ChatGPT에 Intlayer 문서와 CLI를 노출하여 AI 어시스턴트가 최신 문서를 기반으로 정확히 답변하고 `intlayer fill` 등의 명령을 직접 실행할 수 있게 합니다.
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)**: `intlayer-config`, `intlayer-cli`, `intlayer-content` 및 각 프레임워크 전용 스킬을 통해 AI 에이전트에게 라우팅 설정과 콘텐츠 노드 타입을 학습시킵니다.
- **[ESLint 플러그인](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/eslint.md)**: `no-raw-text` 규칙으로 하드코딩된 문자열을 표시하고, 정적 사전 키 및 사용되지 않는 콘텐츠에 대한 추가 규칙을 제공합니다.

</Question>
<Question title="Intlayer는 Expo 및 Metro 번들러와 호환되나요?">

네. 4단계에서 추가하는 Metro 플러그인은 Metro가 시작될 때 사전을 빌드합니다. `.content` 파일이 바뀌어도 Metro는 사전을 다시 빌드하지 않으므로, 개발 중에는 `npx intlayer watch`를 계속 실행해 두세요. Expo Go와 개발 빌드 모두에서 동작합니다.

</Question>
<Question title="기기 언어는 어떻게 감지하나요?">

5단계처럼 `expo-localization`에서 읽어 `IntlayerProvider`에 `defaultLocale`로 전달하세요. `en-US` 같은 태그는 `en`으로 해석되고, 선언하지 않은 언어는 기본 로케일로 대체됩니다. 재시작 후에도 사용자의 선택을 유지하는 방법은 8단계를 참고하세요.

</Question>
<Question title="런타임에 앱 언어를 어떻게 변경하나요?">

8단계에서 다룹니다. `useLocale`은 활성 로케일, 선언된 로케일 및 setter를 노출하며, 콘텐츠를 읽는 컴포넌트가 즉시 다시 렌더링되므로 앱을 다시 시작할 필요 없이 언어가 전환됩니다.

</Question>
<Question title="아랍어나 히브리어와 같은 RTL(우에서 좌로 쓰는) 언어는 어떻게 지원하나요?">

`getHTMLTextDir`을 사용하여 활성 로케일이 RTL인지 확인하고 React Native의 `I18nManager`를 통해 적용하세요. React Native에서는 전체 RTL 레이아웃 전환을 위해 다시 로드가 필요하므로 대다수의 앱에서는 사용자가 RTL 언어를 선택할 때 한 번 확인 메시지를 표시합니다.

</Question>
<Question title="AI를 사용하여 앱을 자동으로 번역하려면 어떻게 하나요?">

`npx intlayer fill`을 실행하세요. 자체 제공업체 및 API 키를 사용하여 원하는 LLM으로 누락된 번역을 채워주며, `--git-diff`를 사용하면 브랜치에서 변경된 콘텐츠로 번역 범위를 제한할 수 있습니다. [fill 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md) 및 [CI/CD 통합](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)을 참조하세요.

- [fill 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/fill.md)
- [CI/CD 통합](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/CI_CD.md)

</Question>
<Question title="Intlayer는 복수형, 성별 및 서식 있는 텍스트(Rich Text)를 지원하나요?">

네: [복수형(plural forms)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/plurial.md), [성별 기반 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/gender.md), 조건문, [삽입(insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md), 긴 텍스트를 위한 [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md) 및 숫자, 날짜, 통화를 위한 [포맷터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/formatters.md)를 지원합니다.

- [복수형(plural forms)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/plurial.md)
- [성별 기반 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/gender.md)
- [삽입(insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md)
- [포맷터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/formatters.md)

</Question>
<Question title="번역가가 코드를 건드리지 않고 콘텐츠를 수정할 수 있나요?">

자체 인프라에서 실행되어 실행 중인 앱에서 직접 텍스트를 수정할 수 있는 [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md) 또는 배포 없이 변경할 수 있도록 콘텐츠를 외부화하는 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)를 통해 가능합니다.

- [비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)

</Question>
<Question title="Intlayer는 무료이며 오픈 소스인가요?">

네, 상업적 사용을 포함하여 Apache 2.0 라이선스에 따라 제공됩니다. 호스팅형 Studio는 선택적 유료 서비스이며 [자체 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)도 가능합니다.

- [자체 호스팅](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)

</Question>

</FAQ>
