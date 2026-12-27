---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: 프로젝트에 Intlayer 설정"
description: "intlayer init을 실행해 기존 프로젝트에 Intlayer를 추가하세요. 프레임워크나 현재 i18n 라이브러리를 감지하고, 패키지를 설치하고, 설정을 작성하고, 번들러를 연결합니다."
keywords:
  - 초기화
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci가 GitLab CI, Bitbucket Pipelines, Codeberg 파이프라인을 생성"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`compiler.output`과 sync 플러그인 대신 콘텐츠 규칙 작성"
  - version: 9.12.1
    date: 2026-12-18
    changes: "init editor 추가. init database 추가. init analytics 추가"
  - version: 9.11.0
    date: 2026-12-09
    changes: "프레임워크 설정, i18n 라이브러리 감지, 대화형 질문, init repository 문서화"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init이 lint / Prettier 플러그인도 등록; init ai 추가; TanStack 라우트에서 .content 파일 무시"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init는 패키지 설치와 프레임워크 설정만 수행; 단계별 전용 하위 명령 추가; 터미널이 없으면 --interactive가 실패"
  - version: 9.5.6
    date: 2026-09-21
    changes: "init infra 하위 명령어 추가"
  - version: 8.6.4
    date: 2026-03-31
    changes: "--no-gitignore 옵션 추가"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init 명령어 추가"
author: aymericzip
---

# Intlayer 초기화

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init`은 기존 프로젝트에 Intlayer를 추가합니다. 프레임워크, 패키지 매니저, 이미 사용 중인 i18n 라이브러리를 감지한 다음 패키지를 설치하고 설정을 대신 작성합니다. 완료되면 프레임워크 가이드를 따라 콘텐츠를 선언하세요.

그 외의 모든 것(AI 번역, CI 워크플로, 에이전트 skills, MCP 서버, 에디터 도구, Studio, 비주얼 에디터, 애널리틱스, 데이터베이스, 인프라)은 선택 사항입니다. [`--interactive` 체크리스트](#인터랙티브-모드)에서 선택하거나 [전용 하위 명령](#단계별로-설정하기)을 실행하세요.

## 목차

<TOC/>

## 하는 일

프로젝트 루트에서 실행하면 `intlayer init`은 다음을 수행합니다.

1. 스택에 맞는 **패키지를 설치**하고(예: `intlayer`, `react-intlayer`, `vite-intlayer`) 오래된 Intlayer 패키지를 업데이트합니다.
2. **설정 파일을 생성**합니다: `intlayer.config.ts`, JavaScript 프로젝트에서는 `intlayer.config.mjs`. 기존 설정 파일은 절대 덮어쓰지 않습니다.
3. **TypeScript를 설정**합니다: Intlayer 타입(`.intlayer/**/*.ts`)을 모든 `tsconfig.json`에 추가합니다.
4. **`.gitignore`를 업데이트**합니다: 생성되는 `.intlayer` 폴더를 기존 파일에 추가합니다(`--no-gitignore`로 건너뛰기).
5. **프레임워크를 연결**합니다. [아래 표](#프레임워크-설정)를 참고하세요.
6. **lint 및 포맷 플러그인을 등록**합니다: 프로젝트가 ESLint (9+)나 oxlint로 lint하거나 Prettier로 포맷하는 경우 `eslint-plugin-intlayer` / `prettier-plugin-intlayer`를 설치하고 설정에 추가합니다. 안전하게 수정할 수 없는 설정에는 붙여 넣을 snippet을 출력합니다.

생성된 설정은 영어만, 또는 찾아낸 JSON 메시지 파일의 로케일을 선언합니다. `internationalization.locales`에 로케일을 추가하세요([설정 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/configuration.md)).

### 프레임워크 설정

| 프레임워크                                                                  | `init`이 변경하는 내용                                                                                                                                                                    |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                          | `next.config.ts`를 `withIntlayer()`로 감싸고, `proxy.ts`(Next.js 16 이전에는 `middleware.ts`)를 생성하고, 페이지를 `app/[locale]`로 옮기고, 루트 레이아웃을 `IntlayerProvider`로 감쌉니다 |
| Next.js Pages Router                                                        | `next.config.ts`를 `withIntlayer()`로 감쌉니다                                                                                                                                            |
| TanStack Start (React)                                                      | `vite.config.ts`에 `intlayer()`를 추가하고, `routes/`의 `.content` 파일을 무시하고, 라우트를 `{-$locale}`로 옮기고, 루트 문서를 `IntlayerProvider`로 감쌉니다                             |
| Vite 앱(React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | `vite.config.ts`에 `intlayer()` 플러그인을 추가하고, TanStack Router에서는 `routes/`의 `.content` 파일을 무시합니다                                                                       |
| Nuxt                                                                        | `nuxt.config.ts`에 `nuxt-intlayer` 모듈을 추가합니다                                                                                                                                      |
| Astro                                                                       | `astro.config.mjs`에 `intlayer()` 통합을 추가합니다                                                                                                                                       |
| React Native / Expo                                                         | `metro.config.js`에 Intlayer Metro 플러그인을 추가하거나 파일을 생성합니다                                                                                                                |
| Express, Fastify, Hono, Elysia, NestJS (Express 기반)                       | 서버 진입 파일에 Intlayer 미들웨어를 등록합니다                                                                                                                                           |

- 페이지와 라우트는 로케일이 URL에 포함될 때만 로케일 세그먼트 아래로 이동합니다([라우팅](#옵션) `prefix-no-default` 또는 `prefix-all`).
- 안전하게 변환할 수 없는 코드는 그대로 두고, 직접 추가할 내용을 출력합니다.
- `--no-framework-setup`은 프로젝트 설정(설정 파일, `tsconfig.json`, `.gitignore`, 프레임워크 파일)을 건너뜁니다.

### 다른 i18n 라이브러리에서 마이그레이션

프로젝트가 이미 i18n 라이브러리(i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …)를 사용 중이면, `init`은 대신 그 뒤에 Intlayer를 연결합니다.

- 해당 `@intlayer/*` 호환 어댑터를 설치합니다
- bundle에서 어댑터가 원래 라이브러리를 대신하므로, 원래 라이브러리를 `devDependencies`로 옮깁니다
- 찾은 로케일과, 메시지 파일을 가리키는 [콘텐츠 규칙](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/content_rules.md)(예: `{ format: 'next-intl' }`)으로 `intlayer.config.ts`를 생성합니다
- 어댑터 플러그인을 `vite.config.ts`, `astro.config.mjs`, `next.config.ts` 또는 `nuxt.config.ts`에 추가합니다
- 라우트, 프로바이더, 레이아웃은 그대로 둡니다

번역 호출은 그대로 계속 동작합니다. 라이브러리별 [마이그레이션 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/migration.md)를 참고하세요.

## 인터랙티브 모드

```bash
npx intlayer init --interactive
```

`--interactive`(`-i`)를 사용하면 무엇을 설정할지 선택할 수 있습니다.

1. **설정 단계 체크리스트**. GitHub App, Chrome 확장 프로그램, 비주얼 에디터, 애널리틱스, 데이터베이스, 인프라를 제외하고 모두 미리 선택되어 있습니다(lint와 Prettier는 프로젝트가 이미 사용하는 경우에만).
   - **Codebase**: 패키지, 프로젝트 설정, AI 번역, CI 파이프라인, GitHub App
   - **DevTools**: VS Code 확장 프로그램, lint 규칙, Prettier 플러그인, Chrome 확장 프로그램
   - **코딩 어시스턴트**: AI skills, MCP 서버, 에디터 LSP
   - **Studio**: Studio 로그인, 로컬 비주얼 에디터, 애널리틱스, 데이터베이스, git 저장소, 인프라(데스크톱 앱 또는 셀프 호스팅)
2. 웹 앱의 **로케일 라우팅**(`--routing`과 동일).
3. **콘텐츠 선언 방식**(`--content`와 동일): 구성, 형식, 그리고 JSON 카탈로그의 경우 메시지 문법.

기존 i18n 라이브러리가 감지되면 라우팅과 콘텐츠 질문은 건너뜁니다. 해당 라이브러리가 자체 라우팅과 카탈로그를 유지하기 때문입니다.

`--interactive`에는 터미널이 필요합니다. 터미널이 없으면(AI 에이전트, CI 작업) 명령이 실패하고 대신 실행할 [하위 명령](#단계별로-설정하기)을 나열합니다.

## 옵션

- `--project-root [projectRoot]`: 프로젝트 루트. 기본값은 작업 디렉터리부터 찾아 올라가 가장 가까운 `package.json`이 있는 폴더입니다.
- `-i, --interactive`: 체크리스트에서 설정 단계를 선택합니다. [인터랙티브 모드](#인터랙티브-모드)를 참고하세요.
- `--routing <routing>`: URL에 로케일이 표시되는 방식:
  - `prefix-no-default` (기본값): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, 로케일은 쿠키나 헤더에서 가져옴
  - `search-params`: `/about?locale=fr`
  - `none`: proxy도 로케일 세그먼트도 없음, 로케일을 직접 관리
- `--content <layout>`: 콘텐츠를 선언하는 방식:
  - `multilingual`: 컴포넌트 옆에 `{fileName}.content.{ts,json}`, 모든 로케일을 한 파일에(`ts`의 기본값, `json`은 콘텐츠 규칙)
  - `per-locale`: 컴포넌트 옆에 `{fileName}.{locale}.content.{ts,json}`(콘텐츠 규칙 추가)
  - `centralized`: 로케일마다 `/locales/{locale}.{json,po}` 파일 하나(콘텐츠 규칙 추가)
  - `namespaces`: `/locales/{locale}/{namespace}.{json,po}` 파일(콘텐츠 규칙 추가)
- `--content-format <format>`: `--content`와 함께 사용. `multilingual` / `per-locale`에는 `ts` 또는 `json`, `centralized` / `namespaces`에는 `json` 또는 `po`. 기본값은 앞의 것입니다.
- `--message-format <format>`: JSON에서 `--content centralized` 또는 `namespaces`와 함께 사용. 파일의 메시지 구문으로, 규칙의 `format`에 기록됩니다: `icu`(기본값), `i18next`, `vue-i18n`, `intlayer`.
- `--no-gitignore`: `.intlayer`를 `.gitignore`에 추가하지 않습니다.
- `--no-framework-setup`: 프로젝트 설정을 건너뜁니다.
- `--no-eslint`: Intlayer lint 규칙을 활성화하지 않습니다.
- `--no-prettier`: Intlayer Prettier 플러그인을 추가하지 않습니다.
- `--no-github-actions`: `--interactive`와 함께 사용하면, 선택되어 있어도 CI 파이프라인을 생성하지 않습니다.

## 단계별로 설정하기

`--interactive` 체크리스트의 각 단계에는 전용 하위 명령이 있습니다. 값을 플래그로 넘기면 아무것도 묻지 않으므로 AI 에이전트나 CI 작업에서 실행할 수 있습니다 (`studio`와 `repository`는 브라우저 작업을 기다립니다).

| 명령                                                                           | 설정 내용                                                                                                                                                                        |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | 누락된 Intlayer 패키지를 설치하고 오래된 패키지를 업데이트합니다                                                                                                                 |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | 설정 파일, TypeScript, `.gitignore`, [프레임워크 설정](#프레임워크-설정)                                                                                                         |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | AI 제공자의 SDK를 설치하고, 모델 목록을 표시하고, API 키를 `.env`에 저장합니다                                                                                                   |
| `intlayer init ci [--provider <provider>]`                                     | `github`, `gitlab`, `bitbucket`, `codeberg`용 `fill` 및 `test` 파이프라인. 기본값은 `origin` 원격 저장소의 호스트입니다                                                          |
| `intlayer init github-app`                                                     | [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/github_app.md) 설치 페이지를 엽니다. 같은 파이프라인을 풀 리퀘스트로 추가합니다. GitHub 저장소만 지원 |
| `intlayer init vscode-extension`                                               | `.vscode/extensions.json`에서 Intlayer 확장 프로그램을 추천합니다                                                                                                                |
| `intlayer init lsp`                                                            | `.vscode/settings.json`의 Intlayer 언어 서버                                                                                                                                     |
| `intlayer init eslint`                                                         | Intlayer lint 규칙(ESLint / oxlint), 프로젝트가 이미 lint하는 경우                                                                                                               |
| `intlayer init prettier`                                                       | Intlayer Prettier 플러그인, 프로젝트가 이미 Prettier로 포맷하는 경우                                                                                                             |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | AI 에이전트용 skills 형태의 Intlayer 문서                                                                                                                                        |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Intlayer MCP 서버                                                                                                                                                                |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Intlayer 브라우저 확장 프로그램의 스토어 페이지를 엽니다                                                                                                                         |
| `intlayer init studio`                                                         | 브라우저를 통해 Intlayer Studio에 로그인하고 자격 증명을 `.env`에 저장합니다                                                                                                     |
| `intlayer init editor`                                                         | `intlayer-editor`를 개발 의존성으로 설치하고 구성에서 에디터를 활성화합니다                                                                                                      |
| `intlayer init analytics`                                                      | `@intlayer/analytics`를 설치해 어떤 콘텐츠가 표시되는지 추적하고 A/B 테스트를 실행합니다                                                                                         |
| `intlayer init database`                                                       | `@intlayer/db`와 `zod`를 설치해 앱 데이터를 다국어 테이블에 저장할 수 있도록 합니다                                                                                              |
| `intlayer init repository`                                                     | 브라우저를 통해 git 저장소를 Studio 프로젝트에 연결하고 빌드 설정을 지정합니다                                                                                                   |
| `intlayer init infra --mode <desktop/docker/compose>`                          | 데스크톱 앱 또는 셀프 호스팅 스택                                                                                                                                                |

### AI 에이전트나 CI 작업에서

AI 에이전트의 셸에는 터미널이 없어 프롬프트에 답할 수 없습니다. 기본 명령을 실행한 다음 필요한 하위 명령을 실행하세요.

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

터미널이 없을 때:

- `init skills`는 `--skills`가 지정되지 않으면 스택에 맞는 skills를 설치합니다(예: `--skills Usage Content React`).
- `init skills`와 `init mcp`는 `--platform`이 지정되지 않으면 감지된 AI 플랫폼(Claude Code, Cursor, VS Code, Windsurf, …)을 사용하며, 감지된 플랫폼이 없으면 플랫폼 목록과 함께 실패합니다.
- `init mcp`는 `--transport`가 지정되지 않으면 `stdio` 전송을 사용합니다.
- `init infra`에는 `--mode`가 필요하고, `init extension`은 `--browser`가 지정되지 않으면 스토어 링크만 출력합니다.

MCP 서버는 항상 프로젝트 안에 설정됩니다(Claude Code의 경우 `.mcp.json`).

## 예시

```bash
# 모든 URL 앞에 로케일 붙이기
npx intlayer init --routing prefix-all

# 컴포넌트마다 .content.ts 파일 하나, 모든 로케일 포함
npx intlayer init --content multilingual --content-format ts

# i18next 문법으로 작성된 중앙 집중식 JSON 카탈로그
npx intlayer init --content centralized --message-format i18next

# 모노레포의 패키지
npx intlayer init --project-root ./apps/web

# .gitignore 그대로 두기
npx intlayer init --no-gitignore
```

### 인프라 설정(데스크톱 앱 또는 셀프 호스팅)

```bash
npx intlayer init infra
```

Intlayer를 어떻게 실행할지 물은 다음, 호스팅된 설치 프로그램(`https://intlayer.org/install.sh`, Windows에서는 `install.ps1`)을 내려받아 실행합니다.

- **데스크톱 앱**: Intlayer Cloud에 연결된 네이티브 대시보드를 컴퓨터에 설치합니다.
- **올인원 Docker**: 대시보드 + API + MongoDB + Redis + MinIO를 하나의 컨테이너로.
- **Docker Compose**: 서비스마다 컨테이너 하나, 확장 가능한 셀프 호스팅용.

`--mode`로 메뉴를 건너뛸 수 있습니다.

```bash
npx intlayer init infra --mode compose
```

설치 프로그램 설정은 [`init infra` 레퍼런스](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/infra.md)를, 각 모드가 설정하는 내용은 [셀프 호스팅 가이드](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/self_hosting.md)를 참고하세요.

## 출력 예시

Vite + React 프로젝트에서:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## 자주 묻는 질문

<FAQ>

<Question title="기존 Next.js, Vite 또는 Nuxt 프로젝트에 i18n을 추가하려면 어떻게 하나요?">

프로젝트 루트에서 `npx intlayer init`을 실행하세요. 프레임워크와 패키지 매니저를 감지해 패키지를 설치하고, `intlayer.config.ts`를 생성하며, `tsconfig.json`과 `.gitignore`를 업데이트하고, 번들러나 모듈을 연결합니다. 그런 다음 `internationalization.locales`에 언어를 추가하고 콘텐츠를 선언하세요. 안전하게 변경할 수 없는 코드는 그대로 두고 안내 메시지를 출력합니다.

</Question>

<Question title="intlayer init을 두 번 실행해도 안전한가요?">

네. 이 명령은 멱등성이 있습니다. 두 번째 실행은 이미 설정된 항목을 건너뛰며, 기존 설정 파일을 덮어쓰지 않습니다. 오래된 Intlayer 패키지는 업그레이드합니다. 설정 파일, `tsconfig.json`, `.gitignore`, 프레임워크 파일을 변경하지 않고 패키지만 설치하려면 `--no-framework-setup`을 전달하세요.

</Question>

<Question title="CI나 AI 에이전트에서 intlayer init --interactive가 실패하는 이유는 무엇인가요?">

`--interactive` 체크리스트는 답변을 읽을 터미널이 필요한데, CI 작업과 에이전트 shell에는 터미널이 없습니다. 플래그 없이 `npx intlayer init`을 실행한 다음, `intlayer init ci`나 `intlayer init mcp --platform Claude` 같은 하위 명령으로 원하는 단계를 추가하세요. 플래그로 전달한 값은 다시 묻지 않습니다.

</Question>

</FAQ>

## 참고

- 이 명령은 멱등적입니다. 다시 실행해도 안전하며, 이미 설정된 항목은 건너뜁니다.
- 기존 설정 파일은 절대 덮어쓰지 않습니다.
- `include` 배열이 없는 `tsconfig.json` 파일(references를 사용하는 solution 형식 설정)은 건너뜁니다.
- 프로젝트 루트에서 `package.json`을 찾지 못하면 명령이 오류와 함께 종료됩니다.
