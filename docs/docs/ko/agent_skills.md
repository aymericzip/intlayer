---
createdAt: 2026-02-09
updatedAt: 2026-12-17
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

`intlayer init skills` 명령어는 프로젝트에 Agent Skills를 설정하는 가장 쉬운 방법입니다. 사용자 환경을 감지하고 선호하는 플랫폼에 필요한 구성 파일을 설치합니다.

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
4. 설치하려는 Agent Skills를 선택합니다 (예: `Next.js`, `React`, `Vite`, `Compiler`, `Configuration`).
5. Enter를 누릅니다.

## Agent Skills 목록

**intlayer-config**

- 사용자의 프로젝트에서 특정 i18n 설정을 이해하여 로케일, 라우팅 패턴, 폴백 전략을 정확하게 구성할 수 있도록 에이전트에게 기능을 부여합니다.

**intlayer-cli**

- 누락된 번역 감사, 사전 구축, 명령줄을 통한 콘텐츠 동기화 등 번역 수명 주기를 에이전트가 자율적으로 관리할 수 있게 합니다.

**intlayer-angular**

- Angular의 모범 사례에 따라 반응형 i18n 패턴과 시그널을 올바르게 구현할 수 있도록 프레임워크 전용 전문 지식을 에이전트에게 제공합니다.

**intlayer-astro**

- 에이전트가 Astro 에코시스템 특유의 서버 사이드 번역과 로컬라이즈된 라우팅 패턴을 처리할 수 있는 지식을 제공합니다.

**intlayer-content**

- 복수형, 조건부, 마크다운과 같은 고급 콘텐츠 노드를 활용하여 풍부하고 동적이며 로컬라이즈된 사전을 구축하는 방법을 에이전트에게 가르칩니다.

**intlayer-next-js**

- Next.js 서버 및 클라이언트 컴포넌트 전체에서 i18n을 구현할 수 있도록 에이전트에게 전문 지식을 제공하여 SEO 최적화와 원활한 로컬라이즈 라우팅을 보장합니다.

**intlayer-react**

- 모든 React 기반 환경에서 선언적인 i18n 컴포넌트와 훅을 효율적으로 구현할 수 있도록 에이전트에게 전용 지식을 제공합니다.

**intlayer-preact**

- Preact를 위한 i18n 구현 능력을 최적화하여 시그널과 효율적인 반응형 패턴을 사용하는 가벼운 로컬라이즈 컴포넌트를 작성할 수 있게 합니다.

**intlayer-solid**

- 고성능 로컬라이즈 콘텐츠 관리를 위해 SolidJS의 세밀한 반응형 기능을 에이전트가 활용할 수 있게 합니다.

**intlayer-svelte**

- Svelte 및 SvelteKit 앱 전체에서 반응형이고 타입 안전한 로컬라이즈 콘텐츠를 위해 Svelte 스토어와 관용적인 구문을 사용하는 방법을 에이전트에게 가르칩니다.

**intlayer-remote-content**

- 원격 콘텐츠를 통합하고 관리할 수 있게 하여 에이전트가 Intlayer CMS를 통해 라이브 동기화 및 원격 번역 워크플로우를 처리할 수 있게 합니다.

**intlayer-usage**

- 프로젝트 구조와 콘텐츠 선언에 대한 에이전트의 접근 방식을 표준화하여 i18n 프로젝트에서 가장 효율적인 워크플로우를 따르도록 합니다.

**intlayer-vue**

- 컴포저블(Composables) 및 Nuxt 지원을 포함한 Vue 전용 패턴을 제공하여 현대적인 로컬라이즈 웹 애플리케이션을 구축할 수 있게 합니다.

**intlayer-compiler**

- 자동 콘텐츠 추출 기능을 활성화하여 수동 사전 파일 없이 코드에 번역 가능한 문자열을 직접 작성할 수 있게 하여 에이전트의 워크플로우를 단순화합니다.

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

- 에이전트에게 `@intlayer/analytics`로 페이지 뷰와 노출된 콘텐츠를 측정하고, `useExperiment`와 `useConversion`으로 콘텐츠 변형의 A/B 테스트를 실행하며, 변형별 결과를 확인하는 방법을 알려 줍니다.

**intlayer-feature-flags**

- 에이전트에게 `intlayer.config.ts`에서 타입을 지정해 기능 플래그를 선언하고, 모든 프레임워크에서 `useFlag` 또는 `getFlag`로 값을 읽고, 다시 빌드하지 않고도 CMS에서 Live Sync를 통해 값을 변경하는 방법을 알려 줍니다.
