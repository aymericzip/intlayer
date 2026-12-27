---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: 공식 VS 코드 확장
description: VS 코드에서 Intlayer 확장을 사용하여 개발 워크플로우를 향상시키는 방법을 알아보세요. 현지화된 콘텐츠 간 빠른 탐색과 사전 관리를 효율적으로 수행할 수 있습니다.
keywords:
  - VS 코드 확장
  - Intlayer
  - 현지화
  - 개발 도구
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "호환되는 i18n 라이브러리와 이름 변경 명령어 추가"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Intlayer 탭에 누락된 번역 표시 및 텍스트 검색 지원"
  - version: 10.0.0
    date: 2026-12-23
    changes: "설치된 Intlayer 버전이 확장과 호환되지 않을 때 경고 표시"
  - version: 7.3.0
    date: 2025-11-25
    changes: "콘텐츠 추출 명령어 추가"
  - version: 6.1.5
    date: 2025-09-30
    changes: "데모 GIF 추가"
  - version: 6.1.0
    date: 2025-09-24
    changes: "환경 선택 섹션 추가"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Intlayer 탭 / 채우기 및 테스트 명령 추가"
  - version: 5.5.10
    date: 2025-06-29
    changes: "초기 이력"
author: aymericzip
---

# 공식 VS 코드 확장

## 개요

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)는 프로젝트에서 현지화된 콘텐츠 작업 시 개발자 경험을 향상시키기 위해 설계된 **Intlayer**의 공식 Visual Studio Code 확장입니다.

- [확장 링크](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Intlayer VS 코드 확장](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## 기능

### 콘텐츠 추출

React / Vue / Svelte / Angular 컴포넌트에서 콘텐츠를 추출합니다. 한 번에 모두 추출하거나, 각 줄 끝의 `Extract · Ignore` 힌트로 텍스트 하나씩 추출할 수 있습니다.

![콘텐츠 추출](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### 사전 채우기

콘텐츠 파일에 누락된 언어를 AI로 번역합니다.

![사전 채우기](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### 즉시 탐색

키에 마우스를 올리면 번역을 확인할 수 있고, 클릭하면 콘텐츠 파일로 이동합니다.

![컴포넌트와 콘텐츠 파일 간 이동](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### 키 이름 변경

사전 키에서 `F2`를 누르면 콘텐츠 파일과 해당 키를 사용하는 모든 컴포넌트에서 이름이 변경됩니다.

![사전 키 이름 변경](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### 콘텐츠 선언 생성기

다양한 형식(TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML)으로 사전 콘텐츠 파일을 생성합니다.

![콘텐츠 파일 생성](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### 사전 테스트

누락된 번역이 있는지 사전을 테스트합니다.

![사전 테스트](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### 사전을 최신 상태로 유지

프로젝트의 최신 콘텐츠로 사전을 최신 상태로 유지합니다.

![사전 재구성](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### 프로젝트 스캔

텍스트가 아직 하드코딩된 컴포넌트와 코드에서 전혀 사용하지 않는 사전을 나열합니다.

![추출되지 않은 컴포넌트와 사용되지 않는 콘텐츠](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## 호환되는 i18n 라이브러리

확장을 사용하기 위해 코드를 다시 작성할 필요가 없습니다. Intlayer는 아래의 각 라이브러리를 위한 어댑터를 제공합니다. import와 번역 호출은 그대로 유지되고, 콘텐츠는 Intlayer가 제공합니다.

![react-i18next 키의 호버 및 정의로 이동](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

이러한 호출에서는 줄 끝 텍스트, 호버 미리보기, 정의로 이동, **Active File** 목록, 사용되지 않는 콘텐츠 감지를 사용할 수 있습니다.

| 라이브러리                                                                                                  | 어댑터                    | 확장이 인식하는 호출                                                                                  |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, 템플릿에서도 지원                                               |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

이 라이브러리 중 하나를 Intlayer 없이 사용하는 프로젝트를 열면 확장이 어댑터 설정을 제안합니다. **Set up Intlayer**를 선택하면 `intlayer init`이 실행됩니다.

## 사용법

### 빠른 탐색

1. Intlayer 또는 [호환되는 i18n 라이브러리](#호환되는-i18n-라이브러리)를 사용하는 프로젝트를 엽니다.
2. 다음과 같이 `useIntlayer()` 호출을 찾습니다:

   ```tsx
   const content = useIntlayer("app");
   ```

3. 키(예: `"app"`)에서 **명령-클릭**(`⌘+클릭` macOS) 또는 **Ctrl+클릭**(Windows/Linux)을 합니다.
4. VS Code가 자동으로 해당 사전 파일을 엽니다. 예: `src/app.content.ts`.

### Intlayer 탭 (활동 표시줄)

전용 사이드 탭에서 번역이 누락된 사전을 확인하고 채우며, 키나 텍스트로 콘텐츠를 검색합니다.

![Intlayer 탭 (활동 표시줄)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

사이드 탭을 사용하여 사전을 탐색하고 관리하세요:

- 활동 표시줄에서 Intlayer 아이콘을 엽니다. 배지는 번역이 누락된 사전의 수를 표시합니다.
- **Actions**의 맨 위에는 Studio 계정이 있습니다. 클릭하여 로그인하거나, Studio를 열거나, 로그아웃할 수 있습니다. 그 아래에서 모든 Intlayer 명령어를 실행할 수 있습니다: 콘텐츠(Fill, Review, Test, Build, Extract), Studio(Pull, Push), 도구, 설정(AI 제공자, MCP 서버, agent skills, 언어 서버, lint 규칙, CI 등).
- **Active File**은 열린 파일이 사용하거나 선언한 사전과 각 필드의 텍스트를 나열합니다. 필드를 클릭하면 선언이 열립니다. 파일에 하드코딩된 텍스트가 있으면 여기에서 추출할 수 있습니다.
- **Missing Translations**는 불완전한 사전과 누락된 언어를 나열합니다. 누락된 언어는 경고로 표시되며, `requiredLocales`에 포함된 언어이면 오류로 표시됩니다.
- **All Dictionaries**는 모든 사전과 그 상태를 나열합니다. 행에 마우스를 올리면 번역을 미리 볼 수 있고, 클릭하면 콘텐츠 파일이 열립니다. 편집기에 열려 있는 콘텐츠 파일이 선택됩니다.
- **Not Extracted**는 텍스트가 아직 하드코딩된 컴포넌트를 나열합니다. 섹션을 펼치면 프로젝트를 스캔하며, 각 행에서 컴포넌트를 추출할 수 있습니다.
- **Unused Content**는 코드에서 전혀 사용하지 않는 사전을 나열합니다. 섹션을 펼치면 프로젝트를 스캔합니다.
- **All Dictionaries**의 돋보기(**Intlayer: Search Dictionaries**)를 사용하면 키로 사전을 찾거나 앱에 표시되는 텍스트로 필드를 찾을 수 있습니다.
- 행의 마술봉을 사용하면 누락된 번역을 채울 수 있습니다. 행을 마우스 오른쪽 버튼으로 클릭하면 풀 또는 푸시할 수 있습니다.

### 명령어 접근

콘텐츠 사전을 빌드, 푸시, 풀, 채우기, 테스트를 손쉽게 수행합니다.

![명령어 목록](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

명령어는 **명령 팔레트**에서 접근할 수 있습니다.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **사전 빌드(Build Dictionaries)**
- **사전 푸시(Push Dictionaries)**
- **사전 풀(Pull Dictionaries)**
- **사전 채우기(Fill Dictionaries)**
- **사전 테스트(Test Dictionaries)**
- **사전 파일 생성(Create Dictionary File)**

### 버전 호환성

확장은 Intlayer의 메이저 버전을 따릅니다. 프로젝트가 더 오래된 메이저 버전을 사용하면(예: v10 확장과 Intlayer v9) 콘텐츠 파일 형식, 설정, 언어 서버가 다르기 때문에 확장이 두 가지 작업이 포함된 경고를 표시합니다:

- **Run intlayer upgrade**: 터미널에서 새 버전의 [`upgrade` 명령어](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/upgrade.md)를 실행합니다. 패키지를 업그레이드한 다음 설정과 콘텐츠 파일을 마이그레이션합니다.
- **Migration guide**: 거쳐야 하는 각 메이저 버전의 릴리스 노트를 엽니다.

이 명령어는 바로 이전 메이저 버전의 파일만 마이그레이션합니다. v6처럼 더 오래된 버전에서는 마이그레이션 가이드를 순서대로 따르세요. 업그레이드가 완료되지 않은 경우에도 확장이 해당 가이드를 안내합니다.

### 환경 변수 로딩

AI API 키와 Intlayer 클라이언트 ID 및 시크릿을 환경 변수에 저장하세요.

`intlayer.config`가 `process.env`를 읽으면, 확장은 프로젝트에서 처음 찾은 env 파일을 불러와 Intlayer 명령어를 실행합니다.

- **로드 순서(우선순위)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **비파괴적**: 기존의 `process.env` 값은 덮어쓰지 않습니다.
- **범위**: 파일은 Intlayer 프로젝트의 디렉토리에서 읽습니다. 모노레포에서는 각 프로젝트가 자체 파일을 사용합니다.

#### 활성 환경 선택

명령 팔레트를 열고 `Intlayer: Select Environment`를 실행한 다음 환경(예: `development`, `staging`, `production`)을 선택합니다. 기본값은 `development`입니다.

## 자주 묻는 질문

<FAQ>

<Question title="VS Code에서 누락된 번역은 어떻게 찾나요?">

Activity Bar의 Intlayer 아이콘을 여세요. 배지는 불완전한 dictionary 수를 표시하고, **Missing Translations**는 각 dictionary와 누락된 locale을 나열합니다. `requiredLocales`에 있는 locale은 오류로, 나머지는 경고로 표시됩니다. 행의 마법봉 아이콘을 누르면 AI가 누락 부분을 채웁니다.

</Question>

<Question title="VS Code에서 하드코딩된 문자열을 번역 파일로 추출하려면 어떻게 하나요?">

React, Vue, Svelte 또는 Angular 컴포넌트를 열고, 줄 끝의 `Extract · Ignore` 힌트로 텍스트 하나를 처리하거나 extract action을 실행해 모두 한 번에 콘텐츠 파일로 옮기세요. 아직 작업이 남은 컴포넌트를 찾으려면 Intlayer 탭에서 **Not Extracted**를 펼치세요.

</Question>

<Question title="VS Code 확장 프로그램과 별도로 Intlayer LSP를 설치해야 하나요?">

아니요. [language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/lsp.md)는 확장 프로그램에 번들되어 자동으로 시작되므로, 정의로 이동, hover 미리 보기, 키 자동 완성이 추가 설정 없이 동작합니다. `@intlayer/lsp`는 Neovim, Helix, Claude Code 같은 다른 에디터나 에이전트에서만 직접 설치하세요.

</Question>

</FAQ>
