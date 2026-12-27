---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "svelte-i18n에서 Intlayer로 마이그레이션"
description: "Svelte 또는 SvelteKit 앱을 svelte-i18n에서 Intlayer로 단계별로 마이그레이션하세요. compat adapter @intlayer/svelte-i18n으로 $_, $date, $number 스토어가 그대로 동작합니다."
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
    changes: "`syncJSON` / `syncPO` 플러그인 대신 콘텐츠 규칙으로 메시지 파일 읽기"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# svelte-i18n에서 Intlayer로 마이그레이션

## svelte-i18n에서 Intlayer로 마이그레이션하는 이유

<AccordionGroup>
<Accordion header="번들 크기">

Intlayer는 로케일 파일 전체가 아니라 각 페이지가 사용하는 사전만 배포합니다. 네이티브 `svelte-intlayer` 라이브러리는 gzip 기준 **3.8 KiB**이고 `svelte-i18n`은 16.6 KiB입니다. 10개 페이지, 10개 언어의 동일한 앱에서 한 페이지가 내려받는 JavaScript는 스코프 동적 로딩에서 55.9 KB 대신 **42.7 KB**, 정적 로딩에서 106.3 KB 대신 62.2 KB입니다([벤치마크](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/benchmark/svelte.md)). 이 수치는 호환 어댑터가 아닌 네이티브 `svelte-intlayer`를 측정한 것입니다.

![Svelte에서 측정한 라이브러리 크기(gzip): svelte-intlayer 3.8 KiB, svelte-i18n 16.6 KiB, paraglide-js 1.8 KiB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="유지보수성">

사전은 **타입이 지정**됩니다. `useIntlayer`에서는 잘못된 키나 필드가 TypeScript 오류가 됩니다. `$_`의 id는 일반 문자열로 남습니다. 콘텐츠는 이를 사용하는 컴포넌트 옆에 둘 수 있습니다.

</Accordion>
<Accordion header="AI 에이전트">

컴포넌트 옆에 있는 콘텐츠는 LLM에 **필요한 컨텍스트를 줄여 줍니다**. Intlayer는 누락된 번역을 검사하는 **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)**, **[MCP 서버](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/mcp_server.md)**, **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/agent_skills.md)**를 제공합니다.

</Accordion>
<Accordion header="자동화">

원하는 LLM으로 CI/CD 파이프라인에서 누락된 메시지를 번역하거나, [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)에서 백그라운드로 번역하세요.

</Accordion>
<Accordion header="비개발자와 함께 확장">

Intlayer는 셀프 호스팅 **[비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)**와 **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_studio.md)**를 제공하여 번역가와 카피라이터가 실시간으로 콘텐츠를 편집할 수 있습니다.

</Accordion>
</AccordionGroup>

> 이 라이브러리들이 어디서 왔는지 알고 싶다면 [JavaScript i18n의 역사](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ko/history_of_i18n.md)를 읽어 보세요.

## 마이그레이션 전략

1. **Compat adapter (기존 앱에 권장)**: `@intlayer/svelte-i18n`을 설치합니다. `svelte-i18n`과 동일한 API(`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…)를 노출하고 메시지를 Intlayer 사전에서 제공합니다. ICU MessageFormat은 이전처럼 동작합니다.
2. **전체 마이그레이션**: svelte-i18n 스토어를 `svelte-intlayer`의 `useIntlayer`와 컴포넌트 옆의 `.content.ts` 파일로 점진적으로 교체합니다.

## 목차

<TOC/>

## 빠른 마이그레이션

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

`svelte-i18n`를 감지하고, 컴포넌트를 변경하지 않은 채 그 뒤에 Intlayer를 연결합니다:

- Intlayer와 `@intlayer/svelte-i18n` 어댑터를 설치합니다
- 번들에서 어댑터가 그 자리를 대신하므로 `svelte-i18n`를 `devDependencies`로 옮깁니다
- 기존 메시지 파일을 가리키는 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)으로 `intlayer.config.ts`를 생성합니다
- `vite.config.ts`에 `svelteI18n()`을 추가합니다
- 라우트, provider, 레이아웃은 그대로 둡니다

`--interactive`를 사용하면 선택 도구도 추가할 수 있습니다: AI 번역, GitHub Actions 워크플로, 에이전트 skills, MCP 서버, VS Code 확장 프로그램, Studio.

> AI 에이전트와 CI 작업은 프롬프트에 응답할 수 없습니다. `--interactive` 없이 `npx intlayer init`을 실행하세요.

이미 설정된 항목은 건너뛰므로 다시 실행해도 안전합니다. 모든 옵션과 하위 명령은 [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)를 참고하세요.

- [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)

`init`을 실행했다면 2~4단계는 이미 완료되었습니다. 생성된 파일을 검토한 뒤 5단계로 진행하세요. 콘텐츠 규칙에서 `format: "icu"`를 설정하세요. 현재 `init`은 `i18next`를 기록하는데, 이 경우 `{name}`이 일반 텍스트로 출력됩니다.

</Step>
<Step number={2} title="Intlayer 패키지 설치">

Intlayer 패키지와 호환 어댑터를 설치합니다:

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

> `svelte-i18n`은 설치된 상태로 두세요(`devDependencies`면 충분합니다). 변경하지 않은 `svelte-i18n` import는 여기에서 TypeScript 타입을 가져옵니다.

</Step>
<Step number={3} title="Intlayer 설정">

콘텐츠 규칙이 기존 번역 파일을 가리키게 하세요. namespace마다 파일 하나(`src/locales/en/home.json`)라면 각 파일이 딕셔너리가 됩니다:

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

> `$_('home.title')`은 `home` 사전의 `title` 필드로 해석됩니다. 로케일당 파일 하나(`src/locales/en.json`)에 중첩된 namespace를 쓰고 있다면 대신 `content: ({ locale }) => \`./src/locales/${locale}.json\``을 사용하세요. 최상위 키 각각이 사전이 됩니다.

</Step>
<Step number={4} title="Vite 플러그인 추가">

`svelteI18n()`은 Intlayer 빌드를 실행하고 `svelte-i18n`을 `@intlayer/svelte-i18n`으로 alias하므로 소스 파일을 수정할 필요가 없습니다.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> SvelteKit에서는 같은 `plugins` 배열에서 `sveltekit()` 뒤에 `svelteI18n()`을 추가하세요.

</Step>
<Step number={5} title="i18n 설정 단순화">

`init()`은 유지하되 `register()`와 `addMessages()`는 제거하세요. 메시지는 Intlayer 사전에서 제공됩니다.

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

컴포넌트는 변경 없이 계속 동작합니다.

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

`$locale = 'fr'`을 설정하면 svelte-i18n 스토어와 `useIntlayer`의 언어가 함께 바뀝니다.

## 전체 마이그레이션

<Steps>
<Step number={6} title="명시적인 import 이름 변경 (선택)" isOptional={true}>

alias는 이미 Vite 플러그인이 처리합니다. 의존성을 명시적으로 드러내려면:

| 이전                                         | 이후                                                   |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="콘텐츠를 .content.ts 파일로 옮기기" isOptional={true}>

새 컴포넌트는 기존 svelte-i18n 호출과 함께 네이티브 Intlayer 콘텐츠를 사용할 수 있습니다.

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
<Step number={8} title="AI 기반 번역 활성화" isOptional={true}>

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

채워진 번역은 JSON 파일에 다시 기록됩니다. AI 설정은 [CLI 문서](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/index.md)를 참고하세요.

</Step>
</Steps>

## 마이그레이션 후 삭제할 수 있는 항목

| 파일 / 패턴                         | 더 이상 필요 없는 이유                              |
| ----------------------------------- | --------------------------------------------------- |
| `register()` / `addMessages()` 호출 | 사전은 Intlayer가 컴파일하고 로드합니다.            |
| 렌더링 전 `waitLocale()`            | 로케일이 설정되는 즉시 메시지를 사용할 수 있습니다. |

## TypeScript 설정

생성된 타입을 `tsconfig.json`에 포함하세요.

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Git 설정

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## 자주 묻는 질문

<FAQ>

<Question title="svelte-i18n의 register()로 런타임에 일부 메시지를 계속 로드할 수 있나요?">

네. 어댑터는 자체 API에서 가져오는 메시지처럼 Intlayer 밖에 있는 카탈로그를 위해 `register()`, `addMessages()`, `waitLocale()`을 유지합니다. content rule 파일에서 오는 메시지에는 이들이 필요 없으므로, 해당 파일을 import하던 loader는 제거하세요.

</Question>

<Question title="Svelte에서 단일 en.json 파일을 컴포넌트별 콘텐츠로 옮기려면 어떻게 하나요?">

``content: ({ locale }) => `./src/locales/${locale}.json` ``로 시작하면 최상위 키가 각각 dictionary가 되고 `$_` 호출은 그대로 유지됩니다. 그런 다음 키를 하나씩 해당 컴포넌트 옆의 `.content.ts` 파일로 옮기고, `svelte-intlayer`의 `useIntlayer`로 읽고, 모든 JSON 파일에서 그 키를 삭제하세요.

</Question>

</FAQ>

## Go Further

- [svelte-i18n compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/svelte-i18n.md)
- [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)
- [Vite, Svelte와 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_vite+svelte.md)
- [SvelteKit과 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_svelte_kit.md)
- [Intlayer 비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
