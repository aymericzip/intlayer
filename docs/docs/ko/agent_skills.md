---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "AI 코딩 에이전트를 위한 Intlayer Agent Skills"
description: "AI 코딩 에이전트에 Intlayer 스킬을 제공하세요: 콘텐츠, 메타데이터, 사이트맵, Server Actions 설정 가이드."
keywords:
  - Intlayer
  - Agent Skills
  - AI 에이전트
  - 국제화
  - 문서
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "초기 내역"
author: aymericzip
---

# Agent Skills

## 설정

### CLI 사용하기

`intlayer init skills`는 Agent Skills를 설정하는 가장 쉬운 방법입니다. 사용자 환경을 감지하고 플랫폼에 필요한 구성 파일을 설치합니다.

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Vercel Skill SDK 사용하기

```bash
npx skills add aymericzip/intlayer-skills
```

### VS Code 확장 프로그램 사용하기

1. 명령 팔레트를 엽니다 (Ctrl+Shift+P 또는 Cmd+Shift+P).
2. `Intlayer: Setup AI Agent Skills`을 입력합니다.
3. 사용하는 플랫폼을 선택합니다 (예: `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` 등).
4. 설치하려는 Agent Skills를 선택합니다 (예: `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Enter를 누릅니다.

## Agent Skills 목록

**intlayer-config**

- 프로젝트의 i18n 설정을 에이전트에게 알려 주어 로케일, 라우팅 패턴, 폴백 전략을 정확하게 구성하도록 합니다.

**intlayer-cli**

- 에이전트가 커맨드 라인에서 번역을 스스로 관리하게 합니다: 누락된 번역 감사, 사전 빌드, 콘텐츠 동기화.

**intlayer-angular**

- Angular 모범 사례에 따라 반응형 i18n 패턴과 시그널을 구현하는 방법을 알려 줍니다.

**intlayer-astro**

- 서버 사이드 번역과 Astro 고유의 로컬라이즈 라우팅 패턴을 다룹니다.

**intlayer-content**

- 복수형, 조건, markdown 같은 콘텐츠 노드로 풍부하고 동적인 로컬라이즈 사전을 만드는 방법을 알려 줍니다.

**intlayer-next-js**

- SEO 최적화와 로컬라이즈 라우팅을 포함해 Next.js 서버 및 클라이언트 컴포넌트의 i18n을 다룹니다.

**intlayer-react**

- 모든 React 기반 환경의 선언적 i18n 컴포넌트와 훅을 다룹니다.

**intlayer-preact**

- `useIntlayer` 훅으로 가벼운 로컬라이즈 Preact 컴포넌트를 작성하는 방법을 알려 줍니다.

**intlayer-solid**

- SolidJS의 세밀한 반응성을 활용해 고성능 로컬라이즈 콘텐츠를 구현합니다.

**intlayer-svelte**

- Svelte 및 SvelteKit 앱에서 Svelte 스토어와 관용적 문법으로 반응형, 타입 안전 로컬라이즈 콘텐츠를 만드는 방법을 알려 줍니다.

**intlayer-remote-content**

- Intlayer Studio를 통한 실시간 동기화와 원격 번역을 포함해 원격 콘텐츠를 통합하고 관리하게 합니다.

**intlayer-usage**

- i18n에 가장 효율적인 프로젝트 구조와 콘텐츠 선언 워크플로를 알려 줍니다.

**intlayer-vue**

- Composables와 Nuxt 지원을 포함한 Vue 패턴으로 로컬라이즈 웹 앱을 다룹니다.

**intlayer-compiler**

- 에이전트가 번역할 문자열을 코드에 직접 작성합니다. 콘텐츠가 자동 추출되므로 사전 파일을 직접 만들 필요가 없습니다.

**intlayer-bundle-optimization**

- 에이전트에게 `build.purge`로 사용하지 않는 사전 필드를 제거하고, `build.minify`로 키를 줄이고, `importMode`로 사전 로딩 방식을 선택해 번들 크기를 줄이는 방법을 알려 줍니다.

**intlayer-dynamic-dictionaries**

- 에이전트에게 여러 콘텐츠 파일을 하나의 사전 키로 묶고 `useIntlayer`에서 `item`으로 컬렉션 항목을 선택하거나 `variant`로 콘텐츠 변형을 선택하는 방법을 알려 줍니다.

**intlayer-lit**

- `useIntlayer` 및 `useLocale` ReactiveController를 사용하여 Lit 웹 컴포넌트를 번역하는 방법을 에이전트에게 가르칩니다.

**intlayer-vanilla**

- 번들러 사용 여부와 관계없이 `vanilla-intlayer`로 순수 JavaScript / TypeScript 페이지를 현지화할 수 있게 합니다.

**intlayer-remix**

- Remix 3 라우터 미들웨어와 요청 범위의 `useIntlayer` / `useLocale` 훅을 에이전트에게 제공합니다.

**intlayer-backend**

- 하나의 공유 미들웨어 + `t` / `getIntlayer` 패턴을 통해 Express, Fastify, Hono, NestJS, AdonisJS, Elysia에서 서버 응답을 번역할 수 있게 합니다.

**intlayer-dev-tools**

- 코드 주변에 Intlayer 도구를 설정할 수 있게 합니다: 하드코딩된 문자열을 위한 ESLint 규칙, Language Server, VS Code 및 Chrome 확장 프로그램, MCP 서버, CI/CD 번역 검사.

**intlayer-markdown**

- Markdown 콘텐츠(`md()`, `.content.md` 파일, 외부 파일)를 선언하고 MDX 컴포넌트, 전역 `MarkdownProvider`, Suspense 및 서버 사이드 파싱으로 렌더링하는 방법을 에이전트에게 가르칩니다.

**intlayer-compat**

- 원래 API를 유지하는 호환 어댑터를 사용하여 i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n 또는 Lingui에서 마이그레이션하도록 에이전트를 안내하므로 번역 호출을 다시 작성할 필요가 없습니다.

**intlayer-database**

- 에이전트에게 Zod로 다국어 테이블을 선언하고 `@intlayer/db`로 데이터를 읽고 쓰며 Auto Fill로 번역하는 방법을 알려 줍니다. 사용자가 브라우저에서 자신의 레코드를 편집할 수 있도록 설정하는 방법도 안내합니다.

**intlayer-analytics**

- 에이전트에게 `@intlayer/analytics`로 페이지 뷰와 노출된 콘텐츠를 측정하고, `useTracker`로 목표를 추적하며, 변형별 A/B 테스트 결과를 확인하는 방법을 알려 줍니다.

**intlayer-feature-flags**

- 에이전트에게 `intlayer.config.ts`에서 타입을 지정해 기능 플래그를 선언하고, 모든 프레임워크에서 `useFlag` 또는 `getFlag`로 값을 읽고, 다시 빌드하지 않고도 Studio에서 Live Content를 통해 값을 변경하는 방법을 알려 줍니다.

**intlayer-ab-testing**

- 에이전트에게 콘텐츠나 코드에 대한 A/B 테스트 방법을 알려 줍니다. 실험 선언, 그룹별 변형 작성, 방문자 타기팅, 목표 추적, 테스트 종료까지 다룹니다.

**intlayer-live-content**

- 에이전트에게 `intlayer live`를 설정, 배포, 디버깅하는 방법을 알려 줍니다. Studio에서 변경한 내용이 다시 빌드하지 않아도 실행 중인 앱에 반영됩니다.

## 자주 묻는 질문

<FAQ>

<Question title="Intlayer Agent Skills를 사용할 수 있는 AI 코딩 에이전트는 무엇인가요?">

`intlayer init skills`는 Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro 등을 지원합니다. 가능한 경우 플랫폼을 자동으로 감지합니다. 감지되지 않으면 직접 지정하세요:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Intlayer skills는 프로젝트의 어디에 설치되나요?">

각 skill은 `SKILL.md` 파일이 담긴 폴더이며, 에이전트의 skills 디렉터리에 배치됩니다. Claude Code는 `.claude/skills`, Cursor는 `.cursor/skills`, Windsurf는 `.windsurf/skills`, GitHub Copilot은 `.github/skills`입니다. 팀의 에이전트가 같은 지침을 따르게 하려면 커밋하세요.

</Question>

<Question title="Intlayer를 업그레이드한 후 Agent Skills는 어떻게 업데이트하나요?">

`npx intlayer upgrade`를 실행하세요. 패키지와 설정 마이그레이션과 함께, 프로젝트와 workspaces에 이미 설치된 Intlayer skills도 갱신합니다. `npx intlayer init skills`를 다시 실행해 처음에 선택하지 않은 skills를 추가할 수도 있습니다. [upgrade 명령](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/cli/upgrade.md)을 참조하세요.

</Question>

</FAQ>
