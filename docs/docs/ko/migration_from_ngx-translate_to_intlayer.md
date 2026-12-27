---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "ngx-translate에서 Intlayer로 마이그레이션"
description: "Angular 앱을 ngx-translate에서 Intlayer로 단계별로 마이그레이션하세요. compat adapter @intlayer/ngx-translate로 translate 파이프, translate 디렉티브, TranslateService가 그대로 동작합니다."
keywords:
  - ngx-translate
  - "@ngx-translate/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - Angular
slugs:
  - doc
  - migration
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` 플러그인 대신 콘텐츠 규칙으로 메시지 파일 읽기"
  - version: 9.12.0
    date: 2026-12-11
    changes: "커스텀 esbuild 빌더를 angular-intlayer 빌더로 교체"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# ngx-translate에서 Intlayer로 마이그레이션

## ngx-translate에서 Intlayer로 마이그레이션하는 이유

<AccordionGroup>
<Accordion header="HTTP 로더 불필요">

ngx-translate는 `TranslateHttpLoader`를 통해 런타임에 로케일 파일을 가져오므로 첫 렌더링이 지연됩니다. Intlayer는 빌드 시 사전을 컴파일하므로 번역을 즉시 사용할 수 있습니다.

</Accordion>
<Accordion header="유지보수성">

`useIntlayer`를 사용하면 키는 사전에 대해 **타입이 지정**되어 잘못된 키는 빌드 시 실패합니다. compat pipe와 서비스는 일반 문자열 키를 받습니다. 콘텐츠는 이를 사용하는 컴포넌트 옆에 둘 수 있습니다.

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

1. **Compat adapter (기존 앱에 권장)**: `@intlayer/ngx-translate`를 설치합니다. `@ngx-translate/core`와 동일한 API(`provideTranslateService`, `TranslateService`, `TranslatePipe`, `TranslateDirective`)를 노출하고 메시지를 Intlayer 사전에서 제공합니다. 템플릿은 변경할 필요가 없습니다.
2. **전체 마이그레이션**: ngx-translate 호출을 `angular-intlayer`의 `useIntlayer`와 컴포넌트 옆의 `.content.ts` 파일로 점진적으로 교체합니다.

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

`@ngx-translate/core`를 감지하고, 컴포넌트를 변경하지 않은 채 그 뒤에 Intlayer를 연결합니다:

- Intlayer와 `@intlayer/ngx-translate` 어댑터를 설치합니다
- 번들에서 어댑터가 그 자리를 대신하므로 `@ngx-translate/core`를 `devDependencies`로 옮깁니다
- 기존 메시지 파일을 가리키는 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)으로 `intlayer.config.ts`를 생성합니다
- `angular.json`의 `build`, `serve`, `test` 타깃이 ngx-translate 플러그인과 함께 Intlayer 빌더를 사용하도록 설정합니다
- 라우트, provider, 레이아웃은 그대로 둡니다

`--interactive`를 사용하면 선택 도구도 추가할 수 있습니다: AI 번역, GitHub Actions 워크플로, 에이전트 skills, MCP 서버, VS Code 확장 프로그램, Studio.

> AI 에이전트와 CI 작업은 프롬프트에 응답할 수 없습니다. `--interactive` 없이 `npx intlayer init`을 실행하세요.

이미 설정된 항목은 건너뛰므로 다시 실행해도 안전합니다.

- [`init` 명령 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/init.md)

`init`을 실행했다면 2단계부터 4단계까지는 이미 완료되었습니다. 생성된 파일을 검토한 뒤 5단계로 진행하세요.

</Step>
<Step number={2} title="Intlayer 패키지 설치">

Intlayer 패키지와 호환 어댑터를 설치합니다:

```bash packageManager="npm"
npm install intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="pnpm"
pnpm add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="yarn"
yarn add intlayer angular-intlayer @intlayer/ngx-translate
```

```bash packageManager="bun"
bun add intlayer angular-intlayer @intlayer/ngx-translate
```

> `@ngx-translate/core`는 설치된 상태로 두세요. TypeScript 타입을 제공합니다. `@ngx-translate/http-loader`는 제거해도 됩니다.

</Step>
<Step number={3} title="Intlayer 설정">

콘텐츠 규칙이 기존 번역 파일을 가리키게 하세요. namespace마다 파일 하나(`src/i18n/en/home.json`)라면 각 파일이 딕셔너리가 됩니다:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // matches ngx-translate placeholder syntax: {{name}}
      format: "i18next",
      // ./src/i18n/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/i18n/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `'home.title' | translate`는 `home` 사전의 `title` 필드로 해석됩니다. 로케일당 파일 하나(`src/assets/i18n/en.json`)에 중첩된 키를 쓰고 있다면 대신 ``content: ({ locale }) => `./src/assets/i18n/${locale}.json` ``과 `splitKeys: true`를 사용하세요. 최상위 키 각각이 사전이 됩니다.

</Step>
<Step number={4} title="ngx-translate 플러그인 설정">

이 플러그인은 Intlayer 빌드를 실행하고 `@ngx-translate/core`를 `@intlayer/ngx-translate`로 해석하므로 소스 파일을 수정할 필요가 없습니다.

<Tabs>

<Tab label="Intlayer 빌더" value="intlayer-builders">

`angular.json`에서 `build`, `serve`, `test` 타깃이 Intlayer 빌더를 사용하도록 변경하고, `plugins` 옵션으로 ngx-translate 플러그인을 불러오세요.

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

</Tab>

<Tab label="커스텀 esbuild 빌더" value="custom-esbuild">

이미 커스텀 esbuild 빌더(`@angular-builders/custom-esbuild`, Nx)를 사용하고 있나요? 기존 빌더를 유지하고 해당 esbuild 플러그인 목록에 이 플러그인을 추가하세요.

```typescript fileName="esbuild.plugins.ts"
import { ngxTranslateEsbuildPlugin } from "@intlayer/ngx-translate/esbuild";

export default [ngxTranslateEsbuildPlugin()];
```

그런 다음 `angular.json`의 `build` 타깃에 이 파일을 지정하세요:

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "@angular-builders/custom-esbuild:application",
        "options": {
+         "plugins": ["./esbuild.plugins.ts"],
          // ... your existing options
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "@angular-builders/custom-esbuild:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

`angular-intlayer:unit-test` 빌더는 `build` 타깃의 플러그인을 읽으며, `ng test --watch=false`는 테스트가 끝나면 종료됩니다.

</Tab>

<Tab label="Vite (Analog)" value="vite">

`vite.config.ts`에서 `analog()` 옆에 Vite 플러그인을 추가하세요:

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

`vite-intlayer`의 `intlayer()` 플러그인과 같은 옵션을 받습니다.

</Tab>

</Tabs>

</Step>
<Step number={5} title="HTTP 로더 제거">

`provideTranslateService()`는 유지하되 `loader` 옵션은 제거하세요. 메시지는 Intlayer 사전에서 제공됩니다.

```diff fileName="src/app/app.config.ts"
  import type { ApplicationConfig } from "@angular/core";
  import { provideTranslateService } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";

  export const appConfig: ApplicationConfig = {
    providers: [
      provideTranslateService({
        lang: "en",
        fallbackLang: "en",
-       loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
      }),
    ],
  };
```

> `TranslateHttpLoader`와 `@ngx-translate/http-loader`는 제거해도 됩니다.

</Step>
</Steps>

템플릿과 서비스는 변경 없이 계속 동작합니다.

```html fileName="src/app/app.html"
<h1>{{ 'home.title' | translate }}</h1>
<p [translate]="'home.greeting'" [translateParams]="{ name: 'Ada' }"></p>
<h2 translate>home.serviceSection</h2>
```

```typescript fileName="src/app/app.ts"
import { Component, inject } from "@angular/core";
import {
  TranslateDirective,
  TranslatePipe,
  TranslateService,
} from "@ngx-translate/core";

@Component({
  selector: "app-root",
  imports: [TranslateDirective, TranslatePipe],
  templateUrl: "./app.html",
})
export class App {
  private readonly translate = inject(TranslateService);

  readonly message = this.translate.instant("home.title");

  switchTo = (lang: string) => this.translate.use(lang);
}
```

## 전체 마이그레이션

<Steps>
<Step number={6} title="명시적인 import 이름 변경 (선택)" isOptional={true}>

alias는 이미 esbuild 플러그인이 처리합니다. 의존성을 명시적으로 드러내려면:

| 이전                                                            | 이후                                                                |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| `import { TranslateService } from '@ngx-translate/core'`        | `import { TranslateService } from '@intlayer/ngx-translate'`        |
| `import { TranslatePipe } from '@ngx-translate/core'`           | `import { TranslatePipe } from '@intlayer/ngx-translate'`           |
| `import { provideTranslateService } from '@ngx-translate/core'` | `import { provideTranslateService } from '@intlayer/ngx-translate'` |

</Step>
<Step number={7} title="콘텐츠를 .content.ts 파일로 옮기기" isOptional={true}>

새 컴포넌트는 기존 ngx-translate 호출과 함께 네이티브 Intlayer 콘텐츠를 사용할 수 있습니다. `app.config.ts`에서 `provideTranslateService()` 옆에 `angular-intlayer`의 `provideIntlayer()`를 등록한 뒤:

```typescript fileName="src/app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```typescript fileName="src/app/home.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-home",
  template: `<h1>{{ content().title }}</h1>`,
})
export class HomeComponent {
  content = useIntlayer("home");
}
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

| 파일 / 패턴                                    | 더 이상 필요 없는 이유                   |
| ---------------------------------------------- | ---------------------------------------- |
| `TranslateHttpLoader` / 커스텀 로더            | 사전은 Intlayer가 컴파일하고 로드합니다. |
| `@ngx-translate/http-loader`                   | 런타임에 번역 파일을 가져오지 않습니다.  |
| `provideHttpClient()` (번역에만 사용하는 경우) | 같은 이유입니다.                         |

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

<Question title="ngx-translate에서 마이그레이션한 후에도 Angular 앱에 이전 번역이 표시되는 이유는 무엇인가요?">

`provideTranslateService()`에 남아 있는 `loader`를 확인하세요. 남겨 둔 loader는 계속 실행되며, 그 번역이 Intlayer dictionary보다 우선합니다. content rule이 읽는 파일이 유일한 소스가 되도록 `loader` 옵션과 `TranslateHttpLoader`를 제거하세요.

</Question>

<Question title="ngx-translate에서 마이그레이션하려면 Angular builder를 바꿔야 하나요?">

표준 `@angular/build` builder를 사용한다면 그렇습니다. `angular-intlayer` builder로 전환하고 `plugins`에 `@intlayer/ngx-translate/esbuild`를 전달하세요. 커스텀 esbuild builder는 그대로 두고 플러그인만 추가하면 됩니다. Analog 및 기타 Vite 설정에서는 대신 `ngxTranslate()`을 사용합니다.

</Question>

</FAQ>

## Go Further

- [ngx-translate compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/ngx-translate.md)
- [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)
- [Angular와 Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_with_angular_21.md)
- [Intlayer 비주얼 에디터](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/intlayer_visual_editor.md)
